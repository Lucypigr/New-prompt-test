// The atlas uses front and rear stance rows per actor. Mirror at the feet.
const art = new Image()
export const actorReady = new Promise<void>((resolve, reject) => {
  art.onload = () => resolve()
  art.onerror = () => reject(new Error('Actor atlas unavailable'))
})
art.src = new URL('actors.png', document.baseURI).href
const hit = document.createElement('canvas')
hit.width = hit.height = 96
const brush = hit.getContext('2d')!
// Rows 18–20 complete the hero's eight mirrored directions.
const heroRows = [18, 1, 0, 19, 20]
const gait = [13, 10, 7, 14, 15, 7, 8, 8, 10]
const poses: Record<string, number> = { idle: 0, run: 1, wind: 2, attack: 3, dash: 4, hurt: 5, dead: 6 }

export function actor(
  c: CanvasRenderingContext2D,
  kind: number,
  x: number,
  y: number,
  angle: number,
  time: number,
  state: string,
  progress: number,
  flash: boolean,
) {
  if (!art.naturalWidth) return
  const pose = poses[state] ?? 0
  let frame =
    pose < 2
      ? Math.floor(time * (pose === 1 ? gait[kind + 1] : 4) + (kind + 1) * 1.6) % 6
      : Math.min(5, Math.floor(Math.max(0, progress || 0) * 6))
  // Hold extension over the contact window for all three combo timings.
  if (pose === 3 && kind === -1) {
    frame =
      progress < 0.12
        ? 0
        : progress < 0.24
          ? 1
          : progress < 0.5
            ? 2
            : progress < 0.66
              ? 3
              : progress < 0.82
                ? 4
                : 5
  }
  const sx = (pose * 6 + frame) * 96
  const sector =
    kind === -1 ? Math.round((Math.atan2(Math.sin(angle), Math.abs(Math.cos(angle))) * 4) / Math.PI) : 0
  const sy = (kind === -1 ? heroRows[sector + 2] : (kind + 1) * 2 + Number(Math.sin(angle) < -0.32)) * 96
  c.save()
  c.translate(x, y)
  if (Math.abs(sector) !== 2 && Math.cos(angle) < 0) c.scale(-1, 1)
  c.drawImage(art, sx, sy, 96, 96, -48, -72, 96, 96)
  if (flash) {
    brush.clearRect(0, 0, 96, 96)
    brush.drawImage(art, sx, sy, 96, 96, 0, 0, 96, 96)
    brush.globalCompositeOperation = 'source-in'
    brush.fillStyle = '#fff5cf99'
    brush.fillRect(0, 0, 96, 96)
    brush.globalCompositeOperation = 'source-over'
    c.drawImage(hit, -48, -72)
  }
  c.restore()
}
