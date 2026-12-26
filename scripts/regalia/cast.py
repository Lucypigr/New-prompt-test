"""Blender attachment library. Units = traveller pixels. Z runs from pommel to point."""

import sys, ast, json
from pathlib import Path

sys.path[:0] = ["scripts/kiln", "scripts/hearth", "scripts/regalia"]
from foundry import tr, group, tube, rod, cube, orb, lathe, band, hoop, plate, bake, pi, sin, cos, args, out
from people import rig, pose
from design import rows


def gem(x, y, z, r, m=3):
    lathe(x, y, [(z - r * 1.35, 0.04), (z, r, r * 0.72), (z + r * 1.35, 0.04)], [m, 9 if m == 3 else m], 5)


def feather(s, x, y, z, w, h, m):
    tube(
        [
            (x, y, z, w * 0.45),
            (x + s * w, y, z + h * 0.35, w * 0.8),
            (x + s * w * 1.55, y - 0.3, z + h, 0.035),
        ],
        m,
        5,
    )


def badge():
    orb(0, 0, 0, 1.45, 0.55, 1.6, 7)
    hoop(0, 0.42, 0, 1.48, 0.28, rim)
    if sign == "S":
        for i in range(10):
            group(tr(ry=i * pi / 5), lathe, 0, 0, [(1.35, 0.51), (2.4 + i % 2 * 0.55, 0.01)], rim, 4)
    elif sign == "D":
        lathe(0, 0.58, [(-1, 1.6), (-0.4, 1.05), (0.85, 0.83), (1.42, 0.22)], [1, 0, 1])
        orb(0, 0.55, -1.32, 0.51, 0.5, 0.57, 3)
    elif sign == "M":
        orb(-0.5, 0.66, 0.28, 1.37, 0.59, 1.45, 4)
        orb(0.05, 1, 0.78, 1.2, 0.46, 1.34, 7)
    elif sign == "B":
        orb(0, 0.7, 0.3, 1.48, 1, 1.27, 6)
        for s in [-1, 1]:
            orb(0.62 * s, 1.53, 0.11, 0.55, 0.35, 0.52, 7)
            orb(0.62 * s, 1.82, 0.11, 0.21, 0.15, 0.21, 2)
            cube(0.35 * s, 1, -0.89, 0.28, 0.52, 0.63, 6)
        return
    elif sign == "L":
        plate(
            [(-1.45, -0.55), (0.62, 2.7), (0.3, 0.46), (1.47, 0.46), (-0.7, -2.67), (-0.38, -0.55)],
            1,
            0.18,
            3,
        )
        return
    elif sign == "V":
        tube(
            [
                (-0.5, 1, -2, 0.04),
                (0.72, 1, -0.72, 0.29),
                (-0.77, 1, 0.46, 0.4),
                (0.23, 1, 1.27, 0.36),
                (1, 1, 0.93, 0.16),
            ],
            8,
            6,
        )
    elif sign == "C":
        for i in [-1, 0, 1]:
            gem(i * 0.99, 0.6, 1.21 - 0.46 * abs(i), 0.86, 1)
    else:
        for s in [-1, 1]:
            feather(s, 1.15 * s, 0.2, 0, 0.72, 1.8, rim)
    gem(0, 1.2, -0.27 if sign in "MD" else 0, 0.76 if rare else 0.52, 3 if rare else 8)


def seal(x, y, z, r):
    group(tr(x, y, z, s=r), badge)


def plume(s, x, y, z, h):
    if sign in "HVB":
        tube(
            [
                (x, y, z, 1.1),
                (x + s * 1.65, y, z + h * 0.31, 1.19),
                (x + s * 2.23, y + 0.12, z + h * 0.72, 0.67),
                (x + s * (1 if sign == "V" else 2.88), y + 0.78, z + h, 0.02),
            ],
            [1, 6, 4] if sign != "V" else [1, 8, 3],
        )
    elif sign in "PCA":
        for i in range(3):
            group(
                tr(x + s * i * 0.76, y - i * 0.25, z, ry=s * (0.07 + 0.23 * i)),
                lathe,
                0,
                0,
                [(-1, 0.45), (h * 0.5, 0.88), (h - i * 0.84, 0.03)],
                [1, 3 if sign == "P" else 4],
                5,
            )
    elif sign == "L":
        group(
            tr(x, y, z, ry=s * 0.4, s=h / 5),
            plate,
            [(-0.9, 0), (-0.15, 2), (-1, 2), (0.96, 5), (0.36, 2.77), (1.22, 2.77), (0.32, 0)],
            0,
            0.42,
            3,
        )
    else:
        for j in range(4 if sign == "W" else 2):
            feather(s, x, y + j * 0.19, z - j * 0.84, 1.2 + 0.2 * j, h - j * 0.92, [rim, 8, 4, 1][j])


