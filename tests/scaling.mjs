import assert from 'node:assert/strict'
import { build } from 'esbuild'
const compiled = await build({
  stdin: {
    contents:
      "export * from './src/forge';export * from './src/market';export * from './src/stars';export * from './src/rifts';export * from './src/folio';export * from './src/codex';export * from './src/combat';export * from './src/inventory';export * from './src/items'",
    resolveDir: process.cwd(),
  },
  bundle: true,
  write: false,
  format: 'esm',
})
const {
  stock,
  craft,
  origins,
  common,
  Inventory,
  generate,
  scene,
  examples,
  activeIds,
  numbers,
  calculate,
  Combat,
  bases,
  skills,
  supports,
  sourceOf,
  directDamage,
  cooldown,
} = await import(
  'data:text/javascript;base64,' + Buffer.from(compiled.outputFiles[0].contents).toString('base64')
)
const base = { ...calculate(1, []), crit: 0, minionCrit: 0, weapon: 'sword' }
function first(skill, st = base, links = [], roll = 0.5) {
  const a = new Combat(
    () => true,
    () => {},
    () => {},
  )
  a.random = () => roll
  a.training = true
  a.spawn(0, 20, 0, 1)
  const b = { skill, supports: links }
  const hit = a.hit.bind(a)
  let result
  a.hit = (...args) => {
    const old = a.dealt
    hit(...args)
    result ??= a.dealt - old
  }
  for (let i = 0; i < 90 && result === undefined; i++)
    a.update(
      1 / 60,
      { x: 0, y: 0, action: i === 0 ? (skill === -1 ? -1 : 0) : -2, aim: 0, dash: false },
      st,
      [b],
    )
  assert.ok(result > 0, 'no hit ' + skill)
  return result
}
const cases = {}
for (const k of [0, 3, 6, -1]) {
  const hit = first(k)
  const row = (cases[skills[k]?.name ?? '普攻'] = { base: hit })
  for (const key of ['strike', 'magic', 'minion', 'fire', 'damage', 'affliction', 'crit']) {
    const value = first(k, { ...base, [key]: base[key] + 0.2 }, [], 0.1)
    row[key] = +value.toFixed(3)
    const applies =
      key === 'damage' ||
      (key === 'crit' && k !== 6) ||
      (key === 'fire' && k === 0) ||
      (key === 'strike' && (k === 3 || k === -1)) ||
      (key === 'magic' && k === 0) ||
      (key === 'minion' && k === 6)
    if (applies) assert.ok(value > hit, key + k)
    else assert.equal(value, hit, key + k)
  }
}
console.table(cases)
import { writeFileSync } from 'node:fs'
let seed = 177
Math.random = () => (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 2 ** 32
const near = (x, y) => assert.ok(Math.abs(x - y) < 0.001, x + ' vs ' + y)
const catalog = []
for (const [k, v] of skills.slice(0, 60).entries()) {
  const b = { skill: k, supports: [] }
  assert.equal(v.source, sourceOf(k))
  assert.ok(v.tags.includes(v.source))
  const ex = examples(activeIds[k], b, base)[1],
    trial = scene(ex)
  const arena = trial.arena
  const hit = arena.hit.bind(arena)
  // Snapshot before nested chain hits add to arena.dealt.
  let initial, firstDamage, actualCD, root
  arena.hit = (e, z, ...args) => {
    if (root !== undefined) firstDamage ??= arena.dealt - root
    if (z.k === k) {
      initial ??= z.d
      root ??= arena.dealt
    }
    const old = arena.dealt
    hit(e, z, ...args)
    if (z.k === k) firstDamage ??= arena.dealt - old
  }
  for (const e of arena.enemies) {
    e.tox = 0
    e.poison = 0
  }
  while (!trial.step()) {
    if (arena.accepted) actualCD ??= arena.cds[0]
  }
  const rows = numbers(ex)
  assert.ok(initial > 0, v.name)
  near(+rows.單擊基準, initial)
  near(+(rows.先咒後擊 ?? rows.單擊基準), firstDamage)
  near(+rows['冷卻 秒'], actualCD)
  near(+rows['冷卻 秒'], cooldown(b, base))
  for (const [source, key] of [
    ['攻擊', 'strike'],
    ['法術', 'magic'],
    ['召喚物', 'minion'],
  ]) {
    near(directDamage(b, { ...base, [key]: 0.25 }), initial * (source === v.source ? 1.25 : 1))
  }
  near(directDamage(b, { ...base, bonus: { spell: 0.25 } }), initial * 1.25)
  catalog.push([v.name, v.tags, initial, +rows['冷卻 秒'], firstDamage])
}
assert.equal(supports.length, 142)
for (const v of supports) assert.ok(v.tags && v.desc)
assert.equal(common.find((b) => b.name === '舍身').mod.spell, 0.25)
near(first(0, { ...base, fire: 0.4 }, [6]), 33)
near(first(0, { ...base, cold: 0.4 }, [6]), 46.2)
near(first(6, { ...base, crit: 1, leech: 0.03, bonus: { impact: 1 } }, [], 0.1), 22)
near(first(6, { ...base, minionCrit: 1 }, [], 0.1), 42.9)
near(first(8, { ...base, magic: 0.2, minion: 0.3 }), 17 * 1.2)
near(first(9, { ...base, magic: 0.2, minion: 0.3 }), 61 * 1.2)
near(first(-1, { ...base, weapon: 'staff', magic: 0.6 }), 23)
for (const training of [true, false]) {
  for (const n of [0, 4]) {
    const a = new Combat(
      () => true,
      () => {},
      () => {},
    )
    const st = { ...base, affliction: 0.2, bonus: { rot: 0.15 } }
    a.training = training
    a.spawn(0, 10, 0, 1)
    const target = a.enemies[0]
    target.hp = target.maxHp = 1e5
    a.update(1 / 60, { action: -2, aim: 0, x: 0, y: 0, dash: false }, st, [])
    target.curse = 4
    target.shock = 4
    a.hit(target, { s: [], k: n, d: 100, e: n, r: 1 }, 0)
    const before = a.dealt
    for (let j = 0; j < 60; j++) a.tickAilments(target, 1 / 60)
    near(a.dealt - before, (n === 0 ? 19 : 36) * 1.35 * 1.28 * 1.24)
  }
}
const db = new (class extends Map {
  getItem(k) {
    return this.get(k) ?? null
  }
  setItem(k, v) {
    this.set(k, v)
  }
})()
const characters = []
for (const [i, o] of origins.entries()) {
  const g = new Inventory(db, i + 1, i)
  const sample = () => g.builds.map((b) => +directDamage(b, g.stats).toFixed(3))
  const start = sample()
  for (let n = 0; n < 14; n++) g.gain(g.next)
  const end = sample()
  assert.ok(end[0] > start[0] && end.slice(1).every((d) => d === 0), o.name)
  const load = new Inventory(db, i + 1)
  assert.deepEqual(load.stats, g.stats)
  assert.deepEqual(load.builds, g.builds)
  characters.push([o.name, start, end])
}
const items = [],
  loot = new Set(),
  forge = new Set()
for (const [slot, list] of bases.entries())
  for (const t of list) {
    const it = generate(4, 0, slot, [], { base: t.name, rarity: 0, level: t.summit ? 30 : 25 })
    const st = calculate(
      1,
      Array.from({ length: 7 }, (_, i) => (slot === i ? it : null)),
    )
    assert.ok(Number.isFinite(st.damage))
    if (!slot) {
      const b = { skill: 3, supports: [] }
      const power = first(3, { ...st, crit: 0 })
      near(power, directDamage(b, st))
      const cd = cooldown(b, st)
      near(cooldown(b, { ...st, attackSpeed: 0.2 }), cd / 1.2)
      near(cooldown({ skill: 0, supports: [] }, { ...st, attackSpeed: 0.2 }), 0.48 / st.haste)
      items.push([t.name, +power.toFixed(3), +cd.toFixed(3), st.magic, st.minion])
    }
    for (let i = 0; i < 18; i++) {
      const next = craft(it, 8)
      for (const a of next.affixes) forge.add(a.key)
      for (const a of generate(5, 1, slot, [], { rarity: 2 }).affixes) loot.add(a.key)
    }
  }
const merchant = new Set(stock(new Inventory(db)).flatMap((l) => l.item.affixes.map((a) => a.key)))
for (const key of ['strike', 'magic', 'minion', 'minionCrit', 'attackSpeed', 'affliction']) {
  for (const list of [loot, forge, merchant]) assert.ok(list.has(key), key + ': ' + [...list])
}
console.log('60 legacy skills, 110 supports, 6 origins, loot, crafts, market, weapons, ailments passed')
if (process.env.REPORT)
  writeFileSync(
    'docs/scaling/checks.json',
    JSON.stringify(
      { cases, catalog, characters, items, supports: supports.map((v) => [v.name, v.tags]) },
      null,
      2,
    ) + '\n',
  )
if (process.env.OLD_ROOT) {
  const buildOld = await build({
    stdin: {
      contents:
        "export * from './src/combat';export * from './src/inventory';export * from './src/items';export * from './src/stars'",
      resolveDir: process.env.OLD_ROOT,
    },
    bundle: true,
    write: false,
    format: 'esm',
  })
  const old = await import(
    'data:text/javascript;base64,' + Buffer.from(buildOld.outputFiles[0].contents).toString('base64')
  )
  const records = []
  for (const [i, o] of origins.entries()) {
    const oldDb = new (class extends Map {
      getItem(k) {
        return this.get(k) ?? null
      }
      setItem(k, v) {
        this.set(k, v)
      }
    })()
    const original = new old.Inventory(oldDb, i + 1, i)
    original.gain(360)
    assert.ok(original.allocate(old.route(i, [], o.id + '-0-2', original.level)))
    for (const [slot, list] of old.bases.entries())
      for (const t of list) {
        const item = old.generate(6, 2, slot, [], { base: t.name, rarity: 2 })
        original.reserve.push(item)
      }
    original.save()
    const slotKey = [...oldDb.keys()].find((k) => k.endsWith('.hero.' + (i + 1)))
    const saved = oldDb.get(slotKey)
    const loaded = new Inventory(oldDb, i + 1)
    assert.ok(!loaded.failed)
    assert.deepEqual(loaded.path, original.path)
    assert.deepEqual([...loaded.verify()], [...original.verify()])
    assert.equal(
      saved,
      oldDb.get(slotKey + (JSON.parse(saved).inscriptions ? '.before-dawn' : '.before-inscriptions')),
    )
    assert.equal(JSON.parse(oldDb.get(slotKey)).inscriptions, 1)
    const strip = (items) =>
      JSON.parse(
        JSON.stringify(items, (k, v) => (k === 'old' || k === 'inherited' || k === 'xp' ? undefined : v)),
      )
    assert.deepEqual(strip(loaded.all()), strip(original.all()))
    assert.deepEqual(new Inventory(oldDb, i + 1).all(), loaded.all())
    for (const [j, b] of loaded.builds.entries()) {
      const prev = original.builds[j]
      records.push({
        origin: o.name,
        level: loaded.level,
        skill: skills[b.skill].name,
        previous: [old.directDamage(prev, original.stats), old.cooldown(prev, original.stats)],
        current: [directDamage(b, loaded.stats), cooldown(b, loaded.stats)],
      })
    }
  }
  writeFileSync('docs/matrix/legacy.json', JSON.stringify(records, null, 2) + '\n')
  console.log('Six actual prior-version saves, allocated stars and all bases preserved')
}
