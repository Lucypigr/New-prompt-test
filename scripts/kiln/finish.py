"""Indexed lighting, edge treatment and atlas packing for Foundry meshes."""

import os
from pathlib import Path
import numpy as np
from PIL import Image
from scipy.ndimage import maximum_filter, gaussian_filter

root = Path(os.environ.get("KILN_TMP", "/tmp/kiln"))
ramps = [
    "120e20 211c33 33324b 464862 686d84 9aabc1 e3eff6",
    "2c1626 55262b 90402b be662e e59846 ffc971 fff0b4",
    "c22914 e1310e f03e0c f9490e ff631a ff9518 ffb929",
    "fd5c11 ff8116 ffa714 ffc738 ffdb58 fff29b fff7cf",
    "1e172c 362c44 525574 707f98 97acbc c2d5d7 f5fdff",
    "240d20 460f28 7c1830 b32926 df3b22 ff8448 ffb568",
    "392236 674044 97594a c5875d e6b376 fadc97 fff7ce",
    "090917 110d1a 171324 221d31 322940 49425e 7f7997",
    "0e1a2c 132f40 185466 23999e 32e8d2 88ffda e7fffc",
    "ff7816 ffa617 ffb719 ffdd39 fff584 fffbc3 fffff1",
    "10101d 19162a 262236 372e40 514257 706478 968888",
    "1d1120 391924 562632 75393a 99483e c57252 e5a676",
]
palette = np.array([[list(bytes.fromhex(x)) for x in row.split()] for row in ramps])


def light(name, ss=3, actor=True, colors=palette, emission=(255, 136, 18), bounce_color=(194, 54, 12)):
    buf = np.load(root / (name + ".npy"))
    H, W = buf.shape[:2]
    m, x, y, z, depth = buf.transpose((2, 0, 1))
    mask = m >= 0
    h, w = H // ss, W // ss
    view = lambda a: a.reshape(h, ss, w, ss).transpose(0, 2, 1, 3).reshape(h, w, -1)
    a = view(mask).mean(2)
    # Crisp ink breaks at depth discontinuities. Keep a hot edge on the forge side.
    ambient = gaussian_filter(np.where(mask, depth, 0), ss * 1.25) / np.maximum(
        0.05, gaussian_filter(mask.astype(float), ss * 1.25)
    )
    occlusion = np.clip((ambient - depth) * 0.28, 0, 1)
    lit = -0.52 * x + 0.28 * y + 0.81 * z
    spec = np.clip(-0.32 * x + 0.65 * y + 0.68 * z, 0, 1) ** 14
    rim = np.clip(0.86 * x - 0.34 * y + 0.49 * z, 0, 1)
    power = 0.23 + 0.46 * lit + spec * 0.33 + 0.64 * rim**3 - occlusion * 0.22
    if actor:
        power += 0.055
        # Tempered iron on the juggernaut, blued steel on the king.
        if name[1] in "034":
            power -= np.isin(m, [0, 4]) * 0.125
            power -= np.isin(m, [1, 6]) * 0.045
    flame = np.isin(m, [2, 3, 9])
    power = np.where(flame, np.maximum(power, 0.58), power)
    color = colors[m.astype(int), np.clip((power * 7).astype(int), 0, 6)]
    bounce = np.clip(0.65 * x + 0.36 * y - 0.61 * z, 0, 1) ** 3
    color = np.where(
        flame[:, :, None], color, color * (1 - bounce[:, :, None] * 0.55) + bounce[:, :, None] * bounce_color
    )
    color *= mask[:, :, None]
    rgb = np.stack([view(c).mean(2) for c in color.transpose(2, 0, 1)], axis=-1) / np.maximum(
        0.001, a[:, :, None]
    )
    # Preserve the small eyes and a one-texel line of molten metal.
    emit = view(flame).mean(2)
    rgb = np.maximum(rgb, np.minimum(1, emit[:, :, None] * 2.65) * emission)
    keep = a >= 0.39
    if actor:
        line = maximum_filter(keep, size=3) & ~keep
        rgb[line] = [11, 7, 22]
        keep |= line
    rgb = np.clip(rgb, 0, 255).astype("uint8")
    rgb[~keep] = 0
    return Image.fromarray(np.dstack([rgb, keep.astype("uint8") * 255]))


def proof():
    sheet = Image.new("RGB", (4 * 112, 7 * 112), "#292538")
    for i in range(7):
        for j, f in enumerate([0, 15, 17, 26]):
            im = light(f"m{i}_{f}")
            print(i, f, im.getbbox())
            sheet.paste(im, (j * 112, i * 112), im)
    sheet.resize((896, 1568), Image.Resampling.NEAREST).save(root / "sample.png")


if __name__ == "__main__":
    proof()
