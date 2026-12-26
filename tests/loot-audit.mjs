import assert from 'node:assert/strict'
import { model } from './first-kit.mjs'
import { readFileSync } from 'node:fs'
const { Inventory, regions, rng, dropRarity } = model
const hero = new Inventory({
  getItem() {
    return null
  },
  setItem() {},
  removeItem() {},
})
assert(!hero.failed)
Math.random = rng(8429)
const samples = []
for (const mode of ['standard', 'cruel', 'rift0', 'rift3', 'rift5']) {
  for (const q of [0, 1, 2]) {
    const rarity = [0, 0, 0, 0],
      sockets = Array(7).fill(0)
    const ranks = mode === 'rift5' ? [1, 1, 1, 2] : mode === 'rift3' ? [1, 1, 0, 1] : [0, 0, 0, 0]
    const danger = ranks.reduce((n, v) => n + v, 0)
    let levels = 0,
      links = 0
    const n = 30000
    for (let i = 0; i < n; i++) {
      const zone = mode.startsWith('rift') ? i % regions.length : -1
      const depth = zone < 0 ? 1 + (i % 4) : regions[zone].level
      const it = hero.roll(depth, q, false, mode === 'cruel', zone, ranks)
      rarity[it.rarity]++
      levels += it.level
      sockets[it.sockets.length]++
      links += it.sockets.filter((s, i, a) => i && s.group === a[i - 1].group).length
    }
    const exact = [0, 0, 0, 0]
    for (let i = 0; i < 10000; i++) exact[dropRarity(q, (i + 0.5) / 10000, danger)]++
    assert.equal(exact[3], [90, 520, 2900][q])
    assert.equal(exact[2], [900, 2700, 5000][q] + danger * [40, 80, 100][q])
    for (const [i, count] of rarity.entries()) assert(Math.abs(count / n - exact[i] / 10000) < 0.014)
    samples.push({ mode, q, n, rarity, sockets, links, meanLevel: +(levels / n).toFixed(2) })
  }
}
const chapters = []
for (const path of process.argv.slice(2)) {
  const rows = JSON.parse(readFileSync(path))
  assert.equal(rows.length, 26)
  for (const [c, start] of [0, 5, 11, 18].entries()) {
    const part = rows.slice(start, [5, 11, 18, 26][c])
    const drops = part.flatMap((r) => r.baseDrops)
    const seconds = +part.reduce((n, r) => n + r.seconds, 0).toFixed(1)
    const rarity = [0, 0, 0, 0],
      quality = [0, 0, 0]
    for (const [q, r] of drops) {
      rarity[r]++
      quality[q]++
    }
    const hourly = (n) => Math.round((n * 3600) / seconds)
    chapters.push({
      chapter: c + 1,
      kills: part.reduce((n, r) => n + r.kills, 0),
      seconds,
      quality,
      rarity,
      perHour: hourly(drops.length),
      rarePerHour: hourly(rarity[2]),
    })
  }
}
console.log(JSON.stringify({ samples, chapters }, null, 2))
