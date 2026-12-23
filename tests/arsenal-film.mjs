// Film the ten new weapons against training targets, driven by the actual combat button.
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
  let frame = 0
  for (const [index, kind] of [
    'dagger',
    'axe',
    'hammer',
    'spear',
    'bow',
    'wand',
    'greatsword',
    'scythe',
    'crossbow',
    'halberd',
  ].entries()) {
    const art = String(224 + index)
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
    {
      await p.evaluate(async (index) => {
        const { generate, baseIndex } = await import('/src/items.ts')
        let it
        do {
          it = generate(2, 2, 0, game.gear.builds)
        } while (baseIndex(it) !== index + 2 || it.rarity !== 3)
        if (!game.gear.take(it)) throw Error('weapon')
      }, index)
      await p.tap('#bag')
      await tap('item:0')
      await tap('equip')
      await tap('character')
      await p.screenshot({ path: 'docs/armory7/' + kind + '-sheet.png' })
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
    const key = ['wand', 'bow', 'crossbow'].includes(kind) ? 'a' : 'd'
    await p.keyboard.down(key)
    await p.evaluate((n) => advance(n), key === 'a' ? 34 : 13)
    await p.keyboard.up(key)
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
        writeFileSync(dir + '/' + frame++ + '.png', shot)
        if (n === 7) writeFileSync('docs/armory7/' + kind + '-strike.png', shot)
        n++
      }
    }
    await film(3)
    await hold()
    await film(34)
    await touch('touchEnd')
    await film(3)
    const end = await read()
    console.log(kind, start, end)
    reports.push({ kind, start, end })
    await p.close()
  }
} finally {
  await b.close()
}
writeFileSync('docs/armory7/training.json', JSON.stringify(reports, null, 2))
execFileSync('ffmpeg', [
  '-loglevel',
  'error',
  '-y',
  '-framerate',
  '20',
  '-i',
  dir + '/%d.png',
  '-c:v',
  'libx264',
  '-threads',
  '3',
  '-crf',
  '15',
  '-pix_fmt',
  'yuv420p',
  '-movflags',
  '+faststart',
  'public/arsenal.mp4',
])
for (const r of reports) assert.ok(r.end.damage > 0, r.kind)
