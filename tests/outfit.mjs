// Capture actual browser frames. The RAF clock advances twice per recorded frame.
import { chromium } from 'playwright'
import { mkdirSync, writeFileSync, mkdtempSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
import assert from 'node:assert/strict'
const out = 'docs/outfit'
mkdirSync(out, { recursive: true })
const dir = mkdtempSync('/tmp/outfit-')
console.log(dir)
const browser = await chromium.launch({
  executablePath: process.env.CHROME_BIN || '/usr/bin/chromium',
  args: ['--no-sandbox'],
})
try {
  const p = await browser.newPage({ viewport: { width: 844, height: 390 }, hasTouch: true })
  const errors = []
  p.on('pageerror', (e) => {
    errors.push(e.message)
    console.log(e.message)
  })
  await p.routeWebSocket('**/*', () => {})
  p.setDefaultTimeout(5000)
  await p.addInitScript(() => {
    let seed = 2839
    Math.random = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
    const raf = requestAnimationFrame.bind(window)
    window.requestAnimationFrame = (f) => (f.name === 'loop' ? ((window.loopFrame = f), 1) : raf(f))
    window.clock = 100
    window.step = (n) => {
      for (let k = 0; k < n; k++) loopFrame((clock += 1000 / 60))
    }
  })
  await p.goto('http://localhost:5185/')
  const ready = async () => {
    await p.waitForFunction(() => window.loopFrame && window.game)
    await p.evaluate(() => step(4))
  }
  await ready()
  let count = 0
  const modes = new Set()
  const frame = async (n, still = '', hold = 1) => {
    for (let j = 0; j < n; j++) {
      const mode = await p.evaluate(() => {
        step(2)
        const h = game.combat.hero
        return h.mode === 'attack' && game.combat.casting ? 'cast' : h.mode
      })
      modes.add(mode)
      const data = await p.screenshot()
      for (let k = 0; k < hold; k++) writeFileSync(dir + '/' + count++ + '.png', data)
      if (still && j === n - 1) writeFileSync(out + '/' + still + '.png', data)
    }
  }
  const cmd = (k) => p.tap('[data-cmd="' + k + '"]')
  const look = () => p.evaluate(() => game.gear.equipped.slice(0, 5).map((o) => o?.base ?? null))
  const equip = async (base) => {
    const idx = await p.evaluate((name) => game.gear.bag.findIndex((it) => it.base === name), base)
    assert.ok(idx >= 0)
    await p.tap('#bag')
    await cmd('item:' + idx)
    await frame(1, '', 13)
    await cmd('equip')
    await cmd('close')
    await frame(1)
    assert.equal((await look())[0], base)
  }
  const fixture = async (variant) =>
    p.evaluate(async (variant) => {
      const { bases, generate } = await import('/src/items.ts')
      const g = game.gear
      function make(slot, n) {
        let item
        do {
          item = generate(3, 1, slot, g.builds)
        } while (item.base !== bases[slot][n].name || !item.sockets.length)
        if (!g.take(item)) throw Error('bag')
        return item
      }
      for (let slot = 0; slot < 5; slot++) {
        const it = make(slot, variant)
        if (!g.equip(it)) throw Error('equip')
      }
      if (!variant) make(0, 1)
      const stone = g.bag.find((it) => it.gem === 7)
      for (const it of g.equipped.slice(1, 5)) {
        const k = it.sockets.findIndex((_, i) => !g.reason(it, i, stone))
        if (k >= 0 && g.insert(it, k, stone) && g.assign(stone.id, 0)) return
      }
      throw Error('socket')
    }, variant)
  await p.mouse.move(570, 335)
  await frame(1, 'starter', 18)
  await fixture(0)
  await frame(2, 'knight', 10)
  await p.tap('#bag')
  await cmd('slot:0')
  await frame(1, '', 14)
  await cmd('remove')
  await cmd('close')
  await frame(2, 'empty', 8)
  assert.equal((await look())[0], null)
  await equip('迴聲法杖')
  await frame(2, 'mixed', 9)
  await equip('暮鋼長劍')
  console.log(await look())
  for (const keys of ['a', 'aw', 'w', 'dw', 'd', 'ds', 's', 'as']) {
    for (const k of keys) await p.keyboard.down(k)
    await frame(9)
    const actual = await p.evaluate(() => {
      const h = game.combat.hero
      return h.move ? Math.round((h.a * 4) / Math.PI) : 99
    })
    assert.equal((actual + 8) % 8, ['d', 'ds', 's', 'as', 'a', 'aw', 'w', 'dw'].indexOf(keys))
    for (const k of keys) await p.keyboard.up(k)
  }
  const fight = async (tag) => {
    await p.keyboard.press('Enter')
    await p.mouse.move(615, 180)
    await frame(10)
    await p.mouse.down()
    await frame(3, tag + '-swing')
    await frame(18)
    await p.mouse.up()
    await frame(10)
    await p.keyboard.press('q')
    await frame(3, tag + '-cast')
    await frame(10)
    await p.keyboard.down('d')
    await p.keyboard.press('Space')
    await frame(3, tag + '-dash')
    await frame(7)
    await p.keyboard.up('d')
    await frame(6)
  }
  await fight('knight')
  await p.evaluate(() => localStorage.removeItem('abyssfall.gear.v2'))
  await p.reload()
  await ready()
  await fixture(1)
  const save = await look()
  await p.reload()
  await ready()
  assert.deepEqual(await look(), save)
  assert.equal(await p.evaluate(() => game.gear.failed), false)
  console.log(save, count)
  await p.mouse.move(570, 335)
  await frame(5, 'mage', 4)
  await p.keyboard.down('a')
  await frame(14)
  await p.keyboard.up('a')
  await p.keyboard.down('d')
  await frame(14)
  await p.keyboard.up('d')
  await fight('mage')
  console.log(modes, count)
  for (const m of ['cast', 'attack', 'dash']) assert.ok(modes.has(m))
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
}
execFileSync('ffmpeg', [
  '-loglevel',
  'error',
  '-y',
  '-framerate',
  '30',
  '-i',
  dir + '/%d.png',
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
  'public/outfit.mp4',
])
