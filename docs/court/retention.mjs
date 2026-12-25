// Run against two Vite servers. Collect JS wrapper counts, not GPU memory.
import { chromium } from 'playwright'
import assert from 'node:assert/strict'
const browser = await chromium.launch({ executablePath: process.env.CHROME_BIN || '/usr/bin/chromium', args: ['--no-sandbox'] })
const data = []
try {
  for (const [version, url] of [['before', process.env.OLD_URL || 'http://127.0.0.1:5194'], ['after', process.env.GAME_URL || 'http://127.0.0.1:5185']]) {
    const p = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true })
    const errors = []
    p.on('pageerror', e => errors.push(e.message))
    await p.routeWebSocket('**/*', () => {})
    await p.route('**/src/main.ts*', async r => {
      const response = await r.fetch()
      await r.fulfill({ response, body: (await response.text()) + `
        window.qa = { base, launch(i) {
          gear.depth = depth = road[i].chapter
          gear.wonStages = selected = i
          start()
        }, get index(){return stage?.index} }
      ` })
    })
    const cdp = await p.context().newCDPSession(p)
    await p.goto(url)
    const {result} = await cdp.send('Runtime.evaluate', {expression: 'HTMLImageElement.prototype'})
    for (let i = 0; i < 26; i++) {
      await p.waitForFunction(() => window.qa && window.game && document.querySelector('#loading').hidden)
      await p.evaluate(i => qa.launch(i), i)
      await p.waitForFunction(i => qa.index === i, i)
      await p.evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))))
      await cdp.send('HeapProfiler.collectGarbage')
      const heap = await cdp.send('Runtime.getHeapUsage')
      const {objects} = await cdp.send('Runtime.queryObjects', {prototypeObjectId: result.objectId})
      const refs = await cdp.send('Runtime.callFunctionOn', {
        objectId: objects.objectId, returnByValue: true,
        functionDeclaration: "function(){return this.filter(im => im.src.includes('/campaign/') && im.height === 1296).map(im => im.src.split('/').pop())}"
      })
      await cdp.send('Runtime.releaseObject', {objectId: objects.objectId})
      data.push({version, stage: i+1, jsMiB: +(heap.usedSize/1048576).toFixed(2), sheets: refs.result.value})
      await p.evaluate(() => qa.base())
    }
    assert.deepEqual(errors, [])
    await p.close()
  }
  console.log(JSON.stringify(data, null, 2))
} finally {
  await browser.close()
}
