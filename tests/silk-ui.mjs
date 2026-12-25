import { campaign } from './visit.mjs'
import { chromium, webkit } from 'playwright'
import assert from 'node:assert/strict'
const ios = !!process.env.IOS
const b = ios
  ? await webkit.launch()
  : await chromium.launch({
      executablePath: process.env.CHROME_BIN || '/usr/bin/chromium',
      args: ['--no-sandbox'],
    })
const p = await b.newPage({ viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true })
const errors = []
p.on('pageerror', (e) => {
  errors.push(String(e))
  console.log(e.message)
})
p.setDefaultTimeout(ios ? 26000 : 6800)
const ready = () => p.waitForSelector('#loading', { state: 'hidden' }),
  tap = (k) => p.tap('[data-cmd="' + k + '"]'),
  shot = async (n) => {
    await p.waitForTimeout(170)
    await p.screenshot({ path: (process.env.OUT || 'docs/silk') + '/' + n + '.png' })
  }
try {
  await p.goto('http://127.0.0.1:5185/')
  await ready()
  const original = await p.evaluate(async () => {
    const { generate, gem } = await import('/src/items.ts'),
      g = game.gear
    const raw = JSON.parse(localStorage['abyssfall.gear.v2'])
    const charm = generate(2, 0, 5, []),
      stone = gem(7)
    charm.sockets = [{ type: '主', group: 0, gem: stone }]
    raw.equipped[5] = charm
    raw.keys[1] = stone.id
    raw.wallet = [2, 2, 2, 2, 2, 7, 7]
    localStorage['abyssfall.gear.v2'] = JSON.stringify(raw)
    return stone.id
  })
  await p.reload()
  await ready()
  assert.deepEqual(
    await p.evaluate(() => {
      const g = game.gear
      return [
        g.reserve[0]?.id,
        g.keys[1],
        g.equipped[5].sockets.length,
        g.wallet.slice(0, 7),
        !!localStorage['abyssfall.gear.v2.before-silk'],
      ]
    }),
    [original, '', 0, [2, 2, 2, 2, 2, 7, 7], true],
  )
  await shot('migration')
  await p.evaluate(async () => {
    const { generate } = await import('/src/items.ts')
    const g = game.gear
    g.gain(180)
    let it
    do it = generate(5, 0, 2, [])
    while (it.rarity !== 0)
    it.sockets = [{ type: '主', group: 0 }]
    if (!g.take(it)) throw Error('bag')
    g.wallet[5] = 23
    g.wallet[6] = 30
    for (let j = 7; j < 16; j++) g.collect(j)
  })
  await p.tap('#bag')
  await tap('wallet')
  await shot('wallet')
  await tap('choose:7')
  await tap('item:0')
  await tap('strike')
  await shot('confirm')
  await tap('back')
  assert.equal(await p.evaluate(() => game.gear.wallet[7]), 1)
  await tap('forge')
  for (const i of [7, 9, 5, 5, 5, 5, 5, 6, 6, 6, 6, 6]) {
    await tap('die:' + i)
    await tap('strike')
    if (
      i === 6 &&
      (await p.evaluate(() => new Set(game.gear.bag[0].sockets.map((s) => s.group)).size === 2))
    ) {
      assert.match(await p.innerText('[data-cmd=strike]'), /18/)
      await shot('last-link')
    }
    await tap('strike')
  }
  assert.deepEqual(
    await p.evaluate(() => {
      const g = game.gear,
        it = g.bag[0]
      return [
        it.rarity,
        it.sockets.length,
        new Set(it.sockets.map((s) => s.group)).size,
        g.wallet[5],
        g.wallet[6],
      ]
    }),
    [2, 6, 1, 2, 2],
  )
  await shot('six')
  await p.setViewportSize({ width: 390, height: 844 })
  await p.waitForTimeout(470)
  await shot('six-tall')
  await tap('back')
  await tap('equip')
  await tap('close')
  const build = await p.evaluate(async () => {
    const { gem } = await import('/src/items.ts'),
      g = game.gear,
      it = g.equipped[2]
    for (const [j, n] of [0, 8, 9, 10, 11, 13].entries()) {
      const o = gem(n)
      if (!g.take(o) || !g.insert(it, j, o)) throw Error('insert ' + n)
    }
    g.assign(it.sockets[0].gem.id, 0)
    return g.builds[0]
  })
  assert.deepEqual(build.supports, [0, 1, 2, 3, 5])
  await p.reload()
  await ready()
  assert.deepEqual(await p.evaluate(() => game.gear.builds[0]), build)
  await p.tap('#gems')
  await tap('slot:2')
  await shot('link-tall')
  await p.setViewportSize({ width: 844, height: 390 })
  await p.waitForTimeout(460)
  await shot('link')
  await tap('close')
  await campaign(p)
  await p.waitForFunction(() => game.runTime > 0 && game.combat.enemies.length > 0)
  await p.keyboard.down('q')
  await p.waitForFunction(() => game.combat.dealt > 0)
  await p.waitForTimeout(220)
  await shot('cast')
  await p.keyboard.up('q')
  assert.ok(await p.evaluate(() => game.combat.dealt > 0 && game.gear.builds[0].supports.length === 5))
  assert.deepEqual(errors, [])
  console.log('legacy accessory, seven balances, cancellation, magic→rare→six-link, reload and cast passed')
} catch (e) {
  console.error('::error::' + String(e.stack).replaceAll('\n', '%0A').slice(0, 1400))
  throw e
} finally {
  await shot('last')
  await b.close()
}
