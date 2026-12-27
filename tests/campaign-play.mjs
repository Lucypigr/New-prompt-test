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
 window.lab={get rite(){return rite},station,update,path,base,interact,enter,unlocked,mission,draw,hud,doors,clear,
 sidePath(){return nextExit(rooms,room,false,false,side[stage.key][0])},get stage(){return stage},get kills(){return kills}, get camp(){return camp},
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
const story = !!process.env.STORY
const log = (id) => p.tap('[data-log="' + id + '"]')
const go = async (i, hard = false) => {
  if (story && !hard) {
    await shot('town' + i)
    await p.tap('#title')
    await shot('brief' + i)
    if (!i) {
      for (const [width, height] of [
        [390, 844],
        [568, 320],
        [667, 320],
        [844, 390],
      ]) {
        await p.setViewportSize({ width, height })
        await p.waitForTimeout(240)
        await shot('journal' + width)
      }
      await p.tap('#options button:first-child')
      await p.evaluate(() => lab.render())
      await p.tap('#title')
    }
    await log('accept')
  } else await p.evaluate(() => lab.station(4))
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
  if (Number(process.env.RESUME)) {
    const { readFileSync } = await import('node:fs')
    await p.evaluate(
      (data) => {
        localStorage.clear()
        Object.assign(localStorage, data)
      },
      JSON.parse(readFileSync(out + '/save' + (Number(process.env.RESUME) - 1) + '.json')),
    )
    await p.reload()
    await ready()
  }
  for (let i = Number(process.env.RESUME || 0); i < Number(process.env.LIMIT || 26); i++) {
    const t = Date.now()
    await go(i)
    const ms = Date.now() - t
    const report = await p.evaluate(() => ({
      name: lab.stage.name,
      n: game.rooms.length,
      start: game.gear.level,
    }))
    if (story && process.env.SIDE) {
      await shot('depart' + i)
      await p.tap('#pause')
      await p.getByRole('button', { name: '任務航誌' }).tap()
      await shot('live' + i)
      await p.tap('#options button:first-child')
      assert(await p.evaluate(() => !game.paused))
    }
    await die(true)
    assert.equal(await p.evaluate(() => lab.stage.index), i)
    await p.evaluate(() => {
      window.bases = []
    })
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
      if (r.id === 0 && !report.events) {
        const id = [4, 7, 13, 19, 23].indexOf(i)
        assert.equal(await p.evaluate(() => lab.rite?.id ?? -1), id)
        if (id >= 0) {
          const tap = async (n) => p.locator('#options button').nth(n).tap()
          assert(await p.evaluate(() => game.paused))
          await shot('teach' + id)
          if (process.env.FORFEIT === 'exit') {
            await p.locator('#options button').last().tap()
            assert(await p.evaluate(() => lab.rite.done && game.room.cleared && !game.paused))
            assert(await p.evaluate(() => !(game.gear.offerings & 16)))
            await shot('exit')
            break
          }
          await tap(id === 2 ? 1 : 0)
          if (id === 3) await tap(1)
          for (let round = 1; round < 4; round++) {
            assert(await p.evaluate(() => lab.rite.fighting))
            await shot('fight' + id + '-' + round)
            const result = await p.evaluate(() => {
              const c = game.combat,
                g = game.gear
              let steps = 0
              const ms = []
              while (lab.rite.fighting && c.hero.hp > 0 && steps++ < 7200) {
                const h = c.hero
                const dist = (e) => Math.hypot(e.x - h.x, e.y - h.y)
                const t = c.enemies.slice().sort((a, b) => dist(a) - dist(b))[0]
                const move = t && dist(t) > 85
                if (steps % 30 === 0) {
                  if (h.hp < g.stats.hp * 0.72) c.drink(g.belt[0], g.stats)
                  if (h.mp < 28) c.drink(g.belt[1], g.stats)
                }
                lab.drive(
                  move ? t.x - h.x : 0,
                  move ? t.y - h.y : 0,
                  c.cds[0] <= 0 && h.mp > 16 ? 0 : -1,
                  !!t && t.mode === 'wind' && dist(t) < 70 && c.dashCd <= 0,
                )
                const time = performance.now()
                lab.update(1 / 60)
                if (steps % 4 === 0) {
                  lab.render()
                  ms.push(performance.now() - time)
                }
              }
              return {
                hp: c.hero.hp,
                steps,
                p95: ms.sort((a, b) => a - b)[Math.floor(ms.length * 0.95)],
                panel: document.querySelector('#dialog p').textContent,
              }
            })
            console.log({ id, round, result })
            ;(report.events ??= []).push(result)
            assert(result.hp > 0 && result.steps < 7200)
            await shot('resolve' + id + '-' + round)
            await tap(id === 4 && round < 3 ? 1 : 0)
            if (process.env.FORFEIT === 'death' && id === 4 && round === 1) {
              const funds = () =>
                p.evaluate(() => [
                  game.gear.embers,
                  ...game.gear.wallet,
                  game.gear.offerings,
                  game.gear.learned,
                ])
              const before = await funds()
              await p.evaluate(() => {
                game.combat.hero.hp = 0
                for (let i = 0; i < 65 && !game.paused; i++) lab.update(1 / 60)
              })
              await shot('loss')
              assert((await p.locator('#dialog p').textContent()).includes('未領報酬'))
              await p.tap('#options button:last-child')
              await ready()
              await p.reload()
              await ready()
              assert.deepEqual(await funds(), before)
              assert(await p.evaluate(() => lab.camp && !lab.rite))
              break
            }
            if (await p.evaluate(() => lab.rite.done)) break
          }
          if (process.env.FORFEIT) break
          assert(await p.evaluate(() => game.room.cleared && lab.rite.done && !game.gear.failed))
        }
      }
      const explore =
        !!process.env.SIDE &&
        [0, 5, 12, 18].includes(i) &&
        (await p.evaluate(() => !game.gear.tale.traces.includes(lab.stage.key)))
      if (explore && r.id === ([0, 12].includes(i) ? 2 : 5)) {
        await p.evaluate(() => {
          Object.assign(game.combat.hero, { x: 312, y: 194 })
          for (let n = 0; n < 15 && !game.paused; n++) lab.interact()
        })
        await shot('site' + i)
        await p.tap('#options button:first-child')
        if (await p.evaluate(() => !game.room.cleared)) continue
      }
      const won = await p.evaluate((explore) => {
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
        const d = explore && !g.tale.traces.includes(lab.stage.key) ? lab.sidePath() : lab.path()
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
      }, explore)
      if (won) break
    }
    if (process.env.FORFEIT) {
      assert.equal(i, 23)
      console.log('forfeit checked', process.env.FORFEIT)
      break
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
    if (story) {
      await p.tap('#title')
      await shot('report' + i)
      if (process.env.SIDE && [0, 5, 12, 18].includes(i)) {
        await log('help')
        await shot('help' + i)
        assert(await p.evaluate(() => game.gear.tale.helped.length > 0))
      }
      await log('report')
      if (await p.locator('[data-log=boat],[data-log=trail],[data-log=open],[data-log=watch]').count()) {
        await shot('choice' + i)
        await log(
          process.env.ALT
            ? { 0: 'medicine', 9: 'channel', 16: 'split', 25: 'break' }[i]
            : { 0: 'boat', 9: 'trail', 16: 'open', 25: 'watch' }[i],
        )
      }
      await shot('gift' + i)
      await log((await p.locator('[data-log=gift0]').count()) ? 'gift0' : 'coin')
      if (await p.locator('[data-log=coin]').count()) await log('coin')
      await shot('result' + i)
      assert.equal(await p.evaluate(() => game.gear.tale.paid.length), i + 1)
      await p.tap('#options button:first-child')
      await p.reload()
      await ready()
      assert.equal(await p.evaluate(() => game.gear.tale.paid.length), i + 1)
    }
    const mask = (1 << [4, 7, 13, 19, 23].filter((n) => n <= i).length) - 1
    assert.deepEqual(await p.evaluate(() => [game.gear.learned, game.gear.offerings]), [mask, mask])
    writeFileSync(out + '/save' + i + '.json', JSON.stringify(await p.evaluate(() => ({ ...localStorage }))))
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
  if (story && rows.at(-1)?.i === 25) {
    await p.reload()
    await ready()
    await p.tap('#title')
    assert.equal(await p.evaluate(() => game.gear.tale.decisions.moon), process.env.ALT ? 'break' : 'watch')
    await log('atlas')
    await p.waitForSelector('#riftBack')
    await shot('epilogue')
  }
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
}
