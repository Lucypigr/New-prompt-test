import { outlands } from './frontier'
// World-space lighting. No game RNG, damage or save state is used.
import type { Room } from './world'
import type { Combat } from './combat'
import { colors } from './combatFx'
type C = CanvasRenderingContext2D
export const levels = ['原版', '低', '中', '高', '自動']
const key = 'abyss.light.1'
export let choice = 4
try {
  const n = localStorage.getItem(key)
  if (n && /^[0-4]$/.test(n)) choice = +n
} catch {}
export let quality = choice === 4 ? 2 : choice
export function selectLight(n: number) {
  choice = n
  quality = n === 4 ? 2 : n
  syncLightUI()
  late = count = stable = 0
  try {
    localStorage.setItem(key, String(n))
  } catch {}
}
export function syncLightUI() {
  document.documentElement.toggleAttribute('data-radiance', !!quality)
}
export async function loadLight(id: string) {
  const im = new Image()
  im.src = './light-' + id + '.webp' + (id.startsWith('town') ? '?hearth=2' : '')
  try {
    await im.decode()
    return im
  } catch {
    return undefined
  }
}
let floorMaps: (HTMLImageElement | undefined)[] = []
export async function loadFloors() {
  floorMaps = await Promise.all(['chapel', 'throne', 'regions'].map(loadLight))
}
function relief(c: C, im: HTMLImageElement | undefined, w: number, h: number, row = 0) {
  if (!im) return
  c.save()
  c.globalCompositeOperation = 'hard-light'
  c.globalAlpha = 0.82
  c.drawImage(im, 0, row * h, im.width, row || im === floorMaps[2] ? h : im.height, 0, 0, w, h)
  c.restore()
}
export function floorDetail(c: C, r: Room) {
  if (quality && (r.region ?? 0) < 30)
    relief(c, floorMaps[r.region !== undefined ? 2 : r.id === 8 ? 1 : 0], 624, 416, r.region ?? 0)
}
export function shadeBase(c: C, r: Room, d: number) {
  if (!quality) return
  const slope = climates[biome(r, d)][2]
  for (const p of r.props) {
    contact(c, p.x, p.y, p.size * 0.53, slope)
    c.save()
    c.translate(p.x, p.y)
    c.transform(1, 0, slope * 1.55, 1, 0, 0)
    const fade = c.createLinearGradient(0, 0, 0, p.size * 0.62)
    fade.addColorStop(0, '#040312aa')
    fade.addColorStop(1, '#02021900')
    c.fillStyle = fade
    c.fillRect(-p.size * 0.18, -1, p.size * 0.36, p.size * 0.62)
    c.restore()
  }
}
let count = 0,
  late = 0,
  stable = 0
