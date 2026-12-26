"""Original hard-surface models. Blender 4.3 CPU orthographic G-buffer bake.
Coordinates in texels, +Y faces the observer. A single palette entry per face.
"""

import bpy, sys, os, math, random
import numpy as np
from math import sin, cos, pi, sqrt
from mathutils import Vector as V, Matrix as M
from mathutils.bvhtree import BVHTree
from pathlib import Path

out = Path(os.environ.get("KILN_TMP", "/tmp/kiln"))
out.mkdir(exist_ok=True, parents=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
args = sys.argv[sys.argv.index("--") + 1 :] if "--" in sys.argv else []
verts = []
faces = []
mats = []
pose = M.Identity(4)
IRON, BRASS, CINDER, LIGHT, STEEL, RED, BONE, BLACK, JADE, HOT, STONE, OLD = range(12)


def tr(x=0, y=0, z=0, rx=0, ry=0, rz=0, s=1):
    return (
        M.Translation((x, y, z))
        @ M.Rotation(rz, 4, "Z")
        @ M.Rotation(ry, 4, "Y")
        @ M.Rotation(rx, 4, "X")
        @ M.Scale(s, 4)
    )


def group(local, draw, *args):
    global pose
    saved = pose
    pose = pose @ local
    draw(*args)
    pose = saved


def skin(rows, mat, closed=True):
    start = len(verts)
    count = len(rows[0])
    for row in rows:
        verts.extend(tuple(pose @ V(p)) for p in row)

    def face(v, m):
        faces.append(tuple(v))
        mats.append(m)

    for i in range(len(rows) - 1):
        k = start + i * count
        for j in range(count if closed else count - 1):
            l = (j + 1) % count
            face(
                [k + j, k + l, k + l + count, k + j + count],
                mat[i % len(mat)] if isinstance(mat, list) else mat,
            )
    if closed:
        face(range(start, start + count), mat[0] if isinstance(mat, list) else mat)
        face(range(k + count, k + count * 2), mat[-1] if isinstance(mat, list) else mat)


def section(x, y, z, a, b, n, phi):
    return [(x + a * cos(phi + 2 * pi * i / n), y + b * sin(phi + 2 * pi * i / n), z) for i in range(n)]


def lathe(x, y, levels, m, n=10, phi=0):
    skin(
        [
            section(
                x + (v[3] if len(v) > 3 else 0),
                y + (v[4] if len(v) > 4 else 0),
                v[0],
                v[1],
                v[2] if len(v) > 2 else v[1],
                n,
                phi,
            )
            for v in levels
        ],
        m,
    )


def band(x, y, z, a, b, h, m, n=10):
    lathe(x, y, [(z, a, b), (z + h, a, b)], m, n)


def orb(x, y, z, a, b, c, m, n=10):
    lathe(
        x, y, [(z + c * sin(u), a * cos(u), b * cos(u)) for u in [-1.49, -0.9, -0.32, 0.32, 0.9, 1.49]], m, n
    )


def cube(x, y, z, a, b, c, m, r=0.6):
    r = min(r, a * 0.6, b * 0.6, c * 0.6)

    def row(z, a, b):
        t = min(r, a * 0.65, b * 0.65)
        return [
            (x + u, y + v, z)
            for u, v in [
                (-a + t, -b),
                (a - t, -b),
                (a, -b + t),
                (a, b - t),
                (a - t, b),
                (-a + t, b),
                (-a, b - t),
                (-a, -b + t),
            ]
        ]

    skin([row(z - c, a - r, b - r), row(z - c + r, a, b), row(z + c - r, a, b), row(z + c, a - r, b - r)], m)


def tube(points, m, n=7):
    rows = []
    norm = None
    for i, (x, y, z, r) in enumerate(points):
        d = (V(points[min(i + 1, len(points) - 1)][:3]) - V(points[max(i - 1, 0)][:3])).normalized()
        if norm is None:
            norm = V((1, 0, 0)) if abs(d.x) < 0.85 else V((0, 1, 0))
        tangent = d.cross(norm).normalized()
        norm = tangent.cross(d).normalized()
        rows.append(
            [
                V((x, y, z)) + r * (norm * cos(2 * pi * j / n) + tangent * sin(2 * pi * j / n))
                for j in range(n)
            ]
        )
    skin(rows, m)


def rod(a, b, r, m, n=8):
    tube([(*a, r), (*b, r)], m, n)


def hoop(x, y, z, r, t, m, rx=pi / 2):
    group(
        tr(x, y, z, rx), tube, [(cos(i * pi / 16) * r, sin(i * pi / 16) * r, 0, t) for i in range(33)], m, 6
    )


def plate(points, y, thick, m):
    skin([[(x, y + t, z) for x, z in points] for t in (-thick, thick)], m)


def furnace(y, z, r):
    # Raised cast bezel with five incandescent vertical vents.
    orb(0, y, z, r, 0.82, r, BLACK)
    hoop(0, y + 0.25, z, r, 0.66, BRASS)
    for i in range(-2, 3):
        h = r * sqrt(1 - (i * 0.36) ** 2) * 0.76
        cube(i * r * 0.35, y + 0.91, z, r * 0.105, 0.25, h, HOT if abs(i) < 2 else CINDER, 0.12)


def casque(x, y, z, style, elite):
    lathe(
        x,
        y,
        [(z - 3, 2.2, 2.1), (z, 3.95, 3.2), (z + 2.6, 3.5, 3), (z + 4.4, 1.2, 1.8)],
        [IRON, BLACK, STEEL],
    )
    for d in [-1, 1]:
        # Face guards, fiery eyes and a backswept crest of twisted tusks.
        tube(
            [
                (x + d * 3, y + 1, z + 1, 1.2),
                (x + d * 2.7, y + 2, z - 1, 1.25),
                (x + d * 1.7, y + 3, z - 4, 0.2),
            ],
            BRASS,
        )
        rod((x + d * 0.25, y + 3.26, z), (x + d * 2.6, y + 2.45, z + 0.45), 0.73, HOT)
        tube(
            [
                (x, y + 3.38, z + 0.62, 0.58),
                (x + d * 2.8, y + 2.8, z + 1.36, 0.74),
                (x + d * 4.4, y + 0.5, z + 2, 0.14),
            ],
            STEEL,
        )
        if style != "pike" or elite:
            u = 2 if style == "king" or elite else 1
            tube(
                [
                    (x + d * 3, y, z + 1, 1.65),
                    (x + d * 5, y - 0.5, z + 2, 1.52),
                    (x + d * (5 + u), y - 0.2, z + 2 + 2 * u, 1.1),
                    (x + d * (6 + u), y + 1.7, z + 3 + 3 * u, 0.04),
                ],
                [BRASS, BONE, BONE],
            )
    tube([(x, y + 2, z + 3.8, 0.9), (x, y + 3.5, z + 1, 0.83), (x, y + 3.65, z - 2.5, 0.1)], BRASS)
    if style == "pike" or elite:
        tube(
            [
                (x, y, z + 3, 1.4),
                (x, y - 2, z + 7, 2.1),
                (x, y - 6, z + 7.5, 2.15),
                (x, y - 11, z + 5, 1.6),
                (x, y - 15, z + 1, 0.08),
            ],
            [BRASS, RED, RED, RED],
        )


def paul(d, x, y, z, r, elite, king):
    for j in (2, 1, 0):
        a = r * (1 - 0.1 * j)
        u = x + d * j * 1.15
        h = z - j * 2.7
        lathe(
            u,
            y,
            [
                (h - 1, a, a * 0.9),
                (h, a * 1.05, a * 0.94),
                (h + 1.2, a * 0.92, a * 0.85),
                (h + 3, a * 0.61, a * 0.59),
                (h + 3.7, a * 0.28, a * 0.3),
            ],
            [BRASS, IRON, STEEL if j == 0 else IRON, BRASS],
        )
    for i in (-1, 0, 1):
        orb(x + i * r * 0.58, y + r * (0.94 - 0.18 * abs(i)), z, 0.66, 0.6, 0.62, BONE)
    if king or elite:
        for j in range(3):
            a = x + d * (j - 1) * r * 0.56
            tube(
                [
                    (a, y, z + 2, 1.55),
                    (a + d * 1.7, y - 0.8, z + 4.5, 1.18),
                    (a + d * (3 + j), y - 1, z + 9 - j, 0.08),
                ],
                [BRASS, BONE],
            )
    else:
        tube([(x + d * 1.8, y, z + 2, 1.5), (x + d * 4.3, y, z + 6, 0.01)], BRASS)


def maul():
    band(0, 0, -10, 1.1, 1.1, 24, OLD)
    for z in [-10, -5, 4, 9]:
        band(0, 0, z, 1.55, 1.55, 1.3, BRASS)
    cube(0, 0, 13, 4, 8, 4.6, IRON, 1.4)
    for d in [-1, 1]:
        cube(0, d * 6.8, 13, 4.55, 1.15, 5.35, BRASS)
        cube(0, d * 8.2, 13, 4, 0.5, 4.75, CINDER)
        cube(0, d * 9.2, 13, 4.35, 0.73, 5, STEEL)
        for j in [-1, 1]:
            cube(d * 4, j * 3.25, 13, 0.26, 0.6, 3.5, LIGHT, 0.2)
    for d in [-1, 1]:
        group(tr(d * 4.4, 0, 13, 0, 0, -d * pi / 2), furnace, 0, 0, 2.75)


def spear():
    band(0, 0, -18, 0.81, 0.81, 34, OLD)
    for z in [-18, -12, 0, 9, 12, 14]:
        band(0, 0, z, 1.13, 1.13, 1.4, BRASS)
    lathe(0, 0, [(15, 0.8, 0.8), (19, 2.8, 1.6), (27, 0.01, 0.01)], [BRASS, STEEL], 4)
    for d in [-1, 1]:
        tube([(0, 0, 16, 1), (0, d * 3.3, 18, 0.85), (0, d * 3.4, 22, 0.01)], BRASS)
    rod((1.2, 0, 17), (1.4, 0, 22), 0.71, HOT)


def fist(d, boss):
    lathe(
        0,
        0,
        [(-4, 2.75), (-2.9, 4), (-2, 4.3), (2, 4.7), (3, 4.65), (4.2, 3.1)],
        [IRON, BRASS, IRON, BRASS, STEEL],
    )
    for j in (-1, 0, 1):
        cube(j * 2.1, 2, -3, 1, 2.1, 2.15, STEEL)
        if boss:
            tube([(j * 2, 3, -4, 0.86), (j * 2, 4.6, -6, 0.72), (j * 2, 6, -6.4, 0.03)], BONE)
    hoop(0, 4.45, 0.35, 1.85, 0.58, BRASS)
    orb(0, 4.55, 0.35, 1.45, 0.7, 1.45, HOT)


def guard(style, elite, step, walk, load, hit, hurt, dead, breath):
    king = style == "king"
    lancer = style == "pike"
    a = 6 if lancer else 8.4 if king else 9.4
    stride = sin(step) * walk
    squat = load * 3 - hit * 1.5 + hurt * 2 + dead * 7
    z = 15 + breath * 0.65 - squat - abs(stride) * 1.8
    for d in [-1, 1]:
        foot = d * stride * 5.2 + d * 1.7
        lift = walk * max(0, d * cos(step)) * 3.4
        x = d * (a * 0.72 + dead * 3)
        knee = (x, foot * 0.65 + 3 + load * 2, 8 + lift * 0.65 - dead * 3)
        rod((d * a * 0.51, 0, z), knee, 2.35, OLD)
        band(x, foot, lift + 2, 2.72, 2.8, 4, IRON)
        cube(x, foot + 1, lift + 2, 2.95, 4.12, 2, IRON, 0.95)
        cube(x, foot + 2.6, lift + 1.85, 3.04, 2.89, 0.78, BRASS)
        orb(*knee, 3.34, 3.35, 3.39, STEEL)
        band(x, knee[1], knee[2] - 0.5, 3.51, 3.55, 1.05, BRASS)
        cube(x, knee[1] + 3.25, knee[2], 0.63, 0.4, 1.62, LIGHT)

    def body():
        band(0, 0, -3, a * 0.86, 5, 7, BLACK)
        for u in (-1.5, 0.4, 2.3):
            band(0, 0, u, a * 0.9, 5.18, 0.92, BRASS)
        for d in [-1, 1]:
            for j in range(3):
                lathe(
                    d * (a * 0.7 + j * 0.53),
                    0,
                    [(-1 - j * 2, 3.5, 5.6), (0 - j * 2, 3.4, 5.6), (2 - j * 2, 3, 4)],
                    [BRASS, IRON],
                )
        group(
            tr(0, 4.75, -1, 0, 0, 0.1), plate, [(-2.5, 2), (2.5, 2), (2, -5), (0, -8), (-2, -5)], 0, 0.47, RED
        )
        lathe(
            0,
            0,
            [(3, a * 0.77, 4.75), (5, a, 5.65), (10, a * 1.29, 6.65), (13, a, 5), (14, 4, 3)],
            [BRASS, IRON, STEEL, BRASS],
        )
        for d in [-1, 1]:
            for j in range(3):
                tube(
                    [
                        (d * 1.6, 5.8, 5 + j * 2, 0.8),
                        (d * 5, 5, 6 + j * 2, 0.98),
                        (d * a, 3.1, 7 + j * 2, 0.5),
                    ],
                    [BRASS, STEEL],
                )
            if king or not lancer:
                stack = d * (a - 0.9)
                lathe(
                    stack,
                    -3.9,
                    [(10, 2.35), (17, 1.85), (18, 2.4), (19, 2.35), (20, 1.64)],
                    [IRON, BRASS, BLACK, HOT],
                )
                if not king:
                    band(stack, -3.9, 20, 2.2, 2.2, 3, IRON)
                    band(stack, -3.9, 23, 2.5, 2.5, 1, BRASS)
                if king:
                    lathe(stack, -3.9, [(20, 1.56), (23, 1.1), (27 + breath, 0.01, 0.01, 1)], [LIGHT, CINDER])
        furnace(6.25, 8, 4.45 if king else 3.15 if lancer else 4.1)
        casque(0, 3.5, 15 + breath * 0.4, style, elite)
        for d in [-1, 1]:
            x = d * (a + 1.6)
            hand = d == (1 if lancer or king else -1)
            reach = hit * ((8 if king else 14) if hand else 5)
            swing = d * stride * 3 + (3 if hand and lancer else 0)
            y = 3 + swing + reach - (5 * load if hand else -2 * load)
            u = x + d * (2 + load * 3)
            h = 5 + load * (10 if hand else 3) - hit * (4 if king else -3) + breath
            elbow = (u, -1 + y * 0.49, 7 + h * 0.35)
            rod((x, 0, 11), elbow, 2.62, BLACK)
            rod(elbow, (u, y, h), 2.45, BRASS)
            paul(d, x, 0, 10.8 + load * 1.4 + breath * 0.32, 4.1 if lancer else 6 if king else 6, elite, king)
            group(
                tr(u, y, h, -0.32 + hit * (-1.1 if style == "guard" else 0.58), 0, 0, 0.73 if lancer else 1),
                fist,
                d,
                king,
            )
            if hand and king:
                group(tr(u, y + 1, h, -0.25 + load * 1.25 - hit * 1.42, 0, 0, 0.9), maul)
            if hand and lancer:
                group(tr(u, y, h, -0.89 - 0.37 * hit - 0.18 * load, 0, 0.03), spear)
            if elite and d == -1:
                # A blackened tower shield below the gauntlet, with a turquoise star.
                def shield():
                    for scale, m in [(1, BRASS), (0.85, BLACK), (0.61, JADE), (0.43, IRON)]:
                        group(
                            tr(0, (1 - scale) * 4, 0, s=scale),
                            plate,
                            [(-7, 6), (0, 10), (7, 6), (6, -3), (0, -12), (-6, -3)],
                            0,
                            0.7,
                            m,
                        )
                    orb(0, 3, 0, 2.2, 1.6, 3.2, HOT)

                group(tr(u - 3, y, h, 0, 0.2, 1.37, 0.69 if lancer else 1), shield)
        if king:
            for d in [-1, 1]:
                tube([(d * 3, 1, 16, 1.9), (d * 6, -1, 22, 1.4), (d * 5, -2, 27, 0.01)], [BRASS, BONE])
                plate([(d * 4, 10), (d * 11, 8), (d * 14, -10), (d * 9, -6), (d * 6, -9)], -5.4, 0.8, RED)

    group(
        tr(
            0,
            hit * 3 - hurt * 2,
            z,
            -hit * 0.34 + 0.35 * hurt + 0.24 * load + dead * 1.35,
            dead * 0.45,
            stride * 0.16 + load * 0.36 - hit * 0.4,
        ),
        body,
    )


def drake(style, elite, step, walk, load, hit, hurt, dead, breath):
    s = walk * sin(step)
    h = 9 + breath + load * 3 - hurt * 2 - dead * 6
    orb(0, -1, h, 5.1, 9, 5, RED)
    # Lateral undulation propagates down the tail, opposite the front feet.
    tail = [(0, -6, h, 4)]
    for j in range(1, 8):
        tail.append(
            (
                sin(step - j * 0.6) * (2 + walk * 3) + j * 0.5,
                -6 - j * 3,
                h + sin(j * 0.81) * 4 - j * 0.54,
                (8 - j) * 0.48,
            )
        )
    tube(tail, [RED, BRASS, RED, RED, BRASS, RED, IRON])
    for j in range(6):
        x, y, z, r = tail[j]
        tube([(x, y, z + r * 0.65, r * 0.48), (x, y - 2, z + r * 1.72, 0.05)], BONE)
    for d in (-1, 1):
        for side in (-1, 1):
            a = side * d
            y = side * 5 + a * s * 3
            lift = walk * max(0, a * cos(step)) * 2.6
            knee = (d * 6.55, y - 2, h * 0.62)
            tube([(d * 3, side * 5, h, 2.3), (*knee, 2.2), (d * 5.7, y + 1, 1.65 + lift, 1.64)], RED)
            for j in (-1, 0, 1):
                tube(
                    [(d * 5.7 + j, y + 1, lift + 1.45, 0.87), (d * 5.7 + j * 1.4, y + 4, lift + 0.32, 0.05)],
                    BONE,
                )

        # Serrated membrane between individual wing bones.
        def sail():
            ribs = [
                (1, 2, 0),
                (4, 2, 8),
                (8, -3, 14),
                (10, -6, 7),
                (11, -12, 10),
                (9, -12, 4),
                (9, -17, 5),
                (4, -10, 0),
            ]
            anchor = (0, -2, 1)
            for j in range(len(ribs) - 1):
                skin([[anchor, ribs[j]], [(0, -2.1, 1), ribs[j + 1]]], RED, False)
            for j in [2, 4, 6]:
                tube([(0, -2, 1, 1.3), (*ribs[j], 0.19)], BRASS)
            tube([(0, 2, 0, 1.48), (4, 2, 8, 1.18), (8, -3, 14, 0.04)], [IRON, BONE])

        group(
            tr(
                d * 3,
                0,
                h + 1,
                dead * 1.4,
                d * (0.16 + sin(step) * walk * 0.34 - load * 0.36 + hit * 0.55),
                0,
            )
            @ M.Diagonal((d, 1, 1, 1)),
            sail,
        )
    y = 8 - load * 3 + hit * 5
    z = h + 3 + load * 3 + breath - hurt
    tube([(0, 3, h, 4), (0, y, z, 3.5)], IRON)

    def skull():
        orb(0, 0, 0, 4.4, 4.6, 4.1, RED)
        cube(0, 4.7, 0, 3.5, 4.1, 1.9, IRON, 1)
        for d in (-1, 1):
            tube([(d * 2, 0, 2, 1.9), (d * 4, -3, 4, 1.1), (d * 4.8, -6, 6, 0.08)], [BRASS, BONE])
            orb(d * 3.25, 2.55, 1.5, 1.17, 1.75, 0.84, HOT)
            for t in (4, 6, 8):
                tube([(d * 2.98, t, -1, 0.61), (d * 2.85, t, -2.78, 0.03)], BONE)
        group(tr(0, 1, -1, -0.14 - load * 0.31 - hit * 0.54), cube, 0, 3.45, -1.2, 3.04, 3.8, 0.8, BRASS)
        orb(0, 4, -2, 2.4, 4.32, 1.1 + hit, HOT)
        if elite:
            for j in (-1, 1):
                tube([(j * 3, -0.5, 0, 2.1), (j * 7, -4, 2, 2), (j * 11, -7, 7, 0.02)], JADE)
            hoop(0, -2, 2, 8, 0.95, BRASS)

    group(tr(0, y, z, load * 0.52 - hit * 0.24 + dead * 0.5, dead * 0.7, s * 0.13), skull)


def bake(name, w, h, anchor, tilt=0.43, ss=2, save=False):
    global pose
    mesh = bpy.data.meshes.new(name)
    mesh.from_pydata(verts, [], faces)
    mesh.update()
    tree = BVHTree.FromPolygons(verts, faces)
    samples = np.zeros((h * ss, w * ss, 5), np.float32)
    samples[:, :, 0] = -1
    c = cos(tilt)
    s = sin(tilt)
    direction = V((0, -c, -s))
    # Limit orthographic ray queries to the projected mesh bounds.
    x0, x1 = min(v[0] for v in verts), max(v[0] for v in verts)
    rows = [anchor - v[2] * c + v[1] * s for v in verts]
    for j in range(max(0, int(min(rows) * ss) - 1), min(h * ss, int(max(rows) * ss) + 2)):
        z = anchor - (j + 0.5) / ss
        origin = V((0, c * 200 - z * s, 200 * s + c * z))
        for i in range(max(0, int((x0 + w / 2) * ss) - 1), min(w * ss, int((x1 + w / 2) * ss) + 2)):
            origin.x = (i + 0.5) / ss - w / 2
            point, n, idx, dist = tree.ray_cast(origin, direction)
            if point is not None:
                if n.dot(direction) > 0:
                    n = -n
                samples[j, i] = [mats[idx], n.x, n.y, n.z, 200 - dist]
    np.save(out / (name + ".npy"), samples)
    if save:
        obj = bpy.data.objects.new(name, mesh)
        bpy.context.collection.objects.link(obj)
        obj.location = (len(bpy.context.scene.objects) * 95, 0, 0)
        for i, hx in enumerate(
            [
                "313754",
                "c88543",
                "f34209",
                "ffb11e",
                "8597b0",
                "842037",
                "efcf97",
                "160f20",
                "36cebd",
                "ffea77",
                "393142",
                "784432",
            ]
        ):
            mat = bpy.data.materials.get(str(i)) or bpy.data.materials.new(str(i))
            mat.diffuse_color = [(k / 255) ** 2.2 for k in bytes.fromhex(hx)] + [1]
            obj.data.materials.append(mat)
        for f, m in zip(mesh.polygons, mats):
            f.material_index = m
    else:
        bpy.data.meshes.remove(mesh)
    verts.clear()
    faces.clear()
    mats.clear()
    pose = M.Identity(4)


def actor(role, f):
    global pose
    style = ["guard", "pike", "drake", "king"][role % 4]
    elite = role >= 4
    # 4 idle, 8 run, 4 wind, 4 contact/recovery, 2 stagger, 5 collapse
    walk = int(4 <= f < 12)
    step = (f - 4) * pi / 4
    load = {12: 0.25, 13: 0.64, 14: 0.92, 15: 1}.get(f, 0)
    hit = {16: 0.72, 17: 1, 18: 0.76, 19: 0.32}.get(f, 0)
    hurt = {20: 1, 21: 0.47}.get(f, 0)
    dead = max(0, (f - 21) / 5)
    breath = sin(f * pi / 2) if f < 4 else 0.5 * cos(step * 2)
    angle = -0.52 if style == "guard" else -0.66 if style == "king" else -0.86 if style != "drake" else -1.18
    # From rest to the strike apex, turn into the line of attack.
    s = [1.12, 0.98, 1.12, 1.45][role % 4] * (1.04 if elite else 1)
    pose = tr(-3 * hit - 2 if style == "pike" else -2 * hit, 0, 0, 0, 0, angle - 0.23 * hit + 0.23 * load, s)
    (drake if style == "drake" else guard)(style, elite, step, walk, load, hit, hurt, dead, breath)
    bake(f"m{role}_{f}", 112, 112, 78, ss=3, save=f == 0)


if __name__ == "__main__":
    for i in ([3] if "boss" in args else range(7)):
        for f in ([0, 15, 17, 26] if "proof" in args else range(27)):
            actor(i, f)
        print("Rendered", i, flush=True)
    bpy.ops.wm.save_as_mainfile(filepath=str(out / "casting.blend"))
