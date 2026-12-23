// Film the same three training targets, driven by the actual combat button.
import { chromium } from 'playwright'
import { mkdtempSync, writeFileSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
import assert from 'node:assert/strict'
const dir = mkdtempSync('/tmp/weapon-film-')
const b = await chromium.launch({
  executablePath: process.env.CHROME_BIN || '/usr/bin/chromium',
  args: ['--no-sandbox'],
})
const reports = []
console.log(dir)
try {
  for (const [kind, art] of [
    ['sword', '56'],
    ['staff', '58'],
    ['fist', '59'],
  ]) {
    const p = await b.newPage({ viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true })
    p.setDefaultTimeout(7000)
    await p.routeWebSocket('**/*', () => {})
    p.on('pageerror', (e) => console.log(e.message))
    await p.addInitScript(() => {
      let seed = 477
      Math.random = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
      const real = requestAnimationFrame.bind(window)
      window.requestAnimationFrame = (f) => (f.name === 'loop' ? ((window.tick = f), 1) : real(f))
      let ms = 0
      window.advance = (n) => {
        while (n-- > 0) tick((ms += 1000 / 60))
      }
    })
    const ready = async () => {
      await p.waitForFunction(() => window.tick && window.game)
      await p.evaluate(() => advance(10))
    }
    await p.goto('http://localhost:5185')
    await ready()
    const tap = (k) => p.tap('[data-cmd="' + k + '"]')
    if (kind === 'staff') {
      await p.evaluate(async () => {
        const { generate, baseIndex } = await import('/src/items.ts')
        let it
        do {
          it = generate(1, 0, 0, game.gear.builds)
        } while (baseIndex(it) !== 1 || it.rarity !== 0)
        if (!game.gear.take(it)) throw Error('staff')
      })
      await p.tap('#bag')
      await tap('item:0')
      await tap('equip')
      await tap('character')
      await p.screenshot({ path: 'docs/weapons/staff-character.png' })
      await tap('close')
    }
    if (kind === 'fist') {
      await p.tap('#bag')
      await tap('slot:0')
      await tap('remove')
      await tap('close')
    }
    await p.evaluate(() => advance(5))
    assert.equal(await p.getAttribute('#sword .art', 'data-art'), art)
    await p.reload()
    await ready()
    assert.equal(await p.getAttribute('#sword .art', 'data-art'), art)
    assert.equal(await p.evaluate(() => game.gear.stats.weapon), kind)
    await p.touchscreen.tap(282, 284)
    await p.waitForFunction(() => game.combat.training)
    await p.keyboard.down('a')
    await p.evaluate(() => advance(45))
    await p.keyboard.up('a')
    await p.evaluate(() => advance(72))
    const session = await p.context().newCDPSession(p),
      rect = await p.locator('#sword').boundingBox()
    const x = rect.x + rect.width / 2,
      y = rect.y + rect.height / 2
    const touch = (type, ...touchPoints) => session.send('Input.dispatchTouchEvent', { type, touchPoints })
    const hold = async () => {
      await touch('touchStart', { x, y })
      await p.waitForTimeout(130)
    }
    const read = () =>
      p.evaluate(() => {
        const c = game.combat
        return { x: c.hero.x, damage: c.dealt, shots: c.shots.length }
      })
    const start = await read()
    let n = 0
    async function film(count) {
      for (let i = 0; i < count; i++) {
        await p.evaluate(() => advance(3))
        const shot = await p.screenshot()
        writeFileSync(dir + '/' + kind + n + '.png', shot)
        if ([6, 9, 59, 68].includes(n)) writeFileSync('docs/weapons/' + kind + n + '.png', shot)
        n++
      }
    }
    await film(3)
    await hold()
    await film(32)
    await touch('touchEnd')
    await film(8)
    const far = await read()
    assert.equal(far.damage > 0, kind === 'staff')
    await p.keyboard.down('d')
    await film(17)
    await p.keyboard.up('d')
    await hold()
    await film(19)
    await touch('touchEnd')
    await film(10)
    const middle = await read()
    assert.equal(middle.damage > far.damage, kind !== 'fist')
    await p.keyboard.down('d')
    await film(4)
    await p.keyboard.up('d')
    await hold()
    await film(20)
    await touch('touchEnd')
    await film(7)
    const near = await read()
    assert.ok(near.damage > middle.damage)
    reports.push({ kind, start, far, middle, near })
    console.log(kind, far, near)
    // Use a fresh empty stretch of floor for directional contact poses.
    await p.keyboard.down('a')
    await p.evaluate(() => advance(108))
    await p.keyboard.up('a')
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4
      await touch('touchStart', { x, y })
      await touch('touchMove', { x: x + 40 * Math.cos(a), y: y + 40 * Math.sin(a) })
      await p.evaluate((n) => advance(n), kind === 'staff' ? 10 : 6)
      await touch('touchEnd')
      const diff = await p.evaluate((a) => Math.cos(game.combat.hero.a - a), a)
      assert.ok(diff > 0.99, kind + i)
      await p.screenshot({ path: dir + '/' + kind + '-dir' + i + '.png' })
      await p.evaluate(() => advance(35))
    }
    await p.close()
  }
} finally {
  await b.close()
}
writeFileSync('docs/weapons/training.json', JSON.stringify(reports, null, 2))
const ff = (args) => execFileSync('ffmpeg', ['-loglevel', 'error', '-y', ...args])
ff([
  '-framerate',
  '20',
  '-i',
  dir + '/sword%d.png',
  '-framerate',
  '20',
  '-i',
  dir + '/staff%d.png',
  '-filter_complex',
  '[0:v][1:v]vstack',
  '-c:v',
  'libx264',
  '-threads',
  '3',
  '-preset',
  'fast',
  '-crf',
  '15',
  '-pix_fmt',
  'yuv420p',
  '-movflags',
  '+faststart',
  'public/weapons.mp4',
])
for (const kind of ['sword', 'staff', 'fist']) {
  ff([
    '-i',
    dir + '/' + kind + '-dir%d.png',
    '-vf',
    'crop=132:136:157:174,tile=4x2',
    '-frames:v',
    '1',
    'docs/weapons/' + kind + '-directions.png',
  ])
}
