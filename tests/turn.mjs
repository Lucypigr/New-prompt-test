import { priorHero } from './legacy.mjs'
import { campaign } from './visit.mjs'
import { chromium, webkit, devices } from 'playwright'
import assert from 'node:assert/strict'
const ios = !!process.env.IOS,
  out = process.env.OUT || 'docs/turn/',
  prefix = ios ? 'webkit' : 'turn'
const browser = await (ios
  ? webkit.launch()
  : chromium.launch({ executablePath: process.env.CHROME_BIN || '/usr/bin/chromium', args: ['--no-sandbox'] }))
try {
  const p = await browser.newPage({ ...devices['iPhone 13'], deviceScaleFactor: ios ? 3 : 2 })
  p.setDefaultTimeout(ios ? 26000 : 8000)
  const errors = []
  p.on('pageerror', (e) => errors.push(e.message))
  const session = ios ? null : await p.context().newCDPSession(p)
  const event = (type, ...touchPoints) => session.send('Input.dispatchTouchEvent', { type, touchPoints })
  const wait = (ms) => p.waitForTimeout(ms)
  const portrait = [390, 844],
    wide = [844, 390]
  const tap = (k) => p.tap('[data-cmd="' + k + '"]')
  const opt = (i) => p.locator('#options button').nth(i).tap()
  const ready = async () => {
    await p.waitForSelector('#loading', { state: 'hidden' })
    await wait(400)
  }
  const shot = async (name) => p.screenshot({ path: out + prefix + '-' + name + '.png', scale: 'css' })
  const point = async (s, id = 1) => {
    const r = await p.locator(s).first().boundingBox()
    return { id, x: r.x + r.width / 2, y: r.y + r.height / 2 }
  }
  const metrics = []
  const rotate = async ([width, height], name) => {
    await p.setViewportSize({ width, height })
    await p.waitForFunction((tall) => {
      const c = game.camera,
        el = document.querySelector('#view')
      return (
        document.documentElement.hasAttribute('data-tall') === tall &&
        Math.abs(el.clientWidth / el.clientHeight - c.w / c.h) < 0.002
      )
    }, width < height)
    await wait(275)
    const m = await p.evaluate(() => {
      const el = document.querySelector('#view'),
        r = el.getBoundingClientRect(),
        c = game.camera
      return {
        size: [innerWidth, innerHeight],
        css: [r.width, r.height],
        pixels: [el.width, el.height],
        world: [c.w, c.h],
        scale: visualViewport.scale,
      }
    })
    assert.equal(m.scale, 1)
    assert.ok(Math.abs(m.pixels[0] / m.pixels[1] - m.css[0] / m.css[1]) < 0.01)
    metrics.push(m)
    if (name) await shot(name)
  }
  const check = async (s) => {
    const result = await p.evaluate(
      (s) =>
        [...document.querySelectorAll(s)]
          .filter((el) => {
            const r = el.getBoundingClientRect()
            return (
              !!r.width &&
              !el.disabled &&
              (r.left < -0.5 ||
                r.right > innerWidth + 0.5 ||
                r.top < -0.5 ||
                r.bottom > innerHeight + 0.5 ||
                !el.contains(document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2)))
            )
          })
          .map((el) => el.id || el.dataset.cmd || el.innerText),
      s,
    )
    assert.deepEqual(result, [])
  }
  const state = () =>
    p.evaluate(() =>
      JSON.stringify([
        game.gear.wallet,
        game.gear.equipped,
        game.gear.bag,
        game.gear.keys,
        game.depth,
        game.room.items,
        game.wave,
        game.cleared,
      ]),
    )
  await priorHero(p)
  await p.goto('http://127.0.0.1:5185')
  await ready()
  await p.tap('#pause')
  await opt(2)
  await shot('settings')
  await opt(1)
  await opt(0)
  await rotate(wide, 'hint')
  assert.ok(await p.locator('#orientationHint').isVisible())
  await p.reload()
  await ready()
  assert.equal(await p.evaluate(() => localStorage.getItem('abyssfall.layout.v1')), '1')
  await p.tap('#pause')
  await opt(2)
  await opt(2)
  await opt(0)
  await rotate(portrait)
  assert.ok(await p.locator('#orientationHint').isVisible())
  await p.tap('#pause')
  await opt(2)
  await opt(0)
  await opt(0)
  await check('#tools button,#commands button,#stick')
  // Project the actual workshop coordinates, including the vertical offset.
  const station = async () => {
    const [x, y] = await p.evaluate(() => {
      const c = game.camera,
        r = document.querySelector('#view').getBoundingClientRect()
      return [r.x + ((184 - c.x) * r.width) / c.w, r.y + ((160 - c.y) * r.height) / c.h]
    })
    await p.touchscreen.tap(x, y)
    await p.waitForSelector('#counter')
    assert.equal(await p.locator('#counter div button').count(), 30)
  }
  await station()
  await rotate(wide)
  await p.locator('#options button').last().tap()
  await station()
  await rotate(portrait, 'workshop')
  await p.locator('#options button').last().tap()
  await p.evaluate(async () => {
    const g = game.gear,
      { generate } = await import('/src/items.ts')
    let it
    do it = generate(4, 2, 0, g.builds)
    while (it.legend !== 3)
    g.take(it)
    g.collect(0)
    g.save()
  })
  await p.tap('#bag')
  const saved = await state()
  if (session) {
    const a = await point('[data-tile="0"]')
    await event('touchStart', a)
    await event('touchMove', { ...a, x: a.x + 23, y: a.y - 44 })
    await p.waitForSelector('.ghost')
    await rotate(wide, 'drag-cancel')
    await event('touchEnd')
    assert.equal(await p.locator('.ghost').count(), 0)
    assert.equal(await state(), saved)
    await rotate(portrait)
  }
  await tap('item:0')
  await rotate(wide)
  await check('.float button')
  await tap('equip')
  await tap('forge')
  await tap('strike')
  const pending = await state()
  await rotate(portrait, 'confirm')
  assert.equal(await state(), pending)
  if (session) {
    const confirm = await point('[data-cmd="strike"]')
    await event('touchStart', confirm)
    await rotate(wide)
    await event('touchEnd')
    await rotate(portrait)
  }
  assert.equal(await p.evaluate(() => game.gear.wallet[0]), 1)
  await tap('strike')
  assert.equal(await p.evaluate(() => game.gear.wallet[0]), 0)
  await tap('back')
  await tap('gems')
  await tap('category:book')
  await p.fill('.finder input', '雷鳴')
  if (!ios) {
    await p.setViewportSize({ width: 390, height: 385 })
    await p.waitForSelector('[data-keyboard]')
    await shot('keyboard')
    await p.keyboard.press('Enter')
    await p.setViewportSize({ width: 390, height: 844 })
    await wait(400)
  }
  await tap('study:121')
  await tap('expand')
  await wait(780)
  await shot('expanded')
  const before = await p.locator('.showcase canvas').evaluate((c) => c.toDataURL())
  await rotate(wide)
  assert.equal(await p.locator('.finder input').inputValue(), '雷鳴')
  assert.notEqual(before, await p.locator('.showcase canvas').evaluate((c) => c.toDataURL()))
  await rotate(portrait)
  await tap('expand')
  // The book uses the equipment column for the demo. Return through the owned tab.
  const original = await state()
  const save = () => p.evaluate(() => localStorage.getItem('abyssfall.gear.v2'))
  const stored = await save()
  await tap('tryout')
  const select = p.locator('[aria-label="加入輔助"]')
  await select.selectOption({ index: (await select.locator('option').count()) - 1 })
  assert.match(await p.locator('.tryout [aria-live]').textContent(), /試算後/)
  await tap('tryout')
  assert.equal(await state(), original)
  assert.equal(await save(), stored)
  await tap('category:socket')
  await tap('slot:2')
  await tap('socket:0')
  await tap('gem:4')
  await tap('link')
  await tap('close')
  const after = await state()
  await p.reload()
  await ready()
  assert.equal(await state(), after)
  await p.tap('#configure')
  await p.locator('.skill').first().tap()
  await rotate(wide)
  await rotate(portrait, 'skills')
  await check('#choices button')
  await p.tap('[data-exit]')
  await campaign(p)
  await p.waitForFunction(() => game.runTime > 0 && game.combat.enemies.length > 0)
  await p.evaluate(() => {
    window.references = [game.room, game.combat.hero, ...game.combat.enemies]
    window.begin = game.runTime
  })
  if (session) {
    const a = await point('#stick'),
      f = await point('.skill:nth-child(4)', 2)
    await event('touchStart', a, f)
    await event('touchMove', { ...a, x: a.x + 24 }, { ...f, x: f.x - 24, y: f.y - 35 })
    await wait(310)
    await shot('aim')
    assert.ok(await p.evaluate(() => game.combat.hero.mp < game.gear.stats.mp))
  } else await p.locator('.skill').nth(1).tap()
  await rotate(wide, 'battle-wide')
  if (session) await event('touchEnd')
  await wait(150)
  assert.equal(await p.locator('#commands .on').count(), 0)
  assert.equal(await p.locator('#stick i').evaluate((el) => el.style.transform), '')
  assert.ok(
    await p.evaluate(
      () =>
        references[0] === game.room &&
        references[1] === game.combat.hero &&
        game.runTime > begin &&
        game.combat.enemies.some((t) => references.includes(t)),
    ),
  )
  await p.tap('#dash')
  await wait(110)
  assert.ok(await p.evaluate(() => game.combat.dashCd > 0))
  await p.tap('#pause')
  const frozen = await p.evaluate(() => [
    game.runTime,
    game.combat.hero.x,
    game.combat.enemies.map((e) => [e.id, e.x, e.y, e.hp]),
  ])
  for (const size of [
    [320, 568],
    [568, 320],
    [375, 667],
    [667, 375],
    [430, 932],
    [932, 430],
    portrait,
    [390, 720],
    portrait,
  ])
    await rotate(size)
  assert.deepEqual(
    await p.evaluate(() => [
      game.runTime,
      game.combat.hero.x,
      game.combat.enemies.map((e) => [e.id, e.x, e.y, e.hp]),
    ]),
    frozen,
  )
  await opt(0)
  await wait(270)
  await shot('battle-tall')
  await check('#commands button,#stick,#tools button')
  assert.deepEqual(errors, [])
  console.log(prefix, metrics.length, 'transitions passed', JSON.stringify(metrics.slice(-9)))
} catch (e) {
  console.error('::error::' + String(e.stack).replaceAll('\n', '%0A').slice(0, 1400))
  throw e
} finally {
  await browser.close()
}
