import { prior as oldSave } from './legacy.mjs'
import { build } from 'esbuild'
import assert from 'node:assert/strict'
const compiled = await build({
  stdin: {
    contents:
      "export * from './src/combat';export * from './src/inventory';export * from './src/items';export * from './src/stars';export { makeGem } from './src/market'",
    resolveDir: process.cwd(),
  },
  bundle: true,
  write: false,
  format: 'esm',
})
const {
  Combat,
  Inventory,
  origins,
  makeGem,
  route,
  stars,
  points,
  valid,
  calculate,
  effects,
  directDamage,
  skills,
  compatible,
} = await import(
  'data:text/javascript;base64,' + Buffer.from(compiled.outputFiles[0].contents).toString('base64')
)
class Store extends Map {
  getItem(k) {
    return this.get(k) ?? null
  }
  setItem(k, v) {
    this.set(k, v)
  }
}
const db = new Store(),
  old = new Inventory(db)
assert.ok(old.select(1, 0))
const g = new Inventory(db)
g.gain(180)
const play = (st, action) => {
  const c = new Combat(
    () => true,
    () => {},
    () => {},
    () => 0.8,
  )
  c.reset(0, 0)
  c.hero.mp = 0
  c.spawn(0, 20, 0, 10)
  c.training = true
  for (let i = 0; i < 60; i++)
    c.update(1 / 60, { x: 0, y: 0, action: i === 0 ? action : -2, aim: 0, dash: false }, st, g.builds)
  return [Math.round(c.hero.mp * 10) / 10, c.dealt]
}
const before = play(g.stats, -1)
const path = route(0, [], 'bell-0-5', g.level)
assert.ok(g.allocate(path))
assert.ok(!g.allocate(path.slice(1)))
const after = play(g.stats, -1)
console.log('furnace normal vs vow MP,damage', before, after)
assert.equal(play(g.stats, -2)[0], 0)
assert.equal(after[0], 21)
assert.equal(play(g.stats, -2)[0], 0)
assert.equal(play({ ...g.stats, rules: [] }, -1)[0], before[0] + 10)
assert.ok(after[1] > 0)
assert.deepEqual(new Inventory(db).path, path)
assert.ok(g.allocate([]))
assert.deepEqual(play(g.stats, -1), before)
assert.equal(stars.size, 198)
const keys = new Set()
for (const [i, o] of origins.entries()) {
  const slots = new Store()
  const watcher = new Inventory(slots)
  assert.equal(watcher.jewels.length, 2)
  assert.ok(watcher.select(1, i))
  const game = new Inventory(slots)
  assert.ok(!game.failed)
  game.verify()
  const [skill, support] = o.starter
  assert.deepEqual(game.builds.map((b) => b.skill), [skill, -1, -1])
  assert.deepEqual(game.builds[0].supports, [support])
  assert.ok(compatible(skill, support))
  assert.equal(game.jewels.length, 2)
  assert.equal(game.bag.length + game.reserve.length, 0)
  assert.deepEqual(game.keys, [game.equipped[0].sockets[0].gem.id, '', ''])
  assert.equal(game.origin, i)
  const ids = game.jewels.map((o) => o.id)
  assert.equal(new Set(ids).size, 2)
  assert.ok(!game.adopt(i) && !game.select(1, i))
  assert.ok(game.select(0) && new Inventory(slots).select(1))
  const reloaded = new Inventory(slots)
  assert.deepEqual(reloaded.jewels.map((o) => o.id), ids)
  assert.deepEqual(reloaded.keys, game.keys)
  assert.equal(makeGem(reloaded, 1), '')
  assert.equal(new Inventory(slots).jewels.length, 3)
  assert.equal(game.remaining, 2)
  assert.ok(!game.allocate([o.id + '-4-0']))
  assert.ok(!game.allocate([o.id + '-0-0', o.id + '-0-0']))
  let count = 0
  for (const s of stars.values()) {
    const path = route(i, [], s.id, 70)
    if ((s.private || !s.id.includes('-')) && s.owner !== i) {
      assert.equal(path, undefined)
      continue
    }
    count++
    assert.ok(path && valid(i, path, 70), o.name + s.id)
    const prev = path.slice(0, -1)
    const a = calculate(70, [], 0, effects(i, path.length ? prev : [])),
      b = calculate(70, [], 0, effects(i, path))
    for (const [k, v] of Object.entries(s.mod)) {
      keys.add(k)
      if (path.length) assert.ok(Math.abs((b.bonus[k] ?? 0) - (a.bonus[k] ?? 0) - v) < 1e-6)
      if (k in a && path.length) assert.notEqual(a[k], b[k], s.id)
    }
    if (s.rule) assert.ok(b.rules.includes(s.rule))
    for (const k of s.links) assert.ok(stars.get(k).links.includes(s.id))
  }
  assert.equal(count, 158)
  const both = [...route(i, [], o.id + '-4-2', 7), ...route(i, [], o.id + '-5-2', 7)]
  assert.ok(valid(i, both, 7) && !valid(i, both, 6))
  console.log(o.name, game.stats.weapon, 'reachable', count, 'max budget', points(70))
}
const probe = (rules = [], bonus = {}, rand = 0.99) => {
  const c = new Combat(
    () => true,
    () => {},
    () => {},
    () => rand,
  )
  c.reset(0, 0)
  c.spawn(0, 25, 0, 50)
  c.hero.hp = 60
  c.hero.mp = 10
  const st = { ...calculate(1, []), rules, bonus }
  c.update(1 / 60, { x: 0, y: 0, action: -2, aim: 0, dash: false }, st, g.builds)
  const e = c.enemies[0]
  const hit = (z = {}, dot = false) =>
    c.hit(e, { k: 0, e: 0, d: 10, s: [], r: 1, used: new Set(), ...z }, 0, false, dot)
  return { c, e, st, hit }
}
const bell = probe(['bell'])
bell.hit({ basic: 'sword' })
assert.equal(bell.e.root, 0.85)
const wall = probe(['wall'])
wall.c.starTime = 0.5
wall.c.hurt(20, 0)
assert.equal(wall.c.hero.hp, 50)
const veil = probe(['veil', 'owl'])
veil.c.starTime = 0.5
veil.c.dashCd = 0.5
veil.hit()
assert.equal(veil.c.dealt, 19.5)
assert.equal(veil.c.dashCd, 0.32)
const venom = probe(['venom', 'kindle'])
venom.hit({ e: 9, basic: 'sword' })
assert.equal(venom.e.tox, 3)
assert.equal(venom.e.dot, 2)
const pine = probe(['bank', 'frost'])
pine.e.x = 130
pine.hit({ e: 3, basic: 'bow' })
assert.equal(pine.e.root, 0.6)
assert.equal(pine.e.slow, 1.4)
const tide = probe(['zero', 'storm', 'mirror'])
tide.hit({ e: 1 })
assert.equal(tide.e.shock, 1.5)
tide.e.slow = 0
const cast = { k: 7, e: 7, used: new Set() },
  prev = tide.c.hero.mp
