import { campaign } from './visit.mjs'
// Real browser input on a fresh development profile. Fixture drops use the game's item generator.
import { chromium } from 'playwright'
import assert from 'node:assert/strict'
const browser = await chromium.launch({
  executablePath: process.env.CHROME_BIN || '/usr/bin/chromium',
  args: ['--no-sandbox'],
})
try {
  const p = await browser.newPage({ viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true })
  const errors = []
  p.on('pageerror', (e) => errors.push(e.message))
  p.setDefaultTimeout(5000)
  await p.routeWebSocket('**/*', () => {})
  await p.goto(process.argv[2] || 'http://localhost:5185/')
  await p.waitForSelector('#loading', { state: 'hidden' })
  const button = (c) => p.locator('[data-cmd="' + c + '"]')
  const tap = async (c) => {
    await button(c).tap()
    await p.waitForTimeout(70)
  }
  const session = await p.context().newCDPSession(p)
  const drag = async (from, to) => {
    const box = async (c) => {
      const { x, y, width, height } = await button(c).boundingBox()
      return { x: x + width / 2, y: y + height / 2, id: 1 }
    }
    const start = await box(from),
      end = await box(to)
    const touch = (type, ...touchPoints) => session.send('Input.dispatchTouchEvent', { type, touchPoints })
    await touch('touchStart', start)
    for (let i = 1; i <= 5; i++)
      await touch('touchMove', {
        id: 1,
        x: start.x + ((end.x - start.x) * i) / 5,
        y: start.y + ((end.y - start.y) * i) / 5,
      })
    await touch('touchEnd')
    await p.waitForTimeout(80)
  }
  await campaign(p)
  await p.waitForTimeout(850)
  await p.tap('#bag')
  const mana = await p.evaluate(() => game.combat.hero.mp)
  const pos = () => p.evaluate(() => game.gear.bag[0].pos)
  await tap('item:0')
  await tap('relocate')
  await tap('cell:55')
  assert.equal(await pos(), 55)
  await drag('item:0', 'cell:22')
  assert.equal(await pos(), 22)
  await drag('item:0', 'cell:1')
  assert.equal(await pos(), 22)
  await tap('lock')
  assert.ok(await button('drop').isDisabled())
  await tap('dismiss')
  await tap('filter:3')
  await tap('filter:0')
  await tap('sort')
  await tap('gems')
  await tap('socket:1')
  await tap('gem:9')
  await tap('link')
  assert.deepEqual(await p.evaluate(() => game.gear.builds[0].supports), [1, 11])
  await tap('socket:0')
  await tap('gem:6')
  await tap('link')
  assert.deepEqual(await p.evaluate(() => game.gear.builds[0]), { skill: 6, supports: [11] })
  await tap('socket:1')
  assert.ok(await button('gem:8').isDisabled())
  await tap('clear')
  await tap('gem:17')
  await tap('link')
  await tap('socket:0')
  await tap('close')
  const choose = async (selector) => {
    await p.tap('#configure')
    await p.locator('.skill').first().tap()
    await p.tap(selector)
  }
  await choose('[data-empty]')
  assert.equal(await p.evaluate(() => game.gear.builds[0].skill), -1)
  await choose('[data-skill="6"]')
  await p.tap('#bag')
  assert.ok((await p.evaluate(() => game.combat.hero.mp)) >= mana)
  await p.setViewportSize({ width: 667, height: 320 })
  await p.evaluate(async () => {
    const { generate, gem } = await import('/src/items.ts')
    const g = game.gear
    g.gain(18)
    g.take(generate(3, 2, 2, g.builds))
    while (g.used < 56) if (!g.take(gem(0))) throw Error('fill')
  })
  await tap('gear')
  await tap('slot:0')
  await tap('remove')
  assert.ok(await button('remove').isVisible())
  await tap('edit')
  await tap('clear')
  assert.equal(await p.evaluate(() => game.gear.builds[0].skill), 6)
  await tap('gear')
  const idx = await p.evaluate(() => game.gear.bag.findIndex((o) => o.slot === 2))
  const stats = await p.evaluate(() => game.gear.stats)
  await drag('item:' + idx, 'slot:2')
  assert.notDeepEqual(await p.evaluate(() => game.gear.stats), stats)
  assert.equal(await p.evaluate(() => game.gear.builds[1].skill), -1)
  await tap('item:' + idx)
  assert.ok(await button('drop').isDisabled())
  await tap('equip')
  assert.deepEqual(await p.evaluate(() => game.gear.stats), stats)
  await tap('dismiss')
  await tap('item:0')
  await tap('drop')
  assert.equal(await p.evaluate(() => game.gear.used), 56)
  await tap('drop')
  await tap('close')
  await p.reload()
  await p.waitForFunction(() => window.game)
  assert.deepEqual(
    await p.evaluate(() => [game.gear.level, game.gear.used, game.gear.builds[0], game.gear.failed]),
    [2, 55, { skill: 6, supports: [9, 11] }, false],
  )
  assert.deepEqual(errors, [])
  console.log('Touch placement, drag rollback, protection, links, full grid, swaps, reload passed')
} finally {
  await browser.close()
}
