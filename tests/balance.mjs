import { build } from 'esbuild'
global.Image = class {
  async decode() {}
}
const result = await build({
  stdin: {
    contents: [
      'inventory',
      'trade',
      'forge',
      'realms',
      'rifts',
      'items',
      'market',
      'deep',
      'regalia',
      'engrave',
    ]
      .map((n) => "export * from './src/" + n + "'")
      .join(';'),
    resolveDir: process.cwd(),
  },
  bundle: true,
  format: 'esm',
  write: false,
})
const {
  generate,
  links,
  spoils,
  regions,
  stock,
  prize,
  recipes,
  Inventory,
  precious,
  rate,
  salvage,
  rng,
  waves,
  rollSeal,
  worth,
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
const report = { seed: 4729, base: [], economy: [], rifts: [], market: [], costs: [] }
const seed = () => {
  Math.random = rng(report.seed)
}
for (const [level, q] of [
  [1, 0],
  [8, 0],
  [12, 0],
  [24, 0],
  [24, 1],
  [24, 2],
]) {
  seed()
  const sockets = Array(7).fill(0),
    chain = sockets.slice(),
    rarity = [0, 0, 0, 0]
  const n = level === 24 ? 100000 : 10000
  for (let i = 0; i < n; i++) {
    const it = generate(4, q, 2, [], { base: '祈禱板甲', level })
    sockets[it.sockets.length]++
    chain[links(it)]++
    rarity[it.rarity]++
  }
  report.base.push({ level, q, n, sockets, chain, rarity })
}
for (const depth of [1, 2, 4, 8]) {
  seed()
  const g = new Inventory(new Store())
  g.depth = depth
  const total = {},
    runs = 500
  const add = (k, v = 1) => (total[k] = (total[k] || 0) + v)
  for (let t = 0; t < runs; t++) {
    const items = []
    const drop = (q, chest = false) => {
      items.push(q === 2 ? g.relic(depth) : g.roll(depth, q, chest))
      if (chest) oath(q, true)
    }
    const oath = (q, chest) => {
      const o = g.oath(depth, q, chest)
      if (o) {
        items.push(o)
        add('oaths')
      }
    }
    const coin = (elite) => {
      const id = rollSeal(elite)
      add('seals')
      add('sealPoints', worth[id + 3])
      if (id === 5) add('open')
      if (id === 6) add('join')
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
      add('clearCash', boss ? 5 : hunt ? 3 : 1)
      for (let w = 1; w <= waves(depth, id); w++) {
        const count = boss
          ? 1
          : 7 +
            Math.min(3, depth) +
            Math.floor(Math.random() * 3) +
            [1, 5, 7, 8][Math.min(3, depth - 1)] +
            (hunt && depth > 1 ? 2 : 0)
        for (let i = 0; i < count; i++) {
          const elite = !boss && ((hunt && i === 2) || (i === 0 && w === 2 && id > 0) || (w === 3 && i < 2)),
            q = boss ? 2 : elite ? 1 : 0
          add('kills')
          if (!boss && Math.random() < (elite ? 0.34 : 0.024)) coin(elite)
          if (q || Math.random() < 0.064) drop(q)
          oath(q, false)
          const sky = g.special(depth, q)
          if (sky) {
            items.push(sky)
            add('sky')
          }
        }
      }
      for (let i = 0; i < (boss ? 3 : hunt ? 2 : 1); i++) coin(boss || hunt)
      if (risk === 2) {
        drop(1, true)
        coin(true)
      }
      for (const n of spoils(depth, -1, boss, !!risk, Math.random)) add(n === 16 ? 'crystals' : 'cores')
      if (boss && prize(-1, depth)) add('named')
    }
    add('equipment', items.length)
    for (const it of items) add(['white', 'magic', 'rare', 'legend'][it.rarity])
    const safe = items.filter((o) => !precious(o)),
      { gain } = salvage(safe)
    add('recycledJoin', gain[9])
    add('bulk', safe.length)
    add('cash', gain[0])
    add(
      'bulkPoints',
      gain.reduce((n, v, i) => n + v * worth[i], 0),
    )
  }
  report.economy.push({
    depth,
    runs,
    ...Object.fromEntries(Object.entries(total).map(([k, v]) => [k, +(v / runs).toFixed(3)])),
  })
}
for (const [i, z] of regions.entries())
  for (const danger of [0, 5]) {
    seed()
    let crystal = 0,
      core = 0,
      first = 0
    for (let r = 0; r < 3000; r++)
      for (let j = 0; j < 8; j++) {
        const rewards = spoils(z.level, i, j === 7, j === 2 || j === 4, Math.random, danger, j)
        for (const n of rewards) {
          if (n === 16) crystal++
          else core++
          if (!j) first++
        }
      }
    report.rifts.push({ i, level: z.level, danger, crystal, core, first })
  }
const h = new Inventory(new Store())
for (let stage = 0; stage < 4; stage++) {
  const wares = stock(h).filter((o) => o.stage === stage)
  report.market.push({
    stage,
    max: Math.max(...wares.map((x) => x.item.sockets.length)),
    linked: Math.max(...wares.map((x) => links(x.item))),
    prices: [...new Set(wares.map((x) => x.cost))],
  })
}
for (const r of recipes.filter((r) => r.link || r.size)) report.costs.push([r.id, r.count, r.fee, r.chapter])
report.exchange = [8, 9, 16, 17, 19, 20].map((i) => [i, rate(0, i)])
console.log(JSON.stringify(report, null, 2))
