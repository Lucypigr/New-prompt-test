import { relight, shadeBase, floorDetail } from './radiance'
import { regions } from './rifts'
import type { Room, Prop } from './world'
const sheets = ['regions', 'denizens', 'scatter'].map((n) => {
  const i = new Image()
  i.src = './' + n + '.png'
  return i
})
export const riftReady = Promise.all(sheets.map((i) => i.decode()))
export function weather(c: CanvasRenderingContext2D, i: number, t: number) {
  const col = regions[i].hue
  c.save()
  c.fillStyle = col
  for (let j = 0; j < 34; j++) {
    const a = j * 9.4 + t,
      v = (j * 0.623 + t * (i === 4 ? 0.27 : 0.13)) % 1
    let x = ((j * 197) % 490) + 67 + Math.cos(a) * 6,
      y = 300 - v * 186
    c.globalAlpha = 0.18 + 0.4 * Math.sin(v * Math.PI)
    if (i === 0 || i === 5) {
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
  c.drawImage(sheets[2], p.k * 80, i * 80, 80, 80, p.x - 40, p.y - 66, 80, 80)
}
export function floorArt(c: CanvasRenderingContext2D, r: Room) {
  const i = r.region!
  c.drawImage(sheets[0], 0, i * 416, 624, 416, 0, 0, 624, 416)
  floorDetail(c, r)
  shadeBase(c, r, 1)
  if (r.id === 8) {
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
) {
  const row = i * 4 + types[i].indexOf(k)
  const f = state === 'wind' ? 4 : state === 'attack' ? 5 : Math.floor(t * (state === 'run' ? 11 : 5)) % 4
  c.save()
  c.imageSmoothingEnabled = false
  c.translate(Math.round(x), Math.round(y))
  if (Math.cos(a) < 0) c.scale(-1, 1)
  if (state === 'dead') c.rotate(1.45 * p)
  c.drawImage(sheets[1], f * 80, row * 80, 80, 80, -40, -66, 80, 80)
  relight(c, sheets[1], f * 80, row * 80, 80, 66, x, y, Math.cos(a) < 0)
  if (flash) {
    c.globalCompositeOperation = 'lighter'
    c.drawImage(sheets[1], f * 80, row * 80, 80, 80, -40, -66, 80, 80)
  }
  c.restore()
}
