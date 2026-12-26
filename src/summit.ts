import type { Mod, Item } from './items'
import type { Seal } from './regalia'
import type { Weapon } from './weapons'
import { row, type Rule } from './inscriptions'

// Order also indexes the persistent pity counters and the Regalia attachment page.
type Entry = [string, string, number, Mod, string, string, Mod, string, Weapon?, number?]
const table: Entry[] = [
  [
    'vesper',
    '斷潮鋸劍',
    0,
    ['close', 0.26],
    '赤雷裁決',
    '近戰技能暴擊在原地落雷，造成 85% 基礎傷害，每次施放一次',
    ['haste', -0.09],
    '熔鐘十二響',
    'sword',
    1,
  ],
  [
    'orrery',
    '雙軌星杖',
    0,
    ['relayTempo', 0.12],
    '萬象逆行',
    '自動觸發技能傷害 ×1.65，手動法術傷害 ×0.78',
    ['mp', -12],
    '鑄日會 · 封爐之戰',
    'staff',
    2,
  ],
  [
    'quill',
    '羽棘長弓',
    0,
    ['projectiles', 1],
    '碎月星群',
    '額外兩枚投射物（總加成上限三），投射技能單發傷害 ×0.82',
    ['crit', -0.025],
    '普通航圖 · 地區序號奇數',
    'bow',
    7,
  ],
  [
    'tiara',
    '懸骨額冠',
    1,
    ['command', 0.17],
    '千靈行列',
    '通常召喚上限 +1（最多九），每次召喚 +1，固定數量例外。召喚技能傷害 ×0.90',
    ['hp', -28],
    '百齒歸巢',
  ],
  [
    'bastion',
    '稜鏡重鎧',
    2,
    ['plateRate', 0.32],
    '不墜堡壘',
    '結算後將一半護甲轉為等量能量護盾，護盾延遲縮短 20%',
    ['speed', -0.08],
    '無主的冠冕',
  ],
  [
    'ouro',
    '蝕髓蛇戒',
    5,
    ['affliction', 0.22],
    '千瘴歸一',
    '持續異常傷害 ×1.8，直接命中傷害 ×0.75',
    ['hp', -22],
    '普通航圖 · 地區序號偶數',
  ],
  [
    'censer',
    '垂星香爐',
    6,
    ['hymn', 0.16],
    '靜默聖歌',
    '光環增幅額外 +24%（上限 40%），每 10 點實際增幅換取 8% 法術傷害',
    ['strike', -0.19],
    '遺星庭 · 無時審判',
  ],
]
export const summitBases = table.map(([code, name, slot, mod, , , , , attack, model], i) => ({
  code,
  name,
  slot,
  mod,
  attack,
  model,
  cap: slot === 1 ? 4 : slot >= 5 ? 0 : 6,
  art: 1760 + i,
  summit: true,
}))
export const dreams: Seal[] = table.map(([base, , slot, , name, desc, price], i) => ({
  id: 'apex-' + base,
  name,
  base,
  slot,
  desc,
  price,
  zone: [9, 78, -1, 0, 1, -1, 99][i],
  style: '極境傳奇',
  art: 1767 + i,
}))
export const summitSource = (i: number) => 'T15–20 · ' + table[i][7]
export function originText(it: Item) {
  const i = summitBases.findIndex((b) => b.code === it.code)
  const event = ['遺跡深鑿', '裂王', '', '棘藤留種', '遺跡淺掘', '', '夜蘭留種'][i]
  return i < 0 ? '' : '極境底材 · ' + summitSource(i) + (event && !it.seal ? ' 首領或' + event : ' 首領專屬')
}
export const peakRules: Rule[] = [
  row(
    '前',
    '登峰',
    'skillRank',
    'summit-rank',
    4,
    [0, 1, 6],
    [
      [32, 1, 1, 8],
      [35, 2, 2, 2],
    ],
  ),
  row('前', '裂星', 'projectiles', 'summit-flight', 5, [0, 6], [[33, 1, 1, 1]]),
  row(
    '前',
    '屠城',
    'close',
    'summit-blow',
    12,
    [0, 2, 5],
    [
      [30, 0.13, 0.18, 7],
      [35, 0.21, 0.27, 3],
    ],
    undefined,
    'impact',
  ),
  row(
    '前',
    '血疫',
    'poison',
    'summit-rot',
    12,
    [0, 5, 6],
    [
      [30, 0.12, 0.17, 7],
      [35, 0.18, 0.23, 3],
    ],
    undefined,
    'affliction',
  ),
  row(
    '前',
    '大軍',
    'minion',
    'summit-host',
    10,
    [0, 1, 6],
    [
      [30, 0.1, 0.13, 7],
      [35, 0.14, 0.18, 3],
    ],
    undefined,
    'command',
  ),
  row(
    '後',
    '晨鐘',
    'hymn',
    'summit-song',
    8,
    [1, 2, 6],
    [
      [30, 0.06, 0.09, 7],
      [35, 0.1, 0.13, 3],
    ],
    undefined,
    'recharge',
  ),
  row(
    '後',
    '逆時',
    'relayTempo',
    'summit-clock',
    8,
    [0, 1, 5],
    [
      [30, 0.04, 0.06, 7],
      [35, 0.07, 0.09, 3],
    ],
    undefined,
    'haste',
  ),
  row(
    '後',
    '雲壘',
    'shield',
    'summit-wall',
    12,
    [1, 2, 5],
    [
      [30, 16, 24, 7],
      [35, 25, 32, 3],
    ],
    undefined,
    'defense',
  ),
  row(
    '後',
    '靈火',
    'magic',
    'summit-flare',
    10,
    [0, 5, 6],
    [
      [30, 0.1, 0.14, 7],
      [35, 0.15, 0.2, 3],
    ],
    undefined,
    'fire',
  ),
]

