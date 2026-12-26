import { campaign, rifts } from './visit.mjs'
import { chromium, webkit } from 'playwright'
import assert from 'node:assert/strict'
const ios = process.env.IOS,
  b = ios
    ? await webkit.launch()
    : await chromium.launch({
        executablePath: process.env.CHROME_BIN || '/usr/bin/chromium',
        args: ['--no-sandbox'],
      })
try {
  const page = await b.newPage({ viewport: { width: 320, height: 568 }, isMobile: true, hasTouch: true })
  page.setDefaultTimeout(10000)
  const errors = []
  page.on('pageerror', (e) => errors.push(String(e)))
  await page.addInitScript(() => {
    const raf = requestAnimationFrame.bind(window)
    window.framesPending = []
    window.requestAnimationFrame = (fn) => (fn.name === 'loop' ? window.framesPending.push(fn) : raf(fn))
  })
  await page.goto(process.env.GAME_URL || 'http://127.0.0.1:5185/')
  await page.waitForSelector('#loading', { state: 'hidden' })
  const tap = (s) => page.tap(s),
    step = (n) =>
      page.evaluate((n) => {
        for (let j = 0; j < n; j++) {
          window.now = (window.now || 0) + 80
          window.framesPending.shift()(window.now)
        }
      }, n)
  const sea = (k) => tap('[data-sea="' + k + '"]')
  const snap = async (name) => {
    if (process.env.OUT) await page.screenshot({ path: process.env.OUT + '/' + name + '.png' })
  }
  for (const [width, height] of [
    [320, 568],
    [568, 320],
    [667, 320],
    [390, 844],
    [844, 390],
  ]) {
    await page.setViewportSize({ width, height })
    await page.waitForTimeout(420)
    await step(4)
    await rifts(page)
    await tap('[data-rift="29"]')
    await page.waitForTimeout(180)
    const view = await page.evaluate(() =>
      [...document.querySelectorAll('#riftPanel article,#riftPanel header,#riftPanel footer')].map((el) => [
        el.clientWidth,
        el.scrollWidth,
      ]),
    )
    assert.ok(
      view.every(([a, b]) => a + 2 >= b),
      JSON.stringify(view),
    )
    await page.screenshot({ path: '/tmp/rift' + width + '.png' })
    await snap('survey' + width)
    if (!process.env.BASELINE) {
      await sea('tab:1')
      await snap('library' + width)
      if (width === 844) {
        await sea('forge')
        await sea('store')
        await snap('stored')
        assert(await page.evaluate(() => game.gear.atlas.charts[0].stored))
        await page.locator('footer [data-sea="store"]').tap()
        assert(!(await page.evaluate(() => game.gear.atlas.charts[0].stored)))
      }
      for (const key of ['1', '2']) {
        await sea('tab:' + key)
        const overflow = await page.evaluate(() =>
          [
            ...document.querySelectorAll('#riftPanel,#riftPanel article,#riftPanel header,#riftPanel footer'),
          ].map((el) => el.scrollWidth - el.clientWidth),
        )
        assert.ok(
          overflow.every((x) => x < 3),
          width + ':' + key + ' ' + overflow,
        )
      }
      await sea('tab:1')
      await page.fill('.finder input', 'T8')
      assert.equal(await page.locator('.card').count(), 0)
      await page.fill('.finder input', 't1')
      await sea('lock')
      assert(await page.isDisabled('[data-sea="launch"]'))
      await page.selectOption('.finder select', '收藏')
      await sea('lock')
      assert(await page.isEnabled('[data-sea="launch"]'))
    }
    await tap('#riftBack')
    await step(2)
  }
  if (!process.env.BASELINE) {
    await rifts(page)
    await sea('tab:1')
    await sea('add')
    await sea('launch')
    await sea('launch')
    await page.waitForFunction(() => game.region === 0)
    assert.equal(await page.evaluate(() => game.gear.atlas.charts.length), 0)
    await step(520)
    await page.locator('#options button').first().tap()
    await page.waitForSelector('#riftPanel[data-tab="1"]')
    assert.equal(await page.locator('.card').count(), 0)
    await page.reload()
    await page.waitForSelector('#loading', { state: 'hidden' })
    await step(6)
    assert.equal(await page.evaluate(() => game.gear.atlas.charts.length), 0)
  }
  await rifts(page)
  await tap('[data-rift="29"]')
  await tap('#embark')
  await page.waitForFunction(() => game.region === 29)
  assert.ok(await page.evaluate(() => game.rooms.length >= 10 && game.rooms.some((r) => r.sanctum)))
  await step(405)
  assert.equal(await page.locator('#dialog h1').innerText(), '魂歸聖堂')
  const before = await page.evaluate(() => game.seed)
  await page.screenshot({ path: '/tmp/failure.png' })
  await page.locator('#options button').first().tap()
  await step(20)
  assert.notEqual(await page.evaluate(() => game.seed), before)
  assert.deepEqual(
    await page.evaluate(() => [
      game.gear.stones,
      game.gear.depth,
      game.gear.boons.length,
      game.region,
      game.combat.hero.hp > 0,
    ]),
    [0, 1, 0, 29, true],
  )
  await step(410)
  await page.locator('#options button').last().tap()
  await step(5)
  await campaign(page)
  await step(20)
  assert.deepEqual(
    await page.evaluate(() => [game.region, game.gear.stones, game.depth, game.gear.boons.length]),
    [-1, 0, 1, 0],
  )
  assert.deepEqual(errors, [])
  console.log('rift orientations, death, retry, return to campaign passed')
} finally {
  await b.close()
}
