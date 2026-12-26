"""The four guild districts. All dimensions are in game texels."""

import sys, random

sys.path.insert(0, "scripts/kiln")
from foundry import tr, group, tube, rod, cube, orb, lathe, band, bake, sin, cos, pi, args, skin

R = random.Random()
slate, brass, ember, lamp, face, cloth, chalk, iron, tile, glass, slab, oak = range(12)
pick = R.choice


def ring(x, y, z, w, h, r, m, n=32, arc=2 * pi):
    tube([(x + w * cos(i * arc / n), y, z + h * sin(i * arc / n), r) for i in range(n + 1)], m)


def finial(x, y, z, h=12):
    lathe(x, y, [(z, 2), (z + 2, 3), (z + 4, 1.4), (z + h * 0.58, 2.1), (z + h, 0.1)], brass, 8)


def column(x, y, z, h, m):
    lathe(
        x,
        y,
        [
            (z, 4),
            (z + 3, 4.2),
            (z + 5, 3.5),
            (z + 6, 2.5),
            (z + h - 5, 2.5),
            (z + h - 4, 3.7),
            (z + h - 2, 4),
            (z + h, 4),
        ],
        [slab, slate, brass, m, brass, slate, slab],
    )
    for v in (7, h - 8):
        band(x, y, z + v, 3, 3, 1.3, brass)


def light(x, y, z):
    lathe(
        x,
        y,
        [(z, 1), (z + 1, 3), (z + 2, 2.5), (z + 7, 2.5), (z + 8, 3), (z + 11, 0.45)],
        [brass, iron, lamp, brass, iron],
        6,
    )
    for s in (-1, 1):
        rod((x + s * 2, y + 1, z), (x + s * 2, y + 1, z + 8), 0.44, oak)


def arch(x, y, z, w, h, m):
    cube(x, y, z + h / 2, w, 0.98, h / 2, m)
    orb(x, y, z + h, w, 0.99, w, m)
    ring(x, y + 0.9, z + h, w, w, 1.34, brass, 18, pi)
    for s in (-1, 1):
        cube(x + s * w, y + 1, z + h / 2, 1, 1, h / 2, oak)
    cube(x, y + 1, z, w + 1.6, 1.3, 1, slab)
    if m in (lamp, glass, ember):
        for j in (-1, 0, 1):
            rod((x + j * w * 0.58, y + 1.3, z), (x + j * w * 0.58, y + 1.3, z + h + w * 0.65), 0.54, iron)
        for v in (h * 0.47, h):
            cube(x, y + 1.4, z + v, w, 0.5, 0.5, iron)
    else:
        for j in range(-3, 4):
            cube(x + j * 2.45, y + 1.15, z + h / 2, 1.13, 0.49, h / 2, oak)
        for v in (4, h - 3):
            cube(x, y + 1.8, z + v, w, 0.5, 1, iron)
        ring(x + 4, y + 2.1, z + 10, 1.4, 1.4, 0.6, brass, 8)
        ring(x, y + 1.55, z + h + 3, 4, 4, 0.68, brass)
        orb(x, y + 1.7, z + h + 3, 2, 1, 2, glass if t == 3 else lamp)


def chimney(x, y, z, h, m):
    lathe(x, y, [(z, 8), (z + h * 0.64, 6), (z + h, 5)], m, 9)
    for i in range(4):
        band(x, y, z + h - 4 - i * 9, 6.5 - i * 0.27, 6.5 - i * 0.27, 2, brass if i == 1 else iron)
    band(x, y, z + h - 2, 6, 6, 2.8, slab)
    band(x, y, z + h + 0.8, 4.7, 4.7, 0.2, ember if t == 2 else iron)


