"""Bake original modular hero tracks. Pillow, integer pixel grid, foot pivot (48,72)."""

from PIL import Image, ImageDraw, ImageFilter
from math import sin, cos, pi
import json

ink = '090c1c'
steel = '435274'
rim = 'b8e1eb'
snow = 'fffce1'
gold = 'f9bc59'
rust = '9c492a'
teal = '26c6ba'
ice = '72faf5'


def xy(x, y):
    return round(x) + 48, round(y) + 72


def pts(seq):
    return [xy(x, y) for x, y in zip(seq[::2], seq[1::2])]


def p(c, *v):
    d.polygon(pts(v), '#' + c)


def l(c, *v, w=1):
    d.line(pts(v), '#' + c, width=w)


def o(c, x, y, r, h=None):
    if h is None:
        h = r
    d.ellipse([xy(x - r, y - h), xy(x + r, y + h)], '#' + c)


def mantle(role):
    h = y - 13
    tail = x - round(cx * (6 + run * 5 + dash * 8))
    wave = round(2 * sin(a))
    if role == 0:
        # Articulated lamellar pauldrons and a wind-swept vermilion plume.
        for j in (-1, 1):
            u = x + j * 10
            p('652e28',u-j*3,y-7,u+j,y-12,u+5*j,y-7,u+4*j,y-1,u-j,y-3)
            for r in range(2):
                v=y-9+3*r
                p('9f502b',u-j*3,v,u+j,v-3,u+j*4,v+2,u+j*3,v+4,u-j*2,v+2)
                l(gold,u-2*j,v,u+j,v-2,u+4*j,v+2)
                l('ffda92',u-j,v-1,u+j,v-2)
            o(rim,u,y-6,1)
        p('862338',x+2,h-7,x+1,h-13,tail,h-16,tail-6,h-13+wave,tail-9,h-8+wave,tail,h-11,x-2,h-7)
        l('ee4d32',x,h-9,x-2,h-13,tail,h-15,tail-6,h-12+wave,w=2)
        l('ffa641',x,h-12,tail,h-15,tail-4,h-14+wave)
        l(gold,x-2,h-8,x,h-11,x+2,h-8,w=2)
    if role == 1:
        # Forked red silk mantle, low lacquer mask and trailing knot.
        for z in (-1, 1):
            u=tail-7+3*z-int(6*run+7*dash)
            v=y-6+wave+z*4
            p('7e183a',x+3,y-10,x-4,y-6,u-5,v+4,u,v,u-3,v-3)
            l('e7334b',x-4,y-9,u,v-1,u-4,v+2,w=2)
            l('ff9176',x-6,y-9,u,v)
        p('5a162b',x-8,h-3,x-2,h-11,x+6,h-6,x,h-6)
        l('ed3653',x-8,h-3,x-2,h-11,x+2,h-9)
        l('bb193c',x-6,h+4,x,h+7,x+7,h+3,w=3)
        l('ff805c',x-4,h+4,x,h+6,x+4,h+4)
        if not back:
            l('ff6264',x-5,h+1,x+1,h+2,x+5,h+1)
    if role == 2:
        # A back quiver and a three-leaf archer's crest.
        u=x-10
        p('623526',u-4,y-11,u+2,y-13,u+7,y+4,u+2,y+5)
        for j in range(3):
            v=y-16-j*2
            l('d09755',u-2+j*2,y-9,u-5+j*2,v)
            l('44c38b',u-5+j*2,v,u-6+j*2,v-3,w=2)
            o('c3f6a2',u-6+j*2,v-3,0)
        l(gold,u-4,y-11,u+2,y-13)
        for j in range(3):
            v=h-14+j*4
            p('125c4c',x-5,h-3,x-11-j,v+4,x-13-j,v,x-6,h-8,x,h-7)
            l('88e598',x-5,h-4,x-12-j,v+2)
        l('3f8057',x-8,h+4,x-3,h+8,x+7,h+4,w=3)
        l('93ec85',x-8,h+4,x-3,h+7,x+4,h+5)
        o(gold,x-5,h+5,1)
    if role == 3:
        # Bent midnight hat with a silver astrolabe and hanging star.
        u=x-9 if death else x-13+wave
        p('182a60',x-9,h-4,x-3,h-16,u,h-16,u+3,h-17,x+2,h-16,x+8,h-3)
        p('3356a3',x-5,h-4,x,h-13,x+7,h-3)
        l('7dbeff',x-8,h-4,x-2,h-15,u,h-16)
        l('ce8e45',x-7,h-6,x+3,h-7,x+6,h-6,w=2)
        p('162249',x-14,h-2,x-4,h-6,x+8,h-5,x+14,h-2,x+8,h,x-6,h)
        l('7cdfff',x-14,h-2,x-4,h-5,x+7,h-5,x+14,h-2)
        o(gold,x+2,h-5,2);o(ice,x+2,h-5,1)
        l(gold,u,h-16,u,h-12)
        o(ice,u,h-11,1)
        for j in (-1,1):
            l('368cd6',x+j*9,y-6,x+j*11,y+2,x+j*8,y+9+wave,w=2)
            l(ice,x+j*10,y+3,x+j*8,y+7+wave)
    if role == 4:
        # Antlered funeral veil with bone clasps.
        for j in (-1,1):
            u=x+8*j
            l('856287',u,h-2,u+4*j,h-9,u+2*j,h-16,w=3)
            l('f7d8ad',u,h-2,u+3*j,h-9,u+2*j,h-15)
            l('e5bc8e',u+4*j,h-8,u+7*j,h-11,u+7*j,h-14)
            l('7c4da7',u,h+2,u+4*j,y-5,u+2*j,y+6+wave,w=3)
            l('d585ff',u,h+2,u+4*j,y-5,u+2*j,y+3+wave)
            o(snow,u+2*j,y-6,2);o(ink,u+2*j,y-6,1)
        l('b275fa',x-6,h-6,x,h-3,x+6,h-6)
        o('fffad7',x,h-4,1)
        if not back:
            for j in (-1,0,1):
                l('e1dfcd',x+2*j,h+3,x+2*j,h+5)
    if role == 5:
        # Twin candle wings and a split tabard.
        for j in (-1,1):
            u=x+j*8
            for r in range(3):
                v=h-10+4*r
                p('aa421d',u,h+4,u+j*5,v,u+j*6,v-4,u+j*2,v-1)
                l('ffd57b',u,h+r,u+j*4,v,u+j*6,v-3)
            p('811e22',x+j,y-2,x+j*6,y-3,x+j*8,y+7+wave,x+j*3,y+4)
            l(gold,x+j*5,y,x+j*7,y+6+wave)
            l(snow,x+j*2,y,x+j*4,y+3)
        l('e69736',x-7,h-6,x,h-9,x+7,h-6,w=2)
        p('ff7322',x-2,h-8,x+wave,h-15,x+2,h-9,x,h-5)
        l(snow,x,h-7,x,h-11)


