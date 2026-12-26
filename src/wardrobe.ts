import { emblems } from './art'
import { artId, bases, baseIndex, type Item } from './items'

import { outfits as suits, Collection } from './silk'
export let collection: Collection
export function loadLooks(slot: number) {
  try {
    collection = new Collection(localStorage, slot)
  } catch {}
}
export function sparkle(c: CanvasRenderingContext2D, id: number, t: number) {
  const count = (collection?.intensity ?? 0) * 5
  if (!count || id < 0) return
  c.save()
  const alpha = c.globalAlpha
  c.fillStyle = c.strokeStyle = suits[id].hue
  for (let j = 0; j < count; j++) {
    const phase = (t * 0.62 + j * 0.377) % 1
    const sign = j % 2 ? 1 : -1
    const x = Math.round(sign * (16 + 10 * Math.sin(j * 1.73 + phase * 3) ** 2)),
      y = -Math.round(phase * 42)
    c.globalAlpha = alpha * 0.78 * Math.sin(phase * Math.PI)
    switch (id) {
      case 0:
        c.fillRect(x, y, 1, 4)
        c.fillRect(x - 1, y + 1, 3, 1)
        break
      case 1:
        c.fillRect(x, y, 3, 2)
        c.fillRect(x + 1, y - 2, 1, 2)
        break
      case 2:
        c.fillRect(x, y, 2, 3)
        c.fillRect(x + sign, y + 3, 1, 3)
        break
      case 3:
        c.fillRect(x + Math.round(4 * Math.cos(phase * 9)), y, 2, 2)
        break
      case 4:
        c.fillRect(x, -42 - y, 1, 5)
        c.fillRect(x - 1, -40 - y, 3, 1)
        break
      case 5:
        c.strokeRect(x + 0.5, y + 0.5, 2, 2)
        break
      case 6:
        c.fillRect(x, y, 3, 1)
        c.fillRect(x + 2, y - 2, 1, 5)
        break
      case 7:
        c.fillRect(x, y, 1, 3)
        c.fillStyle = '#ffdf8a'
        c.fillRect(x + sign, y - 2, 1, 2)
        c.fillStyle = suits[id].hue
        break
      default: {
        const u = x + Math.round(Math.sin(phase * 7 + j) * 3)
        const v = [13, 14, 15, 17, 18].includes(id) ? -44 - y : y
        switch (id) {
          case 8:
          case 9:
          case 16:
            c.fillRect(u, v, 3, 3)
            c.fillRect(u + sign, v - 3, 1, 4)
            break
          case 10:
          case 19:
            c.fillRect(u - 2, v, 5, 1)
            c.fillRect(u, v - 2, 1, 5)
            break
          case 11:
            c.fillRect(u, v, 1, 5)
            c.fillRect(u - 1, v + 4, 2, 1)
            c.fillRect(u - 1, v + 5, 1, 4)
            break
          case 12:
          case 13:
          case 17:
            c.fillRect(u, v, 2, 4)
            c.fillRect(u + sign, v + 2, 2, 2)
            break
          case 14:
          case 15:
            c.strokeRect(u + 0.5, v + 0.5, 3, 3)
            break
          case 18:
            c.fillRect(u, v, 4, 1)
            c.fillRect(u, v - 1, 1, 3)
            c.fillRect(u + 3, v - 1, 1, 3)
        }
      }
    }
  }
  c.restore()
}
type Tracks = Record<string, number[]>
async function atlas(name: string, ext = 'webp') {
  const image = new Image()
  image.src = './' + name + '.' + ext
  const [tracks] = await Promise.all([
    fetch('./' + name + '.json').then((r) => r.json() as Promise<Tracks>),
    image.decode(),
  ])
  return { tracks, image }
}
type Page = Awaited<ReturnType<typeof atlas>>
let cloth: Page, gearPage: Page, trains: Page, mounts: number[][]
export const wardrobeReady = Promise.all([
  atlas('travellers'),
  atlas('mounted'),
  atlas('silk', 'png'),
  fetch('./mounts.json').then((r) => r.json()),
]).then((pages) => {
  ;[cloth, gearPage, trains, mounts] = pages
})
const frame = document.createElement('canvas')
frame.width = frame.height = 96
frame.dataset.actor = 'hero'
const ctx = frame.getContext('2d')!
ctx.imageSmoothingEnabled = false
let last = ''
function paint(page: Page, id: string | number, d: number, x = 0, y = 0) {
  const a = page.tracks[id],
    i = d * 6
  if (!a) return
  ctx.drawImage(
    page.image,
    a[i],
    a[i + 1],
    a[i + 2],
    a[i + 3],
    x + a[i + 4],
    y + a[i + 5],
    a[i + 2],
    a[i + 3],
  )
}
export let identity = -1
export function identify(n: number) {
  identity = n
}
export function dressed(
  sector: number,
  pose: number,
  step: number,
  gear?: (Item | null)[],
  role = identity,
  look = role === identity ? (collection?.worn ?? -1) : -1,
  off = false,
) {
  const d = sector + 2
  // Collapse the assembled body around the sole once, including both hands.
  const f = d * 48 + (pose === 6 ? 0 : pose * 6 + step)
  const a = mounts[f]
  const [x, y, hx, hy, lx, ly, rx, ry, fx, fy] = a
  const suit = look - 8
  const ids = Array.from({ length: 9 }, (_, i) => {
    if (suit >= 0) return i < 5 ? 1800 + suit * 5 + i : 0
    const it = gear?.[i]
    return it ? artId(it) : !gear && i < 3 ? 20 + i * 2 : 0
  })
  const starter = (i: number) => gear?.[i]?.starter || gear?.[i]?.base === (i === 1 ? '守夜鐵盔' : '守夜鎖甲')
  const hair = suit < 0 && starter(1),
    coat = suit < 0 && starter(2)
  const key = [
    ids.join(),
    gear?.map((i) => (i ? (i.sky ?? '') + (i.abyss ?? '') + ':' + (i.relic ?? '') : '')).join(),
    hair,
    coat,
    look,
    role,
    f,
    pose,
    step,
    off,
  ].join('/')
  if (last === key) return frame
  ctx.clearRect(0, 0, 96, 96)
  ctx.save()
  ctx.translate(48, 72)
  if (pose === 6) {
    const t = step / 5
    ctx.translate(0, -12 * t)
    ctx.rotate(t * 1.24)
    ctx.scale(1, 1 - 0.46 * t)
  }
  function part(i: number, u: number, v: number, angle = 0) {
    if (!ids[i]) return
    ctx.save()
    ctx.translate(u, v)
    if (angle >= 12) ctx.rotate((Math.floor(angle / 12) * Math.PI) / 2)
    paint(gearPage, ids[i], angle % 12)
    const item = gear?.[i]
    if (item && suit < 0 && (item.sky || item.relic || item.abyss !== undefined)) {
      ctx.scale(0.65, 0.65)
      const z = i === 0 || i === 8 ? -12 : i === 4 ? -5 : 0
      emblems(item).forEach((m, j) => paint(gearPage, 1900 + m, 0, j * 4, z))
    }
    ctx.restore()
  }
  const rear = sector < 0,
    template = Math.max(0, role)
  const classic = look >= 0 && suit < 0
  function layer(track: string, page = cloth) {
    paint(page, track, f, -48, -72)
  }
  function hand(left: boolean) {
    const i = left ? 8 : 0
    const it = gear?.[i]
    const model =
      suit >= 0
        ? [10, 9, 2, 1, 4, 6, 5, 2, 1, 4, 5, 2][suit]
        : it
          ? (bases[0][baseIndex(it)]?.model ?? baseIndex(it) + 1)
          : ids[i]
            ? 1
            : 0
    const k = 10 + model * 3
    const active = left === (off && suit < 0)
    let u = active ? a[k] - (left ? 4 : 0) : left ? fx : x + 10
    let v = active ? a[k + 1] : left ? fy : y - 1
    const angle = active ? a[k + 2] : left ? 42 : 5
    // Clamp the wrist to the exact rotated crop; sleeve and rings share its final position.
    const crop = gearPage.tracks[ids[i]]
    if (crop) {
      const b = (angle % 12) * 6
      let left = crop[b + 4],
        top = crop[b + 5],
        w = crop[b + 2],
        h = crop[b + 3]
      for (let j = 1; j <= Math.floor(angle / 12); j++) {
        ;[left, top, w, h] = [-top - h, left, h, w]
      }
      u = Math.min(47 - w - left, Math.max(-47 - left, u))
      v = Math.min(23 - h - top, Math.max(-71 - top, v))
    }
    if (left && !active) layer('arm0')
    else {
      const start = x + (left ? -5 : 5)
      const n = Math.max(Math.abs(start - u), Math.abs(y - 6 - v), 1)
      for (let j = 0; j <= n; j++) {
        const sx = Math.round(start + ((u - start) * j) / n),
          sy = Math.round(y - 6 + ((v - y + 6) * j) / n)
        ctx.fillStyle = '#181525'
        ctx.fillRect(sx - 2, sy - 2, 5, 5)
        ctx.fillStyle = j / n < 0.55 ? '#797992' : '#975d41'
        ctx.fillRect(sx - 1, sy - 2, 3, 3)
      }
    }
    part(i, u, v, angle)
    if (ids[3]) part(3, u, v)
    else if (active || !left || ids[i]) {
      ctx.fillStyle = '#25172a'
      ctx.fillRect(u - 2, v - 2, 5, 5)
      ctx.fillStyle = '#c08461'
      ctx.fillRect(u - 2, v - 1, 4, 3)
      ctx.fillStyle = '#ffcf88'
      ctx.fillRect(u - 1, v - 1, 2, 1)
    }
    part(left ? 7 : 5, u + (left ? -1 : 1), v)
  }
  if (classic) layer('train' + look, trains)
  if (suit >= 0 && (suit < 6 || suit === 11))
    paint(gearPage, 1920 + suit, d * 3 + [0, 1, 2, 2, 1, 0][step], x, y)
  const backHand = rear && pose !== 6
  if (backHand) hand(off && suit < 0)
  layer('legs0')
  part(4, lx, ly, d)
  part(4, rx, ry, d)
  if (!ids[2] || coat) layer((coat ? 'coat' : 'shirt') + template)
  else part(2, x, y, d)
  if (ids[6]) part(6, x + Math.round(4 * Math.cos((sector * Math.PI) / 4)), y - 3)
  hand(!(off && suit < 0))
  if (!ids[1] || hair) layer((hair ? 'band' : 'hair') + template)
  else part(1, hx, hy, d)
  if (classic) layer('crest' + look, trains)
  if (!backHand) hand(off && suit < 0)
  ctx.restore()
  frame.dataset.pose = last = key
  return frame
}