def pitched(x, y, z, w, d, h, m, lodge):
    # Two overlapping courses on either side of the ridge. Rolled eaves.
    for s in [-1, 1]:

        def at(u, v):
            return x + u, y + s * v * d, z + h * (1 - v) + v**5 * 3

        skin([[at(-w, v), at(w, v)] for v in (0, 0.7, 1)], m, False)
        for k in range(9):
            lo = k / 9
            hi = (k + 1) / 9
            for j in range(-7, 8):
                a = max(-w, (j - 0.5 * (k % 2)) * w / 6.5)
                b = min(w, a + w / 6.5 - 0.22)
                if b <= a or a >= w:
                    continue

                def tilepoint(u, v, q):
                    xx, yy, zz = at(u, v)
                    return xx, yy, zz + q + R.uniform(-0.42, 0.42)

                skin(
                    [
                        [tilepoint(a, lo, 1.2), tilepoint(b, lo, 1.2)],
                        [tilepoint(a, hi, 2.3), tilepoint(b, hi, 2.3)],
                        [tilepoint(a, hi, 0.1), tilepoint(b, hi, 0.1)],
                    ],
                    [m if R.random() > 0.12 else slate, iron],
                    False,
                )
        rod(at(-w, 1), at(w, 1), 2.55, oak)
        for a in [-w, w]:
            rod(at(a, 0), at(a, 1), 2.4, oak)
    rod((x - w - 2, y, z + h + 1), (x + w + 2, y, z + h + 1), 2.2, brass)
    for s in [-1, 1]:
        finial(x + s * w, y, z + h, 10)
        if lodge:
            tube(
                [
                    (x + s * (w - 9), y, z + h, 3),
                    (x + s * (w + 4), y, z + h + 4, 2),
                    (x + s * (w + 9), y, z + h + 13, 0.25),
                ],
                chalk,
            )
            rod((x + s * (w + 3), y, z + h + 3), (x + s * (w + 2), y, z + h + 12), 1, chalk)


def dome(x, y, z, r, h):
    lathe(
        x,
        y,
        [
            (z, r),
            (z + 4, r * 1.1),
            (z + 9, r),
            (z + h * 0.56, r * 0.86),
            (z + h * 0.8, r * 0.58),
            (z + h, 1),
        ],
        [brass, slate, tile, tile, tile],
        24,
    )
    for i in range(12):
        a = i * pi / 6
        tube(
            [
                (x + cos(a) * r * u, y + sin(a) * r * u, z + v, 0.91)
                for u, v in [(1, 8), (0.88, h * 0.56), (0.6, h * 0.8), (0.05, h)]
            ],
            brass,
        )
    finial(x, y, z + h)
    ring(x, y, z + h + 10, 5, 6, 0.82, brass)
    orb(x, y, z + h + 10, 1.74, 1.75, 1.75, glass)


