import { chromium } from 'playwright'
import { writeFileSync, mkdirSync } from 'node:fs'
import assert from 'node:assert/strict'
const dir = process.env.OUT || '../scratch'
mkdirSync(dir, { recursive: true })
const b = await chromium.launch({
  executablePath: process.env.CHROME_BIN || '/usr/bin/chromium',
  args: ['--no-sandbox'],
})
try {
  const p = await b.newPage({ viewport: { width: 844, height: 390 }, isMobile: true, hasTouch: true })
  await p.goto('http://127.0.0.1:5185')
  await p.waitForFunction(() => window.game && document.querySelector('#loading').hidden)
  const { sheet, frames } = await p.evaluate(async () => {
    const { outfit } = await import('/src/inventory.ts')
    const { bases } = await import('/src/items.ts')
    const page = document.createElement('canvas')
    page.width = 12 * 80
    page.height = 12 * 80
    const c = page.getContext('2d')
    c.fillStyle = '#2a2836'
    c.fillRect(0, 0, page.width, page.height)
    const ctx = document.createElement('canvas')
    ctx.width = ctx.height = 96
    const g = ctx.getContext('2d', { willReadFrequently: true })
    let frames = 0
    for (let n = 0; n < 6; n++) {
      const kit = outfit(n).map((it) => it && { ...it, starter: true })
      game.identify(n)
      const hash = () =>
        g.getImageData(0, 0, 96, 96).data.reduce((h, v) => Math.imul(h ^ v, 16777619), 2166136261)
      function paint(items, look = -1) {
        g.clearRect(0, 0, 96, 96)
        g.drawImage(game.dressed(1, 0, 0, items, n, look), 0, 0)
        return hash()
      }
      const rest = paint(kit)
      for (let slot = 0; slot < 5; slot++) {
        const change = kit.slice()
        change[slot] = kit[slot] ? null : { slot, base: bases[slot][0].name }
        if (paint(change) === rest) throw Error('invisible change ' + n + ' ' + slot)
        if (slot === 1 || slot === 2) {
          change[slot] = { ...kit[slot], starter: false }
          if (paint(change) === rest) throw Error('same base did not change')
        }
        if (paint(kit) !== rest) throw Error('restore')
      }
      if (paint(kit, 0) === rest || paint(kit) !== rest) throw Error('cosmetics')
      for (let d = 0; d < 8; d++)
        for (const [j, state] of ['idle', 'run', 'wind', 'attack', 'dash', 'hurt', 'dead', 'cast'].entries())
          for (let k = 0; k < 6; k++) {
            g.clearRect(0, 0, 96, 96)
            game.actor(
              g,
              -1,
              48,
              72,
              (d * Math.PI) / 4,
              (k + 0.1) / (j === 0 ? 4 : [11, 16, 14, 12, 10, 13][n]),
              state,
              [0.06, 0.18, 0.39, 0.58, 0.74, 0.92][k],
              false,
              kit,
            )
            const rgba = g.getImageData(0, 0, 96, 96).data
            if (!rgba.some(Boolean) || rgba.slice(0, 384).some(Boolean) || rgba.slice(-384).some(Boolean))
              throw Error([n, d, j, k].join(' '))
            frames++
            if ((d === 1 && (j === 1 || j === 3)) || (d === 7 && (j === 4 || j === 7)))
              c.drawImage(
                ctx,
                8,
                12,
                80,
                80,
                80 * (k + 6 * Number(j === 3 || j === 7)),
                (2 * n + Number(d === 7)) * 80,
                80,
                80,
              )
          }
    }
    return { sheet: page.toDataURL(), frames }
  })
  assert.equal(frames, 2304)
  writeFileSync(dir + '/steps.png', Buffer.from(sheet.split(',')[1], 'base64'))
  console.log(frames)
} finally {
  await b.close()
}
