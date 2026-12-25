import { build } from 'esbuild'
import assert from 'node:assert/strict'
import { prior } from './legacy.mjs'
global.Image = class {
  async decode() {}
}
const compiled = await build({
  stdin: {
    contents: ['rifts', 'world', 'inventory', 'campaign']
      .map((n) => "export * from './src/" + n + "'")
      .join(';'),
    resolveDir: process.cwd(),
  },
  bundle: true,
  write: false,
  format: 'esm',
})
const { road, expedition, Inventory, regions, rng, walk, dirs } = await import(
  'data:text/javascript;base64,' + Buffer.from(compiled.outputFiles[0].contents).toString('base64')
)
let doors = 0
for (const s of road)
  for (let i = 1; i <= 128; i++) {
    const { rooms } = expedition(s, rng(i))
    for (const r of rooms)
      for (const [d, j] of r.exits.entries()) {
        if (j === -1) continue
        const [dx, dy] = dirs[d],
          limit = [128, 267, 155, 267][d]
        for (let t = 0; t <= limit; t++)
          assert(walk(r, 312 + dx * t, 194 + dy * t, 8, false), [s.name, i, r.id, d, t].join('/'))
        assert(!walk(r, 312 + dx * limit, 194 + dy * limit, 8, true))
        doors++
      }
  }
class Store extends Map {
  getItem(k) {
    return this.get(k) ?? null
  }
  setItem(k, v) {
    if (this.full) throw Error('quota')
    this.set(k, v)
  }
  removeItem(k) {
    this.delete(k)
  }
}
const db = new Store()
const save = JSON.parse(prior)
save.rifts = Object.fromEntries(regions.map((z) => [z.id, { wins: 8, ranks: [1, 0, 0, 0] }]))
db.set('abyssfall.gear.v2', JSON.stringify(save))
let g = new Inventory(db)
assert(!g.failed)
const stones = g.stones
assert(stones > 0)
for (const s of road) {
  g = new Inventory(db)
  if (s.final) {
    db.full = true
    assert(!g.finishStage(s.index))
    assert.equal(g.campaignWins, s.index)
    assert.equal(g.depth, s.chapter)
    db.full = false
    g = new Inventory(db)
    assert.equal(g.campaignWins, s.index)
  }
  assert(g.finishStage(s.index))
  assert.deepEqual(g.ledger, save.rifts)
  assert.equal(g.stones, stones)
}
g = new Inventory(db)
assert.equal(g.campaignWins, 26)
assert.deepEqual(g.ledger, save.rifts)
console.log({ doors, stones, ledger: regions.length, quotaFailures: 4 })
