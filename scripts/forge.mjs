// Original 64-unit vector silhouettes and engraved rune paths.
import { mkdirSync, writeFileSync } from 'node:fs'
mkdirSync('public/forge', { recursive: true })
const rune = [
  'M31 15Q44 24 36 30L43 27Q51 42 32 48Q14 44 23 28L27 35Q33 31 31 15ZM32 36L28 43L35 43Z',
  'M32 16V48M18 24L46 40M18 40L46 24M26 20L32 25L38 20M26 44L32 39L38 44',
  'M36 15L20 35H30L27 49L45 27H34Z',
  'M34 18C11 22 18 44 32 42C56 39 39 14 28 27C21 37 38 38 35 30M31 47L39 41L29 39',
  'M32 15Q13 39 25 45Q37 53 43 40Q44 32 32 15ZM27 34Q31 32 30 39M36 31L38 35',
  'M16 35L26 26L30 39L35 20L39 36L48 29M21 43H43',
  'M21 28Q32 10 43 28V45L36 41L32 47L27 41L21 45ZM26 29L29 32M38 29L35 32',
  'M20 44L42 22M21 36L19 28L27 29M28 45L28 38L36 40M35 21L42 22L43 29',
  'M32 45V20M25 27L32 20L39 27M27 43L19 31H25M37 43L45 31H39',
  'M19 45L44 20M33 20H44V31M21 26L37 42',
  'M34 24C27 14 13 31 24 36L30 31M30 40C37 50 51 33 40 28L34 33M26 38L38 26',
  'M32 46V32L20 20M32 32L44 20M20 27V20H27M37 20H44V27',
  'M20 28V20H28M36 20H44V28M20 36V44H28M36 44H44V36M27 32H37M32 27V37',
  'M20 29Q28 13 42 26L36 27M44 35Q36 51 22 38L28 37',
  'M20 28L38 28L33 21M44 36L26 36L31 43',
  'M32 17L35 29L46 32L35 35L32 47L29 35L18 32L29 29Z',
  'M23 20H41L24 44H40ZM23 44L41 20',
  'M20 42L30 32L20 22M32 42L42 32L32 22',
  'M22 33Q17 17 32 19Q47 17 42 33L37 37V43H27V37ZM26 29H28M36 29H38',
  'M32 22V17M28 17H36M32 29V35L38 39M32 23A11 11 0 1 0 33 23',
]
const shapes = [
  'M13 48L19 54L54 13L54 6L46 8ZM11 35L30 53L26 58L6 39Z',
  'M12 56L38 21L43 25L18 60ZM29 9L41 14L54 5L56 22L44 31L33 25Z',
  'M10 45L13 22Q32 -2 51 22L54 45L40 55L39 36L46 27L34 30L32 56L30 30L18 27L25 36L24 55Z',
  'M9 20L22 29L32 9L42 29L55 20L48 47L32 53L16 47Z',
  'M7 21L17 9L27 15H37L47 9L57 21L49 32L45 29L47 50L32 57L17 50L19 29L15 32Z',
  'M7 33L15 12L25 8L32 19L39 8L49 12L57 33L48 36L45 26L52 54L34 50L32 40L30 50L12 54L19 26L16 36Z',
  'M14 23L18 11L25 19L28 7L34 17L41 10L43 22L52 19L49 34L43 39L46 54L22 55L21 40L10 30Z',
  'M18 10L48 13L44 27L50 50L33 57L14 49L21 28Z',
  'M22 9L48 10L43 34L51 52L13 54L10 46L27 35Z',
  'M18 8L46 11L45 40L54 49L51 56L13 56L11 45L24 36Z',
  'M32 10A22 22 0 1 0 32.1 10ZM32 22A14 14 0 1 1 31.9 22Z',
  'M32 16A19 19 0 1 0 32.1 16ZM32 23A12 12 0 1 1 31.9 23ZM12 9L30 16L16 25ZM52 9L34 16L48 25Z',
  'M12 10L32 27L52 10L41 32L46 43L32 58L18 43L23 32Z',
  'M13 7L32 24L51 7L40 27L53 35L40 40L32 58L24 40L11 35L24 27Z',
]
const details = [
  'M20 45L49 12',
  'M17 53L38 25M33 17L44 25L53 19',
  'M15 22L32 17L49 22M15 34L19 41M49 34L45 41',
  'M15 35L32 44L49 35M18 42L32 49L46 42',
  'M17 16L32 27L47 16M20 33L32 40L44 33M20 41L32 48L44 41',
  'M20 11L39 36M46 11L20 43M19 36H46',
  'M18 25L44 29M22 39L43 36M23 46L44 43',
  'M21 18L44 21M21 32L46 41M20 41L46 49',
  'M27 18H45M25 26L44 30M14 48H47',
  'M22 15L44 20M24 25L44 30M14 50H47',
  'M13 33Q14 43 24 48M51 33Q50 43 40 48',
  'M17 37L24 46M47 37L40 46',
  'M24 43L32 51L40 43',
  'M17 35H47M32 25V50',
]
const stones = [
  [19, 45],
  [44, 17],
  [32, 20],
  [32, 34],
  [32, 31],
  [32, 27],
  [33, 33],
  [33, 30],
  [35, 22],
  [35, 25],
  [32, 14],
  [32, 17],
  [32, 39],
  [32, 35],
]
const palette = ['#f65b26', '#46d8ff', '#9b89ff', '#48ecc7', '#87cc36', '#fdad48', '#59c5a7', '#e378ff']
const path = (d, fill, stroke, w = 1) =>
  '<path d="' + d + '" fill="' + fill + '" stroke="' + stroke + '" stroke-width="' + w + '"/>'
