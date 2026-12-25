// Run with a dev server on port 5185. Only touches a fresh Playwright context.
import assert from 'node:assert/strict'
import { p, browser, ready } from '../../tests/clock.mjs'
try {
  for (const kind of ['salvage', 'exchange']) {
    const result = await p.evaluate(async (kind) => {
      const { quote, execute } = await import('/src/trade.ts')
      const { frames, sample } = await import('/src/gmData.ts')
      const { address } = await import('/src/warehouse.ts')
      const g = game.gear
      if (!g.reserve.length) {
        for (let i = 0; i < 240; i++) {
          const o = sample(
            frames.find((f) => f.slot === 5),
            { level: 30, rarity: 2, roll: 'random' },
          )
          o.pos = address(Math.floor(i / 144), i % 144)
          g.reserve.push(o)
        }
        g.verify()
        g.save()
      }
      const req =
        kind === 'exchange'
          ? { from: 0, to: 10, lots: 2, bank: true }
          : { items: g.reserve.slice(0, 60), bank: true }
      const stamp = quote(g, req).stamp
      const snapshot = () =>
        JSON.stringify(
          Object.keys(localStorage)
            .filter((k) => k !== 'filler')
            .sort()
            .map((k) => [k, localStorage[k]]),
        )
      const memory = () => JSON.stringify([g.reserve, g.bank, g.carried, g.trade])
      const data = snapshot(),
        m = memory()
      let filled = 0,
        error = ''
      for (let step = 1048576; step >= 1; step /= 2) {
        while (true)
          try {
            localStorage.setItem('filler', 'x'.repeat(filled + step))
            filled += step
          } catch (e) {
            error = e.name
            break
          }
      }
      const message = execute(g, req, stamp, true)
      localStorage.removeItem('filler')
      return {
        kind,
        error,
        filled,
        message,
        failed: g.failed,
        saved: data === snapshot(),
        restored: m === memory(),
      }
    }, kind)
    console.log(JSON.stringify(result))
    assert.equal(result.error, 'QuotaExceededError')
    assert.ok(result.failed && result.saved && result.restored && result.message)
    await p.reload()
    await ready()
    assert.deepEqual(
      await p.evaluate(() => [game.gear.reserve.length, game.gear.trade.version, game.gear.failed]),
      [240, 0, false],
    )
  }
} finally {
  await browser.close()
}
