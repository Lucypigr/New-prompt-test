import { rifts } from './visit.mjs'
import { chromium } from 'playwright'
import { writeFileSync } from 'node:fs'
import assert from 'node:assert/strict'
const b = await chromium.launch({
  executablePath: process.env.CHROME_BIN || '/usr/bin/chromium',
  args: ['--no-sandbox'],
})
const samples = []
try {
  for (const look of [false, true])
    for (const [width, height] of [
      [390, 844],
      [844, 390],
    ]) {
      const p = await b.newPage({
        viewport: { width, height },
        isMobile: true,
        hasTouch: true,
        deviceScaleFactor: 2,
      })
      await p.addInitScript(() => {
        let seed = 731
        Math.random = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
        const raf = window.requestAnimationFrame.bind(window)
        window.ticks = []
        window.requestAnimationFrame = (fn) =>
          raf((t) => {
            const start = performance.now()
            fn(t)
            if (fn.name === 'loop') ticks.push([t, performance.now() - start])
          })
      })
      await p.goto('http://127.0.0.1:5185')
      await p.waitForSelector('#loading', { state: 'hidden' })
      await p.evaluate(async (paired) => {
        const { gem } = await import('/src/items.ts')
        const g = game.gear,
          it = g.equipped[0]
        for (const [i, n] of [6, 17, 220].entries()) {
          const stone = gem(n)
          if (!g.take(stone) || !g.insert(it, i, stone)) throw Error('insert')
        }
        if (!paired) {
          it.sockets[1].group = it.sockets[2].group = 1
          g.refresh()
        }
        g.verify()
      }, look)
      await rifts(p)
      await p.tap('[data-rift="1"]')
      await p.tap('#embark')
      await p.waitForFunction(() => game.combat.enemies.length > 0)
      const c = await p.context().newCDPSession(p)
      const r = await p.locator('.skill').first().boundingBox()
      await c.send('Input.dispatchTouchEvent', {
        type: 'touchStart',
        touchPoints: [{ x: r.x + r.width / 2, y: r.y + r.height / 2, id: 1 }],
      })
      const result = await p.evaluate(async () => {
        ticks.length = 0
        const C = game.combat
        const n = C.enemies.length,
          start = game.runTime
        await new Promise((resolve) => setTimeout(resolve, 4100))
        const list = ticks.slice()
        function p95(arr) {
          return +arr.sort((a, b) => a - b)[Math.floor(arr.length * 0.95)].toFixed(2)
        }
        const canvas = document.querySelector('#view')
        return {
          supports: game.gear.builds[0].supports,
          skill: game.gear.builds[0].skill,
          width: innerWidth,
          height: innerHeight,
          buffer: [canvas.width, canvas.height],
          enemies: n,
          frames: list.length,
          seconds: +(game.runTime - start).toFixed(2),
          damage: C.dealt,
          fps: +((1000 * (list.length - 1)) / (list.at(-1)[0] - list[0][0])).toFixed(1),
          intervalP95: p95(list.slice(1).map(([t], i) => t - list[i][0])),
          loopMsP95: p95(list.map((x) => x[1])),
        }
      })
      await c.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
      console.log(result)
      assert.ok(result.damage > 0 && result.seconds > 3)
      samples.push({ look, ...result })
      await p.close()
    }
  writeFileSync('docs/links/performance.json', JSON.stringify(samples, null, 2) + '\n')
} finally {
  await b.close()
}
