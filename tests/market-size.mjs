import { chromium } from 'playwright'
import assert from 'node:assert/strict'
const b = await chromium.launch({ executablePath: '/usr/bin/chromium', args: ['--no-sandbox'] })
try {
  const p = await b.newPage({ viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true })
  await p.goto('http://127.0.0.1:5185/')
  await p.waitForSelector('#loading', { state: 'hidden' })
  await p.touchscreen.tap(332, 170)
  await p.waitForSelector('#dealer')
  for (const [width, height] of [
    [320, 568],
    [390, 844],
    [568, 320],
    [667, 320],
    [844, 390],
    [1366, 768],
  ]) {
    await p.setViewportSize({ width, height })
    await p.waitForTimeout(420)
    await p.tap('#dealer [data-mode="0"]')
    await p.tap('#dealer [data-lot="16"]')
    await p.tap('#purchase')
    await p.waitForTimeout(100)
    const bounds = await p.evaluate(() =>
      ['#purchase', '#cancelLot', '#leaveShop', '#dealer .lots', '#dealer .details'].map((sel) => {
        const el = document.querySelector(sel)
        const r = el.getBoundingClientRect()
        return [sel, r.top, r.bottom, r.width, r.right, r.height]
      }),
    )
    for (const [sel, top, bottom, w, right, h] of bounds)
      assert.ok(
        w > 20 && h > 23 && top >= 0 && bottom <= height && right <= width,
        JSON.stringify([width, height, sel, w, h, top, bottom, right]),
      )
    if (width === 320 || width === 568 || width === 1366)
      await p.screenshot({ path: 'docs/treasury/size' + width + '.png' })
    await p.tap('#cancelLot')
    assert.equal(await p.evaluate(() => game.gear.embers), 12)
    console.log(width, height, 'OK')
  }
} finally {
  await b.close()
}
