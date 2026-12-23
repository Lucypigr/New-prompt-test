// A disposable browser profile with more v1 gear than the 56 cells can hold.
import { chromium } from 'playwright'
import assert from 'node:assert/strict'
const browser = await chromium.launch({
  executablePath: process.env.CHROME_BIN || '/usr/bin/chromium',
  args: ['--no-sandbox'],
})
try {
  const p = await browser.newPage({ viewport: { width: 568, height: 320 }, isMobile: true, hasTouch: true })
  p.setDefaultTimeout(6000)
  await p.goto('http://127.0.0.1:5185')
  const ready = () =>
    p.waitForFunction(() => window.game && document.querySelector('#loading').getClientRects().length === 0)
  await ready()
  await p.evaluate(() => {
    localStorage.removeItem('abyssfall.gear.v2')
    localStorage.setItem(
      'abyssfall.gear.v1',
      JSON.stringify({
        level: 9,
        xp: 2,
        depth: 3,
        equipped: Array(7).fill(null),
        bag: Array.from({ length: 60 }, (_, i) => ({
          slot: 5,
          name: '舊戒 ' + i,
          level: i + 1,
          rarity: i % 4,
          mods: [['crit', 0.01]],
        })),
        builds: [0, 1, 2].map((skill) => ({ skill, supports: [] })),
      }),
    )
  })
  await p.reload()
  await ready()
  const read = () =>
    p.evaluate(() => {
      const g = game.gear
      return { ids: [...g.verify()].sort(), reserve: g.reserve.length, used: g.used, level: g.level }
    })
  const initial = await read()
  assert.equal(initial.level, 9)
  assert.equal(initial.used, 56)
  const tap = (k) => p.tap('[data-cmd="' + k + '"]')
  await p.tap('#bag')
  await tap('filter:4')
  await tap('recover:0')
  assert.deepEqual(await read(), initial)
  await tap('filter:0')
  await tap('item:0')
  assert.equal(await p.locator('[data-cmd="forge"]').count(), 0)
  const discarded = await p.evaluate(() => game.gear.bag[0].id)
  await tap('drop')
  await tap('drop')
  await tap('filter:4')
  await tap('recover:0')
  await tap('close')
  await p.reload()
  await ready()
  assert.deepEqual(await read(), {
    ...initial,
    reserve: initial.reserve - 1,
    ids: initial.ids.filter((x) => x !== discarded),
  })
  console.log('v1 overflow, blocked recovery, confirmed discard, reserve recovery and v2 reload passed')
} finally {
  await browser.close()
}
