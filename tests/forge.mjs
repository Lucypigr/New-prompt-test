import assert from 'node:assert/strict'
import { build } from 'esbuild'
const compiled = await build({
  stdin: {
    contents:
      "export * from './src/weapons';export * from './src/combat';export * from './src/inventory';export * from './src/items'; export * from './src/codex'",
    resolveDir: process.cwd(),
  },
  bundle: true,
  write: false,
  format: 'esm',
})
const {
  weapons,
  cost,
  Inventory,
  Combat,
  calculate,
  generate,
  imbue,
  gem,
  bases,
  legends,
  skills,
  compatible,
  key,
} = await import(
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
function unique(i) {
  let it
  for (let tries = 0; tries < 2000; tries++) {
    it = generate(3, 2, 0, [])
    if (it.legend === i) return it
  }
  throw Error('Missing legendary ' + i)
}
function scene(weapon, build, action, range = 31, a = 0) {
  const c = new Combat(
    () => true,
    () => {},
    () => {},
  )
  c.training = true
  c.hero.mp = 35
  c.hero.hp = 50
  c.spawn(0, Math.cos(a) * range, Math.sin(a) * range, 1)
  const stats = { ...calculate(1, []), weapon, crit: 0 }
  const step = (action) => c.update(1 / 60, { action, x: 0, y: 0, dash: false, aim: a }, stats, [build])
  step(action)
  for (let i = 0; i < 75; i++) step(-2)
  return c
}
for (const it of [null, unique(3)]) {
  const c = scene('dagger', imbue({ skill: 4, supports: [] }, it), 0)
  console.log('venom hp', c.hero.hp)
  assert.equal(c.hero.hp, it ? 54 : 50)
}
assert.equal(bases[0].length, 20)
for (const base of bases[0]) {
  const k = base.attack
  for (let angle = 0; angle < 8; angle++) {
    const a = (angle * Math.PI) / 4
    const c = scene(k, null, -1, 30, a)
    assert.ok(c.dealt > 0, k + ' missed ' + angle)
    assert.ok(Math.abs(c.hero.mp - 35 - c.time * 11 - weapons[k].energy) < 0.001, k + ' mana')
    assert.equal(scene(k, null, -1, weapons[k].range + 9, a).dealt, 0)
  }
  if (!base.unique) continue
  const it = unique(base.unique),
    legend = legends[it.legend],
    n = legend.innate
  let count = 0
  skills.forEach(({ tags }, skill) => {
    const b = { skill, supports: [] }
    const match = compatible(skill, n) && new RegExp(legend.tags).test(tags)
    const actual = imbue(b, it)
    assert.equal(cost(actual), cost(b))
    if (!match) return assert.equal(actual, b)
    count++
    assert.equal(actual.source, legend.name)
    assert.deepEqual(actual.supports, [n])
    assert.deepEqual(imbue({ skill, supports: [n] }, it).supports, [n])
  })
  assert.ok(count)
  const store = new Store(),
    g = new Inventory(store)
  assert.ok(g.take(it) && g.equip(it))
  assert.equal(new Inventory(store).stats.weapon, k)
  for (const j of [1, 2, 3, 4]) {
    assert.ok(g.collect(j))
    assert.equal(g.forge(it, j), false)
    assert.equal(g.wallet[j], 1)
  }
  assert.ok(g.collect(0) && g.forge(it, 0))
  const back = new Inventory(store)
  assert.deepEqual(back.equipped[0].mods.slice(-1), legend.mods)
  assert.equal(back.failed, false)
}
const store = new Store()
new Inventory(store)
assert.equal(JSON.parse(store.get(key)).wallet, undefined)
const g = new Inventory(store)
let it
do it = generate(5, 0, 0, [])
while (it.rarity !== 0)
it.sockets = [
  { type: '主', group: 0, gem: gem(0) },
  { type: '通', group: 1, gem: gem(1) },
]
assert.ok(g.take(it))
while (g.used < 56) assert.ok(g.take(gem(4)))
for (let i = 0; i < 7; i++) assert.ok(g.collect(i))
assert.equal(g.forge(it, 6), true)
assert.equal(it.sockets[1].group, 0)
it.sockets[1].group = 1
assert.ok(g.collect(6))
it.sockets[1].gem = gem(225)
assert.equal(g.forge(it, 6), false)
it.sockets[1].gem = gem(8)
it.locked = true
assert.equal(g.forge(it, 1), false)
it.locked = false
assert.equal(g.forge({ ...it }, 1), false)
assert.equal(g.forge(it, 9), false)
assert.equal(g.forge(it, 2), false)
const ids = it.sockets.map((s) => s.gem.id)
for (const n of [1, 2, 3, 4, 0, 5, 6]) {
  assert.ok(g.forge(it, n), 'forge ' + n)
  assert.equal(g.wallet[n], 0)
  assert.equal(g.forge(it, n), false)
  const saved = new Inventory(store)
  assert.equal(saved.used, 56)
  assert.equal(saved.failed, false)
  assert.deepEqual(
    saved.bag
      .find((o) => o.id === it.id)
      .sockets.slice(0, 2)
      .map((s) => s.gem.id),
    ids,
  )
}
assert.equal(it.sockets[1].group, it.sockets[0].group)
assert.ok(g.collect(1))
const before = JSON.stringify(it)
store.setItem = () => {
  throw Error('quota')
}
assert.equal(g.forge(it, 1), false)
assert.equal(JSON.stringify(it), before)
assert.equal(g.wallet[1], 1)
assert.equal(g.collect(4), false)
assert.equal(g.wallet[4], 0)
const corrupted = JSON.parse(store.get(key))
corrupted.wallet[2] = -1
store.set(key, JSON.stringify(corrupted))
assert.ok(new Inventory(store).failed)
console.log('12 bases × 8 directions, 10 legendaries × 30 skills, seals, full bag, rollback and v2 passed')
// Resolve through the live skill path, varying only the innate support.
function trigger(id, skill, frames = 62) {
  const c = new Combat(
    () => true,
    () => {},
    () => {},
  )
  c.training = id !== 4
  c.starTime = 0.8
  c.spawn(0, 30, 0, 1)
  if (id === 4) {
    c.enemies[0].hp = 1
    c.spawn(0, 78, 0, 1)
    for (const e of c.enemies) e.root = 9
  }
  if (id === 7) c.spawn(0, 97, 0, 1)
  const b = imbue({ skill, supports: [] }, id ? unique(id) : null)
  const stats = { ...calculate(1, []), crit: 0 }
  for (let i = 0; i < frames; i++)
    c.update(1 / 60, { action: i ? -2 : 0, x: 0, y: 0, dash: false, aim: 0 }, stats, [b])
  return c
}
assert.ok(trigger(4, 0).dealt > 33)
for (const [id, k] of [
  [5, 1],
  [6, 3],
  [7, 0],
  [8, 2],
])
  assert.ok(trigger(id, k).dealt > trigger(0, k).dealt, 'effect ' + id)
assert.ok(trigger(9, 3, 25).enemies[0].slow > 0)
assert.ok(trigger(10, 14).enemies[0].curse > 0)
assert.equal(trigger(11, 0, 15).shots.filter((b) => b.split).length, 2)
assert.ok(trigger(12, 6).ghosts[0].life < trigger(0, 6).ghosts[0].life)
