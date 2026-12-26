"""Compose bounded expedition sheets from commissioned rigs and the released Realms modules."""

import sys, json, re
from pathlib import Path
from functools import lru_cache

sys.path.insert(0, "scripts/realms")
import paint as P
from paint import root, Image, ImageEnhance, ImageOps, np, light
from scipy.ndimage import gaussian_filter

book = json.load(open("src/frontier.json"))
base = open("src/rifts.ts").read().split("export const regions: Region[] = [")[1].split("...outlands")[0]
native = [
    dict(foes=n, pack=list(map(int, p.split(","))))
    for p, n in re.findall(r"pack: \[([^\]]+)\],\s*foes: '([^']+)'", base)
] + book
colors = "bfff57 ffdc83 99f879 44ffde 97ddff ffc466 ff6821 d78aff ff6fac 98aaff".split()
metal = "466437 934929 315c42 194c59 335b95 9a5129 a23918 583972 842755 473574".split()
names = "瘴囊獸 金羽槍衛 棘冠根妖 泥伏蟹 霜脊獵狼 日輪蠍 雙爐巨像 招魂棺 育卵飛蛾 軌道邪眼".split()
moves = "離開膨脹毒囊與殘留毒池 側閃金槍衝鋒再攻護衛 分散根妖與受療敵群 離開泥紋避開伏擊 別被冰牙封在中央 從日輪雙側撤離 繞開熔爐連鎖爆燃 優先擊破招魂棺阻止還魂 擊殺育母防止孵化 小心扭曲的弧線彈".split()
roles = [3, 2, 4, 5, 3, 5, 5, 4, 4, 1]
recipes = []
rows = []
for i, line in enumerate(open("scripts/deeps/list.txt")):
    name, boss, w, g, a, b, layout = line.split()
    f, v = divmod(i, 7)
    w, g, a, b = map(int, (w, g, a, b))
    z = book[((f * 7 + v * 3) % 22)].copy()
    m = book[(f * 2 + v) % 22]
    pack = [roles[f]]
    crew = [names[f]]
    helpers = []
    for src in [a, b]:
        o = native[src]
        for j in [(v + src + t) % 3 for t in range(3)]:
            k = list(dict.fromkeys(o["pack"]))[j]
            if k not in pack:
                helpers.append((src, j))
                pack.append(k)
                crew.append(o["foes"].split("、")[j])
                break
    hue = "#" + colors[f]
    z.update(
        id="deep" + str(i),
        name=name,
        boss=boss,
        layout=layout,
        level=2 + (f + v) % 3,
        foes="、".join(crew),
        intro=moves[f],
        tip=moves[f] + "，" + z["tip"],
        hue=hue,
        pack=pack + [pack[int(k)] for k in ["1212", "2011", "1120", "2211", "0122", "0211", "2120"][v]],
        theme="地底 城邦 森境 潮域 冰原 荒漠 熔爐 幽冥 異化 深淵".split()[f],
        event=name[:2] + ["殘卷", "遺珍", "祭器", "回憶", "密契", "封蠟", "殘響"][v],
        boon=name[:2] + m["boon"],
        art=[name, m["art"][1], *crew, boss],
    )
    z["colors"] = m["colors"][:3] + [hue] + m["colors"][4:]
    rows.append(z)
    recipes.append((w, g, helpers))


def manifest(n):
    Path("src/deeps.json").write_text(json.dumps(rows[:n], ensure_ascii=False, indent=2) + "\n")


@lru_cache(8)
def tile(j):
    path = "lands/" + P.ids[j] if j < 30 else "campaign/" + P.campaign[j - 30]["key"]
    return Image.open("public/" + path + ".webp").convert("RGBA")


