#!/usr/bin/env python3
from pathlib import Path
from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parents[1]
SRC = ROOT / "public" / "icon-512.png"
OUT = ROOT / "resources"
OUT.mkdir(exist_ok=True)
src = Image.open(SRC).convert("RGBA")
bg = (14, 11, 24, 255)

def square(size, pad=0.12):
    canvas = Image.new("RGBA", (size, size), bg)
    inner = int(size * (1 - pad * 2))
    icon = src.resize((inner, inner), Image.Resampling.LANCZOS)
    canvas.paste(icon, ((size - inner) // 2, (size - inner) // 2), icon)
    return canvas

def write(path, im):
    path.parent.mkdir(parents=True, exist_ok=True)
    im.save(path)
    print(path, im.size)

write(OUT / "icon.png", square(1024, 0.08))
write(OUT / "icon-foreground.png", square(1024, 0.18))
write(OUT / "icon-background.png", Image.new("RGBA", (1024, 1024), bg))
splash = Image.new("RGBA", (2732, 2732), bg)
mark = src.resize((720, 720), Image.Resampling.LANCZOS)
splash.paste(mark, ((2732 - 720) // 2, (2732 - 720) // 2), mark)
write(OUT / "splash.png", splash)

# iOS App Store 1024 no alpha
store = square(1024, 0.08).convert("RGB")
write(OUT / "ios-marketing-1024.png", store)
