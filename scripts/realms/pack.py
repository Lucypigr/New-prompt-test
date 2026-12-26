"""Layer projection, modular encounters and identical draw contract for all expeditions."""

from paint import *
import court
from functools import lru_cache
from scipy.ndimage import gaussian_filter


@lru_cache(5)
def source(w):
    return court.build(w, scenery=True)


def backdrop(i, k):
    names, w, base, fire = spec(i)
    main = k >= 0
    if main:
        w = k
    s = source(w)
    floor = s.crop((0, 0, 624, 416)).convert("RGB")
    a = np.asarray(floor, float)
    y, x = np.mgrid[:416, :624]
    color = rgb(fire)
    # Alternate stone courses, woods and ornamental inlay between the campaign
    # and rifts sharing a region. Preserve the full gate and walkable margins.
    if not main:
        mat = [
            1,
            12,
            7,
            5,
            9,
            2,
            10,
            11,
            5,
            0,
            3,
            12,
            2,
            9,
            15,
            10,
            8,
            6,
            15,
            0,
            13,
            7,
            11,
            4,
            10,
            7,
            14,
            12,
            7,
            15,
        ][i]
        p = np.asarray(court.material(mat, 320, 215).crop((0, 0, 624, 416)), float)
        p = p * 44 / max(15, np.median(p))
        dist = np.minimum.reduce([x - 56, 568 - x, y - 98, 325 - y])
        ring = np.sqrt((x - 312) ** 2 + ((y - 194) * 1.45) ** 2)
        lane = [np.abs(x - 312), abs(y - 194), ring, abs(ring - 145), np.minimum(abs(x - 312), abs(y - 194))][
            i % 5
        ]
        weight = np.clip(dist / 14, 0, 1) * (0.25 + 0.56 * np.clip((lane - 34) / 31, 0, 1))
        weight = gaussian_filter(weight, 1)[:, :, None]
        a = a * (1 - weight) + np.clip(p, 6, 120) * weight
        a = a * 0.69 + a.mean(2)[:, :, None] * (0.15 + 0.35 * color / 255)
    # Local raking light reads the surface grain even without run-time normal maps.
    v = a.mean(2)
    dy, dx = np.gradient(v)
    a += np.clip(-dx * 0.52 - dy * 0.73 + (v - gaussian_filter(v, 1.6)) * 0.24, -17, 24)[:, :, None]

    def rgbimage(a):
        return Image.fromarray(np.clip(a, 0, 255).astype("uint8"))

    floor = rgbimage(a)

    def insert(piece, cx, cy):
        piece = ImageEnhance.Brightness(piece).enhance(0.63)
        pos = (cx - piece.width // 2, cy - piece.height // 2)
        alpha = piece.getchannel("A")
        floor.paste(
            (5, 5, 17),
            (pos[0] + 2, pos[1] + 5, pos[0] + 2 + piece.width, pos[1] + 5 + piece.height),
            alpha.filter(ImageFilter.GaussianBlur(3)),
        )
        floor.paste(piece, pos, alpha)

    pillar = light("pillar" + str(i), 2, False, **paint(i))
    lamp = light("lamp" + str(i), 2, False, **paint(i))
    shade = np.zeros_like(v)
    for d in (-1, 1):
        cx = 312 + d * ([138, 206, 253, 106][i % 4] if not main else 251)
        h = 54 if not main else 58
        piece = pillar if not main else pillar.resize((44, 75), Image.Resampling.NEAREST)
        if d < 0:
            piece = ImageOps.mirror(piece)
        insert(piece, cx, h)
        for u in ([51, 190] if not main and abs(cx - 312) != 206 and i % 3 == 0 else [50]):
            xx = 312 + d * u
            insert(lamp, xx, 52)
            shade += np.exp(-((x - xx) ** 2 + (y - 60) ** 2) / 640) * 0.24
        shade += np.exp(-((x - cx) ** 2 + (y - 72) ** 2) / 1650) * 0.19
        for cy in ([123, 279] if i % 3 == 0 else [138] if i % 3 == 1 else [274]):
            insert(lamp.resize((17, 48), Image.Resampling.NEAREST), 312 + d * 277, cy)
            shade += np.exp(-((x - 312 - d * 277) ** 2 + (y - cy) ** 2) / 1250) * 0.25
    a = np.asarray(floor, float) + shade[:, :, None] * color * 0.8
    floor = rgbimage(a)
    atlas = Image.new("RGBA", (1120, 1664))
    atlas.paste(floor)
    dais = s.crop((0, 416, 284, 600))
    rose = light("rose" + str(i), 2, False, **paint(i))
    dais.alpha_composite(rose)
    atlas.paste(dais, (624, 0))
    for j in range(3):
        obj = s.crop((384 + j * 80, 736, 464 + j * 80, 816))
        atlas.paste(obj, (624 + 80 * j, 320))
    atlas.paste(s.crop((0, 736, 384, 875)), (624, 184))
    atlas.paste(s.crop((370, 416, 388, 437)), (908, 0))
    return atlas


def assemble(i, k):
    atlas = backdrop(i, k)
    roles = roster(i)
    if k >= 0:
        roles[-1] = "b" + stages[k]
    path = Path(
        "public/campaign/" + campaign[k]["key"] + ".webp" if k >= 0 else "public/lands/" + ids[i] + ".webp"
    )
    kiln = Image.open("public/lands/kiln.webp") if i == 9 else None
    for j, code in enumerate(roles):
        size = 96 if j == 6 else 80

        def box(x, y):
            return x, y, x + size, y + size

        src = None if kiln else Image.open(root / f"{i}-{code}.png")
        for f in range(27):
            n = j * 27 + f
            x, y = (96 * (f % 11), 1376 + 96 * (f // 11)) if j == 6 else (80 * (n % 14), 416 + 80 * (n // 14))
            sprite = kiln.crop(box(x, y)) if kiln else src.crop(box(f % 9 * size, f // 9 * size))
            assert sprite.getbbox()
            atlas.paste(sprite, (x, y))
    atlas.save(path, lossless=True, method=3)
    print(path, flush=True)


def gallery():
    route = Image.new("RGB", (192, 26 * 64))
    for j, c in enumerate(campaign):
        im = Image.open("public/campaign/" + c["key"] + ".webp")
        route.paste(im.crop((0, 0, 624, 208)).resize((192, 64), court.L), (0, j * 64))
    route.save("public/campaign/route.webp", lossless=True)
    nav = Image.new("RGB", (192, 64 * 30))
    kings = Image.new("RGBA", (80, 80 * 30))
    cast = Image.new("RGBA", (480, 30 * 320))
    for i, key in enumerate(ids):
        im = Image.open("public/lands/" + key + ".webp")
        nav.paste(im.crop((72, 26, 552, 186)).resize((192, 64), court.L), (0, i * 64))
        for j in range(4):
            for u, f in enumerate([0, 1, 12, 15, 17, 19]):
                n = j * 27 + f
                x, y = (
                    (96 * (f % 11) + 5, 1376 + 96 * (f // 11) + 6)
                    if j == 3
                    else (80 * (n % 14), 416 + 80 * (n // 14))
                )
                obj = im.crop((x, y, x + 80, y + 80))
                cast.paste(obj, (u * 80, i * 320 + j * 80))
                if j == 3 and not u:
                    kings.paste(obj, (0, i * 80))
    nav.save("public/lands/chart.webp", lossless=True)
    kings.save("public/lands/lords.webp", lossless=True)
    for i, key in enumerate(ids):
        if i != 9:
            cast.crop((0, 320 * i, 480, 320 * i + 320)).save(
                "public/lands/" + key + "-cast.webp", lossless=True
            )


if __name__ == "__main__":
    if "gallery" in sys.argv:
        gallery()
    else:
        for i, k in (
            [(i, -1) for i in range(30) if i != 9] + [(r["family"], j) for j, r in enumerate(campaign)]
        )[int(sys.argv[1]) :: int(sys.argv[2])]:
            assemble(i, k)
