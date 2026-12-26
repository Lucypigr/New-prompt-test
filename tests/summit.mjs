import { build } from 'esbuild'
import assert from 'node:assert/strict'
import { writeFileSync } from 'node:fs'
global.Image = class {
  async decode() {}
}
const b = await build({
  stdin: {
    contents: ['summit', 'charts', 'items', 'inventory', 'furnace', 'combat', 'rifts', 'forge', 'regalia']
      .map((n) => "export * from './src/" + n + "'")
      .join(';'),
    resolveDir: process.cwd(),
  },
  bundle: true,
  format: 'esm',
  write: false,
})
const {
  dreams,
  summitBases,
  peakRules,
  droughtLimit,
  rollSummit,
  freshAtlas,
  issue,
  validAtlas,
  Inventory,
  generate,
  calculate,
  plans,
  ticket,
  fire,
  craft,
  artId,
  validAffix,
  paired,
  eligible,
  directDamage,
  ailmentScale,
  contactScale,
  coreScale,
  missiles,
  summonLimit,
  summonCount,
  Combat,
  regions,
} = await import('data:text/javascript;base64,' + Buffer.from(b.outputFiles[0].contents).toString('base64'))
let seed = 2509
const orig = Math.random
Math.random = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
const setup = () => {
  const db = new Map()
  db.getItem = (k) => db.get(k) ?? null
  db.setItem = (k, v) => {
    if (db.fail) throw Error('quota')
    db.set(k, v)
  }
  const g = new Inventory(db)
  g.level = 34
  g.atCamp = true
  return { db, g }
}
const use = (g, v, r) => {
  assert(r && !r.reason, r?.reason)
  const token = ticket(g, v, r.id)
  assert.equal(fire(g, v, r.id, token), '')
  assert(fire(g, v, r.id, token))
  g.verify()
}
const report = { pools: [], stats: [], craft: [] }
const seen = new Set()
for (const [i, b] of summitBases.entries()) {
  const { db, g } = setup()
  const legend = [0, 3, -1, 2, 1, -1, 4][i]
  const a = g.atlas
  a.clears = 19
  a.best[0] = 19
  a.next = 21
  g.ledger[regions[0].id] = { wins: 19, ranks: [0, 0, 0, 0] }
  const open = () => {
    const m = issue(g.atlas, i === 2 ? 2 : 3, 20, 0, legend)
    g.atCamp = true
    assert(g.consumeChart(m.id, m.zone))
    g.atCamp = false
    const t = g.expedition(m.zone)
    assert(g.complete(t))
    assert(!g.complete(t))
    return g.summitDrops.slice()
  }
  let item,
    prize,
    j = 0
  while (!prize || !item) {
    assert(++j <= droughtLimit[i] + 10)
    for (const it of open()) {
      assert.equal(it.code, b.code)
      if (it.seal && !prize) {
        prize = it
        assert.equal(prize.seal, dreams[i].id)
        assert(j <= droughtLimit[i])
        assert(g.take(prize))
      }
      if (!it.seal && !item) {
        item = it
        assert(g.take(item))
      }
    }
    const loaded = new Inventory(db)
    assert(!loaded.failed)
    assert.deepEqual(loaded.atlas.drought, g.atlas.drought)
  }
  assert.equal(artId(item), 1760 + i)
  assert.equal(artId(prize), 1767 + i)
  g.atCamp = true
  const prior = directDamage({ skill: 3, supports: [] }, g.stats)
  assert(g.equip(item))
  const power = directDamage({ skill: 3, supports: [] }, g.stats)
  assert(g.equip(prize))
  assert(!new Inventory(db).failed)
  report.stats.push({
    code: b.code,
    prior,
    power,
    legend: directDamage({ skill: 3, supports: [] }, g.stats),
    shots: missiles(0, [], g.stats),
    defense: g.stats.defense,
    shield: g.stats.shield,
  })
  const c = { zone: i === 2 ? 2 : 3, legend, tier: 14 }
  assert(!rollSummit(c, a))
  for (const tier of [15, 20]) {
    const history = freshAtlas()
    let got = 0,
      base = 0,
      longest = 0,
      wait = 0
    for (let n = 0; n < 10000; n++) {
      const r = rollSummit({ ...c, tier }, history)
      history.best[c.zone] = tier
      history.drought = r.drought
      wait++
      if (r.base) base++
      if (r.dream) {
        got++
        longest = Math.max(longest, wait)
        wait = 0
      }
    }
    assert(longest <= droughtLimit[i])
    assert(got > 0 && base > 1000)
    report.pools.push({ code: b.code, tier, got, base, longest })
  }
  for (const sky of [undefined, 'eclipse', 'cast', 'frozen']) {
    const { g, db } = setup()
    g.wallet.fill(99)
    g.embers = 999
    const make = () => generate(6, 2, b.slot, [], { code: b.code, level: 35, rarity: 2, sky })
    const v = make()
    assert(g.take(v))
    for (const line of v.affixes) {
      assert(validAffix(v, line))
      if (line.group.startsWith('summit-')) {
        seen.add(line.name)
        assert(!validAffix({ ...v, code: undefined, base: 'other' }, line))
        if (line.tier === 1 && line.name !== '裂星') assert(!validAffix({ ...v, level: 34 }, line))
      }
    }
    if (sky === 'frozen') assert.deepEqual(craft(v, 4).affixes[0], v.affixes[0])
    if (sky === 'eclipse') assert.equal(v.affixes[0].group, 'orbit')
    use(g, v, plans(g, v, 0)[0])
    use(g, v, plans(g, v, 7)[0])
    use(g, v, plans(g, v, 8)[0])
    assert(plans(g, v, 1).every((r) => r.reason))
    assert(!new Inventory(db).failed)
  }
}
for (let j = 0; j < 800; j++) {
  const v = generate(10, 2, j % 7, [], { level: 60 })
  assert(!summitBases.some((b) => b.code === v.code))
  assert(!v.affixes.some((a) => a.group.startsWith('summit-')))
}
for (const r of peakRules) {
  const base = summitBases.find((b) => r.slots.includes(b.slot))
  const t = r.tiers.at(-1)
  const a = { ...r, ...t, value: t.lo }
  const it = generate(6, 2, base.slot, [], { level: 35, code: base.code, rarity: 0 })
  const wearing = (o) =>
    calculate(
      34,
      Array.from({ length: 9 }, (_, i) => (i === o.slot ? o : null)),
    )
  const plain = wearing(it)
  assert(validAffix(it, a))
  it.mods.push([a.key, a.value])
  it.affixes.push(a)
  const after = wearing(it)
  assert(after[a.key] > plain[a.key], a.name)
  if (r.pair) assert(after[r.pair] > plain[r.pair], a.name)
  seen.add(a.name)
}
assert.equal(seen.size, 9)
{
  const { g, db } = setup()
  g.embers = 100
  g.wallet[16] = 20
  const v = generate(6, 2, 0, [], { level: 35, code: 'vesper', rarity: 0 })
  assert(g.take(v))
  use(
    g,
    v,
    plans(g, v, 1).find((r) => r.id === '1/極境'),
  )
  assert(v.affixes[0].group.startsWith('summit-'))
  const d = generate(6, 2, 0, [], { level: 35, code: 'quill', rarity: 2 })
  assert(g.take(d))
  const transf = plans(g, v, 6).find((r) => r.donor === d && !r.reason)
  use(g, v, transf)
  assert(!g.bag.includes(d))
  assert(g.equip(v))
  assert(!new Inventory(db).failed)
  report.craft.push({ name: v.name, crystals: 20 - g.wallet[16], embers: 100 - g.embers })
}
{
  const { g, db } = setup()
  g.atlas.clears = 14
  g.atlas.next = 17
  g.atlas.best[0] = 14
  g.ledger[regions[0].id] = { wins: 14, ranks: [0, 0, 0, 0] }
  const m = issue(g.atlas, 9, 15, 0, 0)
  assert(g.consumeChart(m.id, m.zone))
  g.atCamp = false
  const t = g.expedition(m.zone),
    before = JSON.stringify([g.atlas, g.wallet])
  db.fail = true
  assert(!g.complete(t))
  assert.equal(g.summitDrops.length, 0)
  assert.equal(JSON.stringify([g.atlas, g.wallet]), before)
}
{
  const { g, db } = setup()
  const a = g.atlas
  a.clears = 19
  a.best[9] = 19
  a.next = 25
  a.crowns = [0]
  g.ledger[regions[9].id] = { wins: 19, ranks: [0, 0, 0, 0] }
  const chart = issue(a, 15, 18, 3)
  g.embers = 40
  assert(!g.editChart(chart.id, 'recall1'))
  assert(g.editChart(chart.id, 'recall0'))
  const restored = new Inventory(db)
  assert(!restored.failed)
  assert.equal(restored.atlas.charts[0].legend, 0)
  assert.equal(restored.embers, 26)
}
const st = calculate(35, Array(9).fill(null))
assert(
  directDamage({ skill: 0, supports: [], rank: 25 }, { ...st, skillRank: 3 }) >
    directDamage({ skill: 0, supports: [], rank: 25 }, st),
)
const withId = (i) => ({ ...st, cores: [dreams[i].id] })
assert.equal(summonLimit([], withId(3)), 4)
assert.equal(summonCount([], withId(3)), 2)
assert.equal(summonLimit([72], { ...withId(3), rules: ['host', 'legion'] }), 9)
assert.equal(summonLimit([72, 115], { ...withId(3), rules: ['host', 'legion'] }), 10) // existing combination remains intact
assert.equal(summonLimit([131], withId(3)), 9)
assert.equal(ailmentScale(withId(5)), 1.8)
assert.equal(contactScale(withId(5), 4, 40, false), 0.75)
assert.equal(coreScale({ skill: 0, supports: [42] }, withId(1)), 1.65)
assert.equal(coreScale({ skill: 0, supports: [] }, withId(1)), 0.78)
assert.equal(coreScale({ skill: 0, supports: [] }, withId(2)), 0.82)
const c = new Combat(
  () => true,
  () => {},
  () => {},
  () => 0.01,
)
c.reset(312, 194)
c.update(1 / 60, { x: 0, y: 0, action: -2, aim: 0, dash: false }, withId(0), [])
c.spawn(6, 318, 194, 7)
const z = { k: 3, e: 3, r: 1, s: [], d: 10, used: new Set() }
let flashes = 0
c.after = (dt, fn) => {
  flashes++
  fn()
}
for (let n = 0; n < 8; n++) c.hit(c.enemies[0], z, 0)
assert.equal(flashes, 1)
assert(!validAtlas({ ...freshAtlas(), drought: [1] }))
Math.random = orig
if (process.env.REPORT) writeFileSync(process.env.REPORT, JSON.stringify(report, null, 2))
console.log(
  'Seven pools, 140000 rolls, 28 forge paths, 9 summit affixes, save rollback, proc cap and skill deltas passed',
)
