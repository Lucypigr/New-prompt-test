import { build } from 'esbuild'
import assert from 'node:assert/strict'
global.Image = class {
  async decode() {}
}
const b = await build({
  stdin: {
    contents: ['combat', 'charts', 'rifts', 'inventory', 'items', 'regalia']
      .map((x) => 'export * from "./src/' + x + '"')
      .join(';'),
    resolveDir: process.cwd(),
  },
  write: false,
  bundle: true,
  format: 'esm',
})
const {
  Combat,
  Inventory,
  regions,
  validAtlas,
  freshAtlas,
  issue,
  generate,
  gem,
  trophies,
  artId,
  key,
  rng,
} = await import('data:text/javascript;base64,' + Buffer.from(b.outputFiles[0].contents).toString('base64'))
const db = new Map()
db.getItem = (k) => db.get(k) ?? null
db.setItem = (k, v) => db.set(k, v)
let g = new Inventory(db)
g.save()
const old = JSON.parse(db.get(key))
old.atlas.best = old.atlas.best.slice(0, 30)
delete old.atlas.trail
old.atlas.charts[0].locked = true
db.set(key, JSON.stringify(old))
g = new Inventory(db)
g.atCamp = true
assert(g.atlas.charts[0].locked && !g.failed)
assert.equal(g.atlas.best.length, 100)
assert(g.editChart(1, 'store'))
assert(g.editChart(1, 'lock'))
assert(!g.consumeChart(1, 0) && !g.editChart(1, 'discard'))
g = new Inventory(db)
g.atCamp = true
assert(g.atlas.charts[0].stored)
assert(g.editChart(1, 'store'))
for (const t of trophies) {
  const it = generate(8, 2, t.slot, [], { seal: t.id, level: 25 })
  assert(g.take(it) && artId(it) > 0)
  assert(new Inventory(db).bag.some((i) => i.seal === t.id))
}
while (g.used < 56) assert(g.take(gem(0)))
const spare = generate(8, 2, trophies[0].slot, [], { seal: trophies[0].id, level: 25 })
assert(g.take(spare) && g.reserve.includes(spare))
assert(!g.take(spare) && !g.take(gem(0)))
assert(new Inventory(db).reserve.some((t) => t.id === spare.id))
for (let j = 0; j < 100; j++) {
  const a = freshAtlas()
  assert(issue(a, j, 1))
  assert(validAtlas(a))
  assert.equal(new Set(regions[j].pack).size, 3)
}
const c = new Combat(
  () => true,
  () => {},
  () => {},
  rng(19),
)
const tick = (frames, x = 0) => {
  for (let j = 0; j < frames; j++)
    c.update(1 / 60, { x, y: 0, action: -2, aim: 0, dash: false }, g.stats, g.builds)
}
function start(i, tier = 0) {
  c.region = i
  c.chartTier = tier
  c.reset(312, 194)
  c.hero.hp = g.stats.hp
  tick(1)
}
for (let f = 0; f < 10; f++) {
  const i = 30 + f * 7
  start(i)
  c.spawn(regions[i].pack[0], 302, 194, 3)
  const mob = c.enemies[0]
  c.spawn(regions[i].pack[1], 260, 194, 3)
  const ally = c.enemies[1]
  ally.hp *= 0.5
  const hp = ally.hp
  if (f === 7) c.remains.push({ x: 144, y: 140, k: regions[i].pack[1] })
  mob.tx = 312
  mob.ty = 194
  mob.set('wind', 0.01)
  tick(1)
  if (f === 0) {
    assert.equal(mob.hp, 0)
    assert(c.zones.length === 1 && c.zones[0].gas)
    tick(153)
    assert.equal(c.zones.length, 0)
  }
  if (f === 1) assert(ally.bulwark > 0)
  if (f === 2) assert(ally.hp > hp)
  if (f === 3) assert(mob.dive > 0)
  if (f === 4) assert.equal(c.zones.filter((z) => z.ice).length, 2)
  if (f === 5) assert.equal(c.zones.length, 2)
  if (f === 6) assert.equal(c.zones.length, 3)
  if (f === 7) assert(c.enemies.some((t) => t.offspring))
  if (f === 8) {
    for (let j = 0; j < 14; j++) c.ecology(mob, f)
    assert.equal(c.brood, 6)
    assert.equal(c.enemies.filter((t) => t.offspring).length, 6)
  }
  if (f === 9) {
    const shot = c.shots.find((s) => s.enemy)
    assert(shot)
    const a = shot.a
    tick(2)
    assert.notEqual(shot.a, a)
  }
}
start(30)
for (let i = 0; i < 20; i++) c.field({ kind: 3, level: 3 }, 312, 194, 36, 0.33, 1.4, true)
assert.equal(c.zones.length, 6)
const report = []
for (const tier of [14, 15, 20]) {
  for (const escape of [false, true]) {
    start(30, tier)
    c.spawn(6, 220, 194, 2 + 4 + Math.floor((tier - 8) / 4))
    const boss = c.enemies[0]
    boss.tx = 312
    boss.ty = 194
    boss.cycle = 2
    boss.patternStep = 1
    boss.set('wind', 0.01)
    tick(1)
    const impact = c.zones.find((z) => z.r === 49)
    assert.equal(!!impact, tier >= 15)
    if (!impact) continue
    assert(impact.delay >= 1.2)
    // Isolate the warned hit from the boss's regular volleys.
    c.shots = []
    boss.wait = 8
    boss.root = 5
    boss.mode = 'idle'
    c.zones = [impact]
    const before = c.hero.hp
    tick(63, Number(escape))
    assert.equal(c.hero.hp, before)
    tick(17, Number(escape))
    assert.equal(c.hero.hp > 0, escape)
    report.push({ tier, escape, power: impact.power, before, after: c.hero.hp })
  }
}
console.log('Legacy 30 map upgrade, storage, trophies, ecology and telegraphs', report)
