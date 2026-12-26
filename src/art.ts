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
export const img = (n: number, it?: Item | null) =>
  '<ins aria-hidden="true" class="art" data-art="' +
  n +
  '" style="' +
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
  position(n % 256) +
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
