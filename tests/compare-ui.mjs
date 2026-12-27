import { chromium, webkit } from 'playwright'
import { mkdirSync, writeFileSync } from 'node:fs'
import assert from 'node:assert/strict'
const dir = process.env.OUT ?? '/tmp/comparison-check'
mkdirSync(dir, { recursive: true })
const b = process.env.IOS
  ? await webkit.launch()
  : await chromium.launch({ executablePath: '/usr/bin/chromium', args: ['--no-sandbox'] })
const rows = []
try {
  for (const [width, height, dpr] of [
    [844, 390, 3],
    [390, 844, 3],
    [568, 320, 2],
    [667, 320, 2],
    [1280, 720, 1],
  ]) {
    const p = await b.newPage({
      viewport: { width, height },
      deviceScaleFactor: dpr,
      isMobile: width < 1000,
      hasTouch: true,
    })
    const errors = []
    p.on('pageerror', (e) => errors.push(e.message))
    p.setDefaultTimeout(10000)
    await p.routeWebSocket('**/*', () => {})
    await p.route('**/src/main.ts*', async (route) => {
      const r = await route.fetch()
      await route.fulfill({ response: r, body: (await r.text()) + '\nwindow.visit=station' })
    })
    await p.goto(process.env.GAME_URL || 'http://127.0.0.1:5185/')
    await p.waitForSelector('#loading', { state: 'hidden' })
    await p.evaluate(async () => {
      const { generate, gem } = await import('/src/items.ts')
      const g = game.gear
      let seed = 163
      const random = () => ((seed = Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
      g.level = 35
      g.refresh()
      for (const item of [...g.bag]) if (!g.deposit(item)) throw Error('deposit')
      for (const index of [0, 1, 6, 9, 10, 11, 4, 8]) {
        const { bases } = await import('/src/items.ts')
        const it = generate(4, 2, 0, [], { base: bases[0][index].name, level: 35, rarity: 2, random })
        if (!g.take(it)) throw Error('take')
      }
      for (const slot of [2, 1, 3, 4, 5, 6])
        if (!g.take(generate(4, 2, slot, [], { level: 35, rarity: 2, random }))) throw Error('take gear')
      for (const n of [0, 2, 5, 8, 10, 12]) if (!g.take(gem(n))) throw Error('take gem')
    })
    await p.tap('#bag')
    const capture = async (name) => {
      await p.waitForTimeout(160)
      await p.screenshot({ path: dir + '/' + width + '-' + name + '.png', scale: 'css' })
    }
    const act = (cmd) => p.tap('[data-cmd="' + cmd + '"]')
    await p.tap('[data-tile][data-slot-kind="0"]')
    await capture('weapon')
    if (!process.env.BEFORE) {
      const info = p.locator('.float .info')
      assert.match(await info.innerText(), /Q .*失效/)
      await act('compare')
      await capture('expanded')
      await act('browse:1')
      assert.equal(await info.evaluate((e) => e.scrollTop), 0)
      const data = await p.evaluate(() => {
        const g = game.gear
        const state = () =>
          JSON.stringify([g.equipped, g.bag, g.keys, g.stats, localStorage.getItem('abyssfall.gear.v2')])
        const initial = state(),
          ms = [],
          ids = new Set()
        for (let i = 0; i < 28; i++) {
          const t = performance.now()
          document.querySelector('[data-cmd="browse:1"]').click()
          const el = document.querySelector('.float .info')
          if (!el.querySelector('.metric') || el.scrollWidth > el.clientWidth + 1)
            throw Error('layout ' + el.innerText)
          ids.add(el.querySelector('strong').textContent)
          ms.push(performance.now() - t)
        }
        return { count: ids.size, unchanged: state() === initial, ms }
      })
      assert(data.unchanged && data.count >= 13)
      rows.push({ width, ...data })
      writeFileSync(dir + '/timing.json', JSON.stringify(rows))
    }
    if (process.env.BEFORE) {
      await act('compare')
      await capture('expanded')
    }
    await act('dismiss')
    await p.tap('[data-tile][data-slot-kind="5"]')
    await capture('ring')
    if (!process.env.BEFORE) {
      await p.tap('.float [data-vs="7"]')
      assert.equal(await p.locator('.versus').getAttribute('data-target'), '7')
      await p.tap('.float [data-vs="5"]')
      assert.equal(await p.locator('.versus').getAttribute('data-target'), '5')
    }
    await act('dismiss')
    await act('close')
    await p.evaluate(() => visit(1))
    await p.locator('#whBag .relic').last().tap()
    await capture('warehouse')
    if (!process.env.BEFORE) {
      await p.tap('#stronghold [data-vs="8"]')
      await p.tap('[data-op="store"]')
      await p.tap('#whGrid .relic')
      await capture('withdraw')
      await p.tap('[data-op="take"]')
    }
    await p.tap('[data-op="close"]')
    await p.evaluate(() => visit(5))
    await capture('shop')
    if (!process.env.BEFORE) {
      await p.tap('#dealer [data-vs="8"]')
      await capture('offhand')
      assert.equal(await p.locator('.versus').getAttribute('data-target'), '8')
      await p.tap('#leaveShop')
      await p.tap('#bag')
      await act('slot:0')
      await act('browse:1')
      await act('vs:8')
      await act('equip:8')
      assert(await p.evaluate(() => !!game.gear.equipped[8]))
      await act('dismiss')
      await p.tap('[data-tile][data-slot-kind="5"]')
      await act('vs:7')
      await act('equip:7')
      await act('close')
      await p.reload()
      await p.waitForSelector('#loading', { state: 'hidden' })
      assert(await p.evaluate(() => !!game.gear.equipped[7] && !!game.gear.equipped[8] && !game.gear.failed))
    }
    assert.deepEqual(errors, [])
    console.log(width, 'ok')
    await p.close()
  }
} finally {
  await b.close()
}
