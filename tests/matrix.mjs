import { build } from 'esbuild'
import assert from 'node:assert/strict'
const src = await build({
  stdin: {
    contents: ['items', 'mines', 'forge', 'combat', 'rifts', 'inventory', 'market']
      .map((f) => "export * from './src/" + f + "'")
      .join(';'),
    resolveDir: process.cwd(),
  },
  bundle: true,
  write: false,
  format: 'esm',
})
const {
  directDamage,
  generate,
  calculate,
  craft,
  routeTo,
  Combat,
  rng,
  Inventory,
  stock,
  eligible,
  rules,
  profile,
  bases,
  validAffix,
  lootFloor,
  forgeReason,
  order,
  marketLevels,
  needLevel,
  regions,
} = await import('data:text/javascript;base64,' + Buffer.from(src.outputFiles[0].contents).toString('base64'))
Math.random = rng(452739)
for (const level of [1, 19, 20, 32]) {
  const helm = generate(1, 0, 1, [], { base: '沉鐘盔', level, rarity: 0 })
  assert.equal(helm.affixes.length, 0)
  let life = 0
  for (let i = 0; i < 1000; i++) {
    const gold = craft(helm, 8)
    assert.equal(gold.level, level)
    assert.ok(gold.affixes.every((a) => validAffix(gold, a)))
    life += Number(gold.affixes.some((a) => a.key === 'hp'))
  }
  assert.equal(life > 0, level >= 20)
  const stats = calculate(1, [null, helm])
  const c = new Combat(
    () => true,
    () => {},
    () => {},
  )
  c.reset(300, 200)
  c.stats = stats
  c.hero.hp = 100
  c.inv = 0
  c.hurt(100, 0)
  assert.ok(Math.abs(c.hero.hp - 100 * (0.05 + 8 / 508)) < 1e-6)
  console.log(level, life, stats.defense, 100 - c.hero.hp, routeTo(level)[0])
}
import { writeFileSync } from 'node:fs'
const report = {
  seed: 452739,
  rules: rules.length,
  tiers: rules.reduce((n, r) => n + r.tiers.length, 0),
  total: 0,
  counts: [0, 0, 0, 0],
  weights: {},
  economy: {},
  hits: [],
}
const observed = new Set()
function legal(it) {
  const { affixes, rarity, slot, level } = it
  const base = bases[slot].findIndex((b) => it.base === b.name)
  assert.ok(profile(slot, base).min <= level)
  assert.equal(new Set(affixes.map((f) => f.group)).size, affixes.length)
  assert.ok(affixes.length >= [0, 1, 3, it.seal ? 2 : 3][rarity])
  for (const side of ['前', '後'])
    assert.ok(affixes.filter((f) => f.side === side).length <= [0, 1, 3, 3][rarity])
  for (const f of affixes) {
    const r = rules.find((r) => r.name === f.name),
      t = r.tiers.find((t) => t.tier === f.tier)
    assert.ok(t.min <= level && r.slots.includes(slot) && (!r.tag || r.tag === profile(slot, base).tag))
    assert.ok(f.lo === t.lo && f.hi === t.hi && t.lo <= f.value && f.value <= t.hi && validAffix(it, f))
    observed.add(r.name + ' ' + f.tier)
  }
  report.total++
  report.counts[rarity]++
}
for (const r of rules) {
  assert.ok(
    r.weight > 0 &&
      r.tiers.every(
        (t, i) =>
          t.weight > 0 && t.lo <= t.hi && (!i || (t.min > r.tiers[i - 1].min && t.lo > r.tiers[i - 1].hi)),
      ),
  )
  for (const slot of r.slots) {
    const index = bases[slot].findIndex((b, j) => !r.tag || profile(slot, j).tag === r.tag)
    for (const t of r.tiers) {
      const can = (l) => eligible(slot, index, l).includes(r) && r.tiers.filter((x) => x.min <= l).includes(t)
      assert.ok(!can(t.min - 1) && can(t.min))
    }
  }
}
for (let level = 1; level <= 33; level++)
  for (let slot = 0; slot < 7; slot++)
    for (let rarity = 0; rarity < 4; rarity++) {
      for (let i = 0; i < 75; i++) {
        const it = generate(1, 0, slot, [], { level, rarity })
        legal(it)
        if (i > 8) continue
        for (let n = 0; n < 16; n++) {
          const next = craft(it, n)
          if (forgeReason(it, n)) assert.equal(next, undefined)
          if (!next) continue
          assert.equal(next.level, it.level)
          if (![3, 5, 6, 13, 14, 15].includes(n)) legal(next)
          if (n === 0)
            assert.deepEqual(
              it.affixes.map((a) => [a.tier, a.lo, a.hi]),
              next.affixes.map((a) => [a.tier, a.lo, a.hi]),
            )
        }
      }
    }
const missing = rules
  .flatMap((r) => r.tiers.map((t) => r.name + ' ' + t.tier))
  .filter((n) => !observed.has(n))
