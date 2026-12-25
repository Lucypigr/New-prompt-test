import { build } from 'esbuild'
import assert from 'node:assert/strict'
import { readFileSync, writeFileSync } from 'node:fs'
const result = await build({
  stdin: {
    contents: [
      'inventory',
      'items',
      'combat',
      'regalia',
      'forge',
      'market',
      'folio',
      'myths',
      'codex',
      'zenith',
    ]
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
  byId,
  archive,
  oaths,
  description,
  generate,
  calculate,
  artId,
  stock,
  order,
  routeOf,
  discover,
  craft,
  skills,
  compatible,
  imbue,
  Combat,
  scene,
  activeIds,
  examples,
  rootLink,
  gem,
  resolve,
  legends,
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
let seed = 1256
Math.random = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
const tracks = JSON.parse(readFileSync('public/oathwear.json'))
const unique = (xs) => assert.equal(new Set(xs).size, xs.length)
unique(archive.map((s) => s.name))
unique(archive.map((s) => s.art))
unique(archive.map((s) => s.id))
assert.equal(oaths.length, 168)
assert.equal(archive.length + legends.length, 213)
const seen = new Set(),
  links = [],
  outcomes = [],
  rolls = []
for (const [zone, q, chest, n] of [
  [-1, 0, false, 100000],
  [-1, 1, false, 20000],
  [-1, 2, false, 5000],
  [-1, 1, true, 5000],
  ...Array.from({ length: 8 }, (_, z) => [
    [z, 1, false, 15000],
    [z, 2, false, 5000],
  ]).flat(),
]) {
  const hits = [0, 0, 0, 0]
  for (let i = 0; i < n; i++) {
    const s = discover(zone, q, chest)
    if (!s) continue
    const { grade } = routeOf(s.design.index)
    if (grade >= 2) assert.equal(zone, s.zone)
    if (grade === 3) assert.equal(q, 2)
    if (grade === 1) assert(chest || (zone === -1 && q === 2))
    seen.add(s.id)
    hits[grade]++
  }
  rolls.push({ zone, q, chest, n, hits })
}
assert.equal(seen.size, 168)
function hit(st, d) {
  const c = new Combat(
    () => true,
    () => {},
    () => {},
    () => 0,
  )
  c.reset(0, 0)
  c.stats = { ...st, off: 'dagger', shield: 24, auras: [{ skill: 83, supports: [] }] }
  c.hero.hp = 20
  c.hero.mp = 0
  c.shield = d.gate === 13 ? 0 : 1
  c.dashCd = 1
  c.spawn(0, d.gate === 21 ? 110 : 20, 0, 30)
  const e = c.enemies[0]
  Object.assign(e, { hp: 5000, maxHp: 5000, elite: true, dot: 1, tox: 1, shock: 1, slow: 1, curse: 1 })
  const z = {
    k: { 3: 3, 4: 0, 5: 31, 6: 9, 7: 8, 27: 1 }[d.gate] ?? 0,
    minion: d.gate === 2,
    s: [],
    e: { 17: 1, 18: 2, 19: 4 }[d.gate] ?? 0,
    d: 24,
    r: 1,
    paid: true,
    used: new Set(),
    basic: [0, 1, 14].includes(d.gate) ? 'axe' : undefined,
    dashed: true,
  }
  let events = 0
  for (const key of ['after', 'blast', 'shoot']) {
    const real = c[key].bind(c)
    c[key] = (...args) => {
      events++
      return real(...args)
    }
  }
  c.hit(e, z, 0)
  assert(z.used.has(-2000 - d.index), d.name)
  const ok = [
    events > 0,
    events > 0,
    events === 2,
    events > 0,
    e.exposed >= 1.2,
    e.curse >= 3,
    c.shield >= 6,
    c.hero.mp >= 4,
    c.dashCd < 1,
    events === 4,
    e.shock >= 2,
    e.slow >= 2,
  ]
  assert(ok[d.act], d.name + ' outcome ' + d.act)
  const prev = [events, c.hero.mp, c.shield, c.dashCd]
  c.hit(e, z, 0)
  assert.deepEqual([events, c.hero.mp, c.shield, c.dashCd], prev, d.name + ' repeat')
}
for (const s of oaths) {
  const d = s.design,
    { grade } = routeOf(d.index)
  const db = new Store(),
    g = new Inventory(db)
  g.level = 32
  g.depth = 6
  g.atCamp = true
  const zone = grade < 2 ? -1 : s.zone
  const pool = oaths.filter((x) => routeOf(x.design.index).grade === grade && (grade < 2 || x.zone === zone))
  const r = [0, (pool.indexOf(s) + 0.5) / pool.length]
  const o = g.oath(6, [0, 1, 1, 2][grade], grade === 1, true, zone, [], () => r.shift() ?? Math.random())
  assert.equal(o?.seal, s.id)
  assert.equal(o.slot, s.slot)
  assert.equal(artId(o), 1280 + d.index)
  if (s.slot < 5) assert.equal(tracks['i' + d.index].length, 1440)
  assert(!craft(o, 12))
  assert(g.take(o) && g.equip(o), s.name)
  const h = new Inventory(db)
  h.verify()
  assert(!h.readOnly && h.equipped[s.slot].seal === s.id)
  const stats = h.stats
  assert.deepEqual(stats.cores, [s.id])
  assert(Object.values(stats).every((x) => typeof x !== 'number' || Number.isFinite(x)))
  assert(description(o).includes(s.desc))
  let sample
  if (d.link !== undefined) {
    links.push(d.link)
    for (let k = 0; k < skills.length; k++) {
      const b = imbue({ skill: k, supports: [] }, null, h.equipped)
      assert.equal(b.supports.includes(d.link), compatible(k, d.link))
      if (!b.supports.length) continue
      if (sample === undefined) sample = k
      const same = imbue(b, null, h.equipped)
      assert.deepEqual(same, b)
      for (let a = 110; a < 130; a++)
        if (rootLink(a) === d.link)
          assert.deepEqual(imbue({ skill: k, supports: [a] }, null, h.equipped).supports, [a])
    }
    assert.notEqual(sample, undefined)
    const ex = examples(activeIds[sample], undefined, stats, h.equipped[0])[1]
    assert(ex.build.supports.includes(d.link))
    ex.condition = d.link
    const trial = scene(ex)
    for (let j = 0; j < 147; j++) trial.step()
    assert(Number.isFinite(trial.arena.dealt))
  } else if (d.gate !== undefined) hit(stats, d)
  else {
    const set = h.equipped.slice()
    if (d.trade === 0) set[8] = generate(6, 0, 0, [], { rarity: 0, base: '幽棘匕首' })
    if (d.trade === 11) set[5] = set[7] = generate(6, 0, 5, [], { rarity: 0 })
    const extra = {
      mod: { evasion: 100, shield: 70, defense: 90, crit: 0.3, haste: 0.35, fire: 0.5, projectiles: 2 },
      rules: [],
    }
    const before = calculate(
      32,
      set.map((x) => (x?.seal ? { ...x, seal: undefined } : x)),
      0,
      extra,
    )
    const after = calculate(32, set, 0, extra)
    assert(
      Object.keys(before).some((k) => typeof before[k] === 'number' && before[k] !== after[k]),
      s.name,
    )
  }
  assert(h.remove(s.slot) && !h.stats.cores)
  assert(!new Inventory(db).readOnly)
  outcomes.push({
    id: s.id,
    name: s.name,
    base: o.base,
    description: description(o),
    sample: skills[sample]?.name,
    slot: o.slot,
    art: artId(o),
    price: s.price,
  })
}
unique(links)
assert.equal(links.length, 98)
const g = new Inventory(new Store())
g.depth = 6
g.level = 32
g.embers = 150
for (const l of stock(g).filter((l) => l.item.seal?.startsWith('oath-'))) {
  assert.equal(order(g, l.id), '')
  assert(order(g, l.id))
}
const worn = [0, 120, 145].map((n) => generate(6, 2, byId.get('oath-' + n).slot, [], { seal: 'oath-' + n }))
assert.deepEqual(imbue({ skill: 0, supports: [] }, null, worn).supports, [0, 99])
assert.deepEqual(imbue({ skill: 0, supports: [110] }, null, worn).supports, [110, 99, 5])
if (process.env.REPORT) writeFileSync(process.env.REPORT, JSON.stringify({ outcomes, rolls }, null, 2))
console.log(
  '168 drops, slots, v2, application and removal. 98 links x 130 skills, 56 hit rules, 14 conversions.',
)
