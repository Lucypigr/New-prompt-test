import { build } from 'esbuild'
import assert from 'node:assert/strict'
const { outputFiles } = await build({
  stdin: {
    contents: `export * from './src/folio';export * from './src/combat';export * from './src/items';export * from './src/codex'`,
    resolveDir: process.cwd(),
  },
  bundle: true,
  write: false,
  format: 'esm',
  platform: 'node',
})
const { scene, examples, numbers, gemIds, calculate, compatible, supportIndex, legends } = await import(
  'data:text/javascript;base64,' + Buffer.from(outputFiles[0].contents).toString('base64')
)
const random = Math.random
try {
  Math.random = () => {
    throw Error('global RNG')
  }
  assert.equal(gemIds.length, 142)
  for (const id of gemIds) {
    const pair = examples(id, undefined, calculate(1, []))
    const sid = supportIndex(id)
    if (sid >= 0) assert.ok(compatible(pair[1].build.skill, sid), 'compat ' + id)
    const hits = pair.map((ex) => {
      const trial = scene(ex)
      assert.doesNotMatch(JSON.stringify(numbers(ex)), /NaN|Infinity/)
      while (!trial.step()) {}
      return trial.arena.dealt
    })
    assert.ok(hits[1] > 0, 'no hit ' + id)
    if (id === 221) assert.equal(hits[0], 0)
    else assert.ok(hits[0] > 0, 'no hit before ' + id)
    if (
      [8, 9, 10, 11, 13, 15, 16, 18, 19, 202, 203, 205, 207, 214, 215, 216, 218, 222, 224, 225, 226].includes(
        id,
      )
    )
      assert.notEqual(hits[0], hits[1], 'missing effect ' + id)
  }
  console.log('142 paired simulations passed, isolated random')
} finally {
  Math.random = random
}
for (const [i, l] of legends.entries()) {
  if (l.innate === undefined) continue
  let linked = 0
  for (const [skill, id] of gemIds.slice(0, 30).entries()) {
    const current = { skill, supports: [] }
    const [raw, full] = examples(id, current, calculate(3, []), { legend: i })
    assert.deepEqual(raw.build.supports, [])
    if (!full.build.source) continue
    linked++
    assert.equal(full.build.free, 1)
    assert.deepEqual(full.build.supports, [l.innate])
    const pair = examples(gemIds[30 + l.innate], { skill, supports: [l.innate] }, calculate(3, []), {
      legend: i,
    })
    assert.equal(pair[0].build.free, 1)
    assert.equal(pair[1].build.free, undefined)
    assert.deepEqual(pair[1].build.supports, [l.innate])
  }
  assert.ok(linked)
}
const [base, modified] = examples(
  0,
  { skill: 0, supports: [0, 11] },
  calculate(1, []),
  { legend: 7 },
  (b) => ({
    ...b,
    tax: true,
    supports: [...b.supports, 5],
    free: b.free + 1,
  }),
)
assert.deepEqual(modified.build.supports, [0, 11, 1, 5])
assert.equal(numbers(modified)['消耗能量'], '17')
assert.equal(numbers(base)['消耗能量'], '10')
console.log('Innates, paid/free deduplication and stacked floor effects passed')
