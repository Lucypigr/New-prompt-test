import { writeFileSync } from 'node:fs'
import assert from 'node:assert/strict'
export async function tour(p, out) {
  const rows = []
  const seen = new Set()
  const errors = []
  p.on('pageerror', (e) => errors.push(e.message))
  const shot = async (key) => {
    await p.evaluate(() => paint())
    await p.screenshot({ path: out + '/' + key + '.png' })
  }
  const tap = async (n) => p.locator('#options button').nth(n).tap()
  const cmd = async (key) => p.tap('[data-sea="' + key + '"]')
  await p.evaluate(async () => {
    window.paint = () => {
      lab.display.frame(16, false)
      lab.draw(0)
      lab.hud()
    }
    window.evadeZones = true
    lab.base(true)
    const g = game.gear,
      a = g.atlas
    const { regions } = await import('/src/rifts.ts')
    const { issue } = await import('/src/charts.ts')
    window.Save = (await import('/src/inventory.ts')).Inventory
    g.depth = 5
    a.clears = 19
    a.next = 22
    a.best[0] = 19
    a.charts = []
    g.ledger[regions[0].id] = { wins: 19, ranks: [0, 0, 0, 0] }
    a.nodes = []
    for (let i = 0; i < 50; i++) issue(a, i % 10, i % 2 ? 20 : 15)
    g.save()
    if (new Save(localStorage, g.slot).failed) throw Error('invalid fixture')
  })
  for (let n = 0; n < 50 && seen.size < 5; n++) {
    const goal = [4, 0, 1, 2, 3].find((x) => !seen.has(x))
    await p.evaluate((goal) => {
      const g = game.gear
      const branch = [2, 0, 3, 1, 5][goal]
      g.atlas.nodes = [20, ...Array.from({ length: 5 }, (_, j) => 5 * branch + j)]
      g.save()
      lab.openRifts(true)
    }, goal)
    const chart = await p.evaluate(() => game.gear.atlas.charts[0])
    if (!n) {
      await cmd('tab:2')
      await cmd('route:5')
      await shot('tree')
      await cmd('tab:1')
    }
    await cmd('pick:' + chart.id)
    await cmd('launch')
    await cmd('launch')
    await p.waitForFunction(() => game.region >= 0 && !game.paused)
    const entry = await p.evaluate(() => {
      resetClock()
      while (play()) {}
      paint()
      return [game.room.cleared, game.combat.hero.hp, lab.rite?.id ?? -1, game.paused]
    })
    console.log(chart.id, entry)
    assert(entry[0])
    if (entry[3]) await tap(0)
    const id = entry[2]
    const row = { chart, id, goal }
    rows.push(row)
    if (id >= 0 && !seen.has(id)) {
      await shot('gate' + id)
      assert(
        await p.evaluate(
          () =>
            document.querySelector('#portent').getBoundingClientRect().top >=
            document.querySelector('#toast').getBoundingClientRect().bottom,
        ),
      )
      if (!seen.size) {
        await p.setViewportSize({ width: 390, height: 844 })
        await p.waitForTimeout(400)
        await shot('gate-tall')
        await p.setViewportSize({ width: 844, height: 390 })
        await p.waitForTimeout(400)
      }
      await p.tap('#portent')
      await shot('teach' + id)
      if (!seen.size) {
        for (const [width, height] of [
          [568, 320],
          [390, 844],
          [667, 320],
          [844, 390],
        ]) {
          await p.setViewportSize({ width, height })
          await p.waitForTimeout(360)
          await shot('panel' + width)
          assert(
            await p.evaluate(() =>
              Array.from(document.querySelectorAll('#options button')).every(
                (b) => b.getBoundingClientRect().bottom <= innerHeight,
              ),
            ),
          )
        }
        await p.locator('#options button').filter({ hasText: '略過' }).tap()
        await p.locator('#options button').filter({ hasText: '查看規則' }).tap()
        await tap(0)
      }
      const pre = await p.evaluate(() => [game.gear.embers, ...game.gear.wallet])
      await tap([0, 1, 1, 1, 0][id])
      if (id === 3) await tap(1)
      for (let j = 1; j <= 3; j++) {
        const result = await p.evaluate((sample) => {
          resetClock()
          const frames = [],
            ms = []
          let ticks = 0,
            max = 0
          let start = performance.now()
          while (play()) {
            max = Math.max(max, game.combat.enemies.length)
            if (++ticks % 4 && !sample) continue
            paint()
            ms.push(performance.now() - start)
            if (!sample && frames.length < 72)
              frames.push(document.querySelector('#view').toDataURL('image/jpeg', 0.9).split(',')[1])
            start = performance.now()
          }
          return {
            frames,
            max,
            ticks,
            hp: game.combat.hero.hp,
            stepsPerSample: sample ? 1 : 4,
            p95: ms.sort((a, b) => a - b)[Math.floor(0.95 * ms.length)],
            text: document.querySelector('#dialog p').textContent,
          }
        }, !!process.env.BENCH)
        const { frames, ...stats } = result
        console.log(id, j, stats)
        frames.forEach((f, k) =>
          writeFileSync(
            out + '/v' + id + '-' + j + '-' + String(k).padStart(3, '0') + '.jpg',
            Buffer.from(f, 'base64'),
          ),
        )
        ;(row.combat ??= []).push(stats)
        assert(stats.hp > 0 && stats.ticks < 7200)
        await shot('resolve' + id + '-' + j)
        await p.evaluate(() => (window.stale = document.querySelector('#options button')))
        await tap(id === 4 && j < 3 ? 1 : 0)
        if (await p.evaluate(() => lab.rite.done)) break
      }
      row.loot = await p.evaluate((pre) => {
        const g = game.gear
        const before = JSON.stringify([g.wallet, g.embers, game.room.items.length])
        stale.click()
        if (before !== JSON.stringify([g.wallet, g.embers, game.room.items.length])) throw Error('duplicate')
        const item = game.room.items.at(-1)?.item
        if (lab.rite.id !== 1 && item && !g.take(item)) throw Error('pickup')
        const saved = new Save(localStorage, g.slot)
        if (saved.failed || !game.room.cleared || !(saved.learned & (1 << lab.rite.id))) throw Error('reload')
        return {
          name: lab.rite.id === 1 ? null : item?.name,
          delta: [saved.embers, ...saved.wallet].map((v, i) => v - pre[i]),
          mask: saved.learned,
        }
      }, pre)
      assert(row.loot.delta.some((x) => x > 0))
      seen.add(id)
    }
    await p.evaluate(() => {
      lab.base(true)
      paint()
    })
    writeFileSync(out + '/rolls.json', JSON.stringify(rows, null, 2))
  }
  assert.equal(seen.size, 5)
  assert.deepEqual(errors, [])
  return rows
}
