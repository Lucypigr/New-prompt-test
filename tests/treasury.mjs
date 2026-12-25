import assert from 'node:assert/strict'
import { build } from 'esbuild'
import { readFileSync } from 'node:fs'
const o = await build({
  stdin: {
    contents: ['combat', 'inventory', 'items', 'market', 'rifts', 'regalia', 'folio']
      .map((n) => "export * from './src/" + n + "'")
      .join(';'),
    resolveDir: process.cwd(),
  },
  bundle: true,
  format: 'esm',
  write: false,
})
const {
  Combat,
  Inventory,
  stock,
  order,
  makeGem,
  seals,
  additions,
  artId,
  generate,
  gem,
  calculate,
  rng,
  prize,
  key,
  examples,
  scene,
} = await import('data:text/javascript;base64,' + Buffer.from(o.outputFiles[0].contents).toString('base64'))
class Store extends Map {
  getItem(k) {
    return this.get(k) ?? null
  }
  setItem(k, v) {
    if (this.full) throw Error('quota')
    this.set(k, v)
  }
}
Math.random = rng(1221)
const unique = new Set(),
  codes = new Set()
const tracks = JSON.parse(readFileSync('public/inlay.json'))
const art = (it) => {
  const index = artId(it)
  assert.ok(!unique.has(index))
  unique.add(index)
  if (it.slot < 5) assert.equal(tracks['i' + (index - 256)].length, 1440)
}
for (const [slot, row] of additions.entries())
  for (const base of row) {
    codes.add(base.code)
    const g = new Inventory(new Store())
    g.gain(180)
    const it = generate(4, 0, slot, [], { code: base.code, rarity: 0 })
    art(it)
    assert.ok(g.take(it) && g.collect(8) && g.forge(it, 8) && g.equip(it))
    assert.equal(it.rarity, 2)
    g.verify()
  }
assert.equal(codes.size, 35)
const samples = {}
for (let zone = -4; zone < 8; zone++) {
  let count = 0
  for (let i = 0; i < 25000; i++) {
    const s = prize(zone, -zone)
    if (s) {
      assert.equal(s.zone, zone)
      count++
      samples[s.id] = (samples[s.id] || 0) + 1
    }
  }
  assert.ok(Math.abs(count / 25000 - 0.32) < 0.012, zone)
}
assert.equal(Object.keys(samples).length, 32)
console.log('300000 boss rolls', JSON.stringify(samples))
for (const s of seals) {
  const db = new Store(),
    g = new Inventory(db)
  g.gain(180)
  g.wallet[5] = 21
  g.wallet[6] = 28
  const it = generate(5, 2, s.slot, [], { seal: s.id })
  art(it)
  assert.ok(g.take(it) && g.equip(it))
  for (let i = 0; i < 6; i++) {
    g.collect(5)
    if (!g.forge(it, 5)) break
  }
  for (let i = 0; i < 6; i++) {
    g.collect(6)
    if (!g.forge(it, 6)) break
  }
  if (s.slot === 2) {
    assert.equal(it.sockets.length, 6)
    assert.equal(it.sockets.at(-1).group, 0)
  }
  if (s.slot > 4) assert.equal(it.sockets.length, 0)
  g.collect(0)
  g.forge(it, 0)
  assert.deepEqual(it.mods.at(-1), s.price)
  assert.ok(g.collect(12) && !g.forge(it, 12))
  const h = new Inventory(db)
  assert.ok(!h.failed, s.id)
  assert.deepEqual(h.stats.cores, [s.id])
  const pair = examples(0, null, h.stats, h.equipped[0])
  assert.deepEqual(pair[1].stats.cores, [s.id])
  assert.ok(scene(pair[1]))
  const tampered = JSON.parse(db.get(key))
  tampered.equipped[s.slot].seal = 'bad'
  db.set(key, JSON.stringify(tampered))
  assert.ok(new Inventory(db).readOnly)
}
assert.equal(unique.size, 67)
const db = new Store(),
  g = new Inventory(db)
const list = stock(g),
  a = list[0]
