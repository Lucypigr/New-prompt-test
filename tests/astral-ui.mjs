import { chromium } from 'playwright'
import assert from 'node:assert/strict'
import { mkdirSync } from 'node:fs'
const out = process.env.OUT || '/tmp/orbitui'
mkdirSync(out, { recursive: true })
const browser = await chromium.launch({
  executablePath: process.env.CHROME_BIN || '/usr/bin/chromium',
  args: ['--no-sandbox'],
})
try {
  for (const [width, height] of [
    [844, 390],
    [320, 568],
    [390, 844],
    [568, 320],
    [1280, 720],
  ]) {
    const mobile = width < 1000
    const p = await browser.newPage({ viewport: { width, height }, isMobile: mobile, hasTouch: mobile })
    await p.routeWebSocket('**/*', () => {})
    p.setDefaultTimeout(15000)
    p.on('pageerror', (e) => {
      console.error(e)
      process.exitCode = 1
    })
    const click = (sel) => (mobile ? p.tap(sel) : p.click(sel))
    const act = (id) => click('[data-cmd="' + id + '"]')
    const shot = (id) => p.screenshot({ path: out + '/' + width + '-' + id + '.png' })
    await p.goto(process.env.GAME_URL || 'http://127.0.0.1:5185')
    await p.waitForSelector('#loading', { state: 'hidden' })
    await p.evaluate(async () => {
      const { gear: g } = game
      g.level = 32
      g.depth = 6
      g.embers = 120
      g.wallet.fill(5)
      let seed = 412
      const random = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
      for (const [kind, slot] of [
        ['cast', 5],
        ['eclipse', 4],
        ['frozen', 3],
        ['cast', 0],
        ['eclipse', 1],
        ['frozen', 2],
      ]) {
        let it
        for (let j = 0; j < 2000; j++) {
          const x = g.special(6, 2, true, -1, [], random)
          if (x?.sky === kind && x.slot === slot) {
            it = x
            break
          }
        }
        if (!it || !g.take(it)) throw Error('no room')
      }
      g.verify()
    })
    await click('#bag')
    await shot('bag')
    await act('item:0')
    await shot('fixed')
    await act('forge')
    await act('die:12')
    assert(await p.locator('[data-cmd="strike"]').isDisabled())
    await act('die:11')
    await act('strike')
    await shot('wash')
    const fixed = await p.evaluate(() => game.gear.bag[0].affixes[0])
    await act('strike')
    assert.deepEqual(await p.evaluate(() => game.gear.bag[0].affixes[0]), fixed)
    assert.equal(await p.evaluate(() => game.gear.wallet[11]), 4)
    await act('back')
    await act('equip')
    await act('dismiss')
    await act('item:1')
    await shot('eclipse')
    await act('help:item')
    await shot('pool')
    await click('#lexicon nav button:has-text("星器")')
    await shot('routes')
    await click('#lexicon [data-row="3"]')
    await shot('tier')
    await click('#lexExit')
    await act('compare')
    await shot('compare')
    await act('equip')
    await act('dismiss')
    await act('item:2')
    await shot('cast')
    await act('equip')
    await act('dismiss')
    await shot('set')
    await p.reload()
    await p.waitForSelector('#loading', { state: 'hidden' })
    assert.deepEqual(await p.evaluate(() => game.gear.equipped.slice(0, 3).map((o) => o.sky)), [
      'cast',
      'eclipse',
      'frozen',
    ])
    assert.deepEqual(await p.evaluate(() => game.gear.equipped[2].affixes[0]), fixed)
    await p.evaluate(async () => {
      const { workshop } = await import('/src/workbench.ts')
      workshop(game.gear, '工藝台', () => {})
    })
    await click('#bench [data-target="2"]')
    await shot('bench')
    await click('#shutBench')
    await p.evaluate(async () => {
      const { market } = await import('/src/dealer.ts')
      market(game.gear, () => {})
    })
    await click('#dealer [data-lot]:last-child')
    await shot('shop')
    await click('#purchase')
    await click('#purchase')
    assert.equal(await p.evaluate(() => game.gear.bag[0].sky), 'cast')
    console.log(width, 'passed')
    await p.close()
  }
} finally {
  await browser.close()
}
