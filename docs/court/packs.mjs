// Compare two Vite builds with the same room seed and player position.
// No test hooks are present in the published code.
import { chromium } from 'playwright'
import { mkdirSync, writeFileSync } from 'node:fs'
import assert from 'node:assert/strict'
const out = process.env.OUT || '/tmp/packs'
const b = await chromium.launch({
  executablePath: process.env.CHROME_BIN || '/usr/bin/chromium',
  args: ['--no-sandbox'],
})
const snapshots = []
try {
  for (const [name, url] of [
    ['before', process.env.OLD_URL || 'http://127.0.0.1:5194'],
    ['after', process.env.GAME_URL || 'http://127.0.0.1:5185'],
  ]) {
    mkdirSync(out + '/' + name, { recursive: true })
    const errors = []
    const p = await b.newPage({ viewport: { width: 844, height: 390 }, isMobile: true, hasTouch: true })
    p.on('pageerror', (e) => errors.push(e.message))
    await p.routeWebSocket('**/*', () => {})
    await p.route('**/src/main.ts*', async (r) => {
      const response = await r.fetch()
      await r.fulfill({
        response,
        body:
          (await response.text()) +
          `
     window.art={
      launch(i){
        let seed=8481+i
        Math.random=()=> (seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296
        gear.level=40; gear.refresh(); selected=i
        gear.depth=depth=road[i].chapter
        gear.wonStages=i
        hard=true
        start()
      },
      get index(){return stage?.index},
      step(t){
        held.set('demo',t % 80 < 40 ? 0 : 1)
        stickX=Math.cos(t/24)*0.70
        stickY=Math.sin(t/24)*0.60
        dash=t===52
        for(let i=0;i<4;i++)update(1/60)
        display.frame(16,false)
        draw(0)
        hud()
        const h=hero()
        return [stage.index,h.x,h.y,h.hp,combat.enemies.map(e=>[e.kind,e.x,e.y,e.elite,e.hp])]
      },render(){
        const h=hero()
        h.x=h.previousX=312
        h.y=h.previousY=114
        for(let i=0;i<62;i++)update(1/60)
        display.frame(16,false)
        draw(0)
        hud()
        return [stage.index,h.x,h.y,combat.enemies.map(e=>[e.kind,e.x,e.y,e.elite])]
      }}
    `,
      })
    })
    await p.addInitScript(() => {
      const raf = requestAnimationFrame.bind(window)
      window.requestAnimationFrame = (f) => (f.name === 'loop' ? 0 : raf(f))
      Object.defineProperty(window, 'AudioContext', { value: undefined })
    })
    await p.goto(url)
    const positions = []
    let frameIndex = 0
    for (const i of [0,7,13,25]) {
      await p.waitForFunction(() => window.art && window.game && document.querySelector('#loading').hidden)
      await p.evaluate((i) => art.launch(i), i)
      await p.waitForFunction((i) => art.index === i, i)
      const frame = await p.evaluate(() => art.render())
      assert(frame[3].some((e) => e[3]))
      positions.push(frame)
      for (let t = 0; t < 180; t += 4) {
        const state = await p.evaluate(t => art.step(t), t)
        positions.push(state)
        assert(state[3] > 0)
        await p.screenshot({path: out + '/' + name + '/' + frameIndex++ + '.jpg', quality: 96})
      }
      if (i !== 25) await p.reload()
    }
    assert.deepEqual(errors, [])
    await p.close()
    console.log(name, positions.length)
    snapshots.push(positions)
  }
  assert.deepEqual(snapshots[0], snapshots[1])
  writeFileSync(out + '/positions.json', JSON.stringify(snapshots[1]))
  console.log('180 matching combat frames, including elites')
} finally {
  await b.close()
}