def weapon():
    length = [0, 24, 23, 15, 21, 22, 28, 0, 15, 27, 24, 0, 27][m]
    if m in [7, 11]:
        for s in [-1, 1]:
            g = 1 if m == 7 else 0.74
            tube(
                [
                    (1, 0, 0, 1.12),
                    (4, 0, 6 * s * g, 1.5),
                    (3, 0, 10 * s * g, 1.28),
                    (-2, 0, 14 * s * g, 0.72),
                    (-2.5, 0, 16 * s * g, 0.03),
                ],
                [11, rim, 4, 1],
            )
            rod((-2, 0, 14 * s * g), (-4, 0, 0), 0.22, 6)
            plume(s, 3, 0, s * 6, 4 * s)
        rod((-6, -0.35, 0), (15, -0.35, 0), 1.4 if m == 11 else 0.32, 0)
        plate([(13, 1.4), (18, 0), (13, -1.4)], 0, 0.48, 4)
        seal(2, 1, 0, 1.2)
        return
    tail = -10 if m in [2, 6, 12] else -5
    band(0, 0, tail, 1.05, 1.05, length + tail * -1 - 4, 11)
    for i in range(5):
        band(0, 0, -3 + i * 1.42, 1.15, 1.15, 0.48, 1 if i in [0, 4] else 7)
    gem(0, 0, tail, 1.45, rim)
    if suit >= 6:
        prop(length)
        return
    if m in [1, 3, 6, 9, 12]:
        k = 4 if m not in [6, 12] else 15
        w = {1: 2.5, 3: 2.18, 9: 3.77}.get(m, 2.66)
        shift = 1.8 if idx in (12, 14) or sign == "V" else 0
        lathe(
            0,
            0,
            [
                (k, w * 0.67, 1),
                (k + 3, w * 1.2, 1.26),
                (k + 5, w * 0.88, 1),
                (length - 4, w * 0.72, 0.83, shift * 0.38),
                (length, 0.03, 0.03, shift),
            ],
            [1, 0, 4, 4],
            4,
        )
        lathe(
            0,
            0.62,
            [(k, 0.78, 0.74), (k + 4, w * 0.57, 0.78), (length - 3, 0.03, 0.12, shift * 0.42)],
            0,
            4,
        )
        if rare:
            for j in range(3):
                gem(0, 1.4, k + 3 + j * 1.9, 0.53, 3)
            for j in range(cut % 4):
                feather(-1, -w * 0.78, 0, k + 4 + j * 2, 0.98, 2.3, 1)
        if m == 12:
            plate([(-1, 13), (-6, 20), (-8, 13), (-7, 9), (-4, 12)], 0, 0.77, 4)
        for s in [-1, 1]:
            tube(
                [
                    (0, 0, k, 1.18),
                    (s * w * 1.44, 0, k + 0.22, 0.89),
                    (s * w * 2.32, 0, k + (2 if idx < 12 else -2), 0.14),
                ],
                rim,
            )
            if rare:
                plume(s, s * w, 0, k, 3 + cut % 3)
        seal(0, 1, k, 1)
    elif m in [4, 5, 10]:
        z = length - 4
        for s in [-1, 1]:
            if m == 5:
                cube(s * 3, 0, z, 3.55, 2.82, 3.62, 0)
                cube(s * 6.24, 0, z, 1, 3.22, 4, 4)
                cube(s * 4.75, 0, z, 0.48, 3, 3.8, rim)
            elif m == 10:
                if s > 0:
                    tube(
                        [
                            (-4, 0, z - 0.56, 0.05),
                            (1, 0, z + 1, 2),
                            (7, 0, z, 2.3),
                            (11, 0, z - 3, 1.6),
                            (14, 0, z - 9, 0.02),
                        ],
                        [1, 0, 4, 4],
                        5,
                    )
            elif s == 1 or idx >= 12 or rare:
                plate(
                    [
                        (s * x, z + h)
                        for x, h in [(0, 2), (5, 3), (7, 5), (9, -1), (7, -6), (4, -8), (5, -4), (0, -1)]
                    ],
                    0,
                    1,
                    4,
                )
                plate([(s * x, z + h) for x, h in [(0, 2), (6, 3), (7, -1), (5, -5), (0, -1)]], 1, 0.37, 0)
            if rare:
                plume(s, s * 2, 0, z + 2, 4 + cut % 3)
        seal(0, 3 if m == 5 else 1.5, z, 1.77)
    else:
        z = length - 3
        for j in range(3):
            band(0, 0, z - 6 + j * 1.65, 1.45, 1.45, 0.75, rim)
        for s in [-1, 1]:
            plume(s, s * 1.5, 0, z - 2, 5 + (idx == 13) * 2)
        if idx == 13 or rare:
            hoop(0, 0, z, 4, 0.55, 1)
        seal(0, 1, z, 1.45)
        gem(0, 0, z + 3, 1.45, 3)


