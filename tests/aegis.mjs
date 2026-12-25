import assert from 'node:assert/strict'
import { build } from 'esbuild'
const result = await build({
  stdin: {
    contents: ['combat', 'inventory', 'items', 'market', 'codex', 'engrave', 'weapons']
      .map((n) => "export * from './src/" + n + "'")
      .join(';'),
    resolveDir: process.cwd(),
  },
  bundle: true,
  write: false,
  format: 'esm',
})
const {
  supportIds,
  Combat,
  Inventory,
  key,
  calculate,
  generate,
  gem,
  stock,
  order,
  recipes,
  engrave,
  orderKey,
  evadeChance,
  edgeOf,
  nextHand,
  basicDamage,
  resolve,
  imbue,
  bases,
  rules,
  validAffix,
} = await import(
  'data:text/javascript;base64,' + Buffer.from(result.outputFiles[0].contents).toString('base64')
)
let seed = 12345
Math.random = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
class Store extends Map {
  getItem(k) {
    return this.get(k) ?? null
  }
  setItem(k, v) {
    this.set(k, v)
  }
}
const db = new Store()
let g = new Inventory(db)
g.level = 32
g.depth = 5
g.embers = 500
g.wallet.fill(100)
g.save()
const v2 = JSON.parse(db.get(key))
v2.equipped.length = 7
db.set(key, JSON.stringify(v2))
g = new Inventory(db)
assert.equal(g.equipped.length, 9)
assert.deepEqual(g.equipped.slice(0, 7), v2.equipped)
assert(!g.readOnly)
g.atCamp = true
const take = (it, i) => {
  assert(g.take(it))
  assert(g.equip(it, i))
  return it
}
const create = (slot, i, r = 0) =>
  generate(5, 1, slot, [], { level: 32, base: bases[slot][i].name, rarity: r })
const craft = (it, name) => {
  const id = recipes.find((r) => r.name.startsWith(name + ' ·') && r.t.tier === 1).id
  assert.equal(engrave(g, it, id, orderKey(g, it, id)), '')
}
const shop = stock(g).find((l) =>
  l.item.affixes.some((a) =>
    ['shield', 'evasion', 'recharge', 'plateRate', 'delayCut', 'shieldRate', 'evadeRate'].includes(a.key),
  ),
)
assert(shop)
assert.equal(order(g, shop.id), '')
const natural = new Set(),
  rolled = new Set()
for (let i = 0; i < 1600; i++) {
  const item = g.roll(6, 1, false, true)
  for (const a of item.affixes) {
    assert(validAffix(item, a))
    natural.add(a.name)
  }
}
for (const r of rules.slice(-10)) assert(natural.has(r.name), r.name)
const head = take(create(1, 0, 2))
for (let i = 0; i < 40; i++) if (g.forge(head, 4)) for (const a of head.affixes) rolled.add(a.key)
assert(rolled.has('evasion') && rolled.has('shield'))
const r1 = take(create(5, 0)),
  r2 = take(create(5, 0))