for (let i = 0; i < 34; i++) {
  const k = i - 20,
    color = palette[i % 8],
    gold = '#e7b760',
    light = '#fff2c2'
  let body = ''
  if (i < 20) {
    const ring = i < 8 ? 'M32 4L53 15L59 36L45 55L20 57L5 34L11 15Z' : 'M32 5L56 31L32 59L8 31Z'
    body =
      path(ring, 'url(#gem)', gold, 2) +
      path('M13 22L32 7L51 22L32 16Z', '#ffffff55', 'none') +
      path('M19 43L32 54L46 43L32 49Z', color, 'none') +
      path(rune[i], 'none', '#080d20', 5) +
      path(rune[i], 'none', light, 2.8)
  } else {
    const [x, y] = stones[k]
    body =
      path(shapes[k], 'url(#metal)', '#091221', 6) +
      path(shapes[k], 'url(#metal)', gold, 2) +
      path(details[k], 'none', '#0d1a31', 4) +
      path(details[k], 'none', light, 1.6) +
      `<g transform="translate(${x},${y})">` +
      path('M0 -8L7 0L0 8L-7 0Z', '#352239', gold, 1.5) +
      path('M0 -5L4 0L0 5L-4 0Z', color, 'none') +
      path('M0 -5L-3 0H0Z', light, 'none') +
      '</g>'
  }
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="96" height="96" stroke-linejoin="round" stroke-linecap="round" fill-rule="evenodd"><defs><linearGradient id="metal" x2="1" y2=".65"><stop stop-color="#d9ebee"/><stop offset=".3" stop-color="#7793b2"/><stop offset=".45" stop-color="#2a3451"/><stop offset=".72" stop-color="${k % 2 ? '#564377' : '#2f6875'}"/><stop offset="1" stop-color="#111023"/></linearGradient><linearGradient id="gem" x2=".65" y2="1"><stop stop-color="#fffadc"/><stop offset=".27" stop-color="${color}"/><stop offset=".71" stop-color="#121834"/><stop offset="1" stop-color="${color}"/></linearGradient></defs>${body}</svg>`
  writeFileSync('public/forge/' + i + '.svg', svg)
}
