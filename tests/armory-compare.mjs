import { campaign } from './visit.mjs'
// Serve the unmodified 2fd9fa8 checkout on port 5198 and the current source on port 5185.
import { chromium } from 'playwright'
import assert from 'node:assert/strict'
const browser = await chromium.launch({
  executablePath: process.env.CHROME_BIN || '/usr/bin/chromium',
  args: ['--no-sandbox'],
})
try {
  let save
  for (const [name, url] of [
    ['before', 'http://127.0.0.1:5198/'],
    ['after', 'http://localhost:5185/'],
  ]) {
    const p = await browser.newPage({ viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true })
    await p.routeWebSocket('**/*', () => {})
    if (save) await p.addInitScript((data) => localStorage.setItem('abyssfall.gear.v2', data), save)
    await p.goto(url)
    await p.waitForSelector('#loading', { state: 'hidden' })
    if (!save)
      save = await p.evaluate(async () => {
        const { generate } = await import('/src/items.ts')
        let seed = 182
        const old = Math.random
        Math.random = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
        const g = game.gear
        for (const slot of [0, 1, 2, 3, 4, 5, 6, 0, 2]) g.take(generate(4, slot === 2 ? 2 : 1, slot, g.builds))
        Math.random = old
        return localStorage.getItem('abyssfall.gear.v2')
      })
    assert.equal(await p.evaluate(() => game.gear.failed), false)
    await p.tap('#bag')
    for (const tab of ['bag', 'gems']) {
      if (tab === 'gems') await p.tap('[data-cmd=gems]')
      await p.waitForTimeout(250)
      await p.screenshot({ path: 'docs/pixel/' + name + '-' + tab + '.png' })
    }
    await p.tap('[data-cmd=close]')
    assert.deepEqual(
      await p.evaluate(() => JSON.parse(localStorage.getItem('abyssfall.gear.v2'))),
      JSON.parse(save),
    )
    await campaign(p)
    await p.waitForTimeout(800)
    await p.screenshot({ path: 'docs/pixel/' + name + '-hud.png' })
    await p.close()
  }
  console.log('v2 from 2fd9fa8 round-tripped with all properties intact')
} finally {
  await browser.close()
}
