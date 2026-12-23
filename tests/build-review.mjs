// Independent review: simulate real Combat.update at 60Hz. Run from the repository root.
// Script compares mechanics; it does not patch combat logic. Gear roll samples use the real Gear methods.
import { build } from 'esbuild'
import assert from 'node:assert/strict'
const compiled = await build({
  stdin: {
    contents: "export * from './src/combat.ts'; export {Gear} from './src/gear.ts'",
    resolveDir: process.cwd(),
  },
  bundle: true,
  loader: { '.css': 'empty' },
  write: false,
  format: 'esm',
})
const { Combat, Gear, cost, skills, compatible } = await import(
  'data:text/javascript;base64,' + Buffer.from(compiled.outputFiles[0].contents).toString('base64')
)
const seed = (first) => {
  let n = first
  Math.random = () => (n = (Math.imul(n, 1664525) + 1013904223) >>> 0) / 4294967296
}
const base = {
  hp: 100,
  mp: 100,
  damage: 1,
  crit: 0.07,
  armor: 0,
  speed: 1,
  haste: 1,
  area: 1,
  regen: 0,
  leech: 0,
  projectiles: 0,
  fire: 0,
  cold: 0,
  shock: 0,
  poison: 0,
}
const arena = (x, y, r) => x > 64 + r && x < 558 - r && y > 96 + r && y < 315 - r
function scene(skill, supports, stats = base) {
  const builds = [{ skill, supports }]
  assert.ok(supports.every((s) => compatible(skill, s)))
  const cues = []
  const c = new Combat(
    arena,
    () => {},
    (id) => cues.push(id),
  )
  c.reset(312, 194)
  const h = c.hero
  h.hp = stats.hp
  h.mp = stats.mp
  function step(action = -2, x = 0, y = 0, aim = NaN, dash = false) {
    c.update(1 / 60, { action, x, y, aim, dash }, stats, builds)
  }
  return { c, h, cues, step, mp: cost(builds[0]) }
}
// Hold enemies still for a one-cast geometry and status probe; no leveling or loot changes.
function probe(skill, supports, positions = [28, 66, 104, 142, 180], crit = false, stats = base) {
  Math.random = () => (crit ? 0.04 : 0.8)
  const { c, h, step } = scene(skill, supports, stats)
  for (const x of positions) {
    c.spawn(0, h.x + x, h.y, 1)
    const target = c.enemies.at(-1)
    target.maxHp = target.hp = 10000
    target.set('hurt', 20)
  }
  const targets = [...c.enemies]
  for (let i = 0; i < 96; i++) step(i === 0 ? 0 : -2, 0, 0, 0)
  return targets.map((t) => Math.round(t.maxHp - t.hp))
}
console.log('One cast vs row of immobilised targets at 28,66,104,142,180 px. Output: damage by target after 1.6s')
for (const [n, list] of [
  [0, [[], [0, 11], [1, 3]]],
  [1, [[], [4, 10]]],
  [2, [[], [2], [2, 7]]],
  [4, [[], [0, 5], [1, 3]]],
  [7, [[], [2, 5]]],
]) {
  for (const pair of list)
    console.log(skills[n].name, pair, probe(n, pair), n === 2 ? probe(n, pair, undefined, true) : '')
}
console.log('Straight-on distance px, naked fire, +1 fire, naked poison')
for (const distance of [170, 180, 190, 200]) {
  const fire = probe(0, [], [distance])
  const extra = probe(0, [], [distance], false, { ...base, projectiles: 1 }),
    poison = probe(4, [], [distance])
  console.log(distance, fire, extra, poison)
  assert.ok(extra[0] > 0 && poison[0] > 0, 'Even projectile count should still hit on-axis')
}
function wave(skill, supports, round, boss = false, stats = base, depth = 1) {
  seed(round + 34)
  const { c, h, step, cues, mp } = scene(skill, supports, stats)
  if (boss) c.spawn(6, 412, 194, depth)
  else
    for (let j = 0; j < 10; j++) {
      const a = ((j + 0.07 * round) * Math.PI) / 5
      c.spawn((round + j) % 6, h.x + Math.cos(a) * 122, h.y + Math.sin(a) * 75, depth, j === 9)
    }
  let n = 0
  for (; n < 3600 && h.hp > 0 && c.enemies.length; n++) {
    const dist = (e) => Math.hypot(h.x - e.x, h.y - e.y)
    const nearest = [...c.enemies].sort((a, b) => dist(a) - dist(b))[0],
      d = dist(nearest)
    const danger = c.enemies.some(
      (e) => e.mode === 'wind' && e.timer < 0.15 && (dist(e) < 50 || [1, 2, 4, 6].includes(e.kind)),
    )
    const evade = danger && c.dashCd === 0
    const angle = Math.atan2(nearest.y - h.y, nearest.x - h.x) + (evade ? 1.38 : 0)
    const move = evade || d > 29
    const action = (skill === 1 || skill === 3) && d > 47 ? -2 : c.cds[0] <= 0 && h.mp >= mp ? 0 : d < 45 ? -1 : -2
    step(action, move ? Math.cos(angle) : 0, move ? Math.sin(angle) : 0, evade ? angle : NaN, evade)
  }
  return {
    secs: n / 60,
    health: (h.hp / stats.hp) * 100,
    won: c.enemies.length === 0,
    slashes: cues.filter((c) => c === 'slash' || c === 'cleave').length,
  }
}
const avg = (arr, k) => +(arr.reduce((a, x) => a + Number(x[k]), 0) / arr.length).toFixed(2)
const rows = []
for (const [skill, supports] of [
  [0, []],
  [0, [0, 11]],
  [0, [1, 3]],
  [1, []],
  [1, [4, 10]],
  [2, []],
  [2, [2, 7]],
  [3, [4, 8]],
  [4, [0, 5]],
  [4, [1, 3]],
  [5, [2, 5]],
  [6, [5, 9]],
  [7, [2, 5]],
]) {
  const mob = Array.from({ length: 12 }, (_, i) => wave(skill, supports, i))
  const boss = Array.from({ length: 12 }, (_, i) => wave(skill, supports, i, true))
  rows.push({
    gem: skills[skill].name,
    supports: supports.join('+'),
    mobSeconds: avg(mob, 'secs'),
    mobHP: avg(mob, 'health'),
    mobWins: mob.filter((m) => m.won).length,
    bossSeconds: avg(boss, 'secs'),
    bossWins: boss.filter((m) => m.won).length,
    bossSword: avg(boss, 'slashes'),
  })
}
console.table(rows)
const loot = Object.create(Gear.prototype)
loot.builds = [
  { skill: 0, supports: [0, 11] },
  { skill: 1, supports: [4, 10] },
  { skill: 2, supports: [2, 7] },
]
seed(1234)
for (const quality of [0, 1, 2]) {
  const counts = [0, 0, 0, 0]
  const types = new Set()
  for (let i = 0; i < 10000; i++) {
    const item = loot.roll(4, quality)
    counts[item.rarity]++
    if (item.rarity === 3) types.add(item.name.split('・')[0])
  }
  console.log('depth 4 rarity by quality', quality, counts, 'legend families', types.size)
}
// Build examples from generated drops. The review looks at late-game equipment viability,
// not a guaranteed farm path. Score only applies to this test character's playstyle.
seed(121)
const pool = Array.from({ length: 105 }, (_, i) =>
  loot.roll(Math.ceil((i + 1) / 27), i % 26 === 0 ? 2 : i % 3 === 0 ? 1 : 0),
)
function buildKit(profile) {
  const gear = Object.create(Gear.prototype)
  gear.level = 15
  const score = (item) => item.mods.reduce((total, [k, v]) => total + (profile[k] || 0) * v, 0)
  gear.equipped = Array.from(
    { length: 7 },
    (_, i) => pool.filter((it) => it.slot === i).sort((a, b) => score(b) - score(a))[0] || null,
  )
  return gear.stats
}
const profiles = {
  bare: Object.getOwnPropertyDescriptor(Gear.prototype, 'stats').get.call({ level: 15, equipped: [] }),
  fire: buildKit({ fire: 3, damage: 1, haste: 2, projectiles: 0.4, crit: 1 }),
  frost: buildKit({ cold: 3, area: 2, damage: 1, haste: 2, crit: 1 }),
  guard: buildKit({ armor: 4, hp: 0.01, regen: 0.2, leech: 17 }),
}
const late = []
for (const [name, st] of Object.entries(profiles)) {
  console.log(name, JSON.stringify(st))
  for (const [skill, pair] of [
    [0, [0, 11]],
    [0, [6, 11]],
    [1, [4, 10]],
    [2, [2, 7]],
  ]) {
    const mobs = Array.from({ length: 8 }, (_, i) => wave(skill, pair, i, false, st, 4))
    const boss = Array.from({ length: 8 }, (_, i) => wave(skill, pair, i, true, st, 4))
    late.push({
      name,
      skill: skills[skill].name,
      supports: pair.join('+'),
      clear: avg(mobs, 'secs'),
      boss: avg(boss, 'secs'),
      bossWins: boss.filter((b) => b.won).length,
      remaining: avg(boss, 'health'),
    })
  }
}
console.table(late)