def house(v):
    furnace = t == 2
    w = [43, 39, 43, 39][t]
    h = [47, 44, 41, 44][t] + (v % 2) * 4
    cube(0, -21, h / 2, w, 19, h / 2, slab if t != 1 else oak)
    for j in range(7):
        for a in range(-w - 6 * (j % 2), w, 12):
            lo = max(-w, a)
            hi = min(a + 12, w)
            if hi - lo > 1:
                cube(
                    (lo + hi) / 2,
                    -2,
                    3 + j * 5.8,
                    (hi - lo) / 2 - 0.12,
                    R.uniform(0.85, 1.5),
                    2.92,
                    pick([slab, slate, slab]) if t != 1 else oak,
                )
    for j in range(3):
        cube(0, -20, 1 + j * 2, w + 5 - j * 1.8, 24 - j * 1.35, 1.22, slab if j != 1 else slate)
    for x in (-w + 2, -15, 15, w - 2):
        column(x, 0, 4, h - 4, iron if furnace else oak)
    for s in (-1, 1):
        x = s * 27
        arch(x, 0.1, 14, 6, 12, glass if t == 3 else ember if furnace else lamp)
        cube(x, 2, 11, 9, 2.3, 1.7, slate)
        light(14 * s, 4, 19)
        for j in range(3):
            cube(x + 4 * (j - 1), 2.3, 9, 1, 1, 1, brass)
    arch(0, 0.1, 5, 10, 19, ember if furnace else oak)
    cube(0, -20, h - 5, w + 2, 24, 2, oak)
    cube(0, -20, h - 2, w + 4, 25, 1.3, brass)
    if t < 2:
        if t == 1:
            longhouse(v)
            return
        pitched(0, -21, h - 3, w + 6, 27, 31 + v * 3, tile if v != 1 else cloth, t == 1)
        chimney((1 if v % 2 else -1) * 27, -19, h - 3, 38, slab)
        # Joined dormer with peaked bargeboards and shutter braces.
        for s in [-1, 1]:
            skin([[(0, y, h + 20), (s * 17, y, h - 3)] for y in (-16, 8)], slate, False)
            rod((0, 8, h + 20), (s * 19, 8, h - 4), 2.25, oak)
            rod((0, 9, h + 20), (s * 19, 9, h - 4), 0.72, brass)
            rod((s * 4, 4, h - 7), (s * 14, 4, h - 17), 1.3, oak)
        skin([[(-16, 6, h - 4), (16, 6, h - 4)], [(-0.1, 6, h + 19), (0.1, 6, h + 19)]], oak, False)
        arch(0, 7, h - 3, 5, 7, lamp)
        finial(0, 8, h + 19)
    elif furnace:
        for j in range(6):
            cube(0, -21, h + j * 1.7, w + 3 - j * 2, 23 - j * 1.6, 1, iron if j % 2 else slate)
        for j in range(3):
            chimney((j - 1) * 25, -22, h + 6, 24 + ((v + j) % 3) * 10, slate)
        for s in [-1, 1]:
            tube(
                [
                    (s * 42, -20, 19, 3),
                    (s * 46, -20, h + 8, 3),
                    (s * 38, -20, h + 15, 3),
                    (s * 25, -20, h + 15, 3),
                ],
                brass,
            )
            for u in range(6):
                cube(s * (18 + u * 4), 3, h - 4, 1, 1, 2, brass)
        ring(0, 5, h, 12, 12, 3, iron)
        ring(0, 6, h, 10, 10, 1.6, brass)
        for i in range(12):
            a = i * pi / 6
            rod((0, 5, h), (cos(a) * 15, 5, h + sin(a) * 15), 1, slab)
        orb(0, 6, h, 4, 2, 4, ember)
    else:
        dome(0, -22, h, 23, 34 + v * 2)
        for s in [-1, 1]:
            dome(s * 30, -16, h - 2, 12, 20 + v * 3)
        for j in range(-4, 5):
            finial(j * 9, 3, h - 4, 7 if j % 2 else 11)
        ring(0, 4, h - 6, 7, 7, 1.3, brass)
        orb(0, 5, h - 6, 3, 2, 3, glass)


def gate():
    for j in range(4):
        cube(0, -6, j * 2, 33 - j * 2, 9 - j, 1.35, slab if j % 2 == 0 else slate)
    for j in range(9):
        q = 1 - j * 0.106
        orb(
            0,
            -6 + j * 0.47,
            35,
            23 * q,
            2,
            29 * q,
            [iron, slate, tile, slate, inkdark, slate, inkdark, tile, glass][j],
            32,
        )
    for j in range(3):
        ring(0, -1, 35, 21 + j * 2.4, 27 + j * 2.4, 1.12, [brass, slate, brass][j], 48)
    for j in range(24):
        a = j * pi / 12
        x = 24 * cos(a)
        z = 35 + 30 * sin(a)
        orb(x, 1, z, 1.1, 1, 1.3, glass if j % 3 == 0 else brass)
    for s in [-1, 1]:
        column(s * 27, -3, 4, 43, slate)
        if t == 0:
            finial(s * 27, -3, 47, 22)
        if t == 1:
            for j in range(4):
                tube(
                    [
                        (s * 26, -3, 42, 2),
                        (s * (23 + j * 3), -4, 53, 1.8),
                        (s * (18 + j * 5), -3, 62 + j * 2, 0.24),
                    ],
                    chalk,
                )
        if t == 2:
            chimney(s * 27, -4, 45, 17, iron)
        if t == 3:
            dome(s * 27, -3, 45, 5, 14)
        light(s * 26, 1, 23)
        rod((s * 26, -3, 49), (s * 6, -3, 66), 3, slate)
    ring(0, 0, 68, 7, 7, 2, brass)
    lathe(0, 0, [(60, 0.2), (67, 4.6), (76, 0.1)], glass, 6)
    for j in [-1, 1]:
        finial(10 * j, -3, 64, 12)


