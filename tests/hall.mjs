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
    const shot = (name) => p.screenshot({ path: 'docs/guild/' + width + '-' + name + '.png' })
    const station = async (x, y) => {
      const w =
        width < 1000 ? Math.min(624, Math.max((272 * width) / height, Math.min(500, (366 * width) / height))) : 500
      const v = (w * height) / width
      await p.touchscreen.tap(
        width / 2 + ((x - 312) * width) / w,
        ((y - Math.min(Math.max(28, 164 - v / 2), 416 - v)) * width) / w,
      )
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
    await station(440, 156)
    await opt(0)
    await opt(2)
    await p.reload()
    await ready()
    assert.equal(await p.evaluate(() => game.gear.reserve[0].gem), 100)
    await station(440, 156)
    await p.locator('#counter nav button').last().tap()
    await shot('stash')
    await opt(0)
    await opt(1)
    await p.tap('#gems')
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
    await opt(2)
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
