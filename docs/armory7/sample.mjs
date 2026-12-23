// From the repository root, run node docs/armory7/sample.mjs > docs/armory7/distribution.json
import { build } from 'esbuild'
import assert from 'node:assert/strict'
const bundle = await build({
  stdin: {
    contents: "export * from './src/inventory'; export * from './src/items'; export * from './src/forge'",
    resolveDir: process.cwd(),
  },
  bundle: true,
  write: false,
  format: 'esm',
})
const { Inventory, bases, legends, forgeReason, seals, generate } = await import(
  'data:text/javascript;base64,' + Buffer.from(bundle.outputFiles[0].contents).toString('base64')
)
const initial = 731627
let seed = initial
Math.random = () => (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296
const g = new Inventory({ getItem: () => null, setItem() {} })
assert.ok(!g.failed)
const n = 50000
const rows = []
const byBase = Object.fromEntries(
  bases[0].map((b) => [
    b.name,
    {
      legendary: legends[b.unique]?.name,
      rolls: 0,
      unique: 0,
      bySource: { normal: 0, elite: 0, relic: 0 },
    },
  ]),
)
for (let floor = 1; floor <= 4; floor++) {
  for (const source of ['normal', 'elite', 'relic']) {
    // Chests and relics prefer empty slots. Use a full set for the relic sample.
    if (source === 'relic') {
      g.equipped.forEach((it, i) => {
        if (!it) g.equipped[i] = generate(floor, 0, i, g.builds)
      })
    }
    const row = { floor, source, weapons: 0, legendaryWeapons: 0, exclusive: 0, eligible: seals.map(() => 0) }
    for (let i = 0; i < n; i++) {
      const o = source === 'relic' ? g.relic(floor) : g.roll(floor, Number(source === 'elite'))
      if (o.slot !== 0) continue
      const b = byBase[o.base]
      row.weapons++
      b.rolls++
      if (o.rarity === 3) row.legendaryWeapons++
      if (o.legend >= 3) {
        assert.equal(legends[o.legend].name, b.legendary)
        row.exclusive++
        b.unique++
        b.bySource[source]++
      }
      for (let j = 0; j < seals.length; j++) if (!forgeReason(o, j)) row.eligible[j]++
    }
    assert.ok(row.weapons > 0 && row.exclusive > 0)
    rows.push(row)
  }
}
for (const b of Object.values(byBase))
  assert.ok(b.rolls && (!b.legendary || Object.values(b.bySource).every((n) => n > 0)))
console.log(JSON.stringify({ initial, rollsPerRow: n, seals: seals.map(([s]) => s), byBase, rows }, null, 2))