// Hit stop pauses combat time, so measure from the primary impact on the simulation clock.
{
  Math.random = () => 0.04
  const { c, h, cues, step } = scene(2, [2, 7])
  for (const x of [28, 66, 104, 142]) {
    c.spawn(0, h.x + x, h.y, 1)
    const t = c.enemies.at(-1)
    t.hp = t.maxHp = 10000
    t.set('hurt', 20)
  }
  let hitTime, sparkTime
  for (let frame = 0; frame < 90; frame++) {
    step(frame === 0 ? 0 : -2, 0, 0, 0)
    if (c.enemies[0].hp < 10000) hitTime ??= c.time
    if (cues.includes('spark')) sparkTime ??= c.time
  }
  assert.equal(
    cues.filter((c) => c === 'spark').length,
    4,
    'Each critical chain hit should spark once without recursion',
  )
  assert.ok(sparkTime - hitTime >= 0.075 && sparkTime - hitTime < 0.075 + 1 / 60)
  console.log('Chain sparks', 4, 'delay in game ms', Math.round((sparkTime - hitTime) * 1000))
}
{
  Math.random = () => 0.8
  const { c, h, cues, step } = scene(0, [])
  c.spawn(6, h.x + 26, h.y, 1)
  const foe = c.enemies[0]
  foe.set('hurt', 20)
  const damage = []
  for (let frame = 0; frame < 120; frame++) {
    const pre = foe.hp
    step(damage.length < 3 ? -1 : -2, 0, 0, 0)
    if (foe.hp < pre) damage.push(pre - foe.hp)
  }
  assert.deepEqual(
    cues.filter((k) => ['slash', 'cleave'].includes(k)),
    ['slash', 'slash', 'cleave'],
  )
  assert.equal(damage.length, 3)
  assert.ok(damage[0] === damage[1] && damage[2] > damage[0] * 1.5)
  assert.equal(c.combo, 0)
  console.log('Combo damage', damage)
}
{
  Math.random = () => 0.8
  const { c, h, step } = scene(1, [10])
  for (const x of [38, 81, 124, 167, 210]) {
    c.spawn(0, h.x + x, h.y, 1)
    const t = c.enemies.at(-1)
    t.hp = 8
    t.set('hurt', 20)
  }
  const targets = [...c.enemies]
  for (let i = 0; i < 90; i++) step(i === 0 ? 0 : -2)
  assert.deepEqual(
    targets.map((t) => t.hp <= 0),
    [true, true, true, true, false],
    'Limit kill blast propagation to three generations',
  )
}
for (const skill of [0, 4]) {
  Math.random = () => 0.8
  const { c, h, step } = scene(skill, [0, 5])
  c.spawn(0, h.x + 23, h.y, 1)
  const foe = c.enemies[0]
  foe.maxHp = foe.hp = 10000
  foe.set('hurt', 20)
  let peak = 0
  for (let i = 0; i < 240; i++) {
    step(i === 0 ? 0 : -2, 0, 0, 0)
    const dps = skill === 0 ? foe.dps : foe.poison
    if (i < 105) assert.ok(dps >= peak, 'Weaker projectiles should not reduce the active ailment')
    peak = Math.max(peak, dps)
  }
  assert.ok(peak > 0)
  assert.equal(
    foe.dps + foe.poison + foe.poisonCap,
    0,
    'Expired damage over time should not carry into a new application',
  )
}
seed(285)
loot.builds = [{ skill: 0, supports: [6, 11] }]
loot.equipped = Array.from({ length: 7 }, (_, slot) => (slot === 4 ? null : loot.roll(1, 0)))
for (let i = 0; i < 100; i++) {
  const item = loot.roll(4, 2, true)
  assert.equal(item.slot, 4, 'Prioritize the empty boot slot')
  assert.equal(item.mods[1][0], 'cold', 'Match converted element when generating a boss reward')
}