def pos(j, f):
    n = j * 27 + f
    return (96 * (f % 11), 1376 + 96 * (f // 11), 96) if j == 6 else (80 * (n % 14), 416 + 80 * (n // 14), 80)


def cut(im, j, f):
    x, y, u = pos(j, f)
    return im.crop((x, y, x + u, y + u))


def make(i):
    f, v = divmod(i, 7)
    w, g, helpers = recipes[i]
    P.spec = lambda _: ([], 0, metal[f], colors[f])
    dest = tile(w).copy()
    y, x = np.mgrid[:416, :624]
    rgb = P.rgb(colors[f])
    ground = np.asarray(tile(g).crop((0, 0, 624, 416)), float)[:, :, :3]
    orig = np.asarray(dest.crop((0, 0, 624, 416)), float)[:, :, :3]
    dx = abs(x - 312)
    dy = abs(y - 201)
    lane = [
        dx,
        dy,
        np.hypot(dx, dy * 1.5) - 124,
        dx - 2 * dy,
        np.minimum(dx, dy),
        dx + dy * 1.5 - 125,
        np.sin(y / 32) * 57 + 312 - x,
    ][v]
    mask = np.minimum.reduce([244 - dx, y - 100, 322 - y, abs(lane) - 16])
    k = gaussian_filter(np.clip(mask / 10, 0, 1), 1)[:, :, None] * 0.86
    a = orig * (1 - k) + ground * k
    a = a * 0.74 + a.mean(2)[:, :, None] * (0.09 + 0.27 * rgb / 255)
    landmark = light("site" + str(i), 2, False, **P.paint(0))
    surface = np.array(landmark)
    grain = np.random.default_rng(i).normal(0.9, 0.13, surface.shape[:2])
    surface[:, :, :3] = np.clip(surface[:, :, :3] * grain[:, :, None], 0, 255)
    landmark = Image.fromarray(surface)
    floor = Image.fromarray(np.clip(a, 0, 255).astype("uint8")).convert("RGBA")
    glow = np.zeros_like(x, float)
    for d in [-1, 1]:
        u = 312 + d * [162, 95, 222, 151, 116, 183, 230][v]
        piece = ImageEnhance.Brightness(landmark).enhance(0.68)
        if d < 0:
            piece = ImageOps.mirror(piece)
        floor.alpha_composite(piece, (u - 66, -2))
        glow += np.exp(-((x - u) ** 2 + (y - 59) ** 2) / 1650)
        for p in [0, 1]:
            mini = piece.resize((49, 48), Image.Resampling.LANCZOS)
            floor.alpha_composite(mini, (288 + d * 275, 83 + p * 168))
    a = np.asarray(floor, float)[:, :, :3] + glow[:, :, None] * rgb * 0.12
    dest.paste(Image.fromarray(np.clip(a, 0, 255).astype("uint8")), (0, 0))
    dest.paste(tile(g).crop((624, 0, 908, 184)), (624, 0))
    dest.paste(tile(helpers[0][0]).crop((624, 320, 864, 400)), (624, 320))
    for j in range(3):
        obj = dest.crop((624 + 80 * j, 320, 704 + 80 * j, 400))
        if j == 0:
            obj = Image.new("RGBA", (80, 80))
            obj.alpha_composite(landmark.resize((52, 48), Image.Resampling.LANCZOS), (14, 21))
        elif j == 2:
            obj.alpha_composite(landmark.resize((31, 28), Image.Resampling.LANCZOS), (25, 32))
        dest.paste(obj, (624 + 80 * j, 320))
    for j in range(7):
        if j % 3 == 0:
            code = "neb"[j // 3] + "deep" + str(f) + "_"
            if j == 6 and v:
                code = "bcrown" + str(i) + "_"
            path = root / f"{10+f}-{code}.png"
            if not path.exists():
                P.render(10 + f, code)
            rig = Image.open(path)
        for t in range(27):
            u, b, s = pos(j, t)
            if j % 3 == 0:
                l, h = t % 9 * s, t // 9 * s
                obj = rig.crop((l, h, l + s, h + s))
            else:
                donor, r = helpers[j % 3 - 1]
                obj = cut(tile(donor), r + 3 * (j // 3), t)
            assert obj.getbbox()
            dest.paste(obj, (u, b))
    dest.save("public/lands/deep" + str(i) + ".webp", lossless=True, method=3)
    print(i, flush=True)


def gallery(n):
    for stem, width, h, mode in [("chart", 192, 64, "RGB"), ("lords", 80, 80, "RGBA")]:
        sheet = Image.new(mode, (width, h * (30 + n)))
        sheet.paste(Image.open("public/lands/" + stem + ".webp").crop((0, 0, width, h * 30)))
        for i in range(n):
            im = Image.open("public/lands/deep" + str(i) + ".webp")
            if stem == "chart":
                piece = im.crop((72, 26, 552, 186)).resize((192, 64), Image.Resampling.LANCZOS)
                cast = Image.new("RGBA", (480, 320))
                for j in range(4):
                    for t, time in enumerate((0, 1, 12, 15, 17, 19)):
                        mob = cut(im, 6 if j == 3 else j, time)
                        cast.paste(mob.crop((5, 6, 85, 86)) if j == 3 else mob, (80 * t, 80 * j))
                cast.save(f"public/lands/deep{i}-cast.webp", lossless=True)
            else:
                piece = cut(im, 6, 0).crop((5, 6, 85, 86))
            sheet.paste(piece, (0, h * (30 + i)))
        sheet.save("public/lands/" + stem + ".webp", lossless=True)


if sys.argv[1] == "manifest":
    manifest(70)
elif sys.argv[1] == "gallery":
    n = int(sys.argv[2])
    gallery(n)
    manifest(n)
else:
    for i in map(int, sys.argv[1:]):
        make(i)
