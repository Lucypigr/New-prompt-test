"""Compile atlas and replace only this region's two catalogue cells."""

import json
from tiles import *

out = Path("public/lands")
index = [r["id"] for r in json.loads(Path("src/frontier.json").read_text())].index("kiln")
atlas = Image.new("RGBA", (1120, 1664))
hall = scene()
atlas.paste(hall)
atlas.paste(seal(), (624, 0))
for i in range(3):
    atlas.paste(channel(i), (624 + i * 74, 184))
    atlas.paste(light("prop" + str(i)), (908 + 48 * i, 0))
for j in range(2):
    atlas.paste(light("gear" + str(j), 3, False), (908 + j * 74, 64))
preview = Image.new("RGBA", (480, 320))
for role in range(7):
    for f in range(27):
        im = light(f"m{role}_{f}")
        boss = role == 3
        n = (role - (role > 3)) * 27 + f
        size = 96 if boss else 80
        ax = 40 if boss else 28 if role % 4 == 1 else 36
        ay = 68 if boss else 55
        left, top = 56 - ax, 78 - ay
        x, y, r, b = im.getbbox()
        assert left < x < r < left + size and top < y < b < top + size, (role, f, x, y, r, b)
        cell = im.crop((left, top, left + size, top + size))
        atlas.paste(
            cell, (96 * (f % 11), 1376 + 96 * (f // 11)) if boss else (80 * (n % 14), 416 + 80 * (n // 14))
        )
        if role < 4 and f in [0, 1, 12, 15, 17, 19]:
            preview.paste(im.crop((16, 12, 96, 92)), ([0, 1, 12, 15, 17, 19].index(f) * 80, role * 80))
atlas.save(out / "kiln.webp", lossless=True, method=5)
preview.save(out / "kiln-cast.webp", lossless=True)
for filename, cell in [
    ("ports.webp", hall.crop((72, 26, 552, 186)).resize((192, 64), Image.Resampling.NEAREST)),
    ("kings.png", preview.crop((0, 240, 80, 320))),
]:
    full = Image.open(out / filename).copy()
    full.paste(cell, (0, index * cell.height))
    full.save(out / filename, lossless=True)
print("Atlas verified", atlas.size)
