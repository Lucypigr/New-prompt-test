"""Articulated mesh library, rendered with the same camera and pose clock as the kiln."""

import sys

sys.path[:0] = ["scripts/kiln", "scripts/realms"]
import foundry as F
from foundry import *
from catalog import *

sides = (-1, 1)


def spike(p, q, r, m=BONE):
    tube([(*p, r), (*q, 0.05)], m)


def eye(x, y, z, r):
    orb(x, y, z, r, r * 0.65, r, BRASS)
    orb(x, y + 0.4 * r, z, 0.81 * r, r * 0.56, 0.81 * r, BLACK)
    orb(x, y + 0.85 * r, z, 0.52 * r, r * 0.22, 0.58 * r, HOT)
    orb(x, y + 1.07 * r, z, 0.14 * r, 0.11 * r, 0.46 * r, BLACK)


def crown(z, r, n=9):
    band(0, 0, z, r, r, 2, BRASS)
    for j in range(n):
        a = j * 2 * pi / n
        x, y = r * cos(a), r * sin(a)
        tube(
            [(x, y, z, 1.8), (1.15 * x, 1.15 * y, z + 3, 1.2), (1.28 * x, 1.28 * y, z + 6 + j % 2 * 3, 0.05)],
            [BRASS, LIGHT],
        )


def wings(d, z, span, feather=False):
    def sail():
        for j in range(7):
            p = (5 - j * 0.54, -j * 0.55, 6 - j * 0.7)
            tip = (span - j * 1.55, -5 - j * 1.25, 13 - j * 3.1)
            if feather:
                tube(
                    [(*p, 2.4), ((tip[0] + p[0]) / 2, tip[1] * 0.62, tip[2] * 0.62, 2), (*tip, 0.08)],
                    [RED, BONE if j % 2 else STEEL],
                )
            else:
                if j:
                    skin([[(0, -1, 0), prev], [(0, -1, 0.1), tip]], RED, False)
                if not j % 2:
                    rod((0, -1, 0), tip, 0.72, BRASS)
                prev = tip
        tube([(0, 0, 0, 2), (6, 0, 8, 2), (span - 2, -4, 15, 0.1)], [IRON, BRASS])

    group(
        tr(d * 3, -3, z, 0, d * (0.36 * sin(step) - wind * 0.72 + hit * 0.62 + fall), 0)
        @ M.Diagonal((d, 1, 1, 1)),
        sail,
    )


def horns(d, y, z, long):
    tube([(3 * d, y, z, 1.75), (d * 7, y - 2, z + 2, 1.3), (d * 9, y - 3, z + 7, 0.12)], [BRASS, BONE])
    if long:
        for j in range(3):
            tube(
                [
                    (d * (6 + j), y - 2, z + 2 + j, 1.2),
                    (d * (9 + j * 2), y - 4, z + 5 + j * 2, 0.92),
                    (d * (8 + j * 2), y - 3, z + 10 + j * 2, 0.04),
                ],
                BONE,
            )


def tentacle(d, j, z, length=5):
    path = []
    for k in range(length + 1):
        a = k / length
        path.append(
            (
                d * (3 + j + a * (12 + j * 1.45) + sin(k + step) * 2),
                -6 + j * 4 + a * (j * 2 + hit * 10),
                max(1, z * (1 - a) + a * (3 + wind * 8 + sin(step + j + a * 4) * 4)),
                3.4 - 3.2 * a,
            )
        )
    tube(path, [RED, RED, BRASS, RED, RED])


