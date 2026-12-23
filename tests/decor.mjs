import { chromium } from 'playwright'
const b = await chromium.launch({
  executablePath: process.env.CHROMIUM || '/usr/bin/chromium',
  args: ['--no-sandbox'],
})
try {
  const page = await b.newPage({ viewport: { width: 1248, height: 1664 } })
  await page.route('**/decor-test.html', (r) =>
    r.fulfill({
      body: '<style>body{margin:0}</style><canvas width=1248 height=1664></canvas>',
      contentType: 'text/html',
    }),
  )
  await page.goto((process.env.URL || 'http://localhost:5185') + '/decor-test.html')
  await page.evaluate(async () => {
    const { decorate } = await import('/src/decor.ts')
    const { scenery, dungeon, ready } = await import('/src/world.ts')
    await ready
    const ctx = document.querySelector('canvas').getContext('2d')
    const rooms = dungeon(7788)
    ctx.imageSmoothingEnabled = false
    const integrated = scenery.toString().includes('decorate')
    for (let i = 0; i < 8; i++) {
      const id = [-1, 0, 1, 4, 5, 6, 7, 8][i]
      ctx.save()
      ctx.translate((i % 2) * 624, Math.floor(i / 2) * 416)
      const room = id === -1 ? { ...rooms[0], props: [] } : rooms[id]
      scenery(ctx, room, 2, 1, true, id === -1)
      if (!integrated) decorate(ctx, id, 1)
      ctx.restore()
    }
  })
  await page.screenshot({ path: 'docs/decor-preview.png' })
} finally {
  await b.close()
}
