import { chromium, webkit } from 'playwright'
import { campaign } from './visit.mjs'
import assert from 'node:assert/strict'
import { mkdirSync, readFileSync } from 'node:fs'
const out = process.env.OUT || '/tmp/villages'
mkdirSync(out, { recursive: true })
const browser = process.env.IOS
  ? await webkit.launch({ env: { ...process.env, WEBKIT_DISABLE_DMABUF_RENDERER: '1' } })
  : await chromium.launch({
      executablePath: process.env.CHROME_BIN || '/usr/bin/chromium',
      args: ['--no-sandbox'],
    })
const viewport = process.env.TALL
  ? { width: 390, height: 844 }
  : process.env.SMALL
    ? { width: 568, height: 320 }
    : process.env.WIDE
      ? { width: 1280, height: 720 }
      : { width: 844, height: 390 }
const ctx = await browser.newContext({
  viewport,
  hasTouch: true,
  isMobile: true,
  ...(process.env.FILM ? { recordVideo: { dir: out, size: viewport } } : {}),
})
const p = await ctx.newPage()
p.setDefaultTimeout(16000)
const errors = []
p.on('pageerror', (e) => {
  console.log(e.message)
  errors.push(e.message)
})
const shot = async (name) => {
  console.log('scene', name)
  await p.waitForTimeout(300)
  await p.screenshot({ path: out + '/' + name + '.png' })
}
const cdp = process.env.FILM ? await ctx.newCDPSession(p) : null
const walk = async (key, ms) => {
  if (!cdp) {
    await p.keyboard.down(key)
    await p.waitForTimeout(ms)
    await p.keyboard.up(key)
    return
  }
  await p.waitForSelector('#stick')
  const b = await p.locator('#stick').boundingBox()
  const move = (type, x = 0, y = 0) =>
    cdp.send('Input.dispatchTouchEvent', {
      type,
      touchPoints:
        type === 'touchEnd' ? [] : [{ id: 1, x: b.x + b.width * (0.5 + x), y: b.y + b.height * (0.5 + y) }],
    })
  await move('touchStart')
  await move('touchMove', key === 'a' ? -0.4 : key === 'd' ? 0.4 : 0, key === 's' ? 0.4 : 0)
  if (typeof ms === 'function') await p.waitForFunction(ms, undefined, { timeout: 8500 })
  else await p.waitForTimeout(ms)
  await move('touchEnd')
}
const tap = async (x, y) => {
  const point = await p.evaluate(
    ([x, y]) => {
      const { x: a, y: b, w, h } = game.camera,
        r = document.querySelector('#view').getBoundingClientRect()
      return [r.left + ((x - a) * r.width) / w, r.top + ((y - b) * r.height) / h]
    },
    [x, y],
  )
  await p.touchscreen.tap(...point)
}
const ready = () => p.waitForSelector('#loading', { state: 'hidden' })
async function perf() {
  return p.evaluate(async () => {
    const t0 = performance.now(),
      times = []
    let last = t0
    for (let i = 0; i < 150; i++) {
      await new Promise(requestAnimationFrame)
      const t = performance.now()
      times.push(t - last)
      last = t
    }
    return { fps: +(150000 / (last - t0)).toFixed(2), p95: +times.sort((a, b) => a - b)[142].toFixed(2) }
  })
}
const profile = process.env.PROFILE
try {
  if (!process.env.IOS) await p.routeWebSocket('**/*', () => {})
  if (profile)
    await p.addInitScript(
      (data) => {
        if (!localStorage.length) Object.assign(localStorage, data)
      },
      JSON.parse(readFileSync(profile)),
    )
  const start = Date.now()
  await p.goto(process.env.GAME_URL || 'http://127.0.0.1:5185')
  await ready()
  console.log(
    'ready ms',
    Date.now() - start,
    await p.evaluate(() => [game.camera, game.combat.hero.x, game.combat.hero.y]),
  )
  await shot('start')
  if (process.env.LEGACY) {
    const old = JSON.parse(JSON.parse(readFileSync(profile))['abyssfall.gear.v2'])
    assert.deepEqual(await p.evaluate(() => JSON.parse(localStorage.getItem('abyssfall.gear.v2'))), old)
    assert.deepEqual(
      await p.evaluate(() => [
        game.gear.failed,
        game.gear.village,
        game.gear.rubbings,
        ...game.gear.belt.map((b) => b.charges),
      ]),
      [false, old.road.village, old.road.rubbings, ...old.dawn.belt.map((b) => b.charges)],
    )
    console.log(
      'v2 preserved',
      old.road,
      old.dawn.belt.map((b) => b.charges),
    )

    await p.reload()
    await ready()
    await shot('reload')
    assert.equal(
      await p.evaluate(() => localStorage.getItem('abyssfall.gear.v2')),
      JSON.parse(readFileSync(profile))['abyssfall.gear.v2'],
    )
  } else if (process.env.ROAM) {
    assert(cdp)
    await p.waitForTimeout(600)
    await p.evaluate(() => {
      game.gear.depth = 4
      game.gear.save()
    })
    for (let i = 0; i < 4; i++) {
      if (i) {
        await p.tap('#fate')
        await p.tap('#options button:nth-child(8)')
        await p.waitForTimeout(520)
        await p.tap('#port' + i)
        await ready()
      }
      await shot('square' + i)
      await walk(
        'd',
        i === 1
          ? () => game.combat.hero.x >= 745
          : i === 0
            ? () => game.combat.hero.x >= 714
            : () => game.combat.hero.x >= 711,
      )
      await shot('east' + i)
      if (!i) {
        await tap(724, 147)
        await p.waitForSelector('#bench')
        await p.waitForTimeout(650)
        await p.tap('#shutBench')
      }
      await walk(
        's',
        i === 1 || i === 2
          ? () => game.combat.hero.y >= 415
          : i === 0
            ? () => game.combat.hero.y >= 371
            : () => game.combat.hero.y >= 526,
      )
      await shot('outer' + i)
      await p.waitForTimeout(540)
    }
  } else await exercise()
  assert.deepEqual(errors, [])
} catch (e) {
  console.error(e)
  await shot('failure').catch(() => {})
  throw e
} finally {
  await ctx.close()
  await browser.close()
}

