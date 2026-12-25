import { build } from 'esbuild'
import assert from 'node:assert/strict'
global.Image = class {
  async decode() {}
}
const out = await build({
  stdin: {
    contents: ['inventory', 'items', 'warehouse', 'gmData', 'codex', 'furnace', 'market']
      .map((n) => "export * from './src/" + n + "'")
      .join(';'),
    resolveDir: process.cwd(),
  },
  bundle: true,
  format: 'esm',
  write: false,
})
const {
  Inventory,
  key,
  slotKey,
  gem,
  gemIds,
  grant,
  sample,
  frames,
  fire,
  ticket,
  makeGem,
  stock,
  order,
  area,
  cellOf,
  pageOf,
  address,
  materials,
} = await import('data:text/javascript;base64,' + Buffer.from(out.outputFiles[0].contents).toString('base64'))
class Store extends Map {
  removeItem(k) {
    this.delete(k)
  }
  getItem(k) {
    return this.get(k) ?? null
  }
  setItem(k, v) {
    if (this.fail === true || this.fail === k) throw Error('quota')
    this.set(k, v)
  }
}
const db = new Store(),
  a = new Inventory(db)
const old = JSON.parse(db.get(key))
delete old.warehouse
old.reserve = Array.from({ length: 619 }, (_, i) => gem(gemIds[i % gemIds.length]))
const sword = sample(frames[0], {
  level: 30,
  rarity: 2,
  roll: 'high',
  sky: 'eclipse',
  sockets: [
    { type: '主', group: 0 },
    { type: '輔', group: 0 },
  ],
})
sword.sockets[0].gem = gem(0)
sword.locked = true
old.reserve.unshift(sword, sample(frames[2], { level: 30, rarity: 2, roll: 'random', abyss: 0 }))
old.wallet = materials.slice(3).map((_, i) => i + 1)
db.set(key, JSON.stringify(old))
const g = new Inventory(db)
assert.ok(!g.failed)
g.atCamp = true
assert.equal(g.pages.length, 4)
assert.equal(
  g.reserve.filter((o) => pageOf(o) >= 0).reduce((n, o) => n + area(o), 0),
  576,
)
assert.ok(g.pending.length)
g.save()
const clean = (o) => JSON.parse(JSON.stringify({ ...o, pos: -1 }))
const copy = new Inventory(db)
assert.deepEqual(copy.wallet, old.wallet)
const map = new Map(copy.reserve.map((o) => [o.id, clean(o)]))
for (const o of old.reserve) assert.deepEqual(map.get(o.id), clean(o))
console.log('V2 migration', map.size, 'intact, 576 cells, pending', g.pending.length)
assert.ok(!g.deposit(g.bag[0]))
assert.ok(g.transfer())
assert.ok(!g.transfer())
assert.ok(g.buyPage(4) && !g.buyPage(4))
assert.equal(g.funds, 0)
assert.ok(g.deposit(g.pending[0], 4))
assert.ok(g.labelPage(4, '收藏', 4))
assert.ok(g.sortPage(4))
grant(g, { currency: 10000 })
const before = g.carried
assert.ok(g.transfer())
assert.ok(g.carried.every((n) => !n))
assert.ok(g.bank.every((n, i) => n === before[i] + (i < 3 ? 0 : i - 2)))
assert.ok(!g.transfer(0, -2) && !g.transfer(2, 1.2) && !g.transfer(5, 1e8))
assert.ok(g.transfer(2, 123) && g.carried[2] === 123)
assert.ok(g.transfer())
assert.ok(g.complete(g.expedition(0)))
assert.equal(g.carried[2], 1)
assert.ok(g.improve(0, 0) && g.improve(0, 0))
assert.equal(g.bank[2], 9998)
assert.ok(g.collect(1) && g.wallet[1] === 1)
assert.ok(g.transfer(0, 2))
assert.equal(makeGem(g, 0), '')
assert.equal(g.embers, 0)
assert.equal(g.bank[0], 9997)
g.atCamp = false
assert.ok(!g.transfer(1, 1) && makeGem(g, 0))
g.atCamp = true
const weapon = sample(frames[0], { level: 30, rarity: 0, roll: 'high' })
assert.ok(g.take(weapon))
const balance = g.bank.slice()
assert.ok(g.forge(weapon, 1))
assert.equal(g.wallet[1], 0)
assert.deepEqual(g.bank, balance)
assert.equal(fire(g, weapon, '0/q', ticket(g, weapon, '0/q')), '')
assert.equal(g.bank[19], balance[19] - 1)
assert.equal(weapon.temper, 1)
const preSeal = g.funds
const sealTicket = ticket(g, weapon, '8/a')
assert.equal(fire(g, weapon, '8/a', sealTicket), '')
assert.ok(Number.isInteger(weapon.abyss))
assert.ok(fire(g, weapon, '8/a', sealTicket))
assert.equal(g.funds, preSeal - 12)
assert.equal(g.bank[20], balance[20] - 1)
assert.ok(g.deposit(weapon, 4))
const restored = new Inventory(db).reserve.find((o) => o.id === weapon.id)
assert.deepEqual(clean(restored), clean(weapon))
const lot = stock(g).find((x) => x.stage === 0)
const cash = g.funds
assert.equal(order(g, lot.id), '')
assert.ok(order(g, lot.id))
assert.equal(g.funds, cash - lot.cost)
const stone = g.reserve.find((o) => o.gem !== undefined && pageOf(o) >= 0)
assert.equal(g.refine(stone, 0), '')
assert.equal(new Inventory(db).reserve.find((o) => o.id === stone.id).quality, 1)
const stale = new Inventory(db)
stale.atCamp = true
assert.ok(g.buyPage(5))
assert.ok(!stale.buyPage(5))
assert.equal(stale.pages.length, 5)
const prior = db.get(key)
for (const op of [
  (h) => h.transfer(0, 4),
  (h) => h.buyPage(6),
  (h) => h.deposit(h.bag[0], 5),
  (h) => h.recover(h.reserve[0]),
  (h) => h.deposit(h.reserve[0], 5),
  (h) => h.labelPage(0, '新', 1),
  (h) => h.sortPage(0),
  (h) => h.improve(0, 0),
]) {
  const h = new Inventory(db)
  h.atCamp = true
  const state = () => JSON.stringify([h.pages, h.bank, h.carried, h.bag, h.reserve, h.ledger])
  const snap = state()
  db.fail = true
  assert.ok(!op(h))
  assert.ok(h.failed)
  assert.equal(state(), snap)
  assert.equal(db.get(key), prior)
  db.fail = false
}
assert.ok(g.select(1, 0))
const alt = db.get(slotKey(1))
const h = new Inventory(db, 0)
h.atCamp = true
while (h.pages.length < 30) assert.ok(h.buyPage(h.pages.length))
assert.ok(!h.buyPage(30))
const ring = frames.find((f) => f.slot === 5)
h.reserve = []
for (let i = 0; i < 4320; i++) {
  const o = i % 2 ? gem(gemIds[i % gemIds.length]) : sample(ring, { level: 40, rarity: 2, roll: 'random' })
  o.pos = address(Math.floor(i / 144), i % 144)
  h.reserve.push(o)
}
h.verify()
h.save()
assert.ok(!h.failed)
const full = new Inventory(db, 0)
assert.ok(!full.failed && full.pages.length === 30 && full.reserve.length === 4320)
full.atCamp = true
assert.equal(full.pages[4].name, '收藏')
assert.deepEqual(full.reserve.map(clean), h.reserve.map(clean))
assert.ok(!full.deposit(full.bag[0], 29))
const original = full.reserve.at(-1)
assert.ok(full.recover(original) && !full.recover(original) && full.deposit(original, 29))
assert.equal(cellOf(original), 143)
while (full.used < 56) assert.ok(full.take(gem(0)))
assert.ok(!full.recover(original))
assert.equal(db.get(slotKey(1)), alt)
const saved = db.get(key)
const broken = JSON.parse(saved)
const storedBytes =
  Buffer.byteLength(saved) +
  broken.pageRefs.reduce((n, id, i) => n + db.get(key + '.page.' + i + '.' + id).length, 0)
const snapshot = new Map(db)
db.fail = key
assert.ok(!full.sortPage(0) && full.failed)
assert.deepEqual(new Map(db), snapshot)
db.fail = false
assert.equal(new Inventory(db, 0).reserve.length, 4320)
broken.pageRefs[0] = 'corrupt'
db.set(key, JSON.stringify(broken))
const invalid = new Inventory(db, 0)
assert.ok(invalid.readOnly && invalid.failed)
invalid.save()
assert.equal(db.get(key), JSON.stringify(broken))
console.log(
  'Full 4320, 2160 rare rings + 2160 gems, snapshot bytes',
  storedBytes,
  'manifest',
  Buffer.byteLength(saved),
  'uncompressed items',
  Buffer.byteLength(JSON.stringify(h.reserve)),
)
console.log(
  'Pass: funds, rifts, crafting, migration, isolation, stale tabs, failed writes, corruption, full bag and full warehouse',
)