def cloak(n):
    deep, mid, light = [
        ('093747', '0c6d78', teal),
        ('112539', '12616a', '37b4ad'),
        ('211846', '383579', '8271eb'),
    ][n]
    for j in [-1, 0, 1]:
        u = x + j * 7 - round(cx * (4 + 6 * run + 9 * dash)) + round(2 * sin(a + j))
        v = y + 9 - abs(j) * 2 + round(sin(a + j)) - round(sy * (3 + 5 * run + 6 * dash))
        v = min(-6 if back else -3, v)
        p(deep, x - 6, y - 7, x + 6, y - 7, u + 5, v - 4, u + 2, v - 2, u + 3, v, u - 5, v - 1)
        p(mid, x - 5, y - 7, x + 4, y - 8, u + 3, v - 4, u - 3, v - 2)
        l(light, x + j * 4, y - 7, u - 2, v - 4, u - 3, v - 3)
        if n == 2:
            l(gold, u - 4, v - 2, u + 1, v - 1)
    if back:
        l(rust, x - 5, y - 6, x, y - 1, x + 5, y - 6, w=2)
        l(gold, x - 4, y - 6, x, y - 2, x + 4, y - 6)
        o(ice, x, y - 4, 1)


def legs(n):
    for j in [-1, 1]:
        step = (i + 3 * (j > 0)) % 6
        f = j * 4
        z = 0
        if run:
            f = j * (4 if vertical else 2) + round(cx * [-8, 0, 8, 8, 2, -4][step])
            z = [-4, -6, -3, 0, 0, 0][step] + round(sy * [-4, 0, 4, 4, 0, -3][step])
        if strike or cast or dash:
            f += j * round((7 if dash else 4) * sin(pi * t) * cx)
            if dash and j < 0:
                z = -round(5 * sin(pi * t))
        u = (x + f) // 2 + (3 if run and not vertical else 1)
        l('191b30', x, y, u, y + 6, f - 1, z - 3, w=5)
        l(steel, x + 1, y, u + 1, y + 6, f + 1, z - 4, w=2)
        o('482f3e', f, z - 3, 2, 3)
        l('24182a', f - 2, z - 1, f + 3, z - 1, w=2)
        l('ac6b43', f + 1, z - 2, f + 3, z - 2)
        boots(n, f, z)


