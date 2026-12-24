"""Packs cap/ into mist-dark.webp and mist-light.webp. Needs numpy and Pillow."""
import os, numpy as np
from concurrent.futures import ProcessPoolExecutor
from PIL import Image, ImageFilter
N, W = 504, 860
def rd(n, j): return Image.open(f"cap/{n}{j:03d}.png").convert("RGB")
def save(n):
    w, h = rd(n, 0).size; H = round(h * W / w); y, x = np.mgrid[0:H, 0:W]; f = np.clip(np.minimum(x, W - 1 - x) / (W * .15), 0, 1) * np.clip(np.minimum(y, H - 1 - y) / (H * .2), 0, 1); m = Image.fromarray((np.sqrt(f * f * (3 - 2 * f)) * 255).astype("uint8"))
    ground = np.array([13, 17, 23] if n == "dark" else [255] * 3, float); im = []
    for j in range(N):
        a = np.asarray(rd(n, j).resize((W, H), Image.LANCZOS), float); a = ground + (a - ground) * (1.45 if n == "dark" else 1.35); i = Image.fromarray(a.clip(0, 255).astype("uint8")).filter(ImageFilter.GaussianBlur(.45)); i.putalpha(m); im.append(i)
    im[0].save(f"mist-{n}.webp", save_all=True, append_images=im[1:], duration=70, loop=0, quality=26, alpha_quality=40, method=4); return n, round(os.path.getsize(f"mist-{n}.webp") / 1e6, 2), "MB"
if __name__ == "__main__":
    d = lambda a, b: abs(np.asarray(rd("dark", a), float) - np.asarray(rd("dark", b), float)).mean().round(2); print("join", d(503, 0), "normal", d(0, 1), d(502, 503), "seams", d(125, 126), d(251, 252), d(377, 378))
    with ProcessPoolExecutor(2) as p: print(*p.map(save, ("dark", "light")))
