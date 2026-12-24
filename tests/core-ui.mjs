import { writeFileSync } from 'node:fs'
import { p, tick, browser, shot, ready, out } from './clock.mjs'
import assert from 'node:assert/strict'
try {
  await p.evaluate(() => {
    const g = game.gear
    g.adopt(3)
    g.level = 30
    g.save()
  })
  const open = async () => {
    await p.tap('#pause')
    await p.locator('#options button').nth(3).tap()
    await p.waitForSelector('#findStar')
  }
  await open()
  await shot('start')
  const client = await p.context().newCDPSession(p)
  const sky = p.locator('#astral .sky canvas')
  const v = await sky.boundingBox()
  const bitmap = () => sky.evaluate((c) => c.toDataURL())
  const gesture = async (type, dxs) =>
    client.send('Input.dispatchTouchEvent', {
      type,
      touchPoints: dxs.map((x, i) => ({ id: i + 1, x: v.x + v.width / 2 + x, y: v.y + v.height / 2 })),
    })
  for (const [a, b] of [
    [
      [-36, 36],
      [-79, 79],
    ],
    [[0], [67]],
  ]) {
    const old = await bitmap()
    await gesture('touchStart', a)
    await gesture('touchMove', b)
    await gesture('touchEnd', [])
    assert.notEqual(await bitmap(), old)
  }
  await shot('pinch')
  await p.tap('#homeStar')

  assert.equal(await p.locator('#coreNav button').count(), 5)
  await p.fill('#findStar', '逆轉星漏')
  await shot('relay')
  await p.tap('#invest')
  await p.tap('#leaveStars')
  await tick()
  await p.reload()
  await ready()
  assert(await p.evaluate(() => game.gear.talents.rules.includes('relay')))
  await open()
  await p.tap('[data-star="tide-c-0"]')
  await shot('prism')
  await p.tap('#invest')
  await p.tap('#allStars')
  await shot('map')
  await p.tap('#resetStars')
  await p.tap('#resetStars')
  assert(await p.evaluate(() => game.gear.path.length === 0))
  await p.tap('#homeStar')
  await p.tap('#minusStar')
  await shot('reset')
  await p.fill('#findStar', '萬魂出海')
  await shot('foreign')
  assert(await p.isDisabled('#invest'))
  await p.fill('#findStar', '百蟲宴')
  await shot('cross')
  await p.tap('#invest')
  assert(await p.evaluate(() => game.gear.talents.rules.includes('plague')))
  // Export a reference sheet using the exact in-game raster cache.
  const png = await p.evaluate(async () => {
    const { sigil } = await import('/src/sigils.ts'),
      { origins, stars } = await import('/src/stars.ts')
    const a = document.createElement('canvas')
    a.width = 1050
    a.height = 940
    const c = a.getContext('2d')
    c.imageSmoothingEnabled = false
    c.fillStyle = '#080e1a'
    c.fillRect(0, 0, a.width, a.height)
    c.fillStyle = '#ecd499'
    c.font = 'bold 24px serif'
    c.fillText('ABYSSFALL    /    三十核心星契', 35, 46)
    origins.forEach(({ name, color }, i) => {
      const y = 139 + i * 143
      c.fillStyle = '#101b2c'
      c.fillRect(24, y - 65, 1002, 133)
      c.fillStyle = color
      c.font = 'bold 23px serif'
      c.fillText(name, 46, y + 5)
      const nodes = [...stars.values()].filter((n) => n.rule && n.owner === i)
      nodes.forEach((n, j) => {
        const x = 251 + 167 * j
        c.fillStyle = '#070e18'
        c.strokeStyle = color
        c.lineWidth = 2
        c.beginPath()
        for (let k = 0; k < 8; k++)
          c.lineTo(x + 47 * Math.cos((k * Math.PI) / 4), y - 12 + 47 * Math.sin((k * Math.PI) / 4))
        c.closePath()
        c.fill()
        c.stroke()
        c.drawImage(sigil(n.rule, color), x - 36, y - 48, 72, 72)
        c.textAlign = 'center'
        c.font = '19px serif'
        c.fillStyle = '#ffe6bc'
        c.fillText(n.name, x, y + 57)
        c.textAlign = 'start'
      })
    })
    return a.toDataURL().split(',')[1]
  })
  writeFileSync(out + '/sigils.png', Buffer.from(png, 'base64'))
  console.log('search, private gate, cross-class allocation, reload and free respec OK')
} finally {
  await browser.close()
}
