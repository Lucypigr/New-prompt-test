// Deterministic comparisons on two local Vite servers. No debug API in the build.
import { chromium } from 'playwright'
import assert from 'node:assert/strict'
import { mkdirSync, writeFileSync } from 'node:fs'
const out = process.env.OUT || '/tmp/inspection'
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
        base(true)
        gear.depth=4;gear.wonStages=25;gear.level=40;gear.refresh()
        selected=n-30
        const level=road[selected]
        if(level){depth=level.chapter;await loadLand(level.family,level.key)}
        else{region=n;await loadLand(n)}
        let r=150
        Math.random=()=>(r=(Math.imul(r,1664525)+1013904223)>>>0)/4294967296
        clock=0
        start()
        display.frame(16,false)
        return level?.name||regions[n].name
      },
      show(id){
        enter(id,id===8?-1:0)
        for(let j=0;j<(id===8?114:68);j++) update(1/60)
        draw(0);hud()
        return [seed,room.id,hero().x,hero().y,...combat.enemies.map(e=>[e.x,e.y,e.kind,e.mode,!!e.elite])]
      },
      advance(){
        for(let j=0;j<3;j++)update(1/60)
        draw(0)
        return document.querySelector('#view').toDataURL('image/webp',.92).split(',')[1]
      }
    }`,
    })
  })
  await page.goto('http://127.0.0.1:' + port)
  await page.waitForFunction(() => window.inspectRoom && document.querySelector('#loading').hidden)
  return page
}
try {
  const pages = await Promise.all([open(5194), open(5185)])
  const report = []
  for (let i = +(process.env.FROM || 0); i < +(process.env.TO || 56); i++) {
    const [name, title] = await Promise.all(pages.map((p) => p.evaluate((n) => inspectRoom.launch(n), i)))
    assert.equal(name, title)
    for (const id of [1, 8]) {
      const pair = await Promise.all(pages.map((p) => p.evaluate((n) => inspectRoom.show(n), id)))
      assert.deepEqual(pair[0], pair[1])
      assert.ok(pair[0].length > 4, name)
      report.push({ i, name, id, count: pair[0].length - 4, seed: pair[0][0] })
      await Promise.all(
        pages.map((p, j) =>
          p.screenshot({ path: out + '/' + i + '-' + id + '-' + j + '.jpg', type: 'jpeg', quality: 94 }),
        ),
      )
      if (process.env.FILM && [0, 3, 11, 14, 17, 22, 29, 30, 38, 47, 49, 55].includes(i)) {
        for (let f = 0; f < 42; f++) {
          const raw = await pages[1].evaluate(() => inspectRoom.advance())
          writeFileSync(out + '/clip-' + i + '-' + id + '-' + f + '.webp', Buffer.from(raw, 'base64'))
        }
      }
    }
    console.log(i, name)
    writeFileSync(out + '/rooms.json', JSON.stringify(report))
    assert.deepEqual(errors, [])
  }
} finally {
  await browser.close()
}