import type { Atlas, Chart } from './charts'
import type { Sky } from './astral'
export const droughtLimit = [16, 16, 40, 16, 16, 40, 16]
export function bossPool(c: Chart, a: Atlas) {
  if (c.tier < 15) return
  const index = c.legend < 0 ? (c.zone % 2 ? 5 : 2) : [0, 4, 3, 1, 6][c.legend]
  const legend = c.legend >= 0
  const missed = a.drought?.[index] ?? 0
  const extra = c.tier - 15
  const chance = missed + 1 >= droughtLimit[index] ? 100 : (legend ? 4 : 1) + extra * (legend ? 0.6 : 0.2)
  const first = !a.best.some((t) => t >= 15) || (legend && a.best[c.zone] < 15)
  const base = first ? 100 : (legend ? 55 : 24) + extra * 4
  const level = c.tier + 15
  const currency = legend ? 16 : c.zone % 2 ? 17 : 16
  return {
    index,
    level,
    chance,
    base,
    missed,
    currency,
    coins: legend ? 2 : 1,
    coinChance: legend ? 100 : 25 + extra * 5,
  }
}
export function rewardText(c: Chart, a: Atlas) {
  const p = bossPool(c, a)
  if (!p) return ''
  const { index: i, level, chance, base, missed, currency, coins, coinChance } = p
  return (
    '<details class="project"><summary>極境追獵 · ' +
    dreams[i].name +
    '　' +
    +chance.toFixed(1) +
    '% ▾</summary>' +
    dreams[i].desc +
    '<br>最遲再勝 ' +
    (droughtLimit[i] - missed) +
    ' 場同池首領必掉，掉落後重計。<br>' +
    summitBases[i].name +
    ' · 物等 ' +
    level +
    ' · ' +
    base +
    '%　' +
    (currency === 16 ? '爐晶' : '淵核') +
    ' ×' +
    coins +
    ' · ' +
    coinChance +
    '%</details>'
  )
}
export function rollSummit(c: Chart, a: Atlas, random = Math.random) {
  const p = bossPool(c, a)
  if (!p) return
  const { index: i } = p
  const myth = random() * 100 < p.chance
  const base = random() * 100 < p.base
  const coins = random() * 100 < p.coinChance ? p.coins : 0
  const sky: Sky | undefined = base
    ? ([undefined, undefined, 'frozen', 'eclipse', 'cast'] as const)[Math.floor(random() * 5)]
    : undefined
  const drought = (a.drought ?? Array(7).fill(0)).slice()
  drought[i] = myth ? 0 : p.missed + 1
  return {
    ...p,
    coins,
    sky,
    drought,
    base: base ? summitBases[i] : undefined,
    dream: myth ? dreams[i] : undefined,
  }
}
