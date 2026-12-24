import { chromium, webkit } from 'playwright'
import assert from 'node:assert/strict'
const ios = !!process.env.IOS
const browser = ios
  ? await webkit.launch()
  : await chromium.launch({ executablePath: '/usr/bin/chromium', args: ['--no-sandbox'] })
const p = await browser.newPage({
  viewport: { width: 844, height: 390 },
  isMobile: true,
  hasTouch: true,
  recordVideo: ios ? undefined : { dir: '/tmp/matrix-film', size: { width: 844, height: 390 } },
})
const tap = (s) => p.tap(s),
  cmd = (k) => tap('[data-cmd="' + k + '"]'),
  wait = (n = 680) => p.waitForTimeout(n)
const shot = async (n) => {
  await wait()
  await p.screenshot({ path: 'docs/matrix/' + n + '.png' })
}
const errors = []
p.on('pageerror', (e) => errors.push(e.message))
p.setDefaultTimeout(ios ? 22000 : 8000)
try {
  await p.goto('http://127.0.0.1:5185')
  await p.waitForSelector('#loading', { state: 'hidden' })
  await wait()
  const num = await p.evaluate(async () => {
    const { generate } = await import('/src/items.ts'),
      g = game.gear
    const h = generate(4, 0, 1, [], { rarity: 0, base: '沉鐘盔', level: 20 })
    if (!g.take(h) || !g.collect(8)) throw Error('setup')
    return g.bag.indexOf(h)
  })
  await tap('#bag')
  await cmd('item:' + num)
  await shot('normal')
  await cmd('forge')
  await cmd('die:8')
  await cmd('help:item')
  await p.getByRole('button', { name: /守誓/ }).first().tap()
  await shot('life')
  await tap('[data-track="20"]')
  await p.locator('#lexicon .route').scrollIntoViewIfNeeded()
  await shot('route')
  assert.match(await p.innerText('.route'), /蝕月星庭/)
  await tap('#lexExit')
  await cmd('strike')
  await shot('confirm')
  await cmd('back')
  assert.equal(await p.evaluate(() => game.gear.wallet[8]), 1)
  await cmd('forge')
  await cmd('die:8')
  await cmd('strike')
  await p.evaluate(async () => {
    const { rng } = await import('/src/rifts.ts')
    document.querySelector('[data-cmd="strike"]').addEventListener(
      'pointerdown',
      () => {
        Math.random = rng(7)
      },
      { once: true, capture: true },
    )
  })
  await cmd('strike')
  await wait(1550)
  await shot('gold')
  assert.equal(await p.evaluate(() => game.gear.wallet[8]), 0)
  assert.equal(await p.evaluate((n) => game.gear.bag[n].rarity, num), 2)
  await cmd('back')
  await cmd('equip')
  await cmd('character')
  await cmd('help:stat:defense')
  await shot('defense')
  await wait(1300)
  assert.equal(await p.evaluate(() => game.gear.stats.defense), 28)
  console.log('film ms', await p.evaluate(() => performance.now()))
  console.log(await p.evaluate(() => game.gear.equipped[1].affixes.map((f) => [f.name, f.tier, f.value])))
  await tap('#lexExit')
  await cmd('help:all')
  await p.locator('#lexicon [aria-label="部位"]').selectOption('1')
  await p.fill('#lexicon input[type=search]', '生命')
  await p.fill('#lexicon input[type=number]', '19')
  assert.equal(await p.locator('[data-row]').count(), 0)
  await p.fill('#lexicon input[type=number]', '20')
  assert.equal(await p.locator('[data-row]').count(), 1)
  await p.locator('#lexicon input[type=number]').blur()
  for (const [width, height] of [
    [390, 844],
    [320, 568],
    [568, 320],
    [667, 320],
    [1280, 720],
  ]) {
    await p.setViewportSize({ width, height })
    await shot('guide' + width)
    assert.ok(
      await p.evaluate(() =>
        [
          ...document.querySelectorAll('#lexicon, #lexicon article,#lexicon aside,#lexicon nav,.controls'),
        ].every((n) => n.scrollWidth <= n.clientWidth + 1),
      ),
    )
  }
  await tap('#lexicon .attrLink')
  assert.match(await p.innerText('#lexicon article'), /生命上限/)
  await p.getByRole('button', { name: '底材', exact: true }).tap()
  await p.fill('#lexicon input[type=search]', '')
  await p.fill('#lexicon input[type=number]', '')
  await p.locator('#lexicon [aria-label="部位"]').selectOption('-1')
  assert.equal(await p.locator('[data-row]').count(), 59)
  await p.locator('#lexicon [aria-label="底材"]').selectOption({ label: '海蛇盔' })
  await shot('bases')
  await tap('[data-base]')
  await p.getByRole('button', { name: '說明', exact: true }).tap()
  await shot('manual')
  await tap('#lexExit')
  await cmd('close')
  const before = await p.evaluate(() => game.gear.equipped[1])
  await p.reload()
  await p.waitForSelector('#loading', { state: 'hidden' })
  assert.deepEqual(await p.evaluate(() => game.gear.equipped[1]), JSON.parse(JSON.stringify(before)))
  await p.setViewportSize({ width: 844, height: 390 })
  await wait()
  const [x, y] = await p.evaluate(() => {
    const c = game.camera,
      r = document.querySelector('#view').getBoundingClientRect()
    return [r.x + ((251 - c.x) * r.width) / c.w, r.y + ((169 - c.y) * r.height) / c.h]
  })
  await p.touchscreen.tap(x, y)
  await tap('#dealerGuide')
  await shot('shop')
  await tap('#lexExit')
  await tap('#purchase')
  await tap('#purchase')
  assert.equal(await p.evaluate(() => game.gear.embers), 10)

  assert.deepEqual(errors, [])
  console.log('passed')
} finally {
  await p.close()
  if (!ios) console.log(await p.video().path())
  await browser.close()
}
