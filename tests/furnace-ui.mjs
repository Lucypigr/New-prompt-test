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
  ]) {
    const p = await browser.newPage({ viewport: { width, height }, hasTouch: true, isMobile: width < 1000 })
    p.setDefaultTimeout(6000)
    p.on('pageerror', (e) => {
      console.error(e)
      process.exitCode = 1
    })
    const tap = (s) => p.tap(s)
    const shot = (s) => p.screenshot({ path: out + '/' + width + '-' + s + '.png' })
    await p.goto(process.env.GAME_URL || 'http://127.0.0.1:5185')
    await p.waitForSelector('#loading', { state: 'hidden' })
    const index = await p.evaluate(async () => {
      const g = game.gear
      g.wallet.fill(60)
      g.embers = 300
      g.level = 32
      const { generate } = await import('/src/items.ts')
      for (const rarity of [2, 0]) {
        const o = generate(5, 1, 5, [], { level: 28, rarity })
        if (!g.take(o)) throw Error('full')
      }
      return g.equipped.filter(Boolean).length
    })
    await tap('#fate')
    await tap('#options button:nth-child(7)')
    await tap('#deepMode')
    await tap('[data-target="' + index + '"]')
    const path = (n) => p.selectOption('.schools select', String(n))
    const execute = async (risk = false) => {
      await tap('#execute')
      if (risk) {
        assert(await p.isDisabled('#execute'))
        await tap('#accept')
      }
      await tap('#execute')
      await p.waitForSelector('#execute:disabled')
      assert.match(await p.innerText('#bench .preview'), /完成/)
    }
    await shot('temper')
    await execute()
    await path(6)
    await tap('#execute')
    await shot('fusion')
    await tap('#abort')
    await execute(true)
    await path(7)
    await tap('[data-plan="2"]')
    await execute()
    await path(8)
    await tap('#execute')
    await shot('risk')
    assert(await p.isDisabled('#execute'))
    await tap('#accept')
    await tap('#execute')
    await shot('sealed')
    await path(0)
    assert(await p.isDisabled('#execute'))
    await tap('#deepMode')
    await tap('#shutBench')
    await p.reload()
    await p.waitForSelector('#loading', { state: 'hidden' })
    const state = await p.evaluate(() => {
      const g = game.gear
      const o = g.bag.find((v) => v.abyss !== undefined)
      return [o?.temper, o?.chant, o?.affixes.length, ...g.wallet.slice(16), g.embers, g.failed]
    })
    assert.deepEqual(state, [1, 2, 1, 51, 59, 270, false])
    console.log(width, height, state)
    await p.close()
  }
} finally {
  await browser.close()
}
