import { build } from 'esbuild'
import assert from 'node:assert/strict'
import { writeFileSync } from 'node:fs'
const bundle = await build({
  stdin: {
    contents: ['items', 'inventory', 'furnace', 'deep', 'forge', 'engrave', 'astral']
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
  generate,
  gem,
  plans,
  fire,
  ticket,
  depths,
  chants,
  spoils,
  craft,
  calculate,
  quote,
  recipes,
  validLayers,
  weighted,
  baseIndex,
  pool,
  bases,
  slotKey,
  signature,
} = await import(
  'data:text/javascript;base64,' + Buffer.from(bundle.outputFiles[0].contents).toString('base64')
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
let seed = 198
const rng = (Math.random = () => (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296)
const setup = () => {
  const db = new Store(),
    g = new Inventory(db)
  g.atCamp = true
  g.level = 32
  g.embers = 999
  g.wallet.fill(99)
  return { db, g }
}
const use = (g, v, r) => {
  const k = ticket(g, v, r.id)
  const e = fire(g, v, r.id, k)
  assert.equal(e, '', r.title + ' ' + e)
  assert.ok(fire(g, v, r.id, k))
  g.verify()
}
function load(db, v) {
  const h = new Inventory(db)
  assert(!h.failed && !h.readOnly)
  const out = h.all().find((o) => o.id === v.id)
  assert.deepEqual(JSON.parse(JSON.stringify(v)), JSON.parse(JSON.stringify(out)))
  return h
}
const made = (slot, rarity, sky) => generate(5, 1, slot, [], { level: 33, rarity, sky })
const results = [],
  routes = []
for (const sky of [undefined, 'frozen', 'cast', 'eclipse'])
  for (let slot = 0; slot < 7; slot++) {
    const { g, db } = setup(),
      v = made(slot, sky ? 2 : 0, sky)
    assert(g.take(v))
    const pin = v.pin
    const steps = []
    for (const n of [0, 1, 2, 3, 4, 5, 7]) {
      const r = plans(g, v, n).find((o) => !o.reason)
      if (!r) continue
      const outcome = fire(g, v, r.id, ticket(g, v, r.id))
      if (outcome === '結果相同，未扣款') continue
      assert.equal(outcome, '', sky + ' ' + slot + ' ' + n + ' ' + outcome)
      steps.push(r.title)
      if (pin) assert.equal(pin, signature(v.affixes[0]))
      load(db, v)
      if (!sky && n === 1) assert(g.forge(v, 9))
    }
    routes.push({ slot, sky, steps, price: [99 - g.wallet[16], 999 - g.embers], name: v.name })
  }
for (let i = 0; i < depths.length; i++) {
  const { g, db } = setup(),
    v = generate(4, 1, 0, [], { level: 30, seal: 'oath-0' })
  assert(g.take(v))
  v.sockets = [
    { type: '主', group: 0, gem: gem(0) },
    { type: '聖', group: 0, gem: gem(500) },
  ]
  g.keys[0] = v.sockets[0].gem.id
  g.verify()
  const r = plans(g, v, 8)[0]
  Math.random = () => (depths.slice(0, i).reduce((s, d) => s + d.weight, 0) + 0.5) / 100
  use(g, v, r)
  Math.random = rng
  assert.equal(v.abyss, i)
  assert.equal(v.sockets[1].gem.gem, 500)
  const saved = load(db, v)
  assert.equal(saved.keys[0], v.sockets[0].gem.id)
  for (let n = 0; n < 18; n++) assert(!craft(v, n))
  for (let n = 0; n < 9; n++) assert(plans(g, v, n).every((o) => o.reason))
  assert(recipes.every((r) => quote(g, v, r).error))
  assert(!g.consecrate(v, 1))
  results.push({ name: depths[i].name, mods: depths[i].mods })
}
for (const [idx, r] of [...depths, ...chants].entries()) {
  const v = made(5, 0),
    a = calculate(32, [v])
  const b = calculate(32, [idx < depths.length ? { ...v, abyss: idx } : { ...v, chant: idx - depths.length }])
  for (const [k, n] of r.mods)
    if (k !== 'duet') assert(Math.abs(b[k] - a[k] - n) < 0.0001, k + ' ' + b[k] + ' ' + a[k])
}
for (let rarity = 0; rarity < 4; rarity++) {
  const { g, db } = setup(),
    v = made(5, rarity)
  assert(g.take(v))
  for (let j = 0; j < 4; j++) use(g, v, plans(g, v, 0)[0])
  assert(plans(g, v, 0)[0].reason)
  use(g, v, plans(g, v, 7)[3])
  use(g, v, plans(g, v, 8)[0])
  assert.equal(v.rarity, rarity)
  load(db, v)
}
{
  const { g, db } = setup(),
    v = made(5, 0),
    d = made(5, 2)
  assert(g.take(v) && g.take(d))
  const first = () => plans(g, v, 6)[0]
  d.locked = true
  assert(first().reason)
  d.locked = false
  d.sockets.push({ type: '通', group: 0, gem: gem(0) })
  assert(first().reason)
  d.sockets = []
  while (g.take(gem(0))) {}
  const x = first()
  assert(!x.reason)
  const note = () => JSON.stringify([g.bag, g.wallet, g.embers, g.keys])
  const k = ticket(g, v, x.id),
    prior = note()
  db.fail = true
  assert.match(fire(g, v, x.id, k), /還原/)
  assert.equal(prior, note())
  db.fail = false
  g.save()
  use(g, v, first())
  assert(!g.all().includes(d))
  assert.deepEqual(v.affixes[0], d.affixes[0])
  load(db, v)
}
{
  const { g, db } = setup(),
    v = made(2, 0)
  assert(g.take(v))
  db.fail = true
  for (const n of [0, 7, 8]) {
    const r = plans(g, v, n)[0]
    const k = ticket(g, v, r.id)
    assert.match(fire(g, v, r.id, k), /還原/)
    assert.equal(k, ticket(g, v, r.id))
    db.fail = false
    g.save()
    db.fail = true
  }
  db.fail = false
  assert(!validLayers({ ...v, abyss: -1 }))
  assert(!validLayers({ ...v, temper: 9 }))
  assert(!validLayers({ ...v, chant: null }))
  assert(!validLayers({ ...gem(0), temper: 1 }))
  const s = slotKey(0),
    raw = JSON.parse(db.get(s))
  raw.wallet = raw.wallet.slice(0, 16)
  db.set(s, JSON.stringify(raw))
  const back = new Inventory(db)
  assert.deepEqual(back.wallet, [...raw.wallet, 0, 0])
}
{
  const { g } = setup(),
    d = made(0, 2, 'eclipse'),
    v = made(0, 0)
  assert(g.take(v) && g.take(d))
  assert(plans(g, v, 6).find((r, i) => d.affixes[i].group === 'orbit').reason)
  const f = made(0, 2, 'frozen')
  assert(g.take(f))
  assert(plans(g, v, 6).find((r) => r.donor === f).reason)
  assert(plans(g, f, 4)[0].reason && plans(g, f, 5)[0].reason)
}
{
  const { g } = setup()
  const gear = g.equipped.map(() => null)
  for (const i of [0, 8, 5, 7])
    gear[i] = generate(4, 1, i === 8 ? 0 : i === 7 ? 5 : i, [], {
      level: 32,
      rarity: 0,
      base: i === 8 || i === 0 ? bases[0][0].name : undefined,
    })
  const a = calculate(32, gear)
  gear.forEach((o) => {
    if (o) o.temper = 4
  })
  gear[8].abyss = 7
  const b = calculate(32, gear)
  assert(
    Math.abs(b.duet - 0.22) < 1e-5 &&
      Math.abs(b.damage - a.damage - 0.096) < 1e-5 &&
      Math.abs(b.crit - a.crit - 0.04) < 1e-5,
  )
}
const sample = {}
for (const [label, depth, zone, boss, special] of [
  ['early', 1, -1, false, false],
  ['room', 2, -1, false, false],
  ['special', 2, -1, false, true],
  ['boss', 3, -1, true, false],
  ['rift', 4, 2, true, false],
]) {
  const counts = [0, 0]
  for (let i = 0; i < 50000; i++) for (const id of spoils(depth, zone, boss, special, rng)) counts[id - 16]++
  sample[label] = counts
}
const freq = depths.map(() => 0)
for (let i = 0; i < 100000; i++) freq[depths.indexOf(weighted(depths))]++
freq.forEach((n, i) => assert(Math.abs(n - 1000 * depths[i].weight) < 500))
const { g } = setup(),
  v = made(0, 0),
  p = plans(g, v, 1).find((r) => !r.reason && r.options.length > 1)
const focus = {}
for (let i = 0; i < 20000; i++) {
  const a = p.make().affixes[0]
  focus[a.name] = (focus[a.name] || 0) + 1
}
assert.deepEqual(sample.early, [0, 0])
for (const [key, crystals, cores] of [
  ['room', 0.35, 0],
  ['special', 0.7, 0],
  ['boss', 1, 0.24],
  ['rift', 1, 0.55],
]) {
  assert(
    Math.abs(sample[key][0] / 50000 - crystals) < 0.01 && Math.abs(sample[key][1] / 50000 - cores) < 0.01,
  )
}
const weights = p.options.map((s) => Number(s.split('權重 ')[1]))
const sum = weights.reduce((a, b) => a + b, 0)
p.options.forEach((s, i) => assert(Math.abs(focus[s.split(' ')[1]] / 20000 - weights[i] / sum) < 0.015))
{
  const { g, db } = setup(),
    v = made(0, 0)
  assert(g.take(v))
  const r = plans(g, v, 0)[0],
    key = ticket(g, v, r.id)
  g.wallet[16] = 0
  assert(fire(g, v, r.id, key))
  assert(fire(g, v, r.id, ticket(g, v, r.id)))
  g.wallet[16] = 9
  const next = ticket(g, v, r.id)
  db.set(slotKey(0), db.get(slotKey(0)) + ' ')
  assert.match(fire(g, v, r.id, next), /還原/)
  assert.equal(ticket(g, v, r.id), next)
}
console.log({ sample, freq, focus, weights: p.options })
if (process.env.REPORT)
  writeFileSync(
    process.env.REPORT,
    JSON.stringify({ results, routes, sample, freq, focus, weights: p.options }, null, 2),
  )
