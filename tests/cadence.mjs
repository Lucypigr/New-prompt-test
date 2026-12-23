import { campaign } from './visit.mjs'
// Synthetic refresh timestamps let us count distinct camera positions, not hardware FPS.
import { chromium } from 'playwright'
import assert from 'node:assert/strict'
const browser = await chromium.launch({
  executablePath: process.env.CHROME_BIN || '/usr/bin/chromium',
  args: ['--no-sandbox'],
})
try {
  const p = await browser.newPage({
    viewport: { width: 844, height: 390 },
    hasTouch: true,
    isMobile: true,
    deviceScaleFactor: 3,
  })
  await p.routeWebSocket('**/*', () => {})
  await p.addInitScript(() => {
    const raf = requestAnimationFrame.bind(window)
    window.requestAnimationFrame = (fn) => (fn.name === 'loop' ? ((window.tick = fn), 1) : raf(fn))
  })
  await p.goto('http://localhost:5185/')
  await p.waitForFunction(() => window.tick && window.game)
  await p.evaluate(() => {
    window.ms = 100
    tick(ms)
  })
  await campaign(p)
  await p.keyboard.down('d')
  const measurements = await p.evaluate(() => {
    const c = document.querySelector('#view'),
      ctx = c.getContext('2d')
    const base = ctx.drawImage
    const translations = []
    ctx.drawImage = function (source, ...args) {
      if (source === undefined) throw Error('empty frame')
      if (ctx.globalAlpha === 1 && source instanceof HTMLCanvasElement && source.dataset.actor === 'hero') {
        const m = ctx.getTransform()
        translations.push(m.e / Math.abs(m.a))
      }
      return base.call(this, source, ...args)
    }
    for (let i = 0; i < 36; i++) tick((window.ms += 1000 / 120))
    const h = game.combat.hero
    const result = {
      frames: translations.length,
      movingPositions: new Set(translations.slice(25).map((x) => x.toFixed(3))).size,
      heroX: h.x,
    }
    ctx.drawImage = base
    return result
  })
  console.log(measurements)
  assert.equal(measurements.frames, 36)
  assert.equal(measurements.movingPositions, 11)
  assert.ok(Math.abs(measurements.heroX - 343.2) < 0.01)
  const sizes = await p.evaluate(async () => {
    const { Display } = await import('/src/display.ts')
    const probe = document.createElement('canvas')
    probe.style = 'position:absolute; width:844px;height:390px;'
    document.body.appendChild(probe)
    const display = new Display(probe.getContext('2d'), true)
    const sizes = [probe.width]
    for (let n = 0; n < 90; n++) display.frame(33, true)
    sizes.push(probe.width)
    for (let n = 0; n < 540; n++) display.frame(16.7, true)
    sizes.push(probe.width)
    for (let n = 0; n < 540; n++) display.frame(16.7, true)
    sizes.push(probe.width)
    return sizes
  })
  console.log('Render width under simulated load and recovery', sizes)
  assert.ok(sizes[0] > sizes[1] && sizes[0] === sizes[2] && sizes[3] > sizes[2])
} finally {
  await browser.close()
}
