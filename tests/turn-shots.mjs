import { campaign } from './visit.mjs'
import { chromium } from 'playwright'
const b = await chromium.launch({ executablePath: '/usr/bin/chromium', args: ['--no-sandbox'] })
try {
  for (const w of process.argv.slice(2).map(Number)) {
    const h = { 390: 844, 320: 568, 375: 667, 430: 932, 844: 390, 768: 1024 }[w]
    const p = await b.newPage({ viewport: { width: w, height: h }, hasTouch: true, isMobile: true })
    p.setDefaultTimeout(4000)
    p.on('pageerror', (e) => console.error(e.message))
    await p.goto('http://127.0.0.1:5185/')
    await p.waitForSelector('#loading', { state: 'hidden' })
    const tap = (k) => p.tap('[data-cmd="' + k + '"]')
    const snap = async (name, t = 200) => {
      await p.waitForTimeout(t)
      await p.screenshot({ path: (process.env.OUT || 'docs/turn/') + w + '-' + name + '.png' })
    }
    await snap('hall')
    if (!(await p.locator('#rotate').isVisible())) {
      await p.tap('#bag')
      await snap('pack')
      await tap('slot:0')
      await snap('card')
      await tap('character')
      await snap('profile')
      await tap('gems')
      await snap('gems', 700)
      await tap('category:book')
      await tap('study:203')
      await snap('book', 760)
      await tap('close')
      await campaign(p)
      await snap('play', 950)
      await p.tap('#pause')
      await snap('pause')
    }
    await p.close()
  }
} finally {
  await b.close()
}
