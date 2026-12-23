import { campaign } from './visit.mjs'
import assert from 'node:assert/strict'
import { writeFileSync } from 'node:fs'
import { chromium } from 'playwright'
const browser = await chromium.launch({
  executablePath: process.env.CHROME_BIN || '/usr/bin/chromium',
  args: ['--no-sandbox'],
})
const tag = process.env.TAG || 'after'
try {
  const page = await browser.newPage({
    viewport: { width: 844, height: 390 },
    isMobile: true,
    hasTouch: true,
    deviceScaleFactor: 3,
  })
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  await page.routeWebSocket('**/*', () => {})
  await page.addInitScript(() => {
    let s = 627
    Math.random = () => (s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296
  })
  await page.goto(process.env.GAME_URL || 'http://localhost:5185/')
  await page.waitForSelector('#loading', { state: 'hidden' })
  const wait = (ms) => page.waitForTimeout(ms)
  const measure = () =>
    page.evaluate(() => {
      const c = document.querySelector('#view'),
        r = c.getBoundingClientRect(),
        v = visualViewport
      return {
        size: [c.width, c.height],
        css: [r.width, r.height],
        zoom: v.scale,
        x: v.offsetLeft,
        y: v.offsetTop,
        worldWidth: Math.round(c.width / c.getContext('2d').getTransform().a),
      }
    })
  const start = await measure()
  const session = await page.context().newCDPSession(page)
  const touch = (type, ...touchPoints) => session.send('Input.dispatchTouchEvent', { type, touchPoints })
  for (let j = 0; j < 4; j++) await page.touchscreen.tap(165, 140)
  const pt = (x, id) => ({ x, y: 82, id })
  await touch('touchStart', pt(320, 1), pt(460, 2))
  for (let i = 1; i <= 5; i++) await touch('touchMove', pt(320 - i * 35, 1), pt(460 + i * 35, 2))
  await touch('touchEnd')
  await wait(210)
  const pinch = await measure()
  await page.setViewportSize({ width: 844, height: 320 })
  await wait(240)
  const short = await measure()
  await page.setViewportSize({ width: 390, height: 844 })
  await wait(180)
  await page.setViewportSize({ width: 844, height: 390 })
  await wait(350)
  const rotated = await measure()
  await page.screenshot({ path: 'docs/display/' + tag + '.png', scale: 'css' })
  await campaign(page)
  await wait(1000)
  const f = await page.locator('.skill').first().boundingBox()
  await touch('touchStart', { x: f.x + f.width / 2, y: f.y + f.height / 2, id: 1 })
  const perf = await page.evaluate(
    () =>
      new Promise((resolve) => {
        const time = []
        let changes = 0
        const obs = new MutationObserver((l) => (changes += l.length))
        obs.observe(document.querySelector('#ui'), { subtree: true, childList: true, attributes: true })
        function capture(t) {
          time.push(t)
          if (t - time[0] < 6000) return requestAnimationFrame(capture)
          obs.disconnect()
          const ds = time
            .slice(1)
            .map((v, i) => v - time[i])
            .sort((a, b) => a - b)
          resolve({
            frames: ds.length,
            meanFPS: +((1000 * ds.length) / (t - time[0])).toFixed(1),
            p95Ms: +ds[Math.floor(ds.length * 0.95)].toFixed(1),
            over25ms: ds.filter((v) => v > 25).length,
            hudChanges: changes,
          })
        }
        requestAnimationFrame(capture)
      }),
  )
  await touch('touchEnd')
  const end = await measure()
  if (tag !== 'before') {
    await page.reload()
    await page.waitForSelector('#loading', { state: 'hidden' })
    await wait(120)
    await touch('touchStart', { x: 289, y: 196, id: 1 }, { x: 561, y: 196, id: 2 })
    await touch('touchEnd')
    await wait(150)
    assert.ok(await page.locator('#view').isVisible())
    await page.touchscreen.tap(289, 196)
    await page.locator('#vault .grow').first().waitFor({ timeout: 3000 })
  }
  const data = { start, pinch, short, rotated, end, perf, errors }
  console.log(data)
  writeFileSync('docs/display/' + tag + '.json', JSON.stringify(data, null, 2))
  assert.deepEqual(errors, [])
  if (tag !== 'before') {
    assert.equal(start.worldWidth, short.worldWidth)
    assert.equal(rotated.worldWidth, start.worldWidth)
    assert.equal(rotated.zoom, 1)
    assert.deepEqual(rotated.css, start.css)
    assert.equal(pinch.worldWidth, start.worldWidth)
    assert.equal(pinch.zoom, 1)
    assert.deepEqual([pinch.x, pinch.y], [0, 0])
    assert.ok(start.size[0] >= 1100)
  }
} finally {
  await browser.close()
}
