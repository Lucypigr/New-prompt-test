import { chromium } from 'playwright'
import assert from 'node:assert/strict'
import { mkdirSync } from 'node:fs'
const out = process.env.OUT || '/tmp/legendui'
mkdirSync(out, { recursive: true })
const b = await chromium.launch({
  executablePath: process.env.CHROME_BIN || '/usr/bin/chromium',
  args: ['--no-sandbox'],
})
try {
  for (const [width, height] of [
    [844, 390],
    [320, 568],
    [568, 320],
    [390, 844],
    [1280, 720],
  ]) {
    const p = await b.newPage({ viewport: { width, height }, hasTouch: true, isMobile: width < 1000 })
    await p.routeWebSocket('**/*', () => {})
    p.on('pageerror', (e) => {
      console.error(e)
      process.exitCode = 1
    })
    p.setDefaultTimeout(8000)
    const shot = (name) => p.screenshot({ path: out + '/' + width + '-' + name + '.png' })
    await p.goto(process.env.GAME_URL || 'http://127.0.0.1:5185')
    await p.waitForSelector('#loading', { state: 'hidden' })
    await p.evaluate(async () => {
      const { market } = await import('/src/dealer.ts')
      const g = game.gear
      g.level = 32
      g.depth = 6
      g.embers = 200
      market(g, () => {})
    })
    await p.tap('[data-mode="3"]')
    const lots = p.locator('#dealer [data-lot]')
    assert.equal(await lots.count(), 222)
    await shot('all')
    if (width === 844) {
      const checked = await p.evaluate(async () => {
        const { dreams } = await import('/src/summit.ts')
        const { archive, trophies } = await import('/src/regalia.ts')
        const { legends } = await import('/src/items.ts')
        const names = [...archive, ...trophies, ...dreams, ...legends]
        const seen = []
        for (const [i, x] of names.entries()) {
          const lot = document.querySelector('[data-lot="' + i + '"]')
          if (!lot.textContent.includes(x.name)) throw Error('missing ' + x.name)
          lot.click()
          const detail = document.querySelector('#dealer .details')
          if (!detail.textContent.includes(x.desc)) throw Error('effect ' + x.name)
          if (x.id && +document.querySelector('#dealer .product .art').dataset.art !== x.art)
            throw Error('art ' + x.name)
          if (x.design || dreams.includes(x)) {
            document.querySelector('#tryOath').click()
            if (!document.querySelector('#oathStage canvas')) throw Error('trial ' + x.name)
          }
          seen.push(x.name)
        }
        return seen.length
      })
      assert.equal(checked, 222)
    }
    await p.tap('[data-slot="6"]')
    await p.fill('.hunt input', '歸海潮')
    await p.tap('.hunt button')
    assert.equal(await lots.count(), 1)
    await p.tap('#tryOath')
    await p.waitForTimeout(960)
    await shot('trial')
    await p.tap('[data-slot="0"]')
    await p.fill('.hunt input', '')
    await p.selectOption('.hunt select', '雙持')
    assert((await lots.count()) >= 2)
    await shot('filter')
    await p.tap('#leaveShop')
    await p.evaluate(async () => {
      const { generate } = await import('/src/items.ts')
      const g = game.gear
      for (let slot = 0; slot < 7; slot++) {
        const item = generate(6, 2, slot, [], {
          seal: 'oath-' + (slot * 24 + [0, 5, 10, 16, 21, 0, 1][slot]),
        })
        if (!g.take(item) || !g.equip(item)) throw Error('outfit')
      }
    })
    await p.tap('#bag')
    await p.waitForTimeout(800)
    await shot('wear')
    await p.reload()
    await p.waitForSelector('#loading', { state: 'hidden' })
    assert.equal(await p.evaluate(() => game.gear.stats.cores.length), 7)
    console.log(width, 'OK')
    await p.close()
  }
} finally {
  await b.close()
}
