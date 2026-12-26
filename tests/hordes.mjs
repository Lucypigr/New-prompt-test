import { chromium } from 'playwright'
import { mkdirSync, writeFileSync, readFileSync } from 'node:fs'
const out = process.env.OUT || '/tmp/hordes'
mkdirSync(out, { recursive: true })
const viewport = process.env.TALL ? { width: 390, height: 844 } : { width: 844, height: 390 }
const film = process.env.FILM
const browser = await chromium.launch({
  executablePath: process.env.CHROME_BIN || '/usr/bin/chromium',
  args: ['--no-sandbox'],
})
const p = await browser.newPage({
  viewport,
  hasTouch: true,
  isMobile: true,
  ...(film ? { recordVideo: { dir: out, size: viewport } } : {}),
})
p.on('pageerror', (e) => console.error(e.message))
await p.routeWebSocket('**/*', () => {})
// Test-only access to the actual Vite game loop. No shipped debug shortcuts.
await p.route('**/src/main.ts*', async (route) => {
  const response = await route.fetch()
  await route.fulfill({
    response,
    body:
      (await response.text()) +
      '\nwindow.lab={display,get rite(){return rite},enter,base,openRifts,clear,steer(x,y){stickX=x;stickY=y},startRun(d,r,b,id){depth=d;region=r;hard=b;start();if(id)enter(id,-1)},update,draw,hud,drive(i,roll){held.set(555,i);dash=roll},get count(){return kills}}',
  })
})
await p.addInitScript(
  ([q, saved]) => {
    if (!sessionStorage.starter) localStorage.clear()
    if (saved) for (const [k, v] of Object.entries(saved)) localStorage.setItem(k, v)
    if (q) localStorage.setItem('abyss.light.1', q)
    const raf = window.requestAnimationFrame.bind(window)
    window.requestAnimationFrame = (f) => (f.name === 'loop' ? 0 : raf(f))
  },
  [process.env.LIGHT, process.env.PROFILE23 ? JSON.parse(readFileSync(process.env.PROFILE23)) : null],
)
async function load() {
  await p.goto(process.env.GAME_URL || 'http://127.0.0.1:5185')
  await p.waitForSelector('#loading', { state: 'hidden', timeout: 10000 })
  await p.waitForFunction(() => window.lab && window.game)
  if (process.env.LIGHT)
    await p.evaluate(async (q) => {
      const m = await import(
        performance.getEntriesByType('resource').find((e) => e.name.includes('/src/radiance.ts')).name
      )
      if (m.choice !== Number(q)) throw Error('lighting preset')
      window.lightStats = m.lightStats
      // Keep gesture/audio timing from consuming the deterministic gameplay RNG.
      ;(await import('/src/audio.ts')).mute(true)
    }, process.env.LIGHT)
}
async function run([depth, hard, region, room, role = Number(process.env.ROLE ?? -1)], visual = false) {
  if (process.env.STARTERS) {
    if (!room) await load()
    await p.tap('#starsButton')
    await p.tap('#roster')
    await p.tap('[data-class="' + room + '"]')
    await p.evaluate(() => (sessionStorage.starter = '1'))
    await p.screenshot({ path: out + '/class-' + room + '.png' })
    await p.tap('#newHero')
    await p.waitForFunction((i) => window.game?.gear.origin === i, room)
    await p.waitForSelector('#loading', { state: 'hidden' })
    room = 0
  } else await load()
  await p.evaluate(
    async ([
      depth,
      hard,
      region,
      room,
      stress,
      built,
      legacy,
      role,
      zen,
      legion,
      oaths,
      relay,
      profile23,
      trial,
    ]) => {
      const { gear: g, combat: c } = game
      let h
      let seed = trial
      Math.random = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
      if (!profile23) g.level = depth === 1 ? (room === 8 ? 6 : 1) : depth * 8
      g.depth = depth
      if (!sessionStorage.starter) g.belt.forEach((b) => (b.charges = 10))
      if (region >= 0) g.ledger.siege = { wins: 12, ranks: [0, 3, 0, 2] }
      if (stress) {
        window.stressSkills = [
          { skill: 6, supports: [15, 72] },
          { skill: 16, supports: [70, 0, 1, 9] },
          { skill: 2, supports: [42, 2], id: 'storm' },
        ]
      }
      const m = (window.m = {
        depth,
        hard,
        region,
        room,
        level: g.level,
        spawn: 0,
        elite: 0,
        kills: 0,
        taken: 0,
        charge: 0,
        drops: 0,
        sec: 0,
        first: 0,
      })
      if (g.level > 1 && !profile23) {
        const { generate } = await import('/src/items.ts')
        for (let j = 3; j < 7; j++)
          g.equipped[j] = generate(depth, 1, j, g.builds, { level: g.level, rarity: 2 })
        for (const it of g.equipped.slice(0, 3))
          for (const o of it.sockets) if (o.gem) o.gem.level = Math.min(20, Math.ceil(g.level * 0.53))
        g.refresh()
        seed = trial
      }
      m.blue = 0
      m.xp = 0
      const gain = g.gain.bind(g)
      g.gain = (v, ...args) => {
        const before = g.xp,
          level = g.level,
          need = g.next
        gain(v, ...args)
        m.xp += g.xp - before + (g.level > level ? need : 0)
      }
      const spawn = c.spawn.bind(c),
        hurt = c.hurt.bind(c),
        charge = g.chargeKill.bind(g)
      c.spawn = (...a) => {
        if (!legacy && Math.hypot(h.x - a[1], h.y - a[2]) < 100) throw Error('unsafe spawn')
        spawn(...a)
        m.spawn++
        if (a[4]) m.elite++
      }
      c.hurt = (...a) => {
        let hp = h.hp
        hurt(...a)
        m.taken += Math.max(0, hp - h.hp)
      }
      g.chargeKill = (...a) => {
        const r = charge(...a)
        m.charge += r[0]
        m.blue += r[1]
        return r
      }
      if (profile23) {
        if (!g.equipped[7]?.temper) {
          for (const [o, i] of [
            [g.bag.find((v) => !v.rarity && v.slot === 5), 7],
            [g.bag.find((v) => v.sky === 'eclipse'), 6],
            [g.bag.find((v) => v.slot === 5 && v.seal), 5],
          ]) {
            if (!o || !g.equip(o, i)) throw Error('missing farmed equipment')
          }
        }
        g.verify()
        if (g.failed) throw Error('save failed')
        m.gear = g.equipped.map((o) => o?.name)
        m.role = role
        m.peakGhosts = m.peakShots = m.peakEnemies = m.peakFx = 0
        m.craft = {
          command: g.stats.command,
          crit: g.stats.minionCrit,
          hymn: g.stats.hymn,
          relayTempo: g.stats.relayTempo,
          max: g.stats.mp,
        }
        seed = trial
      } else if (role >= 0) {
        const { gem, generate } = await import('/src/items.ts')
        const { route, origins } = await import('/src/stars.ts')
        const { compatible, skills } = await import('/src/combat.ts')
        const { activeIndex, supportIndex } = await import('/src/codex.ts')
        if (!g.adopt(role)) throw Error('origin')
        const sets =
          legion && role === 4
            ? [
                [606, 905, 513],
                [827, 913, 500],
                [820, 712],
                [605, 710],
                [626, 909],
              ]
            : zen && room === 8
              ? [
                  [
                    [829, 911, 519],
                    [828, 914],
                    [612, 904],
                    [624, 909],
                    [626, 716],
                  ],
                  [
                    [807, 706, 506],
                    [839, 727],
                    [825, 726, 517],
                    [626, 909],
                    [624, 716],
                  ],
                  [
                    [811, 910, 518],
                    [822, 912],
                    [826, 913],
                    [623, 716],
                    [626, 909],
                  ],
                  [
                    [818, 908, 506],
                    [817, 903],
                    [831, 907],
                    [621, 909],
                    [626, 716],
                  ],
                  [
                    [808, 710, 523],
                    [821, 905],
                    [826, 913, 500],
                    [605, 710],
                    [627, 909],
                  ],
                  [
                    [801, 908, 515],
                    [825, 726, 517],
                    [603, 705],
                    [804, 909],
                    [626, 716],
                  ],
                ][role]
              : zen
                ? [
                    [
                      [828, 914, 519],
                      [829, 911],
                      [803, 904],
                      [624, 909],
                      [629, 719],
                    ],
                    [
                      [806, 722, 514],
                      [838, 727],
                      [824, 726, 517],
                      [626, 909],
                      [628, 716],
                    ],
                    [
                      [810, 910, 518],
                      [823, 912],
                      [826, 913],
                      [622, 716],
                      [626, 909],
                    ],
                    [
                      [813, 919, 500],
                      [817, 903],
                      [818, 907],
                      [621, 909],
                      [625, 716],
                    ],
                    [
                      [809, 905, 513],
                      [827, 913, 500],
                      [820, 712],
                      [605, 710],
                      [627, 909],
                    ],
                    [
                      [814, 906, 514],
                      [0, 903],
                      [824, 726, 517],
                      [804, 909],
                      [620, 716],
                    ],
                  ][role]
                : [
                    [
                      [612, 700, 505],
                      [614, 705],
                      [617, 12],
                      [624, 716],
                      [629, 719],
                    ],
                    [
                      [608, 727, 503],
                      [609, 722],
                      [607, 726],
                      [626, 716],
                      [628, 716],
                    ],
                    [
                      [610, 725, 505],
                      [307, 717],
                      [611, 718],
                      [622, 716],
                      [626, 716],
                    ],
                    [
                      [615, 724, 505],
                      [602, 721, 500],
                      [301, 10],
                      [621, 716],
                      [626, 716],
                    ],
                    [
                      [604, 712, 502],
                      [601, 717, 500],
                      [606, 711],
                      [605, 710],
                      [627, 716],
                    ],
                    [
                      [600, 12, 716],
                      [607, 726, 505],
                      [603, 705],
                      [620, 716],
                      [626, 716],
                    ],
                  ][role]
        g.keys = ['', '', '']
        g.wishes = []
        let row = 0
        // Optional late-game kits. Keep the original encounter and graphics settings intact.
        const kit = oaths
          ? [
              [14, 45, null, 72, 96, 143, 146],
              [12, 28, 52, 79, 115, 141, 159],
              [0, 39, null, 82, 117, 120, 167],
              [0, 44, 62, 87, 115, 120, 167],
              [null, 46, 59, 94, 96, 133, 158],
              [4, 40, 54, 83, 111, 131, 165],
            ][role]
          : []
        if (relay) {
          const { supportIds } = await import('/src/codex.ts')
          sets[0] = [0, supportIds[89], supportIds[0]]
          sets[1] = [2, supportIds[42], supportIds[2]]
          sets[2] = [1, supportIds[45]]
          kit.splice(0, 7, 3, 35, 62, 87, 105, 120, 167)
        }
        const piece = (slot, n) =>
          generate(depth, 1, slot, g.builds, {
            level: g.level,
            ...(n == null ? { rarity: 2 } : { seal: 'oath-' + n }),
          })
        for (const [slot, list] of sets.entries()) {
          const it = (g.equipped[slot] = piece(slot, kit[slot]))
          const k = activeIndex(list[0])
          it.sockets = list.map((id, i) => {
            const o = gem(id)
            o.level = zen ? 25 : 14
            o.quality = zen ? 20 : 0
            if (i && !compatible(k, supportIndex(id))) throw Error('bad link ' + list + ' ' + id)
            return { group: 0, type: i ? (id >= 500 && id < 524 ? '聖' : '輔') : '主', gem: o }
          })
          if (/常駐|戰備/.test(skills[k].tags)) g.wishes.push(it.sockets[0].gem.id)
          else g.keys[row++] = it.sockets[0].gem.id
        }
        if (oaths) {
          for (const pos of [5, 6, 7])
            g.equipped[pos] = piece(pos === 7 ? 5 : pos, pos === 7 ? 135 : kit[pos])
          m.gear = g.equipped.map((it) => it?.name)
        }
        g.refresh()
        g.verify()
        if (oaths) m.builds = g.builds.map((b) => [b.skill, b.supports])
        const path = route(role, [], origins[role].id + '-c-' + [0, 1, 1, 0, 0, 1][role], g.level)
        if (!g.allocate(path)) throw Error('path')
        m.role = role
        m.path = path
        m.links = sets
        m.max = g.capacity
        m.free = g.stats.mp
        m.percent = g.allot().percent
        m.peakGhosts = m.peakShots = m.peakEnemies = m.peakFx = 0
        if (!g.stats.auras?.length || g.failed) throw Error('aura or save')
      }
      const priorGems = new Set(g.jewels.map((o) => o.id))
      m.pearlsBefore = g.pearls
      m.owned = g.jewels.length
      if (region >= 0)
        await (
          await import(
            performance.getEntriesByType('resource').find((e) => e.name.includes('/src/riftArt.ts')).name
          )
        ).loadLand(region)
      m.initialFunds = [g.embers, ...g.wallet]
      lab.startRun(depth, region, hard, room)
      if (stress) {
        g.builds = stressSkills
        g.circuits = [stressSkills[2]]
        m.peakShots = 0
        m.peakGhosts = 0
        m.casts = 0
      }
      if (built) {
        const { route, valid } = await import('/src/stars.ts')
        if (!g.adopt(5)) throw Error('adoption failed')
        const path = []
        for (const id of ['brand-c-1', 'brand-5-2', 'brand-4-2', 'brand-0-5', 'brand-2-2']) {
          const more = route(5, path, id, g.level)
          if (more && valid(5, [...path, ...more], g.level)) path.push(...more)
        }
        if (!g.allocate(path)) throw Error('invalid core setup')
        m.path = path
      }
      h = c.hero
      m.seed = game.seed
      m.trial = trial
      let frame = 0
      window.resetClock = () => {
        frame = 0
        h = c.hero
      }
      window.play = () => {
        const t = frame++ / 60
        if (h.hp <= 0 || game.room.cleared || game.paused || t >= 120) return false
        const target = c.enemies
          .filter((e) => e.hp > 0)
          .sort((a, b) => Math.hypot(a.x - h.x, a.y - h.y) - Math.hypot(b.x - h.x, b.y - h.y))[0]
        const ax = target ? target.x - h.x : 0,
          ay = target ? target.y - h.y : 0
        const far = Math.hypot(ax, ay) > 72
        const steer = t % 4 > 3.15
        const key = (code, on) => window.dispatchEvent(new KeyboardEvent(on ? 'keydown' : 'keyup', { code }))
        if (frame % 6 === 1) {
          key('KeyD', steer ? t % 8 < 4 : far && ax > 15)
          key('KeyA', steer ? t % 8 >= 4 : far && ax < -15)
          key('KeyW', steer ? h.y > 194 : far && ay < -15)
          key('KeyS', steer ? h.y <= 194 : far && ay > 15)
        }
        if (window.evadeZones && frame % 6 === 1) {
          const danger = c.zones.filter((z) => Math.hypot(z.x - h.x, z.y - h.y) < z.r + 14)
          if (danger.length) {
            // Pick the clearest reachable direction away from visible warnings.
            let best = -Infinity,
              dx = 0,
              dy = 0
            for (let j = 0; j < 8; j++) {
              const x = Math.cos((j * Math.PI) / 4),
                y = Math.sin((j * Math.PI) / 4)
              if (!c.walk(h.x + 20 * x, h.y + 20 * y, 8)) continue
              const dist = Math.min(
                ...c.zones.map((z) => Math.hypot(h.x + 68 * x - z.x, h.y + 68 * y - z.y) - z.r),
              )
              if (dist > best) {
                best = dist
                dx = x
                dy = y
              }
            }
            key('KeyA', dx < -0.25)
            key('KeyD', dx > 0.25)
            key('KeyW', dy < -0.25)
            key('KeyS', dy > 0.25)
          }
        }
        if (frame % 30 === 0) {
          if (h.hp < g.stats.hp * 0.75) c.drink(g.belt[0], g.stats)
          if (h.mp < 35) c.drink(g.belt[1], g.stats)
        }
        if (c.mines >= 2 || (c.mines && frame % 120 === 0)) c.detonate()
        if (c.standard >= 5) c.plant()
        const skill = (
          legion && role === 4
            ? c.ghosts.length >= 9
              ? [1]
              : [0]
            : zen && role === 4 && !legion && room !== 8 && c.ghosts.length >= 6
              ? [1, 2]
              : role === 2 && !zen
                ? c.marks.some((p) => p.z.k === 70)
                  ? [1, 2]
                  : [0, 2]
                : role >= 0
                  ? [0, 1, 2].filter((i) => g.builds[i].skill >= 0)
                  : stress
                    ? [0, 1]
                    : [2, 1, 0].filter((i) => g.builds[i].skill >= 0)
        ).find((i) => c.cds[i] <= 0 && h.mp >= 24)
        lab.drive(
          target ? (skill ?? -1) : -2,
          !!target && target.mode === 'wind' && c.dashCd <= 0 && Math.hypot(ax, ay) < 55,
        )
        lab.update(1 / 60)
        if (stress) {
          m.peakGhosts = Math.max(m.peakGhosts, c.ghosts.length)
          m.peakShots = Math.max(m.peakShots, c.shots.length)
          m.casts = Math.max(m.casts, c.meters.get('storm')?.casts || 0)
        }
        if (role >= 0) {
          m.peakGhosts = Math.max(m.peakGhosts, c.ghosts.length)
          m.peakShots = Math.max(m.peakShots, c.shots.length)
          m.peakEnemies = Math.max(m.peakEnemies, c.enemies.length)
          m.peakFx = Math.max(m.peakFx, c.fx.slots.filter((x) => x.t < x.max).length)
          if (h.hp < 0 || h.mp < 0 || h.mp > g.stats.mp + 0.01 || c.ghosts.length > 9)
            throw Error('bounds ' + h.hp + ' ' + h.mp + ' ' + g.stats.mp)
        }
        if (zen) {
          m.damage = Math.round(c.dealt)
          m.combos = c.combos
          m.produced = c.produced
          m.energy = Math.round(h.mp)
          m.triggers = Math.max(m.triggers || 0, ...Array.from(c.meters.values(), (v) => v.casts))
          m.pearls = g.pearls
          m.endGems = g.jewels.length
          if (game.room.cleared) {
            m.qualityDrops = game.room.items
              .filter((x) => x.item?.quality)
              .map((x) => [x.item.gem, x.item.quality])
            m.loot = g.jewels.filter((t) => !priorGems.has(t.id)).map((t) => [t.gem, t.quality])
          }
          m.minMp = Math.min(m.minMp ?? 999, h.mp)
        }
        m.kills = lab.count
        if (m.kills && !m.first) m.first = +t.toFixed(2)
        m.sec = +t.toFixed(2)
        m.drops = game.room.items.length
        return true
      }
    },
    [
      depth,
      hard,
      region,
      room,
      !!process.env.STRESS,
      !!process.env.BUILT,
      !!process.env.LEGACY,
      role,
      !!process.env.ZEN,
      !!process.env.LEGION,
      !!process.env.OATHS,
      !!process.env.RELAY,
      !!process.env.PROFILE23,
      Number(process.env.TRIAL ?? 7619),
    ],
  )
  if (process.env.OATHS && !process.env.CHARTS) {
    await p.evaluate(() => {
      lab.draw(0)
      lab.hud()
    })
    await p.waitForFunction(
      () => performance.getEntriesByType('resource').some((x) => x.name.endsWith('oathwear.json')),
      undefined,
      { timeout: 8000 },
    )
    await p.waitForTimeout(650)
  }
  if (process.env.STARTERS) return (await import('./starters.mjs')).adventure(p)
  if (process.env.PORTENTS) return (await import('./portent-play.mjs')).tour(p, out)
  if (process.env.FRONTIER) {
    return (await import('./frontier.mjs')).tour(p, out)
  }
  if (process.env.FARM) {
    const { journey } = await import('./journey.mjs')
    return await journey(p, out)
  }
  let measured = {}
  if (process.env.PAIRED) {
    await p.evaluate(() => {
      for (let i = 0; i < 480 && play(); i++);
    })
  } else if (process.env.SHOTS) {
    for (const n of [67, 100, 160, 235, 320]) {
      await p.evaluate((n) => {
        while (m.sec * 60 < n && play()) {}
        lab.draw(0)
        lab.hud()
      }, n)
      await p.screenshot({ path: out + '/wave' + n + '.png' })
    }
  }
  if (process.env.PAIRED) measured.steps = 480
  else if (process.env.MOVIE) {
    for (let j = 0; j < 160; j++) {
      const active = await p.evaluate(() => {
        for (let n = 0; n < 3; n++) if (!play()) return false
        lab.draw(0)
        lab.hud()
        return true
      })
      if (!active) break
      await p.screenshot({
        path: out + '/f' + String(j).padStart(4, '0') + '.jpg',
        type: 'jpeg',
        quality: 96,
      })
      if ([38, 57, 76, 98, 135].includes(j)) await p.screenshot({ path: out + '/wave' + j + '.png' })
    }
  } else if (visual) {
    const perf = await p.evaluate(async (film) => {
      const times = []
      let last = performance.now(),
        frame = 0
      while (frame < (film ? 1800 : 420)) {
        await new Promise(requestAnimationFrame)
        const t = performance.now()
        if (frame > 60) times.push(t - last)
        last = t
        let active = play()
        if (!active) break
        lab.draw(0)
        if (!(frame % 3)) lab.hud()
        frame++
      }
      return {
        ...(window.lightStats?.() ?? {}),
        frames: frame,
        fps: +((1000 * times.length) / times.reduce((a, b) => a + b, 0)).toFixed(1),
        p95: +times.sort((a, b) => a - b)[Math.floor(times.length * 0.95)]?.toFixed(1),
      }
    }, !!film)
    console.log('render', perf)
    await p.screenshot({ path: out + '/render.png' })
    measured = perf
  } else
    await p.evaluate(() => {
      while (play()) {}
    })
  const row = await p.evaluate(() => ({
    ...m,
    revenue: [game.gear.embers, ...game.gear.wallet].map((v, i) => v - m.initialFunds[i]),
    equipment: game.room.items.filter((d) => d.item.slot >= 0).map((d) => d.item.rarity),
    taken: Math.round(m.taken),
    kpm: Math.round((60 * m.kills) / m.sec),
    clear: game.room.cleared,
    alive: game.combat.hero.hp > 0,
  }))
  if (process.env.HEAP) {
    const dev = await p.context().newCDPSession(p)
    await dev.send('HeapProfiler.collectGarbage')
    measured.heap = await dev.send('Runtime.getHeapUsage')
  }
  Object.assign(row, measured)
  console.log(JSON.stringify(row))
  return row
}
try {
  const rows = []
  if (process.env.STARTERS) {
    for (let i = 0; i < 6; i++) rows.push(await run([1, false, -1, i]))
  } else if (process.env.THRONES) {
    for (const seed of [510, 1349, 7619, 40516]) {
      process.env.TRIAL = String(seed)
      for (let i = 0; i < 6; i++) rows.push(await run([4, true, -1, 8, i]))
    }
  } else if (process.env.TIMING) rows.push(await run([1, false, -1, 0], true))
  else if (process.env.GROWTH) {
    for (const d of [1, 2, 4]) for (const room of [0, 1, 8]) rows.push(await run([d, false, -1, room]))
  } else if (process.env.ROLES)
    for (let i = 0; i < 6; i++)
      for (const args of [
        [4, true, -1, 1, i],
        [3, false, 7, 1, i],
        ...(process.env.ZEN
          ? [
              [4, true, -1, 8, i],
              [3, false, 7, 8, i],
            ]
          : []),
      ])
        rows.push(await run(args))
  else if (process.env.VISUAL || film || process.env.SHOTS)
    rows.push(
      await run([4, true, Number(process.env.RIFT ?? -1), process.env.KING ? 8 : 1], !process.env.SHOTS),
    )
  else if (process.env.PERF)
    for (const [d, b, r] of [
      [1, false, -1],
      [2, false, -1],
      [3, false, -1],
      [4, false, -1],
      [4, true, -1],
      [3, false, 7],
    ])
      for (const room of [0, 8]) rows.push(await run([d, b, r, room], true))
  else
    for (const [d, b, r] of process.env.BUILT
      ? [
          [4, true, -1],
          [3, false, 7],
        ]
      : [
          [1, false, -1],
          [2, false, -1],
          [3, false, -1],
          [4, false, -1],
          [4, true, -1],
          [3, false, 7],
        ])
      for (const room of process.env.ORDINARY ? [0] : process.env.BUILT ? [1, 8] : [0, 1, 8])
        rows.push(await run([d, b, r, room]))
  writeFileSync(out + '/stats.json', JSON.stringify(rows, null, 2) + '\n')
  if (
    process.env.ZEN &&
    process.env.ROLES &&
    rows.some((r) => !r.alive || !r.clear || !r.damage || (r.room === 8 && r.pearls <= r.pearlsBefore))
  )
    throw Error('incomplete clear or reward')
} finally {
  await p.context().close()
  await browser.close()
}