def helm():
    if suit >= 6:
        return mask()
    hood = idx == 5
    crown = idx in (1, 3)
    lathe(
        0,
        0,
        [
            (-5, 6.8, 5),
            (-2, 6.13, 5.9),
            (2, 6.2, 5.8),
            (4.9, 4.8, 4.2),
            (6, 2, 2),
            (8 if hood else 6.3, 0.1, 0.1, 0, -2),
        ],
        [rim, 7, metal, metal, 0],
        12,
    )
    band(0, 0, 1.42, 6.53, 6.12, 1.17, rim, 12)
    for s in [-1, 1]:
        cube(2.34 * s, 5.46, 0.12, 1.62, 0.78, 0.57, 3)
        group(tr(s * 4.82, 3.36, -1, ry=-s * 0.18, rz=-s * 0.61), cube, 0, 0, 0, 1.48, 1.7, 3.81, metal)
        for z in [-3, -1, 1]:
            orb(s * 5.45, 4.22, z, 0.44, 0.55, 0.45, 1)
        if crown or rare or idx in [4, 6]:
            plume(s, 4.88 * s, 1, 2, 4 + idx % 3 + rare * 1.44)
        if idx == 2 or sign == "B":
            gem(s * 2.25, 5, -3, 1.44, 6)
        if idx == 0:
            band(s * 5.66, 0.6, -4, 1.09, 1.09, 4, 1)
    if not hood:
        tube(
            [(0, 5.9, 2, 0.56), (0, 4.18, 5, 0.61), (0, 0, 6.5, 0.7), (0, -4, 5, 0.65), (0, -5.7, 2, 0.53)],
            rim,
        )
    if not crown and not hood:
        lathe(0, 5, [(-5, 0.29), (-2, 2.9, 1.6), (1, 1.17, 1.56), (4, 0.74)], [4, metal, 1], 5)
        for j in range(-1, 2):
            cube(j * 0.97, 6.37, -2, 0.18, 0.21, 1.12, 7)
    if crown:
        for j in range(-2, 3):
            gem(2 * j, 4.8, 3, 1.36 + 0.59 * (j == 0), 1)
    if rare and cut % 3 == 0:
        hoop(0, -3, 2, 8, 0.47, 1)
    seal(0, 5.77, 2.25, 1.16 if rare else 0.78)


def cuirass():
    robe = idx % 2
    if suit >= 6:
        if suit == 11:
            for s in [-1, 1]:
                orb(s * 7, -3, 6, 6, 2, 8, 4)
        orb(0, 0, 1, 8.5, 6.48, 9, 8)
        orb(0, 2, 1, 7, 5, 7, 6)
        for j in range(3):
            orb(0, 7, j * 3 - 2, 0.78, 0.42, 0.78, 1)
        if suit == 8:
            band(0, 0, 7, 7.2, 5.6, 2, 8)
        return
    for j in range(3):
        z = -6 + j * 2
        lathe(
            0,
            0,
            [(z - 3 * robe, 7.43 - j * 0.43, 5), (z + 0.58, 7 - j * 0.43, 4.5), (z + 3, 5, 4)],
            [rim if j == 0 else 0, 8 if robe else metal],
        )
    lathe(0, 0, [(-1, 5, 4), (3, 6, 4.62), (6, 7.14, 5.5), (8, 6, 4), (9, 3, 3)], [0, metal, metal, rim])
    band(0, 0, -1, 6.11, 4.77, 1.52, 11)
    band(0, 0, 8, 4.43, 3.8, 1.52, 6 if idx == 4 else 0)
    for s in [-1, 1]:
        for j in range(2 + rare):
            x = s * (6.78 + 0.42 * j)
            z = 7 - j * 1.68
            lathe(
                x, 0, [(z - 1, 3.23, 4), (z, 3, 4), (z + 2, 2.33, 3), (z + 3, 0.4, 0.5)], [rim, metal, 0], 8
            )
        for i in range(3):
            orb(s * (6 + i * 1.32), 3.85, 6.55, 0.43, 0.45, 0.47, 1)
        for i in range(2):
            tube([(s * 4.65, 3.22, 5 - i, 0.4), (s * 2.45, 4.59, 2.43 - i, 0.3), (0, 4.91, 1.4 - i, 0.3)], 4)
        if rare or idx in (4, 6):
            plume(s, s * 7, 0, 8, 4 + cut % 3)
        tube([(s * 5.8, 2.9, 7, 0.65), (s * 3.56, 4.37, 4, 0.59), (0, 4.76, 2, 0.61)], rim)
        plate(
            [(s * 1, -1), (s * 5, -1), (s * 6, -6 - robe * 3), (s * 3, -7 - robe * 3)],
            4.08,
            0.56,
            8 if robe else 0,
        )
        if rare:
            gem(s * 3.7, 4.75, -4, 1, 2)
        if suit >= 0:
            for j in range(5):
                feather(s, 7 * s, -3, 5 - j, 4 + j * 0.25, 14 - j * 3.88, [8, 4, 0, 8, 1][j])
    seal(0, 5.11, 4.77, 1.42)
    seal(0, -4.64, 4.77, 1.56)
    gem(0, 5, 0, 1.12, rim)


