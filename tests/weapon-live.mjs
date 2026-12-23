import { campaign } from './visit.mjs'
// Real clock, real first room. Only the test drop and initial energy are supplied.
const bow = process.env.BOW === '1'
const out = bow ? 'docs/armory7/' : 'docs/weapons/'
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
  await page.addInitScript(() => {
    let seed = 728
    Math.random = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
  })
  await page.goto('http://localhost:5185')
  await page.waitForSelector('#loading', { state: 'hidden' })
  await page.evaluate(async (bow) => {
    const { generate, baseIndex } = await import('/src/items.ts')
    let w
    do {
      w = generate(1, 0, 0, game.gear.builds)
    } while (baseIndex(w) !== (bow ? 6 : 1) || w.rarity !== 0)
    if (!game.gear.take(w)) throw Error('weapon')
  }, bow)
  await page.tap('#bag')
  for (const command of ['item:0', 'equip', 'close']) await page.tap('[data-cmd="' + command + '"]')
  await campaign(page)
  await page.waitForTimeout(970)
  const session = await page.context().newCDPSession(page)
  const rect = await page.locator('#sword').boundingBox()
  await page.evaluate(() => {
    const c = game.combat
    c.hero.mp = 0
    const update = c.update
    const log = (window.log = { frames: [], mana: [], casts: 0, peak: 0 })
    c.update = function (...args) {
      const old = this.hero.mp,
        time = this.time
      update.apply(this, args)
      if (this.accepted) log.casts++
      const gain = this.hero.mp - old - (this.time - time) * 11
      if (gain > 0.001 && this.hero.mp < 100) log.mana.push(+gain.toFixed(2))
      log.peak = Math.max(log.peak, this.shots.filter((b) => !b.enemy).length)
    }
    const sample = (t) => {
      log.frames.push(t)
      if (t - log.frames[0] < 6000) requestAnimationFrame(sample)
    }
    requestAnimationFrame(sample)
  })
  await session.send('Input.dispatchTouchEvent', {
    type: 'touchStart',
    touchPoints: [{ x: rect.x + rect.width / 2, y: rect.y + rect.height / 2 }],
  })
  await page.waitForTimeout(6180)
  await session.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
  const result = await page.evaluate(() => {
    const { frames, casts, mana, peak } = window.log
    const ms = frames.at(-1) - frames[0],
      del = frames
        .slice(1)
        .map((t, i) => t - frames[i])
        .sort((a, b) => a - b)
    return {
      browser: navigator.userAgent,
      frames: frames.length,
      ms: Math.round(ms),
      fps: +((1000 * del.length) / ms).toFixed(1),
      p95: +del[Math.floor(del.length * 0.95)].toFixed(1),
      casts,
      mana,
      peak,
      damage: game.combat.dealt,
      combo: game.combat.combo,
    }
  })
  console.log(result)
  assert.deepEqual(errors, [])
  assert.ok(
    result.mana.length > 0 &&
      result.mana.length <= result.casts &&
      result.mana.every((g) => g === (bow ? 7 : 5)) &&
      result.peak > 0 &&
      result.damage > 0 &&
      !result.combo,
  )
  writeFileSync(out + 'live.json', JSON.stringify(result, null, 2))
  await page.screenshot({ path: out + 'live.png' })
} finally {
  await browser.close()
}
