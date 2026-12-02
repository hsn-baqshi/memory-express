import argparse
import asyncio
import json
import shutil
import subprocess
from pathlib import Path

import edge_tts

try:
    import imageio_ffmpeg

    FFMPEG = imageio_ffmpeg.get_ffmpeg_exe()
except Exception:
    FFMPEG = shutil.which("ffmpeg")

ROOT = Path(__file__).resolve().parent.parent
AUDIO_DIR = ROOT / "www" / "assets" / "audio"
VOICE = "en-US-AnaNeural"
TRIM_FILTER = (
    "silenceremove=start_periods=1:start_silence=0.06:start_threshold=-45dB,"
    "areverse,"
    "silenceremove=start_periods=1:start_silence=0.06:start_threshold=-45dB,"
    "areverse,"
    "apad=pad_dur=0.12"
)


def trim_silence(path):
    if not FFMPEG:
        return
    temporary = path.with_suffix(".trim.mp3")
    result = subprocess.run(
        [
            FFMPEG, "-hide_banner", "-loglevel", "error", "-y",
            "-i", str(path),
            "-af", TRIM_FILTER,
            "-codec:a", "libmp3lame", "-b:a", "48k",
            str(temporary),
        ],
        capture_output=True,
        text=True,
    )
    if result.returncode == 0 and temporary.exists() and temporary.stat().st_size > 1000:
        temporary.replace(path)
    else:
        temporary.unlink(missing_ok=True)
        if result.returncode != 0:
            print(f"trim skipped for {path.name}: {result.stderr.strip()[:120]}")


async def save_clip(item, force, semaphore):
    key = item["key"]
    destination = AUDIO_DIR / f"{key}.mp3"
    if destination.exists() and not force:
        return
    async with semaphore:
        for attempt in range(3):
            try:
                speech = edge_tts.Communicate(item["text"], VOICE, rate="-7%", volume="+0%", pitch="+2Hz")
                await speech.save(str(destination))
                if destination.stat().st_size < 1000:
                    raise RuntimeError("generated clip is unexpectedly small")
                trim_silence(destination)
                print(f"saved {key}")
                return
            except Exception:
                if attempt == 2:
                    raise
                await asyncio.sleep(1 + attempt)


async def main():
    parser = argparse.ArgumentParser(description="Generate Princess Poppy's Memory Express narration.")
    parser.add_argument("keys", nargs="*", help="Optional narration keys to generate")
    parser.add_argument("--force", action="store_true", help="Regenerate clips that already exist")
    parser.add_argument("--trim", action="store_true", help="Only trim silence from existing clips")
    args = parser.parse_args()

    lines = json.loads((ROOT / "tools" / "narration-lines.json").read_text(encoding="utf-8"))
    selected = [item for item in lines if not args.keys or item["key"] in args.keys]
    missing = set(args.keys) - {item["key"] for item in selected}
    if missing:
        raise ValueError(f"Unknown narration keys: {', '.join(sorted(missing))}")
    AUDIO_DIR.mkdir(parents=True, exist_ok=True)

    if args.trim:
        for item in selected:
            clip = AUDIO_DIR / f"{item['key']}.mp3"
            if clip.exists():
                trim_silence(clip)
        print(f"Trimmed {len(selected)} clips")
        return

    semaphore = asyncio.Semaphore(2)
    await asyncio.gather(*(save_clip(item, args.force, semaphore) for item in selected))
    manifest = {item["key"]: f"assets/audio/{item['key']}.mp3" for item in lines}
    (ROOT / "www" / "narration.json").write_text(json.dumps(manifest, indent=2) + "\n", encoding="utf-8")
    print(f"Narration ready: {len(selected)} clips with {VOICE}")


if __name__ == "__main__":
    asyncio.run(main())
