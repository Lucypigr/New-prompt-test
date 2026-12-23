import { chromium } from 'playwright'
import assert from 'node:assert/strict'
const browser = await chromium.launch({
  executablePath: process.env.CHROME_BIN || '/usr/bin/chromium',
  args: ['--no-sandbox'],
})
try {
  for (const [width, height] of [
    [568, 320],
    [844, 390],
    [667, 320],
    [1280, 720],
  ]) {
    const p = await browser.newPage({
      viewport: { width, height },
      isMobile: width < 1000,
      hasTouch: width < 1000,
    })
    const errors = []
    p.on('pageerror', (e) => {
      errors.push(e.message)
      console.error(e.message)
    })
    p.setDefaultTimeout(4000)
    await p.routeWebSocket('**/*', () => {})
    await p.addInitScript(() => {
      let seed = 627
      Math.random = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
    })
    await p.goto('http://localhost:5185/')
    await p.waitForFunction(() => window.game)
    const cmd = (c) => '[data-cmd="' + c + '"]'
    const tap = (s) => (width < 1000 ? p.tap(s) : p.click(s))
    const press = (c) => tap(cmd(c))
    const shot = (k) => p.screenshot({ path: 'docs/forge/' + width + '-' + k + '.png' })
    await p.evaluate(() => {
      const g = game.gear
      for (let i = 0; i < 6; i++) g.take(g.roll(3, 1))
      g.take(g.relic(4))
    })
    await tap('#bag')
    await shot('bag')
    assert.ok(
      await p.evaluate(() => {
        const el = document.querySelector('.pack')
        return el.scrollHeight <= el.clientHeight + 1 && el.scrollWidth <= el.clientWidth + 1
      }),
    )
    await p.evaluate(() => {
      const el = document.querySelector('.info')
      el.scrollTop = el.scrollHeight
    })
    if (width === 844) await shot('compare')
    console.log(
      width,
      await p.evaluate(() => [
        game.gear.bag.length,
        game.gear.builds,
        ...Array.from(document.querySelectorAll('#vault section')).map((el) => [
          el.scrollWidth - el.clientWidth,
          el.scrollHeight - el.clientHeight,
        ]),
      ]),
    )
    await press('gems')
    await shot('gems')
    await press('socket:1')
    await shot('supports')
    await press('socket:0')
    await press('gem:7')
    await press('link')
    await press('close')
    await p.reload()
    await p.waitForFunction(() => window.game)
    assert.equal(await p.evaluate(() => game.gear.builds[0].skill), 7)
    assert.deepEqual(errors, [])
    await p.close()
  }
} finally {
  await browser.close()
}
