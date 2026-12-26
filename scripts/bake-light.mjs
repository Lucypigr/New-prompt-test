// Run against the project Vite server. Only derived light maps are written.
import { chromium } from 'playwright'
import { writeFileSync } from 'node:fs'
const b = await chromium.launch({
  executablePath: process.env.CHROME_BIN || '/usr/bin/chromium',
  args: ['--no-sandbox'],
})
try {
  const p = await b.newPage()
  await p.routeWebSocket('**/*', () => {})
  await p.goto(process.env.GAME_URL || 'http://127.0.0.1:5185')
  for (const id of ['town0', 'town1', 'town2', 'town3', 'regions', 'chapel', 'throne']) {
    if (process.env.TOWNS && !id.startsWith('town')) continue
    const data = await p.evaluate(async (id) => {
      const town = id.startsWith('town'),
        rift = id === 'regions'
      const im = new Image()
      im.src = './' + id + (town ? '.webp' : '.png')
      await im.decode()
      const a = document.createElement('canvas'),
        w = (a.width = town ? 1280 : rift ? 624 : 1248),
        h = (a.height = town ? 896 : rift ? 3328 : 832)
      const c = a.getContext('2d', { willReadFrequently: true })
      let map
      if (town) {
        map = await (await fetch('/src/' + id + '.json', { headers: { Accept: 'application/json' } })).json()
        c.drawImage(im, 0, 0)
        const [l, t] = map.bounds
        for (const [x, y, ox, oy, r, s, u, v] of map.sprites)
          c.drawImage(im, u, v, r, s, x + ox - l, y + oy - t, r, s)
      } else c.drawImage(im, 0, 0, w, h)
      const p = c.getImageData(0, 0, w, h).data
      const out = c.createImageData(w, h),
        o = out.data
      const height = new Float32Array(w * h)
      for (let j = 0; j < height.length; j++)
        height[j] = (p[j * 4] * 3 + p[j * 4 + 1] * 6 + p[j * 4 + 2]) * 0.1
      for (let j = 0; j < o.length; j += 4) {
        o[j] = o[j + 1] = o[j + 2] = 128
        o[j + 3] = 255
      }
      const lamps = []
      // Estimate signed slope and cavity from two scales. Bright, saturated clusters
      // supply the emission mask. Quantize the half-grey hard-light signal to compress sparse light texels.
      for (let y = 4; y < h - 4; y++)
        for (let x = 4; x < w - 4; x++) {
          if (rift && (y % 416 < 4 || y % 416 >= 412)) continue
          const i = y * w + x,
            j = 4 * i,
            l = height[i]
          const dx = height[i + 1] - height[i - 1],
            dy = height[i + w] - height[i - w]
          const avg = (height[i + 4] + height[i - 4] + height[i + 4 * w] + height[i - 4 * w]) * 0.25
          const edge = (dy * 0.68 + dx * 0.32) * Math.min(1, l / 54)
          const highlight = Math.max(0, Math.min(1, (l - 38) / 105))
          const cavity = Math.max(0, avg - l)
          const spec = Math.max(0, l - avg)
          const signed = edge * 0.48 + spec * 0.44 - cavity * 0.77
          const emit = l > 135 && Math.max(p[j], p[j + 1], p[j + 2]) > 196
          if (emit && x % 3 === 0 && y % 3 === 0) lamps.push([x, y, p[j], p[j + 1], p[j + 2]])
          const a = emit
            ? 65
            : signed > 0
              ? Math.min(84, signed * (0.46 + highlight))
              : Math.max(-104, signed)
          if (Math.abs(a) < 10) continue
          const v = 128 + Math.round(a / 12) * 6
          o[j] = o[j + 1] = o[j + 2] = v
        }
      c.putImageData(out, 0, 0)
      for (const [x, y, r, g, b] of lamps) {
        const col = r > b ? '255,146,35' : g > b ? '76,255,155' : '93,192,255'
        const radius = town ? 14 : rift ? 9 : 21
        const grad = c.createRadialGradient(x, y, 0, x, y, radius)
        grad.addColorStop(0, 'rgba(' + col + ',.074)')
        grad.addColorStop(1, 'rgba(' + col + ',0)')
        c.fillStyle = grad
        c.fillRect(x - radius, y - radius, radius * 2, radius * 2)
      }
      if (town) {
        const { bakeTown } = await import('/src/radiance.ts')
        const raw = new Image()
        raw.src = a.toDataURL()
        await raw.decode()
        c.drawImage(im, 0, 0)
        bakeTown(c, Number(id.at(-1)), map, im, raw)
        const lit = c.getImageData(0, 0, w, h)
        const v = lit.data
        // Invert hard-light per channel. Half grey preserves the authored colour.
        for (let j = 0; j < v.length; j += 4)
          for (let k = j; k < j + 3; k++) {
            const base = p[k],
              delta = v[k] - base
            v[k] = 128 + (127 * delta) / Math.max(1, delta >= 0 ? 255 - base : base)
          }
        c.putImageData(lit, 0, 0)
      }
      return a.toDataURL('image/webp', town ? 0.83 : 0.64).split(',')[1]
    }, id)
    const buf = Buffer.from(data, 'base64')
    console.log(id, buf.length)
    writeFileSync('public/light-' + id + '.webp', buf)
  }
} finally {
  await b.close()
}
