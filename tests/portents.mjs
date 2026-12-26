import { build } from 'esbuild'
import assert from 'node:assert/strict'
global.Image = class {
  async decode() {}
}
const b = await build({
  stdin: {
    contents:
      "export * from './src/portents';export {Inventory} from './src/inventory';export {rng} from './src/rifts'",
    resolveDir: process.cwd(),
  },
  bundle: true,
  format: 'esm',
  write: false,
})
const { thresholds, encounter, mastery, disciplines, Inventory, rng } = await import(
  'data:text/javascript;base64,' + Buffer.from(b.outputFiles[0].contents).toString('base64')
)
const db = new Map()
db.getItem = (k) => db.get(k) ?? null
db.setItem = (k, v) => {
  if (db.full) throw Error('quota')
  db.set(k, v)
}
const old = new Inventory(db)
old.depth = 5
old.save()
const g = new Inventory(db)
assert(!g.failed)
assert.deepEqual([g.campaignWins, g.learned, g.offerings], [26, 0, 0])
assert.deepEqual(thresholds, [4, 7, 13, 19, 23])
for (let stage = 0; stage < 26; stage++) {
  assert.equal(encounter(stage, 0, stage, undefined, -1, []), thresholds.indexOf(stage))
  assert.equal(
    encounter(stage, 0, -1, { tier: 20 }, 2, [], () => 0),
    -1,
  )
}
const run = (tier, nodes) => {
  const rand = rng(121314)
  const totals = [0, 0, 0, 0, 0, 0]
  for (let k = 0; k < 20000; k++) totals[encounter(26, 31, -1, { tier }, k % 8, nodes, rand) + 1]++
  return totals
}
const plain = run(20, [])
assert(run(1, [])[0] > plain[0] + 6500)
assert(run(20, [20])[0] < plain[0] - 1200)
for (const [id, n] of thresholds.entries()) {
  const branch = disciplines[id]
  const nodes = Array.from({ length: 5 }, (_, j) => branch * 5 + j)
  assert.equal(mastery(id, nodes), 5)
  assert(run(20, nodes)[id + 1] > plain[id + 1] * 1.55)
  const cash = g.embers
  assert(g.settlePortent(id, true, 4, 1, 2))
  assert(!g.settlePortent(id, true, 4, 1, 2))
  assert.equal(g.embers, cash + 2)
  const restored = new Inventory(db)
  assert(!restored.failed)
  assert.equal(encounter(26, restored.offerings, n, undefined, -1, []), -1)
  assert.equal(restored.learned, (1 << (id + 1)) - 1)
}
const cash = g.embers,
  wallet = g.wallet.slice()
db.full = true
assert(!g.settlePortent(4, false, 16, 3, 2))
assert.deepEqual([g.embers, g.wallet], [cash, wallet])
console.log('v2, stage gates, paid flags, rollback, T1/T20, six paths', plain)
