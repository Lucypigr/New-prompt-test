import { collection } from './wardrobe'
// Cosmetic clock only. The combat death transition is the sole producer.
let page: HTMLImageElement | undefined
export function prepareEchoes() {
  if (!page) {
    page = new Image()
    page.src = './echoes.webp'
  }
  return page
}
const pool = Array.from({ length: 14 }, () => ({ id: -1, x: 0, y: 0, start: 0, tier: 0 }))
export function clearEchoes() {
  for (const e of pool) e.id = -1
}
export function burst(x: number, y: number, t: number, tier: number) {
  if (!collection?.detail || collection.finish < 0) return
  prepareEchoes()
  const budget = collection.detail === 1 ? 5 : pool.length
  let chosen = -1
  for (let i = 0; i < budget; i++) {
    const e = pool[i]
    if (e.id < 0 || t - e.start >= 0.87) {
      chosen = i
      break
    }
    if (e.tier < tier) chosen = i
  }
  if (chosen < 0) return
  const e = pool[chosen]
  e.id = collection.finish
  e.x = x
  e.y = y
  e.start = t
  e.tier = tier
}
export function drawEcho(
  c: CanvasRenderingContext2D,
  id: number,
  step: number,
  x: number,
  y: number,
  size = 64,
) {
  if (!page?.naturalWidth) return
  c.drawImage(
    page,
    step * 64,
    id * 64,
    64,
    64,
    Math.round(x - size / 2),
    Math.round(y - size * 0.7),
    size,
    size,
  )
}
export function echoes(c: CanvasRenderingContext2D, t: number) {
  if (!collection?.detail || collection.finish < 0) return
  prepareEchoes()
  for (const e of pool) {
    if (e.id < 0) continue
    if (t < e.start + 0.2) continue
    const f = Math.floor((t - e.start - 0.2) * 24)
    if (f >= 16 || f < 0 || collection.finish !== e.id) {
      e.id = -1
      continue
    }
    drawEcho(c, e.id, f, e.x, e.y - 7, (collection.detail === 1 ? 44 : 56) + e.tier * 16)
  }
}
