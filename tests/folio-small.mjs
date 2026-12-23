import { chromium } from 'playwright'
import assert from 'node:assert/strict'
const b = await chromium.launch({
  executablePath: process.env.CHROME_BIN || '/usr/bin/chromium',
  args: ['--no-sandbox'],
})
try {
  const p = await b.newPage({ viewport: { width: 568, height: 320 }, hasTouch: true, isMobile: true })
  p.setDefaultTimeout(5000)
  await p.goto('http://127.0.0.1:5185')
  await p.waitForSelector('#loading', { state: 'hidden' })
  await p.evaluate(async () => {
    const { gem } = await import('/src/items.ts')
    const g = game.gear,
      item = g.equipped[2]
    item.sockets = [0, 8, 9, 10, 13, 19].map((id, i) => ({ type: i ? '輔' : '主', group: 0, gem: gem(id) }))
    g.refresh()
  })
  const tap = (k) => p.tap('[data-cmd="' + k + '"]')
  await p.tap('#gems')
  await tap('slot:2')
  const capture = async (name) => {
    await p.waitForTimeout(690)
    await p.screenshot({ path: 'docs/folio/' + name + '.png' })
  }
  await capture('six')
  const dims = await p
    .locator('.grow .chain button')
    .evaluateAll((btns) =>
      btns.map((b) => [b.clientWidth, b.firstChild.clientWidth, b.getBoundingClientRect().right]),
    )
  console.log(dims)
  assert.equal(dims.length, 6)
  const visible = await p.locator('.grow').boundingBox()
  assert.ok(dims.every(([w, _, right]) => w >= 24 && right <= visible.x + visible.width && right - w >= visible.x))
  for (let i = 0; i < 6; i++) {
    await tap('socket:' + i)
    assert.equal(await p.locator('.grow .chain button.glit').getAttribute('data-cmd'), 'socket:' + i)
  }
  await tap('category:book')
  await p.fill('.finder input', '雙生')
  await tap('study:203')
  await capture('twins')
  await tap('mode:0')
  await capture('single')
  await p.fill('.finder input', '雷鳴')
  await tap('study:121')
  await capture('ray')
  await p.fill('.finder input', '鏡面')
  await tap('study:221')
  await capture('mirror')
} finally {
  await b.close()
}
