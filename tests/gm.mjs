import { build } from 'esbuild'
import assert from 'node:assert/strict'
global.Image = class {
  async decode() {}
}
const result = await build({
  stdin: {
    contents: ['gmData', 'inventory', 'items', 'codex', 'regalia', 'deep', 'astral', 'furnace']
      .map((n) => "export * from './src/" + n + "'")
      .join(';'),
    resolveDir: process.cwd(),
  },
  bundle: true,
  format: 'esm',
  write: false,
})
const {
  fire,
  ticket,
  frames,
  uniques,
  grant,
  issuedGem,
  sample,
  Inventory,
  slotKey,
  gemIds,
  legends,
  archive,
  bases,
  depths,
  skies,
  gem,
  capacity,
  unlockGM,
} = await import(
  'data:text/javascript;base64,' + Buffer.from(result.outputFiles[0].contents).toString('base64')
)
class Store extends Map {
  getItem(k) {
    return this.get(k) ?? null
  }
  setItem(k, v) {
    if (this.fail) throw Error('quota')
    this.set(k, v)
  }
}
const db = new Store(),
  g = new Inventory(db)
const old = db.getItem(slotKey(0))
assert.ok(!old.includes('"grants"'))
assert.ok(g.select(1, 0))
const alt = db.getItem(slotKey(1))
for (const currency of [-1, 0, 1.1, NaN, 1e9]) assert.throws(() => grant(g, { currency }))
grant(g, { currency: 12345 })
assert.equal(g.stones, 12345)
assert.ok(g.wallet.every((n) => n === 12345))
assert.equal(Object.keys(g.ledger).length, 0)
assert.ok(!g.improve(0, 1))
assert.ok(g.complete(g.expedition(0)))
assert.ok(g.improve(0, 1) && g.improve(0, 1))
assert.equal(new Inventory(db, 0).stones, 12343)
const pre = g.bag.length
grant(g, { gemLevel: 1, quality: 0 })
assert.equal(issuedGem(g, gemIds[0]).level, 1)
grant(g, { gemLevel: 25, quality: 20 })
grant(g, { equipment: true })
assert.equal(g.bag.length, pre)
assert.equal(db.getItem(slotKey(1)), alt)
assert.equal(frames.length, bases.flat().filter((b) => !b.summit).length)
assert.equal(uniques.length, archive.length + legends.length)
const spec = { level: 30, rarity: 2, roll: 'high' }
const all = gemIds.map((id) => issuedGem(g, id))
assert.ok(all.every((it) => it.level === 25 && it.quality === 20))
for (const u of uniques) {
  const it = sample(u.frame, spec, u)
  assert.ok(it.name.startsWith(u.name) && it.rarity === 3)
  all.push(it)
}
for (const frame of frames) {
  for (const rarity of [0, 1, 2, 3])
    for (const roll of ['low', 'high', 'random']) {
      const item = sample(frame, { level: frame.min, roll, rarity })
      if (roll !== 'random') assert.ok(item.affixes.every((a) => a.value === (roll === 'high' ? a.hi : a.lo)))
      all.push(item)
    }
  for (const sky of Object.keys(skies)) all.push(sample(frame, { ...spec, sky }))
}
for (const [abyss] of depths.entries()) all.push(sample(frames[0], { ...spec, abyss }))
const check = new Inventory(db, 0)
check.reserve.push(...all)
check.verify()
assert.ok(!check.failed)
const sword = sample(frames[0], {
  ...spec,
  rarity: 0,
  sockets: [
    { type: '主', group: 0 },
    { type: '通', group: 0 },
    { type: '聖', group: 1 },
  ],
})
grant(g, { item: sword })
const weapon = g.bag[0]
assert.ok(g.forge(weapon, 1))
assert.ok(g.equip(weapon))
g.atCamp = true
assert.equal(fire(g, weapon, '0/q', ticket(g, weapon, '0/q')), '')
assert.equal(weapon.temper, 1)
assert.equal(g.wallet[16], 12344)
grant(g, { item: issuedGem(g, 0) })
assert.ok(g.insert(weapon, 0, g.bag[0]))
const loaded = new Inventory(db, 0)
assert.ok(!loaded.failed && loaded.equipped[0].sockets[0].gem.level === 25)
assert.deepEqual(loaded.grants, g.grants)
while (g.used < capacity) grant(g, { item: gem(1) })
const full = db.getItem(slotKey(0))
assert.throws(() => grant(g, { item: gem(1) }))
assert.equal(db.getItem(slotKey(0)), full)
assert.equal(db.getItem(slotKey(1)), alt)
db.fail = true
const count = g.embers
assert.throws(() => grant(g, { currency: 2 }))
assert.equal(g.embers, count)
assert.ok(!(await unlockGM('wrong')))
console.log(
  gemIds.length,
  uniques.length,
  frames.length,
  all.length,
  'validated, inventory isolation, forge, equip, socket, reload, overflow and rollback passed',
)
