import { build } from 'esbuild'
import assert from 'node:assert/strict'
const bundle = await build({
  stdin: {
    contents: [
      'market',
      'zenith',
      'eclipse',
      'dawn',
      'combat',
      'items',
      'stars',
      'inventory',
      'folio',
      'codex',
      'encounters',
      'brews',
    ]
      .map((n) => "export * from './src/" + n + "'")
      .join(';'),
    resolveDir: process.cwd(),
  },
  bundle: true,
  write: false,
  platform: 'node',
  format: 'esm',
})
const {
  Combat,
  Inventory,
  origins,
  rootSkill,
  rootLink,
  higher,
  mutations,
  resonance,
  validateSockets,
  polish,
  trait,
  starLimit,
  castRadius,
  threshold,
  imbueAuras,
  stars,
  route,
  activeIds,
  supportIds,
  gem,
  cycle,
  flowRate,
  directDamage,
  contactScale,
  critical,
  cost,
  bloodCost,
  autoOf,
  numbers,
  scene,
  formation,
  gate,
  holy,
  xpNeed,
  upgradeGem,
  makeGem,
  maintained,
  reserve,
  cooldown,
  calculate,
  gemIds,
  compatible,
  examples,
  skills,
  supports,
  linked,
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
const b = (skill, ...supports) => ({ skill, supports })
function arena(auras = []) {
  const c = new Combat(
    () => true,
    () => {},
    () => {},
    () => 0.8,
  )
  c.reset(0, 0)
  const st = { ...calculate(1, []), mp: 500, regen: 0, auras, souls: [1, 3] }
  c.hero.mp = 500
  for (let x of [32, 55, 70]) {
    c.spawn(0, x, 0, 1)
    let t = c.enemies.at(-1)
    t.wait = 99
    t.hp = t.maxHp = 300
  }
  function advance(frames, skill) {
    for (let i = 0; i < frames; i++)
      c.update(1 / 60, { action: i || !skill ? -2 : 0, x: 0, y: 0, aim: 0, dash: false }, st, [
        skill ?? b(-1),
      ])
  }
  return { c, advance, st }
}
{
  const { c, advance } = arena()
  advance(45, b(0))
  assert.equal(c.lastRite?.k, 0)
  advance(40, b(3))
  assert(!c.lastRite)
  assert(c.dealt > 100)
  console.log('four second primer and fire cyclone', c.dealt)
}
// One build per catalogue entry, from acquisition to a persisted, capped and playable stone.
const store = new Store(),
  g = new Inventory(store)
g.level = 35
g.depth = 5
const raw = JSON.parse(store.get('abyssfall.gear.v2'))
for (const obj of [...raw.bag, ...raw.reserve, ...raw.equipped.filter(Boolean)]) {
  for (const x of [obj, ...obj.sockets.map((s) => s.gem).filter(Boolean)])
    if (x.gem !== undefined) delete x.quality
}
store.set('abyssfall.gear.v2', JSON.stringify(raw))
const old = new Inventory(store)
assert(old.jewels.every((o) => o.quality === 0) && !old.failed)
let newCount = 0
for (const id of gemIds) {
  const db = new Store(),
    g = new Inventory(db)
  g.level = 35
  g.depth = 5
  g.embers = 512
  g.pearls = 60
  const k = activeIds.indexOf(id),
    s = supportIds.indexOf(id)
  const seen = g.jewels.length
  if (id >= 800) {
    const parent = gem(k >= 0 ? activeIds[rootSkill(k)] : supportIds[rootLink(s)])
    parent.level = 7
    parent.quality = 12
    parent.xp = 11
    assert(g.take(parent))
    const before = JSON.stringify(parent)
    assert.equal(g.refine(parent, id), '', String(id))
    assert.equal(JSON.stringify(parent), before)
    assert.equal(g.jewels.length, seen + 2)
    assert(makeGem(g, id))
    newCount++
  } else if (holy(id)) {
    assert(g.exchange(id))
    if (id >= 512) newCount++
  } else assert.equal(makeGem(g, id), '')
  const stone = g.jewels.find((o) => o.gem === id)
  assert(stone)
  const uid = stone.id
  for (let l = 1; l < 20; l++) {
    stone.xp = xpNeed(l)
    assert(upgradeGem(stone))
  }
  assert.equal(stone.level, 20)
  for (let q = 1; q <= 20; q++) {
    const before = g.embers
    assert.equal(g.refine(stone, 0), '')
    assert.equal(stone.quality, q)
    assert(g.embers < before)
  }
  assert(g.refine(stone, 0))
  for (let l = 21; l <= 25; l++) {
    assert.equal(g.refine(stone, 1), '')
    assert.equal(stone.level, l)
  }
  assert(g.refine(stone, 1))
  const load = new Inventory(db)
  assert(!load.failed, 'reload ' + id)
  const copy = load.jewels.find((x) => x.id === uid)
  assert.equal(copy.level, 25)
  assert.equal(copy.quality, 20)
  const ex = examples(id, undefined, calculate(30, []), undefined, undefined, false, true)[1]
  const slot = { sockets: [{ type: '主', group: 0, gem: k >= 0 ? copy : gem(activeIds[ex.build.skill]) }] }
  if (s >= 0) slot.sockets.push({ type: holy(id) ? '聖' : '輔', group: 0, gem: copy })
  assert.equal(validateSockets(slot), '')
  const build = linked(slot, 0)
  if (s >= 0) {
    assert.deepEqual(build.supports, [s])
    assert.equal(build.grades[s], 20)
    assert.equal(build.ranks[s], 25)
  } else assert.equal(polish(build), 30)
  if (maintained(build.skill)) assert(reserve(build) <= reserve(ex.build))
  else assert(cooldown(build, ex.stats) < cooldown(ex.build, ex.stats), String(id))
  const trial = scene({ ...ex, build })
  while (!trial.step()) {}
  assert(Number.isFinite(trial.arena.dealt) && trial.arena.dealt > 0, 'max level ' + id)
  if (id >= 900) {
    slot.sockets.push({ group: 0, type: '輔', gem: gem(supportIds[rootLink(s)]) })
    assert(validateSockets(slot))
  }
}
assert.equal(newCount, 72)
console.log('272 unique stones: acquisition, quality, 25 levels, persistence, sockets and trial passed')
{
  const db = new Store(),
    g = new Inventory(db),
    stone = g.jewels[0]
  const snapshot = JSON.stringify(g.jewels),
    funds = g.embers
  db.setItem = () => {
    throw Error('disk full')
  }
  assert(g.refine(stone, 0))
  assert.equal(JSON.stringify(g.jewels), snapshot)
  assert.equal(g.embers, funds)
}
for (const [x, y, name] of resonance) {
  const { c, st, advance } = arena()
  for (const e of c.enemies) e.hp = e.maxHp = 9000
  const first = b(x, ...(name === '紅潮' ? [87] : [])),
    second = b(y)
  advance(x === 67 ? 42 : x === 62 ? 20 : 50, first)
  c.cds[0] = 0
  advance(65, second)
  assert.equal(c.combos, 1, 'combo ' + name)
  assert(c.dealt > 0 && c.hero.mp <= st.mp, name + ' ' + c.dealt)
}
console.log('21 cross-skill payments and interactions passed')
{
  const db = new Store(),
    g = new Inventory(db),
    o = g.jewels.find((x) => x.gem === 0)
  g.embers = 80
  g.pearls = 30
  g.depth = 4
  o.level = 20
  assert(g.refine(o, 1))
  g.level = 20
  const outsider = gem(o.gem)
  assert(g.refine(outsider, 0))
  assert(g.refine(o, 901))
  g.save()
  const stale = new Inventory(db)
  assert.equal(g.refine(o, 1), '')
  const raw = db.get('abyssfall.gear.v2'),
    before = stale.jewels.length
  assert(
    stale.refine(
      stale.jewels.find((x) => x.id === o.id),
      800,
    ),
  )
  assert.equal(stale.jewels.length, before)
  assert.equal(db.get('abyssfall.gear.v2'), raw)
  assert.deepEqual([g.embers, g.pearls, o.level], [72, 29, 21])
}
{
  const { c, st, advance } = arena()
  assert(castRadius({ ...b(0), quality: 20 }, st) > castRadius(b(0), st))
  assert(threshold({ ...b(1, 40), grades: { 40: 20 } }) < threshold(b(1, 40)))
  assert.equal(starLimit(62, [], 30), 13)
  const before = b(83, 119),
    after = { ...before, quality: 20, rank: 25, ranks: { 119: 25 }, grades: { 119: 20 } }
  assert(reserve(after) < reserve(before))
  c.circuits = [{ ...b(0, 117), id: 'spark' }]
  advance(2)
  assert.equal(c.meters.get('spark').casts, 0)
  c.signals.add(42)
  c.hero.mp = 0
  advance(1)
  assert.equal(c.meters.get('spark').casts, 0)
  c.hero.mp = 500
  c.signals.add(42)
  advance(1)
  assert.equal(c.meters.get('spark').spent, cost(b(0, 117), false, st))
  advance(120)
  assert.equal(c.meters.get('spark').casts, 1)
}
for (const k of [94, 95]) {
  const { c, advance } = arena([b(k, 119)])
  advance(50)
  assert(c.hero.hp < 100 && c.dealt > 0)
  c.hero.hp = 15
  advance(2)
  assert(c.extinguished && c.hero.hp > 0)
}
{
  const { c, advance } = arena()
  advance(23, b(117, 70))
  assert.equal(c.produced, 120)
}
console.log('Rollback, stale save rejection, quality mechanics, paid crit, safety and 120 projectiles passed')
