import { chromium } from 'playwright'
import { writeFileSync } from 'node:fs'
import assert from 'node:assert/strict'
const browser = await chromium.launch({
  executablePath: process.env.CHROME_BIN || '/usr/bin/chromium',
  args: ['--no-sandbox'],
})
try {
  const page = await browser.newPage({ viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true })
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('response', (r) => {
    if (r.status() >= 400) errors.push(r.url() + ' ' + r.status())
  })
  const url = process.env.GAME_URL || 'http://localhost:5185/'
  await page.goto(url)
  await page.waitForSelector('#loading', { state: 'hidden', timeout: 15000 })
  const tap = (s) => page.locator(s).first().tap({ timeout: 4000 })
  const cmd = (k) => tap('[data-cmd="' + k + '"]')
  await tap('#gems')
  await cmd('socket:0')
  await cmd('gem:7')
  await cmd('link')
  await cmd('close')
  await page.reload()
  await page.waitForSelector('#loading', { state: 'hidden', timeout: 15000 })
  await page.waitForSelector('.skill[title="奧術射線"]', { timeout: 5000 })
  await tap('#enter')
  await page.waitForTimeout(1050)
  await page.evaluate(() => {
    const samples = (window.samples = [])
    function collect(t) {
      samples.push(t)
      if (t - samples[0] < 6000) requestAnimationFrame(collect)
    }
    requestAnimationFrame(collect)
  })
  const session = await page.context().newCDPSession(page)
  const cast = await page.locator('.skill').first().boundingBox()
  await session.send('Input.dispatchTouchEvent', {
    type: 'touchStart',
    touchPoints: [{ x: cast.x + cast.width / 2, y: cast.y + cast.height / 2 }],
  })
  await page.waitForTimeout(1800)
  await page.screenshot({ path: 'docs/evidence/beam.png' })
  await session.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
  await page.waitForTimeout(4350)
  const metrics = await page.evaluate(() => {
    const s = window.samples
    const deltas = s
      .slice(1)
      .map((v, i) => v - s[i])
      .sort((a, b) => a - b)
    return {
      engine: navigator.userAgent,
      frames: s.length,
      elapsedMs: Math.round(s.at(-1) - s[0]),
      meanFPS: +(((s.length - 1) * 1000) / (s.at(-1) - s[0])).toFixed(1),
      p95Ms: +deltas[Math.floor(deltas.length * 0.95)].toFixed(1),
    }
  })
  console.log(metrics)
  writeFileSync('docs/evidence/frames.json', JSON.stringify(metrics, null, 2))
  await page.locator('#dialog').waitFor({ timeout: 40000 })
  assert.equal(await page.locator('#dialog h1').textContent(), '魂歸聖堂')
  await page.screenshot({ path: 'docs/evidence/defeat.png' })
  await tap('#options button')
  await page.waitForTimeout(350)
  assert.equal(await page.locator('#life').evaluate((el) => el.style.width), '100%')
  assert.deepEqual(errors, [])
  console.log('Saved gem swap, death and retry passed')
} finally {
  await browser.close()
}
