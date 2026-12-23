import { chromium } from 'playwright'
import assert from 'node:assert/strict'
const b = await chromium.launch({
  executablePath: process.env.CHROME_BIN || '/usr/bin/chromium',
  args: ['--no-sandbox'],
})
try {
  const p = await b.newPage({ viewport: { width: 1280, height: 720 } })
  p.on('pageerror', console.error)
  await p.addInitScript(() => {
    let seed = 627
    Math.random = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
  })
  await p.goto('http://localhost:5185/')
  await p.waitForSelector('#loading', { state: 'hidden' })
  const snap = (name) => p.screenshot({ path: 'docs/evidence/' + name + '.png' })
  await snap('desktop-camp')
  await p.keyboard.press('Enter')
  await p.waitForTimeout(1120)
  await p.mouse.move(440, 350)
  await p.mouse.down()
  await p.waitForTimeout(450)
  await p.mouse.up()
  await p.keyboard.down('q')
  await p.waitForTimeout(710)
  await snap('desktop')
  await p.keyboard.up('q')
  await p.keyboard.press('Escape')
  assert.equal(await p.locator('#dialog h1').textContent(), '深淵靜止')
  await p.keyboard.press('Escape')
  // exercise the UI using deterministic fixture drops, separate from the campaign replay.
  await p.evaluate(() => {
    const { combat, gear, room } = window.game
    const h = combat.hero
    for (let i = 0; i < 3; i++) room.items.push({ x: h.x + 75 * (i - 1), y: h.y + 25, item: gear.roll(2, i) })
  })
  await p.waitForTimeout(110)
  await snap('loot')
  const count = await p.evaluate(() => game.gear.bag.length)
  await p.keyboard.press('f')
  await p.keyboard.press('i')
  await snap('inventory')
  assert.equal(await p.evaluate(() => window.game.gear.bag.length), count + 1)
  const id = await p.evaluate(() => game.gear.bag[0].id)
  await p.locator('[data-cmd=equip]').click()
  await p.locator('[data-cmd=close]').click()
  await p.reload()
  await p.waitForSelector('#loading', { state: 'hidden' })
  assert.equal(await p.evaluate((id) => window.game.gear.equipped.some((o) => o?.id === id), id), true)
} finally {
  await b.close()
}
