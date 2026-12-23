import { campaign } from './visit.mjs'
// Serve 2a3526b on 5199 and current on 5185. Alternate order to reduce warm-up bias.
import { chromium } from 'playwright'
import { writeFileSync } from 'node:fs'
import assert from 'node:assert/strict'
const b = await chromium.launch({
  executablePath: process.env.CHROME_BIN || '/usr/bin/chromium',
  args: ['--no-sandbox'],
})
const samples = []
try {
  for (const port of [5199, 5185, 5185, 5199]) {
    const page = await b.newPage({ viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true })
    await page.addInitScript(() => {
      let seed = 1834
      Math.random = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
    })
    await page.routeWebSocket('**/*', () => {})
    await page.goto('http://127.0.0.1:' + port + '/')
    await page.waitForSelector('#loading', { state: 'hidden' })
    await campaign(page)
    await page.waitForTimeout(550)
    const q = await page.locator('.skill').first().boundingBox()
    const c = await page.context().newCDPSession(page)
    await c.send('Input.dispatchTouchEvent', {
      type: 'touchStart',
      touchPoints: [{ x: q.x + q.width / 2, y: q.y + q.height / 2 }],
    })
    const result = await page.evaluate(
      () =>
        new Promise((resolve) => {
          const stamps = []
          function tick(t) {
            stamps.push(t)
            if (t - stamps[0] < 6000) return requestAnimationFrame(tick)
            const sorted = stamps
              .slice(1)
              .map((v, i) => v - stamps[i])
              .sort((a, b) => a - b)
            resolve({
              fps: +((sorted.length * 1000) / (t - stamps[0])).toFixed(1),
              p95Ms: +sorted[Math.floor(sorted.length * 0.95)].toFixed(1),
              alive: game.combat.hero.hp > 0,
              spent: game.combat.hero.mp < game.gear.stats.mp,
            })
          }
          requestAnimationFrame(tick)
        }),
    )
    console.log(port, result)
    assert.ok(result.alive && result.spent)
    samples.push({ version: port === 5199 ? '2a3526b' : 'wardrobe', ...result })
    await page.close()
  }
  writeFileSync('docs/outfit/combat.json', JSON.stringify(samples, null, 2) + '\n')
} finally {
  await b.close()
}
