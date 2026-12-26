import { originText, summitBases, peakRules } from './summit'
import { layers, chants, depths, polish } from './deep'
import { trades } from './myths'
import { effects as skyEffects, orbits, inlays, sky, signature, type Sky } from './astral'
import { uid, weighted } from './roll'
export { uid, weighted } from './roll'
import { rootLink, family } from './zenith'
import { holy, trigger, xpNeed } from './dawn'
import { rules, type Rule } from './inscriptions'
export { rules } from './inscriptions'
import { lootFloor } from './mines'
import { additions, pact, byId } from './regalia'
import type { Weapon } from './weapons'
import { isActive, activeIndex, supportIndex, gemIds, stoneArt } from './codex'
import { compatible, element, skills, supports, type Build, type Stats } from './combat'
import { realm } from './realms'

export const slots = ['武器', '頭盔', '護甲', '手套', '鞋', '戒指', '護符']
export const places = ['主手', ...slots.slice(1, 5), '戒指Ⅰ', slots[6], '戒指Ⅱ', '副手']
export const slotAt = (i: number) => (i === 7 ? 5 : i === 8 ? 0 : i)
export function single(it?: Item | null) {
  return !!it && it.slot === 0 && ['sword', 'axe', 'dagger', 'wand'].includes(bases[0][baseIndex(it)].attack!)
}
export function fitsPlace(set: (Item | null)[], it: Item, i: number) {
  if (!places[i] || slotAt(i) !== it.slot) return false
  if (i === 8) return single(set[0]) && single(it)
  return i !== 0 || !set[8] || single(it)
}
export const locationOf = (set: (Item | null)[], it: Item) =>
  set.includes(it) ? set.indexOf(it) : it.slot === 5 && set[5] && !set[7] ? 7 : it.slot
export const rares = ['普通', '魔法', '稀有', '傳奇']
export const colors = ['#dfded0', '#76caff', '#f3d273', '#ff9257']
export const labels = {
  command: '召喚攻速',
  relayTempo: '觸發冷卻縮減',
  hymn: '光環增幅',
  duet: '雙持普攻增傷',
  fracture: '異常追擊',
  hp: '生命',
  mp: '能量',
  damage: '全域傷害',
  strike: '攻擊傷害',
  magic: '法術傷害',
  minion: '召喚物傷害',
  minionCrit: '召喚物暴擊率',
  attackSpeed: '攻擊速度',
  affliction: '異常傷害',
  defense: '護甲值',
  plateRate: '護甲增幅',
  evasion: '閃避值',
  evadeRate: '閃避增幅',
  shield: '能量護盾',
  shieldRate: '護盾增幅',
  recharge: '護盾恢復速度',
  delayCut: '護盾延遲縮減',

  edge: '局部攻擊',
  flow: '額外每秒回能',
  gain: '額外普攻回能',
  roll: '閃避冷卻縮減',
  basic: '普攻傷害',
  shot: '投射技能傷害',
  close: '近戰傷害',
  field: '範圍技能傷害',
  spirit: '召喚與圖騰',
  arc: '射線與引導',
  trap: '陷阱傷害',
  stride: '位移傷害',
  hex: '幽系傷害',
  ritual: '持續技能傷害',
  breaker: '地裂傷害',
  impact: '玩家暴擊倍率加成',

  chillWard: '冰緩抗性',
  armor: '減傷',
  crit: '玩家暴擊率',
  speed: '移速',
  haste: '全域施速',
  regen: '每秒回血',
  leech: '吸血',
  fire: '火焰',
  cold: '冰霜',
  shock: '閃電',
  poison: '毒素',
  area: '範圍',
  skillRank: '技能成長等級',
  projectiles: '投射數',
}
export type Key = keyof typeof labels
export type Mod = [Key, number]
export type Affix = {
  side: '前' | '後'
  name: string
  group: string
  key: Key
  crafted?: true
  old?: boolean
  tier: number
  lo: number
  hi: number
  value: number
}
type OldRule = {
  side: Affix['side']
  name: string
  key: Key
  group: string
  weight: number
  slots: number[]
  min: number
  range: [number, number]
}
export type Socket = { type: '主' | '輔' | '通' | '聖'; group: number; gem?: Item }
export type Item = {
  temper?: number
  chant?: number
  abyss?: number
  sky?: Sky
  pin?: string
  id: string
  slot: number
  name: string
  base: string
  level: number
  rarity: number
  mods: Mod[]
  affixes: Affix[]
  sockets: Socket[]
  xp?: number
  quality?: number
  gem?: number
  relic?: number
  legend?: number
  seal?: string
  code?: string
  inherited?: boolean
  starter?: boolean
  legacy?: boolean
  locked?: boolean
  pos: number
}
export const shapes = [
  [1, 3],
  [2, 2],
  [2, 3],
  [2, 1],
  [1, 2],
  [1, 1],
  [1, 2],
]
export const shape = (it: Item) => shapes[it.slot] ?? [1, 1]
export const flat = (k: Key) =>
  [
    'hp',
    'mp',
    'defense',
    'evasion',
    'shield',
    'edge',
    'gain',
    'flow',
    'skillRank',
    'projectiles',
    'regen',
  ].includes(k)
export const integer = (k: Key) => flat(k) && k !== 'regen' && k !== 'flow'
export const value = (k: Key, v: number) =>
  +(v * (flat(k) ? 1 : 100)).toFixed(flat(k) ? 3 : 2) + (flat(k) ? '' : '%')
