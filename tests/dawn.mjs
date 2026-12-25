import { build } from 'esbuild'
import assert from 'node:assert/strict'
const { outputFiles } = await build({
  stdin: {
    contents: ['combat', 'inventory', 'items', 'dawn', 'brews', 'forge', 'codex', 'rifts', 'market', 'folio']
      .map((n) => "export * from './src/" + n + "'")
      .join(';'),
    resolveDir: process.cwd(),
  },
  bundle: true,
  write: false,
  format: 'esm',
})
const lib = await import(
  'data:text/javascript;base64,' + Buffer.from(outputFiles[0].contents).toString('base64')
)
const {
  Inventory,
  Combat,
  generate,
  gem,
  calculate,
  linked,
  missiles,
  cost,
  cycle,
  directDamage,
  formula,
  xpNeed,
  resolve,
} = lib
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
assert.ok(!g.failed)
const h = generate(4, 0, 2, [], { level: 20, rarity: 0, base: '星紋法衣' })
h.sockets = ['主', '通', '輔', '聖'].map((type) => ({ type, group: 0 }))
assert.ok(g.take(h) && g.equip(h))
const stones = [0, 301, 401, 500].map((n) => gem(n))
for (const [i, o] of stones.entries()) {
  assert.ok(g.take(o) && g.insert(h, i, o), 'insert ' + i)
}
const before = directDamage(linked(h, 0), g.stats)
g.cultivate(xpNeed(1))
g.save()
assert.ok(stones.every((o) => o.level === 2))
assert.ok(directDamage(linked(h, 0), g.stats) > before)
const load = new Inventory(db)
assert.ok(!load.failed)
assert.deepEqual(
  load.equipped[2].sockets.map((s) => s.gem.id),
  stones.map((s) => s.id),
)
const st = { ...calculate(1, []), crit: 0, mp: 500 }
function arena(walk = () => true) {
  const c = new Combat(
    walk,
    () => {},
    () => {},
    () => 0.75,
  )
  c.reset(0, 0)
  c.hero.mp = 500
  c.hero.hp = 100
  for (const x of [55, 110, 140]) {
    c.spawn(0, x, 0, 1)
    const e = c.enemies.at(-1)
    e.wait = 99
    e.hp = e.maxHp = 100000
    e.set('hurt', 12)
  }
  return c
}
function run(c, frames, b, action = -2, stats = st) {
  for (let i = 0; i < frames; i++) c.update(1 / 60, { action, aim: 0, dash: false, x: 0, y: 0 }, stats, [b])
}
const fire = { skill: 0, supports: [] }
const c = arena()
run(c, 1, fire)
c.hurt(27, 0)
const red = g.belt[0],
  blue = g.belt[1]
assert.equal(c.drink(red, st), '')
assert.ok(c.drink(red, st))
c.hero.mp = 100
assert.equal(c.drink(blue, st), '')
run(c, 160, fire)
assert.ok(c.hero.mp > 160 && c.hero.hp === 100 && red.charges === 20 && blue.charges === 20)
const a = arena(),
  react = { ...fire, id: 'hit', supports: [40] }
a.circuits = [react]
run(a, 1, react, 0)
assert.equal(a.accepted, false)
a.hurt(25, 0)
run(a, 12, react)
assert.equal(a.meters.get('hit').casts, 1)
assert.equal(a.meters.get('hit').spent, cost(react))
const shrine = arena()
const conduit = generate(4, 1, 5, [], { level: 24, rarity: 0 })
const unsealed = calculate(32, [conduit])
const sealed = calculate(32, [{ ...conduit, abyss: 5 }])
assert(cycle(react, sealed) < cycle(react, unsealed))
assert.equal(cycle(fire, sealed), cycle(fire, unsealed))
shrine.circuits = [react]
run(shrine, 1, react, 0, sealed)
shrine.hurt(25, 0)
run(shrine, 12, react, -2, sealed)
assert.equal(shrine.meters.get('hit').casts, 1)
const b = arena()
b.circuits = g.circuits
run(b, 66, linked(h, 1), 0)
const meter = b.meters.get(stones[0].id)
assert.ok(meter.casts >= 2)
const n = meter.casts
run(b, 120, linked(h, 1))
assert.equal(meter.casts, n)
const e = arena(),
  blink = { skill: 30, supports: [] }
run(e, 1, blink, 0)
run(e, 32, blink)
assert.ok(e.hero.x > 100 && Math.abs(e.dealt - directDamage(blink, st) * 3) < 0.001)
const blocked = arena((x) => x < 28)
run(blocked, 1, blink, 0)
assert.equal(blocked.hero.mp, 500)
const star = arena(),
  v = { skill: 0, supports: [0, 70] }
run(star, 1, v, 0)
run(star, 7, v)
assert.equal(star.produced, 30)
assert.equal(star.shots.length, 30)
console.log(
  'six slices',
  JSON.stringify({
    levels: stones.map((o) => o.level),
    red: red.charges,
    blue: blue.charges,
    hurt: a.meters.get('hit'),
    held: n,
    blink: e.hero.x,
    projectiles: star.produced,
  }),
)

