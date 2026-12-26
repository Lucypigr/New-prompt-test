"""ABYSSFALL campaign-only sprite and court baker. No runtime resampling."""

from pathlib import Path
from PIL import Image, ImageDraw, ImageFilter, ImageOps, ImageEnhance
import numpy as np
from scipy.ndimage import distance_transform_edt, label
from math import sin, cos, pi
import json, sys

root = Path("scripts/masters")
out = Path("public/campaign")
data = json.load(open("src/campaign.json"))
lands = json.load(open("src/frontier.json"))
L = Image.Resampling.LANCZOS
tiles = Image.open(root / "tiles.webp").convert("RGB")
floors = [0, 1, 2, 3, 4, 5, 5, 6, 7, 8, 5, 9, 7, 10, 12, 1, 11, 11, 14, 13, 14, 8, 4, 15, 10, 15]
secondary = [2, 0, 0, 7, 2, 1, 3, 5, 3, 2, 2, 10, 14, 9, 9, 11, 4, 10, 13, 12, 4, 14, 15, 14, 15, 4]


def ink(a):
    return Image.fromarray(np.clip(a, 0, 255).astype("uint8"))


def material(n, w, h):
    x, y = n % 4 * 256, n // 4 * 256
    im = tiles.crop((x + 4, y + 4, x + 252, y + 252)).resize((w, h), L)
    # Mirror the actual edge texels to match mortar courses on both axes.
    sheet = Image.new("RGB", (w * 2, h * 2))
    for i in range(2):
        tile = ImageOps.mirror(im) if i else im
        sheet.paste(tile, (i * w, 0))
        sheet.paste(ImageOps.flip(tile), (i * w, h))
    return sheet


def surface(n):
    w = Image.open(root / f"wall{n}.webp").convert("RGB")
    # Lay weathered edging over a continuous central pavement.
    a, b = floors[n], secondary[n]
    base = material(a, 340, 239)
    if a in (12, 15):
        base = material(a, 470, 283).crop((0, 0, 470, 283)).resize((624, 270), L)
    side = material(b, 316, 180)
    Y, X = np.mgrid[:270, :624]
    grain = np.array(side.crop((0, 0, 624, 270)).convert("L"))
    d = np.minimum(np.minimum(X, 623 - X) * 0.58, np.minimum(Y, 269 - Y))
    border = np.clip((39 - d + 0.18 * (grain - 74) + 8 * np.sin(X * 0.06 + Y * 0.017 + n)) / 26, 0, 1)
    if a in (12, 15):
        border *= 0.55
    floor = Image.composite(side.crop((0, 0, 624, 270)), base.crop((0, 0, 624, 270)), ink(border * 255))
    pix = np.asarray(floor, dtype=float)
    lum = pix.mean(2)
    # Match the game's midnight values while keeping worn specular ridges.
    gain = 40 / max(25, np.median(lum))
    shadow = 0.54 + 0.46 * np.clip(d / 41, 0, 1)
    light = np.exp(-((X - 315) ** 2 / 48000 + (Y - 109) ** 2 / 8500))
    c = np.array([0.82, 0.93, 1.09])
    rgb = (pix * 0.77 + lum[:, :, None] * 0.23) * gain * c
    rgb = np.clip(rgb, 0, 118) * (0.77 + 0.22 * light)[:, :, None] * shadow[:, :, None] + [4, 6, 14]
    im = Image.new("RGB", (624, 416))
    im.paste(ink(rgb), (0, 88))
    # The playable edge stays at y=96. Stage masonry extends down the flanks.
    im.paste(w.crop((0, 18, 624, 116)), (0, 0))
    rim = w.crop((0, 103, 624, 116))
    parapet = ImageEnhance.Brightness(w.crop((0, 30, 624, 105))).enhance(0.38)
    im.paste(parapet, (0, 341))
    im.paste(rim.resize((624, 16)), (0, 325))
    for i in [0, 1]:
        band = w.crop((0, 24, 75, 116)).resize((56, 114), L)
        band = ImageEnhance.Brightness(band).enhance(0.65)
        if i:
            band = ImageOps.mirror(band)
        for y in (96, 218):
            im.paste(band, (568 * i, y))
        edge = rim.crop((0, 0, 235, 13)).transpose(Image.Transpose.ROTATE_90)
        im.paste(edge, (51 if not i else 560, 96))
    ar = np.asarray(im, dtype=float)
    y, x = np.mgrid[:416, :624]
    shade = np.clip(
        1.06 - 0.36 * ((x - 312) / 324) ** 4 - 0.55 * (np.maximum(0, y - 326) / 89) ** 1.4, 0.26, 1
    )
    ar = ar * shade[:, :, None]
    ar += np.array([3, 3, 8])
    z = ar.mean(2)
    dy, dx = np.gradient(z)
    relief = (
        128
        - (dy * 1.35 + dx) * 0.48
        - np.maximum(0, np.array(ink(z).filter(ImageFilter.GaussianBlur(3))) - z) * 0.4
    )
    return ink(ar), ink(np.clip(relief, 74, 192)).convert("RGB"), rim


