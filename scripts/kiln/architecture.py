"""The bellows chapel. All stone, brasswork, cast masks and clutter are original meshes."""

import sys

sys.path.insert(0, "scripts/kiln")
from foundry import *

rng = random.Random(138)


def pipe(x, y, z, h, r):
    band(x, y, z, r, r, h, OLD, 14)
    for i in range(0, int(h), 19):
        for u, m in [(0, BLACK), (2, BRASS), (3, IRON)]:
            band(x, y, z + i + u, r + 1, r + 1, 1.4, m)


def chain(a, b, dip, n):
    for j in range(n + 1):
        v = j / n
        x, y, z = [l * (1 - v) + r * v for l, r in zip(a, b)]
        hoop(x, y, z - dip * 4 * v * (1 - v), 2.55, 0.98, IRON if j % 2 else OLD, pi / 2 if j % 2 else 0.7)


def pier(x, y=0):
    cube(x, y, 53, 10, 7, 53, BLACK)
    for j in [-1, 1]:
        pipe(x + j * 7, y + 7, 0, 113, 2.5)
    for z in range(5, 120, 24):
        cube(x, y + 4, z, 11, 9, 4, STONE, 1.5)
        cube(x, y + 5, z + 3, 11.4, 9, 0.9, OLD)
        for d in [-1, 1]:
            orb(x + d * 8, y + 13, z, 1.2, 1, 1.3, BRASS)
    plate([(x - 5, 68), (x, 83), (x + 5, 68), (x, 13)], y + 14, 1, IRON)
    plate([(x - 2, 67), (x, 74), (x + 2, 67), (x, 36)], y + 15, 0.5, CINDER)


def arch():
    for x in [-30, 30]:
        cube(x, 0, 17, 6, 9, 21, IRON)
        pipe(x, 10, 0, 41, 2.8)
    for i in range(19):
        a = (i + 0.5) * pi / 19
        group(
            tr(32 * cos(a), 0, 35 + 32 * sin(a), 0, pi / 2 - a),
            cube,
            0,
            0,
            0,
            2.55,
            10,
            8,
            STONE if i % 2 else IRON,
            1.1,
        )
    for r, y, t, m in [(24, 10, 1.7, BRASS), (28, 10, 0.7, OLD), (39, 10, 1, BRASS), (42, 8, 2, IRON)]:
        tube([(r * cos(j * pi / 30), y, 35 + r * sin(j * pi / 30), t) for j in range(31)], m)
    for i in range(-5, 6):
        z = 37 + sqrt(24**2 - (i * 4.15) ** 2)
        tube([(i * 4, 2, z, 1.5), (i * 4, 2, z - 8, 1.5), (i * 4, 2, z - 15, 0.05)], [IRON, BRASS])
    group(tr(0, 13, 71, s=2.4), casque, 0, 0, 0, "king", False)


def idol():
    # Hollow bell furnace, casting into twin receiving cups.
    lathe(
        0,
        0,
        [(0, 24), (6, 28), (14, 23), (22, 18), (39, 25), (58, 24), (74, 20), (86, 25), (122, 25)],
        [STONE, IRON, OLD, BLACK, IRON, STONE, OLD, IRON],
        16,
    )
    for z, r in [(6, 28), (12, 25), (32, 25), (58, 25), (72, 22), (78, 24), (91, 27)]:
        band(0, 0, z, r, r, 2, BRASS if z in (32, 72) else IRON, 16)
    group(tr(0, 21, 56, s=2.7), furnace, 0, 0, 6)
    for d in [-1, 1]:
        tube(
            [(d * 18, 9, 38, 4), (d * 23, 14, 59, 3.7), (d * 29, 18, 67, 2.6), (d * 31, 22, 82, 0.01)],
            [OLD, BRASS, BONE],
        )
        tube([(d * 4, 23, 70, 3), (d * 15, 21, 75, 4), (d * 24, 16, 88, 0.1)], IRON)
        tube([(d * 7, 21, 39, 3), (d * 7, 26, 31, 3), (d * 7, 27, 8, 2.6)], [LIGHT, CINDER])
        lathe(d * 7, 26, [(1, 6), (8, 8), (10, 9), (12, 7)], [IRON, BRASS, CINDER])
        for j in range(3):
            tube(
                [
                    (d * (10 + j * 4), 21, 46, 2),
                    (d * (11 + j * 4), 24, 38, 1.2),
                    (d * (12 + j * 4), 26, 31 + j, 0.01),
                ],
                BRASS,
            )
    group(tr(0, 19, 78, s=3.3), casque, 0, 0, 0, "king", False)


for j in range(11):
    for k in range(-11, 12):
        x = k * 31 + (j % 2) * 16
        if abs(x) < 32 and j < 5:
            continue
        cube(x, -19, j * 14 + 6, 15.3, 6 + rng.random() * 3, 6.7, STONE, 1.3)
