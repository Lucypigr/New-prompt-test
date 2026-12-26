"""Append-only IDs in the unused last two rows of ancients.png."""


def collection():
    for i, (slot, model, index, crest, tint) in enumerate(
        [
            (0, 1, 12, "P", 5),
            (0, 2, 13, "M", 2),
            (0, 7, 6, "H", 4),
            (1, 1, 3, "C", 3),
            (2, 1, 6, "D", 1),
            (5, 1, 4, "V", 4),
            (6, 1, 5, "S", 0),
            (0, 1, 0, "L", 1),
            (0, 2, 1, "S", 3),
            (0, 7, 6, "B", 5),
            (1, 1, 5, "B", 4),
            (2, 1, 2, "H", 2),
            (5, 1, 6, "D", 7),
            (6, 1, 3, "M", 6),
        ]
    ):
        yield dict(
            id=1760 + i, slot=slot, model=model, index=index, crest=crest, tint=tint, rare=True, cut=313 + i
        )


def ornament(i):
    from foundry import group, tr, hoop, rod, plate, tube, lathe, orb, pi, cos, sin

    myth = i >= 7
    item = i % 7

    def lens(x, y, z, r):
        hoop(x, y, z, r, 0.33, 1)
        lathe(x, y + 0.18, [(z - r, 0.05), (z, r * 0.73, r * 0.57), (z + r, 0.05)], [3, 9], 5)

    for s in [-1, 1]:
        if item == 0:
            # Sword-breaker tines and articulated guard
            plate(
                [
                    (s * 1.6, 5),
                    (s * 5, 4),
                    (s * 6, 10),
                    (s * 4, 8),
                    (s * (4 if myth else 3), 16 if myth else 12),
                    (s * 2.7, 7),
                ],
                0.1,
                0.6,
                1 if myth else 4,
            )
            lens(s * 4.7, 1, 5, 1.3)
            if myth:
                for j in range(3):
                    rod((s * 2, 0, 10 + j * 3), (s * (6 - j), 0, 14 + j * 3), 0.47, 3)
        elif item == 1:
            group(tr(z=19, ry=s * 0.58), hoop, 0, 0, 0, 7 if myth else 5.6, 0.42, 1)
            for j in range(3):
                a = pi * (0.22 + j * 0.28)
                lens(s * 6 * cos(a), 1.4, 19 + s * 6 * sin(a), 1.07)
            if myth:
                tube([(s * 3, 0, 12, 1), (s * 8, 0, 19, 1.34), (s * 5, 0, 27, 0.03)], [4, 3], 6)
        elif item == 2:
            tube([(1, 0, 2 * s, 1.2), (6, 0, 6 * s, 0.9), (8, 0, 12 * s, 0.03)], [1, 8])
            lens(5, 0.74, 6 * s, 1.55)
            for j in range(4 if myth else 2):
                plate(
                    [(2, s * (5 + j * 2)), (4, s * (4 + j * 2)), (10 - j, s * (8 + j * 2))],
                    -0.7,
                    0.5,
                    3 if j % 2 else 4,
                )
        elif item == 3:
            # Split diadem with hanging ossuary beads
            tube([(s * 4, 1, 1, 1), (s * 8, 1, 4, 1.15), (s * 10, 0, 11 if myth else 7, 0.03)], [1, 4])
            lens(s * 6, 3, 2, 1.54)
            for j in range(3 if myth else 1):
                orb(s * 7, 2, -j * 1.5, 0.68, 0.55, 0.74, 3 if j == 2 else 1)
        elif item == 4:
            for j in range(3):
                x = s * (7 + j * 1.5)
                plate(
                    [(x, 4), (x + s * 3, 8 + j), (x + s * 2, 1 - j), (x, -1 - j)], 1, 0.94, 8 if j % 2 else 4
                )
                rod((x, 1.98, 4), (x + s * 3, 1.98, 8 + j), 0.37, 1)
            lens(s * 4, 6, 2, 1.3)
            if myth:
                lens(s * 10, 2.2, 4, 2.25)
        elif item == 5:
            for j in range(4):
                x = s * (3.8 + j * 0.84)
                tube(
                    [(x, 0, 2 - j, 1), (x + s, 1, 4 - j, 0.61), (x + s * 1.43, 0, 6 - j, 0.06)],
                    [8, 1 if myth else 4],
                    5,
                )
            lens(3 * s, 1, 5.4, 1.5)
        else:
            for j in range(3):
                x = s * (2 + j * 1.65)
                z = -7 + j * 1.64
                rod((x, 0, 1), (x, 0, z), 0.25, 1)
                lens(x, 0.1, z, 1.3 if myth else 0.89)
            if myth:
                hoop(0, -1, 0, 7.14, 0.44, 4)
    if myth and item in [3, 4, 6]:
        lens(0, 7 if item != 6 else 2, 3 if item == 3 else 0, 2.6)
