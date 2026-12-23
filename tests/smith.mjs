import { campaign } from './visit.mjs'
import { chromium } from 'playwright'
import assert from 'node:assert/strict'
const browser = await chromium.launch({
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
    const p = await browser.newPage({ viewport: { width, height }, hasTouch: true, isMobile: true })
    p.setDefaultTimeout(5000)
    p.on('pageerror', (e) => console.log(e.message))
    await p.goto('http://localhost:5185')
    await p.waitForSelector('#loading', { state: 'hidden' })
    const cap = (name) => p.screenshot({ path: 'docs/armory7/' + width + '-' + name + '.png' })
    const tap = (k) => p.tap('[data-cmd="' + k + '"]')
    await p.evaluate(async () => {
      const { generate } = await import('/src/items.ts')
      const g = game.gear
      let it
      do it = generate(3, 2, 0, g.builds)
      while (it.legend !== 3)
      if (!g.take(it) || !g.collect(0)) throw Error('fixture')
    })
    await p.tap('#bag')
    await tap('item:0')
    await cap('blade')
    await tap('equip')
    await tap('forge')
    await cap('forge')
    await tap('strike')
    await cap('confirm')
    await tap('back')
    assert.equal(await p.evaluate(() => game.gear.wallet[0]), 1)
    await tap('forge')
    await tap('strike')
    await tap('strike')
    assert.equal(await p.evaluate(() => game.gear.wallet[0]), 0)
    await tap('back')
    await tap('character')
    await cap('hero')
    await tap('gems')
    await tap('slot:2')
    await tap('socket:0')
    await tap('gem:4')
    await tap('link')
    await p.waitForTimeout(300)
    await cap('link')
    await tap('close')
    await p.reload()
    await p.waitForSelector('#loading', { state: 'hidden' })
    assert.equal(await p.evaluate(() => game.gear.builds[1].source), '蛇后遺齒')
    await campaign(p)
    await p.waitForTimeout(900)
    await p.locator('.skill').nth(1).tap()
    await p.waitForTimeout(280)
    await cap('cast')
    await p.tap('#sword')
    await p.waitForTimeout(80)
    await cap('stab')
    console.log(width, await p.evaluate(() => [game.gear.stats.weapon, game.gear.builds[1], game.gear.wallet]))
    await p.close()
  }
} finally {
  await browser.close()
}
