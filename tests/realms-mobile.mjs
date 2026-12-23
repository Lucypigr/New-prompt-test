import { campaign } from './visit.mjs'
// Render each biome using an existing-format campaign save. Only the event layout test below uses a fixture.
import { chromium } from 'playwright'
import assert from 'node:assert/strict'
const browser = await chromium.launch({
  executablePath: process.env.CHROME_BIN || '/usr/bin/chromium',
  args: ['--no-sandbox'],
})
try {
  const p = await browser.newPage({ isMobile: true, hasTouch: true, viewport: { width: 844, height: 390 } })
  const errors = []
  p.on('pageerror', (e) => errors.push(e.message))
  await p.routeWebSocket('**/*', () => {})
  await p.goto('http://localhost:5185/')
  await p.waitForFunction(() => window.game)
  await p.evaluate(async () => {
    const { dungeon } = await import('/src/world.ts')
    for (let seed = 0; seed < 1000; seed++) {
      const rooms = dungeon(seed),
        seen = new Set([0])
      for (const id of seen) {
        rooms[id].exits.forEach((next, d) => {
          if (next < 0) return
          if (rooms[next].exits[(d + 2) % 4] !== id) throw Error('Unpaired door ' + seed)
          if (next !== 8) seen.add(next)
        })
      }
      if (seen.size !== 8 || !rooms[8].exits.includes(7) || !rooms[2].site || !rooms[5].site)
        throw Error('Inaccessible site ' + seed)
    }
  })
  const legacy = {
    depth: 4,
    level: 12,
    xp: 7,
    builds: [
      { skill: 4, supports: [1, 5] },
      { skill: 3, supports: [4] },
      { skill: 2, supports: [7] },
    ],
    equipped: [
      { slot: 0, name: '斷刃', level: 3, rarity: 0, mods: [['damage', 0.13]] },
      null,
      null,
      null,
      null,
      null,
      null,
    ],
    bag: [{ slot: 4, name: '旅靴', level: 3, rarity: 0, mods: [['speed', 0.07]] }],
  }
  await p.evaluate((s) => {
    localStorage.removeItem('abyssfall.gear.v2')
    localStorage.setItem('abyssfall.gear.v1', JSON.stringify(s))
  }, legacy)
  await p.reload()
  await p.waitForFunction(() => window.game)
  assert.deepEqual(
    await p.evaluate(() => {
      game.gear.save()
      const s = JSON.parse(localStorage.getItem('abyssfall.gear.v2'))
      localStorage.removeItem('abyssfall.gear.v2')
      localStorage.removeItem('abyssfall.gear.v1')
      return [s.version, s.depth, s.level, s.xp, game.gear.builds, s.equipped[0].mods, s.bag[0].mods]
    }),
    [2, 4, 12, 7, legacy.builds, legacy.equipped[0].mods, legacy.bag[0].mods],
  )
  await p.reload()
  await p.waitForFunction(() => window.game)
  const snap = (name) => p.screenshot({ path: 'docs/realms/' + name + '.png' })
  for (let depth = 1; depth <= 4; depth++) {
    await p.evaluate((depth) => {
      const g = game.gear
      g.depth = depth
      g.level = depth * 4
      g.save()
    }, depth)
    await p.reload()
    await p.waitForFunction(() => window.game)
    await campaign(p)
    await p.waitForFunction(() => game.combat.enemies.length > 0)
    assert.equal(await p.evaluate(() => game.depth), depth)
    await p.waitForTimeout(2400)
    await snap('floor-' + depth)
    await p.tap('.skill')
    await p.waitForFunction(() => game.combat.hero.mp < game.gear.stats.mp)
    await p.tap('#dash')
    await p.waitForTimeout(240)
    await p.tap('#pause')
    await p.locator('#options button').first().tap()
  }
  await p.setViewportSize({ width: 568, height: 320 })
  for (const site of ['shrine', 'trial']) {
    await p.evaluate((site) => {
      const r = game.room
      game.combat.reset(312, 194)
      r.items = []
      r.cleared = r.chest = true
      r.site = site
    }, site)
    await p.waitForTimeout(160)
    await p.tap('#use')
    await snap(site)
    const options = p.locator('#options button')
    assert.equal(await options.count(), 3)
    for (const b of await options.all()) {
      const r = await b.boundingBox()
      assert.ok(r.x >= 0 && r.x + r.width <= 568 && r.y >= 0 && r.y + r.height <= 320)
    }
    await options.nth(2).tap()
    await p.tap('#use')
    await options.first().tap()
    assert.equal(await p.evaluate(() => game.room.site), undefined)
  }
  await p.waitForFunction(() => game.room.trial && game.combat.enemies.length >= 5)
  await snap('trial-play')
  await p.evaluate(() => {
    game.gear.take(game.gear.relic(4))
  })
  await p.tap('#bag')
  await snap('relic')
  const equip = p.locator('[data-cmd=equip]')
  const box = await equip.boundingBox()
  assert.ok(box.y + box.height <= 320)
  await equip.tap()
  await p.reload()
  await p.waitForFunction(() => window.game)
  assert.equal(await p.evaluate(() => game.gear.stats.relics), 8)
  assert.deepEqual(errors, [])
  console.log('4 floors, 2 event choices, trial spawn, relic UI and reload passed')
} finally {
  await browser.close()
}
