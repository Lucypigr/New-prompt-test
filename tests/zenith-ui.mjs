import { p, shot, tick, browser, guide, ready } from './clock.mjs'
import assert from 'node:assert/strict'
try {
  await p.evaluate(async () => {
    const { gem } = await import('/src/items.ts')
    const g = game.gear
    g.level = 30
    g.depth = 4
    g.embers = 550
    g.pearls = 64
    const original = g.jewels.find((x) => x.gem === 0)
    original.level = 20
    original.quality = 19
    g.take(gem(0))
    g.take(gem(8))
    g.save()
  })
  const pause = (ms) => p.waitForTimeout(process.env.REELS ? ms : 80)
  await tick()
  await guide(1)
  await p.tap('#cutStone')
  const pick = async (n) => p.locator('#lapis [data-pick]').filter({ hasText: n }).first().tap()
  const make = async (n) => p.tap('#lapis [data-make="' + n + '"]')
  await pick('Lv.20')
  await shot('craft')
  await pause(1600)
  await make(0)
  for (let i = 0; i < 5; i++) await make(1)
  await make(800)
  await shot('limit')
  await pause(1700)
  await pick('多重投射')
  await make(900)
  await shot('awaken')
  await pause(1300)
  await p.tap('#lapis [data-back]')
  await p.tap('#options button:last-child')
  await p.reload()
  await ready()
  assert(
    await p.evaluate(() => {
      const g = game.gear
      return (
        [800, 900].every((id) => g.jewels.some((x) => x.gem === id)) &&
        g.jewels.some((x) => x.gem === 0 && x.quality === 20 && x.level === 25) &&
        g.jewels.some((x) => x.gem === 0 && !x.quality && x.level === 1)
      )
    }),
  )
  await p.evaluate(async () => {
    const { gem } = await import('/src/items.ts')
    const g = game.gear
    const take = (id) => {
      let o = g.jewels.find((x) => x.gem === id)
      if (!o) return gem(id)
      for (let a of [g.bag, g.reserve]) if (a.includes(o)) a.splice(a.indexOf(o), 1)
      for (const it of g.all()) for (const s of it.sockets) if (s.gem === o) delete s.gem
      return o
    }
    if (!g.exchange(512)) throw Error('exchange')
    const links = [take(800), take(900), take(512)]
    const it = g.equipped[0]
    it.sockets = links.map((gem, i) => ({ type: ['主', '輔', '聖'][i], group: 0, gem }))
    g.keys = [links[0].id, '', '']
    g.refresh()
    g.verify()
    g.save()
  })
  await tick()
  await guide(3)
  await tick()
  await p.evaluate(() => {
    window.dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyQ' }))
  })
  for (let i = 0; i < 15; i++) {
    await tick(30)
    await pause(25)
  }
  await shot('volley')
  if (process.env.REELS)
    for (let i = 0; i < 65; i++) {
      await tick(30)
      await pause(25)
    }
  else await tick(780)
  assert(await p.evaluate(() => game.combat.dealt > 0 && game.combat.produced >= 5))
  await p.evaluate(() => window.dispatchEvent(new KeyboardEvent('keyup', { code: 'KeyQ' })))
  await p.tap('#bag')
  const tap = (k) => p.tap('[data-cmd="' + k + '"]')
  await tap('gems')
  await tap('category:book')
  const filter = async (name, count) => {
    await p.selectOption('[aria-label="圖鑑分類"]', name)
    assert.equal(await p.locator('[data-cmd^="study:"]:visible').count(), count)
  }
  await filter('變異', 40)
  await tap('study:800')
  await pause(640)
  await shot('book')
  await tap('mode:0')
  await pause(1550)
  await shot('before')
  await tap('mode:1')
  await pause(1700)
  if (process.env.REELS)
    for (const id of [801, 802, 804, 808, 810, 813, 814, 818, 823, 827, 832]) {
      await tap('study:' + id)
      await pause(2350)
    }
  await filter('覺醒', 20)
  await tap('study:900')
  await pause(800)
  await shot('variant')
  await filter('聖潔', 24)
  await tap('study:512')
  await pause(1510)
  await shot('holy')
  console.log('quality, ascension, copied branches, storage, platinum and volley passed')
} finally {
  await p.close()
  await browser.close()
}
