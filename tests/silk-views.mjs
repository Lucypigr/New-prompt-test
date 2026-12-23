import { salon } from './visit.mjs'
import { chromium } from 'playwright'
import { writeFileSync } from 'node:fs'
import assert from 'node:assert/strict'
const browser = await chromium.launch({
  executablePath: process.env.CHROME_BIN || '/usr/bin/chromium',
  args: ['--no-sandbox'],
})
try {
  const p = await browser.newPage({ viewport: { width: 844, height: 390 }, isMobile: true, hasTouch: true })
  const errors = []
  p.setDefaultTimeout(6500)
  p.on('pageerror', (e) => errors.push(e.message))
  await p.routeWebSocket('**/*', () => {})
  await p.goto('http://127.0.0.1:5185/')
  const ready = () => p.waitForSelector('#loading', { state: 'hidden' }),
    shot = async (n) => {
      await p.waitForTimeout(270)
      await p.screenshot({ path: 'docs/silk/' + n + '.png' })
    }
  await ready()
  const stats = () =>
    p.evaluate(() => JSON.stringify([game.gear.stats, game.gear.equipped, game.gear.builds, game.gear.wallet]))
  const before = await stats()
  await salon(p)
  assert.ok(await p.locator('#wear').isDisabled())
  await shot('locked')
  await p.tap('#silkBack')
  const report = await p.evaluate(async () => {
    const { collection, dressed, actor, identify } = game
    const { suits } = await import('/src/silk.ts')
    const { outfit } = await import('/src/inventory.ts')
    const { facing } = await import('/src/weapons.ts')
    const { bases } = await import('/src/items.ts')
    const sheet = document.createElement('canvas')
    sheet.width = 8 * 84
    sheet.height = 6 * 68
    const g = sheet.getContext('2d')
    g.fillStyle = '#0a1220'
    g.fillRect(0, 0, sheet.width, sheet.height)
    const motions = document.createElement('canvas')
    motions.width = 8 * 96
    motions.height = 8 * 86
    const m = motions.getContext('2d')
    m.fillStyle = '#101725'
    m.fillRect(0, 0, motions.width, motions.height)
    let count = 0
    for (const [n, s] of suits.entries()) {
      collection.award(s.zone, 1, () => 0)
      if (!collection.wear(n)) throw Error('wear')
      for (let role = 0; role < 6; role++) {
        identify(role)
        const gear = outfit(role)
        for (let dir = 0; dir < 8; dir++) {
          const angle = (dir * Math.PI) / 4
          gear[0].base = bases[0][(n + dir + role) % 12].name
          if (role === n % 6) {
            const mode = ['idle', 'run', 'wind', 'attack', 'dash', 'hurt', 'dead', 'cast'][dir]
            actor(m, -1, dir * 96 + 48, n * 86 + 63, angle, 0.4, mode, 0.42, false, gear)
          }
          for (let action = 0; action < 8; action++)
            for (let f = 0; f < 6; f++) {
              const image = dressed(facing(angle), action, f, gear, role, n)
              if (!image.width) throw Error('frame')
              count++
            }
        }
        const angle = ([1, 2, 3, 0, 6, 7][role] * Math.PI) / 4
        actor(g, -1, n * 84 + 42, role * 68 + 60, angle, 0.5, 'idle', 0, false, gear)
      }
    }
    identify(game.gear.origin)
    collection.wear(-1)
    return { count, url: sheet.toDataURL(), motion: motions.toDataURL() }
  })
  assert.equal(report.count, 18432)
  writeFileSync('docs/silk/classes.png', Buffer.from(report.url.split(',')[1], 'base64'))
  writeFileSync('docs/silk/motion.png', Buffer.from(report.motion.split(',')[1], 'base64'))
  await salon(p)
  for (let j = 0; j < 8; j++) {
    await p.tap('[data-suit="' + j + '"]')
    await p.tap('#wear')
    assert.equal(await stats(), before)
    await shot('preview' + j)
  }
  await p.tap('#fx')
  await p.tap('#silkBack')
  await p.reload()
  await ready()
  assert.deepEqual(
    await p.evaluate(async () => {
      const { collection } = game
      return [collection.worn, collection.intensity]
    }),
    [7, 2],
  )
  assert.equal(await stats(), before)
  await shot('hall')
  await p.tap('#bag')
  await shot('paper')
  await p.tap('[data-cmd="close"]')
  await p.setViewportSize({ width: 320, height: 568 })
  await p.waitForTimeout(420)
  await salon(p)
  await shot('small')
  await p.tap('#wear')
  await p.tap('#silkBack')
  assert.equal(await stats(), before)
  assert.deepEqual(errors, [])
  console.log(
    report.count,
    'pose compositions, locked preview, shared collection, wear, reload, remove, stats passed',
  )
} finally {
  await browser.close()
}
