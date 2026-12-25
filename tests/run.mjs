import { campaign, rifts, salon } from './visit.mjs'
// Synthetic player on Vite development build. Only the clock and RNG change;
// movement, damage, progression, loot and navigation go through in-game inputs.
import { chromium } from 'playwright'
import assert from 'node:assert/strict'
import { writeFileSync } from 'node:fs'
const region = Number(process.env.REGION)
const variant = Number(process.env.SPELL || 0)
const out = (process.env.SHOTS || 'docs/guild/') + (variant || 'classic') + '-'
const browser = await chromium.launch({
  executablePath: process.env.CHROME_BIN || '/usr/bin/chromium',
  args: ['--no-sandbox'],
})
try {
  const page = await browser.newPage({
    viewport: process.env.TALL ? { width: 390, height: 844 } : { width: 960, height: 540 },
  })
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
  await page.exposeFunction('capture', (name) =>
    page.screenshot({ path: out + name + '.png' }).then(() => true),
  )
  await page.exposeFunction('equipLoot', () => page.locator('[data-cmd="equip"]').click())
  await page.exposeFunction('dragLoot', async (x, y) => {
    const tile = await page.locator('[data-tile="0"]').boundingBox()
    await page.mouse.move(tile.x + 6, tile.y + 6)
    await page.mouse.down()
    await page.mouse.move(x + 6, y + 6, { steps: 6 })
    await page.mouse.up()
    await page.mouse.move(410, 288)
  })
  if (process.env.FILM) {
    const frames = { pack: 0, throne: 0 }
    await page.exposeFunction('film', async (name) => {
      if (frames[name] >= (name === 'pack' ? 55 : 82)) return
      await page.screenshot({ path: out + name + frames[name]++ + '.jpg', quality: 94 })
    })
  }
  await page.goto(process.env.GAME_URL || 'http://localhost:5185')
  await page.waitForFunction(() => window.testFrames.length > 0 && window.game, {}, { timeout: 6000 })
  await page.mouse.move(410, 288)
  if (process.env.ROLE !== undefined) {
    await page.keyboard.press('t')
    await page.locator('[data-class="' + process.env.ROLE + '"]').click()
    await page.locator('#newHero').click()
    await page.waitForFunction(() => window.game?.gear.slot === 1 && window.testFrames.length)
    await page.waitForSelector('#loading', { state: 'hidden' })
  }
  if (variant) {
    await page.evaluate(() => window.testFrames.shift()(1))
    await page.mouse.click(234, 244)
    await page
      .locator('#counter [data-art="' + (64 + variant - 100) + '"]')
      .locator('..')
      .click()
    await page.locator('#options button').first().click()
    await page.locator('#options button').last().click()
    await page.evaluate(() => window.testFrames.shift()(110))
    await page.click('#gems')
    for (const k of ['slot:1', 'socket:0', 'gem:' + variant, 'link', 'close'])
      await page.click('[data-cmd="' + k + '"]')
    assert.equal(await page.evaluate(() => game.gear.builds[2].skill), variant - 92)
    await page.evaluate(() => window.testFrames.shift()(220))
  }
  if (region >= 0) {
    await rifts(page)
    await page.click('[data-rift="' + region + '"]')
    await page.screenshot({ path: out + 'gate.png' })
    await page.click('#embark')
  } else await campaign(page)
  const result = await page.evaluate(
    async (maxDepth) => {
      let cycle = false
      const game = window.game,
        G = game.gear,
        C = game.combat
      const initial = G.builds[0].skill
      const route = ['bell-1', 'veil-1', 'pine-2', 'tide-1', 'wake-2', 'brand-0'][G.origin]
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
        gemDrops = [],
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
        if (window.film && (r.id === 0 || r.id === 8) && C.enemies.length) {
          const name = r.id === 0 ? 'pack' : 'throne'
          step(t - 1000 / 24)
          await window.film(name)
          window.testFrames.shift()(t)
          await window.film(name)
        } else step(t)
        if (route && G.remaining && !game.paused && G.path.length < 6) {
          tap('KeyT')
          const search = document.querySelector('#findStar')
          const { stars } = await import('/src/stars.ts')
          search.value = stars.get(route + '-' + G.path.length).name
          search.dispatchEvent(new Event('input'))
          const n = G.path.length
          document.querySelector('#invest').click()
          document.querySelector('#leaveStars').click()
          if (G.path.length <= n) throw Error('failed allocation ' + search.value)
          log('allocated', G.path.join(','))
        }
        const fate = document.querySelector('#fate')
        if (!game.paused && !fate.hidden && fate.textContent.includes('契約')) {
          fate.click()
          await window.capture('pact')
          document.querySelector('#options button').click()
        }
        if (!game.paused && !fate.hidden && fate.textContent.includes('選印記')) {
          fate.click()
          if (!window.choice) {
            await window.capture('omen')
            window.choice = true
          }
          document.querySelector('#options button').click()
        }
        if (game.paused) {
          if (document.querySelector('#options.boons')) {
            if (document.querySelectorAll('#options button').length !== 3)
              throw Error('three choices required')
            await capture('boon' + G.boons.length)
            log('blessing', r.id, document.querySelector('#options button').textContent)
            document.querySelector('#options button').click()
            continue
          }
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
        if (G.used > 35) {
          tap('KeyI')
          while (G.used > 19) {
            const i = G.bag.findIndex((o) => o.slot >= 0 && o.legend !== 3 && !o.sockets.some((s) => s.gem))
            const n = G.bag.length
            cmds('item:' + (i < 0 ? G.bag.findIndex((o) => o.gem >= 8) : i))
            cmds('drop')
            cmds('drop')
            if (n === G.bag.length) throw Error('cleanup failed')
          }
          cmds('sort')
          cmds('close')
        }
        if (!foe && loot && dist(loot) < 46) {
          const count = G.bag.length
          tap('KeyF')
          if (G.bag.length === count) continue
          loots++
          const o = G.bag[0]
          if (o.slot === 0) log('loot', o.legend, o.name, G.wallet.join(','), o.sockets.length)
          if (o.gem !== undefined) gemDrops.push(o.gem)
          if (o.slot >= 3 && score(o) > score(G.equipped[o.slot])) {
            tap('KeyI')
            cmds('item:0')
            const demo =
              !cycle &&
              o.sockets.length >= 2 &&
              G.bag.some((i) => i.gem === 7) &&
              G.bag.some((i) => i.gem === 13)
            if (demo) {
              await capture('found')
              const { fits } = await import('/src/inventory.ts')
              const dest = [32, ...Array.from({ length: 56 }, (_, j) => 55 - j)].find(
                (j) => j !== o.pos && fits(G.bag, o, j),
              )
              const cell = document.querySelector('[data-cmd="cell:' + dest + '"]').getBoundingClientRect()
              await dragLoot(cell.x, cell.y)
              if (o.pos !== dest) throw Error('loot drag')
              document.querySelectorAll('.info details').forEach((e) => (e.open = true))
              document.querySelector('.info').scrollTop = 999
              await capture('comparison')
            }
            if (demo) await equipLoot()
            else cmds('equip')
            if (demo) {
              cmds('edit')
              cmds('gem:7')
              cmds('link')
              cmds('socket:1')
              cmds('gem:13')
              cmds('link')
              await capture('linked')
              cmds('close')
              const choose = (n) => {
                document.querySelector('#configure').click()
                document.querySelector('.skill').click()
                document.querySelector('[data-skill="' + n + '"]').click()
              }
              choose(7)
              if (G.builds[0].skill !== 7 || !G.builds[0].supports.includes(5)) throw Error('link')
              const advance = () => window.testFrames.shift()((t += 1000 / 60))
              for (let i = 0; i < 180 && (C.cds[0] > 0 || h.mp < 12 || C.lock > 0); i++) advance()
              const mp = h.mp
              tap('KeyQ')
              for (let i = 0; i < 8; i++) advance()
              if (C.cds[0] <= 0 || mp <= h.mp) throw Error('cast')
              await capture('cast')
              tap('KeyG')
              cmds('slot:' + o.slot)
              cmds('socket:1')
              cmds('clear')
              if (G.builds[0].supports.length) throw Error('detach')
              cmds('socket:0')
              cmds('clear')
              cmds('slot:0')
              cmds('close')
              choose(initial)
              if (G.builds[0].skill !== initial) throw Error('rebind')
              cycle = true
              log('equipment loop passed', o.name, mp, h.mp)
            }
            cmds('close')
            gear++
          }
          continue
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
          if (game.region >= 0 && !window.shot && game.runTime > 1) {
            window.shot = true
            await capture('pack')
          }
          const king = C.enemies.find((e) => e.kind === 6)
          if (game.region >= 0 && king && king.phase === 0 && !window.throne) {
            window.throne = true
            await capture('throne')
          }
          if (game.region >= 0 && king?.phase === 2 && !window.end) {
            window.end = true
            await capture('final')
          }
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
            if (G.builds[2].skill >= 8 && C.cds[2] === 0 && h.mp >= 32) {
              tap('KeyR')
              casts++
            } else if (G.builds[1].skill >= 0 && d < 74 && C.cds[1] === 0 && h.mp >= 23 && C.enemies.length >= 3) {
              tap('KeyE')
              casts++
            } else if (C.cds[0] === 0 && h.mp >= 14) {
              tap('KeyQ')
              casts++
            } else if (G.builds[2].skill >= 0 && C.cds[2] === 0 && h.mp >= 18 && C.enemies.length >= 2) {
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
          if (loot) target = loot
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
        region: game.region,
        world: game.seed,
        cycle,
        origin: G.origin,
        path: G.path,
        initial,
        reports,
        encounters,
        thrones,
        elapsed: +(t / 1000).toFixed(1),
        visited,
        deaths,
        loots,
        gemDrops,
        gear,
        depth: G.depth,
        bossImage,
      }
    },
    +(process.env.FLOORS || 4),
  )
  if (result.bossImage)
    writeFileSync(out + 'boss-canvas.png', Buffer.from(result.bossImage.split(',')[1], 'base64'))
  for (const [id, png] of Object.entries(result.thrones))
    writeFileSync(out + 'boss-' + id + '.png', Buffer.from(png.split(',')[1], 'base64'))
  delete result.thrones
  delete result.bossImage
  console.log(result)
  const levels = await page.evaluate(() =>
    game.gear.equipped.flatMap((it) => it?.sockets.map((s) => s.gem?.level ?? 0) ?? []),
  )
  console.log('Worn gem levels', levels)
  // The optional equipment demo needs two particular drops now that the free catalogue is gone.
  if (process.env.EXPECT_DEMO) assert.ok(result.cycle)
  assert.equal(result.reports.length, +(process.env.FLOORS || 4))
  await page.screenshot({ path: out + 'clear-' + result.reports.length + '.png' })
  await page.locator('#options button').last().click()
  await page.waitForSelector('#loading', { state: 'hidden' })
  await page.evaluate(() => window.testFrames.shift()(performance.now() + 5000000))
  if (!(region >= 0)) {
    const expected = result.reports.length % 4
    assert.equal(await page.evaluate(() => game.gear.village), expected)
    assert.equal(await page.locator('#title small').innerText(), '第 ' + (expected + 1) + ' 章')
    await page.screenshot({ path: out + 'arrival.png' })
  }
  assert.ok(await page.evaluate(() => game.gear.record.includes('通關')))
  await page.reload()
  await page.waitForFunction(() => window.testFrames.length > 0 && window.game)
  assert.equal(await page.evaluate(() => window.game.gear.depth), result.depth)
  if (process.env.PROFILE)
    writeFileSync(process.env.PROFILE, JSON.stringify(await page.evaluate(() => ({ ...localStorage }))))
  assert.ok(
    await page.evaluate(
      (n) => !game.gear.failed && game.gear.builds[0].skill === n && game.gear.verify().size > 0,
      result.initial,
    ),
  )
  assert.deepEqual(await page.evaluate(() => game.gear.path), result.path)
  if (region >= 0) {
    assert.equal(result.depth, 1)
    await page.waitForSelector('#loading', { state: 'hidden' })
    assert.equal(await page.evaluate(() => game.gear.stones), 1)
    if (result.reports[0].msg.includes('獲得時裝')) {
      await salon(page)
      await page.locator('[data-suit]').filter({ hasText: '已收藏' }).first().click()
      await page.click('#wear')
      await page.waitForTimeout(350)
      await page.screenshot({ path: out + 'salon.png' })
      await page.click('#silkBack')
      await page.evaluate(() => window.testFrames.shift()(performance.now() + 3000))
      await page.screenshot({ path: out + 'outfit.png' })
    }
    await rifts(page)
    await page.click('[data-rift="' + region + '"]')
    for (let i = 0; i < 2; i++) await page.click('[data-branch="0"]')
    await page.screenshot({ path: out + 'upgrade.png' })
    await page.reload()
    await page.waitForSelector('#loading', { state: 'hidden' })
    await rifts(page)
    await page.click('[data-rift="' + region + '"]')
    await page.click('#embark')
    assert.deepEqual(
      await page.evaluate(() => [game.region, game.gear.stones, game.ranks, game.gear.boons.length]),
      [region, 0, [1, 0, 0, 0], 0],
    )
    for (let j = 0; j < 19; j++) await page.evaluate((j) => window.testFrames.shift()(j * 83), j)
    await page.screenshot({ path: out + 'reentry.png' })
    console.log('REENTER OK', region)
  } else if (result.origin >= 0) {
    await page.waitForSelector('#loading', { state: 'hidden' })
    const tap = (k) => page.locator('[data-cmd="' + k + '"]').click({ timeout: 4000 })
    const found = await page.evaluate(async () => {
      const { forgeReason, forgeCost } = await import('/src/forge.ts')
      const g = game.gear
      for (const it of g.all()) {
        const n = g.wallet.findIndex((q, i) => !forgeReason(it, i) && q >= forgeCost(it, i))
        if (n >= 0 && it.slot >= 0 && (g.bag.includes(it) || g.equipped.includes(it)))
          return {
            id: it.id,
            name: it.name,
            cmd: g.bag.includes(it) ? 'item:' + g.bag.indexOf(it) : 'slot:' + it.slot,
            n,
            count: g.wallet[n],
            cost: forgeCost(it, n),
          }
      }
    })
    assert.ok(found)
    await page.click('#bag')
    await tap(found.cmd)
    await tap('forge')
    await tap('strike')
    await tap('strike')
    await page.screenshot({ path: out + 'smith.png' })
    await tap('back')
    await tap('close')
    assert.equal(await page.evaluate((n) => game.gear.wallet[n], found.n), found.count - found.cost)
    await page.keyboard.press('g')
    await tap('slot:0')
    await tap('socket:1')
    const [id, support] = await page.evaluate(() => [
      game.gear.equipped[0].sockets[1].gem.gem,
      game.gear.builds[0].supports[0],
    ])
    assert.ok(Number.isInteger(support))
    await tap('clear')
    await tap('gem:' + id)
    await tap('link')
    await tap('close')
    assert.deepEqual(await page.evaluate(() => game.gear.builds[0].supports), [support])
    await page.keyboard.press('t')
    await page.click('#resetStars')
    await page.click('#resetStars')
    await page.reload()
    await page.waitForFunction(() => window.testFrames.length > 0 && window.game)
    assert.ok(
      await page.evaluate(
        ({ n, count, cost, support, id }) =>
          game.gear.wallet[n] === count - cost &&
          !game.gear.failed &&
          game.gear.verify().size > 0 &&
          game.gear.path.length === 0 &&
          game.gear.builds[0].supports.length === 1 &&
          game.gear.builds[0].supports[0] === support &&
          game.gear.equipped[0].sockets[1].gem.gem === id,
        { ...found, support, id },
      ),
    )
    result.returnCheck = { forge: found.name, currency: found.n, relinked: id, resetAndReload: true }
  }
  if (process.env.FORGE) {
    const snapshot = () =>
      page.evaluate(() => ({
        wallet: game.gear.wallet,
        weapon: game.gear.equipped[0],
        skill: game.gear.builds[1],
      }))
    const tap = (k) => page.click('[data-cmd="' + k + '"]', { timeout: 2500 })
    const cap = (n) => page.screenshot({ path: out + n + '.png' })
    await page.evaluate(() => window.testFrames.shift()(100))
    const i = await page.evaluate(() => game.gear.bag.findIndex((o) => o.legend === 3))
    console.log('dagger index', i, (await snapshot()).wallet)
    assert.ok(i >= 0)
    await page.click('#bag')
    await tap('item:' + i)
    await cap('legend')
    await page.locator('#vault .info details:last-of-type summary').click()
    await page.evaluate(() => {
      const e = document.querySelector('#vault .info')
      e.scrollTop = e.scrollHeight
    })
    await cap('compare-weapon')
    await tap('equip')
    await tap('forge')
    const before = await snapshot()
    await tap('strike')
    await cap('confirm')
    await tap('strike')
    await cap('tempered')
    await tap('back')
    await tap('gems')
    await tap('slot:2')
    await tap('socket:0')
    await tap('gem:4')
    await tap('link')
    await cap('innate')
    await tap('close')
    const after = await snapshot()
    assert.equal(after.skill.source, '蛇后遺齒')
    assert.equal(
      after.wallet.reduce((x, y) => x + y),
      before.wallet.reduce((x, y) => x + y) - 1,
    )
    assert.notDeepEqual(after.weapon, before.weapon)
    await page.reload()
    await page.waitForFunction(() => window.testFrames.length && window.game)
    assert.deepEqual(await snapshot(), after)
    await page.evaluate(() => window.testFrames.shift()(100))
    await campaign(page)
    const hits = await page.evaluate(async () => {
      let t = 100
      for (let i = 0; i < 360; i++) {
        window.testFrames.shift()((t += 1000 / 60))
        if (i % 30 === 0) {
          const k = i % 60 ? 'KeyE' : 'Space'
          if (k === 'KeyE')
            for (const type of ['keydown', 'keyup'])
              window.dispatchEvent(new KeyboardEvent(type, { code: k }))
          else
            for (const type of ['pointerdown', 'pointerup', 'lostpointercapture'])
              document
                .querySelector('#sword')
                .dispatchEvent(new PointerEvent(type, { pointerType: 'mouse', pointerId: 1 }))
        }
        if (i === 135 || i === 270) await capture('reenter' + i)
      }
      return game.combat.dealt
    })
    console.log('return damage', hits)
    assert.ok(hits > 0)
    result.forge = { before, after, hits }
  }
  writeFileSync(
    out + 'run-' + result.reports.length + '.json',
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
