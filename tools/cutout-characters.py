from pathlib import Path
from PIL import Image, ImageDraw, ImageFilter, ImageOps

ROOT = Path(__file__).resolve().parents[1]
ASSETS = ROOT / "www" / "assets"


def cream_like(r, g, b):
    """Warm cream studio background, not white steam or pastel train paint."""
    return (
        r >= 198
        and r >= g >= b
        and (r - b) >= 18
        and (g - b) >= 9
        and (r - b) <= 70
    )


def cutout(name, padding=12):
    path = ASSETS / f"{name}.png"
    image = Image.open(path).convert("RGBA")
    width, height = image.size

    mask = Image.new("L", (width, height), 0)
    source = image.load()
    mask_pixels = mask.load()
    for y in range(height):
        for x in range(width):
            r, g, b, _ = source[x, y]
            if cream_like(r, g, b):
                mask_pixels[x, y] = 255

    # Every cream region touching the border is studio background, even when the
    # train splits the background into several disconnected pockets.
    for x in range(width):
        for y in (0, height - 1):
            if mask_pixels[x, y] == 255:
                ImageDraw.floodfill(mask, (x, y), 128)
    for y in range(height):
        for x in (0, width - 1):
            if mask_pixels[x, y] == 255:
                ImageDraw.floodfill(mask, (x, y), 128)

    # Flood-filled background is 128; unfilled cream inside the train stays 255.
    alpha = mask.point(lambda value: 0 if value == 128 else 255)
    alpha = alpha.filter(ImageFilter.MinFilter(3))
    alpha = alpha.filter(ImageFilter.GaussianBlur(0.5))
    image.putalpha(alpha)

    bbox = alpha.getbbox()
    if bbox:
        left = max(0, bbox[0] - padding)
        top = max(0, bbox[1] - padding)
        right = min(width, bbox[2] + padding)
        bottom = min(height, bbox[3] + padding)
        image = image.crop((left, top, right, bottom))
    image.save(path, optimize=True)
    print(f"{name}: {image.size[0]}x{image.size[1]}")


for character in ("memory-train", "pip-conductor"):
    cutout(character)
