"""Deep expedition rigs. Run through Blender from repository root."""

import sys

sys.path[:0] = ["scripts/realms", "scripts/kiln"]
import actors as A
from actors import *

bases = "beetle lance root crab wolf scorpion golem coffin moth eye".split()
kings = "emperor king bloom kingcrab wyrm stinger titan saint queen abyss".split()


def mantle():
    j = family
    z = 16 + A.breathe + 3 * A.wind - 3 * A.hurt - 7 * A.fall
    charge = A.wind - A.hit * 0.6
    if j == 0:
        for h in range(5):
            a = h * 2 * pi / 5
            x, y = (6 * cos(a), -4 + 6 * sin(a))
            r = 4 + charge * 1.6
            orb(x, y, z, r, r, r + 1, RED)
            orb(x, y + 1, z + r * 0.68, r * 0.62, r * 0.6, r * 0.53, JADE)
        orb(0, -4, z + 5, 6, 6, 6 + charge * 4, CINDER)
        for d in sides:
            tube([(d * 3, -7, z, 2), (d * 8, -7, z + 9, 1.7), (d * 6, -5, z + 14, 0.2)], [BLACK, BONE])
        eye(0, 2, z + 4, 2.9)
    if j == 1:
        for d in sides:
            for i in range(3):
                p = (d * (7 + 2 * i), -2, z + 9 - i * 2)
                spike(p, (d * (11 + 4 * i), -6, z + 20 - i * 3 + charge * 5), 2, BRASS)
                orb(*p, 2, 2, 2, IRON)
        hoop(0, -5, z + 13, 10, 1, BRASS)
    if j == 2:
        for d in sides:
            for i in range(4):
                tube(
                    [
                        (d * 3, -4, z, 1),
                        (d * (8 + i), -6, z + 9, 2.7),
                        (d * (16 + charge * 4), -6, z + i * 5, 0.1),
                    ],
                    [RED, JADE],
                )
        eye(0, 0, z + 11, 4)
    if j == 3:
        for d in sides:
            for i in range(3):
                x = d * (6 + i * 3)
                tube(
                    [
                        (x * 0.55, -5, z, 2.6),
                        (x, -3, z + 7 + i, 1.6),
                        (x * 1.35, 4 + charge * 4, z + 11 - i * 3, 0.1),
                    ],
                    [JADE, BONE],
                )
                orb(x, -3, z + 7 + i, 1.6, 1.6, 1.6, LIGHT)
    if j == 4:
        for d in sides:
            for i in range(4):
                x = d * (3 + i * 2)
                tube(
                    [(x, -4, z - 5, 3), (x, -3, z + 6, 2.4), (2 * x, -4, z + 15 - i * 3 + charge * 3, 0.1)],
                    [STEEL, LIGHT],
                    4,
                )
    if j == 5:
        hoop(0, -5, z + 6, 9 + charge * 2, 1.4, BRASS)
        for i in range(11):
            a = 2 * pi * i / 11
            spike((8 * cos(a), -5, z + 6 + 8 * sin(a)), (14 * cos(a), -5, z + 6 + 14 * sin(a)), 1.8, RED)
        eye(0, -3, z + 6, 5)
    if j == 6:
        for d in sides:
            for i in range(2):
                x = d * (5 + i * 5)
                h = z + 20 - i * 4 + 3 * charge
                rod((x, -6, z), (x, -6, h), 3, IRON)
                for v in (h, h - 4, h - 10):
                    band(x, -6, v, 3.6, 3.6, 1.4, BRASS)
                orb(x, -6, h + 1, 2, 2, 2 + 3 * A.wind, HOT)
    if j == 7:
        for d in sides:
            rod((d * 3, -4, z), (d * 13, -4, z + 17), 1.4, BONE)
            for i in range(3):
                x = d * (6 + 3 * i)
                rod((x, -3, z + 7 + i * 4), (x, -3, z + i * 3 + charge * 3), 0.5, BRASS)
                eye(x, -3, z + i * 3 + charge * 3, 2.6)
        crown(z + 17, 5)
    if j == 8:
        for d in sides:
            for i in range(4):
                x = d * (5 + i * 3)
                orb(x, -5, z + 8 - i * 3, 3, 2.5, 3 + charge, RED)
                eye(x, -3, z + 8 - i * 3, 1.8)
    if j == 9:
        for i in range(3):
            hoop(0, 0, z, 13 + 3 * i, 0.88, BRASS, pi / 2 + 0.45 * i + A.wind)
        for i in range(6):
            a = pi * i / 3 + A.step * 0.5 + charge
            eye(18 * cos(a), 3, z + 18 * sin(a), 2.5)
    if A.elite or A.boss:
        for d in sides:
            tube([(d * 6, -5, z, 2), (d * 13, -7, z + 6, 1.9), (d * 15, -4, z + 14, 0.1)], [BRASS, LIGHT])
    if A.boss:
        for i in range(5):
            a = pi * i / 4
            eye(16 * cos(a), -9, z + 16 * sin(a) + 3, 1.9)


orig = A.category


def sculpt():
    F.pose = F.pose @ tr(s=0.83 if A.boss else 0.96)
    orig(A.name)()
    mantle()


A.category = lambda n: sculpt
court = [
    "emperor marshal queen centipede dragon vizier orrery",
    "king duke regent falcon eraser duchess titan",
    "bloom matron widow stag spider guardian root",
    "kingcrab crab ferryman stinger dragon kraken pirate",
    "wyrm rhino seraph wolf admiral centipede griffin",
    "stinger beast pharaoh stag drake bull reaper",
    "titan borer roc golem marshal charge sphere",
    "saint lich guardian ferryman duke warlord moon",
    "queen hornet duchess centipede parasite fungus moth",
    "abyss wyrm void regent orrery seraph sphere",
]
for family in map(int, args):
    jobs = [(p + bases[family], p + "deep" + str(family) + "_") for p in "ne"]
    for v, form in enumerate(court[family].split()):
        jobs.append(("b" + form, "bcrown" + str(family * 7 + v) + "_" if v else "bdeep" + str(family) + "_"))
    for code, key in jobs:
        for f in range(27):
            target = out / (key + str(f) + ".npy")
            if target.exists():
                continue
            A.render(code, f)
            (out / (code + str(f) + ".npy")).replace(target)
        print("baked", key, flush=True)
