import { build } from 'esbuild'
import assert from 'node:assert/strict'
const result = await build({
  stdin: {
    contents: ['inventory', 'items', 'combat', 'astral', 'forge', 'market', 'engrave', 'weapons', 'eclipse']
      .map((n) => "export * from './src/" + n + "'")
      .join(';'),
    resolveDir: process.cwd(),
  },
  bundle: true,
  write: false,
  format: 'esm',
})
const {
  Inventory,
  key,
  generate,
  calculate,
  baseIndex,
  bases,
  stock,
  order,
  recipes,
  engrave,
  orderKey,
  quote,
  craft,
  orbits,
  rules,
  eligible,
  validAffix,
  paired,
  signature,
  hunts,
  cycle,
  attackInterval,
  imbueAuras,
  basicDamage,
  Combat,
  profile,
  inlay,
} = await import(
  'data:text/javascript;base64,' + Buffer.from(result.outputFiles[0].contents).toString('base64')
)
class Store extends Map {
  getItem(k) {
    return this.get(k) ?? null
  }
  setItem(k, v) {
    this.set(k, v)
  }
}
let seed = 396
Math.random = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
const db = new Store(),
  g = new Inventory(db)
g.level = 32
g.depth = 6
g.atCamp = true
g.embers = 999
g.wallet.fill(200)
g.save()
assert.equal(new Set([...rules, ...orbits].map((a) => a.name)).size, rules.length + orbits.length)
assert(!recipes.some((r) => orbits.some((a) => r.name.startsWith(a.name + ' ·'))))
for (const r of orbits)
  for (const slot of r.slots)
    assert(
      bases[slot].some((b, i) => eligible(slot, i, 32, 'eclipse').includes(r)),
      r.name + ' ' + slot,
    )
const seen = new Set(),
  casts = new Set()
for (const [slot, row] of bases.entries())
  for (const b of row) {
    const make = (sky) => generate(6, 1, slot, [], { level: 32, base: b.name, sky, rarity: 2 })
    const cast = make('cast')
    const stone = inlay(slot, baseIndex(cast))
    casts.add(stone.title)
    const wash = craft(cast, 12)
    assert.equal(wash.sky, 'cast')
    assert.equal(wash.affixes.length, 0)
    const set = Array(9).fill(null)
    set[slot] = wash
    const st = calculate(32, set)
    const plain = calculate(
      32,
      set.map((x) => (x ? { ...x, sky: undefined } : x)),
    )
    assert.notDeepEqual(st, plain)
    for (let n = 0; n < 45; n++) {
      const item = make('eclipse')
      const star = item.affixes.filter((a) => a.group === 'orbit')
      assert.equal(star.length, 1)
      const a = star[0]
      seen.add(a.name)
      assert(!validAffix({ ...item, sky: undefined }, a))
      assert(item.affixes.every((a) => validAffix(item, a)))
      assert(!make(undefined).affixes.some((a) => a.group === 'orbit'))
      const rewoven = craft(item, 11)
      assert.equal(rewoven.affixes.filter((a) => a.group === 'orbit').length, 1)
      if (paired(a)) assert.equal(paired(a)[1], a.value)
    }
  }