// Campaign relics must change combat independently of their randomly rolled mods.
function strike({ relics = 0, slow = 0, depth = 1, guard = false, dash = false } = {}) {
  Math.random = () => 0.15
  const { c, h, step } = scene(7, [], { ...base, relics })
  if (dash) {
    step(-2, 1, 0, 0, true)
    for (let n = 0; n < 15; n++) step()
  }
  c.spawn(6, h.x + 58, h.y, depth)
  const king = c.enemies[0]
  king.slow = slow
  king.set('hurt', 2)
  if (guard) c.spawn(3, h.x - 90, h.y, 2)
  for (let n = 0; n < 11; n++) step(n === 0 ? 0 : -2, 0, 0, 0)
  return +(king.maxHp - king.hp).toFixed(2)
}
assert.equal(strike(), 24)
assert.equal(strike({ relics: 2 }), 24)
assert.equal(strike({ relics: 2, slow: 1 }), 28.32)
assert.equal(strike({ relics: 4 }), 27.36)
assert.equal(strike({ relics: 8, dash: true }), 46.8)
assert.equal(strike({ depth: 2, guard: true }), 14.4)
assert.equal(strike({ depth: 2 }), 24)
assert.equal(strike({ depth: 3 }), 13.92)
assert.equal(strike({ depth: 3, slow: 1 }), 21.12)
{
  Math.random = () => 0.8
  const { c, h, step } = scene(7, [], { ...base, relics: 1, gift: 1 })
  h.hp = h.mp = 50
  c.spawn(6, h.x + 18, h.y, 1)
  c.enemies[0].set('hurt', 10)
  for (let i = 0; i < 58; i++) step(-1)
  assert.equal(h.hp, 54)
  assert.ok(h.mp > 90)
}
for (let d = 1; d <= 4; d++) {
  const { c, h, step } = scene(7, [], { ...base, hp: 2000 })
  c.spawn(6, h.x + 60, h.y, d)
  const king = c.enemies[0]
  king.hp *= 0.6
  step()
  assert.equal(king.phase, 1)
  assert.equal(c.enemies.length, d === 1 ? 1 : 3)
  for (let i = 0; i < 65; i++) step()
  assert.equal(king.exposed > 0, d === 3)
  assert.ok(c.shots.length > 0)
}
console.log('Relic damage, third strike healing, tether defence and four throne encounters passed')
