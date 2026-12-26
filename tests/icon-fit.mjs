import { chromium, webkit } from 'playwright'
import { mkdirSync, writeFileSync } from 'node:fs'
import assert from 'node:assert/strict'
const dir = process.env.OUT ?? '/tmp/icon-check'
mkdirSync(dir, { recursive: true })
const b = process.env.IOS
  ? await webkit.launch()
  : await chromium.launch({ executablePath: '/usr/bin/chromium', args: ['--no-sandbox'] })
const rows = []
try {
  for (const [width, height, dpr] of [
    [844, 390, 3],
    [568, 320, 2],
    [667, 320, 2],
    [390, 844, 3],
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
    const snap = async (name) => {
      await p.waitForTimeout(360)
      const data = await p.evaluate(async () => {
        const imgs = Array.from(document.querySelectorAll('ins[data-art]')).filter((e) => e.offsetWidth)
        const urls = [
          ...new Set(imgs.map((el) => getComputedStyle(el).backgroundImage.split('"')[1]).filter(Boolean)),
        ]
        const files = await Promise.all(
          urls.map(async (url) => {
            const im = new Image()
            im.src = url
            await im.decode()
            return [url.split('/').pop(), im.width, im.height]
          }),
        )
        const violations = []
        const items = []
        for (const e of imgs) {
          const parent = e.parentElement
          if (!parent.matches('[data-tile],.paper [data-slot],.lattice .relic')) continue
          const a = e.getBoundingClientRect(),
            r = parent.getBoundingClientRect()
          const space = [a.x - r.x, a.y - r.y, r.right - a.right, r.bottom - a.bottom]
          const rec = [e.dataset.art, Math.round(a.width), Math.round(a.height), ...space.map(Math.round)]
          items.push(rec)
          if (Math.min(...space) < -0.6 || Math.min(a.width, a.height) < 2) violations.push(rec)
        }
        return { items, violations, files }
      })
      rows.push({ width, name, ...data })
      console.log(width, name, data.items.length, data.violations.length, data.violations.slice(0, 2))
      await p.screenshot({ path: dir + '/' + width + '-' + name + '.png', scale: 'css' })
      if (width === 844 || width === 390)
        await p.screenshot({ path: dir + '/' + width + '-' + name + '-3x.png' })
      writeFileSync(dir + '/audit.json', JSON.stringify(rows))
    }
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
    await snap('bag')
    if (width === 844 || width === 390) {
      await p.tap('[data-tile="0"]')
      await snap('detail')
      await p.tap('[data-cmd="dismiss"]')
    }
    await p.tap('[data-cmd="close"]')
    await p.evaluate(() => visit(1))
    await snap('store')
    await p.tap('[data-op="close"]')
    await p.evaluate(() => visit(5))
    await snap('shop')
    await p.tap('[data-mode="3"]')
    await snap('archive')
    await p.tap('[data-library="1"]')
    await snap('bases')
    assert.deepEqual(errors, [])
    await p.close()
  }
  if (!process.env.BEFORE)
    assert.deepEqual(
      rows.flatMap((r) => r.violations),
      [],
    )
} finally {
  await b.close()
}
