import { prior } from './legacy.mjs'
import assert from 'node:assert/strict'
import { build } from 'esbuild'
const compiled = await build({
  stdin: {
    contents: "export * from './src/combat';export * from './src/inventory';export * from './src/items'",
    resolveDir: process.cwd(),
  },
  bundle: true,
  write: false,
  format: 'esm',
})
const { Inventory, generate, rules, gem, calculate, Combat, capacity, key, oldKey, cost, linked, bases } =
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
const ids = (g) => [...g.verify()].sort()
const db = new Store()
const old = {
  level: 12,
  xp: 7,
  depth: 4,
  builds: [
    { skill: 4, supports: [1, 5] },
    { skill: 4, supports: [0, 3] },
    { skill: 2, supports: [7] },
  ],
  bag: Array.from({ length: 48 }, (_, i) => ({
    slot: 2,
    name: '舊裝' + i,
    level: i + 1,
    rarity: i % 4,
    mods: [['armor', 0.03 + i / 10000]],
  })),
  equipped: [
    {
      slot: 0,
      name: '千矢',
      level: 3,
      rarity: 3,
      relic: 3,
      mods: [
        ['damage', 0.125],
        ['projectiles', 1],
        ['damage', -0.08],
      ],
    },
    null,
    null,
    null,
    null,
    null,
    null,
  ],
}
db.set(oldKey, JSON.stringify(old))
const m = new Inventory(db)
assert.deepEqual(
  [m.level, m.xp, m.depth, m.builds, m.equipped[0].mods, m.stats.relics],
  [12, 7, 4, old.builds, old.equipped[0].mods, 4],
)
assert.equal(m.jewels.length, 8)
assert.ok(m.reserve.length >= 40)
for (const o of old.bag) assert.deepEqual(m.all().find((a) => a.name === o.name).mods, o.mods)
assert.deepEqual(ids(new Inventory(db)), ids(m))
assert.equal(db.get(oldKey), JSON.stringify(old))
const first = m.reserve[0]
assert.ok(!m.recover(first))
assert.ok(m.discard(m.bag[0]) && m.recover(first))
assert.deepEqual(ids(new Inventory(db)), ids(m))
for (const corrupt of [
  '{',
  '{"version":3}',
  db.get(key).replace('"tier":1', '"tier":0').replace('"level":12', '"level":0'),
]) {
  const bad = new Store([[key, corrupt]])
  const temp = new Inventory(bad)
  assert.ok(temp.failed)
  temp.save()
  assert.equal(bad.get(key), corrupt)
}
const storage = new Store([[key, prior]]),
  g = new Inventory(storage)
const weapon = g.equipped[0],
  stone = g.bag[0]
assert.ok(!g.move(stone, g.bag[1].pos) && !g.move(stone, -1) && !g.move(stone, 56))
assert.equal(stone.pos, 0)
assert.ok(g.move(stone, 55))
while (g.used < capacity) assert.ok(g.take(gem(8)))
const full = ids(g)
assert.ok(!g.take(gem(2)) && !g.remove(0) && !g.extract(weapon, 0))
assert.deepEqual(ids(g), full)
assert.ok(!g.insert(weapon, 2, g.bag[0]))
assert.ok(
  g.insert(
    weapon,
    0,
    g.bag.find((o) => o.gem === 7),
  ),
)
assert.deepEqual(g.builds[0], { skill: 7, supports: [11] })
assert.ok(!g.insert(weapon, 1, g.bag[0]))
assert.deepEqual(ids(new Inventory(storage)), full)
assert.ok(g.unbind(0) && g.builds[0].skill === -1 && cost(g.builds[0]) === 0)
assert.ok(g.assign(weapon.sockets[0].gem.id, 1))
assert.deepEqual(
  g.builds.map((b) => b.skill),
  [-1, 7, 2],
)
assert.ok(g.sort())
assert.deepEqual(ids(g), full)
const h = new Inventory(new Store([[key, prior]]))
const seen = new Set(),
  counts = new Set(),
  rarities = new Set()
