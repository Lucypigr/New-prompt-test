import data from './campaign.json'
import { land, carve, obstructed } from './frontier'
import { realm } from './realms'
import type { Room } from './world'

export const offsets = [0, 5, 11, 18, 26]
export const road = data.map((entry, index) => {
  const chapter = offsets.findIndex((n) => n > index)
  const step = index - offsets[chapter - 1]
  const final = index + 1 === offsets[chapter]
  const target = entry.task === 'sweep' ? 0 : chapter >= 3 ? 3 : 2
  const need = Math.ceil((entry.size - 1) * (target ? 0.45 : 0.59))
  const objective = entry.task === 'hunt' ? '殲滅' : entry.task === 'watch' ? '守住' : '收集'
  const mission = target ? objective + entry.mark + ' ×' + target + ' · ' : ''
  const level = [
    1, 5, 8, 10, 12, 14, 16, 17, 19, 20, 21, 23, 24, 26, 27, 28, 29, 30, 32, 33, 34, 35, 36, 37, 38, 39,
  ][index]
  const species = land(entry.family)
  return {
    ...entry,
    index,
    chapter,
    step,
    // Raise the bottom of the existing 0..3 item roll without exceeding the chapter ceiling.
    minimumRoll: Math.floor((2 * step) / (offsets[chapter] - offsets[chapter - 1] - 1)),
    final,
    level,
    need,
    target,
    objective,
    mission,
    tip: final ? realm(chapter).tip : species.tip,
    intro: entry.name + ' · ' + mission + '淨化 ' + need + ' 室',
    pack: species.pack,
    hue: species.colors[3],
    foes: species.foes,
  }
})
export type Stage = (typeof road)[number]
export function destination(depth: number, wins: number) {
  return depth > 4 ? -1 : Math.min(offsets[depth] - 1, Math.max(offsets[depth - 1], wins))
}
export function remaining(rooms: Room[]) {
  let count = 0
  for (const r of rooms) if (r.beacon && !r.secured) count++
  return count
}
export const progress = (s: Stage, rooms: Room[]) =>
  s.target ? s.mark + ' ' + (s.target - remaining(rooms)) + '/' + s.target + ' · ' : ''

