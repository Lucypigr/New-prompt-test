import { chromium } from 'playwright'
import assert from 'node:assert/strict'
const root = process.env.GAME_URL || 'http://127.0.0.1:5185/'
const b = await chromium.launch({
  executablePath: process.env.CHROME_BIN || '/usr/bin/chromium',
  args: ['--no-sandbox'],
})
try {
  const p = await b.newPage({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true })
  const errors = []
  p.on('pageerror', (e) => errors.push(e.message))
  await p.goto(new URL('lighting.html', root).href)
  const total = await p.locator('option').count()
  assert.equal(total, 31)
  for (let i = 0; i < total; i++) {
    const pair = await p.evaluate(async (i) => {
      const picker = document.querySelector('select')
      picker.selectedIndex = i
      picker.dispatchEvent(new Event('change'))
      const imgs = [...document.images]
      await Promise.all(imgs.map((im) => im.decode()))
      return imgs.map((im) => [im.naturalWidth, im.naturalHeight])
    }, i)
    assert.deepEqual(pair[0], pair[1])
    assert.ok(pair[0][0] >= 390)
  }
  await p.locator('input').fill('74')
  assert.equal(await p.locator('figure').evaluate((el) => el.style.getPropertyValue('--split')), '74%')
  assert.ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
  await p.locator('video').evaluate((el) => {
    el.preload = 'metadata'
    el.load()
  })
  await p.waitForFunction(() => document.querySelector('video').duration > 20)
  console.log(total, 'comparisons, reel seconds', await p.locator('video').evaluate((v) => v.duration))
  await p.goto(root)
  await p.waitForSelector('#loading', { state: 'hidden' })
  await p.tap('#pause')
  await p.getByText('光影 · 自動', { exact: true }).tap()
  await p.locator('#options button').first().tap()
  await p.getByText('光影 · 原版', { exact: true }).waitFor()
  await p.reload()
  await p.waitForSelector('#loading', { state: 'hidden' })
  assert.equal(await p.evaluate(() => document.documentElement.hasAttribute('data-radiance')), false)
  await p.setViewportSize({ width: 844, height: 390 })
  await p.tap('#pause')
  await p.getByText('光影 · 原版', { exact: true }).tap()
  await p.locator('#options button').nth(3).tap()
  await p.getByText('光影 · 高', { exact: true }).waitFor()
  await p.getByText('繼續', { exact: true }).tap()
  await p.waitForSelector('#ui:not([hidden])')
  assert.deepEqual(errors, [])
  console.log('Original rollback persists, high resumed')
} finally {
  await b.close()
}
