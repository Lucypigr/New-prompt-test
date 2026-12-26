"""Hearth actors. Author in right/front/up texels. Rig in attachment space."""

import sys

sys.path.insert(0, "scripts/kiln")
from foundry import tr, group, tube, rod, cube, orb, lathe, band, bake, sin, cos, pi, args, V

ink, bronze, shine, flax, undyed, sash, skin, hair, wool, fire, suede, hide = range(12)


# Vertex loops are shared between the dressed and reference-body variants.
def skull(r, a, travel, wrap=False):
    face(r)
    locks(r, a, travel)
    if wrap:
        headband()


def face(r):
    jaw = [4.5, 3.65, 3.85, 3.7, 4.1, 3.9][r]
    lathe(
        0,
        0,
        [(-5.9, 2, 2, 0, 1), (-4.4, jaw, 4.2, 0, 0.5), (-0.2, 5.3, 5.4), (3.6, 4.8, 4.5), (5, 2, 2)],
        skin,
        14,
    )
    for s in (-1, 1):
        orb(s * 5, 0, -1, 1, 1, 1.55, skin)
        cube(s * 2.3, 5.03, -0.65, 1.02, 0.75, 1.1, ink)
        rod((s * 0.95, 5, 0.65), (s * 3.6, 3.98, 1.45 if r in (0, 2, 4) else 1), 0.48, ink)
        if r in (1, 3, 5):
            orb(s * 5.35, 0.25, -2.5, 0.59, 0.55, 1, bronze)
    orb(0, 5.55, -1.7, 0.65, 0.6, 0.83, skin)
    rod((-0.85, 4.85, -3), (1, 4.85, -3), 0.32, hide)
    if r in (0, 4):
        lathe(
            0,
            1,
            [(-7.4 if r == 4 else -6.4, 1.2, 1.7, 0, 2), (-4.3, jaw, 3.8), (-3.2, jaw + 0.15, 3.5)],
            hair,
        )
        for s in (-1, 1):
            rod((0, 4.99, -2.5), (s * 3, 4.1, -3.45), 0.7, hair)


def locks(r, a, travel):
    # Hair whorls, side locks, loose braids.
    orb(0, -1, 3.1, 5.9, 5.5, 4.45, hair, 14)
    length = [4, 6, 5, 9, 6, 4][r]
    for j in range(11):
        u = j * 0.535 - 1.05
        x, y = cos(u), -sin(u)
        if y > 0.31:
            tube(
                [
                    (3 * x, 2, 5.6, 1.7),
                    (5 * x, 4, 3.7, 1.7),
                    (4 * x - 1.55, 5.33, 1.9 + 0.6 * sin(j), 0.17),
                ],
                hair,
            )
        else:
            d = length + sin(j * 7.7)
            tube(
                [
                    (x * 3, y * 3, 5.5, 1.9),
                    (x * 4.85, y * 4.9, 1.4, 1.66),
                    (x * 5.65 - 0.5, y * 5.4 - travel * 1.8, 2 - d, 0.22),
                ],
                hair,
            )
    sway = sin(a) * (0.44 + travel)
    if r == 1:
        orb(0, -4, 6, 2.6, 2.6, 2, hide)
        tube(
            [
                (0, -4, 6, 2),
                (sway, -8, 5, 2.5),
                (sway, -10 - travel * 3, 1, 1.9),
                (sway * 2, -10 - travel * 5, -5 + sway, 0.1),
            ],
            hair,
        )
    if r == 2:
        for j in range(6):
            orb(
                -4.6 + sway * j * 0.13,
                -3 - j * 0.58,
                -2 - j * 1.32,
                1.5 - j * 0.1,
                1.55 - j * 0.1,
                1.4,
                hair,
            )
    if r == 5:
        orb(-2, -3, 6, 3, 3, 2.9, hair)


def headband():
    band(0, -0.25, 2.25, 6.32, 6.21, 1.45, sash, 16)
    orb(-5.8, 2, 2, 1, 1.1, 1, bronze)


def torso(r, breathe, turn, plain, travel):
    human(r)
    tunic(r, breathe, turn, plain, travel)


def breadth(r):
    return [7.2, 5.4, 5.95, 5.45, 5.75, 6.2][r]


def human(r):
    width = breadth(r)
    lathe(0, 0, [(-2, 4, 3), (2, 3.6, 3), (6, width - 0.4, 3.25), (7, 4, 2.5), (9, 2, 2), (11, 2, 2)], skin)


