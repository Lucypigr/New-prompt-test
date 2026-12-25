import { writeFileSync } from 'node:fs'
import assert from 'node:assert/strict'
// Run a prepared endgame build through live encounters. Jump straight to rooms;
// take only real ground items and pay from the same character's cleared-room wallet.
export async function journey(p, out) {
  const log = await p.evaluate(() => {
    const g = game.gear,
      log = []
    g.embers = 0
    g.wallet.fill(0)
    const owned = []
    for (let i = 0; i < 58; i++) {
      if (i) {
        lab.base(true)
        lab.startRun(4, i % 4 === 1 ? -1 : 0, true, i % 4 === 2 ? 8 : 1)
        resetClock()
      }
      const run = { seed: game.seed, zone: game.region, room: game.room.id, steps: 0, picked: [] }
      while (play()) run.steps++
      run.clear = game.room.cleared
      run.kills = lab.count
      for (const { item: v } of [...game.room.items]) {
        if (v.slot < 0 || v.slot > 6 || v.legacy || v.relic || v.level < 12) continue
        const kind = v.sky || (v.seal ? 'oath' : v.rarity === 3 ? 'legend' : v.rarity ? 'donor' : 'plain')
        if (kind === 'plain' && (![0, 5, 6].includes(v.slot) || owned.some((o) => o.kind === kind))) continue
        if (
          kind === 'donor' &&
          (![0, 5, 6].includes(v.slot) || owned.some((o) => o.kind === kind && o.slot === v.slot))
        )
          continue
        if (!['donor', 'plain'].includes(kind) && owned.some((o) => o.kind === kind)) continue
        if (!g.take(v)) continue
        const record = { kind, slot: v.slot, name: v.name, level: v.level, pos: v.pos }
        run.picked.push(record)
        owned.push(record)
        game.room.items.splice(
          game.room.items.findIndex((x) => x.item === v),
          1,
        )
      }
      run.wallet = g.wallet.slice(16)
      run.embers = g.embers
      log.push(run)
      if (
        g.wallet[16] >= 31 &&
        g.wallet[17] >= 2 &&
        owned.some((o) => o.kind === 'plain') &&
        owned.some((o) => o.kind === 'frozen') &&
        owned.some((o) => o.kind === 'eclipse')
      )
        break
    }
    lab.base(true)
    g.verify()
    g.save()
    return {
      log,
      owned,
      bag: g.bag.filter((o) => o.slot >= 0).map((o) => [o.name, o.pos]),
      failed: g.failed,
      materials: g.wallet,
      embers: g.embers,
    }
  })
  console.log(JSON.stringify(log.owned), log.materials, log.embers, log.log.length)
  writeFileSync(out + '/loot.json', JSON.stringify(log, null, 2))
  writeFileSync(out + '/save.json', JSON.stringify(await p.evaluate(() => ({ ...localStorage }))))
  assert(!log.failed)
  return log
}