for d in [-1, 1]:
    for u in (59, 102, 195, 235, 284):
        pier(d * u, -9)
    for u in (81, 216, 260):
        for j in range(5):
            x = d * (u + (j - 2) * 4)
            cube(x, -4, 54, 1.4, 1, 50, CINDER if j % 2 else LIGHT)
        for z in range(0, 108, 18):
            cube(d * u, 0, z, 12, 3, 2, IRON)
        for j in range(3):
            pipe(d * (u + (j - 1) * 7), 4, 0, 105, 2.3)
    group(tr(d * 148, -10, 1), idol)
    for j in [0, 1]:
        chain((d * 42, 26, 84 + j * 27), (d * 127, 26, 94), 34 + j * 7, 25)
        chain((d * 168, 26, 84), (d * 300, 26, 102 + j * 16), 47 + j * 4, 36)
    for u in (53, 245):
        x = d * u
        cube(x, 9, 3, 11, 10, 4, STONE)
        lathe(
            x,
            10,
            [(6, 9), (9, 6), (21, 5), (23, 9), (28, 11), (30, 11), (31, 9)],
            [BRASS, IRON, OLD, IRON, BRASS, HOT],
        )
        for j in range(7):
            tube(
                [
                    (x + j * 2 - 6, 10, 30, 2),
                    (x + j * 2 - 5, 10, 35 + rng.random() * 5, 1.6),
                    (x + j * 2 - 8, 10, 39 + rng.random() * 9, 0.01),
                ],
                [LIGHT, CINDER],
            )
arch()
bake("chapel", 624, 124, 95, ss=2, save=True)
# A continuous rail with battered cap blocks and braided cables.
for j in range(-4, 5):
    x = j * 32
    cube(x, 0, 0, 15.8, 9, 7, STONE, 1.4)
    cube(x, 0, 6, 16, 10, 2, IRON)
    cube(x, 9, 3, 16, 1, 1, BRASS)
    for d in [-1, 1]:
        orb(x + d * 12, 10, 0, 1.4, 1, 1.4, BRASS)
    if j % 2 == 0:
        cube(x, 0, 10, 5, 8, 8, IRON)
        cube(x, 0, 17, 6, 9, 1, BRASS)
        band(x, 0, 18, 3, 3, 2, CINDER)
        if j < 4:
            chain((x, 7, 15), (x + 64, 7, 15), 10, 16)
bake("rail", 288, 42, 27)
for j in range(3):
    if j == 0:
        cube(0, 0, 3, 10, 7, 3, STONE)
        cube(0, 0, 6, 9, 6, 1, BRASS)
        group(
            tr(0, 0, 0, 0, 0, 0.55),
            plate,
            [(-12, 6), (-5, 10), (-5, 14), (-16, 19), (10, 19), (10, 15), (6, 14), (6, 10), (12, 6)],
            0,
            5,
            IRON,
        )
        rod((-9, -6, 20), (7, 6, 20), 1.1, OLD)
        cube(-6, -4, 21, 3, 5, 2, STEEL)
    if j == 1:
        for k in range(13):
            a = k * 2.4
            h = 29 - k * 1.42
            group(
                tr(k * cos(a) * 0.74, k * sin(a) * 0.65, 0, 0, cos(a) * 0.49, a),
                lathe,
                0,
                0,
                [(0, 4), (h * 0.65, 3), (h * 0.81, 2.8), (h, 0.15, 0.1, 1)],
                [BLACK, CINDER if k % 3 == 0 else IRON, OLD],
                5,
            )
    if j == 2:
        lathe(
            0,
            0,
            [(0, 10), (2, 11), (4, 8), (11, 7), (14, 10), (16, 10), (17, 8)],
            [IRON, BRASS, BLACK, IRON, BRASS, HOT],
        )
        for k in range(8):
            a = k * pi / 4
            rod((8 * cos(a), 8 * sin(a), 3), (9 * cos(a), 9 * sin(a), 16), 1, OLD)
            tube(
                [
                    (5 * cos(a), 4 * sin(a), 16, 2.7),
                    (5 * cos(a) + 1, 4 * sin(a), 20 + rng.random() * 3, 2),
                    (5 * cos(a) - 2, 4 * sin(a), 23 + rng.random() * 11, 0.08),
                ],
                [LIGHT, CINDER],
            )
    bake("prop" + str(j), 48, 48, 39, ss=3)

# Recessed flywheels under the grilles and open-work gate locks.
for variant in range(2):
    for i in range(16):
        a = i * pi / 8
        group(tr(24 * cos(a), 24 * sin(a), 0, 0, 0, a), cube, 0, 0, 0, 4, 2.5, 2, IRON)
        if i % 2 == 0:
            rod((0, 0, 0), (21 * cos(a), 21 * sin(a), 0), 2, IRON)
            orb(19 * cos(a), 19 * sin(a), 2, 1, 1, 1, BRASS)
    for r, t, m in [(21, 3, OLD), (18, 1, BRASS), (8, 2, IRON)]:
        hoop(0, 0, 0, r, t, m, 0)
    band(0, 0, -3, 7, 7, 7, BLACK)
    band(0, 0, 4, 5, 5, 1, BRASS if variant else CINDER, 6)
    if variant:
        for d in (-1, 1):
            for j in (-1, 1):
                rod((d * 6, j * 6, 2), (d * 32, j * 29, 2), 3, IRON)
                cube(d * 31, j * 28, 3, 4, 5, 4, OLD)
                orb(d * 31, j * 28, 7, 1.8, 1.8, 1, BRASS)
    bake("gear" + str(variant), 74, 50, 25, tilt=0.64, ss=3)
