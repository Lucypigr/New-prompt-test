import { chromium } from 'playwright'
import { mkdirSync, writeFileSync } from 'node:fs'
import assert from 'node:assert/strict'
const out = process.env.OUT || '/tmp/skyplay'
mkdirSync(out, { recursive: true })
const browser = await chromium.launch({
  executablePath: process.env.CHROME_BIN || '/usr/bin/chromium',
  args: ['--no-sandbox'],
})
const rows = []
try {
  for (const name of ['fire', 'pack', 'dual', 'crown', 'pin'])
    for (const special of [false, true]) {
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
        async ([name, special]) => {
          const { gear: g, combat: c } = game
          const { generate, gem } = await import('/src/items.ts')
          ;(await import('/src/audio.ts')).mute(true)
          let seed = 412
          Math.random = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
          g.level = 32
          g.depth = 6
          g.atCamp = true
          g.wallet.fill(20)
          const summon = ['pack', 'crown'].includes(name)
          if (summon) {
            const stone = gem(6)
            g.equipped[0].sockets = [{ type: '主', group: 0, gem: stone }]
            g.keys[0] = stone.id
            g.refresh()
          }
          const put = (it, pos) => {
            if (!g.take(it) || !g.equip(it, pos)) throw Error('equip ' + it.name)
          }
          if (name === 'dual') put(generate(6, 1, 0, [], { base: '幽棘匕首', level: 32, rarity: 0 }), 8)
          const [slot, orbit, plain] = {
            fire: [5, '饑焰', '赤燼'],
            pack: [6, '獵群', '引魂'],
            dual: [3, '交鋒', '鬥技'],
            crown: [1],
            pin: [5],
          }[name]
          let it
          const find = (f) => {
            for (let i = 0; i < 30000; i++) {
              const o = f()
              if (o) return o
            }
            throw Error('roll ' + name)
          }
          if (name === 'crown')
            it = generate(6, 1, 1, [], {
              base: '沉鐘盔',
              level: 32,
              rarity: 2,
              sky: special ? 'cast' : undefined,
            })
          else if (name === 'pin') {
            it = find(() => {
              const x = generate(6, 1, 5, [], { sky: 'frozen', rarity: 1, level: 32 })
              return x.affixes[0].name === '赤燼' && x
            })
            if (!g.take(it) || (special && !g.forge(it, 9)) || !g.equip(it, slot)) throw Error('pin')
          } else {
            const roll = (sky, label, base) =>
              find(() => {
                const x = generate(6, 1, slot, [], { base, sky, rarity: 1, level: 32 })
                return x.affixes.length === 1 && x.affixes[0].name === label && x.affixes[0].tier === 1 && x
              })
            const target = roll('eclipse', orbit)
            it = special ? target : roll(undefined, plain, target.base)
          }
          if (name !== 'pin') put(it, slot)
          g.verify()
          seed = 9450
          lab.begin()
          const m = {
            name,
            special,
            seed: game.seed,
            base: it.base,
            sky: it.sky,
            lines: it.affixes.map((a) => [a.name, a.tier, a.value]),
            hp: g.stats.hp,
            skill: g.builds[0].skill,
            command: g.stats.command,
            duet: g.stats.duet,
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
        [name, special],
      )
      const label = name + Number(special)
      await p.evaluate(() => fight(200))
      await p.screenshot({ path: out + '/' + label + '.png' })
      const row = await p.evaluate(() => fight(220))
      console.log(label, JSON.stringify(row))
      rows.push(row)
      if (row.loot.length && name === 'fire' && special) {
        await p.screenshot({ path: out + '/loot.png' })
        const after = await p.evaluate(() => fight(300, true))
        row.picked = after.picked
        assert(row.picked.includes(row.loot[0]))
        await p.screenshot({ path: out + '/picked.png' })
      }
      await p.close()
    }
  writeFileSync(out + '/runs.json', JSON.stringify(rows, null, 2))
  assert(rows.every((x) => x.damage > 0 && x.steps === 420 && x.seed === rows[0].seed))
  for (let i = 0; i < rows.length; i += 2) assert.equal(rows[i].base, rows[i + 1].base)
  assert(rows[3].attacks > rows[2].attacks)
  assert(rows[5].damage > rows[4].damage)
  assert.deepEqual(rows[6].lines, rows[7].lines)
  assert.deepEqual(rows[8].lines[0], rows[9].lines[0])
  assert(rows.some((x) => x.picked.length))
} finally {
  await browser.close()
}