def beast():
    bird = name in "bat eagle owl griffin roc falcon".split()
    dragon = name in ["dragon", "wyrm", "frost"]
    wing = bird or dragon or name == "beast"
    heavy = name in ["rhino", "lion", "guardian", "shishi", "brood"]
    r = 6.6 if heavy else 5.3
    z = 10 + breathe + 3 * wind - 2 * hurt - 6 * fall + (5 + sin(step) * 2 if bird else 0) * (1 - fall)
    orb(0, 0, z, r, 10, r, RED)
    orb(0, 4, z + 1, r + 1, 6, r + 0.6, IRON)
    for d in sides:
        if wing and name != "frost":
            wings(d, z, 16 if boss else 19, name != "bat" and not dragon)
        for l in ([-1] if bird else sides):
            a = d * l
            foot = l * 6 + walk * sin(step) * a * 4 + 3 * hit
            lift = max(0, cos(step) * a) * walk * 3 + (5 if bird else 0) * (1 - fall)
            tube(
                [(d * 4, l * 4, z, 2.9), (d * 5.5, foot - 2, z * 0.55, 2.4), (d * 5, foot, 2 + lift, 1.65)],
                RED,
            )
            orb(d * 5, foot + 1, 1.6 + lift, 2.2, 3, 1.6, IRON)
            for j in [-1, 0, 1]:
                spike((d * 5 + j, foot + 2, lift + 2), (d * 5 + 1.4 * j, foot + 5, lift), 0.86)
    tail = [
        (
            sin(step - k * 0.65) * k * 0.66,
            -6 - k * 2.9,
            z + sin(k * 0.81) * 4 - k * 0.46,
            (8 - k) * (0.27 if name == "rat" else 0.54),
        )
        for k in range(8)
    ]
    tube(tail, [RED, RED, BRASS, RED, RED, RED, BONE])
    if name in ["brood", "wolf", "guardian", "shishi", "lion", "hound", "rhino", "beast", "griffin"]:
        for j in range(6):
            x, y, h, t = tail[j]
            spike(
                (0, -j * 2, z + 4),
                (x, -j * 3, z + 10 - j * 0.46),
                2.55,
                BONE if name in ["wolf", "beast", "brood"] else BRASS,
            )
        if name in ["brood", "hound", "griffin", "rhino", "guardian", "shishi"]:
            for d in sides:
                paul(d, d * 5, 3, z + 3, 4, elite, boss)
                if name == "brood":
                    for j in range(3):
                        eye(d * 6, 3 - j * 4, z + 1, 2.1)
    if name in ["griffin", "roc", "falcon", "dragon", "frost", "wyrm"]:
        for d in sides:
            for j in range(3):
                tube(
                    [
                        (0, -6, z, 2),
                        (d * (j + 2), -12, z + 3, 1.92),
                        (d * (6 + 3 * j), -19, z + 2 * j + sin(step) * 4, 0.04),
                    ],
                    [RED, STEEL],
                )
                if name in ["dragon", "wyrm", "frost"]:
                    spike((d * 4, j * 4 - 6, z + 4), (d * (10 + j), j * 4 - 8, z + 14 - j), 3, JADE)
    if dragon or name == "beast":
        for x, y, h, t in tail:
            spike((x, y, h + t * 0.6), (x, y - 2, h + t + 4), 1.4)

    def head():
        if heavy or boss:
            for k in range(12):
                a = k * pi / 6
                x, h = cos(a), sin(a)
                tube([(x * 4, 0, h * 4, 2.8), (x * 7, -2, h * 7, 2), (x * 9, -5, h * 9, 0.04)], [BRASS, RED])
        orb(0, 0, 0, 6, 5.6, 5.7, RED)
        for d in sides:
            if name in ["rat", "brood"]:
                orb(d * 5, 0, 4, 3, 1.5, 3, OLD)
            elif dragon or name == "beast":
                horns(d, 0, 4, False)
            elif not bird or name == "owl":
                spike((d * 3, 0, 3), (d * 5, -3, 12 if name == "jackal" else 8), 2.55, IRON)
            eye(d * 3, 4, 1, 2.65 if name == "owl" else 1.65)
            tube([(0, 5, 2, 1), (d * 3, 4.7, 3, 1.16), (d * 7, 1, 4, 0.1)], STEEL)
        if bird:
            tube([(0, 5, 0, 2.7), (0, 8, 0, 1.8), (0, 9, -3, 0.1)], BRASS)
        else:
            l = 4 if heavy or name == "cat" else 7
            cube(0, l, -1, 3, l * 0.66, 1.7, IRON)
            orb(0, l * 1.6, -0.5, 2, 1, 1.2, BLACK)
            for d in sides:
                spike((d * 2, l + 1, -2), (d * 2, l + 1, -5), 0.96)
            group(tr(0, 3, -2, -0.15 - hit * 0.52), cube, 0, l * 0.5, -1, 2.6, l * 0.8, 0.8, BONE)
        if name in ["griffin", "guardian", "shishi", "frost", "beast", "owl"]:
            for d in sides:
                horns(d, 0, 3, name in ["guardian", "frost"])
        if name in ["dragon", "wyrm", "beast", "hound", "brood"]:
            for d in sides:
                for j in range(3):
                    spike((d * 3, 3 + j * 2, 0), (d * 4, 5 + j * 2, -5 + j * 0.5), 1.32)
        if name == "rhino":
            spike((0, 6, 0), (0, 10, 10), 2.9)
        if elite or name in ["shishi", "roc", "frost"]:
            crown(3, 4, 6)

    if name == "wyrm":
        # A second sinuous coil and a spine of blue ice.
        for j in range(8):
            x = 10 * sin(j * .83 + step * .33)
            y = 3 - j * 3
            h = z + j * 2
            orb(x, y, h, 5 - j * .37, 4, 4, JADE if j % 2 else STEEL)
            spike((x, y, h), (x + 3, y - 3, h + 9), 2.4, BONE)
    if name == "falcon":
        hoop(0, -6, z + 3, 17, 1, BRASS)
        for j in range(9):
            a = j * pi / 8
            spike((16*cos(a), -6, z+3+16*sin(a)), (22*cos(a), -6, z+3+22*sin(a)), 1.5, LIGHT)
    if name == "roc":
        for d in sides:
            for j in range(4):
                tube([(d*3,-4,z,1.6), (d*7,-10,z+3,1.8), (d*(10+j*3),-14,z+19-j*4,.16)], [BRASS,JADE])
    if name in ["frost", "falcon", "shishi", "wyrm", "roc"]:
        for d in sides:
            for j in range(4):
                if name == "frost":
                    spike((d * 5, -3 + j * 2, z + 3), (d * (17 - j * 2), j * 3 - 7, z + 16 - j), 2.4, STEEL)
                if name in ["falcon", "roc"]:
                    tube(
                        [
                            (d * 4, -4, z, 2.25),
                            (d * (9 + j * 2), -6, z + 6, 1.3),
                            (d * (14 + j * 2), -7, z + 13 - j * 6, 0.1),
                        ],
                        [STEEL, BONE],
                    )
                if name == "shishi":
                    hoop(d * (4 + j), 6, z + j * 2, 3, 1.22, BRASS)
            if name == "wyrm":
                wings(d, z + 2, 19, False)
        if name == "shishi":
            orb(0, 11, z - 3, 4, 4, 4, LIGHT)
    group(
        tr(0, 8 - wind * 3 + hit * 6, z + 3 + wind * 4 + int(dragon) * 5, wind * 0.5 - hit * 0.28, fall, 0),
        head,
    )