inkdark = iron


def booth(forge):
    for s in [-1, 1]:
        column(s * 21, -7, 1, 30, oak)
    cube(0, -7, 8, 24, 7, 7, oak)
    cube(0, -7, 16, 25, 8, 1.4, brass)
    for j in range(-4, 5):
        cube(5 * j, 0, 7.6, 2, 1, 6, hide if j % 2 else oak)
    if forge:
        chimney(-10, -14, 20, 36, slate)
        arch(-10, -2, 15, 8, 12, ember)
        rod((6, -4, 21), (13, -4, 29), 1.4, oak)
        cube(13, -4, 29, 6, 2, 2, slate)
        cube(11, -4, 19, 7, 3.5, 1.7, iron)
    else:
        for j in range(-5, 6):
            x = j * 4.6
            tube(
                [(x, -18, 42, 2.75), (x, -9, 40, 2.75), (x, 1, 34, 2.7), (x, 3, 29, 2.5)],
                cloth if j % 2 else tile,
            )
            orb(x, 3, 28, 2.4, 1.8, 2.5, brass)
            if j % 2 == 0:
                lathe(x, -4, [(17, 1.9), (20, 2.5), (22, 1), (24, 1)], glass if j % 4 else lamp)
        light(-21, 3, 19)
        for s in [-1, 1]:
            finial(s * 22, -16, 41)


hide = slab


def bough(v):
    height = [50, 61, 46, 52][t] + v * 4
    tube([(0, 0, 0, 6), (2, -1, 12, 4.3), (-3, -1, 27, 3), (1, 0, height, 1)], oak)
    for s in [-1, 1]:
        for j in range(3):
            rod((0, 0, 5), (s * (5 + j * 2), j - 2, 1), 2, oak)
    for j in range(13):
        a = j * 2.4
        radius = (1 - j / 14) * 21
        x, y, z = cos(a) * radius, sin(a) * radius, height * (0.55 + j * 0.037)
        tube([(0, 0, z - 15, 2.1), (x * 0.72, y * 0.76, z - 8, 1.5), (x, y, z, 0.62)], oak)
        for k in range(19):
            u = x + R.uniform(-8, 8)
            v = y + R.uniform(-8, 8)
            w = z + R.uniform(-5, 4)
            lathe(
                u,
                v,
                [(w - 4, 1.6), (w, 4.8, 3.5), (w + 3, 3.2, 2.6), (w + 6, 0.2)],
                pick([tile, cloth, tile, slate]),
                5,
            )
            if k % 3 == 0:
                orb(u, v + 2, w + 2, 1, 1, 1, brass)
    if t == 3:
        light(7, 2, 12)


def bridge():
    for j in range(-9, 10):
        cube(j * 6, 0, 0, 2.91, 40, 1.22, oak if t < 2 else slab)
        for k in [-1, 1]:
            cube(j * 6, k * 35, 1, 2.4, 2, 1, brass)
    for s in [-1, 1]:
        for j in range(-2, 3):
            x = 26 * j
            column(x, s * 41, 0, 13, slate)
            if abs(j) == 2:
                light(x, s * 41, 13)
        for j in range(-2, 2):
            u = j * 26
            tube([(u, s * 41, 11, 1.7), (u + 13, s * 41, 8, 1.6), (u + 26, s * 41, 11, 1.7)], brass)
            rod((u, s * 41, 4), (u + 26, s * 41, 4), 1.3, oak)


