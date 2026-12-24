// Measure browser event dispatch to the first animation callback with an open menu.
import { chromium } from 'playwright'
import { writeFileSync } from 'node:fs'
import assert from 'node:assert/strict'
const browser = await chromium.launch({
  executablePath: process.env.CHROME_BIN || '/usr/bin/chromium',
  args: ['--no-sandbox'],
})
const root = process.env.GAME_URL || 'http://127.0.0.1:5185/'
const results = []
try {
  for (const width of [844, 390])
    for (const quality of [0, 3]) {
      const p = await browser.newPage({
        hasTouch: true,
        isMobile: true,
        viewport: { width, height: width === 844 ? 390 : 844 },
      })
      await p.addInitScript((q) => localStorage.setItem('abyss.light.1', q), String(quality))
      await p.goto(root)
      await p.waitForSelector('#loading', { state: 'hidden' })
      await p.evaluate(() => {
        const panel = document.querySelector('#loadout')
        window.samples = []
        document.querySelector('#configure').addEventListener('pointerdown', () => {
          if (!panel.hidden) return
          const start = performance.now()
          const measure = () => {
            if (panel.hidden) requestAnimationFrame(measure)
            else samples.push(+(performance.now() - start).toFixed(2))
          }
          requestAnimationFrame(measure)
        })
      })
      for (let i = 0; i < 21; i++) {
        await p.tap('#configure')
        await p.waitForFunction((n) => samples.length > n, i)
        await p.tap('#loadout [data-exit]')
        await p.waitForSelector('#loadout', { state: 'hidden' })
      }
      const times = await p.evaluate(() => samples.slice(1).sort((a, b) => a - b))
      assert.equal(times.length, 20)
      const record = { width, quality, times, median: (times[9] + times[10]) / 2, p95: times[18] }
      results.push(record)
      console.log(width, quality, record.median, record.p95)
      await p.context().close()
    }
  writeFileSync(new URL('touch.json', import.meta.url), JSON.stringify(results, null, 2) + '\n')
} finally {
  await browser.close()
}
