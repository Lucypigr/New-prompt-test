import { build } from 'esbuild'
import assert from 'node:assert/strict'
global.Image = class {
  async decode() {}
}
const out = await build({
  stdin: {
    contents: [
      'inventory',
      'items',
      'warehouse',
      'gmData',
      'codex',
      'furnace',
      'market',
      'trade',
      'rifts',
      'forge',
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
  Inventory,
  rate,
  quote,
  execute,
  worth,
  salvage,
  precious,
  refusal,
  valuation,
  rng,
  rollSeal,
  patterns,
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
Math.random = rng(51172)
assert.equal(worth.length, materials.length)
let routes = 0
for (let from = 0; from < materials.length; from++)
  for (let to = 0; to < materials.length; to++) {
    const r = rate(from, to)
    if (to === 2 || to === from) {
      assert.ok(!r)
      continue
    }
    assert.ok(r.give >= 1 && r.get >= 1 && 4 * r.get * worth[to] <= 3 * r.give * worth[from])
    if (to === 20) assert.ok(2 * r.get * worth[to] <= r.give * worth[from])
    routes++
  }
console.log('Exchange paths', routes, 'all outputs at most 75% of inputs')
const score = (gain) => gain.reduce((s, n, i) => s + n * worth[i], 0)
const spec = { level: 30, rarity: 2, roll: 'high' }
const old = db.get(key)
assert.ok(!old.includes('"trade"'))
const g = new Inventory(db)
g.atCamp = true
const trade = (req, accept = false) => {
  const q = quote(g, req)
  assert.equal(execute(g, req, q.stamp, accept), '')
  assert.ok(execute(g, req, q.stamp, true))
  return q
}
const lots = { from: 0, to: 10, lots: 1, bank: false }
for (const bad of [0, -1, 1.1, Infinity, 1e6, 99999]) assert.throws(() => quote(g, { ...lots, lots: bad }))
for (const to of [0, 1, 2, 19, 20, -1, 22, NaN]) assert.throws(() => quote(g, { ...lots, to }))
grant(g, { currency: 10000 })
assert.ok(g.transfer())
const q0 = trade(lots)
assert.equal(g.wallet[7], 1)
assert.equal(g.bank[0], 10012 - q0.cost)
assert.ok(g.complete(g.expedition(0)))
const stones = g.stones
const sell = { ...lots, from: 2, to: 0, lots: 5, bank: true }
assert.ok(execute(g, sell, quote(g, sell).stamp))
trade(sell, true)
assert.equal(g.stones, stones - 5)
assert.equal(g.bank[2], stones - 5)
assert.ok(g.improve(0, 0))
assert.equal(new Inventory(db).stones, stones - 6)
g.depth = 4
assert.throws(() => quote(g, { ...lots, to: 20 }))
for (const i of [1, 2]) assert.ok(g.complete(g.expedition(i)))
trade({ ...lots, to: 20, bank: true })
assert.equal(g.bank[20], 10001)
assert.equal(g.wallet[17], 0)
const gear = (slot, n = 2, opts = {}) =>
  sample(
    frames.find((f) => f.slot === slot),
    { ...spec, rarity: n, ...opts },
  )
const testItem = (slot, rarity = 0) => ({ ...gear(slot, rarity), affixes: [], sockets: [] })
const linked = { ...testItem(2), sockets: Array(4).fill({ group: 0, type: '通' }) }
const hp = { ...testItem(1, 1), affixes: [{ key: 'hp', tier: 4 }] }
const both = { ...hp, affixes: [...hp.affixes, { key: 'defense', tier: 4 }] }
assert.deepEqual(salvage([linked, { ...linked }, both, hp]).hits, [0, 1, 1, 0, 0])
assert.deepEqual(
  salvage([testItem(0), testItem(1, 1), testItem(2, 2), testItem(3), testItem(4)]).hits,
  [0, 0, 0, 1, 0],
)
assert.deepEqual(salvage([0, 1, 2, 3, 4].map((i) => testItem(i))).hits, [0, 0, 0, 0, 1])
const add = (o) => {
  assert.ok(g.take(o))
  return o
}
const req = (...items) => ({ items, bank: true })
const spare = add(gear(2))
const ticket1 = quote(g, req(spare))
spare.locked = true
assert.ok(execute(g, req(spare), ticket1.stamp, true))
const socketed = add(gear(0, 2, { sockets: [{ type: '主', group: 0 }] }))
socketed.sockets[0].gem = gem(0)
const original = JSON.stringify(socketed)
assert.ok(g.take(gem(1)))
for (const invalid of [
  spare,
  socketed,
  g.equipped[0],
  g.bag.find((o) => o.gem !== undefined),
  { ...spare, locked: false },
])
  assert.throws(() => quote(g, req(invalid)))
assert.throws(() => quote(g, req(spare, spare)))
assert.equal(JSON.stringify(socketed), original)
const special = [
  gear(1, 3),
  gear(1, 2, { abyss: 0 }),
  ...['eclipse', 'frozen', 'cast'].map((sky) => gear(1, 2, { sky })),
]
for (const o of special) {
  add(o)
  assert.ok(precious(o))
  const t = quote(g, req(o))
  assert.ok(execute(g, req(o), t.stamp))
  assert.ok(g.deposit(o, 1))
  assert.ok(execute(g, req(o), t.stamp, true))
}
const before = g.bank.slice()
const payout = trade(req(...special), true)
assert.equal(payout.hits[0], 1)
assert.equal(g.bank[19], before[19] + 1)
assert.ok(g.reserve.every((o) => !special.includes(o)))
assert.ok(g.bag.includes(spare) && g.bag.includes(socketed))
assert.equal(JSON.stringify(socketed), original)
const trio = [0, 1, 2].map((n) => add(gear(5, n)))
assert.throws(() => quote(g, req(trio[0], trio[0])))
assert.ok(g.deposit(trio[1], 2))
const combination = trade(req(...trio), true)
assert.equal(combination.hits[3], 1)
assert.ok(new Inventory(db).trade.discoveries & 8)
const failed = add(gear(3))
for (const request of [req(failed), lots, sell]) {
  const test = new Inventory(db)
  test.atCamp = true
  const actual = request.items ? req(test.bag[0]) : request
  const stamp = quote(test, actual).stamp
  const snap = () =>
    JSON.stringify([test.carried, test.bank, test.trade, test.bag, test.reserve, test.equipped, test.keys])
  const raw = db.get(key),
    state = snap()
  db.fail = true
  assert.ok(execute(test, actual, stamp, true))
  assert.ok(test.failed)
  assert.equal(snap(), state)
  assert.equal(db.get(key), raw)
  db.fail = false
}
const stale = new Inventory(db)
stale.atCamp = true
const staleTicket = quote(stale, lots)
trade(lots)
assert.ok(execute(stale, lots, staleTicket.stamp))
assert.equal(new Inventory(db).trade.version, g.trade.version)
assert.ok(g.select(1, 0))
const other = db.get(slotKey(1))
while (g.pages.length < 30) assert.ok(g.buyPage(g.pages.length))
for (let i = 0; i < 4320; i++) {
  const o = gear(5, i % 3, { roll: 'random' })
  o.pos = address(Math.floor(i / 144), i % 144)
  g.reserve.push(o)
}
g.verify()
g.save()
const full = new Inventory(db, 0)
full.atCamp = true
assert.ok(!full.failed)
assert.throws(() => quote(full, req(...full.reserve.slice(0, 61))))
const big = req(...full.reserve.slice(0, 60)),
  mem = quote(full, big).stamp
const snapshot = new Map(db)
db.fail = key
assert.ok(execute(full, big, mem, true))
db.fail = false
assert.deepEqual(new Map(db), snapshot)
const retry = new Inventory(db, 0)
retry.atCamp = true
const batch = req(...retry.reserve.slice(0, 60))
assert.equal(execute(retry, batch, quote(retry, batch).stamp, true), '')
assert.equal(new Inventory(db, 0).reserve.length, 4260)
assert.equal(db.get(slotKey(1)), other)
console.log(
  'Lock, socket, equipped, 5 special cases, mixed storage, replay, stale, quota, 4320 to 4260, isolation passed',
)
for (const depth of [1, 2, 4, 8]) {
  const hero = new Inventory(new Store())
  hero.depth = depth
  hero.atCamp = true
  let embers = 0,
    value = 0,
    safe = 0,
    n = 0,
    sealValue = 0,
    stockLoss = 0
  for (let run = 0; run < 100; run++) {
    const drops = Array.from({ length: 12 }, (_, i) => hero.roll(depth, i < 8 ? 0 : 1, i === 10))
    const natural = Array.from({ length: 8 }, (_, j) => rollSeal(j === 7))
    sealValue += natural.reduce((s, id) => s + worth[3 + id], 0)
    const safeItems = drops.filter((o) => !precious(o))
    const reward = salvage(safeItems)
    embers += reward.gain[0]
    value += score(reward.gain)
    safe += safeItems.length
    n += drops.length
    hero.clears = run
    for (const lot of stock(hero).filter((l) => l.stage <= hero.stage)) {
      const v = score(salvage([lot.item]).gain)
      if (v >= lot.cost * 10) stockLoss++
    }
  }
  assert.equal(stockLoss, 0)
  console.log(
    JSON.stringify({
      depth,
      drops: n,
      safe,
      meanEmbers: embers / 100,
      meanPoints: value / 100,
      naturalMaterialPoints: sealValue / 100,
      nonLossStock: stockLoss,
    }),
  )
}

// Lower bound across mixed stages and villages, even allowing repeated purchases.
const margins = patterns.map((p) => p.parts.map(() => Infinity))
let tested = 0
for (let village = 0; village < 4; village++)
  for (let clears = 0; clears < 100; clears++) {
    const h = new Inventory(new Store())
    h.village = village
    h.clears = clears
    for (const { item, cost } of stock(h)) {
      const margin = cost * worth[0] - score(salvage([item]).gain)
      assert.ok(margin > 0)
      tested++
      patterns.forEach((p, i) =>
        p.parts.forEach((match, j) => {
          if (match(item)) margins[i][j] = Math.min(margins[i][j], margin)
        }),
      )
    }
  }
const net = margins.map((row, i) => row.reduce((a, b) => a + b) - worth[patterns[i].reward])
assert.ok(net.every((n) => n > 0))
console.log('Market samples', tested, 'minimum losses including each recipe', net)
