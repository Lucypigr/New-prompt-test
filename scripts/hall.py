"""Guild of the Tide. Transparent scenery painted on the chapel pixel grid."""

from PIL import Image, ImageDraw
import random

random.seed(32)
im = Image.new('RGBA', (624, 416))
d = ImageDraw.Draw(im)
ink = '#0a0d1e'
wood = '#532939'
edge = '#986044'
gold = '#efab4c'
light = '#ffe79a'
bl = '#1c2b46'
steel = '#73889e'
teal = '#4cffe9'


def box(x, y, w, h, c):
    d.rectangle((x, y, x + w - 1, y + h - 1), c)


def line(c, *v):
    d.line(v, c)


def poly(c, *v):
    d.polygon(v, c)


def orb(x, y, r, c):
    d.ellipse((x - r, y - r, x + r, y + r), c)


def rug(x, y, w, h, c):
    box(x - 2, y - 2, w + 4, h + 4, ink)
    box(x, y, w, h, c)
    for j in (1, 4):
        d.rectangle((x + j, y + j, x + w - j, y + h - j), outline=edge if j == 4 else gold)
    for i in range(x + 6, x + w - 4, 6):
        line(gold, i, y + h, i, y + h + 2)
        box(i, y + 2, 1, 2, light)
    for i in range(10, h - 6, 10):
        for j in (x + 7, x + w - 7):
            line(edge, j, y + i - 2, j + 2, y + i, j, y + i + 2, j - 2, y + i, j, y + i - 2)


def plank(x, y, w):
    box(x - 1, y - 1, w + 2, 7, ink)
    box(x, y, w, 4, wood)
    box(x, y, w, 1, edge)
    for u in [x + 1, x + w - 3]:
        box(u, y, 2, 3, gold)
        box(u, y, 1, 1, light)


def candle(x, y):
    box(x - 2, y - 4, 5, 6, ink)
    box(x - 1, y - 5, 3, 6, '#da9653')
    orb(x, y - 6, 2, '#ff6928')
    box(x, y - 9, 1, 5, light)


def shelf(x, y):
    box(x - 28, y - 45, 56, 48, ink)
    for u in [x - 28, x + 24]:
        box(u, y - 46, 5, 47, wood)
        box(u, y - 45, 1, 44, gold)
    for j in range(3):
        for u in range(x - 22, x + 22, 4):
            v = y - 14 * j
            h = random.randint(6, 11)
            box(u, v - h, 3, h, random.choice(['#773240', '#305e69', '#3e4984', edge]))
            box(u, v - h + 2, 2, 1, gold)
        plank(x - 28, y - 14 * j, 56)
    plank(x - 30, y - 45, 60)


def banner(x):
    for side in [-1, 1]:
        poly(ink, x, 53, x + side * 17, 53, x + side * 16, 115, x, 132)
        poly('#611e3b', x, 55, x + side * 15, 55, x + side * 14, 113, x, 129)
        line(gold, x + side * 12, 58, x + side * 11, 112, x, 124)
        line(edge, x + side * 8, 59, x + side * 8, 110, x, 117)
        line(light, x, 74, x + side * 7, 93, x, 105, x + side * 3, 92, x, 80)
    plank(x - 20, 53, 40)


rug(276, 106, 72, 200, '#541c38')
for i in range(120, 300, 18):
    line('#84304a', 296, i, 312, i - 9, 328, i, 312, i + 9, 296, i)
for r, c in [(46, ink), (44, edge), (43, bl), (39, gold), (38, '#15213b'), (32, wood)]:
    orb(312, 214, r, c)
for i in range(8):
    from math import pi, cos, sin

    a = i * pi / 4

    def pt(u, v):
        return (312 + round(u * cos(a) - v * sin(a)), 214 + round(u * sin(a) + v * cos(a)))

    poly(gold, *pt(36, 0), *pt(12, 6), *pt(0, 0), *pt(12, -6))
    poly(edge, *pt(36, 0), *pt(0, 0), *pt(12, 6))
    orb(*pt(41, 0), 1, light)
orb(312, 214, 12, ink)
orb(312, 214, 10, edge)
orb(312, 214, 8, bl)
for x in (134, 261, 363, 490):
    banner(x)
for x in [105, 519]:
    shelf(x, 146)
for x in [184, 440]:
    rug(x - 47, 142, 94, 51, '#362054' if x == 184 else '#143443')
    shelf(x, 158)
    plank(x - 37, 174, 74)
    for u in [x - 30, x + 30]:
        box(u, 178, 5, 10, wood)
        candle(u, 170)
    for u in [x - 23, x + 20]:
        box(u, 169, 7, 6, edge)
        box(u, 170, 7, 1, light)
for x, y, r in [(176, 160, 6), (192, 159, 7), (184, 151, 11)]:
    poly(ink, x - r, y, x, y - r * 2, x + r, y, x, y + r)
    poly('#6e3fce', x - r + 1, y, x, y - r * 2 + 2, x + r - 1, y, x, y + r - 1)
    poly('#d09aff', x - r + 1, y, x, y - r * 2 + 2, x - 2, y + 4)
    line('#fffaff', x - r + 2, y, x, y - r * 2 + 3)
for x in [440]:
    box(x - 18, 146, 37, 29, ink)
    box(x - 16, 148, 33, 24, wood)
    for i in range(4):
        box(x - 15, 149 + i * 6, 31, 2, edge)
    for u in (x - 13, x + 10):
        box(u, 147, 4, 26, gold)
        box(u + 1, 148, 2, 25, edge)
    box(x - 18, 157, 37, 4, ink)
    box(x - 17, 158, 35, 1, gold)
    orb(x, 160, 6, gold)
    orb(x, 160, 4, ink)
    orb(x, 159, 2, teal)
    box(x, 160, 1, 4, teal)
for x in (214, 410):
    rug(x - 35, 228, 70, 28, '#242b50')
    plank(x - 24, 245, 48)
    if x == 214:
        box(x - 3, 207, 6, 39, wood)
        box(x, 209, 2, 34, gold)
        for r, c in [(16, ink), (14, edge), (12, light), (9, '#af3140'), (6, light), (3, '#b32a37')]:
            orb(x, 220, r, c)
        line(ink, x, 220, x + 18, 203)
        line(gold, x, 219, x + 18, 201)
        box(x + 14, 202, 6, 3, teal)
    else:
        box(x - 16, 231, 32, 14, wood)
        for j in [-1, 1]:
            poly(ink, x, 227, x + 18 * j, 222, x + 21 * j, 236, x, 241)
            poly('#ecd194', x, 226, x + 16 * j, 222, x + 19 * j, 235, x, 239)
            for i in range(4):
                line(edge, x + 3 * j, 229 + 2 * i, x + 13 * j, 226 + 2 * i)
            candle(x + 22 * j, 240)
for x in (260, 364):
    for y in (146, 261):
        box(x - 5, y - 8, 11, 10, bl)
        box(x - 7, y - 2, 15, 3, steel)
        candle(x, y - 9)
im.save('public/guild.png')
