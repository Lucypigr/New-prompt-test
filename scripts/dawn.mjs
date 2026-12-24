// 9×9 line motifs. Each digit pair is a vertex, spaces lift the pen.
import {
  tile,
  tiles,
  save,
  line,
  poly,
  oval,
  rect,
  dot,
  spark,
  ink,
  w,
  metal,
  gold,
  ice,
  fire,
  jade,
  violet,
  leaf,
  ramp,
} from './pixel/paint.mjs'
const marks = [
  '07814352 0522 3746',
  '08608127 2544',
  '048474 614381 233502',
  '0330 0660 3882',
  '08054236618388',
  '4048 1177 1771 21314151',
  '0084 8448688884 8440',
  '0812 1870 5882 0412',
  '07808118 0448',
  '08245281 5284 5250',
  '0880 0271 1776 8153',
  '304120746358 0474',
  '4015874025 4148',
  '483636145064865648 3454',
  '08408808 4346',
  '041107817784 114777 1781',
  '0834487488 4430 4461',
  '125107874112 3334 5354 264768',
  '11454781736448 4552',
  '1130021626477862857071 4454',
  '4048 1474 1166 1761',
  '4837173130404362746648',
  '1140818638481711 2464',
  '0440 0448 0464 447048',
  '072142355281 555774',
  '014081753353770701 4345',
  '014681 074281 4084',
  '148452414715 4333',
  '084088 173571 4681',
  '173373765777 284868 314151',
  '118163483711 426246',
  '112275817644071126 176781',
  '407381456218341240',
  '14301272418277372714 3334 5354 3646',
  '0314516368 063564',
  '1084486034084310',
  '48251732614350637548',
  '4048 1474 1133 7755 1735 7153',
  '4014634840 3354',
  '0474481404 2446 6446',
  '073421315141 286374',
  '01157175 117175',
  '314031620484486231',
  '0804 0848 0844 4480',
  '0474 304060 324364',
  '0870 2863 5875',
  '0215747880 115577',
  '040848848004 40354468',
  '4048 1781 1177 4448',
  '088413 0844 8131',
  '0802687470 2671',
  '0844386280 143041',
  '0434468156 1484',
  '481217413454747148',
  '10747808 825447',
  '1140718658481711 4448',
  '0840486884 4451',
  '084481 111714 3177',
  '174081748717 4440',
  '024881 174481',
  '4048 0484 1177 1771 2167 6127',
  '08480325314163578068',
  '0246267148878602 3353',
  '1430417468482414 4484',
  '0474 04210227 84618167',
  '004448 8044 0444 8444',
  '004488 084480 4048 0484',
  '05122247362405 837661415283',
  '403016072848687140 113577 1761',
  '074008 1781 3884',
  '10408186481810 2464 4246',
  '413317252648758341 3647',
]
const storm = ramp('201443 302693 544bef 678afa 81dbff f7ef91 fffff2')
const pearl = ramp('171830 404363 707aa8 9ebcd4 c4edef fff4c5 ffffff')
const hues = { v: violet, b: ice, g: gold, f: fire, j: jade, a: leaf, s: storm, m: metal }
const palette =
  'vsgfgbmbfavsb fvsa fba bfvbsafvfv'.replaceAll(' ', '') +
  'gvfvjsfbav jgsa bjmfbbfgsf bvgbsj'.replaceAll(' ', '') +
  'sfvjvgbvbsjf'
