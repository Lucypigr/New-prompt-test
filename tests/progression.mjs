import { build } from 'esbuild'
global.Image = class {
  async decode() {}
}
const result = await build({
  stdin: {
    contents: [
      'inventory',
      'trade',
      'forge',
      'realms',
      'rifts',
      'items',
      'market',
      'deep',
      'regalia',
      'engrave',
      'combat',
    ]
      .map((n) => "export * from './src/" + n + "'")
      .join(';'),
    resolveDir: process.cwd(),
  },
  bundle: true,
  format: 'esm',
  write: false,
})
const {
  socketCap,
  forgeCost,
  forgeReason,
  socketLimit,
  gem,
  generate,
  links,
  spoils,
  regions,
  stock,
  recipes,
  Inventory,
  rng,
  Combat,
  calculate,
  flowRate,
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
  removeItem(k) {
    this.delete(k)
  }
}
import assert from 'node:assert/strict'
Math.random = rng(4729)
for (const [l, n] of [
  [1, 3],
  [5, 3],
  [6, 4],
  [11, 4],
  [12, 5],
  [19, 5],
  [20, 6],
])
  for (const cap of [0, 1, 2, 3, 4, 5, 6]) assert.equal(socketCap(cap, l), Math.min(n, cap))
const plate = (level) => generate(4, 0, 2, [], { base: '祈禱板甲', level, rarity: 2 })
const sockets = (groups) => groups.map((group, i) => ({ type: i ? '通' : '主', group }))
const db = new Store(),
  g = new Inventory(db)
g.atCamp = true
const old = plate(8)
old.sockets = sockets([0, 0, 0, 0, 0, 0])
old.sockets[0].gem = gem(0)
old.sockets[1].gem = gem(8)
assert.ok(g.take(old))
g.save()
const load = new Inventory(db)
assert.ok(!load.failed)
assert.deepEqual(load.bag[0].sockets, old.sockets)
assert.equal(socketLimit(load.bag[0]), 6)
assert.ok(forgeReason(load.bag[0], 13))
const fresh = plate(20)
fresh.sockets = sockets([0, 0, 0, 1, 1, 1])
assert.ok(g.take(fresh))
assert.equal(forgeCost(fresh, 6), 18)
g.bank[9] = 16
g.wallet[6] = 1
assert.ok(!g.forge(fresh, 6))
assert.equal(links(fresh), 3)
g.bank[9]++
assert.ok(g.forge(fresh, 6))
assert.equal(links(fresh), 6)
assert.equal(g.available(9), 0)
assert.ok(!g.forge(fresh, 6))
assert.equal(links(new Inventory(db).bag[0]), 6)
for (const [die, total] of [
  [5, 21],
  [6, 28],
]) {
  const p = plate(20)
  p.sockets = sockets(die === 5 ? [0] : [0, 1, 2, 3, 4, 5])
  assert.ok(g.take(p))
  g.wallet[die] = total
  for (let i = 0; i < 5; i++) assert.ok(g.forge(p, die))
  assert.equal(g.wallet[die], 0)
  assert.equal(p.sockets.length, 6)
  if (die === 6) assert.equal(links(p), 6)
}
const growth = []
for (const level of [1, 8, 12, 19, 30]) {
  const db = new Store()
  let h = new Inventory(db)
  h.level = level
  for (let j = 0; j < 20; j++) {
    h.gain(1, 1)
    h = new Inventory(db)
    assert.ok(!h.failed)
  }
  const total = h.xp + (h.level > level ? 12 + level * 6 : 0)
  growth.push(total)
}
assert.deepEqual(growth, [20, 20, 16, 9, 9])
for (const r of recipes.filter((r) => r.size === 6 || r.link === 6))
  assert.ok(r.chapter === 5 && r.count >= 20)
for (const i of [0, 1, 2, 3]) {
  g.village = i
  for (let j = 0; j < 12; j++) {
    g.clears = j
    for (const lot of stock(g)) assert.ok(lot.item.sockets.length <= 4 && links(lot.item) <= 4)
  }
}
console.log('Legacy socket identity, merge cost, bank, shop, deterministic 21/28, reloaded XP:', growth)
assert.equal(regions.length, 100)
for (const [zone, r] of regions.entries()) {
  const roll = () => 0.19
  assert.ok(spoils(r.level, zone, true, false, roll, 5, 7).includes(17))
  assert.ok(!spoils(r.level, zone, false, false, () => 0.8, 0, 0).length)
}
function mana(action, targets, rules = []) {
  const c = new Combat(
    () => true,
    () => {},
    () => {},
    () => 0.8,
  )
  c.reset(0, 0)
  const st = { ...calculate(1, []), rules }
  c.hero.mp = 0
  for (let j = 0; j < targets; j++) {
    c.spawn(0, 20 + j * 2, 0, 1)
    Object.assign(c.enemies.at(-1), { root: 99, wait: 99, hp: 9999 })
  }
  for (let i = 0; i < 60; i++)
    c.update(1 / 60, { action: i < 5 ? action : -2, x: 0, y: 0, dash: false, aim: 0 }, st, [
      { skill: 0, supports: [] },
    ])
  return +c.hero.mp.toFixed(4)
}
const idle = mana(-2, 0),
  one = mana(-1, 1),
  many = mana(-1, 5)
assert.equal(idle, flowRate(calculate(1, [])))
assert.equal(mana(-2, 0, ['furnace']), 0)
assert.ok(one > idle)
assert.equal(one, many)
console.log({ idle, one, many })
