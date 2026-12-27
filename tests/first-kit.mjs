import assert from 'node:assert/strict'
import { build } from 'esbuild'
import { prior } from './legacy.mjs'
const bundle = await build({
  stdin: {
    contents: ['stars', 'inventory', 'items', 'codex', 'combat', 'rifts']
      .map((x) => "export * from './src/" + x + "'")
      .join(';'),
    resolveDir: process.cwd(),
  },
  bundle: true,
  write: false,
  format: 'esm',
})
export const model = await import(
  'data:text/javascript;base64,' + Buffer.from(bundle.outputFiles[0].contents).toString('base64')
)
const { origins, slotKey, activeIds, supportIds, compatible, generate, rng, value, signed } = model
export async function checkKits(browser, url) {
  const p = await browser.newPage({ viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true })
  p.setDefaultTimeout(18000)
  const errors = []
  p.on('pageerror', (e) => errors.push(e.message))
  const ready = async () => {
    await p.waitForSelector('#loading', { state: 'hidden' })
    await p.waitForTimeout(300)
  }
  const saved = (slot) => p.evaluate((key) => JSON.parse(localStorage.getItem(key)), slotKey(slot))
  const read = async (i) => {
    const d = await saved(i + 1)
    const [skill, support] = origins[i]?.starter ?? [0, 11]
    assert.equal(d.origin, origins[i]?.id)
    const gems = d.equipped.flatMap((it) => it?.sockets.filter((s) => s.gem) ?? [])
    assert.equal(d.bag.length + d.reserve.length, 0)
    assert.equal(gems.length, 2)
    assert.equal(gems[0].group, gems[1].group)
    assert.deepEqual(d.equipped[0].sockets.slice(0, 2), gems)
    assert.deepEqual(
      gems.map((s) => s.gem.gem),
      [activeIds[skill], supportIds[support]],
    )
    assert(compatible(skill, support))
    assert.deepEqual(d.keys, [gems[0].gem.id, '', ''])
    return gems.map((s) => s.gem.id)
  }
  const navigate = async (selector) => {
    await Promise.all([p.waitForNavigation({ waitUntil: 'domcontentloaded' }), p.tap(selector)])
    await ready()
  }
  const roster = async () => {
    await p.tap('#starsButton')
    await p.tap('#roster')
  }
  await p.goto(url)
  await ready()
  const watcher = await read(-1)
  for (const [i, o] of origins.entries()) {
    await roster()
    await p.tap('[data-class="' + i + '"]')
    if (i === 0 && process.env.OUT) await p.screenshot({ path: process.env.OUT + '/kit-create.png' })
    await navigate('#newHero')
    const ids = await read(i)
    await p.reload()
    await ready()
    assert.deepEqual(await read(i), ids)
    assert.deepEqual(await read(-1), watcher)
    console.log(o.name, 'linked starter pair and Q only, reload OK')
  }
  await p.tap('#bag')
  await p.tap('[data-cmd="gems"]')
  assert.equal(await p.locator('.glist [data-place]').count(), 2)
  if (process.env.OUT) await p.screenshot({ path: process.env.OUT + '/kit-linked.png' })
  // Tap the visible tab directly. WebKit may suspend RAF stability checks during a canvas preview.
  const book = p.locator('[data-cmd="category:book"]')
  const bounds = await book.boundingBox()
  assert(bounds)
  await p.touchscreen.tap(bounds.x + bounds.width / 2, bounds.y + bounds.height / 2)
  await p.waitForSelector('[data-cmd^="study:"]', { state: 'attached' })
  assert.equal(await p.locator('[data-cmd^="study:"]').count(), 272)
  await p.reload()
  await ready()
  await read(5)
  await roster()
  await navigate('#astral [data-slot="0"]')
  await p.evaluate((raw) => localStorage.setItem('abyssfall.gear.v2', raw), prior)
  await p.reload()
  await ready()
  const before = await saved(0)
  await roster()
  await p.tap('#adopt')
  await navigate('#adopt')
  const after = await saved(0)
  assert(after.origin)
  for (const k of ['keys', 'bag', 'reserve', 'equipped']) assert.deepEqual(after[k], before[k])
  console.log('Old hero kept original gems and keys')
  const random = rng(824)
  const make = (rarity, n) => {
    for (let j = 0; j < 150; j++) {
      const it = generate(4, 1, 2, [], { level: 40, rarity, random })
      if (it.affixes.length === n) return it
    }
    throw Error('gear fixture')
  }
  const items = [make(2, 6), make(3, 3), make(1, 2), make(0, 0)]
  const sample = await saved(1)
  sample.bag = items.map((it, i) => ({ ...it, pos: 2 * i }))
  sample.level = 40
  await p.evaluate(
    ([k, s]) => {
      localStorage.setItem(k, JSON.stringify(s))
      localStorage.setItem('abyssfall.active.v1', '1')
    },
    [slotKey(1), sample],
  )
  await p.reload()
  await ready()
  const cmd = (s) => p.tap('[data-cmd="' + s + '"]')
  await p.tap('#bag')
  for (const [width, height] of [
    [844, 390],
    [390, 844],
    [568, 320],
    [320, 568],
    [667, 320],
  ]) {
    await p.setViewportSize({ width, height })
    await p.waitForTimeout(400)
    for (const [i, item] of items.entries()) {
      await cmd('item:' + i)
      const accessible = await p.locator('.float h3 button').evaluateAll((buttons) =>
        buttons.every((el) => {
          const r = el.getBoundingClientRect()
          return el.contains(document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2))
        }),
      )
      assert(accessible, 'detail controls obscured at ' + width)
      const order = await p.locator('.float .versus').evaluate((panel) => {
        const first = panel.querySelector('.modPair:not(.legend)')
        const last = [...panel.querySelectorAll('.modPair')].at(-1)
        const next = panel.querySelector('.vsSockets,.vsWarn,.metric')
        return (
          first.getBoundingClientRect().bottom <= panel.closest('.info').getBoundingClientRect().bottom &&
          last.getBoundingClientRect().bottom <= next.getBoundingClientRect().top
        )
      })
      assert(order, 'Affixes must be visible first at ' + width)
      assert(await p.locator('.float .metric:not(.legend)').first().isVisible())
      assert.equal(await p.locator('.float details').evaluate((el) => el.open), false)
      assert.equal(await p.locator('.float .info').evaluate((el) => el.scrollTop), 0)
      if (!i && process.env.OUT) await p.screenshot({ path: process.env.OUT + '/rolls-' + width + '.png' })
      await cmd('compare')
      assert(await p.locator('.float details').evaluate((el) => el.open))
      const lines = p.locator('.float .affix')
      assert.equal(await lines.count(), item.affixes.length)
      for (const [j, a] of item.affixes.entries()) {
        const t = await lines.nth(j).innerText()
        for (const part of [
          a.side + '綴',
          'T' + a.tier,
          a.name,
          signed(a.key, a.value),
          value(a.key, a.lo),
          value(a.key, a.hi),
        ])
          assert(t.includes(part), part)
      }
      if (i === 1) assert(await p.locator('.float .gold').count())
      const overflow = await p.locator('.float .info').evaluate((el) => el.scrollWidth - el.clientWidth)
      assert(overflow <= 0, JSON.stringify({ width, i, overflow }))
      assert.equal(await p.locator('.float details .affix').count(), item.affixes.length)
      await cmd('dismiss')
    }
    if (width === 667) {
      await cmd('item:0')
      await cmd('equip')
      assert.equal(await p.locator('.float.worn .affix').count(), 6)
      await cmd('help:item')
      await p.waitForSelector('#lexExit')
      await p.tap('#lexExit')
    }
    console.log(width, 'white, blue, six rolls, legendary and comparison OK')
  }
  assert.deepEqual(errors, [])
  await p.close()
}