tide.hit(cast)
tide.hit(cast)
assert.equal(tide.e.slow, 1.2)
assert.equal(tide.c.hero.mp, prev + 8)
const brand = probe(['ember', 'reverse'])
brand.c.castTime = 0.5
brand.hit()
const once = { used: new Set() }
brand.hit(once)
brand.hit(once)
assert.equal(brand.c.hero.hp, 65)
once.basic = 'sword'
brand.hit(once)
brand.hit(once)
assert.equal(brand.c.hero.hp, 73)
const ferry = probe(['ferry', 'bond', 'host'])
ferry.hit({ basic: 'sword' })
assert.equal(ferry.e.curse, 4)
for (let i = 0; i < 5; i++) ferry.c.cast(0, { k: 6, e: 6, d: 10, s: [], r: 1 })
assert.equal(ferry.c.ghosts.length, 4)
ferry.c.hurt(20, 0)
assert.ok(Math.abs(ferry.c.hero.hp - 47.2) < 0.001)
for (const [k, init] of Object.entries({
  rush: ({ c }) => (c.starTime = 0.5),
  guard: () => {},
  elite: ({ e }) => (e.elite = true),
  hunt: ({ e }) => (e.x = 128),
  icebound: ({ e }) => (e.slow = 1),
  charged: ({ e }) => (e.shock = 1),
  ash: ({ e }) => (e.dot = 1),
  bleed: ({ e }) => (e.tox = 1),
  curse: ({ e }) => (e.curse = 1),
  rot: () => {},
})) {
  const a = probe(),
    b = probe([], { [k]: 0.1 })
  for (const q of [a, b]) {
    init(q)
    q.hit({}, k === 'rot')
  }
  assert.ok(Math.abs(a.c.dealt * 1.1 - b.c.dealt) < 0.001, k)
}
for (const k of [
  'arc',
  'ritual',
  'spirit',
  'close',
  'shot',
  'spell',
  'trap',
  'stride',
  'field',
  'hex',
  'breaker',
]) {
  assert.ok(
    skills.some((s, skill) => {
      const b = { skill, supports: [] }
      return directDamage(b, probe([], { [k]: 0.2 }).st) > directDamage(b, probe().st)
    }),
    k,
  )
}
console.log('tested keys', [...keys])
const { cooldown } = await import(
  'data:text/javascript;base64,' + Buffer.from(compiled.outputFiles[0].contents).toString('base64')
)
assert.equal(cooldown({ skill: 9, supports: [] }, probe(['snare']).st), skills[9].cd / 2)
assert.equal(cooldown({ skill: 1, supports: [] }, probe(['snare']).st), skills[1].cd)
const compareBuild = (path) => {
  const st = calculate(15, g.equipped, 0, effects(0, path))
  const c = new Combat(
    () => true,
    () => {},
    () => {},
    () => 0.98,
  )
  c.reset(0, 0)
  c.training = true
  c.spawn(0, 20, 0, 20)
  c.hero.mp = 0
  for (let i = 0; i < 120; i++)
    c.update(1 / 60, { x: 0, y: 0, action: -1, aim: 0, dash: false }, st, g.builds)
  c.training = false
  c.inv = 0
  c.starTime = 0.75
  c.hero.hp = 100
  c.hurt(20, 0)
  return {
    path,
    basicDamage: c.dealt,
    energy: c.hero.mp,
    postDashLoss: 100 - c.hero.hp,
    root: c.enemies[0].root,
  }
}
const comparison = [
  [],
  ...['bell-4-2', 'bell-5-2', 'veil-0-3', 'bell-0-5'].map((id) => route(0, [], id, 15)),
].map(compareBuild)
console.log(JSON.stringify(comparison))
assert.ok(comparison[1].postDashLoss < comparison[0].postDashLoss * 0.51 && comparison[2].root > 0)
assert.ok(comparison[3].path.some((s) => s.startsWith('veil')))
assert.equal(comparison[4].energy % 21, 0)
const migration = new Store([['abyssfall.gear.v2', oldSave]]),
  v2 = new Inventory(migration)
