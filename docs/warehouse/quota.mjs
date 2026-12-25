// Disposable Chromium profile only. Fill its localStorage to the actual origin limit.
import assert from 'node:assert/strict'
import { chromium } from 'playwright'
const browser = await chromium.launch({
  executablePath: process.env.CHROME_BIN || '/usr/bin/chromium',
  args: ['--no-sandbox'],
})
try {
  const p = await browser.newPage({ viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true })
  p.setDefaultTimeout(10000)
  const wait = async () => {
    await p.waitForSelector('#loading', { state: 'hidden' })
    await p.waitForTimeout(500)
  }
  await p.goto('http://127.0.0.1:5185/')
  await wait()
  await p.reload()
  await wait()
  const initial = await p.evaluate(async () => {
    const g = game.gear
    const { gem } = await import('/src/items.ts')
    const { address } = await import('/src/warehouse.ts')
    for (let i = 0; i < 200; i++)
      g.reserve.push({ ...gem(i % 8), pos: address(Math.floor(i / 144), i % 144) })
    g.verify()
    g.save()
    const inventory = () => JSON.stringify([g.bag, g.reserve, g.bank, g.carried, g.pages])
    window.original = inventory()
    window.same = () => inventory() === window.original
    const key = 'abyssfall.gear.v2'
    const old = localStorage.getItem(key)
    const pages = Object.keys(localStorage)
      .filter((k) => k.includes('.page.'))
      .sort()
    let quota = '',
      used = 0
    for (let size = 1048576; size > 0; size >>= 1) {
      for (let i = 0; i < 12; i++) {
        try {
          localStorage.setItem('fill' + used, 'a'.repeat(size))
          used += size
        } catch (e) {
          quota = e.name
          break
        }
      }
    }
    return { quota, used, old, pages, ids: g.reserve.map((o) => o.id).sort() }
  })
  assert.equal(initial.quota, 'QuotaExceededError')
  await p.tap('#fate')
  await p.tap('#options button:nth-child(2)')
  await p.locator('#whGrid .relic').first().tap()
  await p.tap('[data-op=move]')
  assert.match(await p.innerText('#stronghold output'), /存檔失敗/)
  await p.screenshot({ path: 'docs/warehouse/quota.png' })
  const outcome = await p.evaluate(() => ({
    same: same(),
    old: localStorage.getItem('abyssfall.gear.v2'),
    pages: Object.keys(localStorage)
      .filter((k) => k.includes('.page.'))
      .sort(),
  }))
  assert.equal(outcome.old, initial.old)
  assert.deepEqual(outcome.pages, initial.pages)
  assert.ok(outcome.same)
  await p.reload()
  await wait()
  assert.deepEqual(await p.evaluate(() => game.gear.reserve.map((o) => o.id).sort()), initial.ids)
  console.log(
    JSON.stringify({
      quota: initial.quota,
      filled: initial.used,
      initial: initial.ids.length,
      retained: initial.ids.length,
      unchangedKeys: true,
      inMemoryRollback: true,
    }),
  )
} finally {
  await browser.close()
}
