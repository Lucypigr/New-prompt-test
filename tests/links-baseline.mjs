import { chromium } from 'playwright'
const b = await chromium.launch({ executablePath: '/usr/bin/chromium', args: ['--no-sandbox'] })
try {
  for (const [width, height] of [
    [390, 844],
    [844, 390],
    [568, 320],
    [320, 568],
  ]) {
    const p = await b.newPage({ viewport: { width, height }, hasTouch: true, isMobile: true })
    await p.goto('http://127.0.0.1:5185')
    await p.waitForSelector('#loading', { state: 'hidden' })
    for (const v of ['hall', 'gems']) {
      if (v === 'gems') await p.tap('#gems')
      await p.waitForTimeout(420)
      await p.screenshot({ path: 'docs/links/' + (process.env.PHASE || 'after') + '-' + v + width + '.png' })
    }
    await p.close()
  }
} finally {
  await b.close()
}
