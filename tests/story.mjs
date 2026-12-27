import assert from 'node:assert/strict'
import { build } from 'esbuild'
const bundle = await build({
  stdin: {
    contents: ['campaign', 'inventory', 'tale', 'items', 'codex', 'rifts']
      .map((x) => "export * from './src/" + x + "'")
      .join(';'),
    resolveDir: process.cwd(),
  },
  bundle: true,
  write: false,
  format: 'esm',
})
const {
  road,
  Inventory,
  slotKey,
  gem,
  activeIds,
  scripts,
  forks,
  side,
  lesson,
  accept,
  remember,
  report,
  due,
  reported,
  help,
  prizes,
  response,
  expedition,
  rng,
  nextExit,
} = await import(
  'data:text/javascript;base64,' + Buffer.from(bundle.outputFiles[0].contents).toString('base64')
)
class Store extends Map {
  getItem(k) {
    return this.get(k) ?? null
  }
  setItem(k, v) {
    this.set(k, v)
  }
}

const create = (origin = 0) => {
  const db = new Store()
  assert(new Inventory(db).select(1, origin))
  return db
}
const reload = (db) => {
  const g = new Inventory(db)
  assert(!g.failed && !g.readOnly)
  g.atCamp = true
  return g
}
assert.deepEqual(
  Object.keys(scripts),
  road.map((s) => s.key),
)
assert.equal(new Set(Object.values(scripts).flat()).size, 104)
assert.deepEqual(
  road.filter(lesson).map((s) => s.index),
  [4, 7, 13, 19, 23],
)
for (const s of road.filter((s) => side[s.key])) {
  for (let n = 1; n <= 50; n++) {
    const { rooms } = expedition(s, rng(n))
    const site = side[s.key][0]
    for (let room of rooms) {
      for (let k = 0; room.site !== site; k++) {
        assert(k < rooms.length)
        room = rooms[room.exits[nextExit(rooms, room, false, false, site)]]
      }
    }
  }
}
for (let origin = 0; origin < 6; origin++) {
  const db = create(origin)
  let g = reload(db)
  assert.equal(g.jewels.length, 2)
  for (const s of road) {
    const id = s.key
    assert(!due(g))
    accept(g, s)
    remember(g, s, 'returns')
    assert(!report(g, s))
    assert(g.finishStage(s.index))
    g = reload(db)
    assert.equal(due(g), s)
    const branch = forks[id]?.[origin % 2]
    if (branch) assert(!report(g, s, 'bad'))
    if (side[id]) {
      assert(!help(g, s))
      remember(g, s, 'traces')
      assert(help(g, s))
      assert(!help(reload(db), s))
    }
    const picks = prizes(g, s)
    if (!s.index) assert.equal(picks.length, 3)
    const before = g.jewels.length
    const pick = picks.length ? origin % picks.length : -1
    const isGem = pick >= 0 && picks[pick].item().gem !== undefined
    assert(report(g, s, branch?.[0], pick))
    g = reload(db)
    assert.equal(g.jewels.length, before + Number(isGem))
    assert(reported(g, s))
    assert(!report(g, s, branch?.[0], pick))
    if (branch) assert.equal(g.tale.decisions[id], branch[0])
  }
  assert(response(g, 3).includes('T12'))
  assert.equal(g.tale.helped.length, 4)
  assert.equal(g.tale.paid.length, 26)
}
for (const count of [0, 4, 5, 16, 25, 26]) {
  const db = create(),
    g = reload(db)
  for (let i = 0; i < count; i++) assert(g.finishStage(i))
  const old = JSON.parse(db.get(slotKey(1)))
  delete old.tale
  db.set(slotKey(1), JSON.stringify(old))
  const h = reload(db)
  assert.equal(h.campaignWins, count)
  assert.equal(h.tale.legacy, count)
  assert(!due(h))
  assert.deepEqual(h.equipped, g.equipped)
  if (count < 26) {
    assert(h.finishStage(count))
    assert.equal(due(h), road[count])
  }
}
const db = create(),
  g = reload(db)
while (g.take(gem(activeIds[0]))) assert(g.bag.length <= 56)
assert(g.finishStage(0) && g.finishStage(1))
const stale = reload(db)
assert(!report(g, road[1]))
assert(!report(g, road[0], 'boat', 0))
assert.deepEqual(g.tale.decisions, {})
assert(report(g, road[0], 'medicine'))
assert(!report(stale, road[0], 'boat'))
assert.equal(due(reload(db)), road[1])
assert.equal(reload(db).tale.decisions.quay, 'medicine')
console.log(
  'story: 6 origins × 26 reports, 8 outcomes, 4 side paths, legacy saves, stale writes, full inventory OK',
)
