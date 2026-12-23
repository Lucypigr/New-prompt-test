import { campaign } from './visit.mjs'
import { chromium } from 'playwright'
import assert from 'node:assert/strict'
const browser = await chromium.launch({ executablePath: '/usr/bin/chromium', args: ['--no-sandbox'] })
try {
  const p = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true })
  const c = await p.context().newCDPSession(p)
  await p.goto('http://127.0.0.1:5185')
  await p.waitForSelector('#loading', { state: 'hidden' })
  const set = async (width, height, top, bottom, left, right) => {
    await p.setViewportSize({ width, height })
    await c.send('Emulation.setSafeAreaInsetsOverride', { insets: { top, bottom, left, right } })
    await p.waitForTimeout(350)
    const r = await p.locator('#ui').boundingBox()
    console.log(width, height, r)
    assert.ok(
      r.y >= top && r.x >= left && r.x + r.width <= width - right + 0.5 && r.y + r.height <= height - bottom + 0.5,
    )
    for (const s of ['#tools button', '#commands button', '#stick']) {
      for (const el of await p.locator(s).all()) {
        const r = await el.boundingBox()
        assert.ok(
          r.y >= top &&
            r.x >= left &&
            r.x + r.width <= width - right + 0.5 &&
            r.y + r.height <= height - bottom + 0.5,
          s,
        )
      }
    }
    await p.screenshot({ path: 'docs/turn/safe-' + width + '.png' })
    await p.tap('#bag')
    const card = await p.locator('#vault article').boundingBox()
    assert.ok(
      card.x >= left &&
        card.y >= top &&
        card.x + card.width <= width - right + 0.5 &&
        card.y + card.height <= height - bottom + 0.5,
    )
    await p.tap('[data-cmd="close"]')
  }
  await set(390, 844, 47, 34, 0, 0)
  await set(844, 390, 0, 21, 47, 47)
  await set(390, 720, 47, 34, 0, 0)
  await campaign(p)
  await p.waitForTimeout(800)
  await p.evaluate(() => window.dispatchEvent(new Event('blur')))
  await p.waitForSelector('#dialog')
  const prev = await p.evaluate(() => [game.runTime, game.combat.enemies.map((e) => [e.id, e.hp]), game.room.id])
  for (let i = 0; i < 4; i++) {
    await p.setViewportSize({ width: 844, height: 390 })
    await p.setViewportSize({ width: 390, height: 844 })
  }
  await p.waitForTimeout(300)
  assert.deepEqual(
    await p.evaluate(() => [game.runTime, game.combat.enemies.map((e) => [e.id, e.hp]), game.room.id]),
    prev,
  )
  await p.locator('#options button').first().tap()
  await p.waitForTimeout(300)
  assert.ok((await p.evaluate(() => game.runTime)) > prev[0])
  console.log('Insets, synthetic blur, rapid rotation and resume passed')
} finally {
  await browser.close()
}
