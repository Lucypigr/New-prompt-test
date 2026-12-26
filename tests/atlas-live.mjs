import { chromium, webkit, devices } from 'playwright'
import assert from 'node:assert/strict'
import { rifts } from './visit.mjs'
const url = process.env.GAME_URL || 'http://127.0.0.1:5185/'
const ios = process.env.IOS
const b = ios
  ? await webkit.launch()
  : await chromium.launch({
      executablePath: process.env.CHROME_BIN || '/usr/bin/chromium',
      args: ['--no-sandbox'],
    })
try {
  const p = await b.newPage({
    ...devices['iPhone 13 landscape'],
    viewport: { width: 844, height: 390 },
    hasTouch: true,
    isMobile: true,
  })
  const errors = []
  p.on('pageerror', (e) => errors.push(String(e)))
  p.setDefaultTimeout(16000)
  await p.goto(new URL('atlas.html', url).href)
  assert.equal(await p.locator('article').count(), 30)
  assert.equal(await p.locator('figure').count(), 120)
  await p.selectOption('select', 'rift')
  await p.waitForURL('**/atlas.html#rift')
  assert.equal(await p.locator('#rift h2').textContent(), '夢海盡頭')
  await p.goto(url)
  await p.waitForSelector('#loading', { state: 'hidden' })
  await p.waitForTimeout(500)
  assert.equal(
    await p.evaluate(
      () => performance.getEntriesByType('resource').filter((e) => e.name.includes('/lands/')).length,
    ),
    0,
  )
  await rifts(p)
  assert.equal(await p.locator('[data-rift]').count(), 30)
  await p.tap('[data-rift="29"]')
  await p.tap('#embark')
  await p.waitForFunction(() =>
    performance.getEntriesByType('resource').some((e) => e.name.endsWith('/lands/rift.webp')),
  )
  await p.waitForSelector('#loading', { state: 'hidden' })
  await p.waitForTimeout(1400)
  assert.ok((await p.locator('body').innerText()).includes('夢海盡頭'))
  await p.reload()
  await p.waitForSelector('#loading', { state: 'hidden' })
  await rifts(p)
  await p.tap('[data-rift="9"]')
  await p.tap('#embark')
  await p.waitForFunction(() =>
    performance.getEntriesByType('resource').some((e) => e.name.includes('/lands/kiln.webp?forge=')),
  )
  await p.waitForSelector('#loading', { state: 'hidden' })
  await p.waitForTimeout(1400)
  assert.ok((await p.locator('body').innerText()).includes('黑曜鑄脈'))
  assert.deepEqual(errors, [])
  console.log('Atlas, lazy load and final rift touch entry verified')
} finally {
  await b.close()
}
