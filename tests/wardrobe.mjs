import { chromium } from 'playwright'
import { readFileSync, writeFileSync } from 'node:fs'
import assert from 'node:assert/strict'
const tracks = JSON.parse(readFileSync('public/mounted.json'))
const mounts = JSON.parse(readFileSync('public/mounts.json'))
assert.equal(mounts.length, 240)
for (const row of mounts) assert.equal(row.length, 49)
const png = readFileSync('public/mounted.webp')
const dimensions = png.readUInt32LE(21)
const width = (dimensions & 16383) + 1,
  height = ((dimensions >>> 14) & 16383) + 1
for (const [k, a] of Object.entries(tracks)) {
  assert.ok([6, 30, 72, 90].includes(a.length), k)
  for (let j = 0; j < a.length; j += 6) {
    const [x, y, w, h] = a.slice(j, j + 4)
    assert.ok(w > 0 && h > 0 && x >= 0 && x + w <= width && y >= 0 && y + h <= height, k)
  }
}
const b = await chromium.launch({
  executablePath: process.env.CHROME_BIN || '/usr/bin/chromium',
  args: ['--no-sandbox'],
})
try {
  const p = await b.newPage({ viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true })
  await p.goto('http://127.0.0.1:5185/')
  await p.waitForSelector('#loading', { state: 'hidden' })
  const report = await p.evaluate(async () => {
    const { actor, actorReady } = await import('/src/actors.ts')
    const { bases, generate } = await import('/src/items.ts')
    await actorReady
    const c = document.createElement('canvas')
    c.width = c.height = 96
    const ctx = c.getContext('2d', { willReadFrequently: true })
    const set = (n) =>
      Array.from({ length: 5 }, (_, slot) =>
        n
          ? {
              slot,
              base: bases[slot][(n - 1) % bases[slot].length].name,
              code: bases[slot][(n - 1) % bases[slot].length].code,
            }
          : null,
      )
    const states = ['idle', 'run', 'wind', 'attack', 'dash', 'hurt', 'dead', 'cast']
    const render = (gear, j = 0, state = 'idle', s = 0) => {
      ctx.clearRect(0, 0, 96, 96)
      actor(
        ctx,
        -1,
        48,
        72,
        (j * Math.PI) / 4,
        (s + 0.1) / (state === 'run' ? 13 : 4),
        state,
        [0.04, 0.19, 0.34, 0.56, 0.74, 0.93][s],
        false,
        gear,
      )
    }
    const pixels = () => new Uint32Array(ctx.getImageData(0, 0, 96, 96).data.buffer)
    const variants = new Set()
    for (let i = 0; i < 243; i++) {
      const gear = set(0).map((_, k) => set(Math.floor(i / 3 ** k) % 3)[k])
      render(gear)
      variants.add(pixels().join(','))
    }
    let frames = 0
    const reach = [100, 100]
    for (let n = 0; n <= bases[0].length; n++) {
      const gear = set(n)
      for (let j = 0; j < 8; j++)
        for (const state of states)
          for (let s = 0; s < 6; s++) {
            render(gear, j, state, s)
            const data = pixels()
            if (!data.some(Boolean)) throw Error([n, j, state, s].join(':'))
            frames++
            if (state === 'attack' && s === 2 && n && n <= 2) {
              render([null, ...gear.slice(1)], j, state, s)
              const without = pixels()
              let extent = 0
              data.forEach((v, k) => {
                if (v && !without[k])
                  extent = Math.max(
                    extent,
                    ((k % 96) - 48) * Math.cos((j * Math.PI) / 4) +
                      (Math.floor(k / 96) - 57) * Math.sin((j * Math.PI) / 4),
                  )
              })
              reach[n - 1] = Math.min(reach[n - 1], extent)
            }
          }
    }
    const { identify } = await import('/src/wardrobe.ts')
    let originFrames = 0
    for (let role = 0; role < 6; role++) {
      identify(role)
      for (let n = 0; n <= bases[0].length; n++) {
        const gear = set(n)
        for (let j = 0; j < 8; j++)
          for (const state of states)
            for (let s = 0; s < 6; s++) {
              render(gear, j, state, s)
              const pix = pixels()
              if (!pix.some(Boolean) || pix.slice(0, 96).some(Boolean) || pix.slice(-96).some(Boolean))
                throw Error([role, n, j, state, s].join(':'))
              originFrames++
            }
      }
    }
    identify(-1)
    const g = game.gear
    let staff
    do {
      staff = generate(3, 2, 0, g.builds, { level: 1, base: bases[0][1].name, rarity: 3 })
    } while (staff.legend !== 0)
    if (!g.take(staff)) throw Error('fixture')
    const idx = g.bag.indexOf(staff)
    const ms = []
    for (let i = 0; i < 220; i++) {
      const t = performance.now()
      if (!g.equip(g.bag[idx])) throw Error('swap')
      render(g.equipped)
      if (i >= 20) ms.push(performance.now() - t)
    }
    ms.sort((a, b) => a - b)
    return {
      variants: variants.size,
      originFrames,
      frames,
      reach,
      swaps: ms.length,
      swapMedianMs: +ms[100].toFixed(3),
      swapP95Ms: +ms[189].toFixed(3),
    }
  })
  console.log(report)
  assert.equal(report.variants, 243)
  assert.equal(report.frames, 6912)
  assert.ok(Math.min(...report.reach) > 22)
  writeFileSync('docs/regalia/check.json', JSON.stringify(report, null, 2) + '\n')
} finally {
  await b.close()
}
