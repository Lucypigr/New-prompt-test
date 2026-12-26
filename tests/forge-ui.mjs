import { campaign } from './visit.mjs'
import { chromium } from 'playwright'
import assert from 'node:assert/strict'
const browser = await chromium.launch({
  executablePath: process.env.CHROME_BIN || '/usr/bin/chromium',
  args: ['--no-sandbox'],
})
try {
  for (const [width, height] of [
    [568, 320],
    [844, 390],
    [667, 320],
    [1280, 720],
  ]) {
    const p = await browser.newPage({
      viewport: { width, height },
      isMobile: width < 1000,
      hasTouch: width < 1000,
    })
    const errors = []
    p.on('pageerror', (e) => {
      errors.push(e.message)
      console.error(e.message)
    })
    p.setDefaultTimeout(4000)
    await p.routeWebSocket('**/*', () => {})
    await p.addInitScript(() => {
      let seed = 627
      Math.random = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
    })
    await p.goto('http://localhost:5185/')
    await p.waitForSelector('#loading', { state: 'hidden' })
    const cmd = (c) => '[data-cmd="' + c + '"]'
    const tap = (s) => (width < 1000 ? p.tap(s) : p.click(s))
    const press = (c) => tap(cmd(c))
    const shot = (k) =>
      p.screenshot({ path: (process.env.SHOTS || 'docs/weapons/forge-') + width + '-' + k + '.png' })
    await p.evaluate(async () => {
      const { generate } = await import('/src/items.ts')
      const g = game.gear
      let seed = 182
      const random = Math.random
      Math.random = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
      for (const slot of [0, 1, 2, 3, 4, 5, 6, 0, 2])
        if (!g.take(generate(4, slot === 2 ? 2 : 1, slot, g.builds))) throw Error('fixture')
      Math.random = random
    })
    await tap('#bag')
    await shot('bag')
    await press('item:0')
    assert.ok(
      await p.evaluate(() => {
        const el = document.querySelector('.pack')
        return el.scrollHeight <= el.clientHeight + 1 && el.scrollWidth <= el.clientWidth + 1
      }),
    )
    assert.ok(await p.locator('.float .affix').count())
    await p.evaluate(() => {
      const el = document.querySelector('.info')
      el.scrollTop = el.scrollHeight
    })
    if (width === 844) await shot('affixes')
    await tap('.info details:last-of-type summary')
    await p.evaluate(() => {
      const el = document.querySelector('.info')
      el.scrollTop = el.scrollHeight
    })
    if (width === 844) await shot('compare')
    console.log(
      width,
      await p.evaluate(() => [
        game.gear.bag.length,
        game.gear.builds,
        ...Array.from(document.querySelectorAll('#vault section')).map((el) => [
          el.scrollWidth - el.clientWidth,
          el.scrollHeight - el.clientHeight,
        ]),
      ]),
    )
    await press('dismiss')
    const tile = await p.evaluate(() => game.gear.bag.findIndex((it) => it.gem === 3))
    const box = async (id) => {
      const r = await p.locator(cmd(id)).boundingBox()
      return { x: r.x + r.width / 2, y: r.y + r.height / 2, id: 1 }
    }
    const a = await box('item:' + tile),
      b = await box('cell:55')
    if (width < 1000) {
      const session = await p.context().newCDPSession(p)
      const touch = (type, ...touchPoints) => session.send('Input.dispatchTouchEvent', { type, touchPoints })
      await touch('touchStart', a)
      await touch('touchMove', { id: 1, x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 })
      await touch('touchMove', b)
      await touch('touchEnd')
    } else {
      await p.mouse.move(a.x, a.y)
      await p.mouse.down()
      await p.mouse.move(b.x, b.y, { steps: 5 })
      await p.mouse.up()
    }
    await p.waitForFunction((i) => game.gear.bag[i].pos === 55, tile)
    await press('dismiss')
    await press('item:0')
    await press('equip')
    assert.equal(await p.evaluate(() => game.gear.builds[1].skill), -1)
    await press('dismiss')
    await press('item:0')
    await press('equip')
    assert.equal(await p.evaluate(() => game.gear.builds[1].skill), 1)
    await press('gems')
    await shot('gems')
    const art = async (selector) => Number(await p.locator(selector).first().getAttribute('data-art'))
    assert.equal(await art('.grow .chain .art'), 0)
    assert.equal(await p.locator('.socketHead kbd').textContent(), 'Q')
    assert.equal(await p.locator('#vault [data-cmd^="bind:"]').count(), 0)
    assert.ok(await p.locator('.effect .art').isVisible())
    assert.equal(await art('.effect .art'), 34)
    if (width === 844) await shot('effect')
    await press('socket:1')
    assert.equal(await art('.effect .art'), 42)
    await shot('supports')
    await press('socket:0')
    await press('gem:7')
    await press('link')
    await press('close')
    await p.reload()
    await p.waitForSelector('#loading', { state: 'hidden' })
    assert.equal(await p.evaluate(() => game.gear.builds[0].skill), 7)
    await campaign(p)
    await p.waitForTimeout(800)
    const configure = async (row, sel) => {
      await tap('#configure')
      const before = await p.evaluate(() => game.combat.hero.mp)
      await tap('.skill:nth-child(' + (row + 3) + ')')
      if (row === 1) {
        assert.equal(await art('[data-skill="7"] .art'), 41)
        await shot('configure')
      }
      assert.equal(await p.locator('#choices [data-source]').count(), 3)
      await tap(sel)
      assert.ok(await p.locator('#loadout').isHidden())
      assert.ok((await p.evaluate(() => game.combat.hero.mp)) >= before)
    }
    const skills = () => p.evaluate(() => game.gear.builds.map((o) => o.skill))
    await configure(1, '[data-skill="7"]')
    assert.deepEqual(await skills(), [1, 7, 2])
    await configure(0, '[data-empty]')
    assert.deepEqual(await skills(), [-1, 7, 2])
    await configure(0, '[data-skill="1"]')
    await tap('.skill:nth-child(4)')
    await p.waitForFunction(() => game.combat.cds[1] > 0)
    assert.equal(await art('.skill:nth-child(4) .art'), 41)
    await p.waitForTimeout(90)
    await shot('cast')
    await p.reload()
    await p.waitForSelector('#loading', { state: 'hidden' })
    assert.deepEqual(await skills(), [1, 7, 2])
    assert.deepEqual(errors, [])
    await p.close()
  }
} finally {
  await browser.close()
}