def extremity():
    boot = slot == 4
    if boot:
        lathe(
            0,
            0,
            [(0, 2.58, 4, 0, 1), (0.83, 2.68, 4.28, 0, 1), (2.11, 2.51, 4.07, 0, 1), (3.5, 2.14, 2.49)],
            [7, 11, metal],
        )
        orb(0, 3, 1.94, 2.49, 2.44, 1.39, metal)
    else:
        for j in range(4):
            x = (j - 1.5) * 1.32
            cube(x, 0, -0.63, 0.67, 1.91, 2.38 - abs(x) * 0.31, metal)
            orb(x, 1.6, -0.66, 0.68, 0.66, 0.83, rim)
        orb(-2.47, 0.9, 0.46, 1.05, 1.72, 1.67, 0)
    z = 3 if boot else 1
    h = 4 + idx % 3
    lathe(0, 0, [(z - 0.77, 2.4), (z + 0.52, 2.5), (z + h - 0.6, 3.24), (z + h, 3.33)], [rim, metal, rim], 8)
    for s in [-1, 1]:
        if rare or idx in (0, 4, 5):
            plume(s, s * 2.12, 0, z + 2, 2.27 + cut % 3)
        gem(s * 2.49, 1, z + h - 1, 0.72, 8)
    seal(0, 2.77, z + 2, 0.89)


def jewel():
    if slot == 7:
        return badge()
    if rare:
        for j in range(2 + cut % 6):
            group(
                tr(z=4 if slot == 5 else 0, ry=(j - (1 + cut % 6) * 0.5) * 0.42),
                gem,
                0,
                0,
                3.85,
                0.8,
                2 if j % 2 else rim,
            )
    if slot == 5:
        for y in [-0.62, 0.62]:
            hoop(0, y, 0, 4.8, 0.69, rim)
        hoop(0, 0, 0, 4.86, 0.68, metal)
        for s in [-1, 1]:
            for j in range(4):
                group(tr(ry=s * (0.52 + 0.32 * j)), gem, 0, 0, 4.93, 0.89, 8 if j % 2 else 4)
    else:
        for s in [-1, 1]:
            for i in range(6):
                hoop(s * (0.8 + i * 1.16), 0, i * 1.15 + 3, 1, 0.36, rim, pi / 2 if i % 2 else 0.71)
        hoop(0, 0, 0, 4.1, 0.53, 1)
        gem(0, 0, -5, 1.68, 8)
    z = 5 if slot == 5 else 0
    for s in [-1, 1]:
        plume(s, s * 2.58, 0, z, 3 + cut % 4)
        gem(s * 2.64, 1, z - 1, 0.7, 3)
    seal(0, 0.45, z, 2)


