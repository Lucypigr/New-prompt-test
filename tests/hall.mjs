import { chromium } from 'playwright'
import assert from 'node:assert/strict'
const b = await chromium.launch({
  executablePath: process.env.CHROME_BIN || '/usr/bin/chromium',
  args: ['--no-sandbox'],
})
try {
  for (const [width, height] of [
    ...(process.env.TALL
      ? [
          [320, 568],
          [390, 844],
          [430, 932],
        ]
      : []),
    [844, 390],
    [568, 320],
    [667, 320],
    [1280, 720],
  ]) {
    const p = await b.newPage({ viewport: { width, height }, hasTouch: true, isMobile: width < 1000 })
    p.setDefaultTimeout(3800)
    const errors = []
    p.on('pageerror', (e) => {
      errors.push(e.message)
      console.log(e.message)
    })
    await p.goto('http://localhost:5185/')
    const ready = async () => {
      await p.waitForSelector('#loading', { state: 'hidden' })
      await p.waitForTimeout(340)
    }
    await ready()
    const shot = (name) =>
      p.screenshot({ path: (process.env.OUT || 'docs/guild/') + width + '-' + name + '.png' })
    const station = async (x, y) => {
      const [a, b] = await p.evaluate(
        ([x, y]) => {
          const c = game.camera,
            r = document.querySelector('#view').getBoundingClientRect()
          return [r.left + ((x - c.x) * r.width) / c.w, r.top + ((y - c.y) * r.height) / c.h]
        },
        [x, y],
      )
      await p.touchscreen.tap(a, b)
      await p.waitForTimeout(100)
    }
    await shot('hall')
    await station(184, 155)
    await shot('workshop')
    const cmd = (k) => p.tap('[data-cmd="' + k + '"]')
    const opt = (i) => p.locator('#options button').nth(i).tap()
    await opt(0)
    assert.equal(await p.evaluate(() => game.gear.bag[0].gem), 100)
    await opt(2)
    await p.tap('#fate')
    await opt(1)
    await p.locator('#whBag button').first().tap()
    await p.tap('[data-op=store]')
    await p.tap('[data-op=close]')
    await p.reload()
    await ready()
    assert.equal(await p.evaluate(() => game.gear.reserve[0].gem), 100)
    await p.tap('#fate')
    await opt(1)
    await p.locator('#whGrid button').first().tap()
    await shot('stash')
    await p.tap('[data-op=take]')
    await p.tap('[data-op=close]')
    await p.tap('#bag')
    await cmd('gems')
    await cmd('socket:0')
    await cmd('gem:100')
    await cmd('link')
    await shot('link')
    await cmd('close')
    await p.reload()
    await ready()
    assert.equal(await p.evaluate(() => game.gear.builds[0].skill), 8)
    await station(214, 226)
    await p.locator('.skill').first().tap()
    await p.waitForTimeout(900)
    await shot('range')
    assert.ok(await p.evaluate(() => game.combat.dealt > 0 && game.combat.training))
    await station(214, 226)
    await station(312, 126)
    await opt(1)
    await p.waitForTimeout(1650)
    assert.ok(await p.evaluate(() => game.combat.enemies.some((e) => e.level === 2)))
    await p.tap('#pause')
    await p.locator('#options button').last().tap()
    await p.waitForTimeout(300)
    await station(410, 226)
    await shot('record')
    assert.deepEqual(errors, [])
    console.log('workshop / storage / range / hard / return', width)
    await p.close()
  }
} finally {
  await b.close()
}
