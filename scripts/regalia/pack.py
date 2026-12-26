"""Quantize light, pack trimmed attachment pivots, and replace only item cells."""

import sys, json

sys.path.insert(0, "scripts/kiln")
from finish import light, palette, np, Image, root, maximum_filter
from design import rows, Path

summit = "summit" in sys.argv
if summit:
    from summit import collection

    rows = list(collection())
proof = "proof" in sys.argv or summit
sheets = [Image.open("public/" + n + ".png").convert("RGBA") for n in ("relics-v7", "treasury", "oaths")] + [
    Image.new("RGBA", (768, 768))
]
if summit:
    sheets[3] = Image.open("public/ancients.png").convert("RGBA")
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


def icon_pages():
    """Render interface pages from the separate Blender camera. Keep legacy world atlases intact."""
    from summit import collection
    from math import ceil

    equipment = [r for r in rows if "costume" not in r and r["slot"] < 7] + list(collection())
    pilot = "proof" in sys.argv
    if pilot:
        equipment = [r for r in equipment if (root / f"rg{r['id']}s.npy").exists()]
    pages = [
        [r for r in equipment if r["id"] < 1280],
        [r for r in equipment if 1280 <= r["id"] < 1536],
        [r for r in equipment if r["id"] >= 1536],
        [r for r in equipment if r["slot"] == 0],
    ]
    manifest = []
    for i, group in enumerate(pages):
        tall = i == 3
        w, h, cols = (80, 192, 12) if tall else (96, 96, 16)
        if pilot:
            cols = min(len(group), 8)
        page = Image.new("RGBA", (w * cols, h * ceil(len(group) / cols)))
        manifest.append([r["id"] for r in group])
        for j, r in enumerate(group):
            im = light("rg%d%s" % (r["id"], "u" if tall else "s"), ss=2, actor=False, **material(r))
            x,y,u,v = im.getbbox()
            assert min(x,y,w-u,h-v) >= 3 and max(abs(x+u-w),abs(y+v-h)) <= 4, (r["id"], im.getbbox())
            im = resize(im, (w,h), True)
            page.paste(im, (j % cols * w, j // cols * h))
        page.save((root if pilot else Path("public")) / f"gear-{i}.webp", lossless=True, method=6)
    print("icon pages", [len(ids) for ids in manifest])
    if not pilot:
        assert len(set(sum(manifest[:3], []))) == len(equipment)
        Path("public/iconPages.json").write_text(json.dumps(manifest, separators=(",", ":")) + "\n")


if "icons" in sys.argv:
    icon_pages()
    sys.exit()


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
if summit:
    assert len(data) == 14 or "pilot" in sys.argv, "Use an isolated pilot directory for partial bakes"
    # Keep every original pivot unchanged, including older costumes.
    mounts = json.loads(Path("public/mounted.json").read_text())
    mounts = {k: v for k, v in mounts.items() if not 1760 <= int(k) < 1774}
    offset = max(v[i + 1] + v[i + 3] for v in mounts.values() for i in range(0, len(v), 6)) + 1
    merged = Image.new("RGBA", (1024, offset + h))
    merged.paste(Image.open("public/mounted.webp").crop((0, 0, 1024, offset)))
    merged.paste(page.crop((0, 0, 1024, h)), (0, offset))
    for v in data.values():
        for j in range(1, len(v), 6):
            v[j] += offset
    merged.save("public/mounted.webp", lossless=True)
    Path("public/mounted.json").write_text(json.dumps({**mounts, **data}, separators=(",", ":")))
    sheets[3].save("public/ancients.png")
    proof = True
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