def crawler():
    flying = name in ["wasp", "queen", "hornet", "moth"]
    claw = name in ["crab", "emperor", "scorpion", "kingcrab", "stinger"]
    z = 9 + breathe + wind * 2 - hurt * 2 - fall * 6 + (6 + 2 * sin(step) if flying else 0) * (1 - fall)
    r = 6 if flying else 9
    for d in sides:
        for j in range(4):
            phase = step + j * 1.55 + d
            x = 14 + 3 * sin(j)
            y = j * 4 - 6
            tube(
                [
                    (d * 4, y, z, 1.85),
                    (d * x * 0.77, y * 1.4, z + 4 + sin(phase) * 1.9, 1.7),
                    (
                        d * x,
                        y * 1.7 + walk * 3 * cos(phase),
                        max(0, walk * 4 * sin(phase)) + (6 if flying else 0),
                        0.17,
                    ),
                ],
                [IRON, BONE if j % 2 else RED],
            )
        if flying:
            wings(d, z + 2, 17, name == "moth")
        if claw:
            y = 9 + hit * 9 - wind * 6
            h = z + wind * 6
            rod((d * 5, 3, z), (d * 12, y, h), 2.5, BRASS)
            orb(d * 12, y, h, 4, 4, 3.6, RED)
            for k in sides:
                tube(
                    [
                        (d * 12, y + 1, h, 2.4),
                        (d * 12 + k * 3, y + 4, h, 1.8),
                        (d * 12 + k * (0.4 + wind * 3), y + 9, h, 0.1),
                    ],
                    [IRON, STEEL],
                )
        else:
            spike((d * 3, 6, z), (d * 2, 11 + hit * 6, z - 3), 1.45)
    orb(0, -2, z, r, 9, 6, RED)
    for j in range(3):
        lathe(
            0,
            -6 + j * 3,
            [(z, r - 1, 4), (z + 1, r, 4), (z + 5, r - 2, 2), (z + 6, 2, 1)],
            [BRASS, IRON, RED],
        )
    orb(0, 6, z, 5, 4, 4, BLACK)
    for d in sides:
        eye(d * 2.8, 9, z + 1, 1.9)
        if name in ["scarab", "beetle"]:
            horns(d, 4, z + 3, False)
    if name in ["scorpion", "centipede", "stinger"]:
        last = (0, -7, z)
        for j in range(7):
            a = (j + 1) * 0.47 + hit * 0.39
            q = (2 * sin(step + j / 3), -7 - 10 * sin(a) + hit * j * 2, z + (1 - cos(a)) * 8 + wind * 3)
            rod(last, q, 2.3, RED)
            orb(*q, 2.7, 2.6, 2.7, BRASS if j % 2 else IRON)
            last = q
        spike(q, (0, q[1] + 6, q[2] - 6), 2.8, HOT)
    if boss or elite:
        crown(z + 5, 5)
    if name == "matron":
        orb(0,-6,z+11,10,7,11,BLACK)
        for j in range(3):
            hoop(0,-6,z+10+j*3,10-j,1.12,BRASS,0)
        for d in sides:
            eye(d*5,0,z+15,3.7)
    if name == "hornet":
        for d in sides:
            tube([(d*3,0,z+4,2.5),(d*10,2,z+10,3),(d*15,3,z+21,.12)],[BRASS,BONE])
            for j in range(4):
                spike((d*4,0,z+3),(d*(18+j),-2,z+8-j*4),2.5,RED)
    if name in ["widow", "matron"]:
        eye(0, 1, z + 9, 5)
        for d in sides:
            horns(d, 1, z + 9, name == "matron")
    if name in ["queen", "hornet", "wasp", "moth"]:
        for j in range(4):
            orb(0, -6 - j * 3, z + j * 1.25, 5 - j * 0.89, 3, 4 - j * 0.7, BRASS if j % 2 else BLACK)
        for d in sides:
            tube([(d * 3, 6, z + 2, 1.2), (d * 7, 8, z + 10, 0.75), (d * 5, 9, z + 15, 0.34)], BRASS)
            if name == "queen":
                wings(d, z + 6, 21, True)
    if name in ["emperor", "crab", "kingcrab", "scarab"]:
        for d in sides:
            for j in range(4):
                spike((d * 6, 2 - j * 3, z + 4), (d * (14 + j), -j * 4, z + 8), 2.6, BRASS)
    if name in ["emperor", "kingcrab"]:
        for d in sides:
            orb(d * 12, 10, z + 1, 5, 5, 5, RED)
            for k in sides:
                spike((d * 12, 11, z + 1), (d * 12 + k * 5, 20, z + 4), 3.5)
            if name == "kingcrab":
                horns(d, 2, z + 7, True)
    if name in ["matron", "hornet", "stinger", "scarab"]:
        for d in sides:
            if name == "matron":
                tube([(d * 4, -4, z, 2), (d * 12, -5, z + 8, 1.5), (d * 17, -4, z + 16, 0.1)], STEEL)
                for j in range(5):
                    x = d * (6 + 2 * j)
                    rod((x, -4, z + 7 + j), (d * 5, 2, z - j), 0.44, BONE)
                    orb(x, -4, z + 6 + j, 1, 1, 1, HOT)
            elif name == "hornet":
                spike((d * 6, 3, z), (d * 12, 16 + hit * 6, z - 1), 2.8, STEEL)
                eye(d * 6, 6, z + 3, 2)
            elif name == "stinger":
                for j in range(4):
                    spike((d * 7, 2 - j * 4, z + 3), (d * 14, -3 - j * 4, z + 11), 2, BRASS)
            else:
                group(tr(0, -6, z + 11), hoop, 0, 0, 0, 11, 1, BRASS)
                orb(0, -6, z + 11, 8, 2, 8, LIGHT)
                wings(d, z, 18, True)


