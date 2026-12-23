// Synthetic player on Vite development build. Only the clock and RNG change;
// movement, damage, progression, loot and navigation go through in-game inputs.
import { chromium } from 'playwright'
import assert from 'node:assert/strict'
import { writeFileSync } from 'node:fs'
const browser = await chromium.launch({
  executablePath: process.env.CHROME_BIN || '/usr/bin/chromium',
  args: ['--no-sandbox'],
})
try {
  const page = await browser.newPage({ viewport: { width: 960, height: 540 } })
  page.on('pageerror', (e) => console.error(e.message))
  page.on('console', (e) => {
    if (e.text().startsWith('RUN ')) console.log(e.text())
  })
  await page.addInitScript(
    (seed) => {
      Object.defineProperty(window, 'AudioContext', { value: undefined })
      Math.random = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
      window.testFrames = []
      const raf = window.requestAnimationFrame.bind(window)
      window.requestAnimationFrame = (fn) => (fn.name === 'loop' ? window.testFrames.push(fn) : raf(fn))
    },
    +(process.env.SEED || 627),
  )
  await page.routeWebSocket('**/*', () => {})
  await page.goto(process.env.GAME_URL || 'http://localhost:5185')
  await page.waitForFunction(() => window.testFrames.length > 0 && window.game, {}, { timeout: 6000 })
  await page.mouse.move(410, 288)
  await page.locator('#enter').click()
  const result = await page.evaluate(
    (maxDepth) => {
      const game = window.game,
        G = game.gear,
        C = game.combat
      const down = (code) => window.dispatchEvent(new KeyboardEvent('keydown', { code }))
      const up = (code) => window.dispatchEvent(new KeyboardEvent('keyup', { code }))
      const tap = (code) => {
        down(code)
        up(code)
      }
      const sword = document.querySelector('#sword')
      const slash = () => {
        sword.dispatchEvent(new PointerEvent('pointerdown', { pointerType: 'mouse', pointerId: 1 }))
        sword.dispatchEvent(new PointerEvent('pointerup', { pointerType: 'mouse', pointerId: 1 }))
        sword.dispatchEvent(new PointerEvent('lostpointercapture', { pointerId: 1 }))
      }
      const cmds = (cmd) => document.querySelector('[data-cmd="' + cmd + '"]')?.click()
      const score = (item) =>
        item
          ? (item.relic ? 4 : 0) +
            item.rarity * 3 +
            item.level +
            item.mods.reduce(
              (a, [k, v]) =>
                a + v * ({ hp: 0.05, damage: 20, armor: 12, projectiles: 5, leech: 300, regen: 4 }[k] || 2),
              0,
            )
          : -1
      const doors = [
        [312, 54],
        [595, 194],
        [312, 367],
        [25, 194],
      ]
      let t = 0,
        lastroom = null,
        stuck = 0,
        px = 0,
        py = 0,
        visited = 0,
        gear = 0,
        deaths = 0,
        loots = 0,
        slashes = 0,
        casts = 0,
        dashes = 0
      const reports = [],
        encounters = [],
        thrones = {}
      let bossImage = null
      function log(...args) {
        console.log('RUN ' + args.join(' '))
      }
      for (let f = 0; f < 19500; f++) {
        const h = C.hero,
          r = game.room
        const step = window.testFrames.shift()
        if (!step) throw Error('rAF queue empty')
        t += 83.333333333
        step(t)
        if (game.paused) {
          if (r.site && r.cleared) {
            encounters.push([game.depth, r.site])
            log('site', game.depth, r.site)
            tap('Enter')
            continue
          }
          if (game.won) {
            const msg = document.querySelector('#dialog p').innerText
            const report = {
              floor: game.depth,
              secs: +game.runTime.toFixed(1),
              hp: Math.round(C.hero.hp),
              lvl: G.level,
              deaths,
              loots,
              gear,
              slashes,
              casts,
              dashes,
              msg,
            }
            log(JSON.stringify(report))
            reports.push(report)
            if (game.depth >= maxDepth) break
          } else if (++deaths > 6) break
          tap('Enter')
          lastroom = null
          continue
        }
        if (r !== game.room || h.hp <= 0) continue
        if (lastroom !== r) {
          visited++
          lastroom = r
          stuck = 0
          log(
            'floor',
            game.depth,
            'room',
            r.id,
            'cleared',
            game.cleared,
            'time',
            Math.floor(game.runTime),
            'hp',
            Math.round(h.hp),
            'lvl',
            G.level,
          )
        }
        const dist = (p) => Math.hypot(p.x - h.x, p.y - h.y)
        const nearest = (a) => [...a].sort((a, b) => dist(a) - dist(b))[0]
        const foe = nearest(C.enemies),
          loot = nearest(r.items)
        for (const code of ['KeyA', 'KeyS', 'KeyD', 'KeyW']) up(code)
        if (!foe && loot && dist(loot) < 46 && G.bag.length < 47) {
          tap('KeyF')
          loots++
          const i = 0,
            o = G.bag[i]
          if (o && score(o) > score(G.equipped[o.slot])) {
            tap('KeyI')
            cmds('item:' + i)
            cmds('equip')
            cmds('close')
            gear++
          }
          continue
        }
        if (G.bag.length > 40) {
          tap('KeyI')
          for (let j = 0; j < 16; j++) {
            cmds('item:' + (G.bag.length - 1))
            cmds('drop')
            cmds('drop')
          }
          cmds('close')
        }
        if (game.won && !loot) {
          tap('KeyF')
          continue
        }
        let target,
          stop = 0,
          evade = false
        if (foe) {
          const d = dist(foe)
          const king = C.enemies.find((e) => e.kind === 6)
          if (!thrones[game.depth] && king?.phase === 1 && king.mode === 'wind' && king.timer < 0.6) {
            thrones[game.depth] = document.querySelector('#view').toDataURL()
            if (!bossImage) bossImage = thrones[game.depth]
          }
          target = foe
          stop = 25
          evade =
            C.dashCd <= 0 &&
            C.enemies.some(
              (e) => e.mode === 'wind' && e.timer < 0.16 && (dist(e) < 50 || [1, 2, 4, 6].includes(e.kind)),
            )
          if (evade) {
            target = { x: h.x - (foe.y - h.y), y: h.y + (foe.x - h.x) }
            stop = 0
            tap('Space')
            dashes++
          }
          if (f % 2 === 0 && d < 197) {
            if (d < 74 && C.cds[1] === 0 && h.mp >= 23 && C.enemies.length >= 3) {
              tap('KeyE')
              casts++
            } else if (C.cds[0] === 0 && h.mp >= 14) {
              tap('KeyQ')
              casts++
            } else if (C.cds[2] === 0 && h.mp >= 18 && C.enemies.length >= 2) {
              tap('KeyR')
              casts++
            } else if (d < 51) {
              slash()
              slashes++
            }
          }
        } else if (r.cleared) {
          if (r.chest && Math.hypot(h.x - 312, h.y - 194) < 49) {
            tap('KeyF')
            continue
          }
          if (loot && G.bag.length < 47) target = loot
          else if (r.chest) target = { x: 312, y: 194 }
          else {
            // Seek both marked branches before following the normal route to the throne.
            const queue = [{ id: r.id, first: -1 }],
              seen = new Set([r.id])
            let d = -1
            while (queue.length) {
              const cur = queue.shift(),
                room = game.rooms[cur.id]
              if (room.site) {
                d = cur.first
                break
              }
              room.exits.forEach((id, i) => {
                if (id >= 0 && id !== 8 && !seen.has(id)) {
                  seen.add(id)
                  queue.push({ id, first: cur.first < 0 ? i : cur.first })
                }
              })
            }
            if (d < 0) d = game.path()
            if (d < 0) throw Error('No route from ' + r.id)
            const [x, y] = doors[d]
            target = { x, y }
            if (d % 2 === 0 && Math.abs(h.x - x) > 11) target.y = d === 0 ? 118 : 285
            if (d % 2 === 1 && Math.abs(h.y - y) > 10) target.x = d === 1 ? 523 : 95
          }
        }
        if (!target || dist(target) < stop) continue
        let a = Math.atan2(target.y - h.y, target.x - h.x)
        if (Math.hypot(px - h.x, py - h.y) < 1) stuck = Math.min(15, stuck + 2)
        else stuck = Math.max(0, stuck - 1)
        px = h.x
        py = h.y
        if (stuck > 0) a += Math.PI * 0.52 * Math.cos(f / 5)
        else {
          const prop = r.props.find(
            (p) =>
              p.r &&
              dist(p) < 33 &&
              Math.abs(Math.sin(a - Math.atan2(p.y - h.y, p.x - h.x))) * dist(p) < 18 &&
              Math.cos(a - Math.atan2(p.y - h.y, p.x - h.x)) > 0,
          )
          if (prop) {
            const b = Math.atan2(prop.y - h.y, prop.x - h.x)
            a = b + Math.asin(Math.min(1, 21 / dist(prop))) * (Math.sin(a - b) > 0 ? 1 : -1)
          }
        }
        if (stuck > 5) a = f * 0.36
        const x = Math.cos(a),
          y = Math.sin(a)
        if (Math.abs(x) > 0.38) down(x > 0 ? 'KeyD' : 'KeyA')
        if (Math.abs(y) > 0.38) down(y > 0 ? 'KeyS' : 'KeyW')
        if (f % 500 === 0)
          log('tick', f, 'hero', h.x | 0, h.y | 0, 'toward', target.x | 0, target.y | 0, 'stuck', stuck)
      }
      return {
        reports,
        encounters,
        thrones,
        elapsed: +(t / 1000).toFixed(1),
        visited,
        deaths,
        loots,
        gear,
        depth: G.depth,
        bossImage,
      }
    },
    +(process.env.FLOORS || 4),
  )
  if (result.bossImage)
    writeFileSync('docs/evidence/boss-canvas.png', Buffer.from(result.bossImage.split(',')[1], 'base64'))
  for (const [id, png] of Object.entries(result.thrones))
    writeFileSync('docs/realms/boss-' + id + '.png', Buffer.from(png.split(',')[1], 'base64'))
  delete result.thrones
  delete result.bossImage
  console.log(result)
  assert.equal(result.reports.length, +(process.env.FLOORS || 4))
  await page.screenshot({ path: 'docs/evidence/clear-' + result.reports.length + '.png' })
  await page.reload()
  await page.waitForFunction(() => window.testFrames.length > 0 && window.game)
  assert.equal(await page.evaluate(() => window.game.gear.depth), result.depth)
  writeFileSync(
    'docs/evidence/run-' + result.reports.length + '.json',
    JSON.stringify(
      {
        mode: 'Chromium, synthetic keyboard and pointer, 83.333 ms simulated per frame, muted, save reloaded. Counts are cumulative input attempts, not successful casts.',
        seed: +(process.env.SEED || 627),
        ...result,
      },
      null,
      2,
    ),
  )
} finally {
  await browser.close()
}