assert.ok(order(g, list.at(-1).id))
const clean = (l) => l.map(({ item, ...v }) => ({ ...v, item: { ...item, id: '' } }))
assert.deepEqual(clean(list), clean(stock(new Inventory(db))))
assert.equal(order(g, a.id), '')
const next = new Inventory(db)
assert.ok(order(next, a.id))
assert.equal(next.embers, 10)
assert.ok(order(g, a.id))
for (let i = 0; i < 4; i++) {
  const ticket = next.expedition(i)
  assert.ok(next.complete(ticket) && !next.complete(ticket))
  assert.equal(next.stage, [1, 2, 2, 3][i])
  assert.ok(order(next, a.id))
}
const top = stock(next).find((l) => l.stage === 3 && l.item.slot === 2)
assert.ok(order(next, top.id))
assert.equal(next.embers, 10)
next.embers = 42
next.save()
assert.equal(order(next, top.id), '')
assert.equal(next.bag[0].sockets.length, 4)
assert.equal(next.embers, 10)
assert.equal(new Inventory(db).stage, 3)
const funds = next.embers
db.full = true
assert.ok(makeGem(next, 0))
assert.equal(next.embers, funds)
db.full = false
const full = new Inventory(db)
while (full.used < 56) assert.ok(full.take(gem(0)))
assert.ok(makeGem(full, 0) && order(full, stock(full)[0].id))
assert.equal(full.embers, funds)
console.log(
  '35 bases, 32 legendary seals, 67 sprites, forging, reload, preview, 4 tiers, stale/duplicate/full/quota purchases OK',
)
// Exercise real combat handlers with fixed enemy formations. Keep affixes constant to isolate each rule.
function test(id, enabled) {
  const arena = new Combat(
    () => true,
    () => {},
    () => {},
    () => 0.2,
  )
  const stats = { ...calculate(1, []), crit: 0, haste: 1.5, cores: enabled ? [id] : [] }
  const step = (action = -2, dash = false) =>
    arena.update(1 / 60, { action, dash, x: 0, y: 0, aim: 0 }, stats, [{ skill: 0, supports: [] }])
  for (let i = 0; i < 4; i++) arena.spawn(0, 18 + i * 17, 0, 8)
  const [e, t] = arena.enemies,
    h = arena.hero
  h.hp = 80
  h.mp = 30
  step()
  const z = { e: 3, k: 3, s: [], used: new Set(), d: 10, r: 1 }
  function hit(data = {}) {
    Object.assign(z, data)
    arena.hit(e, z, 0, !z.basic)
  }
  switch (id) {
    case 'quake':
    case 'fault':
    case 'echo':
    case 'undertow':
    case 'streak':
    case 'squall':
      stats.crit = id === 'streak' ? 1 : 0
      hit({ k: -1, basic: 'hammer', dashed: true })
      break
    case 'wildfire':
      hit({ k: 0, e: 0 })
      break
    case 'reservoir':
    case 'anchor':
    case 'carapace':
    case 'briar':
      h.hp = 45
      arena.hurt(12, 0)
      break
    case 'thaw':
    case 'vapour':
      e.slow = 1
      hit({ k: 1, e: 1 })
      break
    case 'raincall':
      hit({ k: 8, e: 2 })
      break
    case 'sepsis':
    case 'venombank':
      e.tox = 2
      hit({ k: 4, e: 4 })
      break
    case 'mourn':
      e.curse = 1
      hit()
      break
    case 'charcoal':
      e.dot = 1
      hit()
      break
    case 'heir':
    case 'lantern':
      z.k = 6
      arena.cast(0, z)
      arena.ghosts[0].wait = 0
      step()
      break
    case 'molt':
      e.tox = 1
      hit({ e: 1 })
      break
    case 'bloodwell':
      step(0)
      break
    case 'snowdrift':
    case 'pilgrim':
      step(-2, true)
      break
    case 'weaver':
      stats.crit = 1
      arena.cds[0] = 1
      hit()
      break
    case 'shard':
      hit({ k: 0 })
      break
    case 'gravehand':
      hit({ k: 6 })
      break
    case 'relay':
    case 'conduct':
      hit({ e: 2, k: 2 })
      break
    case 'snare':
      hit({ k: 9 })
      break
    case 'piercer':
      z.k = 0
      arena.shoot(h, 0, 180, z)
      break
    case 'aftershock':
      hit()
      break
    default:
      throw Error(id)
  }
  const events = arena.events.length
  if (['quake', 'mourn', 'echo', 'squall', 'snare'].includes(id)) {
    for (let i = 0; i < 44; i++) step()
    assert.equal(arena.events.length, 0)
  }
  return [
    arena.dealt,
    h.hp,
    h.mp,
    h.vx,
    arena.inv,
    arena.dashCd,
    arena.cds[0],
    e.vx,
    e.exposed,
    e.root,
    e.curse,
    e.tox,
    e.poisonCap,
    e.dot,
    t.dot,
    arena.shots.length,
    arena.shots[0]?.pierce,
    arena.ghosts[0]?.wait,
  ]
}
for (const s of seals) {
  const a = test(s.id, false),
    b = test(s.id, true)
  assert.notDeepEqual(a, b, s.id)
  console.log(
    s.id,
    a
      .map((v, i) =>
        v === b[i]
          ? ''
          : [
              'damage',
              'hp',
              'mp',
              'vx',
              'inv',
              'dash',
              'cd',
              'knock',
              'exposed',
              'root',
              'curse',
              'tox',
              'cap',
              'burn',
              'spread',
              'shots',
              'pierce',
              'wait',
            ][i] +
            ' ' +
            (v ?? 0).toFixed(2) +
            '→' +
            (b[i] ?? 0).toFixed(2),
      )
      .filter(Boolean)
      .join(', '),
  )
}
// Full inventories keep rewards; NPC stock changes only on completion.
{
  const store = new Store(),
    g = new Inventory(store)
  while (g.used < 56) assert.ok(g.take(gem(0)))
  const original = Math.random
  Math.random = rng(129)
  let msg = ''
  for (let j = 0; j < 30 && !msg; j++) msg = g.reward(0, 1)
  Math.random = original
  assert.match(msg, /暫存/)
  const h = new Inventory(store)
  assert.ok(h.reserve[0].seal && !h.failed)
  const originalStock = clean(stock(h))
  h.expedition(0)
  assert.deepEqual(clean(stock(h)), originalStock)
  const t = h.expedition(4)
  assert.ok(h.complete(t))
  assert.notDeepEqual(clean(stock(h)), originalStock)
  const f = new Inventory(new Store())
  f.embers = 90
  f.depth = 3
  f.save()
  const mid = stock(f).filter((l) => l.item.seal && !l.item.seal.startsWith('oath-'))
  assert.equal(mid.length, 2)
  for (const l of mid) assert.equal(order(f, l.id), '')
  assert.ok(f.bag.slice(0, 2).every((o) => o.seal))
}
{
  const arena = new Combat(
    () => true,
    () => {},
    () => {},
    () => 0.5,
  )
  const stats = calculate(1, [])
  stats.cores = seals.map((s) => s.id)
  arena.training = true
  for (let j = 0; j < 5; j++) arena.spawn(0, 20 + j * 10, 0, 9)
  const tick = (action) =>
    arena.update(1 / 60, { x: 0, y: 0, action, dash: false, aim: 0 }, stats, [
      { skill: 0, supports: [0, 1, 2, 3, 5] },
    ])
  arena.hero.hp = 30
  arena.hero.mp = 100
  tick(0)
  for (let j = 0; j < 420; j++) tick(-2)
  assert.ok(arena.dealt > 0 && Number.isFinite(arena.dealt))
  assert.equal(arena.shots.length + arena.events.length, 0)
  for (let i = 0; i < 10; i++) arena.cast(0, { k: 6, e: 6, r: 1, s: [], d: 12, used: new Set() })
  assert.equal(arena.ghosts.length, 3)
}
console.log(
  'Overflow to reserve, progress stock, shop uniques, overlapping triggers settle and summon cap OK',
)
