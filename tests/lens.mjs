import { build } from 'esbuild'
import assert from 'node:assert/strict'
const { outputFiles } = await build({
  stdin: {
    contents: ['lens', 'items', 'combat', 'codex', 'inventory', 'folio', 'eclipse']
      .map((x) => "export * from './src/" + x + "'")
      .join(';'),
    resolveDir: process.cwd(),
  },
  format: 'esm',
  platform: 'node',
  bundle: true,
  write: false,
})
const {
  scene,
  gemIds,
  examples,
  calculate,
  compatible,
  supports,
  guide,
  readings,
  recommendations,
  why,
  categoryOf,
  Inventory,
  generate,
  gem,
  activeIds,
  supportIds,
  linked,
  simulate,
  swapSupport,
  maintained,
  imbue,
  skills,
  autoOf,
  critical,
} = await import('data:text/javascript;base64,' + Buffer.from(outputFiles[0].contents).toString('base64'))
const near = (a, b) => assert.ok(Math.abs(a - b) < 0.001, a + ' ≠ ' + b)
for (const id of gemIds) {
  for (const sample of examples(id, undefined, calculate(1, []))) {
    const data = guide(sample),
      rows = readings(sample)
    assert(rows.length >= 3 && rows.every((v) => Number.isFinite(v.n)), String(id))
    assert(!JSON.stringify(data).includes('undefined'), String(id))
    assert(categoryOf(id, 25).includes('超限'))
    const k = sample.build.skill
    if (k < 83 || k > 89)
      assert(data.keys.includes({ 攻擊: 'strike', 召喚物: 'minion', 法術: 'magic' }[skills[k].source]))
  }
}
for (const k of skills.keys()) {
  const ids = recommendations(k, [0, 4])
  for (const s of supports.keys()) {
    assert.equal(ids.includes(s), compatible(k, s))
    assert.equal(!!why(k, s), !compatible(k, s))
  }
}
console.log(gemIds.length, 'gems,', skills.length * supports.length, 'pairs')
for (const [k, s, base] of [
  [3, 13, '燼牙戰斧'],
  [0, 9, '迴聲法杖'],
  [6, 37, '暮鴉鐮'],
  [0, 0, '焰心短杖'],
  [4, 86, '迴聲法杖'],
  [0, 40, '迴聲法杖'],
  [83, 98, '潮汐冠'],
]) {
  const db = new (class extends Map {
    getItem(k) {
      return this.get(k) ?? null
    }
    setItem(k, v) {
      this.set(k, v)
    }
  })()
  const g = new Inventory(db)
  const host = g.equipped[2],
    slot = k === 83 ? 1 : 0
  const a = gem(activeIds[k]),
    l = gem(supportIds[s])
  const item = generate(1, 0, slot, [], { level: 1, base, rarity: 0, random: () => 0.5 })
  for (const o of [a, l, item]) assert(g.take(o))
  assert(g.insert(host, 0, a), g.reason(host, 0, a))
  const ctx = { raw: linked(host, 0), set: g.equipped.slice(), slot: 2, apply: (b) => b, low: false }
  const before = JSON.stringify([...db])
  const equip = simulate(g, ctx, item, slot)
  const after = simulate(g, ctx, item, slot, swapSupport(ctx.raw, s))
  assert.equal(JSON.stringify([...db]), before)
  assert(g.equip(item, slot))
  const actual = () => ({
    build: imbue(linked(host, 0), g.equipped[0], g.equipped),
    stats: g.stats,
    low: false,
  })
  assert.deepEqual(readings(equip), readings(actual()))
  assert(g.insert(host, 1, l), g.reason(host, 1, l))
  const real = actual(),
    rows = readings(real)
  assert.deepEqual(readings(after), rows)
  const trial = scene({ ...real, condition: s, contract: -1 })
  const arena = trial.arena
  arena.random = () => 0.94
  let first, delta, cd, paid, poison
  const hit = arena.hit.bind(arena)
  arena.hit = (e, z, ...args) => {
    const prev = arena.dealt
    hit(e, z, ...args)
    if (z.k === k) {
      poison ??= e.poison
      first ??= z.d
      delta ??= arena.dealt - prev
    }
  }
  while (!trial.step()) {
    if (arena.accepted) cd ??= arena.cds[0]
    if (arena.hero.mp < real.stats.mp) paid ??= real.stats.mp - arena.hero.mp
  }
  if (k === 83) {
    assert(g.ready.some((b) => b.skill === k))
    g.wishes.push(a.id)
    near((g.stats.strike - real.stats.strike) * 100, rows[0].n)
    assert.equal(real.stats.mp - g.stats.mp, rows[2].n)
  } else {
    assert(arena.dealt > 0)
    near(paid, rows[2].n)
    if (k === 4) near(poison, rows.find((v) => v.name === '每層毒／秒').n)
    near(delta, rows[0].n)
    near(first * (s === 86 ? 0.4 : 1), rows[0].n)
    if (autoOf(real.build) === undefined) near(cd, rows[1].n)
    else assert(g.circuits.some((b) => b.skill === k))
  }
  console.log(
    skills[k].name,
    base,
    supports[s].name,
    rows.slice(0, 3).map((v) => v.n),
    { first, delta, cd },
  )
}
