// Renders the same sprite indices and CSS used at runtime.
import { chromium } from 'playwright'
import { readFileSync } from 'node:fs'
import { createHash } from 'node:crypto'
import assert from 'node:assert/strict'
const manifest = JSON.parse(readFileSync('scripts/pixel/manifest.json'))
const checksum = (file) => createHash('sha256').update(readFileSync(file)).digest('hex')
assert.equal(checksum('public/relics-v7.png'), manifest.sha256)
for (const [key, value] of Object.entries(manifest.sources)) assert.equal(checksum(key), value)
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
    c.width = c.height = 32
    const ctx = c.getContext('2d', { willReadFrequently: true })
    const errors = []
    const unique = new Set()
    const { activeIds, supportIds, gemIds, stoneArt, effectArt } = await import('/src/codex.ts')
    for (const n of [
      ...Array.from({ length: 37 }, (_, i) => (i < 30 ? 192 + 16 * Math.floor(i / 10) + (i % 10) : 240 + i - 30)),
      ...Array.from({ length: 60 }, (_, i) => i),
      ...gemIds.filter((i) => i >= 100).flatMap((n) => [stoneArt(n), effectArt(n)]),
    ]) {
      ctx.clearRect(0, 0, 32, 32)
      ctx.drawImage(atlas, (n % 16) * 32, Math.floor(n / 16) * 32, 32, 32, 0, 0, 32, 32)
      const data = ctx.getImageData(0, 0, 32, 32).data
      unique.add(data.join(','))
      if (data.some((v, i) => i % 4 === 3 && v !== 0 && v !== 255)) errors.push(n)
      let count = 0
      for (let i = 3; i < data.length; i += 4)
        if (data[i]) {
          const x = (i >> 2) % 32,
            y = Math.floor(i / 128)
          if (x < 1 || y < 1 || x > 30 || y > 30) errors.push(n)
          count++
        }
      if (count < 75) errors.push(n)
    }
    const board = document.createElement('main')
    board.innerHTML =
      '<style>main{position:absolute;top:0;left:0;right:0;z-index:10000;background:radial-gradient(ellipse at top,#213747,#07111c 75%);padding:36px 50px;color:#e8d7b1;font:19px Georgia,"Noto Serif TC",serif}main h1{letter-spacing:.25em;font:28px Georgia;text-align:center;color:#f6d698;margin:0}main h2{color:#8cd5d1;font-size:19px;letter-spacing:.15em;border-bottom:1px solid #75909455;padding-bottom:10px;margin:24px 0 14px}main section{display:grid;text-align:center;row-gap:16px}main .art{display:inline-block;width:64px;height:64px;margin:0 6px 6px}</style><h1>ABYSSFALL　 /　聖堂藏品</h1>'
    const names = [
      ...Array.from({ length: 20 }, (_, i) => nameOf(i)),
      ...bases.flatMap((group) => group.slice(0, 2)).map((b) => b.name),
    ]
    for (const [title, start, count, cols] of [
      ['裝備底材　14', 20, 14, 7],
      ['主動　30 組　／　左・晶石　右・施法', 0, 30, 5],
      ['輔助　40 組　／　左・晶石　右・效果', 8, 40, 5],
      ['行囊直向武器　／　基礎動作', 54, 6, 6],
    ]) {
      board.innerHTML +=
        '<h2>' +
        title +
        '</h2><section style="grid-template-columns:repeat(' +
        cols +
        ',1fr)">' +
        Array.from({ length: count }, (_, i) => {
          const id = start === 0 ? activeIds[i] : start === 8 ? supportIds[i] : start + i
          return (
            '<div>' +
            img(start < 20 ? stoneArt(id) : id) +
            (start < 20 ? img(effectArt(id)) : '') +
            '<br>' +
            (start < 20
              ? nameOf(id)
              : (names[id] ?? [names[20], names[21], '長劍', '閃避', '潮光彈', '直拳'][i])) +
            '</div>'
          )
        }).join('') +
        '</section>'
    }
    board.innerHTML +=
      '<h2>新兵器　／　裝備・行囊・普攻</h2><section style="grid-template-columns:repeat(5,1fr)">' +
      bases[0]
        .slice(2, 12)
        .map((b) => '<div>' + [0, 16, 32].map((i) => img(b.art + i)).join('') + '<br>' + b.name + '</div>')
        .join('') +
      '</section><h2>鍛造通貨</h2><section style="grid-template-columns:repeat(7,1fr)">' +
      (await import('/src/forge.ts')).seals
        .map(([n], i) => '<div>' + img(240 + i) + '<br>' + n + '</div>')
        .join('') +
      '</section>'
    document.body.appendChild(board)
    return [
      atlas.width,
      atlas.height,
      unique.size,
      errors,
      performance.getEntriesByType('resource').filter((e) => e.name.includes('relics-v7.png')).length,
      getComputedStyle(board.querySelector('.art')).imageRendering,
      board.offsetHeight,
    ]
  })
  const height = result.pop()
  console.log(result)
  assert.deepEqual(result, [512, 512, 197, [], 1, 'pixelated'])
  await p.setViewportSize({ width: 1220, height })
  await p.screenshot({ path: 'docs/armory7/overview.png' })
} finally {
  await browser.close()
}
