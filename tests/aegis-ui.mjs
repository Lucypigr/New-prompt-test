import { chromium } from 'playwright'
import assert from 'node:assert/strict'
import { mkdirSync } from 'node:fs'
const out = process.env.OUT || '/tmp/aegisui'
mkdirSync(out, { recursive: true })
const browser = await chromium.launch({
  executablePath: process.env.CHROME_BIN || '/usr/bin/chromium',
  args: ['--no-sandbox'],
})
try {
  for (const [width, height] of [
    [320, 568],
    [568, 320],
    [390, 844],
    [844, 390],
    [1280, 720],
  ]) {
    const mobile = width < 1000
    const p = await browser.newPage({ viewport: { width, height }, isMobile: mobile, hasTouch: mobile })
    await p.routeWebSocket('**/*', () => {})
    p.setDefaultTimeout(12000)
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
      const { generate, bases } = await import('/src/items.ts')
      g.level = 30
      for (const [slot, index] of [
        [5, 0],
        [5, 1],
        [0, 2],
      ])
        if (!g.take(generate(4, 1, slot, [], { level: 25, base: bases[slot][index].name, rarity: 2 })))
          throw Error('inventory')
    })
    await click('#bag')
    if (!mobile) {
      const tile = p.locator('[data-tile="0"]')
      await tile.dragTo(p.locator('.geq [data-slot="8"]'), { force: true })
      assert.equal(await p.evaluate(() => game.gear.equipped[8]?.slot), 0)
      await act('slot:8')
      await act('remove')
      await act('dismiss')
    }
    await act('item:0')
    await shot('inspect')
    await act('compare')
    assert.match(await p.locator('.float .info').innerText(), /副手/)
    await act('equip:8')
    await act('dismiss')
    await act('item:0')
    await act('equip:7')
    await act('dismiss')
    await act('item:0')
    await act('equip')
    await act('dismiss')
    await shot('gear')
    for (const screen of ['gear', 'character', 'gems']) {
      if (screen !== 'gear') await act(screen)
      const boxes = await p.locator('#vault .geq [data-slot]').evaluateAll((list) =>
        list.map((el) => {
          const r = el.getBoundingClientRect()
          return [
            r.width,
            r.height,
            el.contains(document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2)),
          ]
        }),
      )
      assert.equal(boxes.length, screen === 'gems' ? 6 : 9)
      for (const [w, h, ok] of boxes)
        assert(ok && w >= 24 && h >= 24, JSON.stringify([width, screen, w, h, ok]))
      if (screen !== 'gear') await shot(screen)
    }
    await act('slot:8')
    await act('gear')
    await act('slot:7')
    await act('remove')
    assert.deepEqual(await p.evaluate(() => [5, 7, 8].map((i) => game.gear.equipped[i]?.slot ?? null)), [
      5,
      null,
      0,
    ])
    await p.reload()
    await p.waitForSelector('#loading', { state: 'hidden' })
    assert.deepEqual(await p.evaluate(() => [5, 7, 8].map((i) => game.gear.equipped[i]?.slot ?? null)), [
      5,
      null,
      0,
    ])
    await click('#bag')
    await act('slot:8')
    await act('remove')
    assert.equal(await p.evaluate(() => game.gear.equipped[8]), null)
    console.log(width, 'passed')
    await p.close()
  }
} finally {
  await browser.close()
}
