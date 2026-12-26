import { chromium } from 'playwright'
import assert from 'node:assert/strict'
import { mkdirSync, writeFileSync } from 'node:fs'
const out = process.env.OUT || '/tmp/road'
mkdirSync(out, { recursive: true })
const browser = await chromium.launch({
  executablePath: process.env.CHROME_BIN || '/usr/bin/chromium',
  args: ['--no-sandbox'],
})
const p = await browser.newPage({ viewport: { width: 844, height: 390 }, isMobile: true, hasTouch: true })
p.setDefaultTimeout(15000)
const errors = []
p.on('pageerror', (e) => {
  console.error(e.message)
  errors.push(e.message)
})
await p.routeWebSocket('**/*', () => {})
await p.route('**/src/main.ts*', async (r) => {
  const response = await r.fetch()
  await r.fulfill({
    response,
    body:
      (await response.text()) +
      `
 window.bases = []
 const rollBase = gear.roll.bind(gear)
 gear.roll = (...args) => {
   const item = rollBase(...args)
   window.bases.push([args[1],item.rarity,item.sockets.length])
   return item
 }
 window.lab={station,update,path,base,interact,enter,unlocked,mission,draw,hud,doors,clear,
 get stage(){return stage},get kills(){return kills}, get camp(){return camp},
 drive(x,y,i,d){stickX=x;stickY=y;held.set('test',i);dash=d},
 render(){display.frame(16,false);draw(0);hud()}}
 `,
  })
})
await p.addInitScript(() => {
  const raf = requestAnimationFrame.bind(window)
  window.requestAnimationFrame = (f) => (f.name === 'loop' ? 0 : raf(f))
  let seed = 4921
  Math.random = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
  Object.defineProperty(window, 'AudioContext', { value: undefined })
})
const ready = async () => {
  await p.waitForFunction(() => window.lab && window.game && document.querySelector('#loading').hidden)
  await p.evaluate(() => lab.render())
}
const shot = async (n) => {
  await p.evaluate(() => lab.render())
  await p.screenshot({ path: out + '/' + n + '.png' })
}
const go = async (i, hard = false) => {
  await p.evaluate(() => lab.station(4))
  await p.tap('[data-chapter="' + (i < 5 ? 1 : i < 11 ? 2 : i < 18 ? 3 : 4) + '"]')
  await p.tap('[data-stage="' + i + '"]')
  if (!hard) await shot('route' + i)
  await p.tap(hard ? '#options button:nth-child(2)' : '#enter')
  await ready()
  assert.equal(await p.evaluate(() => lab.stage?.index), i)
}
const die = async (retry) => {
  await p.evaluate(() => {
    game.combat.hero.hp = 0
    for (let i = 0; i < 55 && !game.paused; i++) lab.update(1 / 60)
  })
  await p.tap('#options button:' + (retry ? 'first' : 'last') + '-child')
  await ready()
  assert.equal(await p.evaluate(() => lab.camp), !retry)
}
const rows = []
try {
  await p.goto(process.env.GAME_URL || 'http://127.0.0.1:5185')
  await ready()
  await p.evaluate(() => game.gear.select(1, 3))
  await p.reload()
  await ready()
  for (let i = 0; i < 26; i++) {
    const t = Date.now()
    await go(i)
    const ms = Date.now() - t
    const report = await p.evaluate(() => ({
      name: lab.stage.name,
      n: game.rooms.length,
      start: game.gear.level,
    }))
    await die(true)
    assert.equal(await p.evaluate(() => lab.stage.index), i)
    await p.evaluate(() => { window.bases = [] })
    const rooms = []
    for (let step = 0; step < 90; step++) {
      const r = await p.evaluate(() => {
        const g = game.gear,
          c = game.combat,
          room = game.room
        let f = 0
        while (!room.cleared && c.hero.hp > 0 && f < 7200) {
          const h = c.hero
          const dist = (e) => Math.hypot(e.x - h.x, e.y - h.y)
          const target = c.enemies.filter((e) => e.hp > 0).sort((a, b) => dist(a) - dist(b))[0]
          const move = target && dist(target) > 92
          const steer = f % 240 > 172
          const x = steer ? Math.sign(310 - h.x) : move ? (target.x - h.x) / 12 : 0
          const y = steer ? Math.sign(194 - h.y) : move ? (target.y - h.y) / 12 : 0
          if (f % 30 === 0) {
            if (h.hp < g.stats.hp * 0.72) c.drink(g.belt[0], g.stats)
            if (h.mp < 28) c.drink(g.belt[1], g.stats)
          }
          lab.drive(
            x,
            y,
            target ? (c.cds[0] <= 0 && h.mp > 16 ? 0 : -1) : -2,
            !!target && target.mode === 'wind' && dist(target) < 70 && c.dashCd <= 0,
          )
          lab.update(1 / 60)
          if (lab.stage.final && room.id === 8 && f % 4 === 0 && (window.film ??= []).length < 60) {
            lab.render()
            window.film.push(document.querySelector('#view').toDataURL('image/webp', 0.9).split(',')[1])
          }
          if (++f === 99 && !room.test && (room.id === 0 || room.id === 8)) break
        }
        return {
          id: room.id,
          f,
          hp: Math.round(c.hero.hp),
          clear: room.cleared,
          alive: c.hero.hp > 0,
          m: lab.mission(),
          en: c.enemies.length,
        }
      })
      if (r.f === 99 && !r.clear) {
        await shot((r.id === 8 ? 'boss' : 'field') + i)
        const continuation = await p.evaluate(() => {
          game.room.test = true
          return true
        })
        // Continue the same encounter after the on-screen capture.
        if (continuation && !r.clear) {
          rooms.push(r)
          continue
        }
      }
      if (!r.alive || !r.clear) throw Error(JSON.stringify({ i, r, rooms }))
      rooms.push(r)
      const won = await p.evaluate(() => {
        const g = game.gear,
          c = game.combat,
          r = game.room
        lab.clear()
        for (const { item: o } of [...r.items]) {
          if (o.slot >= 3 && !g.equipped[o.slot] && g.take(o)) {
            r.items.splice(
              r.items.findIndex((v) => v.item === o),
              1,
            )
            g.equip(o)
          }
        }
        if (game.won) {
          Object.assign(c.hero, { x: 92, y: 110 })
          for (let j = 0; j < 10 && !game.paused; j++) lab.interact()
          return true
        }
        if (r.beacon && !r.secured) {
          Object.assign(c.hero, { x: 312, y: 194 })
          lab.interact()
          if (!r.secured) throw Error('uncollected')
        }
        const d = lab.path()
        if (d < 0) throw Error('no path')
        const [x, y] = [
          [312, 66],
          [579, 194],
          [312, 349],
          [45, 194],
        ][d]
        Object.assign(c.hero, { x, y })
        lab.update(1 / 60)
        if (game.room === r) throw Error('door blocked')
        return false
      })
      if (won) break
    }
    if ([4, 10, 17, 25].includes(i)) {
      const frames = await p.evaluate(() => window.film)
      assert(frames.length > 12)
      mkdirSync(out + '/film' + i, { recursive: true })
      frames.forEach((f, n) => writeFileSync(out + '/film' + i + '/' + n + '.webp', Buffer.from(f, 'base64')))
    }
    assert(await p.evaluate(() => game.won))
    const result = await p.evaluate(() => ({
      baseDrops: window.bases,
      wins: game.gear.campaignWins,
      depth: game.gear.depth,
      village: game.gear.village,
      level: game.gear.level,
      kills: lab.kills,
      cleared: game.cleared,
      charge: game.gear.belt.map((b) => b.charges),
    }))
    assert.equal(result.wins, i + 1)
    assert.equal(result.depth, 1 + [4, 10, 17, 25].filter((j) => i >= j).length)
    await p.tap('#options button:last-child')
    await ready()
    assert(await p.evaluate(() => lab.camp))
    await p.reload()
    await ready()
    assert.deepEqual(await p.evaluate(() => [game.gear.campaignWins, game.gear.depth, game.gear.village]), [
      i + 1,
      result.depth,
      result.village,
    ])
    await go(i, true)
    await die(false)
    assert.equal(await p.evaluate(() => game.gear.campaignWins), i + 1)
    const row = {
      i,
      ...report,
      ...result,
      ms,
      seconds: +(rooms.reduce((a, b) => a + b.f, 0) / 60).toFixed(1),
      visited: rooms.map((r) => r.id),
    }
    console.log(JSON.stringify(row))
    rows.push(row)
    writeFileSync(out + '/stats.json', JSON.stringify(rows, null, 2))
  }
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
}