def mask():
    # Cook, frog, tomato, hare, skull-in-a-bucket, honey bee.
    orb(0, 0, 0, 8, 7.3, 7.2, 6 if suit in (6, 9, 10) else 8)
    for s in [-1, 1]:
        if suit == 7:
            orb(4.7 * s, 1, 5.2, 3.35, 3.34, 3.2, 8)
            orb(4.7 * s, 3.3, 5.2, 2.6, 1.6, 2.54, 4)
        if suit == 9:
            group(tr(4 * s, 0, 10, ry=s * 0.23), orb, 0, 0, 0, 2.65, 2, 7, 6)
            group(tr(4 * s, 1.3, 10, ry=s * 0.23), orb, 0, 0, 0, 1.35, 1, 5, 8)
        if suit == 11:
            rod((s * 3, 0, 4), (s * 6, 0, 10), 0.76, 7)
            orb(s * 6, 0, 10, 1.6, 1.6, 1.6, 1)
        x, y, z = (s * 4.7, 4.5, 5.5) if suit == 7 else (3 * s, 6.62, 1)
        orb(x, y, z, 1.35, 1.3, 1.8, 7)
        orb(x - 0.3, y + 1, z + 0.6, 0.51, 0.56, 0.53, 9)
        orb(s * 5, 5.72, -1.33, 1.42, 0.85, 0.77, 5)
    if suit == 6:
        band(0, 0, 4, 8.66, 7.43, 5.33, 4)
        for j in range(7):
            orb(6.46 * cos(j * 0.9), 4 * sin(j * 0.9), 10, 4.53, 4, 4.88, 4)
        for s in [-1, 1]:
            feather(s, 0, 7, -1, 2.21, -1, 11)
    elif suit == 8:
        for j in range(7):
            group(tr(0, 0, 6, rz=j * 0.9), feather, 1, 0, 0, 0, 4, -2, 10)
        rod((0, 0, 6), (1, 0, 10), 1, 11)
    elif suit == 10:
        lathe(0, 0, [(2, 10), (3, 10), (4, 8), (10, 7.3), (11, 7.4)], [1, 0, 4, 1])
        hoop(0, 0, 5, 9, 0.44, 11)
        for i in range(-2, 3):
            cube(1.34 * i, 6.4, -3, 0.48, 0.64, 1, 7)
    else:
        cube(0, 7.14, -2, 2, 0.6, 0.58, 7)
        if suit == 9:
            gem(0, 7, -0.6, 1, 5)
    if suit == 11:
        for z in (3, 5):
            band(0, 0, z, 8 - z * 0.24, 7 - z * 0.24, 1.08, 7)


def prop(z):
    if suit == 6:
        orb(0, 0, z - 2, 6, 1.44, 6, 0)
        hoop(0, 0.97, z - 2, 6, 0.61, 4)
        orb(0, 1, z - 2, 3.85, 0.67, 3.35, 6)
        orb(0.5, 1.78, z - 2, 2, 1, 2, 1)
    elif suit == 7:
        for s in [-1, 0, 1]:
            orb(s * 3, 0, z, 2.44, 1.63, 3.1, 8)
        orb(0, 0, z + 1, 2, 2, 2, 1)
    elif suit == 8:
        for i in range(3):
            orb(0, 0, z - i * 6, 3.33, 3, 3.3, 5)
        gem(0, 0, z + 3, 1, 4)
    elif suit == 9:
        lathe(0, 0, [(3, 0.4), (z, 4), (z + 2, 3)], [1, 1])
        for s in [-1, 0, 1]:
            feather(s, 0, 0, z + 1, 2, 6, 8)
    elif suit == 10:
        cube(0, 0, z - 1, 6, 3.4, 4, 11)
        for s in [-1, 1]:
            band(3 * s, 0, z + 2, 2, 2, 4, 6)
    else:
        for j in range(5):
            orb(0, 0, z - 7 + j * 2, 4.55, 4.55, 1.25, 1)
        gem(0, 0, z + 3, 1.44, 3)


