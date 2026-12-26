"""Region-specific shrines, suspended votives and engraved floor medallions."""

import sys

sys.path[:0] = ["scripts/realms", "scripts/kiln"]
from actors import *

for i in range(30):
    if len(args) and i != int(args[0]):
        continue
    natural = i in (3, 8, 12, 16, 17, 20, 23, 25, 28)
    astral = i in (2, 6, 14, 15, 18, 22, 26, 29)

    def base():
        for z, w, m in [(0, 16, STONE), (3, 14, IRON), (6, 12, BRASS), (7, 11, STONE), (11, 9, IRON)]:
            cube(0, 0, z, w, w * 0.72, 1.9, m, 1)
        for d in sides:
            for j in range(3):
                x = d * (5 + j * 4)
                orb(x, 10, 4, 1.1, 1, 1, BRASS)
        plate([(-5, 9), (0, 15), (5, 9), (0, 0)], 10, 1, OLD)
        eye(0, 11, 7, 2.1)

    base()
    if natural:
        for d in sides:
            tube([(0, 0, 10, 8), (d * 5, 0, 22, 5), (d * 4, -2, 41, 3), (d * 11, -4, 66, 0.3)], OLD)
            for j in range(5):
                x = d * (10 + j * 2)
                z = 21 + j * 7
                tube([(d * 4, -1, z, 2.1), (x, 0, z + 2, 1.8), (x + d * 3, 2, z + 13, 0.1)], RED)
                if i in (3, 16, 25):
                    orb(x, 0, z + 4, 4, 3, 5, BRASS)
                    orb(x, 3, z + 4, 2, 1, 3, LIGHT)
                else:
                    for k in sides:
                        spike((x, 0, z + 5), (x + k * 5, -2, z + 12), 2, JADE)
            for j in range(3):
                tube([(0, 0, 26, 3), (d * (5 + j), 5, 14, 2.5), (d * (12 + j * 3), 8, 3, 0.1)], OLD)
        group(tr(0, 6, 35, s=2.1), casque, 0, 0, 0, "king", True)
    elif astral:
        lathe(0, 0, [(10, 9), (14, 11), (18, 6), (29, 4), (32, 8)], [BRASS, IRON, STONE, BRASS])
        for r in [13, 18]:
            hoop(0, 0, 47, r, 1.3, BRASS)
        n = 6 + i % 7
        for j in range(n):
            a = 2 * pi * j / n
            group(tr(18 * cos(a), 0, 47 + 18 * sin(a), 0, -a), cube, 0, 0, 0, 4, 2, 1.45, IRON)
            orb(18 * cos(a), 2, 47 + 18 * sin(a), 1.2, 1, 1.2, HOT)
        if i in [2, 14, 26]:
            group(tr(0, 1, 45, s=2), casque, 0, 0, 0, "guard", True)
        elif i in [6, 29]:
            eye(0, 2, 47, 9)
        else:
            lathe(0, 2, [(32, 0.1), (45, 8), (53, 6), (62, 0.1)], [JADE, LIGHT, STEEL], 5)
    else:
        for j in range(4):
            z = j * 14 + 11
            cube(0, 0, z + 7, 10 - j, 7, 7, STONE, 1.25)
            cube(0, 0, z, 12 - j, 8, 1.3, BRASS if j % 2 else IRON)
            for d in sides:
                band(d * (9 - j), 6, z, 2, 2, 14, IRON)
        for d in sides:
            tube([(d * 7, 6, 16, 3), (d * 14, 6, 35, 3), (d * 20, 2, 48, 0.07)], BRASS)
            for j in range(6):
                spike((d * 10, 5, 30 + j * 3), (d * (22 - j), 3, 35 + j * 5), 2, STEEL)
        group(tr(0, 9, 43, s=2.75), casque, 0, 0, 0, "pike" if i % 2 else "guard", True)
        plate([(-7, 34), (7, 34), (0, 12)], 10, 1, RED)
        eye(0, 11, 27, 4)
    bake("pillar" + str(i), 56, 96, 84, ss=2)
    # Side lantern and hanging bracket.
    for d in sides:
        tube([(0, 0, 58, 1.8), (d * 8, 0, 54, 1.6), (d * 6, 0, 36, 1.4), (0, 0, 30, 0.8)], BRASS)
        for j in range(4):
            hoop(d * 5, 1, 59 + j * 4, 2.4, 0.9, IRON, j % 2 * 1.2)
    lathe(
        0,
        0,
        [(18, 0.01), (22, 5), (25, 8), (29, 6), (41, 7), (43, 9), (51, 0.2)],
        [BRASS, IRON, BRASS, HOT, BRASS, IRON],
        8,
    )
    for j in range(6):
        a = j * pi / 3
        rod((6 * cos(a), 6 * sin(a), 28), (7 * cos(a), 7 * sin(a), 43), 0.86, IRON)
    for j in [-1, 0, 1]:
        spike((3 * j, 0, 24), (4 * j, 0, 10 + 4 * abs(j)), 1.42, RED)
    bake("lamp" + str(i), 26, 74, 72, ss=2)
    # One emblem per habitat. The playable centre stays quiet.
    n = [6, 8, 9, 10, 12][i % 5]
    if natural:
        for j in range(n):

            def vine():
                for d in sides:
                    tube([(0, 0, 0, 2), (57, d * 14, 0, 2), (104, d * 8, 0, 1), (128, 0, 0, 0.4)], OLD)
                    for k in range(3):
                        u = 48 + 20 * k
                        tube(
                            [(u, 0, 0, 1.4), (u + 14, d * 7, 0, 4.6), (u + 24, d * 11, 0, 0.1)], [JADE, BRASS]
                        )
                orb(112, 0, 0, 3, 3, 2, HOT)
                rod((24, 0, 0), (125, 0, 0), 1, BRASS)

            group(tr(rz=j * 2 * pi / n), vine)
        hoop(0, 0, 0, 32, 2, BRASS, 0)
    elif astral:
        for j in range(n):
            a = j * 2 * pi / n
            b = a + 2 * pi * (n // 3) / n
            x, y = 123 * cos(a), 123 * sin(a)
            rod((x, y, 0), (123 * cos(b), 123 * sin(b), 0), 1.47, BRASS)
            hoop(x, y, 0, 7, 1.5, STEEL, 0)
            orb(x, y, 0, 3, 3, 3, HOT)
            group(tr(0, 0, 0, rz=a), spike, (80, 0, 0), (35, 0, 0), 3.4, STEEL)
        for r in [28, 65, 94]:
            hoop(0, 0, 0, r, 1, BRASS, 0)
    elif i in [0, 5, 10, 19, 21]:
        for j in range(n):
            a = j * 2 * pi / n

            def wave():
                tube(
                    [
                        (0, 0, 0, 2),
                        (45, 12, 0, 1.5),
                        (65, 7, 0, 1.9),
                        (93, -12, 0, 2.6),
                        (104, -8, 0, 2),
                        (106, 0, 0, 2),
                        (102, 4, 0, 1),
                    ],
                    BRASS,
                )
                orb(98, 0, 1, 3, 3, 1, HOT)
                for k in range(3):
                    spike((86, -4, 0), (55 - k * 6, -14 - k * 3, 0), 2, STEEL)

            group(tr(rz=a), wave)
        for r in [116, 122]:
            hoop(0, 0, 0, r, 2, IRON, 0)
    else:
        for r, t, m in [
            (133, 2, IRON),
            (126, 1, BRASS),
            (108, 2, OLD),
            (76, 1, BRASS),
            (44, 3, IRON),
            (38, 1, BRASS),
        ]:
            hoop(0, 0, 0, r, t, m, 0)
        for j in range(n):
            a = 2 * pi * j / n

            def ray():
                for d in sides:
                    tube(
                        [(20, 0, 0, 2), (65, d * 15, 0, 1.4), (104, 0, 0, 1.8), (130, d * 10, 0, 0.5)], BRASS
                    )
                    tube([(72, 0, 0, 1), (109, d * 18, 0, 1), (116, d * 14, 0, 0.6)], IRON)
                cube(120, 0, 0, 12, 5, 1.3, OLD)
                orb(120, 0, 2, 3, 3, 1.4, HOT)
                spike((92, 0, 0), (54, 0, 0), 4, JADE)

            group(tr(rz=a), ray)

    bake("rose" + str(i), 284, 184, 92, tilt=0.68, ss=2)
    print(i, flush=True)
