import { writeFileSync } from 'node:fs'
import assert from 'node:assert/strict'
// Reuse the endgame equipment + auto-cast pilot. No direct room jumps, damage or inventory injection on tour.
export async function tour(p, out) {
  const rows = []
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
  for (let i = +(process.env.FROM || 0); i < +(process.env.TO || count); i++) {
    console.log('sailing', i)
    await p.waitForFunction(() => !game.paused)
    const before = await p.evaluate((i) => {
      lab.openRifts()
      const button = document.querySelector('[data-rift="' + i + '"]')
      button.scrollIntoView({ block: 'center' })
      return game.gear.book(i).wins
    }, i)
    await p.locator('[data-rift="' + i + '"]').tap()
    if (i === 12 || i === 29) await p.screenshot({ path: out + '/atlas' + i + '.png' })
    const t = Date.now()
    await p.tap('#embark')
    await p.waitForFunction((i) => game.region === i && !game.paused, i, { timeout: 8000 })
    const load = Date.now() - t
    const row = { i, load, rooms: [], events: [], boons: [] }
    for (let j = 0; j < 60; j++) {
      const id = await p.evaluate(() => {
        resetClock()
        return game.room.id
      })
      row.rooms.push(id)
      if (j === 0 || id === 8) {
        await p.evaluate((id) => {
          for (let n = 0; n < (id === 8 ? 73 : 68) && play(); n++);
          paint()
        }, id)
        await p.screenshot({
          path: out + '/' + i + (id === 8 ? '-boss' : '-pack') + '.jpg',
          type: 'jpeg',
          quality: 94,
        })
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
        Object.assign(row, info)
        break
      }
    }
    if (i >= 8) assert.equal(row.events.length, 1)
    assert.ok(row.prize && row.boons.length >= 2)
    rows.push(row)
    console.log(JSON.stringify(row))
    writeFileSync(out + '/voyages.json', JSON.stringify(rows, null, 2))
  }
  return rows
}
