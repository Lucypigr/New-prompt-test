// Pre-unlock campaign floors and XP. No spawned loot or edited encounters.
import { chromium } from 'playwright'
import assert from 'node:assert/strict'
import { writeFileSync } from 'node:fs'
const b = await chromium.launch({ executablePath: '/usr/bin/chromium', args: ['--no-sandbox'] })
const p = await b.newPage({
  viewport: { width: 844, height: 390 },
  hasTouch: true,
  isMobile: true,
  recordVideo: { dir: '/tmp/matrix-film', size: { width: 844, height: 390 } },
})
const tap = (s) => p.tap(s),
  wait = (n) => p.waitForTimeout(n),
  result = []
p.setDefaultTimeout(8000)
await p.addInitScript(() => {
  let seed = 1129
  Math.random = () => (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296
})
try {
  await p.goto('http://127.0.0.1:5185/')
  await p.waitForSelector('#loading', { state: 'hidden' })
  await p.evaluate(() => {
    game.gear.depth = 5
    game.gear.gain(2600)
  })
  for (const depth of [1, 5]) {
    await p.reload()
    await p.waitForSelector('#loading', { state: 'hidden' })
    await wait(480)
    const r = await p.locator('#view').boundingBox()
    await p.touchscreen.tap(r.x + r.width / 2, r.y + r.height * 0.35)
    await p.selectOption('[aria-label="戰役層數"]', String(depth))
    await wait(800)
    await p.locator('#options button').nth(1).tap()
    await wait(920)
    await p.keyboard.down('q')
    for (let i = 0; i < 70; i++) {
      if (await p.evaluate(() => game.room.items.some((o) => o.item.slot >= 0))) break
      await wait(200)
      if (i === 25) {
        await p.keyboard.up('q')
        await p.keyboard.down('r')
      }
    }
    await p.keyboard.up('q')
    await p.keyboard.up('r')
    await p.screenshot({ path: 'docs/matrix/floor' + depth + '.png' })
    const loot = await p.evaluate(() => game.room.items.find((o) => o.item.slot >= 0)?.item)
    console.log(depth, loot?.name, loot?.level)
    assert.ok(loot && loot.level >= (depth - 1) * 5 + 3 && loot.level <= (depth - 1) * 5 + 7)

    for (let i = 0; i < 55; i++) {
      const [dx, dy] = await p.evaluate((id) => {
        const o = game.room.items.find((o) => o.item.id === id),
          h = game.combat.hero
        return [o.x - h.x, o.y - h.y]
      }, loot.id)
      if (Math.hypot(dx, dy) < 34) break
      const keys = [
        ...(Math.abs(dx) > 15 ? [dx < 0 ? 'a' : 'd'] : []),
        ...(Math.abs(dy) > 15 ? [dy < 0 ? 'w' : 's'] : []),
      ]
      for (const k of keys) await p.keyboard.down(k)
      await wait(92)
      for (const k of keys) await p.keyboard.up(k)
    }
    await wait(120)
    for (let i = 0; i < 4; i++) {
      if (await p.evaluate((id) => game.gear.bag.some((o) => o.id === id), loot.id)) break
      await tap('#use')
      await wait(150)
    }
    const idx = await p.evaluate((id) => game.gear.bag.findIndex((o) => o.id === id), loot.id)
    assert.ok(idx >= 0)
    await tap('#bag')
    await tap('[data-cmd="item:' + idx + '"]')
    await wait(1200)
    await p.screenshot({ path: 'docs/matrix/pick' + depth + '.png' })
    await tap('[data-cmd="help:item"]')
    await wait(1700)
    result.push({ depth, loot })
  }
  writeFileSync('docs/matrix/drops.json', JSON.stringify(result, null, 2) + '\n')
} finally {
  await p.close()
  console.log(await p.video().path())
  await b.close()
}
