import { campaign } from './visit.mjs'
import { chromium, webkit } from 'playwright'
import assert from 'node:assert/strict'
const ios = !!process.env.IOS,
  b = ios
    ? await webkit.launch()
    : await chromium.launch({ executablePath: '/usr/bin/chromium', args: ['--no-sandbox'] })
try {
  const p = await b.newPage({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true })
  p.setDefaultTimeout(ios ? 24000 : 8000)
  p.on('pageerror', (e) => console.log(e))
  await p.goto('http://127.0.0.1:5185')
  const ready = () => p.waitForSelector('#loading', { state: 'hidden' })
  const tap = (s) => p.tap(s),
    shot = async (n) => {
      await p.waitForTimeout(250)
      await p.screenshot({ path: 'docs/stars/' + n + '.png' })
    }
  await ready()
  const original = await p.evaluate(() => localStorage['abyssfall.gear.v2'])
  async function open() {
    await tap('#pause')
    await p.locator('#options button').nth(3).tap()
  }
  await open()
  await shot('first')
  await tap('#newHero')
  await p.waitForFunction(() => window.game?.gear.slot === 1)
  await ready()
  assert.equal(await p.evaluate(() => game.gear.origin), 0)
  assert.equal(await p.evaluate(() => localStorage['abyssfall.gear.v2']), original)
  await shot('hall')
  await campaign(p)
  await p.waitForTimeout(700)
  await p.locator('.skill').first().tap()
  await p.waitForTimeout(420)
  await shot('battle')
  await p.evaluate(() => game.gear.gain(180))
  await open()
  await shot('start')
  await p.fill('#findStar', '熔爐')
  await shot('path')
  await tap('#invest')
  await p.reload()
  await ready()
  assert.equal(await p.evaluate(() => game.gear.path.length), 6)
  await open()
  await tap('#resetStars')
  await tap('#resetStars')
  assert.equal(await p.evaluate(() => game.gear.path.length), 0)
  await tap('#roster')
  await tap('[data-slot="0"]')
  await p.waitForFunction(() => window.game?.gear.slot === 0)
  await ready()
  await open()
  await tap('#adopt')
  // adopt mutates the origin on the outgoing page before location.reload().
  // Check both the final origin and the backup on the newly loaded page.
  await Promise.all([p.waitForEvent('framenavigated', (f) => f === p.mainFrame()), tap('#adopt')])
  await p.waitForLoadState('domcontentloaded')
  await ready()
  await p.waitForFunction(() => window.game?.gear.origin === 0)
  assert.equal(await p.evaluate(() => localStorage['abyssfall.gear.v2.before-stars']), original)
  console.log('slice ok')
} catch (e) {
  console.error('::error::' + String(e.stack).replaceAll('\n', '%0A').slice(0, 1500))
  throw e
} finally {
  await b.close()
}