def floaters():
    z = 15 + 2 * sin(step) + wind * 5 - hit * 3 - 12 * fall
    for d in sides:
        if name in [
            "jelly",
            "kraken",
            "parasite",
            "void",
            "abyss",
            "eraser",
            "fungus",
            "root",
            "bloom",
            "lanternlord",
        ]:
            for j in range(3):
                tentacle(d, j, z)
        if name == "fish":
            plate([(0, z), (d * 16, z + 9), (d * 10, z), (d * 13, z - 5)], 0, 0.65, RED)
        if name == "book":
            for k in range(3):
                group(
                    tr(0, 0, z, 0, -d * (0.54 + sin(step) * 0.5 + k * 0.19)),
                    cube,
                    d * 6,
                    0,
                    0,
                    6,
                    5,
                    0.55,
                    RED if k == 0 else BONE,
                )
    orb(0, 0, z, 8, 7, 8, RED)
    if name in ["bloom", "fruit", "egg", "grub", "parasite", "root"]:
        for j in range(10):
            a = pi * j / 5
            group(
                tr(0, 0, z, 0, a),
                tube,
                [(0, 0, 5, 2.6), (0, 1, 10, 2.9), (0, 4 + hit * 4, 14 + wind * 3, 0.02)],
                [RED, BONE],
            )
    if name in ["jelly", "fungus"]:
        lathe(0, 0, [(z, 10), (z + 2, 12), (z + 6, 9), (z + 9, 3)], [HOT, RED, IRON])
        for d in sides:
            orb(d * 8, 4, z + 4, 2, 2, 2, BONE)
    if name in ["lantern", "lanternlord", "book"]:
        for u in [-8, 6]:
            band(0, 0, z + u, 6, 6, 2, BRASS)
        for j in [-4, 0, 4]:
            rod((j, 5, z - 8), (j * 1.6, 4, z - 15), 0.8, BRASS)
    if name in ["wheel", "orrery", "sphere", "void", "abyss", "borer"]:
        for k in range(2 if boss else 1):
            group(
                tr(0, 0, z, 0, step * 0.25, 0.45 * k),
                hoop,
                0,
                0,
                0,
                12 + k * 3,
                1.32,
                BRASS,
                pi / 2 + k * 0.5,
            )
        for j in range(10):
            a = j * pi / 5 + step * 0.23
            x, h = cos(a) * 12, sin(a) * 12
            group(tr(x, 0, z + h, 0, -a), cube, 0, 0, 0, 2.7, 2, 1.6, IRON)
            if boss:
                orb(x, 2, z + h, 1, 1, 1, HOT)
    if name in ["cannon", "turret", "borer"]:
        tube(
            [
                (0, 2, z, 4),
                (0, 10 + hit * 4, z, 4.5),
                (0, 12 + hit * 4, z, 4.5),
                (0, 17 + hit * 4, z, 0.1 if name == "borer" else 3.3),
            ],
            [IRON, BRASS, STEEL],
        )
        if name != "borer":
            orb(0, 17 + hit * 4, z, 2.7, 1, 2.7, BLACK)
    else:
        eye(0, 5, z, 5.2 + hit)
    if boss or elite:
        crown(z + 7, 6)
    if name in ["eye", "sphere", "orrery", "turret", "void", "lanternlord"]:
        for d in sides:
            for j in range(3):
                spike(
                    (d * 4, 0, z + 3 - j * 2),
                    (d * (18 - j * 3), -2, z + 9 - j * 6 + 2 * sin(step)),
                    2.2,
                    STEEL,
                )
    if name in ["cannon", "turret"]:
        for d in sides:
            group(tr(d * 7, 1, z - 5, 0, 0, pi / 2), hoop, 0, 0, 0, 6, 1.75, BRASS)
            rod((d * 7, 1, z - 10), (d * 7, 1, z + 1), 1, IRON)
    if name in ["void", "abyss", "eraser", "fungus"]:
        for d in sides:
            for k in range(2):
                eye(d * (6 + k * 4), 3, z + 6 - k * 8, 2.8)

    if name == "abyss":
        for d in sides:
            for j in range(3):
                a = j * 0.72 + sin(step) * 0.18
                x, h = d * 20 * cos(a), z + 19 * sin(a)
                rod((0, -4, z), (x, -2, h), 1, RED)
                eye(x, -2, h, 3.3)
    if name == "sphere":
        for j in range(7):
            a = j * pi * 2 / 7 + step * 0.2
            x, h = 19 * cos(a), z + 19 * sin(a)
            rod((0, 0, z), (x, 0, h), 1, BRASS)
            orb(x, 0, h, 3.3, 3, 3.3, STEEL if j % 2 else JADE)
    if name == "kraken":
        for d in sides:
            for j in range(2):
                x = d * (14 + 4 * j)
                tube(
                    [
                        (d * 4, -1, z, 3),
                        (x, 0, z - 5, 3),
                        (x * 1.25, 1, z + 5, 2),
                        (x + sin(step) * 3, 3, z + 14 - j * 5, 0.1),
                    ],
                    [RED, IRON, RED],
                )
                for k in range(4):
                    orb(x * 1.21, 3, z - 2 + k * 2, 0.86, 0.84, 0.86, BONE)
    if name == "parasite":
        for d in sides:
            for j in range(3):
                tube(
                    [(d * 5, 0, z, 2.6), (d * 13, 4, z + 6 - j * 5, 2), (d * 17, 10, z + 13 - j * 9, 0.1)],
                    [JADE, BONE],
                )
        for j in range(6):
            spike((j - 3, 7, z - 4), (j - 3, 11, z - 9 + abs(j - 3)), 0.89, BONE)
    if name == "fungus":
        for d in sides:
            for j in range(3):
                x = d * (11 + j * 2)
                h = z + 8 - j * 6 + sin(step + j)
                tube([(d * 5, 0, z - 1, 2), (x, 0, h, 1.37)], BONE)
                orb(x, 0, h, 4, 4, 2.8, RED)
                eye(x, 3, h, 1.65)
    if name == "parasite":
        for d in sides:
            for j in range(3):
                x = d*(9+j*4)
                h = z+6+4*j+3*sin(step+j)
                tube([(0,0,z,3),(x,-2,h,1.5),(x-d*3,2,h+5,.1)], [JADE,BRASS])
                eye(x,1,h,3.4)
    if name == "lanternlord":
        for j in range(6):
            a = pi * j / 3 + step * 0.1
            x = cos(a) * 16
            h = z + sin(a) * 13
            rod((0, 0, z), (x, 1, h), 1, BRASS)
            lathe(x, 1, [(h - 6, 0.01), (h - 3, 3), (h + 3, 3), (h + 6, 0.05)], [IRON, LIGHT, BRASS], 6)
            for d in sides:
                band(x,1,h+3*d,3.5,3.5,1,BLACK)
                rod((x+d*2,3,h-3),(x+d*2,3,h+3),.54,BRASS)