# Each rig has paired leg or tendril chains, torso, and separately keyed wings,
# grasping arms or muzzle. Keys: rest x2, locomotion x6, wind x3, strike x3,
# recoil and three stages of collapse. Pivots in local silhouette coordinates.
wing = set("angel owl seraph moth wasp queen bat bird roc".split())
swim = set(
    "jelly fish kraken banshee wraith wraith veil mage shaman seer lamp eye wheel orrery watcher bloom vine pod".split()
)
low = set("hound wolf lynx rhino jackal lion basilisk wyrm asp drake guardian".split())
shell = set("crab tidecrab scarab sunbug spider widow scorpion emperor".split())
# Leading hand / weapon cut from shoulder to lower wrist. End points authored
# for exposed props that sit above or below a conventional elbow.
hands = {
    "archer": (0.39, 0.34, 0.56),
    "pike": (0.53, 0.38, 0.68),
    "admiral": (0.48, 0.46, 0.78),
    "anchor": (0.44, 0.53, 0.93),
    "mage": (0.54, 0.26, 0.57),
    "monk": (0.55, 0.27, 0.64),
    "knight": (0.55, 0.35, 0.78),
    "tidecrab": (0.50, 0.49, 0.99),
    "pirate": (0.45, 0.47, 0.66),
    "lancer": (0.54, 0.35, 0.71),
    "axe": (0.50, 0.39, 0.82),
    "giant": (0.57, 0.34, 0.88),
}


