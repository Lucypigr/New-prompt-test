import { verifyArtwork } from './artwork.mjs'
import { webkit, devices } from 'playwright'
import assert from 'node:assert/strict'
const b = await webkit.launch()
try {
  const page = await b.newPage({
    ...devices['iPhone 13 landscape'],
    viewport: { width: 844, height: 390 },
    hasTouch: true,
    isMobile: true,
  })
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  page.setDefaultTimeout(18000)
  await page.goto(process.env.GAME_URL || 'http://localhost:5185/')
  await page.waitForSelector('#loading', { state: 'hidden' })
  // Wait for this release, including when the Pages edge still has the old index.
  for (let i = 0; i < 5 && !(await page.locator('#configure').count()); i++) {
    await page.waitForTimeout(3000)
    await page.reload()
    await page.waitForSelector('#loading', { state: 'hidden' })
  }
  const readSize = () =>
    page.evaluate(() => {
      const canvas = document.querySelector('#view'),
        v = visualViewport
      return { width: canvas.width, zoom: v.scale, offset: [v.offsetLeft, v.offsetTop] }
    })
  for (let i = 0; i < 4; i++) await page.touchscreen.tap(168, 135)
  const original = await readSize()
  assert.ok(original.width >= 1100)
  assert.equal(original.zoom, 1)
  assert.deepEqual(original.offset, [0, 0])
  await page.setViewportSize({ width: 844, height: 320 })
  await page.waitForFunction(() => document.querySelector('#view').clientHeight === 320)
  await page.waitForTimeout(200)
  assert.deepEqual(await readSize(), original)
  await page.setViewportSize({ width: 844, height: 390 })
  await page.waitForTimeout(200)
  await page.tap('#configure')
  await page.locator('.skill').nth(2).tap()
  await page.tap('[data-empty]')
  await page.waitForSelector('.skill.empty')
  await page.tap('#configure')
  await page.locator('.skill').nth(2).tap()
  await page.tap('[data-skill="2"]')
  await page.waitForSelector('.skill[title="雷擊"]')
  await page.tap('#gems')
  const cmd = (id) => page.tap('[data-cmd="' + id + '"]')
  await cmd('socket:0')
  await cmd('gem:7')
  await cmd('link')
  await cmd('close')
  await page.reload()
  await page.waitForSelector('#loading', { state: 'hidden' })
  await page.waitForSelector('.skill[title="奧術射線"]')
  await page.tap('#enter')
  await page.waitForTimeout(1100)
  await page.tap('.skill[title="奧術射線"]')
  await page.waitForFunction(() => parseFloat(document.getElementById('mana').style.width) < 100)
  await page.screenshot({ path: 'docs/evidence/webkit.png' })
  await page.tap('#dash')
  await page.tap('#pause')
  await page.locator('#options button').first().tap()
  await page.tap('#bag')
  await page.locator('#vault .geq').waitFor()
  await page.locator('#vault .grid [data-tile]').first().waitFor()
  await verifyArtwork(page, '.grid [data-tile] .art')
  assert.deepEqual(errors, [])
  console.log('WebKit mobile viewport verified gem swap, reload, cast, dodge, pause, resume and equipment UI')
} finally {
  await b.close()
}
