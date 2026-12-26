// Check the release gallery against the shipped asset bundle.
import { chromium } from 'playwright'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
const b = await chromium.launch({
  executablePath: process.env.CHROME_BIN || '/usr/bin/chromium',
  args: ['--no-sandbox'],
})
try {
  const base = process.env.GAME_URL || 'http://127.0.0.1:5185/'
  const p = await b.newPage({ viewport: { width: 1140, height: 780 } })
  p.setDefaultTimeout(16000)
  const errors = []
  p.on('pageerror', (e) => errors.push(e.message))
  await p.goto(new URL('regalia.html', base).href)
  await p.waitForSelector('#looks b')
  await p.waitForFunction(() => document.querySelectorAll('main article i').length === 213)
  const icons = await p.evaluate(async () => {
    const roots = [
      './ancients.png',
      './treasury.png',
      './relics-v7.png',
      './oaths.png',
      './marks.png',
      './outfits.png',
      './echoes.webp',
    ]
    await Promise.all(
      roots.map((src) => {
        const im = new Image()
        im.src = src
        return im.decode()
      }),
    )
    return new Set([...document.querySelectorAll('main article i')].map((el) => el.style.background)).size
  })
  assert.equal(icons, 213)
  await p.addStyleTag({ content: 'nav{position:static}' })
  await p.locator('main').screenshot({ path: 'docs/regalia/legends.png' })
  for (const [i, count] of [213, 59, 174, 16].entries()) {
    await p.locator('nav button').nth(i).click()
    assert.equal(await p.locator('main i').count(), count)
  }
  for (const file of [
    'regalia.json',
    'regalia-wear.mp4',
    'regalia-combat.mp4',
    'mounted.webp',
    'mounted.json',
    'mounts.json',
    'fashion.json',
    'outfits.png',
    'echoes.webp',
    'marks.png',
    'ancients.png',
  ]) {
    const r = await p.request.get(new URL(file, base).href)
    assert.ok(r.ok(), file)
    assert.ok(readFileSync('public/' + file).equals(await r.body()), file)
  }
  assert.deepEqual(errors, [])
  console.log('213 legendary entries, four filters and 11 binary comparisons passed', base)
} finally {
  await b.close()
}
