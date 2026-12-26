import pages from '../public/iconPages.json'
// Row-major indices are shared by DOM and Canvas. No per-item texture loads.
export const sheet = './relics-v7.png'
export const cells = 16
export { effectArt as effect } from './codex'
export const packed = (n: number) => (n === 20 || n === 21 ? n + 34 : n >= 192 && n < 202 ? n + 16 : n)
export const position = (n: number) =>
  (n % cells) * (100 / (cells - 1)) + '% ' + Math.floor(n / cells) * (100 / (cells - 1)) + '%'
import type { Item } from './items'
export function emblems(it: Item) {
  const marks = []
  if (it.sky) marks.push(['eclipse', 'frozen', 'cast'].indexOf(it.sky))
  if (it.abyss !== undefined) marks.push(3 + it.abyss)
  if (it.relic) marks.push(11 + it.relic)
  return marks
}
// Square portraits and narrow inventory projections share permanent art IDs.
// Keep world rendering and skill sprites on their original atlases.
const plates = new Map<number, string>()
for (const [page, ids] of pages.entries()) {
  const cols = page === 3 ? 12 : 16
  const rows = Math.ceil(ids.length / cols)
  const file = './gear-' + page + '.webp'
  const url =
    typeof document !== 'undefined' && document.baseURI?.startsWith('http')
      ? new URL(file, document.baseURI).href
      : file
  ids.forEach((id, i) => {
    const pos = ((i % cols) * 100) / (cols - 1) + '% ' + (Math.floor(i / cols) * 100) / (rows - 1) + '%'
    const property = page === 3 ? 'upright' : 'portrait'
    plates.set(
      id,
      (plates.get(id) ?? '') +
        '--' +
        property +
        ':url(' +
        url +
        ') ' +
        pos +
        '/' +
        cols * 100 +
        '% ' +
        rows * 100 +
        '% no-repeat;',
    )
  })
}
for (const [id, style] of plates) if (packed(id) !== id) plates.set(packed(id), style)

const original = (n: number) =>
  (n >= 1536
    ? 'background-image:url(./ancients.png);'
    : n >= 1280
      ? 'background-image:url(./oaths.png);'
      : n >= 1024
        ? 'background-image:url(./zenith.png);'
        : n >= 768
          ? 'background-image:url(./eclipse.png);'
          : n >= 512
            ? 'background-image:url(./dawn.png);'
            : n >= 256
              ? 'background-image:url(./treasury.png);'
              : '') +
  'background-position:' +
  position(n % 256)
export const img = (n: number, it?: Item | null, compact = false) => {
  const plate = compact ? undefined : plates.get(n)
  return (
    '<ins aria-hidden="true" class="art" data-art="' +
    n +
    '" ' +
    (plate ? 'data-plate style="' + plate : 'style="' + original(n)) +
    '">' +
    (it
      ? emblems(it)
          .map(
            (m, i) =>
              '<i style="pointer-events:none;display:block;position:absolute;right:' +
              i * 29 +
              '%;bottom:0;width:35%;aspect-ratio:1;background:url(./marks.png) ' +
              (m * 100) / 15 +
              '% 0/1600% 100%"></i>',
          )
          .join('')
      : '') +
    '</ins>'
  )
}
