import { chromium } from 'playwright'
import { mkdirSync, writeFileSync } from 'node:fs'
import assert from 'node:assert/strict'
const out = process.env.OUT || '/tmp/light'
mkdirSync(out, { recursive: true })
const b = await chromium.launch({
  executablePath: process.env.CHROME_BIN || '/usr/bin/chromium',
  args: ['--no-sandbox'],
})
const p = await b.newPage({
  viewport: process.env.PC
    ? { width: 1366, height: 768 }
    : process.env.TALL
      ? { width: 390, height: 844 }
      : { width: 844, height: 390 },
  hasTouch: !process.env.PC,
  isMobile: !process.env.PC,
})
const errors = []
p.on('pageerror', (e) => {
  console.error(e)
  errors.push(e.message)
})
await p.routeWebSocket('**/*', () => {})
await p.route('**/src/main.ts*', async (route) => {
  const response = await route.fetch()
  await route.fulfill({
    response,
    body:
      (await response.text()) +
      '\nwindow.lab={village,train(){station(2)},run(d,r,n){dead=false;paused=false;depth=d;region=r;start();enter(n,-1)},draw,hud,update,enter,show(q){selectLight(q);draw(0);hud()},drive(i){held.set(555,i)}}',
  })
})
await p.addInitScript(() => {
  let seed = 7619
  Math.random = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
  const raf = window.requestAnimationFrame.bind(window)
  window.requestAnimationFrame = (f) => (f.name === 'loop' ? 0 : raf(f))
})
try {
  await p.goto(process.env.GAME_URL || 'http://127.0.0.1:5185')
  await p.waitForFunction(() => window.lab && window.game && document.querySelector('#loading').hidden)
  await p.evaluate(async () => {
    const url = performance.getEntriesByType('resource').find((e) => e.name.includes('/src/radiance.ts')).name
    lab.stats = (await import(url)).lightStats
  })
  if (process.env.SOAK) await endurance()
  else if (process.env.MOVIE) await film()
  else if (process.env.SWITCH) await interactive()
  else {
    const pair = async (name) => {
      await p.evaluate(() => {
        game.combat.shake = 0
      })
      for (let q of [0, 3]) {
        await p.evaluate((n) => lab.show(n), q)
        await p.screenshot({ path: out + '/' + name + '-' + q + '.png' })
      }
      console.log(name)
    }
    if (process.env.PC || process.env.TALL) {
      await p.evaluate(() => {
        game.gear.level = 32
        game.gear.refresh()
        lab.run(4, -1, 1)
        for (let i = 0; i < 90; i++) lab.update(1 / 60)
      })
      await pair(process.env.PC ? 'desktop' : 'portrait')
    } else {
      for (let n = 0; n < 4; n++) {
        await p.evaluate(async (i) => {
          await lab.village.prepare(i)
          game.gear.village = i
        }, n)
        await pair('town' + n)
      }
      for (let n = -4; n < 8; n++) {
        await p.evaluate((i) => {
          game.gear.level = 32
          game.gear.refresh()
          lab.run(i < 0 ? -i : 3, i < 0 ? -1 : i, 1)
          for (let j = 0; j < 93; j++) lab.update(1 / 60)
        }, n)
        await pair(n < 0 ? 'chapter' + -n : 'rift' + n)
        if (n === -1 || n === 7) {
          await p.evaluate(() => {
            lab.enter(8, -1)
            for (let j = 0; j < 106; j++) lab.update(1 / 60)
          })
          await pair('boss' + (n + 1))
        }
      }
    }
  }
  assert.deepEqual(errors, [])
} finally {
  await b.close()
}
async function endurance() {
  const dev = await p.context().newCDPSession(p)
  const report = []
  for (const q of [0, 3]) {
    if (q === 3) {
      await p.reload()
      await p.waitForFunction(() => window.game && document.querySelector('#loading').hidden)
      await p.evaluate(async () => {
        lab.stats = (
          await import(
            performance.getEntriesByType('resource').find((e) => e.name.includes('/src/radiance.ts')).name
          )
        ).lightStats
      })
    }
    const villages = await p.evaluate(async (q) => {
      lab.show(q)
      const times = []
      for (const i of [1, 2, 3, 0]) {
        const start = performance.now()
        await lab.village.prepare(i)
        lab.draw(0)
        document.querySelector('#view').getContext('2d').getImageData(0, 0, 1, 1)
        times.push(+(performance.now() - start).toFixed(2))
      }
      return times
    }, q)
    await p.evaluate((n) => {
      let seed = 7619
      Math.random = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
      game.gear.level = 32
      game.gear.refresh()
      lab.run(4, -1, 1)
      lab.show(n)
    }, q)
    const timings = await p.evaluate(async () => {
      const ms = []
      const flush = () => document.querySelector('#view').getContext('2d').getImageData(0, 0, 1, 1)
      for (let j = 0; j < 5; j++)
        for (let id of [0, 4, 7, 8, 3, 2, 5, 1]) {
          const t = performance.now()
          lab.enter(id, -1)
          lab.draw(0)
          flush()
          ms.push(+(performance.now() - t).toFixed(2))
          await new Promise(requestAnimationFrame)
        }
      return ms
    })
    const samples = []
    for (let block = 0; block < (process.env.SWAPS ? 0 : 10); block++) {
      const data = await p.evaluate(async (j) => {
        lab.run(4, j % 2 ? 7 : -1, 1)
        const times = []
        let last = performance.now()
        for (let n = 0; n < 600; n++) {
          await new Promise(requestAnimationFrame)
          const now = performance.now()
          if (n >= 60) times.push(now - last)
          last = now
          lab.drive(n % 180 < 60 ? 0 : n % 180 < 120 ? 1 : 2)
          lab.update(1 / 60)
          lab.draw(0)
          if (n % 3 === 0) lab.hud()
        }
        return {
          ...lab.stats(),
          damage: game.combat.dealt,
          shots: game.combat.shots.length,
          alive: game.combat.hero.hp > 0,
          fps: +((1000 * times.length) / times.reduce((s, v) => s + v, 0)).toFixed(1),
          p95: +times.sort((a, b) => a - b)[Math.floor(0.95 * times.length)].toFixed(2),
        }
      }, block)
      await dev.send('HeapProfiler.collectGarbage')
      const { usedSize, backingStorageSize } = await dev.send('Runtime.getHeapUsage')
      samples.push({ ...data, usedSize, backingStorageSize })
      console.log(q, block, JSON.stringify(samples.at(-1)))
    }
    report.push({ q, villages, timings, samples })
    writeFileSync(out + (process.env.SWAPS ? '/swaps.json' : '/soak.json'), JSON.stringify(report, null, 2))
  }
}
async function film() {
  const q = Number(process.env.MOVIE)
  await p.evaluate(async (n) => {
    lab.show(n)
    const { generate } = await import('/src/items.ts')
    const g = game.gear
    const orig = g.equipped.slice()
    g.level = 32
    const staff = generate(4, 2, 0, g.builds, { base: '迴聲法杖', level: 32 })
    const coat = generate(4, 2, 2, g.builds, { base: '祈禱板甲', level: 32 })
    window.dress = (i) => {
      g.equipped[0] = [orig[0], null, staff, orig[0]][i]
      g.equipped[1] = i === 1 ? null : orig[1]
      g.equipped[2] = i === 1 ? null : i === 2 ? coat : orig[2]
      g.refresh()
    }
    window.active = (id) => {
      g.builds[0] = { skill: id, supports: [] }
      lab.drive(0)
    }
  }, q)
  const save = async (j, name) => {
    await p.screenshot({ path: out + '/f' + String(j).padStart(4, '0') + '.jpg', type: 'jpeg', quality: 96 })
    if (name) await p.screenshot({ path: out + '/' + name + '.png' })
  }
  for (let j = 0; j < 320; j++) {
    const name = await p.evaluate((i) => {
      let label = ''
      if (i < 120) {
        if (i % 30 === 0) dress(i / 30)
        if (i % 30 === 16) label = 'outfit' + Math.floor(i / 30)
      } else {
        if (i === 120) lab.train()
        if ((i - 120) % 50 === 0) active([0, 1, 2, 4][(i - 120) / 50])
        if ([125, 181, 225, 279].includes(i)) label = 'spell' + Math.floor((i - 120) / 50)
      }
      for (let n = 0; n < 3; n++) lab.update(1 / 60)
      lab.draw(0)
      lab.hud()
      return label
    }, j)
    if (process.env.STILLS) {
      if (name) await p.screenshot({ path: out + '/' + name + '.png' })
    } else await save(j, name)
  }
}
async function interactive() {
  const open = async () => {
    await p.tap('#pause')
    await p.locator('#options button').filter({ hasText: '光影' }).tap()
  }
  for (const n of [0, 1, 2, 3, 4]) {
    await open()
    await p.locator('#options button').nth(n).tap()
    await p.locator('#options button').first().tap()
    await p.evaluate(() => lab.hud())
    const state = await p.evaluate(() => [
      localStorage.getItem('abyss.light.1'),
      document.documentElement.hasAttribute('data-radiance'),
    ])
    assert.deepEqual(state, [String(n), n !== 0])
  }
  await p.reload()
  await p.waitForFunction(() => window.game && document.querySelector('#loading').hidden)
  await open()
  assert.match(await p.locator('#options button').nth(4).innerText(), /◆ 自動/)
  console.log('lighting switch and reload passed')
}
