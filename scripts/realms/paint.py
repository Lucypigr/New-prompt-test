"""Material lighting, actor bounds and atlas assembly. Run from repository root."""

import os, sys, json
from pathlib import Path

os.environ.setdefault("KILN_TMP", "/tmp/realms")
sys.path[:0] = ["scripts", "scripts/kiln"]
from finish import light, root, palette
from catalog import spec, stages
from PIL import Image, ImageEnhance, ImageDraw, ImageFilter, ImageOps
import numpy as np

campaign = json.load(open("src/campaign.json"))
ids = "drain court crypt fen mine coast script siege".split() + [
    r["id"] for r in json.load(open("src/frontier.json"))
]


def rgb(h):
    return np.array(list(bytes.fromhex(h)), float)


def paint(i):
    names, w, base, fire = spec(i)
    b, e = rgb(base), rgb(fire)
    colors = palette.copy()
    for m, c in [(5, b * 1.48), (8, e * 0.8), (2, e * 0.81), (3, e), (9, e)]:
        colors[m] = np.clip(
            [c * (0.26 + 0.154 * j) + np.array([11, 6, 16]) + max(j - 4, 0) * 27 for j in range(7)], 0, 255
        )
    colors[1] = colors[1] * 0.68 + colors[5] * 0.26
    colors[4] = colors[4] * 0.87 + colors[8] * 0.09
    colors[0] = colors[0] * 0.82 + colors[5] * 0.18
    return dict(colors=colors, emission=e, bounce_color=e * 0.64)


def render(i, code):
    if i == 9:
        return
    path = root / f"{i}-{code}.png"
    if path.exists() and path.stat().st_mtime > max(
        Path(__file__).stat().st_mtime, (root / (code + "26.npy")).stat().st_mtime
    ):
        return
    boss = code[0] == "b"
    n, x, y = (96, 44, 68) if boss else (80, 38, 55)
    cell = Image.new("RGBA", (n * 9, n * 3))
    images = [light(code + str(j), 2, **paint(i)) for j in range(27)]
    boxes = np.array([im.getbbox() for im in images])
    l, t = boxes.min(0)[:2]
    r, d = boxes.max(0)[2:]
    u = images[0].width // 2
    v = u + 21
    assert min(l, t) > 0 and max(r, d) < 2 * u, (code, l, t, r, d)
    scale = min(
        1,
        (x - 1) / max(1, u - l),
        (n - x - 1) / max(1, r - u),
        (y - 1) / max(1, v - t),
        (n - y - 1) / max(1, d - v),
    )
    for j, im in enumerate(images):
        tile = im.transform(
            (n, n),
            Image.Transform.AFFINE,
            (1 / scale, 0, u - x / scale, 0, 1 / scale, v - y / scale),
            Image.Resampling.NEAREST,
        )
        a, b, c, d = tile.getbbox()
        assert a > 0 and b > 0 and c < n and d < n, (code, a, b, c, d)
        cell.paste(tile, (j % 9 * n, j // 9 * n))
    cell.save(path)


def roster(i):
    names = spec(i)[0]
    return [p + n for p in "ne" for n in names[:3]] + ["b" + names[3]]


if __name__ == "__main__":
    for i in range(int(sys.argv[1]), 30, int(sys.argv[2])):
        if i == 9:
            continue
        for code in roster(i) + ["b" + stages[k] for k, r in enumerate(campaign) if r["family"] == i]:
            render(i, code)
        print(i, flush=True)
