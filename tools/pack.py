"""Packs cap/ into mist-dark.webp and mist-light.webp. uv run --with numpy,pillow tools/pack.py"""
from concurrent.futures import ProcessPoolExecutor

import numpy as np
from PIL import Image, ImageFilter, _webp

PIECE, WIDTH, MS = 136, 1440, 55
QUALITY = 14, 14, 26  # per piece: fine dust everywhere costs the most and shows the loss the least
SOFTEN = .45, .45, .3  # pixels
FRAMES = len(QUALITY) * PIECE
LIMIT = 4.6e6  # at 9.7 MB the GitHub app on an iPad shows a broken picture
FIRST = 2 * PIECE + 40  # a settled piece with small frames, so the loop plays while the rest still loads
THEMES = {"dark": ((14, 17, 22), 400), "light": ((255, 255, 255), -396)}  # GitHub's ground, what full dust adds to it. Dark is one level off (13, 17, 23), which halves the green specks WebP leaves in grey dust


def fade(size, part_x, part_y):
    W, H = size
    y, x = np.mgrid[0:H, 0:W]
    f = np.clip(np.minimum(np.minimum(x, W - 1 - x) / (W * part_x), np.minimum(y, H - 1 - y) / (H * part_y)), 0, 1)
    return f * f * (3 - 2 * f)


def pack(theme):
    ground, reach = THEMES[theme]
    w, h = Image.open("cap/000.png").size
    size = WIDTH, round(h * WIDTH / w)
    edge = Image.fromarray(((fade(size, .1, .16) * 31).round() * 255 / 31).astype("uint8"))  # few levels and straight lines: it is stored in every frame
    enc = _webp.WebPAnimEncoder(size, 0, 0, 0, 0, 1, 0, 0)  # every frame whole: a frame that holds only the box that changed shows the box
    for n in range(FRAMES):
        j = (FIRST + n) % FRAMES
        dust = Image.open(f"cap/{j:03d}.png").convert("L").resize(size, Image.LANCZOS).filter(ImageFilter.GaussianBlur(SOFTEN[j // PIECE]))
        light = np.array(ground) + np.asarray(dust, float)[..., None] / 255 * reach  # the same for the three channels: a tint that changes turns into coloured blocks
        i = Image.fromarray(light.round().clip(0 if reach > 0 else 22, 255).astype("uint8"))
        i.putalpha(edge)
        enc.add(i.getim(), n * MS, False, QUALITY[j // PIECE], 40, 6)
    enc.add(None, FRAMES * MS, False, 0, 0, 0)
    data = enc.assemble("", "", "")
    with open(f"mist-{theme}.webp", "wb") as out:
        out.write(data)
    assert len(data) < LIMIT, f"{theme}: {len(data)} bytes"
    return theme, round(len(data) / 1e6, 2), "MB"


if __name__ == "__main__":
    with ProcessPoolExecutor(2) as p:
        print(*p.map(pack, THEMES))
