import assert from 'node:assert/strict'
import { build } from 'esbuild'
const compiled = await build({
  stdin: {
    contents:
      "export * from './src/eclipse';export * from './src/folio';export * from './src/codex';export * from './src/combat';export * from './src/inventory';export * from './src/items'",
    resolveDir: process.cwd(),
  },
  bundle: true,
  write: false,
  format: 'esm',
})
const {
  Inventory,
  generate,
  compatible,
  maintained,
  reserve,
  scene,
  examples,
  supportIds,
  activeIds,
  numbers,
  attackInterval,
  gem,
  calculate,
  Combat,
  cost,
  linked,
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
const ids = (g) => [...g.verify()].sort()
const db = new Store()
const g = new Inventory(db)
const fresh = generate(5, 0, 2, [], { rarity: 0 })
fresh.sockets = Array.from({ length: 6 }, () => ({ type: '通', group: 0 }))
const source = g.equipped[0]
const stones = [6, 17, 220].map((n) => gem(n))
for (const [i, o] of stones.entries()) assert.ok(g.take(o) && g.insert(source, i, o))
assert.ok(g.remove(0) && g.take(fresh) && g.equip(fresh))
assert.equal(g.builds[0].skill, -1)
const extra = [109, 8, 225, 17].map((n) => gem(n))
for (const o of extra) assert.ok(g.take(o))
const spare = generate(4, 0, 0, [])
spare.sockets = [{ type: '輔', group: 0, gem: gem(10) }]
assert.ok(g.take(spare) && g.deposit(spare))
const remote = spare.sockets[0].gem
assert.ok(!g.insert(fresh, 2, remote))
g.atCamp = true
assert.ok(g.owned().some((e) => e.o === remote))
while (g.used < 56) assert.ok(g.take(gem(0)))
const before = ids(g)
const same = () => assert.deepEqual(ids(g), before)
const snap = () => JSON.stringify([g.all(), g.keys, g.builds])
const prev = snap()
for (const o of [source, fresh, stones[0]]) {
  o.locked = true
  assert.ok(!g.insert(fresh, 0, stones[0]))
  delete o.locked
}
assert.equal(typeof g.plan(fresh, 0, stones[0]), 'object')
assert.equal(snap(), prev)
db.setItem = () => {
  throw Error('full')
}
assert.ok(!g.insert(fresh, 0, stones[0]))
assert.equal(snap(), prev)
delete db.setItem
g.save()
for (const [i, o] of stones.entries()) {
  assert.ok(g.insert(fresh, i, o))
  assert.equal(source.sockets[i].gem, undefined)
  same()
}
assert.deepEqual(g.builds[0], { skill: 6, supports: [9, 32] })
for (const [i, o] of extra.slice(0, 3).entries()) assert.ok(g.insert(fresh, i + 3, o))
assert.ok(g.assign(extra[0].id, 1))
assert.deepEqual(g.builds[1], { skill: 17, supports: [9, 32, 0, 37] })
assert.deepEqual(g.builds[0], { skill: 6, supports: [9, 32, 37] })
assert.ok(!g.insert(fresh, 5, extra[3]))
assert.ok(g.insert(fresh, 4, remote))
assert.equal(spare.sockets[0].gem, extra[1])
assert.ok(g.insert(fresh, 0, extra[1]))
assert.equal(spare.sockets[0].gem, undefined)
assert.equal(g.reserve[0], stones[0])
same()
const stored = new Inventory(db)
assert.deepEqual(ids(stored), before)
assert.deepEqual(stored.builds, g.builds)
assert.equal(new Set(g.owned().map((e) => e.o.id)).size, g.owned().length)
const hero = calculate(1, [])
hero.crit = 0
hero.minionCrit = 0
function fight(build) {
  const a = new Combat(
    () => true,
    () => {},
    () => {},
  )
  a.training = true
  a.spawn(0, 21, 0, 1)
  a.spawn(0, 65, 0, 1)
  const hits = [],
    stars = new Set()
  let peak = 0,
    allies = 0,
    shocked = false
  for (let i = 0; i < 240; i++) {
    const old = a.dealt
    a.update(1 / 60, { x: 0, y: 0, aim: 0, action: i === 0 ? 0 : -2, dash: false }, hero, [build])
    if (old !== a.dealt) hits.push(i)
    peak = Math.max(peak, a.shots.length)
    allies = Math.max(allies, a.ghosts.length)
    shocked ||= a.enemies.some((e) => e.shock > 0)
    for (const b of a.shots) if (b.src.k === 999 && b.src.e === 2) stars.add(b)
  }
  return { hits, peak, allies, shocked, stars: stars.size, dealt: a.dealt }
}
const item = { sockets: [6, 17, 220].map((n, i) => ({ group: i ? 1 : 0, type: '通', gem: gem(n) })) }
const base = fight(linked(item, 0))
item.sockets[1].group = 0
const fast = fight(linked(item, 0))
item.sockets[2].group = 0
const arc = fight(linked(item, 0))
console.log({ base, fast, arc })
assert.ok(
  base.hits.length < fast.hits.length &&
    !fast.shocked &&
    arc.shocked &&
    arc.dealt > fast.dealt &&
    arc.stars === 4,
)
assert.equal(arc.hits[0], fast.hits[0])
assert.equal(fast.hits[1] - fast.hits[0], Math.ceil(60 * attackInterval(6, [9], hero)))
const twin = fight({ skill: 17, supports: [15, 0, 17, 9, 32] })
assert.ok(twin.peak >= 8 && twin.allies === 2 && twin.stars === 4)
for (const skill of [8, 9, 20, 25]) assert.ok(fight({ skill, supports: [32] }).shocked)
let allowed = 0
for (const [skill, n] of activeIds.entries())
  for (const [s, id] of supportIds.entries()) {
    const b = linked(
      { sockets: [n, id].map((x) => ({ group: 0, type: x >= 500 && x < 524 ? '聖' : '通', gem: gem(x) })) },
      0,
    )
    const ok = compatible(skill, s)
    assert.deepEqual(b.supports, ok ? [s] : [])
    if (!ok) continue
    allowed++
    const ex = examples(id, b, hero)[1]
    assert.deepEqual(ex.build, b)
    const rows = numbers(ex)
    if (maintained(skill)) assert.equal(rows['預留魔力'], reserve(b) + '%')
    else assert.equal(+rows['消耗能量'], cost(b, ex.low))
    if ([6, 8, 17, 25].includes(skill))
      assert.ok(Math.abs(+rows['間隔 秒'] - attackInterval(skill, b.supports, hero) * (s === 115 ? 0.82 : 1)) < 0.001)
    const trial = scene(ex)
    while (!trial.step()) {}
    assert.ok(
      Number.isFinite(trial.arena.dealt) &&
        trial.arena.ghosts.length <= (s === 131 ? 9 : s === 72 ? 6 : s === 115 ? 4 : 3) &&
        trial.arena.shots.length <= 112,
    )
  }
console.log('18460 combinations, permitted simulations', allowed)
// The same ghost can trigger the conditional bolt only on a post-dash cast.
for (const dodged of [false, true]) {
  const trial = scene(examples(214, { skill: 6, supports: [] }, hero)[1])
  let seen = false
  while (!trial.step()) {
    if (!dodged) trial.arena.starTime = 0
    seen ||= trial.arena.enemies.some((e) => e.shock > 0)
  }
  assert.equal(seen, dodged)
}
const stale = new Inventory(db)
stale.atCamp = true
const oldState = JSON.stringify(stale.all())
g.gain(1)
assert.ok(!stale.insert(stale.equipped[2], 0, stale.reserve[0]))
assert.equal(JSON.stringify(stale.all()), oldState)
assert.equal(stale.failed, true)
assert.ok(!g.insert(g.equipped[2], 0, stale.reserve[0]))
console.log('Dash gating and stale storage rollback passed')
