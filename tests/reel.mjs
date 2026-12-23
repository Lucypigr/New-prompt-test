import { campaign } from './visit.mjs'
// Deterministic play capture. No video frames are drawn outside the actual game.
import { chromium } from 'playwright'
import { mkdtempSync, writeFileSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
import assert from 'node:assert/strict'
const dest = mkdtempSync('/tmp/guild-film-')
console.log(dest)
const b = await chromium.launch({
  executablePath: process.env.CHROME_BIN || '/usr/bin/chromium',
  args: ['--no-sandbox'],
})
let n = 0
try {
  for (const [name, ids, seed] of [
    ['哨塔', [100, 203, 225], 281],
    ['腐沼', [105, 206, 217, 115], 672],
    ['引導', [103, 202, 208], 124],
    ['伏雷', [112, 203, 200], 622],
  ]) {
    const p = await b.newPage({ viewport: { width: 844, height: 390 }, isMobile: true, hasTouch: true })
    p.setDefaultTimeout(6000)
    const errors = []
    p.on('pageerror', (e) => {
      errors.push(e.message)
      console.log(e.message)
    })
    await p.routeWebSocket('**/*', () => {})
    await p.addInitScript((seed) => {
      Math.random = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
      const raf = requestAnimationFrame.bind(window)
      window.requestAnimationFrame = (f) => (f.name === 'loop' ? ((window.tick = f), 1) : raf(f))
      window.ms = 0
      window.advance = (n) => {
        for (let j = 0; j < n; j++) tick((ms += 1000 / 60))
      }
    }, seed)
    await p.goto('http://localhost:5185/')
    await p.waitForFunction(() => window.tick && window.game)
    const advance = (n) => p.evaluate((n) => window.advance(n), n)
    const frame = async (times = 1, hold = 1, label = '') => {
      for (let j = 0; j < times; j++) {
        await advance(3)
        const snap = await p.screenshot()
        for (let k = 0; k < hold; k++) writeFileSync(dest + '/' + n++ + '.png', snap)
        if (label && j === times - 1) writeFileSync('docs/guild/' + name + label + '.png', snap)
      }
    }
    await advance(8)
    if (n === 0) await frame(4, 5)
    await p.touchscreen.tap(240, 168)
    await p.waitForSelector('#counter')
    for (const id of ids) {
      await p
        .locator('#counter nav button')
        .nth(id >= 200 ? 1 : 0)
        .tap()
      await p
        .locator('#counter [data-art="' + (id < 200 ? id - 36 : id - 104) + '"]')
        .locator('..')
        .tap()
      if (id === ids[0]) await frame(1, 11)
      await p.locator('#options button').first().tap()
    }
    await p.locator('#options button').nth(1).tap()
    const cmd = (k) => p.tap('[data-cmd="' + k + '"]')
    for (let i = 0; i < ids.length; i++) {
      if (i === 3) await cmd('slot:2')
      await cmd('socket:' + (i % 3))
      await cmd('gem:' + ids[i])
      await cmd('link')
    }
    await cmd('slot:0')
    await frame(1, 16, '連線')
    console.log(name, await p.evaluate(() => game.gear.builds))
    assert.equal(await p.evaluate(() => game.gear.builds[0].skill), ids[0] - 92)
    await cmd('close')
    await advance(6)
    await campaign(p)
    await advance(47)
    await p.keyboard.down('q')
    await frame(12, 1, '施放')
    if (name !== '引導') await p.keyboard.up('q')
    await p.keyboard.down('d')
    await frame(14)
    await p.keyboard.up('d')
    if (name === '引導') await p.keyboard.up('q')
    await p.keyboard.press('e')
    await frame(11, 1, '交戰')
    await p.keyboard.down('w')
    await frame(9)
    await p.keyboard.up('w')
    await p.keyboard.down('q')
    await frame(16, 1, '追擊')
    await p.keyboard.up('q')
    await p.keyboard.press('r')
    await frame(11)
    const damage = await p.evaluate(() => game.combat.dealt)
    console.log('damage', damage, 'frames', n)
    assert.ok(damage > 0)
    assert.deepEqual(errors, [])
    await p.close()
  }
} finally {
  await b.close()
}
execFileSync('ffmpeg', [
  '-loglevel',
  'error',
  '-y',
  '-framerate',
  '20',
  '-i',
  dest + '/%d.png',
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
  'public/guild.mp4',
])
