// npm ci and Vite :5185, from repository root.
import { chromium } from 'playwright'
import { writeFileSync } from 'node:fs'
const browser = await chromium.launch({
  executablePath: process.env.CHROME_BIN || '/usr/bin/chromium',
  args: ['--no-sandbox'],
})
try {
  const p = await browser.newPage({ viewport: { width: 844, height: 390 }, isMobile: true, hasTouch: true })
  await p.goto('http://127.0.0.1:5185/')
  await p.waitForSelector('#loading', { state: 'hidden' })
  const result = await p.evaluate(async () => {
    const { actor, actorReady } = await import('/src/actors.ts')
    const { summitBases, dreams } = await import('/src/summit.ts')
    const { Inventory } = await import('/src/inventory.ts')
    const { generate, bases } = await import('/src/items.ts')
    await actorReady
    const sets = Array.from({ length: 6 }, (_, n) => {
      const set = Array(9).fill(null)
      for (const i of [n % 3, 3, 4, 5, 6]) {
        const { slot, code } = summitBases[i]
        set[slot] = generate(6, 2, slot, [], {
          level: 35,
          random: () => 0.31,
          ...(n < 3 ? { code, rarity: 2 } : { seal: dreams[i].id }),
        })
      }
      return set
    })
    const page = document.createElement('canvas')
    page.width = 8 * 96
    page.height = 6 * 96
    const ctx = page.getContext('2d', { willReadFrequently: true })
    const poses = ['idle', 'run', 'wind', 'attack', 'dash', 'hurt', 'dead', 'cast']
    let frames = 0
    for (const [row, set] of sets.entries())
      for (let i = 0; i < 8; i++) {
        const x = i * 96,
          y = row * 96
        const draw = (pose, j) => {
          ctx.clearRect(x, y, 96, 96)
          actor(ctx, -1, x + 48, y + 72, (i * Math.PI) / 4, j / 12, pose, j / 6, false, set)
        }
        for (const pose of poses)
          for (let j = 0; j < 6; j++) {
            draw(pose, j)
            const pixels = ctx.getImageData(x, y, 96, 96).data
            if (!pixels.some((v, k) => k % 4 === 3 && v)) throw Error([row, i, pose, j])
            frames++
          }
        draw('idle', 0)
      }
    const times = { old: [], summit: [] }
    const g = game.gear
    g.level = 35
    g.atCamp = true
    const swords = [bases[0][0], bases[0][12], summitBases[0], summitBases[1]].map((b) =>
      generate(6, 2, 0, [], { base: b.name, level: 35, rarity: 2, random: () => 0.31 }),
    )
    for (const v of swords) if (!g.take(v)) throw Error('bag')
    for (let j = 0; j < 164; j++) {
      const index = [0, 2, 3, 1][j % 4]
      const start = performance.now()
      if (!g.equip(swords[index])) throw Error('failed to swap')
      actor(ctx, -1, -200, -200, 0.6, j / 12, 'run', 0, false, g.equipped)
      if (j >= 4) times[index < 2 ? 'old' : 'summit'].push(performance.now() - start)
    }
    if (new Inventory(localStorage, g.slot).failed) throw Error('reload')
    return { sheet: page.toDataURL().split(',')[1], frames, times }
  })
  writeFileSync('docs/summit/directions.png', Buffer.from(result.sheet, 'base64'))
  delete result.sheet
  writeFileSync('docs/summit/swaps.json', JSON.stringify(result, null, 2))
  console.log(result.frames)
} finally {
  await browser.close()
}
