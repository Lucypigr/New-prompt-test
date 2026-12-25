import assert from 'node:assert/strict'
import { p, browser, guide, tick, shot, ready } from './clock.mjs'
const report = {}
const mode = process.env.LOAD || 'full'
const session = await p.context().newCDPSession(p)
const memory = async () => {
  await session.send('HeapProfiler.collectGarbage')
  const { usedSize } = await session.send('Runtime.getHeapUsage')
  return +(usedSize / 1048576).toFixed(2)
}
try {
  if (mode === 'full') {
    await p.evaluate(async () => {
      const { grant, sample, frames } = await import('/src/gmData.ts')
      const { gem } = await import('/src/items.ts'),
        { gemIds } = await import('/src/codex.ts')
      const { address } = await import('/src/warehouse.ts')
      const g = game.gear,
        ring = frames.find((f) => f.slot === 5)
      grant(g, { currency: 10000 })
      for (let i = 4; i < 30; i++) if (!g.buyPage(i)) throw Error('expansion failed')
      for (let i = 0; i < 4320; i++) {
        const o =
          i % 2
            ? gem(gemIds[(i >> 1) % gemIds.length])
            : sample(ring, { level: 40, rarity: 2, roll: 'random' })
        o.pos = address(Math.floor(i / 144), i % 144)
        g.reserve.push(o)
      }
      g.verify()
      g.save()
      if (g.failed) throw Error('write failed')
    })
  }
  await p.reload()
  await ready()
  report.heapMiB = await memory()
  report.bytes = await p.evaluate(
    () =>
      new Blob(
        Object.keys(localStorage)
          .filter((k) => k === 'abyssfall.gear.v2' || k.startsWith('abyssfall.gear.v2.page.'))
          .map((k) => localStorage.getItem(k)),
      ).size,
  )
  if (mode === 'full') {
    assert.equal(await p.evaluate(() => game.gear.reserve.length), 4320)
    await guide(2)
    report.pageMs = await p.evaluate(() => {
      const times = []
      for (let i = 1; i <= 60; i++) {
        const s = performance.now(),
          select = document.querySelector('#whPage')
        select.value = String(i % 30)
        select.dispatchEvent(new Event('change', { bubbles: true }))
        if (document.querySelectorAll('#whGrid button').length !== 144) throw Error('visible count')
        document.querySelector('#whGrid').getBoundingClientRect()
        times.push(performance.now() - s)
      }
      return times.sort((a, b) => a - b).filter((_, i) => i === 30 || i === 57)
    })
    await p.selectOption('#whPage', '29')
    await shot('full')
    await p.tap('[data-op=quick]')
    await p.locator('#whGrid .relic').first().tap()
    await p.locator('#whBag .relic').first().tap()
    await p.fill('#whSearch', '戒')
    assert.equal(await p.locator('.results button').count(), 24)
    await shot('results')
    await p.tap('[data-op=close]')
    await p.waitForSelector('#stronghold', { state: 'detached' })
    await tick()
    await p.tap('#gems')
    const buttons = await p.locator('.glist button').count()
    assert.ok(buttons > 0 && buttons <= 66)
    await p.selectOption('.finder select', '倉庫')
    await p.tap('[data-cmd="gpage:1"]')
    await p.fill('.finder input', '火焰彈')
    assert.ok(await p.locator('.glist button').count())
    await p.tap('[data-cmd="close"]')
    await tick()
  }
  report.saveMs = await p.evaluate(() => {
    const t = []
    for (let i = 0; i < 100; i++) {
      const a = performance.now()
      game.gear.xp = i % 2
      game.gear.save()
      t.push(performance.now() - a)
    }
    return t.sort((a, b) => a - b).filter((_, i) => i === 50 || i === 95)
  })
  await p.keyboard.press('Enter')
  await tick(900)
  await p.evaluate(() => {
    const c = game.combat
    for (const [i, e] of c.enemies.entries())
      Object.assign(e, { x: c.hero.x + 24 + i * 5, y: c.hero.y, hp: 1e8, root: 999, wait: 999 })
  })
  await p.keyboard.down('q')
  await tick(600)
  report.frameMs = await p.evaluate(() => {
    const t = []
    for (let i = 0; i < 360; i++) {
      const a = performance.now()
      advance(1000 / 60)
      t.push(performance.now() - a)
    }
    return t.sort((a, b) => a - b).filter((_, i) => i === 180 || i === 342)
  })
  report.damage = await p.evaluate(() => game.combat.dealt)
  assert.ok(report.damage > 0)
  assert.ok(!(await p.evaluate(() => game.gear.failed)))
  console.log(JSON.stringify({ mode, ...report }))
} finally {
  await browser.close()
}