def joint_parts(unit, name):
    W, H = unit.size
    Y, X = np.mgrid[:H, :W]
    x = X / W
    y = Y / H
    if name == "wyrm":
        return [(unit, (W // 2, H // 2), "coil", 0)]
    if name in ("wheel", "orrery", "eye", "pod"):
        return [(unit, (W // 2, H // 2), "orb", 0)]
    if name in wing:
        arms = [
            ((x < 0.38) & (y < 0.67 - 0.40 * x), 0.37, 0.4, 1),
            ((x > 0.67) & (y < 0.50 + 0.32 * (x - 0.67)), 0.67, 0.39, -1),
        ]
    elif name in ("harvest", "vine", "bloom", "watcher", "emperor", "scorpion"):
        # Keep scythe, scorpion tail and long vines anchored across the torso.
        arms = [((x > 0.64) & (y > 0.5), 0.65, 0.57, 1)]
    else:
        u, v, h = hands.get(name, (0.60, 0.36, 0.71))
        if name in low or name in shell:
            u, v, h = 0.68, 0.32, 1.0
        arms = [((x > u) & (y > v - 0.10 - (x - u) * 1.55) & (y < h + 0.2 * (x - u)), u, v + 0.04, 1)]
    parts = []
    used = np.zeros_like(x, dtype=bool)

    def add(mask, px, py, kind, side):
        nonlocal used
        img = unit.copy()
        alpha = np.asarray(unit.getchannel("A"))
        # Keep the original texture in the seam underpaint, behind every moving limb.
        visible = mask & ~used
        if kind == "body":
            distance = distance_transform_edt(~(visible & (alpha > 120)))
            patch = (distance <= max(3, W * 0.105)) & (alpha > 120) & ~visible
            rgba = np.array(unit)
            rgba[patch, :3] = rgba[patch, :3] * 0.64
            rgba[~patch] = 0
            parts.append((Image.fromarray(rgba), (W // 2, H // 2), "lining", 0))
        img.putalpha(ink(alpha * visible))
        used |= mask
        if img.getbbox():
            parts.append((img, (round(px * W), round(py * H)), kind, side))

    for mask, px, py, s in arms:
        add(mask, px, py, "wing" if name in wing else "arm", s)
    for j in [-1, 1]:
        line = 0.71 if name not in low | shell else 0.65
        add((y > line) & ((x - 0.5) * j > 0), 0.5 + 0.18 * j, line, "leg", j)
    add(~used, 0.5, 0.65, "body", 0)
    return parts


def sprite(unit, name, boss):
    unit = unit.crop(unit.getbbox())
    unit.thumbnail((73, 62) if boss else (49, 43), L)
    unit = ImageEnhance.Color(unit).enhance(1.32)
    unit = ImageEnhance.Contrast(unit).enhance(1.19)
    unit = ImageEnhance.Brightness(unit).enhance(1.24)
    unit = unit.filter(ImageFilter.UnsharpMask(1, 82, 3))
    w, h = unit.size
    parts = joint_parts(unit, name)
    for f in range(18):
        run = 2 <= f <= 7
        phase = (f - 2) * pi / 3
        stride = sin(phase) if run else 0
        load = [0, 0.35, 0.72, 1][f - 7] if 8 <= f <= 10 else 0
        strike = {11: 1, 12: 0.69, 13: 0.28}.get(f, 0)
        death = max(0, (f - 14) / 3)
        hurt = f == 14
        floaty = name in swim | wing
        bob = sin(f * 1.6) * 2 if floaty else -2 * abs(stride) if run else -int(f == 1)
        dx = round(5 * strike - 3 * load - 4 * hurt - 6 * death)
        dy = round(bob + 4 * load - 2 * strike + 2 * hurt - 4 * floaty)
        canvas = Image.new("RGBA", (128, 128))
        for image, (u, v), kind, side in sorted(
            parts, key=lambda z: ["lining", "wing", "leg", "body", "arm", "orb", "coil"].index(z[2])
        ):
            angle = 0
            ax = ay = 0
            if kind == "coil":
                # Bend the entire neck continuously. The bottom coil stays planted.
                image = Image.new("RGBA", canvas.size)
                for row in range(h):
                    neck = 1 - row / h
                    wave = sin((phase if run else f * 0.7) + neck * 4)
                    offset = neck * (wave * (4 if run else 2) + 9 * strike - 6 * load)
                    image.paste(unit.crop((0, row, w, row + 1)), (16 + round(offset), row))
                ax = -16
            if kind == "orb":
                angle = f * 60 if run and name == "wheel" else 19 * load - 15 * strike + sin(f) * 5
            if f == 1 and kind in ("body", "lining"):
                ay = -1
            if kind == "wing":
                angle = side * (sin(f * pi / 3) * 16 - 22 * load + 26 * strike + death * 55)
                ay = death * 10
            elif kind == "arm":
                angle = load * 29 - strike * 24 + stride * 6 + hurt * 15 - death * 50
                if name in swim | low:
                    angle *= 0.54
                if name in ("archer", "bow", "sniper", "turret"):
                    angle = load * 6 + strike * 5 + stride * 4 - death * 29
                ax = 2 * strike
            elif kind == "leg":
                angle = side * (stride * 15 - load * 7 + strike * 6 + death * 33)
                ay = -max(0, side * cos(phase)) * 3 if run else 0
                if not floaty:
                    ay -= dy * 0.76
                if floaty:
                    angle = side * 8 * sin(f * 1.9) + death * side * 35
            turn = death * 68 + hurt * 6 + load * 3 - 5 * strike
            # Articulated local turn then global fall about the pelvis.
            part = Image.new("RGBA", canvas.size)
            ox, oy = 64 - w // 2, 84 - h
            part.paste(image, (ox + round(ax), oy + round(ay)))
            part = part.rotate(angle, center=(ox + u, oy + v))
            part = part.rotate(turn, center=(64, 84 - h * 0.38))
            canvas.alpha_composite(part)
        # Seal joint seams underneath the armor, leaving negative spaces clear.
        a = canvas.getchannel("A").point(lambda v: 255 if v >= 117 else 0)
        # At game resolution a rotated tip can round across the joint. Bridge only
        # neighboring parts with a dark tendon. Remove isolated subpixel debris.
        canvas.putalpha(a)
        hull = a.filter(ImageFilter.MaxFilter(3))
        labels, n = label(np.array(hull), np.ones((3, 3)))
        if n > 1:
            size = np.bincount(labels.ravel())
            main = np.argmax(size[1:]) + 1
            dist, nearest = distance_transform_edt(labels != main, return_indices=True)
            trim = np.asarray(a).copy()
            for idx in range(1, n + 1):
                if idx == main:
                    continue
                mask = (labels == idx) & (trim > 0)
                y, x = np.unravel_index(np.argmin(np.where(mask, dist, np.inf)), dist.shape)
                if mask.sum() < 5 or dist[y, x] > 7:
                    trim[labels == idx] = 0
                    continue
                v, u = nearest[:, y, x]
                pen = ImageDraw.Draw(canvas)
                pen.line((x, y, u, v), fill=canvas.getpixel((x, y)), width=2)
                seal = Image.fromarray(trim.copy())
                ImageDraw.Draw(seal).line((x, y, u, v), fill=255, width=2)
                trim = np.array(seal)
            a = Image.fromarray(trim)
            canvas.putalpha(a)
        box = a.getbbox()
        if not box:
            raise ValueError(name)
        if death:
            dy = 84 - box[3]
        if not floaty and not death:
            dy = 84 - box[3]
        dx = max(19 - box[0], min(dx, 109 - box[2]))
        dy = max(11 - box[1], min(dy, 101 - box[3]))
        hull = a.filter(ImageFilter.MaxFilter(3))
        under = Image.new("RGBA", canvas.size, (9, 8, 22))
        under.putalpha(hull)
        under.alpha_composite(canvas)
        tile = Image.new("RGBA", (96, 96))
        tile.paste(under, (-16 + dx, -8 + dy))
        left, top, right, bottom = tile.getbbox()
        assert min(left, top, 96 - right, 96 - bottom) >= 1, (name, f, tile.getbbox())
        yield tile


def build(n, scenery=False):
    entry = data[n]
    key = entry["key"]
    names = lands[entry["family"] - 8]["art"][2:6]
    # Final ruler is a winged humanoid, independent of orbit's floating planet rig.
    if key == "moon":
        names[-1] = "seraph"
    if key == "vault":
        names[-1] = "giant"
    base, relief, rim = surface(n)
    atlas = Image.new("RGBA", (1200, 1296))
    atlas.paste(base, (0, 0))
    atlas.paste(relief, (0, 880))
    # Carved banks have their own material and recessed top, instead of repeating floor tiles.
    trench = material(secondary[n], 215, 125).crop((0, 0, 384, 96))
    trench = ImageEnhance.Brightness(trench).enhance(0.42)
    atlas.paste(trench, (0, 736))
    atlas.paste(rim.crop((0, 0, 384, 9)), (0, 832))
    atlas.paste(rim.crop((0, 4, 384, 13)), (0, 841))
    atlas.paste(rim.crop((0, 0, 24, 5)).transpose(Image.Transpose.ROTATE_90), (0, 851))
    # Separate boss dais uses a hand-painted medallion in the original projection.
    dais = material(15 if n % 2 else 12, 284, 184).crop((0, 0, 284, 184))
    dais = ImageEnhance.Brightness(dais).enhance(0.48)
    mask = Image.new("L", dais.size)
    ImageDraw.Draw(mask).ellipse((1, 2, 282, 181), fill=175)
    dais.putalpha(mask.filter(ImageFilter.GaussianBlur(2)))
    atlas.paste(dais, (0, 416))
    if not scenery:
        units = Image.open(root / f"fauna{n}.webp").convert("RGBA")
        for j, name in enumerate(names):
            unit = units.crop((j * 160, 0, j * 160 + 160, 160))
            for f, tile in enumerate(sprite(unit, name, j == 3)):
                atlas.paste(tile, (624 + (f % 6) * 96, 96 * (j * 3 + f // 6)))
    sets = [
        (0, 1, 4),
        (2, 3, 4),
        (5, 2, 14),
        (6, 7, 9),
        (8, 9, 1),
        (10, 11, 0),
        (11, 6, 9),
        (12, 11, 10),
        (13, 7, 6),
        (14, 11, 5),
        (11, 5, 9),
        (15, 16, 17),
        (16, 18, 0),
        (15, 19, 4),
        (17, 8, 15),
        (2, 18, 1),
        (18, 22, 23),
        (19, 18, 16),
        (23, 21, 14),
        (20, 21, 8),
        (22, 9, 7),
        (14, 22, 6),
        (9, 8, 18),
        (23, 17, 22),
        (7, 16, 13),
        (23, 8, 9),
    ]

    def accessory(id, width, height):
        x = id % 5 * 160
        obj = Image.open(root / f"props{id//5}.webp").convert("RGBA").crop((x, 0, x + 160, 160))
        obj = obj.crop(obj.getbbox())
        obj.thumbnail((width, height), L)
        obj.putalpha(obj.getchannel("A").point(lambda a: 255 if a >= 119 else 0))
        return obj

    for j, id in enumerate(sets[n]):
        piece = accessory(id, 43, 53)
        atlas.paste(piece, (384 + j * 80 + 40 - piece.width // 2, 736 + 65 - piece.height))
    atlas.paste(accessory(24, 54, 45), (300, 416))
    # Baked edge scatter, below collisions. Use asymmetry to break reflected courses.
    for j, (x, y) in enumerate([(66, 123), (530, 301), (548, 140), (91, 323)]):
        obj = accessory(sets[n][(n + j) % 3], 26 + (j * 9) % 14, 37)
        obj = ImageEnhance.Brightness(obj).enhance(0.65)
        atlas.paste(obj, (x - obj.width // 2, y - obj.height), obj)
    # Four corner reliefs for each cut and a regional badge on the boss dais.
    ornament = accessory(sets[n][1], 18, 21)
    atlas.paste(ornament, (370, 416))
    medal = accessory(sets[n][2], 88, 82)
    badge = ImageEnhance.Color(medal).enhance(0.42)
    badge.putalpha(badge.getchannel("A").point(lambda v: v // 3))
    atlas.paste(badge, (142 - badge.width // 2, 508 - badge.height // 2), badge)

    if scenery:
        return atlas
    atlas.save(out / (key + ".webp"), lossless=True, method=3)
    return base


def bake():
    for i in map(int, sys.argv[1:] or range(26)):
        build(i)
        print(i, flush=True)
    if not sys.argv[1:]:
        previews = Image.new("RGB", (192, 64 * 26))
        for i, row in enumerate(data):
            im = Image.open(out / (row["key"] + ".webp"))
            previews.paste(im.crop((0, 0, 624, 208)).resize((192, 64), L), (0, 64 * i))
        previews.save(out / "route.webp", lossless=True)


if __name__ == "__main__":
    raise SystemExit("Use scripts/realms/pack.py for the current campaign atlas format")
