// Run from repository root with Node and ImageMagick 7. The four PNGs are the source of truth.
import { execFileSync } from 'node:child_process'
import { mkdtempSync, readFileSync, writeFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { createHash } from 'node:crypto'
const hash = (p) => createHash('sha256').update(readFileSync(p)).digest('hex')
const dir = mkdtempSync(tmpdir() + '/armory-')
const magick = (...args) => execFileSync('magick', args)
const atlas = 'public/armory-v3.webp'
const manifest = { version: 3, tile: 192, columns: 6, sources: {}, sprites: [] }
function pack(name, x, y, ids) {
  const source = 'assets/armory/' + name + '.png'
  manifest.sources[name] = hash(source)
  ids.forEach((id, i) => {
    const col = i % (x.length - 1),
      row = Math.floor(i / (x.length - 1))
    const crop = x[col + 1] - x[col] + 'x' + (y[row + 1] - y[row]) + '+' + x[col] + '+' + y[row]
    const out = dir + '/' + id + '.png'
    magick(
      source,
      '-crop',
      crop,
      '+repage',
      '-trim',
      '+repage',
      '-resize',
      '180x180',
      '-gravity',
      'center',
      '-background',
      'none',
      '-extent',
      '192x192',
      '-strip',
      out,
    )
    manifest.sprites[id] = { id, name, crop }
  })
}
pack('pilot', [0, 627, 1254], [0, 625, 1254], [20, 24, 0, 13])
pack('armor', [0, 362, 724, 1086, 1448], [0, 360, 719, 1086], [21, 22, 23, 25, 26, 27, 28, 29, 30, 31, 32, 33])
pack('powers', [0, 418, 836, 1254], [0, 397, 790, 1254], [1, 2, 3, 4, 5, 6, 7, 8, 9])
pack('aids', [0, 418, 836, 1254], [0, 397, 784, 1254], [10, 11, 12, 14, 15, 16, 17, 18, 19])
const files = Array.from({ length: 34 }, (_, id) => dir + '/' + id + '.png')
magick(
  'montage',
  ...files,
  '-background',
  'none',
  '-geometry',
  '192x192+0+0',
  '-tile',
  '6x6',
  '-quality',
  '94',
  '-define',
  'webp:method=6',
  atlas,
)
manifest.sha256 = hash(atlas)
writeFileSync('assets/armory/manifest.json', JSON.stringify(manifest, null, 2) + '\n')
magick(atlas, '-background', '#0c1623', '-alpha', 'remove', '-resize', '576x576', '/tmp/small.png')
rmSync(dir, { recursive: true })
