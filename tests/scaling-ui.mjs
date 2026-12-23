import { chromium } from 'playwright'
import { writeFileSync } from 'node:fs'
import assert from 'node:assert/strict'
const b = await chromium.launch({ executablePath: '/usr/bin/chromium', args: ['--no-sandbox'] })
try {
  const p = await b.newPage({ viewport: { width: 844, height: 390 }, isMobile: true, hasTouch: true })
  p.setDefaultTimeout(9000)
  const errors = []
  p.on('pageerror', (e) => errors.push(e.message))
  await p.routeWebSocket('**/*', () => {})
  const wait = (n) => p.waitForTimeout(n),
    ready = async () => {
      await p.waitForSelector('#loading', { state: 'hidden' })
      await wait(420)
    }
  const tap = (s) => p.tap(s),
    cmd = (k) => tap('[data-cmd="' + k + '"]')
  const shot = async (name) => {
    await wait(350)
    await p.screenshot({ path: 'docs/scaling/' + name + '.png' })
  }
  const station = async (x, y) => {
    const [u, v] = await p.evaluate(
      ([x, y]) => {
        const c = game.camera,
          r = document.querySelector('#view').getBoundingClientRect()
        return [r.x + (r.width * (x - c.x)) / c.w, r.y + (r.height * (y - c.y)) / c.h]
      },
      [x, y],
    )
    await p.touchscreen.tap(u, v)
    await wait(450)
  }
  await p.goto('http://127.0.0.1:5185/')
  await ready()
  await tap('#gems')
  await cmd('slot:2')
  await cmd('socket:0')
  const id = await p.evaluate(() => game.gear.keys[0])
  await cmd('owned:' + id)
  await cmd('link')
  assert.equal(await p.evaluate(() => game.gear.builds[0].skill), 0)
  await cmd('close')
  async function run(name) {
    await tap('#gems')
    await cmd('slot:2')
    await cmd('socket:0')
    const shown = await p.locator('.scaling b').textContent()
    await shot(name + '-skill')
    await cmd('close')
    await station(214, 226)
    await p.evaluate(() => {
      const a = game.combat
      if (!a.training) throw Error('training')
      a.random = () => 0.85
      const hit = a.hit.bind(a)
      window.hits = []
      a.hit = (...args) => {
        const old = a.dealt
        hit(...args)
        if (!args[4] && args[1].k === 0) hits.push({ damage: a.dealt - old })
      }
    })
    await p.locator('.skill').first().tap()
    await p.waitForFunction(() => window.hits.length)
    const result = await p.evaluate(() => ({
      firstHit: hits[0].damage,
      weapon: game.gear.equipped[0].name,
      skill: game.gear.builds[0],
      magic: game.gear.stats.magic,
    }))
    await shot(name + '-battle')
    await station(214, 226)
    assert.ok(Math.abs(+shown.split(' ')[1] - result.firstHit) < 0.001)
    return { shown, ...result }
  }
  const before = await run('before')
  await station(251, 169)
  await tap('[data-lot="1"]')
  await shot('merchant')
  await tap('#purchase')
  await tap('#purchase')
  await tap('#leaveShop')
  await tap('#bag')
  await cmd('item:0')
  await cmd('compare')
  await shot('compare')
  await cmd('equip')
  await cmd('close')
  await p.reload()
  await ready()
  const after = await run('after')
  console.log({ before, after })
  assert.ok(after.firstHit > before.firstHit)
  writeFileSync('docs/scaling/swap.json', JSON.stringify({ before, after }, null, 2))
  await tap('#gems')
  await cmd('category:book')
  for (const [width, height] of [
    [844, 390],
    [390, 844],
    [320, 568],
    [568, 320],
  ]) {
    await p.setViewportSize({ width, height })
    await wait(570)
    if (!(await p.locator('.glist [data-cmd="study:3"]').count())) await cmd('category:book')
    for (const [name, id] of [
      ['spell', 0],
      ['attack', 3],
      ['minion', 6],
      ['trigger', 220],
    ]) {
      await cmd('study:' + id)
      await shot(name + width)
      const box = await p
        .locator('.showcase')
        .evaluate((el) => [el.scrollWidth - el.clientWidth, el.scrollHeight - el.clientHeight])
      assert.ok(
        box.every((x) => x <= 1),
        name + width + ' ' + box,
      )
      if (id === 6 && width === 844) {
        await tap('.formula summary')
        await p.locator('.formula').evaluate((el) => el.scrollIntoView({ block: 'center' }))
        await shot('sources')
      }
    }
  }
  await p.fill('.finder input', '法術 火焰')
  assert.ok(await p.locator('[data-cmd="study:0"]').isVisible())
  assert.ok(!(await p.locator('[data-cmd="study:6"]').isVisible()))
  await p.fill('.finder input', '觸發 閃電')
  assert.ok(await p.locator('[data-cmd="study:220"]').isVisible())
  assert.deepEqual(errors, [])
} finally {
  await b.close()
}
