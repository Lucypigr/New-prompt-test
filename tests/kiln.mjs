// Optional, local-only QA: two Vite checkouts, identical seeds and simulation ticks.
import { chromium } from 'playwright'
import { mkdirSync, writeFileSync } from 'node:fs'
import assert from 'node:assert/strict'
const out = process.env.OUT || '/tmp/forgeQA'
mkdirSync(out, { recursive: true })
const browser = await chromium.launch({
  executablePath: process.env.CHROME_BIN || '/usr/bin/chromium',
  args: ['--no-sandbox'],
})
try {
  for (const [width, height] of [
    [844, 390],
    [390, 844],
  ]) {
    const snapshots = []
    for (const old of [true, false]) {
      const tag = (old ? 'before' : 'after') + width
      const page = await browser.newPage({ viewport: { width, height }, isMobile: true, hasTouch: true })
      page.on('pageerror', (e) => console.error(e))
      await page.routeWebSocket('**/*', () => {})
      await page.addInitScript(() => {
        const raf = requestAnimationFrame.bind(window)
        window.requestAnimationFrame = (f) => (f.name === 'loop' ? 0 : raf(f))
        Object.defineProperty(window, 'AudioContext', { value: undefined })
      })
      await page.route('**/src/main.ts*', async (route) => {
        const response = await route.fetch()
        await route.fulfill({
          response,
          body:
            (await response.text()) +
            `
      window.lab={
        async launch(){
          await loadLand(9)
          gear.level=30
          gear.refresh()
          region=9
          let n=150
          Math.random=()=>(n=(Math.imul(n,1664525)+1013904223)>>>0)/4294967296
          start()
          display.frame(16,false)
        },
        room(i){enter(i,i===1?0:-1)},
        tick(n,movie=false){
          for(let i=0;i<n;i++){
            if(movie) {
              hero().hp=gear.stats.hp
              stickX=.62*Math.cos(clock*2)
              stickY=.6*Math.sin(clock*2)
              if(clock>2)held.set('demo',0)
            }
            update(1/60)
          }
          draw(0);hud()
          return [seed,round,hero().x,hero().y,...combat.enemies.map(e=>[e.kind,e.elite,e.x,e.y,e.mode])]
        }
      }`,
        })
      })
      await page.goto(
        old
          ? process.env.OLD_URL || 'http://127.0.0.1:5194'
          : process.env.GAME_URL || 'http://127.0.0.1:5185',
      )
      await page.waitForFunction(() => window.lab && window.game && document.querySelector('#loading').hidden)
      await page.evaluate(() => lab.launch())
      const state = []
      for (const [id, n] of [
        [1, 54],
        [3, 72],
        [8, 115],
      ]) {
        const data = await page.evaluate(
          ([id, n]) => {
            lab.room(id)
            return lab.tick(n)
          },
          [id, n],
        )
        console.log(tag, id, data.slice(0, 6), data.length - 4)
        assert.ok(data.length > 4)
        state.push(data)
        await page.screenshot({ path: out + '/' + tag + '-' + id + '.png' })
      }
      snapshots.push(state)
      if (!old && width === 844 && process.env.MOVIE) {
        for (const id of [3, 8]) {
          await page.evaluate((i) => lab.room(i), id)
          const modes = new Set()
          const frames = id === 3 ? 180 : 270
          for (let j = 0; j < frames; j++) {
            const [data, frame] = await page.evaluate(() => [
              lab.tick(2, true),
              document.querySelector('#view').toDataURL('image/webp', 0.97).split(',')[1],
            ])
            for (const e of data.slice(4)) modes.add(e[0] + ':' + e[4])
            writeFileSync(
              out + '/' + id + '-' + String(j).padStart(3, '0') + '.webp',
              Buffer.from(frame, 'base64'),
            )
          }
          console.log('Movie', id, ...modes)
        }
      }
      await page.close()
    }
    assert.deepEqual(...snapshots)
  }
} finally {
  await browser.close()
}
