// Actual Chromium compositor frames with real-time timestamps. No synthetic clock.
import { chromium } from 'playwright'
import { mkdtempSync, writeFileSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
import assert from 'node:assert/strict'
const dir = mkdtempSync('/tmp/folio-film-'),
  frames = []

import { mkdirSync } from 'node:fs'
const out = process.env.OUT || '../scratch/lens'
mkdirSync(out, { recursive: true })
const b = await chromium.launch({
  executablePath: process.env.CHROME_BIN || '/usr/bin/chromium',
  args: ['--no-sandbox'],
})
try {
  const p = await b.newPage({ viewport: { width: 844, height: 390 }, isMobile: true, hasTouch: true })
  p.setDefaultTimeout(6000)
  const errors = []
  p.on('pageerror', (e) => errors.push(e.message))
  await p.goto('http://127.0.0.1:5185')
  await p.waitForSelector('#loading', { state: 'hidden' })
  const tap = (x) => p.tap('[data-cmd="' + x + '"]'),
    shot = async (n) => {
      await p.waitForTimeout(310)
      await p.screenshot({ path: out + '/' + n + '.png' })
    }
  await p.evaluate(async () => {
    const { gem, generate } = await import('/src/items.ts')
    const g = game.gear
    for (const base of ['燼牙戰斧', '焰心短杖'])
      g.take(generate(1, 0, 0, [], { base, level: 1, rarity: 0, random: () => 0.5 }))
    for (const id of [8, 6]) g.take(gem(id))
  })
  const saved = () => p.evaluate(() => JSON.stringify([localStorage, game.gear.builds, game.gear.wishes]))
  await p.tap('#bag')
  await tap('gems')
  await shot('owned')
  await tap('category:book')
  await tap('study:0')
  for (const [width, height] of [
    [844, 390],
    [390, 844],
    [568, 320],
    [320, 568],
    [1280, 720],
  ]) {
    await p.setViewportSize({ width, height })
    await shot('book' + width)
  }
  await p.setViewportSize({ width: 390, height: 844 })
  await p.waitForTimeout(450)
  const snapshot = await saved()
  const movie = process.env.MOVIE
  const wait = async (ms) => p.waitForTimeout(movie ? ms : 180)
  const c = await p.context().newCDPSession(p)
  c.on('Page.screencastFrame', ({ sessionId, data, metadata }) => {
    c.send('Page.screencastFrameAck', { sessionId }).catch(() => {})
    const name = frames.length + '.jpg'
    frames.push({ name, time: metadata.timestamp })
    writeFileSync(dir + '/' + name, Buffer.from(data, 'base64'))
  })
  if (movie) await c.send('Page.startScreencast', { format: 'jpeg', quality: 93 })

  await wait(1400)
  await tap('guide')
  await shot('guide')
  await wait(1700)
  await tap('tryout')
  await wait(650)
  const choose = (name, n) => p.selectOption('[aria-label="' + name + '"]', n)
  await choose('試穿持有裝備', '0')
  await wait(1100)
  await choose('加入輔助', '0')
  await shot('comparison')
  assert.match(await p.locator('.tryout [aria-live]').textContent(), /36.427/)
  assert.match(await p.locator('.tryout').textContent(), /試算後/)
  await wait(2400)
  await tap('tryout')
  await tap('study:6')
  await shot('minion')
  await wait(1800)
  await choose('圖鑑分類', '常駐')
  await tap('study:600')
  await shot('aura')
  await wait(1900)
  await choose('圖鑑分類', '輔助')
  await tap('study:8')
  await shot('support')
  await wait(1400)
  await tap('mode:0')
  await wait(1500)
  await tap('mode:1')
  await wait(1400)
  await tap('category:socket')
  await shot('portrait')
  await wait(1200)
  if (movie) await c.send('Page.stopScreencast')
  await p.setViewportSize({ width: 844, height: 390 })
  await wait(700)
  await tap('tryout')
  await choose('試穿持有裝備', '0')
  await choose('加入輔助', '0')
  await shot('wide')
  await choose('追加到空孔', '0')
  await shot('replace')
  assert.match(await p.locator('.tryout [aria-live]').textContent(), /試算連線 · 多重投射假設/)
  assert.equal(
    await p.locator('.tryout tr').filter({ hasText: '延遲爆炸' }).locator('td').last().textContent(),
    '—',
  )
  await tap('tryout')
  await tap('gem:8')
  assert.ok(await p.locator('[data-cmd="link"]').isDisabled())
  await shot('blocked')
  assert.equal(snapshot, await saved())
  assert.deepEqual(errors, [])
  console.log('UI passed')
} finally {
  await b.close()
}
if (process.env.MOVIE) {
  writeFileSync(
    dir + '/frames',
    frames
      .map(
        ({ time, name }, i) =>
          "file '" + name + "'\nduration " + Math.max(0.001, (frames[i + 1]?.time ?? time + 0.5) - time),
      )
      .join('\n'),
  )
  console.log(dir, frames.length, frames.at(-1).time - frames[0].time)
  execFileSync('ffmpeg', [
    '-loglevel',
    'error',
    '-y',
    '-f',
    'concat',
    '-i',
    dir + '/frames',
    '-vf',
    'fps=30',
    '-vcodec',
    'libx264',
    '-threads',
    '3',
    '-crf',
    '17',
    '-pix_fmt',
    'yuv420p',
    '-movflags',
    '+faststart',
    out + '/gem-guide.mp4',
  ])
}
