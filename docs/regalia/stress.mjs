import { chromium } from 'playwright'
import { mkdirSync, writeFileSync } from 'node:fs'
import assert from 'node:assert/strict'
const out = process.env.OUT || '/tmp/roadperf'
mkdirSync(out, { recursive: true })
const b = await chromium.launch({
  executablePath: process.env.CHROME_BIN || '/usr/bin/chromium',
  args: ['--no-sandbox'],
})
const quality = process.env.LOW ? 1 : 2
const kiln = !!process.env.KILN || !!process.env.DREAM
const zone = process.env.DREAM ? 29 : 9
const results = []
try {
  for (const [width, height] of process.env.SMALL
    ? [[568, 320]]
    : [
        [844, 390],
        [390, 844],
        [568, 320],
      ])
    for (const old of [true, false]) {
      if (width === 568 && old) continue
      const p = await b.newPage({ viewport: { width, height }, hasTouch: true, isMobile: true })
      const session = await p.context().newCDPSession(p)
      p.on('pageerror', (err) => console.error(err.message))
      await p.routeWebSocket('**/*', () => {})
      await p.route('**/src/main.ts*', async (route) => {
        const response = await route.fetch()
        await route.fulfill({
          response,
          body:
            (await response.text()) +
            `
     const rawStart=start;let entered=0,loadMs=0;start=function(){if(!entered)entered=performance.now();rawStart();if(!camp)loadMs=performance.now()-entered};window.lab={get time(){return clock},get loadMs(){return loadMs},station,prepare(){
       ${process.env.TRAVELLER ? 'gear.initiate(3);identify(3);' : ''}
       gear.level=40;gear.depth=depth=4;
       ${kiln || (old && !process.env.COMPARE_ROAD) ? '' : 'gear.wonStages=25;selected=25;'}
       gear.refresh()
     },async kiln(){
       entered=performance.now()
       await loadLand(${zone})
       region=${zone}
       let n=150
       Math.random=()=>(n=(Math.imul(n,1664525)+1013904223)>>>0)/4294967296
       start()
     },launch(){start()},get camp(){return camp},drive(i){held.set(333,i)}}
   `,
        })
      })
      await p.addInitScript(() => {
        let n = 33
        Math.random = () => (n = (Math.imul(n, 1664525) + 1013904223) >>> 0) / 4294967296
      })
      const boot = Date.now()
      await p.goto(
        old
          ? process.env.OLD_URL || 'http://127.0.0.1:5194'
          : process.env.GAME_URL || 'http://127.0.0.1:5185',
      )
      await p.waitForFunction(() => window.lab && window.game && document.querySelector('#loading').hidden)
      const bootMs = Date.now() - boot
      await p.evaluate(() => lab.prepare())
      if (kiln) await p.evaluate(() => lab.kiln())
      else if (!old || process.env.COMPARE_ROAD) {
        await p.evaluate(() => lab.station(4))
        await p.tap('[data-stage="25"]')
        await p.screenshot({ path: out + '/map' + width + '.png' })
        await p.tap('#enter')
      } else await p.evaluate(() => lab.launch())
      await p.waitForFunction(() => !lab.camp)
      const rooms = await p.evaluate(() => game.rooms.length)
      if (kiln) assert.ok(rooms >= 10 && rooms <= 16)
      else assert.equal(rooms, old && !process.env.COMPARE_ROAD ? 9 : 20)
      if (width === 568) {
        await p.close()
        continue
      }
      const load = await p.evaluate(
        async ({ kiln, zone, quality }) => {
          const urls = performance
            .getEntriesByType('resource')
            .filter((e) =>
              e.name.includes(
                kiln ? (zone === 29 ? '/lands/rift.webp' : '/lands/kiln.webp') : '/campaign/moon.webp',
              ),
            )
          const g = game.gear,
            c = game.combat
          g.builds = [
            { skill: 6, supports: [15, 72] },
            { skill: 16, supports: [70, 0, 1, 9] },
            { skill: 2, supports: [42, 2], id: 'storm' },
          ]
          g.circuits = [g.builds[2]]
          let add = () => {}
          if ('detail' in game.collection) {
            const fx = await import('/src/echoes.ts')
            await fx.prepareEchoes().decode()
            game.collection.worn = 10
            game.collection.finish = 6
            game.collection.detail = quality
            game.collection.intensity = quality
            let j = 0
            add = () => {
              j++
              fx.burst(c.hero.x + Math.sin(j * 2.4) * 80, c.hero.y + Math.cos(j * 2.4) * 54, lab.time, 0)
            }
          }
          const t = performance.now()
          // Warm-up includes the initial wave. Keep exactly one room active throughout the measurement.
          window.fill = () => {
            c.hero.hp = g.stats.hp
            c.hero.mp = g.stats.mp
            while (c.enemies.length < 40) {
              const j = c.enemies.length,
                a = j * 2.39996
              c.spawn(
                kiln ? (zone === 29 ? [1, 3, 0] : [5, 2, 1])[j % 3] : [4, 1, 2][j % 3],
                312 + 145 * Math.cos(a),
                194 + 80 * Math.sin(a),
                4,
                j % 8 === 0,
              )
              if (j === c.enemies.length) break
            }
            for (const e of c.enemies) e.hp = e.maxHp = 100000
            add()
            lab.drive(c.cds[0] <= 0 ? 0 : 1)
          }
          for (let i = 0; i < 50; i++) {
            fill()
            await new Promise(requestAnimationFrame)
          }
          return {
            entryMs: lab.loadMs,
            atlasMs: urls[0]?.duration ?? 0,
            bytes: urls[0]?.encodedBodySize ?? 0,
            warm: performance.now() - t,
          }
        },
        { kiln, zone, quality },
      )
      const metrics = await p.evaluate(async () => {
        const delta = [],
          c = game.combat
        let t = await new Promise(requestAnimationFrame),
          shots = 0,
          fx = 0,
          enemies = 0
        for (let i = 0; i < 300; i++) {
          fill()
          const next = await new Promise(requestAnimationFrame)
          delta.push(next - t)
          t = next
          shots = Math.max(shots, c.shots.length)
          fx = Math.max(fx, c.fx.slots.filter((x) => x.t < x.max).length)
          enemies = Math.max(enemies, c.enemies.length)
        }
        const ms = delta.reduce((x, y) => x + y) / delta.length
        return {
          fps: 1000 / ms,
          ms,
          p95: delta.sort((x, y) => x - y)[284],
          shots,
          fx,
          enemies,
          casts: c.meters.get('storm')?.casts,
        }
      })
      await p.screenshot({ path: out + '/' + (old ? 'baseline' : 'final') + width + '.png' })
      await session.send('HeapProfiler.collectGarbage')
      const heap = await session.send('Runtime.getHeapUsage')
      const row = {
        old,
        width,
        height,
        rooms,
        bootMs,
        ...load,
        ...metrics,
        jsMiB: heap.usedSize / 1048576,
        backingMiB: heap.backingStorageSize / 1048576,
      }
      console.log(JSON.stringify(row))
      results.push(row)
      writeFileSync(out + '/perf.json', JSON.stringify(results, null, 2))
      await p.close()
    }
} finally {
  await b.close()
}
