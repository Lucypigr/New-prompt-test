import { p, browser } from './clock.mjs'
import { writeFileSync } from 'node:fs'
const url = await p.evaluate(async () => {
  const { gemIds, stoneArt, effectArt } = await import('/src/codex.ts')
  const { nameOf } = await import('/src/items.ts')
  const sheet = new Image()
  sheet.src = './zenith.png'
  await sheet.decode()
  let canvas = document.createElement('canvas')
  canvas.width = 1168
  canvas.height = 1486
  let c = canvas.getContext('2d')
  c.imageSmoothingEnabled = false
  c.fillStyle = '#080f19'
  c.fillRect(0, 0, 1168, 1232)
  for (let [i, id] of gemIds.slice(200).entries()) {
    let n = i,
      x = 16 + 284 * (n % 4),
      y = 50 + 74 * Math.floor(n / 4) + (i >= 40 ? 46 : 0) + (i >= 60 ? 46 : 0)
    if (!i || i === 40 || i === 60) {
      c.font = 'bold 22px sans-serif'
      c.fillStyle = '#dbbe86'
      c.fillText(i === 60 ? '聖潔   /   12' : i ? '覺醒   /   20' : '變異   /   40', 22, y - 13)
    }
    c.fillStyle = '#111f30'
    c.fillRect(x, y, 279, 69)
    let j = 0
    for (let a of [stoneArt(id), effectArt(id)]) {
      a %= 256
      c.drawImage(sheet, (a % 16) * 32, Math.floor(a / 16) * 32, 32, 32, x + 3 + 64 * j++, y + 2, 64, 64)
    }
    c.fillStyle = '#87bdcc'
    c.font = '14px monospace'
    c.fillText('#' + id, x + 141, y + 24)
    c.fillStyle = '#f4ebd9'
    c.font = 'bold 20px sans-serif'
    c.fillText(nameOf(id), x + 140, y + 51)
  }
  return canvas.toDataURL()
})
writeFileSync('docs/zenith/icons.png', Buffer.from(url.split(',')[1], 'base64'))
await browser.close()
