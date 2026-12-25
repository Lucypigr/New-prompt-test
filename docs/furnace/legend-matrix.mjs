// Run at repository root. Fixture RNG selects an outcome, production checks still apply.
import { build } from 'esbuild'
import assert from 'node:assert/strict'
const { outputFiles } = await build({
  stdin: {
    contents: ['items', 'inventory', 'deep', 'furnace', 'regalia', 'forge']
      .map((x) => "export * from './src/" + x + "'")
      .join(';'),
    resolveDir: process.cwd(),
  },
  bundle: true,
  format: 'esm',
  write: false,
})
const { Inventory, archive, legends, bases, depths, generate, plans, ticket, fire, forgeReason, labels } =
  await import('data:text/javascript;base64,' + Buffer.from(outputFiles[0].contents).toString('base64'))
class Store extends Map {
  getItem(k) {
    return this.get(k) ?? null
  }
  setItem(k, v) {
    this.set(k, v)
  }
}
let seed = 2023
const rng = (Math.random = () => (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296)
const named = archive.map((s) => generate(5, 2, s.slot, [], { level: 32, seal: s.id }))
const classic = legends.map((_, i) => {
  const base = (bases[0].find((b) => b.unique === i) ?? bases[0][0]).name
  for (let j = 0; j < 100; j++) {
    const it = generate(5, 2, 0, [], { level: 32, rarity: 3, base })
    if (it.legend === i) return it
  }
  throw Error('missing legend ' + i)
})
let count = 0
for (const original of [...named, ...classic]) {
  for (const [outcome, d] of depths.entries()) {
    const db = new Store(),
      g = new Inventory(db)
    g.atCamp = true
    g.level = 32
    g.wallet.fill(12)
    g.embers = 100
    const it = structuredClone(original)
    assert(g.take(it) && g.equip(it, it.slot))
    for (const n of [0, 7, 8]) {
      const r = plans(g, it, n)[0]
      assert(!r.reason, r.reason)
      if (n === 8)
        Math.random = () => (depths.slice(0, outcome).reduce((s, x) => s + x.weight, 0) + d.weight / 2) / 100
      assert.equal(fire(g, it, r.id, ticket(g, it, r.id)), '')
      Math.random = rng
    }
    const back = new Inventory(db),
      actual = back.equipped[it.slot]
    assert(!back.failed && !back.readOnly)
    for (const k of ['id', 'name', 'base', 'level', 'seal', 'legend', 'mods', 'affixes', 'sockets'])
      assert.equal(JSON.stringify(actual[k]), JSON.stringify(original[k]), k)
    assert.deepEqual([actual.abyss, actual.temper, actual.chant], [outcome, 1, 0])
    for (const k of Object.keys(labels)) assert(Number.isFinite(back.stats[k]), k)
    for (let n = 0; n < 16; n++) assert(forgeReason(actual, n))
    count++
  }
}
assert.equal(count, 213 * 9)
console.log('213 × 9 =', count, 'temper, enchant, seal, equip, reload and identity checks passed')
