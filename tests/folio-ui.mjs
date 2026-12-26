import { campaign } from './visit.mjs'
import { chromium } from 'playwright'
import assert from 'node:assert/strict'
const browser = await chromium.launch({
  executablePath: process.env.CHROME_BIN || '/usr/bin/chromium',
  args: ['--no-sandbox'],
})
try {
  const p = await browser.newPage({
    viewport: process.env.TALL ? { width: 390, height: 844 } : { width: 844, height: 390 },
    hasTouch: true,
    isMobile: true,
  })
  const errors = []
  p.on('pageerror', (e) => errors.push(e.message))
  p.setDefaultTimeout(7000)
  await p.addInitScript(() => {
    const raf = window.requestAnimationFrame.bind(window)
    window.measure = []
    window.requestAnimationFrame = (fn) =>
      raf((t) => {
        const start = performance.now()
        fn(t)
        if (fn.name === 'reel') measure.push(performance.now() - start)
      })
  })
  await p.goto('http://127.0.0.1:5185')
  await p.waitForSelector('#loading', { state: 'hidden' })
  const tap = (k) => p.tap('[data-cmd="' + k + '"]')
  if (process.env.STARS) {
    await p.tap('#starsButton')
    await p.tap('[data-class="3"]')
    await p.tap('#newHero')
    await p.waitForFunction(() => window.game?.gear.origin === 3)
    await p.waitForSelector('#loading', { state: 'hidden' })
    await p.evaluate(async () => {
      const { route } = await import('/src/stars.ts')
      const g = game.gear
      g.gain(780)
      if (!g.allocate(route(3, [], 'tide-1-5', g.level))) throw Error('route')
    })
    for (const [width, height] of [
      [320, 568],
      [375, 667],
      [390, 844],
      [430, 932],
      [568, 320],
      [667, 320],
      [844, 390],
      [1280, 720],
      [390, 844],
    ]) {
      await p.setViewportSize({ width, height })
      await p.waitForTimeout(315)
      assert.ok(
        await p.evaluate(
          () =>
            document.querySelector('#vitals').getBoundingClientRect().right <
            document.querySelector('#tools').getBoundingClientRect().left,
        ),
        String(width),
      )
      if (width === 320 || width === 568)
        await p.screenshot({ path: (process.env.OUT || 'docs/stars') + '/hud-' + width + '.png' })
    }
  }
  // New saves only own the socketed pair. Supply a loose gem for the long press.
  await p.evaluate(async () => {
    const { gem } = await import('/src/items.ts')
    if (!game.gear.take(gem(8))) throw Error('fixture')
  })
  await campaign(p)
  await p.waitForTimeout(800)
  await p.tap('#bag')
  const item = await p.locator('[data-tile="0"]').boundingBox()
  const session = await p.context().newCDPSession(p)
  await session.send('Input.dispatchTouchEvent', {
    type: 'touchStart',
    touchPoints: [{ x: item.x + 6, y: item.y + 6, id: 1 }],
  })
  await p.waitForSelector('.float')
  await session.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
  await tap('dismiss')
  await tap('gems')
  await p.waitForTimeout(300)
  const snapshot = () =>
    p.evaluate(() =>
      JSON.stringify([
        game.combat.hero,
        game.combat.enemies.map((t) => [t.x, t.y, t.hp]),
        game.runTime,
        game.gear.builds,
        game.gear.wallet,
        localStorage,
      ]),
    )
  const initial = await snapshot()
  await p.evaluate(() => {
    const orig = Math.random
    window.rng = 0
    Math.random = () => {
      rng++
      return orig()
    }
  })
  await tap('category:book')
  const results = await p.evaluate(async () => {
    const { gemIds, effectArt } = await import('/src/codex.ts')
    const times = []
    for (const id of gemIds) {
      const start = performance.now()
      document.querySelector('[data-cmd="study:' + id + '"]').click()
      const panel = document.querySelector('.showcase')
      if (
        panel.scrollWidth > panel.clientWidth + 1 ||
        panel.scrollHeight > panel.clientHeight + 1 ||
        panel.querySelector('.art').dataset.art != effectArt(id) ||
        panel.querySelectorAll('tbody tr').length < 6
      )
        throw Error('layout ' + id)
      times.push(performance.now() - start)
      const canvas = panel.querySelector('canvas')
      const before = canvas.toDataURL()
      for (let i = 0; i < 15 && canvas.toDataURL() === before; i++) await new Promise(requestAnimationFrame)
      if (before === canvas.toDataURL()) throw Error('still ' + id)
    }
    return times.sort((a, b) => a - b)
  })
  assert.equal(results.length, 272)
  await p.fill('.finder input', '雙生')
  await tap('study:203')
  assert.match(await p.locator('.caption').textContent(), /不相容/)
  await tap('mode:0')
  await tap('mode:1')
  await p.fill('.finder input', '雷鳴')
  await tap('study:121')
  if (process.env.STARS) {
    await p.tap('[data-cmd="mode:1"]')
    assert.match(await p.locator('.showcase .info').textContent(), /潮星使/)
    await p.screenshot({ path: (process.env.OUT || 'docs/stars') + '/spell.png' })
  }
  const perf = await p.evaluate(async () => {
    measure.length = 0
    const ts = []
    for (let i = 0; i < 181; i++) ts.push(await new Promise(requestAnimationFrame))
    return [ts.length - 1, ts.at(-1) - ts[0], measure.slice().sort((a, b) => a - b)]
  })
  console.log(
    JSON.stringify({
      items: results.length,
      switchP95: results[Math.floor(results.length * 0.95)],
      elapsed: perf[1],
      fps: (1000 * perf[0]) / perf[1],
      callbacks: perf[2].length,
      callbackP95: perf[2][Math.floor(perf[2].length * 0.95)],
      max: perf[2].at(-1),
    }),
  )
  await tap('character')
  const end = await p.evaluate(() => measure.length)
  await p.waitForTimeout(350)
  assert.equal(await p.evaluate(() => measure.length), end)
  assert.equal(await snapshot(), initial)
  assert.equal(await p.evaluate(() => rng), 0)
  await tap('gems')
  await tap('close')
  const n = await p.evaluate(() => measure.length)
  await p.waitForTimeout(300)
  assert.equal(await p.evaluate(() => measure.length), n)
  assert.deepEqual(errors, [])
  console.log('Hold, 272 animations, toggles, isolation, tab and close passed')
} finally {
  await browser.close()
}