assert.equal(seen.size, orbits.length)
assert.equal(casts.size, 10)
const rate = []
for (const zone of [-1, 0, 1, 2, 3, 4, 5, 6, 7]) {
  const count = { frozen: 0, cast: 0, eclipse: 0 }
  let total = 0
  for (let i = 0; i < 2000; i++) {
    const item = g.special(5, 2, false, zone, [1, 1, 1, 1])
    if (!item) continue
    count[item.sky]++
    total++
    assert(item.level >= 12 && item.affixes.every((a) => validAffix(item, a)))
  }
  assert(Math.abs(total / 2000 - (zone < 0 ? 0.32 : 0.48)) < 0.04)
  if (zone >= 0) assert(count[hunts[zone]] / total > 0.62)
  rate.push({ zone, total, ...count })
}
for (const quality of [0, 1, 2]) assert(!g.special(2, quality, false, -1, [], () => 0))
const specials = stock(g).filter((l) => l.item.sky)
assert.equal(specials.length, 2)
for (const l of specials) assert.equal(order(g, l.id), '')
g.tidy()
assert.equal(g.bag.filter((it) => it.sky).length, 2)
const fixed = g.bag.find((it) => it.sky === 'frozen')
const first = { ...fixed.affixes[0] }
const currency = g.wallet.slice()
assert(!g.forge(fixed, 12))
assert.deepEqual(g.wallet, currency)
assert(g.forge(fixed, 9))
for (const n of [0, 3, 4, 11, 11, 4, 0]) {
  const wallet = g.wallet[n]
  const ok = g.forge(fixed, n)
  assert.equal(g.wallet[n], wallet - Number(ok))
  assert.deepEqual(fixed.affixes[0], first)
  assert.equal(new Set(fixed.affixes.map((a) => a.group)).size, fixed.affixes.length)
}
while (fixed.affixes.length > 1) assert(g.forge(fixed, 3))
for (const n of [0, 3, 4, 12]) assert(!g.forge(fixed, n))
const recipe = recipes.find((r) => r.gear !== undefined && !quote(g, fixed, r).error)
const use = (id) => engrave(g, fixed, id, orderKey(g, fixed, id))
assert.equal(use(recipe.id), '')
assert.deepEqual(fixed.affixes[0], first)
assert.equal(use('remove'), '')
assert.equal(fixed.affixes.length, 1)
assert.equal(signature(first), fixed.pin)
assert(g.equip(fixed))
const back = new Inventory(db)
assert(!back.readOnly)
assert.deepEqual(back.equipped[fixed.slot].affixes, [first])
const broken = JSON.parse(db.get(key))
broken.equipped[fixed.slot].pin = 'bad'
db.set(key, JSON.stringify(broken))
assert(new Inventory(db).readOnly)
for (let i = 0; i < 120; i++) {
  const o = generate(6, 1, i % 7, [], { sky: 'frozen', rarity: (i % 2) + 1, level: 32 })
  for (let n = 0; n < 16; n++) {
    const changed = craft(o, n)
    if (changed) assert.deepEqual(changed.affixes[0], o.affixes[0])
  }
}
const zero = calculate(32, [])
const bonuses = calculate(32, [], 0, { mod: { hymn: 1, fracture: 1, command: 1, relayTempo: 1 }, rules: [] })
assert.deepEqual(
  [bonuses.hymn, bonuses.fracture, bonuses.command, bonuses.relayTempo],
  [0.4, 0.32, 0.35, 0.22],
)
const auto = { skill: 0, supports: [42] }
assert(cycle(auto, bonuses) < cycle(auto, zero))
assert.equal(cycle({ ...auto, supports: [] }, bonuses), cycle({ ...auto, supports: [] }, zero))
assert(attackInterval(6, [], bonuses) < attackInterval(6, [], zero))
const active = [{ skill: 83, supports: [] }]
assert(imbueAuras({ ...bonuses }, active, 25).strike > imbueAuras({ ...zero }, active, 25).strike)
const hit = (st, ailments) => {
  const c = new Combat(
    () => true,
    () => {},
    () => {},
    () => 0.99,
  )
  c.stats = st
  c.hero.hp = 150
  c.spawn(0, 20, 0, 30)
  const e = c.enemies[0]
  Object.assign(e, ailments)
  const h = e.hp
  c.hit(e, { k: 0, s: [], e: 0, d: 20, r: 1, paid: true }, 0)
  return h - e.hp
}
assert(Math.abs(hit(bonuses, { slow: 1, tox: 1, dot: 1 }) / hit(zero, { slow: 1 }) - 1.32) < 0.001)
assert.equal(hit(bonuses, {}), hit(zero, {}))
const drops = []
for (const zone of [-1, 3])
  for (const quality of [0, 1]) {
    const expected = (zone < 0 ? [0.001, 0.045] : [0.0018, 0.075])[quality]
    const n = quality ? 20000 : 100000
    let hits = 0
    for (let i = 0; i < n; i++) if (g.special(4, quality, false, zone, [])) hits++
    assert(Math.abs(hits - n * expected) < 5 * Math.sqrt(n * expected))
    drops.push({ zone, quality, n, hits })
  }
console.log(JSON.stringify({ eclipse: seen.size, cast: casts.size, rate, drops }))
