import { obstructed, type Cut } from './frontier'
import { quality, dressRoom, loadFloors, shadeBase, floorDetail } from './radiance'
import { floorArt, weather } from './riftArt'
import { regions } from './rifts'
import { realm, type Site } from './realms'
import { decorate } from './decor'
import type { Item } from './gear'
export const W = 624,
  H = 416,
  cx = 312,
  cy = 194
export const dirs = [
  [0, -1],
  [1, 0],
  [0, 1],
  [-1, 0],
]
export const doors = [
  [312, 79],
  [579, 194],
  [312, 344],
  [45, 194],
]
export const titles = [
  '緘默迴廊',
  '守望者墓室',
  '潮汐聖壇',
  '破碎詩班席',
  '寂水祭廳',
  '遺骨長廊',
  '灰燼書庫',
  '無聲禮拜堂',
  '沉淵王座',
]
export const rarity = ['#dfdace', '#6cdbff', '#ffdc70', '#ffa467']
export type Drop = { x: number; y: number; item: Item }
export type Prop = { x: number; y: number; k: number; size: number; r: number }
export type Room = {
  artwork?: string
  beacon?: boolean
  secured?: boolean
  cuts?: Cut[]
  sanctum?: boolean
  region?: number
  x: number
  y: number
  exits: number[]
  props: Prop[]
  items: Drop[]
  cleared: boolean
  chest: boolean
  seen: boolean
  id: number
  site?: Site
  trial?: boolean
  group: number
}
export function dungeon(seed: number) {
  function random() {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    return seed / 4294967296
  }
  const rooms: Room[] = []
  for (let id = 0; id <= 8; id++) {
    let x = 0,
      y = 0,
      parent = 0,
      d = 0
    if (id) {
      do {
        parent = id === 8 ? 7 : id < 4 ? id - 1 : Math.floor(random() * id)
        d = Math.floor(random() * 4)
        x = rooms[parent].x + dirs[d][0]
        y = rooms[parent].y + dirs[d][1]
      } while (
        rooms.some((a) => a.x === x && a.y === y) ||
        (id === 7 && dirs.every(([a, b]) => rooms.some((r) => r.x === x + a && r.y === y + b)))
      )
    }
    const room: Room = {
      x,
      y,
      id,
      items: [],
      seen: false,
      exits: [-1, -1, -1, -1],
      props: [],
      cleared: false,
      chest: id !== 8 && (id === 2 || id === 5 || random() < 0.33),
      group: Math.floor(random() * 6),
    }
    if (id) {
      room.exits[(d + 2) % 4] = parent
      rooms[parent].exits[d] = id
    }
    for (let i = 0; i < 4; i++) {
      const x = (i % 2 ? 1 : -1) * (88 + random() * 67) + cx,
        y = cy + (i < 2 ? -1 : 1) * (49 + random() * 25)
      const k = [1, 2, 3, 0, 11][Math.floor(random() * 5)]
      if (id !== 8 && random() < 0.78)
        room.props.push({ x, y, k, size: k === 0 ? 67 : k === 2 ? 38 : 49, r: 11 })
      room.props.push({
        x: Math.round(97 + random() * 430),
        y: i < 2 ? 113 : 305,
        k: random() < 0.5 ? 6 : 7,
        size: 14 + random() * 11,
        r: 0,
      })
    }
    rooms.push(room)
  }
  rooms[2].site = 'shrine'
  rooms[5].site = 'trial'
  // Keep the throne a dead end. Adjacent branches can reconnect without backtracking.
  for (const r of rooms.slice(0, 8))
    for (const d of [1, 2]) {
      if (r.exits[d] >= 0) continue
      const other = rooms.find((o) => o.id !== 8 && o.x === r.x + dirs[d][0] && o.y === r.y + dirs[d][1])
      if (other) {
        r.exits[d] = other.id
        other.exits[(d + 2) % 4] = r.id
      }
    }
  return rooms
}
export function walk(room: Room, x: number, y: number, r: number, locked: boolean) {
  if (room.cuts && obstructed(room, x, y, r)) return false
  for (const p of room.props) {
    if (!p.r) continue
    const dx = p.x - x,
      reach = p.r + r
    if (Math.abs(dx) >= reach) continue
    const dy = p.y - y
    if (dx * dx + dy * dy < reach * reach) return false
  }
  if (x > 64 + r && x < 558 - r && y > 96 + r && y < 315 - r) return true
  if (locked) return false
  const d = x <= 64 + r ? 3 : x >= 558 - r ? 1 : y <= 96 + r ? 0 : 2
  return (
    room.exits[d] >= 0 &&
    (d % 2
      ? Math.abs(y - cy) < 17 - r * 0.4 && x > 9 && x < W - 9
      : Math.abs(x - cx) < 21 - r * 0.4 && y > 48 && y < 400)
  )
}
const image = (name: string) => {
  let im = new Image()
  im.src = './' + name + '.png'
  return im
}
const bossImg = image('throne'),
  roomImg = image('chapel'),
  props = image('props')