def boots(n, f, z):
    if n>=10:
        k=designs[n-10]%5
        base=gold if n>=45 or k==1 else rim
        p(steel,f-3,z-7,f+2,z-7,f+4,z-1,f-3,z-1)
        l(base,f-3,z-6,f+2,z-5,f+2,z-3,f+4,z-2)
        for j in range(1+k%3):l(base,f-2,z-3-j,f-4-j,z-4-j*2)
        o(['bf8fff','ff5333','56deff','4bffad','ff59a1'][k],f,z-4,1)
        if oaths:
            v=(n-10)%24//5
            p(rim,f-3,z-3,f-5-v,z-10,f-2,z-7)
            o(dye(n-10),f,z-4,1)
        elif n>=45:l(gold,f-2,z-4,f-6,z-9,f-1,z-7)
        return
    if n == 1:
        p('a24426', f - 3, z - 7, f + 2, z - 7, f + 2, z - 4, f + 4, z - 2, f + 4, z - 1, f - 2, z - 1)
        l(gold, f - 2, z - 6, f + 2, z - 6)
        l('e38236', f - 1, z - 2, f + 2, z - 3, f + 4, z - 2)
        l(rim, f - 2, z - 4, f - 4, z - 7, f - 3, z - 4)
        l(snow, f - 3, z - 5, f - 5, z - 6)
    elif n == 2:
        p(steel, f - 3, z - 8, f + 2, z - 7, f + 2, z - 4, f + 4, z - 2, f + 4, z, f - 2, z)
        l('8296b9', f - 2, z - 7, f + 1, z - 6, f + 1, z - 4)
        l(teal, f - 2, z - 5, f + 1, z - 5)
        l(rim, f, z - 2, f + 2, z - 3, f + 4, z - 2)


def body(n):
    p('273755', x - 6, y - 8, x + 6, y - 7, x + 6, y + 5, x - 1, y + 2, x - 7, y + 5)
    l('8297b6', x + 4, y - 7, x - 1, y, x - 6, y + 3, w=2)
    l('495b85', x - 5, y - 6, x + 3, y + 2, w=2)
    if n == 1:
        for j in [-1, 1]:
            u = x + j * 7
            o('232440', u, y - 6, 4, 3)
            l(steel, u - 3, y - 5, u, y - 9, u + 3, y - 6, w=3)
            l(rim, u - 3, y - 6, u, y - 9, u + 2, y - 8)
            l(gold, u - 3, y - 4, u, y - 5, u + 3, y - 4)
            p(steel, x, y - 6, x + 5 * j, y - 7, x + 4 * j, y - 2, x, y)
            l(rim, x + 5 * j, y - 6, x + j, y - 3)
            l(gold, x + 5 * j, y - 3, x + 2 * j, y - 1)
            l('8297b6', x + 4 * j, y + 1, x + 6 * j, y + 4, w=3)
        o(ice, x, y - 5, 1)
    if n == 2:
        for j in [-1, 1]:
            u = x + j * 8
            p('241748', x, y - 8, u, y - 7, u + j * 2, y - 3, x + j * 5, y - 1, u + j, y + 6, x + j * 2, y + 4)
            p('4c4499', x + j * 4, y - 7, u, y - 6, x + j * 5, y - 4, u, y + 4, x + j * 4, y + 3)
            l(gold, x + j * 4, y - 8, u, y - 6, u + j, y - 4)
            l('b09efe', x + j * 5, y, x + j * 7, y + 4)
            l(gold, x + j * 2, y + 4, u, y + 6)
            o(snow, u, y - 5, 1)
        l('faab42', x, y - 6, x, y + 5)
        o('b452ff', x, y - 4, 1)
    l(rust, x - 5, y, x + 5, y, w=2)
    l(gold, x - 1, y, x + 1, y)


