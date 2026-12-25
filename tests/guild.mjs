import assert from 'node:assert/strict'
import { build } from 'esbuild'
const compiled = await build({
  stdin: {
    contents:
      "export * from './src/combat';export * from './src/inventory';export * from './src/items'; export * from './src/codex'",
    resolveDir: process.cwd(),
  },
  bundle: true,
  write: false,
  format: 'esm',
})
const { Inventory, gem, compatible, gemIds, stoneArt, effectArt, activeIds, supportIds, nameOf, key } =
  await import(
    'data:text/javascript;base64,' + Buffer.from(compiled.outputFiles[0].contents).toString('base64')
  )
let seed = 627
Math.random = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
class Store extends Map {
  getItem(k) {
    return this.get(k) ?? null
  }
  setItem(k, v) {
    this.set(k, v)
  }
}
assert.deepEqual(activeIds.slice(0, 8), [0, 1, 2, 3, 4, 5, 6, 7])
assert.deepEqual(
  supportIds.slice(0, 12),
  Array.from({ length: 12 }, (_, i) => i + 8),
)
assert.equal(new Set(gemIds.map(nameOf)).size, 272)
assert.equal(new Set(gemIds.flatMap((n) => [stoneArt(n), effectArt(n)])).size, 544)
for (const n of gemIds) {
  const db = new Store(),
    g = new Inventory(db),
    w = g.equipped[0]
  assert.equal(JSON.parse(db.get(key)).hall, undefined)
  const s = supportIds.indexOf(n),
    k = s === -1 ? activeIds.indexOf(n) : activeIds.findIndex((_, i) => compatible(i, s))
  assert.ok(k >= 0)
  assert.ok(g.extract(w, 1) && !w.sockets[2].gem)
  const main = gem(activeIds[k])
  assert.ok(g.take(main) && g.insert(w, 0, main))
  if (s >= 0) {
    const stone = gem(n)
    if (n >= 500 && n <= 523) w.sockets[1].type = '聖'
    assert.ok(g.take(stone) && g.insert(w, 1, stone))
  }
  g.embers = 9
  g.record = '通關'
  const aura = g.ready.some((b) => b.id === main.id)
  if (aura) g.toggleAura(main.id)
  else assert.ok(g.assign(main.id, 2))
  const load = new Inventory(db)
  assert.ok(!load.failed)
  assert.equal(load.embers, 9)
  assert.equal(load.record, '通關')
  assert.equal((aura ? load.allot().active[0] : load.builds[2]).skill, k)
  assert.deepEqual((aura ? load.allot().active[0] : load.builds[2]).supports, s < 0 ? [] : [s])
  assert.deepEqual([...load.verify()].sort(), [...g.verify()].sort())
}
console.log('272 gem identities, links, bindings, and v2 round trips passed')
