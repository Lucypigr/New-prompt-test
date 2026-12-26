// Run from the repository root with node docs/deeps/audit.mjs
import { build } from 'esbuild'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
global.Image = class {
  async decode() {}
}
const b = await build({
  stdin: {
    contents: "export {Inventory} from './src/inventory'; export {regions} from './src/rifts'",
    resolveDir: process.cwd(),
  },
  write: false,
  bundle: true,
  format: 'esm',
})
const { Inventory, regions } = await import(
  'data:text/javascript;base64,' + Buffer.from(b.outputFiles[0].contents).toString('base64')
)
const json = (path) => JSON.parse(readFileSync(new URL(path, import.meta.url)))
const runs = [...json('retained.json'), ...json('../frontier/voyages.json').slice(30)]
assert.equal(runs.length, 100)
let seed = 135721
const random = Math.random
Math.random = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
try {
  const covered = new Set()
  const sources = new Set()
  for (const [i, row] of runs.entries()) {
    assert.equal(row.i, i)
    assert.equal(row.id, 8)
    assert.ok(row.wins && row.kills)
    const db = new Map()
    db.getItem = (k) => db.get(k) ?? null
    db.setItem = (k, v) => db.set(k, v)
    let g = new Inventory(db)
    g.save()
    g.atCamp = false
    assert(g.complete(g.expedition(i)))
    g = new Inventory(db)
    g.atCamp = true
    const m = g.atlas.charts[0]
    assert(m.zone === i && m.tier === 1 && g.consumeChart(m.id, i))
    g.atCamp = false
    assert(g.complete(g.expedition(i)))
    const next = new Inventory(db).atlas.charts[0]
    assert(next.zone !== i && next.tier === 2)
    for (let n = 0; n < 20; n++) {
      const gear = new Inventory(db)
      gear.atCamp = false
      assert(gear.campaignChart())
      sources.add(gear.atlas.charts[0].zone)
      const chart = gear.atlas.charts[0]
      gear.atCamp = true
      assert(gear.consumeChart(chart.id, chart.zone))
      gear.atCamp = false
      assert(gear.complete(gear.expedition(chart.zone)))
      const drop = gear.atlas.charts[0]
      if (drop.legend < 0) covered.add(drop.zone)
    }
  }
  assert.equal(sources.size, 100)
  assert.equal(covered.size, 100)
  console.log({
    maps: regions.length,
    campaign: sources.size,
    normalFollowups: covered.size,
    kills: runs.reduce((sum, r) => sum + r.kills, 0),
  })
} finally {
  Math.random = random
}
