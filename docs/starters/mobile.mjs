import assert from 'node:assert/strict'
import { chromium } from 'playwright'
import { campaign } from '../../tests/visit.mjs'

const browser = await chromium.launch({
  executablePath: process.env.CHROME_BIN || '/usr/bin/chromium',
  args: ['--no-sandbox'],
})
try {
  const p = await browser.newPage({ hasTouch: true, isMobile: true, viewport: { width: 844, height: 390 } })
  p.setDefaultTimeout(18000)
  const errors = []
  p.on('pageerror', (e) => errors.push(e.message))
  const ready = async () => {
    await p.waitForSelector('#loading', { state: 'hidden' })
    await p.waitForSelector('.skill.empty')
    await p.waitForTimeout(320)
  }
  const read = () => p.evaluate(() => {
    const slot = localStorage.getItem('abyssfall.active.v1')
    const s = JSON.parse(localStorage.getItem('abyssfall.gear.v2' + (Number(slot) ? '.hero.' + slot : '')))
    const stones = s.equipped.flatMap((it) => it?.sockets.filter((o) => o.gem) ?? [])
    return {
      slot: Number(slot), pair: stones.map((o) => o.gem.name), keys: s.keys,
      main: stones[0].gem.id, bag: s.bag.map((o) => o.id), reserve: s.reserve.length,
    }
  })
  await p.goto(process.env.GAME_URL || 'http://127.0.0.1:5185/')
  await ready()
  for (let i = 0; i < 6; i++) {
    await p.tap('#starsButton')
    await p.tap('#roster')
    await p.tap('[data-class="' + i + '"]')
    await Promise.all([p.waitForEvent('framenavigated', (f) => f === p.mainFrame()), p.tap('#newHero')])
    await ready()
    const fresh = await read()
    assert.equal(fresh.slot, i + 1)
    assert.deepEqual(fresh.keys, [fresh.main, '', ''])
    assert.equal(fresh.pair.length, 2)
    assert.equal(fresh.bag.length + fresh.reserve, 0)
    assert.equal(await p.locator('.skill.empty').count(), 2)
    assert.equal(await p.locator('.skill').first().getAttribute('title'), fresh.pair[0])
    await p.tap('#fate')
    await p.tap('#options button:nth-child(6)')
    await p.tap('#dealer [data-mode="1"]')
    await p.tap('#dealer [data-lot="1"]')
    await p.tap('#purchase')
    await p.tap('#purchase')
    const bought = await read()
    assert.equal(bought.bag.length, 1)
    await p.reload()
    await ready()
    assert.deepEqual(await read(), bought)
    if (!(i % 2)) await p.setViewportSize({ width: 390, height: 844 })
    await p.waitForTimeout(420)
    await campaign(p)
    await p.waitForTimeout(1400)
    await p.locator('.skill').first().tap()
    await p.waitForFunction(() => parseFloat(document.querySelector('#mana').style.width) < 100)
    await p.screenshot({ path: (process.env.OUT || '/tmp') + '/cast-' + i + '.png' })
    await p.tap('#dash')
    await p.reload()
    await ready()
    assert.deepEqual(await read(), bought)
    console.log(fresh.slot, ...fresh.pair, 'purchase, rotation, cast, reload passed')
    await p.setViewportSize({ width: 844, height: 390 })
    await p.waitForTimeout(320)
  }
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
}
