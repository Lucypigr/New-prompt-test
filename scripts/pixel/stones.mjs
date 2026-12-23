import {
  tile,
  poly as p,
  line as l,
  dot as d,
  oval as o,
  rect as r,
  ink as k,
  fire as f,
  ice as b,
  gold as g,
  jade as j,
  leaf as a,
  violet as v,
  ramp,
  spark,
  w,
} from './paint.mjs'
// A flame opal, with an off-axis table and refracted light in the pavilion.
tile(0, () => {
  p(f[1], 5, 18, 9, 10, 20, 2, 26, 12, 25, 23, 15, 29, 8, 26)
  p(f[3], 5, 18, 10, 10, 20, 2, 15, 14)
  p(f[5], 10, 10, 20, 2, 16, 10)
  p(f[2], 16, 10, 20, 2, 22, 12, 20, 18)
  p(f[4], 20, 3, 26, 12, 23, 18, 22, 10)
  p(f[3], 7, 18, 16, 10, 22, 13, 18, 23, 11, 24)
  p(f[2], 8, 19, 16, 11, 21, 13, 13, 18)
  p(f[4], 10, 21, 15, 17, 15, 20, 20, 15, 17, 22, 12, 23)
  p(f[5], 6, 18, 9, 21, 11, 25, 8, 23)
  p(f[2], 11, 25, 18, 23, 24, 19, 15, 28)
  p(f[4], 16, 28, 24, 20, 24, 23)
  l(f[5], 14, 17, 19, 12)
  l(f[6], 11, 22, 15, 21)
  l(f[4], 8, 26, 15, 29)
  l(w, 9, 14, 11, 10, 15, 7)
  spark(11, 11, w)
  d(w, 23, 11)
  d(f[6], 21, 24)
  d(f[5], 17, 15)
})
// Growth planes. Tips, shoulders, waist and foot are set independently for each prism.
export function shard(c, x, y, u, h, t) {
  const a = x - u,
    z = x + u,
    q = y + Math.floor(h * 0.29),
    e = y + h,
    b = e - Math.floor(h * 0.2),
    m = x + Math.round(u * 0.25)
  p(k, t, y - 1, z + 1, q, z, b, x, e + 1, a - 1, b, a - 1, q)
  p(c[1], t, y, z, q, z - 1, b, x, e, a, b, a, q)
  p(c[4], a, q, t, y, m, q + 1)
  p(c[2], t, y, m, q + 1, z, q)
  p(c[3], a, q, m, q + 1, x - 2, b, a, b - 2)
  p(c[5], a, q, t, y, a + 2, q + 1, a, b - 3)
  p(c[2], m, q + 1, z, q, z - 1, b, x, e)
  p(c[4], x, e - 1, m, b - 3, z - 1, q + 2, z - 2, b)
  p(c[3], a, b, x - 1, b - 3, x, e)
  l(c[5], m, q + 1, x - 1, b - 1)
  l(c[6], t, y, a + 1, q)
  d(w, m, q)
  d(c[5], z - 2, b)
  d(c[6], a + 1, q + 2)
}
tile(1, () => {
  shard(b, 8, 9, 5, 16, 3)
  shard(b, 22, 7, 5, 19, 27)
  shard(b, 15, 2, 7, 26, 17)
  shard(b, 9, 17, 4, 11, 6)
  shard(b, 20, 16, 4, 13, 22)
  spark(14, 8)
})
tile(2, () => {
  shard(g, 18, 2, 8, 20, 23)
  shard(g, 11, 14, 6, 15, 8)
  p(g[4], 16, 12, 23, 10, 16, 17, 12, 24, 11, 19)
  l(w, 22, 4, 15, 13, 20, 12, 11, 23)
  l(g[5], 24, 13, 21, 19, 17, 20)
  spark(14, 9)
})
const steel = ramp('141533 313065 3b569b 5d8ad2 84c5e3 c5f6ff ffffff')
const rose = ramp('320e2b 6b1444 a71b60 dc2877 ff5ba4 ffa6bd fff8ee')
const amber = ramp('38122a 732433 a73d27 e76725 ff9938 ffce63 fff4ba')
const lilac = ramp('20143f 422369 64449f 8460d4 b499ff dec8ff fffaff')
const mint = ramp('082039 125050 15815a 3cb96b 88ee86 c6ffac f0fff1')
// Lapidary cuts. Each inner table is offset from the centre of its girdle.
// Adjacent facets alternate between the reflected sky and the dark rear of the stone.
export function cut(c, outline, cx, cy, scale, phase = 0) {
  const pts = []
  for (let i = 0; i < outline.length; i += 2) pts.push(outline.slice(i, i + 2))
  const table = pts.map(([x, y]) => [Math.round(cx + (x - cx) * scale), Math.round(cy + (y - cy) * scale)])
  const n = pts.length
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n,
      A = pts[i],
      B = pts[j],
      U = table[i],
      V = table[j]
    const shade = (i + phase) % 4
    p(c[[4, 2, 3, 1][shade]], ...A, ...B, ...U)
    p(c[[2, 1, 4, 3][shade]], ...B, ...V, ...U)
    l(c[A[1] < 9 || A[0] < 8 ? 5 : 3], ...A, ...B)
  }
  const hx = cx - 2,
    hy = cy + 2
  for (let i = 0; i < n; i++) p(c[[2, 1, 2, 3, 4, 2][(i + phase) % 6]], ...table[i], ...table[(i + 1) % n], hx, hy)
  l(c[4], ...table.flat(), ...table[0])
  p(c[4], cx - 3, cy + 3, cx, cy, cx + 4, cy - 1, cx + 1, cy + 3)
  l(c[5], cx - 2, cy + 3, cx + 2, cy + 1)
  d(w, cx + 2, cy + 1)
  const [x, y] = table.reduce((a, b) => (a[0] + a[1] < b[0] + b[1] ? a : b))
  spark(x, y, w)
  l(c[5], x - 1, y + 2, x - 2, y + 4)
  d(c[6], cx + 4, cy + 5)
}
tile(3, () => {
  cut(steel, [4, 16, 10, 6, 21, 3, 27, 8, 28, 16, 22, 26, 11, 28, 4, 23], 16, 14, 0.61)
  l(b[5], 9, 23, 15, 24, 22, 20, 24, 14)
  l(w, 17, 23, 21, 21)
})
tile(4, () => {
  cut(a, [6, 18, 9, 11, 16, 2, 22, 11, 26, 21, 22, 27, 15, 29, 8, 26], 15, 19, 0.6)
  p(a[4], 11, 13, 16, 3, 14, 13)
  o(a[2], 19, 19, 2)
  d(a[5], 19, 18)
  d(w, 20, 23)
  d(a[6], 14, 15)
})
tile(5, () => {
  shard(amber, 22, 10, 6, 16, 26)
  shard(amber, 9, 9, 6, 16, 6)
  cut(amber, [6, 15, 12, 4, 21, 6, 25, 13, 21, 25, 14, 29, 8, 24], 15, 15, 0.61)
  l(g[6], 10, 11, 14, 10, 15, 13, 20, 15, 16, 16, 18, 21)
})
tile(6, () => {
  shard(j, 10, 8, 5, 16, 7)
  shard(j, 20, 2, 6, 20, 20)
  cut(j, [6, 16, 14, 8, 24, 15, 22, 22, 13, 29, 7, 25], 14, 18, 0.58)
  l(j[5], 11, 25, 14, 23, 18, 24, 21, 20)
  d(w, 19, 12)
})
tile(7, () => {
  shard(v, 16, 2, 9, 27, 20)
  p(v[1], 10, 12, 15, 16, 16, 26)
  p(v[4], 14, 25, 16, 16, 23, 9, 19, 20)
  l(v[6], 14, 24, 20, 12)
  spark(13, 10)
})
// Support stones: worked cuts and mineral inclusions, without symbols or mounts.
tile(8, () => cut(b, [3, 24, 5, 17, 14, 4, 18, 4, 28, 20, 28, 25, 22, 27, 8, 27], 15, 18, 0.6))
tile(9, () => cut(rose, [16, 2, 24, 9, 22, 22, 15, 29, 8, 21, 9, 8], 15, 14, 0.58, 2))
tile(10, () => {
  cut(steel, [3, 12, 10, 4, 19, 5, 21, 10, 16, 19, 7, 22], 11, 12, 0.57)
  cut(b, [11, 20, 19, 11, 26, 11, 29, 18, 24, 27, 16, 28], 20, 19, 0.55, 1)
})
tile(11, () => {
  shard(mint, 9, 4, 6, 22, 4)
  shard(mint, 19, 4, 7, 24, 26)
  l(mint[4], 12, 26, 17, 28, 22, 24)
})
const sun = ramp('35132b 802733 c25219 f99e1b ffda33 fff77e fffff2')
tile(12, () => cut(sun, [3, 14, 7, 7, 16, 3, 24, 6, 29, 14, 26, 23, 17, 28, 8, 25], 15, 14, 0.66))
tile(13, () => {
  cut(v, [3, 17, 8, 9, 19, 3, 25, 6, 28, 15, 23, 22, 12, 28, 5, 25], 14, 14, 0.57)
  l(v[5], 7, 21, 11, 23, 17, 20, 22, 14)
  l(v[4], 11, 26, 20, 21, 25, 14)
  d(w, 18, 20)
})
tile(14, () => {
  cut(b, [4, 12, 12, 4, 21, 4, 25, 8, 9, 25, 5, 22], 13, 12, 0.58)
  cut(f, [9, 25, 24, 8, 28, 13, 27, 20, 19, 28, 13, 28], 20, 20, 0.54)
  l(w, 7, 25, 23, 7)
})
tile(15, () => cut(rose, [4, 10, 10, 5, 23, 5, 28, 12, 16, 28, 3, 13], 16, 12, 0.56, 1))
tile(16, () => cut(j, [7, 6, 19, 3, 25, 7, 25, 22, 20, 27, 8, 28, 5, 24, 5, 10], 15, 14, 0.58, 2))
tile(17, () => {
  cut(sun, [4, 28, 7, 14, 16, 7, 27, 3, 23, 18, 15, 24], 16, 15, 0.53, 2)
  p(sun[4], 5, 27, 9, 16, 15, 16)
  l(w, 7, 25, 14, 16, 24, 6)
  spark(17, 12)
})
tile(18, () => {
  cut(f, [4, 11, 8, 5, 16, 8, 23, 4, 28, 12, 25, 21, 15, 28, 6, 21], 16, 16, 0.62, 2)
  l(f[2], 16, 9, 13, 16, 16, 18, 15, 24)
  d(f[6], 22, 12)
})
tile(19, () => {
  cut(amber, [3, 14, 10, 4, 20, 5, 27, 11, 28, 20, 20, 28, 10, 26, 4, 21], 14, 14, 0.51, 1)
  shard(f, 22, 13, 5, 13, 24)
  spark(15, 19, g[5])
})