export const signed = (k: Key, v: number) => (v > 0 ? '+' : '') + value(k, v)
export const nameOf = (n: number) =>
  isActive(n) ? skills[activeIndex(n)].name : supports[supportIndex(n)].name
export const gem = (n: number): Item => {
  if (!Number.isInteger(n) || !gemIds.includes(n)) throw Error('寶石編號無效')
  return {
    id: uid(),
    slot: -1,
    gem: n,
    quality: 0,
    xp: 0,
    name: nameOf(n),
    rarity: 1,
    level: 1,
    base: family(n) ? family(n) + '寶石' : holy(n) ? '聖潔寶石' : isActive(n) ? '主動寶石' : '輔助寶石',
    mods: [],
    affixes: [],
    sockets: [],
    pos: -1,
  }
}
type Base = {
  summit?: boolean
  code?: string
  name: string
  mod: Mod
  cap: number
  attack?: Weapon
  art?: number
  model?: number
  unique?: number
}
export const bases: Base[][] = [
  [
    { name: '暮鋼長劍', attack: 'sword', mod: ['damage', 0.13], cap: 6 },
    { name: '迴聲法杖', attack: 'staff', mod: ['haste', 0.11], cap: 5 },
    { name: '幽棘匕首', attack: 'dagger', mod: ['poison', 0.21], cap: 4, art: 192, model: 3, unique: 3 },
    { name: '燼牙戰斧', attack: 'axe', mod: ['damage', 0.17], cap: 5, art: 193, model: 4, unique: 4 },
    { name: '鐵誓重錘', attack: 'hammer', mod: ['armor', 0.06], cap: 4, art: 194, model: 5, unique: 5 },
    { name: '霜棱槍', attack: 'spear', mod: ['crit', 0.065], cap: 5, art: 195, model: 6, unique: 6 },
    { name: '月杉弓', attack: 'bow', mod: ['damage', 0.13], cap: 4, art: 196, model: 7, unique: 7 },
    { name: '焰心短杖', attack: 'wand', mod: ['fire', 0.22], cap: 5, art: 197, model: 8, unique: 8 },
    { name: '白鋼巨劍', attack: 'greatsword', mod: ['area', 0.14], cap: 4, art: 198, model: 9, unique: 9 },
    { name: '暮鴉鐮', attack: 'scythe', mod: ['leech', 0.018], cap: 5, art: 199, model: 10, unique: 10 },
    { name: '獄機弩', attack: 'crossbow', mod: ['crit', 0.055], cap: 4, art: 200, model: 11, unique: 11 },
    { name: '金翎戟', attack: 'halberd', mod: ['area', 0.12], cap: 5, art: 201, model: 12, unique: 12 },
  ],
  [
    { name: '沉鐘盔', mod: ['armor', 0.05], cap: 4 },
    { name: '潮汐冠', mod: ['mp', 17], cap: 4 },
  ],
  [
    { name: '祈禱板甲', mod: ['armor', 0.085], cap: 6 },
    { name: '星紋法衣', mod: ['hp', 19], cap: 6 },
  ],
  [
    { name: '聖火護手', mod: ['haste', 0.08], cap: 4 },
    { name: '獵影腕甲', mod: ['crit', 0.05], cap: 4 },
  ],
  [
    { name: '游隼靴', mod: ['speed', 0.095], cap: 4 },
    { name: '苔石脛甲', mod: ['regen', 1.1], cap: 4 },
  ],
  [
    { name: '灰月戒', mod: ['crit', 0.045], cap: 0 },
    { name: '殘燭環', mod: ['leech', 0.008], cap: 0 },
  ],
  [
    { name: '晨星墜', mod: ['area', 0.12], cap: 0 },
    { name: '殉道聖印', mod: ['hp', 22], cap: 0 },
  ],
]
additions.forEach((row, i) => bases[i].push(...row))
for (const b of summitBases) bases[b.slot].push(b)
const all = [0, 1, 2, 3, 4, 5, 6],
  focus = [0, 1, 3, 5, 6],
  guard = [1, 2, 3, 4, 6]
