from pathlib import Path
from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
ASSETS = ROOT / "www" / "assets"
source = Image.open(ASSETS / "app-icon.png").convert("RGB")

def write(name, size):
    image = source.resize((size, size), Image.LANCZOS)
    image.save(ASSETS / name, optimize=True)

write("icon.png", 512)
write("apple-touch-icon.png", 180)
write("favicon.png", 64)
print("icons ready")