function sigil(i, p, large) {
  const scale = large ? 2.3 : 1.28
  const strokes = marks[i]
    .split(' ')
    .map((r) => [...r].map((x, k) => Math.round((x - 4) * scale + 15.5 + (k % 2 ? 0.5 : 0))))
  for (const [dx, dy, c] of [
    [-1, 0, ink],
    [0, -1, ink],
    [1, 1, ink],
    [0, 2, ink],
    [1, 0, p[3]],
    [0, 1, p[4]],
    [0, 0, p[6]],
  ]) {
    for (const path of strokes) line(c, ...path.map((x, k) => x + (k % 2 ? dy : dx)))
  }
  if (large) for (const path of strokes.slice(0, 2)) spark(path[0], path[1], w, 1)
}
for (let i = 0; i < 72; i++) {
  const p = hues[palette[i]],
    holy = i >= 60,
    frame = holy ? pearl : p
  tile(i, () => {
    const count = i < 30 ? 5 + (i % 4) : i < 60 ? 8 : 10
    const pts = Array.from({ length: count }, (_, n) => {
      const a = (Math.PI * 2 * (n + (i < 30 ? ((i % 3) - 1) * 0.18 : 0.5))) / count - Math.PI / 2
      const r = holy && n % 2 ? 11 : 14
      return [
        Math.round(15.5 + Math.cos(a) * r * (i < 30 ? 0.79 + (i % 3) * 0.08 : 1)),
        Math.round(15.5 + Math.sin(a) * r),
      ]
    })
    const inner = pts.map(([x, y]) => [Math.round(16 + (x - 16) * 0.64), Math.round(16 + (y - 16) * 0.64)])
    poly(p[1], ...pts.flat())
    pts.forEach((q, j) => {
      const b = (j + 1) % count,
        t = pts[b],
        bright = q[0] + q[1] < 29
      poly(frame[bright ? 4 : 2], ...q, ...t, ...inner[b])
      poly(frame[bright ? 3 : 1], ...q, ...inner[b], ...inner[j])
      line(frame[bright ? 6 : 4], ...q, ...t)
      line(frame[bright ? 5 : 3], ...q, ...inner[j])
      if (i >= 30 && j % 2 === 0) {
        oval(holy ? gold[4] : metal[3], ...q, 1.45)
        dot(w, ...q)
      }
    })
    poly(p[2], ...inner.flat())
    poly(p[1], ...inner.slice(0, Math.ceil(count / 2)).flat(), 13, 21, 9, 14)
    line(p[4], ...inner.flat(), ...inner[0])
    sigil(i, p, false)
    spark(...inner.at(-1), w, 2)
    if (holy) {
      line(gold[5], 12, 4, 16, 2, 20, 4)
      spark(16, 3, w)
    }
  })
  tile(72 + i, () => {
    for (let j = 14; j >= 1; j--)
      oval(j === 14 ? (holy ? gold : metal)[4] : j === 13 ? ink : p[j > 10 ? 0 : j > 7 ? 1 : 2], 16, 16, j)
    for (let j = 0; j < 8; j++) {
      const a = (j * Math.PI) / 4 + i
      line(
        p[j % 2 ? 2 : 3],
        16 + Math.cos(a) * 11,
        16 + Math.sin(a) * 11,
        16 + Math.cos(a + 0.8) * 8,
        16 + Math.sin(a + 0.8) * 8,
      )
    }
    sigil(i, p, true)
    if (holy) for (const x of [4, 28]) spark(x, 16, gold[5])
  })
}
for (let i = 0; i < 16; i++)
  tile(144 + i, () => {
    const p = i % 8 < 4 ? fire : ice,
      f = i >= 8 ? gold : metal,
      j = i % 4
    const r = [8, 10, 11, 9][j]
    oval(f[2], 16, 19, r + 1, 10)
    oval(f[5], 16, 18, r, 9)
    rect(f[4], 12, 5, 9, 9)
    oval(p[0], 16, 19, r - 1, 9)
    oval(p[2], 16, 20, r - 2, 7)
    oval(p[3], 16, 22, r - 3, 5)
    oval(p[4], 15, 23, r - 4, 3)
    line(p[5], 18 - r, 16, 21 - r, 15, 15, 16, 21, 15, 14 + r, 16)
    line(w, 17 - r, 20, 17 - r, 17, 19 - r, 14)
    rect(f[1], 10, 4, 13, 5)
    rect(f[4], 10, 5, 13, 2)
    rect(f[6], 11, 5, 4, 1)
    rect(gold[2], 12, 2, 9, 3)
    rect(gold[5], 13, 2, 6, 1)
    if (j === 1 || j === 3)
      for (const x of [5, 27]) {
        oval(f[4], x, 12, 3, 5)
        oval(ink, x, 12, 1, 3)
      }
    if (j >= 2) {
      rect(f[3], 9, 27, 15, 2)
      line(f[5], 10, 27, 22, 27)
      line(f[4], 6, 13, 16, 19, 26, 13)
    }
    if (i >= 8) {
      for (const x of [3, 29]) line(gold[5], x, 7, x, 19, 16, 28)
      sigil(60 + i - 8, pearl, false)
    }
    spark(11, 12, w)
  })
if (marks.length !== 72 || palette.length !== 72 || new Set(tiles.map((t) => t.join())).size !== 160)
  throw Error([marks.length, palette.length])
save('public/dawn.png')
