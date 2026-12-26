// Deterministic comparisons on two local Vite servers. No debug API in the build.
import { chromium } from 'playwright'
import assert from 'node:assert/strict'
import { mkdirSync, writeFileSync } from 'node:fs'
const out = process.env.OUT || '../scratch/captures'
mkdirSync(out, { recursive: true })
const browser = await chromium.launch({
  executablePath: process.env.CHROME_BIN || '/usr/bin/chromium',
  args: ['--no-sandbox'],
})
const tall = !!process.env.TALL
const errors = []
async function open(port) {
  const page = await browser.newPage({
    viewport: tall ? { width: 390, height: 844 } : { width: 844, height: 390 },
    isMobile: true,
    hasTouch: true,
  })
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('response', (r) => {
    if (r.status() >= 400) console.log(port, r.url(), r.status())
  })
  await page.routeWebSocket('**/*', () => {})
  await page.addInitScript(() => {
    const raf = requestAnimationFrame.bind(window)
    window.requestAnimationFrame = (f) => (f.name === 'loop' ? 0 : raf(f))
    Object.defineProperty(window, 'AudioContext', { value: undefined })
  })
  await page.route('**/src/main.ts*', async (route) => {
    const response = await route.fetch()
    await route.fulfill({
      response,
      body:
        (await response.text()) +
        `
    window.inspectRoom={get kills(){return kills},
      get gear(){return gear},get combat(){return combat},render(){draw(0);hud()}, get hero(){return hero()},
      async launch(n){
        let r=150
        Math.random=()=>(r=(Math.imul(r,1664525)+1013904223)>>>0)/4294967296
        keys.clear();held.clear();dash=false
        const landmark=n>=10, town=landmark?n-10:n<4?n:0,role=landmark?town:n<4?n:n-4
        gear.initiate(role);identify(role);gear.depth=4;gear.village=town;gear.refresh()
        await village.prepare(town)
        base(true); clock=0
        if(landmark){
          hero().x=[791,805,746,796][town]
          hero().y=[372,528,192,525][town]
          if(!canWalk(town,hero().x,hero().y,6))throw Error('landmark')
        }else if(n>=4){region=9;await loadLand(9);start();enter(1,0)}
        display.frame(16,false)
        for(let j=0;j<(n>=4?55:8);j++)update(1/60)
        draw(0);hud()
        return [hero().x,hero().y,cameraX,cameraY,gear.origin,combat.enemies.length]
      },
      advance(f){
        if(camp){
          keys.clear()
          keys.add(f<50?'KeyA':'KeyD')
        }else{
          held.set(333,f%30<16?-1:0)
          if(f===43)dash=true
        }
        for(let j=0;j<3;j++)update(1/60)
        draw(0)
        return document.querySelector('#view').toDataURL('image/webp',.94).split(',')[1]
      }}`,
    })
  })
  await page.goto('http://127.0.0.1:' + port)
  await page.waitForFunction(() => window.inspectRoom && document.querySelector('#loading').hidden)
  return page
}
async function run() {
  const page = await open(5185)
  const shot = async (n) => page.screenshot({ path: out + '/' + n + '.png' })
  const png = (n, b) => writeFileSync(out + '/' + n + '.png', Buffer.from(b, 'base64'))
  const setup = async (p, n) =>
    p.evaluate(async (n) => {
      await inspectRoom.launch(n)
      const { frames, uniques, sample } = await import('/src/gmData.ts')
      const { artId } = await import('/src/items.ts')
      const g = inspectRoom.gear
      const spec = { level: 100, rarity: 0, roll: 'high' }
      window.kit = (i, slot) => {
        const u = uniques[i]
        return sample(u ? u.frame : frames[-i - 1], spec, u)
      }
      const all = [...frames.map((_, i) => kit(-i - 1)), ...uniques.map((_, i) => kit(i))]
      window.change = (which) => {
        const v = [
          [-1, -18, -25, -32, -39, -46, -53, -47, -3],
          [-2, -19, -26, -33, -40, -47, -54, -48, null],
          [45, 69, 93, 117, 141, 165, 189, 166, 47],
          [48, 73, 99, 122, 150, 168, 193, 173, 45],
          [],
        ][which]
        g.equipped = Array.from({ length: 9 }, (_, j) => (v[j] == null ? null : kit(v[j])))
        g.refresh()
        inspectRoom.hero.hp = g.stats.hp
        inspectRoom.hero.mp = g.stats.mp
        inspectRoom.hero.a = 1
        inspectRoom.render()
      }
      window.all = all
      return all.map(artId)
    }, n)
  if (process.env.SUMMIT) {
    const { inspect } = await import('./summit-play.mjs')
    await inspect(page, shot, out, tall)
    assert.deepEqual(errors, [])
    return
  }
  const ids = await setup(page, 0)
  assert.equal(new Set(ids).size, 272)
  const report = await page.evaluate(async (ids) => {
    const { Inventory } = await import('/src/inventory.ts')
    const { frames, sample } = await import('/src/gmData.ts')
    const { artId } = await import('/src/items.ts')
    const { Collection } = await import('/src/silk.ts')
    const rows = await fetch('regalia.json').then((r) => r.json())
    const map = await fetch('mounted.json').then((r) => r.json())
    if (ids.some((id, i) => id !== rows[i].id) || rows.some((r) => !map[r.id])) throw Error('mapping')
    const c = document.createElement('canvas')
    c.width = c.height = 96
    const ctx = c.getContext('2d', { willReadFrequently: true })
    const hash = (gear, look = -1, role = 0, pose = 0, d = 1, step = 0, off = false) => {
      ctx.clearRect(0, 0, 96, 96)
      ctx.drawImage(game.dressed(d, pose, step, gear, role, look, off), 0, 0)
      return ctx.getImageData(0, 0, 96, 96).data.reduce((a, n) => Math.imul(a ^ n, 16777619), 1)
    }
    const bare = Array(9).fill(null)
    const naked = hash(bare)
    for (const [i, r] of rows.slice(0, 446).entries()) {
      const it = all[i] ?? {
        ...all[frames.findIndex((f) => f.slot === r.slot && f.index === r.index)],
        legend: r.legend,
      }
      const gear = bare.slice()
      gear[r.slot] = it
      if (artId(it) !== r.id || hash(gear) === naked) throw Error('no change ' + i + ' ' + r.id)
    }
    for (let j = 0; j < 16; j++) {
      const mod =
        j < 3 ? { sky: ['eclipse', 'frozen', 'cast'][j] } : j < 12 ? { abyss: j - 3 } : { relic: j - 11 }
      if (hash([{ ...all[0], ...mod }]) === hash([all[0]])) throw Error('missing emblem ' + j)
    }
    const ms = []
    let framesDrawn = 0
    for (let role = 0; role < 6; role++) {
      const db = new Map()
      db.getItem = (k) => db.get(k) ?? null
      db.setItem = (k, v) => db.set(k, v)
      db.removeItem = (k) => db.delete(k)
      const g = new Inventory(db, 0, role)
      g.gain(180)
      for (const i of [0, 1, 2, 3, 4, 5, 6, 7, 8]) {
        const it = sample(
          frames.find(
            (f) => f.slot === (i === 8 ? 0 : i === 7 ? 5 : i) && f.index === (i === 8 ? 2 : i === 7 ? 1 : 0),
          ),
          { level: 1, rarity: 0, roll: 'high' },
        )
        const t = performance.now()
        if (!g.take(it) || !g.equip(it, i)) throw Error('equip ' + role + ' ' + i)
        game.dressed(1, 0, 0, g.equipped, role, -1)
        ms.push(performance.now() - t)
      }
      const copy = new Inventory(db)
      if (copy.failed || copy.equipped.some((it, i) => it?.id !== g.equipped[i].id))
        throw Error('reload ' + role)
      const sig = hash(g.equipped, -1, role)
      for (let j = 8; j >= 0; j--) {
        const item = g.equipped[j]
        if (j === 0) {
          const second = g.equipped[8]
          if (
            !g.remove(0) ||
            g.equipped[0] !== second ||
            !g.equip(item, 0) ||
            !g.equip(second, 8) ||
            sig !== hash(g.equipped, -1, role)
          )
            throw Error('promotion')
          continue
        }
        if (
          !g.remove(j) ||
          sig === hash(g.equipped, -1, role) ||
          !g.equip(item, j) ||
          sig !== hash(g.equipped, -1, role)
        )
          throw Error('restore ' + role + ' ' + j)
      }
      for (const i of [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19]) {
        if (hash(g.equipped, i, role) === sig || hash(g.equipped, -1, role) !== sig) throw Error('override')
      }
      for (let d = 0; d < 8; d++)
        for (let j = 0; j < 8; j++)
          for (let k = 0; k < 6; k++) {
            ctx.clearRect(0, 0, 96, 96)
            game.actor(
              ctx,
              -1,
              48,
              72,
              (d * Math.PI) / 4,
              k * 0.09,
              ['idle', 'run', 'wind', 'attack', 'dash', 'hurt', 'dead', 'cast'][j],
              [0.05, 0.15, 0.35, 0.57, 0.75, 0.9][k],
              false,
              g.equipped,
              j === 3 && role % 2 === 1,
            )
            if (!ctx.getImageData(0, 0, 96, 96).data.some(Boolean)) throw Error('empty frame')
            framesDrawn++
          }
      if (hash(g.equipped, -1, role, 3, 0, 2, true) === hash(g.equipped, -1, role, 3, 0, 2, false))
        throw Error('offhand')
    }
    const book = game.collection
    if (book.wear(9) || book.wear(1, true)) throw Error('locked')
    for (let i = 0; i < 16; i++) book.clear()
    for (let i = 0; i < 12; i++) if (!book.wear(i + 8) || !book.wear(i % 8, true)) throw Error('unlock')
    const copy = new Collection(localStorage)
    if (copy.worn !== 19 || copy.finish !== 3) throw Error('persistence')
    book.wear(-1)
    book.wear(-1, true)
    change(2)
    const cv = document.createElement('canvas')
    cv.width = 640
    cv.height = 320
    const c2 = cv.getContext('2d')
    c2.fillStyle = '#19192b'
    c2.fillRect(0, 0, 640, 320)
    for (let j = 0; j < 20; j++)
      for (let k = 0; k < 2; k++)
        c2.drawImage(
          game.dressed(k ? 1 : 2, k ? 3 : 0, k ? 2 : 0, inspectRoom.gear.equipped, 0, j),
          (j % 5) * 128 + k * 61 - 16,
          Math.floor(j / 5) * 80 - 8,
        )
    return { framesDrawn, ms: ms.sort((a, b) => a - b), sheet: cv.toDataURL().split(',')[1] }
  }, ids)
  png('outfits', report.sheet)
  delete report.sheet
  console.log(report.framesDrawn, report.ms[51])
  writeFileSync(out + '/swap.json', JSON.stringify(report))
  for (let i = 0; i < 5; i++) {
    await page.evaluate((i) => change(i), i)
    await shot('town' + i)
  }
  await page.evaluate(() => {
    change(2)
    inspectRoom.gear.onSilk()
  })
  for (const [i, width, height] of [
    [1, 844, 390],
    [2, 390, 844],
    [3, 568, 320],
    [4, 667, 320],
    [4, 390, 844],
  ]) {
    await page.setViewportSize({ width, height })
    await page.tap('[data-filter="' + i + '"]')
    if (i === 4) await page.tap('[data-place="7"]')
    if (i === 1 || i === 3) {
      await page.tap('#wear')
      await page.tap('#fx')
    }
    await page.waitForTimeout(240)
    await shot('salon' + i + '-' + width)
  }
  await page.tap('#silkBack')
  await page.reload()
  await page.waitForFunction(() => window.inspectRoom && document.querySelector('#loading').hidden)
  assert.deepEqual(
    await page.evaluate(() => [
      game.collection.worn,
      game.collection.finish,
      game.collection.intensity,
      game.collection.detail,
    ]),
    [8, 0, 2, 2],
  )
  if (process.env.FILM) {
    const old = await open(5194)
    await setup(old, 0)
    await old.evaluate(() => change(2))
    await old.screenshot({ path: out + '/before.png' })
    await old.close()
    await page.setViewportSize({ width: 844, height: 390 })
    for (let battle = process.env.BATTLE ? 1 : 0; battle < 2; battle++) {
      await setup(page, battle ? 4 : 0)
      await page.evaluate(async (battle) => {
        const b = game.collection
        b.wear(-1)
        if (battle) {
          b.wear(0, true)
          await (await import('/src/echoes.ts')).prepareEchoes().decode()
        }
        window.showcase = (f) => {
          const room = inspectRoom,
            c = room.combat,
            h = room.hero
          if (!battle) {
            if (f % 36 === 0) {
              const j = f / 36
              change([4, 0, 1, 2, 3, 2, 2, 2, 2, 2][j])
              b.wear([-1, -1, -1, -1, -1, 8, 9, 14, 17, -1][j])
            }
            return room.advance(f % 72 < 36 ? 60 : 10)
          }
          const phase = f % 36,
            index = Math.floor(f / 36)
          h.hp = room.gear.stats.hp
          h.mp = room.gear.stats.mp
          if (phase === 0) {
            b.wear(index, true)
            change(index % 2 ? 2 : 0)
            c.enemies.splice(0)
            for (let i = 0; i < 20; i++) {
              const a = i * 2.4
              c.spawn(
                [5, 2, 1][i % 3],
                h.x + Math.cos(a) * (75 + 22 * (i % 3)),
                h.y + Math.sin(a) * (38 + 15 * (i % 3)),
                1,
                i % 7 === 0,
              )
            }
          }
          if (phase === 12 || phase === 18) {
            const enemies = c.enemies.filter((e) => e.hp > 0).slice(0, phase === 12 ? 12 : 5)
            const start = room.kills
            for (const [i, e] of enemies.entries()) {
              e.hp = 1
              const z = { k: 0, s: [], d: 60, r: 1, e: 0, minion: i % 3 === 1 }
              c.hit(e, z, 0, false, i % 3 === 2)
              c.hit(e, z, 0, false, i % 3 === 2)
            }
            if (room.kills - start !== enemies.length) throw Error([room.kills - start, enemies.length])
          }
          return room.advance(f)
        }
      }, battle)
      for (let f = 0; f < (battle ? 288 : 360); f++) {
        const data = await page.evaluate((f) => showcase(f), f)
        writeFileSync(out + '/' + (battle ? 'combat' : 'wear') + f + '.webp', Buffer.from(data, 'base64'))
        if (battle && f % 36 === 22) await shot('combat' + f)
      }
      console.log('movie', battle)
    }
  }

  await page.goto('http://127.0.0.1:5185/regalia.html')
  await page.waitForSelector('#looks b')
  for (const [i, n] of [213, 59, 174, 16].entries()) {
    await page.locator('nav button').nth(i).click()
    assert.equal(await page.locator('main article').count(), n)
  }
  assert.equal(await page.locator('#looks b').count(), 20)
  assert.equal(await page.locator('#fx em').count(), 8)
  assert.deepEqual(errors, [])
}
try {
  await run()
} finally {
  console.log(errors)
  await browser.close()
}
