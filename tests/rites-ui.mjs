import { p, tick, shot, browser, ready } from './clock.mjs'
import assert from 'node:assert/strict'
const tap = (k) => p.tap('[data-cmd="' + k + '"]')
try {
  await p.evaluate(async () => {
    const { gem } = await import('/src/items.ts')
    const g = game.gear
    for (const [slot, k] of [
      [0, 611],
      [1, 620],
      [2, 600],
    ]) {
      const w = g.equipped[slot]
      w.sockets = [
        { group: 0, type: '主', gem: gem(k) },
        { group: 0, type: '輔', gem: gem(slot ? 716 : 718) },
      ]
    }
    g.keys = [g.equipped[0].sockets[0].gem.id, '', '']
    g.refresh()
    g.verify()
    g.save()
  })
  await tick()
  await p.tap('#bag')
  await tap('gems')
  await shot('gems')
  await tap('aura')
  await p.tap('[data-aura="0"]')
  await p.tap('[data-aura="1"]')
  await shot('tray')
  assert.equal(await p.evaluate(() => game.gear.stats.auras.length), 2)
  await p.tap('[data-dismiss]')
  await tap('category:book')
  await p.selectOption('[aria-label="圖鑑分類"]', '常駐')
  await shot('book')
  await tap('study:600')
  await p.waitForTimeout(650)
  await shot('trial')
  if (process.env.REELS) {
    await p.selectOption('[aria-label="圖鑑分類"]', '全部')
    for (const id of [600, 602, 603, 604, 607, 609, 610, 611, 612, 613, 614, 615, 629]) {
      await tap('study:' + id)
      await p.waitForTimeout(2700)
    }
  }
  await tap('close')
  await tick(200)
  await p.tap('#configure')
  await shot('settings')
  await p.tap('[data-aura="0"]')
  await p.tap('[data-exit]')
  await tick()
  await p.reload()
  await ready()
  assert.deepEqual(await p.evaluate(() => game.gear.stats.auras.map((b) => b.skill)), [60])
  await p.tap('#configure')
  await p.locator('.skill').first().tap()
  assert.equal(await p.locator('[data-source]').count(), 1)
  await p.tap('[data-exit]')
  await p.keyboard.press('Enter')
  await tick(950)
  await p.keyboard.press('q')
  await tick(300)
  assert.equal(await p.evaluate(() => game.combat.mines), 1)
  await shot('mine')
  await p.tap('#orders button:first-child')
  await tick(180)
  assert.equal(await p.evaluate(() => game.combat.mines), 0)
  for (const retry of [true, false]) {
    await p.evaluate(() => (game.combat.hero.hp = 0))
    await tick(1000)
    await p.tap('#options button:' + (retry ? 'first' : 'last') + '-child')
    await ready()
    assert.deepEqual(await p.evaluate(() => game.gear.stats.auras?.map((b) => b.skill)), [60])
    assert(await p.evaluate(() => game.combat.hero.mp <= game.gear.stats.mp))
  }
  console.log('aura toggles, book, allocation, quick slots and reload passed')
} finally {
  await p.context().close()
  await browser.close()
}
