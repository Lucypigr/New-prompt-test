import assert from 'node:assert/strict'
import { p, browser, tick, ready, shot, guide } from './clock.mjs'
async function check(event, n) {
  const state = await p.evaluate(() => {
    const { combat: c, gear: g } = game
    return {
      charges: g.belt.map((b) => b.charges),
      hp: c.hero.hp,
      mp: c.hero.mp,
      room: game.room?.id,
      ghosts: c.ghosts.length,
      failed: g.failed,
    }
  })
  console.log(event, JSON.stringify(state))
  assert.deepEqual(state.charges, [n, n])
  assert(!state.failed)
  return state
}
async function start() {
  await p.keyboard.press('Enter')
  await tick(900)
  await p.evaluate(() => {
    const c = game.combat
    if (!c.enemies.length) throw Error('missing first wave')
    for (const [i, e] of c.enemies.entries())
      Object.assign(e, { x: 87 + 32 * (i % 3), y: 92 + 42 * Math.floor(i / 3), root: 999, wait: 999 })
  })
}
const sip = async () => {
  await p.evaluate(() => Object.assign(game.combat.hero, { hp: 25, mp: 10 }))
  await p.tap('#lifeVial')
  await p.tap('#manaVial')
  await tick()
}
try {
  await start()
  await check('start', 30)
  for (const n of [20, 10, 0]) {
    await sip()
    await check('drink', n)
    if (n === 20) await shot('drinking')
    await tick(2500)
    const s = await check('after effect', n)
    assert(Math.abs(s.hp - 63) < 0.01 && s.mp >= 44)
  }
  await sip()
  await tick(8000)
  await check('dry and wait', 0)
  await shot('dry')
  const b = await p.locator('#lifeVial').boundingBox()
  await p.mouse.move(b.x + b.width / 2, b.y + b.height / 2)
  await p.mouse.down()
  await p.waitForSelector('#phials')
  await p.mouse.up()
  assert.match(await p.innerText('#phials article'), /可飲 0 次/)
  await shot('details')
  await p.tap('[data-do=close]')
  await p.reload()
  await ready()
  await check('reload', 0)
  await start()
  await check('reenter', 0)
  await p.evaluate(async () => {
    const { bottle } = await import('/src/brews.ts')
    const { gem } = await import('/src/items.ts')
    const g = game.gear,
      old = g.belt[0],
      spare = bottle(0)
    spare.charges = 7
    g.satchel.push(spare)
    if (!g.putOn(spare) || g.belt[0].charges !== 7 || !g.putOn(old)) throw Error('swap')
    const m = gem(6)
    g.equipped[0].sockets[0].gem = m
    g.keys[0] = m.id
    g.refresh()
    g.save()
  })
  await check('swap back', 0)
  for (const [type, elite, action, n] of [
    [0, false, 'sword', 1],
    [0, true, 'sword', 4],
    [6, false, 'sword', 14],
    [0, false, 'q', 15],
  ]) {
    await p.evaluate(
      ([type, elite]) => {
        const c = game.combat
        c.spawn(type, c.hero.x + 24, c.hero.y, 1, elite)
        window.target = c.enemies.at(-1)
        Object.assign(target, { hp: 1, root: 999, wait: 999, phase: 2 })
      },
      [type, elite],
    )
    if (action === 'sword') await p.tap('#sword')
    else await p.keyboard.press(action)
    await tick(900)
    const state = await check(action + ' ' + type + ' ' + elite, n)
    if (action === 'q') assert(state.ghosts > 0)
    assert(await p.evaluate(() => target.hp <= 0))
    await shot('kill' + n)
    await p.evaluate(() => game.combat.hit(target, { d: 999, k: 0, s: [], r: 1, e: 0 }, 0))
    await check('duplicate', n)
  }
  await sip()
  await check('before clear', 5)
  let expected = 5
  for (let i = 0; i < 5 && !(await p.evaluate(() => game.room.cleared)); i++) {
    if (i === 1) {
      await tick(1000)
      await sip()
      expected -= 10
      await check('wave two drink', expected)
    }
    expected += await p.evaluate(() => {
      const c = game.combat
      c.ghosts.length = 0
      let sum = 0
      for (const e of c.enemies.slice())
        if (e.hp > 0) {
          sum += e.elite ? 3 : 1
          c.hit(e, { d: 9999, k: 0, s: [], r: 1, e: 0 }, 0)
        }
      return sum
    })
    await tick(1600)
    await check('clear', expected)
  }
  assert(expected < 30 && (await p.evaluate(() => game.room.cleared)))
  await p.evaluate(() => {
    const d = game.room.exits.findIndex((n) => n >= 0)
    const [x, y] = [
      [312, 66],
      [579, 198],
      [312, 349],
      [45, 198],
    ][d]
    Object.assign(game.combat.hero, { x, y })
  })
  await tick()
  assert((await check('next room', expected)).room !== 0)
  for (const retry of [true, false]) {
    await p.evaluate(() => (game.combat.hero.hp = 0))
    await tick(1000)
    await p.tap('#options button:' + (retry ? 'first' : 'last') + '-child')
    await ready()
    await check(retry ? 'retry' : 'return', expected)
  }
  await guide(3)
  await tick()
  await p.evaluate(() => {
    for (const e of game.combat.enemies) e.hp = 1
  })
  await p.keyboard.press('q')
  await tick(1700)
  assert(await p.evaluate(() => game.combat.dealt > 0))
  await check('dummy', expected)
  await p.keyboard.press('Enter')
  await tick()
  await p.tap('#bag')
  await p.tap('[data-cmd=close]')
  await tick()
  await p.tap('#fate')
  await shot('restock')
  await p.tap('#options button:nth-child(9)')
  await tick()
  await check('supply', 30)
  await p.reload()
  await ready()
  await check('persist supply', 30)
} catch (e) {
  await shot('error')
  throw e
} finally {
  await browser.close()
}
