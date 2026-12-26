"""Sixteen frames at 24 fps. No game RNG or per-death particles."""

from PIL import Image, ImageDraw, ImageFilter
from math import pi, sin, cos

colors = ["#ff5824", "#bf91ff", "#68bbff", "#55ffb9", "#a3f6ff", "#ffcf37", "#ff4886", "#ff395e"]
page = Image.new("RGBA", (64 * 16, 64 * 8))
for k, color in enumerate(colors):
    for f in range(16):
        t = f / 16
        a = 1 - (1 - t) ** 3
        c = Image.new("RGBA", (64, 64))
        g = ImageDraw.Draw(c)
        white = "#fffddd"

        def sparkle(x, y, r, col):
            g.polygon(
                [
                    (x - r, y),
                    (x - 1, y - 1),
                    (x, y - r * 1.34),
                    (x + 1, y - 1),
                    (x + r, y),
                    (x + 1, y + 1),
                    (x, y + 1.34 * r),
                    (x - 1, y + 1),
                ],
                col,
            )
            g.point((x, y), white)

        def line(p, w, col):
            g.line(p, col, w)

        if f < 6:
            sparkle(32, 40, 12 - f * 2, white if f == 0 else color)
            g.ellipse((32 - 22 * a, 41 - 7 * a, 32 + 22 * a, 41 + 7 * a), outline=color)
        if k == 2 and f < 10:
            for s in [-1, 1]:
                p = [
                    (32, 42),
                    (32 + s * 14, 31),
                    (32 + s * 7, 26),
                    (32 + s * (19 - f % 3 * 4), 10),
                    (32 + s * 17, 4),
                ]
                line(p, 4, "#3933ce")
                line(p, 2, color)
                line(p, 1, white)
        if k == 7:
            for s in [-1, 1]:
                x = 32 + s * 8
                for i in range(5):
                    y = 33 - i * 3 + 3 * t
                    g.polygon(
                        [(x, y), (x + s * (16 - i), y - i * 2 - 6), (x + s * 7, y + 4)],
                        color if i % 2 else "#b41249",
                    )
            g.ellipse((23, 18, 41, 36), color)
            g.rectangle((26, 32, 38, 39), color)
            for x in (28, 36):
                g.ellipse((x - 3, 25, x + 2, 31), "#300f35")
            for x in range(28, 38, 3):
                line([(x, 36), (x, 39)], 1, "#300f35")
        for j in range([13, 14, 13, 3, 10, 19, 5, 12][k]):
            theta = j * 2.4
            q = (j * 7 % 11) / 11
            dx, dy = cos(theta), sin(theta)
            x = round(32 + dx * a * (14 + q * 13))
            y = round(40 + dy * a * (11 + q * 8))
            r = max(1, round((2 + q * 3) * (1 - t * 0.76)))
            candy = colors[(j * 5) % 8]
            if k == 0:
                y -= int(20 * t)
                g.polygon(
                    [
                        (x - r, y),
                        (x + 2, y - r * 4),
                        (x + 1, y - r),
                        (x + r, y - 2 * r),
                        (x + r, y),
                        (x, y + r),
                    ],
                    "#a01845",
                )
                g.polygon([(x - 2, y), (x, y - r * 2), (x + 2, y), (x, y + 1)], color)
                g.point((x, y), white)
            elif k == 1:
                line([(x, y), (x - dx * 5, y - dy * 4)], 1, "#5635be")
                sparkle(x, y, r, color if j % 3 else white)
            elif k == 3:
                x = round(32 + (j - 1) * 15 * a + 4 * sin(t * 9 + j))
                y = round(43 - (37 - j * 7) * t)
                g.polygon(
                    [(x - 5, y), (x + 5, y), (x + 2, y + 9), (x + 4, y + 14), (x - 4, y + 9)], "#268897"
                )
                g.ellipse((x - 5, y - 6, x + 5, y + 6), color)
                for s in [-1, 1]:
                    g.ellipse((x + s * 2 - 1, y - 1, x + s * 2, y + 2), "#134162")
            elif k == 4:
                tip = (x + dx * r, y + dy * r)
                base = (x - dx * r * 2.7, y - dy * r * 2.7)
                g.polygon([tip, (x - dy * r, y + dx * r), base, (x + dy * r, y - dx * r)], "#3477d6")
                g.polygon([tip, (x - dy * r, y + dx * r), base], color)
                line([tip, base], 1, white)
            elif k == 5:
                y = round(43 - (19 + q * 23) * a + 25 * t * t)
                line([(x, y), (x + 3 * cos(j + t * 14), y + 5 * sin(j + t * 8))], 2, candy)
            elif k == 6:
                x = round(32 + (j - 2) * 10 * a + sin(6 * t + j) * 3)
                y = round(43 - (25 + q * 15) * t)
                line([(x, y), (x + 1, y + 9), (x - 2, y + 14)], 1, "#fff1cf")
                g.ellipse((x - 5, y - 6, x + 5, y + 6), candy)
                g.ellipse((x - 3, y - 4, x - 1, y - 2), white)
            else:
                sparkle(x, y, 2, color)
        halo = c.filter(ImageFilter.GaussianBlur(2))
        halo.alpha_composite(c)
        halo.putalpha(halo.getchannel("A").point(lambda v: int(v * min(1, (16 - f) / 5))))
        page.paste(halo, (64 * f, 64 * k))
page.save("public/echoes.webp", lossless=True)
