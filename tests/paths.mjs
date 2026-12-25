import { readFileSync } from 'node:fs'
import assert from 'node:assert/strict'
import { p, browser, guide, tick, shot, ready } from './clock.mjs'
// Route planning only. Every move below is performed by the regular input and collision code.
function route([x, y, speed], tx, ty, { blocks, bounds: [l, t, r, b] }) {
  const step = 5.2 * speed,
    queue = [[0, 0, '']],
    seen = new Set()
  for (const [i, j, path] of queue) {
    const u = x + i * step,
      v = y + j * step
    if (Math.hypot(tx - u, ty - v) < 5) return path.match(/(.)\1*/g) || []
    for (const [a, c, key] of [
      [1, 0, 'D'],
      [-1, 0, 'A'],
      [0, 1, 'S'],
      [0, -1, 'W'],
    ]) {
      const m = u + a * step,
        n = v + c * step,
        id = (i + a) * 1000 + j + c
      if (seen.has(id) || m < l + 63 || m > r - 63 || n < t + 73 || n > b - 60) continue
      seen.add(id)
      if (
        !blocks.some(
          ([left, top, w, h]) => m + 8 > left && m - 8 < left + w && n + 8 > top && n - 8 < top + h,
        )
      )
        queue.push([i + a, j + c, path + key])
    }
  }
  throw Error('no path ' + [tx, ty])
}
const pos = () => p.evaluate(() => [game.combat.hero.x, game.combat.hero.y, game.gear.stats.speed])
try {
  await p.evaluate(() => {
    game.gear.depth = 4
    game.gear.save()
  })
  for (let i = 0; i < 4; i++) {
    if (i) {
      await guide(8)
      await p.tap('#port' + i)
      await ready()
    }
    const map = JSON.parse(readFileSync('src/town' + i + '.json'))
    for (const [x, y] of JSON.parse(readFileSync('src/tradePosts.json'))[i]) {
      map.posts.push([x, y])
      map.blocks.push([x - 20, y - 10, 40, 12])
    }
    const walk = async (x, y) => {
      const path = route(await pos(), x, y, map)
      await p.evaluate((path) => {
        for (const segment of path) {
          const code = 'Key' + segment[0]
          window.dispatchEvent(new KeyboardEvent('keydown', { code }))
          advance(segment.length * 50)
          window.dispatchEvent(new KeyboardEvent('keyup', { code }))
        }
        advance(200)
      }, path)
      const [u, v] = await pos()
      assert(Math.hypot(x - u, y - v) < 6, 'target ' + [x, y] + ' reached ' + [u, v])
    }
    await shot('square' + i)
    for (const j of [4, 5, 0, 1, 3, 6, 7, 8, 2]) {
      const [x, y] = map.posts[j]
      await walk(x, y + 24)
      if (j >= 7) await shot('trader' + i + '-' + j)
      console.log('village', i, 'service', j, await pos())
      await p.keyboard.press('f')
      await tick()
      await p.waitForSelector(
        [
          '#counter',
          '#stronghold',
          '#camp',
          '#dialog:not([hidden])',
          '#enter',
          '#dealer',
          '#bench',
          '#tradeHall',
          '#tradeHall',
        ][j],
      )
      if (j === 2) await p.keyboard.press('Enter')
      else
        await p.tap(
          j >= 7
            ? '#tradeHall [data-job=exit]'
            : j === 1
              ? '#stronghold [data-op=close]'
              : j === 5
                ? '#leaveShop'
                : j === 6
                  ? '#shutBench'
                  : '#options button:last-child',
        )
      if (j === 1 || j >= 7) assert.equal(await p.evaluate(() => game.paused), false)
      await tick()
    }
    for (const [x, y, name] of [
      [312, -54, 'north'],
      [-150, 207, 'west'],
      [320, 550, 'south'],
      [[791, 805, 746, 796][i], [372, 528, 192, 525][i], 'land'],
    ]) {
      await walk(x, y)
      await shot(name + i)
    }
  }
} catch (e) {
  await shot('error')
  throw e
} finally {
  await browser.close()
}
