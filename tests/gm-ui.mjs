import { chromium, webkit } from 'playwright'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
const secret = process.env.GM_PASSWORD_FILE
  ? readFileSync(process.env.GM_PASSWORD_FILE, 'utf8').trimEnd()
  : null
const b = process.env.IOS
  ? await webkit.launch()
  : await chromium.launch({
      executablePath: process.env.CHROME_BIN || '/usr/bin/chromium',
      args: ['--no-sandbox'],
    })
try {
  const p = await b.newPage({ viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true })
  const errors = []
  p.on('pageerror', (e) => errors.push(e.message))
  p.setDefaultTimeout(8000)
  await p.goto(process.env.GAME_URL || 'http://127.0.0.1:5185/')
  const tap = (s) => p.tap(s)
  const pick = (t) => p.locator('#options button').filter({ hasText: t }).tap()
  const tab = (t) => p.locator('#gmPanel nav button').filter({ hasText: t }).tap()
  const snap = (name) => p.screenshot({ path: '/tmp/gm-' + name + '.png' })
  const saved = () => p.evaluate(() => JSON.parse(localStorage.getItem('abyssfall.gear.v2')))
  const hidden = async () => {
    await p.waitForSelector('#loading', { state: 'hidden' })
    await p.waitForTimeout(550)
    await tap('#pause')
    assert.equal(await p.locator('#options').getByText('GM Mode').count(), 0)
    await pick('版面')
    for (let i = 0; i < 4; i++) await tap('#dialog h1')
    assert.equal(await p.locator('#gmPanel').count(), 0)
    await tap('#dialog h1')
    await p.waitForSelector('#gmPass')
  }
  const login = async (value) => {
    await p.fill('#gmPass', value)
    await tap('#gmLogin')
  }
  try {
    await hidden()
    await login(secret ? secret.toLowerCase() : 'invalid')
    await p.getByText('密碼錯誤').waitFor()
    assert.equal(await p.locator('#gmFunds').count(), 0)
    await snap('wrong')
    if (secret) {
      await login(secret)
      await p.waitForSelector('#gmFunds')
      for (const [width, height] of [
        [844, 390],
        [568, 320],
        [390, 844],
        [667, 320],
      ]) {
        await p.setViewportSize({ width, height })
        await p.waitForTimeout(350)
        await snap('home' + width)
        await tab('自訂')
        await snap('make' + width)
        const overflow = await p.evaluate(() =>
          [...document.querySelectorAll('#gmPanel,#gmBody,#gmPanel header')].map(
            (e) => e.scrollWidth - e.clientWidth,
          ),
        )
        assert.ok(
          overflow.every((v) => v <= 1),
          JSON.stringify({ width, overflow }),
        )
        await tab('發放')
      }
      const before = await saved()
      await p.fill('#gmCount', '4321')
      await tap('#gmFunds')
      let d = await saved()
      assert.equal(d.hall.embers, (before.hall?.embers ?? 12) + 4321)
      assert.equal(d.dawn.pearls, before.dawn.pearls + 4321)
      assert.equal(d.grants.stones, 4321)
      assert.ok(d.wallet.every((n) => n >= 4321))
      await tap('#gmAllGems')
      await snap('gems')
      assert.equal((await saved()).bag.length, before.bag.length)
      await tap('[data-claim="0"]')
      assert.equal((await saved()).bag[0].level, 25)
      await tab('發放')
      await tap('#gmAllGear')
      await p.fill('#gmSearch', '歸海潮')
      await p.locator('#gmList button').first().tap()
      assert.match((await saved()).bag[0].name, /歸海潮/)
      await tab('底材')
      await tap('[data-claim="0"]')
      assert.equal((await saved()).bag[0].rarity, 0)
      await tab('自訂')
      await p.selectOption('#gmSockets', '4')
      await tap('[data-join="2"]')
      await tap('[data-hole="3"]')
      await p.selectOption('#gmSky', '2')
      await tap('#gmTake')
      d = await saved()
      assert.equal(d.bag[0].sky, 'frozen')
      assert.deepEqual(
        d.bag[0].sockets.map((s) => s.group),
        [0, 0, 1, 1],
      )
      assert.equal(d.bag[0].sockets[3].type, '聖')
      await p.selectOption('#gmSky', '0')
      await p.selectOption('#gmAbyss', '1')
      await tap('#gmTake')
      assert.equal((await saved()).bag[0].abyss, 0)
      await p.selectOption('#gmAbyss', '0')
      await p.selectOption('#gmRarity', '3')
      await p.selectOption('#gmUnique', '1')
      await tap('#gmTake')
      assert.equal((await saved()).bag[0].legend, 0)
      await tap('#gmBack')
      await pick('GM Mode')
      await tap('#gmLock')
      await p.waitForSelector('#gmPanel', { state: 'detached' })
      assert.equal(await p.locator('#options').getByText('GM Mode').count(), 0)
      if (await p.evaluate(() => !!window.game)) {
        assert.ok(
          await p.evaluate(() => {
            const g = game.gear,
              s = g.bag[3],
              j = g.bag[5]
            return g.forge(s, 1) && g.equip(s) && g.insert(s, 0, j) && !g.failed
          }),
        )
        assert.equal((await saved()).equipped[0].sockets[0].gem.quality, 20)
      }
      d = await saved()
      await p.reload()
      await hidden()
      const loaded = await saved()
      assert.deepEqual(loaded.grants, d.grants)
      assert.equal(loaded.bag[1].abyss, 0)
      assert.deepEqual(loaded.equipped, d.equipped)
      await login(secret)
      await tab('寶石')
      assert.ok(await p.locator('#gmList button').count())
      await tap('#gmLock')
    } else await tap('#gmCancel')
    assert.deepEqual(errors, [])
    console.log('GM checks passed', secret ? 'full' : 'locked', process.env.GAME_URL || 'dev')
  } catch (e) {
    await snap('failure')
    console.log(errors)
    throw e
  }
} finally {
  await b.close()
}
