import { campaign } from './visit.mjs'
// One running game. Preserve the native 390×844 and 844×390 renders with padding.
import { chromium } from 'playwright'
import { mkdtempSync, writeFileSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
import assert from 'node:assert/strict'
const dir = mkdtempSync('/tmp/turn-film-'),
  clips = []
console.log(dir)
const b = await chromium.launch({ executablePath: '/usr/bin/chromium', args: ['--no-sandbox'] })
try {
  const tall = { width: 390, height: 844 },
    land = { width: 844, height: 390 }
  const p = await b.newPage({ viewport: tall, isMobile: true, hasTouch: true })
  p.setDefaultTimeout(5000)
  await p.goto('http://127.0.0.1:5185')
  await p.waitForSelector('#loading', { state: 'hidden' })
  const idx = await p.evaluate(async () => {
    const { generate } = await import('/src/items.ts')
    const g = game.gear
    let seed = 113
    Math.random = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
    for (const i of [3, 4, 5, 6, 1, 2, 0]) g.take(generate(4, 2, i, g.builds))
    g.collect(0)
    g.sort()
    return g.bag.findIndex((i) => i.slot === 3)
  })
  const wait = (t) => p.waitForTimeout(t)
  const press = async (k, t = 660) => {
    await p.tap('[data-cmd="' + k + '"]')
    await wait(t)
  }
  const c = await p.context().newCDPSession(p)
  const touch = (type, ...touchPoints) => c.send('Input.dispatchTouchEvent', { type, touchPoints })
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
  await record(tall)
  await wait(970)
  await p.tap('#bag')
  await wait(820)
  await press('item:' + idx)
  await press('compare')
  await press('equip')
  await press('forge')
  await press('strike')
  await record(land)
  await wait(855)
  await press('strike')
  await press('back')
  await press('gems', 1670)
  await press('category:book', 300)
  await p.fill('.finder input', '聚星')
  await press('study:103', 1150)
  await record(tall)
  await wait(600)
  await press('expand', 1850)
  await press('expand', 450)
  await press('category:socket', 450)
  await press('slot:0', 400)
  await press('socket:1', 420)
  await press('gem:9', 450)
  await press('link', 1350)
  await press('close')
  await campaign(p)
  await wait(820)
  await p.evaluate(() => {
    window.roomRef = game.room
  })
  const pt = async (s, id) => {
    const r = await p.locator(s).first().boundingBox()
    return { id, x: r.x + r.width / 2, y: r.y + r.height / 2 }
  }
  const attack = async () => {
    const a = await pt('#stick', 1),
      f = await pt('.skill', 2)
    await touch('touchStart', a, f)
    await touch('touchMove', { ...a, x: a.x + 24, y: a.y + 8 }, { ...f, x: f.x + 24, y: f.y + 9 })
    await wait(1020)
    await touch('touchEnd')
    await p.tap('#dash')
    await wait(360)
    await p.locator('.skill').nth(1).tap()
    await wait(610)
  }
  await attack()
  await record(land)
  await attack()
  await record(tall)
  await wait(600)
  await p.locator('.skill').nth(2).tap()
  await wait(570)
  assert.ok(await p.evaluate(() => game.room === roomRef && game.combat.dealt > 0))
  await p.tap('#pause')
  await wait(580)
  await p.locator('#options button').nth(2).tap()
  await wait(1050)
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
    'fps=30,pad=844:844:(ow-iw)/2:(oh-ih)/2:color=0x030817',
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
ff('-f', 'concat', '-i', 'all', '-c', 'copy', '-movflags', '+faststart', process.cwd() + '/public/turn.mp4')