const rule = (
  side: Affix['side'],
  name: string,
  key: Key,
  group: string,
  weight: number,
  slots: number[],
  min: number,
  lo: number,
  hi: number,
): OldRule => ({ side, name, key, group, weight, slots, min, range: [lo, hi] })
const retired = [
  rule('前', '赤燼', 'fire', 'element', 14, all, 1, 0.11, 0.18),
  rule('前', '凝霜', 'cold', 'element', 14, all, 1, 0.11, 0.18),
  rule('前', '雷鳴', 'shock', 'element', 14, all, 1, 0.11, 0.18),
  rule('前', '荊毒', 'poison', 'element', 14, all, 1, 0.11, 0.18),
  rule('前', '銳刃', 'damage', 'force', 17, focus, 1, 0.04, 0.075),
  rule('前', '汲魂', 'leech', 'sustain', 7, [0, 3, 5, 6], 3, 0.004, 0.007),
  rule('前', '鎮石', 'hp', 'vital', 24, guard, 1, 7, 14),
  rule('前', '星潮', 'area', 'reach', 13, all, 1, 0.05, 0.09),
  rule('前', '雙生', 'projectiles', 'reach', 3, [0, 3, 6], 7, 1, 1),
  rule('後', '獵隼', 'crit', 'aim', 16, focus, 1, 0.022, 0.042),
  rule('後', '遠泉', 'mp', 'reserve', 22, all, 1, 6, 12),
  rule('後', '鐵壁', 'armor', 'guard', 15, guard, 1, 0.022, 0.04),
  rule('後', '流風', 'haste', 'tempo', 19, all, 1, 0.026, 0.05),
  rule('後', '復甦', 'regen', 'sustain', 16, all, 1, 0.36, 0.65),
  rule('前', '破鋒', 'strike', 'specialty', 12, all, 1, 0.09, 0.15),
  rule('前', '秘文', 'magic', 'specialty', 12, all, 1, 0.09, 0.15),
  rule('前', '引魂', 'minion', 'specialty', 12, all, 1, 0.1, 0.17),
  rule('後', '連擊', 'attackSpeed', 'tempo', 9, focus, 1, 0.05, 0.09),
  rule('後', '靈視', 'minionCrit', 'aim', 9, focus, 1, 0.03, 0.055),
  rule('後', '腐蝕', 'affliction', 'ailment', 10, all, 1, 0.11, 0.19),
  rule('後', '輕羽', 'speed', 'stride', 12, [2, 4, 5], 2, 0.03, 0.06),
]
export const legends: { name: string; mods: Mod[]; desc: string; innate?: number; tags?: string }[] = [
  {
    name: '碎日',
    mods: [
      ['projectiles', 1],
      ['damage', -0.08],
    ],
    desc: '直接擊殺回能 4，投射數 +1，傷害 −8%',
  },
  {
    name: '遠鐘',
    mods: [
      ['area', 0.32],
      ['haste', -0.06],
    ],
    desc: '重斬使敵緩速 1 秒，範圍 +32%，施放速度 −6%',
  },
  {
    name: '血誓',
    mods: [
      ['leech', 0.016],
      ['crit', 0.05],
      ['hp', -14],
    ],
    desc: '半血以下直接命中增傷 20%，吸血 +1.6%，玩家暴擊率 +5%，生命 −14',
  },
  {
    name: '蛇后遺齒',
    mods: [['hp', -9]],
    desc: '毒與近戰技能內建汲霧，首次命中中毒敵人回復 4 生命。生命 −9',
    innate: 29,
    tags: '毒|近戰',
  },
  {
    name: '斷王遺恨',
    mods: [['mp', -8]],
    desc: '近戰／範圍相容技能內建擊殺觸發，擊殺引爆屍體。能量 −8',
    innate: 10,
    tags: '近戰|範圍',
  },
  {
    name: '沉鐘',
    mods: [['speed', -0.05]],
    desc: '範圍相容技能內建埋火，首次命中埋下延時火雷。移速 −5%',
    innate: 34,
    tags: '範圍',
  },
  {
    name: '逐雷者',
    mods: [['hp', -7]],
    desc: '位移／近戰相容技能內建躍電，閃避後一秒內首擊追加雷擊。生命 −7',
    innate: 26,
    tags: '位移|近戰',
  },
  {
    name: '遠星弦',
    mods: [['armor', -0.04]],
    desc: '投射相容技能內建穿透，額外貫穿三敵。減傷 −4%',
    innate: 1,
    tags: '投射',
  },
  {
    name: '燈下孿生',
    mods: [['mp', -12]],
    desc: '火／冰／雷相容技能內建重複施放，延遲再施放一次，威力62%。能量 −12',
    innate: 5,
    tags: '火|冰|閃電',
  },
  {
    name: '冬葬',
    mods: [['speed', -0.04]],
    desc: '近戰相容技能內建結霜，首擊冰緩，已冰緩則定身。移速 −4%',
    innate: 35,
    tags: '近戰',
  },
  {
    name: '渡夜人',
    mods: [['hp', -10]],
    desc: '持續／詛咒相容技能內建殘響標記，首擊詛咒使敵人兩秒內承傷增加28%。生命 −10',
    innate: 20,
    tags: '持續|詛咒',
  },
  {
    name: '碎鏡',
    mods: [['mp', -9]],
    desc: '投射相容技能內建分裂，首擊分岔，碎片威力58%。能量 −9',
    innate: 3,
    tags: '投射',
  },
  {
    name: '群靈旗',
    mods: [['hp', -8]],
    desc: '召喚／圖騰相容技能內建急召，攻擊間隔及壽命縮短30%。生命 −8',
    innate: 37,
    tags: '召喚|圖騰',
  },
]
export function baseIndex(it: Item) {
  return Math.max(
    0,
    bases[it.slot]?.findIndex((b) => (it.code ? b.code === it.code : b.name === it.base)) ?? 0,
  )
}
// Keep existing item/gem indices stable. Three shared legends also inherit the base geometry.
export function ancientArt(legend: number, slot: number, index: number) {
  const offset = slot === 0 ? index : 17 + (slot - 1) * 7 + index
  return 1536 + (legend < 3 ? legend * 59 + offset : 174 + legend)
}
export const artId = (it: Item) =>
  it.seal
    ? pact(it)!.art
    : it.gem !== undefined
      ? stoneArt(it.gem)
      : it.legend !== undefined
        ? ancientArt(it.legend, it.slot, baseIndex(it))
        : (bases[it.slot]?.[baseIndex(it)]?.art ?? 20 + it.slot * 2 + baseIndex(it))

