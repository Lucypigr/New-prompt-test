// Run from de59674 or later with BASE pointing at an unpacked 81da0ff tree.
import { build } from 'esbuild'
import assert from 'node:assert/strict'
global.Image = class {
  async decode() {}
}
async function bundle(resolveDir) {
  const {
    outputFiles: [file],
  } = await build({
    stdin: {
      contents: ['inventory', 'items', 'warehouse', 'rifts', 'gmData', 'forge', 'trade']
        .map((m) => "export * from './src/" + m + ".ts'")
        .join(';'),
      resolveDir,
    },
    bundle: true,
    write: false,
    format: 'esm',
  })
  return import('data:text/javascript;base64,' + Buffer.from(file.contents).toString('base64'))
}
class DB extends Map {
  setItem(k, v) {
    this.set(k, v)
  }
  getItem(k) {
    return this.get(k) ?? null
  }
  removeItem(k) {
    this.delete(k)
  }
}
assert.ok(process.env.BASE)
const old = await bundle(process.env.BASE),
  current = await bundle(process.cwd())
const db = new DB(),
  g = new old.Inventory(db)
Math.random = old.rng(791)
assert.equal(old.socketCap(6, 8), 6)
assert.equal(current.socketCap(6, 8), 4)
g.atCamp = true
g.level = 20
g.depth = 5
g.embers = 299
g.wallet.fill(11)
g.transfer()
let armor
do armor = old.generate(2, 0, 2, [], { base: '祈禱板甲', level: 8 })
while (old.links(armor) !== 6)
armor.sockets[0].gem = old.gem(0)
armor.sockets[1].gem = old.gem(8)
assert.ok(g.take(armor) && g.equip(armor) && g.assign(armor.sockets[0].gem.id, 0))
const ring = old.frames.find((f) => f.slot === 5)
for (let i = 0; i < 230; i++) {
  const item = old.sample(ring, {
    level: 30,
    rarity: 2,
    roll: 'random',
    sky: ['cast', 'frozen', 'eclipse'][i % 3],
    abyss: i % 4 ? undefined : 0,
  })
  item.pos = old.address(Math.floor(i / 144), i % 144)
  if (i % 7 === 0) item.locked = true
  g.reserve.push(item)
}
g.verify()
g.save()
assert.ok(!g.failed)
const prev = new old.Inventory(db)
assert.ok(!prev.failed)
const snapshot = (h) =>
  JSON.parse(
    JSON.stringify([
      h.bag,
      h.reserve,
      h.equipped,
      h.keys,
      h.pages,
      h.carried,
      h.bank,
      h.stats,
      h.level,
      h.xp,
      h.depth,
      h.trade,
    ]),
  )
for (let n = 0; n < 2; n++) {
  const next = new current.Inventory(db)
  assert.ok(!next.readOnly && !next.failed)
  assert.deepEqual(snapshot(next), snapshot(prev))
  assert.ok(current.forgeReason(next.equipped[2], 13))
  assert.equal(current.links(next.equipped[2]), 6)
  next.verify()
  next.save()
  assert.ok(!next.failed)
}
console.log(
  '81da0ff: worn iLvl 8 natural six-link with Q binding, 230 stored astral items including 58 corrupted, locks, balances, IDs, stats and pages unchanged across two reads and saves.',
)
