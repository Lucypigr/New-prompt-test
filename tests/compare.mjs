import assert from 'node:assert/strict'
import { build } from 'esbuild'
const bundle = await build({
  stdin: {
    contents: ['compare', 'inventory', 'items', 'codex', 'lens', 'stars', 'combat']
      .map((x) => "export * from './src/" + x + "'")
      .join(';'),
    resolveDir: process.cwd(),
  },
  bundle: true,
  write: false,
  format: 'esm',
})
const {
  trial,
  comparison,
  targets,
  Inventory,
  generate,
  bases,
  activeIds,
  supportIds,
  compatible,
  gem,
  readings,
  route,
} = await import(
  'data:text/javascript;base64,' + Buffer.from(bundle.outputFiles[0].contents).toString('base64')
)
class Store extends Map {
  getItem(k) {
    return this.get(k) ?? null
  }
  setItem(k, v) {
    this.set(k, v)
  }
}
let seed = 721
const random = () => ((seed = Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
const make = (slot, i, rarity = 2) =>
  generate(4, 1, slot, [], {
    base: bases[slot][i].name,
    code: bases[slot][i].code,
    level: 40,
    rarity,
    random,
  })
function setup() {
  const db = new Store()
  assert(new Inventory(db).select(1, 0))
  const g = new Inventory(db)
  g.level = 45
  g.atCamp = true
  assert(g.allocate(route(0, [], 'bell-0-5', g.level)))
  for (const [slot, i, target] of [
    [0, 0, 0],
    [5, 0, 5],
    [5, 1, 7],
    [0, 2, 8],
  ]) {
    const item = make(slot, i)
    assert(g.take(item) && g.equip(item, target))
  }
  // Fixture with three different bindings, a linked support and a reserved aura.
  for (const [key, skill, place] of [
    [0, 0, 0],
    [1, 6, 1],
    [2, 3, 8],
    [3, 85, 2],
  ]) {
    const stone = gem(activeIds[skill])
    const item = g.equipped[place] ?? (g.equipped[place] = make(place, 0))
    const support = supportIds.findIndex((_, i) => compatible(skill, i))
    item.sockets = [{ type: '主', group: 0, gem: stone }]
    if (support >= 0) item.sockets.push({ type: '輔', group: 0, gem: gem(supportIds[support]) })
    if (key === 3) g.wishes = [stone.id]
    else g.keys[key] = stone.id
  }
  g.refresh()
  assert(g.stats.auras?.length)
  assert(g.builds.every((b) => b.skill >= 0))
  return { db, g }
}
let checked = 0
for (const [slot, list] of bases.entries())
  for (const [i, base] of list.entries()) {
    const item = make(slot, i)
    for (const place of targets(setup().g, item)) {
      const { g, db } = setup()
      const it = structuredClone(item)
      assert(g.take(it))
      const snap = () => JSON.stringify([g.equipped, g.bag, g.builds, g.keys, g.wishes, [...db]])
      const prior = snap()
      const t = trial(g, it, place)
      const html = comparison(g, it, place)
      assert.equal(snap(), prior)
      assert.equal(t.place, place)
      assert.deepEqual(t.before, g.stats)
      if (t.blocked) {
        assert.match(html, /須先卸下副手/)
        assert(!g.equip(it, place))
        assert(g.remove(8))
      }
      assert(g.equip(it, place), base.name)
      assert.deepEqual(t.after, g.stats)
      assert.deepEqual(t.next, g.builds)
      for (const [k, b] of g.builds.entries()) {
        if (b.skill < 0) {
          assert(html.includes('QER'[k] + ' '))
          continue
        }
        assert.deepEqual(
          readings({ build: b, stats: g.stats, low: false }),
          readings({ build: t.next[k], stats: t.after, low: false }),
        )
      }
      if (slot === 2) assert.match(html, /常駐失效/)
      checked++
    }
  }
console.log(
  'Actual equip and preview matched',
  checked,
  'cases, including dual wield, both rings, skills, aura, summons and talents',
)