def build_body(n, frame):
    # Tailor the waist, belt and shoulders without moving arm or leg anchors.
    body(n)
    if frame == 'heavy':
        for j in (-1,1):
            u=x+j*7
            p('3a2940',u-j*2,y-6,u+j*3,y-6,u+j*2,y+4,u-j,y+6)
            l('bb8051',u+j*2,y-5,u+j*2,y+4,u-j,y+5)
            l(gold,u-j*2,y,u+j*2,y,w=2)
            if n:
                l(rim if n==1 else 'ab95ff',u,y+1,u-j,y+4,w=2)
        l('bd7443',x-6,y+1,x+6,y+1,w=2)
        o(gold,x,y+1,2);o(ink,x,y+1,1)
    else:
        # Inset side seams and angled leather harness.
        for j in (-1,1):
            u=x+j*5
            d.polygon(pts([u,y,u+6*j,y-4,u+6*j,y+8,u+3*j,y+7]),(0,0,0,0))
        l('5a2338',x-5,y+3,x+5,y-4,w=3)
        l('dc955b',x-6,y+3,x+4,y-4)
        o(gold,x+1,y-1,1)


def head(n):
    h = y - 13
    q = x + [0, 2, 4, 2, 0][facing + 2]
    p(
        '66759b',
        x - 8,
        h + 3,
        x - 6,
        h - 4,
        x - 2,
        h - 7,
        x + 4,
        h - 5,
        x + 7,
        h - 2,
        x + 7,
        h + 3,
        x + 2,
        h + 6,
        x - 6,
        h + 4,
    )
    p('becbdb', x - 8, h + 2, x - 6, h - 4, x - 2, h - 7, x + 4, h - 5, x + 6, h - 2, x - 2, h, x - 6, h + 1)
    l(snow, x - 7, h, x - 5, h - 4, x - 2, h - 6, x + 2, h - 6, x + 5, h - 3, w=2)
    if not back:
        p(ink, q - 5, h + 2, q, h - 3, min(x + 7, q + 5), h + 1, q + 3, h + 4, q, h + 6, q - 4, h + 4)
        l(snow, q - 6, h + 2, q, h - 4, min(x + 6, q + 5), h)
        for j in [-1, 1]:
            l(ice, q + 2 * j, h + 1, q + 3 * j, h + 1)
    else:
        l('909ac0', x - 6, h, x - 1, h + 3, x + 5, h)
    l('0a797d', x - 6, h + 4, x, h + 6, x + 5, h + 4, w=2)
    l(ice, x - 5, h + 4, x, h + 5)
    helm(n, h, q)
    if facing == -1:
        l(steel, x + 4, h + 4, x + 7, h + 1, x + 7, h - 2, w=2)
        l(rim, x + 6, h + 2, x + 7, h - 2)
        l(ice, x + 7, h + 1, x + 8, h)
    if not back and n == 1:
        l(ice, q - 3, h, q - 2, h + 1)
        if facing != 0:
            l(ice, q + 2, h + 1, q + 3, h)
        else:
            l(rim, x - 6, h - 1, x - 6, h + 3)
    if facing == 0 and n != 1:
        l('66759b', x - 6, h + 1, x - 2, h + 4, x + 1, h + 4)
        l(ice, q, h + 1, q + 2, h + 1)


