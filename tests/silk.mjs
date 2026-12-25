import assert from 'node:assert/strict'
import { build } from 'esbuild'
import { readFileSync } from 'node:fs'
const mod = await build({
  stdin: {
    contents: ['silk', 'forge', 'inventory', 'items', 'rifts']
      .map((n) => "export * from './src/" + n + "'")
      .join(';'),
    resolveDir: process.cwd(),
  },
  bundle: true,
  format: 'esm',
  write: false,
})
const {
  Collection,
  suits,
  poolFor,
  rollLook,
  Inventory,
  slotKey,
  upgradeOtherSlots,
  generate,
  gem,
  craft,
  forgeReason,
  socketLimit,
  seals,
  rng,
  rollSeal,
  validateSockets,
} = await import('data:text/javascript;base64,' + Buffer.from(mod.outputFiles[0].contents).toString('base64'))
class Store extends Map {
  getItem(k) {
    return this.get(k) ?? null
  }
  setItem(k, v) {
    if (this.full) throw Error('storage full')
    this.set(k, v)
  }
}
Math.random = rng(29913)
const samples = {}
for (let id = -4; id < 8; id++) {
  const pool = poolFor(id, -id)
  assert.equal(pool.length, id < 0 ? 2 : 1)
  const counts = Object.fromEntries(pool.map((s) => [s.id, 0]))
  for (let j = 0; j < 50000; j++) {
    const item = rollLook(id, -id)
    if (item) counts[item.id]++
  }
  for (const n of Object.values(counts)) assert.ok(Math.abs(n / 50000 - (id < 0 ? 0.06 : 0.2)) < 0.008)
  samples[id] = counts
}
console.log(JSON.stringify(samples))
const shared = new Store(),
  original = new Collection(shared),
  alt = new Collection(shared, 1)
for (const [i, s] of suits.entries()) {
  assert.ok(!original.wear(i))
  assert.match(
    original.award(s.zone, 2, () => 0),
    /獲得/,
  )
  const size = shared.size
  assert.match(
    alt.award(s.zone, 2, () => 0),
    /已收藏/,
  )
  assert.equal(shared.size, size)
  assert.ok(alt.owns(i) && alt.wear(i))
  assert.equal(new Collection(shared, 1).worn, i)
  assert.equal(original.worn, -1)
}
const atlas = readFileSync('public/silk.png'),
  tracks = JSON.parse(readFileSync('public/silk.json'))
