import core from './frontier.json'
import deeps from './deeps.json'
const regions = [...core, ...deeps]
import type { Room } from './world'
export const outlands = regions
export const land = (i: number) => regions[i - 8]
export const province = (i: number) => land(i)?.kin ?? i
export const layouts: Record<string, string> = {
  grove: '林間岔路',
  span: '橋帶',
  ward: '街區',
  maze: '曲廊',
  delta: '分流',
  ring: '環道',
}
const axes = [
  [0, -1],
  [1, 0],
  [0, 1],
  [-1, 0],
]
// IDs 0, 2, 3, 5, 7 and 8 retain their event contracts. Extra rooms use 9+.
// Grow only on the free frontier. Reserve two exterior cells for approach and throne.
export function expeditionRooms(rooms: Room[], index: number, rand: () => number) {
  const { layout } = land(index)
  const count = 10 + Math.floor(rand() * 5) + (layout === 'maze' ? 2 : 0)
  const order = [0, 1, 2, 3, 4, 5, 6, ...Array.from({ length: count - 9 }, (_, i) => 9 + i)]
  const used = new Map<string, Room>()
  const at = (x: number, y: number) => used.get(x + ',' + y)
  const connect = (p: Room, d: number, r: Room) => {
    p.exits[d] = r.id
    r.exits[d ^ 2] = p.id
  }
  const add = (id: number, x: number, y: number, p?: Room, d = 0) => {
    const room: Room = {
      id,
      x,
      y,
      group: Math.floor(rand() * 72),
      seen: false,
      cleared: false,
      chest: id !== 8 && (id === 2 || id === 5 || rand() < 0.32),
      props: [],
      items: [],
      exits: [-1, -1, -1, -1],
    }
    used.set(x + ',' + y, room)
    rooms[id] = room
    if (p) connect(p, d, room)
    return room
  }
  rooms.length = 0
  const primary = rand() < 0.5 ? 1 : 0
  let last = add(0, 0, 0)
  for (const id of order.slice(1)) {
    let best = -Infinity,
      choice!: { p: Room; d: number; x: number; y: number }
    for (const p of used.values())
      axes.forEach(([a, b], d) => {
        const x = p.x + a,
          y = p.y + b
        if (at(x, y) || Math.abs(x) > 5 || Math.abs(y) > 4) return
        const links = axes.filter(([u, v]) => at(x + u, y + v)).length
        const degree = p.exits.filter((j) => j >= 0).length
        const weight =
          layout === 'ward'
            ? links * 1.6 - Math.hypot(x, y) * 0.62
            : layout === 'maze'
              ? Number(p === last) * 5 - links * 0.8
              : layout === 'span'
                ? Number(d % 2 === primary) * 1.9 + Number(p === last) * 1.5
                : layout === 'ring'
                  ? Math.min(links, 2) * 1.3 - Math.abs(Math.hypot(x, y) - 2) * 0.85
                  : layout === 'delta'
                    ? Number(p.y === 0 && a !== 0) + Number(degree < 2) + Math.abs(y) * 0.18
                    : degree * 0.24
        const score = weight + rand() * 2
        if (score > best) {
          best = score
          choice = { p, d, x, y }
        }
      })
    last = add(id, choice.x, choice.y, choice.p, choice.d)
  }
  for (const r of used.values())
    axes.forEach(([dx, dy], d) => {
      const o = at(r.x + dx, r.y + dy)
      if (
        o &&
        o.id > r.id &&
        r.exits[d] < 0 &&
        rand() < (layout === 'maze' ? 0.08 : layout === 'ward' || layout === 'ring' ? 0.94 : 0.43)
      )
        connect(r, d, o)
    })
  // Choose a distant outward edge, not a room adjacent to the start.
  const frontier = [...used.values()]
    .flatMap((p) =>
      axes.flatMap(([a, b], d) => {
        if (at(p.x + a, p.y + b) || at(p.x + 2 * a, p.y + 2 * b)) return []
        return [{ p, d, a, b, score: Math.hypot(p.x, p.y) + rand() * 1.45 - Math.abs(p.y + 2 * b) * 0.19 }]
      }),
    )
    .sort((a, b) => b.score - a.score)
  const { p, d, a, b } = frontier[0],
    r = add(7, p.x + a, p.y + b, p, d)
  add(8, r.x + a, r.y + b, r, d)
  rooms[2].site = 'shrine'
  rooms[5].site = 'trial'
  const event = rooms[9 + Math.floor(rand() * (count - 9))]
  event.sanctum = true
  event.chest = false
}
export type Cut = { x: number; y: number; w: number; h: number }
// Quadrant banks never cross the altar or the four approach lanes.
export function carve(r: Room, index: number, rand: () => number) {
  if (r.id === 8) return
  const plan = land(index).layout
  const cuts: Cut[] = (r.cuts = [])
  const alt = r.group % 3
  for (const side of [-1, 1])
    for (const row of [-1, 1]) {
      const place = (offset: number, w: number, h: number, edge = true) => {
        // Alternate broken banks with tapered crossing lanes while protecting the altar and exits.
        if (index >= 30) {
          const theme = Math.floor((index - 30) / 7),
            site = (index - 30) % 7
          if (
            (theme === 2 || theme === 3 || theme === 8) &&
            side * row === 1 &&
            r.group % 3 === 1 &&
            row === 1
          )
            return
          offset += ((theme * 5 + site * 3 + (side + row) * 2 + 16) % 5) * 4
          w -= ((theme + site + row + 2) % 4) * 3
          if (edge) h -= ((theme * 2 + site + (side === 1 ? 3 : 0)) % 6) * 4
        }
        const x = 312 + side * offset - (side < 0 ? w : 0)
        const y = edge ? (row < 0 ? 95 : 316 - h) : 194 + row * 55 - h / 2
        cuts.push({ x, y, w, h })
      }
      if (plan === 'span') place(62 + alt * 12, 74, 54 + Math.floor(rand() * 19))
      if (plan === 'ward') place(65 + alt * 19, 68, 30, false)
      if (plan === 'delta' && side * row !== (alt === 0 ? -1 : 1)) place(38, 145, 68)
      if (plan === 'maze') place(63 + Math.floor(rand() * 66), 26, 58 + (row === side ? 15 : 0))
      if (plan === 'ring' && rand() > 0.15) place(53, 56 + 10 * alt, 28, false)
      if (plan === 'grove' && rand() > 0.4) place(110 + alt * 14, 48, 37)
    }
}
export const obstructed = (r: Room, x: number, y: number, pad: number) => {
  if (r.cuts)
    for (const t of r.cuts)
      if (x > t.x - pad && x < t.x + t.w + pad && y > t.y - pad && y < t.y + t.h + pad) return true
  return false
}
// A single flood field per target tile shared by blocked hostiles, independent of frame rate.
export function navigation(valid: (x: number, y: number) => boolean) {
  const W = 49,
    H = 21,
    M = W * H
  const nodes = new Int16Array(M),
    queue = new Int16Array(M)
  const x = (j: number) => 72 + (j % W) * 10,
    y = (j: number) => 104 + Math.floor(j / W) * 10
  const cell = (a: number, b: number) =>
    Math.max(0, Math.min(W - 1, Math.round((a - 72) / 10))) +
    W * Math.max(0, Math.min(H - 1, Math.round((b - 104) / 10)))
  for (let j = 0; j < M; j++) if (!valid(x(j), y(j))) nodes[j] = -1
  let target = -1
  const steps = [1, -1, W, -W]
  function update(root: number) {
    target = root
    let start = root,
      dist = Infinity
    for (let j = 0; j < M; j++)
      if (nodes[j] >= 0) {
        nodes[j] = 0
        const d = (x(j) - x(root)) ** 2 + (y(j) - y(root)) ** 2
        if (d < dist) {
          start = j
          dist = d
        }
      }
    queue[0] = start
    nodes[start] = 1
    let tail = 1
    for (let i = 0; i < tail; i++) {
      const u = queue[i]
      for (const delta of steps) {
        const v = u + delta
        if (nodes[v] === 0 && Math.abs(x(v) - x(u)) <= 10) {
          nodes[v] = nodes[u] + 1
          queue[tail++] = v
        }
      }
    }
  }
  return (a: number, b: number, hx: number, hy: number) => {
    const t = cell(hx, hy)
    if (target !== t) update(t)
    const j = cell(a, b)
    let next = -1,
      best = Infinity
    for (let dy = -1; dy <= 1; dy++)
      for (let dx = -1; dx <= 1; dx++) {
        const v = j + dy * W + dx
        if (!(nodes[v] > 0) || Math.abs(x(v) - a) > 16 || Math.abs(y(v) - b) > 16) continue
        const cost = nodes[v] * 21 + Math.hypot(x(v) - a, y(v) - b)
        if (cost < best && valid((x(v) + a) / 2, (y(v) + b) / 2)) {
          next = v
          best = cost
        }
      }
    return next < 0 ? Math.atan2(hy - b, hx - a) : Math.atan2(y(next) - b, x(next) - a)
  }
}
// Same bearing for the wind-up marks and the live projectile.
export function salvo(i: number, j: number, count: number, step: number) {
  const z = land(i)
  const turn = 2 * Math.PI,
    a = (turn * j) / count,
    t = j / (count - 1) - 0.5
  if (!z) return a
  switch (z.pattern) {
    case 'bough':
      return t * 2.56 + Math.sin(t * 12) * 0.14
    case 'cross':
      return ((j % 4) * Math.PI) / 2 + (Math.floor(j / 4) - (count / 4 - 1) / 2) * 0.21
    case 'broadside':
      return (j % 2) * Math.PI + (Math.floor(j / 2) - (count / 2 - 1) / 2) * 0.31
    case 'trident':
      return ((j % 3) - 1) * 0.99 + (Math.floor(j / 3) - count / 6) * 0.13
    case 'tongs':
      return (j % 2 ? 1 : -1) * (0.33 + (j / count) * 1.1)
    case 'wings':
      return (j % 2 ? 1 : -1) * (0.65 + (j / count) * 1.76)
    case 'halo':
      return t * 5 + step * 1.31
    case 'mirror':
      return (j % 2 ? 1 : -1) * (0.24 + Math.floor(j / 2) * 0.46 + step * 0.14)
    case 'sting':
      return t * 1.43
    case 'bloom':
      return ((j % 5) * turn) / 5 + Math.floor(j / 5) * 0.17
    case 'orbit':
      return a + step * 0.65 + Math.sin(3 * a) * 0.15
    case 'cannon':
      return (step % 2 ? -1 : 1) * (t * 2 + 1.04)
    case 'pinwheel':
      return a + Math.sin(a * 4) * 0.22 + step * 0.55
    case 'tail':
      return j % 3 === 0 ? t * 0.48 : t * 3.8
    case 'hands':
      return j % 2 ? (step * Math.PI) / 6 + t * 1.1 : (step * Math.PI) / 2 + t * 1.74
    case 'scythe':
      return t * Math.PI + (step % 2 ? 0.4 : -0.4)
    case 'prism':
      return ((j % 6) * turn) / 6 + Math.floor(j / 6) * 0.25 + step * 0.23
    case 'web':
      return ((j % 8) * turn) / 8 + Math.floor(j / 8) * 0.13
    case 'bolt':
      return t * 3.7 + (j % 2 ? 0.53 : -0.53)
    case 'horns':
      return t * 2 + (j % 2 ? 0.54 : -0.54)
    case 'feather':
      return ((j % 3) - 1) * 1.63 + Math.floor(j / 3) * 0.27 - 0.48
    case 'void':
      return t * 4.87 + step * 0.97 + 0.23 * Math.sin(3 * a)
    default:
      return a + step * 0.21
  }
}
