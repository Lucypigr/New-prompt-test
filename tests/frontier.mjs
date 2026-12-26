import { writeFileSync } from 'node:fs'
import assert from 'node:assert/strict'
// Reuse the endgame equipment + auto-cast pilot. No direct room jumps, damage or inventory injection on tour.
export async function tour(p, out) {
  const rows = []
  let frame = 0
  const profiler = process.env.HEAP ? await p.context().newCDPSession(p) : null
  async function snapshot() {
    await profiler.send('HeapProfiler.collectGarbage')
    const heap = await profiler.send('Runtime.getHeapUsage')
    const nodes = await profiler.send('Memory.getDOMCounters')
    const maps = await p.evaluate(
      () =>
        performance.getEntriesByType('resource').filter((e) => /lands\/deep[0-9]+\.webp/.test(e.name)).length,
    )
    return { used: heap.usedSize, backing: heap.backingStorageSize, nodes: nodes.nodes, maps }
  }
  const count = await p.evaluate(async () => {
    const module = async (name) =>
      import(
        performance.getEntriesByType('resource').find((e) => e.name.includes('/src/' + name + '.ts')).name
      )
    const { walk, dirs } = await module('world')
    const { regions } = await module('rifts')
    window.Inventory = (await module('inventory')).Inventory
    window.zones = regions
    lab.base(true)
    window.paint = () => {
      lab.draw(0)
      lab.hud()
    }
    window.choose = (i = 0) => document.querySelectorAll('#options button')[i].click()
    window.travel = (d, gx = 312, gy = 194) => {
      const { room: r, combat: c } = game,
        h = c.hero
      lab.clear()
      // Shortest open grid path to central lane.
      const q = [{ x: h.x, y: h.y }],
        seen = new Set()
      let dest
      for (const u of q) {
        if (Math.hypot(u.x - gx, u.y - gy) < 7) {
          dest = u
          break
        }
        for (const [dx, dy] of dirs) {
          const x = u.x + dx * 6,
            y = u.y + dy * 6,
            key = Math.round(x) + Math.round(y) * 1000
          if (seen.has(key) || !walk(r, x, y, 7, true)) continue
          seen.add(key)
          q.push({ x, y, parent: u })
        }
      }
      if (!dest) throw Error('no path ' + [game.region, r.id, h.x, h.y, gx, gy])
      const path = []
      while (dest.parent) {
        path.push(dest)
        dest = dest.parent
      }
      for (const a of path.reverse()) {
        for (let i = 0; i < 12 && Math.hypot(h.x - a.x, h.y - a.y) > 2; i++) {
          lab.steer((a.x - h.x) / 3, (a.y - h.y) / 3)
          lab.update(1 / 60)
        }
      }
      if (d >= 0) {
        lab.steer(...dirs[d])
        for (let j = 0; j < 460 && game.room === r; j++) lab.update(1 / 60)
        if (game.room === r) throw Error('blocked ' + [game.region, r.id, d, h.x, h.y])
      }
      lab.clear()
    }
    paint()
    return regions.length
  })
  const charts = !!process.env.CHARTS
  const cmd = (key) => p.tap('[data-sea="' + key + '"]')
  const shot = async (name) => {
    await p.waitForTimeout(150)
    await p.screenshot({ path: out + '/' + name + '.png' })
  }
  for (let step = +(process.env.FROM || 0); step < +(process.env.TO || (charts ? 20 : count)); step++) {
    await p.waitForFunction(() => !game.paused)
    if (charts && step && step % 5 === 0)
      await p.evaluate(() => {
        const g = game.gear
        for (const item of [...g.bag]) if (!g.deposit(item)) throw Error('warehouse full')
      })
    await p.evaluate(() => lab.openRifts())
    let i = step,
      map
    if (charts) {
      await cmd('tab:1')
      map = await p.evaluate((t) => game.gear.atlas.charts.find((x) => x.tier === t), step + 1)
      assert(map)
      i = map.zone
      await cmd('pick:' + map.id)
      if (!step) {
        await shot('initial')
        await cmd('add')
        assert.equal(await p.evaluate(() => game.gear.atlas.charts[0].mods.length), 1)
        await shot('craft')
      } else {
        await cmd('tab:2')
        const path = Number(process.env.BRANCH ?? 1)
        await cmd('route:' + path)
        if (step <= 5) await cmd('star:' + (path * 5 + step - 1))
        if (step === 6) await shot('tree')
        await cmd('tab:1')
        await cmd('pick:' + map.id)
      }
      await shot('map' + step)
      map = await p.evaluate((id) => game.gear.atlas.charts.find((x) => x.id === id), map.id)
      await cmd('launch')
    } else {
      await p.locator('[data-rift="' + i + '"]').tap()
      if (i === 12 || i === 29) await shot('atlas' + i)
    }
    const before = await p.evaluate((i) => game.gear.book(i).wins, i)
    console.log('sailing', i, map)
    const t = Date.now()
    if (charts) await cmd('launch')
    else await p.tap('#embark')
    await p.waitForFunction((i) => game.region === i && !game.paused, i, { timeout: 8000 })
    const load = Date.now() - t
    const row = { i, map, load, rooms: [], events: [], boons: [] }
    if (profiler) row.loaded = await snapshot()
    for (let j = 0; j < 60; j++) {
      const id = await p.evaluate(() => {
        resetClock()
        return game.room.id
      })
      row.rooms.push(id)
      if (j === 0 || id === 8) {
        const sample = await p.evaluate(
          ([id, measure, record]) => {
            const frames = [],
              times = []
            for (let n = 0; n < (id === 8 ? 73 : 68); n++) {
              const start = performance.now()
              if (!play()) break
              if (measure) {
                paint()
                times.push(performance.now() - start)
                if (record && n % 3 === 0)
                  frames.push(document.querySelector('#view').toDataURL('image/jpeg', 0.95).split(',')[1])
              }
            }
            paint()
            return { frames, times }
          },
          [id, charts && !!process.env.MEASURE, !!process.env.CAPTURE],
        )
        if (sample.times.length) row[id === 8 ? 'bossMs' : 'packMs'] = sample.times
        for (const jpg of sample.frames)
          writeFileSync(out + '/frame' + frame++ + '.jpg', Buffer.from(jpg, 'base64'))
        await p.screenshot({
          path: out + '/' + (charts ? 'T' + map.tier : i) + (id === 8 ? '-boss' : '-pack') + '.jpg',
          type: 'jpeg',
          quality: 94,
        })
      }
      if (process.env.DUEL && (j === 0 || id === 8) && (!charts || [11, 15, 16, 20].includes(map.tier))) {
        const clip = await p.evaluate((record) => {
          const frames = [],
            times = []
          for (let n = 0; n < 180 && game.combat.enemies.length; n++) {
            const start = performance.now()
            if (!play()) break
            paint()
            times.push(+(performance.now() - start).toFixed(2))
            if (record && n % 3 === 0)
              frames.push(document.querySelector('#view').toDataURL('image/jpeg', 0.95).split(',')[1])
          }
          return { frames, times }
        }, !!process.env.RECORD)
        row[id === 8 ? 'king' : 'crowd'] = clip.times
        for (const jpg of clip.frames)
          writeFileSync(out + '/duel' + frame++ + '.jpg', Buffer.from(jpg, 'base64'))
      }
      const info = await p.evaluate(() => {
        const { gear: g, room: r, combat: c } = game
        while (play()) {}
        if (!r.cleared)
          throw Error(
            'uncleared ' +
              [
                game.region,
                r.id,
                c.hero.hp,
                c.hero.x,
                c.hero.y,
                c.enemies.map((e) => [e.kind, e.x, e.y, e.hp]),
              ],
          )
        const res = { id: r.id, seed: game.seed, total: game.rooms.length, kills: lab.count }
        if (game.paused) {
          res.boon = document.querySelector('#options button').textContent
          choose()
        }
        if (game.won) {
          const z = zones[game.region],
            item = r.items.find((o) => z.gems.includes(o.item.gem))
          if (!item) throw Error('Missing prize ' + z.name)
          const trophy = r.items.find((o) => ['forge-vow', 'dusk-star'].includes(o.item.seal))
          if (trophy) {
            res.trophy = trophy.item.seal
            if (!g.take(trophy.item))
              throw Error(
                'trophy pickup ' +
                  [
                    g.failed,
                    g.bag.length,
                    g.readOnly,
                    trophy.item.id,
                    g.all().some((o) => o.id === trophy.item.id),
                  ],
              )
            r.items.splice(r.items.indexOf(trophy), 1)
          }
          res.prize = item.item.name
          if (!g.take(item.item)) throw Error('pickup ' + item.item.name)
          r.items.splice(r.items.indexOf(item), 1)
          res.wins = g.book(game.region).wins
          res.stones = g.stones
          travel(
            -1,
            312,
            game.room.items.some((a) => Math.abs(a.x - 312) < 65 && Math.abs(a.y - 138) < 52) ? 267 : 138,
          )
          for (let j = 0; j < 20 && !game.paused; j++) {
            paint()
            if (!document.getElementById('use').textContent.includes('結算')) {
              travel(-1, 105 + (j % 4) * 122, 129 + (j % 3) * 68)
              continue
            }
            document.getElementById('use').click()
          }
          if (!game.paused) throw Error('settlement')
          choose(1)
          paint()
          if (game.region !== -1 || !g.atCamp || g.failed) throw Error('return')
          return res
        }
        if (r.sanctum) {
          travel(-1)
          paint()
          if (document.getElementById('use').textContent.includes(zones[game.region].event)) {
            document.getElementById('use').click()
            choose(document.querySelectorAll('#options button').length - 2)
            if (r.sanctum) throw Error('sanctuary')
            res.event = zones[game.region].event
          }
        }
        let d = game.path()
        if (game.rooms.some((r) => r.sanctum && !r.cleared)) {
          const q = [[r, -1]],
            seen = new Set([r.id])
          for (const [u, v] of q) {
            if (u.sanctum) {
              d = v
              break
            }
            u.exits.forEach((a, k) => {
              if (a >= 0 && !seen.has(a)) {
                seen.add(a)
                q.push([game.rooms[a], v < 0 ? k : v])
              }
            })
          }
        }
        if (d < 0) throw Error('no guidance ' + game.region)
        travel(d)
        return res
      })
      if (info.boon) row.boons.push(info.boon)
      if (info.event) row.events.push(info.event)
      if (info.prize) {
        assert.equal(info.wins, before + 1)
        const restored = await p.evaluate((i) => {
          const gear = game.gear
          const saved = new window.Inventory(localStorage, gear.slot)
          return [saved.failed, saved.book(i).wins, saved.stones]
        }, i)
        assert.deepEqual(restored, [false, info.wins, info.stones])
        if (charts) {
          const a = await p.evaluate(() => new window.Inventory(localStorage, game.gear.slot).atlas)
          assert.equal(a.clears, step + 1)
          assert(!a.charts.some((c) => c.id === map.id))
          assert(a.charts.some((c) => c.tier === Math.min(20, step + 2)))
          if (map.legend >= 3) assert.equal(info.trophy, ['forge-vow', 'dusk-star'][map.legend - 3])
          row.supply = a.charts.length
          row.skills = a.nodes
          assert.equal(a.nodes.length, Math.min(step, 5))
          row.crowns = a.crowns
        }
        Object.assign(row, info)
        break
      }
    }
    if (i >= 8) assert.equal(row.events.length, 1)
    assert.ok(row.prize && row.boons.length >= (charts ? 1 : 2))
    if (profiler) row.returned = await snapshot()
    rows.push(row)
    console.log(JSON.stringify(row))
    writeFileSync(out + '/voyages.json', JSON.stringify(rows, null, 2))
  }
  return rows
}
