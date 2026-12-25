import { build } from 'esbuild'
global.Image = class {
  async decode() {}
}
const result = await build({
  stdin: {
    contents: ['inventory', 'trade', 'forge', 'realms', 'rifts']
      .map((n) => "export * from './src/" + n + "'")
      .join(';'),
    resolveDir: process.cwd(),
  },
  bundle: true,
  format: 'esm',
  write: false,
})
const { Inventory, precious, rate, salvage, rng, waves, rollSeal, worth } = await import(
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
// Controlled sample of normal campaign rooms (entry, hunt pack, treasure).
// No side-event drops, boss rewards, extra furnace loot or inventory pressure.
Math.random = rng(2187)
const runs = 500
for (const depth of [1, 2, 4, 8]) {
  const g = new Inventory(new Store())
  g.depth = depth
  const total = {}
  for (let run = 0; run < runs; run++) {
    const items = [],
      seals = []
    let cash = 0,
      kills = 0
    for (const [room, risk] of [
      [0, 0],
      [1, 1],
      [2, 2],
    ]) {
      const pack = risk === 1
      for (let wave = 1; wave <= waves(depth, room); wave++) {
        const count =
          7 +
          Math.min(3, depth) +
          Math.floor(Math.random() * 3) +
          [1, 5, 7, 8][Math.min(3, depth - 1)] +
          (pack && depth > 1 ? 2 : 0)
        for (let i = 0; i < count; i++) {
          const elite = (pack && i === 2) || (i === 0 && wave === 2 && room > 0) || (wave === 3 && i < 2)
          kills++
          if (Math.random() < (elite ? 0.34 : 0.024)) seals.push(rollSeal(elite))
          if (elite || Math.random() < 0.064) items.push(g.roll(depth, elite ? 1 : 0))
        }
      }
      cash += pack ? 3 : 1
      seals.push(rollSeal(pack))
      if (pack) seals.push(rollSeal(true))
      if (risk === 2) {
        items.push(g.roll(depth, 1, true))
        seals.push(rollSeal(true))
      }
    }
    const safe = items.filter((o) => !precious(o))
    const { gain } = salvage(safe)
    const amount = {
      kills,
      drops: items.length,
      safe: safe.length,
      cash,
      materials: seals.length,
      naturalPoints: cash * 10 + seals.reduce((s, i) => s + worth[i + 3], 0),
      salvagePoints: gain.reduce((s, n, i) => s + n * worth[i], 0),
      salvageCash: gain[0],
      magicFromSalvage: Math.floor(gain[0] / rate(0, 10).give),
      linkFromSalvage: depth >= 2 ? Math.floor(gain[0] / rate(0, 9).give) : 0,
    }
    for (const [k, v] of Object.entries(amount)) total[k] = (total[k] || 0) + v
  }
  console.log(
    JSON.stringify({
      depth,
      runs,
      ...Object.fromEntries(Object.entries(total).map(([k, v]) => [k, +(v / runs).toFixed(2)])),
    }),
  )
}
