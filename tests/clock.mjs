import { chromium } from 'playwright'
import { mkdirSync } from 'node:fs'
export const out = process.env.OUT || '/tmp/expansion'
mkdirSync(out, { recursive: true })
export const browser = await chromium.launch({
  executablePath: process.env.CHROME_BIN || '/usr/bin/chromium',
  args: ['--no-sandbox'],
})
export const p = await browser.newPage({
  viewport: process.env.TALL ? { width: 390, height: 844 } : { width: 844, height: 390 },
  ...(process.env.REELS ? { recordVideo: { dir: out, size: { width: 844, height: 390 } } } : {}),
  hasTouch: true,
  isMobile: true,
})
p.setDefaultTimeout(5500)
p.on('pageerror', (e) => {
  console.error(e)
  process.exitCode = 1
})
await p.routeWebSocket('**/*', () => {})
await p.addInitScript(() => {
  const raf = window.requestAnimationFrame.bind(window),
    steps = []
  window.requestAnimationFrame = (fn) => (fn.name === 'loop' ? steps.push(fn) : raf(fn))
  let time = 1000
  window.advance = (ms = 100) => {
    while (ms > 0) {
      time += Math.min(ms, 100)
      steps.shift()(time)
      ms -= 100
    }
  }
})
export const tick = (ms = 100) => p.evaluate((t) => advance(t), ms)
export const shot = (name) => p.screenshot({ path: out + '/' + name + '.png' })
export const ready = async () => {
  await p.waitForSelector('#loading', { state: 'hidden' })
  await p.waitForFunction(() => window.game)
  await p.waitForTimeout(225)
  await tick(300)
}
export const guide = async (n) => {
  await p.tap('#fate')
  await p.tap('#options button:nth-child(' + n + ')')
}
await p.goto(process.env.GAME_URL || 'http://127.0.0.1:5185')
await ready()