def tunic(r, breathe, turn, plain, travel):
    width = breadth(r)
    # Bias cut linen, folded seams and a worn cross-belt.
    hem = [-3, -2, -4, -7, -8, -5][r]
    if plain:
        hem = -2
    lathe(
        0,
        0,
        [
            (hem, 5.85, 4.4, 0, -travel),
            (hem + 0.9, 5.7, 4.25, 0, -travel),
            (1, 4.4, 3.75),
            (5.6, width, 4),
            (7, width - 0.2, 3),
            (8, 2.5, 2.6),
        ],
        [hide if plain else sash, undyed if plain else wool, undyed, undyed, undyed],
        14,
    )
    for j in [-1, 1]:
        rod((j * 3, 2, 7.5), (0, 4, 4.6), 0.78, suede if plain else wool)
        for k in [1, 3]:
            rod((j * k, 3.3, 1), (j * k * 1.38, 3.5 - travel, hem + 0.4), 0.38, suede if plain else wool)
    if not plain:
        for s in [-1, 1]:
            rod((-4, s * 2.7, 7.4), (3, s * 3.72, 0.88), 0.81, hide)
        orb(3, -3.6, 1, 2.25, 1.6, 2.55, suede)
        lathe(
            0, 0, [(5.7, width + 0.3, 4.45), (7.4, width + 0.64, 3.8), (8.6, 3.6, 3.5), (9, 3.8, 3.4)], wool
        )
        if r in (1, 2, 3, 5):
            tube(
                [
                    (-3, -2, 7, 1.56),
                    (-5, -5 - travel * 3, 4, 1.6),
                    (-6 + turn, -6 - travel * 6, 1 + travel * 2 + breathe, 0.32),
                ],
                sash,
            )
    band(0, 0, -0.53, 5.14, 4.14, 1.98, hide)
    cube(0, 4.2, 0.5, 1.2, 0.35, 0.87, bronze)
    cube(-4.34, 2.7, -0.24, 1.5, 1.12, 1.9, suede)
    rod((-5.72, 3.8, 0.4), (-3.1, 3.8, 0.4), 0.37, hide)


def pose(face, p, i):
    a = i * pi / 3
    t = i / 5
    cx = cos(face * pi / 4)
    sy = sin(face * pi / 4)
    x = 0
    y = -14 + round(sin(a))
    if p == 1:
        x = round((3 + cos(2 * a)) * cx)
        y = -14 + [-1, 0, 2, -1, 0, 2][i]
    if p in (3, 7):
        x = round([-2, 0, 6, 6, 3, 1][i] * cx * (0.65 if p == 7 else 1))
        y = -14 + [1, -1, 0, 1, 1, 0][i] + round(2 * sy * sin(pi * t))
    if p == 4:
        x = round([4, 7, 9, 8, 6, 3][i] * cx)
        y = -14 + [3, 5, 7, 6, 4, 2][i]
    if p == 5:
        x = -round(4 * cx * sin(pi * t))
        y = -14 + round((2 - 3 * sy) * sin(pi * t))
    if p == 6:
        y = -13
    return x, y


def rig(r, d, p, i, npc=False):
    a = i * pi / 3
    t = i / 5
    run = p == 1
    x, y = pose(d, p, i)
    tilt = 0.34
    stride = 1 if run else 0.6 if p == 4 else 0
    lean = [0.02, 0.23, 0.13, 0.1, 0.55, -0.16, 0.02, 0.08][p]
    if p == 3:
        lean += sin(pi * t) * 0.23
    if p == 2:
        lean -= t * 0.36
    if r in (1, 2):
        lean += 0.073
    phi = (d - 2) * pi / 4
    yaw = phi + (0.17 * sin(a) if run else 0.05 * sin(a))
    yaw += {2: 0.36 * t, 3: -0.42 * sin(pi * t), 7: 0.25 * sin(pi * t)}.get(p, 0)
    h = -y / cos(tilt)
    hip = tr(x, 0, h)
    chest = hip @ tr(0, 0, 0, -lean, 0, yaw)
    head = (
        hip
        @ tr(0, 0, 0, 0, 0, phi)
        @ tr(0, lean * 8, 14.0 - lean * 4 + (0.55 if r == 0 else 0), -0.045, 0, 0.08 * sin(a))
    )
    yield "hip", hip
    yield "chest", chest
    yield "head", head
    for s in [-1, 1]:
        k = (i + 3 * (s > 0)) % 6
        off = (
            [-8, -1, 7, 8, 3, -3][k]
            if run
            else s * (2 + ((7 if p == 4 else 4) * sin(pi * t) if p in (3, 4, 7) else 0))
        )
        lift = [2, 5, 2, 0, 0, 0][k] if run else (5 * sin(pi * t) if p == 4 and s < 0 else 0)
        foot = tr(0, 0, 0, 0, 0, phi) @ tr(s * 3.35, off, lift)
        thigh = hip @ tr(0, 0, 0, 0, 0, phi) @ tr(s * 2.75, 0, 0)
        knee = thigh.translation.lerp(foot.translation, 0.46) + V((-sin(phi), cos(phi), 0)) * (
            2 + lift * 0.4
        )
        yield "thigh" + str(s), thigh
        yield "knee" + str(s), tr(*knee)
        yield "foot" + str(s), foot
        shoulder = hip @ tr(s * (6 if r == 0 else 5), 0, 5.5) if not npc else chest @ tr(s * 5, 0, 5.5)
        hand = V((x + s * (8 + run * 2 * sin(a)), 1, h - 0.6))
        if p == 7:
            hand += V((s * 3, 1, 9 * sin(pi * t)))
        if npc and run:
            hand = shoulder.translation + V((s * 2, s * 2, -6)) + V((sin(a) * s * 5, 0, abs(sin(a)) * 2))
        if npc and not run:
            hand += V((0, 2, 1 + 2 * sin(a + s)))
        elbow = shoulder.translation.lerp(hand, 0.54) + V((s * 1.25, -1, -1.65))
        yield "shoulder" + str(s), shoulder
        yield "elbow" + str(s), tr(*elbow)
        yield "hand" + str(s), tr(*hand)


