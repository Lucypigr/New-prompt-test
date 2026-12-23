import { rifts, salon } from './visit.mjs'
// Live game capture with a test collection and a crafted six-link.
import { chromium } from 'playwright'
import { mkdtempSync, writeFileSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
import assert from 'node:assert/strict'
const dir = mkdtempSync('/tmp/silk-film-'),
  clips = []
console.log(dir)
const b = await chromium.launch({ executablePath: '/usr/bin/chromium', args: ['--no-sandbox'] })
try {
  const land = { width: 844, height: 390 }
  const p = await b.newPage({ viewport: land, isMobile: true, hasTouch: true })
  p.setDefaultTimeout(5000)
  await p.goto('http://127.0.0.1:5185')
  await p.waitForSelector('#loading', { state: 'hidden' })
  const wait = (t) => p.waitForTimeout(t)
  const c = await p.context().newCDPSession(p)

  let recording = false
  c.on('Page.screencastFrame', ({ sessionId, data, metadata }) => {
    c.send('Page.screencastFrameAck', { sessionId }).catch(() => {})
    if (!recording) return
    const list = clips.at(-1),
      name = clips.length + '-' + list.length + '.jpg'
    list.push({ name, time: metadata.timestamp })
    writeFileSync(dir + '/' + name, Buffer.from(data, 'base64'))
  })
  async function record(view) {
    if (recording) {
      await c.send('Page.stopScreencast')
      recording = false
    }
    if (!view) return
    await p.setViewportSize(view)
    await wait(210)
    clips.push([])
    recording = true
    await c.send('Page.startScreencast', { format: 'jpeg', quality: 93 })
  }
  await p.evaluate(async () => {
    const { suits } = await import('/src/silk.ts')
    for (const suit of suits) game.collection.award(suit.zone, 1, () => 0)
    const { generate, gem } = await import('/src/items.ts')
    const g = game.gear
    let it
    do it = generate(5, 0, 2, [])
    while (it.rarity !== 0)
    it.sockets = [{ type: '主', group: 0 }]
    if (!g.take(it)) throw Error('bag')
    for (const n of [7, 9, 5, 5, 5, 5, 5, 6, 6, 6, 6, 6]) {
      g.collect(n)
      if (!g.forge(it, n)) throw Error('forge')
    }
    for (const [j, id] of [0, 8, 9, 10, 11, 13].entries()) {
      const stone = gem(id)
      if (!g.take(stone) || !g.insert(it, j, stone)) throw Error('insert')
    }
    if (!g.equip(it) || !g.assign(it.sockets[0].gem.id, 0)) throw Error('equip')
  })
  await record(land)
  await wait(420)
  await salon(p)
  for (const id of [0, 1, 2, 3, 4, 5, 6, 7]) {
    await p.tap('[data-suit="' + id + '"]')
    await wait(1200)
  }
  await p.tap('#wear')
  await wait(580)
  await p.tap('#silkBack')
  await wait(720)
  await p.tap('#gems')
  await p.tap('[data-cmd="slot:2"]')
  await wait(1550)
  await p.tap('[data-cmd="close"]')
  await rifts(p)
  await p.tap('[data-rift="7"]')
  await wait(1240)
  await p.tap('#embark')
  await wait(890)
  await p.keyboard.down('q')
  await p.keyboard.down('s')
  await wait(420)
  await p.keyboard.up('s')
  await p.keyboard.down('d')
  await wait(370)
  await p.keyboard.press('Space')
  await wait(290)
  await p.keyboard.up('d')
  await wait(1060)
  await p.keyboard.up('q')
  await p.keyboard.down('a')
  await p.keyboard.down('j')
  await wait(650)
  await p.keyboard.up('a')
  await p.keyboard.up('j')
  await p.keyboard.down('q')
  await wait(950)
  await p.keyboard.up('q')
  assert.ok(
    await p.evaluate(
      () => game.combat.dealt > 0 && game.gear.builds[0].supports.length === 5 && game.collection.worn === 7,
    ),
  )
  await record()
} finally {
  await b.close()
}
const ff = (...args) => execFileSync('ffmpeg', ['-loglevel', 'error', '-y', ...args], { cwd: dir })
for (const [i, clip] of clips.entries()) {
  console.log(i, clip.length, clip.at(-1).time - clip[0].time)
  writeFileSync(
    dir + '/list',
    clip
      .map(
        ({ name, time }, j) =>
          "file '" + name + "'\nduration " + Math.max(0.001, (clip[j + 1]?.time ?? time + 0.18) - time),
      )
      .join('\n'),
  )
  ff(
    '-f',
    'concat',
    '-i',
    'list',
    '-vf',
    'fps=30',
    '-c:v',
    'libx264',
    '-crf',
    '17',
    '-threads',
    '3',
    '-pix_fmt',
    'yuv420p',
    i + '.mp4',
  )
}
writeFileSync(dir + '/all', clips.map((_, i) => "file '" + i + ".mp4'").join('\n'))
ff(
  '-f',
  'concat',
  '-i',
  'all',
  '-c',
  'copy',
  '-movflags',
  '+faststart',
  process.env.VIDEO || process.cwd() + '/public/silk.mp4',
)
