import { build } from 'esbuild'
import { writeFileSync } from 'node:fs'
const bundle = await build({
  stdin: {
    contents: ['gmData', 'regalia', 'items', 'astral', 'deep']
      .map((n) => "export * from './src/" + n + "'")
      .join(';'),
    resolveDir: process.cwd(),
  },
  bundle: true,
  format: 'esm',
  write: false,
})
const { frames, uniques, artId, byId, legends, depths, skies } = await import(
  'data:text/javascript;base64,' + Buffer.from(bundle.outputFiles[0].contents).toString('base64')
)
const rows = []
function add({ slot, index, base }, u) {
  const { name, legend, seal } = u ?? {}
  const id = artId({ slot, base: base.name, code: base.code, seal })
  const mark = byId.get(seal)
  rows.push({
    id:
      legend === undefined
        ? id
        : 1536 + (legend < 3 ? legend * 59 + frames.findIndex((f) => f.base === base) : 174 + legend),
    slot,
    index,
    model: base.model ?? index + 1,
    base: base.name,
    name: name ?? base.name,
    attack: base.attack,
    legend,
    seal,
    style: mark?.style,
    desc: mark?.desc ?? legends[legend]?.desc,
    design: mark?.design,
  })
}
frames.forEach((f) => add(f))
uniques.forEach((u) => add(u.frame, u))
for (const u of uniques.slice(0, 3)) for (const f of frames.slice(1)) add(f, u)
console.log(frames.length, uniques.length, depths.length, Object.keys(skies).length)
if (new Set(rows.map((x) => x.id)).size !== 446) throw Error('catalog')
writeFileSync('public/regalia.json', JSON.stringify(rows))