const buffer = (w: number, h: number) => {
  const b = document.createElement('canvas')
  b.width = w
  b.height = h
  return b
}
export const ready = Promise.all([loadFloors(), bossImg.decode(), roomImg.decode(), props.decode()])
// Keep only the current room's static art, at the current render scale. Lights remain animated.
let floor: HTMLCanvasElement | undefined
// Reuse the filtered masonry across rooms. Props, occlusion and exit state stay room-local.
let stone: HTMLCanvasElement | undefined
let stoneHue = -1
let cachedRoom: Room | undefined,
  cachedDepth = -1
function underlay(c: CanvasRenderingContext2D, room: Room, depth: number, camp: boolean) {
  const key = (camp ? 0 : depth) * 2 + Number(!!quality)
  const scale = c.getTransform().a
  const width = Math.min(roomImg.naturalWidth, Math.round(W * scale))
  if (!floor || cachedRoom !== room || cachedDepth !== key || floor.width !== width) {
    // Reuse the backing store across orientation changes. WebKit can defer GC
    // of detached, full-resolution canvases until long after a rotation.
    if (!floor) floor = buffer(width, Math.round((width * H) / W))
    else if (floor.width !== width) {
      floor.width = 1
      floor.height = Math.round((width * H) / W)
      floor.width = width
    }
    const g = floor.getContext('2d', { alpha: false })!
    g.save()
    const hue = camp || room.id === 8 ? 0 : [0, -58, 162, 52][(depth - 1) % 4]
    const reuse = quality && room.region === undefined && room.id !== 8 && !camp
    if (reuse) {
      if (!stone || stone.width !== floor.width || stoneHue !== hue) {
        if (!stone) stone = buffer(floor.width, floor.height)
        else if (stone.width !== floor.width) {
          stone.width = 1
          stone.height = floor.height
          stone.width = floor.width
        }
        const base = stone.getContext('2d', { alpha: false })!
        base.save()
        if (hue) base.filter = 'hue-rotate(' + hue + 'deg) saturate(.79)'
        base.drawImage(roomImg, 0, 0, stone.width, stone.height)
        base.restore()
        base.save()
        base.scale(stone.width / W, stone.height / H)
        base.imageSmoothingEnabled = false
        floorDetail(base, room)
        base.restore()
        stoneHue = hue
      }
      g.drawImage(stone, 0, 0)
    } else {
      if ((!quality || camp) && stone) {
        stone.width = 1
        stone = undefined
      }
      if (hue) g.filter = 'hue-rotate(' + hue + 'deg) saturate(.79)'
      g.drawImage(room.id === 8 ? bossImg : roomImg, 0, 0, floor.width, floor.height)
    }
    g.restore()
    g.save()
    g.scale(floor.width / W, floor.height / H)
    g.imageSmoothingEnabled = false
    if (room.region !== undefined) floorArt(g, room)
    else {
      if (!reuse) floorDetail(g, room)
      shadeBase(g, room, depth)
      decorate(g, camp ? -1 : room.id, depth)
      g.imageSmoothingEnabled = true
      for (const p of room.props) prop(g, p.k, p.x, p.y, p.size)
    }
    dressRoom(g, room, depth)
    g.restore()
    cachedRoom = room
    cachedDepth = key
  }
  // Copy at 1:1 whenever possible. Round only to backing pixels, not game units.
  const m = c.getTransform()
  if (width === Math.round(W * m.a) && floor.height === Math.round(H * m.d)) {
    c.save()
    c.resetTransform()
    c.drawImage(floor, Math.round(m.e), Math.round(m.f))
    c.restore()
  } else {
    c.imageSmoothingEnabled = true
    c.drawImage(floor, 0, 0, W, H)
    c.imageSmoothingEnabled = false
  }
}
const glows = new Map<string, HTMLCanvasElement>()
export function glow(
  c: CanvasRenderingContext2D,
  x: number,
  y: number,
  r: number,
  col: string,
  alpha: number,
) {
  let b = glows.get(col)
  if (!b) {
    b = buffer(128, 128)
    const g = b.getContext('2d')!,
      f = g.createRadialGradient(64, 64, 0, 64, 64, 64)
    f.addColorStop(0, col)
    f.addColorStop(0.42, col + '60')
    f.addColorStop(1, col + '00')
    g.fillStyle = f
    g.fillRect(0, 0, 128, 128)
    glows.set(col, b)
  }
  c.save()
  c.globalCompositeOperation = 'lighter'
  c.globalAlpha = alpha
  c.drawImage(b, x - r, y - r, r * 2, r * 2)
  c.restore()
}
export function shadow(c: CanvasRenderingContext2D, x: number, y: number, r: number) {
  c.fillStyle = '#02041490'
  c.beginPath()
  c.ellipse(x, y, r, r * 0.38, 0, 0, 7)
  c.fill()
}
export function prop(c: CanvasRenderingContext2D, k: number, x: number, y: number, size: number) {
  const top = [0, 376, 695],
    bottom = [367, 686, 1070],
    j = Math.floor(k / 4)
  shadow(c, x, y - 2, size * 0.33)
  c.drawImage(
    props,
    (k % 4) * 362,
    top[j],
    362,
    bottom[j] - top[j],
    Math.round(x - size / 2),
    Math.round(y - size),
    Math.round(size),
    Math.round(size),
  )
}
export function label(
  c: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  color: string,
  size = 10,
) {
  c.save()
  c.font = 'bold ' + size + 'px serif'
  c.textAlign = 'center'
  c.lineJoin = 'round'
  c.lineWidth = 3
  c.strokeStyle = '#040718'
  c.strokeText(text, Math.round(x), Math.round(y))
  c.fillStyle = color
  c.fillText(text, Math.round(x), Math.round(y))
  c.restore()
}
export function scenery(
  c: CanvasRenderingContext2D,
  room: Room,
  t: number,
  depth: number,
  locked: boolean,
  camp: boolean,
) {
  underlay(c, room, depth, camp)
  if (!camp && room.region === undefined) {
    if (depth % 4 === 2)
      for (let j = 0; j < 15; j++) {
        const v = (j * 0.23 + t * 0.55) % 1
        c.strokeStyle = 'rgba(153,252,204,' + 0.45 * (1 - v) + ')'
        c.beginPath()
        c.ellipse(
          (j % 2 ? 464 : 137) + Math.sin(j * 45) * 63,
          j % 4 < 2 ? 128 : 267,
          12 * v,
          5 * v,
          0,
          0,
          Math.PI * 2,
        )
        c.stroke()
      }
    if (depth % 4 === 3)
      for (const x of [106, 212, 412, 518])
        for (const y of [105, 300]) {
          glow(c, x, y, 46, '#fb420e', 0.33 + 0.07 * Math.sin(x + y + t * 6))
          for (let i = 0; i < 6; i++) {
            const v = (i / 6 + t * 0.67 + x * 0.15) % 1
            c.fillStyle = i % 2 ? '#ffec80' : '#ff792a'
            c.fillRect(x + Math.sin(i * 3 + t + x) * 10, y - v * 37, 1, 2)
          }
        }
    if (depth % 4 === 0)
      for (let j = 0; j < 8; j++) {
        const a = t * 0.15 + (Math.PI * j) / 4,
          x = 312 + Math.cos(a) * 117,
          y = 194 + Math.sin(a) * 79
        glow(c, x, y, 19, '#994dff', 0.42)
        c.fillStyle = '#ffe3b7'
        c.fillRect(x - 3, y, 7, 1)
        c.fillRect(x, y - 3, 1, 7)
      }
  }
  if (room.region === 9 && !room.artwork) {
    for (const x of [67, 259, 365, 557]) glow(c, x, 68, 31, '#ff5318', 0.29 + 0.08 * Math.sin(t * 6 + x))
    for (const cut of room.cuts || []) {
      for (let j = 0; j < 6; j++) {
        const phase = (j * 0.37 + t * 0.49 + cut.x * 0.17) % 1
        const x = cut.x + 15 + ((j * 17) % 46) + Math.sin(t * 3 + j) * 3
        const y = cut.y + cut.h * 0.75 - phase * 54
        c.fillStyle = phase < 0.35 ? '#ffcf71' : phase < 0.7 ? '#ff8436' : '#e94c2499'
        c.fillRect(Math.round(x), Math.round(y), 1, phase < 0.6 ? 2 : 1)
      }
    }
  }
  if (room.region !== undefined) weather(c, room.region, t)
  else
    for (const [x, y] of [
      [268, 67],
      [356, 67],
      [55, 105],
      [570, 105],
      [59, 240],
      [568, 240],
      [268, 308],
      [358, 308],
    ]) {
      glow(c, x, y, 51, '#ff631d', 0.26 + 0.055 * Math.cos(x + 9 * t) + 0.05 * Math.sin(t * 14 + y))
      for (let i = 0; i < 4; i++) {
        const v = (i * 0.25 + t * 0.85 + x) % 1
        c.fillStyle = i % 2 ? '#ffab52' : '#fff2a5'
        c.fillRect(x + Math.sin(t * 5 + i) * 4, y - v * 17, 1, 1)
      }
    }
  for (const x of [192, 430, 75, 556])
    glow(
      c,
      x,
      x < 150 || x > 480 ? 142 : 58,
      63,
      camp ? '#12b9fc' : room.region === undefined ? realm(depth).hue : regions[room.region].hue,
      0.17 + 0.05 * Math.sin(t * 2 + x),
    )
  for (let i = 0; i < 65; i++) {
    const x = (i * 79.7 + Math.cos(i + t * 0.6) * 9) % W,
      y = H - ((i * 53 + t * ((i % 6) + 4)) % H)
    c.fillStyle = i % 4 ? '#acebff6b' : '#fff8999b'
    c.fillRect(x | 0, y | 0, 1, 1)
  }
  for (let d = 0; d < 4; d++) {
    const [x, y] = doors[d],
      exit = room.exits[d],
      closed = locked || exit < 0
    c.save()
    c.translate(x, y)
    c.rotate((d * Math.PI) / 2)
    if (closed) {
      c.fillStyle = '#030615ab'
      c.fillRect(-23, -84, 46, 84)
      for (let i = -20; i <= 20; i += 5) {
        c.fillStyle = '#0b1022'
        c.fillRect(i, -20, 4, 24)
        c.fillStyle = '#777986'
        c.fillRect(i, -20, 1, 22)
      }
      for (let j of [-18, -5]) {
        c.fillStyle = '#18182b'
        c.fillRect(-23, j, 46, 4)
        c.fillStyle = '#827358'
        c.fillRect(-23, j, 46, 1)
      }
    } else {
      const col = exit === 8 ? '#ff996b' : '#73f8ff'
      glow(c, 0, 11, 30, col, 0.28)
      c.strokeStyle = col
      c.lineWidth = 2
      for (let j of [0, 6]) {
        const v = j + 10 + Math.sin(t * 4) * 2
        c.beginPath()
        c.moveTo(-7, v)
        c.lineTo(0, v - 5)
        c.lineTo(7, v)
        c.stroke()
      }
    }
    c.restore()
  }
  for (const p of room.props) {
    if ([2, 3, 7, 11].includes(p.k))
      glow(
        c,
        p.x,
        p.y - p.size * 0.68,
        p.size * 1.24,
        p.k === 2 ? '#1fefff' : p.k === 11 ? '#c14dff' : '#ff7725',
        0.29 + 0.05 * Math.sin(p.x + t * 7),
      )
  }
}