export function adaptLight(ms: number) {
  if (choice !== 4 || ms > 100 || ms < 1) return
  if (ms > 22) late++
  if (++count < 120) return
  if (late >= 9) {
    quality = Math.max(1, quality - 1)
    stable = 0
  } else if (late < 3 && ++stable >= 4) {
    quality = Math.min(3, quality + 1)
    stable = 0
  } else if (late >= 3) stable = 0
  count = late = 0
}
// Sky, bounce, slope. Towns, chapters, then the eight rifts.
const climates: [string, string, number][] = [
  ['#6adcff', '#ffa052', -0.46],
  ['#a5ffd1', '#ffbc50', 0.55],
  ['#ffab6b', '#ff5927', -0.36],
  ['#afacff', '#40fff1', 0.41],
  ['#64caff', '#ff973c', 0.46],
  ['#84ebb4', '#ffe977', -0.64],
  ['#ff9749', '#ff421d', 0.32],
  ['#bea0ff', '#4decff', -0.43],
  ['#b0e658', '#4ce2af', 0.51],
  ['#ffd670', '#ffa859', -0.31],
  ['#aea7ff', '#65e7ef', 0.36],
  ['#5fffd2', '#e5ff6c', -0.46],
  ['#9cecff', '#567bff', 0.64],
  ['#4abfff', '#69ffeb', -0.36],
  ['#de8fff', '#678aff', 0.42],
  ['#ff8137', '#ff3625', -0.58],
  ...outlands.map((o, j) => [o.hue, o.colors[4], j % 2 ? 0.48 : -0.51] as [string, string, number]),
]
export const biome = (r: Room, d: number) => (r.region === undefined ? 4 + ((d - 1) % 4) : 8 + r.region)
const canvas = (w: number, h = w) => {
  const a = document.createElement('canvas')
  a.width = w
  a.height = h
  return a
}
const blooms = new Map<string, HTMLCanvasElement>()
function pool(c: C, x: number, y: number, w: number, h: number, tint: string, power: number) {
  let tile = blooms.get(tint)
  if (!tile) {
    tile = canvas(96)
    const b = tile.getContext('2d')!,
      g = b.createRadialGradient(48, 48, 0, 48, 48, 48)
    g.addColorStop(0, tint)
    g.addColorStop(0.29, tint + 'a2')
    g.addColorStop(0.65, tint + '31')
    g.addColorStop(1, tint + '00')
    b.fillStyle = g
    b.fillRect(0, 0, 96, 96)
    blooms.set(tint, tile)
  }
  c.globalAlpha = power
  c.drawImage(tile, x - w, y - h, 2 * w, 2 * h)
}
function shafts(c: C, x: number, y: number, span: number, color: string, slope: number, strength: number) {
  c.save()
  c.transform(1, 0, slope, 1, x, y)
  c.globalCompositeOperation = 'screen'
  const fall = c.createLinearGradient(0, 0, 0, span)
  fall.addColorStop(0, color + '00')
  fall.addColorStop(0.24, color)
  fall.addColorStop(0.7, color + '68')
  fall.addColorStop(1, color + '00')
  c.fillStyle = fall
  for (const [u, w, k] of [
    [-48, 102, 0.16],
    [-37, 8, 0.25],
    [-24, 32, 0.43],
    [-15, 7, 0.22],
    [12, 3, 0.4],
    [21, 14, 0.23],
    [45, 2, 0.28],
  ]) {
    c.globalAlpha = strength * k
    c.beginPath()
    c.moveTo(u * 0.45, 0)
    c.lineTo((u + w) * 0.45, 0)
    c.lineTo(u + w, span)
    c.lineTo(u, span)
    c.fill()
  }
  c.restore()
}
function contact(c: C, x: number, y: number, r: number, slope: number) {
  c.save()
  c.globalCompositeOperation = 'source-over'
  pool(c, x, y - 1, r * 1.32, r * 0.41, '#000117', 0.94)
  c.translate(x, y)
  c.transform(1, 0, slope, 1, 0, 0)
  pool(c, 0, r * 0.33, r * 0.98, r * 0.95, '#030415', 0.58)
  c.restore()
}
function lamp(c: C, x: number, y: number, r: number, col: string, k = 1) {
  c.globalCompositeOperation = 'screen'
  pool(c, x, y, r, r * 0.87, col, 0.28 * k)
  pool(c, x, y, r * 0.25, r * 0.28, col, 0.35 * k)
  pool(c, x, y + r * 0.41, r * 0.77, r * 0.24, col, 0.15 * k)
}
// Only the offline baker needs to project hundreds of silhouettes.
// Encode the final light response relative to unmodified, composited albedo.
export function bakeTown(
  c: C,
  i: number,
  map: { bounds: number[]; sprites: number[][]; lights: number[][]; fires: number[][]; posts: number[][] },
  atlas: HTMLImageElement,
  mapImage?: HTMLImageElement,
) {
  const [l, t, r, b] = map.bounds,
    [sky, fire, slope] = climates[i]
  c.save()
  c.translate(-l, -t)
  // Project the original silhouettes onto the ground, then restore opaque facing surfaces.
  const mask = canvas(r - l, b - t),
    d = mask.getContext('2d')!
  d.translate(-l, -t)
  for (const [x, y, a, b, w, h, u, v] of map.sprites) {
    if (h < 16) continue
    d.save()
    d.translate(x, y)
    d.transform(1, 0, -slope * 0.88, -0.35, 0, 0)
    d.drawImage(atlas, u, v, w, h, a, b, w, h)
    d.restore()
  }
  d.globalCompositeOperation = 'source-in'
  d.fillStyle = '#01041b'
  d.fillRect(l, t, r - l, b - t)
  c.globalAlpha = 0.56
  c.drawImage(mask, l, t)
  mask.width = 1
  c.globalAlpha = 1
  for (const [x, y, a, b, w, h, u, v] of map.sprites) {
    contact(c, x, y, w * 0.52, slope)
    c.drawImage(atlas, u, v, w, h, x + a, y + b, w, h)
  }
  c.save()
  c.translate(l, t)
  relief(c, mapImage, r - l, b - t)
  c.restore()
  c.fillStyle = '#08102c38'
  c.fillRect(l, t, r - l, b - t)
  for (let j = 0; j < 5; j++) {
    const x = l + 130 + j * 248
    c.globalCompositeOperation = 'screen'
    pool(c, x, 70 + (j % 3) * 225, 245, 229, sky, 0.12)
    for (let n = 0; n < 3; n++) shafts(c, x - 80 * slope, t + n * 325, 275, sky, slope, 0.21)
  }
  for (const [x, y] of map.lights) lamp(c, x, y, 55, '#ff8c31', 1.04)
  for (const [x, y] of map.fires) lamp(c, x, y, 98, fire, 1.35)
  const [px, py] = map.posts[4],
    [fx, fy] = map.posts[6]

  lamp(c, fx, fy - 17, 76, '#ff6222', 1.3)
  lamp(c, px, py - 32, 106, '#24c9ff', 1.22)
  shafts(c, px - 123 * slope, py - 155, 255, sky, slope, 0.44)
  // Broken light on the steps, anchored to the portal rather than the viewport.
  for (let j = 0; j < 23; j++)
    pool(c, px + Math.sin(j * 41) * j * 0.45, py + j * 3, 13 + j * 0.94, 1.7, sky, 0.32 - j * 0.012)
  c.restore()
}
export function dressTown(
  c: C,
  map: { lights: number[][]; fires: number[][]; posts: number[][] },
  im: HTMLImageElement,
) {
  const [px, py] = map.posts[4],
    [fx, fy] = map.posts[6]
  portal = [px, py - 32]
  emitters = map.lights.concat(map.fires, [[fx, fy - 17]])
  c.save()
  c.globalCompositeOperation = 'hard-light'
  c.drawImage(im, 0, 0)
  c.restore()
}
// Campaign walls put the two key lights on either side of the portcullis.
function sconces(key: string) {
  if (['grotto', 'canal', 'pine', 'hold', 'spring', 'chain', 'winter'].includes(key)) return '#66dcff'
  if (['silk', 'mirror', 'orbit', 'moon'].includes(key)) return '#bb91ff'
  if (['abyss', 'shaft', 'forge'].includes(key)) return '#ff5427'
  return '#ffb358'
}
export function dressRoom(c: C, r: Room, d: number) {
  if (!quality) return
  const i = biome(r, d),
    [sky, fire, slope] = climates[i],
    boss = r.id === 8
  c.save()
  c.imageSmoothingEnabled = true
  const kiln = r.region === 9 && !r.artwork
  c.fillStyle = kiln ? '#08052222' : '#04082054'
  c.fillRect(0, 0, 624, 416)
  for (const y of [66, 352])
    pool(c, 312, y, 610, 63, '#010314', kiln ? 0.17 : r.region !== undefined && y === 66 ? 0.33 : 0.79)
  for (const x of [44, 580]) pool(c, x, 208, 60, 352, '#010314', 0.72)

  c.globalCompositeOperation = 'screen'
  for (const x of [112, 312, 512]) {
    const y = x === 312 ? 194 : 133
    pool(c, x, y, x === 312 ? 165 : 125, 111, sky, x === 312 ? 0.14 : 0.09)
    shafts(c, x - 131 * slope, y - 179, 296, sky, slope, x === 312 ? 0.36 : 0.22)
  }
  if (kiln) {
    for (const x of [67, 259, 365, 557]) lamp(c, x, 70, 56, '#ff6a19', 0.36)
    for (const cut of r.cuts || []) pool(c, cut.x + 37, cut.y + cut.h / 2, 78, 63, '#ff5219', 0.19)
  }
  if (r.region !== undefined && !kiln) {
    for (const x of [262, 362]) lamp(c, x, 60, 57, r.artwork ? sconces(r.artwork) : sky, 0.38)
  }
  if (r.region === undefined) {
    for (const x of [59, 565]) {
      for (const y of [107, 245, 302]) lamp(c, x, y, 67, y === 245 ? fire : sky, 0.59)
    }
  } else {
    for (const x of [132, 492]) pool(c, x, 277, 116, 52, fire, 0.135)
  }
  for (const p of r.props) {
    if (r.region === undefined && [2, 3, 7, 11].includes(p.k))
      lamp(c, p.x, p.y - p.size * 0.65, p.size * 1.58, p.k === 2 ? sky : p.k === 11 ? '#bd69ff' : fire, 0.87)
  }
  if (boss) {
    lamp(c, 312, 101, 123, fire, 1.25)
    pool(c, 312, 200, 162, 88, fire, 0.12)
  }
  c.restore()
}

