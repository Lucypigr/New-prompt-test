import assert from 'node:assert/strict'
import { p, browser, guide, tick, shot, ready } from './clock.mjs'
const op = (k) => p.tap('#stronghold [data-op="' + k + '"]')
const close = async () => {
  await op('close')
  await p.waitForSelector('#stronghold', { state: 'detached' })
  await tick(300)
}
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
  await p.evaluate(async () => {
    const { grant, sample, frames } = await import('/src/gmData.ts')
    const g = game.gear
    const { gem } = await import('/src/items.ts')
    if (!g.take(gem(7))) throw Error('missing warehouse sample')
    g.depth = 4
    grant(g, { currency: 100 })
    for (const i of [0, 7, 17, 24, 32, 40, 47, 50])
      grant(g, { item: sample(frames[i], { level: 35, rarity: 2, roll: 'high' }) })
  })
  await p.tap('#bag')
  await p.tap('[data-cmd="wallet"]')
  await shot('purse')
  await p.tap('[data-cmd="depositAll"]')
  assert.ok(await p.evaluate(() => game.gear.carried.every((n) => !n)))
  await p.tap('[data-cmd="close"]')
  await tick()
  await p.evaluate(() => game.gear.collect(3))
  await guide(2)
  await op('money')
  await op('bank')
  const total = await p.evaluate(() => {
    const g = game.gear
    if (g.carried.some(Boolean)) throw Error('held')
    return g.funds
  })
  await shot('funds')
  await op('coin4')
  await p.fill('#whCount', '7')
  await op('withdraw')
  assert.equal(await p.evaluate(() => game.gear.wallet[1]), 7)
  await op('bank')
  await op('items')
  await op('buy')
  await op('confirm4')
  assert.equal(await p.evaluate(() => game.gear.funds), total - 12)
  await op('label')
  await p.fill('#whName', '深淵收藏')
  await p.locator('input[name=tone]').nth(3).check()
  await op('apply')
  await p.locator('#whBag').getByRole('button', { name: '奧術射線', exact: true }).tap()
  await op('store')
  await op('quick')
  for (let i = 0; i < 7; i++) await p.locator('#whBag button').first().tap()
  await op('quick')
  const picked = p.locator('#whBag').getByRole('button', { name: drop[1], exact: true }).first()
  await picked.tap()
  await op('store')
  await op('sort')
  await shot('storage')
  await p.locator('#whGrid').getByRole('button', { name: drop[1], exact: true }).first().tap()
  await p.selectOption('#whTo', '1')
  await op('move')
  await close()
  for (const i of [1, 2, 3]) {
    await guide(8)
    await p.tap('#port' + i)
    await tick(500)
    await p.waitForTimeout(230)
    await guide(2)
    assert.equal(await p.evaluate(() => game.gear.village), i)
    await p.fill('#whSearch', drop[1])
    assert.ok(await p.locator('#whGrid .results button').count())
    if (i === 3) {
      await shot('search')
      await p.locator('.results button').first().tap()
      await op('take')
      assert.ok((await bag()).includes(drop[0]))
    }
    await close()
  }
  await guide(1)
  await p.tap('#options button:first-child')
  assert.equal(await p.evaluate(() => game.gear.bank[0]), total - 15)
  await p.tap('#counter #cutStone')
  await p.tap('#lapis [data-make="0"]')
  await shot('craft')
  assert.equal(await p.evaluate(() => game.gear.bank[0]), total - 17)
  await p.reload()
  await ready()
  assert.deepEqual(
    await p.evaluate(() => {
      const g = game.gear
      return [g.failed, g.village, g.pages[4].name, g.bank[0], g.embers, g.jewels[0].quality]
    }),
    [false, 3, '深淵收藏', total - 17, 0, 1],
  )
  assert.ok((await bag()).includes(drop[0]))
  await guide(2)
  await p.selectOption('#whPage', '4')
  for (const [width, height] of [
    [390, 844],
    [320, 568],
    [568, 320],
    [667, 320],
    [844, 390],
    [1280, 720],
  ]) {
    await p.setViewportSize({ width, height })
    await p.waitForTimeout(240)
    for (const mode of ['items', 'money']) {
      await op(mode)
      await shot(mode + width)
      assert.ok(
        await p.evaluate(() =>
          ['#stronghold', '#whGrid', '#whBag', '.cash'].every((s) => {
            const el = document.querySelector(s)
            return !el || el.scrollWidth <= el.clientWidth + 1
          }),
        ),
        mode + width,
      )
    }
  }
  console.log(
    'Touch passed: elite drop',
    drop[1],
    'pickup, camp, transfer, withdraw, purchase, page, sort, move, four villages, search, recovery, crystal crafting and reload',
  )
} catch (e) {
  await shot('warehouse-error')
  throw e
} finally {
  await browser.close()
}
