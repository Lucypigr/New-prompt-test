import { chromium } from 'playwright'
import { readFileSync } from 'node:fs'
import assert from 'node:assert/strict'

// Use a real campaign-play save. Only strip the optional story record for legacy migration.
const out = process.env.OUT || '/tmp/ship1'
const storage = JSON.parse(readFileSync(out + '/save25.json'))
const browser = await chromium.launch({
  executablePath: process.env.CHROME_BIN || '/usr/bin/chromium',
  args: ['--no-sandbox'],
})
try {
  for (const [width, height] of [
    [390, 844],
    [844, 390],
    [568, 320],
    [667, 320],
    [1280, 720],
  ]) {
    const p = await browser.newPage({ viewport: { width, height }, hasTouch: true, isMobile: width < 1000 })
    p.setDefaultTimeout(15000)
    const errors = []
    p.on('pageerror', (e) => errors.push(e.message))
    const shot = async (name) => p.screenshot({ path: out + '/' + name + width + '.png' })
    await p.goto(process.env.GAME_URL || 'http://127.0.0.1:5185')
    await p.waitForSelector('#title[data-book]')
    await shot('village')
    await p.tap('#title')
    await shot('entry')
    await p.tap('[data-log=accept]')
    await p.waitForSelector('#enter')
    assert(await p.locator('[data-stage="0"]').evaluate((x) => x.classList.contains('lit')))
    for (const legacy of [false, true]) {
      await p.evaluate(
        ({ storage, legacy }) => {
          localStorage.clear()
          for (const [k, v] of Object.entries(storage)) {
            if (legacy && k.endsWith('.hero.1')) {
              const slot = JSON.parse(v)
              delete slot.tale
              localStorage.setItem(k, JSON.stringify(slot))
            } else localStorage.setItem(k, v)
          }
        },
        { storage, legacy },
      )
      await p.reload()
      await p.tap('#title[data-book]')
      await p.waitForSelector('[data-log=atlas]')
      assert((await p.innerText('#logbook')).includes(legacy ? '舊航誌' : '第十三席'))
      assert.equal(await p.locator('[data-log=report]').count(), 0)
      await shot(legacy ? 'legacy' : 'final')
      await p.tap('[data-log=atlas]')
      await p.waitForSelector('#riftBack')
      if (!legacy) await shot('atlas')
    }
    assert.deepEqual(errors, [])
    await p.close()
    console.log(width, 'entry, route, ending, legacy, atlas OK')
  }
} finally {
  await browser.close()
}
