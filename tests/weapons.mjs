import { build } from 'esbuild'
import assert from 'node:assert/strict'
const { outputFiles } = await build({
  stdin: {
    contents: "export * from './src/combat';export * from './src/items';export * from './src/weapons'",
    resolveDir: process.cwd(),
  },
  bundle: true,
  write: false,
  format: 'esm',
})
const { Combat, calculate, attackInfo, muzzle } = await import(
  'data:text/javascript;base64,' + Buffer.from(outputFiles[0].contents).toString('base64')
)
const demo = (weapon, range, a = 0, wall = Infinity, second = false) => {
  const sounds = [],
    c = new Combat(
      (x, y, r) => x + r < wall,
      () => {},
      (s) => sounds.push(s),
    )
  const stats = { ...calculate(1, []), crit: 0, weapon, projectiles: 3 }
  c.training = true
  c.hero.mp = 5
  for (const d of second ? [range, range + 4] : [range]) c.spawn(0, d * Math.cos(a), d * Math.sin(a), 1)
  let tick = 0,
    launch,
    impact,
    shots = 0
  const step = (action = -2, dash = false) => {
    c.update(1 / 60, { aim: a, action, dash, x: 0, y: 0 }, stats, [])
    tick++
    if (!launch && c.shots.length) launch = tick
    if (!impact && c.dealt) impact = tick
    shots = Math.max(shots, c.shots.length)
  }
  const report = () => {
    const result = {
      weapon,
      range,
      launch,
      impact,
      damage: c.dealt,
      mana: +(c.hero.mp - 5 - c.time * 11).toFixed(2),
      shots,
    }
    assert.equal(c.shots.length, 0)
    return result
  }
  return { step, c, stats, report, sounds }
}
for (const kind of ['sword', 'staff', 'fist']) {
  for (const range of [18, 40, 126, 216, 222]) {
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4
      const g = demo(kind, range, a)
      g.step(-1)
      for (let j = 0; j < 65; j++) g.step()
      const r = g.report(),
        w = attackInfo(g.stats)
      if (!i) console.log(JSON.stringify(r))
      assert.equal(r.damage, range <= w.reach ? w.hit : 0, kind + ' ' + range + ' ' + i)
      assert.equal(r.mana, r.damage ? w.gain : 0)
      assert.ok(!g.c.combo || kind === 'sword')
      assert.ok(r.shots <= 1)
    }
  }
  const g = demo(kind, 18, 0, Infinity, true)
  g.step(-1)
  for (let i = 0; i < 60; i++) g.step()
  const r = g.report()
  assert.equal(r.damage, kind === 'sword' ? 38 : kind === 'fist' ? 10 : 23)
  assert.equal(r.mana, attackInfo(g.stats).gain)
}
for (const wall of [10, 30, 80, 122]) {
  const g = demo('staff', 126, 0, wall)
  g.step(-1)
  for (let i = 0; i < 60; i++) g.step()
  assert.equal(g.report().damage, 0)
  assert.equal(g.report().mana, 0)
}
for (const method of ['dash', 'swap']) {
  const g = demo('staff', 120)
  g.step(-1)
  if (method === 'swap') g.stats.weapon = 'sword'
  g.step(-2, method === 'dash')
  for (let i = 0; i < 60; i++) g.step()
  assert.equal(g.report().shots, 0)
}
for (let i = 0; i < 8; i++) {
  const a = (i * Math.PI) / 4,
    g = demo('staff', 130, a)
  g.step(-1)
  while (!g.c.shots.length && g.c.hero.timer > 0) g.step()
  const shot = g.c.shots[0],
    tip = muzzle(a)
  assert.ok(Math.hypot(shot.x - tip.x, shot.y - 9 - tip.y) < 5)
  assert.deepEqual(shot.src.s, [])
  assert.equal(
    g.c.cds.reduce((a, b) => a + b),
    0,
  )
}
console.log('Eight directions, range, obstructions, interrupt, combo and single recovery verified')
