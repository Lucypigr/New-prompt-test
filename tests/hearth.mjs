// Deterministic comparisons on two local Vite servers. No debug API in the build.
import { chromium } from 'playwright'
import assert from 'node:assert/strict'
import { mkdirSync, writeFileSync } from 'node:fs'
const out = process.env.OUT || '../scratch/captures'
mkdirSync(out, { recursive: true })
const browser = await chromium.launch({
  executablePath: process.env.CHROME_BIN || '/usr/bin/chromium',
  args: ['--no-sandbox'],
})
const tall = !!process.env.TALL
const errors = []
async function open(port) {
  const page = await browser.newPage({
    viewport: tall ? { width: 390, height: 844 } : { width: 844, height: 390 },
    isMobile: true,
    hasTouch: true,
  })
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('response', (r) => {
    if (r.status() >= 400) console.log(port, r.url(), r.status())
  })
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
    window.inspectRoom={
      async launch(n){
        let r=150
        Math.random=()=>(r=(Math.imul(r,1664525)+1013904223)>>>0)/4294967296
        keys.clear();held.clear();dash=false
        const landmark=n>=10, town=landmark?n-10:n<4?n:0,role=landmark?town:n<4?n:n-4
        gear.initiate(role);identify(role);gear.depth=4;gear.village=town;gear.refresh()
        await village.prepare(town)
        base(true); clock=0
        if(landmark){
          hero().x=[791,805,746,796][town]
          hero().y=[372,528,192,525][town]
          if(!canWalk(town,hero().x,hero().y,6))throw Error('landmark')
        }else if(n>=4){region=9;await loadLand(9);start();enter(1,0)}
        display.frame(16,false)
        for(let j=0;j<(n>=4?55:8);j++)update(1/60)
        draw(0);hud()
        return [hero().x,hero().y,cameraX,cameraY,gear.origin,combat.enemies.length]
      },
      advance(f){
        if(camp){
          keys.clear()
          keys.add(f<50?'KeyA':'KeyD')
        }else{
          held.set(333,f%30<16?-1:0)
          if(f===43)dash=true
        }
        for(let j=0;j<3;j++)update(1/60)
        draw(0)
        return document.querySelector('#view').toDataURL('image/webp',.94).split(',')[1]
      }}`,
    })
  })
  await page.goto('http://127.0.0.1:' + port)
  await page.waitForFunction(() => window.inspectRoom && document.querySelector('#loading').hidden)
  return page
}
try {
  const pages = await Promise.all([open(5194), open(5185)])
  for (let n = 0; n < 14; n++) {
    const [a, b] = await Promise.all(pages.map((p) => p.evaluate((n) => inspectRoom.launch(n), n)))
    assert.deepEqual(a, b)
    console.log(n, a)
    for (const [i, p] of pages.entries()) await p.screenshot({ path: out + '/' + n + '-' + i + '.png' })
    assert.deepEqual(errors, [])
  }
  if (process.env.FILM) {
    const p = pages[1]
    for (let n = 0; n < 10; n++) {
      await p.evaluate((n) => inspectRoom.launch(n), n)
      for (let f = 0; f < (n < 4 ? 100 : 70); f++) {
        const raw = await p.evaluate((f) => inspectRoom.advance(f), f)
        writeFileSync(out + '/take-' + n + '-' + f + '.webp', Buffer.from(raw, 'base64'))
      }
      console.log('take', n)
    }
  }
} finally {
  await browser.close()
}