def lower(j):
    for s in ["-1", "1"]:
        a, b, c = [j[k + s].translation for k in ("thigh", "knee", "foot")]
        tube([(*a, 2.66), (*b, 2.22), (*(c + V((0, 0, 2))), 1.73)], ink)

        def shoe():
            lathe(
                0,
                0,
                [
                    (0, 2.15, 3.48, 0, 1),
                    (0.92, 2.3, 3.6, 0, 1),
                    (2, 2.1, 3.3, 0, 1),
                    (3.4, 1.99, 2),
                    (5.8, 2.2, 2.2),
                ],
                [ink, hide, suede, hide],
            )
            band(0, 0, 5.1, 2.47, 2.45, 0.92, suede)

        group(j["foot" + s], shoe)


def sleeve(j, s):
    a, b, c = [j[k + s].translation for k in ("shoulder", "elbow", "hand")]
    tube([(*a, 2.57), (*b, 2.23), (*b.lerp(c, 0.47), 2.25)], undyed)
    tube([(*b.lerp(c, 0.43), 2.36), (*c, 1.8)], hide)
    orb(*c, 1.9, 1.86, 2.15, skin)


def actor(r, d, p, i, part):
    j = dict(rig(r, d, p, i))
    a = i * pi / 3
    if part == "legs":
        lower(j)
    if part in ["coat", "shirt"]:
        group(j["chest"], torso, r, sin(a), cos(a), part == "shirt", p in (1, 4))
    if part == "arm":
        sleeve(j, "-1")
    if part in ["hair", "band"]:
        group(j["head"], skull, r, a, p in (1, 4), part == "band")
    bake(f"{part}-{r}-{d}-{p}-{i}", 48, 56, 44, tilt=0.34, ss=2)


def folk(t, k, i):
    r = (k + t * 2) % 6 if k < 4 else (0 if k == 4 else 3)
    p = int(i >= 6)
    j = dict(rig(r, 0 if p else 2, p, i % 6, True))
    lower(j)
    group(j["chest"], torso, r, 0, 0, False, p)
    group(j["head"], skull, r, i * pi / 3, p, True)
    for s in ["-1", "1"]:
        sleeve(j, s)

    def hat():
        if k in (1, 5):
            band(0, 0, 3.5, 8, 7, 1, wool)
            lathe(0, 0, [(4, 5, 5), (7, 4, 4), (9, 1, 2, 2, 0)], wool)
            band(0, 0, 4.3, 5.45, 5.45, 1, bronze)
        elif k in (2, 4):
            band(0, 0, 1.7, 6.6, 6.5, 1.2, hide)
            for s in (-1, 1):
                orb(s * 2.6, 5.75, 2, 1.9, 1, 1.9, bronze)
        elif k == 3:
            tube([(3, 2, 3, 1.1), (6, 1, 7, 1.8), (8, -1, 10, 0.1)], sash)
        if t == 1:
            for s in (-1, 1):
                tube([(5 * s, 0, 3, 1.1), (7 * s, -1, 6, 0.9), (8 * s, -1, 10, 0.12)], flax)
                rod((7 * s, -1, 6), (5 * s, -1, 9), 0.63, flax)
        if t == 3:
            orb(0, 5.33, 3, 1.45, 1, 1.8, shine)

    group(j["head"], hat)
    if not p and k < 4:
        x, y, z = j["hand1"].translation
        if k == 2:
            rod((x, y, z - 3), (x + 3, y, z + 9), 1, hide)
            cube(x + 3, y, z + 9, 3.6, 2, 2, ink)
            cube(x + 1, y, z + 9, 1, 2.1, 2.1, flax)
        if k == 0:
            rod((x, y, 1), (x, y, 27), 0.8, hide)
            orb(x, y, 28, 2, 2, 3, shine)
        if k in (1, 3):
            cube(x, y + 1, z, 3, 2, 3.45, hide)
            band(x, y + 1, z, 3.65, 2.45, 1, bronze)
    bake(f"folk-{t}-{k}-{i}", 48, 56, 44, tilt=0.34, ss=2)


if __name__ == "__main__":
    for r in range(int(args[0]), 6, int(args[1])):
        for d in range(-2, 3):
            for p in range(8):
                for i in range(6):
                    if "proof" in args and (i or p):
                        continue
                    for part in ["hair", "band", "coat", "shirt"] + (["legs", "arm"] if r == 0 else []):
                        actor(r, d, p, i, part)
        print("class", r, flush=True)
        if r < 4 and "proof" not in args:
            for k in range(6):
                for i in range(12 if k < 4 else 6):
                    folk(r, k, i)