def helm(n, h, q):
    if n == 1:
        p(
            '232137',
            x - 8,
            h + 5,
            x - 8,
            h - 3,
            x - 4,
            h - 7,
            x + 2,
            h - 8,
            x + 7,
            h - 4,
            x + 8,
            h + 4,
            x,
            h + 6,
        )
        p(steel, x - 7, h + 3, x - 7, h - 3, x - 3, h - 7, x + 2, h - 7, x + 7, h - 3, x + 7, h + 3, x, h + 5)
        p('8594b7', x - 6, h - 3, x - 3, h - 6, x + 1, h - 7, x + 5, h - 4, x + 1, h - 1)
        l(rim, x - 6, h - 3, x - 3, h - 6, x, h - 7)
        for j in [-1, 1]:
            l(rust, x + 5 * j, h - 2, x + 9 * j, h - 6, x + 9 * j, h - 8, w=2)
            l(gold, x + 5 * j, h - 2, x + 9 * j, h - 7)
            l('182135', x + 6 * j, h, x + 6 * j, h + 4, w=2)
            l(rim, x + 7 * j, h, x + 7 * j, h + 3)
        if not back:
            for j in [-1, 1]:
                u = q + j * min(5, 7 - j * (q - x))
                l(ink, q, h + 1, u, h - 1, w=3)
                l(gold, q, h, u, h - 2)
                l(ice, q + j, h + 1, q + 2 * j, h)
                l(ink, q + 2 * j, h + 3, q + 2 * j, h + 5)
            l(rust, q, h - 7, q, h + 5, w=3)
            l(gold, q, h - 7, q, h + 4)
            l(snow, q, h - 6, q, h - 3)
        else:
            l('222139', x - 6, h, x, h + 2, x + 6, h, w=2)
            l(gold, x - 6, h - 1, x, h + 1, x + 6, h - 1)
            l(rim, x, h - 7, x, h - 2)
    if n == 2:
        for j in [-1, 1]:
            u = x + 8 * j
            p(
                '415787',
                x,
                h - 4,
                x + 4 * j,
                h - 8,
                x + 5 * j,
                h - 4,
                u + j,
                h - 7,
                u,
                h,
                x + 4 * j,
                h - 1,
                x,
                h + 1,
            )
            l(rim, x, h - 3, x + 4 * j, h - 8, x + 5 * j, h - 4, u + j, h - 7, u, h)
            l(gold, x, h, u, h - 2)
        p('c6743a', q - 3, h - 3, q, h - 11, q + 3, h - 3, q, h + 1)
        l(snow, q, h - 10, q, h - 6)
        o('182956', q, h - 3, 2)
        o('4093ff', q, h - 3, 1)
        l(ice, q, h - 4, q - 1, h - 3)


def grip(n):
    # Pivot and signed angle in screen space. Staff is held further from the body.
    u = 10 + round(cos(a))
    v = -2 - round(sin(a))
    r = -0.87 + 0.05 * sin(a)
    if n == 2:
        u += 2
        r = -1.36 + 0.05 * sin(a)
        v = -4
    if run:
        u += round(2 * sin(a))
        v += round(2 * cos(a))
        r += 0.21 * sin(a)
    if dash:
        u = 10
        v = 0
        r = 0.46 + 0.24 * sin(pi * t) if sy <= 0 else -0.77
    if hurt:
        u = 10
        v = 1
        r = 0.38 * t
    if strike:
        u = [10, 12, round(4 + 9 * cx), 12, 11, 10][i]
        v = [-6, -9, round(9 * sy), round(5 * sy), 0, -2][i]
        r = [-1.43, -1.25 + yaw * 0.48, yaw + 0.12 * sy, yaw * 0.76 + 0.52, 0.24, -0.46][i]
        if back and i == 1:
            r = -1.08
        if n == 2:
            u = [12, 13, round(5 + 10 * cx), 12, 12, 12][i]
            v = [0, -5, round(10 * sy), round(4 * sy) - 1, -5, -5][i]
            r = [0.25, -0.38 + yaw * 0.33, yaw + 0.16 * sy, yaw * 0.62 - 0.64, -1.18, -1.39][i]
    if cast:
        u = [10, 12, round(5 + 7 * cx), round(6 + 6 * cx), 11, 10][i]
        v = [-4, -9, round(7 * sy) - 2, round(6 * sy) - 2, -4, -3][i]
        r = [-1.12, -1.42, yaw - 0.12, yaw - 0.22, -0.85, -1.03][i]
        if n == 2 and i in (2, 3):
            u += 1
            v -= 1
            r = yaw - 0.08
        if not n and i in (2, 3):
            u += 2
    if strike and not n:
        u = [7, 6, round(3 + 12 * cx), round(4 + 9 * cx), 9, 8][i]
        v = [-4, -6, round(12 * sy) - 1, round(9 * sy), -3, -4][i]
    if facing == -2 and (strike or cast) and i == 2:
        u = 11
        r = -1.79
    if facing == 2 and strike and i == 2:
        u = 3
    if cast and n == 2:
        if i == 1:
            u, v, r = 9, -7, -1.52
        if i in (2, 3):
            u = round(3 + (10 if i == 2 else 7) * cx)
            v = round(9 * sy) - 1
            r = yaw - (0 if i == 2 else 0.13)
            if vertical:
                u = 9
                r = yaw + 0.32 * sy
    if n in (4, 5, 9, 10, 12) and strike:
        r += [-0.16, -0.32, 0, 0.34, 0.26, 0][i]
        if n == 5:
            v += [-2, -2, 3, 3, 1, 0][i]
    if n == 6 and strike:
        r = yaw + (0.24 * sy if vertical else 0)
        u += [-2, -5, 2, 1, -2, 0][i]
    if n in (7, 11):
        r = yaw if cast else 0.17 + r * 0.24
        if cast:
            u = round(6 + cx * [3, 5, 9, 7, 5, 4][i])
            v = round(7 * sy) - 1
    if n == 3 and strike:
        u += [-2, -4, 3, 0, -3, 0][i]
        v += [4, 5, 0, -1, 0, 0][i]
    if n in (6, 9, 10, 12):
        u = min(u, 17 - x)
        v = min(v, -6 - y) if sin(r) > 0.85 else v
    return x + u, y + v, r


