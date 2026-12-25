// Run 1054019 on 5188 and the current Vite app on 5185. Uses a new isolated browser.
import assert from 'node:assert/strict'
import { chromium } from 'playwright'
const b = await chromium.launch({
  executablePath: process.env.CHROME_BIN || '/usr/bin/chromium',
  args: ['--no-sandbox'],
})
try {
  const p = await b.newPage({ viewport: { width: 844, height: 390 }, isMobile: true, hasTouch: true })
  p.setDefaultTimeout(9000)
  const open = async () => {
    await p.waitForSelector('#loading', { state: 'hidden' })
    await p.waitForTimeout(600)
    await p.tap('#fate')
    await p.tap('#options button:nth-child(2)')
  }
  const snap = async (name) => p.screenshot({ path: 'docs/warehouse/' + name + '.png' })
  await p.goto('http://127.0.0.1:5188')
  await p.waitForSelector('#loading', { state: 'hidden' })
  const previous = await p.evaluate(async () => {
    const { frames, uniques, grant, sample } = await import('/src/gmData.ts')
    const { gem } = await import('/src/items.ts')
    const { gemIds } = await import('/src/codex.ts')
    const g = game.gear
    if (g.pages) throw Error('Expected the pre-warehouse build on port 5188')
    grant(g, { currency: 456 })
    const spec = { level: 45, rarity: 2, roll: 'high' }
    const first = sample(frames[0], {
      ...spec,
      sky: 'eclipse',
      sockets: [
        { type: '主', group: 0 },
        { type: '輔', group: 0 },
      ],
    })
    first.sockets[0].gem = gem(0)
    first.locked = true
    g.reserve.push(
      first,
      sample(frames[7], { ...spec, abyss: 0 }),
      sample(frames[12], { ...spec, sky: 'frozen' }),
      sample(frames[17], { ...spec, sky: 'cast' }),
    )
    for (const u of uniques.slice(0, 24)) g.reserve.push(sample(u.frame, spec, u))
    for (let i = 0; i < 600; i++) g.reserve.push(gem(gemIds[i % gemIds.length]))
    g.verify()
    g.save()
    return localStorage.getItem('abyssfall.gear.v2')
  })
  await open()
  await p.locator('#counter nav button').last().tap()
  await snap('before')
  await p.goto('http://127.0.0.1:5185')
  await p.waitForSelector('#loading', { state: 'hidden' })
  await p.evaluate((raw) => localStorage.setItem('abyssfall.gear.v2', raw), previous)
  await p.reload()
  await open()
  await snap('after')
  await p.tap('[data-op=pending]')
  await snap('overflow')
  await p.tap('[data-op=money]')
  await p.tap('[data-op=bank]')
  await p.reload()
  await open()
  const loaded = await p.evaluate(() => {
    const g = game.gear
    return {
      failed: g.failed,
      bank: g.bank,
      held: g.carried,
      items: g.reserve,
      pending: g.pending.length,
      bag: g.bag,
      keys: g.keys,
      equipped: g.equipped,
    }
  })
  const old = JSON.parse(previous)
  assert.ok(!loaded.failed)
  assert.deepEqual(loaded.bank, [old.hall.embers, old.dawn.pearls, old.grants.stones, ...old.wallet])
  assert.ok(loaded.held.every((n) => !n))
  for (const k of ['bag', 'equipped', 'keys']) assert.deepEqual(loaded[k], old[k])
  assert.equal(loaded.items.length, old.reserve.length)
  const sorted = (items) => items.map((o) => ({ ...o, pos: -1 })).sort((a, b) => a.id.localeCompare(b.id))
  assert.deepEqual(sorted(loaded.items), sorted(old.reserve))
  console.log(
    JSON.stringify({
      base: '1054019',
      items: loaded.items.length,
      pending: loaded.pending,
      bank: loaded.bank,
      held: loaded.held,
      bag: loaded.bag.length,
      matched: true,
    }),
  )
} finally {
  await b.close()
}
