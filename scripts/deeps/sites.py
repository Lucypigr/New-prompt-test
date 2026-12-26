"""Architecture above the arena and matching sockets on floor props."""

import sys

sys.path[:0] = ["scripts/realms", "scripts/kiln"]
from actors import *


def pipe(x, z, r):
    hoop(x, 0, z, r, 2, IRON)
    hoop(x, 1, z, r - 2, 0.9, BRASS)
    for n in range(12):
        a = n * pi / 6
        orb(x + r * cos(a), 2, z + r * sin(a), 0.85, 0.8, 0.85, STEEL)
    for n in range(-2, 3):
        v = n * r / 4
        h = sqrt(r * r - v * v)
        rod((x + v, 0, z - h), (x + v, 0, z + h), 0.8, OLD)


def trunk(d, h):
    tube(
        [(0, 0, 0, 8), (3 * d, 1, h * 0.36, 5), (-6 * d, 1, h * 0.7, 4), (d * 9, 2, h, 1)], [OLD, STONE, OLD]
    )
    for i in range(4):
        x = d * (14 + i * 5)
        t = h * (0.49 + i * 0.14)
        tube([(d * 2, 0, t - 16, 3), (x, 0, t - 5, 2), (x + d * 7, 0, t + 5, 0.22)], OLD)
        for j in range(5):
            orb(x + sin(j) * 7, cos(j) * 5, t + j % 3 * 3, 7, 4, 4, RED if j % 2 else STONE)
        tube([(x, 0, t, 1), (x - 2, 1, t - 8, 0.6), (x + 3, 2, t - 14, 0.3)], JADE)
    for side in sides:
        for j in range(3):
            tube([(2, 0, 26, 3), (side * (9 + j * 3), j * 2, 13, 2), (side * (15 + j * 4), 6, 1, 0.3)], OLD)


def pillar(x, h, w):
    for a, b, c, m in [
        (0, 5, 1.4, STONE),
        (5, 2, 1.2, BRASS),
        (7, h - 14, 1, STONE),
        (h - 7, 3, 1.2, IRON),
        (h - 4, 4, 1.4, STEEL),
    ]:
        band(x, 0, a + b / 2, w * c, w * c, b, m, 8)
    for s in sides:
        rod((x + s * w * 0.55, w * 0.8, 8), (x + s * w * 0.55, w * 0.8, h - 10), 0.85, OLD)
    for a in [9, h - 11]:
        band(x, 0, a, w * 1.13, w * 1.13, 1, BRASS)
    eye(x, w, h - 7, 2.5)


