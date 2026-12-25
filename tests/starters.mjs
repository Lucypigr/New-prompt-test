import assert from 'node:assert/strict'
export async function adventure(p) {
  const snapshot = () => p.evaluate(() => {
    const g = game.gear
    return { slot: g.slot, ids: g.jewels.map((o) => o.id).sort(), keys: g.keys, level: g.level }
  })
  const before = await snapshot()
  assert.equal(before.ids.length, 2)
  assert.deepEqual(before.keys.slice(1), ['', ''])
  const result = await p.evaluate(() => {
    const { gear: g, combat: c } = game
    const stats = { origin: g.origin, pair: g.jewels.map((o) => o.name), rooms: [], casts: 0, drops: [] }
    for (const id of [0, 1, 2, 4, 5, 6, 8]) {
      if (id) {
        lab.enter(id, -1)
        resetClock()
      }
      let cooldown = 0
      while (play()) {
        if (c.cds[0] > cooldown) stats.casts++
        cooldown = c.cds[0]
      }
      stats.rooms.push([id, m.sec, game.room.cleared, g.level, Math.round(c.hero.hp)])
      if (!game.room.cleared) break
      for (const d of [...game.room.items]) {
        if (d.item.gem === undefined || !g.take(d.item)) continue
        game.room.items.splice(game.room.items.indexOf(d), 1)
        stats.drops.push(d.item.name)
      }
    }
    g.verify()
    g.save()
    return stats
  })
  console.log(JSON.stringify(result))
  const saved = await snapshot()
  assert.ok(result.casts > 0)
  assert.ok(result.rooms.at(-1)[2] && result.rooms.at(-1)[0] === 8)
  assert.ok(saved.ids.length > 2)
  const reload = async () => {
    await p.reload()
    await p.waitForFunction(() => window.game && window.lab)
    await p.waitForSelector('#loading', { state: 'hidden' })
  }
  await reload()
  assert.deepEqual(await snapshot(), saved)
  for (const slot of [0, saved.slot]) {
    await p.tap('#starsButton')
    await p.tap('#roster')
    await p.tap('[data-slot="' + slot + '"]')
    await p.waitForFunction((n) => window.game?.gear.slot === n, slot)
    await p.waitForSelector('#loading', { state: 'hidden' })
  }
  assert.deepEqual(await snapshot(), saved)
  return result
}
