// Usage: run the Vite dev server and then node tests/gear.mjs [http://localhost:5173]
import { chromium } from 'playwright'
import assert from 'node:assert/strict'

const browser = await chromium.launch({
  executablePath: process.env.CHROME_BIN || '/usr/bin/chromium',
  args: ['--no-sandbox'],
})
try {
  const page = await browser.newPage({ viewport: { width: 844, height: 390 }, isMobile: true, hasTouch: true })
  const url = (process.argv[2] || 'http://localhost:5173') + '/gear-check.html'
  await page.route(url, (r) =>
    r.fulfill({
      contentType: 'text/html',
      body: `<!doctype html>
    <meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1,viewport-fit=cover">
    <script type=module>
      import '/src/main.css'
      import {Gear} from '/src/gear.ts'
      window.v=new Gear()
      v.open('gems')
    </script>`,
    }),
  )
  await page.goto(url)
  const tap = (cmd) => page.locator('[data-cmd="' + cmd + '"]').tap({ timeout: 3000 })
  await tap('socket:1')
  await tap('gem:1')
  await tap('link')
  assert.deepEqual(await page.evaluate(() => v.builds[0].supports), [1, 11])
  await tap('socket:0')
  await tap('gem:6')
  await tap('link')
  assert.deepEqual(await page.evaluate(() => v.builds[0]), { skill: 6, supports: [11] })
  await tap('socket:1')
  assert.equal(await page.locator('[data-cmd="gem:0"]').isEnabled(), false)
  await tap('clear')
  await tap('gem:9')
  await tap('link')
  assert.deepEqual(await page.evaluate(() => v.builds[0].supports), [9])
  await page.setViewportSize({ width: 667, height: 320 })
  assert.equal(
    await page.evaluate(() => {
      v.gain(18)
      for (let i = 0; i < 48; i++) if (!v.take(v.roll(4, i % 3))) throw Error('capacity')
      return v.take(v.roll(1, 0))
    }),
    false,
  )
  await tap('gear')
  await tap('item:47')
  const stats = await page.evaluate(() => v.stats)
  await tap('equip')
  assert.notDeepEqual(await page.evaluate(() => v.stats), stats)
  await tap('remove')
  assert.deepEqual(await page.evaluate(() => v.stats), stats)
  await tap('item:0')
  await tap('equip')
  await tap('item:0')
  await tap('drop')
  await tap('drop')
  await tap('close')
  await page.reload()
  await tap('gear')
  assert.deepEqual(
    await page.evaluate(() => [v.level, v.bag.length, v.equipped.filter(Boolean).length, v.builds[0]]),
    [2, 46, 1, { skill: 6, supports: [9] }],
  )
  console.log('Gem compatibility, swapping, equipment, capacity, level and reload passed')
} finally {
  await browser.close()
}