assert.equal(g.equipped[7], r2)
craft(r1, '回潮')
craft(r2, '瞬凝')
assert.equal(g.stats.recharge, 0.225)
assert.equal(g.stats.delayCut, 0.145)
assert(g.remove(7))
assert.equal(g.equipped[5], r1)
assert.equal(g.stats.delayCut, 0)
assert(g.equip(r2, 7))
const great = create(0, 8)
assert(g.take(great))
assert(!g.equip(great, 8))
assert(g.equip(great))
const dagger = create(0, 2, 3)
dagger.sockets = [
  { type: '主', group: 0, gem: gem(4) },
  { type: '輔', group: 0, gem: gem(supportIds[29]) },
]
assert(g.take(dagger))
assert(!g.equip(dagger, 8))
const main = take(create(0, 12))
assert(g.equip(dagger, 8))
assert(!g.equip(great, 0))
assert(g.assign(dagger.sockets[0].gem.id, 0))
assert.deepEqual(g.builds[0].supports, [29])
assert.equal(g.builds[0].free, undefined)
assert.equal(imbue({ skill: 4, supports: [] }, dagger).free, 1)
assert.deepEqual(resolve(g.equipped, g.keys), g.builds)
const st = g.stats
assert.equal(st.edge, edgeOf(main))
assert.equal(nextHand(st, true).edge, edgeOf(dagger))
const c = new Combat(
  () => true,
  () => {},
  () => {},
)
c.hero.hp = st.hp
c.hero.mp = st.mp
const attacks = []
c.cast = (_, z) => attacks.push([z.basic, z.d])
const step = (s, action = -2) => c.update(1 / 60, { x: 0, y: 0, dash: false, aim: 0, action }, s, [])
for (let i = 0; i < 120; i++) step(st, -1)
assert(attacks.length >= 6)
attacks.forEach(([weapon, d], i) => {
  const hand = nextHand(st, !!(i % 2))
  assert.equal(weapon, hand.weapon)
  assert.equal(d, basicDamage(weapon, hand))
})
const reloaded = new Inventory(db)
assert(!reloaded.readOnly)
assert.deepEqual(reloaded.stats, st)
assert.deepEqual(reloaded.builds, g.builds)
assert(g.remove(0))
assert.equal(g.equipped[0], dagger)
assert.equal(g.equipped[8], null)
assert.equal(g.builds[0].skill, 4)
const twin = Array.from({ length: 2 }, () => {
  for (;;) {
    const x = create(5, 0, 3)
    if (x.legend === 0) return x
  }
})
const rings = calculate(1, [null, null, null, null, null, twin[0], null, twin[1]])
assert.equal(rings.pacts, 1)
assert.equal(rings.projectiles, 2)
const proc = new Combat(
  () => true,
  () => {},
  () => {},
)
proc.stats = rings
proc.hero.hp = 80
proc.hero.mp = 0
proc.spawn(0, 20, 0, 1)
proc.hit(proc.enemies[0], { k: 0, s: [], e: 0, d: 5000, r: 1, paid: true }, 0)
assert.equal(proc.hero.mp, 4, 'two identical on-kill rings must trigger only once')
const s = { ...calculate(1, []), hp: 500, armor: 0.3, shield: 50, recharge: 0.5, delayCut: 0.2 }
c.stats = s
c.hero.hp = 500
c.shield = 50
const hit = (d, hazard = false) => {
  c.evadeGrace = 0
  c.inv = 0
  c.hurt(d, 0, false, hazard)
}
hit(50)
assert.equal(c.shield, 15)
assert.equal(c.hero.hp, 500)
hit(50)
assert.equal(c.shield, 0)
assert.equal(c.hero.hp, 480)
for (let i = 0; i < 135; i++) step(s)
assert.equal(c.shield, 0)
for (let i = 0; i < 72; i++) step(s)
assert(Math.abs(c.shield - 15) < 1, c.shield)
for (let i = 0; i < 300; i++) step(s)
assert.equal(c.shield, 50)
hit(100, true)
assert.equal(c.hero.hp, 430)
c.stats = { ...s, evasion: 155 }
let avoided = 0
for (let i = 0; i < 10000; i++) {
  c.hero.hp = 500
  hit(10)
  if (c.hero.hp === 500) avoided++
}
assert(Math.abs(avoided / 10000 - evadeChance(c.stats)) < 0.015)
assert.equal(evadeChance({ ...s, evasion: 99999 }), 0.5)
c.random = () => 0
c.hero.hp = 400
hit(40)
assert(c.evadeGrace > 0)
c.random = () => 1
c.hurt(40, 0)
assert.equal(c.hero.hp, 400)
c.hurt(40, 0, false, true)
assert.equal(c.hero.hp, 360)
assert.equal(c.dashCd, 0)
const cap = calculate(1, [], 0, { rules: [], mod: { defense: 50000, delayCut: 2, recharge: 3 } })
assert.deepEqual([cap.armor, cap.delayCut, cap.recharge], [0.55, 0.5, 1])
console.log({
  avoided,
  attacks: attacks.length,
  natural: natural.size,
  rerolled: rolled.size,
  shop: shop.item.name,
})