assert.equal(Object.keys(tracks).length, 16)
for (const a of Object.values(tracks)) {
  assert.equal(a.length, 1440)
  for (let j = 0; j < a.length; j += 6) {
    const [x, y, w, h, u, v] = a.slice(j, j + 6)
    assert.ok(
      w > 0 &&
        h > 0 &&
        x >= 0 &&
        y >= 0 &&
        u > 0 &&
        v > 0 &&
        x + w <= atlas.readUInt32BE(16) &&
        y + h <= atlas.readUInt32BE(20) &&
        u + w < 96 &&
        v + h < 96,
    )
  }
}
const data = new Store()
const old = [37, 5, 19, 0, 8, 2, 11]
for (let slot = 0; slot <= 12; slot++) {
  const hero = new Inventory(data, slot, slot ? slot % 6 : -1)
  assert.ok(!hero.failed)
  const g = JSON.parse(data.get(slotKey(slot)))
  g.wallet = old
  const items = [5, 6, 5].map((slot, j) => {
    const it = generate(2, 0, slot, [])
    it.sockets = [
      { type: '主', group: 0, gem: gem(j) },
      { type: '輔', group: 0, gem: gem(13) },
    ]
    g.keys[j] = it.sockets[0].gem.id
    return it
  })
  g.equipped[5] = items[0]
  items[1].pos = 47
  g.bag.push(items[1])
  g.reserve.push(items[2])
  data.set(slotKey(slot), JSON.stringify(g))
}
new Inventory(data, 0)
assert.deepEqual(upgradeOtherSlots(data, 0), [])
for (let slot = 0; slot <= 12; slot++) {
  const db = slotKey(slot),
    oldData = JSON.parse(data.get(db + '.before-silk'))
  const g = new Inventory(data, slot)
  assert.ok(!g.failed)
  assert.deepEqual(g.wallet, [...old, ...Array(11).fill(0)])
  assert.deepEqual(g.keys, ['', '', ''])
  assert.ok(g.all().every((o) => o.slot < 5 || !o.sockets.length))
  for (const item of [oldData.equipped[5], oldData.bag.at(-1), oldData.reserve[0]])
    for (const { gem: stone } of item.sockets)
      assert.deepEqual(
        g.reserve.filter((o) => o.id === stone.id),
        [stone],
      )
  assert.equal(g.reserve.length, 7)
  assert.equal(new Inventory(data, slot).verify().size, g.verify().size)
}
const plain = (slot) => {
  let it
  do it = generate(6, 0, slot, [])
  while (it.rarity)
  return it
}
for (let slot = 1; slot <= 6; slot++) {
  const cap = [0, 4, 6, 4, 4, 0, 0][slot],
    it = plain(slot)
  assert.equal(socketLimit(it), cap)
  if (slot >= 5) {
    assert.equal(it.sockets.length, 0)
    assert.equal(craft(it, 8).rarity, 2)
    for (const n of [5, 6, 13, 14, 15]) assert.ok(forgeReason(it, n))
  } else {
    let t = it
    while (t.sockets.length < cap) t = craft(t, 5)
    while (t.sockets.at(-1).group) t = craft(t, 6)
    assert.ok(!craft(t, 5) && !craft(t, 6))
  }
}
const counts = seals.map(() => 0)
for (let j = 0; j < 20000; j++) {
  const n = rollSeal(j % 2 === 1)
  counts[n]++
  const item = generate((j % 6) + 1, j % 3, j % 7, [])
  assert.ok(item.sockets.length <= socketLimit(item))
}
assert.ok(counts.slice(0, 16).every((n) => n > 300))
assert.deepEqual(counts.slice(16), [0, 0])
console.log('16 currency samples', counts)
for (let n = 0; n < 16; n++) {
  const db = new Store(),
    g = new Inventory(db)
  g.gain(180)
  let it = plain(2)
  if ([0, 2, 3, 4, 9, 10].includes(n)) it = craft(it, 1)
  if ([11, 12].includes(n)) it = craft(it, 8)
  it.sockets = [
    { type: '主', group: 0, gem: gem(0) },
    { type: '輔', group: 1, gem: gem(8) },
  ]
  assert.ok(g.take(it) && g.equip(it) && g.assign(it.sockets[0].gem.id, 1))
  while (g.used < 56) assert.ok(g.take(gem(0)))
  const names = [...g.verify()].sort()
  assert.ok(g.collect(n))
  it.locked = true
  assert.ok(!g.forge(it, n))
  it.locked = false
  assert.ok(!g.forge(g.equipped[0], n))
  const before = structuredClone(it)
  assert.equal(g.wallet[n], 1)
  assert.ok(g.forge(it, n), 'currency ' + n)
  assert.equal(g.wallet[n], 0)
  assert.ok(!g.forge(it, n))
  if (n === 0)
    assert.deepEqual(
      it.affixes.map((a) => a.tier),
      before.affixes.map((a) => a.tier),
    )
  if (n === 9) assert.deepEqual(it.affixes[0], before.affixes[0])
  if (n === 4) assert.equal(it.affixes.length, before.affixes.length)
  assert.deepEqual([...new Inventory(db).verify()].sort(), names)
}
for (const n of [13, 14, 15]) {
  const db = new Store(),
    g = new Inventory(db)
  g.gain(180)
  const it = plain(2)
  it.sockets = Array.from({ length: 6 }, (_, j) => ({ type: '主', group: j, gem: gem(j) }))
  assert.ok(g.take(it) && g.equip(it) && g.assign(it.sockets[5].gem.id, 2))
  while (g.used < 56) assert.ok(g.take(gem(8)))
  assert.ok(g.collect(n))
  if (n === 13 || n === 14) g.wallet[n] = n === 14 ? 3 : 2
  g.save()
  const before = [...g.verify()].sort()
  const oldRandom = Math.random
  let rolls = 0
  Math.random = () => (n === 15 && rolls++ % 2 === 0 ? 0.86 : 0)
  const previous = JSON.stringify([it, g.keys, g.wallet, g.reserve])
  db.full = true
  assert.ok(!g.forge(it, n))
  assert.equal(JSON.stringify([it, g.keys, g.wallet, g.reserve]), previous)
  db.full = false
  assert.ok(g.forge(it, n))
  Math.random = oldRandom
  assert.ok(!validateSockets(it))
  if (n === 14) {
    assert.equal(g.reserve.length, 0)
    assert.equal(g.keys[2], it.sockets[5].gem.id)
  } else assert.ok(g.reserve.length > 0)
  if (n === 13 || n === 15) assert.equal(g.keys[2], '')
  assert.deepEqual([...new Inventory(db).verify()].sort(), before)
}
console.log(
  'shared cosmetics, all save slots, 16 valid + protected + stale uses, refunds, full bag and rollback passed',
)