type Light = { x: number; y: number; r: number; col: string; p: number; rank: number }
let scene: C | undefined
let climate = 0
let crowd = false
const visible: Light[] = []
const anchors: Light[] = []
let emitters: number[][] = []
let focus = { x: 0, y: 0 }
let portal = [0, 0]
const cells = new Map<number, Light>()
export function illuminate(
  c: C,
  game: Combat,
  town: number,
  room: Room,
  depth: number,
  left: number,
  top: number,
  w: number,
  h: number,
  blend: number,
  clock = 0,
) {
  if (!quality) return
  scene = c
  crowd = game.enemies.length >= 14 && (room.region ?? 0) >= 30
  climate = town >= 0 ? town : biome(room, depth)
  const sky = climates[climate][0]
  const max = [0, 4, 9, 14][quality]
  visible.length = anchors.length = 0
  cells.clear()
  focus = game.hero
  // Keep light probes for the vicinity of fixed lamps and the portal. No second bloom.
  if (town >= 0) {
    anchors.push({ x: portal[0], y: portal[1], r: 112, col: '#46dcff', p: 0.44, rank: 0 })
    for (const [x, y] of emitters)
      if (x > left - 60 && x < left + w + 60 && y > top - 60 && y < top + h + 60)
        anchors.push({ x, y, r: 67, col: '#ff963c', p: 0.37, rank: 0 })
  } else {
    if (room.region === 9 && !room.artwork)
      for (const cut of room.cuts || [])
        anchors.push({
          x: cut.x + 37,
          y: cut.y + cut.h / 2,
          r: 79,
          col: '#ff6b21',
          p: 0.23 + 0.05 * Math.sin(clock * 4 + cut.x),
          rank: 0,
        })
    if (room.region !== undefined && (room.region !== 9 || room.artwork))
      for (const x of [262, 362]) {
        anchors.push({ x, y: 65, r: 95, col: room.artwork ? sconces(room.artwork) : sky, p: 0.52, rank: 0 })
      }
    for (const a of room.props)
      if (a.r && a.k === 2)
        anchors.push({
          x: a.x,
          y: a.y - a.size * 0.65,
          r: 66,
          col: room.region === undefined ? '#51ecff' : sky,
          p: 0.23,
          rank: 0,
        })
  }
  function add(x: number, y: number, r: number, col: string, p: number, rank: number) {
    if (x + r < left || y + r < top || x - r > left + w || y - r > top + h || p < 0.024) return
    const cell = (x >> 5) + (y >> 5) * 128
    const old = cells.get(cell)
    if (old && old.rank + old.p >= rank + p) {
      if (old.rank === rank) old.p = Math.min(0.46, old.p + p * 0.055)
      return
    }
    if (old) Object.assign(old, { x, y, r, col, p, rank })
    else cells.set(cell, { x, y, r, col, p, rank })
  }
  const hero = game.hero,
    auras = game.auraCount
  add(hero.x, hero.y - 5, auras ? 73 : 54, auras ? '#49fabc' : sky, auras ? 0.19 : 0.13, 3)
  for (const e of game.enemies)
    if (e.kind === 6)
      add(
        e.x,
        e.y - 13,
        88,
        e.mode === 'wind' ? '#ff3515' : climates[climate][1],
        e.mode === 'wind' ? 0.43 : 0.24,
        6,
      )
  for (const f of game.effects.slots) {
    if (f.t >= f.max || f.k === 'text') continue
    const power = 1 - f.t / f.max,
      col = colors[f.col] || sky
    if (f.k === 'beam' || f.k === 'bolt') {
      const n = Math.min(4, Math.ceil(f.r / 53))
      for (let j = 1; j <= n; j++)
        add(
          f.x + (Math.cos(f.a) * f.r * j) / n,
          f.y + (Math.sin(f.a) * f.r * j) / n,
          55,
          col,
          power * 0.28,
          4,
        )
    } else add(f.x, f.y, Math.min(114, 33 + f.r * 0.94), col, power * (f.k === 'ring' ? 0.29 : 0.44), 5)
  }
  for (const a of game.litFields) add(a.x, a.y, 58, colors[a.z.e] || sky, Math.min(0.22, a.left), 2)
  for (const g of game.ghosts) add(g.x, g.y - 7, 37, '#2cffd5', 0.14, 1)
  for (const b of game.shots) {
    const u = game.frozen ? 0 : (blend * b.speed) / 60
    add(
      b.x - u * Math.cos(b.a),
      b.y - u * Math.sin(b.a) - 6,
      b.enemy ? 27 : 38,
      b.enemy ? '#ff412c' : colors[b.src.e] || sky,
      b.enemy ? 0.16 : 0.24,
      2,
    )
  }
  for (const { x, y, item } of room.items) {
    const holy = item.gem !== undefined && item.gem >= 500 && item.gem <= 523
    if (holy || item.rarity >= 2 || item.relic)
      add(
        x,
        y,
        holy ? 49 : 37,
        holy ? '#fffaea' : item.relic ? '#5bffeb' : item.rarity === 3 ? '#ff731f' : '#ffe556',
        0.28,
        1,
      )
  }
  for (const a of cells.values()) visible.push(a)
  visible.sort((a, b) => b.rank - a.rank || b.p - a.p)
  visible.length = Math.min(max, visible.length)
  c.save()
  if (town < 0) {
    c.beginPath()
    c.rect(44, 70, 536, 277)
    c.clip()
  }
  c.imageSmoothingEnabled = true
  c.globalCompositeOperation = 'lighter'
  for (const a of visible) {
    pool(c, a.x, a.y, a.r, a.r * 0.73, a.col, a.p * 0.59)
    if (quality > 1 && a.rank >= 4) pool(c, a.x, a.y, a.r * 0.58, a.r * 0.21, a.col, a.p * 0.27)
  }
  c.restore()
  // Short shadows away from nearby flashes, restricted to solid props.
  if (town < 0 && quality > 1) {
    for (const prop of room.props) {
      if (!prop.r) continue
      const a = keyLight(prop.x, prop.y)
      if (!a || a.p < 0.19) continue
      c.save()
      c.translate(prop.x, prop.y)
      c.rotate(Math.atan2(prop.y - a.y, prop.x - a.x))
      pool(c, 15, 0, 29, prop.r * 1.22, '#030316', Math.min(0.7, a.p * 1.4))
      c.restore()
    }
  }
  // Static probes participate only in sprite shading.
  visible.push(...anchors)
}
export function lightEnd() {
  scene = undefined
}
function keyLight(x: number, y: number) {
  let strength = 0.046,
    best: Light | undefined
  for (const a of visible) {
    if (a.rank === 3) continue
    const d = (x - a.x) ** 2 + (y - a.y) ** 2
    const k = a.p * (1 - d / (a.r * a.r))
    if (k > strength && d > 10) {
      strength = k
      best = a
    }
  }
  return best
}
const shadows = new Map<string, HTMLCanvasElement>()
export function castShadow(c: C, x: number, y: number, r: number) {
  if (scene !== c) return
  const lamp = quality > 1 ? keyLight(x, y) : undefined
  const dx = lamp ? Math.max(-1, Math.min(1, (x - lamp.x) / 23)) : climates[climate][2]
  c.save()
  c.translate(x, y)
  const dir = Math.round(dx * 3)
  const side = String(dir)
  let shade = shadows.get(side)
  if (!shade) {
    shade = canvas(72, 48)
    const d = shade.getContext('2d')!
    d.translate(36, 16)
    d.transform(1, 0, dir / 3, 1, 0, 0)
    pool(d, 0, 6, 12, 16, '#000216', 0.63)
    shadows.set(side, shade)
  }
  c.drawImage(shade, -3 * r, (-r * 4) / 3, 6 * r, 4 * r)
  c.restore()
}
// Sparse tangent-space normal maps of composed frames. Use the source alpha
// bevel for silhouettes and the luminance gradient for interior relief.
type Bump = { points: Float32Array; x: number; y: number; w: number; h: number }
let sample: CanvasRenderingContext2D | undefined
const litFrames = new Map<string, HTMLCanvasElement>()

