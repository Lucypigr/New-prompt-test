import { province } from './frontier'
import type { Item, Mod, Key, Affix } from './items'
import { row, type Rule } from './inscriptions'

export const skies = {
  eclipse: {
    name: '星蝕',
    glyph: '◐',
    color: '#dc9bff',
    note: '專屬詞佔一格，最多一條。重鑄、魔洗或稀洗可重抽。淨化、除詞會失去詞綴，底材仍可再洗。',
  },
  frozen: {
    name: '凝固',
    glyph: '❖',
    color: '#75f7eb',
    note: '首條永久凝固，佔用詞位與互斥組。調值、除詞與重洗只動其他詞。不可淨化。',
  },
  cast: { name: '星鑄', glyph: '✦', color: '#ffac68', note: '星鑄固有與代價均不佔詞位，淨化及重洗後保留。' },
}
export type Sky = keyof typeof skies
export const sky = (it?: Item | null) => (it?.sky ? skies[it.sky] : undefined)
export const badge = (it?: Item | null) => {
  const a = sky(it)
  return (it?.abyss !== undefined ? '侵蝕 · ' : '') + (a ? a.glyph + a.name + ' · ' : '')
}
export const pin = (it: Item, a: Affix) => it.sky === 'frozen' && it.affixes[0] === a
export const mark = (it: Item, a: Affix) => (pin(it, a) ? '❖ 凝固 ' : a.group === 'orbit' ? '◐ 星蝕 ' : '')
export const immutable = (it: Item) => (it.sky === 'frozen' ? it.affixes.slice(0, 1) : [])
export const signature = (a: Affix) => [a.name, a.tier, a.value].join('/')
export const hunts = ['frozen', 'cast', 'frozen', 'eclipse', 'frozen', 'cast', 'eclipse', 'eclipse'] as const
export const odds = (depth: number, zone: number, quality: number) =>
  zone >= 0 ? [0.0018, 0.075, 0.48][quality] : depth >= 3 ? [0.001, 0.045, 0.32][quality] : 0
export function chooseSky(zone: number, random: () => number): Sky {
  if (zone >= 0 && random() < 0.6) return hunts[province(zone)]
  const n = random()
  return n < 0.45 ? 'frozen' : n < 0.78 ? 'eclipse' : 'cast'
}
// Separate from normal rules and bench recipe IDs. Every base has a legal starter at level 12.
const high = (
  side: '前' | '後',
  name: string,
  key: Key,
  weight: number,
  slots: number[],
  min: number,
  amount: number,
  tag?: string,
  pair?: Key,
): Rule => {
  const v = (n: number) => +(amount * n).toFixed(3)
  return row(
    side,
    name,
    key,
    'orbit',
    weight,
    slots,
    [
      [min, v(0.45), v(0.6), 60],
      [min + 5, v(0.65), v(0.8), 30],
      [min + 10, v(0.85), amount, 10],
    ],
    tag,
    pair,
  )
}
export const orbits: Rule[] = [
  high('前', '逆芒', 'fracture', 13, [0, 3, 5], 12, 0.23),
  high('後', '獵群', 'command', 10, [0, 1, 6], 12, 0.29),
  high('後', '回路', 'relayTempo', 8, [1, 5, 6], 15, 0.16),
  high('前', '曙禱', 'hymn', 10, [1, 2, 6], 12, 0.28),
  high('後', '交鋒', 'duet', 12, [3], 12, 0.34),
  high('前', '裂陣', 'close', 9, [0], 14, 0.26, '近兵', 'breaker'),
  high('前', '饑焰', 'fire', 11, [0, 5], 15, 0.29, undefined, 'affliction'),
  high('前', '極光', 'cold', 11, [1, 5, 6], 14, 0.25, undefined, 'shock'),
  high('後', '雷弦', 'shot', 9, [0], 12, 0.32, '弦器', 'impact'),
  high('前', '集束', 'arc', 9, [0], 12, 0.31, '秘器', 'magic'),
  high('後', '琉璃壁', 'recharge', 12, [2, 4], 12, 0.26, undefined, 'shieldRate'),
  high('前', '鳴鋼', 'plateRate', 10, [1, 2, 3, 4], 13, 0.3, '重裝', 'impact'),
  high('後', '逐影', 'evadeRate', 10, [1, 2, 3, 4], 13, 0.25, '輕裝', 'roll'),
  high('前', '伏星', 'trap', 9, [3, 4], 12, 0.29, undefined, 'field'),
  high('後', '蝕骨', 'poison', 9, [4, 5], 16, 0.27, undefined, 'affliction'),
]
export type Inlay = { title: string; mods: Mod[] }
export const inlays: Record<string, Inlay> = {
  近兵: {
    title: '雙牙',
    mods: [
      ['duet', 0.13],
      ['close', 0.15],
      ['hp', -12],
    ],
  },
  弦器: {
    title: '流矢',
    mods: [
      ['projectiles', 1],
      ['damage', -0.09],
    ],
  },
  秘器: {
    title: '無眠',
    mods: [
      ['relayTempo', 0.1],
      ['magic', 0.12],
      ['mp', -14],
    ],
  },
  頭盔: {
    title: '魂冠',
    mods: [
      ['command', 0.13],
      ['minionCrit', 0.045],
      ['hp', -14],
    ],
  },
  重裝: {
    title: '城垣',
    mods: [
      ['defense', 28],
      ['speed', -0.045],
    ],
  },
  輕裝: {
    title: '空繭',
    mods: [
      ['shield', 34],
      ['hp', -20],
    ],
  },
  手套: {
    title: '殘響',
    mods: [
      ['fracture', 0.14],
      ['crit', -0.025],
    ],
  },
  鞋: {
    title: '風隙',
    mods: [
      ['evasion', 28],
      ['roll', 0.09],
      ['hp', -12],
    ],
  },
  戒指: {
    title: '黑曜',
    mods: [
      ['affliction', 0.21],
      ['impact', -0.1],
    ],
  },
  護符: {
    title: '朝聖',
    mods: [
      ['hymn', 0.18],
      ['mp', -12],
    ],
  },
}
export const effects = {
  command: '召喚物縮短攻擊間隔，除以 1 加此值，上限 35%。',
  relayTempo: '只縮短自動觸發的技能與觸發冷卻，上限 22%。仍受條件及消耗限制。',
  hymn: '強化戰技、減傷、加速、再生與召喚五種常駐增益，上限 40%。預留不變。',
  duet: '僅雙持普攻增傷，上限 40%。單持與技能無效。',
  fracture: '命中已燃燒、中毒、冰緩或感電的敵人時直擊增傷，上限 32%。多種異常只算一次。',
}