def silhouette():
    # Each workshop has its own construction, including under a shared legendary oath.
    if slot == 0:
        if idx == 15:
            plate([(-1, 18), (-10, 22), (-11, 16), (-9, 9), (-6, 15), (0, 14)], 0, 1.37, 4)
            for s in [-1, 1]:
                gem(6 * s, 1.43, 17, 1.33, 1)
        if idx == 16:
            band(0, 0, 16, 4.4, 4.4, 6, 11)
            for z in [16, 20]:
                band(0, 0, z, 5, 5, 1, 1)
            gem(0, 4.6, 19, 1.5, 8)
        if idx == 14:
            for j in range(3):
                feather(1, 1, 0, 6 + j * 2, 1.33, 2.37, 1)
        if idx == 13:
            hoop(0, -0.4, 20, 6, 0.42, 4)
            for s in [-1, 1]:
                gem(s * 6, 0, 15, 1.26, 3)
        if rare and m in [4, 5, 10]:
            for j in range(1 + cut % 4):
                gem(-3 + j * 2, 2, 21, 1.72, 4)
        if rare and m == 3:
            tube([(-2, 0, 4, 1), (-4, 0, 9, 0.88), (-3, 0, 14, 0.08)], 4)
    if slot == 1:
        if idx == 5:
            lathe(0, -2, [(1, 6.7, 4.7), (5, 5, 4), (8, 2.77, 2, 0, -2), (9, 0.55, 0.55, 0, -4)], 8)
        if idx == 2:
            for s in [-1, 1]:
                feather(s, 4 * s, 3, -1, 2, -5, 6)
        if idx == 6:
            for j in range(4):
                feather(1, 0, -j, 5, 0.65, 6 - j, 8)
        if rare and cut % 4 == 1:
            for s in [-1, 1]:
                gem(s * 6.3, 3, -4, 1.38, 3)
    if slot == 2:
        for s in [-1, 1]:
            if idx in [0, 2, 6]:
                cube(s * 6.8, 0, 6, 3.5, 4.13, 2.11, metal, 1.43)
            if idx == 4:
                for j in range(4):
                    orb(s * (2 + j * 1.78), 3, 7.33 + j * 0.48, 1.86, 2.44, 2.1, 6)
            if idx == 5:
                for j in range(3):
                    gem(s * (2 + j), 5, -5 - j, 1.46, 1)
            if idx in [2, 3]:
                for j in range(3):
                    band(s * 6.82, 0, 4 + j * 2, 3.86, 4.46, 0.64, 1)
            if idx == 6:
                feather(s, 7 * s, 0, 2, 2.88, -7, 4)
            if rare:
                if cut % 4 == 0:
                    for j in range(3):
                        feather(s, 8 * s, -2, 7 - j * 2, 3.7, 3 - j * 2, 4)
                elif cut % 4 == 1:
                    for j in range(4):
                        gem(s * (7 + j * 0.97), 1, 8, 2.4 - 0.32 * j, 6)
                elif cut % 4 == 2:
                    hoop(s * 7, 3, 7, 3.81, 0.51, 1)
                else:
                    plate([(s * 6, 6), (s * 11, 6), (s * 12, -5), (s * 8, -2)], 1, 0.63, 8)
                if cut % 5 < 2:
                    gem(s * 7.8, 4.37, 6.8, 1.3, 3)
                if cut % 5 == 4:
                    gem(s * 5, 4, -6, 2.93, 2)
    if slot in (3, 4):
        z = 3 if slot == 4 else 1
        top = z + 4 + idx % 3
        # Recessed cuff, rolled lip, rivets, contrasting articulated lames.
        band(0, 0, top, 2.44, 2.44, 0.15, 7)
        for s in [-1, 1]:
            for j in range(3):
                orb(2 * s, 2.18, z + 1 + j, 0.4, 0.44, 0.38, 1)
            if idx == 0:
                feather(s, 2.6 * s, 0, z + 2, 2.44, 4.44, 4)
            if idx == 2:
                for j in range(2):
                    gem(s * 2.7, j, z + 4, 1.39, 4)
            if idx == 3:
                orb(s * 2, 0, top, 1.5, 2, 1.31, 6)
            if idx == 5:
                feather(s, 1.77 * s, 0, top, 1.81, 3, 6)
            if idx == 6:
                hoop(0, 0, z + 3, 4, 0.48, 1, 0)
            if rare:
                if cut % 5 == 0:
                    hoop(0, 0, z + 2, 5.4, 0.4, 1)
                if cut % 5 == 1:
                    feather(s, 3 * s, 0.5, z + 3, 2, 5, 8)
                if cut % 5 == 2:
                    feather(s, 2 * s, 0.5, z + 2, 2.35, -3.46, 4)
                if cut % 5 == 3:
                    gem(3.55 * s, 0, top, 2.1, 3)
                if cut % 5 == 4:
                    orb(3 * s, 0, z + 2, 1.54, 1.56, 2, 1)
        if slot == 4:
            for j in range(3):
                tube(
                    [
                        (-2, 2 + j * 0.67, 2, 0.26),
                        (0, 2 + j * 0.67, 3.57 - j * 0.22, 0.23),
                        (2, 2 + j * 0.67, 2, 0.26),
                    ],
                    rim,
                )
            if idx in [1, 4] or rare and cut % 3 == 1:
                feather(1, 0, -1, top, 0.68, 3, 1)
            if idx == 2 or rare and cut % 3 == 2:
                gem(0, 4, 2, 1.67, 1)
        elif rare and cut % 2:
            for j in range(4):
                gem((j - 1.5) * 1.32, 1, -2, 0.89, 4)
    if slot in [5, 6]:
        z = 5 if slot == 5 else 0
        for s in [-1, 1]:
            if idx in [0, 4]:
                hoop(s * 2, 0, z, 2.51, 0.4, 4)
            if idx == 2:
                gem(s * 4.5, 0, z, 1.83, 6)
            if idx == 3:
                feather(s, s * 2, 1, z, 2.4, 6, 8)
            if idx == 5:
                feather(s, s * 3, 1, z, 3.54, -2.52, 4)
            if idx == 6:
                hoop(0, -0.4, z, 5.3, 0.38, 1)
            if rare:
                if cut % 4 == 0:
                    hoop(s * 4, 0, z, 2.15, 0.45, 1)
                if cut % 4 == 1:
                    gem(s * 4.61, 0, z - 3, 1.45, 3)
                if cut % 4 == 2:
                    feather(s, s * 3, 0, z, 3.51, 4.81, 4)
                if cut % 4 == 3:
                    gem(0, 0, z + 4.3, 2.43, 8)


