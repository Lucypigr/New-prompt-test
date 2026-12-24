import { chromium } from 'playwright'
import { campaign } from './visit.mjs'
import assert from 'node:assert/strict'
import { mkdirSync } from 'node:fs'
const dir = process.env.OUT || '/tmp/dawn-proof'
mkdirSync(dir, { recursive: true })
const browser = await chromium.launch({
  executablePath: process.env.CHROME_BIN || '/usr/bin/chromium',
  args: ['--no-sandbox'],
})
const viewport = { width: 844, height: 390 }
const ctx = await browser.newContext({
  isMobile: true,
  hasTouch: true,
  viewport,
  ...(process.env.FILM ? { recordVideo: { dir, size: viewport } } : {}),
})
const p = await ctx.newPage(),
  errors = []
p.on('pageerror', (e) => {
  errors.push(e.message)
  console.log(e.message)
})
p.setDefaultTimeout(5400)
const tap = (k) => p.tap('[data-cmd="' + k + '"]')
const shot = async (name) => {
  await p.waitForTimeout(180)
  await p.screenshot({ path: dir + '/' + name + '.png', scale: 'css' })
}
const vial = (k) => p.tap('#phials [data-do="' + k + '"]')
try {
  await p.addInitScript(() => {
    let seed = 889
    Math.random = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
  })
  await p.routeWebSocket('**/*', () => {})
  await p.goto('http://127.0.0.1:5185')
  await p.waitForSelector('#loading', { state: 'hidden' })
  // Advance the profile and seed a legal four-link robe. All purchases and links below use the actual interface.
  await p.evaluate(async () => {
    const { generate, gem } = await import('/src/items.ts')
    const g = game.gear
    g.depth = 2
    g.embers = 75
    g.gain(290)
    g.pearls = 16
    const robe = generate(4, 0, 2, [], { level: 20, rarity: 0, base: '星紋法衣' })
    robe.sockets = ['主', '輔', '通', '通'].map((type) => ({ type, group: 0 }))
    if (!g.take(robe) || !g.equip(robe)) throw Error('robe')
    for (const n of [8, 401]) if (!g.take(gem(n))) throw Error('bag')
    g.save()
  })
  const pos = await p.evaluate(() => {
    const b = document.querySelector('#view').getBoundingClientRect(),
      { x, y, w, h } = game.camera
    return [b.x + (b.width * (251 - x)) / w, b.y + (b.height * (162 - y)) / h]
  })
  await p.touchscreen.tap(...pos)
  await p.tap('#vialShop')
  await p.locator('#phials nav button').first().tap()
  await vial('buy')
  await vial('buy')
  await vial('wear')
  await shot('satchel')
  await p.locator('#phials summary').last().tap()
  await vial('gem0')
  await vial('gem0')
  await vial('close')
  await p.tap('[data-mode="1"]')
  for (const n of [300, 301, 307]) {
    await p
      .locator('[data-lot]')
      .filter({ hasText: { 300: '瞬影突襲', 301: '旋光織束', 307: '鏡羽散射' }[n] })
      .tap()
    await p.tap('#purchase')
    await p.tap('#purchase')
  }
  await p.tap('#leaveShop')
  await p.tap('#gems')
  await tap('slot:2')
  const link = async (i, id) => {
    await tap('socket:' + i)
    await tap('gem:' + id)
    await tap('link')
  }
  await link(0, 307)
  await link(1, 8)
  await link(2, 301)
  await tap('socket:3')
  await tap('consecrate')
  await tap('consecrate')
  await tap('category:holy')
  await tap('gem:500')
  await tap('link')
  await shot('sacred')
  await link(1, 401)
  await tap('socket:0')
  await shot('trigger')
  await tap('slot:1')
  await link(0, 300)
  await tap('close')
  for (const [i, skill] of [
    [0, 31],
    [1, 37],
    [2, 30],
  ]) {
    await p.tap('#configure')
    await p.locator('.skill').nth(i).tap()
    await p.tap('[data-skill="' + skill + '"][data-source]')
  }
  const snap = () =>
    p.evaluate(() => ({
      builds: game.gear.builds,
      charges: game.gear.belt.map((b) => b.charges),
      pearls: game.gear.pearls,
      failed: game.gear.failed,
    }))
  const before = await snap()
  assert.deepEqual(
    before.builds.map((b) => b.skill),
    [31, 37, 30],
  )
  assert.deepEqual(before.builds[1].supports, [41, 70])
  assert.equal(before.pearls, 0)
  await p.reload()
  await p.waitForSelector('#loading', { state: 'hidden' })
  assert.deepEqual(await snap(), before)
  for (const [width, height] of [
    [568, 320],
    [667, 320],
    [390, 844],
    [320, 568],
    [844, 390],
  ]) {
    await p.setViewportSize({ width, height })
    await p.waitForTimeout(420)
    const layout = await p.evaluate(() => {
      const buttons = [...document.querySelectorAll('#commands button,#tools button,#stick')].map((e) => [
        e.id,
        e.getBoundingClientRect(),
      ])
      const bad = []
      for (const [name, r] of buttons.filter(([id]) => id.endsWith('Vial'))) {
        if (!r.width || r.x < 0 || r.y < 0 || r.right > innerWidth || r.bottom > innerHeight) bad.push(name)
        for (const [key, t] of buttons)
          if (
            name !== key &&
            t.width &&
            Math.hypot(r.x + r.width / 2 - t.x - t.width / 2, r.y + r.height / 2 - t.y - t.height / 2) <
              (r.width + t.width) / 2 - 1
          )
            bad.push([name, key])
      }
      return bad
    })
    assert.deepEqual(layout, [], String(width) + JSON.stringify(layout))
    await shot('hud-' + width)
  }
  await campaign(p)
  await p.waitForTimeout(500)
  await p.evaluate(() => {
    game.combat.hero.hp -= 30
    game.combat.hero.mp -= 40
  })
  await p.tap('#lifeVial')
  await p.tap('#manaVial')
  assert.ok((await snap()).charges.every((v) => v < 30))
  const hold = async (selector, ms) => {
    const r = await p.locator(selector).first().boundingBox()
    const session = await ctx.newCDPSession(p)
    await session.send('Input.dispatchTouchEvent', {
      type: 'touchStart',
      touchPoints: [{ x: r.x + r.width / 2, y: r.y + r.height / 2 }],
    })
    await p.waitForTimeout(ms)
    await session.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
    await session.detach()
  }
  await hold('#lifeVial', 590)
  await vial('close')
  await hold('.skill', 1900)
  const measured = () =>
    p.evaluate(() => ({
      produced: game.combat.produced,
      hits: game.combat.dealt,
      meters: [...game.combat.meters.values()],
      level: game.gear.equipped[2].sockets[0].gem.level,
      xp: game.gear.equipped[2].sockets[0].gem.xp,
    }))
  const first = await measured()
  console.log('touch', first)
  assert.ok(first.produced >= 30 && first.meters[0].casts > 0)
  await p.waitForTimeout(740)
  assert.equal((await measured()).meters[0].casts, first.meters[0].casts)
  await p.locator('.skill').nth(2).tap()
  await shot('combat')
  const loaded = await snap()
  await p.reload()
  await p.waitForSelector('#loading', { state: 'hidden' })
  assert.deepEqual((await snap()).charges, loaded.charges)
  await campaign(p)
  // Sustained stress case only. Make durable target dummies, maintain energy, run normal rAF, combat and Canvas.
  await p.evaluate(() => {
    const c = game.combat
    c.training = true
    for (let i = 0; i < 16; i++) {
      const a = (i * Math.PI) / 8
      c.spawn(0, c.hero.x + Math.cos(a) * 104, c.hero.y + Math.sin(a) * 78, 4)
    }
    for (const e of c.enemies) e.hp = e.maxHp = 9999
  })
  for (const dense of [false, true]) {
    await p.evaluate((dense) => {
      const g = game.gear,
        c = game.combat
      const b = { skill: 41, supports: dense ? [0, 55, 70, 5, 9] : [0, 55, 5, 9] }
      g.builds[0] = b
      g.circuits = []
      c.cds.fill(0)
      c.produced = 0
    }, dense)
    await p.keyboard.down('q')
    await p.waitForTimeout(530)
    const result = await p.evaluate(async () => {
      const c = game.combat,
        dt = []
      let peak = 0,
        prev = performance.now(),
        start = prev
      for (let i = 0; i < 180; i++) {
        await new Promise(requestAnimationFrame)
        const t = performance.now()
        dt.push(t - prev)
        prev = t
        peak = Math.max(peak, c.shots.length)
        c.hero.mp = game.gear.stats.mp
      }
      return {
        fps: +((dt.length * 1000) / (prev - start)).toFixed(2),
        p95: +dt.sort((a, b) => a - b)[170].toFixed(2),
        peak,
        targets: c.enemies.length,
        spawned: c.produced,
      }
    })
    console.log(dense ? 'tenfold' : 'control', result)
    await shot(dense ? 'density' : 'control')
    await p.keyboard.up('q')
  }
  assert.deepEqual(errors, [])
} catch (e) {
  await shot('failure')
  throw e
} finally {
  await ctx.close()
  await browser.close()
}
