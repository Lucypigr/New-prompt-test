import { chromium } from 'playwright'
import { mkdirSync, writeFileSync } from 'node:fs'
import assert from 'node:assert/strict'
const out = process.env.OUT || '/tmp/oathplay'
mkdirSync(out, { recursive: true })
const browser = await chromium.launch({
  executablePath: process.env.CHROME_BIN || '/usr/bin/chromium',
  args: ['--no-sandbox'],
})
const rows = []
try {
  for (const [name, load, skill] of [
    ['flight', [0, 120], 0],
    ['dual', [22, 15, 90, 137, 143, 119], 3],
    ['swarm', [24, 59, 158, 133], 99],
    ['venom', [45, 79, 141, 135], 4],
    ['ward', [50, 46, 114, 167], 9],
  ]) {
    const p = await browser.newPage({
      viewport: { width: 844, height: 390 },
      isMobile: true,
      hasTouch: true,
    })
    await p.routeWebSocket('**/*', () => {})
    p.on('pageerror', (e) => {
      console.error(e)
      process.exitCode = 1
    })
    await p.route('**/src/main.ts*', async (r) => {
      const response = await r.fetch()
      await r.fulfill({
        response,
        body:
          (await response.text()) +
          '\nwindow.lab={begin(){depth=4;hard=true;region=-1;start();enter(1,-1)},step(x,y,key){stickX=x;stickY=y;held.set(555,key);update(1/60)},pick(){contextual();if(document.getElementById("use").textContent.includes("拾取"))use?.()},draw,hud,get kills(){return kills}}',
      })
    })
    await p.addInitScript(() => {
      const raf = requestAnimationFrame.bind(window)
      window.requestAnimationFrame = (f) => (f.name === 'loop' ? 0 : raf(f))
      localStorage.setItem('abyss.light.1', '3')
    })
    await p.goto(process.env.GAME_URL || 'http://127.0.0.1:5185')
    await p.waitForSelector('#loading', { state: 'hidden' })
    const meta = await p.evaluate(
      async ([name, load, skill]) => {
        const { gear: g, combat: c } = game
        const { generate, gem } = await import('/src/items.ts')
        ;(await import('/src/audio.ts')).mute(true)
        let seed = 412
        Math.random = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
        g.level = 32
        g.depth = 6
        g.atCamp = true
        g.wallet.fill(20)
        const summon = [6, 17, 47, 48, 49, 64, 66, 73, 99, 113].includes(skill)
        const { byId } = await import('/src/regalia.ts')
        const times = []
        for (const n of load) {
          const id = 'oath-' + n,
            def = byId.get(id)
          const it = generate(6, 2, def.slot, [], { seal: id, level: 32 })
          const place =
            def.slot === 5 && g.equipped[5] ? 7 : def.slot === 0 && g.equipped[0]?.seal ? 8 : def.slot
          const t = performance.now()
          if (!g.take(it) || !g.equip(it, place)) throw Error('equip ' + id)
          times.push(performance.now() - t)
        }
        const stone = gem((await import('/src/codex.ts')).activeIds[skill])
        const w = g.equipped[0]
        w.sockets[0].gem = stone
        for (const o of w.sockets.slice(1)) delete o.gem
        g.keys[0] = stone.id
        g.refresh()
        g.verify()
        seed = 9450
        lab.begin()
        const m = {
          name,
          load,
          skill,
          links: g.builds[0].supports,
          hp: g.stats.hp,
          seed: game.seed,
          times,
          peak: 0,
          attacks: 0,
          steps: 0,
        }
        window.fight = (n, pick = false) => {
          for (let j = 0; j < n; j++) {
            const h = c.hero
            if (h.hp <= 0 || game.paused || (!pick && game.room.cleared)) break
            const dist = (e) => Math.hypot(e.x - h.x, e.y - h.y)
            const loot = game.room.items.find((o) => o.item.sky)
            if (pick && !loot) break
            const e = pick ? loot : c.enemies.filter((e) => e.hp > 0).sort((a, b) => dist(a) - dist(b))[0]
            const far = e && dist(e) > (summon && !pick ? 115 : 25)
            const waits = new Map(c.ghosts.map((o) => [o, o.wait]))
            lab.step(
              far ? (e.x - h.x) / dist(e) : 0,
              far ? (e.y - h.y) / dist(e) : 0,
              name === 'dual' ? -1 : 0,
            )
            for (const o of c.ghosts) if (o.wait > (waits.get(o) ?? 0)) m.attacks++
            if (pick) lab.pick()
            m.steps++
            m.peak = Math.max(m.peak, c.ghosts.length)
          }
          lab.draw(0)
          lab.hud()
          return {
            ...m,
            kills: lab.kills,
            life: c.hero.hp,
            damage: c.dealt,
            loot: game.room.items.filter((o) => o.item.sky).map((o) => o.item.name),
            picked: g.bag.filter((x) => x.sky).map((x) => x.name),
          }
        }
        return m
      },
      [name, load, skill],
    )
    await p
      .waitForFunction(
        () =>
          !game.gear.equipped.slice(0, 5).some((o) => o?.seal) ||
          performance.getEntriesByType('resource').some((x) => x.name.includes('oathwear.png')),
        undefined,
        { timeout: 4000 },
      )
      .catch(() => {})
    await p.waitForTimeout(450)
    await p.evaluate(() => fight(120))
    await p.screenshot({ path: out + '/' + name + '.png' })
    const result = await p.evaluate(() => fight(300))
    console.log(JSON.stringify(result))
    rows.push(result)
    await p.close()
  }
  writeFileSync(out + '/runs.json', JSON.stringify(rows, null, 2))
  assert(rows.every((x) => x.damage > 0))
} finally {
  await browser.close()
}
