import { priorHero } from './legacy.mjs'
import { chromium, devices, webkit } from 'playwright'
import assert from 'node:assert/strict'
const ios = !!process.env.IOS
const b = await (ios
  ? webkit.launch()
  : chromium.launch({
      executablePath: process.env.CHROME_BIN || '/usr/bin/chromium',
      args: ['--no-sandbox'],
    }))
const phase = process.env.BEFORE ? 'before' : ios ? 'ios' : 'after'
try {
  for (const [width, height] of ios
    ? [[844, 390]]
    : [
        ...(process.env.TALL
          ? [
              [320, 568],
              [375, 667],
              [390, 844],
              [430, 932],
            ]
          : []),
        [844, 390],
        [568, 320],
        [667, 320],
        [1280, 720],
      ]) {
    const p = await b.newPage({
      ...(ios ? devices['iPhone 13 landscape'] : {}),
      viewport: { width, height },
      isMobile: width < 1000,
      hasTouch: width < 1000,
    })
    p.setDefaultTimeout(ios ? 15000 : 6000)
    const errors = []
    p.on('pageerror', (e) => errors.push(e.message))
    await priorHero(p)
    await p.goto('http://127.0.0.1:5185')
    await p.waitForSelector('#loading', { state: 'hidden' })
    const shot = async (k) => {
      await p.waitForTimeout(100)
      await p.screenshot({
        path: (process.env.OUT || 'docs/vault/') + phase + width + '-' + k + '.png',
        scale: 'css',
      })
    }
    const click = (s) => (width < 1000 ? p.tap(s) : p.click(s))
    const tap = (k) => click('[data-cmd="' + k + '"]')
    await p.evaluate(async () => {
      const { generate, gem } = await import('/src/items.ts')
      const g = game.gear
      g.gain(180)
      let seed = 810
      Math.random = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
      function make(slot, rarity, legend) {
        for (let i = 0; i < 1000; i++) {
          const o = generate(4, rarity === 3 ? 2 : 0, slot, g.builds)
          if (o.rarity === rarity && (!legend || o.legend === legend)) return o
        }
        throw Error('fixture')
      }
      for (const i of [3, 4, 5]) {
        const o = make(i, i - 2)
        if (!g.take(o) || !g.equip(o)) throw Error('equip')
      }
      for (const [i, q] of [
        [2, 3],
        [2, 2],
        [1, 0],
        [4, 1],
        [0, 2],
        [0, 1],
        [6, 3],
        [3, 2],
        [5, 1],
        [5, 3],
        [0, 3],
      ])
        g.take(make(i, q, i === 0 && q === 3 ? 6 : undefined))
      g.sort()
      while (g.used < 56) if (!g.take(gem(100 + (g.used % 20)))) throw Error('fill')
      g.collect(0)
      g.save()
    })
    await click('#bag')
    await shot('pack')
    await tap('character')
    await shot('stats')
    await tap('gems')
    await shot('gems')
    if (!process.env.BEFORE) {
      await tap('category:book')
      assert.equal(await p.locator('[data-cmd^="study:"]').count(), 272)
      await p.fill('.finder input', '雙生')
      await tap('study:203')
      await tap('mode:0')
      await tap('mode:1')
      assert.match(await p.locator('.showcase .caption').textContent(), /燈塔哨衛/)
      const pixels = () => p.locator('.showcase canvas').evaluate((el) => el.toDataURL())
      const start = await pixels()
      await p.waitForTimeout(730)
      assert.notEqual(await pixels(), start)
      await shot('book')
      await tap('gear')
      assert.equal(await p.locator('.showcase canvas').count(), 0)
      const read = () =>
        p.evaluate(() => ({
          weapon: game.gear.stats.weapon,
          qty: game.gear.used,
          ids: [...game.gear.verify()].sort(),
          wallet: game.gear.wallet,
        }))
      const initial = await read()
      assert.equal(initial.qty, 56)
      const idx = await p.evaluate(() => game.gear.bag.findIndex((o) => o.legend === 6))
      assert.ok(idx >= 0)
      const noOverlap = async (selector) => {
        const item = await p.locator(selector).boundingBox(),
          card = await p.locator('.float').boundingBox()
        assert.ok(
          width < height
            ? item.y + item.height <= card.y + 1 || card.y + card.height <= item.y + 1
            : item.x + item.width <= card.x + 1 || card.x + card.width <= item.x + 1,
        )
      }
      await tap('wallet')
      await shot('wallet')
      await tap('dismiss')
      await tap('item:' + idx)
      await noOverlap('[data-tile="' + idx + '"]')
      await shot('item')
      await tap('compare')
      assert.ok(await p.locator('.float details:last-of-type').evaluate((el) => el.open))
      await shot('compare')
      await tap('lock')
      assert.ok(await p.locator('[data-cmd="drop"]').isDisabled())
      await tap('lock')
      await tap('drop')
      await tap('dismiss')
      assert.deepEqual(await read(), initial)
      await tap('item:' + idx)
      await tap('equip')
      await noOverlap('[data-slot="0"]')
      assert.equal((await read()).weapon, 'spear')
      await tap('remove')
      assert.equal((await read()).weapon, 'spear')
      await tap('forge')
      await tap('strike')
      await tap('back')
      assert.equal((await read()).wallet[0], 1)
      await tap('forge')
      await tap('strike')
      await shot('forge')
      await tap('strike')
      assert.equal((await read()).wallet[0], 0)
      await tap('back')
      await tap('character')
      assert.match(await p.locator('.profile').innerText(), /刺陣/)
      await tap('sheet:1')
      await shot('source')
      await tap('sheet:2')
      await shot('effects')
      await tap('gems')
      await tap('slot:2')
      await tap('socket:0')
      await tap('clear')
      assert.equal((await read()).qty, 56)
      await tap('gem:3')
      await shot('preview')
      await tap('cancelStone')
      await tap('gem:3')
      await tap('link')
      assert.match(await p.locator('.links').innerText(), /逐雷者/)
      await shot('linked')
      await tap('close')
      await click('#configure')
      await click('.skill')
      await shot('choose')
      await click('[data-skill="3"]')
      assert.equal(await p.evaluate(() => game.gear.builds[0].skill), 3)
      const final = await read()
      assert.deepEqual(final.ids, initial.ids)
      await p.reload()
      await p.waitForSelector('#loading', { state: 'hidden' })
      assert.deepEqual(await read(), final)
      assert.equal(await p.evaluate(() => game.gear.builds[0].skill), 3)
      assert.equal(await p.evaluate(() => visualViewport.scale), 1)
    }
    assert.deepEqual(errors, [])
    console.log(width, phase, await p.evaluate(() => [game.gear.used, visualViewport.scale]))
    await p.close()
  }
} catch (e) {
  if (process.env.CI) console.error('::error::' + String(e.stack).replaceAll('\n', '%0A').slice(0, 1500))
  throw e
} finally {
  await b.close()
}
