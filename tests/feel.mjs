import { campaign } from './visit.mjs'
import { chromium } from 'playwright'
import { writeFileSync } from 'node:fs'
import assert from 'node:assert/strict'
const b = await chromium.launch({
  executablePath: process.env.CHROME_BIN || '/usr/bin/chromium',
  args: ['--no-sandbox'],
})
const tag = process.env.TAG || 'after'
try {
  const p = await b.newPage({ viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true })
  const errors = []
  p.on('pageerror', (e) => errors.push(e.message))
  await p.routeWebSocket('**/*', () => {})
  await p.addInitScript(() => {
    let seed = 128
    Math.random = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
  })
  await p.goto('http://localhost:5185/')
  await p.waitForSelector('#loading', { state: 'hidden', timeout: 12000 })
  const snap = (k) => p.screenshot({ path: 'docs/director/' + tag + '-' + k + '.png' })
  const session = await p.context().newCDPSession(p)
  const touch = (type, ...touchPoints) => session.send('Input.dispatchTouchEvent', { type, touchPoints })
  const pt = async (s, id) => {
    let r = await p.locator(s).first().boundingBox()
    return { id, x: r.x + r.width / 2, y: r.y + r.height / 2 }
  }
  const a = await pt('#stick', 1),
    f = await pt('.skill', 2)
  const wait = (ms) => p.waitForTimeout(ms)
  await campaign(p)
  await p.waitForFunction(() => game.combat.enemies.length > 0)
  await p.evaluate(() => {
    window.historyCast = []
    const start = performance.now()
    const c = game.combat
    const record = () => {
      if (c.shots.some((s) => !s.enemy))
        window.historyCast.push({
          angle: c.shots.filter((s) => !s.enemy).map((s) => s.a),
          ms: performance.now() - start,
        })
      else requestAnimationFrame(record)
    }
    record()
  })
  await touch('touchStart', a, f)
  await wait(34)
  await touch('touchMove', { ...a, x: a.x + 33 }, { ...f, y: f.y - 51 })
  await wait(115)
  await touch('touchEnd')
  await wait(90)
  const result = await p.evaluate(() => ({ cast: historyCast[0], x: game.combat.hero.x }))
  console.log(result)
  await snap('flick')
  await p.tap('#dash')
  await wait(230)
  await touch('touchStart', a, { ...(await pt('.skill:nth-child(4)', 2)) })
  await touch('touchMove', { ...a, y: a.y - 30 }, { ...(await pt('.skill:nth-child(4)', 2)) })
  await wait(540)
  await snap('ice')
  await touch('touchEnd')
  await touch('touchStart', f)
  await wait(2100)
  await touch('touchEnd')
  await snap('battle')
  await p.tap('#bag')
  await snap('equipment')
  console.log('errors', errors)
  writeFileSync('docs/director/' + tag + '.json', JSON.stringify({ ...result, errors }, null, 2))
  if (tag !== 'before') {
    assert.ok(Math.abs(result.cast.angle.toSorted((a, b) => a - b)[1] + Math.PI / 2) < 0.03)
    assert.ok(result.x > 313)
    assert.deepEqual(errors, [])
  }
} finally {
  await b.close()
}
