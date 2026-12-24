"""Original ABYSSFALL pixel tiles and depth sprites. Run at repository root with Python 3 + Pillow."""

from PIL import Image, ImageDraw
from math import sin, cos, pi, hypot
import random as R, json
from pathlib import Path

r = R.randint
pick = R.choice


def pal(s):
    return ["#" + c for c in s.split()]


ink, night, steel, silver, gilt, lit, flame, cream = pal(
    "0a0c19 161729 57647b acb9be d39649 ffd17a fc762e fff0b2"
)
wood = pal("170f1c 2e1922 4b2826 693b2d 96503a bc7751 db9961")
slate = pal("111427 1e2134 303448 454959 5b6269 7f8983 adb6a2")
brick = pal("1c1825 382333 5b2c39 873a39 b4553d e3774c f5ac62")
spruce = pal("0a1420 10212a 163532 215044 346445 567947 91a04d")
moss = pal("10181f 15272c 263c31 344d32 516735 829045 b4be62")
blue = pal("0d1427 18243e 223655 345172 456d88 6495a3 94c7c1")
purple = pal("14122a 241d41 3c2c57 574072 805b93 b481ac e1b7d0")
ice = pal("0b162c 122847 184563 24758a 51b2bc 89e1d7 d4fff7")


def canvas(w, h, bg=None, dx=0, dy=0):
    global im, D, X, Y
    im = Image.new("RGBA", (w, h), bg)
    D = ImageDraw.Draw(im)
    X, Y = dx, dy


def dot(x, y, c):
    D.point((int(x + X), int(y + Y)), c)


def box(x, y, w, h, c):
    if w > 0 and h > 0:
        D.rectangle((int(X + x), int(Y + y), int(X + x + w - 1), int(Y + y + h - 1)), c)


def line(c, *pts, w=1):
    D.line([(int(x + X), int(y + Y)) for x, y in pts], c, w)


def poly(c, *pts):
    D.polygon([(int(x + X), int(y + Y)) for x, y in pts], c)


def oval(x, y, a, b, c):
    D.ellipse((X + x - a, Y + y - b, X + x + a, Y + y + b), c)


def ring(x, y, a, b, c):
    D.ellipse((X + x - a, Y + y - b, X + x + a, Y + y + b), outline=c)


def block(x, y, w, h, P=slate, i=3):
    box(x, y, w, h, P[0])
    box(x + 1, y, w - 2, h - 1, P[i])
    box(x + 1, y, w - 2, 1, P[i + 1])
    box(x + 1, y + 1, 1, h - 2, P[i + 1])
    box(x + w - 2, y + 1, 1, h - 2, P[i - 1])


