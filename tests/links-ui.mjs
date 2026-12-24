// Live game capture with seeded item fixtures and touch transfers, training and campaign combat.
import { chromium } from 'playwright'
import { mkdtempSync, writeFileSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
import assert from 'node:assert/strict'
const dir = mkdtempSync('/tmp/links-film-'),
  clips = []
console.log(dir)
const b = await chromium.launch({ executablePath: '/usr/bin/chromium', args: ['--no-sandbox'] })
try {
  const land = { width: 844, height: 390 }
  const p = await b.newPage({ viewport: land, isMobile: true, hasTouch: true })
  p.setDefaultTimeout(8500)
  await p.routeWebSocket('**/*', () => {})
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
  const ready = () => p.waitForSelector('#loading', { state: 'hidden' })
  const snap = async (file) => p.screenshot({ path: 'docs/links/' + file + '.png' })
  const tap = (sel) => p.tap(sel)
  const cmd = (k) => tap('[data-cmd="' + k + '"]')
  const errors = []
  p.on('pageerror', (e) => errors.push(e.message))
  const station = async (x, y) => {
    const [u, v] = await p.evaluate(
      ([x, y]) => {
        const r = document.querySelector('#view').getBoundingClientRect(),
          c = game.camera
        return [r.x + (r.width * (x - c.x)) / c.w, r.y + (r.height * (y - c.y)) / c.h]
      },
      [x, y],
    )
    await p.touchscreen.tap(u, v)
    await wait(310)
  }
  for (const view of [{ width: 320, height: 568 }, land]) {
    await p.setViewportSize(view)
    await wait(500)
    assert.equal(await p.locator('#camp button').count(), 0)
    if (view === land) await record(land)
    await station(312, 125)
    await snap('portal' + view.width)
    await tap('#riftGate')
    await p.waitForSelector('#riftBack')
    await wait(420)
    await tap('#riftBack')
    await tap('#bag')
    await tap('#silkGate')
    await p.waitForSelector('#silkBack')
    await wait(550)
    await tap('#silkBack')
  }
  await record()
  const ids = await p.evaluate(async () => {
    const { gem, generate } = await import('/src/items.ts')
    const g = game.gear
    g.gain(180)
    const it = generate(6, 0, 0, [], { base: '暮鴉鐮', rarity: 0 })
    it.sockets = [6, 17, 220].map((n) => ({ type: '通', group: 0, gem: gem(n) }))
    const chest = generate(6, 0, 2, [], { rarity: 0 })
    chest.sockets = [109, 6, 17, 220, 8, 225].map((n) => ({ type: '通', group: 0, gem: gem(n) }))
    if (!g.take(it) || !g.take(chest) || !g.equip(chest)) throw Error('fixtures')
    const stash = gem(7)
    if (!g.take(stash) || !g.deposit(stash)) throw Error('stash')
    g.keys[0] = it.sockets[0].gem.id
    g.refresh()
    g.save()
    return it.sockets.map((s) => s.gem.id)
  })
  const raw = () => p.evaluate(() => localStorage['abyssfall.gear.v2'])
  const original = await raw()
  await record(land)
  await tap('#gems')
  const source = p.locator('.finder select')
  await source.selectOption({ label: '倉庫' })
  assert.equal(await p.locator('.glist button:visible').count(), 1)
  await source.selectOption({ label: '行囊' })
  await p.fill('.finder input', '暮鴉')
  assert.equal(await p.locator('.glist button:visible').count(), 3)
  await wait(540)
  for (const [i, id] of ids.entries()) {
    if (i) await cmd('socket:' + i)
    await cmd('owned:' + id)
    await wait(640)
    if (!i) {
      await snap('preview')
      await cmd('cancelStone')
      assert.equal(await raw(), original)
      await cmd('owned:' + id)
      await wait(420)
    }
    await cmd('link')
    await wait(820)
  }
  const check = () => p.evaluate(() => game.gear.builds[0])
  assert.deepEqual(await check(), { skill: 6, supports: [9, 32] })
  await cmd('socket:0')
  await wait(1020)
  await snap('linked')
  await cmd('slot:2')
  await wait(770)
  await snap('six')
  await record()
  await p.setViewportSize({ width: 390, height: 844 })
  await wait(500)
  await snap('six-tall')
  await cmd('slot:0')
  await cmd('socket:0')
  await cmd('owned:' + JSON.parse(original).equipped[2].sockets[0].gem.id)
  await wait(260)
  await snap('preview-tall')
  await cmd('cancelStone')
  await cmd('close')
  await p.setViewportSize(land)
  await p.reload()
  await ready()
  await wait(480)
  assert.deepEqual(await check(), { skill: 6, supports: [9, 32] })
  await record(land)
  await station(214, 226)
  await p.locator('.skill').first().tap()
  await p.waitForFunction(() => game.combat.enemies.some((e) => e.shock > 0))
  await snap('hit')
  await wait(3050)
  const damage = await p.evaluate(() => game.combat.dealt)
  assert.ok(damage > 0)
  await record()
  await station(214, 226)
  await record(land)
  await station(312, 125)
  await tap('#enter')
  await p.waitForFunction(() => game.combat.enemies.length)
  await p.locator('.skill').first().tap()
  await wait(3900)
  assert.ok(await p.evaluate(() => game.combat.dealt > 0))
  await snap('combat')
  await record()
  await tap('#gems')
  assert.equal(
    await p
      .locator('.finder option')
      .allTextContents()
      .then((a) => a.includes('倉庫')),
    false,
  )
  assert.deepEqual(errors, [])
  console.log('UI checks passed, training damage', damage)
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
ff('-f', 'concat', '-i', 'all', '-c', 'copy', '-movflags', '+faststart', process.env.VIDEO || '/tmp/links.mp4')
