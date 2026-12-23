import './pixel/arsenal.mjs'
import './pixel/deep.mjs'
import './pixel/gear.mjs'
import './pixel/stones.mjs'
import './pixel/actions.mjs'
import { save, tiles } from './pixel/paint.mjs'
import { createHash } from 'node:crypto'
import { readFileSync, writeFileSync } from 'node:fs'
if (tiles.filter(Boolean).length !== 197) throw Error('Incomplete atlas')
const file = 'public/relics-v7.png'
save(file)
const checksum = (path) => createHash('sha256').update(readFileSync(path)).digest('hex')
const sources = Object.fromEntries(
  ['paint', 'gear', 'stones', 'actions', 'deep', 'arsenal'].map((name) => {
    const path = 'scripts/pixel/' + name + '.mjs'
    return [path, checksum(path)]
  }),
)
writeFileSync(
  'scripts/pixel/manifest.json',
  JSON.stringify({ file, sha256: checksum(file), sources }, null, 2) + '\n',
)
