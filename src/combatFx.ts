// Orthographic pixel VFX. Each spine is frozen when cast so lightning never jumps target.
export type Pt = { x: number; y: number }
export const colors = [
  '#ff882b',
  '#74edff',
  '#cab2ff',
  '#7fffd9',
  '#a1ec4a',
  '#ffcd76',
  '#54e8cd',
  '#ee94ff',
  '#ff504b',
  '#ffeaa5',
]
type F = {
  k: string
  x: number
  y: number
  a: number
  r: number
  col: number
  t: number
  max: number
  label: string
  seed: number
}
export const tau = 2 * Math.PI
export class Effects {
  constructor(private random: () => number = () => Math.random()) {}
  slots: F[] = []
  head = 0
  sparks: F[] = []
  cursor = 0
  clear() {
    this.slots.length = this.sparks.length = this.cursor = this.head = 0
  }
  put(k: string, x: number, y: number, a: number, r: number, col: number, max: number, label = '') {
    const spark = k === 'spark',
      list = spark ? this.sparks : this.slots
    const i = spark ? this.cursor++ % 260 : this.head++ % 128
    const f = list[i] ?? (list[i] = { k, x, y, a, r, col, max, t: 0, label, seed: 0 })
    f.k = k
    f.x = x
    f.y = y
    f.a = a
    f.r = r
    f.col = col
    f.t = 0
    f.max = max
    f.label = label
    f.seed = this.random() * 99
  }
  burst(x: number, y: number, col: number, n = 8, angle = this.random() * tau, spread = tau) {
    for (let i = 0; i < n; i++)
      this.put(
        'spark',
        x,
        y,
        angle + (this.random() - 0.5) * spread,
        5 + this.random() * 23,
        col,
        0.16 + this.random() * 0.24,
      )
  }
  update(dt: number) {
    for (const f of this.slots) if (f.t < f.max) f.t += dt
    for (const f of this.sparks) if (f.t < f.max) f.t += dt
  }
  private haze = new Map<number, HTMLCanvasElement>()
  private shine(
    c: CanvasRenderingContext2D,
    x: number,
    y: number,
    size: number,
    col: number,
    strength: number,
  ) {
    let b = this.haze.get(col)
    if (!b) {
      b = document.createElement('canvas')
      b.width = b.height = 64
      const d = b.getContext('2d')!,
        radial = d.createRadialGradient(32, 32, 0, 32, 32, 32)
      radial.addColorStop(0, colors[col])
      radial.addColorStop(0.45, colors[col] + '65')
      radial.addColorStop(1, colors[col] + '00')
      d.fillStyle = radial
      d.fillRect(0, 0, 64, 64)
      this.haze.set(col, b)
    }
    c.save()
    c.globalCompositeOperation = 'lighter'
    c.globalAlpha = strength
    c.drawImage(b, x - size, y - size, 2 * size, 2 * size)
    c.restore()
  }
  // Cache the animated trail and core, retaining the additive glow as a separate pass.
  private static trails = new Map<number, HTMLCanvasElement>()
  orb(
    c: CanvasRenderingContext2D,
    x: number,
    y: number,
    a: number,
    col: number,
    t: number,
    hostile: boolean,
  ) {
    this.shine(c, x, y, 22, col, 0.66)
    if (!hostile) {
      const frame = Math.floor(((((t * 28) / tau) % 1) + 1) * 12) % 12
      let strip = Effects.trails.get(col)
      if (!strip) {
        strip = document.createElement('canvas')
        strip.width = 32 * 12
        strip.height = 24
        const ctx = strip.getContext('2d')!
        for (let i = 0; i < 12; i++) this.core(ctx, 32 * i + 24, 12, 0, col, (i * tau) / 12 / 28, false)
        Effects.trails.set(col, strip)
      }
      c.save()
      c.translate(x, y)
      c.rotate(a)
      c.drawImage(strip, frame * 32, 0, 32, 24, -24, -12, 32, 24)
      c.restore()
      return
    }
    this.core(c, x, y, a, col, t, true)
  }
  private core(
    c: CanvasRenderingContext2D,
    x: number,
    y: number,
    a: number,
    col: number,
    t: number,
    hostile: boolean,
  ) {
    c.save()
    c.translate(x, y)
    c.rotate(a)
    c.fillStyle = colors[col]
    if (hostile) {
      c.fillStyle = '#661429'
      c.fillRect(-5, -3, 10, 6)
      c.fillRect(-3, -5, 6, 10)
      c.fillStyle = '#ff504b'
      c.fillRect(-4, -2, 8, 4)
      c.fillRect(-2, -4, 4, 8)
      c.fillStyle = '#fff2bc'
      c.fillRect(-3, -1, 6, 2)
      c.fillRect(-1, -3, 2, 6)
    } else {
      for (let j = 0; j < 6; j++) {
        c.globalAlpha = 0.16 + j * 0.155
        const r = j * 0.76 + 1,
          dx = -18 + j * 3,
          dy = Math.round(Math.sin(t * 28 + j) * 2)
        c.fillRect(dx, dy - r, 5, 2 * r)
        c.fillRect(dx - 4, dy + Math.sign(Math.cos(j * 28)) * (r + 2), 2, 1)
      }
      c.globalAlpha = 1
      c.fillRect(-5, -3, 9, 7)
      c.fillRect(-3, -5, 5, 10)
      c.fillStyle = col === 0 ? '#ffdf52' : '#e1ffb9'
      c.fillRect(-7, -1, 11, 3)
      c.fillRect(-3, -3, 5, 6)
      c.fillStyle = '#fffff7'
      c.fillRect(-3, -1, 5, 3)
    }
    c.restore()
  }
  draw(c: CanvasRenderingContext2D) {
    c.save()
    c.lineCap = 'round'
    for (const f of this.slots) {
      if (f.t >= f.max) continue
      const { x, y, a, r, col, k } = f,
        u = f.t / f.max,
        q = 1 - u,
        v = 1 - q * q,
        ink = colors[col]
      const C = Math.cos(a),
        S = Math.sin(a)
      c.globalAlpha = Math.min(1, q * 2)
      c.strokeStyle = c.fillStyle = ink
      if (k === 'text') {
        c.font = (col === 9 ? 'bold 11px' : 'bold 9px') + ' monospace'
        c.textAlign = 'center'
        c.lineWidth = 2
        c.strokeStyle = '#150f23'
        c.strokeText(f.label, x, y - v * 17)
        c.fillText(f.label, x, y - v * 17)
      } else if (k === 'blade') {
        // Contact is frame two of the baked strike. The edge starts at the
        // extended blade, with its fading trail on the wind-up side.
        c.save()
        c.translate(x, y)
        c.rotate(a)
        if (C < -0.38) c.scale(1, -1)
        const end = v * 1.17,
          span = 1.24 * q + 0.12
        for (let layer = 0; layer < 3; layer++) {
          const R = r - layer * 2
          c.globalAlpha = q * (layer === 0 ? 0.98 : layer === 1 ? 0.67 : 0.35)
          c.fillStyle = layer === 0 ? '#fffbe0' : ink
          c.beginPath()
          for (let j = 0; j <= 24; j++) {
            const angle = end - (span * j) / 24
            c.lineTo(Math.round(R * Math.cos(angle)), Math.round(R * Math.sin(angle)))
          }
          for (let j = 24; j >= 0; j--) {
            const angle = end - (span * j) / 24,
              ri = R - (1 - j / 24) * 3
            c.lineTo(Math.round(ri * Math.cos(angle)), Math.round(ri * Math.sin(angle)))
          }
          c.fill()
        }
        c.restore()
      } else if (k === 'arc' || k === 'spin') {
        const arc = k === 'arc',
          len = arc ? 2.55 : tau
        c.save()
        c.translate(x, y)
        c.scale(1, 0.89)
        for (let l = 0; l < 2; l++) {
          const offset = arc ? a - len / 2 + v * len : a + u * tau + l * Math.PI
          const R = l && arc ? r * 0.76 : r
          c.globalAlpha = (l && arc ? 0.4 : 1) * q
          c.lineWidth = 1
          c.beginPath()
          for (let j = 0; j < 28; j++) {
            const s = j / 27,
              A = offset - s * Math.min(2.55, len * (0.1 + u * 2))
            c.lineTo(Math.round(R * Math.cos(A)), Math.round(R * Math.sin(A)))
          }
          for (let j = 27; j >= 0; j--) {
            const s = j / 27,
              A = offset - s * Math.min(2.55, len * (0.1 + u * 2)),
              B = R - (1 - s) * 9
            c.lineTo(Math.round(B * Math.cos(A)), Math.round(B * Math.sin(A)))
          }
          c.fill()
          c.strokeStyle = '#fffbe4'
          c.beginPath()
          c.arc(0, 0, R - 1, offset - 0.85, offset)
          c.stroke()
        }
        c.restore()
      } else if (k === 'bolt' || k === 'beam') {
        const points = Math.max(3, Math.floor(r / 5.5))
        c.beginPath()
        c.moveTo(x, y)
        for (let i = 1; i <= points; i++) {
          const d = (i * r) / points,
            h =
              i === points || k === 'beam'
                ? 0
                : Math.sin(f.seed + i * 13.73) * 4 + Math.sin(f.seed * i * 2.37) * 4
          c.lineTo(Math.round(x + C * d - S * h), Math.round(y + S * d + C * h))
        }
        c.globalAlpha = 0.28 * q
        c.lineWidth = (k === 'beam' ? 14 : 7) * q
        c.stroke()
        c.globalAlpha = Math.min(1, 2 * q)
        c.lineWidth = (k === 'beam' ? 7 : 3) * q
        c.stroke()
        c.strokeStyle = '#fffff4'
        c.lineWidth = 1 + q
        c.stroke()
        if (k === 'bolt') {
          c.lineWidth = 1
          c.strokeStyle = ink
          for (let i = 0; i < points; i += 6) {
            const d = (i * r) / points,
              h = Math.cos(f.seed + i) * 10
            c.beginPath()
            c.moveTo(x + C * d, y + S * d)
            c.lineTo(x + C * (d + 6) - S * h, y + S * (d + 6) + C * h)
            c.lineTo(x + C * (d + 12) - S * h * 0.7, y + S * (d + 12) + C * h * 0.7)
            c.lineTo(x + C * (d + 18) - S * h * 1.8, y + S * (d + 18) + C * h * 1.8)
            c.stroke()
          }
        }
      } else {
        if (k !== 'ring') this.shine(c, x, y, r * 1.35, col, 0.26 * q)
        const R = Math.max(1, r * (0.24 + 0.76 * v))
        c.beginPath()
        c.ellipse(x, y, R, 0.78 * R, 0, 0, tau)
        c.globalAlpha = 0.19 * q
        c.fill()
        c.globalAlpha = k === 'boom' ? 0.75 * q : q
        c.lineWidth = 2 + q * 2
        c.stroke()
        c.strokeStyle = '#fffeed'
        c.lineWidth = 1
        c.stroke()
        if (k === 'ice' || k === 'boom') {
          const ice = k === 'ice'
          if (ice && r >= 36) {
            c.save()
            c.translate(x, y)
            c.rotate(u * 0.85)
            c.strokeStyle = '#d3fbff'
            c.globalAlpha = q * 0.75
            c.beginPath()
            c.arc(0, 0, R * 0.76, 0, tau)
            c.stroke()
            for (let j = 0; j < 6; j++) {
              c.rotate(tau / 6)
              c.beginPath()
              c.moveTo(R * 0.33, 0)
              c.lineTo(R * 0.81, 0)
              c.moveTo(R * 0.62, -R * 0.14)
              c.lineTo(R * 0.46, 0)
              c.lineTo(R * 0.62, R * 0.14)
              c.moveTo(R * 0.84, -R * 0.05)
              c.lineTo(R * 0.94, 0)
              c.lineTo(R * 0.84, R * 0.05)
              c.stroke()
            }
            c.restore()
          }
          for (let j = 0; j < 14; j++) {
            const A = f.seed + (j * tau) / 14,
              d = R * (0.88 + 0.13 * Math.cos(j * 2)),
              X = x + Math.cos(A) * d,
              Y = y + Math.sin(A) * d * 0.96
            const b = 2 + q * 3,
              H = (ice ? 22 : 9) * Math.sin(Math.PI * u) * (0.8 + 0.25 * Math.cos(j * 3))
            c.beginPath()
            c.moveTo(X - b, Y)
            c.lineTo(X + Math.cos(A) * b, Y - H)
            c.lineTo(X + b, Y)
            c.lineTo(X, Y + b)
            c.fill()
            if (ice) {
              c.fillStyle = '#ebffff'
              c.beginPath()
              c.moveTo(X, Y + b)
              c.lineTo(X + Math.cos(A) * b, Y - H)
              c.lineTo(X + b, Y)
              c.fill()
              c.fillStyle = ink
            }
            c.strokeStyle = '#fffbe1'
            c.beginPath()
            c.moveTo(X - b, Y)
            c.lineTo(X + Math.cos(A) * b, Y - H)
            c.stroke()
          }
        }
      }
    }
    for (const f of this.sparks) {
      if (f.t >= f.max) continue
      const u = f.t / f.max,
        d = f.r * (1 - (1 - u) ** 2)
      c.fillStyle = u < 0.2 ? '#fffddf' : colors[f.col]
      c.globalAlpha = Math.min(1, 2 - 2 * u)
      c.fillRect(
        Math.round(f.x + Math.cos(f.a) * d),
        Math.round(f.y + Math.sin(f.a) * d + u * u * 9),
        u < 0.65 ? 2 : 1,
        2,
      )
    }
    c.restore()
  }
}
