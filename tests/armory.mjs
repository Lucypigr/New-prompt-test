import { chromium } from 'playwright'
import assert from 'node:assert/strict'
const b = await chromium.launch({
  executablePath: process.env.CHROME_BIN || '/usr/bin/chromium',
  args: ['--no-sandbox'],
})
try {
  for (const [width, height] of [
    [844, 390],
    [568, 320],
    [667, 320],
    [1280, 720],
  ]) {
    const p = await b.newPage({ viewport: { width, height }, isMobile: width < 1000, hasTouch: true })
    p.setDefaultTimeout(4300)
    const errors = []
    p.on('pageerror', (e) => {
      console.log(e.message)
      errors.push(e.message)
    })
    await p.goto('http://localhost:5185')
    await p.waitForSelector('#loading', { state: 'hidden' })
    await p.evaluate(async () => {
      const { generate, gem } = await import('/src/items.ts')
      let seed = 101
      Math.random = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
      const g = game.gear
      for (const id of [100, 103, 112, 120, 201, 203, 214, 225, 217]) g.take(gem(id))
      for (const i of [6, 5, 4, 3, 2, 1, 0]) {
        const item = generate(4, 2, i, g.builds)
        if (i >= 3) {
          g.take(item)
          g.equip(item)
        }
        g.take(generate(4, 2, i, g.builds))
      }
    })
    const tap = (cmd) => p.tap('[data-cmd="' + cmd + '"]')
    const shot = async (name) => {
      await p.waitForTimeout(100)
      console.log(
        width,
        name,
        await p.evaluate(() =>
          Array.from(
            document.querySelectorAll(
              '#vault article,#vault .gcols,#vault .sheet,#vault .side,#vault .detail,#vault .pack,#vault .info',
            ),
          )
            .filter((e) => e.scrollHeight > e.clientHeight + 2 || e.scrollWidth > e.clientWidth + 2)
            .map((e) => [e.className, e.scrollHeight - e.clientHeight, e.scrollWidth - e.clientWidth]),
        ),
      )
      await p.screenshot({ path: 'docs/weapons/' + width + '-' + name + '.png' })
    }
    await p.tap('#bag')
    await shot('bag')
    await tap('character')
    await shot('character')
    await tap('gems')
    await shot('gems')
    await tap('category:primary')
    await p.fill('.finder input', '圖騰')
    await tap('gem:100')
    await tap('link')
    await tap('socket:1')
    await tap('category:fit')
    await p.fill('.finder input', '雙生')
    await tap('gem:203')
    await shot('search')
    await tap('link')
    assert.ok(await p.evaluate(() => game.gear.builds[0].supports.includes(15)))
    await tap('gear')
    const idx = await p.evaluate(() => game.gear.bag.findIndex((o) => o.gem === 103))
    await tap('item:' + idx)
    await tap('match')
    assert.ok(await p.locator('[data-cmd="link"]').isVisible())
    assert.equal(await p.evaluate(() => game.gear.builds[0].skill), 8)
    assert.deepEqual(errors, [])
    await p.close()
  }
} finally {
  await b.close()
}