const {
  activeIds,
  gemIds,
  examples,
  scene,
  bottle,
  vialCraft,
  validVial,
  upgradeGem,
  validateSockets,
  craft,
  makeGem,
  cooldown,
} = lib
for (let i = 0; i < 6; i++) {
  const trial = scene(examples(400 + i, undefined, st)[1])
  while (!trial.step()) {}
  const m = trial.arena.meters.get('trial')
  assert.ok(m.casts > 0, 'trigger ' + i)
  if (i !== 1) assert.equal(m.casts, 1, 'double ' + i)
}
const empty = arena()
empty.circuits = [react, react]
run(empty, 1, fire)
empty.hero.mp = 0
empty.hurt(26, 0)
run(empty, 10, fire)
assert.equal(empty.meters.get('hit').casts, 0)
empty.hero.mp = 200
run(empty, 3, fire)
assert.equal(empty.meters.get('hit').casts, 1)
const autoCrit = arena(),
  sure = { ...st, crit: 1 }
autoCrit.circuits = [react, { id: 'crit', skill: 0, supports: [42] }]
run(autoCrit, 1, fire, -2, sure)
autoCrit.hurt(26, 0)
run(autoCrit, 120, fire, -2, sure)
assert.equal(autoCrit.meters.get('crit').casts, 0)
// A fully capped eclipse cooldown build still requires a manual driver.
// An automatic critical hit cannot drive the second circuit, even with Relay.
for (const manual of [false, true]) {
  const relay = arena()
  const stats = { ...sure, relayTempo: 0.22, rules: ['relay'], mp: 5000 }
  relay.hero.mp = stats.mp
  relay.circuits = [react, { id: 'crit', skill: 0, supports: [42] }]
  run(relay, 1, fire, -2, stats)
  relay.hurt(26, 0)
  run(relay, 600, fire, manual ? 0 : -2, stats)
  const count = relay.meters.get('crit').casts
  if (manual) assert(count > 0 && count <= 1 + 10 / cycle({ skill: 0, supports: [42] }, stats))
  else assert.equal(count, 0)
  assert.equal(relay.meters.get('hit').casts, 1)
}
const crown = arena()
run(crown, 1, { skill: 7, supports: [71] }, 0)
run(crown, 10, fire)
assert.ok(crown.enemies.every((t) => t.shock > 0 && t.slow > 0 && t.dot > 0))
const pets = arena()
run(pets, 1, { skill: 48, supports: [72] }, 0)
run(pets, 26, fire)
assert.equal(pets.ghosts.length, 3)
assert.equal(pets.produced, 6)
const echo = arena()
for (let i = 0; i < 3; i++) {
  run(echo, 1, { skill: 0, id: 'echo', supports: [73] }, 0)
  run(echo, 38, fire)
}
run(echo, 50, fire)
assert.equal(echo.produced, 5)
for (const [skill, id] of activeIds.entries()) {
  const b = { skill, supports: [] },
    o = gem(id)
  o.xp = 5000
  while (upgradeGem(o)) {}
  assert.equal(o.level, 20)
  assert.ok(directDamage({ ...b, rank: o.level }, st) > directDamage(b, st))
}
for (const id of gemIds.filter((id) => !activeIds.includes(id))) {
  const b = examples(id, undefined, st)[1].build
  assert.ok(cooldown({ ...b, ranks: { [b.supports[0]]: 2 } }, st) < cooldown(b, st))
}
for (const type of ['主', '通', '輔'])
  assert.ok(validateSockets({ ...h, sockets: [{ type, group: 0, gem: gem(500) }] }))
for (const id of [0, 8, 400])
  assert.ok(validateSockets({ ...h, sockets: [{ type: '聖', group: 0, gem: gem(id) }] }))
assert.ok(
  validateSockets({ ...h, sockets: [400, 401].map((id) => ({ type: '通', group: 0, gem: gem(id) })) }),
)
assert.ok(
  validateSockets({ ...h, sockets: [501, 500].map((id) => ({ type: '聖', group: 0, gem: gem(id) })) }),
)
for (const n of [13, 14, 15]) assert.equal(craft(h, n), undefined)
assert.ok(makeGem(g, 500))
assert.ok(makeGem(g, 302))
g.autoLevel = false
g.cultivate(54)
g.save()
assert.equal(stones[3].level, 2)
assert.ok(g.extract(h, 3) && g.deposit(stones[3]))
const reload = new Inventory(db),
  stored = reload.reserve.find((o) => o.id === stones[3].id)
