import { chromium, webkit } from 'playwright'
import assert from 'node:assert/strict'
import { mkdirSync } from 'node:fs'
const out = process.env.OUT || '/tmp/ui23'
mkdirSync(out, { recursive: true })
const browser = process.env.IOS
  ? await webkit.launch()
  : await chromium.launch({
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
    [667, 320],
  ]) {
    const p = await browser.newPage({ viewport: { width, height }, hasTouch: true, isMobile: width < 1000 })
    const errors = []
    p.on('pageerror', (e) => errors.push(e.message))
    const shot = async (k) => {
      await p.waitForTimeout(200)
      await p.screenshot({ path: out + '/' + width + '-' + k + '.png' })
    }
    p.setDefaultTimeout(6500)
    const tap = (s) => p.tap(s)
    await p.goto('http://127.0.0.1:5185/')
    await p.waitForSelector('#loading', { state: 'hidden' })
    const ix = await p.evaluate(async () => {
      const { generate } = await import('/src/items.ts')
      const g = game.gear
      g.level = 32
      g.embers = 40
      g.wallet[16] = 8
      if (!g.take(generate(6, 2, 0, [], { level: 35, code: 'vesper', rarity: 0, random: () => 0.48 })))
        throw Error('bag full')
      return g.equipped.filter(Boolean).length
    })
    await tap('#fate')
    await tap('#options button:nth-child(7)')
    await tap('#deepMode')
    await tap('[data-target="' + ix + '"]')
    await p.selectOption('.schools select', '1')
    await p.locator('[data-plan]').filter({ hasText: '極境 ·' }).tap()
    await shot('craft')
    await tap('#execute')
    await tap('#execute')
    await p.waitForSelector('#execute:disabled')
    assert.match(await p.innerText('#bench .preview'), /完成/)
    await tap('#deepMode')
    await tap('#shutBench')
    await tap('#bag')
    await tap('[data-cmd="item:0"]')
    await shot('piece')
    await tap('[data-cmd="compare"]')
    await shot('compare')
    await tap('[data-cmd="equip"]')
    await p.reload()
    await p.waitForSelector('#loading', { state: 'hidden' })
    const state = await p.evaluate(() => {
      const g = game.gear
      return [g.failed, g.wallet[16], g.embers, g.equipped[0].code, g.equipped[0].affixes[0]?.group]
    })
    assert.deepEqual(state.slice(0, 4), [false, 4, 36, 'vesper'])
    assert.match(state[4], /^summit-/)
    assert.deepEqual(errors, [])
    console.log(width, state)
    await p.close()
  }
} finally {
  await browser.close()
}
