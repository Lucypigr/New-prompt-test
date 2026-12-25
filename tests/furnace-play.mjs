import { chromium } from 'playwright'
import { writeFileSync, readFileSync } from 'node:fs'
import assert from 'node:assert/strict'
const out = process.env.OUT || '/tmp/farm23'
const b = await chromium.launch({
  executablePath: process.env.CHROME_BIN || '/usr/bin/chromium',
  args: ['--no-sandbox'],
})
try {
  const p = await b.newPage({ viewport: { width: 844, height: 390 }, isMobile: true, hasTouch: true })
  const errors = []
  p.on('pageerror', (e) => errors.push(e.message))
  p.setDefaultTimeout(6000)
  await p.goto('http://127.0.0.1:5185/')
  await p.waitForSelector('#loading', { state: 'hidden' })
  await p.evaluate(
    (data) => {
      localStorage.clear()
      for (const [k, v] of Object.entries(data)) localStorage.setItem(k, v)
    },
    JSON.parse(readFileSync(out + '/save.json')),
  )
  await p.reload()
  await p.waitForSelector('#loading', { state: 'hidden' })
  await p.evaluate(async () => {
    const g = game.gear
    ;(await import('/src/audio.ts')).mute(true)
    // Isolate the order sequence from asynchronous sparks and sounds.
    let seed = 3092
    const random = Math.random
    document.addEventListener(
      'click',
      (e) => {
        if (e.target.id !== 'execute' || !document.querySelector('#abort')) return
        Math.random = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
      },
      true,
    )
    document.addEventListener('click', () => {
      Math.random = random
    })

    window.items23 = [
      g.bag.find((o) => o.slot === 5 && !o.rarity),
      g.bag.find((o) => o.sky === 'frozen'),
      g.bag.find((o) => o.sky === 'eclipse'),
      g.bag.find((o) => o.sky === 'cast'),
      g.bag.find((o) => o.seal && o.slot === 5),
    ]
    if (items23.some((v) => !v) || g.failed) throw Error('missing drops')
    window.log23 = () => ({
      gear: items23.map((o) => ({
        name: o.name,
        base: o.base,
        level: o.level,
        affixes: o.affixes,
        sky: o.sky,
        pin: o.pin,
        rarity: o.rarity,
        temper: o.temper,
        chant: o.chant,
        abyss: o.abyss,
      })),
      stock: g.wallet,
      embers: g.embers,
    })
  })
  const tap = (s) => p.tap(s)
  const shot = (s) => p.screenshot({ path: out + '/' + s + '.png' })
  const open = async () => {
    await tap('#fate')
    await tap('#options button:nth-child(7)')
    await tap('#deepMode')
  }
  const close = async () => {
    await tap('#shutBench')
    await p.waitForSelector('#bench', { state: 'detached' })
  }
  const pick = async (i) => {
    const j = await p.evaluate(
      async (i) => (await import('/src/engrave.ts')).materials(game.gear).indexOf(items23[i]),
      i,
    )
    await tap('[data-target="' + j + '"]')
  }
  const log = [await p.evaluate(() => log23())]
  async function step(n, label, q) {
    await p.selectOption('.schools select', String(n))
    if (q) await p.locator('[data-plan]').filter({ hasText: q }).first().tap()
    const row = await p.innerText('#bench .plans [aria-pressed=true]')
    console.log(label, row, await p.innerText('#bench footer'))
    assert(!(await p.isDisabled('#execute')), label)
    await tap('#execute')
    await shot(label)
    if (n === 6 || n === 8) await tap('#accept')
    await tap('#execute')
    assert.match(await p.innerText('#bench .preview'), /完成/)
    log.push({ label, row, ...(await p.evaluate(() => log23())) })
    await shot(label + '-done')
  }
  await open()
  await pick(0)
  await step(6, 'union', /連擊/)
  await step(1, 'focus', /元素/)
  await close()
  assert(
    await p.evaluate(() => {
      const prev = Math.random
      Math.random = () => 0.429
      try {
        return game.gear.forge(items23[0], 9)
      } finally {
        Math.random = prev
      }
    }),
  )
  await open()
  await pick(0)
  await step(0, 'polish')
  await step(7, 'chant', /燈語/)
  await step(8, 'risk')
  await pick(1)
  await step(2, 'guard', /保護前/)
  await step(4, 'hone')
  await pick(2)
  await step(1, 'orbit')
  await step(7, 'spirit', /燈語/)
  await pick(3)
  await step(3, 'preserve')
  await step(5, 'tier')
  await pick(4)
  await step(8, 'legend')
  await close()
  const ids = await p.evaluate(() => {
    const g = game.gear
    for (const [j, k] of [
      [0, 7],
      [2, 6],
      [4, 5],
    ])
      if (!g.equip(items23[j], k)) throw Error('equip ' + k)
    g.verify()
    g.save()
    return items23.map((x) => x.id)
  })
  await p.reload()
  await p.waitForSelector('#loading', { state: 'hidden' })
  const info = await p.evaluate((ids) => {
    const g = game.gear
    g.verify()
    return {
      read: ids.map((id) => g.all().find((o) => o.id === id)?.name),
      worn: [7, 6, 5].map((i) => g.equipped[i].id),
      failed: g.failed,
    }
  }, ids)
  assert.deepEqual(info.worn, [ids[0], ids[2], ids[4]])
  assert.deepEqual(
    info.read,
    log.at(-1).gear.map((x) => x.name),
  )
  assert(!info.failed)
  writeFileSync(out + '/finished.json', JSON.stringify(await p.evaluate(() => ({ ...localStorage }))))
  writeFileSync(out + '/orders.json', JSON.stringify({ log, read: info.read }, null, 2))
  console.log(info.read)
  assert.deepEqual(errors, [])
} finally {
  await b.close()
}
