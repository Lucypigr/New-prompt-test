import type { Item, Mod } from './items'

// Permanent indices. Derived modifiers are never serialized in Item.mods.
type Rune = { name: string; mods: Mod[] }
export const chants: Rune[] = [
  {
    name: '映刃',
    mods: [
      ['close', 0.09],
      ['impact', 0.08],
    ],
  },
  {
    name: '馭風',
    mods: [
      ['shot', 0.09],
      ['speed', 0.024],
    ],
  },
  {
    name: '燈語',
    mods: [
      ['command', 0.055],
      ['minionCrit', 0.025],
    ],
  },
  {
    name: '霜燼',
    mods: [
      ['fire', 0.08],
      ['cold', 0.08],
      ['shock', 0.08],
    ],
  },
  {
    name: '蓄潮',
    mods: [
      ['shield', 9],
      ['recharge', 0.08],
    ],
  },
  {
    name: '守望',
    mods: [
      ['defense', 12],
      ['evasion', 12],
    ],
  },
  {
    name: '噬夢',
    mods: [
      ['poison', 0.1],
      ['affliction', 0.09],
    ],
  },
  {
    name: '回音',
    mods: [
      ['relayTempo', 0.035],
      ['hymn', 0.04],
    ],
  },
]
export const depths: (Rune & { weight: number })[] = [
  { name: '沉寂', weight: 30, mods: [] },
  {
    name: '裂心',
    weight: 16,
    mods: [
      ['hp', -18],
      ['mp', -8],
    ],
  },
  { name: '銹蝕', weight: 12, mods: [['damage', -0.09]] },
  {
    name: '碎星',
    weight: 9,
    mods: [
      ['projectiles', 1],
      ['damage', -0.06],
    ],
  },
  {
    name: '骸王',
    weight: 8,
    mods: [
      ['command', 0.16],
      ['minion', 0.18],
      ['strike', -0.12],
    ],
  },
  {
    name: '空鳴',
    weight: 7,
    mods: [
      ['relayTempo', 0.11],
      ['hymn', 0.14],
      ['mp', -12],
    ],
  },
  {
    name: '淵甲',
    weight: 7,
    mods: [
      ['shield', 36],
      ['defense', 32],
      ['speed', -0.04],
    ],
  },
  {
    name: '狂徒',
    weight: 6,
    mods: [
      ['duet', 0.22],
      ['leech', 0.009],
      ['close', 0.16],
    ],
  },
  {
    name: '永燼',
    weight: 5,
    mods: [
      ['affliction', 0.32],
      ['fracture', 0.14],
      ['ritual', 0.16],
    ],
  },
]
const temperMods: Mod[] = [
  ['damage', 0.012],
  ['mp', 2],
  ['hp', 4],
  ['attackSpeed', 0.012],
  ['speed', 0.01],
  ['crit', 0.005],
  ['haste', 0.01],
]
export function polish(it: Item, n: number): Mod {
  const [k, v] = temperMods[it.slot]
  return [k, v * n]
}
export function layers(it: Item): Mod[] {
  return [
    ...(it.temper ? [polish(it, it.temper)] : []),
    ...(it.chant === undefined ? [] : chants[it.chant].mods),
    ...(it.abyss === undefined ? [] : depths[it.abyss].mods),
  ]
}
export function soundFrame(it: Item) {
  return (
    it.slot >= 0 &&
    it.slot < 7 &&
    !it.legacy &&
    !it.starter &&
    !it.inherited &&
    !it.relic &&
    it.mods.length > 0
  )
}
export function validLayers(it: Item) {
  if (it.temper === undefined && it.chant === undefined && it.abyss === undefined) return true
  return (
    soundFrame(it) &&
    (it.temper === undefined || (Number.isInteger(it.temper) && it.temper >= 1 && it.temper <= 4)) &&
    (it.chant === undefined || (it.level >= 8 && Number.isInteger(it.chant) && !!chants[it.chant])) &&
    (it.abyss === undefined || (it.level >= 12 && Number.isInteger(it.abyss) && !!depths[it.abyss]))
  )
}
export const source =
  '戰役第二章起清房掉落爐晶，普通房 35%、特殊房 70%、首領必得。第三章起首領 24% 另得淵核。異境每房必得爐晶，首領 55% 另得淵核。'
export function spoils(depth: number, zone: number, boss: boolean, special: boolean, random: () => number) {
  const loot: number[] = []
  if (zone >= 0 || (depth >= 2 && (boss || random() < (special ? 0.7 : 0.35)))) loot.push(16)
  if (boss && (zone >= 0 || depth >= 3) && random() < (zone >= 0 ? 0.55 : 0.24)) loot.push(17)
  return loot
}
