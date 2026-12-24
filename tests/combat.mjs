// Execute from project root with node tests/combat.mjs
import { build } from 'esbuild'
import assert from 'node:assert/strict'
const compiled = await build({ entryPoints: ['src/combat.ts'], bundle: true, write: false, format: 'esm' })
const { Combat, cost, compatible, skills, supports } = await import(
  'data:text/javascript;base64,' + Buffer.from(compiled.outputFiles[0].contents).toString('base64')
)
let seed = 69
Math.random = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
const stats = {
  hp: 100,
  mp: 100,
  damage: 1,
  armor: 0,
  crit: 0.07,
  speed: 1,
  haste: 1,
  regen: 0,
  leech: 0,
  fire: 0,
  cold: 0,
  shock: 0,
  poison: 0,
  area: 1,
  projectiles: 0,
}
const sample = (action = -2, aim = 0) => ({ x: 0, y: 0, action, aim, dash: false })
const defaults = [
  { skill: 0, supports: [0, 11] },
  { skill: 1, supports: [4, 10] },
  { skill: 2, supports: [2, 7] },
]
function run(builds = defaults) {
  let kills = 0,
    clock = 0
  const C = new Combat(
    (x, y, r) => Math.abs(x) + r < 202 && Math.abs(y) + r < 120,
    () => kills++,
    () => {},
  )
  return {
    C,
    step(input = sample(), st = stats) {
      clock++
      C.update(1 / 60, input, st, builds)
    },
    get kills() {
      return kills
    },
    get secs() {
      return +(clock / 60).toFixed(2)
    },
  }
}
for (const [i, k] of skills.entries()) {
  const ids = supports.map((s, j) => j).filter((j) => compatible(i, j) && (j < 40 || j > 45) && j !== 117)
  assert.ok(ids.length >= 2)
  const damage = []
  for (let j = 0; j < ids.length; j++) {
    const { C, step } = run([{ skill: i, supports: [ids[j], ids[(j + 1) % ids.length]] }])
    C.spawn(6, 37, 0, 1)
    if (/常駐|戰備/.test(k.tags)) {
      const st = { ...stats, auras: [{ skill: i, supports: [ids[j], ids[(j + 1) % ids.length]] }] }
      step(sample(0), st)
      assert.equal(C.hero.mp, 100)
      assert(!C.accepted)
      continue
    }
    const mp = Math.max(100, cost({ skill: i, supports: [ids[j], ids[(j + 1) % ids.length]] }))
    C.hero.mp = mp
    step(sample(0), { ...stats, mp })
    assert.ok(C.hero.mp < mp, k.name + ' payment ' + ids[j])
    for (let t = 0; t < (i >= 60 ? 150 : 65); t++) {
      if (t === 22 && [71, 100, 101].includes(i)) C.detonate()
      if (t === 18 && [70, 75].includes(i)) C.activateMarks({ k: i === 70 ? 2 : 1, e: i === 70 ? 2 : 1 })
      step({ ...sample(), x: [62, 102, 103].includes(i) && t > 9 && t < 20 ? 1 : 0 })
    }
    assert.ok(C.hero.hp > 0)
    damage.push(Math.round(C.enemies[0].maxHp - C.enemies[0].hp))
    assert.ok(damage.at(-1) > 0, k.name + ' ' + ids[j])
  }
  console.log(k.name, ids.length, 'pairs / damage', damage.join(','))
}
for (const kind of [0, 1, 2, 3, 4, 5, 6]) {
  const { C, step } = run()
  C.spawn(kind, 60, 0, 1)
  for (let n = 0; n < 320; n++) step()
  assert.ok(C.hero.hp < 100, 'unattacked by ' + kind)
}
for (const skill of [-1, 0, 1, 2, 3]) {
  let result = []
  for (let round = 0; round < 3; round++) {
    const game = run(),
      { C, step } = game
    for (let i = 0; i < 10; i++)
      C.spawn((i + round) % 6, Math.cos(i * 1.25) * 104, Math.sin(i * 1.25) * 94, 1, i === 9)
    for (let t = 0; t < 2400 && C.hero.hp > 0 && C.enemies.length; t++) {
      const foe = C.enemies
        .map((e) => ({
          d: Math.hypot(C.hero.x - e.x, C.hero.y - e.y),
          a: Math.atan2(e.y - C.hero.y, e.x - C.hero.x),
        }))
        .sort((a, b) => a.d - b.d)[0]
      const input = sample(skill === 3 ? C.cds.findIndex((cd) => cd === 0) : skill, foe.a)
      if (C.hero.mp < 20) input.action = -1
      if (foe.d > 32) {
        input.x = Math.cos(foe.a)
        input.y = Math.sin(foe.a)
      }
      step(input)
    }
    result.push({ seconds: game.secs, hp: Math.round(C.hero.hp), kills: game.kills })
  }
  console.log(skill, result)
}
// Close-range boss benchmark: evade on last warning frame with strafe.
for (let depth = 1; depth <= 4; depth++) {
  const game = run()
  const { C, step } = game
  const st = {
    ...stats,
    hp: 112 + depth * 20,
    damage: 1.1 + depth * 0.25,
    armor: 0.045 * depth,
    leech: 0.004 * depth,
    crit: 0.085 + depth * 0.024,
  }
  C.hero.hp = st.hp
  C.spawn(6, 80, 0, depth)
  const boss = C.enemies[0]
  let phases = new Set()
  for (let n = 0; n < 90 * 60 && boss.hp > 0 && C.hero.hp > 0; n++) {
    const a = Math.atan2(boss.y - C.hero.y, boss.x - C.hero.x)
    const d = Math.hypot(boss.x - C.hero.x, boss.y - C.hero.y)
    const dash = boss.mode === 'wind' && boss.timer < 0.18
    if (boss.mode === 'attack') phases.add(boss.cycle % 3)
    const input = sample(C.cds[0] === 0 && C.hero.mp > 16 ? 0 : -1, a)
    if (dash || d > 22) {
      input.x = Math.cos(a + (dash ? 1.4 : 0))
      input.y = Math.sin(a + (dash ? 1.4 : 0))
      input.dash = dash
    }
    step(input, st)
  }
  console.log(
    'boss',
    depth,
    'time',
    game.secs,
    'patterns',
    phases.size,
    'HP remaining',
    Math.round(C.hero.hp),
    'kills',
    game.kills,
  )
}