for (let i = 0; i < 3500; i++) {
  const item = generate(1 + (i % 4), i % 3, i % 7, h.builds)
  assert.ok(!seen.has(item.id))
  seen.add(item.id)
  const cap = bases[item.slot].find((b) => b.name === item.base).cap
  assert.ok(
    item.slot >= 5 ? item.sockets.length === 0 : item.sockets.length > 0 && item.sockets.length <= cap,
  )
  counts.add(item.sockets.length)
  rarities.add(item.rarity)
  assert.equal(new Set(item.affixes.map((a) => a.group)).size, item.affixes.length)
  for (const side of ['前', '後'])
    assert.ok(item.affixes.filter((a) => a.side === side).length <= [0, 1, 3, 3][item.rarity])
  for (const a of item.affixes) {
    const r = rules.find((r) => r.name === a.name)
    assert.ok(
      r.slots.includes(item.slot) &&
        item.level >= r.min &&
        a.value >= a.lo &&
        a.value <= a.hi &&
        r.tiers.some((t) => t.tier === a.tier && item.level >= t.min && a.lo === t.lo && a.hi === t.hi),
    )
  }
  assert.equal(item.legend !== undefined, item.rarity === 3)
}
// Cover the level-20 gate explicitly, independent of RNG consumed by affix counts.
for (const [level, expected] of [
  [19, 5],
  [20, 6],
]) {
  const plate = generate(4, 2, 2, [], { level, base: '祈禱板甲', rarity: 1, random: () => 0.999 })
  assert.equal(plate.sockets.length, expected)
  counts.add(plate.sockets.length)
}
assert.deepEqual([...counts].sort(), [0, 1, 2, 3, 4, 5, 6])
assert.equal(rarities.size, 4)
const chest = generate(3, 1, 2, h.builds)
assert.ok(h.take(chest))
assert.ok(!h.move(chest, 7) && !h.move(chest, 40) && !h.move(chest, 0))
const initial = ids(h)
assert.ok(h.equip(chest))
assert.equal(h.builds[1].skill, -1)
h.tidy()
assert.deepEqual(ids(h), initial)
assert.ok(h.equip(h.bag[0]) && h.builds[1].skill === 1)
chest.locked = true
assert.ok(!h.discard(chest))
const capped = calculate(1, [{ mods: ['leech', 'crit', 'armor', 'projectiles'].map((k) => [k, 10]) }])
assert.deepEqual([capped.leech, capped.crit, capped.armor, capped.projectiles], [0.035, 0.65, 0.55, 3])
// Keep cast, target and simulated time identical. Change only the group or a rolled affix.
const test = generate(1, 0, 0, h.builds)
test.sockets = [
  { type: '主', group: 0, gem: gem(7) },
  { type: '輔', group: 1, gem: gem(13) },
]
const damage = rules.find((r) => r.key === 'damage')
let source
do {
  source = generate(2, 1, 0, h.builds).affixes.find((a) => a.name === damage.name)
} while (!source)
function probe(group, boost = false, pacts = 0, hp = 10000) {
  Math.random = () => 0.95
  test.sockets[1].group = group
  const b = linked(test, 0)
  const stats = calculate(1, [{ mods: [['damage', 0.13], ...(boost ? [[source.key, source.value]] : [])] }])
  stats.pacts = pacts
  const c = new Combat(
    () => true,
    () => {},
    () => {},
  )
  c.reset(312, 194)
  c.hero.mp = 50
  c.hero.hp = 40
  c.spawn(0, 372, 194, 1)
  const target = c.enemies[0]
  target.hp = target.maxHp = hp
  target.set('hurt', 20)
  for (let i = 0; i < 40; i++)
    c.update(1 / 60, { x: 0, y: 0, aim: 0, action: i === 0 ? 0 : -2, dash: false }, stats, [b])
  return { damage: +(hp - target.hp).toFixed(3), mana: +c.hero.mp.toFixed(2), cost: cost(b) }
}
const single = probe(1),
  echo = probe(0),
  strong = probe(0, true)
assert.ok(
  single.damage > 0 &&
    single.damage < echo.damage &&
    echo.damage < strong.damage &&
    echo.cost > single.cost &&
    echo.mana < single.mana,
)
assert.deepEqual(probe(1), single)
assert.equal(probe(1, false, 4).damage, +(single.damage * 1.2).toFixed(3))
assert.equal(probe(1, false, 1, 1).mana, probe(1, false, 0, 1).mana + 4)
console.log({ rolls: seen.size, single, echo, strong, affix: source.value })
