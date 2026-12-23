import { chromium } from 'playwright'
import { createServer } from 'vite'
import assert from 'node:assert/strict'
const server = await createServer({ server: { port: 5913, host: '127.0.0.1', open: false } })
await server.listen()
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM || '/usr/bin/chromium',
  args: ['--no-sandbox'],
})
try {
  const page = await browser.newPage({ viewport: { width: 844, height: 390 }, isMobile: true, hasTouch: true })
  const errors = []
  page.on('pageerror', (e) => errors.push(String(e)))
  page.on('console', (m) => {
    if (m.text().includes('Sample unavailable')) errors.push(m.text())
  })
  await page.route('**/probe.html', (r) =>
    r.fulfill({
      contentType: 'text/html',
      body: '<button>Start</button><canvas width="480" height="270"></canvas>',
    }),
  )
  await page.goto(server.resolvedUrls.local[0] + 'probe.html')
  await page.evaluate(async () => {
    const count = (window.count = { samples: 0, peak: 0, images: 0 })
    const Base = window.AudioContext
    window.AudioContext = class extends Base {
      constructor() {
        super()
        window.ctx = this
        this.probe = this.createAnalyser()
        this.probe.connect(this.destination)
        const bytes = new Uint8Array(1024)
        setInterval(() => {
          this.probe.getByteTimeDomainData(bytes)
          count.peak = Math.max(count.peak, Math.max(...bytes) - 128)
        }, 25)
      }
      createDynamicsCompressor() {
        const c = super.createDynamicsCompressor()
        c.connect(this.probe)
        this.probe.disconnect()
        return c
      }
      async decodeAudioData(buffer) {
        const data = await super.decodeAudioData(buffer)
        if (data.duration > 0) count.samples++
        return data
      }
    }
    window.audio = await import('/src/audio.ts')
    const { actor, actorReady } = await import('/src/actors.ts')
    await actorReady
    const c = document.querySelector('canvas').getContext('2d', { willReadFrequently: true })
    for (let k = -1; k <= 7; k++) {
      for (const state of ['idle', 'run', 'attack', 'hurt', 'dead', 'wind', 'dash']) {
        c.clearRect(0, 0, 480, 270)
        actor(c, k, 240, 135, k, 1, state, 0.51, state === 'hurt')
        if (c.getImageData(176, 60, 128, 96).data.some((v) => v !== 0)) count.images++
      }
    }
    document.querySelector('button').onclick = audio.unlock
  })
  await page.locator('button').tap()
  await page.waitForFunction(() => count.samples === 5 && count.peak > 0, null, { timeout: 5500 })
  await page.evaluate(async () => {
    for (const key of 'slash fire ice bolt spin venom shake ghost beam hit crit hurt dash death roar warning loot chest portal level click'.split(
      ' ',
    )) {
      audio.sound(key)
      await new Promise((resolve) => setTimeout(resolve, 60))
    }
    audio.mute(true)
  })
  await page.waitForFunction(() => ctx.state === 'suspended')
  await page.evaluate(() => audio.mute(false))
  await page.waitForFunction(() => ctx.state === 'running')
  const stats = await page.evaluate(() => count)
  console.log(stats)
  assert.equal(stats.images, 63)
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
  await server.close()
}
