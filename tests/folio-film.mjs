// Actual Chromium compositor frames with real-time timestamps. No synthetic clock.
import { chromium } from 'playwright'
import { mkdtempSync, writeFileSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
import assert from 'node:assert/strict'
const dir = mkdtempSync('/tmp/folio-film-'),
  frames = []
const b = await chromium.launch({
  executablePath: process.env.CHROME_BIN || '/usr/bin/chromium',
  args: ['--no-sandbox'],
})
try {
  const p = await b.newPage({ viewport: { width: 844, height: 390 }, isMobile: true, hasTouch: true })
  p.setDefaultTimeout(5500)
  await p.goto('http://127.0.0.1:5185')
  await p.waitForSelector('#loading', { state: 'hidden' })
  const idx = await p.evaluate(async () => {
    const { generate } = await import('/src/items.ts')
    const g = game.gear
    let seed = 810
    Math.random = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
    let it
    do it = generate(14, 2, 0, g.builds)
    while (it.legend !== 6)
    g.take(it)
    for (const i of [1, 2, 3, 4, 5, 6]) g.take(generate(14, 2, i, g.builds))
    g.sort()
    return g.bag.indexOf(it)
  })
  const wait = (ms) => p.waitForTimeout(ms)
  const tap = async (k, ms = 720) => {
    await p.tap('[data-cmd="' + k + '"]')
    await wait(ms)
  }
  const c = await p.context().newCDPSession(p)
  c.on('Page.screencastFrame', ({ sessionId, data, metadata }) => {
    c.send('Page.screencastFrameAck', { sessionId }).catch(() => {})
    const name = frames.length + '.jpg'
    frames.push({ name, time: metadata.timestamp })
    writeFileSync(dir + '/' + name, Buffer.from(data, 'base64'))
  })
  await c.send('Page.startScreencast', { format: 'jpeg', quality: 93 })
  await wait(450)
  await p.tap('#bag')
  await wait(1100)
  const from = await p.locator('[data-tile="' + idx + '"]').boundingBox()
  const to = await p.locator('[data-slot="0"]').boundingBox()
  for (let i = 0; i <= 18; i++) {
    const t = i / 18
    await c.send('Input.dispatchTouchEvent', {
      type: i ? 'touchMove' : 'touchStart',
      touchPoints: [
        {
          id: 1,
          x: (from.x + from.width / 2) * (1 - t) + (to.x + to.width / 2) * t,
          y: (from.y + from.height / 2) * (1 - t) + (to.y + to.height / 2) * t,
        },
      ],
    })
    await wait(24)
  }
  await c.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
  assert.equal(await p.evaluate(() => game.gear.stats.weapon), 'spear')
  await wait(700)
  await tap('item:' + idx)
  await tap('compare', 1150)
  await tap('equip')
  await tap('dismiss')
  await tap('gems', 1930)
  await tap('mode:0', 1600)
  await tap('socket:1', 1800)
  await tap('mode:0', 1650)
  await tap('mode:1', 1650)
  await tap('category:book', 350)
  for (const [word, id] of [
    ['雙生', 203],
    ['聚星', 103],
    ['旋風', 3],
    ['幽魂召喚', 6],
    ['霜牙', 101],
  ]) {
    await p.fill('.finder input', word)
    await tap('study:' + id, 1950)
  }
  await p.fill('.finder input', '')
  await tap('category:socket')
  await tap('socket:0')
  await tap('gem:3')
  await tap('link', 1800)
  await tap('close')
  await c.send('Page.stopScreencast')
} finally {
  await b.close()
}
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
  'public/folio.mp4',
])
