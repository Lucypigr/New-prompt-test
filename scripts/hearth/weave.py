"""Bake modular sprite crops and resident strips."""

import sys, json

sys.path.insert(0, "scripts/kiln")
from finish import light, palette, root
import numpy as np
from PIL import Image


def ramp(code):
    v = np.array(list(bytes.fromhex(code)))
    return np.clip(
        [
            v * f + np.array([12, 9, 25]) * (1 - f) + max(f - 1, 0) * 70
            for f in [0.16, 0.37, 0.56, 0.83, 1, 1.23, 1.52]
        ],
        0,
        255,
    )


cloth = "4c7587 a54046 638362 607aa9 806186 c19858".split()
locks = "634137 b63b2e 9b693a b9ceda 827697 e2ab52".split()


def colors(r, t=-1):
    a = palette.copy()
    a[7] = ramp(locks[r])
    a[6] = ramp(["e2a26d", "f3b27f", "c88559", "ffc48c", "d99666", "e1aa7b"][r])
    a[6] = np.minimum(255, a[6] * 1.35 + np.array([24, 14, 8]))
    a[8] = ramp(cloth[r] if t < 0 else ["397493", "418259", "9c4034", "7361ac"][t])
    a[5] = ramp(["c08845", "dd6342", "b49359", "7bc4cf", "ac84b9", "d89e3c"][r])
    a[4] = ramp(["b2a28a", "938680", "ada07a", "d7c9a9", "908692", "e6d1a2"][r])
    a[10] = ramp("ac7044")
    a[11] = ramp("734337")
    return a


def sprite(key, r, t=-1):
    im = light(key, 2, colors=colors(r, t), bounce_color=(96, 67, 76), emission=(115, 218, 231))

    if key.startswith(("hair", "band")):
        # Re-ink eye sockets after supersampling, using the visible face buffer.
        m = np.load(root / (key + ".npy"), mmap_mode="r")[:, :, 0]
        y, x = np.where(m == 0)
        if len(x) >= 5:
            for side in [x] if np.ptp(x) < 7 else [x[x < x.mean()], x[x >= x.mean()]]:
                if len(side) < 4:
                    continue
                a, b = int(side.mean() / 2), int(y.mean() / 2)
                im.putpixel((a, b), (28, 18, 29, 255))
                im.putpixel((a, b + 1), (58, 38, 41, 255))
    return im


def player(part, r, d, p, i):
    im = sprite(f"{part}-{r}-{d}-{p}-{i}", r)
    if p != 6:
        return im
    # Match wardrobe.py collapse space so held items share the falling pivot.
    t = i / 5
    full = Image.new("RGBA", (96, 96))
    full.paste(im, (24, 28))
    full = full.rotate(72 * t, center=(48, 72), translate=(0, -round(t * 12)))
    full = full.resize((96, round(96 * (1 - 0.46 * t))), 0)
    return full.crop((24, 28 - round(72 * 0.46 * t), 72, 84 - round(72 * 0.46 * t)))


def proof():
    sheet = Image.new("RGB", (48 * 6, 56 * 5), "#262435")
    for d in range(-2, 3):
        for r in range(6):
            for part in ("legs", "coat", "arm", "band"):
                im = player(part, 0 if part in ["legs", "arm"] else r, d, 0, 0)
                sheet.paste(im, (r * 48, (d + 2) * 56), im)
    sheet.resize((864, 840), 0).save(root / "proof.png")


def pack():
    atlas = Image.new("RGBA", (1024, 4096))
    tracks = {}
    index = {}
    x = y = row = 0
    for r in range(6):
        for part in ["hair", "band", "coat", "shirt"] + (["arm", "legs"] if r == 0 else []):
            seq = tracks[part + str(r)] = []
            for d in range(-2, 3):
                for p in range(8):
                    for i in range(6):
                        im = player(part, r, d, p, i)
                        a, b, c, e = im.getbbox()
                        crop = im.crop((a, b, c, e))
                        w, h = crop.size
                        key = (w, h, crop.tobytes())
                        if key not in index:
                            if x + w > 1024:
                                x, y, row = 0, y + row + 1, 0
                            assert y + h <= atlas.height
                            atlas.paste(crop, (x, y))
                            index[key] = [x, y, w, h]
                            row = max(row, h)
                            x += w + 1
                        seq.extend([*index[key], 24 + a, 28 + b])
    print("atlas", len(index), y + row)
    a = np.array(atlas.crop((0, 0, 1024, y + row)))
    a[:, :, :3] &= 248
    Image.fromarray(a).save("public/travellers.webp", lossless=True)
    with open("public/travellers.json", "w") as f:
        json.dump(tracks, f, separators=(",", ":"))


def residents():
    sheet = Image.new("RGBA", (48 * 12, 56 * 24))
    for t in range(4):
        for k in range(6):
            for i in range(12 if k < 4 else 6):
                im = sprite(f"folk-{t}-{k}-{i}", (k + t * 2) % 6, t)
                sheet.paste(im, (48 * i, 56 * (t * 6 + k)))
    sheet.save("public/residents.png", optimize=True)


if __name__ == "__main__":
    if "proof" in sys.argv:
        proof()
    else:
        pack()
    residents()
