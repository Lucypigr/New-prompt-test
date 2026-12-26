import { chromium } from 'playwright'
import { mkdirSync, writeFileSync } from 'node:fs'
import assert from 'node:assert/strict'
const out = process.env.OUT || '../scratch/timing'
mkdirSync(out, { recursive: true })
const browser = await chromium.launch({
  executablePath: process.env.CHROME_BIN || '/usr/bin/chromium',
  args: ['--no-sandbox'],
})
const results = []
try {
  for (const [width, height] of [
    [844, 390],
    [390, 844],
  ]) {
    for (const port of [5194, 5185]) {
      const p = await browser.newPage({ viewport: { width, height }, hasTouch: true, isMobile: true })
      const session = await p.context().newCDPSession(p)
      await p.routeWebSocket('**/*', () => {})
      await p.route('**/src/main.ts*', async (route) => {
        const response = await route.fetch()
        await route.fulfill({
          response,
          body:
            (await response.text()) +
            `
window.visit=async i=>{
 const t=performance.now()
 gear.initiate(3); identify(3); gear.depth=4;gear.village=i;gear.refresh()
 await village.prepare(i)
 base(true)
 return performance.now()-t
}`,
        })
      })
      await p.goto('http://127.0.0.1:' + port)
      await p.waitForFunction(() => window.visit && document.querySelector('#loading').hidden)
      const ready = await p.evaluate(() => performance.now())
      for (let i = 0; i < 4; i++) {
        const prepare = await p.evaluate((i) => window.visit(i), i)
        await p.keyboard.down('a')
        const metrics = await p.evaluate(async (i) => {
          const raf = () => new Promise(requestAnimationFrame)
          for (let j = 0; j < 20; j++) await raf()
          let last = await raf(),
            times = []
          for (let j = 0; j < 150; j++) {
            const now = await raf()
            times.push(now - last)
            last = now
          }
          const image = performance
            .getEntriesByType('resource')
            .find((r) => r.name.includes('/town' + i + '.webp'))
          return {
            fps: 150000 / times.reduce((a, b) => a + b),
            p95: times.sort((a, b) => a - b)[142],
            bytes: image.encodedBodySize,
            atlas: image.duration,
            x: game.combat.hero.x,
          }
        }, i)
        await p.keyboard.up('a')
        assert.ok(metrics.x < 240)
        await session.send('HeapProfiler.collectGarbage')
        const heap = await session.send('Runtime.getHeapUsage')
        const row = {
          width,
          height,
          i,
          old: port === 5194,
          ready,
          prepare,
          ...metrics,
          jsMiB: heap.usedSize / 1048576,
          backingMiB: heap.backingStorageSize / 1048576,
        }
        results.push(row)
        console.log(i, width, port, metrics.fps)
        writeFileSync(out + '/towns.json', JSON.stringify(results, null, 2) + '\n')
      }
      await p.close()
    }
  }
} finally {
  await browser.close()
}
