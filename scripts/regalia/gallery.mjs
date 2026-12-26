// Capture the same compositor as the game. Requires Vite on 5185.
import { chromium } from 'playwright'
import { writeFileSync } from 'node:fs'
const b = await chromium.launch({
  executablePath: process.env.CHROME_BIN || '/usr/bin/chromium',
  args: ['--no-sandbox'],
})
try {
  const p = await b.newPage()
  await p.goto('http://127.0.0.1:5185')
  await p.waitForFunction(() => window.game && document.querySelector('#loading').hidden)
  const [atlas, catalog] = await p.evaluate(async () => {
    const { outfits, finishes, threshold } = await import('/src/silk.ts')
    const cv = document.createElement('canvas')
    cv.width = 1280
    cv.height = 800
    const ctx = cv.getContext('2d')
    const hint = (n) => (n ? '通關 ' + n + ' 次' : '初始收藏')
    for (let j = 0; j < 20; j++)
      for (let k = 0; k < 5; k++) {
        const i = j * 5 + k
        ctx.drawImage(
          game.dressed([2, 1, 1, 0, 1][k], [0, 2, 3, 3, 1][k], [1, 1, 2, 4, 3][k], game.gear.equipped, 0, j),
          (i % 10) * 128 + 16,
          Math.floor(i / 10) * 80 - 11,
        )
      }
    return [
      cv.toDataURL().split(',')[1],
      {
        looks: outfits.map((o, i) => [o.name, i < 8 ? '秘境掉落' : hint(threshold(i))]),
        fx: finishes.map((o, i) => [o.name, hint(threshold(i, true))]),
      },
    ]
  })
  writeFileSync('public/outfits.png', Buffer.from(atlas, 'base64'))
  writeFileSync('public/fashion.json', JSON.stringify(catalog))
} finally {
  await b.close()
}