def render(code, f):
    global name, elite, boss, step, walk, wind, hit, hurt, fall, breathe
    name = code[1:]
    elite = code[0] == "e"
    boss = code[0] == "b"
    walk = int(4 <= f < 12)
    step = (f - 4) * pi / 4 if walk else f * pi / 2 if f < 4 else 0
    wind = {12: 0.25, 13: 0.64, 14: 0.92, 15: 1}.get(f, 0)
    hit = {16: 0.72, 17: 1, 18: 0.76, 19: 0.32}.get(f, 0)
    hurt = {20: 1, 21: 0.47}.get(f, 0)
    fall = max(0, (f - 21) / 5)
    breathe = sin(step) * (1.45 if not walk else 0.72)
    build = category(name)
    angle = -1 if build == beast else -0.59 if build == crawler else -0.75 if build == humanoid else -0.46
    size = 1.36 if boss and build == humanoid else 1.56 if boss else 1.1 if elite else 1
    if build == floaters:
        size *= 1.08
    F.pose = tr(
        -hit * 3 if boss else 0,
        0,
        fall * 3,
        fall * 0.47,
        hurt * 0.22 + fall * 0.95,
        angle + 0.25 * wind - 0.28 * hit,
        size,
    )
    build()
    bake(code + str(f), 124, 124, 83, ss=2)