async function exercise() {
  if (process.env.FILM) await p.waitForTimeout(600)
  if (!process.env.QUICK) console.log(await perf())
  await walk('a', 510)
  await shot('left')
  await walk('d', 510)
  if (process.env.BASE) {
    await kamp()
  } else {
    if (!profile) {
      await p.tap('#fate')
      await p.tap('#options button:nth-child(8)')
      assert(await p.isDisabled('#port1'))
      await shot('locked')
      await p.tap('#options button:last-child')
      await p.evaluate(async () => {
        const { generate } = await import('/src/items.ts')
        const g = game.gear
        const it = generate(1, 0, 0, [], { base: '迴聲法杖', level: 5, rarity: 0 })
        g.take(it)
        g.wallet[7] = 3
        g.embers = 40
        g.save()
      })
      await p.tap('#fate')
      await p.tap('#options button:nth-child(7)')
      await p.locator('#bench aside button').filter({ hasText: '迴聲法杖' }).first().tap()
      await p.tap('[data-mode=ready]')
      await p.locator('[data-recipe^=g]').first().tap()
      await shot('preview')
      await p.tap('#stamp')
      await p.waitForTimeout(260)
      await p.tap('#stamp')
      await shot('stamped')
      assert(await p.isDisabled('#stamp'))
      assert.equal(await p.evaluate(() => game.gear.wallet[7]), 2)
      await p.tap('#shutBench')
      await p.reload()
      await ready()
      assert(await p.evaluate(() => game.gear.bag.some((b) => b.affixes.some((a) => a.crafted))))
      await p.evaluate(() => {
        game.gear.depth = 4
        game.gear.save()
      })
      await p.reload()
      await ready()
    }
    const go = async (i) => {
      await p.tap('#fate')
      if (process.env.FILM) await p.waitForTimeout(530)
      await p.tap('#options button:nth-child(8)')
      await shot('map')
      if (process.env.FILM) await p.waitForTimeout(560)
      await p.tap('#port' + i)
      await ready()
      await p.waitForTimeout(240)
      assert.equal(await p.evaluate(() => game.gear.village), i)
      await shot('port' + i)
      if (process.env.FILM) await p.waitForTimeout(660)
      if (!process.env.QUICK) console.log('town', i, await perf())
    }
    const visit = async (i) => {
      await p.tap('#fate')
      await p.tap('#options button:nth-child(' + (i + 1) + ')')
    }
    const close = () => p.tap('#options button:last-child')
    const count = () => p.evaluate(() => game.gear.reserve.length)
    const chapters = await p.evaluate(() => game.gear.depth)
    if (await p.evaluate(() => game.gear.village !== 0)) await go(0)
    const old = await count()
    const stored = await p.evaluate(() => game.gear.bag[0].id)
    await visit(1)
    await p.locator('#whBag .relic').first().tap()
    await p.tap('#stronghold [data-op=store]')
    await p.tap('#stronghold [data-op=close]')
    assert.equal(await count(), old + 1)
    await go(1)
    await visit(1)
    await p.locator('#whGrid .relic').first().tap()
    await shot('vault')
    await p.tap('#stronghold [data-op=take]')
    await p.tap('#stronghold [data-op=close]')
    assert.equal(await p.evaluate(() => game.gear.bag[0].id), stored)
    assert.equal(await count(), old)
    await visit(5)
    await shot('market')
    await p.tap('#leaveShop')
    await walk('d', 470)
    await shot('east')
    if (chapters >= 4) {
      await go(2)
      await walk('a', 640)
      await shot('forge')
      await go(3)
    }
    await p.reload()
    await ready()
    assert.equal(await p.evaluate(() => game.gear.village), chapters >= 4 ? 3 : 1)
    await walk('s', 880)
    await shot('south')
    await visit(6)
    await shot('bench')
    if (!profile) await p.tap('#shutBench')
    if (profile) {
      for (const kind of ['法術', '攻擊', '召喚', '防禦', '藥水', '孔洞']) {
        const order = await p.evaluate(async (kind) => {
          const { recipes, materials, quote } = await import('/src/engrave.ts')
          const { rules } = await import('/src/items.ts')
          const g = game.gear
          const rows = [...materials(g), ...g.belt, ...g.satchel]
          const choices = recipes.filter((r) => {
            if (kind === '孔洞') return r.group === kind
            if (kind === '藥水') return r.flask !== undefined
            return (
              r.gear !== undefined &&
              {
                法術: ['magic'],
                攻擊: ['strike', 'edge', 'basic', 'attackSpeed'],
                召喚: ['minion', 'minionCrit', 'spirit'],
                防禦: ['defense', 'armor', 'chillWard'],
              }[kind].includes(rules[r.gear].key)
            )
          })
          for (const i of rows
            .map((_, i) => i)
            .sort((i, j) => Number(g.belt.includes(rows[i])) - Number(g.belt.includes(rows[j])))) {
            const item = rows[i]
            for (const r of choices) {
              const q = quote(g, item, r)
              if (!q.error)
                return {
                  i,
                  id: r.id,
                  item: item.name ?? item.id,
                  plan: r.name,
                  fee: q.price,
                  next: q.next,
                  die: q.die,
                  left: g.wallet[q.die] - r.count,
                  balance: g.embers - q.fee,
                  stat: r.gear === undefined ? '' : rules[r.gear].key,
                  worn: g.equipped.includes(item),
                }
            }
          }
        }, kind)
        if (!order) {
          throw Error('No valid recipe for ' + kind)
        }
        console.log(kind, order.item, order.plan, order.fee, order.worn)
        await p.tap('[data-target="' + order.i + '"]')
        await p.tap('[data-mode=ready]')
        await p.tap('[data-recipe="' + order.id + '"]')
        if (process.env.FILM) await p.waitForTimeout(480)
        await p.tap('#stamp')
        await shot('confirm-' + kind)
        await p.waitForTimeout(470)
        await p.tap('#stamp')
        await shot('crafted-' + kind)
        assert(await p.isDisabled('#stamp'))
        assert(
          await p
            .locator('#bench output')
            .innerText()
            .then((x) => x.includes('完成')),
        )
        const result = await p.evaluate(async ({ i, die, stat }) => {
          const { materials } = await import('/src/engrave.ts')
          const g = game.gear
          return {
            v: [...materials(g), ...g.belt, ...g.satchel][i],
            num: g.wallet[die],
            balance: g.embers,
            stat: g.stats[stat],
          }
        }, order)
        assert.deepEqual(result.v, order.next)
        assert.equal(result.num, order.left)
        assert.equal(result.balance, order.balance)
        console.log('after', order.stat, result.stat)
        if (process.env.FILM) await p.waitForTimeout(540)
      }
      await p.tap('#shutBench')
      const raw = await p.evaluate(() => localStorage.getItem('abyssfall.gear.v2'))
      await p.reload()
      await ready()
      assert(
        await p.evaluate(
          (raw) => !game.gear.failed && localStorage.getItem('abyssfall.gear.v2') === raw,
          raw,
        ),
      )
    }

    await go(0)
    await p.keyboard.press('q')
    await p.keyboard.press('z')
    await p.waitForTimeout(220)
    assert(
      await p.evaluate(() => game.combat.hero.mp === game.gear.stats.mp && game.combat.enemies.length === 0),
    )
    await visit(2)
    await p.locator('.skill').first().tap()
    await shot('dummy')
    await p.waitForFunction(() => game.combat.dealt > 0)
    await p.keyboard.press('Enter')
    if (process.env.FILM) {
      await p.waitForTimeout(340)
      await walk('a', 3650)
      await shot('bridge')
      if (await p.evaluate(() => game.combat.hero.x >= 30)) throw Error('bridge not crossed')
    } else {
      await p.waitForTimeout(220)
      await kamp()
      await p.evaluate(() => {
        game.combat.hero.hp = 0
      })
      await p.waitForSelector('#dialog:not([hidden])')
      await shot('death')
      await close()
      await ready()
      await visit(4)
      await p.tap('#riftGate')
      await shot('rift')
      await p.tap('#riftBack')
      await p.waitForTimeout(300)
      await p.keyboard.down('a')
      await p.waitForFunction(() => game.combat.hero.x < 23)
      await p.keyboard.up('a')
      await shot('bridge')
      console.log('bridge', await p.evaluate(() => [game.combat.hero.x, game.combat.hero.y]))
      assert(await p.evaluate(() => game.combat.hero.x < 25))
    }
  }
  async function kamp() {
    await campaign(p)
    await p.waitForFunction(() => game.combat.enemies.length > 0)
    await p.keyboard.press('q')
    await shot('cast')
  }
}
