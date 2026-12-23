// Renders the same sprite indices and CSS used at runtime.
import { chromium } from 'playwright'
import { readFileSync } from 'node:fs'
import { createHash } from 'node:crypto'
import assert from 'node:assert/strict'
const manifest = JSON.parse(readFileSync('assets/armory/manifest.json'))
const checksum = (file) => createHash('sha256').update(readFileSync(file)).digest('hex')
assert.equal(checksum('public/armory-v3.webp'), manifest.sha256)
for (const [key, value] of Object.entries(manifest.sources))
  assert.equal(checksum('assets/armory/' + key + '.png'), value)
const browser = await chromium.launch({
  executablePath: process.env.CHROME_BIN || '/usr/bin/chromium',
  args: ['--no-sandbox'],
})
try {
  const p = await browser.newPage({ viewport: { width: 1220, height: 1400 } })
  await p.goto('http://localhost:5185/')
  await p.waitForSelector('#loading', { state: 'hidden' })
  const result = await p.evaluate(async () => {
    const { bases, nameOf } = await import('/src/items.ts')
    const { img, sheet } = await import('/src/art.ts')
    const atlas = new Image()
    atlas.src = sheet
    await atlas.decode()
    const c = document.createElement('canvas')
    c.width = c.height = 192
    const ctx = c.getContext('2d', { willReadFrequently: true })
    const errors = []
    for (let n = 0; n < 34; n++) {
      ctx.clearRect(0, 0, 192, 192)
      ctx.drawImage(atlas, (n % 6) * 192, Math.floor(n / 6) * 192, 192, 192, 0, 0, 192, 192)
      const data = ctx.getImageData(0, 0, 192, 192).data
      let count = 0
      for (let i = 3; i < data.length; i += 4)
        if (data[i] > 96) {
          const x = (i >> 2) % 192,
            y = Math.floor(i / 768)
          if (x < 4 || y < 4 || x > 187 || y > 187) errors.push(n)
          count++
        }
      if (count < 1600) errors.push(n)
    }
    const board = document.createElement('main')
    board.innerHTML =
      '<style>main{position:absolute;inset:0;z-index:10000;background:radial-gradient(ellipse at top,#243745,#07111c 70%);padding:38px 50px;color:#e8d7b1;font:20px Georgia,"Noto Serif TC",serif}main h1{letter-spacing:.28em;font:28px Georgia;text-align:center;color:#f6d698;margin:0}main h2{color:#8cd5d1;font-size:19px;letter-spacing:.2em;border-bottom:1px solid #75909455;padding-bottom:10px;margin:24px 0 8px}main section{display:grid;grid-template-columns:repeat(7,1fr);text-align:center;row-gap:15px}main .art{display:block;width:132px;height:132px;margin:0 auto 6px}</style><h1>A B Y S S F A L L　 /　聖堂藏品</h1>'
    const names = [...Array.from({ length: 20 }, (_, i) => nameOf(i)), ...bases.flat().map((b) => b.name)]
    for (const [title, start, end] of [
      ['裝備底材　14', 20, 34],
      ['主動寶石　08', 0, 8],
      ['輔助寶石　12', 8, 20],
    ]) {
      board.innerHTML +=
        '<h2>' +
        title +
        '</h2><section style="grid-template-columns:repeat(' +
        (start === 0 ? 8 : start === 8 ? 6 : 7) +
        ',1fr)">' +
        names
          .slice(start, end)
          .map((name, i) => '<div>' + img(i + start) + name + '</div>')
          .join('') +
        '</section>'
    }
    document.body.appendChild(board)
    return [
      atlas.width,
      atlas.height,
      names.length,
      errors,
      performance.getEntriesByType('resource').filter((e) => e.name.includes('armory-v3.webp')).length,
    ]
  })
  console.log(result)
  assert.deepEqual(result, [1152, 1152, 34, [], 1])
  await p.setViewportSize({ width: 1220, height: 1220 })
  await p.screenshot({ path: 'docs/armory/overview.png' })
} finally {
  await browser.close()
}
