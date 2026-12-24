import { build } from 'esbuild'
import assert from 'node:assert/strict'
const bundle = await build({
  stdin: {
    contents: [
      'market',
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
let seed = 7711
const db = new Store(),
  inv = new Inventory(db, 1, 0)
const starter = inv.equipped[0]
const stone = gem(600)
starter.sockets[0].gem = stone
inv.keys[0] = ''
inv.refresh()
inv.toggleAura(stone.id)
const copy = new Inventory(db, 1)
assert(!copy.failed)
assert.equal(copy.stats.mp, copy.capacity - Math.ceil((copy.capacity * copy.allot().percent) / 100))
assert(!copy.assign(stone.id, 0))
assert(copy.extract(copy.equipped[0], 0))
assert.equal(copy.capacity, copy.stats.mp)
assert(copy.allot().reason)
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
  const { c, advance } = arena([b(60)])
  advance(65)
  assert(c.hero.hp < 96 && c.dealt > 90)
  c.hero.hp = 15
  advance(70)
  assert(c.extinguished && c.hero.hp >= 14.9)
}
{
  const { c, advance } = arena([b(80)])
  c.enemies[0].hp = 1
  advance(48, b(0))
  assert(c.enemies.length === 2 && c.enemies[0].hp < 285)
}
for (const [skill, trigger] of [
  [70, 2],
  [71, -1],
  [75, 1],
]) {
  const { c, advance } = arena()
  advance(45, b(skill))
  assert.equal(c.dealt, 0)
  if (trigger < 0) c.detonate()
  else advance(12, b(trigger))
  advance(40)
  assert.equal(c.marks.length, 0)
  assert(c.dealt > 70)
}
{
  const { c, advance } = arena()
  advance(56, b(68))
  advance(35, b(69))
  c.enemies[0].hp = 0.5
  advance(34)
  assert(c.enemies.length === 2 && c.enemies[0].hexes.has(68))
}
{
  const { c, advance } = arena()
  advance(108, b(66))
  advance(45, b(66))
  assert.deepEqual(
    c.ghosts.map((g) => g.phase),
    [1, 3],
  )
  assert(c.dealt > 0)
}
console.log(
  'reserve / reload / extraction / immolation / herald / conductor / remote / crystal / contagion / souls OK',
)
assert.equal(activeIds.length, 130)
assert.equal(supportIds.filter((id) => !holy(id)).length, 118)
assert.equal(supportIds.filter(holy).length, 24)
assert.equal(new Set(gemIds).size, 272)
for (const id of gemIds.slice(142, 200)) {
  const store = new Store(),
    g = new Inventory(store)
  const item = gem(id)
  assert(!holy(id) && gate(id) >= 1 && gate(id) <= 3)
  assert(makeGem(g, id))
  g.depth = 5
  assert.equal(makeGem(g, id), '', String(id))
  assert.equal(g.bag[0].gem, id)
  for (let i = 1; i < 20; i++) {
    item.xp = xpNeed(i)
    assert(upgradeGem(item))
  }
  assert.equal(item.level, 20)
  const ex = examples(id, undefined, g.stats)[1]
  const link = ex.build,
    sid = supportIds.indexOf(id)
  const max = sid < 0 ? { ...link, rank: 20 } : { ...link, ranks: { [sid]: 20 } }
  const v = numbers({ ...ex, build: max })
  assert(!JSON.stringify(v).match(/NaN|Infinity/))
  if (maintained(link.skill)) assert.equal(v['預留魔力'], reserve(max) + '%')
  else assert.equal(+v['消耗能量'], cost(max, false, g.stats))
  assert(
    directDamage(max, g.stats) > directDamage(link, g.stats) ||
      cooldown(max, g.stats) < cooldown(link, g.stats),
  )
}
{
  const { c, st, advance } = arena()
  const t = c.enemies[0]
  advance(1)
  c.hit(t, { k: 61, s: [87], r: 1, e: 3, d: 30 }, 0)
  assert(t.hexes.has(87) && !t.poison)
  const hp = t.hp
  t.move = false
  advance(33)
  assert(t.hp < hp)
  c.hit(t, { k: 0, s: [85], r: 1, e: 0, d: 10 }, 0)
  assert.equal(t.dps, 0)
  assert.equal(t.burnSource, undefined)
  const prior = t.hp
  c.hit(t, { k: 61, s: [84, 95], r: 1, e: 3, d: 10 }, 0)
  assert.equal(prior - t.hp, 10)
  assert(Math.abs(directDamage(b(61, 84), st) / directDamage(b(61), st) - 1.65) < 0.001)
}
{
  const { c, advance } = arena([b(65, 72)])
  advance(10)
  assert.equal(c.ghosts.length, 3)
  for (let i = 0; i < 10; i++) advance(27, b(71))
  assert.equal(c.mines, 6)
  c.detonate()
  assert.equal(c.mines, 0)
}
{
  const db = new Store(),
    g = new Inventory(db)
  const raw = JSON.parse(db.get('abyssfall.gear.v2'))
  delete raw.wishes
  delete raw.souls
  db.set('abyssfall.gear.v2', JSON.stringify(raw))
  const old = new Inventory(db)
  assert.deepEqual(old.keys, g.keys)
  assert(!old.failed)
  assert.equal(old.capacity, old.stats.mp)
  for (const [i, id] of [623, 624, 625].entries()) {
    const o = gem(id)
    old.equipped[i].sockets = [
      { type: '主', group: 0, gem: o },
      { type: '輔', group: 0, gem: gem(720) },
    ]
    old.wishes.push(o.id)
  }
  old.keys = ['', '', '']
  old.refresh()
  old.save()
  assert(old.allot().reason.includes('不足'))
  const st = old.stats
  assert(st.mp > 0 && st.mp < st.capacity)
  const c = new Combat(
    () => true,
    () => {},
    () => {},
  )
  c.reset(0, 0)
  c.hero.mp = 0
  c.drink(old.belt[1], st)
  for (let j = 0; j < 300; j++) {
    c.update(1 / 60, { x: 0, y: 0, dash: false, aim: 0, action: -2 }, st, [])
    assert(c.hero.mp <= st.mp)
  }
  assert.equal(c.hero.mp, st.mp)
  old.depth = 3
  old.village = 2
  old.save()
  assert.deepEqual(new Inventory(db).wishes, old.wishes)
}
console.log(
  '58 purchases and upgrades, v2 migration, mana cap, over-reservation, bleed and deployment limits passed',
)
