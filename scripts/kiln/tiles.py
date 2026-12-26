"""One texel per world unit. Seeded masonry, inlaid brass, clinker and molten channels."""

from finish import *
from PIL import ImageDraw
import random, math

rng = random.Random(68)
R = rng.randint
gen = np.random.default_rng(888)


def noise(w, h, scale):
    return np.asarray(
        Image.fromarray(gen.random((h // scale + 2, w // scale + 2)).astype("f")).resize(
            (w, h), Image.Resampling.BICUBIC
        )
    )


def lava(w, h):
    z = noise(w, h, 11) * 0.55 + noise(w, h, 5) * 0.27 + noise(w, h, 2) * 0.12 + noise(w, h, 1) * 0.06
    t = np.abs(z - 0.49)
    colors = np.array(
        [
            list(bytes.fromhex(x))
            for x in "fff186 ffba3a ff7b15 ed4010 b22113 6a1722 321425 1b1022 301423".split()
        ]
    )
    return Image.fromarray(colors[np.minimum(8, (t * 36).astype(int))].astype("uint8"))


def lightspill(im):
    a = np.asarray(im).astype(float)
    e = np.maximum(0, a[:, :, 0] - a[:, :, 2] * 1.65 - 78)
    g = sum(gaussian_filter(e, r) * s for r, s in [(2, 0.54), (7, 0.48), (22, 0.65)])
    return Image.fromarray(np.clip(a + g[:, :, None] * [1, 0.29, 0.06], 0, 255).astype("uint8"))


def channel(i):
    im = lava(74, 72)
    d = ImageDraw.Draw(im)
    for x in [0, 65]:
        d.rectangle((x, 0, x + 8, 72), "#14101d")
        for y in range(0, 72, 12):
            d.rectangle((x + 1, y + 1, x + 7, y + 10), "#6e3432")
            d.line((x + 1, y + 1, x + 7, y + 1), "#b46b46")
            d.rectangle((x + 3, y + 4, x + 5, y + 6), "#25141f")
            d.point((x + 3, y + 4), "#ffa558")
        u = x + 8 if x == 0 else x
        d.line((u, 0, u, 71), "#fa5c19")
    for x in range(9, 65):
        y = int(11 + 3 * math.cos(x * 0.33) + R(0, 3))
        d.line((x, 0, x, y), "#221224")
        d.line((x, 9, x, y), rng.choice(["#62262b", "#8d3423", "#471521"]))
    for x in range(14, 65, [13, 22, 11][i]):
        d.line((x, 9, x, 69), "#260f1c", 4)
        d.line((x - 1, 12, x - 1, 62), "#924121")
    for y in [0, 64]:
        d.rectangle((0, y, 73, y + 7), "#0d0a1b")
        for j in range(0, 74, 15):
            d.rectangle((j + 1, y + 1, j + 14, y + 5), "#523542")
            d.line((j + 1, y + 1, j + 14, y + 1), "#be835d")
            d.line((j + 2, y + 6, j + 13, y + 6), "#dc551d")
            d.rectangle((j + 6, y + 2, j + 8, y + 4), "#221326")
            d.point((j + 6, y + 2), "#ba6e43")
    # Broken clinker darkens the wells. A small area of hot metal survives in the centre.
    y, x = np.mgrid[:72, :74]
    k = np.clip(np.minimum.reduce([x, 73 - x, y, 71 - y]) / 17, 0.12, 1)
    k = 0.57 + 0.36 * k * noise(74, 72, 8)
    return Image.fromarray((np.asarray(lightspill(im)) * k[:, :, None]).astype("uint8"))


def seal():
    # Engraved gear with a crucible and suspended star at its hub.
    im = Image.new("RGBA", (284, 184))
    d = ImageDraw.Draw(im)

    def pt(a, r):
        return round(142 + r * math.sin(a)), round(92 - 0.65 * r * math.cos(a))

    for r, w, col in [
        (137, 12, "#100e1bbe"),
        (136, 2, "#785447"),
        (132, 1, "#c18754"),
        (123, 2, "#3a2331"),
        (102, 2, "#876248"),
        (98, 1, "#271826"),
        (63, 7, "#191321"),
        (62, 2, "#b57c4c"),
        (58, 1, "#ea5417"),
    ]:
        d.line([pt(j * math.pi / 256, r) for j in range(514)], col, w)
    for i in range(48):
        a = i * math.pi / 24
        d.polygon(
            [pt(a - 0.021, 133), pt(a + 0.021, 133), pt(a + 0.04, 124), pt(a, 120), pt(a - 0.04, 124)],
            "#674037",
            "#bb7550",
        )
        if i % 3 == 0:
            d.polygon([pt(a, 123), pt(a + 0.09, 108), pt(a, 68), pt(a - 0.09, 108)], "#211324", "#9b583e")
            d.line([pt(a, 112), pt(a, 87)], "#d15b2f", 2)
        else:
            d.line([pt(a, 92), pt(a, 101)], "#87503e", 3)
    for side in [-1, 1]:
        d.line(
            [
                (142 + side * x, 92 + y)
                for x, y in [(0, 29), (18, 23), (18, 17), (8, 15), (30, 3), (38, -15), (23, -9), (0, -3)]
            ],
            "#af6435",
            3,
        )
        d.polygon([(142 + side * x, 92 + y) for x, y in [(2, -9), (12, -19), (1, -33), (6, -20)]], "#ff7929")
    return im


def scene():
    im = Image.new("RGB", (624, 416), "#0b0817")
    d = ImageDraw.Draw(im)
    for row in range(19):
        y = 60 + row * 16
        x = -R(5, 33)
        while x < 624:
            w = R(24, 46)
            n = R(0, 9)
            c = R(1, 4)
            pts = [
                (x + c, y),
                (x + w - 3, y),
                (x + w - 1, y + 3),
                (x + w - 1, y + 13),
                (x + w - 3, y + 15),
                (x + 1, y + 15),
                (x, y + 13),
                (x, y + c),
            ]
            d.polygon(pts, (42 + n, 38 + n, 54 + n))
            d.line(pts[:3], (70 + n, 61 + n, 73 + n))
            d.line(pts[3:6], "#191421")
            d.line(pts[6:] + pts[:1], "#433949")
            for j in range(R(3, 10)):
                u, v = x + R(3, w - 6), y + R(2, 12)
                d.line((u, v, u + R(0, 3), v), rng.choice(["#292436", "#383243", "#453749"]))
            if R(0, 4) == 0:
                u = x + R(5, w - 6)
                crack = [(u, y), (u - 3, y + 3), (u - 2, y + 6), (u - 5, y + R(7, 13))]
                d.line([(a + 1, b) for a, b in crack], "#4a4250")
                d.line(crack, "#1d1725")
            x += w
    for x in (48, 114, 266, 357, 509, 575):
        d.rectangle((x - 4, 75, x + 4, 340), "#171222")
        for y in range(80, 343, 16):
            d.rectangle((x - 3, y + 1, x + 3, y + 15), "#48323a")
            d.line((x - 3, y + 1, x - 3, y + 15), "#936143")
            d.polygon([(x, y + 4), (x + 2, y + 8), (x, y + 12), (x - 2, y + 8)], "#1a1222", "#926347")
    for y in [94, 165, 224, 312]:
        for x in range(56, 568, 16):
            if 266 < x < 358:
                continue
            d.rectangle((x, y, x + 15, y + 4), "#1e1424")
            d.line((x, y, x + 14, y), "#775048")
            d.line((x + 2, y + 2, x + 12, y + 2), "#4f3540")
            d.point((x + 14, y + 2), "#bb8653")
    for x in (0, 568):
        for y, h in [(0, 173), (219, 134)]:
            im.paste(lava(56, h), (x, y))
            for j in range(x, x + 56, 9):
                d.rectangle((j, y, j + 4, y + h), "#271323")
                d.line((j, y, j, y + h), "#78302b")
            for k in range(y, y + h, 23):
                d.rectangle((x, k, x + 55, k + 5), "#160f20")
                d.line((x, k, x + 55, k), "#99543a")
    im.paste(lava(624, 74), (0, 342))
    for x in range(-10, 624, 34):
        if 272 < x < 340:
            continue
        d.rectangle((x, 339, x + 25, 416), "#130d1c")
        d.rectangle((x + 3, 340, x + 22, 397), "#2d1926")
        for k in range(348, 412, 14):
            d.rectangle((x - 1, k, x + 26, k + 3), "#552330")
            d.line((x, k, x + 26, k), "#81352c")
    d.rectangle((280, 342, 343, 415), "#19101f")
    for y in range(346, 416, 7):
        d.rectangle((281, y, 342, y + 4), "#372534")
        d.line((281, y, 342, y), "#745048")
    for x in [-5, 341]:
        rail = light("rail", 2, False)
        im.paste(rail, (x, 312), rail)
    for y in range(16, 95, 6):
        d.rectangle((284, y, 340, y + 5), "#100b1b" if y < 60 else "#241c2b", "#140e1e")
    wall = light("chapel", 2, False)
    im.paste(wall, (0, 0), wall)
    a = np.asarray(im).astype(float)
    y, x = np.mgrid[:416, :624]
    grain = noise(624, 416, 6) * 0.19 + noise(624, 416, 2) * 0.16 + noise(624, 416, 28) * 0.25 + 0.65
    shade = np.clip(np.minimum.reduce([y + 20, 440 - y, x + 30, 654 - x]) / 86, 0.32, 1)
    shade *= 1 - 0.40 * np.exp(-(((y - 101) / 9) ** 2))
    return lightspill(Image.fromarray(np.clip(a * (grain * shade)[:, :, None], 0, 255).astype("uint8")))


if __name__ == "__main__":
    scene().save(root / "hall.png")