def longhouse(v):
    # A high, front-facing timber gable with hanging fern fringes.
    for s in (-1, 1):
        skin([[(0, y, 86), (s * 46, y, 28)] for y in (-43, 7)], oak, False)
        for j in range(11):
            q = j / 11
            for k in range(6):
                x = s * 46 * q
                z = 86 - 58 * q
                group(
                    tr(x, -39 + 8 * k, z, 0, s * 0.91),
                    cube,
                    4,
                    0,
                    1,
                    4.7,
                    4.12,
                    1.3,
                    pick([tile, tile, cloth]),
                    0.5,
                )
        for y in (9, -43):
            tube([(0, y, 85, 3.5), (s * 41, y, 34, 3.4), (s * 50, y, 29, 2), (s * 53, y, 33, 0.3)], oak)
            rod((s * 2, y + 2, 86), (s * 42, y + 2, 35), 0.86, brass)
        for k in range(9):
            x = s * (30 + k * 1.9)
            tube([(x, 7, 38, 1.1), (x, 9, 32, 1.3), (x + 1, 10, R.uniform(16, 30), 0.22)], tile)
        for j in range(3):
            tube(
                [(s * 6, 10, 56, 1.6), (s * 15, 10, 59, 1.5), (s * (13 + 4 * j), 10, 65 + j * 3, 0.15)],
                chalk,
            )
        light(s * 22, 9, 35)
        rod((s * 16, 8, 35), (s * 16, 8, 55), 2, oak)
    skin([[(-42, 5, 31), (42, 5, 31)], [(-0.12, 5, 86), (0.12, 5, 86)]], oak, False)
    arch(0, 8, 39, 7, 9, lamp)
    ring(0, 9, 49, 12, 12, 1.8, brass)
    for u in (-1, 1):
        rod((0, 9, 82), (u * 9, 9, 95), 2, oak)
    rod((0, -44, 87), (0, 8, 87), 2, brass)


def detail(k):
    if k == 0:
        column(0, -3, 0, 37, slate)
        for j in range(4):
            band(0, -3, 12 + j * 4, 3, 3, 1, brass)
        ring(0, -3, 48, 9, 11, 1.17, brass)
        lathe(0, -3, [(37, 0.25), (48, 5), (56, 0.1)], glass, 5)
        for s in [-1, 1]:
            tube([(s * 3, -3, 35, 1.6), (s * 7, -3, 42, 1.5), (s * 6, -3, 47, 0.4)], slab)
    if k == 1:
        column(0, -2, 0, 26, iron)
        light(0, -2, 26)
        finial(0, -2, 36, 6)
    if k == 2:
        for j in range(3):
            band(0, -4, j * 2, 11 - j, 9 - j, 2, slab if j != 1 else brass)
        lathe(0, -4, [(5, 0.5), (17, 8), (26, 5), (34, 0.1)], glass, 6)
        for j in (-1, 1):
            tube([(j * 7, -4, 4, 2), (j * 10, -3, 11, 1.2), (j * 11, -3, 19, 0.25)], brass)
        ring(0, -5, 18, 14, 14, 0.91, brass)
    if k == 3:
        cube(0, -6, 8, 15, 7, 7, oak)
        for s in (-1, 1):
            cube(s * 10, -6, 9, 2, 8, 8, slate)
            for j in range(3):
                orb(s * 10, 2, j * 6 + 3, 0.89, 0.81, 0.89, brass)
        for z in (2, 10, 15):
            cube(0, -6, z, 16, 7.6, 0.86, brass)
        cube(0, 2, 10, 3, 1, 3, iron)
        orb(0, 3, 10, 1.6, 0.8, 2, lamp)
    if k == 4:
        for s in [-1, 1]:
            rod((s * 10, 0, 1), (0, -4, 25), 2.32, oak)
        for j in range(5):
            w = 14 - 3 * j
            orb(0, j * 0.9 - 5, 24, w, 2, w, [oak, chalk, cloth, chalk, ember][j])
        for j in range(10):
            a = j * pi / 5
            orb(13 * cos(a), -3, 24 + 13 * sin(a), 0.94, 0.7, 0.94, brass)
    if k == 5:
        column(0, -4, 1, 17, oak)
        for s in [-1, 1]:
            group(tr(s * 7, -4, 19, 0.46, -s * 0.22), cube, 0, 0, 0, 7, 9, 2, chalk)
            for j in range(4):
                rod((s * 3, 3 - j * 2, 22 + j), (s * 11, 3 - j * 2, 23 + j), 0.41, oak)
        for s in [-1, 1]:
            light(s * 16, -6, 8)
    if k == 6:
        lathe(0, -3, [(0, 6), (4, 7), (11, 7), (16, 6)], oak, 12)
        for z in (1, 6, 14):
            band(0, -3, z, 7.3, 7.3, 1.4, slate)
    if k == 7:
        cube(0, -4, 7, 8, 6, 7, oak)
        for s in (-1, 1):
            rod((s * 7, 2, 1), (s * 7, 2, 14), 1.27, slab)
            rod((s * 7, 2, 1), (-s * 7, 2, 14), 0.96, slab)
    if k == 8:
        column(0, -4, 0, 31, iron)
        chimney(0, -4, 14, 27, slate)
    if k == 9:
        column(0, -4, 0, 43, iron)
        rod((0, -4, 30), (20, -4, 51), 2.35, oak)
        rod((-5, -4, 46), (28, -4, 51), 2.45, brass)
        ring(0, -2, 44, 6, 6, 2, slab)
        rod((25, -4, 51), (25, -4, 24), 0.75, iron)
        ring(25, -4, 21, 3, 4, 0.95, brass)