assert.deepEqual([stored.xp, stored.level, reload.autoLevel], [54, 2, false])
assert.ok(reload.recover(stored) && reload.insert(reload.equipped[2], 3, stored))
assert.equal(stored.xp, 54)
const bag = new Inventory(new DB())
bag.harvest(3, -1, false, [], true, () => 0.99)
assert.equal(bag.pearls, 0)
for (let i = 0; i < 12; i++) bag.harvest(3, 7, false, [], true, () => 0.99)
assert.ok(bag.exchange(500))
assert.equal(bag.pearls, 0)
assert.match(
  bag.harvest(4, -1, false, [], true, () => 0.01),
  /聖潔/,
)
assert.equal(bag.satchel[0].rarity, 3)
bag.save()
assert.ok(!new Inventory(bag.storage).failed)
for (const kind of [0, 1]) {
  const b = bottle(kind, 25)
  b.charges = 3 * formula(b).cost
  for (let i = 0; i < 3; i++) {
    const world = arena()
    world.hero.hp = 12
    world.hero.mp = 1
    assert.equal(world.drink(b, st), '')
    assert.ok(world.drink(b, st))
  }
  const world = arena()
  world.hero.hp = 1
  world.hero.mp = 1
  assert.equal(world.drink(b, st), '充能不足')
}
let rng = 460
const rand = () => (rng = (Math.imul(rng, 1664525) + 1013904223) >>> 0) / 4294967296
for (let i = 0; i < 300; i++) {
  let flask = bottle(i % 2, 1 + (i % 30), i % 3, undefined, rand)
  flask.charges = formula(flask).max
  assert.ok(validVial(flask))
  for (const n of [0, 1, 2, 3, 4, 7, 8, 9, 10, 11, 12]) {
    const changed = vialCraft(flask, n, rand)
    if (changed) {
      assert.ok(validVial(changed) && changed.charges <= flask.charges)
      flask = changed
    }
  }
  assert.equal(vialCraft(flask, 5), undefined)
}
for (let i = 0; i < 8; i++) {
  const world = arena(),
    kind = Number(i >= 4),
    b = bottle(kind, 20, 3, i, rand)
  assert.ok(validVial(b))
  assert.equal(vialCraft(b, 12), undefined)
  b.charges = formula(b).max
  run(world, 1, fire)
  world.hero.hp = 20
  world.hero.mp = 45
  if (i === 5) {
    run(world, 1, { skill: 6, supports: [] }, 0)
    run(world, 10, fire)
  }
  world.cds[0] = world.dashCd = 2
  const life = world.ghosts[0]?.life
  assert.equal(world.drink(b, st), '')
  if (i === 0) assert.equal(world.hero.hp, st.hp)
  if (i === 1 || i === 7) {
    const hp = world.hero.hp
    world.hurt(10, 0)
    assert.ok(hp - world.hero.hp <= 7.21)
  }
  if (i === 2) assert.ok(world.dealt > 0)
  if (i === 5) assert.equal(world.ghosts[0].life, life + 2)
  if (i === 6) assert.ok(world.dashCd === 0 && world.cds[0] < 1)
  run(world, 1, fire)
  if (i === 3) assert.ok(world.stats.attackSpeed > st.attackSpeed)
  if (i === 4) assert.ok(world.stats.magic > st.magic)
  if (i === 5) assert.ok(world.stats.minionCrit > st.minionCrit)
  world.hero.hp = 0
  run(world, 1, fire)
  assert.equal(world.doses.list.size, 0)
}
const migration = new DB(),
  legacy = new Inventory(migration),
  key = lib.key
const old = JSON.parse(migration.get(key))
delete old.dawn
const original = JSON.stringify(old, (k, v) => (k === 'xp' && v === 0 ? undefined : v))
const oldData = JSON.parse(original)
oldData.xp = 0
migration.set(key, JSON.stringify(oldData))
const migrated = new Inventory(migration)
assert.ok(!migrated.failed)
assert.equal(migration.get(key + '.before-dawn'), JSON.stringify(oldData))
assert.deepEqual(migrated.keys, legacy.keys)
assert.ok(migrated.belt.every((v) => v.charges === 30))
console.log(
  'All trigger sources, charge exhaustion, 8 unique flasks, crafting, exclusions, growth and v2 backup passed',
)
const narrow = arena((x, y, r) => r < 6 || x < 22)
run(narrow, 1, blink, 0)
assert.equal(narrow.hero.mp, 500)
const vessel = new Inventory(new DB()),
  flask = bottle(0, 1, 0)
vessel.belt[0].charges = 8
vessel.satchel.push(flask)
assert.ok(vessel.putOn(flask))
assert.equal(flask.charges, 0)
assert.ok(vessel.putOn(vessel.satchel[0]))
assert.equal(vessel.belt[0].charges, 8)
vessel.wallet[7] = 1
assert.ok(vessel.changeVial(vessel.belt[0], 7))
assert.equal(vessel.belt[0].charges, 8)
assert.equal(vessel.wallet[7], 0)
const check = new Inventory(vessel.storage)
assert.deepEqual(
  check.belt,
  vessel.belt.map((b) => JSON.parse(JSON.stringify(b))),
)