assert.deepEqual(missing, [])
const counts = {},
  tiers = {},
  samples = 40000
for (let i = 0; i < samples; i++) {
  const it = generate(1, 0, 1, [], { base: '沉鐘盔', level: 32, rarity: 1 }),
    a = it.affixes[0]
  counts[a.name] = (counts[a.name] || 0) + 1
  if (a.name === '鑄鐵') tiers[a.tier] = (tiers[a.tier] || 0) + 1
}
function checkWeight(list, counts, n, key) {
  const total = list.reduce((s, r) => s + r.weight, 0)
  return list.map((r) => {
    const prob = r.weight / total,
      actual = (counts[r[key]] || 0) / n
    assert.ok(Math.abs(prob - actual) < 6 * Math.sqrt((prob * (1 - prob)) / n))
    return [r[key], +(100 * prob).toFixed(3), +(100 * actual).toFixed(3)]
  })
}
report.weights = {
  samples,
  first: checkWeight(eligible(1, 0, 32), counts, samples, 'name'),
  iron: checkWeight(rules.find((r) => r.name === '鑄鐵').tiers, tiers, counts['鑄鐵'], 'tier'),
}
for (const lv of [19, 20, 25, 32]) {
  let life = 0,
    both = 0,
    t1 = 0,
    total = 0
  const h = generate(1, 0, 1, [], { base: '沉鐘盔', level: lv, rarity: 0 })
  for (let i = 0; i < 6000; i++) {
    const gold = craft(h, 8),
      hp = gold.affixes.find((a) => a.key === 'hp')
    total += gold.affixes.length
    if (hp) {
      life++
      if (hp.tier === 1) t1++
      if (gold.affixes.some((a) => a.key === 'defense')) both++
    }
  }
  report.economy[lv] = { orbs: 6000, life, both, t1, mean: +(total / 6000).toFixed(2) }
}
class DB extends Map {
  getItem(k) {
    return this.get(k) ?? null
  }
  setItem(k, v) {
    this.set(k, v)
  }
}
const db = new DB(),
  g = new Inventory(db)
const high = generate(6, 0, 1, [], { base: '海蛇盔', rarity: 0 })
assert.ok(g.take(high) && needLevel(high) === 5 && !g.equip(high))
g.gain(180)
assert.ok(g.equip(high) && !new Inventory(db).failed)
for (let i = 0; i < 15; i++) {
  const lots = stock(g)
  for (const l of lots) {
    assert.equal(l.item.level, marketLevels[l.stage])
    legal(l.item)
  }
  g.clears++
}
for (const [zone, z] of regions.entries())
  for (let bonus = 0; bonus <= 5; bonus++)
    for (const q of [0, 1, 2]) {
      const ranks = [Math.min(3, bonus), Math.max(bonus - 3, 0), 0, 0]
      const min = lootFloor(z.level, q, false, zone, ranks)
      for (let j = 0; j < 8; j++) {
        const it = g.roll(z.level, q, false, false, zone, ranks)
        assert.ok(it.level >= min && it.level <= min + 3)
        legal(it)
      }
    }
const blade = generate(5, 0, 0, [], { rarity: 0, base: '暮鋼長劍' })
let sharp
do sharp = craft(blade, 7)
while (sharp.affixes.length !== 1 || sharp.affixes[0].key !== 'edge')
const sets = [calculate(1, [blade]), calculate(1, [sharp])]
report.edge = sharp.affixes[0].value
for (const k of [0, 3, 6]) {
  const values = sets.map((st) => directDamage({ skill: k, supports: [] }, st))
  if (k === 3) assert.ok(values[0] < values[1])
  else assert.equal(values[0], values[1])
  report.hits.push([k, ...values])
}
let twin
do twin = craft(generate(5, 0, 1, [], { base: '沉鐘盔', rarity: 0 }), 7)
while (twin.affixes.length !== 1 || twin.affixes[0].name !== '血肉城牆')
const stats = calculate(1, [null, twin])
assert.equal(stats.defense - 8, stats.mp - 100)
assert.equal(stats.mp - 100, twin.affixes[0].value)
report.defense = []
for (const item of [null, generate(1, 0, 1, [], { base: '沉鐘盔', rarity: 0 }), twin]) {
  const c = new Combat(
    () => true,
    () => {},
    () => {},
  )
  c.reset(300, 200)
  c.stats = calculate(1, [null, item])
  c.hero.hp = 100
  c.inv = 0
  c.hurt(100, 0)
  const taken = 100 - c.hero.hp
  assert.ok(Math.abs(taken - 100 * (1 - c.stats.armor)) < 1e-6)
  report.defense.push([c.stats.defense, c.stats.mp, c.stats.armor, taken])
}
console.log(JSON.stringify(report))
if (process.env.REPORT) writeFileSync('docs/matrix/checks.json', JSON.stringify(report, null, 2) + '\n')
