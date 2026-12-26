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
  assert.equal(await p.locator('article').count(), 100)
  assert.equal(await p.locator('figure').count(), 400)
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
  assert.equal(await p.locator('[data-rift]').count(), 100)
  await p.tap('[data-rift="29"]')
  await p.tap('#embark')
  await p.waitForFunction(() =>
    performance.getEntriesByType('resource').some((e) => e.name.includes('/lands/rift.webp?realms=')),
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
  await p.reload()
  await p.waitForSelector('#loading', { state: 'hidden' })
  await rifts(p)
  await p.selectOption('#jumpRegion', '99')
  await p.tap('#embark')
  await p.waitForFunction(() =>
    performance.getEntriesByType('resource').some((e) => e.name.includes('/lands/deep69.webp')),
  )
  await p.waitForSelector('#loading', { state: 'hidden' })
  await p.waitForFunction(() => document.body.innerText.includes('終焉裂界'))
  assert.equal(
    await p.evaluate(
      () =>
        performance.getEntriesByType('resource').filter((e) => /lands\/deep\d+\.webp/.test(e.name)).length,
    ),
    1,
  )
  await p.goto(new URL('bestiary.html', url).href)
  await p.waitForFunction(() => document.querySelector('#status')?.textContent.includes('/ 27'))
  assert.equal(await p.locator('#area option').count(), 126)
  await p.selectOption('#area', '55')
  await p.waitForFunction(
    () =>
      document.querySelector('#name')?.textContent === '夢海盡頭' &&
      document.querySelector('#status')?.textContent.includes('/ 27'),
  )
  await p.selectOption('#motion', { label: '攻擊' })
  await p.tap('#step')
  assert.equal(await p.locator('#play').innerText(), '播放')
  const sprites = await p.locator('figure canvas').evaluateAll(
    (nodes) =>
      nodes.filter((c) =>
        c
          .getContext('2d')
          .getImageData(0, 0, 96, 96)
          .data.some((x) => x > 0),
      ).length,
  )
  assert.equal(sprites, 7)
  assert.deepEqual(errors, [])
  console.log('Atlas, lazy load and final rift touch entry verified')
} finally {
  await b.close()
}