def site(f, v):
    h = 56 + v * 3
    for d in sides:
        x = d * (12 + 2 * v)
        if f in [0, 6]:
            for i in range(3):
                a = x + d * i * 7
                b = h + 9 * cos(i * 2 + v)
                tube([(a, 0, 0, 3), (a, 0, b - 7, 3), (a - d * 7, 1, b, 3), (0, 1, b, 3)], IRON)
                for j in range(4):
                    band(a, 0, 6 + j * 12, 3.7, 3.7, 2, BRASS)
            if f == 6:
                for i in range(10):
                    a = pi * i / 5
                    group(tr(x + 11 * cos(a), 7, 26 + 11 * sin(a), 0, -a), cube, 0, 0, 0, 5, 5, 4, STEEL)
                pipe(x, 26, 9)
        elif f in [2, 3]:
            group(tr(x, 0, 0, 0, 0.16 * d, 0, 0.89 if f == 3 else 1), trunk, d, h - 4)
        elif f in [4, 5]:
            for i in range(6):
                p = x + d * 4 * i
                t = h * (1 - i * 0.1) + 8 * sin(v + i)
                if f == 4:
                    tube(
                        [(p, i * 2, 0, 8), (p + d * 4, i * 2, t * 0.75, 5), (p + d * 10, 0, t, 0.1)],
                        [IRON, STEEL],
                        5,
                    )
                    spike((p, 6, t * 0.52), (p - 5, 8, t * 0.8), 3, JADE)
                else:
                    for j in range(9):
                        a = 7 + 2 * sin(j * 1.5 + v + i)
                        band(
                            p + cos(j * 0.6) * 2, i, t * j / 9, a, a, t / 9 + 0.1, OLD if j % 3 else STONE, 7
                        )
        elif f == 8:
            for i in range(6):
                a = pi * i / 3
                p = x + 13 * cos(a)
                b = 37 + 13 * sin(a)
                orb(p, 0, b, 8, 7, 10, RED)
                eye(p, 5, b, 4)
                tube([(p, -1, b, 3), (p + d * 6, 1, b + 14, 2), (p + d * 2, 3, b + 20, 0.2)], BONE)
        else:
            pillar(x, h, 6)
            pillar(x + d * 16, h - 14, 4)
            if f == 7:
                spike((x, 0, h), (x + d * 4, 2, h + 12), 5, BONE)
                for i in range(4):
                    orb(x + d * 8, 3, 8 + i * 7, 3, 4, 3, BONE)
            if f == 9:
                for i in range(3):
                    hoop(0, 2, h * 0.58, 20 + i * 4, 1, BRASS, pi / 2 + 0.25 * i)
        for i in range(6):
            x0 = d * (i + 1) * 4
            orb(x0, 8, 9 + i % 2, 1, 1, 1, BRASS)
    if v == 0:
        orb(0, -1, 28, 15, 5, 15, BLACK)
        pipe(0, 28, 15)
        eye(0, 4, 28, 5)
    if v == 1:
        for j in range(7):
            band(0, 0, 4 + j * 6, 12 - j, 11 - j, 5, STONE if j % 2 else BRASS)
        crown(44, 8)
    if v == 2:
        for d in sides:
            tube([(d * 26, 6, 42, 2), (d * 16, 7, 57, 2), (0, 7, 62, 2)], BRASS)
        for j in range(3):
            hoop(0, 7, 31, 12 + j * 4, 1.4, STEEL, 1.3 + 0.3 * j)
        eye(0, 8, 31, 6)
    if v == 3:
        for j in range(9):
            a = j * pi / 8
            group(tr(19 * cos(a), 6, 33 + 19 * sin(a), 0, -a), cube, 0, 0, 0, 9, 9, 6, STONE)
        for d in sides:
            pillar(19 * d, 33, 4)
    if v == 4:
        for j in range(7):
            x = (j - 3) * 5
            tube(
                [(x, 7, 0, 4), (x, 7, 30 + 10 * cos(j), 3), (x * 1.5, 4, 45 + 14 * cos(j), 0.1)],
                [STEEL, JADE],
                5,
            )
    if v == 5:
        for j in range(5):
            cube(0, 1, 8 + j * 6, 42 - j * 5, 15, 5, OLD)
            cube(0, 1, 11 + j * 6, 44 - j * 5, 16, 1, BRASS)
        for d in sides:
            horns(d, 0, 37, True)
        eye(0, 4, 39, 7)
    if v == 6:
        group(tr(0, 3, 30), crown, 0, 19)
        for j in range(16):
            a = j * pi / 8
            spike((14 * cos(a), 1, 41 + 14 * sin(a)), (26 * cos(a), 1, 41 + 26 * sin(a)), 3, BRASS)
        eye(0, 4, 41, 12)
    for j in range(2):
        for i in range(-4, 5):
            cube(i * 9, 0, 3 + j * 4, 8.6, 10, 4, STONE if (j + i) % 3 else IRON)
            if j:
                orb(i * 9, 5, 7, 1, 0.6, 1, BRASS)
    for d in sides:
        for t in range(4):
            tube(
                [
                    (d * (20 + t * 4), 5, 12, 0.6),
                    (d * (23 + t * 4), 7, 8, 0.6),
                    (d * (25 + t * 4), 8, 3, 0.4),
                ],
                OLD,
            )


for n in map(int, args):
    site(n // 7, n % 7)
    bake("site" + str(n), 132, 108, 95, tilt=0.26, ss=2)
