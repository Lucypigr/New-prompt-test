import { chromium } from 'playwright'
const b = await chromium.launch({ executablePath: '/usr/bin/chromium', args: ['--no-sandbox'] })
try {
  const page = await b.newPage({ viewport: { width: 960, height: 540 } })
  page.on('pageerror', console.error)
  await page.route('**/battle.html', (r) =>
    r.fulfill({
      contentType: 'text/html',
      body: `<body style="margin:0"><canvas width=480 height=270 style="width:960px;height:540px;image-rendering:pixelated"></canvas>`,
    }),
  )
  await page.goto((process.env.GAME_URL || 'http://127.0.0.1:5173') + '/battle.html')
  await page.evaluate(async () => {
    const { Combat } = await import('/src/combat.ts')
    const { scenery, dungeon, ready, walk, shadow } = await import('/src/world.ts')
    const { actor, actorReady } = await import('/src/actors.ts')
    await Promise.all([actorReady, ready])
    const c = document.querySelector('canvas').getContext('2d')
    c.imageSmoothingEnabled = false
    const R = dungeon(8)[2],
      C = new Combat(
        (x, y, r) => walk(R, x, y, r, true),
        () => {},
        () => {},
      )
    const st = {
      hp: 100,
      mp: 100,
      damage: 1,
      armor: 0,
      crit: 0.07,
      speed: 1,
      haste: 1,
      regen: 0,
      leech: 0,
      fire: 0,
      cold: 0,
      shock: 0,
      poison: 0,
      area: 1,
      projectiles: 0,
    }
    window.go = (k, t) => {
      C.reset(289, 188)
      C.hero.hp = C.hero.mp = 100
      for (let i = 0; i < 8; i++)
        C.spawn(i % 6, 327 + Math.cos(i * 0.785) * 104, 181 + Math.sin(i * 0.785) * 78, 1, i === 4)
      for (let i = 0; i < t; i++)
        C.update(1 / 60, { x: 0, y: 0, action: i === 10 ? 0 : -2, aim: NaN, dash: false }, st, [
          { skill: k, supports: k === 0 ? [0, 11] : k === 1 ? [4, 10] : [2, 7] },
        ])
      c.save()
      c.translate(-50, -31)
      scenery(c, R, t / 60, 1, true, false)
      C.draw(c, (kind, x, y, ...rest) => {
        shadow(c, x, y, 12)
        actor(c, kind, x, y, ...rest)
      })
      c.restore()
    }
  })
  for (const [k, t] of [
    [0, 23],
    [1, 23],
    [2, 19],
    [5, 91],
    [6, 39],
  ]) {
    await page.evaluate(([k, t]) => window.go(k, t), [k, t])
    await page.screenshot({ path: 'docs/evidence/isolated-effect' + k + '.png' })
  }
} finally {
  await b.close()
}
