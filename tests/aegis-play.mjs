import { chromium } from 'playwright'
import { mkdirSync, writeFileSync } from 'node:fs'
import assert from 'node:assert/strict'
const out = process.env.OUT || '/tmp/aegis'
mkdirSync(out, { recursive: true })
const browser = await chromium.launch({
  executablePath: process.env.CHROME_BIN || '/usr/bin/chromium',
  args: ['--no-sandbox'],
})
const rows = []
let seq = 0
const film = !!process.env.MOVIE
try {
  for (const [name, indices, recipes, width, height] of [
    ['plate', [0, 0, 6, 2], ['鑄鐵', '重鍛', '疊鋼', '疊鋼', '百鍛', '百鍛', '百鍛'], 844, 390],
    ['mist', [3, 3, 3, 3], ['掠風', '掠風', '掠風', '掠風', '無蹤', '無蹤', '無蹤'], 844, 390],
    ['shell', [5, 5, 5, 5], ['星幕', '星幕', '星幕', '星幕', '回潮', '瞬凝', '天穹'], 390, 844],
    ['mix', [0, 3, 6, 3], ['鏡鎧', '霧衣', '鏡鎧', '霧衣', '無蹤', '瞬凝', '天穹'], 1280, 720],
    ['dual', [0, 3, 6, 3], ['鏡鎧', '霧衣', '鏡鎧', '霧衣', '無蹤', '瞬凝', '天穹'], 844, 390],
  ]) {
    const p = await browser.newPage({
      viewport: film ? { width: 844, height: 390 } : { width, height },
      isMobile: width < 1000,
      hasTouch: width < 1000,
    })
    p.on('pageerror', (e) => {
      console.error(e)
      process.exitCode = 1
    })
    await p.routeWebSocket('**/*', () => {})
    await p.route('**/src/main.ts*', async (route) => {
      const response = await route.fetch()
      await route.fulfill({
        response,
        body:
          (await response.text()) +
          '\nwindow.lab={begin(){depth=4;hard=true;region=-1;start();enter(1,-1)},step(x,y){stickX=x;stickY=y;held.set(555,-1);update(1/60)},draw,hud,get kills(){return kills}}',
      })
    })
    await p.addInitScript(() => {
      const raf = requestAnimationFrame.bind(window)
      window.requestAnimationFrame = (f) => (f.name === 'loop' ? 0 : raf(f))
      localStorage.setItem('abyss.light.1', '3')
    })
    await p.goto(process.env.GAME_URL || 'http://127.0.0.1:5185')
    await p.waitForSelector('#loading', { state: 'hidden' })
    await p.waitForFunction(() => window.game && window.lab)
    const row = await p.evaluate(
      async ([name, indices, craft]) => {
        const { gear: g, combat: c } = game
        const { recipes, engrave, orderKey } = await import('/src/engrave.ts')
        const { baseIndex } = await import('/src/items.ts')
        const { evadeChance, rechargeDelay, rechargeSpeed } = await import('/src/combat.ts')
        ;(await import('/src/audio.ts')).mute(true)
        let seed = 256
        Math.random = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
        g.level = 32
        g.depth = 5
        g.embers = 100
        g.wallet.fill(25)
        g.atCamp = true
        const times = []
        for (const [index, pos] of [1, 2, 3, 4, 5, 6, 7, ...(name === 'dual' ? [8] : [])].entries()) {
          let it
          for (let j = 0; j < 5000; j++) {
            const o = g.roll(5, 0, false, true)
            if (
              o.rarity === 0 &&
              o.slot === (pos === 8 ? 0 : pos === 7 ? 5 : pos) &&
              baseIndex(o) === (indices[index] ?? (pos === 8 ? 2 : 0))
            ) {
              it = o
              break
            }
          }
          if (!it || !g.take(it)) throw Error('loot ' + pos)
          if (craft[index]) {
            const r = recipes.findLast((r) => r.name.startsWith(craft[index] + ' ·') && r.t.min <= it.level)
            const problem = engrave(g, it, r.id, orderKey(g, it, r.id))
            if (problem) throw Error(problem)
          }
          const t = performance.now()
          if (!g.equip(it, pos) || g.failed) throw Error('equip ' + pos)
          times.push(performance.now() - t)
        }
        g.verify()
        const s = g.stats
        const m = (window.m = {
          name,
          equipment: g.equipped.map((o) => o?.name),
          hp: s.hp,
          defense: s.defense,
          physical: +(100 * s.armor).toFixed(2),
          evasion: s.evasion,
          avoid: +(100 * evadeChance(s)).toFixed(2),
          shield: s.shield,
          delay: +rechargeDelay(s).toFixed(2),
          perSec: +rechargeSpeed(s).toFixed(2),
          times,
          absorbed: 0,
          evades: 0,
          broken: 0,
          lost: 0,
          off: 0,
          swings: 0,
        })
        const hurt = c.hurt.bind(c),
          cast = c.cast.bind(c)
        c.cast = (a, z) => {
          if (z.basic) {
            m.swings++
            if (z.basic === 'dagger') m.off++
          }
          return cast(a, z)
        }
        c.hurt = (...args) => {
          const h = c.hero.hp,
            b = c.shield,
            eligible = c.inv <= 0 && h > 0 && (!c.evadeGrace || args[3])
          hurt(...args)
          if (eligible) {
            if (c.inv <= 0) m.evades++
            m.absorbed += b - c.shield
            if (b && !c.shield) m.broken++
            m.lost += h - c.hero.hp
          }
        }
        seed = 7619
        lab.begin()
        window.fight = (steps) => {
          for (let i = 0; i < steps; i++) {
            const h = c.hero
            if (h.hp <= 0 || game.room.cleared || game.paused) break
            const dist = (e) => Math.hypot(e.x - h.x, e.y - h.y)
            const foe = c.enemies.filter((e) => e.hp > 0).sort((a, b) => dist(a) - dist(b))[0]
            const far = foe && dist(foe) > 25
            lab.step(far ? (foe.x - h.x) / dist(foe) : 0, far ? (foe.y - h.y) / dist(foe) : 0)
          }
          lab.draw(0)
          lab.hud()
          return { ...m, kills: lab.kills, life: c.hero.hp, remaining: c.shield, damage: c.dealt }
        }
        return m
      },
      [name, indices, recipes],
    )
    if (film || name === 'dual' || name === 'shell') {
      await p.evaluate(() => game.gear.open('gear'))
      await p.screenshot({ path: out + '/' + name + '-gear.png' })
      await p.evaluate(() => game.gear.open('character'))
      await p.screenshot({ path: out + '/' + name + '-stats.png' })
      if (film) {
        const screen = await p.screenshot({ type: 'jpeg', quality: 96 })
        for (let i = 0; i < 34; i++)
          writeFileSync(out + '/f' + String(seq++).padStart(4, '0') + '.jpg', screen)
      }
      await p.evaluate(() => game.gear.close())
    }
    let stats
    for (const frame of [90, 180, 270, 360, 450, 540, 630, 720]) {
      if (film && frame <= 360) {
        for (let i = 0; i < 30; i++) {
          stats = await p.evaluate(() => fight(3))
          await p.screenshot({
            path: out + '/f' + String(seq++).padStart(4, '0') + '.jpg',
            type: 'jpeg',
            quality: 96,
          })
        }
      } else stats = await p.evaluate(() => fight(90))
      if (frame <= 360) await p.screenshot({ path: out + '/' + name + frame + '.png' })
    }
    assert(stats.swings > 0 && stats.lost + stats.absorbed > 0)
    if (name === 'dual') assert(stats.off > 0)
    console.log(stats)
    rows.push(stats)
    writeFileSync(out + '/builds.json', JSON.stringify(rows, null, 2))
    await p.close()
  }
} finally {
  await browser.close()
}
