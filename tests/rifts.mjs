import { build } from 'esbuild'
import assert from 'node:assert/strict'
global.Image = class {
  async decode() {}
}
const compiled = await build({
  stdin: {
    contents: ['rifts', 'world', 'inventory', 'combat', 'codex', 'frontier', 'encounters']
      .map((n) => "export * from './src/" + n + "'")
      .join(';'),
    resolveDir: process.cwd(),
  },
  bundle: true,
  format: 'esm',
  write: false,
})
const {
  land,
  formation,
  province,
  salvo,
  Inventory,
  regions,
  rng,
  legal,
  dungeon,
  configure,
  walk,
  dirs,
  rates,
  drawBoons,
  bonusLoot,
  gemIds,
  traps,
  common,
  native,
  compatible,
  Combat,
} = await import(
  'data:text/javascript;base64,' + Buffer.from(compiled.outputFiles[0].contents).toString('base64')
)
class Store extends Map {
  getItem(k) {
    return this.get(k) ?? null
  }
  setItem(k, v) {
    if (this.full) throw Error('quota')
    this.set(k, v)
  }
}
const db = new Store(),
  g = new Inventory(db),
  old = new Inventory(db)
assert.equal(g.stones, 0)
assert.ok(!g.improve(0, 0))
const failed = g.expedition(0)
g.boons.push(common[0])
const ticket = g.expedition(0)
assert.equal(g.boons.length, 0)
assert.ok(!g.complete(failed) && !g.improve(0, 1))
assert.ok(g.complete(ticket) && !g.complete(ticket))
assert.ok(!old.complete(old.expedition(0)))
assert.equal(new Inventory(db).stones, 1)
db.full = true
assert.equal(g.improve(0, 0), false)
assert.equal(g.stones, 1)
db.full = false
const loaded = new Inventory(db)
assert.ok(loaded.improve(0, 0))
assert.equal(loaded.stones, 0)
assert.equal(loaded.improve(0, 0), false)
for (let j = 0; j < 10; j++) assert.ok(loaded.complete(loaded.expedition(1)))
for (const n of [1, 1, 1, 0]) assert.ok(loaded.improve(0, n))
assert.ok(!loaded.improve(0, 1) && !loaded.improve(0, 2))
assert.deepEqual(new Inventory(db).book(0).ranks, [2, 3, 0, 0])
assert.equal(new Inventory(db).stones, 2)
assert.ok(loaded.select(1, 3))
assert.equal(new Inventory(db).stones, 0)
assert.equal(new Inventory(db, 0).stones, 2)
assert.ok(!legal({ drain: { wins: 1, ranks: [0, -1, 0, 0] } }))
assert.ok(!legal({ drain: { wins: 0, ranks: [3, 0, 0, 0] } }))
assert.equal(regions.length, native.length)
assert.equal(regions.length, 100)
assert.equal(new Set(regions.map((r) => r.id)).size, 100)
assert.equal(new Set(regions.map((r) => r.boss)).size, 100)
const first = new Set()
for (let i = 0; i < regions.length; i++) {
  const r = regions[i]
  assert.equal(new Set(r.pack).size, 3)
  assert.ok(r.gems.every((id) => gemIds.includes(id)))
  for (let s = 0; s < 180; s++) {
    const builds = s % 2 ? g.builds : [],
      owned = [],
      rules = []
    for (let j = 0; j < 4; j++) {
      const opts = drawBoons(i, (s * 42789) ^ j, builds, owned, rules, (s % 7) - 1)
      assert.equal(new Set(opts).size, 3)
      assert.deepEqual(opts, drawBoons(i, (s * 42789) ^ j, builds, owned, rules, (s % 7) - 1))
      for (const b of opts) {
        assert.ok(!owned.includes(b) && (!b.rule || !rules.includes(b.rule)))
        assert.ok(b.origin === undefined || b.origin === (s % 7) - 1)
        if (b.support !== undefined)
          assert.ok(builds.some((x) => compatible(x.skill, b.support) && !x.supports.includes(b.support)))
      }
      if (!j) first.add(opts[0].name)
      owned.push(opts[0])
      if (opts[0].rule) rules.push(opts[0].rule)
    }
  }
  const z = land(i)
  if (z) {
    assert.ok(regions[province(i)] && province(i) < 8)
    assert.match(z.cycle, /^[012]+$/)
    assert.ok(!native[i].desc.includes('undefined'))
    for (let phase = 0; phase <= 2; phase++) {
      const n = z.fan + phase * 2
      for (let j = 0; j < n; j++) assert.ok(Number.isFinite(salvo(i, j, n, phase)))
      for (let round = 0; round < 5; round++) {
        const marks = traps(i, 312, 194, round, phase)
        assert.ok(
          marks.length && marks.every((m) => Number.isFinite(m.x + m.y) && m.delay >= 0 && m.duration > 0.8),
        )
      }
    }
  }
  const routes = new Set()
  for (let s = 1; s <= 24; s++) {
    const rooms = dungeon(s)
    configure(rooms, i, s, [0, 0, 2, 3])
    routes.add(rooms.map((r) => r.exits.join(',')).join('/'))
    for (const r of rooms) {
      if (r.id === 8) continue
      const valid = (x, y) => walk(r, x, y, 11, true)
      const hero = { x: 312, y: 194 }
      const points = formation(25, hero, valid, rng(s), true)
      assert.equal(points.length, 25)
      if (!z) continue
      // Flood a 6px lattice at player radius. Verify each full-density spawn can reach the altar.
      const W = 81,
        H = 35,
        seen = new Uint8Array(W * H),
        queue = [40 + 15 * W]
      seen[queue[0]] = 1
      for (const cell of queue) {
        for (const delta of [-1, 1, -W, W]) {
          const v = cell + delta
          if (seen[v] !== 0 || Math.abs((v % W) - (cell % W)) > 1) continue
          if (walk(r, 72 + (v % W) * 6, 104 + Math.floor(v / W) * 6, 6, true)) {
            seen[v] = 1
            queue.push(v)
          }
        }
      }
      for (const { x, y } of points)
        assert.ok(
          seen[Math.round((x - 72) / 6) + Math.round((y - 104) / 6) * W],
          JSON.stringify({ i, s, id: r.id, x, y }),
        )
    }
  }
  assert.ok(routes.size >= 4)
  // Force only the phase threshold. Exercise the game's own wind-up, movement and cooldown paths.
  const c = new Combat(
    () => true,
    () => {},
    () => {},
    rng(6),
  )
  c.region = i
  c.reset(310, 194)
  c.spawn(6, 220, 194, r.level)
  const king = c.enemies[0]
  for (const phase of [1, 2]) {
    king.hp = king.maxHp * (phase === 1 ? 0.6 : 0.3)
    // Impact freeze skips AI. Check the first simulated tick, including after a point-blank hit.
    let stepped = false
    for (let t = 0; t < 80; t++) {
      c.update(1 / 60, { x: 0, y: 0, action: -2, aim: 0, dash: false }, g.stats, g.builds)
      if (!stepped && !c.frozen) {
        stepped = true
        assert.equal(king.phase, phase, JSON.stringify([i, king.hp, c.hero.hp, king.mode, king.phase, phase]))
        assert.equal(king.mode, 'wind')
        assert.ok(king.timer > 0.95)
      }
    }
    assert.ok(stepped && king.mode !== 'wind')
    assert.ok(traps(i, 300, 195, 1, phase).every((m) => m.duration > 0.8 && m.delay >= 0))
  }
}
assert.ok(first.size >= 10)
const N = 16000
for (const rank of [
  [0, 0, 0, 0],
  [3, 0, 0, 0],
  [0, 3, 0, 0],
  [0, 0, 3, 0],
  [0, 0, 0, 3],
  [1, 2, 1, 1],
]) {
  const counts = [0, 0, 0, 0, 0],
    odds = rates(rank),
    random = rng(271632)
  for (let seed = 1; seed <= N; seed++) {
    const i = seed % regions.length
    const rooms = dungeon(seed),
      risk = configure(rooms, i, seed, rank)
    assert.equal(rooms[8].exits.filter((n) => n >= 0).length, 1)
    assert.equal(rooms[2].site, 'shrine')
    assert.equal(rooms[5].site, 'trial')
    const seen = new Set([0])
    for (const id of seen) {
      const r = rooms[id]
      if ([1, 4, 6, 7].includes(id)) counts[risk[id]]++
      else assert.equal(risk[id], 0)
      for (const [d, next] of r.exits.entries())
        if (next >= 0) {
          seen.add(next)
          assert.equal(rooms[next].exits[(d + 2) % 4], id)
          const [x, y] = dirs[d]
          // Every door has a continuous clear straight path to the central altar.
          for (const p of r.props) assert.ok((x ? Math.abs(p.y - 194) : Math.abs(p.x - 312)) > p.r + 11)
          assert.ok(walk(r, 312 + x * 262, 194 + y * (y < 0 ? 120 : 150), 8, false))
        }
    }
    assert.equal(seen.size, rooms.length)
    if (i < 8) assert.equal(rooms.length, 9)
    else {
      assert.ok(rooms.length >= 10 && rooms.length <= 16)
      assert.equal(rooms.filter((r) => r.sanctum).length, 1)
      for (const r of rooms)
        for (const t of r.cuts || []) {
          assert.ok(!walk(r, t.x + t.w / 2, t.y + t.h / 2, 8, true))
          assert.ok(
            Math.abs(t.x + t.w / 2 - 312) > t.w / 2 + 11 && Math.abs(t.y + t.h / 2 - 194) > t.h / 2 + 11,
          )
        }
    }
    for (let j = 0; j < 4; j++) {
      const prize = bonusLoot(i, rank, true, false, random)
      assert.ok(regions[i].gems.includes(prize.gem))
      counts[3] += Number(bonusLoot(i, rank, false, true, random).gem !== undefined)
      counts[4] += Number(prize.bonus)
    }
  }
  const actual = counts.map((n) => n / (N * 4)),
    expected = [odds.plain, odds.hunt, odds.vault, odds.stone, odds.extra]
  console.log(JSON.stringify({ rank, N, samples: N * 4, actual, expected }))
  actual.forEach((v, i) => assert.ok(Math.abs(v - expected[i]) < 0.008))
}
console.log(
  'save isolation, stale/repeated/aborted runs, quota rollback, 100 phase changes x2, 96000 maps and 384000 pairs of elite + boss drops passed',
)

await import('./charts.mjs')
await import('./biomes.mjs')

await import('./summit.mjs')
await import('./portents.mjs')