def landmark():
    if t == 0:
        group(tr(18, -8, 0), house, 2)
        for j in range(14):
            a = j * pi / 7
            x, z = -43 + 32 * cos(a), 36 + 32 * sin(a)
            rod((-43, 4, 36), (x, 4, z), 1.62, oak)
            group(tr(x, 1, z, 0, -a), cube, 0, 0, 0, 3.3, 5, 4, oak)
            orb(-43 + 27 * cos(a), 7, 36 + 27 * sin(a), 1.4, 1.2, 1.4, brass)
        for y in (5, -3):
            for w, m in [(31, iron), (28, oak), (25, brass), (18, oak), (8, iron)]:
                ring(-43, y, 36, w, w, 1.28, m, 42)
        orb(-43, 6, 36, 6, 4, 6, brass)
        orb(-43, 10, 36, 3, 1, 3, slab)
        for s in (-1, 1):
            light(-43 + 24 * s, 6, 8)
    elif t == 1:
        for s in (-1, 1):
            for j in range(14):
                x = s * (11 + j * 0.81)
                tube(
                    [
                        (s * (25 + j * 3.4), 1, 1, 4),
                        (x * 1.5, -7, 20, 6.6),
                        (x * 0.83, -14, 48, 6.3),
                        (x * 0.62, -12, 66, 4.9),
                        (s * (22 + j * 3), -16, 82, 4),
                        (s * (29 + j * 3), -16, 115 - j * 1.2, 1),
                    ],
                    pick([slate, oak, oak]),
                )
            for j in range(7):
                x = s * (30 + j * 6)
                tube([(x, -11, 98, 1.9), (x + 1, -9, 72, 1.1), (x - 3, -9, R.uniform(28, 60), 0.25)], tile)
            light(s * 44, 0, 26)
            for j in range(4):
                group(tr(s * (16 + j * 16), -10, 68 - j * 4, 0, 0, j * 0.35, 0.98), bough, j % 3)
        for i in range(5):
            cube(0, -5, 2 + i * 3, 28 - i * 3, 10 - i, 1.62, slab if i % 2 else oak)
        ring(0, -2, 36, 18, 24, 1.34, brass)
        lathe(0, -2, [(15, 0.2), (33, 11), (51, 0.2)], glass, 6)
        for j in range(12):
            a = j * pi / 6
            orb(18 * cos(a), -1, 36 + 24 * sin(a), 1.8, 1, 1.8, lamp)
    elif t == 2:
        for j in range(85):
            x = R.uniform(-71, 71)
            u = R.uniform(8, 21)
            z = R.uniform(5, 67) - abs(x) * 0.33
            lathe(
                x,
                -24,
                [(0, u), (max(3, z), u * 0.88), (max(z + u, 7), u * 0.36, 5, 4, 1)],
                pick([slate, slab, iron]),
                6,
            )
        cube(0, -5, 21, 26, 4, 21, iron)
        orb(0, -5, 39, 26, 4, 24, iron)
        for i in range(13):
            a = i * pi / 12
            group(
                tr(31 * cos(a), -2, 38 + 30 * sin(a), 0, -a),
                cube,
                0,
                0,
                0,
                6.2,
                4,
                4.1,
                slab if i % 2 == 0 else slate,
            )
        ring(0, 3, 38, 35, 34, 1.38, brass, 28, pi)
        for j in range(5):
            cube(0, -4 + j * 4, 1, 19 + j * 2, 1.82, 1, oak)
        for s in [-1, 1]:
            rod((s * 12, -3, 2), (s * 20, 17, 2), 1.62, slab)
            column(s * 30, 3, 0, 42, oak)
            for j in range(4):
                band(s * 30, 3, 5 + j * 10, 4.5, 4.5, 2, iron)
            light(s * 30, 9, 23)
            group(tr(s * 54, 3, 0), detail, 7)
            for j in range(4):
                lathe(s * 54 + 4 * j - 5, 0, [(12, 2), (18, 3), (R.uniform(22, 31), 0.15)], ember, 5)
            chimney(s * 54, -21, 14, 48, slate)
            tube(
                [
                    (s * 55, -17, 54, 2.5),
                    (s * 55, -19, 68, 2.5),
                    (s * 34, -19, 68, 2.5),
                    (s * 26, -16, 57, 2.5),
                ],
                brass,
            )
        ring(0, 3, 65, 10, 10, 2.4, iron)
        for s in [-1, 1]:
            rod((s * 6, 7, 59), (-s * 6, 7, 71), 1.42, brass)
    else:
        for j in range(6):
            cube(0, -18, 1.6 + j * 3, 79 - j * 2, 22 - j * 2, 1.76, slab if j % 2 else slate)
        for x in (-60, -39, 39, 60):
            group(tr(x, -14, 16, 0, 0, 0, 1.55), column, 0, 0, 0, 43, slab)
            group(tr(x, -10, 33, 0, 0, 0, 0.54), detail, 0)
        for j in range(4):
            cube(0, -15, 83 + j * 4, 72 - j * 3, 20 - j * 2, 2.1, brass if j % 2 else slate)
        dome(0, -16, 96, 39, 42)
        for s in (-1, 1):
            dome(53 * s, -16, 93, 12, 17)
        for w in (22, 25, 30):
            ring(0, -10, 51, w, w, 1.08, brass, 48)
        for j in range(12):
            a = j * pi / 6
            orb(27 * cos(a), -7, 51 + 27 * sin(a), 2.5, 2, 2.5, glass)
        tube(
            [
                (16 * cos(a), -9, 51 + 16 * sin(a), 0.4 + 6 * sin(j * pi / 27))
                for j in range(28)
                for a in [1 + j * 0.162]
            ],
            glass,
        )
        finial(0, -7, 13, 16)


if __name__ == "__main__":
    for t in map(int, args):
        R.seed(842 + t)
        for name, fn, variants in [
            ("house", house, 3),
            ("tree", bough, 4),
            ("gate", lambda _: gate(), 1),
            ("booth", booth, 2),
            ("bridge", lambda _: bridge(), 1),
            ("detail", detail, 10),
        ]:
            for v in range(variants):
                fn(v)
                bake(f"v{t}-{name}{v}", 144, 168, 132, ss=2)
        R.seed(228 + t)
        landmark()
        bake(f"v{t}-landmark", 208, 216, 177, ss=2)
        print(t, flush=True)