summit_id = None


def build():
    if summit_id is not None:
        ornament(summit_id)
    if suit < 0:
        silhouette()
    [weapon, helm, cuirass, extremity, extremity, jewel, jewel, jewel][slot]()


def icon(key, upright):
    """Fit projected mesh bounds before casting. No stretch or alpha cropping."""
    from foundry import verts
    w, h = (80, 192) if upright else (96, 96)
    angle = (0.03 if m in (7, 11) else 0.13) if upright else [0.64, 0.06, -0.08, 0.38, -0.28, 0.28, 0][slot]
    yaw = -0.82 if upright and m in (7, 11) else (-0.47 if slot else -0.13)
    tilt = 0.15 if slot == 0 else 0.34
    group(tr(ry=angle, rz=yaw), build)
    xs = [v[0] for v in verts]
    ys = [v[2] * cos(tilt) - v[1] * sin(tilt) for v in verts]
    scale = min((w - 10) / (max(xs) - min(xs)), (h - 12) / (max(ys) - min(ys)))
    x0 = (min(xs) + max(xs)) / 2
    y0 = (min(ys) + max(ys)) / 2
    verts[:] = [((x-x0)*scale, y*scale, z*scale) for x,y,z in verts]
    bake(key + ("u" if upright else "s"), w, h, h/2 + y0*scale, tilt=tilt, ss=2)


