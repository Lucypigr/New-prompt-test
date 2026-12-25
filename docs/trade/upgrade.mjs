import assert from 'node:assert/strict'
import { p, browser, ready, guide, tick } from '../../tests/clock.mjs'
// Isolated Playwright origins. Start 68489c6 on 5191, current dev server on 5185.
const state = () =>
  p.evaluate(() => {
    const g = game.gear
    return JSON.parse(
      JSON.stringify({
        equipped: g.equipped,
        keys: g.keys,
        bag: g.bag,
        reserve: g.reserve,
        bank: g.bank,
        held: g.carried,
        ledger: g.ledger,
        pages: g.pages,
        failed: g.failed,
      }),
    )
  })
try {
  await p.goto('http://127.0.0.1:5191')
  await ready()
  const data = await p.evaluate(async () => {
    const { sample, frames, grant } = await import('/src/gmData.ts')
    const { address } = await import('/src/warehouse.ts')
    const { gem } = await import('/src/items.ts')
    const g = game.gear
    if ('trade' in g) throw Error('Expected prior version')
    grant(g, { currency: 100 })
    g.transfer()
    for (let i = 0; i < 250; i++) {
      const o =
        i % 2
          ? gem(1)
          : sample(
              frames.find((f) => f.slot === 5),
              { rarity: i === 0 ? 3 : 2, level: 30, roll: 'random' },
            )
      o.pos = address(Math.floor(i / 144), i % 144)
      if (i === 2) o.locked = true
      g.reserve.push(o)
    }
    g.verify()
    g.save()
    if (g.failed) throw Error('legacy save')
    return { ...localStorage }
  })
  await p.reload()
  await ready()
  const old = await state()
  assert.equal(old.reserve.length, 250)
  await p.goto('http://127.0.0.1:5185')
  await ready()
  await p.evaluate((data) => {
    localStorage.clear()
    Object.assign(localStorage, data)
  }, data)
  await p.reload()
  await ready()
  assert.deepEqual(await state(), old)
  await guide(10)
  const tap = (k) => p.tap('[data-job="' + k + '"]')
  await p.selectOption('#trSource', '1')
  await tap('pick0')
  await tap('review')
  assert.ok(await p.isDisabled('[data-job=submit]'))
  await p.check('#trRisk')
  await p.evaluate(() => {
    const b = document.querySelector('[data-job=submit]')
    b.click()
    b.click()
  })
  await tap('exit')
  await tick()
  const post = await state()
  assert.deepEqual(post.reserve, old.reserve.slice(1))
  assert.equal(post.held[14], 1)
  assert.deepEqual(post.bank, old.bank)
  await guide(11)
  await p.selectOption('#trFrom', '2')
  await p.selectOption('#trTo', '0')
  await p.fill('#trCount', '3')
  await tap('review')
  assert.ok(await p.isDisabled('[data-job=submit]'))
  await p.check('#trRisk')
  await tap('submit')
  await p.reload()
  await ready()
  const now = await state()
  assert.deepEqual(now.reserve, post.reserve)
  assert.equal(now.bank[2], old.bank[2] - 3)
  assert.equal(now.held[0], post.held[0] + 27)
  for (const k of ['keys', 'equipped', 'ledger', 'pages', 'bag', 'failed']) assert.deepEqual(now[k], old[k])
  assert.equal(await p.evaluate(() => game.gear.trade.version), 2)
  console.log(
    '68489c6 v2 migration: 250 stored items, all balances, gear, bindings and pages preserved. Confirmed legendary double-click removed one item. Three stones exchanged once. Reload retained 249 stored items and version 2.',
  )
} finally {
  await browser.close()
}
