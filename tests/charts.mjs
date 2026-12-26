import { build } from 'esbuild'
import assert from 'node:assert/strict'
global.Image = class {
  async decode() {}
}
const bundle = await build({
  stdin: {
    contents: "export * from './src/charts';export {Inventory,key} from './src/inventory'",
    resolveDir: process.cwd(),
  },
  write: false,
  format: 'esm',
  bundle: true,
})
const { Inventory, key, validAtlas, forecast, capacity, points } = await import(
  'data:text/javascript;base64,' + Buffer.from(bundle.outputFiles[0].contents).toString('base64')
)
class Store extends Map {
  getItem(k) {
    return this.get(k) ?? null
  }
  setItem(k, v) {
    if (this.full) throw Error('quota')
    this.set(k, v)
  }
}
const db = new Store()
let g = new Inventory(db)
g.save()
const old = JSON.parse(db.get(key))
delete old.atlas
db.set(key, JSON.stringify(old))
g = new Inventory(db)
g.atCamp = true
assert(!g.failed)
assert.equal(g.atlas.charts.length, 1)
assert(!g.studyChart(0))
const stale = new Inventory(db)
stale.atCamp = true
assert(g.editChart(1, 'lock'))
assert(!stale.consumeChart(1, 0))
assert(!g.consumeChart(1, 0) && !g.editChart(1, 'discard') && !g.editChart(1, 'add'))
assert(g.editChart(1, 'lock'))
const funds = g.funds
assert(g.editChart(1, 'add'))
const first = g.atlas.charts[0].mods[0]
assert(g.editChart(1, 'wash'))
assert(!g.atlas.charts[0].mods.includes(first))
assert.equal(g.funds, funds - 5)
assert(!g.consumeChart(1, 2))
const trial = new Inventory(db)
trial.atCamp = true
db.full = true
assert(!trial.consumeChart(1, 0))
assert.deepEqual(trial.atlas, g.atlas)
db.full = false
function clear(m) {
  if (m) assert(g.consumeChart(m.id, m.zone))
  g.atCamp = false
  const t = g.expedition(m?.zone ?? 7)
  const prev = g.stones
  assert(!g.complete({ ...t }))
  assert(g.complete(t))
  assert(!g.complete(t))
  assert.equal(g.stones, prev + 1)
  assert(validAtlas(g.atlas))
  g = new Inventory(db)
  assert(!g.failed)
  g.atCamp = true
}
for (let i = 1; i <= 20; i++) {
  const m = g.atlas.charts[0]
  assert.equal(m.tier, i)
  if ([3, 6, 8].includes(i)) {
    assert.equal(m.legend, [3, 6, 8].indexOf(i))
    assert(!g.editChart(m.id, 'wash'))
  }
  const f = forecast(m, g.atlas),
    money = g.funds
  clear(m)
  assert.equal(g.funds, money + f.embers)
}
assert.equal(g.atlas.crowns.length, 5)
assert(!g.studyChart(4))
for (let i = 0; i < 5; i++) assert(g.studyChart(i))
clear()
assert.equal(g.atlas.charts[0].zone, 7)
const id = g.atlas.charts[0].id
assert(g.editChart(id, 'raise'))
assert(!g.editChart(id, 'raise'))
assert.equal(g.atlas.charts[0].tier, 20)
const count = g.atlas.charts.length
clear(g.atlas.charts[0])
assert.equal(g.atlas.charts.length, count + 1)
assert.equal(g.atlas.charts[1].zone, 7)
assert(g.studyChart(-1))
assert(points(g.atlas) >= 11)
const before = g.atlas.charts[0]
for (const i of [20, 21, 22, 23, 24]) assert(g.studyChart(i))
const safe = forecast(before, g.atlas),
  raw = forecast(before, { nodes: [] })
assert(safe.interval > raw.interval && safe.life < raw.life && safe.escorts <= raw.escorts)
while (g.atlas.charts.length < capacity) clear()
const a = structuredClone(g.atlas)
clear()
assert.deepEqual(g.atlas, a)
clear(g.atlas.charts.at(-1))
assert.equal(g.atlas.charts.length, capacity)
const c = g.atlas.charts[0]
assert(g.consumeChart(c.id, c.zone))
g.atCamp = false
const ticket = g.expedition(c.zone),
  money = g.carried,
  atlas = g.atlas,
  ledger = g.ledger
db.full = true
assert(!g.complete(ticket))
assert.deepEqual(g.carried, money)
assert.deepEqual(g.atlas, atlas)
assert.deepEqual(g.ledger, ledger)
db.full = false
const rawSave = JSON.parse(db.get(key))
rawSave.atlas.charts.push(rawSave.atlas.charts[0])
db.set(key, JSON.stringify(rawSave))
assert(new Inventory(db).readOnly)
console.log(
  'Charts: v2, stale writes, quota, tiers, crowns, crafting, survey, supply, reset, capacity and single claim passed',
)