// Check behavior, not only damage, while holding the same skill in the training scene.
for (const [skill, links, expected] of [
  [8, [15, 37], 2],
  [20, [15, 12], 6],
  [11, [20], 0],
  [17, [37, 5], 0],
  [21, [0, 3, 16, 33], 0],
]) {
  const { C, step } = run([{ skill, supports: links }])
  C.training = true
  for (let i = 0; i < 480; i++) {
    C.hero.mp = 100
    step(sample(0), { ...stats, haste: 2, projectiles: 3 })
    if (i === 10) assert.equal(C.fields.length, expected)
    assert.ok(C.events.length <= 192 && C.fields.length <= 8 && C.ghosts.length <= 3 && C.shots.length <= 112)
  }
  if (skill === 11) {
    assert.equal(C.focus, 4)
    step()
    assert.equal(C.focus, 0)
  }
  if (skill === 17) assert.ok(C.ghosts.length > 0)
  C.reset(0, 0)
  assert.equal(C.events.length + C.ghosts.length + C.fields.length + C.shots.length, 0)
}
{
  const { C, step } = run([
    { skill: 13, supports: [] },
    { skill: 23, supports: [] },
  ])
  C.training = true
  C.spawn(0, 39, 0, 1)
  C.hero.hp = 60
  step(sample(0))
  for (let i = 0; i < 20; i++) step()
  assert.ok(C.enemies[0].tox > 0)
  step(sample(1))
  for (let i = 0; i < 8; i++) step()
  assert.ok(C.enemies[0].tox <= 0)
  assert.equal(C.hero.hp, 63)
}
console.log('Constructs, channel reset, projectile limits and poison harvest passed')
