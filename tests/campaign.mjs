import { build } from 'esbuild'
import assert from 'node:assert/strict'
import { prior } from './legacy.mjs'
const compiled = await build({
  stdin: {
    contents:
      "export * from './src/campaign';export * from './src/inventory';export * from './src/rifts';export * from './src/frontier'",
    resolveDir: process.cwd(),
  },
  bundle: true,
  write: false,
  format: 'esm',
})
const { road, offsets, expedition, nextExit, remaining, Inventory, regions, rng, obstructed } = await import(
  'data:text/javascript;base64,' + Buffer.from(compiled.outputFiles[0].contents).toString('base64')
)
assert.equal(regions.length, 100)
assert.equal(road.length, 26)
assert.equal(new Set(road.map((s) => s.key)).size, 26)
let total = 0,
  skipped = 0
for (const s of road) {
  const layouts = new Set()
  for (let seed = 1; seed <= 128; seed++) {
    const { rooms } = expedition(s, rng(seed))
    total += rooms.length
    assert.equal(rooms.length, s.size)
    assert.equal(remaining(rooms), s.target)
    assert.equal(new Set(rooms.map((r) => r.x + ',' + r.y)).size, s.size)
    assert.equal(rooms[8].exits.filter((i) => i >= 0).length, 1)
    layouts.add(rooms.map((r) => r.exits.join()).join('/'))
    const connected = new Set([0])
    for (const n of connected) {
      const r = rooms[n]
      for (const [d, id] of r.exits.entries()) {
        if (id < 0) continue
        connected.add(id)
        assert.equal(rooms[id].exits[(d + 2) % 4], n)
        for (let j = 0; j <= 100; j += 2) {
          const x = 312 + (rooms[id].x - r.x) * j * 2.67,
            y = 194 + (rooms[id].y - r.y) * j * 1.55
          assert(!obstructed(r, x, y, 12))
          assert(!r.props.some((p) => Math.hypot(x - p.x, y - p.y) < p.r + 12))
        }
      }
    }
    assert.equal(connected.size, s.size)
    let room = rooms[0],
      cleared = 0
    for (let step = 0; step < s.size ** 2 && room.id !== 8; step++) {
      if (!room.cleared) cleared++
      room.cleared = true
      if (room.beacon) room.secured = true
      const seek = remaining(rooms) > 0,
        ready = !seek && cleared >= s.need
      const d = nextExit(rooms, room, ready, seek)
      assert(d >= 0)
      room = rooms[room.exits[d]]
      if (room.id === 8) assert(ready)
    }
    assert.equal(room.id, 8)
    if (cleared < s.size - 1) skipped++
  }
  assert(layouts.size > 10)
}
class Store extends Map {
  getItem(k) {
    return this.get(k) ?? null
  }
  setItem(k, v) {
    this.set(k, v)
  }
  removeItem(k) {
    this.delete(k)
  }
}
for (const depth of [1, 2, 3, 4, 5, 9]) {
  const db = new Store(),
    save = JSON.parse(prior)
  save.depth = depth
  db.set('abyssfall.gear.v2', JSON.stringify(save))
  const g = new Inventory(db)
  assert.equal(g.depth, depth)
  assert.equal(g.campaignWins, offsets[Math.min(depth - 1, 4)])
  const before = JSON.stringify([g.bag, g.equipped, g.souls, g.ledger])
  assert(g.finishStage(0))
  const restored = new Inventory(db)
  assert.equal(restored.depth, depth)
  assert.equal(JSON.stringify([restored.bag, restored.equipped, restored.souls, restored.ledger]), before)
}
const db = new Store()
assert(new Inventory(db).select(1, 3))
for (const s of road) {
  const g = new Inventory(db)
  assert.equal(g.campaignWins, s.index)
  assert(!g.finishStage(s.index + 1))
  assert(g.finishStage(s.index))
  assert.equal(new Inventory(db).depth, s.chapter + Number(s.final))
}
assert.equal(new Inventory(db).campaignWins, 26)
console.log({ stages: road.length, layouts: 128 * road.length, total, skipped, rifts: regions.length })
