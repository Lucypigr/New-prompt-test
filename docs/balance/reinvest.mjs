import { build } from 'esbuild'
global.Image = class {
  async decode() {}
}
const result = await build({
  stdin: {
    contents: ['inventory', 'trade', 'forge', 'realms', 'rifts', 'items', 'market', 'deep', 'regalia']
      .map((n) => "export * from './src/" + n + "'")
      .join(';'),
    resolveDir: process.cwd(),
  },
  bundle: true,
  format: 'esm',
  write: false,
})
const {
  execute,
  quote,
  order,
  links,
  spoils,
  stock,
  prize,
  Inventory,
  precious,
  rate,
  rng,
  waves,
  rollSeal,
} = await import(
  'data:text/javascript;base64,' + Buffer.from(result.outputFiles[0].contents).toString('base64')
)
class Store extends Map {
  getItem(k) {
    return this.get(k) ?? null
  }
  setItem(k, v) {
    this.set(k, v)
  }
  removeItem(k) {
    this.delete(k)
  }
}

import assert from 'node:assert/strict'
// One run = modeled six rooms + boss. Put every eligible drop in temporary storage.
for (const portion of [1, 0.5]) {
  const runs = [],
    spent = []
  for (let trial = 0; trial < 100; trial++) {
    const db = new Store(),
      g = new Inventory(db),
      depth = 4
    g.atCamp = true
    g.depth = 5
    g.level = 22
    g.embers = 0
    const transact = (req) => assert.equal(execute(g, req, quote(g, req).stamp), '')
    let plate
    for (let round = 1; round <= 25; round++) {
      Math.random = rng(105411 + trial * 1037 + round * 19)
      const items = []
      const drop = (q, chest = false) => {
        items.push(q === 2 ? g.relic(depth) : g.roll(depth, q, chest))
        if (chest) oath(q, true)
      }
      const oath = (q, chest) => {
        const o = g.oath(depth, q, chest)
        if (o) {
          items.push(o)
        }
      }
      const coin = (elite) => {
        const id = rollSeal(elite)
        g.wallet[id]++
      }
      for (const [id, risk] of [
        [0, 0],
        [1, 1],
        [2, 2],
        [4, 1],
        [6, 0],
        [7, 2],
        [8, 0],
      ]) {
        const boss = id === 8,
          hunt = risk === 1
        g.embers += boss ? 5 : hunt ? 3 : 1
        for (let w = 1; w <= waves(depth, id); w++) {
          const count = boss
            ? 1
            : 7 +
              Math.min(3, depth) +
              Math.floor(Math.random() * 3) +
              [1, 5, 7, 8][Math.min(3, depth - 1)] +
              (hunt && depth > 1 ? 2 : 0)
          for (let i = 0; i < count; i++) {
            const elite =
                !boss && ((hunt && i === 2) || (i === 0 && w === 2 && id > 0) || (w === 3 && i < 2)),
              q = boss ? 2 : elite ? 1 : 0

            if (!boss && Math.random() < (elite ? 0.34 : 0.024)) coin(elite)
            if (q || Math.random() < 0.064) drop(q)
            oath(q, false)
            const sky = g.special(depth, q)
            if (sky) {
              items.push(sky)
            }
          }
        }
        for (let i = 0; i < (boss ? 3 : hunt ? 2 : 1); i++) coin(boss || hunt)
        if (risk === 2) {
          drop(1, true)
          coin(true)
        }
        for (const n of spoils(depth, -1, boss, !!risk, Math.random)) g.wallet[n]++
        if (boss) prize(-1, depth)
      }

      const safe = items.filter((o) => !precious(o)).filter((_, i) => portion === 1 || i % 2 === 0)
      assert.ok(safe.length < 61)
      for (const o of safe) {
        o.pos = -1
        g.reserve.push(o)
      }
      if (safe.length) transact({ items: safe, bank: true })
      if (!plate) {
        const lot = stock(g).find((l) => l.stage === 3 && l.item.slot === 2 && !l.item.sky && !l.item.seal)
        if (g.funds < lot.cost) continue
        assert.equal(order(g, lot.id), '')
        plate = g.bag[0]
        assert.equal(links(plate), 4)
      }
      const costs = [17, 24].map((n, i) => Math.max(0, n - g.available(i + 8)))
      const charge = costs.reduce((t, n, i) => t + n * rate(0, 8 + i).give, 0)
      if (g.funds < charge) continue
      for (const [i, lots] of costs.entries()) if (lots) transact({ from: 0, to: 8 + i, lots, bank: true })
      for (const n of [5, 5, 6, 6]) assert.ok(g.forge(plate, n))
      assert.equal(links(plate), 6)
      assert.equal(links(new Inventory(db).bag[0]), 6)
      runs.push(round)
      spent.push(charge)
      break
    }
  }
  assert.equal(runs.length, 100)
  runs.sort((a, b) => a - b)
  console.log(
    JSON.stringify({
      portion,
      trials: runs.length,
      p10: runs[9],
      median: runs[49],
      p90: runs[89],
      meanSpent: spent.reduce((a, b) => a + b) / spent.length,
      rounds: runs,
    }),
  )
}