def make(r):
    global m, idx, sign, rare, cut, rim, metal, suit, slot
    slot, idx, sign, rare, cut = [r[k] for k in ("slot", "index", "crest", "rare", "cut")]
    suit = r.get("costume", -1)
    m = r.get("model", 0)
    rim = 1 if rare or idx % 2 else 4
    metal = (8 if idx % 2 else 0) if suit < 0 else 8
    key = "rg" + str(r["id"])
    if "icons" in args:
        if suit < 0 and slot < 7:
            icon(key, False)
            if slot == 0:
                icon(key, True)
        return
    if suit < 0:
        group(
            tr(
                ry=[0.64, 0.06, -0.08, 0.38, -0.28, 0.28, 0, 0][slot],
                rz=-0.47 if slot else -0.13,
                s=[2.31, 3.84, 3.55, 5.35, 5, 4, 4, 10][slot],
            ),
            build,
        )
        bake(key, 144, 144, 72 + [24, 7, 5, 12, 26, 9, 5, 0][slot], tilt=0.15 if slot == 0 else 0.34, ss=2)
    for d in range(5 if slot in [1, 2, 4] else 1):
        group(
            tr(
                ry=-pi / 2 if slot == 0 and m in [7, 11] else 0,
                rz=(d - 4) * pi / 4 if slot in [1, 2, 4] else 0,
                s=3 if slot == 0 else 1,
            ),
            build,
        )
        w = 208 if slot == 0 else 52
        bake(key + "v" + str(d), w, w, w // 2, tilt=0.06 if slot == 0 else 0.34, ss=2 if slot == 0 else 4)


def anchors():
    # Read the original authored action keys without running its legacy PNG exporter.
    tree = ast.parse(Path("scripts/wardrobe.py").read_text())
    fn = next(n for n in tree.body if isinstance(n, ast.FunctionDef) and n.name == "grip")
    ctx = dict(sin=sin, cos=cos, pi=pi)
    exec(compile(ast.Module(body=[fn], type_ignores=[]), "grip", "exec"), ctx)

    def point(v):
        x, y, z = v.translation
        return [round(x), round(y * sin(0.34) - z * cos(0.34))]

    data = []
    for facing in range(-2, 3):
        yaw = facing * pi / 4
        cx, sy = cos(yaw), sin(yaw)
        back = facing < 0
        vertical = abs(facing) == 2
        for p in range(8):
            idle, run, wind, strike, dash, hurt, death, cast = [p == j for j in range(8)]
            for i in range(6):
                a = i * pi / 3
                t = i / 5
                x, y = pose(facing, p, i)
                ctx.update(locals())
                j = dict(rig(3, facing, p, i))
                frame = [
                    x,
                    y,
                    *point(j["head"]),
                    *point(j["foot-1"]),
                    *point(j["foot1"]),
                    *point(j["hand-1"]),
                ]
                for n in range(13):
                    u, v, r = ctx["grip"](n)
                    frame.extend([u, v, round((r + pi / 2) * 24 / pi) % 48])
                data.append(frame)
    Path("public/mounts.json").write_text(json.dumps(data, separators=(",", ":")))


def mantle(d, phase):
    # Independent shoulder hinge and pendant swing. Keep a generous silhouette in profile.
    for s in [-1, 1]:

        def side():
            if suit == 0:
                for j in range(4):
                    tube(
                        [
                            (s * 5, 0, 6 - j, 1.62),
                            (s * (11 + j), 0, 12 - j * 4, 1.9),
                            (s * (17 + j), 0, 15 - j * 5, 1.12),
                            (s * (21 + j), 0, 21 - j * 7, 0.01),
                        ],
                        [0, 8, 3],
                        6,
                    )
                    gem(s * (13 + j), 1, 11 - j * 4, 1.25, 3)
            if suit == 1:
                pts = [(5, 4), (12, 17), (21, 22), (18, 16), (25, 4), (20, 6), (18, -3), (15, 2), (10, -6)]
                plate([(x * s, z) for x, z in pts], 0, 0.66, 5)
                for x, z in [(25, 4), (18, -3), (10, -6), (21, 22)]:
                    tube([(s * 5, 0, 4, 1.54), (s * 13, 0, 16, 1.74), (s * x, 0, z, 0.23)], [1, 0])
                gem(s * 13, 1.55, 16, 1.32, 3)
            if suit == 2:
                if s < 0:
                    hoop(0, 0, 11, 18, 0.8, 1)
                    hoop(0, 0, 11, 15, 0.38, 3)
                for j in range(4):
                    a = 0.74 * j + phase * 0.14
                    gem(18 * s * sin(a), 0.5, 11 + 18 * cos(a), 2.13, 3 if j % 2 else 4)
            if suit == 3:
                for j in range(3):
                    group(
                        tr(s * (8 + j * 4), 0, 3 - j * 2, ry=s * 0.31, s=2.86),
                        plate,
                        [(-1, 0), (-0.15, 2), (-1, 2), (0.96, 5), (0.36, 2.77), (1.22, 2.77), (0.32, 0)],
                        0,
                        0.42,
                        3 if j == 1 else 8,
                    )
                    tube([(s * 3, 0, 5, 0.71), (s * 19, 0, 1, 1.41), (s * 24, 0, 5, 0.12)], 4)
            if suit == 4:
                for j in range(3):
                    group(tr(s * (8 + j * 4), 0, 10 - j * 4, ry=s * 0.3), hoop, 0, 0, 0, 5.41, 0.94, 8)
                    gem(s * (9 + j * 4), 0, 17 - j * 4, 2, 3)
                    for l in range(5):
                        a = 1.26 * l
                        orb(s * (9 + j * 4) + 2 * cos(a), 1, 10 - j * 4 + 2 * sin(a), 1.56, 1.53, 1.57, 5)
                    orb(s * (9 + j * 4), 2, 10 - j * 4, 1.82, 1.7, 1.78, 1)
            if suit == 5:
                for j in range(8):
                    tube(
                        [
                            (s * 3, j * 0.3, 4, 1.44),
                            (s * 13, j * 0.3, 12 - 2.15 * j, 2.52),
                            (s * (25 - j), j * 0.3, 24 - j * 4.65, 0.12),
                        ],
                        [8, 4 if j % 2 else 3],
                        5,
                    )
                gem(s * 11, 4, 6, 2.5, 3)
            if suit == 11:
                for j in range(2):
                    group(tr(s * 11, 0, 10 - j * 8, ry=s * (0.74 + j)), orb, 0, 0, 0, 4, 1, 9 - j * 2, 4)

        group(tr(ry=0 if suit == 2 else s * (phase - 1) * 0.135, rz=(d - 4) * 0.084), side)


def trains(s):
    global suit
    suit = s
    for d in range(5):
        for phase in range(3):
            mantle(d, phase)
            bake("rg" + str(1920 + s) + "v" + str(3 * d + phase), 72, 72, 36, tilt=0.21, ss=3)


if "icons" in args:
    from summit import collection, ornament

    for row in collection():
        summit_id = row["id"] - 1760
        make(row)
    summit_id = None
elif "summit" in args:
    from summit import collection, ornament

    for row in collection():
        summit_id = row["id"] - 1760
        if "proof" not in args or summit_id in (0, 3, 4, 7, 10, 11):
            make(row)
    rows = []
    args[0] = "8"
if args[0] == "0" and "icons" not in args:
    anchors()
for s in [0, 1, 2, 3, 4, 5, 11][int(args[0]) :: int(args[1])]:
    if "icons" not in args:
        trains(s)

for r in rows[int(args[0]) :: int(args[1])]:
    if "marks" in args and r["slot"] != 7:
        continue
    if "train" in args:
        continue
    if "proof" in args and r["id"] not in [20, 21, 22, 23, 24, 25, 26, 28, 30, 32, 1280, 1304, 1328]:
        continue
    make(r)
print("cast", args)
