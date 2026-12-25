import assert from 'node:assert/strict'
import { p, browser, guide, tick, shot, ready } from './clock.mjs'
const bag = () => p.evaluate(() => game.gear.bag.map((o) => o.id))
try {
  await p.keyboard.press('Enter')
  await tick(900)
  await p.evaluate(() => {
    const c = game.combat
    for (const [i, e] of c.enemies.entries())
      Object.assign(e, { x: 90 + i * 25, y: 85, root: 999, wait: 999 })
    c.spawn(0, c.hero.x + 24, c.hero.y, 1, true)
    Object.assign(c.enemies.at(-1), { hp: 1, root: 999, wait: 999 })
  })
  await p.tap('#sword')
  await tick(900)
  const drop = await p.evaluate(() => {
    const { room, combat } = game
    const d = room.items.find((d) => d.item.slot >= 0)
    if (!d) throw Error('elite did not drop equipment')
    Object.assign(combat.hero, { x: d.x, y: d.y })
    return [d.item.id, d.item.name]
  })
  await tick()
  await shot('drop')
  await p.tap('#use')
  await tick()
  assert.ok((await bag()).includes(drop[0]))
  await p.tap('#pause')
  await p.locator('#options button').last().tap()
  await tick(600)
  const tap = (k) => p.tap('[data-job="' + k + '"]')
  const cmd = (k) => p.tap('[data-cmd="' + k + '"]')
  const close = async () => {
    await tap('exit')
    await tick(200)
  }
  await shot('village')
  const ids = await p.evaluate(async (dropID) => {
    const { frames, sample, grant } = await import('/src/gmData.ts')
    const { gem } = await import('/src/items.ts')
    const g = game.gear
    if (
      !g.deposit(
        g.bag.find((o) => o.id === dropID),
        2,
      )
    )
      throw Error('store drop')
    const give = (slot, rarity, level = 8, extra = {}) => {
      const it = sample(
        frames.find((f) => f.slot === slot),
        { level, rarity, roll: 'low', ...extra },
      )
      grant(g, { item: it })
      return g.bag[0]
    }
    const target = give(0, 0)
    if (!g.deposit(target, 0)) throw Error('store failed')
    const locked = give(3, 1)
    locked.locked = true
    const socketed = give(1, 1, 12, { sockets: [{ type: '主', group: 0 }] })
    socketed.sockets[0].gem = gem(1)
    const rare = give(4, 2, 20, { sky: 'cast' })
    const trio = [0, 1, 2].map((n) => give(5, n))
    if (!g.deposit(trio[0], 1)) throw Error('store failed')
    g.save()
    return {
      target: target.id,
      locked: locked.id,
      socketed: socketed.id,
      rare: rare.id,
      trio: trio.map((o) => o.id),
    }
  }, drop[0])
  await guide(10)
  const sizes = async (k) => {
    for (const [width, height] of [
      [568, 320],
      [667, 320],
      [320, 568],
      [390, 844],
      [1280, 720],
      [844, 390],
    ]) {
      await p.setViewportSize({ width, height })
      await p.waitForTimeout(250)
      await tick()
      await shot(k + width)
      assert.deepEqual(
        await p.evaluate(() =>
          [...document.querySelectorAll('#tradeHall,#tradeHall main,#trList,#tradeHall aside,#tradeHall nav')]
            .filter((e) => e.scrollWidth > e.clientWidth + 2)
            .map((e) => e.id || e.tagName),
        ),
        [],
        k + width,
      )
    }
  }
  await sizes('salvage')
  await shot('salvage')
  assert.equal(await p.locator('#trList button:disabled').count(), 2)
  await p.fill('#trLow', '19')
  assert.equal(await p.locator('#trList button').count(), 1)
  await p.fill('#trLow', '1')
  await p.selectOption('#trRare', '3')
  assert.equal(await p.locator('#trList button').count(), 2)
  await p.selectOption('#trRare', '0')
  await tap('book')
  await shot('recipes')
  await tap('back')
  await p.selectOption('#trSlot', '6')
  await tap('bulk')
  await p.selectOption('#trSource', '4')
  await tap('bulk')
  await p.locator('#trBank').check()
  await shot('mix')
  await tap('review')
  await shot('review')
  await tap('submit')
  const state = () =>
    p.evaluate(() => {
      const g = game.gear
      return {
        ids: [...g.bag, ...g.reserve].map((o) => o.id),
        bank: g.bank,
        held: g.carried,
        v: g.trade.version,
        discovered: g.trade.discoveries,
        error: g.failed,
      }
    })
  let s = await state()
  assert.ok(!s.error && s.v === 1 && s.discovered & 8 && s.bank[3] === 1)
  for (const id of ids.trio) assert.ok(!s.ids.includes(id))
  await p.selectOption('#trSource', '0')
  await p.selectOption('#trSlot', '5')
  await p.locator('#trList button').filter({ hasText: '星鑄' }).first().tap()
  await tap('review')
  assert.ok(await p.isDisabled('[data-job=submit]'))
  await shot('warning')
  await tap('back')
  await tap('empty')
  await tap('reset')
  await p.selectOption('#trSource', '5')
  await p.locator('#trList button').filter({ hasText: drop[1] }).last().tap()
  await tap('review')
  if (await p.locator('#trRisk').count()) await p.check('#trRisk')
  await tap('submit')
  assert.ok(!(await state()).ids.includes(drop[0]))
  await close()
  await guide(2)
  await p.tap('[data-op=money]')
  await p.tap('[data-op=bank]')
  await p.tap('[data-op=items]')
  await p.selectOption('#whPage', '0')
  await p.locator('#whGrid .relic').first().tap()
  await p.tap('[data-op=take]')
  await p.tap('[data-op=close]')
  await tick()
  assert.equal((await bag())[0], ids.target)
  await guide(11)
  await p.fill('#trCount', '999')
  assert.ok(await p.isDisabled('[data-job=review]'))
  await p.fill('#trCount', '2')
  await p.check('#trBank')
  await sizes('exchange')
  await shot('exchange')
  const before = await state()
  await tap('review')
  await tap('submit')
  s = await state()
  assert.equal(s.bank[0], before.bank[0] - 8)
  assert.equal(s.bank[10], before.bank[10] + 2)
  assert.equal(s.held[10], 0)
  await close()
  await p.tap('#bag')
  await cmd('item:0')
  await cmd('forge')
  await cmd('die:7')
  await cmd('strike')
  await cmd('strike')
  await shot('crafted')
  assert.equal((await state()).bank[10], before.bank[10] + 1)
  await cmd('back')
  await cmd('close')
  await p.reload()
  await ready()
  s = await state()
  assert.ok(s.v === 3 && !s.error && s.bank[10] === before.bank[10] + 1)
  assert.ok([ids.rare, ids.locked, ids.socketed].every((id) => s.ids.includes(id)))
  assert.equal(await p.evaluate(() => game.gear.bag[0].rarity), 1)
  await p.keyboard.press('Enter')
  await tick(2100)
  assert.ok(await p.evaluate(() => game.combat.enemies.length > 0 && !game.gear.atCamp))
  await shot('return')
  console.log(
    'Loot, return, mixed batch, discovery, protected, bank sale, bulk exchange, forge, reload and reentry passed',
    drop[1],
  )
} catch (e) {
  await shot('error')
  throw e
} finally {
  await browser.close()
}