def arm(n):
    u, v, r = grip(n)
    l('242338', x + 5, y - 6, u, v, w=5)
    l('7684a5', x + 5, y - 7, u, v - 1, w=2)
    if not n:
        if cast and i in (1, 2, 3):
            tx, ty = u + round(5 * cx), v + round(5 * sy)
            o(teal, tx, ty, 2)
            l(ice, tx - 3, ty, tx + 3, ty)
            l(snow, tx, ty - 3, tx, ty + 3)
        return

    def at(dist, side=0):
        return round(u + dist * cos(r) - side * sin(r)), round(v + dist * sin(r) + side * cos(r))

    if n == 3:
        l('74234b', *at(-4), *at(9), w=3)
        p('22524e', *at(3, -3), *at(11, -2), *at(15, -4), *at(11, 1), *at(3, 3))
        l('96ff86', *at(3, 2), *at(11, 0), *at(15, -4))
        l('faffcc', *at(4, -2), *at(10, -2))
        l(gold, *at(3, -4), *at(4), *at(3, 4))
        o('a9ff3f', *at(-4), 1)
    elif n >= 4:
        tone = {
            4: 'ff7246',
            5: gold,
            6: ice,
            7: teal,
            8: 'ff551e',
            9: '98dfff',
            10: 'df86ff',
            11: 'ff4255',
            12: gold,
        }[n]
        length = {4: 16, 5: 15, 6: 24, 7: 4, 8: 13, 9: 24, 10: 20, 11: 13, 12: 21}[n]
        l('633040', *at(-5), *at(length), w=3)
        l('da9253', *at(-5, -1), *at(length, -1))
        o(gold, *at(-5), 1)
        if n in (7, 11):
            k = 0 if n == 7 else 9
            height = 14 if n == 7 else 10
            for sign in [-1, 1]:
                end = at(k - 5, height * sign)
                l(rust, *at(k), *at(k + 1, 6 * sign), *end, w=3)
                l(gold, *at(k + 1), *at(k + 2, 6 * sign), *end)
                l(ice, *end, *at(k - (10 if cast and i == 1 else 6)))
                o(tone, *end, 1)
            if cast and i <= 2:
                l(snow, *at(k - 8), *at(k + 7))
                p(tone, *at(k + 4, -2), *at(k + 8), *at(k + 4, 2))
        elif n == 8:
            for sign in (-1, 1):
                l(gold, *at(8), *at(12, sign * 4), *at(16, sign * 3))
            o('9c1729', *at(13), 3)
            o(tone, *at(14), 2)
            o('fff899', *at(14, -1), 1)
        elif n == 5:
            p(steel, *at(12, -7), *at(19, -7), *at(19, 7), *at(12, 7))
            for j in (-6, 5):
                l(gold, *at(12, j), *at(19, j), w=2)
                l(snow, *at(12, j - 1), *at(19, j - 1))
            l(ice, *at(19, -4), *at(19, 4))
        elif n == 10:
            p('5e478e', *at(17, -3), *at(22, -2), *at(20, 6), *at(12, 12), *at(16, 5))
            l(snow, *at(22, -2), *at(20, 6), *at(12, 12))
            l(tone, *at(17, 2), *at(16, 6), *at(12, 12))
        elif n in (4, 12):
            for sign in ([1, -1] if n == 4 else [1]):
                k = length - 3
                p(steel, *at(k - 3, sign * 8), *at(k), *at(k + 4), *at(k + 7, sign * 7), *at(k + 1, sign * 9))
                l(snow, *at(k - 3, sign * 8), *at(k + 1, sign * 9), *at(k + 7, sign * 7))
                l(tone, *at(k, sign * 6), *at(k + 5, sign * 5))
            if n == 12:
                p(gold, *at(16, -2), *at(26), *at(16, 2))
                l(snow, *at(17, -2), *at(26))
        else:
            start = 5 if n == 9 else 15
            width = 4 if n == 9 else 3
            p(steel, *at(start, -width), *at(20, -width + 1), *at(25), *at(19, width), *at(start, width))
            p('a6c9dc', *at(start, -width), *at(20, -width + 1), *at(25), *at(start))
            l(snow, *at(start, -width), *at(20, -width + 1), *at(25))
            l(tone, *at(start + 1, 1), *at(22, 1))
            l(gold, *at(start, -width - 1), *at(start, width + 1), w=2)
        o(tone, *at(length if n not in (9, 6, 7) else 5), 1)
    elif n == 1:
        length = 21 if strike else 18
        l('593347', *at(-4), *at(5), w=3)
        p(steel, *at(4, -2), *at(length - 4, -2), *at(length), *at(length - 3, 2), *at(4, 2))
        p('a8c5dc', *at(4, -1), *at(length - 3, -2), *at(length), *at(5, 1))
        l(snow, *at(5, -2), *at(length - 4, -2), *at(length))
        l(ice, *at(6, 1), *at(length))
        l(rust, *at(5, -4), *at(3), *at(5, 4), w=2)
        l(gold, *at(6, -4), *at(4), *at(6, 4))
        o(teal, *at(4), 1)
        o(gold, *at(-4), 1)
    else:
        l('773a2e', *at(-8), *at(15), w=3)
        l('e49651', *at(-8, -1), *at(13, -1))
        for m in [-7, 5, 10]:
            l(gold, *at(m, -1), *at(m, 1))
        for j in [-1, 1]:
            l(rust, *at(10), *at(14, j * 4), *at(18, j * 4), w=2)
            l(gold, *at(12), *at(14, j * 4), *at(18, j * 4))
        tx, ty = at(16)
        o('0b5259', tx, ty, 3)
        o(teal, tx, ty - 1, 2)
        o(ice, tx + 1, ty - 2, 1)
        o(snow, tx + 1, ty - 2, 0)
    if cast and n not in (7, 11) and i in (1, 2, 3):
        tx, ty = at(17)
        l(ice, tx - 5, ty, tx + 5, ty)
        l(snow, tx, ty - 5, tx, ty + 5)


