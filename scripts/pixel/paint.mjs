// Original 32px pixel drawings. All strokes land on integer coordinates, with binary alpha.
import { deflateSync, crc32 } from 'node:zlib'
import { writeFileSync } from 'node:fs'
export const tiles = []
export const ramp = (s) => s.split(' ').map((n) => Number.parseInt(n + 'ff', 16))
export const [ink, w] = ramp('080817 fffbe4')
export const metal = ramp('151327 27263f 414361 606c89 889db2 bdd6dc f2ffef')
export const gold = ramp('27152a 5d2e33 974833 c47838 e9aa49 ffdf86 fff8d0')
export const fire = ramp('340f2e 751333 c71f32 f84c21 ff9229 ffd453 fff7bf')
export const ice = ramp('101839 182d73 1956ae 268fd3 37d8f0 9dfaff f2ffff')
export const jade = ramp('0b1b31 103955 11626a 119782 3bdeb0 9affcd edfff6')
export const violet = ramp('241039 471b74 7d35b0 b751eb df82ff ffbffc fffbff')
export const leaf = ramp('101f24 154233 25753e 5ca82c a5e731 e6ff7a feffdd')
let a,
  mirror = false
export function tile(n, f, edge = true) {
  a = new Array(1024).fill(0)
  f()
  if (edge) {
    const before = a.slice()
    before.forEach((c, i) => {
      if (c)
        for (const d of [-1, 1, -32, 32])
          if (a[i + d] === 0 && Math.abs(((i + d) % 32) - (i % 32)) < 2) a[i + d] = ink
    })
  }
  for (let i = 0; i < 1024; i++) if (i < 32 || i >= 992 || i % 32 === 0 || i % 32 === 31) a[i] = 0
  if (tiles[n]) throw Error('duplicate ' + n)
  tiles[n] = a
}
export function both(f) {
  f()
  mirror = true
  f()
  mirror = false
}
export function dot(c, x, y) {
  x = Math.round(x)
  y = Math.round(y)
  if (x >= 0 && x < 32 && y >= 0 && y < 32) a[y * 32 + (mirror ? 31 - x : x)] = c
}
export function rect(c, x, y, b, h) {
  for (let i = x; i < x + b; i++) for (let j = y; j < y + h; j++) dot(c, i, j)
}
export function line(c, ...p) {
  for (let i = 2; i < p.length; i += 2) {
    const x = p[i - 2],
      y = p[i - 1],
      u = p[i] - x,
      v = p[i + 1] - y,
      n = Math.max(1, Math.abs(u), Math.abs(v))
    for (let j = 0; j <= n; j++) dot(c, x + (j * u) / n, y + (j * v) / n)
  }
}
export function poly(c, ...p) {
  for (let y = 0; y < 32; y++) {
    const xs = []
    for (let i = 0; i < p.length; i += 2) {
      const j = (i + 2) % p.length
      if (p[i + 1] > y !== p[j + 1] > y) xs.push(p[i] + ((p[j] - p[i]) * (y - p[i + 1])) / (p[j + 1] - p[i + 1]))
    }
    xs.sort((a, b) => a - b)
    for (let i = 0; i < xs.length; i += 2) for (let x = Math.ceil(xs[i]); x <= xs[i + 1]; x++) dot(c, x, y)
  }
  line(c, ...p, p[0], p[1])
}
export function oval(c, cx, cy, rx, ry = rx) {
  for (let y = -ry; y <= ry; y++)
    for (let x = -rx; x <= rx; x++)
      if (x * x * ry * ry + y * y * rx * rx <= rx * rx * ry * ry) dot(c, cx + x, cy + y)
}
export function spark(x, y, c = w, r = 2) {
  line(c, x - r, y, x + r, y)
  line(c, x, y - r, x, y + r)
  dot(w, x, y)
}
export function stud(x, y, p = jade) {
  oval(ink, x, y, 3)
  oval(p[2], x, y, 2)
  rect(p[4], x - 1, y - 1, 2, 2)
  dot(p[6], x - 1, y - 1)
  dot(p[5], x + 1, y + 1)
}
export function save(path) {
  const word = (n) => {
    const b = Buffer.alloc(4)
    b.writeUInt32BE(n)
    return b
  }
  const chunk = (id, b) => {
    const t = Buffer.concat([Buffer.from(id), b])
    return Buffer.concat([word(b.length), t, word(crc32(t))])
  }
  const stride = 512 * 4 + 1,
    data = Buffer.alloc(512 * stride)
  tiles.forEach((t, n) =>
    t.forEach((pixel, i) =>
      data.writeUInt32BE(pixel, (32 * (n >> 4) + (i >> 5)) * stride + 1 + 4 * (32 * (n % 16) + (i % 32))),
    ),
  )
  writeFileSync(
    path,
    Buffer.concat([
      Buffer.from('89504e470d0a1a0a', 'hex'),
      chunk('IHDR', Buffer.from([0, 0, 2, 0, 0, 0, 2, 0, 8, 6, 0, 0, 0])),
      chunk('IDAT', deflateSync(data, { level: 9 })),
      chunk('IEND', Buffer.alloc(0)),
    ]),
  )
}