def humanoid():
    mage = (
        name
        in "occult druid witch tide ghost vizier saint banshee lich mushroom cantor straw duchess duke sun crystal warden moon forest".split()
    )
    bow = name in ["bow", "ranger", "prisoner"]
    horn = name in ["bull", "minotaur", "druid", "forest", "stag"]
    big = name in "hammer golem coffin idol titan guard marshal flail bull minotaur warlord".split()
    pole = name in [
        "charge",
        "lance",
        "knight",
        "blade",
        "anchor",
        "reaper",
        "harvester",
        "death",
        "ferryman",
    ]
    wing = name in ["moon", "sun", "seraph", "saint", "idol"]
    a = 5 if mage else 8 if big else 6
    stride = walk * sin(step)
    z = 14 + 1.5 * breathe - 2 * wind - 2 * hurt - fall * 8 - abs(stride)
    for d in sides:
        foot = d * stride * 5 + d
        lift = walk * max(0, d * cos(step)) * 3
        x = d * a * 0.69
        tube([(x * 0.68, 0, z, 2.4), (x, 3 + foot * 0.6, 7 + lift, 2.6), (x, foot, lift + 2, 2.1)], OLD)
        cube(x, foot + 1, lift + 2, 2.9, 4, 1.9, IRON, 1)
        orb(x, foot * 0.65 + 4, 8 + lift, 2.6, 2, 3, STEEL)
        band(x, foot, 4 + lift, 2.8, 2.9, 1, BRASS)

    def core():
        if mage or name in ["stag", "ferryman", "admiral", "seraph", "pharaoh", "regent"]:
            lathe(
                0,
                -1,
                [(-13, 10, 8), (-12, 10, 8), (-9, 9, 7), (-8, 9, 7), (2, 5, 4)],
                [BRASS, RED, BRASS, RED],
            )
            for d in sides:
                plate([(0, 11), (d * 8, 11), (d * (11 + stride), -12), (d * 4, -9)], -5, 0.7, RED)
        lathe(
            0,
            0,
            [(-4, a + 1, 5), (-3, a + 1, 5), (1, a, 5), (3, a + 1, 5), (9, a + 2, 6), (13, a, 4)],
            [BRASS, IRON, BRASS, RED if mage else IRON, STEEL],
        )
        for d in sides:
            for j in range(3):
                rod(
                    (d * 0.6, 5.6, 3 + j * 2),
                    (d * a, 3, 5 + j * 2),
                    0.68,
                    BONE if name in ["bone", "lich", "saint"] else BRASS,
                )
        eye(0, 5, 9, 3.3 if boss else 2.3)
        if name in ["warden", "titan", "duke", "crystal", "marshal", "idol"]:
            for j in range(10):
                theta = j * pi / 5
                x, h = cos(theta) * 17, sin(theta) * 17 + 10
                if name in ["warden", "titan"]:
                    hoop(0, -8, 10, 16, 1.6, BRASS) if j == 0 else None
                    group(tr(x, -8, h, 0, -theta), cube, 0, 0, 0, 3, 2, 2, STEEL)
                else:
                    spike((0, -3, 10), (x, -8, h), 3.5, JADE if name == "crystal" else BRASS)
        if name in [
            "sun",
            "forest",
            "harvester",
            "warden",
            "minotaur",
            "duke",
            "moon",
            "admiral",
            "banshee",
            "pirate",
        ]:
            for d in sides:
                if name in ["moon", "sun"]:
                    for j in range(3):
                        spike(
                            (d * 5, -2, 11), (d * (17 + j * 2), -4, 23 - j * 7), 2.8, LIGHT if j % 2 else JADE
                        )
                    if name == "moon":
                        wings(d, 2, 19, True)
                if name in ["forest", "harvester"]:
                    for j in range(6):
                        spike((d * 6, 0, 10), (d * (12 + j), -4, 24 - j * 2), 1.62, JADE if j % 2 else BRASS)
                if name == "admiral":
                    tube([(d * 5, -3, 8, 2), (d * 13, -6, 4, 1.6), (d * 15, -6, 20, 0.02)], STEEL)
                    for j in range(6):
                        hoop(d * 12, -4, 5 + j * 2, 1.5, 0.62, BRASS, j % 2 * 1.1)
                if name in ["minotaur", "pirate"]:
                    rod((d * 5, -5, 3), (d * 12, -6, 27), 0.88, BRASS)
                    plate(
                        [(d * 12, 26), (d * 19, 26), (d * 16, 21), (d * 19, 14), (d * 11, 17)], -6, 0.72, RED
                    )
                if name in ["banshee", "duke"]:
                    for j in range(4):
                        x = d * (8 + j * 2)
                        tube(
                            [(d * 5, -3, 7, 2.5), (x, 0, 1, 1.82), (x + sin(step + j) * 3, 1, -9 + j, 0.08)],
                            STEEL,
                        )
                if name == "warden":
                    eye(d * 15, 2, 11, 4)
        if wing:
            for d in sides:
                wings(d, 10, 18, True)
        if big:
            for d in sides:
                cube(d * 6, -4, 12, 3, 3, 7, STONE, 1)
                band(d * 6, -4, 18, 3.6, 3.6, 1, BRASS)
                spike((d * 6, -4, 19), (d * 9, -4, 25), 2.3, LIGHT)
        if name == "coffin":
            cube(0, -4, 5, 10, 3, 19, OLD, 2)
            for h in [-10, 5, 20]:
                cube(0, -4, h, 10.4, 3.4, 1, BRASS)

        def skull():
            if mage or bow or name in ["death", "harvester", "reaper"]:
                lathe(0, 0, [(-4, 6, 5), (0, 6.1, 5.4), (4, 5.6, 5), (8, 1, 2, 0, -2)], [IRON, RED, RED])
                orb(0, 3, 0, 4.3, 3, 4.7, BLACK)
                for d in sides:
                    rod((d * 0.5, 6, 0), (d * 3.1, 5.3, 0.6), 0.77, HOT)
                    spike((d * 4, 3, 1), (d * 5, 5, -8), 1.74, BRASS)
            else:
                group(
                    tr(s=1.27),
                    casque,
                    0,
                    0,
                    0,
                    "pike" if name in ["lance", "charge", "knight", "regent"] else "guard",
                    False,
                )
            if horn:
                for d in sides:
                    horns(d, 1, 3, name not in ["bull", "minotaur"])
                cube(0, 6, -1, 2.7, 2.9, 1.6, BONE)
            if name in ["mushroom", "straw", "harvester", "witch", "sailor", "pirate", "admiral"]:
                lathe(
                    0,
                    0,
                    [(2, 10, 8), (3, 11, 9), (4, 7, 7), (8, 5, 4), (10, 1, 1, -3)],
                    [BRASS, RED, IRON, RED],
                    6 if name in ["pirate", "admiral"] else 12,
                )
                for d in sides:
                    orb(d * 6, 4, 5, 1.1, 1, 1, BONE)
            elif name in ["duke", "duchess", "moon", "sun", "regent", "seraph", "crystal", "pharaoh"]:
                hoop(0, -4, 3, 10, 1, BRASS)
                for j in range(9):
                    t = j * pi / 8
                    spike(
                        (9 * cos(t), -4, 3 + 9 * sin(t)),
                        (14 * cos(t), -4, 3 + 14 * sin(t)),
                        1.3,
                        LIGHT if j % 2 else BRASS,
                    )
            if name in ["crystal", "warden", "lich", "duchess"]:
                for j in sides:
                    spike((j * 4, 0, 0), (j * 9, 0, 11), 2.5, JADE)
            if name in ["pirate", "admiral", "warlord", "ferryman"]:
                for j in sides:
                    tube([(j * 3, 0, 5, 2), (j * 6, -3, 11, 2), (j * 8, -8, 13, 0.1)], BONE)
            if name in ["banshee", "forest", "lich"]:
                for j in sides:
                    tentacle(j, 0, 0, 4)
            if name in [
                "ghost",
                "banshee",
                "forest",
                "lich",
                "cantor",
                "tide",
                "sun",
                "moon",
                "death",
                "seraph",
            ]:
                for d in sides:
                    for j in range(3):
                        tube(
                            [
                                (3 * d, 0, 4, 2.2),
                                (d * (6 + j), -6, 0, 1.7),
                                (d * (10 + j * 2), -9, -9 + 3 * sin(step + j), 1.1),
                                (d * (11 + j * 2), -14, -16 + 4 * sin(step + j), 0.04),
                            ],
                            [BONE, STEEL, RED],
                        )
            if name in ["bull", "minotaur", "pharaoh", "marshal", "warlord", "stag", "titan", "warden"]:
                for d in sides:
                    tube(
                        [(2 * d, 0, 1, 2.4), (d * 10, 0, 1, 2.5), (d * 14, 1, 5, 1.8), (d * 15, 3, 11, 0.04)],
                        [BRASS, BONE, BONE],
                    )
            if name in ["anchor", "pirate", "admiral", "sailor", "ferryman", "pharaoh"]:
                for d in sides:
                    for j in range(4):
                        cube(d * (6 - j * 0.5), 1, -2 - j * 2, 1.2, 2, 1.12, BRASS if j % 2 else RED)
            if name in ["mushroom", "straw", "harvester", "witch", "sailor", "pirate", "admiral"]:
                lathe(
                    0,
                    0,
                    [(4, 12, 10), (5, 13, 11), (6, 7, 6), (11 if name == "witch" else 8, 3, 3, 0, -3)],
                    [BRASS, RED, RED],
                )
            if name in ["death", "harvester", "straw", "bone", "lich", "ghost", "saint"]:
                orb(0, 5, -1, 4, 2.45, 4, BONE)
                for d in sides:
                    eye(d * 1.9, 7, 0, 1.4)
                for j in [-1, 0, 1]:
                    cube(j * 1.3, 7, -4, 0.51, 0.6, 1.55, BONE)
            if elite or name in [
                "moon",
                "sun",
                "duke",
                "regent",
                "warden",
                "titan",
                "crystal",
                "idol",
                "warlord",
            ]:
                crown(4, 5, 7)

        group(tr(0, 2, 16 + 0.35 * breathe), skull)
        for d in sides:
            main = d == 1
            u = d * (a + 5)
            h = 6 + (wind * 8 if main else wind * 4) + breathe + hit * (3 if pole or mage else -3)
            y = 8 + stride * d * 3 + (hit * 10 - wind * 3 if main else 0)
            if bow:
                y = 13 + hit * 6 - (wind * 10 if not main else 0)
            elbow = (u, -2 + y * 0.55, 8)
            rod((d * a, 0, 10), elbow, 2.8, BLACK)
            rod(elbow, (u, y, h), 2.3, BRASS)
            if mage:
                orb(d * a, 0, 11, 4, 4, 3, BRASS)
                spike((d * a, 0, 12), (d * (a + 4), -1, 18), 2.4, STEEL)
            else:
                paul(d, d * (a + 1), 0, 11 + breathe * 0.3, 5 if big else 4, elite, boss)
            orb(u, y, h, 3, 3, 3.4, IRON)
            if not main:
                if name in ["shield", "pharaoh", "knight", "regent", "warlord"] or elite:

                    def shield():
                        for r, m in [(9, BRASS), (8, IRON), (5, RED)]:
                            orb(0, 9 - r, 0, r, 2, r * 1.22, m)
                        eye(0, 5, 0, 3)

                    group(tr(u - 2, y, h, 0, 0.2, 1.15, 0.82), shield)
                elif mage:
                    eye(u, y + 2, h + 3, 3 + wind)
                continue

            def weapon():
                if bow:
                    tube(
                        [
                            (0, -4, -13, 0.1),
                            (0, 2, -8, 1.1),
                            (0, 0, 0, 1.25),
                            (0, 2, 8, 1.1),
                            (0, -4, 13, 0.1),
                        ],
                        [BRASS, OLD, OLD, BRASS],
                    )
                    tube([(0, -4, -13, 0.3), (-4, -6 - wind * 8, 0, 0.3), (0, -4, 13, 0.3)], BONE)
                    rod((0, -8, 0), (0, 11, 0), 0.71, BRASS)
                    spike((0, 9, 0), (0, 14, 0), 1.7, STEEL)
                elif mage or name in ["stag", "ferryman"]:
                    band(0, 0, -15, 0.96, 0.96, 27, BRASS)
                    hoop(0, 0, 13, 4, 0.91, BRASS)
                    eye(0, 0, 13, 2.6 + wind)
                    for j in sides:
                        spike((j * 3, 0, 11), (j * 5, 0, 19), 1.36, BONE)
                elif name in ["hammer", "titan", "marshal", "golem", "idol"]:
                    maul()
                elif name in ["charge", "lance", "knight"]:
                    group(tr(s=0.8), spear)
                elif name == "drill":
                    lathe(
                        0,
                        0,
                        [(-3, 2), (7, 4), (9, 5), (13, 3), (15, 3), (22, 0.1)],
                        [OLD, BRASS, IRON, BRASS, STEEL],
                    )
                elif name == "flail":
                    band(0, 0, -5, 1, 1, 13, OLD)
                    for j in range(5):
                        hoop(0, j * 2, 8, 1.4, 0.6, STEEL, 0 if j % 2 else 1.57)
                    orb(0, 10, 8, 4, 4, 4, IRON)
                elif name in ["axe", "minotaur", "bull", "anchor", "death", "reaper", "harvester"]:
                    band(0, 0, -9, 1, 1, 23, OLD)
                    if name in ["death", "reaper", "harvester"]:
                        tube([(0, -3, 13, 2), (0, 6, 16, 2), (0, 13, 14, 1.3), (0, 18, 8, 0.01)], STEEL)
                    else:
                        for j in sides:
                            tube([(0, 0, 12, 2), (0, 5 * j, 12, 3), (0, 8 * j, 12, 4)], [BRASS, STEEL])
                else:
                    band(0, 0, -4, 1, 1, 10, OLD)
                    rod((0, -4, 4), (0, 4, 4), 1, BRASS)
                    lathe(
                        0,
                        0,
                        [(4, 1, 2), (7, 1.5, 3), (16, 1, 2), (22, 0.02, 0.1, 0, 3)],
                        [BRASS, STEEL, STEEL],
                        4,
                    )

            tilt = 0 if bow else -0.84 + wind * 0.92 - hit * (0.72 if pole or mage else 1.32)
            if mage or name in ["stag", "ferryman"]:
                tilt = -0.25 + wind * 0.6 - hit * 1.1
            if name in ["blade", "sailor", "knight", "charge", "lance", "pirate", "regent", "warlord"]:
                tilt = -0.49 + wind * 0.68 - hit * 0.82
            group(tr(u, y, h, tilt, 0.28 if mage else 0, 0, 0.91 if boss else 1), weapon)

    group(
        tr(0, hit * 2, z, 0.16 * wind - 0.22 * hit + 0.8 * fall, 0, 0.15 * stride + 0.19 * wind - 0.2 * hit),
        core,
    )


def category(n):
    if (
        n
        in "wolf hound jackal rat brood beast lion cat guardian shishi rhino bat owl eagle dragon wyrm frost drake roc falcon griffin".split()
    ):
        return beast
    if (
        n
        in "crab emperor kingcrab scorpion stinger centipede beetle scarab spider widow wasp moth queen hornet matron".split()
    ):
        return crawler
    if (
        n
        in "wheel orrery sphere void abyss borer turret cannon jelly fungus lantern lanternlord book fish eye kraken parasite eraser bloom fruit root egg grub".split()
    ):
        return floaters
    return humanoid


if __name__ == "__main__":
    codes = set()
    for i in range(30):
        if i == 9:
            continue
        a = spec(i)[0]
        for n in a[:3]:
            codes.update(["n" + n, "e" + n])
        codes.add("b" + a[3])
    codes.update("b" + n for n in stages if n != "king")
    if len(args)>2:
        assert set(args[2:])<=codes
        codes=set(args[2:])
    for code in sorted(codes)[int(args[0]) :: int(args[1])]:
        for f in range(27):
            render(code, f)
        print(code, flush=True)
