import { campaign } from './visit.mjs'
import { chromium } from 'playwright'
import { writeFileSync } from 'node:fs'
import assert from 'node:assert/strict'
const b = await chromium.launch({ executablePath: '/usr/bin/chromium', args: ['--no-sandbox'] })
try {
  const p = await b.newPage({ viewport: { width: 844, height: 390 }, isMobile: true, hasTouch: true })
  await p.routeWebSocket('**/*', () => {})
  await p.goto('http://127.0.0.1:5185/')
  await p.waitForSelector('#loading', { state: 'hidden' })
  const data = await p.evaluate(async () => {
    const { generate, bases } = await import('/src/items.ts'),
      { seals, additions } = await import('/src/regalia.ts')
    const c = document.createElement('canvas')
    c.width = 96 * 8
    c.height = 86 * 11
    const ctx = c.getContext('2d')
    ctx.fillStyle = '#0e1525'
    ctx.fillRect(0, 0, c.width, c.height)
    const temp = document.createElement('canvas')
    temp.width = temp.height = 96
    const scratch = temp.getContext('2d')
    const states = ['idle', 'run', 'wind', 'attack', 'dash', 'hurt', 'dead', 'cast']
    let count = 0
    for (let i = 0; i < 11; i++) {
      const outfit = Array.from({ length: 5 }, (_, slot) => {
        const base = i === 0 ? bases[slot][0] : additions[slot][(i - 1) % 5]
        const mark = i > 5 ? seals.find((s) => s.base === base.code) : undefined
        if (i > 5 && !mark) throw Error(base.name)
        return generate(4, 1, slot, [], { code: base.code, base: base.name, seal: mark?.id, rarity: 1 })
      })
      for (let role = 0; role < 6; role++) {
        game.identify(role)
        for (let j = 0; j < 8; j++) {
          const a = (j * Math.PI) / 4
          if (role === 0) game.actor(ctx, -1, j * 96 + 48, i * 86 + 66, a, 0.43, states[j], 0.43, false, outfit)
          for (const state of states)
            for (const f of [0.03, 0.19, 0.34, 0.56, 0.74, 0.93]) {
              game.actor(scratch, -1, 48, 72, a, f, state, f, false, outfit)
              count++
            }
        }
      }
    }
    game.identify(game.gear.origin)
    return { count, url: c.toDataURL() }
  })
  assert.equal(data.count, 25344)
  console.log(data.count, 'compositions')
  writeFileSync('docs/treasury/poses.png', Buffer.from(data.url.split(',')[1], 'base64'))
  const shot = async (n) => {
    await p.waitForTimeout(200)
    await p.screenshot({ path: 'docs/treasury/' + n + '.png' })
  }
  for (const [i, selected] of [
    [0, 'echo'],
    [1, 'relay'],
  ]) {
    await p.evaluate(async (i) => {
      const { generate, gem } = await import('/src/items.ts'),
        { seals } = await import('/src/regalia.ts')
      const g = game.gear
      const set = i
        ? ['raincall', 'heir', 'echo', 'relay', 'snare', 'wildfire', 'lantern']
        : ['quake', 'thaw', 'reservoir', 'fault', 'anchor', 'piercer', 'aftershock']
      for (const name of set) {
        const m = seals.find((s) => s.id === name)
        const it = generate(5, 2, m.slot, [], { seal: m.id })
        if (!g.take(it) || !g.equip(it)) throw Error('outfit')
        if (m.slot === 2) {
          while (it.sockets.length < 6) {
            g.collect(5)
            if (!g.forge(it, 5)) throw Error('drill')
          }
          while (it.sockets.at(-1).group) {
            g.collect(6)
            if (!g.forge(it, 6)) throw Error('fuse')
          }
          for (const [j, id] of [0, 8, 9, 10, 11, 13].entries()) {
            const stone = gem(id)
            if (!g.take(stone) || !g.insert(it, j, stone)) throw Error('gem')
          }
          g.assign(it.sockets[0].gem.id, 0)
        }
      }
    }, i)
    await p.reload()
    await p.waitForSelector('#loading', { state: 'hidden' })
    assert.equal(await p.evaluate(() => game.gear.builds[0].supports.length), 5)
    await shot('set' + i)
    await p.tap('#bag')
    await shot('pack' + i)
    await p.tap('[data-cmd="slot:2"]')
    await shot('detail' + i)
    await p.tap('[data-cmd="close"]')
    await p.tap('#gems')
    await p.tap('[data-cmd="slot:2"]')
    await shot('link' + i)
    await p.tap('[data-cmd="close"]')
  }
  await campaign(p)
  await p.waitForFunction(() => game.combat.enemies.length)
  await p.keyboard.down('q')
  await p.waitForFunction(() => game.combat.dealt > 0)
  await p.waitForTimeout(1170)
  await shot('six-play')
} finally {
  await b.close()
}
