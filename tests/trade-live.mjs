import { chromium, webkit } from 'playwright'
import assert from 'node:assert/strict'
const browser = process.env.IOS
  ? await webkit.launch()
  : await chromium.launch({
      executablePath: process.env.CHROME_BIN || '/usr/bin/chromium',
      args: ['--no-sandbox'],
    })
try {
  const p = await browser.newPage({ hasTouch: true, isMobile: true, viewport: { width: 844, height: 390 } })
  p.setDefaultTimeout(11000)
  const errors = []
  p.on('pageerror', (e) => errors.push(e.message))
  const ready = async () => {
    await p.waitForSelector('#loading', { state: 'hidden' })
    await p.waitForTimeout(600)
  }

  const open = async (n) => {
    await ready()
    await p.tap('#fate')
    await p.tap('#options button:nth-child(' + n + ')')
  }
  const tap = (k) => p.tap('#tradeHall [data-job="' + k + '"]')
  const saved = () => p.evaluate(() => JSON.parse(localStorage.getItem('abyssfall.gear.v2')))
  await p.goto(process.env.GAME_URL || 'http://127.0.0.1:5185/')
  await open(6)
  const fresh = await saved()
  const pair = fresh.equipped.flatMap((it) => it?.sockets.filter((s) => s.gem) ?? [])
  assert.equal(pair.length, 2)
  assert.equal(pair[0].group, pair[1].group)
  assert.deepEqual(fresh.keys, [pair[0].gem.id, '', ''])
  assert.equal(fresh.bag.length + fresh.reserve.length, 0)
  console.log('Fresh starter: two linked gems, Q only, no catalogue')
  await p.tap('#dealer [data-lot="0"]')
  await p.tap('#purchase')
  await p.tap('#purchase')
  await p.tap('#leaveShop')
  await open(10)
  await tap('pick0')
  await p.check('#trBank')
  await tap('review')
  if (await p.locator('#trRisk').count()) await p.check('#trRisk')
  await tap('submit')
  assert.equal((await saved()).trade.version, 1)
  const bank = (await saved()).warehouse.bank
  assert.ok(bank[0] > 0)
  await tap('exit')
  await p.setViewportSize({ width: 390, height: 844 })
  await open(11)
  await p.check('#trBank')
  await tap('review')
  await tap('submit')
  await p.reload()
  await open(11)
  const s = await saved()
  assert.equal(s.trade.version, 2)
  assert.equal(s.warehouse.bank[10], bank[10] + 1)
  assert.deepEqual(errors, [])
  console.log('Trade live: market purchase, salvage, bank, rotate, exchange, reload passed')
  await p.close()
  // Exercise the published bundle with a separate, empty storage context.
  const { checkKits } = await import('./first-kit.mjs')
  await checkKits(browser, process.env.GAME_URL || 'http://127.0.0.1:5185/')
} finally {
  await browser.close()
}