export function profile(slot: number, index: number) {
  const base = bases[slot][index]
  if (base.summit)
    return {
      min: 30,
      required: 20,
      edge: slot === 0 ? 5 : 0,
      defense: slot === 1 ? 9 : slot === 2 ? 31 : 0,
      evasion: 0,
      shield: slot === 1 ? 19 : 0,
      tag:
        slot === 0
          ? base.attack === 'staff'
            ? '秘器'
            : base.attack === 'bow'
              ? '弦器'
              : '近兵'
          : slot === 1
            ? '輕裝'
            : slot === 2
              ? '重裝'
              : slot === 5
                ? '指環'
                : '墜飾',
    }
  const grade = base.code ? index - (slot === 0 ? 11 : 1) : 0
  const min = [1, 4, 8, 12, 16, 21][grade]
  const defense =
    slot > 0 && slot <= 4
      ? [
          [0],
          [8, 5, 9, 10, 14, 11, 16],
          [16, 10, 18, 17, 20, 19, 27],
          [4, 6, 7, 6, 9, 9, 12],
          [5, 7, 9, 8, 10, 10, 14],
        ][slot][index]
      : 0
  const dodge = slot === 4 && index === 0 ? 14 : slot === 3 && index === 1 ? 13 : 0
  const ward = index === 1 && slot !== 3 ? 1.4 : index === 5 ? 1 : 0
  const tag =
    slot === 0
      ? ['wand', 'staff'].includes(base.attack!)
        ? '秘器'
        : ['bow', 'crossbow'].includes(base.attack!)
          ? '弦器'
          : '近兵'
      : slot <= 4
        ? ['重裝', '輕裝', '重裝', '輕裝', '重裝', '輕裝', '重裝'][index]
        : slot === 5
          ? '指環'
          : '墜飾'
  return {
    min,
    defense,
    // Keep original armour values on existing bases. Light and hybrid pieces
    // earn a second defence instead of the heavier plate budget.
    evasion: defense * (index === 3 ? 2 : index === 4 ? 1 : 0) + dodge,
    shield: Math.round(defense * ward),
    tag,
    edge: slot === 0 ? [0, 1, 1, 2, 3, 4][grade] : 0,
    required: min >= 21 ? 5 : min >= 12 ? 3 : 1,
  }
}
export function protection(p: ReturnType<typeof profile>) {
  return [p.defense && '護甲 ' + p.defense, p.evasion && '閃避 ' + p.evasion, p.shield && '護盾 ' + p.shield]
    .filter(Boolean)
    .join(' · ')
}
export function edgeOf(it: Item) {
  return it.slot === 0 && !it.legacy
    ? profile(0, baseIndex(it)).edge + it.mods.reduce((a, [k, n]) => a + (k === 'edge' ? n : 0), 0)
    : 0
}
export const needLevel = (it: Item) =>
  it.inherited || it.legacy || it.starter || it.slot < 0 ? 1 : profile(it.slot, baseIndex(it)).required
const eclipseRules = [...rules, ...orbits]
const summitRules = [...rules, ...peakRules]
export const orbitRules = [...eclipseRules, ...peakRules]
export function eligible(slot: number, index: number, level: number, kind?: Sky) {
  const summit = bases[slot][index].summit
  const table = kind === 'eclipse' ? (summit ? orbitRules : eclipseRules) : summit ? summitRules : rules
  const tag = profile(slot, index).tag
  return table.filter((r) => r.slots.includes(slot) && level >= r.min && (!r.tag || tag === r.tag))
}
export function pool(it: Pick<Item, 'slot' | 'level' | 'rarity' | 'affixes' | 'sky'>, index: number) {
  return eligible(it.slot, index, it.level, it.sky).filter(
    (r) =>
      !it.affixes.some((a) => a.group === r.group) &&
      it.affixes.filter((a) => a.side === r.side).length < [0, 1, 3, 3][it.rarity],
  )
}
const pairs = new Map(orbitRules.filter((r) => r.pair).map((r) => [r.name, r.pair!]))
export function paired(a: Affix): Mod | undefined {
  const k = pairs.get(a.name)
  return k ? [k, a.value] : undefined
}
export const pairText = (a: Affix) => {
  const p = paired(a)
  return p ? ' ＋ ' + labels[p[0]] + signed(...p) : ''
}
export function validAffix(it: Item, a: Affix) {
  const match = (r: OldRule | Rule) =>
    r.name === a.name &&
    a.group === r.group &&
    a.side === r.side &&
    a.key === r.key &&
    r.slots.includes(it.slot) &&
    it.level >= r.min
  if (a.old) {
    const r = retired.find(match)
    const factor = ({ 1: 1.9, 2: 1.4, 3: 1 } as Record<number, number>)[a.tier]
    if (!it.inherited || !r || !factor || it.level < (a.tier === 1 ? 10 : a.tier === 2 ? 5 : 1)) return false
    const [lo, hi] = r.range.map((n) => (integer(a.key) ? Math.round(n * factor) : +(n * factor).toFixed(3)))
    return a.lo === lo && a.hi === hi
  }
  const t = eligible(it.slot, baseIndex(it), it.level, it.sky)
    .find(match)
    ?.tiers.find((t) => t.tier === a.tier)
  return t && it.level >= t.min && t.lo === a.lo && t.hi === a.hi
}
export function rollAffix(r: Rule, l: number, random = Math.random): Affix {
  const { tier, lo, hi } = weighted(
    r.tiers.filter((t) => t.min <= l),
    random,
  )
  const scale = integer(r.key) ? 1 : 1000
  return {
    name: r.name,
    key: r.key,
    group: r.group,
    side: r.side,
    tier,
    lo,
    hi,
    value: (Math.round(lo * scale) + Math.floor(random() * (1 + Math.round((hi - lo) * scale)))) / scale,
  }
}
export const historicalCap = (cap: number, level: number) => Math.min(cap, 3 + Math.floor((level + 1) / 3))
// Keep the v2 read ceiling separate from the crafting and drop progression.
export const socketCap = (cap: number, level: number) =>
  Math.min(cap, level >= 20 ? 6 : level >= 12 ? 5 : level >= 6 ? 4 : 3)
