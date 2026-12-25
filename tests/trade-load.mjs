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
            : sample(ring, { level: 8, rarity: 1, roll: 'random' })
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

    await guide(10)
    report.timesMs = await p.evaluate(() => {
      const measure = (fn) => {
        const t = performance.now()
        fn()
        document.querySelector('#tradeHall main').getBoundingClientRect()
        return +(performance.now() - t).toFixed(2)
      }
      const click = (k) => document.querySelector('[data-job="' + k + '"]').click()
      const all = measure(() => {
        const s = document.querySelector('#trSource')
        s.value = '1'
        s.dispatchEvent(new Event('change', { bubbles: true }))
      })
      const pages = []
      for (let i = 0; i < 30; i++) pages.push(measure(() => click('next')))
      pages.sort((a, b) => a - b)
      if (document.querySelectorAll('#trList button').length !== 24) throw Error('pagination')
      const select = measure(() => {
        click('bulk')
        click('next')
        click('bulk')
        click('next')
        click('bulk')
      })
      const review = measure(() => click('review'))
      if (document.querySelectorAll('#trReview .lot').length !== 60) throw Error('batch size')
      const save = measure(() => click('submit'))
      return { all, pages: [pages[15], pages[28]], select, review, save }
    })
    await p.reload()
    await ready()
    assert.equal(await p.evaluate(() => game.gear.reserve.length), 4260)
    console.log(JSON.stringify(report))
  }
} finally {
  await browser.close()
}
