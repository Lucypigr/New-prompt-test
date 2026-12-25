import { priorHero } from './legacy.mjs'
import { campaign } from './visit.mjs'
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
  await priorHero(page)
  await page.goto(process.env.GAME_URL || 'http://localhost:5185/')
  await page.waitForSelector('#loading', { state: 'hidden' })
  // Wait for this release, including when the Pages edge still has the old index.
  for (
    let i = 0;
    i < 5 &&
    !(await page.evaluate(() =>
      performance.getEntriesByType('resource').some((e) => e.name.endsWith('/zenith.png')),
    ));
    i++
  ) {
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
  for (let i = 0; i < 4; i++) await page.touchscreen.tap(108, 135)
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
  await page.touchscreen.tap(240, 168)
  await page.locator('#counter div button').first().waitFor()
  assert.equal(await page.locator('#counter div button').count(), 30)
  await page.locator('#counter nav button').filter({ hasText: '輔助' }).tap()
  assert.equal(await page.locator('#counter div button').count(), 40)
  await page.tap('#cutStone')
  await page.locator('#lapis [data-pick]').first().waitFor()
  await page.tap('#lapis [data-back]')
  await page.waitForSelector('#lapis', { state: 'hidden' })
  await page.locator('#options button').last().tap()
  // Check the composed actor on the public build at rest without combat effects.
  await page.evaluate(() => {
    const ctx = document.querySelector('#view').getContext('2d')
    const draw = ctx.drawImage
    ctx.drawImage = function (source, ...args) {
      if (source.dataset?.actor === 'hero') window.heroFrame = source
      return draw.call(this, source, ...args)
    }
  })
  const armed = (expected) =>
    page.waitForFunction((want) => {
      if (!window.heroFrame) return false
      const data = heroFrame.getContext('2d').getImageData(0, 0, 96, 96).data
      let edge = 0,
        opaque = 0
      for (let i = 0; i < data.length; i += 4) {
        if (data[i + 3]) opaque++
        if ((i / 4) % 96 > 60 && data[i] === 114 && data[i + 1] === 250 && data[i + 2] === 245) edge++
      }
      return opaque > 200 && edge > 2 === want
    }, expected)
  await armed(true)
  const slot = (k) => page.tap('[data-cmd="' + k + '"]')
  await page.tap('#bag')
  await slot('vials')
  await page.waitForSelector('#phials[open]')
  assert.equal(await page.locator('#phials nav button').count(), 2)
  await page.tap('#phials [data-do="close"]')
  await slot('character')
  await page.locator('.portrait canvas').waitFor()
  assert.match(await page.locator('.profile').innerText(), /長劍/)
  await slot('slot:0')
  await slot('remove')
  await slot('close')
  await armed(false)
  await page.locator('#sword [data-art="59"]').waitFor()
  await page.tap('#bag')
  await slot('item:0')
  await slot('equip')
  await slot('close')
  await armed(true)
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
  await cmd('category:book')
  await cmd('study:500')
  assert.equal(await page.locator('.showcase .art').first().getAttribute('data-art'), '644')
  await cmd('category:socket')
  await cmd('socket:0')
  await cmd('gem:7')
  await cmd('link')
  await cmd('close')
  await page.reload()
  await page.waitForSelector('#loading', { state: 'hidden' })
  await page.waitForSelector('.skill[title="奧術射線"]')
  await campaign(page)
  await page.waitForTimeout(1100)
  await page.tap('.skill[title="奧術射線"]')
  await page.waitForFunction(() => parseFloat(document.getElementById('mana').style.width) < 100)
  await page.tap('#manaVial')
  await page.waitForFunction(() => document.querySelector('#manaVial small').textContent.startsWith('20'))
  await page.screenshot({ path: 'docs/evidence/webkit.png' })
  await page.tap('#dash')
  await page.tap('#pause')
  await page.locator('#options button').first().tap()
  await page.tap('#bag')
  await page.locator('#vault .geq').waitFor()
  await page.locator('#vault .grid [data-tile]').first().waitFor()
  await verifyArtwork(page, '.grid [data-tile] .art')
  await page.setViewportSize({ width: 390, height: 844 })
  await page.waitForSelector('html[data-tall] #vault .pack')
  const paper = await page.locator('.paper').boundingBox(),
    pack = await page.locator('.pack').boundingBox()
  assert.ok(paper.y + paper.height <= pack.y + 1)
  await slot('gems')
  await page.locator('.showcase canvas').waitFor()
  await slot('expand')
  await page.locator('.gems.expanded').waitFor()
  await page.setViewportSize({ width: 844, height: 390 })
  await page.locator('html:not([data-tall]) .catalog').waitFor()
  const weapons = await page.request.get(new URL('weapons.mp4', page.url()).href)
  assert.ok(weapons.ok())
  assert.equal((await weapons.body()).toString('ascii', 4, 8), 'ftyp')
  const reel = await page.request.get(new URL('guild.mp4', page.url()).href)
  assert.ok(reel.ok())
  assert.equal((await reel.body()).toString('ascii', 4, 8), 'ftyp')
  const video = await page.request.get(new URL('outfit.mp4', page.url()).href)
  assert.ok(video.ok())
  assert.equal((await video.body()).toString('ascii', 4, 8), 'ftyp')
  assert.deepEqual(errors, [])
  console.log('WebKit mobile viewport verified gem swap, reload, cast, dodge, pause, resume and equipment UI')
} catch (e) {
  console.error('::error::' + String(e.stack).replaceAll('\n', '%0A').slice(0, 1400))
  throw e
} finally {
  await b.close()
}