def beam(x, y, w, h, P=wood):
    block(x, y, w, h, P, 3)
    for i in range((w + h) // 6):
        box(
            x + r(1, w - 2),
            y + r(1, h - 2),
            1 if h > w else r(1, 3),
            1 if w > h else r(1, 3),
            pick(P[1:6]),
        )


def wall(x, y, w, h, P=slate):
    box(x, y, w, h, P[0])
    for j in range(y, y + h - 4, 6):
        a = x
        while a < x + w - 3:
            b = min(r(8, 18), x + w - a)
            block(a, j, b, 6, P, pick([2, 2, 3, 3, 4]))
            dot(a + 2, j + 1, P[5])
            dot(a + b - 3, j + 3, P[1])
            a += b


def bush(x, y, a, P):
    for i in range(10):
        u = x + r(-a, a)
        v = y + r(-a // 2, a // 2)
        b = r(3, 6)
        oval(u, v, b, b - 1, P[0])
        oval(u, v - 2, b - 1, b - 2, P[2])
        for j in range(7):
            tx = u + r(-b + 1, b - 1)
            ty = v + r(-b, 1)
            box(tx, ty, r(1, 3), r(1, 2), P[r(3, 5) if ty < v - 2 else r(1, 3)])
        box(u - 2, v - b, 2, 1, P[5])


def tree(x, y, s, P):
    beam(x - s // 6, y - s, max(4, s // 3), s)
    for side in [-1, 1]:
        line(wood[2], (x, y - 9), (x + side * s // 3, y), w=3)
        line(wood[4], (x, y - 12), (x + side * s // 3, y - 1))
    for j in range(4):
        a = s - j * s // 6
        v = y - s + j * (-s // 3)
        for dx in range(-a, a, 6):
            bush(x + dx, v + int(sin(dx) * 4), 6, P)
        line(P[2], (x - a, v + 3), (x, v - 8), (x + a, v))
        for i in range(a * 2):
            u = x + r(-a, a)
            b = v + r(-7, 3)
            box(u, b, r(1, 3), 1, P[pick([3, 4, 5, 6])])


def rock(x, y, a, P=slate):
    poly(ink, (x - a, y), (x - a + 2, y - a), (x, y - a - 3), (x + a, y - 4), (x + a - 2, y + 2))
    poly(P[2], (x - a + 1, y), (x - a + 3, y - a), (x, y - a - 2), (x + a - 1, y - 4), (x + a - 2, y))
    poly(P[4], (x - a + 2, y - 4), (x - a + 3, y - a), (x, y - a - 2), (x + a - 3, y - 6), (x, y - 3))
    line(P[5], (x - a + 3, y - a), (x - 1, y - a - 2), (x + 2, y - a))


def barrel(x, y):
    oval(x, y - 2, 7, 2, ink)
    for a in range(-6, 7):
        h = 12 - (a // 4) ** 2
        line(wood[2 if a % 4 == 0 else 5 - abs(a + 2) // 3], (x + a, y - h - 2), (x + a, y - 1))
    for b in [4, 11]:
        line(ink, (x - 6, y - b), (x, y - b + 1), (x + 6, y - b), w=3)
        line(steel, (x - 6, y - b), (x, y - b + 1), (x + 6, y - b))
        dot(x - 3, y - b, silver)
    oval(x, y - 14, 6, 2, wood[5])
    oval(x, y - 14, 5, 1, wood[2])


def crate(x, y):
    block(x - 8, y - 16, 16, 16, wood, 2)
    for i in [-7, 4]:
        beam(x + i, y - 16, 4, 16)
    line(wood[5], (x - 6, y - 14), (x + 6, y - 2), w=2)
    for j in [-16, -4]:
        beam(x - 8, y + j, 16, 4)


def lantern(x, y):
    box(x - 4, y - 6, 9, 11, ink)
    box(x - 3, y - 5, 7, 9, wood[4])
    box(x - 2, y - 4, 5, 7, flame)
    box(x - 1, y - 4, 3, 6, lit)
    box(x, y - 3, 1, 4, cream)
    box(x - 5, y - 7, 11, 2, night)
    box(x - 3, y - 8, 7, 1, gilt)
    box(x - 3, y + 4, 7, 1, gilt)
    lights.append([ox + x, oy + y])


def window(x, y, w, h):
    box(x - 2, y - 2, w + 4, h + 5, ink)
    box(x - 1, y - 1, w + 2, h + 2, wood[4])
    box(x, y, w, h, wood[1])
    for i in range(1, w - 2, 4):
        box(x + i, y + 1, 3, h - 2, flame)
        box(x + i, y + 3, 2, h - 6, lit)
        for j in range(2, h - 2, 4):
            dot(x + i + 1, y + j, cream)
    box(x, y + h // 2, w, 2, wood[2])
    beam(x - 3, y + h, w + 6, 4)


def roof(x, y, w, h, P, flare=0):
    # offset rows of split slate with a broken top edge
    for j in range(h // 5):
        a = (h // 5 - j) * flare
        left = x + a
        right = x + w - a
        u = left
        while u < right:
            t = min(r(5, 10), right - u)
            v = y + j * 5
            c = pick([2, 3, 3, 3, 4])
            box(u, v, t, 7, P[0])
            box(u + 1, v, t - 1, 6, P[c])
            box(u + 1, v + 4, t - 2, 1, P[c + 1])
            box(u + 2, v + 1, 1, 3, P[c - 1])
            dot(u + 1, v + 4, P[c + 2])
            u += t
    beam(x - 1, y + h + 1, w + 2, 5)
    box(x + 1, y + h + 6, w - 2, 3, wood[0])


def gable(x, y, w, h, P):
    poly(ink, (x - w, y), (x, y - h), (x + w, y))
    for i in range(-w + 2, w - 1):
        s = int(h * (1 - abs(i) / w)) - 1
        box(x + i, y - s, 1, s, wood[2 if i % 5 == 0 else 3 if i < 0 else 1])
    for side in [-1, 1]:
        end = (x + side * w, y)
        for off, c, t in [(2, ink, 7), (0, wood[3], 5), (-2, P[4], 3), (-3, P[6], 1)]:
            line(c, (x, y - h + off), (end[0], y + off), w=t)
        line(wood[5], (x, y - 4), (x + side * (w - 6), y - 4), w=2)
    beam(x - 2, y - h + 5, 5, h - 6)
    window(x - 6, y - 20, 13, 13)


def house(w, P, door=0):
    a = -w // 2
    wall(a, -56, w, 54)
    beam(a - 2, -8, w + 4, 6)
    for u in [a + 1, door - 14, door + 10, -a - 6]:
        beam(u, -54, 6, 49)
        block(u - 2, -11, 10, 9)
    box(door - 10, -35, 20, 33, ink)
    for j in range(4):
        beam(door - 9 + j * 5, -33, 5, 31)
    for j in [-28, -10]:
        box(door - 10, j, 19, 2, night)
        dot(door - 7, j, silver)
    oval(door + 5, -15, 2, 2, gilt)
    block(door - 14, -4, 29, 4)
    block(door - 17, 0, 35, 4)
    for u in [a + 12, -a - 29]:
        window(u, -37, 17, 19)
        line(wood[1], (u - 3, -42), (u - 7, -34), w=3)
    wall(a + 10, -112, 15, 54)
    block(a + 7, -114, 21, 6)
    smoke.append([ox + a + 18, oy - 114])
    roof(a - 8, -90, w + 16, 40, P, 2)
    gable(door, -42, 30, 46, P)
    for d in [-1, 1]:
        if w >= 100:
            gable(d * 35, -60, 15, 24, P)
        lantern(door + d * 14, -24)
        bush(d * (w // 2 - 6), -5, 6, moss)
    for j in range(7):
        bush(a + r(4, w - 4), -47, r(2, 4), spruce)


def gem(x, y, s, P):
    poly(ink, (x - s - 2, y - s), (x, y - s * 3 - 2), (x + s + 2, y - s), (x, y + 1))
    poly(P[4], (x - s, y - s), (x, y - s * 3), (x + s, y - s), (x, y))
    poly(P[2], (x, y), (x, y - s * 3), (x + s, y - s))
    poly(P[6], (x - s, y - s), (x, y - s * 3), (x - 2, y - s))
    line(P[5], (x - s, y - s), (x + 2, y - s - 2), (x + s, y - s))


def arch(x, y, a, h, P):
    for i in range(a, 0, -1):
        c = P[1 if i % 5 == 0 else 2 if i > a - 3 else 4 if i > a - 7 else 0]
        oval(x, y - h, i, i, c)
        box(x - i, y - h, 2 * i + 1, h, c)


def gate():
    if n == 1:
        for side in [-1, 1]:
            for j in range(6):
                bush(side * (32 - j * 3), -24 - j * 7, 7, spruce)
    if n == 2:
        for u in [-36, 25]:
            stack(u, -7)
    if n == 3:
        for j in [32, 36, 38]:
            ring(0, -36, j, j, gilt if j != 36 else blue[4])
        for a in [-1, 1]:
            gem(a * 31, -51, 5, purple)
    for i in range(3):
        block(-34 + i * 3, -3 - i * 4, 69 - i * 6, 5, slate, 3 + i % 2)
    arch(0, -11, 26, 30, slate)
    for i in range(9):
        a = pi * i / 8
        line(
            ink,
            (int(25 * cos(a)), -41 - int(25 * sin(a))),
            (int(18 * cos(a)), -41 - int(18 * sin(a))),
            w=2,
        )
    for i in range(17, 0, -1):
        oval(0, -39, i, i, ice[1 + (17 - i) // 4])
        box(-i, -39, i * 2, 25, ice[1 + (17 - i) // 4])
    for side in [-1, 1]:
        u = side * 23
        for j in range(6):
            block(u - 5, -14 - j * 6, 11, 6)
        block(u - 7, -13, 15, 6)
        block(u - 7, -49, 15, 6)
        gem(u, -48, 4, ice)
    gem(0, -56, 6, ice)


def stall(P):
    for u in [-23, 19]:
        beam(u, -43, 5, 41)
    for i in range(7):
        x = -28 + i * 8
        c = P if i % 2 == 0 else wood
        poly(c[4], (int(x * 0.8), -50), (int((x + 8) * 0.8), -50), (x + 8, -33), (x, -33))
        line(c[5], (int(x * 0.8), -50), (x, -33))
        box(x, -33, 8, 5, c[3])
        box(x + 1, -29, 6, 2, c[4])
    beam(-25, -11, 51, 10)
    box(-25, -13, 51, 4, wood[5])
    for u in range(-21, 22, 6):
        P = pick([ice, brick, moss, gold])
        oval(u, -16, 3, 3, ink)
        oval(u, -16, 2, 2, P[4])
        box(u - 1, -20, 3, 2, gilt)
        dot(u - 1, -17, wht)
    lantern(-23, -21)


def smith():
    if n == 1:
        beam(-20, -60, 39, 5)
        for a in range(-21, 24, 5):
            bush(a, -61, 5, moss)
        for a in [-21, 14, 19]:
            vine(a, -56, 22)
    if n == 2:
        stack(12, 0)
    if n == 3:
        for a in [-24, 5]:
            block(a, -52, 6, 35, blue, 4)
            gem(a + 3, -50, 4, purple)
    wall(-25, -32, 32, 30)
    arch(-9, -6, 13, 12, slate)
    oval(-9, -12, 7, 8, brick[4])
    oval(-10, -10, 5, 7, flame)
    oval(-10, -10, 3, 4, lit)
    fires.append([ox - 10, oy - 10])
    wall(-16, -59, 16, 29)
    block(-19, -61, 21, 6)
    smoke.append([ox - 8, oy - 60])
    if n == 3:
        dome(-8, -56, 13, 14, purple)
    barrel(21, -2)
    beam(3, -11, 17, 13)
    for i in range(9):
        box(i - 4, -18 + i, 28 - i * 2, 1, slate[5 if i == 0 else 3 if i < 3 else 1])
    line(silver, (0, -17), (23, -17))
    block(1, -11, 19, 3)


def chest(x, y):
    block(x - 14, y - 18, 29, 17, wood)
    for i in range(5):
        box(x - 13 + i * 6, y - 16, 3, 14, wood[2])
    block(x - 15, y - 21, 31, 11, wood, 4)
    for i in [-12, 9]:
        box(x + i, y - 21, 4, 20, wood[1])
        box(x + i + 1, y - 21, 2, 19, gilt)
    block(x - 3, y - 14, 7, 7, gold, 4)
    box(x, y - 12, 1, 4, ink)


def target():
    for i in [-1, 1]:
        line(wood[4], (0, -30), (i * 11, 0), w=4)
    for n, c in [
        (15, ink),
        (14, wood[4]),
        (12, wood[6]),
        (10, brick[3]),
        (7, cream),
        (4, brick[4]),
        (2, lit),
    ]:
        oval(0, -24, n, n, c)
    line(silver, (1, -24), (17, -38))
    box(14, -39, 5, 3, brick[5])


def lectern():
    beam(-7, -18, 14, 19)
    beam(-17, -22, 34, 7)
    for s in [-1, 1]:
        poly(wood[4], (0, -27), (s * 16, -31), (s * 17, -19), (0, -15))
        poly(lit, (0, -27), (s * 14, -30), (s * 15, -21), (0, -17))
        for j in range(3):
            line(wood[4], (s * 3, -25 + j * 3), (s * 11, -27 + j * 3))
    lantern(21, -25)


gold = pal("1e1423 462536 794633 b5753d dc994f ffde80 fff7ce")
wht = "#fff3ae"


def put(x, y, w, d, fn, *args):
    global ox, oy
    ox, oy = x, y
    canvas(240, 200, None, 120, 180)
    fn(*args)
    a, b, c, e = im.getbbox()
    sprites.append([x, y, a - X, b - Y, c - a, e - b, im.crop((a, b, c, e))])
    if w:
        blocks.append([x - w, y - d, 2 * w, d + 2])


def road(x, y):
    return min(
        abs(y - 202 - 8 * sin(x / 46)) - 21,
        abs(x - 313 - 12 * sin(y / 50)) - 34,
        hypot((x - 313) * 0.58, y - 198) - 66,
        abs(x - [163, 131, 204, 120][n] + round(24 * n / 3 * sin(y / 42))) - 16,
        abs(x - [462, 474, 434, 400][n]) - 18,
        abs(y - 369) - 18,
    )


def water(y):
    return [74, 551, 69, 553][n] + round(14 * sin(y / 40) + 7 * cos(y / 25))


def gardenGround(x, y):
    for j in range(23):
        u = x + r(-13, 13)
        v = y + r(-5, 5)
        line(moss[4], (u, v), (u - 1, v - 5))
        dot(u, v - 5, pick([lit, purple[5], cream]))


def terrain():
    global ox, oy
    ox = oy = 0
    canvas(800, 544, ground[1], 88, 64)
    for j in range(8200):
        x = r(-88, 712)
        y = r(-64, 480)
        oval(x, y, r(2, 15), r(1, 6), pick(ground[:3]))
    for j in range(23000):
        x = r(-88, 712)
        y = r(-64, 480)
        box(x, y, r(1, 4), 1, pick(ground[1:5]))
        if j % 11 == 0:
            line(ground[4], (x, y), (x - 2, y - 4))
    for y in range(-64, 480, 7):
        x = -88
        while x < 710:
            w = r(10, 19)
            h = r(5, 7)
            i = road(x + w // 2, y)
            if i < r(-7, 10):
                v = y + r(-1, 1)
                c = pick([1, 2, 2, 2, 3]) if i < 0 else 1
                block(x, v, w, h, paving, c)
                box(x + 2, v + 2, r(1, 4), 1, paving[c + 1])
                if r(0, 6) == 0:
                    line(paving[1], (x + 6, v), (x + 8, v + 3), (x + 7, v + 5))
            x += w
    for j in range(92):
        x = r(-82, 700)
        y = r(-60, 470)
        if road(x, y) > 10:
            bush(x, y, 6, plants)
    if n == 2:
        for y in [64, 311]:
            for x in range(112, 709, 11):
                beam(x, y - 9, 6, 21)
            for dy in [-6, 7]:
                box(112, y + dy, 600, 3, slate[1])
                box(112, y + dy, 600, 1, steel)
    if n == 3:
        for j in range(12):
            a = j * pi / 6
            line(
                blue[5],
                (312 + round(68 * cos(a)), 211 + round(42 * sin(a))),
                (312 + round(68 * cos(a + pi * 5 / 6)), 211 + round(42 * sin(a + pi * 5 / 6))),
            )
    if n == 1:
        for x in range(-86, 711, 9):
            beam(x, 185, 9, 31)
    if n == 0:
        for x, y in [
            (238, 260),
            (390, 257),
            (121, 237),
            (470, 225),
            (219, 129),
            (419, 113),
            (100, 337),
            (182, 304),
            (385, 305),
        ]:
            gardenGround(x, y)
    for a in range(3):
        ring(312, 211, 46 + a * 3, 29 + a * 2, paving[1 if a != 1 else 4])
    for i in range(16):
        a = i * pi / 8
        u = round(312 + 49 * cos(a))
        v = round(211 + 31 * sin(a))
        block(u - 2, v - 2, 5, 5, gold, 3)
    for y in range(-64, 480):
        u = water(y)
        box(u - 34, y, 68, 1, ink)
        for s in [-1, 1]:
            box(u + (22 if s > 0 else -32), y, 10, 1, slate[r(1, 3)])
            if r(0, 3) == 1:
                rock(u + s * r(26, 36), y, r(3, 8))
        for j in range(25):
            dx = r(-21, 20)
            box(
                u + dx,
                y,
                min(22 - dx, r(2, 8)),
                1,
                stream[pick([1, 2, 2, 3, 3, 4]) if abs(dx) > 14 else pick([0, 1, 1, 2])],
            )
        if y % 4 == 0:
            box(u + r(-21, 17), y, r(2, 5), 1, stream[4])
        if y % 6 == 0:
            flow.append([u, y])
        if y % 9 == 0:
            for side in [-1, 1]:
                bush(u + side * 34, y, 4, plants)
    for y in [207, 369]:
        u = water(y)
        for x in range(u - 52, u + 53, 7):
            beam(x, y - 17, 7, 36)
        for v in [y - 18, y + 18]:
            beam(u - 52, v - 6, 111, 4)
            for x in range(u - 50, u + 57, 26):
                beam(x, v - 12, 5, 14)
                box(x, v - 12, 5, 2, wood[6])
                if x in [u - 50, u + 54]:
                    lantern(x + 2, v - 15)
        blocks.extend([[u - 43, y - 20, 88, 3], [u - 43, y + 17, 88, 3]])
    for y0, y1 in [(-64, 188), (226, 350), (388, 480)]:
        for y in range(y0, y1, 6):
            blocks.append([water(y) - 25, y, 50, 6])
    return im


def wharf():
    for x in [-18, 18]:
        beam(x, -39, 4, 41)
    beam(-21, -37, 46, 5)
    for x in [-13, -6, 1, 8]:
        h = r(5, 15)
        line(wood[6], (x, -35), (x, -35 + h))
        v = -35 + h
        oval(x, v + 4, 2, 5, blue[4])
        box(x - 1, v + 2, 1, 5, silver)
        dot(x, v + 7, ink)
    barrel(15, 0)
    crate(-11, 0)


def layout():
    put(113, 272, 14, 9, wharf)
    put(131, 338, 14, 9, wharf)
    put(231, 339, 18, 8, garden)
    put(167, 154, 49, 45, house, 100, blue)
    put(464, 153, 48, 47, house, 100, brick)
    put(312, 136, 28, 24, gate)
    put(251, 173, 24, 17, stall, brick)
    put(378, 170, 24, 20, smith)
    put(203, 252, 12, 16, target)
    put(424, 251, 17, 15, lectern)
    put(184, 169, 10, 7, gem, 0, 0, 9, purple)
    put(440, 168, 14, 9, chest, 0, 0)
    for x, y in [(135, 161), (487, 165), (515, 164), (280, 94), (249, 86), (483, 245), (275, 344)]:
        put(x, y, 7, 9, barrel, 0, 0)
        put(x + 15, y, 8, 10, crate, 0, 0)
    for x, y in [(312, 57), (607, 165), (17, 150), (480, 420), (169, 432), (38, 323), (375, 445)]:
        put(x, y, 44, 45, house, 92, pick([brick, blue, slate]))
    for x, y in [
        (148, 263),
        (62, 70),
        (15, 199),
        (518, 223),
        (125, 319),
        (459, 321),
        (262, 42),
        (361, 46),
        (489, 56),
        (525, 125),
        (577, 299),
        (10, 290),
        (218, 363),
        (404, 353),
        (74, 452),
        (309, 409),
    ]:
        if abs(road(x, y)) < 2 or 180 < y < 230:
            continue
        put(x, y, 6, 10, tree, 0, 0, r(18, 28), plants)
    for j in range(130):
        x = r(-88, 706)
        y = r(-50, 476)
        if abs(x - 312) < 230 and 31 < y < 367:
            continue
        if road(x, y) > 16 and abs(x - water(y)) > 42:
            put(x, y, 6, 9, tree, 0, 0, r(16, 29), plants)


def vine(x, y, l):
    for j in range(l):
        u = x + round(2 * sin(j * 0.27))
        box(u, y + j, 2, 2, spruce[3])
        if j % 4 == 0:
            a = 1 if j % 8 else -1
            line(moss[4], (u, y + j), (u + 3 * a, y + j - 2), w=2)
            dot(u + 3 * a, y + j - 3, moss[6])


def lodge(P):
    # Raised hunters' roundhouse with woven leaf skirts
    for x in range(-36, 38, 12):
        beam(x - 3, -42, 7, 43)
    for y in range(-49, -13, 5):
        beam(-39, y, 79, 5)
    beam(-45, -15, 91, 5)
    for i in range(5):
        beam(-12 - i * 2, -12 + i * 3, 25 + i * 4, 3)
    arch(0, -14, 11, 13, wood)
    for x in [-28, 27]:
        window(x - 6, -35, 13, 16)
        lantern(x + 9, -21)
    for k in range(3):
        a = 48 - k * 11
        b = -41 - 15 * k
        for x in range(-a, a, 3):
            h = int(14 * (1 - (x / a) ** 2))
            v = b - h + r(-2, 3)
            t = r(2, 4) + (x < 0)
            line(P[0], (x, v), (x // 2, b - 26), w=5)
            line(P[t], (x, v - 2), (x // 2, b - 25), w=3)
            line(P[t + 1], (x, v - 3), (x - int(x / 8), v - 9))
    for x in [-43, 37, -37, 31]:
        vine(x, -48, r(16, 35))
    beam(-2, -102, 4, 20)
    gem(0, -94, 5, ice)
    for a in [-36, 36]:
        bush(a, -5, 9, spruce)


def stack(x, y):
    wall(x - 8, y - 54, 17, 55)
    for j in [0, 8, 29, 50]:
        block(x - 10, y - j - 4, 21, 6, brick, 3)
    for i in [-5, 0, 5]:
        box(x + i, y - 45, 2, 7, flame)
    smoke.append([ox + x, oy + y - 54])


def foundry(large):
    for x in ([-32, 19, 34] if large else [-27, 26]):
        stack(x, -39 + r(-7, 8))
    wall(-45, -51, 91, 50)
    for x in [-45, -26, 23, 40]:
        beam(x, -54, 6, 51, slate)
        for y in [-8, -35, -54]:
            block(x - 2, y, 10, 5, gold)
    for j in range(3):
        block(-49 + j * 3, -54 - 5 * j, 99 - 6 * j, 6, slate, 3 + j % 2)
    for x in [-34, 34]:
        window(x - 5, -39, 11, 21)
    arch(0, -4, 21, 22, slate)
    for a in range(14, 0, -1):
        oval(0, -17, a, a + 6, brick[6 - a // 3])
        box(-a, -17, a * 2, 10, brick[6 - a // 3])
    for x in range(-11, 12, 5):
        beam(x, -30, 3, 23, slate)
    block(-19, -7, 39, 5, slate)
    fires.append([ox, oy - 10])
    for i in range(3):
        rock(-32 + i * 9, -4, r(5, 9))
        rock(27 + i * 7, -3, r(5, 7))


def dome(x, y, a, h, P):
    for v in range(h):
        b = int(a * (1 - (v / h) ** 2) ** 0.5)
        for u in range(-b, b + 1):
            t = int(3 - 2 * u / max(1, b) + sin(v * 0.05))
            dot(x + u, y - v, P[min(6, max(1, t))])
        for j in range(-3, 4):
            u = int(b * sin(j * 0.48))
            dot(x + u, y - v, gold[4] if j % 2 else P[1])
            dot(x + u - 1, y - v, P[5])
    for j in range(2):
        block(x - a - 2, y + j * 4, 2 * a + 5, 5, gold if j else slate, 4)
    beam(x - 1, y - h - 15, 3, 17, gold)
    gem(x, y - h - 7, 4, ice)


def observatory(P):
    for x in [-36, 36]:
        wall(x - 6, -72, 13, 70)
        dome(x, -68, 10, 23, P)
        block(x - 3, -52, 6, 21, ice, 3)
    wall(-32, -49, 65, 48, blue)
    for x in [-22, 0, 22]:
        arch(x, -6, 11, 22, slate)
        if x:
            window(x - 4, -33, 9, 22)
            box(x - 3, -32, 7, 20, ice[4])
            box(x - 1, -32, 2, 20, ice[6])
    dome(0, -51, 36, 33, P)
    for x in [-32, -11, 11, 32]:
        block(x - 3, -43, 7, 40, slate, 4)
        for y in [-7, -44]:
            block(x - 5, y, 11, 6, gold)
    for i in range(3):
        block(-19 - i * 3, -8 + i * 3, 38 + i * 6, 4, slate, 4)
    ring(0, -28, 8, 8, gilt)
    gem(0, -23, 5, ice)


def garden():
    beam(-21, -8, 43, 9)
    for x in range(-19, 20, 6):
        bush(x, -10, 4, moss)
        for i in range(4):
            u = x + r(-3, 3)
            v = r(-20, -13)
            oval(u, v, 1, 1, pick([lit, purple[5], brick[5]]))
            dot(u, v, cream)


def crane():
    beam(-4, -62, 9, 62)
    beam(-18, -60, 54, 6)
    line(wood[4], (0, -36), (21, -55), w=5)
    line(gilt, (28, -55), (28, -28))
    ring(28, -25, 3, 4, silver)
    crate(-11, 0)
    barrel(11, -1)


def pillar():
    for j in range(6):
        block(-7, -7 - j * 7, 15, 8, slate, 4)
    for y in [-46, -43, -6]:
        block(-10, y, 21, 6, gold)
    gem(0, -45, 6, ice)


def apothecary():
    for u in [-23, 19]:
        beam(u, -55, 5, 52)
    beam(-27, -50, 55, 5)
    for a in range(-27, 28, 6):
        bush(a, -50, 6, moss)
    for a in range(-25, 26, 8):
        vine(a, -50, r(10, 21))
    garden()
    for x in [-18, 18]:
        gem(x, -13, 4, purple)
    lantern(-24, -26)


def armoury():
    for x in range(-20, 21, 8):
        line(wood[4], (x - 4, -7), (x + 3, -44), w=3)
        gem(x + 3, -39, 3, slate)
    beam(-24, -30, 49, 6)
    beam(-25, -11, 51, 10)
    for x in [-18, 18]:
        oval(x, -15, 9, 12, ink)
        oval(x, -15, 8, 11, gilt)
        oval(x, -15, 6, 9, brick[3])
        gem(x, -13, 4, gold)


def orrery():
    for j in range(3):
        block(-23 + j * 3, -4 - j * 4, 47 - 6 * j, 5, slate, 4)
    for j in [21, 20, 16, 9]:
        ring(0, -34, j, 22, gold[4 if j % 2 else 5])
        ring(0, -34, 21, j, gold[3])
    line(silver, (-19, -51), (19, -17))
    gem(0, -30, 6, ice)
    gem(16, -44, 4, purple)
    for u in [-20, 20]:
        block(u - 3, -25, 7, 18, slate, 4)
        gem(u, -23, 3, ice)


def quarter():
    left, right = [(0, 0), (171, 452), (158, 471), (176, 452)][n]
    sites = [
        [],
        [(20, 136), (625, 153), (34, 333), (230, 435), (457, 432), (643, 338), (397, 38)],
        [(23, 128), (607, 122), (593, 311), (104, 436), (312, 445), (505, 422), (217, 35)],
        [(0, 152), (622, 178), (40, 340), (222, 421), (419, 437), (641, 341), (305, 40)],
    ][n]
    for j, (x, y) in enumerate([(left, 150), (right, 151)] + sites):
        if n == 1:
            put(x, y, 39, 39, lodge, [moss, spruce][j % 2])
        elif n == 2:
            put(x, y, 45, 43, foundry, j % 2)
        else:
            put(x, y, 41, 39, observatory, [blue, purple][j % 2])
    put(312, 136, 28, 24, gate)
    if n == 1:
        put(251, 173, 24, 17, apothecary)
    if n == 2:
        put(251, 173, 24, 17, armoury)
    if n == 3:
        put(251, 173, 24, 17, orrery)
    put(378, 170, 24, 20, smith)
    tx, ty, rx, ry = anchors[n]
    put(tx, ty, 12, 16, target)
    put(rx, ry, 17, 15, lectern)
    put(184, 169, 10, 7, gem, 0, 0, 9, purple)
    put(440, 168, 14, 9, chest, 0, 0)
    if n == 2:
        for x, y in [(134, 169), (530, 170), (250, 333), (491, 368), (5, 283)]:
            put(x, y, 9, 9, crane)
        for j in range(66):
            x = r(-50, 690)
            y = r(-50, 468)
            if road(x, y) > 17 and abs(x - water(y)) > 42:
                put(x, y, 6, 8, rock, 0, 0, r(7, 15), pick([brick, slate]))
    else:
        for x, y in [
            (226, 111),
            (401, 103),
            (121, 175),
            (488, 174),
            (154, 292),
            (467, 315),
            (252, 337),
            (379, 331),
            (58, 261),
            (635, 270),
        ]:
            if n == 1:
                put(x, y, 18, 10, garden)
            else:
                put(x, y, 8, 9, pillar)
    for x, y in [
        (267, 100),
        (361, 94),
        (113, 128),
        (494, 122),
        (164, 62),
        (440, 44),
        (108, 289),
        (468, 291),
        (146, 360),
        (365, 394),
        (540, 436),
        (79, 401),
    ]:
        if n == 1:
            put(x, y, 7, 8, tree, 0, 0, r(24, 35), spruce)
        if n == 2:
            put(x, y, 7, 8, stack, 0, 0)
        if n == 3:
            put(x, y, 7, 8, tree, 0, 0, r(16, 24), purple)
    if n != 2:
        for j in range(116):
            x = r(-86, 706)
            y = r(-56, 476)
            if abs(x - 312) < 224 and 28 < y < 369:
                continue
            if road(x, y) > 14 and abs(x - water(y)) > 42:
                put(x, y, 6, 9, tree, 0, 0, r(18, 31), plants)


anchors = [(203, 252, 424, 251), (171, 247, 406, 250), (225, 257, 400, 251), (190, 260, 430, 245)]


def pack():
    # Integer pivots and foot boxes share the same source of truth as the world art.
    atlas = Image.new("RGBA", (1024, 1024))
    atlas.paste(land, (0, 0))
    sx = 0
    sy = 544
    bottom = sy
    records = []
    for x, y, a, b, w, h, pic in sorted(sprites, key=lambda s: -s[5]):
        if sx + w >= 1024:
            sx = 0
            sy = bottom
        if sy + h > 1024:
            raise ValueError("atlas overflow")
        atlas.paste(pic, (sx, sy))
        records.append([x, y, a, b, w, h, sx, sy])
        sx += w + 1
        bottom = max(bottom, sy + h + 1)
    atlas.save("public/town%d.webp" % n, lossless=True, method=6)
    meta = dict(
        anchors=anchors[n],
        sprites=sorted(records, key=lambda q: q[1]),
        blocks=blocks,
        lights=lights,
        fires=fires,
        smoke=smoke,
        flow=flow,
    )
    Path("src/town%d.json" % n).write_text(json.dumps(meta, separators=(",", ":")) + "\n")


for n in range(4):
    R.seed(457 + n * 257)
    sprites = []
    blocks = []
    lights = []
    fires = []
    smoke = []
    flow = []
    ground, plants, paving, stream = [
        (spruce, moss, slate, ice),
        (spruce, spruce, wood, pal("0d2022 193635 215145 457358 72a062 8fa880 91a04d")),
        (
            slate,
            wood,
            pal("17131f 251c24 3d2c31 543838 73534a 846b5d e8b578"),
            pal("611734 93222c da3924 f06a31 fda842 ffe387 fffeaa"),
        ),
        (blue, purple, blue, ice),
    ][n]
    land = terrain()
    if n:
        quarter()
    else:
        layout()
    pack()
# Four-frame residents, cloth and foot motion, hats, aprons and hand props.
canvas(128, 32 * 16)
for k in range(16):
    for frame in range(4):
        X = 16 + 32 * frame
        Y = 31 + k * 32
        P = [
            purple,
            brick,
            slate,
            blue,
            moss,
            spruce,
            wood,
            brick,
            slate,
            brick,
            wood,
            blue,
            purple,
            ice,
            blue,
            slate,
        ][k]
        skin = [
            pal(s)
            for s in [
                "372131 935336 d89259 f3bc82",
                "381c26 713b31 b26945 de975d",
                "291522 62303a 984d37 cd8055",
                "42213b 81465a c88883 f3c7aa",
            ]
        ][k // 4]
        for side in [-1, 1]:
            a = side * 3
            b = frame == 1 + (side + 1)
            box(a - 2, -7, 5, 8 - b, ink)
            box(a - 1, -6, 3, 5 - b, wood[3])
            box(a - 1, -3 - b, 4, 1, wood[5])
        Y -= frame % 2
        poly(ink, (-8, -4), (-6, -18), (0, -21), (6, -18), (8, -4))
        for j in range(13):
            a = 5 + j // 7
            box(-a, -18 + j, 2 * a + 1, 1, P[2])
            box(-a, -18 + j, 4, 1, P[4])
            box(-a + 1, -18 + j, 1, 1, P[5])
        box(-6, -11, 13, 3, wood[1])
        box(-1, -11, 3, 2, gilt)
        box(-5, -6, 11, 1, P[5])
        if k % 4 == 2:
            box(-4, -16, 9, 10, wood[4])
            line(gilt, (-4, -15), (3, -9))
        for side in [-1, 1]:
            u = side * 7
            v = -16 + side * (frame - 1) % 3
            oval(u, v, 3, 4, ink)
            oval(u, v - 1, 2, 3, P[4])
            box(u - 2, v - 3, 4, 1, P[6])
            box(u - 1, v + 3, 3, 3, skin[2])
        oval(0, -22, 7, 7, ink)
        oval(0, -22, 6, 6, P[4])
        box(-5, -24, 11, 8, skin[1])
        box(-4, -23, 8, 6, skin[3])
        box(-4, -24, 9, 2, skin[0])
        for a in [-3, 2]:
            box(a, -22, 2, 2, ink)
        box(0, -19, 2, 1, skin[1])
        if k % 4 in [1, 2]:
            poly(wood[2], (-5, -20), (-1, -18), (4, -20), (4, -16), (0, -13), (-4, -16))
            line(wood[5], (-3, -19), (-1, -16), (2, -18))
        if k % 4 == 0:
            poly(P[1], (-8, -24), (-1, -31), (8, -24))
            line(P[5], (-7, -24), (-2, -29), (6, -25))
            box(0, -26, 2, 3, lit)
            line(wood[4], (9, -26), (9, -3), w=2)
            gem(9, -21, 3, P)
        if k % 4 == 1:
            box(-8, -26, 17, 3, wood[2])
            box(-7, -26, 15, 1, wood[5])
            box(-5, -28, 9, 3, wood[4])
            box(-4, -28, 6, 1, gilt)
        if k % 4 == 2:
            box(-6, -26, 13, 3, slate[2])
            box(-5, -26, 11, 1, silver)
            line(wood[4], (7, -6), (11, -19), w=2)
            block(6, -21, 10, 6, slate, 4)
        if k % 4 == 3:
            box(-5, -25, 10, 2, gilt)
            box(-6, -19, 3, 5, P[5])
            box(4, -19, 3, 5, P[3])
            block(-5, -15, 11, 7, wood)
            box(-4, -14, 9, 1, cream)
        if 4 <= k < 8:
            for a in [-1, 1]:
                line(moss[6], (a * 3, -26), (a * 9, -29), (a * 9, -31))
                line(moss[5], (a * 6, -28), (a * 6, -31))
            box(-5, -19, 11, 4, spruce[3])
            box(-3, -19, 5, 1, moss[5])
        if 8 <= k < 12:
            oval(0, -25, 7, 5, slate[2])
            box(-8, -26, 17, 3, slate[4])
            box(-7, -26, 14, 1, silver)
            box(-3, -29, 6, 6, wood[1])
            box(-2, -28, 4, 4, lit)
            box(-1, -27, 2, 2, cream)
            box(-6, -18, 13, 2, wood[4])
            box(-4, -16, 9, 4, wood[3])
        if k >= 12:
            for a in [-1, 1]:
                line(ice[5], (a * 4, -24), (a * 10, -30), (a * 8, -25), w=2)
                box(a * 6, -24, 2, 13, blue[5])
                box(a * 6, -14, 2, 2, gilt)
            box(-5, -25, 11, 2, gilt)
            box(0, -26, 2, 4, ice[6])
im.save("public/residents.png")