def glove(n, u, v):
    o('623537', u, v, 2)
    l('e5a073', u - 1, v - 1, u + 1, v - 1)

    if n == 1:
        o('a42e24', u, v, 3)
        o('ed672b', u, v, 2)
        l(gold, u - 2, v - 2, u + 2, v - 2, w=2)
        l(snow, u - 2, v - 2, u, v - 2)
        l('7c2030', u - 1, v + 1, u - 1, v + 2)
        l(gold, u + 1, v, u + 1, v + 2)
    if n == 2:
        p('302944', u - 3, v - 3, u + 3, v - 4, u + 2, v + 2, u - 2, v + 2)
        l('9282bb', u - 3, v - 2, u + 3, v - 4)
        l('ca6eff', u, v - 2, u + 1, v - 1)
        for j in [-1, 1]:
            l(rim, u + j, v, u + j + 1, v + 3)


def free(n):
    u = x - 8 - round(2 * sin(a)) * run
    v = y
    if cast:
        u = x - 12
        v -= round(9 * sin(pi * t))
    l(steel, x - 6, y - 6, u, v, w=4)
    glove(n, u, v)


import sys
oaths='--oaths' in sys.argv
inlays='--inlay' in sys.argv or oaths
if inlays:
    from pathlib import Path
    exec(Path(__file__).with_name('inlay.py').read_text())
    if oaths:designs=[(n//24)*5+n%24%5 for n in range(120)]
silk='--silk' in sys.argv
if silk:
    from pathlib import Path
    exec(Path(__file__).with_name('vestments.py').read_text())
atlas = Image.new('RGBA', (1024, 8192 if silk or inlays else 2048))
tracks = {}
unique = {}
left = top = row = 0


def save(key, fn, *args):
    global d, left, top, row
    im = Image.new('RGBA', (96, 96))
    d = ImageDraw.Draw(im)
    fn(*args)
    if death:
        im = im.rotate(72 * t, center=(48, 72), translate=(0, -round(t * 12)))
        im = im.resize((96, round(96 * (1 - 0.46 * t))), 0)
        out = Image.new('RGBA', (96, 96))
        out.paste(im, (0, round(72 * 0.46 * t)))
        im = out
    alpha = im.getchannel('A')
    edge = Image.new('RGBA', im.size, '#' + ink)
    edge.putalpha(alpha.filter(ImageFilter.MaxFilter(3)))
    edge.paste(im, (0, 0), alpha)
    u, v, right, bottom = edge.getbbox()
    assert min(u, v, 96 - right, 96 - bottom) > 0, (key, pose, i, facing, edge.getbbox())
    crop = edge.crop(edge.getbbox())
    w, h = crop.size
    token = (w, h, crop.tobytes())
    if token not in unique:
        if left + w > 1024:
            left = 0
            top += row + 1
            row = 0
        assert top + h <= atlas.height
        atlas.paste(crop, (left, top))
        unique[token] = [left, top, w, h]
        left += w + 1
        row = max(row, h)
    tracks.setdefault(key, []).extend([*unique[token], u, v])


tips = []
extra = {k: [] for k in ('wand', 'crossbow', 'bow')}
for facing in range(-2, 3):
    yaw = facing * pi / 4
    cx, sy = cos(yaw), sin(yaw)
    back = facing < 0
    vertical = abs(facing) == 2
    for pose in range(8):
        idle, run, wind, strike, dash, hurt, death, cast = [pose == j for j in range(8)]
        for i in range(6):
            a = i * pi / 3
            t = i / 5
            x = 0
            y = -14 + round(sin(a))
            if run:
                x = round((3 + cos(2 * a)) * cx)
                y = -14 + [-1, 0, 2, -1, 0, 2][i]
            if strike or cast:
                x = round([-2, 0, 6, 6, 3, 1][i] * cx * (0.65 if cast else 1))
                y = -14 + [1, -1, 0, 1, 1, 0][i] + round(2 * sy * sin(pi * t))
            if dash:
                x = round([4, 7, 9, 8, 6, 3][i] * cx)
                y = -14 + [3, 5, 7, 6, 4, 2][i]
            if hurt:
                x = -round(4 * cx * sin(pi * t))
                y = -14 + round((2 - 3 * sy) * sin(pi * t))
            if death:
                y = -13
            if inlays:
                for num,design in enumerate(designs):
                    if 15<=design<20 and facing==-2 and pose==0 and i==0:save('hand'+str(num),inlay_hand,num,0,-10)
                    if design<25:save('i'+str(num),inlay,num)
                continue
            if silk:
                for n in range(len(dyes)):
                    save('train'+str(n),skin,n,False)
                    save('crest'+str(n),skin,n,True)
                continue
            if cast and i == 2:
                for key, n, length in [('wand', 8, 14), ('crossbow', 11, 17), ('bow', 7, 8)]:
                    u, v, r = grip(n)
                    extra[key].append([round(u + length * cos(r)), round(v + length * sin(r))])
                u, v, r = grip(2)
                tips.append([round(u + 16 * cos(r)), round(v + 16 * sin(r))])
            for n in range(3):
                save('cape' + str(n), cloak, n)
                save('body' + str(n), body, n)
                for frame in ('light', 'heavy'):
                    save(frame + str(n), build_body, n, frame)
            for role in range(6):
                save('origin' + str(role), mantle, role)
            for n in range(13):
                save('weapon' + str(n), arm, n)
                for g in range(3):
                    save('grip' + str(n) + str(g), glove, g, *grip(n)[:2])
            for n in range(3):
                save('boots' + str(n), legs, n)
                save('head' + str(n), head, n)
                save('free' + str(n), free, n)
print(len(unique), top + row)
prefix='public/oathwear' if oaths else 'public/inlay' if inlays else 'public/silk' if silk else 'public/wardrobe'
atlas.crop((0, 0, 1024, top + row)).save(prefix+'.png', optimize=True)
with open(prefix+'.json', 'w') as f:
    json.dump(tracks, f, separators=(',', ':'))

if silk or inlays: sys.exit(0)
with open('src/staffTips.ts', 'w') as f:
    f.write('// Generated by scripts/wardrobe.py at cast frame 2, relative to the foot pivot.\n')
    f.write('export const staffTips = ' + json.dumps(tips) + ' as const\n')
    f.write('export const extraTips = ' + json.dumps(extra) + ' as const\n')
