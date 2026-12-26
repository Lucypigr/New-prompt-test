"""Quantize light, pack trimmed attachment pivots, and replace only item cells."""

import sys, json

sys.path.insert(0, "scripts/kiln")
from finish import light, palette, np, Image, root, maximum_filter
from design import rows, Path


proof = "proof" in sys.argv
sheets = [
    Image.open("public/" + n + ".png").convert("RGBA") for n in ("relics-v7", "treasury", "oaths")
] + [Image.new("RGBA", (768, 768))]
swatches = ["ffab36", "ff4127", "6deaff", "ac70ff", "43f394", "618fff", "ffedbc", "ff6198"]


def material(r):
    rgb = np.array(list(bytes.fromhex(swatches[r["tint"]])))
    p = palette.copy()

    def ramp(l, h):
        return np.linspace(l, h, 7).clip(0, 255)

    p[8] = ramp([11, 8, 25], rgb * 1.12)
    p[2] = ramp(rgb * 0.31, rgb)
    p[3] = ramp(rgb * 0.51, rgb + 67)
    p[9] = ramp(rgb * 0.83, rgb + 150)
    p[0] = p[0] * 0.79 + p[8] * 0.21
    if r["rare"]:
        p[4] = p[4] * 0.67 + p[8] * 0.33
        if r["cut"] % 3 == 1:
            p[1] = p[4]
        if r["cut"] % 3 == 2:
            p[1] = p[6]
    if r.get("costume", -1) >= 6:
        p[8] = np.clip(p[8] * 1.24 + 16, 0, 255)
    for j in [0, 1, 4, 8]:
        p[j] = np.clip(p[j] * np.array([0.72, 0.78, 0.87, 1.08, 1.22, 1.25, 1.16])[:, None], 0, 255)
    return dict(colors=p, emission=rgb, bounce_color=rgb * 0.78)


def resize(im, size, ink=False):
    im = im.resize(size, Image.Resampling.LANCZOS)
    a = np.asarray(im.getchannel("A")) >= 85
    rgb = np.array(im)
    rgb[:, :, 3] = a * 255
    if ink:
        rgb[maximum_filter(a, 3) & ~a] = [11, 7, 22, 255]
    return Image.fromarray(rgb)


parts = []
thumbs = []
marks = Image.new("RGBA", (512, 32))
for r in rows:
    id = r["id"]
    key = "rg" + str(id)
    if proof and not (root / (key + ".npy")).exists():
        continue
    slot = r["slot"]
    opts = material(r)
    if slot == 7:
        raw = light(key, ss=2, actor=False, **opts)
        marks.paste(resize(raw.crop(raw.getbbox()), (30, 30), True), ((id - 1900) * 32 + 1, 1))
    if "costume" not in r and slot != 7:
        raw = light(key, ss=2, actor=False, **opts)
        box = raw.getbbox()
        if 0 in box or 144 in box:
            print("clip", id, box)
        raw = raw.crop(box)
        side = max(raw.size)
        square = Image.new("RGBA", (side, side))
        square.paste(raw, ((side - raw.width) // 2, (side - raw.height) // 2))
        thumbs.append(resize(square, (76, 76)))
        sheet = sheets[0 if id < 256 else 1 if id < 1280 else 2 if id < 1536 else 3]
        n = sheet.width // 16
        icon = resize(square, (n - 4, n - 4), True)
        for cell in {id % 256, id + 34 if id in (20, 21) else id + 16 if 192 <= id < 202 else id % 256}:
            x, y = (cell % 16) * n, (cell // 16) * n
            sheet.paste((0, 0, 0, 0), (x, y, x + n, y + n))
            sheet.paste(icon, (x + 2, y + 2))
    for d in range(5 if slot in (1, 2, 4) else 1):
        source = light(key + "v" + str(d), ss=2 if slot == 0 else 4, actor=slot < 5 and slot != 0, **opts)
        for a in range(12 if slot == 0 else 1):
            im = source
            if slot == 0:
                im = resize(source.rotate(-7.5 * a, Image.Resampling.BICUBIC), (70, 70), True)
            if slot >= 5:
                im = source.crop(source.getbbox())
                n = 5 if slot == 5 else 7
                im = resize(im, (n, n))
            x, y, u, v = im.getbbox()
            parts.append((id, d + a, im.crop((x, y, u, v)), x - im.width // 2, y - im.height // 2))
for suit in [0, 1, 2, 3, 4, 5, 11]:
    if proof:
        break
    id = 1920 + suit
    opts = material(rows[446 + 5 * suit])
    for d in range(15):
        im = light("rg" + str(id) + "v" + str(d), ss=3, **opts)
        x, y, u, v = im.getbbox()
        parts.append((id, d, im.crop((x, y, u, v)), x - 36, y - 36))
page = Image.new("RGBA", (1024, 2048))
x = y = h = 0
data = {}
for id, d, im, u, v in sorted(parts, key=lambda t: -t[2].height):
    if x + im.width >= page.width:
        x = 0
        y = h
    page.paste(im, (x, y))
    rec = data.setdefault(id, [])
    rec.extend([0] * max(0, d * 6 + 6 - len(rec)))
    rec[d * 6 : d * 6 + 6] = [x, y, im.width, im.height, u, v]
    x += im.width + 1
    h = max(h, y + im.height + 1)
assert h <= page.height
print(len(data), h)
destination = root if proof else Path("public")
page.crop((0, 0, 1024, h)).save(destination / "mounted.webp", lossless=True)
(destination / "mounted.json").write_text(json.dumps(data, separators=(",", ":")))
for im, n in zip(sheets, ["relics-v7", "treasury", "oaths", "ancients"]):
    im.save(destination / (n + ".png"))
view = Image.new("RGB", (800, 80 * ((len(thumbs) + 9) // 10)), "#141323")
for i, t in enumerate(thumbs):
    view.paste(t, (i % 10 * 80, i // 10 * 80), t)
view.save(root / "check.png")
if not proof:
    marks.save("public/marks.png")
    for r in rows:
        if r.get("costume") in (0, 1, 2, 3, 4, 5, 11):
            r["mantle"] = 1920 + r["costume"]
    Path("public/regalia.json").write_text(json.dumps(rows, ensure_ascii=False, separators=(",", ":")))
