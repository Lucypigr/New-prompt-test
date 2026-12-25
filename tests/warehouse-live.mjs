import { priorHero } from './legacy.mjs'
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
  const open = async () => {
    await ready()
    await p.tap('#fate')
    await p.tap('#options button:nth-child(2)')
  }
  const op = (k) => p.tap('#stronghold [data-op="' + k + '"]')
  await priorHero(p)
  await p.goto(process.env.GAME_URL || 'http://127.0.0.1:5185/')
  await open()
  await op('money')
  await op('bank')
  assert.ok(await p.isDisabled('[data-op=bank]'))
  await op('buy')
  await op('confirm4')
  assert.equal(await p.locator('#whPage option').count(), 5)
  const item = p.locator('#whBag .relic').first(),
    name = await item.getAttribute('aria-label')
  await item.tap()
  await op('store')
  await p.setViewportSize({ width: 390, height: 844 })
  await p.waitForTimeout(350)
  await p.fill('#whSearch', name)
  assert.equal(await p.locator('.results .relic').count(), 1)
  await p.reload()
  await open()
  await p.selectOption('#whPage', '4')
  assert.equal(await p.getAttribute('#whGrid .relic', 'aria-label'), name)
  await p.tap('#whGrid .relic')
  await op('take')
  assert.equal(await p.locator('#whGrid .relic').count(), 0)
  await op('money')
  assert.ok(await p.isDisabled('[data-op=bank]'))
  assert.match(await p.innerText('.cash'), /可用 0/)
  assert.deepEqual(errors, [])
  console.log(
    'Warehouse live: all funds banked, page purchased from bank, deposit, rotation, search, reload, withdraw verified',
  )
} finally {
  await browser.close()
}