// Frontier expansion on a grid. ID 8 stays a leaf so the existing boss, loot and
// replay code always sees the same sentinel, even when ordinary room IDs exceed 8.
const directions = [
  [0, -1],
  [1, 0],
  [0, 1],
  [-1, 0],
]
export function expedition(s: Stage, random: () => number) {
  const rooms: Room[] = []
  const turn = Math.floor(random() * 4)
  const at = (x: number, y: number) => rooms.find((r) => r?.x === x && r.y === y)
  function add(id: number, x: number, y: number, parent?: Room) {
    const r: Room = {
      id,
      x,
      y,
      exits: [-1, -1, -1, -1],
      props: [],
      items: [],
      cleared: false,
      seen: false,
      region: s.family,
      artwork: s.key,
      chest: id !== 8 && (id === 2 || id === 5 || random() < 0.23),
      group: Math.floor(random() * 6),
    }
    directions.forEach(([dx, dy], d) => {
      const near = at(x + dx, y + dy)
      if (
        !near ||
        (near !== parent &&
          (id === 8 || random() > (s.graph === 'loop' ? 1 : s.graph === 'fork' ? 0.18 : 0.68)))
      )
        return
      r.exits[d] = near.id
      near.exits[(d + 2) % 4] = id
    })
    rooms[id] = r
  }
  add(0, 0, 0)
  for (let n = 1; n < s.size; n++) {
    const boss = n === s.size - 1
    const choices = rooms.flatMap((r) =>
      directions.flatMap(([dx, dy], d) => {
        const x = r.x + dx,
          y = r.y + dy
        if (at(x, y)) return []
        const u = turn % 2 ? y : x,
          v = turn % 2 ? x : y,
          dist = Math.abs(x) + Math.abs(y)
        const neighbors = directions.filter(([a, b]) => at(x + a, y + b)).length
        const straight = r.exits[(d + 2) % 4] >= 0
        const shape =
          s.graph === 'pier'
            ? Math.abs(u) * 0.85 - Math.abs(v) * 0.5
            : s.graph === 'loop'
              ? neighbors * 1.7 - dist * 0.25
              : s.graph === 'delta'
                ? (straight ? -0.9 : 0.65) + Math.abs(u) * 0.32
                : s.graph === 'grove'
                  ? -dist * 0.36
                  : s.graph === 'fork'
                    ? (straight ? 1 : 0) - neighbors * 0.45
                    : (Math.abs(v) <= 1 ? 1.3 : 0) + (u === 0 ? 1 : 0)
        const score = random() * 3 + (boss ? dist * 1.6 - neighbors : shape) - Math.max(0, dist - 5) * 2
        return [{ x, y, r, score }]
      }),
    )
    const pick = choices.sort((a, b) => b.score - a.score)[0]
    add(boss ? 8 : n >= 8 ? n + 1 : n, pick.x, pick.y, pick.r)
  }
  rooms[2].site = 'shrine'
  rooms[5].site = 'trial'
  const candidates = rooms.filter((r) => ![0, 2, 3, 5, 8].includes(r.id))
  const anchors = [rooms[0]]
  for (let j = 0; j < s.target; j++) {
    const ranked = candidates.map((r) => ({
      r,
      score: random() * 1.5 + Math.min(...anchors.map((a) => Math.abs(a.x - r.x) + Math.abs(a.y - r.y))),
    }))
    const r = ranked.sort((a, b) => b.score - a.score)[0].r
    candidates.splice(candidates.indexOf(r), 1)
    anchors.push(r)
    r.beacon = true
  }
  for (const r of rooms) {
    if (r.id === 8) continue
    if (r.id !== 0 || s.index > 0) {
      // The region's banks alternate with open courts and asymmetric causeways.
      if (r.group !== 0) carve(r, s.family, random)
      if (r.group === 4 && r.cuts) r.cuts = r.cuts.filter((t) => t.x < 312 === t.y < 194)
      if (r.group === 5 || (r.beacon && s.task === 'watch')) {
        r.cuts = [
          { x: 149, y: 105, w: 63, h: 48 },
          { x: 412, y: 243, w: 63, h: 48 },
        ]
        if (s.index % 2) for (const cut of r.cuts) cut.x = 624 - cut.x - cut.w
      }
    }
    for (let j = 0; j < 32 && r.props.length < 2 + (r.group % 4); j++) {
      const x = 312 + (random() < 0.5 ? 1 : -1) * Math.round(63 + random() * 147)
      const y = 194 + (random() < 0.5 ? 1 : -1) * Math.round(45 + random() * 37)
      if (!obstructed(r, x, y, 28) && !r.props.some((p) => Math.hypot(x - p.x, y - p.y) < 54))
        r.props.push({ x, y, k: Math.floor(random() * 3), r: 11, size: 45 })
    }
  }
  const risks = rooms.map((r) =>
    r.beacon ? (s.task === 'hunt' ? 1 : 0) : [0, 3, 8].includes(r.id) || r.site ? 0 : random() < 0.5 ? 1 : 2,
  )
  return { rooms, risks }
}
export function nextExit(rooms: Room[], current: Room, ready: boolean, seek: boolean, site?: Room['site']) {
  const queue = [{ n: current.id, d: -1 }],
    seen = new Set([current.id])
  for (const { n, d } of queue) {
    const r = rooms[n]
    if (site ? r.site === site : ready ? n === 8 : seek ? r.beacon && !r.secured : !r.cleared && n !== 8)
      return d
    r.exits.forEach((a, i) => {
      if (a >= 0 && !seen.has(a) && (a !== 8 || ready)) {
        seen.add(a)
        queue.push({ n: a, d: d < 0 ? i : d })
      }
    })
  }
  return -1
}
