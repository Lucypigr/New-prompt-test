import { land } from './frontier'
import { quality, relight, shadeBase, floorDetail } from './radiance'
import { regions } from './rifts'
import type { Room, Prop } from './world'
let current: HTMLImageElement | undefined
let loaded = ''
export const readyStage = (key: string) => loaded === 'campaign/' + key
export async function loadLand(i: number, key?: string) {
  const z = land(i)
  if (!z) {
    loaded = ''
    current = undefined
    return
  }
  const path = key ? 'campaign/' + key : 'lands/' + z.id
  if (loaded === path) return
  const tile = new Image()
  tile.src = './' + path + '.webp' + (key ? '?court=3' : '')
  await tile.decode()
  if (tile.width !== (key ? 1200 : 624) || tile.height !== 1296) throw Error('Incomplete map')
  loaded = path
  current = tile
}
const sheets = ['regions', 'denizens', 'scatter'].map((n) => {
  const i = new Image()
  i.src = './' + n + '.png'
  return i
})
export const riftReady = Promise.all(sheets.map((i) => i.decode()))
export function weather(c: CanvasRenderingContext2D, i: number, t: number) {
  const col = regions[i].hue,
    z = land(i)
  c.save()
  c.fillStyle = col
  for (let j = 0; j < 34; j++) {
    const a = j * 9.4 + t,
      v = (j * 0.623 + t * (i === 4 ? 0.27 : 0.13)) % 1
    let x = ((j * 197) % 490) + 67 + Math.cos(a) * 6,
      y = 300 - v * 186
    c.globalAlpha = 0.18 + 0.4 * Math.sin(v * Math.PI)
    if (z && ['tide', 'flagstone', 'plank'].includes(z.art[1])) {
      c.fillRect(Math.floor(x + Math.sin(a) * 9), Math.floor(116 + ((j * 79) % 183)), (j % 8) + 2, 1)
    } else if (z && ['ice', 'glade', 'moss', 'cloud', 'field'].includes(z.art[1])) {
      c.fillRect(Math.floor(x + Math.cos(a) * 13), Math.floor(99 + v * 206), (j % 3) + 1, 2)
    } else if (z && ['void', 'cosmos', 'glass'].includes(z.art[1])) {
      c.globalAlpha = 0.25 + 0.22 * Math.cos(a * 3)
      c.fillRect(Math.floor(x) - 2, Math.floor(y), 5, 1)
      c.fillRect(Math.floor(x), Math.floor(y) - 2, 1, 5)
    } else if (i === 0 || i === 5) {
      y = i === 0 ? 145 + (j % 2) * 113 + v * 9 : 144 + (j % 2) * 103 + Math.sin(x / 27) * 9
      c.fillRect(Math.round(x + v * 20), Math.round(y), 2 + (j % 6), 1)
    } else if (i === 4) c.fillRect(Math.round(x), Math.round(99 + v * 213), 2, 3)
    else if (i === 6) {
      c.translate(x, y)
      c.rotate(a)
      c.fillRect(-1, -2, 3, 4)
      c.rotate(-a)
      c.translate(-x, -y)
    } else c.fillRect(Math.round(x), Math.round(y), 1 + (j % 2), i === 7 ? 4 : 2)
  }
  c.restore()
}
export function scatter(c: CanvasRenderingContext2D, i: number, p: Prop) {
  if (current && land(i)) return c.drawImage(current, 384 + p.k * 80, 736, 80, 80, p.x - 40, p.y - 66, 80, 80)
  c.drawImage(sheets[2], p.k * 80, i * 80, 80, 80, p.x - 40, p.y - 66, 80, 80)
}
export function floorArt(c: CanvasRenderingContext2D, r: Room) {
  const i = r.region!
  if (land(i) && current) {
    c.drawImage(current, 0, 0, 624, 416, 0, 0, 624, 416)
    if (quality) {
      c.save()
      c.globalCompositeOperation = 'hard-light'
      c.globalAlpha = 0.65
      c.drawImage(current, 0, 880, 624, 416, 0, 0, 624, 416)
      c.restore()
    }
    if (r.artwork) {
      if (r.id === 8) c.drawImage(current, 0, 416, 284, 184, 170, 102, 284, 184)
      else if (r.site || r.beacon) {
        c.save()
        c.globalAlpha = 0.5
        c.drawImage(current, 0, 416, 284, 184, 239, 147, 146, 94)
        c.restore()
      }
    }
    for (const { x, y, w, h } of r.cuts || []) {
      const u = (x + r.group) % 181
      c.fillStyle = '#03061688'
      c.fillRect(x - 3, y - 2, w + 6, h + 6)
      if (r.artwork) {
        const shade = c.createLinearGradient(x, y + h, x, y + h + 13)
        shade.addColorStop(0, '#020314da')
        shade.addColorStop(1, '#02031400')
        c.fillStyle = shade
        c.fillRect(x - 2, y + h, w + 5, 13)
      }
      c.drawImage(current, u, 736, w, h, x, y, w, h)
      c.drawImage(current, u, 832, w, 9, x, y, w, 9)
      c.drawImage(current, u, 841, w, 9, x, y + h - 9, w, 9)
      for (const a of [x, x + w - 5]) c.drawImage(current, u, 851, 5, 24, a, y + 6, 5, h - 12)
      if (r.artwork && w > 43)
        for (const a of [x, x + w - 18]) {
          c.drawImage(current, 370, 416, 18, 21, a, y - 9, 18, 21)
        }
    }
  } else {
    c.drawImage(sheets[0], 0, i * 416, 624, 416, 0, 0, 624, 416)
    floorDetail(c, r)
  }
  shadeBase(c, r, 1)
  if (r.id === 8 && !r.artwork) {
    c.save()
    c.translate(312, 194)
    c.scale(1, 0.69)
    c.strokeStyle = regions[i].hue
    c.globalAlpha = 0.46
    for (const radius of [102, 106, 130]) {
      c.beginPath()
      c.arc(0, 0, radius, 0, Math.PI * 2)
      c.stroke()
    }
    for (let j = 0; j < 24; j++) {
      c.rotate(Math.PI / 12)
      c.strokeRect(-3, 110, 6, 12)
    }
    c.restore()
  }
  for (const p of r.props) scatter(c, i, p)
}
const types = regions.map((r) => [...new Set(r.pack), 6])
export function foe(
  c: CanvasRenderingContext2D,
  i: number,
  k: number,
  x: number,
  y: number,
  a: number,
  t: number,
  state: string,
  p: number,
  flash: boolean,
  elite = false,
) {
  if (current?.width === 1200 && loaded.startsWith('campaign/') && land(i)) {
    const rig = types[i].indexOf(k)
    const phase = Math.max(0, Math.min(2, Math.floor((p || 0) * 3)))
    const frame =
      state === 'dead'
        ? 15 + phase
        : state === 'hurt'
          ? 14
          : state === 'wind'
            ? 8 + phase
            : state === 'attack'
              ? 11 + phase
              : flash
                ? 14
                : state === 'run'
                  ? 2 + (Math.floor(t * 12) % 6)
                  : Math.floor(t * 3) % 2
    const sx = 624 + (frame % 6) * 96,
      sy = (rig * 3 + Math.floor(frame / 6)) * 96
    c.save()
    c.imageSmoothingEnabled = false
    c.translate(Math.round(x), Math.round(y))
    const mirror = Math.cos(a) < 0
    if (mirror) c.scale(-1, 1)
    if (elite && k !== 6 && state !== 'dead') {
      c.drawImage(current, 300, 416, 54, 45, -32, -52 + (frame === 1 ? -1 : 0), 54, 45)
    }
    c.drawImage(current, sx, sy, 96, 96, -48, -76, 96, 96)
    relight(c, current, sx, sy, 96, 76, x, y, mirror)
    if (flash) {
      c.globalCompositeOperation = 'lighter'
      c.globalAlpha *= 0.54
      c.drawImage(current, sx, sy, 96, 96, -48, -76, 96, 96)
    }
    c.restore()
    return
  }
  const custom = current && land(i),
    sheet = custom ? current! : sheets[1],
    sy = (custom ? 416 : i * 320) + types[i].indexOf(k) * 80
  const f =
    custom && (state === 'dead' || state === 'hurt' || (flash && state !== 'wind' && state !== 'attack'))
      ? 6
      : state === 'wind'
        ? 4
        : state === 'attack'
          ? 5
          : Math.floor(t * (state === 'run' ? 11 : 5)) % 4
  c.save()
  c.imageSmoothingEnabled = false
  c.translate(Math.round(x), Math.round(y))
  if (Math.cos(a) < 0) c.scale(-1, 1)
  if (state === 'dead') c.rotate(1.45 * p)
  c.drawImage(sheet, f * 80, sy, 80, 80, -40, -66, 80, 80)
  relight(c, sheet, f * 80, sy, 80, 66, x, y, Math.cos(a) < 0)
  if (flash) {
    c.globalCompositeOperation = 'lighter'
    c.drawImage(sheet, f * 80, sy, 80, 80, -40, -66, 80, 80)
  }
  c.restore()
}
