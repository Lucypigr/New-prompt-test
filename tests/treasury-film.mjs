import { rifts } from './visit.mjs'
// Live game capture with seeded item fixtures and three paired encounters.
import { chromium } from 'playwright'
import { mkdtempSync, writeFileSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
import assert from 'node:assert/strict'
const dir = mkdtempSync('/tmp/treasure-film-'),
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
  const ready = () => p.waitForSelector('#loading', { state: 'hidden' })
  const snap = async (file) => p.screenshot({ path: 'docs/treasury/' + file + '.png' })
  const tap = (sel) => p.tap(sel)
  const results = []
  await record(land)
  await p.touchscreen.tap(332, 170)
  await p.waitForSelector('#dealer')
  await wait(650)
  await tap('[data-lot="16"]')
  await wait(600)
  await tap('#purchase')
  await wait(630)
  await tap('#purchase')
  await wait(600)
  await tap('[data-mode="3"]')
  await wait(1050)
  await tap('#leaveShop')
  await record()
  await p.addInitScript(() => {
    let seed = 765
    Math.random = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
  })
  for (const [role, k, seal] of [
    [3, 2, 'relay'],
    [0, 5, 'quake'],
    [4, 6, 'lantern'],
  ]) {
    for (const on of [false, true]) {
      await p.evaluate(() => localStorage.clear())
      await p.reload()
      await ready()
      await p.evaluate(
        ([role, k, seal, on]) => {
          return Promise.all([import('/src/items.ts'), import('/src/regalia.ts'), import('/src/rifts.ts')]).then(
            ([{ generate, gem }, { byId }, { rng }]) => {
              const g = game.gear,
                s = byId.get(seal)
              if (!g.adopt(role)) throw Error('role')
              const item = generate(3, 0, s.slot, [], {
                seal: on ? seal : undefined,
                code: s.base,
                rarity: 1,
                random: rng(301),
              })
              if (!g.take(item) || !g.equip(item)) throw Error('equip')
              const source = g.equipped[2]
              if (!g.extract(source, 0)) throw Error('extract')
              const a = gem(k)
              if (!g.take(a) || !g.insert(source, 0, a) || !g.assign(a.id, 0)) throw Error('bind')
            },
          )
        },
        [role, k, seal, on],
      )
      await p.reload()
      await ready()
      await record(land)
      await wait(520)
      await tap('#bag')
      const slot = await p.evaluate(async (s) => (await import('/src/regalia.ts')).byId.get(s).slot, seal)
      await tap('[data-cmd="slot:' + slot + '"]')
      await wait(900)
      await snap(seal + Number(on) + '-wear')
      await tap('[data-cmd="close"]')
      await rifts(p)
      await tap('[data-rift="1"]')
      await tap('#embark')
      await p.waitForFunction(() => game.combat.enemies.length > 0)
      await p.keyboard.down('q')
      await wait(1180)
      await snap(seal + Number(on))
      await wait(1420)
      await p.keyboard.up('q')
      const report = await p.evaluate(() => ({
        damage: game.combat.dealt,
        role: game.gear.origin,
        skill: game.gear.builds[0].skill,
        cores: game.gear.stats.cores ?? [],
      }))
      console.log(report)
      assert.ok(
        report.skill === k && report.role === role && report.damage > 0 && report.cores.includes(seal) === on,
      )
      results.push({ seal, on, ...report })
      await record()
    }
  }
  writeFileSync('docs/treasury/scenes.json', JSON.stringify(results, null, 2))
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
    'fps=30,drawtext=fontfile=/usr/share/fonts/opentype/noto/NotoSerifCJK-Bold.ttc:fontsize=15:fontcolor=white:box=1:boxcolor=black@0.80:boxborderw=5:x=18:y=49:text=' +
      [
        '商人 · 購買與圖鑑',
        '潮星使 · 基礎手套',
        '潮星使 · 風暴轉運',
        '沉鐘衛 · 基礎戰槌',
        '沉鐘衛 · 地脈回音',
        '渡魂師 · 基礎護符',
        '渡魂師 · 殘燈召魂',
      ][i],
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
  process.env.VIDEO || process.cwd() + '/public/treasury.mp4',
)
