import { build } from 'esbuild'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
const compiled = await build({
  stdin: {
    contents: ['engrave', 'inventory', 'items', 'combat', 'brews', 'forge', 'market']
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
  Combat,
  rules,
  bases,
  profile,
  generate,
  gem,
  recipes,
  engrave,
  orderKey,
  quote,
  bottle,
  infusions,
  validVial,
  stock,
  socketLimit,
} = await import(
  'data:text/javascript;base64,' + Buffer.from(compiled.outputFiles[0].contents).toString('base64')
)
class Store extends Map {
  getItem(k) {
    return this.get(k) ?? null
  }
  setItem(k, v) {
    this.set(k, v)
  }
}
let seed = 34539
Math.random = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
function setup() {
  const db = new Store(),
    g = new Inventory(db)
  g.atCamp = true
  g.depth = 5
  g.embers = 300
  g.wallet.fill(20)
  return { db, g }
}
const work = (g, v, id) => engrave(g, v, id, orderKey(g, v, id))
function material(rule) {
  for (const slot of rule.slots) {
    const base = bases[slot].find((b, i) => !rule.tag || rule.tag === profile(slot, i).tag)
    if (base) return generate(7, 0, slot, [], { code: base.code, base: base.name, rarity: 0, level: 52 })
  }
  throw Error(rule.name)
}
assert.equal(new Set(recipes.map((r) => r.id)).size, recipes.length)
for (const r of recipes.filter((r) => r.t)) {
  const { db, g } = setup()
  let v
  if (r.gear !== undefined) {
    const rule = rules[r.gear]
    v = material(rule)
    assert(g.take(v))
  } else {
    v = bottle(infusions[r.flask].slots[0], 52, 0)
    g.satchel.push(v)
  }
  const q = quote(g, v, r)
  assert.equal(q.error, '', r.id + ': ' + q.error)
  const confirm = orderKey(g, v, r.id)
  assert.equal(engrave(g, v, r.id, confirm), '', r.id)
  assert.deepEqual(v, q.next)
  assert(engrave(g, v, r.id, confirm))
  assert.equal(g.wallet[7], 20 - r.count)
  assert.equal(g.embers, 300 - q.fee)
  const restored = new Inventory(db)
  assert(!restored.failed, r.id)
  if (r.gear !== undefined) {
    const a = restored.bag.find((b) => b.id === v.id).affixes[0]
    assert(a.crafted && a.tier === r.t.tier && a.key === rules[r.gear].key)
  } else assert(validVial(v) && v.mods[0].crafted)
}
console.log(
  'Passed all',
  recipes.length,
  'plans including',
  rules.length,
  'equipment and',
  infusions.length,
  'flask families',
)
{
  const { db, g } = setup()
  assert.match(work(g, g.equipped[0], 'g26-6'), /初始/)
  const i = rules.findIndex((a) => a.key === 'chillWard'),
    v = material(rules[i])
  g.equipped[v.slot] = v
  g.refresh()
  const id = 'g' + i + '-1',
    first = 'g' + i + '-5'
  g.depth = 3
  assert.match(work(g, v, id), /未解鎖/)
  g.depth = 4
  assert.match(work(g, v, id), /未解鎖/)
  g.rubbings = 3
  g.wallet[7] = 0
  assert.match(work(g, v, id), /不足/)
  g.wallet[7] = 4
  v.level = 1
  assert.match(work(g, v, id), /物等/)
  v.level = 52
  v.locked = true
  assert.match(work(g, v, id), /保護/)
  v.locked = false
  assert.equal(work(g, v, first), '')
  assert.equal(g.stats.chillWard, 0.1)
  assert.equal(work(g, v, id), '')
  assert.equal(g.stats.chillWard, 0.31)
  assert.equal(v.affixes.length, 1)
  const c = new Combat(
    () => true,
    () => {},
    () => {},
  )
  c.hero.hp = 90
  c.stats = g.stats
  c.hurt(10, 0, true)
  assert.equal(c.hero.slow, 1.25 * (1 - 0.31))
  assert.equal(work(g, v, 'remove'), '')
  assert.equal(g.stats.chillWard, 0)
  const old = JSON.parse(db.get(key))
  delete old.road
  db.set(key, JSON.stringify(old))
  const back = new Inventory(db)
  assert.equal(back.village, 3)
  assert.equal(back.depth, 4)
  assert.deepEqual(JSON.parse(JSON.stringify(back.bag)), old.bag)
  const variants = new Set()
  for (let i = 0; i < 4; i++) {
    back.village = i
    variants.add(
      stock(back)
        .map((l) => l.item.name)
        .join('|'),
    )
  }
  assert.equal(variants.size, 4)
  const before = JSON.stringify([g.wallet, g.embers, v])
  // A different tab has replaced this snapshot.
  assert.match(work(g, v, id), /寫入失敗/)
  assert.equal(JSON.stringify([g.wallet, g.embers, v]), before)
  assert.deepEqual(JSON.parse(db.get(key)), old)
  back.atCamp = true
  back.rubbings = 3
  const part = back.equipped[v.slot]
  const snapshot = JSON.stringify([back.wallet, back.embers, part])
  let attempted = false
  db.setItem = () => {
    attempted = true
    throw Error('quota')
  }
  assert.match(work(back, part, id), /寫入失敗/)
  assert(attempted)
  assert.equal(JSON.stringify([back.wallet, back.embers, part]), snapshot)
}
{
  const { g } = setup()
  const v = generate(6, 0, 0, [], { level: 42, rarity: 1 })
  g.take(v)
  const a = v.affixes[0],
    orig = structuredClone(v.affixes)
  const fits = recipes.filter(
    (r) => r.gear !== undefined && rules[r.gear].slots.includes(0) && !rules[r.gear].tag,
  )
  const full = fits.find((r) => rules[r.gear].side === a.side && rules[r.gear].group !== a.group)
  assert.match(work(g, v, full.id), /已滿/)
  const usable = fits.filter((r) => !quote(g, v, r).error)
  assert(usable.length > 1)
  for (const r of usable.slice(0, 2)) assert.equal(work(g, v, r.id), '')
  assert.equal(work(g, v, 'remove'), '')
  assert.deepEqual(v.affixes, orig)
  v.rarity = 3
  assert.match(work(g, v, full.id), /傳奇/)
}
{
  const { db, g } = setup()
  const base = bases.flat().find((b) => b.cap === 6 && !b.unique),
    slot = bases.findIndex((l) => l.includes(base))
  const v = generate(8, 0, slot, [], { base: base.name, code: base.code, level: 52, rarity: 0 })
  assert.equal(socketLimit(v), 6)
  v.sockets = [{ type: '主', group: 0 }]
  g.take(v)
  g.wallet.fill(100)
  for (let i = 2; i <= 6; i++) {
    assert.equal(work(g, v, 'size' + i), '')
    assert.equal(v.sockets.length, i)
    assert.equal(work(g, v, 'link' + i), '')
    assert(v.sockets.every((s) => s.group === 0))
  }
  for (let j = 1; j <= 6; j++)
    for (const type of ['輔', '主', '通']) {
      assert.equal(work(g, v, 'type' + j + type), '')
      assert.equal(v.sockets[j - 1].type, type)
    }
  v.sockets[1].type = '聖'
  assert.match(work(g, v, 'size1'), /聖孔/)
  const stone = gem(0)
  stone.level = 4
  stone.xp = 23
  v.sockets[1] = { type: '主', group: 0, gem: stone }
  while (g.used < 56) assert(g.take(gem(4)))
  const cost = g.wallet[13]
  assert.match(work(g, v, 'size1'), /空格/)
  assert.equal(g.wallet[13], cost)
  g.bag.splice(g.bag.findIndex((o) => o.gem === 4), 1)
  assert.equal(work(g, v, 'size1'), '')
  const back = new Inventory(db).bag.find((o) => o.id === stone.id)
  assert.equal(back.level, 4)
  assert.equal(back.xp, 23)
}
for (let i = 0; i < 4; i++) {
  const {
    blocks,
    posts,
    bounds: [l, t, right, bottom],
  } = JSON.parse(readFileSync('src/town' + i + '.json'))
  const queue = [[312, 214]],
    visited = new Set(['312,214'])
  for (const [x, y] of queue) {
    for (const [u, v] of [
      [x - 4, y],
      [x + 4, y],
      [x, y - 4],
      [x, y + 4],
    ]) {
      if (u < l + 61 || u > right - 61 || v < t + 71 || v > bottom - 58 || visited.has(u + ',' + v)) continue
      visited.add(u + ',' + v)
      if (!blocks.some(([a, b, w, h]) => u + 6 > a && u - 6 < a + w && v + 6 > b && v - 6 < b + h))
        queue.push([u, v])
    }
  }
  for (const [x, y] of [
    ...posts,
    [-180, 207],
    [858, 207],
    [-150, 550],
    [829, 550],
    [322, -54],
    [8, 201],
    [656, 201],
    [8, 369],
    [656, 369],
  ])
    assert(
      queue.some(([u, v]) => Math.hypot(x - u, y - v) < 30),
      i + ' unreachable ' + x + ',' + y,
    )
  const baseline = [14549, 14992, 15273, 15322][i]
  console.log('Village', i + 1, 'reachable samples', queue.length, 'ratio', queue.length / baseline)
  assert(queue.length >= 2 * baseline)
}
{
  const { g, db } = setup()
  g.belt[0].charges = 29
  g.belt[1].charges = 4
  const reserve = bottle(0)
  reserve.charges = 6
  g.satchel.push(reserve)
  assert.deepEqual(g.chargeKill(true, true), [0, 0])
  g.atCamp = false
  assert(!g.restock())
  assert.deepEqual(g.chargeKill(true, true), [1, 10])
  assert.deepEqual(g.chargeKill(false, true), [0, 3])
  assert.deepEqual(
    g.belt.map((v) => v.charges),
    [30, 17],
  )
  assert.equal(reserve.charges, 6)
  g.gain(1)
  assert.deepEqual(
    new Inventory(db).belt.map((v) => v.charges),
    [30, 17],
  )
  g.atCamp = true
  db.setItem = () => {
    throw new Error('quota')
  }
  assert(!g.restock())
  assert.deepEqual(
    g.belt.map((v) => v.charges),
    [30, 17],
  )
  assert.equal(reserve.charges, 6)
}
