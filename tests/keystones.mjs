import { build } from 'esbuild'
import assert from 'node:assert/strict'
const bundle = await build({
  stdin: {
    contents: ['combat', 'items', 'stars', 'inventory', 'folio', 'codex', 'encounters', 'brews']
      .map((n) => "export * from './src/" + n + "'")
      .join(';'),
    resolveDir: process.cwd(),
  },
  bundle: true,
  write: false,
  platform: 'node',
  format: 'esm',
})
const {
  Combat,
  Inventory,
  origins,
  stars,
  route,
  activeIds,
  supportIds,
  gem,
  cycle,
  flowRate,
  directDamage,
  contactScale,
  critical,
  cost,
  bloodCost,
  autoOf,
  numbers,
  scene,
  formation,
} = await import(
  'data:text/javascript;base64,' + Buffer.from(bundle.outputFiles[0].contents).toString('base64')
)
class Store extends Map {
  getItem(k) {
    return this.get(k) ?? null
  }
  setItem(k, v) {
    this.set(k, v)
  }
}
let seed = 7711
Math.random = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
const all = [...stars.values()].filter((n) => n.rule)
assert.equal(new Set(all.map((n) => n.rule)).size, 30)
for (const i of origins.keys()) assert.equal(all.filter((n) => n.owner === i).length, 5)
function kit(i, j, skill, supports) {
  const db = new Store(),
    g = new Inventory(db, 1, i)
  g.level = 30
  const path = route(i, [], origins[i].id + '-c-' + j, 30)
  const it = g.equipped[0]
  const gems = [activeIds[skill], ...supports.map((s) => supportIds[s])].map(gem)
  for (const [j, o] of it.sockets.entries()) o.gem = gems[j]
  g.keys[0] = gems[0].id
  g.refresh()
  assert(g.allocate(path.slice(0, -1)))
  const before = g.stats
  assert(g.allocate(path))
  const copy = new Inventory(db, 1)
  assert(!copy.failed)
  assert.deepEqual(copy.path, path)
  assert.equal(g.builds[0].skill, skill)
  return [before, copy.stats, copy.builds[0], stars.get(path.at(-1))]
}
function play(st, b, x, mode) {
  const c = new Combat(
    () => true,
    () => {},
    () => {},
    () => 0.95,
  )
  c.reset(0, 0)
  c.training = true
  c.hero.hp = st.hp
  c.hero.mp = st.mp
  for (const [dx, dy] of [
    [0, 0],
    [9, 12],
    [11, -15],
    [16, 6],
    [17, -9],
  ])
    c.spawn(0, x + dx, dy, 9)
  const trigger = autoOf(b) !== undefined
  if (trigger) c.circuits = [b]
  const input = { x: 0, y: 0, aim: 0, action: -2, dash: false }
  const list = [b, { skill: 17, supports: [] }]
  let peak = 0
  for (let i = 0; i < 360; i++) {
    input.action = trigger ? -2 : mode === 'choir' && i === 50 ? 1 : i === 0 || mode === 'prism' ? 0 : -2
    if (trigger && i % 30 === 0) c.signals.add(42)
    c.update(1 / 60, input, st, list)
    if (mode === 'retort' && i === 2) {
      c.training = false
      c.hurt(20, 0)
      c.training = true
    }
    assert(c.hero.hp >= 0 && c.hero.mp >= 0 && c.ghosts.length <= 6)
    peak = Math.max(peak, c.ghosts.length)
  }
  return {
    damage: +c.dealt.toFixed(1),
    mp: +c.hero.mp.toFixed(2),
    hp: Math.round(c.hero.hp),
    peak,
    casts: c.meters.get(b.id)?.casts ?? 0,
  }
}
for (const [i, j, skill, x, s] of [
  [0, 0, 24, 23, [4, 9]],
  [0, 1, 3, 23, []],
  [1, 0, 30, 50, []],
  [1, 1, 4, 50, [8, 1]],
  [2, 0, 16, 121, [1, 9]],
  [2, 1, 9, 58, [4, 8]],
  [3, 0, 11, 80, [9]],
  [3, 1, 2, 80, [42, 2]],
  [4, 0, 6, 38, [15, 9]],
  [4, 1, 6, 38, [9]],
  [5, 0, 7, 80, [13]],
  [5, 1, 0, 83, [4, 8]],
]) {
  const [old, st, b, n] = kit(i, j, skill, s)
  const ex = { stats: st, build: b, low: false, contract: -1, condition: -1 }
  const rows = numbers(ex)
  assert(Math.abs(+rows['單擊基準'] - directDamage(b, st)) < 0.001)
  assert(Math.abs(+rows['冷卻 秒'] - cycle(b, st)) < 0.001)
  assert.equal(+rows['消耗能量'], cost(b, false, st))
  assert.equal(+(rows['支付生命'] ?? 0), bloodCost(b, st))
  const trial = scene(ex)
  while (!trial.step()) {}
  assert(Number.isFinite(trial.arena.dealt))
  const before = play(old, b, x, n.rule),
    after = play(st, b, x, n.rule)
  const penalty = {
    anvil: st.speed < old.speed,
    retort: st.mp < old.mp,
    riftblade: st.hp < old.hp,
    plague: contactScale(st, 4, 50, false) < 1,
    horizon: play(st, b, 40, n.rule).damage < play(old, b, 40, n.rule).damage,
    fuse: directDamage({ skill: 0, supports: [] }, st) < directDamage({ skill: 0, supports: [] }, old),
    prism: directDamage({ skill: 1, supports: [] }, st) < directDamage({ skill: 1, supports: [] }, old),
    relay: flowRate(st) < flowRate(old),
    legion: directDamage({ skill: 0, supports: [] }, st) < directDamage({ skill: 0, supports: [] }, old),
    choir: st.hp < old.hp,
    tithe: bloodCost(b, st) > bloodCost(b, old) && cost(b, false, st) < cost(b, false, old),
    pyre: st.armor < old.armor,
  }[n.rule]
  console.log(
    JSON.stringify({ name: n.name, skill, before, after, penalty, trial: +trial.arena.dealt.toFixed(1) }),
  )
  assert(penalty && after.damage > before.damage, n.rule)
}
for (let seed = 0; seed < 100; seed++) {
  const hero = { x: 100 + ((seed * 73) % 420), y: 120 + ((seed * 31) % 176) }
  const p = formation(24, hero, () => true, Math.random, true)
  assert.equal(p.length, 24)
  for (const t of p) {
    assert(t.d >= 108 && !(t.x > 422 && t.y > 214))
    for (const u of p) if (t !== u) assert(Math.hypot(t.x - u.x, t.y - u.y) > 31)
  }
}
