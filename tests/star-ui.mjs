import { chromium } from 'playwright'
import assert from 'node:assert/strict'
const b = await chromium.launch({ executablePath: '/usr/bin/chromium', args: ['--no-sandbox'] })
try {
  const p = await b.newPage({ viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true })
  p.setDefaultTimeout(6500)
  const errors = []
  p.on('pageerror', (e) => console.log(e.message) || errors.push(e.message))
  await p.goto('http://127.0.0.1:5185')
  const tap = (s) => p.tap(s),
    wait = (t) => p.waitForTimeout(t),
    shot = async (n) => {
      await wait(250)
      await p.screenshot({ path: 'docs/stars/' + n + '.png' })
    }
  await p.waitForSelector('#loading', { state: 'hidden' })
  await p.keyboard.press('t')
  for (let i = 0; i < 6; i++) {
    await tap('[data-class="' + i + '"]')
    await shot('class' + i)
  }
  await tap('#newHero')
  await p.waitForFunction(() => window.game?.gear.origin === 5)
  await p.waitForSelector('#loading', { state: 'hidden' })
  await p.evaluate(() => game.gear.gain(850))
  await p.keyboard.press('t')
  for (const [w, h] of [
    [320, 568],
    [568, 320],
    [390, 844],
    [844, 390],
    [1440, 1200],
  ]) {
    await p.setViewportSize({ width: w, height: h })
    await wait(300)
    await tap('#roster')
    await shot('hero-' + w)
    await tap('#tree')
    await p.fill('#findStar', '逆流')
    await shot('route-' + w)
    if (w === 320) await tap('#invest')
    await tap('#allStars')
    await shot('all-' + w)
    await tap('#homeStar')
    await shot('home-' + w)
  }
  await p.setViewportSize({ width: 390, height: 844 })
  await wait(350)
  const c = await p.context().newCDPSession(p),
    touch = (type, ...touchPoints) => c.send('Input.dispatchTouchEvent', { type, touchPoints })
  const before = await p.evaluate(() => game.gear.path)
  const a = { id: 1, x: 145, y: 180 },
    d = { id: 2, x: 230, y: 190 }
  await touch('touchStart', a, d)
  await touch('touchMove', { ...a, x: 85 }, { ...d, x: 309 })
  await touch('touchEnd')
  await shot('pinch')
  await touch('touchStart', a)
  await touch('touchMove', { ...a, y: 310 })
  await p.setViewportSize({ width: 844, height: 390 })
  await touch('touchEnd')
  assert.deepEqual(await p.evaluate(() => game.gear.path), before)
  await wait(350)
  await tap('#leaveStars')
  await wait(240)
  await shot('post')
  await tap('#bag')
  await tap('[data-cmd="character"]')
  await tap('[data-cmd="sheet:1"]')
  await shot('source')
  assert.deepEqual(errors, [])
} finally {
  await b.close()
}
