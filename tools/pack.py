"""Packs cap/ into mist-dark.webp and mist-light.webp. Needs numpy and Pillow."""
import numpy as np
from concurrent.futures import ProcessPoolExecutor
from PIL import Image, ImageFilter, _webp

FRAMES, PIECE, WIDTH, MS = 336, 84, 1440, 90
QUALITY = 16, 18, 34, 22  # per piece: fine dust everywhere costs the most and shows the loss the least
SOFTEN = .65, .65, .4, .45  # half a pixel halves the file
LIMIT = 4.6e6  # at 9.7 MB the GitHub app on an iPad shows a broken picture
FIRST = 200  # a settled piece with small frames, so the loop plays while the rest still loads
THEMES = {"dark": ((13, 17, 23), 1.65), "light": ((255, 255, 255), 1.5)}  # GitHub's ground, contrast


def frame(theme, j):
    return Image.open(f"cap/{theme}{j:03d}.png").convert("RGB")


def pack(theme):
    ground, contrast = THEMES[theme]
    w, h = frame(theme, 0).size
    size = W, H = WIDTH, round(h * WIDTH / w)
    y, x = np.mgrid[0:H, 0:W]
    f = np.clip(np.minimum(x, W - 1 - x) / (W * .15), 0, 1) * np.clip(np.minimum(y, H - 1 - y) / (H * .2), 0, 1)
    edge = Image.fromarray((np.sqrt(f * f * (3 - 2 * f)) * 255).astype("uint8"))
    enc = _webp.WebPAnimEncoder(size, 0, 0, 0, 0, 0, 0, 0)
    for n in range(FRAMES):
        j = (FIRST + n) % FRAMES
        dust = (np.asarray(frame(theme, j).resize(size, Image.LANCZOS).filter(ImageFilter.GaussianBlur(SOFTEN[j // PIECE])), float) - ground).mean(2, keepdims=True)  # one grey: uneven channels turn into tinted blocks
        i = Image.fromarray((ground + dust * contrast).round().clip(0, 255).astype("uint8"))
        i.putalpha(edge)
        enc.add(i.getim(), n * MS, False, QUALITY[j // PIECE], 40, 4)
    enc.add(None, FRAMES * MS, False, 0, 0, 0)
    data = enc.assemble("", "", "")
    assert len(data) < LIMIT, f"{theme}: {len(data)} bytes"
    with open(f"mist-{theme}.webp", "wb") as out:
        out.write(data)
    return theme, round(len(data) / 1e6, 2), "MB"


if __name__ == "__main__":
    with ProcessPoolExecutor(2) as p:
        print(*p.map(pack, THEMES))
