import { campaign } from './visit.mjs'
import { chromium, webkit } from 'playwright'
import assert from 'node:assert/strict'
const b = process.env.IOS
  ? await webkit.launch()
  : await chromium.launch({ executablePath: '/usr/bin/chromium', args: ['--no-sandbox'] })
try {
  const p = await b.newPage({ viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true })
  p.on('pageerror', (err) => console.log('page', err.message))
  p.setDefaultTimeout(22000)
  const shot = async (n) => {
    await p.waitForTimeout(260)
    await p.screenshot({ path: (process.env.OUT || 'docs/treasury') + '/' + n + '.png' })
  }
  const ready = () => p.waitForSelector('#loading', { state: 'hidden' })
  await p.goto('http://127.0.0.1:5185/')
  await ready()
  const dealer = async () => {
    const [x, y] = await p.evaluate(() => {
      const c = game.camera,
        r = document.querySelector('#view').getBoundingClientRect()
      return [r.left + ((251 - c.x) * r.width) / c.w, r.top + ((169 - c.y) * r.height) / c.h]
    })
    await p.touchscreen.tap(x, y)
    await p.waitForSelector('#dealer')
  }
  const tap = (k) => p.tap(k)
  await shot('camp')
  await dealer()
  await tap('[data-lot="16"]')
  await shot('wares')
  await tap('#purchase')
  await tap('#cancelLot')
  await tap('#purchase')
  await tap('#purchase')
  assert.equal(await p.evaluate(() => game.gear.embers), 10)
  await p.reload()
  await ready()
  await dealer()
  await tap('[data-lot="16"]')
  assert.ok(await p.isDisabled('#purchase'))
  await tap('[data-stage="3"]')
  assert.ok(await p.isDisabled('#purchase'))
  await tap('[data-mode="3"]')
  await shot('index')
  assert.equal(await p.locator('#dealer [data-lot]').count(), 213)
  await tap('[data-library="1"]')
  assert.equal(await p.locator('#dealer [data-lot]').count(), 59)
  await shot('library')
  await tap('#leaveShop')
  await p.evaluate(async () => {
    const { generate, gem } = await import('/src/items.ts')
    const g = game.gear
    g.gain(180)
    for (const [slot, seal] of [
      [0, 'quake'],
      [1, 'thaw'],
      [2, 'reservoir'],
      [5, 'wildfire'],
    ]) {
      const item = generate(4, 2, slot, [], { seal })
      if (!g.take(item) || !g.equip(item)) throw Error('equip ' + seal)
    }
    const fire = gem(0)
    if (!g.take(fire) || !g.insert(g.equipped[2], 0, fire) || !g.assign(fire.id, 0)) throw Error('fire')
    g.depth = 5
    g.embers = 100
    g.save()
  })
  await shot('dressed')
  await tap('#bag')
  await shot('bag')
  await tap('[data-cmd="close"]')
  await p.setViewportSize({ width: 390, height: 844 })
  await p.waitForTimeout(550)
  await dealer()
  await tap('#dealer [data-slot="3"]')
  await shot('high')
  await tap('#purchase')
  await tap('#purchase')
  assert.equal(await p.evaluate(() => game.gear.bag[0].sockets.length), 4)
  await tap('[data-mode="2"]')
  await tap('#fit')
  await shot('gems')
  await tap('[data-lot="0"]')
  await tap('#purchase')
  await tap('#purchase')
  assert.equal(await p.evaluate(() => game.gear.embers), 65)
  await tap('#leaveShop')
  await campaign(p)
  await p.waitForFunction(() => game.combat.enemies.length > 0)
  await p.keyboard.down('q')
  await p.waitForTimeout(1500)
  await p.keyboard.up('q')
  const box = await p.locator('#sword').boundingBox()
  await p.mouse.move(box.x + 12, box.y + 12)
  await p.mouse.down()
  await p.waitForTimeout(3400)
  await shot('fight')
  assert.ok(await p.evaluate(() => game.combat.dealt > 0))
  console.log(await p.evaluate(() => [game.gear.stats.cores, game.combat.dealt]))
} catch (e) {
  console.error('::error::' + e.stack.replaceAll('\n', '%0A'))
  throw e
} finally {
  await b.close()
}
