import { extraTips, staffTips } from './staffTips'
export const weapons = {
  sword: {
    name: '長劍 · 連斬',
    style: '扇形斬擊，連中兩次後重斬',
    range: 49,
    power: 19,
    interval: 0.3,
    duration: 0.25,
    contact: 0.08,
    energy: 6,
    icon: 56,
    sound: 'slash',
  },
  staff: {
    name: '法杖 · 潮光彈',
    style: '單發直線魔彈，命中或碰壁消散',
    range: 216,
    power: 23,
    interval: 0.51,
    duration: 0.38,
    contact: 0.14,
    energy: 5,
    icon: 58,
    sound: 'charge',
  },
  dagger: {
    name: '匕首 · 淬毒',
    style: '快速刺擊，疊毒侵蝕單敵',
    range: 35,
    power: 11,
    interval: 0.22,
    duration: 0.19,
    contact: 0.065,
    energy: 3,
    icon: 224,
    sound: 'sting',
  },
  axe: {
    name: '斧·斷首',
    style: '前方橫掃，非首領低於三成生命時雙倍傷害',
    range: 46,
    power: 28,
    interval: 0.49,
    duration: 0.39,
    contact: 0.15,
    energy: 9,
    icon: 225,
    sound: 'axe',
  },
  hammer: {
    name: '錘·碎地',
    style: '前方震地，定身非首領半秒',
    range: 51,
    power: 35,
    interval: 0.68,
    duration: 0.48,
    contact: 0.19,
    energy: 11,
    icon: 226,
    sound: 'hammer',
  },
  spear: {
    name: '槍·刺陣',
    style: '直線貫穿，距離40以上增傷五成',
    range: 63,
    power: 21,
    interval: 0.39,
    duration: 0.31,
    contact: 0.11,
    energy: 7,
    icon: 227,
    sound: 'spear',
  },
  bow: {
    name: '弓·穿雲',
    style: '貫穿前兩名敵人',
    range: 259,
    power: 25,
    interval: 0.55,
    duration: 0.43,
    contact: 0.16,
    energy: 7,
    icon: 228,
    sound: 'bow',
  },
  wand: {
    name: '魔杖·散火',
    style: '扇射三枚火星，同一敵人只受一次傷害',
    range: 147,
    power: 16,
    interval: 0.41,
    duration: 0.33,
    contact: 0.12,
    energy: 5,
    icon: 229,
    sound: 'wand',
  },
  greatsword: {
    name: '巨劍·壓斬',
    style: '廣角重斬，站定出手增傷四成',
    range: 55,
    power: 32,
    interval: 0.61,
    duration: 0.46,
    contact: 0.18,
    energy: 10,
    icon: 230,
    sound: 'greatsword',
  },
  scythe: {
    name: '鐮·勾魂',
    style: '扇掃拉近非首領敵人',
    range: 54,
    power: 21,
    interval: 0.44,
    duration: 0.35,
    contact: 0.13,
    energy: 7,
    icon: 231,
    sound: 'scythe',
  },
  crossbow: {
    name: '弩·連矢',
    style: '連射兩矢，兩矢合計僅回能一次',
    range: 197,
    power: 17,
    interval: 0.64,
    duration: 0.48,
    contact: 0.16,
    energy: 8,
    icon: 232,
    sound: 'crossbow',
  },
  halberd: {
    name: '戟·退潮',
    style: '環掃一周，震退非首領敵人',
    range: 45,
    power: 24,
    interval: 0.54,
    duration: 0.42,
    contact: 0.16,
    energy: 8,
    icon: 233,
    sound: 'halberd',
  },
  fist: {
    name: '空手 · 直拳',
    style: '貼身快速打擊單一目標',
    range: 26,
    power: 10,
    interval: 0.25,
    duration: 0.21,
    contact: 0.075,
    energy: 4,
    icon: 59,
    sound: 'punch',
  },
} as const
export type Weapon = keyof typeof weapons
export const facing = (angle: number) =>
  Math.round((Math.atan2(Math.sin(angle), Math.abs(Math.cos(angle))) * 4) / Math.PI)
export const ranged = (k: Weapon) => k === 'staff' || k === 'bow' || k === 'wand' || k === 'crossbow'
export function attackScale(st: { rules?: string[]; armor?: number }) {
  return st.rules?.includes('anvil') ? 1 + 2.5 * (st.armor ?? 0) : 1
}
export function basicDamage(
  kind: Weapon,
  st: {
    rules?: string[]
    armor?: number
    duet?: number
    edge?: number
    strike?: number
    damage: number
    bonus?: import('./stars').Bonus
    fire?: number
    poison?: number
  },
) {
  return (
    attackScale(st) *
    (st.rules?.includes('bell') ? 1.55 : 1) *
    (st.rules?.includes('frost') && ranged(kind) ? 1.5 : 1) *
    (st.rules?.includes('legion') ? 0.45 : 1) *
    (weapons[kind].power + (st.edge ?? 0)) *
    st.damage *
    (1 + (st.strike ?? 0)) *
    (1 +
      (st.duet ?? 0) +
      (st.bonus?.basic ?? 0) +
      (ranged(kind) ? (st.bonus?.far ?? 0) : (st.bonus?.close ?? 0))) *
    (1 + (kind === 'dagger' ? (st.poison ?? 0) : kind === 'wand' ? (st.fire ?? 0) : 0))
  )
}
export function muzzle(a: number, kind: Weapon = 'staff') {
  const sector = facing(a),
    [x, y] = (kind === 'bow' || kind === 'wand' || kind === 'crossbow' ? extraTips[kind] : staffTips)[
      sector + 2
    ]
  return { x: Math.abs(sector) !== 2 && Math.cos(a) < 0 ? -x : x, y }
}
export function attackInfo(st: {
  off?: Weapon
  weapon?: Weapon
  bonus?: import('./stars').Bonus
  attackSpeed?: number
  haste: number
  damage: number
  area: number
  gift?: number
}) {
  const kind = st.weapon ?? 'sword',
    w = weapons[kind]
  return {
    ...w,
    reach: Math.round(w.range * (kind === 'sword' ? st.area : 1)),
    hit: +basicDamage(kind, st).toFixed(1),
    seconds: +(w.interval / ((st.off ? 1.1 : 1) * st.haste * (1 + (st.attackSpeed ?? 0)))).toFixed(2),
    gain: Math.max(0, w.energy + (st.bonus?.gain ?? 0) + (st.gift === 1 ? 5 : 0)),
  }
}