const holes = [
  [15, 30, 27, 20, 7, 1],
  [4, 25, 31, 26, 12, 2],
  [0, 12, 32, 32, 20, 4],
]
export function socketRoll(max: number, q: number, random = Math.random, exclude = 0) {
  if (!max) return 0
  const weights = holes[Math.min(2, q)].slice(0, max)
  if (exclude) weights[exclude - 1] = 0
  let draw = random() * weights.reduce((a, b) => a + b, 0)
  for (let i = 0; i < max; i++) if ((draw -= weights[i]) < 0) return i + 1
  return max
}
export function makeSockets(n: number, joined = 0, random = Math.random, quality = 0): Socket[] {
  let group = 0
  return Array.from({ length: n }, (_, i) => {
    const start = i === 0 || (i >= joined && random() >= [1, 1, 0.76, 0.58, 0.31, 0.19][i] + quality * 0.045)
    if (start && i) group++
    return { group, type: start ? (i === 0 ? '主' : '通') : random() < 0.25 ? '通' : '輔' }
  })
}
const pick = <T>(rng: () => number, arr: T[]) => arr[Math.floor(rng() * arr.length)]
export function inlay(slot: number, index: number) {
  return inlays[slot === 0 || slot === 2 ? profile(slot, index).tag : slots[slot]]
}
export const inlayText = (slot: number, index: number) => {
  const o = inlay(slot, index)
  return o.title + ' · ' + o.mods.map(([k, n]) => labels[k] + signed(k, n)).join(' ／ ')
}
export const modText = (mods: Mod[]) => mods.map((m) => labels[m[0]] + signed(...m)).join(' · ')
export function astralInfo(it: Item) {
  const extra = [
    originText(it),
    it.temper ? '淬質 ' + it.temper + '/4 · ' + modText([polish(it, it.temper)]) : '',
    it.chant !== undefined ? '附魔「' + chants[it.chant].name + '」 ' + modText(chants[it.chant].mods) : '',
    it.abyss !== undefined
      ? '<b style="color:#ff997e">侵蝕封存 · ' +
        depths[it.abyss].name +
        ' ' +
        (modText(depths[it.abyss].mods) || '無增益') +
        '</b>'
      : '',
  ].filter(Boolean)
  return (
    (extra.length ? '<div class="skyInfo" style="color:#76dfce">' + extra.join('<br>') + '</div>' : '') +
    starInfo(it)
  )
}
function starInfo(it: Item) {
  const a = sky(it)
  if (!a) return ''
  const line = it.sky === 'frozen' ? it.affixes[0] : it.affixes.find((x) => x.group === 'orbit')
  const title =
    it.sky === 'cast'
      ? inlayText(it.slot, baseIndex(it))
      : a.name +
        ' · ' +
        (line
          ? line.name +
            ' T' +
            line.tier +
            ' ' +
            labels[line.key] +
            signed(line.key, line.value) +
            pairText(line)
          : '尚無專屬詞')
  const keys = it.sky === 'cast' ? inlay(it.slot, baseIndex(it)).mods.map(([k]) => k) : line ? [line.key] : []
  const detail = keys
    .map((k) => skyEffects[k as keyof typeof skyEffects])
    .filter(Boolean)
    .join(' ')
  return (
    '<div class="skyInfo" style="color:' +
    a.color +
    '">' +
    a.glyph +
    ' ' +
    title +
    '<br><small>' +
    detail +
    a.note +
    '</small></div>'
  )
}
export function rollNext(
  it: Pick<Item, 'slot' | 'level' | 'rarity' | 'affixes' | 'sky'>,
  choices: Rule[],
  random = Math.random,
) {
  if (it.sky === 'eclipse') {
    const rare = choices.filter((r) => r.group === 'orbit')
    if (rare.length) choices = rare
  }
  return rollAffix(weighted(choices, random), it.level, random)
}
// Base equipment only. Keep the legendary interval fixed and socket quality independent.
export function dropRarity(q: number, roll: number, danger = 0) {
  const rank = Math.min(5, Math.max(0, danger))
  if (q >= 2) return roll < 0.29 ? 3 : roll < 0.79 + rank * 0.01 ? 2 : 1
  if (q === 1) return roll < 0.052 ? 3 : roll < 0.322 + rank * 0.008 ? 2 : 1
  return roll < 0.009 ? 3 : roll < 0.099 + rank * 0.004 ? 2 : roll < 0.6 ? 1 : 0
}
export function generate(
  depth: number,
  q: number,
  slot: number,
  builds: Build[],
  spec?: {
    sky?: Sky
    base?: string
    code?: string
    seal?: string
    level?: number
    rarity?: number
    danger?: number
    random?: () => number
  },
): Item {
  const random = spec?.random ?? Math.random,
    choose = <T>(arr: T[]) => pick(random, arr)
  const mark = spec?.seal ? byId.get(spec.seal) : undefined
  const code = mark?.base ?? spec?.code
  if (spec?.seal && (!mark || mark.slot !== slot)) throw Error('錯誤傳奇')
  const r = random(),
    rarity = mark ? 3 : (spec?.rarity ?? dropRarity(q, r, spec?.danger))
  const rolled = spec?.level ?? lootFloor(depth, q) + Math.floor(random() * 4)
  const base = code
    ? bases[slot].find((b) => b.code === code)!
    : spec?.base
      ? bases[slot].find((b) => b.name === spec.base)!
      : choose(bases[slot].filter((b, i) => !b.summit && profile(slot, i).min <= rolled))
  // Named boss rewards have their own base floor. Normal rolls and shop stock are prefiltered.
  if (!base) throw Error('未知底材')
  const index = bases[slot].indexOf(base),
    floor = profile(slot, index).min
  if (!mark && spec?.level !== undefined && rolled < floor) throw Error('物等不足')
  if (base.summit && rarity === 3 && !mark) throw Error('極境傳奇需指定誓印')
  const level = Math.max(rolled, floor)
  const kind = spec?.sky
  if (kind && (level < 12 || mark || rarity === 3 || !rarity))
    throw Error('特殊底材需物等 12 以上的魔法或稀有裝備')
  const affixes: Affix[] = []
  const elements = builds
    .filter((b) => b.skill >= 0)
    .map((b) => ['fire', 'cold', 'shock', '', 'poison'][element(b)])
  const legend = !mark && rarity === 3 ? (base.unique ?? Math.floor(random() * 3)) : undefined
  const count = mark
    ? 2
    : rarity === 0
      ? 0
      : rarity === 1
        ? choose([1, 2])
        : rarity === 2
          ? choose([3, 4, 4, 5, 6])
          : 3
  for (let i = 0; i < count; i++) {
    let choices = pool({ slot, level, affixes, rarity, sky: kind }, index)
    if (!choices.length) break
    const matching = choices.filter((a) => elements.includes(a.key))
    const peak = base.summit && !i ? choices.filter((r) => peakRules.includes(r)) : []
    if (!i && peak.length && kind !== 'eclipse' && rarity !== 3) choices = peak
    else if (!kind && !i && q >= 2 && matching.length) choices = matching
    if (!i && kind === 'frozen') {
      // Bias the permanent line toward a high unlocked tier without exceeding item level.
      const r = weighted(choices, random)
      affixes.push(rollAffix({ ...r, tiers: r.tiers.filter((t) => t.min <= level).slice(-2) }, level, random))
    } else affixes.push(rollNext({ slot, level, rarity, affixes, sky: kind }, choices, random))
  }
  const max = socketCap(base.cap, level)
  const n = socketRoll(max, q, random)
  const sockets = makeSockets(n, q >= 2 ? 3 : 2, random, q)
  const prefix = affixes.find((a) => a.side === '前')?.name ?? ''
  const suffix = affixes.find((a) => a.side === '後')?.name
  const name = mark
    ? mark.name + '・' + base.name
    : legend !== undefined
      ? legends[legend].name + '・' + base.name
      : prefix + base.name + (suffix ? '・' + suffix : '')
  const mods: Mod[] = [
    base.mod,
    ...affixes.map((a) => [a.key, a.value] as Mod),
    ...(legend !== undefined ? legends[legend].mods : []),
    ...(mark ? [mark.price] : []),
  ]
  return {
    id: uid(),
    ...(kind ? { sky: kind } : {}),
    ...(kind === 'frozen' ? { pin: signature(affixes[0]) } : {}),
    slot,
    name,
    code: base.code,
    seal: mark?.id,
    base: base.name,
    rarity,
    level,
    mods,
    affixes,
    sockets,
    legend,
    pos: -1,
  }
}
export function relic(it: Item, depth: number) {
  it.relic = ((depth - 1) % 4) + 1
  it.name = realm(depth).relic + '・' + it.base
  return it
}
export const socketsOf = (it: Item, g: number) => it.sockets.filter((s) => s.group === g)
export function linked(it: Item, index: number): Build {
  const socket = it.sockets[index],
    skill = activeIndex(socket.gem?.gem)
  if (skill < 0 || socket.type === '輔') return { skill: -1, supports: [] }
  const list = new Set<number>()
  for (const s of socketsOf(it, socket.group)) {
    const n = supportIndex(s.gem?.gem)
    if (s.type !== '主' && compatible(skill, n)) list.add(n)
  }
  const b: Build = { skill, supports: [...list] }
  if (socket.gem!.quality) b.quality = socket.gem!.quality
  if (socket.gem!.level > 1) b.rank = socket.gem!.level
  for (const o of socketsOf(it, socket.group)) {
    const n = supportIndex(o.gem?.gem)
    if (list.has(n) && o.gem!.quality) (b.grades ??= {})[n] = o.gem!.quality
    if (list.has(n) && o.gem!.level > 1) (b.ranks ??= {})[n] = o.gem!.level
    if (n === 41 && skills[skill].tags.includes('引導')) b.channel = it.id + '#' + socket.group
  }
  if (b.supports.some((n) => trigger(n) || n === 73)) {
    b.id = socket.gem!.id
    if (socketsOf(it, socket.group).some((o) => skills[activeIndex(o.gem?.gem)]?.tags.includes('引導')))
      b.driver = it.id + '#' + socket.group
  }
  return b
}
export function upgradeGem(o: Item) {
  if (o.gem === undefined || o.level >= 20 || (o.xp ?? 0) < xpNeed(o.level)) return false
  o.xp! -= xpNeed(o.level++)
  if (o.level === 20) o.xp = 0
  return true
}
export function validateSockets(it: Item) {
  if (it.slot >= 5 && it.sockets.length) return '飾品無孔'
  if (it.sockets.filter((s) => s.type === '聖').length > 1) return '每件限一聖孔'
  let last = -1
  for (const s of it.sockets) {
    if (s.group < 0 || s.group < last || s.group > last + 1) return '連線群組錯誤'
    last = s.group
    const n = s.gem?.gem
    if (n === undefined) continue
    if (holy(n) !== (s.type === '聖')) return '聖潔寶石專用孔'
    if (isActive(n) ? s.type === '輔' : s.type === '主') return '孔型不符'
    const group = socketsOf(it, s.group)

    if (trigger(supportIndex(n)) && group.filter((o) => trigger(supportIndex(o.gem?.gem))).length > 1)
      return '同組限一種自動觸發'
    if (
      !isActive(n) &&
      group.some((o) => o !== s && o.gem && rootLink(supportIndex(o.gem.gem)) === rootLink(supportIndex(n)))
    )
      return '同組輔助不可重複'
  }
  return ''
}
// Physical sockets stay authoritative. Built-ins never create inventory objects.
export function imbue(b: Build, weapon: Item | null | undefined, worn: (Item | null | string)[] = []): Build {
  let result = originalLink(b, weapon)
  if (b.skill < 0) return result
  let count = 0
  for (const item of worn) {
    const mark = typeof item === 'string' ? byId.get(item) : pact(item)
    const link = mark?.design?.link
    if (
      link === undefined ||
      !compatible(b.skill, link) ||
      result.supports.some((n) => rootLink(n) === rootLink(link))
    )
      continue
    result = {
      ...result,
      supports: [...result.supports, link],
      free: (result.free ?? 0) + 1,
      source: [result.source, mark!.name + '・' + supports[link].name].filter(Boolean).join('、'),
    }
    if (++count >= 2) break
  }
  return result
}
function originalLink(b: Build, weapon: Item | null | undefined): Build {
  const effect = weapon?.legend === undefined ? undefined : legends[weapon.legend]
  if (
    effect?.innate === undefined ||
    !skills[b.skill] ||
    !compatible(b.skill, effect.innate) ||
    !new RegExp(effect.tags!).test(skills[b.skill].tags)
  )
    return b
  if (b.supports.some((i) => rootLink(i) === effect.innate))
    return { ...b, source: effect.name + '（同名已連線，不疊加）' }
  return { ...b, supports: [...b.supports, effect.innate], free: (b.free ?? 0) + 1, source: effect.name }
}
import { maintained } from './eclipse'
export function resolve(equipped: (Item | null)[], keys: string[]): Build[] {
  return keys.map((id) => {
    for (const it of equipped)
      if (it) {
        const i = it.sockets.findIndex((s) => s.gem?.id === id)
        if (i !== -1 && !maintained(activeIndex(it.sockets[i].gem?.gem)))
          return imbue(linked(it, i), it.slot === 0 ? it : equipped[0], equipped)
      }
    return { skill: -1, supports: [] }
  })
}
// Derived from permanent base identity. No changes to serialized mods or affix rolls.
export function specialization(it: Item): Mod[] {
  if (it.slot !== 0) return []
  const kind = bases[0][baseIndex(it)]?.attack
  if (kind === 'staff')
    return it.code === 'rain'
      ? [
          ['minion', 0.22],
          ['magic', 0.08],
        ]
      : [
          ['magic', 0.19],
          ['minion', 0.08],
        ]
  if (kind === 'wand') return [['magic', 0.16]]
  if (kind === 'scythe') return [['minion', 0.17]]
  return []
}
export function calculate(
  level: number,
  equipped: (Item | null)[],
  gift = 0,
  talents?: ReturnType<typeof import('./stars').effects>,
): Stats {
  const l = level - 1
  const st: Stats = {
    weapon: equipped[0] ? (bases[0][baseIndex(equipped[0])]?.attack ?? 'sword') : 'fist',
    hp: 100 + l * 8,
    mp: 100 + l * 2,
    damage: 1 + l * 0.074,
    strike: 0,
    magic: 0,
    minion: 0,
    minionCrit: 0.07,
    attackSpeed: 0,
    affliction: 0,
    command: 0,
    relayTempo: 0,
    hymn: 0,
    duet: 0,
    fracture: 0,
    plateRate: 0,
    evasion: 0,
    evadeRate: 0,
    shield: 0,
    shieldRate: 0,
    recharge: 0,
    delayCut: 0,
    defense: 0,
    edge: 0,
    flow: 0,
    gain: 0,
    roll: 0,
    basic: 0,
    shot: 0,
    close: 0,
    field: 0,
    spirit: 0,
    arc: 0,
    trap: 0,
    stride: 0,
    hex: 0,
    ritual: 0,
    breaker: 0,
    impact: 0,
    chillWard: 0,
    armor: 0,
    crit: 0.07,
    speed: 1,
    haste: 1,
    regen: 0,
    leech: 0,
    fire: 0,
    cold: 0,
    shock: 0,
    poison: 0,
    area: 1,
    skillRank: 0,
    projectiles: 0,
    gift,
  }
  for (const it of equipped)
    if (it)
      for (const [k, n] of it.slot === 0 ? [...it.mods, ...specialization(it)] : it.mods)
        if (Object.hasOwn(labels, k) && Number.isFinite(n) && !(it === equipped[8] && k === 'edge'))
          st[k] += n
  for (const it of equipped)
    if (it?.sky === 'cast') for (const [key, n] of inlay(it.slot, baseIndex(it)).mods) st[key] += n
  for (const it of equipped)
    if (it && (it.temper || it.chant !== undefined || it.abyss !== undefined))
      for (const [k, n] of layers(it)) st[k] += n
  if (talents) {
    st.bonus = talents.mod
    st.rules = talents.rules
    for (const k of Object.keys(talents.mod) as Key[]) if (Object.hasOwn(labels, k)) st[k] += talents.mod[k]!
  }
  const marks = equipped.flatMap((it) => pact(it) ?? [])
  if (marks.length) st.cores = [...new Set(marks.map((m) => m.id))]
  st.hp = Math.max(1, Math.round(st.hp))
  st.mp = Math.max(1, Math.round(st.mp))
  for (const it of equipped)
    if (it?.affixes)
      for (const a of it.affixes) {
        const pair = paired(a)
        if (pair) st[pair[0]] += pair[1]
      }
  st.command = Math.min(0.35, st.command)
  st.relayTempo = Math.min(0.22, st.relayTempo)
  st.hymn = Math.min(0.4, st.hymn)
  st.duet = equipped[8] ? Math.min(0.4, st.duet) : 0
  st.fracture = Math.min(0.32, st.fracture)
  st.roll = Math.min(0.55, st.roll)
  const extras = [
    'flow',
    'gain',
    'roll',
    'basic',
    'shot',
    'close',
    'field',
    'spirit',
    'arc',
    'trap',
    'stride',
    'hex',
    'ritual',
    'breaker',
    'impact',
  ] as const
  if (extras.some((k) => st[k] !== (st.bonus?.[k] ?? 0))) {
    st.bonus = { ...st.bonus }
    for (const k of extras) if (st[k]) st.bonus[k] = st[k]
  }
  if (equipped[8]) {
    st.off = bases[0][baseIndex(equipped[8])].attack
    st.offEdge = edgeOf(equipped[8]) + (talents?.mod.edge ?? 0)
  }
  if (equipped[0]?.slot === 0 && !equipped[0].legacy) st.edge += profile(0, baseIndex(equipped[0])).edge
  for (const it of equipped)
    if (it && it.slot >= 1 && it.slot <= 4 && !it.legacy) {
      const p = profile(it.slot, baseIndex(it))
      st.defense += p.defense
      st.evasion += p.evasion
      st.shield += p.shield
    }
  st.defense = Math.round(st.defense * (1 + st.plateRate))
  st.evasion = Math.round(st.evasion * (1 + st.evadeRate))
  st.shield = Math.round(st.shield * (1 + st.shieldRate))
  if (st.cores?.includes('apex-quill')) st.projectiles += 2
  if (st.cores)
    for (const id of st.cores) {
      const d = byId.get(id)?.design
      if (d?.trade !== undefined && (d.trade !== 11 || (equipped[5] && equipped[7]))) trades[d.trade][1](st)
      if (d?.gate !== undefined) (st.oaths ??= []).push([d.index, d.gate, d.act!])
    }
  st.skillRank = Math.min(3, st.skillRank)
  if (st.cores?.includes('apex-bastion')) {
    const transfer = Math.floor(st.defense / 2)
    st.defense -= transfer
    st.shield += transfer
    st.delayCut += 0.2
  }
  if (st.cores?.includes('apex-censer')) {
    st.hymn = Math.min(0.4, st.hymn + 0.24)
    st.magic += Math.floor(st.hymn * 10 + 1e-6) * 0.08
  }
  st.duet = Math.min(0.4, st.duet)
  st.command = Math.min(0.35, st.command)
  st.relayTempo = Math.min(0.22, st.relayTempo)
  st.hymn = Math.min(0.4, st.hymn)
  st.delayCut = Math.min(0.5, st.delayCut)
  st.recharge = Math.min(1, st.recharge)
  st.chillWard = Math.min(0.75, st.chillWard)
  st.flatGuard = Math.min(0.55, Math.max(0, st.armor))
  st.armor = Math.min(0.55, Math.max(0, st.armor + st.defense / (st.defense + 500)))
  if (st.rules?.includes('anvil')) st.speed *= 0.75
  if (st.rules?.includes('retort')) {
    st.regen = 0
    st.mp = Math.max(1, Math.floor(st.mp * 0.7))
  }
  if (st.rules?.includes('riftblade')) st.hp = Math.max(1, Math.floor(st.hp * 0.72))
  if (st.rules?.includes('choir')) st.hp = Math.max(1, Math.floor(st.hp * 0.75))
  if (st.rules?.includes('pyre')) {
    st.armor *= 0.45
    st.flatGuard *= 0.45
  }
  st.leech = Math.min(0.035, Math.max(0, st.leech))
  st.minionCrit = Math.min(0.65, Math.max(0, st.minionCrit))
  st.crit = Math.min(0.65, Math.max(0, st.crit))
  st.projectiles = Math.min(3, Math.max(0, Math.floor(st.projectiles)))
  st.haste = Math.max(0.2, st.haste)
  st.damage = Math.max(0.1, st.damage)
  if (gift === 3) st.damage *= 1.15
  st.pacts = equipped.reduce((m, it) => (it?.legend !== undefined ? m | (1 << it.legend) : m), 0)
  st.relics = equipped.reduce((m, it) => (it?.relic ? m | (1 << (it.relic - 1)) : m), 0)
  return st
}