// WebKit uses a separate surface for every canvas. Limit their count on
// Apple devices while retaining the same lights and full sprite resolution.
const compact =
  typeof navigator !== 'undefined' &&
  /AppleWebKit/.test(navigator.userAgent) &&
  !/Chrome|Chromium/.test(navigator.userAgent)
const normals = new Map<string, Bump>()
export const lightStats = () => ({
  normals: normals.size,
  variants: litFrames.size,
  blooms: blooms.size,
  quality,
  lights: visible.length - anchors.length,
})
function emboss(source: HTMLImageElement | HTMLCanvasElement, sx: number, sy: number, size: number): Bump {
  const ctx = sample ?? (sample = canvas(96).getContext('2d', { willReadFrequently: true })!)
  ctx.clearRect(0, 0, size, size)
  ctx.drawImage(source, sx, sy, size, size, 0, 0, size, size)
  const im = ctx.getImageData(0, 0, size, size),
    p = im.data,
    points: number[] = []
  const z = (j: number) => (p[j + 3] ? 1 + (p[j] * 0.24 + p[j + 1] * 0.59 + p[j + 2] * 0.17) / 146 : 0)
  let x = size,
    y = size,
    x2 = 0,
    y2 = 0
  const row = size * 4
  for (let j = row + 4; j < p.length - row - 4; j += 4) {
    if (p[j + 3] < 90) continue
    const px = (j / 4) % size,
      py = Math.floor(j / row)
    x = Math.min(px, x)
    y = Math.min(py, y)
    x2 = Math.max(px, x2)
    y2 = Math.max(py, y2)
    const nx = z(j - 4) - z(j + 4),
      ny = z(j - row) - z(j + row),
      inv = 1 / Math.sqrt(0.32 + nx * nx + ny * ny)
    const l = z(j) - 1
    // Preserve dark ink. Hot enamel, runes and polished edges carry an emissive term.
    points.push(j, nx * inv, ny * inv, inv * 0.566, Math.min(1, l * 1.65), Math.max(0, l - 1.08))
  }
  const w = Math.max(1, x2 - x + 1),
    h = Math.max(1, y2 - y + 1)
  for (let i = 0; i < points.length; i += 6) {
    const j = points[i]
    points[i] = 4 * ((Math.floor(j / row) - y) * w + (((j / 4) % size) - x))
  }
  return { points: Float32Array.from(points), x, y, w, h }
}
export function relight(
  c: C,
  source: HTMLImageElement | HTMLCanvasElement,
  sx: number,
  sy: number,
  size: number,
  oy: number,
  x: number,
  y: number,
  mirror: boolean,
  hero = false,
) {
  if (scene !== c) return
  const dist = (x - focus.x) ** 2 + (y - focus.y) ** 2
  if (
    !hero &&
    (quality === 1 || (quality === 2 && dist > 190 * 190)) &&
    !(size === 96 && sy >= 1152 && sy < 1344)
  )
    return
  const key = source instanceof HTMLCanvasElement ? source.dataset.pose : source.src + '#' + sx + '/' + sy
  if (!key) return
  let tile = normals.get(key)
  if (!tile) {
    if (normals.size >= (compact ? 96 : 160)) normals.delete(normals.keys().next().value!)
    tile = emboss(source, sx, sy, size)
    normals.set(key, tile)
  }
  const [sky, , slope] = climates[climate]
  // In dense packs keep the baked key on distant mobs, avoiding constantly invalidated light variants.
  const lamp =
    quality > 1 && !(crowd && !hero && size === 80 && dist > 135 * 135) ? keyLight(x, y - 18) : undefined
  const a = lamp ? Math.atan2(lamp.y - y + 18, lamp.x - x) : Math.atan2(-0.76, -slope)
  const dir = Math.round((a * 4) / Math.PI),
    tint = lamp?.col || sky,
    code = dir + tint + mirror
  const id = key + '@' + code
  let film = litFrames.get(id)
  if (!film) {
    if (litFrames.size >= (compact ? 64 : 220)) {
      const oldest = litFrames.keys().next().value!
      film = litFrames.get(oldest)!
      litFrames.delete(oldest)
      if (film.width !== tile.w) film.width = tile.w
      if (film.height !== tile.h) film.height = tile.h
    } else film = canvas(tile.w, tile.h)
    const ctx = film.getContext('2d', { willReadFrequently: true })!
    const im = ctx.createImageData(tile.w, tile.h)
    const dx = Math.cos((dir * Math.PI) / 4) * (mirror ? -1 : 1),
      dy = Math.sin((dir * Math.PI) / 4)
    const n = parseInt(tint.slice(1), 16),
      p = im.data,
      pt = tile.points
    for (let i = 0; i < pt.length; i += 6) {
      const j = pt[i],
        dot = pt[i + 1] * dx + pt[i + 2] * dy + pt[i + 3] * 0.5
      const lit = dot - 0.41
      const intensity = pt[i + 4],
        glint = Math.max(0, dot - 0.92) * 4 * intensity + pt[i + 5]
      if (lit > 0 || glint > 0.08) {
        p[j] = (n >> 16) + glint * 96
        p[j + 1] = ((n >> 8) & 255) + glint * 96
        p[j + 2] = (n & 255) + glint * 96
        p[j + 3] = Math.min(158, lit * intensity * 128 + glint * 89)
      } else {
        p[j] = 4
        p[j + 1] = 5
        p[j + 2] = 26
        p[j + 3] = -lit * 77
      }
    }
    ctx.putImageData(im, 0, 0)
    litFrames.set(id, film)
  }
  c.drawImage(film, tile.x - size / 2, tile.y - oy)
}