v2.gain(1488)
assert.equal(v2.jewels.length, 20)
assert.ok(v2.deposit(v2.bag[0]))
v2.collect(3)
v2.depth = 4
v2.save()
const prior = migration.get('abyssfall.gear.v2')
const fresh = new Inventory(migration)
assert.equal(migration.get('abyssfall.gear.v2.before-stars'), oldSave)
assert.ok(fresh.adopt(4) && !fresh.adopt(2))
const snap = JSON.parse(migration.get('abyssfall.gear.v2'))
delete snap.path
delete snap.origin
assert.deepEqual(snap, JSON.parse(prior))
assert.ok(fresh.allocate(['wake-0-0']))
const stale = new Inventory(migration)
fresh.collect(2)
assert.ok(!stale.collect(2))
assert.equal(new Inventory(migration).wallet[2], 1)
assert.ok(fresh.select(1, 2) && !fresh.select(1, 1))
const other = new Inventory(migration)
assert.equal(other.level, 1)
assert.equal(other.wallet[3], 0)
assert.ok(other.select(0))
const reloaded = new Inventory(migration)
assert.equal(reloaded.remaining, points(v2.level) - 1)
assert.deepEqual(reloaded.reserve, v2.reserve)
const broken = JSON.parse(migration.get('abyssfall.gear.v2'))
broken.path = ['wake-4-2']
migration.set('abyssfall.gear.v2', JSON.stringify(broken))
const readOnly = new Inventory(migration)
assert.ok(readOnly.failed && !readOnly.allocate([]))
readOnly.save()
assert.equal(migration.get('abyssfall.gear.v2'), JSON.stringify(broken))
