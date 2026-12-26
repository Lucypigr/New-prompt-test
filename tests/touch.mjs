import { priorHero } from './legacy.mjs'
import { campaign } from './visit.mjs'
import { verifyArtwork } from './artwork.mjs'
import assert from 'node:assert/strict'
import { chromium } from 'playwright'
const b = await chromium.launch({
  executablePath: process.env.CHROME_BIN || '/usr/bin/chromium',
  args: ['--no-sandbox'],
})
try {
  const p = await b.newPage({ isMobile: true, hasTouch: true, viewport: { width: 844, height: 390 } })
  const errors = []
  p.on('pageerror', (e) => errors.push(e.message))
  const snap = (name) => p.screenshot({ path: 'docs/evidence/' + name + '.png' })
  await priorHero(p)
  await p.goto(process.env.GAME_URL || 'http://localhost:5185/')
  await p.waitForSelector('#loading', { state: 'hidden', timeout: 12000 })
  await p.waitForTimeout(400)
  await snap('camp')
  await p.touchscreen.tap(332, 170)
  await p.waitForSelector('#dealer')
  await p.tap('#dealer [data-mode="3"]')
  assert.equal(await p.locator('#dealer [data-lot]').count(), 222)
  await p.locator('#dealer .product .art').evaluate(async (el) => {
    const im = new Image()
    im.src = getComputedStyle(el).backgroundImage.split('"')[1]
    await im.decode()
    if (im.naturalWidth !== 1536 || im.naturalHeight !== 576 || getComputedStyle(el).imageRendering !== 'pixelated')
      throw Error('Merchant artwork')
  })
  await snap('dealer')
  await p.fill('#dealer .hunt input', '歸海潮')
  await p.tap('#dealer .hunt button')
  assert.equal(await p.locator('#dealer [data-lot]').count(), 1)
  await p.tap('#tryOath')
  await p.waitForSelector('#oathStage canvas')
  assert.match(await p.locator('#dealer .details').innerText(), /折返/)
  assert.match(
    await p.locator('#dealer .product .art').evaluate((el) => getComputedStyle(el).backgroundImage),
    /gear-1\.webp/,
  )
  await p.tap('#leaveShop')
  await p.tap('#fate')
  await p.tap('#options button:nth-child(7)')
  await p.tap('#deepMode')
  await p.selectOption('.schools select', '8')
  assert.match(await p.innerText('#bench .preview'), /永久封存/)
  assert(await p.isDisabled('#execute'))
  await snap('furnace')
  await p.tap('#shutBench')
  await p.tap('#configure')
  await p.locator('.skill').first().tap()
  await p.tap('[data-skill="1"]')
  assert.ok(await p.locator('#loadout').isHidden())
  await p.locator('.skill[title="冰爆"]:nth-child(3)').waitFor()
  await p.tap('#configure')
  await p.locator('.skill').first().tap()
  await p.tap('[data-skill="0"]')
  await p.locator('.skill[title="火焰彈"]:nth-child(3)').waitFor()
  await campaign(p)
  await p.waitForTimeout(1200)
  await snap('mob')
  const session = await p.context().newCDPSession(p)
  const touch = (type, ...touchPoints) => session.send('Input.dispatchTouchEvent', { type, touchPoints })
  const coord = async (s, id) => {
    let r = await p.locator(s).first().boundingBox()
    return { id, x: r.x + r.width / 2, y: r.y + r.height / 2 }
  }
  const a = await coord('#stick', 1),
    f = await coord('.skill', 2)
  await touch('touchStart', a, f)
  await touch('touchMove', { ...a, x: a.x + 29, y: a.y + 12 }, f)
  await p.waitForTimeout(685)
  await snap('cast')
  assert.ok(await p.locator('#mana').evaluate((e) => parseFloat(e.style.width) < 100))
  await touch('touchEnd')
  await p.tap('#dash')
  await p.waitForTimeout(700)
  await p.tap('#pause')
  await snap('pause')
  await p.locator('#options button').first().tap()
  await p.tap('#gems')
  await p.locator('#vault .chain [data-type]').first().waitFor()
  await verifyArtwork(p, '.grow .chain .art')
  await snap('gems')
  await p.locator('#vault .grow').first().waitFor()
  await p.tap('[data-cmd="character"]')
  await p.tap('[data-cmd="help:all"]')
  await p.tap('#lexicon nav button:has-text("星器")')
  for (const word of ['星蝕', '星鑄', '凝固', '異境'])
    assert((await p.locator('#lexicon').innerText()).includes(word))
  await snap('astral')
  assert.deepEqual(errors, [])
  console.log(await p.locator('#vitals').innerText())
  await p.goto(new URL('oaths.html', p.url()).href)
  assert.equal(await p.locator('article').count(), 222)
  assert.equal(await p.locator('[data-kind="極境"]').count(), 7)
  await p.fill('input', '破雲列星')
  assert.equal(await p.locator('article:visible').count(), 1)
  await p.goto(new URL('furnace.html', p.url()).href)
  assert.equal(await p.locator('#risk ~ section article').count(), 9)
  assert.match(await p.innerText('body'), /合成/)
  assert.equal(await p.locator('video').getAttribute('src'), 'furnace.mp4')
  assert.deepEqual(errors, [])
} finally {
  await b.close()
}
