import { land, salvo } from './frontier'
import { maintained, facets, value } from './eclipse'
import { Doses, type Bottle } from './brews'
import { sockets, trigger, triggerCD } from './dawn'
import { sourceOf, formalTags, supportTags } from './scaling'
export { sourceOf } from './scaling'
import { attackScale, basicDamage, ranged, weapons, muzzle, type Weapon } from './weapons'
import { spells, runes } from './codex'
import { realm } from './realms'
import { Effects, colors, tau, type Pt } from './combatFx'
export type Stats = {
  oaths?: [number, number, number][]
  capacity?: number
  auras?: Build[]
  souls?: number[]
  bonus?: import('./stars').Bonus
  rules?: string[]
  cores?: string[]
  weapon?: Weapon
  pacts?: number
  relics?: number
  gift?: number
  hp: number
  mp: number
  strike: number
  magic: number
  minion: number
  minionCrit: number
  attackSpeed: number
  affliction: number
  damage: number
  off?: Weapon
  offEdge?: number
  plateRate: number
  evasion: number
  evadeRate: number
  shield: number
  shieldRate: number
  recharge: number
  delayCut: number
  command: number
  relayTempo: number
  hymn: number
  duet: number
  fracture: number
  defense: number
  edge: number
  flow: number
  gain: number
  roll: number
  basic: number
  shot: number
  close: number
  field: number
  spirit: number
  arc: number
  trap: number
  stride: number
  hex: number
  ritual: number
  breaker: number
  impact: number

  chillWard: number
  flatGuard?: number
  armor: number
  crit: number
  speed: number
  haste: number
  regen: number
  leech: number
  fire: number
  cold: number
  shock: number
  poison: number
  area: number
  skillRank: number
  projectiles: number
}
import { ascended, rootSkill, rootLink, polish, shine, tempo, resonance } from './zenith'
export type Build = {
  quality?: number
  grades?: Record<number, number>
  rank?: number
  ranks?: Record<number, number>
  id?: string
  driver?: string
  channel?: string
  skill: number
  supports: number[]
  source?: string
  free?: number
  tax?: boolean
}
export const skills = [
  { name: '火焰彈', desc: '熾焰飛彈命中爆燃，留下灼傷。', tags: '投射 範圍 火', cd: 0.48, cost: 10 },
  { name: '冰爆', desc: '以自身為中心綻開冰刺，凍緩周圍敵人。', tags: '範圍 冰', cd: 1.08, cost: 17 },
  { name: '雷擊', desc: '電弧鎖定目標並跳向鄰敵，感電使傷害增加。', tags: '連鎖 雷', cd: 0.62, cost: 13 },
  { name: '旋風斬', desc: '移動中揮刀環斬，連續命中近身敵人。', tags: '範圍 近戰', cd: 0.64, cost: 10 },
  { name: '毒液投射', desc: '兩股毒液刺穿目標，持續侵蝕敵群。', tags: '投射 毒', cd: 0.55, cost: 10 },
  { name: '震波', desc: '向前方連續震裂地面，大幅擊退敵人。', tags: '範圍 地裂', cd: 1.12, cost: 17 },
  { name: '幽魂召喚', desc: '召喚追獵幽魂近戰協擊 8 秒，最多三隻。', tags: '召喚 幽', cd: 3.5, cost: 22 },
  { name: '奧術射線', desc: '凝聚直線魔光，貫穿路徑上的所有敵人。', tags: '射線 奧', cd: 0.28, cost: 7 },
  ...spells.map(([, name, desc, tags, cd, cost]) => ({ name, desc, tags, cd, cost })),
].map((v, k) => ({ ...v, tags: formalTags(k, v.tags), source: sourceOf(k) }))
export const supports = [
  { name: '多重投射', desc: '額外發射兩枚，單枚傷害降低 22%。' },
  { name: '穿透', desc: '額外穿透三名敵人。' },
  { name: '連鎖', desc: '擊中時額外跳躍兩次，後續威力遞減。' },
  { name: '分裂', desc: '首次撞擊後分岔，碎片造成 58% 傷害。' },
  { name: '範圍擴展', desc: '影響範圍增加 40%。' },
  { name: '重複施放', desc: '短暫延遲後再施放一次，造成 62% 傷害。' },
  { name: '元素轉換', desc: '轉成冰霜並凍緩，冰爆則轉成烈焰灼燒。' },
  { name: '暴擊觸發', desc: '暴擊時迸發次級雷弧，波及鄰敵。' },
  { name: '持續時間', desc: '異常、連斬與幽魂延續至 1.7 倍。' },
  { name: '加速', desc: '縮短 26% 冷卻，投射與追擊加快，召喚物及圖騰攻擊間隔縮短 26%。' },
  { name: '擊殺觸發', desc: '擊殺後以屍體為中心引爆同元素餘波。' },
  { name: '延遲爆炸', desc: '命中後 0.52 秒在落點產生二次爆炸。' },
  ...runes.map(([, name, desc]) => ({ name, desc })),
].map((v, i) => ({ ...v, tags: supportTags[i] }))
export function compatible(k: number, s: number) {
  if (!skills[k] || !supports[s]) return false
  const tags = skills[k].tags
  if ((s === 115 || s === 131) && k === 73) return false
  if (k === 98 || k === 112) {
    if ([15, 72, 115, 131].includes(s)) return false
  }
  if ((s === 123 || s === 130) && k === 27) return false
  if (s >= 110) {
    const spec = ascended[s - 110]
    if (!spec || !new RegExp(spec[2]).test(tags)) return false
    if (maintained(k)) return [119, 134].includes(s) || (k === 65 && [115, 131].includes(s))
    if ([112, 114, 117, 118].includes(s)) return !/引導|位移/.test(tags)
    return true
  }
  if (maintained(k)) {
    if (s === 98 || (s === 101 && k === 89) || (s === 102 && k !== 89)) return true
    if (k === 65) return [9, 37, 72, 92, 93, 94].includes(s)
    return [60, 94, 95, 80, 81, 82, 88, 89].includes(k) && s === 4 && tags.includes('範圍')
  }
  if (s >= 82) {
    const f = facets[s - 82]
    if (!new RegExp(f[2]).test(tags)) return false
    if (s === 82) return !tags.includes('位移')
    if (s === 83) return !/引導|位移/.test(tags)
    if (s === 84) return element({ skill: k, supports: [] }) === 3
    if (s === 99) return k !== 27
    if (s === 86) return /火焰|毒素/.test(tags) || k === 68 || k === 69
    return true
  }
  if (rootSkill(k) === 71 && s === 15) return false
  if (s >= 40) return (!trigger(s) || !tags.includes('引導')) && new RegExp(sockets[s - 40][3]).test(tags)
  if ([0, 1, 3, 16, 17, 33].includes(s)) return k === 17 || tags.includes('投射')
  if (s === 4 || s === 21) return k === 7 || tags.includes('範圍')
  if (s === 32) return /閃電|圖騰|陷阱|召喚/.test(tags)
  if (s === 37) return /圖騰|召喚/.test(tags)
  if (s === 38) return tags.includes('位移')
  if (s === 15) return /召喚|圖騰|陷阱/.test(tags) || k === 13 || k === 19
  if (s === 8) return k === 3 || /持續|召喚|火|冰|閃電|毒/.test(tags)
  return s !== 5 || !tags.includes('位移')
}
export function mismatch(s: number) {
  if (s >= 110) return '需要 ' + ascended[s - 110][2]
  if (s >= 82) return '需要 ' + facets[s - 82][2]
  if (s >= 40) return trigger(s) ? '引導技能作為驅動，不可自動施放' : '需要 ' + sockets[s - 40][3]
  if ([0, 1, 3, 16, 17, 33].includes(s)) return '需投射物'
  if (s === 4 || s === 21) return '需範圍或射線'
  if (s === 32) return '需雷、召喚、陷阱或圖騰'
  if (s === 37) return '需召喚或圖騰'
  if (s === 38) return '需位移'
  if (s === 15) return '需召喚或可複製的布置技能'
  return s === 8 ? '無持續效果' : '位移無法重複'
}
export function attackInterval(k: number, s: number[], st: Stats) {
  const base = k === 17 ? 0.8 : k === 6 ? 0.64 : k === 25 ? 0.65 : k === 3 ? 0.17 : 0.5
  if (![6, 8, 17, 25, 47, 48, 49, 64, 65, 66, 73].includes(k)) return base
  const heir =
    sourceOf(k) === '召喚物' && st.cores?.includes('heir') ? Math.max(1, Math.min(1.6, st.haste)) : 1
  return (
    (base * (s.includes(9) ? 0.74 : 1) * (s.includes(37) ? 0.7 : 1)) /
    heir /
    (sourceOf(k) === '召喚物' ? 1 + (st.command ?? 0) : 1)
  )
}
export function element(b: Build) {
  if (b.supports.includes(84)) return 3
  const e = spells[b.skill - 8]?.[7] ?? b.skill
  return b.supports.includes(6) ? (e === 1 ? 0 : 1) : e
}
export const coefficient = (k: number) => spells[k - 8]?.[6] ?? [33, 36, 44, 14, 17, 31, 22, 24][k]
export const evadeChance = (s: Stats) => Math.min(0.5, (s.evasion || 0) / ((s.evasion || 0) + 310))
export const rechargeDelay = (s: Stats) => 3 * (1 - (s.delayCut || 0))
export const rechargeSpeed = (s: Stats) => (s.shield || 0) * 0.2 * (1 + (s.recharge || 0))
export function nextHand(s: Stats, alternate: boolean): Stats {
  return alternate && s.off ? { ...s, weapon: s.off, edge: s.offEdge ?? 0 } : s
}
export const weaponOf = (st: Stats) => weapons[st.weapon ?? 'sword']
// Crossbows fire two successive attacks per cycle. Skills use the per-bolt interval.
export function skillSpeed(k: number, st: Stats) {
  if (sourceOf(k) !== '攻擊') return st.haste
  return (
    st.haste *
    (1 + (st.attackSpeed ?? 0)) *
    (k < 0
      ? st.off
        ? 1.1
        : 1
      : (2 * weapons.sword.interval) /
        (weapons.sword.interval + weaponOf(st).interval / (st.weapon === 'crossbow' ? 2 : 1)))
  )
}
// The fixed half keeps slow/fast weapons from doubling or halving the whole skill.
export const weaponRatio = (k: number) => coefficient(k) / (2 * weapons.sword.power)
export function baseHit(k: number, st: Stats) {
  const power = coefficient(k)
  return sourceOf(k) === '攻擊' ? power / 2 + (weaponOf(st).power + (st.edge ?? 0)) * weaponRatio(k) : power
}
export function critical(k: number, st: Stats) {
  if (st.rules?.includes('riftblade') && /位移|瞬移/.test(skills[k]?.tags ?? '')) return 1
  return sourceOf(k) === '召喚物' ? (st.minionCrit ?? 0.07) : st.crit
}
export function growth(b: Build, st?: Stats) {
  const level = (b.rank ?? 1) - 1 + (maintained(b.skill) ? 0 : (st?.skillRank ?? 0))
  const skill = skills[b.skill]
  const swift = skill?.tags.includes('引導') || skill?.tags.includes('位移')
  const ranks = b.supports.reduce((n, i) => n + ((b.ranks?.[i] ?? 1) - 1), 0)
  return {
    power: 1 + level * (swift ? 0.019 : skill?.source === '召喚物' ? 0.033 : 0.029),
    speed: Math.pow(0.996, ranks) * (swift ? 1 - 0.009 * level : 1),
  }
}
export const counterPower = (st: Stats) => st.hp * 0.3 + (st.defense ?? 0) * 0.4
export const flowRate = (st: Stats) =>
  st.rules?.includes('furnace')
    ? 0
    : Math.max(
        0,
        11 +
          (st.bonus?.flow ?? 0) +
          (st.auras?.filter((b) => b.skill === 86).reduce((n, b) => n + value(b, st.hymn), 0) ?? 0),
      ) * (st.rules?.includes('relay') ? 0.4 : 1)
export function summonLimit(s: number[], st: Stats) {
  if (s.includes(131)) return 9
  const base =
    Number(s.includes(115)) +
    (s.includes(72) ? 6 : 3) +
    Number(!!st.rules?.includes('host')) +
    2 * Number(!!st.rules?.includes('legion'))
  return base + Number(base < 9 && !!st.cores?.includes('apex-tiara'))
}
export const summonCount = (s: number[], st: Stats) =>
  (s.includes(131) ? 4 : s.includes(72) ? 3 : s.includes(15) || s.includes(115) ? 2 : 1) +
  Number(!!st.rules?.includes('legion')) +
  Number(!!st.cores?.includes('apex-tiara') && !s.includes(131))
export const spawnCount = (k: number, s: number[], st: Stats) =>
  k === 98 || k === 112
    ? 1
    : Math.max(
        k === 99 ? 3 + Number(s.includes(115)) : k === 113 ? 2 + Number(s.includes(115)) : 1,
        summonCount(s, st),
      )
const tithe = (b: Build, low: boolean, st?: Stats) =>
  st?.rules?.includes('tithe') ? Math.floor(fullCost(b, low) / 2) : 0
export const bloodCost = (b: Build, st?: Stats, low = false) =>
  tithe(b, low, st) +
  (b.supports.includes(139) ? 7 : 0) +
  (b.supports.includes(13) ? 6 : 0) +
  (b.supports.includes(81) ? 8 : 0)
export const autoOf = (b: Build) => {
  const i = b.supports.find(trigger)
  return i === 117 ? 42 : i
}
export const threshold = (b: Build) =>
  24 - Math.floor(shine(b, 40) / 5) - Math.floor(((b.ranks?.[40] ?? 1) - 1) / 2)
const relayRate = (b: Build, st: Stats) =>
  autoOf(b) === undefined ? 1 : (st.rules?.includes('relay') ? 0.55 : 1) * (1 - (st.relayTempo ?? 0))
export function cycle(b: Build, st: Stats) {
  const n = autoOf(b)
  return Math.max(
    cooldown(b, st),
    n === undefined
      ? 0
      : relayRate(b, st) *
          triggerCD[n - 40] *
          (b.supports.includes(117) ? 0.64 : 1) *
          tempo(b) *
          (1 - 0.012 * ((b.ranks?.[b.supports.includes(117) ? 117 : n] ?? 1) - 1)),
  )
}
export const cooldown = (b: Build, st: Stats) =>
  relayRate(b, st) *
  tempo(b) *
  growth(b, st).speed *
  (b.supports.includes(125) ? 0.68 : 1) *
  (b.supports.includes(69) ? 1.25 : 1) *
  (skills[b.skill].cd / skillSpeed(b.skill, st)) *
  (st.rules?.includes('snare') && skills[b.skill].tags.includes('陷阱') ? 0.5 : 1) *
  (b.supports.includes(22) ? 0.6 : 1) *
  (b.supports.includes(9) ? 0.74 : 1)
export const radiusScale = (s: number[], st: Stats, heavy = false) =>
  (s.includes(21) ? 0.65 : 1) *
  (s.includes(68) ? 1.28 : 1) *
  (heavy ? 1.23 : 1) *
  st.area *
  (s.includes(4) ? 1.4 : 1)
export const castRadius = (b: Build, st: Stats, heavy = false) =>
  radiusScale(b.supports, st, heavy) * (1 + polish(b) * 0.008) * (b.supports.includes(113) ? 1.55 : 1)
export const ailmentTime = (s: number[], q = 0) =>
  (s.includes(116) ? 2 : s.includes(8) ? 1.7 : 1) * (1 + q * 0.01)
export const durationScale = (s: number[]) => (s.includes(8) ? 1.7 : 1) * (s.includes(37) ? 0.7 : 1)
export const starLimit = (k: number, s: number[], quality = 0) =>
  (k === 102 ? 14 : k === 103 ? 3 : 7) +
  (s.includes(129) ? 6 : s.includes(103) ? 4 : 0) +
  Math.floor(quality / 5)
export const missiles = (k: number, s: number[], st: Stats) =>
  ((k === 106
    ? 8
    : k === 117
      ? 12
      : k === 61
        ? 5
        : k === 41
          ? 6
          : k === 40
            ? 4
            : k === 37
              ? 3
              : k === 48
                ? 2
                : k === 16
                  ? 5
                  : k === 21
                    ? 8
                    : k === 26
                      ? 3
                      : k === 4
                        ? 2
                        : 1) +
    Number(s.includes(55)) * 2 +
    Number(s.includes(110)) * 4 +
    Number(s.includes(0)) * 2 +
    st.projectiles) *
  (s.includes(70) ? 10 : 1)
export const elementalBonus = (e: number, st: Stats) => [st.fire, st.cold, st.shock, 0, st.poison][e] || 0
export const ailmentScale = (st: Stats) =>
  (st.cores?.includes('apex-ouro') ? 1.8 : 1) *
  (1 + (st.affliction ?? 0) + (st.bonus?.rot ?? 0)) *
  (st.rules?.includes('plague') ? 3 : 1)
export function coreScale(b: Build, st: Stats) {
  const has = (r: string) => st.rules?.includes(r),
    t = skills[b.skill].tags,
    source = sourceOf(b.skill),
    summon = source === '召喚物',
    arc = /射線|引導/.test(t),
    auto = autoOf(b) !== undefined,
    e = element(b)
  let x = source === '攻擊' ? attackScale(st) : 1
  if (st.cores?.includes('apex-orrery')) x *= auto ? 1.65 : source === '法術' ? 0.78 : 1
  if (st.cores?.includes('apex-tiara') && summon) x *= 0.9
  if (st.cores?.includes('apex-quill') && t.includes('投射')) x *= 0.82
  if (has('legion')) x *= summon ? 1.65 : 0.45
  if (has('prism')) x *= arc ? 2.35 : source === '法術' ? 0.55 : 1
  if (has('fuse') && !t.includes('陷阱')) x *= 0.6
  if (has('relay') && auto) x *= 1.8
  if (has('tithe') && !summon) x *= 1.65
  if (has('pyre')) x *= e === 0 ? 2.1 : 0.75
  if (has('furnace') && !auto) x *= 1.45
  if (has('zero') && e === 1) x *= 1.4
  if (has('mirror') && arc) x *= 1.4
  if (has('host') && summon) x *= 1.45
  return x
}
// Target-dependent effects apply to direct hits only, never to the stored ailment base.
export function contactScale(
  st: Stats,
  k: number,
  distance: number,
  summon: boolean,
  basic?: Weapon,
  choir = false,
) {
  const has = (r: string) => st.rules?.includes(r)
  let x = has('bank') && distance > 90 ? 1.4 : 1
  if (st.cores?.includes('apex-ouro')) x *= 0.75
  if (summon) return x * (choir && has('choir') ? 2.4 : 1)
  if (has('plague')) x *= 0.55
  if (has('horizon') && (basic ? ranged(basic) : skills[k]?.tags.includes('投射')))
    x *= distance > 90 ? 2.25 : 0.45
  return x
}
export const ailmentRate = (e: number) => (e === 0 ? 0.19 : e === 4 ? 0.36 : 0)
export function multipliers(b: Build, st: Stats) {
  const t = skills[b.skill].tags,
    m = st.bonus
  const source = sourceOf(b.skill)
  const specialty = source === '攻擊' ? st.strike : source === '法術' ? st.magic : st.minion
  const scale =
    1 +
    // Legacy spell is the all-skill talent/boon, never the magic-only equipment stat.
    (m?.spell ?? 0) +
    (t.includes('近戰') ? (m?.close ?? 0) : 0) +
    (t.includes('投射') ? (m?.shot ?? 0) : 0) +
    (/召喚|圖騰/.test(t) ? (m?.spirit ?? 0) : 0) +
    (/射線|引導/.test(t) ? (m?.arc ?? 0) : 0) +
    (t.includes('範圍') ? (m?.field ?? 0) : 0) +
    (t.includes('陷阱') ? (m?.trap ?? 0) : 0) +
    (t.includes('位移') ? (m?.stride ?? 0) : 0) +
    (t.includes('幽') ? (m?.hex ?? 0) : 0) +
    (t.includes('持續') ? (m?.ritual ?? 0) : 0) +
    (t.includes('地裂') ? (m?.breaker ?? 0) : 0)
  const bonus = elementalBonus(element(b), st)
  return {
    global: st.damage,
    source: 1 + (specialty ?? 0),
    skill: scale * coreScale(b, st),
    element: 1 + bonus,
    links:
      growth(b, st).power *
      (maintained(b.skill) ? 1 + b.supports.reduce((n, i) => n + ((b.ranks?.[i] ?? 1) - 1) * 0.003, 0) : 1) *
      (b.supports.includes(110) ? 0.69 : 1) *
      (b.supports.includes(84) ? 1.65 : 1) *
      (b.supports.includes(85) ? 1.5 : 1) *
      (b.supports.includes(102) ? 1.3 : 1) *
      (b.supports.includes(70) ? 0.38 : 1) *
      (b.supports.includes(131) ? 0.55 : 1) *
      (b.supports.includes(132) ? 0.72 : 1) *
      (b.supports.includes(136) ? 0.6 : 1) *
      (b.supports.includes(134) ? 1.65 : 1) *
      (b.supports.includes(119) ? 1.1 : 1) *
      (b.supports.includes(72) ? 0.68 : 1) *
      (b.supports.includes(55) ? 0.74 : 1) *
      (b.supports.includes(13) ? 1.32 : 1) *
      (b.supports.includes(15) ? 0.7 : 1) *
      (b.supports.includes(0) ? 0.78 : 1),
  }
}
export function directDamage(b: Build, st: Stats) {
  if (!skills[b.skill]) return 0
  const m = multipliers(b, st)
  return (
    (baseHit(b.skill, st) +
      (b.skill === 118 ? (st.defense ?? 0) * 0.6 : b.skill === 74 ? (st.defense ?? 0) * 0.45 : 0)) *
    m.global *
    m.source *
    m.skill *
    m.element *
    m.links
  )
}
export function cost(b: Build, low = false, st?: Stats) {
  return fullCost(b, low) - tithe(b, low, st)
}
function fullCost(b: Build, low = false) {
  if (!skills[b.skill] || maintained(b.skill)) return 0
  return Math.ceil(
    b.supports.reduce(
      (x, i) =>
        x * ((b.ranks?.[i] ?? 0) >= 25 ? 0.96 : 1) * (ascended[i - 110]?.[4] ?? facets[i - 82]?.[4] ?? 1),
      1,
    ) *
      (b.supports.includes(70) ? 1.8 : 1) *
      (b.supports.includes(69) ? 0.65 : 1) *
      (b.supports.includes(81) ? 0.5 : 1) *
      (b.tax ? 1.25 : 1) *
      (b.supports.includes(39) && low ? 0.5 : 1) *
      (b.supports.includes(21) ? 0.6 : 1) *
      (b.supports.includes(22) ? 1.6 : 1) *
      (b.supports.includes(13) ? 0.5 : 1) *
      skills[b.skill].cost *
      (1 + 0.16 * (b.supports.length - (b.free ?? 0))),
  )
}
const dist = (a: Pt, b: Pt) => Math.hypot(a.x - b.x, a.y - b.y)
const dir = (a: Pt, b: Pt) => Math.atan2(b.y - a.y, b.x - a.x)
const offset = (p: Pt, a: number, d: number) => ({ x: p.x + d * Math.cos(a), y: p.y + d * Math.sin(a) })
const hp = [44, 34, 56, 30, 42, 78, 2000]
const range = [27, 155, 110, 28, 150, 41, 130]
const wind = [0.46, 0.68, 0.76, 0.38, 0.91, 0.85, 1.05]
const sound = ['fire', 'ice', 'bolt', 'spin', 'venom', 'shake', 'ghost', 'beam']
class Unit {
  bulwark = 0
  dive = 0
  offspring = false
  hexes = new Map<number, { z: Cast; left: number; cd: number; gen: number; ticks: number }>()
  root = 0
  curse = 0
  hp = 100
  maxHp = 100
  mp = 100
  a = 0
  vx = 0
  vy = 0
  timer = 0
  wait = 0
  life = 0
  phase = 0
  exposed = 0
  flash = 0
  slow = 0
  shock = 0
  dot = 0
  dps = 0
  tox = 0
  poison = 0
  move = false
  patternStep = 0
  cycle = 0
  duration = 1
  mode = 'idle'
  tx = 0
  ty = 0
  affix = -1
  src?: Cast
  burnSource?: Cast
  venomSource?: Cast
  poisonCap = 0
  previousX: number
  previousY: number
  constructor(
    readonly id: number,
    public kind: number,
    public x: number,
    public y: number,
    public level = 1,
    public elite = false,
  ) {
    this.previousX = x
    this.previousY = y
  }
  snapshot() {
    this.previousX = this.x
    this.previousY = this.y
  }
  set(mode: string, t: number) {
    this.mode = mode
    this.timer = this.duration = t
  }
}
type Cast = {
  polish?: number
  branch?: number
  paid?: boolean
  auto?: boolean
  star?: boolean
  minion?: boolean
  basic?: Weapon
  flight?: { origin: Pt; tip: Pt; distance: number }
  k: number
  s: number[]
  d: number
  e: number
  r: number
  dashed?: boolean
  used?: Set<number>
  rebound?: Cast
  volley?: Set<Unit>
  depth?: number
  arc?: boolean
  heavy?: boolean
}
type Shot = Pt & {
  a: number
  speed: number
  life: number
  hit: Set<Unit>
  src: Cast
  pierce: number
  enemy: boolean
  returns: number
  turned: boolean
  reflected: boolean
  split: boolean
}
type Input = { held?: number; x: number; y: number; aim: number; action: number; dash: boolean }
class Grid {
  cells = new Map<number, Unit[]>()
  key(x: number, y: number) {
    return Math.floor(x / 64) + Math.floor(y / 64) * 65536
  }
  build(list: Unit[]) {
    this.cells.forEach((a) => (a.length = 0))
    for (const e of list)
      if (e.hp > 0) {
        const key = this.key(e.x, e.y)
        let a = this.cells.get(key)
        if (!a) this.cells.set(key, (a = []))
        a.push(e)
      }
  }
  near(p: Pt, r: number, a: Unit[] = []) {
    a.length = 0
    // Visit exactly the cells intersecting the search square, including a boss's larger hurt box.
    const pad = r + 7,
      key = this.key(p.x - pad, p.y - pad)
    const cols = Math.floor((p.x + pad) / 64) - Math.floor((p.x - pad) / 64)
    const rows = Math.floor((p.y + pad) / 64) - Math.floor((p.y - pad) / 64)
    for (let i = 0; i <= cols; i++)
      for (let j = 0; j <= rows; j++) {
        const l = this.cells.get(key + i + j * 65536)
        if (l)
          for (const e of l)
            if (e.hp > 0 && (p.x - e.x) ** 2 + (p.y - e.y) ** 2 < (r + (e.kind === 6 ? 7 : 0)) ** 2) a.push(e)
      }
    return a
  }
}
export class Combat {
  doses = new Doses()
  circuits: Build[] = []
  meters = new Map<string, { cd: number; hurt: number; casts: number; spent: number; why: string }>()
  private signals = new Set<number>()
  private evadeGrace = 0
  shield = 0
  shieldWait = 0
  alternate = false
  usingOff = false
  private secondary?: Weapon
  private suffered = 0
  private driving = ''
  private echoes = new Map<string, number>()
  private hasteTime = 0
  private mirrorCd = 0
  produced = 0
  drink(b: Bottle, st: Stats) {
    if (this.training) return '試煉不消耗藥水'
    const h = this.hero,
      reason = this.doses.drink(b, h, st, this.contract)
    if (reason) return reason
    this.fx.put('ring', h.x, h.y, 0, 32, b.kind ? 1 : 0, 0.4)
    this.fx.burst(h.x, h.y - 8, b.kind ? 1 : 0, 12)
    if (b.legend === 2) {
      this.blast(
        h,
        70,
        { k: 999, s: [], e: 0, d: 40 * st.damage * (1 + st.magic) * (1 + st.fire), r: 1 },
        false,
      )
      for (const t of this.grid.near(h, 70)) {
        const a = dir(h, t)
        t.vx = Math.cos(a) * 180
        t.vy = Math.sin(a) * 180
      }
    }
    if (b.legend === 5)
      for (const g of this.ghosts) {
        g.life += 2
        g.wait = 0
      }
    if (b.legend === 6) {
      this.dashCd = 0
      this.cds = this.cds.map((v) => Math.max(0, v - 1.2))
    }
    return ''
  }
  private engines(dt: number, input: Input, builds: Build[]) {
    const h = this.hero,
      st = this.stats
    const holding = builds[input.held ?? input.action]?.channel
    if (
      !holding ||
      holding !== this.driving ||
      (this.cds[input.held ?? input.action] <= 0 && this.lock <= 0) ||
      h.mode === 'dash' ||
      h.mode === 'hurt'
    )
      this.driving = ''
    let target: Unit | undefined
    const active = new Set<string>()
    for (const b of this.circuits) {
      const n = autoOf(b),
        id = b.id
      if (n === undefined || !id || active.has(id)) continue
      active.add(id)
      let m = this.meters.get(id)
      if (!m) {
        m = { cd: 0, hurt: 0, casts: 0, spent: 0, why: '' }
        this.meters.set(id, m)
      }
      m.cd = Math.max(0, m.cd - dt)
      if (n === 40) m.hurt = Math.min(threshold(b), m.hurt + this.suffered)
      const eligible =
        n === 40
          ? m.hurt >= threshold(b)
          : n === 41
            ? this.driving && this.driving === b.driver
            : this.signals.has(n)
      if (eligible && m.cd <= 0) target ??= this.targetsFrom(h, 210)[0]
      if (!eligible || m.cd > 0 || !target || h.hp <= 0) {
        m.why =
          eligible && !target && m.cd <= 0
            ? '無目標'
            : m.cd > 0
              ? '冷卻'
              : n === 41 && !b.driver
                ? '缺同組引導'
                : '等待條件'
        continue
      }
      const paid = cost(b, h.hp < st.hp * 0.5, st),
        hp = bloodCost(b, st, h.hp < st.hp * 0.5)
      if (h.mp < paid || h.hp <= hp) {
        m.why = h.mp < paid ? '能量不足' : '生命不足'
        continue
      }
      if (b.skill === 30 && !this.blinkTarget()) {
        m.why = '無法瞬移'
        continue
      }
      const s = b.supports,
        k = b.skill
      h.mp -= paid
      h.hp -= hp
      m.casts++
      m.cd = cycle(b, st)
      m.hurt = 0
      m.spent += paid
      m.why = '冷卻'
      const z: Cast = {
        k,
        s,
        e: element(b),
        polish: polish(b),
        r: castRadius(b, st),
        d: directDamage(b, st) * (s.includes(25) ? (h.move ? 0.75 : 1.45) : 1),
        minion: sourceOf(k) === '召喚物',
        auto: true,
        used: new Set(),
      }
      this.fx.put('ring', h.x, h.y, 0, 19, z.e, 0.26)
      const angle = dir(h, target)
      if (s.includes(36) && this.ghosts.some((g) => g.src?.k !== 65))
        this.blast(
          this.ghosts.splice(
            this.ghosts.findIndex((g) => g.src?.k !== 65),
            1,
          )[0],
          66,
          { k: 999, s: [], minion: z.minion, d: z.d * 1.25, r: 1, e: 6 },
          false,
        )
      this.cast(angle, z)
      if (s.includes(5)) this.after(0.29, () => this.cast(angle, { ...z, d: z.d * 0.62 }))
      this.resonate(b, angle, z)
    }
    for (const id of this.meters.keys()) if (!active.has(id)) this.meters.delete(id)
    this.suffered = 0
    this.signals.clear()
  }
  private resonate(b: Build, a: number, z: Cast) {
    for (const i of [112, 114, 118])
      if (b.supports.includes(i)) {
        for (let j = 1; j <= (i === 114 ? 3 : 2); j++)
          this.after((i === 114 ? 0.155 : 0.265) * j, () => {
            this.cast(a, {
              ...z,
              auto: true,
              paid: false,
              d: z.d * (i === 114 ? 0.44 : i === 118 ? 0.58 : 0.46),
            })
            if (i === 114 && j === 3) this.blast(this.hero, 61 * z.r, this.shade(z, 5, 0.45), false)
          })
      }
    if (b.supports.includes(82) || b.supports.includes(83)) {
      const melee = b.supports.includes(82)
      for (const t of melee ? [0.19, 0.38] : [0.32])
        this.after(t, () => this.cast(a, { ...z, auto: true, paid: false, d: z.d * (melee ? 0.48 : 0.78) }))
    }
    if (!b.supports.includes(73)) return
    const id = b.id ?? String(b.skill),
      n = (this.echoes.get(id) ?? 0) + 1
    this.echoes.set(id, n % 3)
    if (n === 3)
      for (const t of [0.36, 0.63])
        this.after(t, () => this.cast(a, { ...z, paid: false, auto: true, d: z.d * 0.55 }))
  }
  private targetsFrom(p: Pt, r: number) {
    return this.grid
      .near(p, r)
      .filter((t) => t.hp > 0 && this.line(p, dir(p, t), dist(p, t)) >= dist(p, t) - 2)
      .sort((a, b) => dist(a, p) - dist(b, p))
  }
  private blinkTarget(seen?: Set<Unit>) {
    const h = this.hero
    for (const t of this.targetsFrom(h, 146)) {
      if (seen?.has(t) || dist(h, t) > 146) continue
      const a = dir(h, t),
        l = dist(h, t)
      const goal = offset(h, a, Math.max(0, l - 15))
      let safe = this.walk(goal.x, goal.y, 7)
      for (let j = 2; safe && j < l - 15; j += 2) {
        const p = offset(h, a, j)
        safe = this.walk(p.x, p.y, 7)
      }
      if (!safe) continue
      return { t, goal, a }
    }
  }
  private flashStep(z: Cast, seen = new Set<Unit>()) {
    const h = this.hero,
      next = this.blinkTarget(seen)
    if (h.hp <= 0 || !next) return
    const { t, goal, a } = next
    seen.add(t)
    this.fx.put('beam', h.x, h.y - 10, a, dist(h, goal), 6, 0.22)
    h.x = goal.x
    h.y = goal.y
    h.a = a
    h.set('attack', 0.16)
    this.fx.put('blade', h.x, h.y - 9, a, 38, 6, 0.19)
    this.hit(t, z, a)
    if (seen.size < (this.stats.rules?.includes('riftblade') ? 5 : 3))
      this.after(0.14, () => this.flashStep(z, seen))
  }

  chapter = 0
  region = -1
  contractMap = -1
  chartTier = 0
  private brood = 0
  private remains: { x: number; y: number; k: number }[] = []
  private zones: {
    x: number
    y: number
    r: number
    delay: number
    full: number
    left: number
    tick: number
    power: number
    ice: boolean
    gas: boolean
  }[] = []
  private field(
    owner: Unit,
    x: number,
    y: number,
    r: number,
    delay: number,
    mul: number,
    gas = false,
    ice = false,
  ) {
    if (this.zones.length >= 6 || !this.walk(x, y, 2)) return
    const severe = this.chartTier >= 15 && owner.kind === 6
    const power = (12 + owner.level * 4) * mul * (severe ? 3 + (this.chartTier - 15) * 0.25 : 1)
    this.zones.push({ x, y, r, delay, full: delay, left: gas ? 1.85 : 0.32, tick: 0, power, gas, ice })
    if (severe) this.sound('warning')
  }
  private tickZones(dt: number) {
    if (!this.enemies.length) {
      this.zones.length = 0
      return
    }
    for (let i = this.zones.length - 1; i >= 0; i--) {
      const z = this.zones[i]
      if ((z.delay -= dt) > 0) continue
      if ((z.tick -= dt) <= 0) {
        const first = z.left === (z.gas ? 1.85 : 0.32)
        z.tick = 0.6
        if (first) this.fx.put(z.ice ? 'ice' : 'boom', z.x, z.y, 0, z.r, z.gas ? 4 : 8, 0.33)
        if (dist(z, this.hero) < z.r) this.hurt(z.power * (first ? 1 : 0.21), dir(z, this.hero), z.ice, true)
      }
      if ((z.left -= dt) <= 0) this.zones.splice(i, 1)
    }
  }
  private ecology(e: Unit, family: number) {
    const boss = e.kind === 6
    if (!boss && e.kind !== land(this.region).pack[0]) return false
    const z = land(this.region)
    const add = (k: number, x: number, y: number) => {
      if (this.brood >= 6 || this.enemies.length >= 26 || e.offspring) return
      const n = this.enemies.length
      this.escort(k, x, y, e.level)
      if (this.enemies.length > n) {
        this.enemies[n].offspring = true
        this.brood++
      }
    }
    const { tx: x, ty: y } = e
    const side = e.id % 2 ? 1 : -1
    if (family === 0) {
      if (boss) this.field(e, x, y, 42, 1.1, 1.35, true)
      else if (this.zones.length < 6) {
        this.field(e, e.x, e.y, 36, 0.33, 1.4, true)
        e.hp = 0
        e.set('dead', 0.38)
        return true
      }
    }
    if (family === 1) {
      for (const t of this.enemies) if (t !== e && dist(e, t) < 92) t.bulwark = 2
    }
    if (family === 2) {
      for (const t of this.enemies)
        if (t !== e && t.hp > 0 && t.hp < t.maxHp && dist(t, e) < 115) {
          t.hp = Math.min(t.maxHp, t.hp + t.maxHp * 0.08)
          this.fx.put('text', t.x, t.y - 24, 0, 0, 4, 0.55, '回春')
        }
    }
    if (family === 3) {
      this.field(e, x, y, 32, 0.92, 1.3, false, true)
      e.dive = 0.88
    }
    if (family === 4) for (const s of [-1, 1]) this.field(e, x + s * 40, y, 27, 0.94, 1, false, true)
    if (family === 5) for (const s of [-1, 1]) this.field(e, x, y + s * 35, 31, 1.16, 1.18)
    if (family === 6)
      for (let j = 0; j < 3; j++)
        this.field(
          e,
          e.x + Math.cos(e.a) * (34 + j * 36),
          e.y + Math.sin(e.a) * (34 + j * 36),
          29,
          0.86 + j * 0.22,
          1.35,
        )
    if (family === 7 && !e.offspring) {
      const body = this.remains.pop()
      if (body) add(body.k, body.x, body.y)
    }
    if (family === 8) {
      add(z.pack[1], 312 + side * 150, 155)
      if (boss) add(z.pack[2], 312 - side * 150, 245)
    }
    return false
  }
  private drawZones(c: CanvasRenderingContext2D) {
    c.save()
    for (const z of this.zones) {
      const col = z.gas ? '#c6ff52' : z.ice ? '#73edff' : '#ff824c'
      c.beginPath()
      c.arc(z.x, z.y, z.r, 0, tau)
      c.fillStyle = col + (z.delay > 0 ? '27' : '65')
      c.fill()
      c.strokeStyle = col
      c.lineWidth = 1.5
      c.stroke()
      if (z.delay > 0) {
        c.beginPath()
        c.arc(z.x, z.y, z.r - 3, -Math.PI / 2, tau * (1 - z.delay / z.full) - Math.PI / 2)
        c.strokeStyle = '#fff3c3'
        c.lineWidth = 2.5
        c.stroke()
      } else if (z.gas) {
        c.fillStyle = col
        for (let i = 1; i <= 13; i++)
          c.fillRect(
            z.x + Math.cos(i * 7) * i * 2,
            z.y + Math.sin(i * 11) * i * 1.6 - ((this.time * 18 + i * 3) % 9),
            2,
            2,
          )
      }
    }
    c.restore()
  }

  route?: (x: number, y: number, hx: number, hy: number) => number
  private guard?: { z: Cast; left: number }
  private shelter = 0
  contract = -1
  training = false
  dealt = 0
  private focus = 0
  private focusKey = -1
  private fields: (Pt & { z: Cast; left: number; tick: number })[] = []
  private casting = false
  private serial = 0
  hero = new Unit(this.serial++, -1, 0, 0)
  enemies: Unit[] = []
  ghosts: Unit[] = []
  corpses: Unit[] = []
  shots: Shot[] = []
  pool: Shot[] = []
  cds = [0, 0, 0]
  combo = 0
  accepted = false
  private comboTime = 0
  dashCd = 0
  shake = 0
  get auraCount() {
    return this.stats?.auras?.length ?? 0
  }
  get effects() {
    return this.fx
  }
  get litFields() {
    return this.fields
  }
  get frozen() {
    return this.freeze > 0
  }
  private fx: Effects
  private grid = new Grid()
  private leechBudget = 4
  private dashBuffer = 0
  cancelBufferedDash() {
    this.dashBuffer = 0
  }
  private stats!: Stats
  private time = 0
  private lock = 0
  private freeze = 0
  private inv = 0
  private hitSound = 0
  private weapon: Weapon = 'sword'
  private swing = 0
  private basicCast = false
  private events: { t: number; fn: () => void }[] = []
  constructor(
    private walk: (x: number, y: number, r: number) => boolean,
    private killed: (x: number, y: number, kind: number, elite: boolean) => void,
    private sound: (id: string) => void,
    private random: () => number = () => Math.random(),
  ) {
    this.fx = new Effects(random)
  }
  sanctuary = false
  quenched = 60
  extinguished = false
  rage = 0
  standard = 0
  private wrath = 0
  private rally = 0
  private fury = 0
  private taunt = 0
  private spirit = 0
  private pulseClock = 0
  private guardian = 0
  private stars = 0
  private starShot?: Cast
  private starCd = 0
  private blades?: { z: Cast; n: number; left: number; cd: number }
  private marks: (Pt & { z: Cast; left: number })[] = []
  private banner?: Pt & { left: number; power: number; range: number }
  get mines() {
    return this.marks.filter((m) => m.z.k === 71).length
  }
  detonate() {
    if (this.hero.hp <= 0 || this.sanctuary) return
    const line = this.marks.filter((m) => m.z.k === 71)
    this.marks = this.marks.filter((m) => m.z.k !== 71)
    line.forEach((p, i) =>
      this.after((p.z.branch === 101 ? 1 : 0.01) + i * (p.z.s.includes(100) ? 0.07 : 0.15), () => {
        const z = { ...p.z, d: p.z.d * (1 + i * 0.21) }
        this.blast(p, 53 * z.r, z)
        if (z.branch === 101) this.blast(p, 27 * z.r, z, false)
        if (z.s.includes(120)) for (const t of this.grid.near(p, 53 * z.r)) if (t.kind !== 6) t.root = 1
        if (z.s.includes(100))
          for (const t of this.grid.near(p, 30)) this.hit(t, { ...z, d: z.d * 0.6 }, 0, false)
      }),
    )
  }
  plant() {
    const b = this.stats?.auras?.find((b) => b.skill === 89)
    if (!b || this.standard < 3 || this.sanctuary || this.hero.hp <= 0) return
    this.banner = {
      x: this.hero.x,
      y: this.hero.y,
      range: 80 * radiusScale(b.supports, this.stats),
      left: b.supports.includes(101) ? 10 : 7,
      power: (this.standard * (value(b) + (b.supports.includes(101) ? 1 : 0))) / 100,
    }
    this.standard = 0
  }
  private auraCast(b: Build): Cast {
    return {
      k: b.skill,
      s: b.supports,
      d: directDamage(b, this.stats),
      polish: polish(b),
      r: castRadius(b, this.stats),
      e: element(b),
      auto: true,
      used: new Set(),
      minion: b.skill === 65,
    }
  }
  private eclipseTick(dt: number, walk: boolean) {
    const h = this.hero,
      st = this.stats,
      auras = st.auras ?? []
    this.rally -= dt
    if (this.lastRite) this.lastRite.left -= dt
    this.fury -= dt
    this.taunt -= dt
    this.guardian -= dt
    if (this.banner && ((this.banner.left -= dt) <= 0 || !auras.some((b) => b.skill === 89)))
      this.banner = undefined
    this.pulseClock -= dt
    const pulse = this.pulseClock <= 0
    if (pulse) this.pulseClock += 0.5
    const sentinel = auras.find((b) => b.skill === 65)
    const desired = sentinel ? summonCount(sentinel.supports, st) : 0
    let keep = desired
    for (const g of this.ghosts) if (g.src?.k === 65 && keep-- <= 0) g.life = 0
    for (const b of auras) {
      if (rootSkill(b.skill) === 60 && !this.extinguished) {
        const burn = b.skill === 94 ? 0.04 : b.skill === 95 ? 0.08 : 0.05
        if (h.hp <= st.hp * (0.15 + burn * dt)) {
          this.extinguished = true
          this.quenched = b.skill
        } else {
          h.hp -= st.hp * burn * dt
          if (pulse) {
            const z = this.auraCast(b)
            const center = b.skill === 94 ? this.targetsFrom(h, 175)[0] : h
            if (!center) continue
            const r = z.r * (b.skill === 94 ? 46 : 62)
            if (b.skill === 94) this.fx.put('bolt', h.x, h.y - 12, dir(h, center), dist(h, center), 0, 0.24)
            if (b.skill === 95 && h.hp < st.hp * 0.5) this.blast(h, r * 1.32, this.shade(z, 0, 1.3), false)
            this.fx.put('ring', center.x, center.y, 0, r, 0, 0.5)
            for (const t of this.grid.near(center, r)) {
              t.dot = Math.max(t.dot, 0.7)
              this.hit(t, z, 0, false, true)
            }
          }
        }
      }
      if (b.skill === 88 && pulse) {
        const r = value(b) * radiusScale(b.supports, st)
        this.fx.put('ring', h.x, h.y, 0, r, 6, 0.5)
        for (const t of this.grid.near(h, r)) t.curse = Math.max(t.curse, 0.65)
      }
      if (b.skill === 65 && this.guardian <= 0) {
        if (!pulse && keep <= 0) continue
        const z = this.auraCast(b)
        if (
          this.ghosts.filter((t) => t.src?.k === 65).length < desired &&
          this.ghosts.length < summonLimit(z.s, st)
        ) {
          const ally = new Unit(this.serial++, 7, h.x, h.y)
          ally.src = z
          ally.life = Infinity
          ally.hp = ally.maxHp = st.hp * (z.s.includes(92) ? 2 : 1)
          this.ghosts.push(ally)
        }
        for (const ally of this.ghosts)
          if (ally.src?.k === 65) {
            ally.src = z
            ally.phase = b.rank ?? 1
          }
      }
    }
    for (let i = this.marks.length - 1; i >= 0; i--)
      if ((this.marks[i].left -= dt) <= 0) this.marks.splice(i, 1)
    if (this.stars && this.starShot && (this.starCd -= dt) <= 0) {
      const z = this.starShot
      const n = this.targetsFrom(h, 210)[0]
      if (walk && n) {
        this.fan(dir(h, n), z)
        this.stars--
        if (z.k === 102) this.fan(dir(h, n) + 0.15, z)
        this.starCd = z.k === 103 ? 0.055 : z.s.includes(103) || z.s.includes(129) ? 0.08 : 0.16
      } else if (this.starCd < (z.k === 102 ? -2 : -0.8)) {
        this.stars--
        this.starCd = 0
      }
    }
    const blade = this.blades
    if (blade) {
      if ((blade.left -= dt) <= 0) this.blades = undefined
      else if ((blade.cd -= dt) <= 0) {
        blade.cd = 0.48 / (1 + 0.32 * blade.n)
        this.fx.put('spin', h.x, h.y, 0, 49 * blade.z.r, 3, 0.25)
        for (const t of this.grid.near(h, 49 * blade.z.r))
          this.hit(t, { ...blade.z, d: blade.z.d * (1 + 0.24 * blade.n) }, dir(h, t))
      }
    }
    for (const t of this.enemies) {
      if (t.hp <= 0 || !t.hexes.size) continue
      for (const [id, m] of t.hexes) {
        m.left -= dt
        m.cd -= dt
        if (m.cd <= 0) {
          m.cd += 0.5
          const z = m.z
          if (id === 67) {
            if (z.k === 115) {
              const other = this.targetsFrom(t, 110).find((n) => n !== t)
              if (other) {
                this.fx.put('bolt', t.x, t.y - 8, dir(t, other), dist(t, other), 2, 0.28)
                this.hit(other, this.shade(z, 2, 0.64), 0, false)
              }
            }
            this.fx.put('ring', t.x, t.y, 0, 10 + 8 * m.ticks++, 0, 0.44)
            if (m.ticks >= (z.s.includes(108) ? 2 : 3)) {
              t.hexes.delete(id)
              this.blast(t, 56 * z.r, { ...z, d: z.d * 2.8 })
              if (z.s.includes(135))
                for (const other of this.targetsFrom(t, 126)
                  .filter((n) => n !== t)
                  .slice(0, 3)) {
                  this.fx.put('bolt', t.x, t.y - 9, dir(t, other), dist(t, other), 2, 0.3)
                  this.hit(other, this.shade(z, 2, 1.22), 0, false)
                }
            }
          } else {
            const d =
              z.d *
              (z.k === 97 && id === 69 ? 1 + 0.24 * m.ticks++ : 1) *
              (id === 87 ? (t.move ? 0.32 : 0.16) : id === 88 ? 0.19 : 1) *
              (z.s.includes(86) ? 2.5 : 1)
            this.fx.put('ring', t.x, t.y - 7, 0, 10, id === 87 ? 8 : id === 69 ? 4 : 6, 0.27)
            if (id === 68) {
              this.recover(st.hp * (z.s.includes(109) ? 0.02 : 0.01))
              this.fx.put('bolt', t.x, t.y - 9, dir(t, h), dist(t, h), 6, 0.25)
            }
            if (id === 69 && z.k === 97 && m.left < 0.5)
              this.blast(t, 38 * z.r, this.shade(z, 6, 1.32), false)
            this.hit(t, { ...z, d }, 0, false, true)
          }
        }
        if (m.left <= 0) t.hexes.delete(id)
      }
    }
  }
  private onFall(t: Unit, z: Cast) {
    if (!this.stats.auras && !t.hexes.size) return
    const pos = { x: t.x, y: t.y }
    for (const b of this.stats.auras ?? []) {
      if (b.skill === 89) this.standard = Math.min(10, this.standard + 1)
      if (
        !((b.skill === 80 && t.dot > 0) || (b.skill === 81 && t.slow > 0) || (b.skill === 82 && t.shock > 0))
      )
        continue
      if ((z.depth ?? 0) >= 3) continue
      const q = { ...this.auraCast(b), depth: (z.depth ?? 0) + 1 }
      this.after(0.12, () => {
        if (!this.stats.auras?.some((a) => a.skill === b.skill)) return
        if (b.skill === 82)
          for (const n of this.targetsFrom(pos, 140).slice(0, 2)) {
            this.fx.put('bolt', n.x, n.y - 77, Math.PI / 2, 70, 2, 0.3)
            this.hit(n, q, 0, false)
          }
        else this.blast(pos, 51 * q.r, q, false)
      })
    }
    for (const id of [69, 67]) {
      const m = t.hexes.get(id)
      if (
        !m ||
        m.z.k === 97 ||
        m.gen >=
          (m.z.s.includes(132) ? 2 : id === 67 ? (m.z.s.includes(135) ? 4 : 2) : m.z.s.includes(104) ? 5 : 3)
      )
        continue
      const targets = this.targetsFrom(
        pos,
        id === 67
          ? 145
          : (m.z.k === 96 ? 209 : m.z.s.includes(104) || m.z.s.includes(132) ? 112 : 77) * m.z.r,
      )
      if (m.z.k === 96) targets.reverse()
      for (const n of targets.slice(0, id === 67 ? 1 : m.z.k === 96 ? 3 : 8)) {
        if (n === t) continue
        if (!n.hexes.has(id)) n.hexes.set(id, { ...m, gen: m.gen + 1, left: id === 67 ? 2 : 4, cd: 0.24 })
        const drain = t.hexes.get(68)
        if (id === 69 && drain) n.hexes.set(68, { ...drain })
        this.fx.put('bolt', pos.x, pos.y - 8, dir(pos, n), dist(pos, n), id === 67 ? 0 : 4, 0.3)
      }
    }
  }
  private fan(a: number, z: Cast) {
    const count = missiles(z.k, z.s, this.stats),
      shot = { ...z, volley: new Set<Unit>() }
    for (let i = 0; i < count; i++)
      this.shoot(
        this.hero,
        a + (i - (count - 1) / 2) * Math.min(0.16, 1.6 / count) * (z.s.includes(55) ? 0.6 : 1),
        (z.k === 91 ? 133 : 260) * (z.s.includes(9) ? 1.32 : 1),
        shot,
      )
  }
  private activateMarks(z: Cast) {
    if (!this.marks.length) return
    const lightning =
      z.e === 2 ||
      (sourceOf(z.k) === '攻擊' && skills[z.k]?.tags.includes('投射')) ||
      z.basic === 'bow' ||
      z.basic === 'crossbow'
    const cold = z.e === 1 && sourceOf(z.k) === '法術'
    if (!lightning && !cold) return
    const batch = this.marks.filter(
      (m) => (lightning && m.z.k === 70 && z.k !== 70) || (cold && m.z.k === 75 && z.k !== 75),
    )
    if (!batch.length) return
    this.marks = this.marks.filter((m) => !batch.includes(m))
    batch.forEach((p, i) =>
      this.after(0.1 * i + 0.04, () => {
        const q = p.z,
          from = batch[i - 1] ?? this.hero
        this.fx.put('bolt', from.x, from.y - 8, dir(from, p), dist(from, p), q.e, 0.31)
        this.blast(p, 59 * q.r, q)
        if (q.s.includes(106))
          for (let i = 0; i < 6; i++) this.shoot(p, (i * tau) / 6, 185, { ...q, d: q.d * 0.45 })
        if (q.s.includes(107))
          for (const n of this.targetsFrom(p, 128).slice(0, 2)) {
            this.fx.put('bolt', p.x, p.y - 9, dir(p, n), dist(p, n), 2, 0.3)
            this.hit(n, { ...q, d: q.d * 0.7 }, 0, false)
          }
      }),
    )
  }
  private ritual(a: number, z: Cast, time: number) {
    const { k, r, d, s, e } = z,
      h = this.hero
    const target = this.targetsFrom(h, 193).sort(
      (l, n) => Math.cos(dir(h, n) - a) - Math.cos(dir(h, l) - a),
    )[0]
    const p = offset(h, a, this.line(h, a, Math.min(target ? dist(h, target) : 94, 135)))
    if (k === 72) {
      const fault = offset(h, a, this.line(h, a, 37))
      this.fx.put('arc', h.x, h.y, a, 52 * r, 5, 0.3)
      this.blast(fault, 38 * r, { ...z, d: d * 0.65 })
      this.fx.put('ring', fault.x, fault.y, 0, 68 * r, 5, 0.75)
      this.after(0.75, () => {
        this.blast(fault, 68 * r, { ...z, d: d * 1.65 })
        this.blast(fault, 25 * r, z, false)
      })
    }
    if (k === 74) {
      const struck = new Set<Unit>()
      const bounce = (from: Pt) => {
        const foe = this.targetsFrom(from, from === h ? 183 : 103).find((t) => !struck.has(t))
        if (!foe || struck.size >= 4) return
        struck.add(foe)
        this.fx.put('bolt', from.x, from.y - 10, dir(from, foe), dist(from, foe), 3, 0.2)
        this.fx.put('spin', foe.x, foe.y - 9, 0, 16, 3, 0.24)
        this.hit(foe, { ...z, d: d * Math.pow(0.9, struck.size - 1) }, dir(from, foe))
        this.after(0.12, () => bounce(foe))
      }
      bounce(h)
    }
    if (k === 76) {
      this.wrath = this.rage * 0.09
      this.rage = 0
      this.fury = 4
      this.blast(h, 60 * r, z)
    }
    if (k === 77) {
      const cnt = this.grid.near(h, 86 * r).length
      this.recover(Math.min(5, cnt) * this.stats.hp * 0.03)
      this.taunt = 2
      this.rally = 5
      this.blast(h, 86 * r, z)
    }
    if (k === 78) {
      const from = { x: h.x, y: h.y }
      this.fx.put('ring', from.x, from.y, 0, 25, 6, 0.68)
      this.after(0.68, () => this.ray(dist(from, h) < 5 ? a : dir(from, h), z, 185, 13 * r, from))
    }
    if (k === 79) {
      for (const delay of [0.02, 0.32, 0.62])
        this.after(delay, () => {
          this.fx.put('spin', p.x, p.y, 0, 70 * r, 7, 0.3)
          for (const n of this.grid.near(p, 70 * r)) {
            this.push(n, dir(n, p), 95)
            this.hit(n, { ...z, d: d * 0.45 }, dir(p, n))
          }
        })
      this.after(0.93, () => {
        this.blast(p, 67 * r, z)
        this.blast(p, 27 * r, z, false)
      })
    }
    if (k === 61) this.fan(a, z)
    if (k === 62) this.charge(z)
    if (k === 63)
      this.blades = { z, n: Math.min(5, (this.blades?.n ?? 0) + 1), left: 4 * time, cd: this.blades?.cd ?? 0 }
    if ([67, 68, 69].includes(k) && target) {
      const list = k === 69 ? this.grid.near(target, 35 * r) : [target]
      for (const n of list) {
        n.hexes.set(k, { z, left: (k === 68 ? 3 : k === 67 ? 2 : 4) * time, cd: 0.5, gen: 0, ticks: 0 })
        this.fx.put('bolt', h.x, h.y - 9, dir(h, n), dist(h, n), e, 0.3)
        this.hit(n, { ...z, d: d * (s.includes(109) ? 0.1 : 0.25) }, a)
      }
    }
    if (k === 71) return this.lay(a, p, z, time)
    if ([70, 75].includes(k)) {
      const same = this.marks.filter((t) => t.z.k === k)
      if (same.length >= (k === 71 ? 6 : 3)) this.marks.splice(this.marks.indexOf(same[0]), 1)
      this.marks.push({ ...p, z, left: 12 * time })
      this.fx.put('ring', p.x, p.y, 0, 19, e, 0.23)
    }
  }

  escortLimit = Infinity
  reset(x: number, y: number) {
    this.escortLimit = Infinity
    this.combos = 0
    this.lastRite = undefined
    this.extinguished = false
    this.marks = []
    this.banner = this.blades = this.starShot = undefined
    this.wrath = this.guardian = this.fury = this.taunt = this.rally = this.pulseClock = this.stars = 0
    if (this.hero.hp <= 0) this.standard = this.rage = 0
    const { hp, mp } = this.hero
    this.hero = new Unit(this.serial++, -1, x, y)
    Object.assign(this.hero, { hp, mp })
    this.brood = 0
    this.zones = []
    this.remains = []
    this.enemies = []
    this.ghosts = []
    this.shots = []
    this.corpses = []
    this.events = []
    this.fields = []
    this.focus = 0
    this.focusKey = -1
    this.signals.clear()
    this.suffered = 0
    this.driving = ''
    this.produced = 0
    this.meters.clear()
    this.echoes.clear()
    this.hasteTime = this.mirrorCd = 0
    this.dealt = 0
    this.training = false
    this.guard = undefined
    this.shelter = 0
    this.fx.clear()
    this.grid.cells.clear()
    this.evadeGrace = 0
    this.alternate = this.usingOff = false
    this.lock = this.shake = this.dashCd = this.inv = this.freeze = this.dashBuffer = 0
    this.reprise = undefined
    this.counterCd = this.castTime = this.starTime = this.combo = this.comboTime = 0
    this.cds.fill(0)
  }
  pressure = 0
  private reprise?: { x: number; y: number; left: number; boss: Unit; damage: number }
  escort(k: number, x: number, y: number, level: number, elite = false) {
    if (this.enemies.length >= this.escortLimit) return
    for (let j = 0; j < 40; j++) {
      const u = j ? 88 + ((j * 107) % 450) : x,
        v = j ? 113 + ((j * 47) % 180) : y
      if (
        Math.hypot(this.hero.x - u, this.hero.y - v) < 100 ||
        !this.walk(u, v, 10) ||
        this.enemies.some((t) => Math.hypot(t.x - u, t.y - v) < 32)
      )
        continue
      this.spawn(k, u, v, level, elite)
      return
    }
  }
  spawn(k: number, x: number, y: number, level: number, elite = false) {
    const e = new Unit(this.serial++, k, x, y, level, elite)
    e.hp = e.maxHp =
      hp[k] *
      (1 + this.pressure * (k === 6 ? 0.65 : 1)) *
      (1 + (k === 6 ? 0.69 : 0.49) * (level - 1)) *
      (elite && k !== 6 ? 2.45 : 1)
    if (elite && k !== 6) e.affix = Math.floor(this.random() * 3)
    e.wait = 0.35 + this.random() * 0.53
    this.enemies.push(e)
    this.fx.put('ring', x, y, 0, k === 6 ? 40 : 14, 8, 0.39)
  }
  private castTime = 0
  private counterCd = 0
  private starTime = 0
  private after(t: number, fn: () => void) {
    if (this.events.length >= 192) return
    this.events.push({ t, fn })
  }
  private move(e: Unit, x: number, y: number) {
    if (e.root > 0) return
    const r = e.kind === 6 ? 11 : 6
    if (this.walk(e.x + x, e.y, r)) e.x += x
    if (this.walk(e.x, e.y + y, r)) e.y += y
  }
  private line(p: Pt, a: number, d: number) {
    const dx = Math.cos(a),
      dy = Math.sin(a)
    for (let i = 4; i <= d; i += 4) if (!this.walk(p.x + dx * i, p.y + dy * i, 2)) return i - 4
    return d
  }
  hazard(x: number, y: number, level: number) {
    this.fx.put('boom', x, y, 0, 35, 8, 0.38)
    this.fx.burst(x, y, 8, 15)
    if (Math.hypot(x - this.hero.x, y - this.hero.y) < 35)
      this.hurt(12 + level * 4, dir({ x, y }, this.hero), false, true)
  }
  private hurt(d: number, a: number, slow = false, hazard = false) {
    const h = this.hero
    if (this.training) return
    if (this.inv > 0 || h.hp <= 0) return
    // A single volley should not re-roll every overlapping bolt after an evade.
    if (!hazard && this.evadeGrace > 0) return
    if (!hazard && this.stats.evasion && this.random() < evadeChance(this.stats)) {
      this.evadeGrace = 0.32
      this.fx.put('text', h.x, h.y - 30, 0, 0, 4, 0.55, '閃避')
      return
    }
    if (this.banner && dist(h, this.banner) < this.banner.range) d *= 0.8
    if (this.ghosts.some((g) => g.src?.k === 65 && g.phase >= 5)) d *= 0.89
    if (this.guard) {
      const { z } = this.guard
      this.guard = undefined
      this.inv = 0.3
      if (z.k === 125) {
        h.mp = Math.min(this.stats.mp, h.mp + 18)
        d *= 0.45
        this.inv = 0
      } else {
        this.blast(h, 75 * z.r, { ...z, auto: true, paid: false, d: z.d * 1.5 })
        if (z.k === 124 || z.s.includes(137)) this.scatter(h, this.shade(z, 3, 0.62), 8)
        if (z.s.includes(121)) this.recover(this.stats.hp * 0.08)
        return
      }
    }
    if (this.stats.rules?.includes('bond')) d *= 1 - 0.09 * Math.min(6, this.ghosts.length)
    if (this.starTime > 0 && this.stats.rules?.includes('wall')) d *= 0.5
    // Physical strikes and projectiles use armour. Ground spells bypass
    // rating, retaining flat mitigation from legacy modifiers and auras.
    d = Math.max(
      1,
      d * (1 - Math.min(0.8, hazard ? (this.stats.flatGuard ?? this.stats.armor) : this.stats.armor)),
    )
    if (hazard && this.shield <= 0 && this.stats.cores?.includes('forge-vow')) d *= 0.65
    this.shieldWait = rechargeDelay(this.stats)
    const absorbed = Math.min(d, this.shield)
    if (absorbed) {
      this.shield -= absorbed
      d -= absorbed
      this.fx.put('text', h.x, h.y - 43, 0, 0, 1, 0.76, this.shield ? '盾 −' + Math.ceil(absorbed) : '破盾')
      if (!this.shield) this.fx.burst(h.x, h.y - 12, 1, 16)
    }
    if (this.stats.cores?.includes('reservoir')) {
      const absorb = Math.min(h.mp, d * 0.4)
      h.mp -= absorb
      d -= absorb
    }
    if (this.contract === 3) h.mp = Math.max(0, h.mp - 6)
    for (const dose of this.doses.list.values())
      if (dose.seconds - dose.left < 4) {
        d *= 1 - dose.ward
        if (dose.legend === 1) d *= 0.72
        if (dose.legend === 7) {
          const absorb = Math.min(h.mp, d * 0.3)
          h.mp -= absorb
          d -= absorb
        }
      }
    if (this.stats.rules?.includes('retort') && this.counterCd <= 0 && h.hp > d) {
      this.counterCd = 0.8
      this.blast(h, 78, { d: counterPower(this.stats), k: 999, r: 1, e: 5, s: [], auto: true }, false)
    }
    this.suffered += Math.min(h.hp, d)
    h.hp = Math.max(0, h.hp - d)
    h.flash = 0.12
    this.inv = this.stats.cores?.includes('carapace') && h.hp <= this.stats.hp / 2 ? 0.72 : 0.46
    if (this.stats.cores?.includes('briar'))
      this.blast(h, 55, { d: d * 1.2, k: 999, s: [], r: 1, e: 5 }, false)
    this.shake = 3.5
    this.freeze = 0.044
    if (slow && this.stats.gift !== 2) h.slow = 1.25 * (1 - (this.stats.chillWard ?? 0))
    h.vx = Math.cos(a) * 99
    h.vy = Math.sin(a) * 99
    if (this.stats.cores?.includes('anchor')) {
      h.vx = h.vy = 0
      h.mp = Math.min(this.stats.mp, h.mp + d * 0.5)
    }
    h.set(h.hp ? 'hurt' : 'dead', h.hp ? 0.14 : 0.65)
    this.sound(h.hp ? 'hurt' : 'death')
    this.fx.burst(h.x, h.y - 12, 8, 13)
    if (d > 0) this.fx.put('text', h.x, h.y - 30, 0, 0, 8, 0.55, '−' + Math.ceil(d))
  }
  // Snapshot offensive power before crit/target mitigation. Resolve target state once per tick.
  private tickAilments(e: Unit, dt: number) {
    if (e.dot > 0 && e.dps > 0)
      this.hit(e, { k: 0, s: [], d: e.dps * Math.min(dt, e.dot), e: 0, r: 1 }, 0, false, true)
    if (e.tox > 0) this.hit(e, { k: 4, s: [], d: e.poison * Math.min(dt, e.tox), e: 4, r: 1 }, 0, false, true)
    if ((e.dot -= dt) <= 0) {
      e.dps = 0
      e.burnSource = undefined
    }
    if ((e.tox -= dt) <= 0) {
      e.poison = e.poisonCap = 0
      e.venomSource = undefined
    }
  }
  private hit(e: Unit, z: Cast, a: number, procs = true, dot = false) {
    if (e.hp <= 0 || this.hero.hp <= 0) return
    const { s, k } = z,
      st = this.stats
    const relics = st.relics ?? 0,
      pacts = st.pacts ?? 0
    const has = (name: string) => st.rules?.includes(name)
    const summon = z.minion ?? sourceOf(k) === '召喚物'
    const crit =
      !dot &&
      (summon
        ? this.random() < (st.minionCrit ?? 0.07)
        : (this.starTime > 0 && has('veil')) ||
          this.random() <
            critical(k, st) +
              (s.includes(89) ? 0.24 : 0) -
              (s.includes(90) ? 0.04 : 0) +
              (e.slow > 0 && st.cores?.includes('vapour') ? 0.22 : 0) +
              (relics & 8 && this.starTime > 0 ? 0.2 : 0))
    const forged = this.region < 0 && e.kind === 6 && e.level % 4 === 3 && !dot
    const tethered =
      this.region < 0 && e.kind === 6 && e.level % 4 === 2 && this.enemies.some((t) => t !== e && t.hp > 0)
    const guard =
      this.region === 1 &&
      e.kind !== 0 &&
      this.enemies.some((t) => t.kind === 0 && t.hp > 0 && dist(e, t) < 100)
    const shell =
      this.region === 4 &&
      (e.kind === 5 || e.kind === 6) &&
      !dot &&
      !(e.dot > 0 || e.tox > 0 || e.shock > 0 || e.slow > 0 || e.exposed > 0)
    const burning = e.dot > 0
    const execute = !dot && s.includes(27) && e.kind !== 6 && !e.elite && e.hp <= 0.15 * e.maxHp
    const m = st.bonus,
      distance = dist(this.hero, e)
    const situational = dot
      ? ailmentScale(st) - 1
      : (e.curse > 0 ? (m?.curse ?? 0) : 0) +
        (e.slow > 0 ? (m?.icebound ?? 0) : 0) +
        (e.shock > 0 ? (m?.charged ?? 0) : 0) +
        (e.tox > 0 || e.hexes.has(87) ? (m?.bleed ?? 0) : 0) +
        (burning ? (m?.ash ?? 0) : 0) +
        (burning || e.tox > 0 || e.slow > 0 || e.shock > 0 ? (st.fracture ?? 0) : 0) +
        (e.elite || e.kind === 6 ? (m?.elite ?? 0) : 0) +
        (this.starTime > 0 ? (m?.rush ?? 0) : 0) +
        (distance > 90 ? (m?.hunt ?? 0) : distance <= 45 ? (m?.guard ?? 0) : 0)
    let d = execute
      ? e.hp
      : z.d *
        (e.curse > 0 ? 1.28 : 1) *
        (s.includes(30) ? (dist(this.hero, e) > 90 ? 1.45 : 0.8) : 1) *
        (!dot && pacts & 4 && this.hero.hp < st.hp / 2 ? 1.2 : 1) *
        (!dot && relics & 2 && (e.tox > 0 || e.slow > 0) ? 1.18 : 1) *
        (!dot && relics & 4 && (e.kind === 6 || e.elite) ? 1.14 : 1) *
        (guard ? 0.55 : shell ? 0.72 : 1) *
        (tethered ? 0.6 : e.exposed > 0 ? 1.45 : forged ? (e.slow > 0 ? 0.88 : 0.58) : 1) *
        (e.kind === 6 && e.mode === 'wind' && e.cycle === 2 ? 0.58 : 1) *
        (s.includes(91) && (e.elite || e.kind === 6) ? 1.3 : 1) *
        (s.includes(86) && !dot ? 0.4 : 1) *
        (this.banner && dist(this.hero, this.banner) < this.banner.range ? 1 + this.banner.power : 1) *
        (crit
          ? 1.95 + (s.includes(89) ? -0.25 : 0) + (s.includes(90) ? 1.4 : 0) + (summon ? 0 : (m?.impact ?? 0))
          : 1) *
        (dot
          ? 1
          : contactScale(
              st,
              k,
              distance,
              summon,
              z.basic,
              !!(summon && has('choir') && this.ghosts.some((g) => g.src?.k !== this.ghosts[0]?.src?.k)),
            )) *
        Math.max(0.05, 1 + situational) *
        (e.shock > 0 ? 1.24 : 1) *
        (e.affix === 1 && !s.includes(91) ? 0.74 : 1)
    const time = ailmentTime(s, z.polish)
    const chilled = e.slow > 0
    const manual = !dot && !summon && !z.auto && (z.basic || (z.paid && procs))
    if (manual && k !== 76) this.rage = Math.min(10, this.rage + 1)
    if (manual && crit) this.signals.add(42)
    if (manual && e.shock > 0) this.signals.add(45)
    const ailments =
      s.includes(85) || s.includes(84)
        ? ([
            e.slow,
            e.shock,
            e.dot,
            e.dps,
            e.tox,
            e.poison,
            e.poisonCap,
            e.burnSource,
            e.venomSource,
          ] as const)
        : null
    if (!dot && !execute && e.mode === 'wind' && this.stats.cores?.includes('dusk-star')) d *= 1.42
    if (e.bulwark > 0 && !execute) d *= 0.68
    this.dealt += d
    e.hp -= d
    if (!dot) {
      if (s.length && s.some((i) => i >= 110)) this.exalt(e, z, a)
      if (s.includes(105) && e.hexes.has(87) && !z.used?.has(105)) {
        z.used?.add(105)
        this.recover(st.hp * 0.02)
      }
      for (const id of [87, 88])
        if (s.includes(id) || (id === 87 && s.includes(124))) {
          const old = e.hexes.get(id)
          if (!old || z.d >= old.z.d)
            e.hexes.set(id, {
              z,
              left: (id === 87 ? (s.includes(124) ? 5 : 3) : 2) * time,
              cd: old?.cd ?? 0.5,
              gen: 0,
              ticks: 0,
            })
        }
      if (!s.includes(84))
        for (let i = 0; i < 3; i++)
          if (s.includes(95 + i)) {
            const rate = [0.22, 0.18, 0.15][i]
            this.fx.burst(e.x, e.y - 4, i, 4)
            this.after(0.01, () =>
              this.hit(
                e,
                {
                  k: 999,
                  e: i,
                  d: z.d * rate * (1 + elementalBonus(i, st)),
                  s: s.includes(85) ? [85] : [],
                  r: 1,
                  auto: true,
                },
                a,
                false,
              ),
            )
          }
      if (has('fuse') && skills[k]?.tags.includes('陷阱') && z.used && !z.used.has(-155)) {
        z.used.add(-155)
        const p = { x: e.x, y: e.y }
        this.after(0.12, () =>
          this.blast(p, 76, { d: z.d * 1.4, k: 999, r: 1, e: 2, s: [], auto: true }, false),
        )
      }
      if (s.some((n) => n >= 46 && n < 82)) this.imprint(e, z, a, chilled, burning)
      if (pacts & 1 && e.hp <= 0) this.hero.mp = Math.min(st.mp, this.hero.mp + 4)
      if (pacts & 2 && z.heavy) e.slow = Math.max(e.slow, 1)
      if (e.mode === 'idle' && e.hp > 0 && e.kind !== 6) e.set('hurt', 0.105)
      if (!summon && crit && has('owl')) this.dashCd = Math.max(0, this.dashCd - 0.18)
      if (has('bank') && distance > 90 && e.kind !== 6 && !e.elite) e.root = Math.max(e.root, 0.6)
      if (z.basic && has('ferry')) e.curse = Math.max(e.curse, 4)
      if (z.basic && ranged(z.basic) && has('frost')) e.slow = Math.max(e.slow, 1.4)
      if (has('mirror') && /射線|引導/.test(skills[k]?.tags ?? '')) e.slow = Math.max(e.slow, 1.2)
      if (!z.basic && z.used) {
        if (has('storm') && e.shock > 0 && !z.used.has(-2)) {
          z.used.add(-2)
          this.hero.mp = Math.min(st.mp, this.hero.mp + 8)
        }
        if (has('ember') && burning && !z.used.has(-3) && this.contract !== 1) {
          z.used.add(-3)
          this.hero.hp = Math.min(st.hp, this.hero.hp + 5)
        }
      }
      if (z.e === 1 && has('zero')) e.shock = Math.max(e.shock, 1.5)
      if (z.e === 0 || (z.e === 2 && st.cores?.includes('conduct')) || (z.basic && has('kindle'))) {
        const flame = z.d * (s.includes(86) ? 2.5 : 1) * ailmentRate(0) * (z.basic && has('kindle') ? 2 : 1)
        if (flame >= e.dps) e.burnSource = z
        e.dot = Math.max(e.dot, 2 * time)
        e.dps = Math.max(flame, e.dps)
      }
      if (z.e === 1) e.slow = 1.6 * time
      if (z.e === 2) e.shock = 1.5 * time
      if (z.e === 4 || (z.basic && has('venom'))) {
        if (e.tox > 0 && st.cores?.includes('venombank')) e.poisonCap = Math.max(e.poisonCap, 2.5 * z.d)
        e.venomSource = z
        e.tox = Math.max(e.tox, 3 * time)
        if (st.cores?.includes('sepsis')) e.tox = Math.min(6, e.tox + 1)
        e.poisonCap = Math.max(e.poisonCap, z.d * (z.basic && has('venom') ? 2 : 1.4))
        e.poison = Math.min(e.poison + z.d * (s.includes(86) ? 2.5 : 1) * ailmentRate(4), e.poisonCap)
      }
      if ((procs || z.basic) && z.used && st.cores) {
        const core = (id: string) => st.cores!.includes(id)
        const once = (id: number) => !z.used!.has(id) && z.used!.add(id)
        const point = { x: e.x, y: e.y }
        const echo = (element: number, scale: number, radius: number, delay = 0.25) =>
          this.after(delay, () =>
            this.blast(
              point,
              radius * z.r,
              { e: element, d: z.d * scale, k: 999, r: 1, minion: z.minion, s: [] },
              false,
            ),
          )
        const tags = skills[k]?.tags ?? ''
        if (core('apex-vesper') && crit && !summon && !z.basic && tags.includes('近戰') && once(-9061))
          echo(2, 0.85, 54)
        // Oaths share a cast token across projectiles, repeats and minions.
        // Secondary hits never receive this token or a trigger driver.
        if (st.oaths && k !== 999) {
          for (const [id, gate, act] of st.oaths) {
            if (z.used.has(-2000 - id)) continue
            let match = false
            switch (gate) {
              case 0:
                match = !!z.basic && !!st.off
                break
              case 1:
                match = z.basic === 'hammer' || z.basic === 'axe'
                break
              case 2:
                match = summon
                break
              case 3:
              case 4:
              case 5:
              case 6:
              case 7:
                match = !z.basic && tags.includes(['近戰', '投射', '引導', '陷阱', '圖騰'][gate - 3])
                break
              case 8:
                match = crit
                break
              case 9:
                match = burning
                break
              case 10:
                match = this.hero.hp < st.hp * 0.5
                break
              case 11:
                match = e.curse > 0
                break
              case 12:
                match = this.shield > 0
                break
              case 13:
                match = st.shield > 0 && this.shield <= 0
                break
              case 14:
                match = !!z.basic && !!z.dashed
                break
              case 15:
                match = e.tox > 0
                break
              case 16:
              case 17:
              case 18:
              case 19:
                match = z.e === (gate === 19 ? 4 : gate - 16)
                break
              case 20:
                match = distance <= 45
                break
              case 21:
                match = distance > 90
                break
              case 22:
                match = !!e.elite || e.kind === 6
                break
              case 23:
                match = this.hero.mp < st.mp * 0.3
                break
              case 24:
                match = !!st.auras?.length
                break
              case 25:
                match = e.slow > 0
                break
              case 26:
                match = e.shock > 0
                break
              case 27:
                match = !z.basic && tags.includes('範圍')
                break
            }
            if (!match || !once(-2000 - id)) continue
            switch (act) {
              case 0:
                echo(0, 0.46, 50, 0.32)
                break
              case 1:
                echo(1, 0.4, 58, 0.06)
                break
              case 2:
              case 9:
                for (let i = 0; i < (act === 2 ? 2 : 4); i++)
                  this.shoot(
                    point,
                    a + (act === 2 ? (i - 0.5) * 0.84 : (i * tau) / 4),
                    180,
                    {
                      k: 999,
                      minion: summon,
                      d: z.d * (act === 2 ? 0.32 : 0.24),
                      e: act === 2 ? 2 : 4,
                      r: 1,
                      s: [],
                    },
                    false,
                    true,
                  )?.hit.add(e)
                break
              case 3:
                this.blast(this.hero, 54, { k: 999, minion: summon, d: z.d * 0.55, e: 6, r: 1, s: [] }, false)
                break
              case 4:
                e.exposed = Math.max(1.2, e.exposed)
                break
              case 5:
                e.curse = Math.max(3, e.curse)
                break
              case 6:
                this.shield = Math.min(st.shield, this.shield + 6)
                break
              case 7:
                this.hero.mp = Math.min(st.mp, this.hero.mp + 4)
                break
              case 8:
                this.dashCd = Math.max(0, this.dashCd - 0.24)
                break
              case 10:
                e.shock = Math.max(2, e.shock)
                break
              case 11:
                e.slow = Math.max(2.5, e.slow)
                break
            }
          }
        }
        if (core('streak') && z.basic && once(-53) && crit)
          this.blast(this.hero, 56, { d: z.d * 0.4, e: 3, k: 999, r: 1, s: [] }, false)
        if (core('raincall') && tags.includes('圖騰') && once(-54))
          this.shootRadialFriendly(e, { ...z, used: undefined })
        if (core('mourn') && e.curse > 0 && once(-55)) echo(6, 0.44, 50)
        if (core('charcoal') && burning) e.dot = Math.max(3, e.dot)
        if (core('molt') && z.e === 1 && e.tox > 0) e.curse = Math.max(2, e.curse)
        if (core('bloodwell') && !z.basic && this.hero.hp <= st.hp * 0.5 && once(-56)) echo(0, 0.55, 41)
        if (core('echo') && z.basic && once(-57) && this.hero.mp >= 6) {
          this.hero.mp -= 6
          echo(2, 0.75, 43)
        }
        if (core('fault') && (z.basic === 'hammer' || tags.includes('地裂')))
          e.exposed = Math.max(0.65, e.exposed)
        if (core('weaver') && !z.basic && crit && once(-58))
          this.cds = this.cds.map((t) => Math.max(0, t - 0.16))
        if (core('shard') && tags.includes('投射') && once(-59))
          for (const theta of [-0.46, 0.46])
            this.shoot(
              point,
              a + theta,
              198,
              { k: 999, minion: z.minion, d: z.d * 0.45, e: z.e, r: 1, s: [] },
              false,
              true,
            )?.hit.add(e)
        if (core('gravehand') && tags.includes('召喚') && once(-60)) e.curse = Math.max(e.curse, 3)
        if (core('squall') && z.dashed && z.basic && once(-61)) echo(2, 0.5, 38)
        if (core('snare') && tags.includes('陷阱') && once(-62)) echo(1, 0.65, 60, 0.6)
        if (core('aftershock') && tags.includes('範圍') && once(-63))
          this.blast(
            this.hero,
            50 * z.r,
            { d: z.d * 0.46, e: 5, k: 999, minion: z.minion, r: 1, s: [] },
            false,
          )
        if (
          core('quake') &&
          (z.heavy || z.basic === 'hammer' || skills[k]?.tags.includes('地裂')) &&
          once(-51)
        )
          echo(5, 0.58, 54)
        if (core('thaw') && z.e === 1 && chilled) {
          if (e.kind === 6 || e.elite) e.shock = 1.2
          else e.root = Math.max(e.root, 0.8)
        }
        if (!ailments && core('wildfire') && z.e === 0 && e.dot > 0 && once(-52))
          for (const t of this.grid
            .near(e, 74)
            .filter((t) => t !== e && t.hp > 0 && this.line(e, dir(e, t), dist(e, t)) >= dist(e, t) - 4)
            .slice(0, 3)) {
            if (t.dps < e.dps * 0.7) {
              t.burnSource = z
              t.dps = e.dps * 0.7
              t.dot = Math.max(t.dot, e.dot)
            }
          }
      }
      if (z.basic && e.kind !== 6 && st.rules?.includes('bell')) e.root = Math.max(e.root, 0.85)
      if (z.basic && !z.used?.has(-1)) {
        this.hero.mp = Math.min(
          st.mp,
          this.hero.mp +
            Math.max(0, weapons[z.basic].energy + (st.bonus?.gain ?? 0) + (st.gift === 1 ? 5 : 0)),
        )
        if (this.castTime > 0 && has('reverse') && this.contract !== 1)
          this.hero.hp = Math.min(st.hp, this.hero.hp + 8)
        z.used?.add(-1)
      }
      const drain = summon || this.contract === 1 ? 0 : Math.min(d * st.leech, this.leechBudget)
      this.hero.hp = Math.min(st.hp, this.hero.hp + drain)
      this.leechBudget -= drain
      const push =
        (k === 5 ? 185 : k < 0 ? (z.heavy ? 156 : 58) : 35) *
        (e.kind === 6 ? 0.08 : e.elite ? (this.region === 0 && k === 3 ? 0.94 : 0.42) : 1)
      e.vx = Math.cos(a) * push
      e.vy = Math.sin(a) * push
      if ((s.includes(12) || (z.basic && st.cores?.includes('undertow'))) && e.kind !== 6) {
        e.vx = (this.hero.x - e.x) * 1.7
        e.vy = (this.hero.y - e.y) * 1.7
      }
      if ((s.includes(23) || (s.includes(39) && this.hero.hp < st.hp * 0.5)) && e.kind !== 6) {
        e.vx = Math.cos(a) * 185
        e.vy = Math.sin(a) * 185
        if (s.includes(23)) this.hero.mp = Math.max(0, this.hero.mp - 1)
      }
      e.flash = 0.09
      this.fx.burst(e.x, e.y - 10, z.e, crit ? 13 : 5, a, 2.8)
      this.fx.put(
        'text',
        e.x + this.random() * 10 - 5,
        e.y - (e.kind === 6 ? 45 : 20),
        0,
        0,
        crit ? 9 : z.e,
        0.47,
        Math.round(d) + (crit ? '!' : ''),
      )
      if (this.hitSound <= 0) {
        this.hitSound = 0.075
        this.sound(crit ? 'crit' : 'hit')
      }
      if ((k < 0 && !ranged(z.basic ?? 'sword')) || crit) {
        this.freeze = z.heavy ? 0.062 : crit ? 0.047 : 0.032
        this.shake = z.heavy ? 3 : crit ? 2 : 1.2
      }
      // A secondary hit may spark once. Resolve after the original chain selects its targets.
      if (crit && s.includes(7) && !z.arc) {
        const from = { x: e.x, y: e.y }
        this.after(0.075, () => {
          const target =
            this.grid
              .near(from, 76)
              .filter((t) => t !== e && this.line(from, dir(from, t), dist(from, t)) >= dist(from, t) - 4)
              .sort((a, b) => dist(from, a) - dist(from, b))[0] ?? (e.hp > 0 ? e : undefined)
          if (!target) return
          this.fx.put('bolt', from.x, from.y - 11, dir(from, target), dist(from, target), 2, 0.22)
          this.fx.put('ring', target.x, target.y - 9, 0, 18, 2, 0.22)
          this.sound('spark')
          this.hit(target, { ...z, d: z.d * 0.52, e: 2, arc: true }, dir(from, target), false)
        })
      }
      if (procs) {
        const mark = { x: e.x, y: e.y }
        // Secondary bursts lose all links. A shared token set spans a volley and its repeats.
        const once = (id: number) => {
          if (!s.includes(id) || !z.used || z.used.has(id)) return false
          z.used.add(id)
          return true
        }
        const h = this.hero
        const secondary = (element: number, rate: number, delay: number, radius: number) => {
          this.fx.put('ring', mark.x, mark.y, 0, radius, element, delay)
          this.after(delay, () =>
            this.blast(mark, radius, { ...z, s: [], k: 999, d: z.d * rate, e: element }, false),
          )
        }
        if (e.kind !== 6 && once(18)) e.root = 0.8
        if (burning && once(19)) {
          e.dot = e.dps = 0
          secondary(1, 0.64, 0.08, 38)
        }
        if (e.curse > 0 && once(24)) {
          e.curse = 0
          h.mp = Math.min(st.mp, h.mp + 12)
        }
        if (once(20)) e.curse = 2
        if (z.dashed && once(26)) secondary(2, 0.85, 0.09, 29)
        if (h.mp >= 3 && once(28)) {
          h.mp -= 3
          secondary(4, 0.42, 0.08, 12)
        }
        if (e.tox > 0 && once(29)) h.hp = Math.min(st.hp, h.hp + 4)
        if (dist(h, e) < 52 && this.shelter <= 0 && once(31)) {
          this.inv = Math.max(this.inv, 0.18)
          this.shelter = 2
        }
        if (once(32)) {
          e.shock = Math.max(e.shock, 1.5 * time)
          this.fx.put('ring', e.x, e.y - 9, 0, 22, 2, 0.25)
          this.shootRadialFriendly(e, { ...z, e: 2, star: true, used: undefined, volley: undefined })
          this.sound('spark')
        }
        if (once(34)) secondary(0, 0.65, 0.7, 42)
        if (once(35)) {
          if (chilled && e.kind !== 6) e.root = 0.6
          e.slow = 1.2
        }
        if (chilled && s.includes(14) && !z.used?.has(14)) {
          z.used?.add(14)
          e.slow = 0
          this.after(0.06, () => this.blast(mark, 44 * z.r, { ...z, s: [], d: z.d * 0.55, e: 2 }, false))
        }
        if (s.includes(11)) {
          this.fx.put('ring', e.x, e.y, 0, 14, z.e, 0.52)
          this.after(0.52, () => this.blast(mark, 36 * z.r, { ...z, d: z.d * 0.61 }, false))
        }

        const relays = z.e === 2 && st.cores?.includes('relay') ? 2 : 0
        if (s.includes(2) || k === 2 || relays) {
          let last = e
          const seen = new Set([e])
          for (let j = 0; j < (s.includes(2) ? 2 : 0) + (k === 2 ? 1 : 0) + relays; j++) {
            const n = this.grid
              .near(last, 77)
              .find((t) => !seen.has(t) && this.line(last, dir(last, t), dist(last, t)) >= dist(last, t) - 4)
            if (!n) break
            this.fx.put('bolt', last.x, last.y - 11, dir(last, n), dist(last, n), z.e, 0.26)
            seen.add(n)
            this.hit(n, { ...z, d: z.d * 0.75 ** (j + 1) }, dir(last, n), false)
            last = n
          }
        }
      }
    }
    if (ailments) {
      ;[e.slow, e.shock, e.dot, e.dps, e.tox, e.poison, e.poisonCap, e.burnSource, e.venomSource] = ailments
    }
    if (this.training) {
      e.hp = e.maxHp
      return
    }
    if (e.hp <= 0 && e.mode !== 'dead') {
      e.set('dead', 0.49)
      this.onFall(e, z)
      this.fx.burst(e.x, e.y - 10, z.e, 12)
      const mark = { x: e.x, y: e.y }
      const killing = dot && k === 4 ? e.venomSource : dot && k === 0 ? e.burnSource : z
      if (dot && k === 4 && z.e === 4 && has('plague') && e.venomSource) {
        for (const other of this.targetsFrom(mark, 68)) {
          if (other.poison >= e.poison * 0.5) continue
          other.tox = Math.max(2, other.tox)
          other.poison = other.poisonCap = e.poison * 0.5
          other.venomSource = undefined
          this.fx.put('bolt', mark.x, mark.y - 10, dir(mark, other), dist(mark, other), 4, 0.28)
        }
      }
      if (killing?.s.includes(10) && (killing.depth ?? 0) < 3)
        this.after(0.1, () =>
          this.blast(
            mark,
            53 * killing.r,
            { ...killing, d: killing.d * 0.68, depth: (killing.depth ?? 0) + 1, s: [10] },
            false,
          ),
        )
      if (this.region === 2 && e.kind === 0) this.shootRadial(e, 5, 5, e.a)
      if (e.affix === 2) this.shootRadial(e, 7, 9, 0)
      if (manual) this.signals.add(43)
      if (!e.offspring) this.killed(e.x, e.y, e.kind, e.elite)
    }
  }
  private blast(p: Pt, r: number, z: Cast, proc = true) {
    this.fx.put(z.e === 1 ? 'ice' : 'boom', p.x, p.y, 0, r, z.e, 0.33)
    this.fx.burst(p.x, p.y, z.e, 10)
    for (const e of this.grid.near(p, r))
      if (this.line(p, dir(p, e), dist(p, e)) >= dist(p, e) - 4) this.hit(e, z, dir(p, e), proc)
  }
  private shoot(p: Pt, a: number, speed: number, z: Cast, enemy = false, split = false) {
    if (!enemy) this.produced++
    if (!enemy && !split && z.s.includes(74))
      this.shoot(p, a + Math.PI, speed, { ...z, d: z.d * 0.65 }, false, true)
    const s = this.pool.pop() ?? ({ hit: new Set<Unit>() } as Shot)
    s.hit.clear()
    s.x = p.x
    s.y = p.y
    s.a = a
    s.returns = 0
    s.turned = s.reflected = false
    s.speed =
      speed *
      (z.s.includes(123) ? 1.24 : 1) *
      (z.s.includes(54) ? 1.45 : 1) *
      (z.s.includes(56) ? 0.75 : 1) *
      (z.s.includes(16) ? 0.85 : 1)
    s.src = z
    s.life = enemy ? 2.6 : z.s.includes(54) ? 1.3 : 1
    s.enemy = enemy
    s.split = split
    s.pierce =
      (z.s.includes(110) ? 1 : 0) +
      (z.s.includes(122) ? 5 : 0) +
      (z.branch === 113 || z.k === 116 || z.k === 106 ? 2 : 0) +
      (z.s.includes(56) ? 2 : 0) +
      (z.k === 38 ? 2 : z.k === 27 ? 5 : z.k === 4 ? 1 : 0) +
      (z.s.includes(1) ? 3 : 0)
    if (!enemy && this.stats.cores?.includes('piercer') && skills[z.k]?.tags.includes('投射')) s.pierce += 2
    this.shots.push(s)
    return s
  }
  private shootRadialFriendly(p: Unit, z: Cast) {
    for (let i = 0; i < 4; i++)
      this.shoot(p, (i * Math.PI) / 2, 155, { ...z, s: [], k: 999, d: z.d * 0.26 }, false, true)?.hit.add(p)
  }
  private shootRadial(p: Pt, count: number, d: number, a: number) {
    for (let j = 0; j < count; j++)
      this.shoot(p, a + (j * tau) / count, 76, { k: 8, d, e: 8, s: [], r: 1 }, true)
  }
  private ray(a: number, z: Cast, len: number, width: number, p: Pt = this.hero) {
    const l = this.line(p, a, len)
    this.fx.put('beam', p.x, p.y - 10, a, l, z.e, 0.21)
    for (const t of this.targetsFrom(p, l))
      if (Math.abs(Math.sin(dir(p, t) - a)) * dist(t, p) < width && Math.cos(dir(p, t) - a) > 0)
        this.hit(t, z, a)
  }

  private recover(n: number) {
    if (this.contract !== 1 && this.hero.hp > 0) this.hero.hp = Math.min(this.stats.hp, this.hero.hp + n)
  }
  private exalt(t: Unit, z: Cast, a: number) {
    const s = z.s,
      p = { x: t.x, y: t.y },
      sub = (e: number, f: number) => this.shade(z, e, f)
    if (s.includes(124)) t.slow = Math.max(t.slow, 1.7)
    if (s.includes(128)) t.shock = Math.max(t.shock, 1.9)
    if (s.includes(133) && !s.includes(84))
      this.after(0.06, () => this.hit(t, sub(z.e === 1 ? 0 : 1, 0.5), a, false))
    if (z.used?.has(-711)) return
    z.used?.add(-711)
    if (s.includes(111)) {
      let last = t
      const seen = new Set([t])
      for (let j = 0; j < 4; j++) {
        const other = this.targetsFrom(last, 102).find((n) => !seen.has(n))
        if (!other) break
        this.fx.put('bolt', last.x, last.y - 8, dir(last, other), dist(last, other), 2, 0.29)
        seen.add(other)
        last = other
        this.hit(other, sub(2, 0.8 ** (1 + j)), a, false)
      }
    }
    if (s.includes(113)) this.after(0.33, () => this.blast(p, 66 * z.r, sub(z.e, 0.44), false))
    if (s.includes(116)) this.pulses(p, sub(4, 0.55), 2, 45, 0.27)
    if (s.includes(126)) {
      if (t.slow > 0 && t.kind !== 6) t.root = 1.2
      this.blast(p, 48, sub(1, 0.44), false)
    }
    if (s.includes(127)) this.pulses(p, sub(0, 0.59), 2, 56, 0.37)
    if (s.includes(128))
      for (let i = 0; i < 2; i++)
        this.after(0.17 * (i + 1), () =>
          this.ray(
            a + Math.PI / 2 + i * Math.PI,
            sub(2, 0.6),
            120,
            15,
            offset(p, a - Math.PI / 2 + i * Math.PI, 58),
          ),
        )
    if (s.includes(132)) this.seal(t, 69, { ...z, d: z.d * 0.36 }, 3.1)
    if (s.includes(137) && this.mirrorCd <= 0) {
      this.ward(z, 1.4)
      this.mirrorCd = 3
    }
    if (s.includes(138))
      for (let i = 0; i < 3; i++)
        this.after(0.19 * (i + 1), () => this.blast(p, 76 - 21 * i, sub(1, 0.36), false))
    if (s.includes(139)) {
      for (const n of this.grid.near(p, 83)) {
        this.push(n, dir(n, p), 111)
        this.seal(n, 88, z, 2)
      }
    }
    if (s.includes(140)) {
      const from = offset(p, a, this.line(p, a, 51))
      this.fx.put('spin', from.x, from.y - 8, a, 21, 6, 0.53)
      this.after(0.48, () => this.ray(a + Math.PI, sub(6, 1.16), 195, 13, from))
    }
  }

  private imprint(t: Unit, z: Cast, a: number, chilled: boolean, burning: boolean) {
    const h = this.hero,
      s = z.s,
      p = { x: t.x, y: t.y }
    if (s.includes(71)) {
      t.slow = Math.max(1.6, t.slow)
      t.shock = Math.max(1.5, t.shock)
      for (let i = 0; i < 3; i++) this.fx.put('ring', p.x, p.y - i * 7, 0, 13 + i * 3, i, 0.34)
    }
    const first = z.used && !z.used.has(-101)
    if (s.includes(71) || (first && s.includes(63))) {
      if (t.dps <= z.d * ailmentRate(0)) {
        t.burnSource = z
        t.dps = z.d * ailmentRate(0)
      }
      t.dot = Math.max(t.dot, 2)
    }
    if (!first) return
    z.used!.add(-101)
    const sub = (e: number, m: number): Cast => ({
      k: 999,
      s: [],
      e,
      d: z.d * m,
      minion: z.minion,
      r: 1,
      auto: true,
    })
    const burst = (e: number, m: number, r = 42, point: Pt = p) =>
      this.blast(point, r * z.r, sub(e, m), false)
    if (s.includes(46) && burning) burst(0, 0.48)
    if (s.includes(47) && chilled && t.kind !== 6) t.root = Math.max(t.root, 1.2)
    if (s.includes(48) && t.tox > 0) burst(4, 0.45)
    if (s.includes(49) && t.curse > 0) this.recover(5)
    if (s.includes(52)) burst(2, 0.32, 64, h)
    for (const n of [53, 76])
      if (s.includes(n)) {
        const count = n === 53 ? 3 : 8,
          b = sub(n === 53 ? 4 : 0, n === 53 ? 0.25 : 0.3)
        if (n === 76) b.s = [16]
        for (let i = 0; i < count; i++) this.shoot(p, a + (i * tau) / count, 172, b, false, true).hit.add(t)
      }
    if (s.includes(57)) burst(0, 0.4)
    if (s.includes(60)) this.recover(4)
    if (s.includes(61)) burst(5, 0.42)
    if (s.includes(62)) t.shock = Math.max(t.shock, 2)
    if (s.includes(64) && t.kind !== 6) {
      t.slow = Math.max(t.slow, 2)
      this.push(t, dir(t, h), 164)
    }
    if (s.includes(65)) t.curse = Math.max(4, t.curse)
    if (s.includes(67)) burst(1, 0.6)
    if (s.includes(68)) this.push(t, a, 180)
    if (s.includes(75)) for (let i = 1; i <= 3; i++) this.after(0.22 * i, () => burst(5, 0.33, 25 + i * 16))
    if (s.includes(77))
      for (const u of this.targetsFrom(p, 92)) {
        u.curse = Math.max(3, u.curse)
        if (u !== t) this.push(u, dir(u, p), 235)
      }
    if (s.includes(78)) for (let i = 1; i <= 4; i++) this.after(0.5 * i, () => burst(1, 0.3, 51))
    if (s.includes(81)) burst(6, 0.7)
  }
  private push(t: Unit, a: number, v: number) {
    if (t.kind !== 6) {
      t.vx = v * Math.cos(a)
      t.vy = v * Math.sin(a)
    }
  }
  private dawnCast(a: number, z: Cast, time: number) {
    const h = this.hero,
      { k, s, e, r } = z,
      start = { x: h.x, y: h.y }
    const point = (d: number) => offset(start, a, this.line(start, a, d))
    const mark = this.targetsFrom(start, 182)[0],
      p = mark ? { x: mark.x, y: mark.y } : point(90)
    const pulse = (count: number, period: number, fn: (i: number) => void) => {
      const tick = (i: number) => {
        if (h.hp <= 0) return
        fn(i)
        if (i + 1 < count) this.after(period, () => tick(i + 1))
      }
      tick(0)
    }
    const fire = (q: Pt, angle: number) => {
      const n = missiles(k, s, this.stats),
        v = {
          ...z,
          volley: new Set<Unit>(),
          s: [...s, ...(k === 37 ? [33] : k === 39 ? [16, 3] : k === 41 ? [2] : [])],
        }
      for (let i = 0; i < n; i++)
        this.shoot(
          q,
          angle +
            (k === 41
              ? (tau * i) / n
              : Math.ceil(i / 2) * (i % 2 ? 1 : -1) * (s.includes(55) ? 0.065 : 0.16)),
          212 * (s.includes(9) ? 1.32 : 1),
          v,
        )
    }
    switch (k) {
      case 32: {
        const end = point(118)
        this.ray(a, z, 118, 18 * r, start)
        this.after(0.32, () => this.ray(a + Math.PI, z, dist(end, start), 18 * r, end))
        break
      }
      case 33:
        pulse(3, 0.16, (i) => {
          this.fx.put('blade', h.x, h.y - 8, a, 56 * r, e, 0.18)
          const targets = this.targetsFrom(h, 56 * r).filter((t) => Math.cos(dir(h, t) - a) > 0.15)
          for (const t of targets) this.hit(t, z, a)
          if (i === 2 && targets.length) this.recover(3)
        })
        break
      case 34:
        pulse(4, 0.12, (i) => this.blast(point(28 + i * 30), (23 + i * 6) * r, z))
        break
      case 35:
        this.fx.put('spin', h.x, h.y - 10, a, 68 * r, e, 0.31)
        for (const t of this.targetsFrom(h, 68 * r)) {
          if (t.slow > 0 && t.kind !== 6) t.root = 1.2
          this.hit(t, z, dir(h, t))
        }
        break
      case 36: {
        const t = this.targetsFrom(h, 125).find((t) => t.kind !== 6)
        if (t) {
          this.fx.put('beam', h.x, h.y - 8, dir(h, t), dist(h, t), e, 0.28)
          this.push(t, dir(t, h), 460)
          this.hit(t, z, a)
        }
        this.after(0.24, () => this.blast(h, 66 * r, z))
        break
      }
      case 37:
      case 38:
      case 39:
      case 40:
      case 41:
        fire(start, a)
        if (k === 40) this.after(0.5, () => fire(point(168), a + Math.PI))
        break
      case 42:
      case 43:
        pulse(k === 42 ? 3 : Math.round(5 * time), k === 42 ? 0.29 : 0.5, () => {
          const q = k === 42 && mark && mark.hp > 0 ? mark : p
          this.fx.put(k === 42 ? 'bolt' : 'ring', q.x, q.y, -Math.PI / 2, k === 42 ? 102 : 53 * r, e, 0.36)
          this.blast(q, 53 * r, z)
        })
        break
      case 44:
      case 45:
      case 46:
      case 58:
        for (const d of s.includes(15) ? [51, 87] : [69]) {
          const q = point(d)
          if (k === 58) {
            pulse(
              Math.round((6 * time) / (s.includes(37) ? 0.7 : 1)),
              0.55 * (s.includes(9) ? 0.74 : 1) * (s.includes(37) ? 0.7 : 1),
              () => {
                this.fx.put('spin', q.x, q.y - 12, 0, 19, e, 0.56)
                const t = this.targetsFrom(q, 190)[0]
                if (t) fire(q, dir(q, t))
              },
            )
            continue
          }
          const check = (left: number) => {
            this.fx.put('ring', q.x, q.y, 0, 27 * r, e, 0.23)
            if (!this.targetsFrom(q, 55 * r).length) {
              if (left > 0) this.after(0.16, () => check(left - 0.16))
              return
            }
            pulse(k === 45 ? 3 : 1, 0.28, () => {
              this.blast(q, 61 * r, z)
              for (const t of this.targetsFrom(q, 61 * r)) {
                if (k === 44) t.curse = Math.max(2, t.curse)
                if (k === 46 && t.kind !== 6 && !t.elite) t.root = 1.4
              }
            })
          }
          check(4 * time)
        }
        break
      case 50:
      case 51:
        pulse(Math.round((k === 50 ? 6 : 4) * time), k === 50 ? 0.6 : 1, () => {
          const list = this.targetsFrom(h, 76 * r)
          this.fx.put('ring', h.x, h.y, 0, 76 * r, e, 0.48)
          this.blast(h, 76 * r, z)
          if (k === 51 && list.length) {
            h.mp = Math.min(this.stats.mp, h.mp + 2)
            for (const t of list) this.push(t, dir(h, t), 130)
          }
        })
        break
      case 52:
        this.guard = { left: 2, z }
        this.blast(h, 88 * r, z)
        break
      case 53:
      case 54: {
        const angle = k === 53 ? a + Math.PI : a
        for (let i = 0; i < (k === 53 ? 54 : 96); i += 2) {
          const next = offset(h, angle, 2)
          if (!this.walk(next.x, next.y, 7)) break
          h.x = next.x
          h.y = next.y
        }
        this.fx.put('beam', start.x, start.y - 9, angle, dist(start, h), e, 0.24)
        const len = dist(h, start)
        pulse(k === 53 ? 2 : 3, k === 53 ? 0.32 : 0.09, (i) =>
          this.blast(k === 53 ? start : point((len * (i + 1)) / 3), (k === 53 ? 75 : 36) * r, z),
        )
        break
      }
      case 55:
      case 56:
      case 59: {
        const list = this.targetsFrom(p, 54 * r),
          bonus = list.filter((t) => (k === 55 ? t.tox > 0 : k === 56 ? t.slow > 0 : t.curse > 0))
        this.fx.put(k === 59 ? 'ring' : 'bolt', p.x, p.y, -Math.PI / 2, 72, e, 0.4)
        this.blast(p, 54 * r, z)
        if (k === 55) for (const t of list) t.curse = Math.max(t.curse, 3)
        if (k === 59) {
          this.after(0.45, () => {
            if (this.targetsFrom(p, 54 * r).some((t) => t.curse > 0)) this.blast(p, 65 * r, z)
          })
          break
        }
        for (const t of bonus.slice(0, 5))
          this.after(0.14, () => this.blast(t, 32 * r, { ...z, e: k === 55 ? 4 : 2 }, false))
        break
      }
      case 57:
        if (this.targetsFrom(h, 90 * r).length) this.recover(1)
        this.blast(h, 90 * r, z)
        break
    }
  }

  private trace(a: number, z: Cast) {
    const h = this.hero,
      n = this.targetsFrom(h, 195).sort((x, y) => Math.cos(dir(h, y) - a) - Math.cos(dir(h, x) - a))[0]
    const p = offset(h, a, this.line(h, a, Math.min(n ? dist(n, h) : 94, 145)))
    return { n, p }
  }
  private scatter(p: Pt, z: Cast, count: number, a = 0) {
    const shot = { ...z, volley: new Set<Unit>() }
    for (let j = 0; j < count; j++) this.shoot(p, a + (tau * j) / count, 193, shot)
  }
  private shade(z: Cast, e: number, f: number): Cast {
    return { e, k: 999, s: [], d: z.d * f, r: z.r, auto: true, minion: z.minion, depth: 3 }
  }
  private pulses(p: Pt, z: Cast, count: number, radius: number, period: number, f = 0.5) {
    const point = { x: p.x, y: p.y }
    for (let i = 0; i < count; i++)
      this.after(0.05 + period * i, () => {
        this.fx.put('spin', point.x, point.y, i * 1.1, radius * z.r, z.e, period)
        this.blast(point, radius * z.r, { ...z, d: z.d * f }, false)
      })
  }
  private lastRite?: { k: number; left: number; p: Pt }
  combos = 0
  private synergy(a: number, z: Cast) {
    const before = this.lastRite,
      h = this.hero,
      p = z.k === 104 || z.k === 79 ? this.trace(a, z).p : h
    this.lastRite = { k: z.k, left: 4, p }
    if (!before || before.left <= 0) return
    const i = resonance.findIndex(([x, y]) => x === before.k && y === z.k)
    if (i < 0) return
    this.lastRite = undefined
    const q = before.p,
      near = this.targetsFrom(h, 178),
      sub = (e: number, f = 0.65) => this.shade(z, e, f)
    const take = (k: number) => {
      const j = this.marks.findIndex((t) => t.z.k === k)
      if (j >= 0) return this.marks.splice(j, 1)[0]
    }
    switch (i) {
      case 0:
        for (let j = 0; j < 3; j++)
          this.after(0.18 * j, () => this.blast(h, (32 + 14 * j) * z.r, sub(0, 0.55), false))
        break
      case 1:
        this.pulses(q, sub(0), 4, 56, 0.48)
        break
      case 2: {
        const m = take(75)
        if (!m) return
        this.blast(m, m.z.r * 59, m.z)
        this.scatter(m, sub(2), 8)
        break
      }
      case 3: {
        const g = this.offering()
        if (!g) return
        this.blast(g, 91, sub(6, 1.75))
        this.recover(this.stats.hp * 0.08)
        break
      }
      case 4: {
        const t = near.find((t) => t.curse > 0)
        if (!t) return
        this.blast(t, 47, sub(0, 1.6))
        for (const x of near.filter((x) => x !== t).slice(0, 2)) this.seal(x, 67, z, 2)
        break
      }
      case 5: {
        const m = take(71)
        if (!m) return
        this.blast(m, 52, m.z)
        this.pulses(m, sub(2), 3, 76, 0.4)
        break
      }
      case 6: {
        const list = near.filter((x) => x.hexes.has(87))
        if (!list.length) return
        for (const t of list.slice(0, 5)) {
          t.hexes.delete(87)
          this.blast(t, 38, sub(3, 1.45))
          this.recover(this.stats.hp * 0.02)
        }
        break
      }
      case 7: {
        const m = take(70)
        if (!m) return
        this.ray(a, sub(2, 1.6), 206, 19, m)
        this.blast(m, 66, m.z)
        break
      }
      case 8: {
        const t = near.find((x) => x.tox > 0)
        if (!t) return
        this.pulses(t, sub(4), 4, 72, 0.45)
        break
      }
      case 9:
        if (!this.stars) return
        this.scatter(h, sub(1), 6 + this.stars, a)
        this.stars = 0
        break
      case 10: {
        const t = near.find((x) => x.slow > 0)
        if (!t) return
        t.slow = 0
        this.scatter(t, sub(1), 6)
        break
      }
      case 11:
        for (const sign of [-1, 1])
          this.ray(a + sign * 0.45, sub(2), 160, 15, offset(near[0] ?? h, a + Math.PI + sign * 0.45, 65))
        break
      case 12:
        if (!this.blades) return
        this.pulses(h, sub(3, this.blades.n * 0.29), 4, 71, 0.27)
        this.blades = undefined
        break
      case 13: {
        const t = near.find((x) => x.hexes.has(67))
        if (!t) return
        const m = t.hexes.get(67)!
        t.hexes.delete(67)
        this.blast(t, 61, { ...m.z, d: m.z.d * 3 })
        this.recover(this.stats.hp * 0.06)
        break
      }
      case 14:
        if (!near.some((t) => t.hexes.has(68))) return
        h.mp = Math.min(this.stats.mp, h.mp + 14)
        for (const t of near) this.push(t, dir(h, t), 103)
        break
      case 15:
        for (const sign of [-1, 1]) this.pulses(offset(h, a + sign * 0.72, 46), sub(5), 2, 44, 0.47)
        break
      case 16:
        for (let j = 0; j < 4; j++)
          this.after(0.13 * j, () => this.blast(offset(q, 1.57 * j, 22), 47, sub(0)))
        break
      case 17:
        this.scatter(h, sub(3), 10, a)
        break
      case 18:
        if (!this.ghosts.some((g) => g.src?.k === 64)) return
        for (const g of this.ghosts) g.wait = 0
        this.blast(h, 88, sub(6))
        break
      case 19:
        for (let j = 1; j <= 3; j++) this.ray(a + (j * Math.PI) / 2, sub(7), 161, 11)
        break
      case 20: {
        const t = near.find((x) => x.slow > 0)
        if (!t) return
        if (t.kind !== 6) t.root = 1
        this.pulses(t, sub(4), 4, 51, 0.46)
        break
      }
    }
    this.combos++
    this.fx.put('arc', h.x, h.y - 10, a, 36, 5, 0.36)
  }
  private offering() {
    const i = this.ghosts.findIndex((g) => g.src?.k !== 65 && g.life > 0)
    if (i >= 0) return this.ghosts.splice(i, 1)[0]
  }
  private seal(t: Unit, id: number, z: Cast, left: number) {
    t.hexes.set(id, { z, left, cd: 0.5, gen: 0, ticks: 0 })
    this.fx.put('bolt', this.hero.x, this.hero.y - 8, dir(this.hero, t), dist(this.hero, t), z.e, 0.32)
  }
  private variant(a: number, z: Cast) {
    const { k, s, r, e, d } = z,
      h = this.hero,
      { p, n } = this.trace(a, z),
      home = { x: h.x, y: h.y },
      time = durationScale(s)
    const near = this.targetsFrom(h, 185)
    const shift = (distance: number) => {
      const q = offset(h, a, this.line(h, a, distance))
      this.move(h, q.x - h.x, q.y - h.y)
    }
    const link = (id: number, x: Unit, t: number) => {
      this.seal(x, id, z, t * time)
      this.hit(x, { ...z, d: d * 0.24 }, a)
    }
    switch (k) {
      case 90:
      case 91:
      case 105:
        this.fan(a, z)
        break
      case 92:
        for (let j = 0; j < 4; j++)
          this.after(j * 0.105, () => {
            shift(16)
            this.fx.put('spin', h.x, h.y - 7, a, 37 * r, 3, 0.17)
            this.blast(h, 38 * r, z)
          })
        break
      case 93:
        for (const t of this.grid.near(h, 88 * r)) this.push(t, dir(t, h), 122)
        this.pulses(h, z, 3, 66, 0.31, 1)
        break
      case 96:
      case 97:
        if (n) link(69, n, k === 97 ? 3.05 : 4)
        break
      case 98:
      case 99:
      case 110:
      case 111:
      case 112:
      case 113:
        this.summon(a, { ...z, k: rootSkill(k), branch: k }, time)
        break
      case 100:
      case 101:
        this.lay(a, p, { ...z, k: 71, branch: k }, time)
        break
      case 102:
      case 103:
        this.charge(z)
        if (k === 103) this.fan(a, z)
        break
      case 104:
        this.pulses(p, z, 8, 48, 0.5, 0.84)
        break
      case 106:
        for (let i = 0; i < 2; i++)
          this.after(i * 0.32, () => this.scatter(home, z, missiles(k, s, this.stats), a + i * 0.27))
        break
      case 107:
        this.blast(p, 76 * r, { ...z, d: d * 0.45 })
        this.fx.put('ice', p.x, p.y, 0, 55 * r, e, 0.84)
        this.after(0.77, () => {
          for (const t of this.grid.near(p, 83 * r)) this.push(t, dir(t, p), 133)
          this.blast(p, 55 * r, { ...z, d: d * 1.47 })
        })
        break
      case 108:
        if (n)
          for (let i = 0; i < 4; i++)
            this.after(0.24 * i, () => {
              if (n.hp > 0) {
                this.fx.put('bolt', n.x, n.y - 86, Math.PI / 2, 77, e, 0.2)
                this.hit(n, z, a)
              }
            })
        break
      case 109:
        if (n) {
          const t = near.at(-1)!
          for (let j = 0; j < 3; j++)
            this.after(0.35 * j, () =>
              this.ray(t === n ? a : dir(n, t), z, Math.max(40, dist(n, t) + 12), 14 * r, n),
            )
        }
        break
      case 114:
      case 115:
        for (const t of near.slice(0, k === 114 ? 3 : 1)) link(67, t, 2)
        break
      case 116:
        this.fan(a, z)
        this.after(0.55, () => this.ray(a + Math.PI, z, 154, 11 * r, p))
        break
      case 117:
        this.scatter(h, z, missiles(k, s, this.stats), a)
        break
      case 118:
        this.ray(a, z, 66, 17 * r)
        shift(49)
        this.blast(h, 45 * r, z)
        break
      case 119:
      case 124:
      case 125:
        this.ward(z, 2)
        this.blast(h, 66 * r, z)
        break
      case 120:
        for (const j of [-1, 0, 1]) this.ray(a + j * 0.34, z, 139, 13 * r)
        break
      case 121:
        this.ray(a, z, 172, 12 * r)
        this.after(0.48, () => this.ray(a + Math.PI, z, 177, 14 * r, p))
        break
      case 122: {
        const length = this.line(h, a, 82)
        shift(length)
        for (let i = 0; i < 4; i++)
          this.after(i * 0.15, () => this.blast(offset(home, a, (i * length) / 3), 34 * r, z))
        break
      }
      case 123:
        shift(62)
        this.blast(h, 51 * r, z)
        this.after(0.38, () => {
          if (this.line(h, dir(h, home), dist(h, home)) >= dist(h, home) - 2)
            this.move(h, home.x - h.x, home.y - h.y)
          this.blast(h, 45 * r, z)
        })
        break
      case 126:
        if (n) {
          for (const t of this.grid.near(n, 65 * r)) {
            t.curse = 3
            if (n.tox > 0 && t !== n) {
              t.tox = 2
              t.poison = Math.max(t.poison, n.poison * 0.65)
            }
          }
          this.blast(n, 65 * r, z)
        }
        break
      case 127:
        if (n) {
          n.curse = 4
          if (n.kind !== 6) n.root = 1.25
          this.hit(n, z, a)
          this.after(0.84, () => {
            this.fx.put('blade', n.x, n.y - 17, 1.57, 33, e, 0.33)
            this.hit(n, { ...z, d: d * (n.hp < n.maxHp * 0.33 ? 2.6 : 1.28) }, a)
          })
        }
        break
      case 128:
        for (const t of near.slice(0, 3)) link(68, t, 2)
        break
      case 129:
        if (n) {
          if (n.hexes.delete(68)) {
            this.recover(this.stats.hp * (s.includes(109) ? 0.12 : 0.06))
            this.blast(n, 43 * r, { ...z, d: d * 2.8 })
          } else link(68, n, 3)
        }
        break
    }
  }
  private lay(a: number, p: Pt, z: Cast, time: number) {
    const multi = z.s.includes(136),
      n = (z.branch === 100 || multi ? 3 : 1) + Number(z.s.includes(120))
    const cap = multi ? 12 : z.branch === 100 ? 9 : z.branch === 101 ? 2 : 6
    for (let i = 0; i < n; i++) {
      const q = n === 1 ? p : offset(p, a + (tau * i) / n, 21)
      const same = this.marks.filter((m) => m.z.k === 71)
      if (same.length >= cap) this.marks.splice(this.marks.indexOf(same[0]), 1)
      this.marks.push({ ...(this.walk(q.x, q.y, 3) ? q : p), z, left: 12 * time })
      this.fx.put('ring', q.x, q.y, 0, 17, 0, 0.31)
    }
  }
  private charge(z: Cast) {
    const s = z.s
    this.stars = Math.min(starLimit(z.k, s, z.polish), this.stars + (z.k === 103 || s.includes(129) ? 2 : 1))
    this.starCd = 0.05
    this.starShot = z
  }
  private ward(z: Cast, left: number) {
    this.guard = { z, left }
    this.fx.put('ring', this.hero.x, this.hero.y, 0, 36, z.e, 0.42)
  }

  private summon(a: number, z: Cast, time: number) {
    const { s, k, e, branch } = z,
      h = this.hero
    if (branch === 98) this.ghosts = this.ghosts.filter((g) => g.src?.branch !== 98)
    if (s.includes(141)) {
      const g = this.offering()
      if (g) {
        this.blast(g, 68, this.shade(z, 6, 1.85))
        this.scatter(g, this.shade(z, 6, 0.51), 8)
      }
    }
    // Each volley has its own hit list. Twins and echoes share the original cast's trigger budget.
    const count = spawnCount(branch ?? k, s, this.stats)
    for (let j = 0; j < count; j++) {
      const side = 2 * j - count + 1
      const pos = offset(h, a + Math.PI / 2, side * (count > 2 ? 7 : 14))
      const start = this.walk(pos.x, pos.y, 6) ? pos : h
      const g = new Unit(this.serial++, 7, start.x, start.y)
      g.life = (k === 47 ? 9 : k === 49 ? 6 : k === 48 || k === 17 ? 7 : 8) * time
      g.src = z
      const souls = this.stats.souls?.length ? this.stats.souls : [0]
      if (k === 66) g.phase = souls[this.spirit++ % souls.length]
      if (k === 64 || k === 73) g.phase = branch === 112 ? 0 : branch === 113 ? 1 : this.spirit++ % 3
      if (k === 73) {
        const q = offset(h, a + side * 0.34, this.line(h, a + side * 0.34, 53))
        g.x = q.x
        g.y = q.y
        const old = this.ghosts.filter((x) => x.src?.k === 73)
        if (old.length >= (branch === 112 ? 1 : 3)) this.ghosts.splice(this.ghosts.indexOf(old[0]), 1)
      }
      g.hp = g.maxHp = this.stats.hp * (s.includes(92) ? 1.4 : 0.7)
      if (branch === 98) {
        g.hp *= 2
        g.maxHp = g.hp
      }
      if (branch === 99) {
        g.life = 4 * time
        g.hp *= 0.55
        g.maxHp = g.hp
      }
      if (branch === 113) g.life = 4 * time
      if (branch === 110) {
        g.life = 2.1
        this.after(2, () => {
          if (this.ghosts.includes(g)) {
            this.blast(g, 63 * z.r, z)
            g.life = 0
          }
        })
      }
      if (branch === 111) g.src = { ...z, s: [...s, 93] }
      if (s.includes(92)) g.life *= 1.5
      const cap = summonLimit(s, this.stats)
      if (k === 17 || k === 48) {
        g.wait = 0.12
        while (this.ghosts.length >= cap) this.ghosts.shift()
        this.fx.put('spin', g.x, g.y - 12, a, 24, e, 0.35)
      } else this.fx.put('ring', g.x, g.y, 0, 28, e, 0.4)
      this.ghosts.push(g)
      if (this.stats.cores?.includes('lantern'))
        this.blast(g, 57, { d: z.d * 0.85, minion: z.minion, k: 999, s: [], r: 1, e: 1 }, false)
      while (this.ghosts.length > cap) {
        const weakest = this.ghosts.reduce((a, b) => (a.src!.d * a.life <= b.src!.d * b.life ? a : b))
        this.ghosts.splice(this.ghosts.indexOf(weakest), 1)
        if (weakest === g) for (const ally of this.ghosts) ally.wait = Math.max(0, ally.wait - 0.32)
      }
    }
    return
  }
  private cast(a: number, z: Cast) {
    const h = this.hero,
      { k, s, r, d, e } = z
    if (h.hp <= 0) return
    const speed = s.includes(9) ? 1.32 : 1,
      time = durationScale(s)
    if (s.includes(117) && z.auto) this.scatter(h, this.shade(z, 2, 0.31), 5)
    if (s.includes(121) && this.mirrorCd <= 0) {
      this.ward(z, 2)
      this.mirrorCd = 4
    }
    if (s.includes(50) || (s.includes(125) && z.paid)) {
      this.hasteTime = 1
      this.fx.put('arc', h.x, h.y, a, 22, 3, 0.31)
    }
    if (s.includes(51)) this.dashCd = Math.max(0, this.dashCd - 0.18)
    if (s.includes(66))
      for (const g of this.ghosts) {
        g.wait = 0
        this.fx.put('ring', g.x, g.y, 0, 19, 5, 0.25)
      }
    if (s.includes(80) && this.mirrorCd <= 0) {
      this.guard = { left: 1, z }
      this.mirrorCd = 3
      this.fx.put('ring', h.x, h.y, 0, 34, e, 1)
    }
    if (s.includes(59)) this.inv = Math.max(0.24, this.inv)
    if (s.includes(58) || (k >= 30 && s.includes(38)))
      this.blast(
        h,
        48 * r,
        { ...z, s: [], d: d * (s.includes(58) ? 0.55 : 0.65), e: s.includes(58) ? 1 : e, auto: true },
        false,
      )
    if (s.includes(79)) {
      const start = { x: h.x, y: h.y }
      this.after(0.15, () => {
        const end = { x: h.x, y: h.y }
        for (let i = 0; i < 5; i++)
          this.after(i * 0.06, () =>
            this.blast(
              offset(start, dir(start, end), (dist(start, end) * i) / 4),
              29 * r,
              { ...z, s: [], e: 2, d: d * 0.38, auto: true },
              false,
            ),
          )
      })
    }
    if (z.paid && !z.auto && !z.used?.has(-500)) {
      z.used?.add(-500)
      this.synergy(a, z)
    }
    this.activateMarks(z)
    if (k >= 90 && k < 130) return this.variant(a, z)
    if (k >= 60 && k < 90 && ![64, 66, 73].includes(k)) return this.ritual(a, z, time)
    if (k === 30) {
      this.flashStep(z)
      return
    }
    if (k === 31) {
      this.ray(a, z, 175, 12 * r)
      return
    }
    if (k !== 17 && k !== 48 && s.includes(17))
      this.shoot(h, a + Math.PI, 195, { ...z, d: d * 0.7 }, false, true)
    if ([6, 17, 47, 48, 49, 64, 66, 73].includes(k)) return this.summon(a, z, time)
    if (z.basic && ranged(z.basic)) {
      const kind = z.basic,
        swing = this.swing
      if (kind === 'wand') z.volley = new Set()
      const launch = (angle: number) => {
        if (this.swing !== swing || h.hp <= 0 || h.mode !== 'attack') return
        const tip = muzzle(a, kind)
        const b = this.shoot(
          h,
          angle,
          kind === 'bow' ? 385 : kind === 'crossbow' ? 342 : kind === 'wand' ? 245 : 270,
          { ...z, flight: { origin: { x: h.x, y: h.y }, tip: { x: tip.x, y: tip.y + 9 }, distance: 0 } },
        )
        if (!b) return
        if (kind === 'staff') this.sound('lance')
        this.advanceBolt(b, Math.hypot(tip.x, tip.y + 9))
        if (b.life > 0) this.fx.put('ring', b.x, b.y - 9, angle, 9, e, 0.14)
      }
      launch(a)
      if (kind === 'wand') {
        launch(a - 0.32)
        launch(a + 0.32)
      }
      if (kind === 'crossbow') this.after(0.085 / skillSpeed(-1, this.stats), () => launch(a))
    } else if (z.basic && !['sword', 'dagger', 'fist'].includes(z.basic)) {
      const kind = z.basic,
        reach = weapons[kind].range,
        center = offset(h, a, this.line(h, a, 26))
      if (kind === 'hammer') this.fx.put('ring', center.x, center.y, a, 25, e, 0.24)
      else if (kind === 'spear') this.fx.put('beam', h.x, h.y - 10, a, this.line(h, a, reach), 1, 0.13)
      else this.fx.put(kind === 'halberd' ? 'spin' : 'blade', h.x, h.y - 11, a, reach - 4, e, 0.22)
      for (const t of this.grid.near(h, reach)) {
        const angle = dir(h, t),
          len = dist(h, t),
          dot = Math.cos(angle - a)
        if (this.line(h, angle, len) < len - 2) continue
        if (
          kind === 'hammer'
            ? dist(center, t) > 25
            : kind === 'spear'
              ? dot <= 0 || Math.abs(Math.sin(angle - a)) * len > 10
              : kind !== 'halberd' && dot < (kind === 'greatsword' ? -0.55 : 0)
        )
          continue
        const factor =
          kind === 'axe' && t.kind !== 6 && t.hp < t.maxHp * 0.3 ? 2 : kind === 'spear' && len >= 40 ? 1.5 : 1
        this.hit(t, { ...z, d: d * factor }, angle, false)
        if (t.kind === 6) continue
        if (kind === 'hammer') t.root = Math.max(t.root, 0.5)
        if (kind === 'scythe' || kind === 'halberd') {
          const force = kind === 'scythe' ? -Math.min(200, len * 4) : 210
          t.vx = force * Math.cos(angle)
          t.vy = force * Math.sin(angle)
        }
      }
    } else if (z.basic === 'dagger') {
      const t = this.grid
        .near(h, weapons.dagger.range)
        .filter(
          (t) => Math.cos(dir(h, t) - a) > 0.53 && this.line(h, dir(h, t), dist(h, t)) >= dist(h, t) - 2,
        )
        .sort((a, b) => dist(a, h) - dist(b, h))[0]
      this.fx.put('beam', h.x, h.y - 12, a, this.line(h, a, 31), 4, 0.09)
      if (t) this.hit(t, z, a, false)
    } else if (z.basic === 'fist') {
      const t = this.grid
        .near(h, weapons.fist.range)
        .filter(
          (t) => Math.cos(dir(h, t) - a) > 0.67 && this.line(h, dir(h, t), dist(h, t)) >= dist(h, t) - 2,
        )
        .sort((x, y) => dist(h, x) - dist(h, y))[0]
      const p = offset(h, a, t ? dist(h, t) : 20)
      this.fx.put('ring', p.x, p.y - 10, a, 7, 5, 0.1)
      if (t) this.hit(t, z, a, false)
    } else if (k < 0) {
      const targets = this.grid
        .near(h, weapons.sword.range * r)
        .filter(
          (t) =>
            (dist(h, t) < 17 || Math.cos(dir(h, t) - a) > (z.heavy ? -0.38 : 0.09)) &&
            this.line(h, dir(h, t), dist(h, t)) >= dist(h, t) - 4,
        )
      this.combo = targets.length && !z.heavy ? this.combo + 1 : 0
      this.comboTime = 0.82
      if (z.heavy && targets.length && (this.stats.relics ?? 0) & 1) h.hp = Math.min(this.stats.hp, h.hp + 4)
      if (z.heavy) this.fx.put('blade', h.x, h.y - 12, a, 35 * r, 3, 0.22 / skillSpeed(-1, this.stats))
      this.fx.put('blade', h.x, h.y - 12, a, 42 * r, e, 0.17 / skillSpeed(-1, this.stats))
      for (const t of targets) this.hit(t, z, dir(h, t))
    } else if (k >= 32) this.dawnCast(a, z, time)
    else if (k >= 8) this.invoke(a, z, time)
    else if (k === 0 || k === 4) {
      z.volley = new Set()
      const count = missiles(k, s, this.stats)
      for (let i = 0; i < count; i++)
        this.shoot(
          h,
          a + Math.ceil(i / 2) * (i % 2 ? 1 : -1) * (s.includes(55) ? 0.065 : 0.14),
          (k === 4 ? 205 : 222) * speed,
          z,
        )
    } else if (k === 1) this.blast(h, 66 * r, z)
    else if (k === 2) {
      const t = this.grid
        .near(h, 188)
        .filter(
          (t) => Math.cos(dir(h, t) - a) > 0.65 && this.line(h, dir(h, t), dist(h, t)) >= dist(h, t) - 4,
        )
        .sort((x, y) => Math.cos(dir(h, y) - a) - Math.cos(dir(h, x) - a) || dist(h, x) - dist(h, y))[0]
      const p = t ?? offset(h, a, this.line(h, a, 134))
      this.fx.put('bolt', h.x, h.y - 13, dir(h, p), dist(h, p), e, 0.25)
      this.fx.put('bolt', p.x, p.y - 9, -Math.PI / 2, 190, e, 0.23)
      this.fx.put('ring', p.x, p.y, 0, 24, e, 0.25)
      if (t) this.hit(t, z, a)
    } else if (k === 3) {
      for (let j = 0; j < Math.round(3 * time); j++)
        this.after(0.17 * j, () => {
          this.fx.put('spin', h.x, h.y - 9, a, 48 * r, e, 0.19)
          for (const t of this.grid.near(h, 53 * r))
            if (this.line(h, dir(h, t), dist(h, t)) >= dist(h, t) - 4) this.hit(t, z, dir(h, t))
        })
    } else if (k === 5) {
      const len = this.line(h, a, 133)
      for (let i = 16; i <= len; i += 31) {
        const p = offset(h, a, i)
        this.after(i * 0.002, () => {
          this.blast(p, 33 * r, z)
          this.shake = 2.3
        })
      }
    } else {
      const len = this.line(h, a, 214)
      this.fx.put('beam', h.x, h.y - 10, a, len, e, 0.22)
      for (const t of this.grid.near(h, len + 5))
        if (Math.cos(dir(h, t) - a) > 0 && Math.abs(Math.sin(dir(h, t) - a)) * dist(h, t) < 12 * r)
          this.hit(t, z, a)
    }
  }
  private invoke(a: number, z: Cast, time: number) {
    const h = this.hero,
      { k, r, e, s } = z
    const point = (dist: number, angle = a) => offset(h, angle, this.line(h, angle, dist))
    if (k === 8 || k === 9) {
      for (const angle of s.includes(15) ? [a - 0.36, a + 0.36] : [a]) {
        if (this.fields.length >= 8) this.fields.shift()
        this.fields.push({ ...point(53, angle), z, left: 4 * time, tick: 0.12 })
      }
    }
    if (k === 10) {
      const from = { x: h.x, y: h.y }
      for (let i = 0; i < 16; i++) {
        const next = offset(h, a, 4)
        if (!this.walk(next.x, next.y, 6)) break
        this.move(h, next.x - h.x, next.y - h.y)
      }
      const len = dist(from, h)
      this.fx.put('beam', from.x, from.y - 10, a, len, e, 0.19)
      for (const t of this.grid.near(from, len + 8))
        if (Math.cos(dir(from, t) - a) > 0 && Math.abs(Math.sin(dir(from, t) - a)) * dist(t, from) < 14 * r)
          this.hit(t, z, a)
      if (s.includes(38)) this.blast(from, 36, { ...z, d: z.d * 0.65 }, false)
      this.blast(h, 32 * r, z)
    }
    if (k === 11) {
      const len = this.line(h, a, 192)
      for (const delta of [-1, 0, 1])
        this.fx.put('beam', h.x, h.y - 10 + delta * (1 + this.focus), a, len, delta ? e : 2, 0.19)
      for (const t of this.grid.near(h, len + 4))
        if (
          Math.cos(dir(h, t) - a) > 0 &&
          Math.abs(Math.sin(dir(h, t) - a)) * dist(t, h) < (8 + this.focus) * r
        )
          this.hit(t, z, a)
    }
    const targets = (p: Pt, radius: number) =>
      this.grid
        .near(p, radius)
        .filter((t) => this.line(p, dir(p, t), dist(p, t)) >= dist(p, t) - 4)
        .sort((a, b) => dist(p, a) - dist(p, b))
    if (k === 12) {
      for (const [i, distance] of [42, 84, 126].entries()) {
        const mark = point(distance)
        this.fx.put('ring', mark.x, mark.y, 0, 32 * r, e, 0.2 + i * 0.16)
        this.after(0.2 + i * 0.16, () => {
          this.fx.put('beam', mark.x - 35, mark.y - 65, 1.08, 72, e, 0.15)
          this.blast(mark, 32 * r, z)
        })
      }
    }
    if ([13, 14, 19, 20, 25].includes(k)) {
      const angles = k === 20 ? [-0.58, 0, 0.58] : [0]
      for (const u of angles)
        for (const v of s.includes(15) ? [-0.24, 0.24] : [0]) {
          if (this.fields.length >= 8) this.fields.shift()
          this.fields.push({
            ...point(k === 14 ? 0 : 61, a + u + v),
            z,
            left: (k === 14 ? 3 : 4) * time,
            tick: 0.13,
          })
        }
    }
    if (k === 15) {
      const p = point(66)
      this.fx.put('ring', p.x, p.y, 0, 62 * r, e, 0.46)
      for (const t of targets(p, 62 * r)) {
        t.curse = 3 * time
        this.fx.put('bolt', t.x - 7, t.y - 24, 0.45, 16, e, 0.4)
        this.hit(t, z, a)
      }
    }
    if ([16, 21, 26, 27].includes(k)) {
      if (k === 26) {
        const origin = { x: h.x, y: h.y }
        for (let i = 0; i < 12; i++) {
          const n = offset(h, a, -4)
          if (!this.walk(n.x, n.y, 6)) break
          this.move(h, n.x - h.x, n.y - h.y)
        }
        this.fx.put('arc', h.x, h.y - 8, a, 29, e, 0.23)
        if (s.includes(38)) this.blast(origin, 36, { ...z, d: z.d * 0.65 }, false)
      }
      const m = missiles(k, s, this.stats)
      z.volley = new Set()
      for (let i = 0; i < m; i++) {
        const theta =
          k === 21 ? (i * tau) / m : Math.ceil(i / 2) * (i % 2 ? 1 : -1) * (k === 16 ? 0.26 : 0.17)
        this.shoot(
          h,
          a + theta * (s.includes(55) && k !== 21 ? 0.45 : 1),
          (k === 27 ? 245 : 200) * (s.includes(9) ? 1.32 : 1),
          z,
        )
      }
    }
    if (k === 18) {
      const p = targets(h, 158).find((t) => Math.cos(dir(h, t) - a) > 0.64) ?? point(110)
      const mark = { x: p.x, y: p.y }
      this.fx.put('ring', p.x, p.y, 0, 45 * r, e, 0.5)
      this.after(0.5, () => {
        for (const dx of [-6, 0, 6]) this.fx.put('beam', mark.x + dx, mark.y, -Math.PI / 2, 150, e, 0.38)
        this.blast(mark, 45 * r, z)
        this.shake = 3
      })
    }
    if ([22, 23, 24].includes(k)) {
      const radius = (k === 22 ? 104 : k === 23 ? 61 : 51) * r
      this.fx.put(k === 23 ? 'spin' : 'arc', h.x, h.y - 9, a, radius, e, 0.25)
      if (k === 24) {
        this.guard = { left: time, z }
        this.fx.put('ring', h.x, h.y, 0, 25, 9, 0.45)
      }
      for (const t of targets(h, radius)) {
        if (k !== 23 && Math.cos(dir(h, t) - a) < 0.22) continue
        let add = 0
        if (k === 22) {
          t.curse = 1.8 * time
          this.fx.put('beam', h.x, h.y - 10, dir(h, t), dist(h, t), 6, 0.28)
        }
        if (k === 23 && t.tox > 0) {
          add = Math.min(z.d * 2, t.poison * t.tox)
          t.tox = t.poison = t.poisonCap = 0
          h.hp = Math.min(this.stats.hp, h.hp + 3)
          this.fx.burst(t.x, t.y, 4, 14)
        }
        this.hit(t, { ...z, d: z.d + add }, dir(h, t))
        if (k === 22 && t.kind !== 6) {
          t.vx = (h.x - t.x) * 2.6
          t.vy = (h.y - t.y) * 2.6
        }
      }
    }
    if (k === 28) {
      this.blast(h, 80 * r, z)
      for (const corpse of this.corpses.filter((t) => dist(h, t) < 130).slice(-5)) {
        this.fx.put('bolt', corpse.x, corpse.y, -Math.PI / 2, 40, e, 0.33)
        this.after(0.15, () => this.blast(corpse, 41 * r, { ...z, d: z.d * 0.7 }, false))
      }
    }
    if (k === 29) {
      const ts = targets(h, 165)
        .filter((t) => Math.cos(dir(h, t) - a) > 0.12)
        .slice(0, this.focus || 1)
      if (!ts.length) this.fx.put('bolt', h.x, h.y - 10, a, 82, e, 0.14)
      for (const t of ts) {
        this.fx.put('bolt', h.x, h.y - 10, dir(h, t), dist(h, t), e, 0.23)
        this.hit(t, z, a)
      }
    }
  }
  private pulse(dt: number) {
    for (let i = this.fields.length - 1; i >= 0; i--) {
      const f = this.fields[i],
        z = f.z
      if ((f.left -= dt) <= 0) {
        this.fields.splice(i, 1)
        continue
      }
      if ((f.tick -= dt) > 0) continue
      f.tick = 0.1
      if (z.k >= 13) {
        if (z.k === 14) {
          f.x = this.hero.x
          f.y = this.hero.y
        }
        const radius = ({ 13: 54, 14: 58, 19: 78, 20: 35, 25: 64 } as Record<number, number>)[z.k] * z.r
        const list = this.grid
          .near(f, radius)
          .filter((t) => this.line(f, dir(f, t), dist(f, t)) >= dist(f, t) - 4)
        if (z.k === 20) {
          if (list.length) {
            const mines = this.fields.filter((o) => o.z === z)
            for (const mine of mines) {
              mine.left = 0
              this.blast(mine, 43 * z.r, z)
            }
          }
          continue
        }
        f.tick = attackInterval(z.k, z.s, this.stats)
        this.fx.put(
          z.k === 25 ? 'ice' : z.k === 14 ? 'spin' : 'ring',
          f.x,
          f.y - 4,
          this.time,
          radius,
          z.e,
          0.44,
        )
        for (const t of list) {
          this.hit(t, z, dir(f, t))
          if (z.k === 19 && t.kind !== 6) {
            t.vx = (f.x - t.x) * 2.9
            t.vy = (f.y - t.y) * 2.9
          }
        }
        continue
      }
      const list = this.grid
        .near(f, z.k === 8 ? 135 : 39 * z.r)
        .filter((t) => this.line(f, dir(f, t), dist(f, t)) >= dist(f, t) - 4)
        .sort((a, b) => dist(a, f) - dist(b, f))
      if (!list.length) continue
      if (z.k === 8) {
        const t = list[0]
        f.tick = attackInterval(z.k, z.s, this.stats)
        this.fx.put('bolt', f.x, f.y - 14, dir(f, t), dist(f, t), z.e, 0.19)
        this.hit(t, z, dir(f, t))
        this.sound('spark')
      } else {
        for (const t of list) if (t.kind !== 6) t.root = 1
        this.blast(f, 56 * z.r, z)
        this.fields.splice(i, 1)
        this.sound('ice')
      }
    }
  }
  // The first segment sweeps the extended staff. Blend the muzzle offset
  // back onto the aim ray so close and distant targets share one collision path.
  private advanceBolt(b: Shot, amount: number) {
    const { origin, tip, distance } = b.src.flight!
    const length = Math.hypot(tip.x, tip.y),
      limit = weapons[b.src.basic!].range
    const end = Math.min(limit, distance + amount)
    for (let d = distance; d < end; ) {
      d = Math.min(end, d + 2)
      const blend = Math.min(1, Math.max(0, (d - length) / 46))
      const u = Math.min(1, d / length) * (1 - blend)
      const x = origin.x + tip.x * u + Math.cos(b.a) * d * blend
      const y = origin.y + tip.y * u + Math.sin(b.a) * d * blend
      if (!this.walk(x, y, 2)) {
        b.life = 0
        break
      }
      b.x = x
      b.y = y
      const target = this.grid
        .near(b, 10)
        .find(
          (t) =>
            !b.hit.has(t) &&
            !b.src.volley?.has(t) &&
            dist(t, origin) <= limit + 1e-6 &&
            this.line(b, dir(b, t), dist(b, t)) >= dist(b, t),
        )
      if (target) {
        this.hit(target, b.src, b.a, false)
        this.sound('spark')
        this.fx.put('ring', b.x, b.y - 9, b.a, 14, b.src.e, 0.17)
        b.hit.add(target)
        b.src.volley?.add(target)
        if (b.src.basic === 'bow' && b.hit.size === 1) continue
        b.life = 0
        break
      }
    }
    b.src.flight!.distance = end
    if (end >= limit) b.life = 0
    if (b.life <= 0) this.fx.burst(b.x, b.y - 9, b.src.e, 6)
  }
  private contacts: Unit[] = []
  private updateShot(b: Shot, dt: number) {
    if (b.src.flight) {
      this.advanceBolt(b, b.speed * dt)
      return
    }
    const z = b.src
    b.life -= dt
    if (
      (z.s.includes(130) ? b.returns < 2 : (z.s.includes(99) || z.s.includes(123)) && !b.turned) &&
      (b.life < (z.s.includes(123) ? 0.56 : 0.54) ||
        !this.walk(b.x + Math.cos(b.a) * b.speed * dt, b.y + Math.sin(b.a) * b.speed * dt, 2))
    ) {
      b.turned = true
      b.returns++
      b.a = b.returns === 2 ? b.a + Math.PI : dir(b, this.hero)
      b.hit.clear()
      b.life = 0.83
      if (z.s.includes(123)) b.pierce = 2
      // Siblings in one volley share repeat-hit falloff on each leg of the return.
      b.src = z.rebound ??= {
        ...z,
        rebound: undefined,
        volley: new Set(),
        d: z.d * (z.s.includes(130) ? 0.6 : z.s.includes(123) ? 0.84 : 0.64),
      }
      return
    }
    if (z.k === 27 && !b.turned && b.life < (z.s.includes(54) ? 0.8 : 0.5)) {
      b.turned = true
      b.a = dir(b, this.hero)
      b.hit.clear()
      b.src = { ...z, volley: new Set() }
    }
    if (z.s.includes(16) && !b.turned) {
      const n = this.grid
        .near(b, 100)
        .filter((t) => !b.hit.has(t))
        .sort((a, c) => dist(a, b) - dist(c, b))[0]
      if (n) b.a += Math.sin(dir(b, n) - b.a) * dt * 6
    }
    b.x += Math.cos(b.a) * dt * b.speed
    b.y += Math.sin(b.a) * dt * b.speed
    if (!this.walk(b.x, b.y, 2)) {
      if (!b.reflected && z.s.includes(33)) {
        b.reflected = true
        b.x -= Math.cos(b.a) * dt * b.speed
        b.y -= Math.sin(b.a) * dt * b.speed
        b.a += Math.PI
        return
      }
      b.life = 0
      this.fx.burst(b.x, b.y - 10, z.e, 6)
      return
    }
    if (b.enemy) {
      if (dist(this.hero, b) < 11) {
        this.hurt(z.d, b.a, z.e === 1)
        b.life = 0
      }
      return
    }
    for (const e of this.grid.near(b, 12, this.contacts)) {
      if (b.hit.has(e)) continue
      b.hit.add(e)
      if (!b.split && z.used && !z.used.has(-501) && (z.k === 90 || z.k === 91)) {
        z.used.add(-501)
        if (z.k === 90) {
          for (let i = -2; i <= 2; i++)
            this.shoot(b, b.a + i * 0.49, 205, { ...z, d: z.d * 0.44 }, false, true).hit.add(e)
        } else {
          this.blast(b, 37 * z.r, { ...z, d: z.d * 0.65 }, false)
          this.blast(b, 16 * z.r, { ...z, d: z.d * 0.8 }, false)
        }
      }
      if (z.k === 105 && e.tox > 0) {
        const bonus = e.poison * Math.min(3, e.tox)
        e.tox = e.poison = 0
        this.blast(b, 42 * z.r, { ...this.shade(z, 4, 0.75), d: z.d * 0.75 + bonus }, false)
      }
      if (z.branch === 112) this.pulses(b, this.shade(z, 0, 0.65), 2, 43, 0.34)
      if (z.s.includes(122) && b.pierce > 0) this.blast(b, 26, this.shade(z, z.e, 0.22), false)
      const repeat = z.volley?.has(e)
      z.volley?.add(e)
      this.hit(
        e,
        repeat ? { ...z, d: z.d * (z.s.includes(70) ? 0.08 : z.k === 4 ? 0.45 : 0.23) } : z,
        b.a,
        !repeat && !z.star,
      )
      if (z.k === 0) {
        this.fx.put('boom', b.x, b.y - 7, 0, 25 * z.r, z.e, 0.26)
        for (const n of this.grid.near(b, 28 * z.r))
          if (n !== e)
            this.hit(n, { ...z, d: z.d * 0.67 * (repeat && z.s.includes(70) ? 0.08 : 1) }, dir(b, n), false)
      }
      if (!b.split && z.s.includes(3)) {
        b.split = true
        for (const a of [-0.55, 0.55]) {
          this.shoot(b, b.a + a, b.speed, { ...z, d: z.d * 0.58 }, false, true)?.hit.add(e)
        }
      }
      if (b.pierce-- <= 0) {
        if (z.s.includes(130) ? b.returns < 2 : !b.turned && (z.s.includes(99) || z.s.includes(123))) {
          b.life = 0.01
          break
        }
        b.life = 0
        break
      }
    }
  }
  // The barrel count and angular spacing drive both warning strips and live projectiles.
  private spokes(e: Unit) {
    const z = land(this.region)
    if (z) return z.fan + e.phase * 2
    return this.region === 4 ? 8 : [7, 8, 9, 6, 8, 10, 12, 8][this.region] + e.phase * 2
  }
  // Shared offsets for the lit warning rings and the impact check.
  private altars(e: Unit) {
    const offsets = this.chapter === 4 ? [-49, 0, 49] : [-20, 20]
    return offsets.map((n) => ({ x: e.tx - Math.sin(e.a) * n, y: e.ty + Math.cos(e.a) * n }))
  }
  private volley(e: Unit) {
    if (this.chapter === 3) return (e.cycle % 2 ? [-0.12, 0.12] : [-0.38, 0, 0.38]).map((a) => e.a + a)
    const count =
      (land(this.region)?.pattern === 'cannon'
        ? 3
        : land(this.region)?.pattern === 'prism'
          ? 2
          : this.region === 6
            ? 2
            : this.region === 7
              ? 3
              : 1) + (e.elite ? 2 : 0)
    return Array.from({ length: count }, (_, j) => e.a + (j - (count - 1) / 2) * 0.21)
  }
  private enemy(e: Unit, dt: number) {
    const h = this.hero,
      k = e.kind,
      d = dist(h, e),
      a = dir(e, h),
      phase = k === 6 ? (e.hp < e.maxHp * 0.33 ? 2 : e.hp < e.maxHp * 0.66 ? 1 : 0) : 0
    if (e.bulwark > 0) e.bulwark -= dt
    if (e.dive > 0 && (e.dive -= dt) <= 0 && this.walk(e.tx, e.ty, 9)) {
      e.x = e.tx
      e.y = e.ty
      this.fx.burst(e.x, e.y, 1, 12)
    }
    if (k === 6 && phase > e.phase) {
      e.phase = phase
      if (
        this.region === 6 ||
        ['mirror', 'orbit', 'void'].includes(land(this.region)?.pattern) ||
        (this.region < 0 && e.level % 4 === 0)
      ) {
        // Blink across the central seal before winding up. Keep the destination in sight.
        const x = h.x < 312 ? Math.min(464, h.x + 136) : Math.max(160, h.x - 136)
        const y = h.y < 194 ? 228 : 160
        if (this.walk(x, y, 11)) {
          this.fx.put('bolt', e.x, e.y - 19, dir(e, { x, y }), dist(e, { x, y }), 7, 0.4)
          this.fx.burst(e.x, e.y - 19, 7, 24)
          e.x = x
          e.y = y
          e.snapshot()
        }
      }
      e.cycle = 2
      e.a = dir(e, h)
      e.set('wind', 1.04)
      this.sound('warning')
      this.fx.put('ring', e.x, e.y, 0, 51, 8, 0.88)
      this.fx.burst(e.x, e.y - 19, 8, 22)
      // Split the player's attention between the king and his ranged escort.
      const z = land(this.region)
      if (z) {
        const members = [...new Set(z.pack)]
        const swarm = ['bloom', 'sting', 'web', 'tail'].includes(z.pattern)
        const artillery = ['broadside', 'cannon', 'trident'].includes(z.pattern)
        for (const side of [-1, 1]) {
          const escort = artillery && members.includes(1) ? 1 : members[(phase + (side > 0 ? 1 : 0)) % 3]
          this.escort(escort, 312 + side * (artillery ? 185 : 145), phase === 1 ? 132 : 259, e.level)
          if (swarm && phase === 2) this.escort(members[0], 312 + side * 115, 139, e.level)
        }
      } else if (this.region === 0) {
        for (let j = 0; j < phase * 2; j++) this.escort(3, 312 + (j % 2 ? 155 : -155), j < 2 ? 135 : 255, 1)
      } else if ([1, 2, 3, 7].includes(this.region)) {
        for (const side of [-1, 1])
          this.escort(
            [3, 0, 1, 4, 2, 5, 4, 1][this.region],
            312 + side * 141,
            phase === 1 ? 140 : 250,
            e.level,
          )
      } else if (this.region < 0 && e.level >= 2) {
        for (const side of [-1, 1]) {
          const x = 312 + side * 155,
            y = phase === 1 ? 135 : 255
          if (this.walk(x, y, 9))
            this.escort(realm(e.level).escort[phase - 1], x, y, e.level, e.level >= 4 && side === 1)
        }
      }
    }
    const rate = dt * (e.slow > 0 ? (k === 6 ? 0.81 : 0.56) : 1) * (e.affix === 0 ? 1.3 : 1)
    e.move = false
    e.timer -= rate
    e.wait -= rate
    e.exposed -= dt
    e.flash -= dt
    e.shock -= dt
    e.slow -= dt
    if (e.tox > 0 || e.dot > 0) {
      this.tickAilments(e, dt)
      if (e.hp <= 0) return
      if (this.random() < 0.12) this.fx.put('spark', e.x, e.y - 7, -Math.PI * 0.5, 26, e.tox > 0 ? 4 : 0, 0.4)
    } else e.dps = e.poison = 0
    this.move(e, e.vx * dt, e.vy * dt)
    e.vx *= 0.82
    e.vy *= 0.82
    if (k !== 6 && e.root <= 0 && e.mode === 'idle' && this.taunt <= 0) {
      const lure = this.ghosts.find(
        (g) =>
          g.life > 0 && (g.src?.s.includes(93) || (g.src?.k === 65 && dist(g, e) < 24)) && dist(g, e) < 85,
      )
      if (lure) {
        e.a = dir(e, lure)
        if (dist(e, lure) > 24) this.move(e, dt * 60 * Math.cos(e.a), dt * 60 * Math.sin(e.a))
        else if (e.wait <= 0) {
          e.wait = 0.85
          this.fx.put('arc', e.x, e.y - 7, e.a, 24, 8, 0.25)
          lure.hp -= 8 + e.level * 3
          if (lure.hp <= 0) {
            lure.life = 0
            if (lure.src?.k === 65) this.guardian = 4
          }
        }
        return
      }
    }
    if (this.taunt > 0 && d < 100 && k !== 6 && e.mode === 'idle' && d > 29) {
      this.move(e, dt * 90 * Math.cos(a), dt * 90 * Math.sin(a))
      return
    }
    const power =
      (1 + this.pressure * (k === 6 ? 0.62 : 1)) * (1 + (e.level - 1) * 0.29) * (e.elite && k !== 6 ? 1.3 : 1)
    const damage = [10, 10, 15, 8, 13, 21, 21][k] * power
    if (e.timer > 0 && e.mode === 'hurt') return
    if (e.mode === 'attack' && e.timer > 0) {
      if (k === 2 || (k === 6 && e.cycle % 3 === 1)) {
        this.move(e, Math.cos(e.a) * rate * 340, Math.sin(e.a) * rate * 340)
        if (d < (k === 6 ? 28 : 20)) this.hurt(damage, e.a)
      }
      return
    }
    if (e.mode === 'wind') {
      if (e.timer > 0) return
      e.set('attack', k === 2 || (k === 6 && e.cycle % 3 === 1) ? 0.36 : 0.23)
      e.wait =
        (k === 6 ? 1.55 - phase * 0.24 - this.pressure * 0.75 : k === 1 || k === 4 ? 2 : 1.22) +
        this.random() * 0.4
      if (k === 6 && this.contractMap === 3)
        for (const s of [-1, 1]) this.field(e, e.tx + s * 56, e.ty, 32, 1.4, 1.3)
      if (k === 6 && this.contractMap === 4)
        for (let j = 0; j < 4; j++) {
          const a = (j * Math.PI) / 2 - e.patternStep * 0.68
          this.field(e, e.tx + 65 * Math.cos(a), e.ty + 65 * Math.sin(a), 28, 1.1 + j * 0.17, 1.25)
        }
      if (k === 6 && this.chartTier >= 15 && (e.cycle === 2 || e.patternStep === 1))
        this.field(e, e.tx, e.ty, 49, 1.26, 1.65)
      if (this.region >= 30 && this.ecology(e, Math.floor((this.region - 30) / 7))) return
      const domain = land(this.region)
      if (k === 6 && domain) {
        if (domain.pattern === 'hands' && e.cycle === 2) e.wait += 0.68
        if (domain.pattern === 'horns' && e.cycle === 1) e.wait = 0.72
        if (domain.pattern === 'sting' && e.cycle === 1) e.wait = 0.92
        if (domain.pattern === 'tail' && e.cycle === 1) e.wait = 0.85
        if (this.region < 30 && domain.pattern === 'web' && e.cycle === 0 && this.enemies.length < 6)
          this.escort(3, 312 + (e.patternStep % 2 ? 165 : -165), 146, e.level)
      }
      if (k === 1) {
        for (const angle of this.volley(e))
          this.shoot(e, angle, 94, { e: 8, d: damage, k: 8, s: [], r: 1 }, true)
      } else if (k === 4 && this.chapter >= 2) {
        const circles = this.altars(e)
        for (const t of circles) this.fx.put('ice', t.x, t.y, 0, 25, 8, 0.41)
        if (circles.some((t) => Math.hypot(h.x - t.x, h.y - t.y) < 25)) this.hurt(damage, e.a, true, true)
      } else if (k === 4 || (k === 6 && e.cycle % 3 === 0)) {
        const r = k === 6 ? 54 : 32
        this.fx.put('ice', e.tx, e.ty, 0, r, 8, 0.41)
        if (this.region === 3 || land(this.region)?.kin === 3)
          for (const t of this.enemies) {
            if (t !== e && t.hp > 0 && dist(t, e) < 94 && t.hp < t.maxHp) {
              t.hp = Math.min(t.maxHp, t.hp + 5)
              this.fx.put('text', t.x, t.y - 32, 0, 0, 4, 0.52, '+')
            }
          }
        if (Math.hypot(h.x - e.tx, h.y - e.ty) < r) {
          const pull = (this.region === 5 || land(this.region)?.kin === 5) && this.inv <= 0
          this.hurt(damage, e.a, true, true)
          if (pull) {
            h.vx = (e.x - h.x) * 3
            h.vy = (e.y - h.y) * 3
          }
        }
      } else if (k === 6 && e.cycle % 3 === 2) {
        if (this.region === 4 || (this.region < 0 && e.level % 4 === 3)) {
          e.exposed = 1.85
          e.wait = Math.max(1.85, e.wait)
          this.fx.put('text', e.x, e.y - 50, 0, 0, 9, 1.35, '破綻 +45%')
          this.shootRadial(e, 8, damage * 0.73, e.a)
        } else if (this.region >= 0) {
          if (this.region === 5 && this.inv <= 0 && d > 56) {
            h.vx = (e.x - h.x) * 2
            h.vy = (e.y - h.y) * 2
          }
          const z = land(this.region)
          if (z) {
            const count = this.spokes(e)
            for (let j = 0; j < count; j++)
              this.shoot(
                e,
                e.a + salvo(this.region, j, count, e.patternStep),
                (z.pattern === 'sting'
                  ? 111
                  : z.pattern === 'void'
                    ? 55
                    : z.pattern === 'hands'
                      ? j % 2
                        ? 56
                        : 100
                      : z.pattern === 'prism'
                        ? 91
                        : 73) +
                  (j % 3) * 9 +
                  phase * 3,
                { k: 8, d: damage * 0.66, e: 8, s: [], r: 1 },
                true,
              )
          } else this.shootRadial(e, this.spokes(e), damage * 0.66, e.a)
        } else this.shootRadial(e, e.level % 4 === 0 ? 10 + phase * 2 : 12 + phase * 4, damage * 0.73, e.a)
        this.fx.put('boom', e.x, e.y, 0, 55, 8, 0.54)
        if (d < 55) this.hurt(damage, e.a, false, true)
      } else if (k !== 2 && k !== 6) {
        this.fx.put(k === 5 ? 'boom' : 'arc', e.x, e.y - 5, e.a, range[k] + 6, 8, 0.24)
        if (d <= range[k] + 7 && (k === 5 || Math.cos(a - e.a) > 0.05)) this.hurt(damage, e.a, k === 3)
      }
      if (k === 6) {
        // A second strike follows the charge, locking the player's location at release.
        if (this.pressure >= 0.1 && phase && e.cycle % 3 === 1) {
          this.reprise = { x: h.x, y: h.y, left: 0.95, boss: e, damage: damage * 0.66 }
          this.sound('warning')
        }
        this.shake = 4
        this.sound('roar')
        if ((this.region < 0 || this.region === 2 || this.region === 6) && phase && e.cycle % 3 !== 2)
          this.shootRadial(e, 7 + phase * 2, damage * 0.6, e.a)
        if (
          (this.region < 0 || this.region === 3 || this.region === 7) &&
          (phase === 2 || e.level % 4 === 0) &&
          e.cycle % 3 === 2
        )
          this.after(0.45, () => {
            if (e.hp > 0)
              this.shootRadial(e, e.level % 4 === 0 ? 10 + phase * 2 : 16, damage * 0.6, e.a + 0.23)
          })
      }
      return
    }
    e.mode = 'idle'
    e.a = a
    const blocked = (this.route || d <= range[k]) && this.line(e, a, d) < d - 5
    if (d < range[k] && e.wait <= 0 && !blocked) {
      if (k === 6 && this.region >= 0) {
        const pattern =
          land(this.region)?.cycle ??
          ['1021', '0112', '2201', '0020', '1121', '2020', '0201', '1002'][this.region]
        e.cycle = +pattern[e.patternStep++ % pattern.length]
      } else e.cycle++
      e.tx = h.x
      e.ty = h.y
      e.set('wind', wind[k] - phase * 0.12 + (k === 4 && this.chapter >= 2 ? 0.2 : 0))
      if (this.region >= 30 && this.region < 37 && k === 3) e.set('wind', 0.86)
      if (k === 6 || k === 2 || k === 5) this.sound('warning')
      return
    }
    const pace =
      (this.contract === 2 ? 1.25 : 1) * [32, 23, 37, 53, 24, 22, 31][k] * (1 + 0.05 * (e.level - 1))
    let toward = d > range[k] * 0.86 || blocked ? 1 : (k === 1 || k === 4) && d < 79 ? -1 : 0
    let x = Math.cos(a) * toward,
      y = Math.sin(a) * toward
    const side = e.id % 2 ? 1 : -1
    const flank =
      (k === 0 || k === 3) && d > 46 && d < 126
        ? this.region === 0 && k === 3
          ? 0.94
          : 0.42
        : (k === 1 || k === 4) && d < 130 && e.wait > 0.35
          ? 0.75
          : 0
    x -= Math.sin(a) * side * flank
    y += Math.cos(a) * side * flank
    for (const n of this.grid.near(e, 19)) {
      if (n === e) continue
      const away = dir(n, e),
        factor = (19 - dist(e, n)) * 0.12
      x += Math.cos(away) * factor
      y += Math.sin(away) * factor
    }
    if (d < 16) {
      x -= Math.cos(a)
      y -= Math.sin(a)
    }
    if (this.route && toward > 0 && blocked) {
      const aim = this.route(e.x, e.y, h.x, h.y)
      x = Math.cos(aim)
      y = Math.sin(aim)
    }
    const mag = Math.max(1, Math.hypot(x, y)),
      X = e.x,
      Y = e.y
    this.move(e, (x / mag) * rate * pace, (y / mag) * rate * pace)
    if (X === e.x && Y === e.y && toward) {
      const side = e.cycle % 2 ? 1 : -1
      this.move(e, -Math.sin(a) * side * rate * pace, Math.cos(a) * side * rate * pace)
      if (X === e.x && Y === e.y)
        this.move(e, Math.sin(a) * side * rate * pace, -Math.cos(a) * side * rate * pace)
    }
    e.move = Math.hypot(e.x - X, e.y - Y) > 0.05
  }
  update(dt: number, input: Input, stats: Stats, builds: Build[]) {
    const main = stats.weapon ?? 'sword'
    if (main !== this.weapon || stats.off !== this.secondary) {
      this.secondary = stats.off
      this.alternate = this.usingOff = false
      this.weapon = main
      this.combo = this.comboTime = 0
      this.swing++
      if (this.hero.mode === 'attack' && (!this.casting || this.basicCast)) this.hero.set('idle', 0)
    }
    this.hero.snapshot()
    for (const e of this.enemies) e.snapshot()
    for (const e of this.ghosts) e.snapshot()
    this.accepted = false
    if (input.dash) this.dashBuffer = 0.13
    this.hero.mp = Math.min(stats.mp, this.hero.mp)
    stats = this.doses.tick(dt, this.hero, stats, this.contract)
    this.stats = stats
    this.shake = Math.max(0, this.shake - dt * 26)
    this.freeze -= dt
    if (this.freeze > 0) return
    this.shieldWait = Math.max(0, this.shieldWait - dt)
    this.shield = Math.min(
      stats.shield || 0,
      this.shield + (!this.shieldWait && this.hero.hp > 0 ? dt * rechargeSpeed(stats) : 0),
    )
    this.time += dt
    if (this.zones.length) this.tickZones(dt)
    if ((this.comboTime -= dt) <= 0) this.combo = 0
    this.fx.update(dt)
    this.lock -= dt
    this.castTime -= dt
    this.counterCd -= dt
    this.starTime -= dt
    this.evadeGrace = Math.max(0, this.evadeGrace - dt)
    this.inv -= dt
    this.hitSound -= dt
    this.dashCd = Math.max(0, this.dashCd - dt)
    const h = this.hero
    h.timer -= dt
    h.flash -= dt
    h.slow -= dt
    if (h.hp <= 0) {
      h.mode = 'dead'
      return
    }
    h.hp = Math.min(stats.hp, h.hp + (this.contract === 1 ? 0 : stats.regen) * dt)
    h.mp = Math.min(stats.mp, h.mp + flowRate(stats) * dt)
    this.leechBudget = Math.min(5, this.leechBudget + dt * 3)
    h.maxHp = stats.hp
    this.grid.build(this.enemies)
    if (!this.sanctuary) this.eclipseTick(dt, !!(input.x || input.y))
    const echo = this.reprise
    if (echo) {
      if (echo.boss.hp <= 0) this.reprise = undefined
      else if ((echo.left -= dt) <= 0) {
        this.reprise = undefined
        this.fx.put('boom', echo.x, echo.y, 0, 43, 8, 0.36)
        if (dist(echo, h) < 43) this.hurt(echo.damage, dir(echo, h), false, true)
      }
    }
    this.hasteTime -= dt
    this.mirrorCd -= dt
    if (this.guard && (this.guard.left -= dt) <= 0) this.guard = undefined
    this.shelter -= dt
    this.pulse(dt)
    if (
      input.action !== this.focusKey ||
      (this.cds[input.action] === 0 &&
        this.lock <= 0 &&
        h.mp < cost(builds[input.action] ?? { skill: -1, supports: [] }, h.hp < stats.hp * 0.5, stats))
    )
      this.focus = 0
    for (let i = 0; i < 3; i++) this.cds[i] = Math.max(0, this.cds[i] - dt)
    if (h.timer <= 0) h.mode = 'idle'
    const moving = Math.hypot(input.x, input.y) > 0.06
    const direction = moving ? Math.atan2(input.y, input.x) : h.a
    const nearest = Number.isFinite(input.aim)
      ? undefined
      : this.grid
          .near(h, 229)
          .sort((a, b) => dist(h, a) - dist(h, b))
          .find((t) => this.line(h, dir(h, t), dist(h, t)) >= dist(h, t) - 4)
    const aim = Number.isFinite(input.aim) ? input.aim : nearest ? dir(h, nearest) : direction
    if (this.dashBuffer > 0 && this.dashCd <= 0 && (!stats.rules?.includes('owl') || this.starTime <= 0.58)) {
      this.dashBuffer = 0
      this.signals.add(44)
      this.swing++
      h.set('dash', 0.19)
      h.a = moving ? direction : nearest ? aim + Math.PI : aim
      this.inv = 0.31
      this.starTime = 1
      this.dashCd =
        (stats.rules?.includes('anvil') ? 1.65 : 1) *
        (stats.gift === 4 ? 0.616 : 0.88) *
        (1 - Math.min(0.55, stats.bonus?.roll ?? 0))
      if (stats.cores?.includes('snowdrift')) {
        this.dashCd *= 1.2
        this.blast(h, 56, { d: 18 * stats.damage, k: 999, e: 1, r: 1, s: [] }, false)
      }
      if (stats.cores?.includes('pilgrim') && this.contract !== 1 && h.mp >= 9 && h.hp < stats.hp) {
        h.mp -= 9
        h.hp = Math.min(stats.hp, h.hp + 5)
      }
      this.lock = 0.16
      this.sound('dash')
    }
    this.dashBuffer -= dt
    if (h.mode === 'dash') {
      this.move(h, dt * Math.cos(h.a) * 335, dt * Math.sin(h.a) * 335)
      this.fx.burst(h.x, h.y - 9, 3, 3, h.a + Math.PI, 1)
    } else {
      h.move = moving
      const speed =
        (stats.speed + (this.hasteTime > 0 ? 0.25 : 0)) *
        dt *
        104 *
        (h.slow > 0 ? 0.6 : 1) *
        (h.mode === 'attack' ? 0.79 : 1)
      this.move(h, input.x * speed + h.vx * dt, input.y * speed + h.vy * dt)
      h.vx *= 0.83
      h.vy *= 0.83
      if (h.mode === 'idle') h.a = moving ? direction : aim
      if (this.lock <= 0 && input.action >= -1) {
        const b = builds[input.action],
          skill = b ? skills[b.skill] : undefined
        const basic = input.action === -1
        if (
          basic ||
          (skill &&
            !maintained(b.skill) &&
            autoOf(b) === undefined &&
            (b.skill !== 30 || this.blinkTarget()) &&
            this.cds[input.action] === 0 &&
            h.mp >= cost(b, h.hp < stats.hp * 0.5, stats) &&
            h.hp > bloodCost(b, stats, h.hp < stats.hp * 0.5))
        ) {
          this.usingOff = basic && !!stats.off && this.alternate
          const hand = nextHand(stats, this.usingOff),
            kind = hand.weapon ?? 'sword',
            profile = weapons[kind]
          if (basic) this.alternate = !!stats.off && !this.alternate
          const k = basic ? -1 : b.skill,
            s = basic ? [] : [...b.supports]
          const e = basic
            ? kind === 'dagger'
              ? 4
              : kind === 'staff'
                ? 6
                : kind === 'wand'
                  ? 0
                  : kind === 'bow'
                    ? 3
                    : kind === 'scythe'
                      ? 7
                      : kind === 'hammer' || kind === 'halberd'
                        ? 5
                        : 9
            : element(b)
          if (!basic) this.castTime = 1
          this.accepted = true
          const heavy = basic && kind === 'sword' && this.combo === 2
          const d = basic
            ? (heavy ? (basicDamage(kind, hand) * 32) / weapons.sword.power : basicDamage(kind, hand)) *
              (kind === 'greatsword' && !moving ? 1.4 : 1)
            : directDamage(b, stats)
          const paid = basic ? 0 : cost(b, h.hp < stats.hp * 0.5, stats)
          if (!basic) {
            h.hp -= bloodCost(b, stats, h.hp < stats.hp * 0.5)
            this.driving = b.channel ?? ''
          }
          if (s.includes(36) && this.ghosts.some((g) => g.src?.k !== 65)) {
            const ally = this.ghosts.splice(
              this.ghosts.findIndex((g) => g.src?.k !== 65),
              1,
            )[0]
            this.blast(
              ally,
              66,
              { k: 999, minion: sourceOf(k) === '召喚物', s: [], d: d * 1.25, r: 1, e: 6 },
              false,
            )
          }
          this.focusKey = input.action
          this.focus = k === 11 || k === 29 ? Math.min(4, this.focus + 1) : 0
          const z: Cast = {
            k,
            paid: !basic,
            s,
            minion: sourceOf(k) === '召喚物',
            basic: basic ? kind : undefined,
            dashed: this.starTime > 0,
            d:
              d *
              (!moving && !basic ? 1 + (stats.bonus?.focus ?? 0) : 1) *
              (s.includes(25) ? (moving ? 0.75 : 1.45) : 1) *
              (k === 11 ? 1 + Math.max(0, this.focus - 1) * 0.33 : 1),
            e,
            heavy,
            used: new Set(),
            polish: basic ? 0 : polish(b),
            r: basic ? radiusScale(s, stats, heavy) : castRadius(b, stats, heavy),
          }
          if (sourceOf(k) === '攻擊' && k !== 77 && k !== 76) {
            z.d *= (this.fury > 0 ? 1 + this.wrath : 1) * (this.rally > 0 ? 1.9 : 1)
            this.rally = 0
          }
          this.basicCast = basic
          this.casting = !basic || ranged(kind)
          h.a = aim
          const speed = skillSpeed(k, stats)
          h.set('attack', (heavy ? 0.34 : basic ? profile.duration : 0.25) / speed)
          this.lock = (basic ? (heavy ? 0.43 : profile.interval) : 0.22) / speed
          if (!basic) {
            this.cds[input.action] = cooldown(b, stats)
            h.mp -= paid
            if (stats.cores?.includes('bloodwell') && h.hp > stats.hp / 2 && h.hp > 4) {
              h.hp -= 4
              h.mp = Math.min(stats.mp, h.mp + 5)
            }
          }
          this.sound(basic ? (heavy ? 'cleave' : profile.sound) : (sound[k] ?? 'rune' + k))
          const swing = ++this.swing
          this.after(dt + (basic ? (heavy ? 0.136 : profile.contact) : 0.065) / speed, () => {
            if (!basic || (this.swing === swing && (!ranged(kind) || h.mode === 'attack'))) this.cast(aim, z)
          })
          if (!basic) this.resonate(b, aim, z)
          if (s.includes(5)) this.after(0.29, () => this.cast(aim, { ...z, paid: false, d: z.d * 0.62 }))
        }
      }
    }
    if (this.circuits.length) this.engines(dt, input, builds)
    else {
      this.signals.clear()
      this.suffered = 0
      this.driving = ''
      this.meters.clear()
    }
    for (let j = this.events.length - 1; j >= 0; j--) {
      const event = this.events[j]
      event.t -= dt
      if (event.t <= 0) {
        this.events.splice(j, 1)
        event.fn()
      }
    }
    // Preserve reverse hit order. Children spawned this frame start moving on the next tick.
    let expired = false
    for (let i = this.shots.length - 1; i >= 0; i--) {
      const b = this.shots[i]
      if (this.region >= 93 && b.enemy) b.a += dt * 0.68 * Math.sin(this.time * 2.4)
      if (b.life > 0) this.updateShot(b, dt)
      if (b.life <= 0) expired = true
    }
    if (expired) {
      let kept = 0
      for (const b of this.shots) {
        if (b.life > 0) this.shots[kept++] = b
        else if (this.pool.length < 768) {
          b.hit.clear()
          this.pool.push(b)
        }
      }
      this.shots.length = kept
    }
    for (let i = this.ghosts.length - 1; i >= 0; i--) {
      const g = this.ghosts[i],
        z = g.src!
      g.life -= dt
      g.timer -= dt
      g.wait -= dt
      if (g.life <= 0) {
        this.ghosts.splice(i, 1)
        continue
      }
      let n: Unit | undefined,
        best = Infinity
      for (const foe of this.grid.near(g, 198, this.contacts)) {
        const d = (foe.x - g.x) ** 2 + (foe.y - g.y) ** 2
        if (d < best) {
          best = d
          n = foe
        }
      }
      const t = n ?? h
      g.a = dir(g, t)
      const shooter =
        z.k === 17 ||
        z.k === 48 ||
        z.k === 73 ||
        (z.k === 64 && g.phase === 1) ||
        (z.k === 66 && [1, 2, 4].includes(g.phase))
      g.move = z.k !== 73 && dist(g, t) > (shooter && n ? 155 : 25)
      if (g.move) {
        const step = dt * (z.s.includes(9) ? 171 : 117)
        g.x += step * Math.cos(g.a)
        g.y += step * Math.sin(g.a)
      } else if (n && g.wait <= 0) {
        g.set('attack', 0.24)
        g.wait = attackInterval(z.k, z.s, stats) * (1 - (z.polish ?? 0) * 0.008)
        if (z.s.includes(115)) g.wait *= 0.82
        if (z.branch === 98 || z.branch === 111) this.blast(n, 43 * z.r, { ...z, d: z.d * 0.62 }, false)
        if (z.s.includes(94)) g.wait /= 1 + Math.min(0.6, ++g.cycle * 0.12)
        if (z.k === 64 && g.phase === 0) g.wait *= 0.7
        if (z.k === 66 && g.phase === 3) g.wait *= 0.55
        if (z.k === 66 && g.phase === 2) {
          this.fx.put('bolt', g.x, g.y - 8, g.a, dist(g, n), 2, 0.2)
          this.hit(n, { ...z, e: 2 }, g.a)
          continue
        }
        if (shooter) {
          const volley = {
              ...z,
              e: z.k === 73 ? g.phase : z.k === 66 ? (g.phase === 4 ? 1 : 0) : z.e,
              volley: new Set<Unit>(),
            },
            speed = 248 * (z.s.includes(9) ? 1.32 : 1)
          for (let j = 0; j < missiles(z.k, z.s, stats); j++)
            this.shoot(
              g,
              g.a + Math.ceil(j / 2) * (j % 2 ? 1 : -1) * (z.s.includes(55) ? 0.07 : 0.17),
              speed,
              volley,
            )
          if (z.s.includes(17)) this.shoot(g, g.a + Math.PI, speed, { ...volley, d: z.d * 0.7 }, false, true)
          this.fx.put('ring', g.x, g.y - 9, 0, 13, 6, 0.22)
          continue
        }
        this.fx.put('arc', g.x, g.y - 8, g.a, 26, z.e, 0.23)
        if (
          z.k === 49 ||
          (z.k === 65 && g.phase >= 12) ||
          (z.k === 64 && g.phase === 2) ||
          (z.k === 66 && g.phase === 5)
        )
          this.blast(n, 42 * z.r, z)
        else this.hit(n, z, g.a)
      }
      if (g.timer <= 0) g.mode = 'idle'
    }
    for (let j = this.corpses.length - 1; j >= 0; j--)
      if ((this.corpses[j].timer -= dt) <= 0) this.corpses.splice(j, 1)
    for (let i = this.enemies.length - 1; i >= 0; i--) {
      const e = this.enemies[i]
      if (!e) continue
      if (this.training) {
        e.flash -= dt
        e.slow -= dt
        e.shock -= dt
        e.curse -= dt
        if (e.tox > 0 || e.dot > 0) this.tickAilments(e, dt)
        continue
      }
      e.root -= dt
      e.curse -= dt
      if (e.hp > 0) this.enemy(e, dt)
      if (e.hp <= 0) {
        this.enemies.splice(i, 1)
        if (this.region >= 79 && this.region <= 85 && !e.offspring && e.kind !== 6 && this.remains.length < 6)
          this.remains.push({ x: e.x, y: e.y, k: e.kind })
        this.corpses.push(e)
        if (!this.enemies.length) for (const shot of this.shots) if (shot.enemy) shot.life = 0
      }
    }
  }
  // Small, stepped silhouette masks. Rotation is sampled onto the world pixel grid.
  private glyphShot(c: CanvasRenderingContext2D, b: Shot, x: number, y: number) {
    const k = b.src.k,
      large = k === 91
    const flame = k === 90 || large,
      arrow = k === 102 || k === 103 || k === 106 || k === 105
    const co = Math.cos(b.a),
      si = Math.sin(b.a)
    const span = large ? 9 : k === 117 ? 5 : 7
    const col = colors[b.src.e]
    const run = (u: number, v: number, n: number, tone: string) => {
      c.fillStyle = tone
      const px = Math.round(x + u * co - v * si),
        py = Math.round(y + u * si + v * co)
      c.fillRect(px, py, n, n)
    }
    if (flame) {
      for (let j = 0; j < 3; j++) {
        const a = this.time * 19 + j * 2.1
        run(-span - 4 + j * 3, Math.sin(a) * span * 0.5, 2, '#e43f28')
        run(-span - 2 + j * 3, Math.sin(a) * span * 0.42, 2, col)
      }
      for (let i = -span; i <= span; i += 2) {
        const r = Math.floor(Math.sqrt(span * span - i * i) * 0.83)
        c.fillStyle = '#b32918'
        c.fillRect(Math.round(x) + i, Math.round(y) - r, 2, r * 2 + 1)
        c.fillStyle = col
        c.fillRect(Math.round(x) + i, Math.round(y) - r + 1, 2, Math.max(1, r * 2 - 2))
      }
      if (large)
        for (let i = 0; i < 7; i++) {
          const a = (i * tau) / 7 + this.time * 6
          run(11 * Math.cos(a), 10 * Math.sin(a), 2, '#ffe37d')
        }
      run(-2, -2, 5, '#ffea80')
      run(0, -2, 3, '#fffdf2')
    } else {
      const width = k === 116 ? 3 : 2
      for (let i = -span; i <= span; i += 2) {
        const bevel = i < span - 3 ? width : 0
        run(i, 0, 2, col)
        if (bevel) run(i, bevel, 2, arrow ? '#237297' : '#487091')
      }
      run(0, -1, 2, '#ffffff')
      run(2, -1, 2, '#ffffff')
      if (arrow) {
        run(-2, -3, 2, col)
        run(-4, -4, 2, col)
        run(-4, 4, 2, col)
      } else {
        run(-4, -3, 2, '#efb869')
        run(-4, 3, 2, '#efb869')
        run(-8, 0, 2, '#fbd5a0')
      }
    }
  }

  private drawRites(c: CanvasRenderingContext2D) {
    const t = this.time,
      h = this.hero
    c.save()
    const band = (p: Pt, r: number, color: string, n: number, angle: number) => {
      c.strokeStyle = color + '80'
      c.beginPath()
      c.ellipse(p.x, p.y, r, r * 0.65, 0, 0, tau)
      c.stroke()
      for (let j = 0; j < n; j++) {
        const a = angle + (j * tau) / n
        const x = Math.round(p.x + r * Math.cos(a)),
          y = Math.round(p.y + r * 0.65 * Math.sin(a))
        c.fillStyle = color
        c.fillRect(x - 2, y - 1, 5, 2)
        c.fillRect(x, y - 3, 1, 6)
      }
    }
    for (const b of this.stats?.auras ?? []) {
      if (b.skill === 89 || b.skill === 65) continue
      const flame = b.skill === 60 || b.skill === 95,
        r = flame ? 62 * castRadius(b, this.stats) : 17 + (b.skill % 4) * 3
      const tint = colors[element(b)]
      band(h, r, tint, flame ? 14 : 3, t * (flame ? 1 : 2) + b.skill)
      if (flame)
        for (let j = 0; j < 32; j++) {
          const p = offset(h, j * 2.4 + t * 0.5, r * (0.6 + 0.37 * Math.sin(j * 12 + t)))
          c.fillStyle = j % 2 ? '#ff5323' : '#ffd166'
          c.fillRect(
            Math.round(p.x),
            Math.round(p.y) - Math.round((j + t * 26) % 14),
            2,
            2 + Math.round(3 * Math.abs(Math.sin(t * 7 + j))),
          )
        }
    }
    if (this.banner) {
      band(this.banner, this.banner.range, '#ffbc65', 12, t)
      c.fillStyle = '#f2d496'
      c.fillRect(this.banner.x, this.banner.y - 38, 2, 38)
      for (let i = 0; i < 21; i++) {
        c.fillStyle = i % 16 === 8 ? '#ffdb91' : '#ce3d46'
        c.fillRect(
          this.banner.x + i + 2,
          this.banner.y - 38 + Math.round(2 * Math.sin(i / 4 - t * 6)),
          1,
          14 - (i % 5),
        )
      }
    }
    for (const [i, p] of this.marks.entries()) {
      const col = colors[p.z.e],
        mine = p.z.k === 71
      c.save()
      c.translate(Math.round(p.x), Math.round(p.y))
      band({ x: 0, y: 0 }, 10, col, 4, t + i)
      c.fillStyle = '#101423'
      c.fillRect(-5, -10, 11, 10)
      c.fillStyle = col
      if (mine && p.z.branch === 101) {
        band({ x: 0, y: -4 }, 15, col, 6, -t)
        c.fillStyle = '#dba357'
        c.fillRect(-8, -14, 17, 12)
        c.fillStyle = '#541e24'
        c.fillRect(-6, -12, 13, 9)
        c.fillStyle = col
        c.fillRect(-3, -13, 7, 8)
      } else if (mine) {
        c.fillRect(-4, -8, 9, 6)
        c.fillRect(-3, -11, 7, 2)
      } else if (p.z.k === 75)
        for (let j = -5; j <= 5; j++) c.fillRect(j, -18 + 2 * Math.abs(j), 1, 18 - 3 * Math.abs(j))
      else {
        c.fillRect(-1, -21, 3, 21)
        c.fillRect(-5, -17, 11, 2)
        c.fillRect(-3, -20, 7, 5)
      }
      c.fillStyle = '#fffacc'
      c.fillRect(-1, mine ? -8 : -15, 2, 3)
      c.restore()
    }
    for (let i = 0; i < this.stars; i++) {
      const x = h.x - 2 * this.stars + 4 * i,
        y = h.y - 39 + Math.round(Math.sin(t * 5 + i) * 2)
      c.fillStyle = '#8cf3ff'
      c.fillRect(x, y, 3, 5)
      c.fillStyle = 'white'
      c.fillRect(x + 1, y - 1, 1, 4)
    }
    if (this.blades)
      for (let i = 0; i < this.blades.n; i++) {
        const a = (i * tau) / this.blades.n + t * 6,
          p = offset(h, a, 42 * this.blades.z.r)
        c.save()
        c.translate(p.x, p.y - 9)
        c.rotate(a)
        c.fillStyle = '#8bfded'
        c.fillRect(-2, -11, 4, 18)
        c.fillStyle = '#fff'
        c.fillRect(-2, -14, 1, 21)
        c.fillStyle = '#db984c'
        c.fillRect(-4, 7, 9, 2)
        c.restore()
      }
    c.restore()
  }
  private drawSpirit(c: CanvasRenderingContext2D, g: Unit) {
    c.save()
    c.translate(Math.round(g.x), Math.round(g.y - 13 + 2 * Math.sin(this.time * 4 + g.id)))
    if (g.src?.k === 73) {
      if (g.src.branch === 112 || g.src.branch === 113) {
        for (const sign of [-1, 1])
          for (let j = 0; j < 5; j++) {
            c.fillStyle = ['#512530', '#ae4e32', '#db8936', '#ffd47d', '#fff6ce'][j]
            if (g.src.branch === 113) c.fillStyle = colors[1]
            c.fillRect(sign * (7 + j), -7 - j * 2, 2, 11 - j)
          }
      }
      c.fillStyle = '#0b1929'
      c.fillRect(-7, -15, 14, 29)
      c.fillStyle = colors[g.phase]
      c.fillRect(-4, -14, 8, 10)
      for (const y of [-16, -2, 8]) c.fillRect(-8, y, 16, 2)
      c.fillStyle = '#fff'
      c.fillRect(-1, -12, 2, 5)
    } else {
      c.rotate(g.a)
      c.fillStyle = '#c59969'
      c.fillRect(-11, -1, 16, 3)
      c.fillStyle = '#9af7ff'
      if (g.phase === 0) {
        c.fillRect(-2, -6, 2, 13)
        c.fillRect(0, -2, 17, 5)
        c.fillStyle = 'white'
        c.fillRect(1, -2, 20, 2)
      }
      if (g.phase === 1) for (let j = -12; j <= 12; j++) c.fillRect(6 - Math.round((j * j) / 14), j, 3, 1)
      if (g.phase === 2) {
        c.fillRect(5, -8, 8, 17)
        c.fillStyle = '#fff2b1'
        c.fillRect(6, -8, 2, 17)
      }
    }
    c.restore()
  }

  draw(
    c: CanvasRenderingContext2D,
    drawActor: (
      kind: number,
      x: number,
      y: number,
      angle: number,
      time: number,
      state: string,
      progress: number,
      flash: boolean,
      elite: boolean,
    ) => void,
    blend = 0,
  ) {
    c.save()
    this.drawRites(c)
    if (this.zones.length) this.drawZones(c)
    for (const f of this.fields) {
      c.save()
      c.translate(Math.round(f.x), Math.round(f.y))
      c.strokeStyle = colors[f.z.e]
      c.fillStyle = colors[f.z.e]
      const bob = Math.round(2 * Math.sin(this.time * 6))
      if (f.z.k === 20) {
        c.fillStyle = '#4d1426'
        c.fillRect(-7, -5, 14, 10)
        c.fillStyle = '#ff9e3f'
        c.fillRect(-5, -6, 10, 2)
        c.fillRect(-2, -4 + bob, 4, 5)
      } else if (f.z.k === 8 || f.z.k === 25) {
        c.fillStyle = '#161322'
        c.fillRect(-5, -23 + bob, 10, 22)
        c.fillStyle = '#c79150'
        c.fillRect(-4, -12, 8, 3)
        c.fillRect(-7, -3, 14, 3)
        c.fillStyle = colors[f.z.e]
        c.fillRect(-2, -23 + bob, 4, 8)
        c.fillRect(-7, -22 + bob, 2, 6)
        c.fillRect(5, -22 + bob, 2, 6)
      } else {
        if (f.z.k === 13) {
          c.globalAlpha = 0.26
          c.beginPath()
          c.ellipse(0, 0, 51 * f.z.r, 36 * f.z.r, 0, 0, tau)
          c.fill()
          c.globalAlpha = 0.8
          for (let j = 0; j < 9; j++) {
            const x = Math.sin(j * 9) * 39,
              y = Math.cos(j * 7) * 20 - ((j * 13 + this.time * 23) % 16)
            c.strokeRect(Math.round(x), Math.round(y), 3, 3)
          }
        } else if (f.z.k === 19 || f.z.k === 14) {
          c.rotate(this.time * (f.z.k === 19 ? -3 : 2))
          for (let i = 0; i < 6; i++) {
            c.rotate(tau / 6)
            c.fillRect(23 + bob, 0, 4, 3)
            c.beginPath()
            c.arc(0, 0, 30 + bob, 0, 0.55)
            c.stroke()
          }
        } else {
          c.rotate(this.time)
          c.strokeRect(-13, -13, 26, 26)
          c.rotate(0.785)
          c.strokeRect(-10, -10, 20, 20)
        }
      }
      c.restore()
    }
    for (const e of this.enemies) {
      if (this.region === 1 && e.kind === 0 && e.hp > 0) {
        c.save()
        c.strokeStyle = '#ffda6566'
        c.beginPath()
        for (const other of this.enemies)
          if (other.kind !== 0 && other.hp > 0 && dist(e, other) < 100) {
            c.moveTo(e.x, e.y - 14)
            c.lineTo(other.x, other.y - 14)
          }
        c.stroke()
        c.restore()
      }
      if (this.region < 0 && e.kind === 6 && e.level % 4 === 2) {
        for (const guard of this.enemies)
          if (guard !== e && guard.hp > 0) {
            c.save()
            c.strokeStyle = '#72ff9a'
            c.setLineDash([4, 3])
            c.lineDashOffset = -this.time * 23
            c.beginPath()
            c.moveTo(guard.x, guard.y - 12)
            c.lineTo(e.x, e.y - 24)
            c.stroke()
            c.restore()
          }
      }
      if (this.reprise?.boss === e) {
        const { x, y, left } = this.reprise
        c.save()
        c.strokeStyle = '#ffcb79'
        c.lineWidth = 2
        c.fillStyle = '#fa254347'
        c.beginPath()
        c.arc(x, y, 43, 0, tau)
        c.fill()
        c.stroke()
        c.strokeStyle = '#fff8cf'
        c.lineWidth = 3
        c.beginPath()
        c.arc(x, y, 39, -Math.PI / 2, tau * (1 - left / 0.95) - Math.PI / 2)
        c.stroke()
        c.restore()
      }
      if (e.bulwark > 0) {
        c.save()
        c.strokeStyle = '#ffe99c'
        c.beginPath()
        c.arc(e.x, e.y - 9, 16, 0, tau)
        c.stroke()
        c.restore()
      }
      if (e.mode !== 'wind') continue
      const u = Math.min(1, 1 - e.timer / e.duration),
        k = e.kind
      const charge = k === 2 || (k === 6 && e.cycle % 3 === 1),
        aim = k === 4 || (k === 6 && e.cycle % 3 === 0)
      c.save()
      c.translate(aim ? e.tx : e.x, aim ? e.ty : e.y)
      c.fillStyle = '#fd3648'
      c.strokeStyle = this.chapter ? '#ff8471' : '#ff6257'
      c.lineWidth = 1
      if (charge || k === 1) {
        for (const angle of k === 1 ? this.volley(e) : [e.a]) {
          c.save()
          const len = this.line(e, angle, charge ? 126 : 244),
            w = charge ? (k === 6 ? 25 : 15) : 4
          c.rotate(angle)
          c.globalAlpha = 0.21
          c.fillRect(0, -w, len, w * 2)
          if (this.chapter || this.region >= 0) {
            c.globalAlpha = 0.7
            c.strokeStyle = '#27091c'
            c.lineWidth = 3
            c.strokeRect(0, -w, len, w * 2)
            c.lineWidth = 1
            c.strokeStyle = charge ? '#ffa570' : '#ff6555'
          }
          c.globalAlpha = 0.84
          c.strokeRect(0, -w, len, w * 2)
          c.fillRect(0, -1, len * u, 2)
          if (charge) {
            c.strokeStyle = '#ffb068'
            for (let i = 0; i < 3; i++) {
              const v = i * 34 + 19 + ((u * 3) % 1) * 21
              c.beginPath()
              if (v > len) break
              c.moveTo(v - 5, -7)
              c.lineTo(v, 0)
              c.lineTo(v - 5, 7)
              c.stroke()
            }
          }
          c.restore()
        }
      } else {
        const paired = k === 4 && this.chapter >= 2
        const R = paired ? 25 : aim ? (k === 6 ? 54 : 32) : k === 6 ? 55 : range[k] + 7
        const region = (radius: number) => {
          c.beginPath()
          if (paired) {
            for (const t of this.altars(e)) {
              c.moveTo(t.x - e.tx + radius, t.y - e.ty)
              c.arc(t.x - e.tx, t.y - e.ty, radius, 0, tau)
            }
          } else if (k === 0 || k === 3) {
            c.moveTo(0, 0)
            c.arc(0, 0, radius, e.a - Math.acos(0.05), e.a + Math.acos(0.05))
            c.closePath()
          } else c.arc(0, 0, radius, 0, tau)
        }
        region(R)
        if (this.chapter || this.region >= 0) {
          c.globalAlpha = 0.68
          c.lineWidth = 3
          c.strokeStyle = '#290720'
          c.stroke()
          c.lineWidth = 1
          c.strokeStyle = '#ff986a'
        }
        c.globalAlpha = 0.16
        c.fill()
        c.globalAlpha = 0.96
        c.stroke()
        region(R * u)
        c.globalAlpha = 0.22
        c.fill()
        c.strokeStyle = '#ffdc91'
        c.globalAlpha = u
        c.stroke()
        if (k === 6 && !aim) {
          const count =
            this.region >= 0
              ? this.spokes(e)
              : e.level % 4 === 3
                ? 8
                : e.level % 4 === 0
                  ? 10 + e.phase * 2
                  : 12 + e.phase * 4
          c.globalAlpha = 0.72
          c.beginPath()
          for (let j = 0; j < count; j++) {
            const a = e.a + salvo(this.region, j, count, e.patternStep)
            c.moveTo(R * Math.cos(a), R * Math.sin(a))
            c.lineTo((R + 17) * Math.cos(a), (R + 17) * Math.sin(a))
          }
          c.stroke()
        }
        if (aim || k === 6) {
          c.globalAlpha = 0.83
          c.rotate(u * 1.5)
          for (let i = 0; i < 8; i++) {
            c.rotate(tau / 8)
            c.beginPath()
            c.moveTo(R + 3, -3)
            c.lineTo(R - 4, 0)
            c.lineTo(R + 3, 3)
            c.stroke()
          }
        }
      }
      c.restore()
    }
    for (const e of [...this.enemies, ...this.ghosts, ...this.corpses, this.hero].sort((a, b) => a.y - b.y)) {
      const mode = e.mode === 'idle' && e.move ? 'run' : e.mode
      const dx = mode === 'dead' ? 0 : (e.previousX - e.x) * blend
      const dy = mode === 'dead' ? 0 : (e.previousY - e.y) * blend
      const p = Math.min(1, 1 - e.timer / e.duration)
      c.globalAlpha =
        mode === 'dead' ? 1 - p * p : e.kind === 7 ? 0.75 : e.kind === -1 && this.inv > 0 ? 0.72 : 1
      if (e.kind === 7 && e.src?.branch === 98) {
        const x = Math.round(e.x),
          y = Math.round(e.y - 34 + Math.sin(this.time * 5) * 2)
        c.fillStyle = '#986331'
        c.fillRect(x - 6, y, 13, 4)
        c.fillStyle = '#ffe299'
        for (let j = -1; j <= 1; j++) c.fillRect(x + j * 5 - 1, y - 4 + Math.abs(j) * 2, 3, 6)
        c.fillStyle = 'white'
        c.fillRect(x, y - 4, 1, 4)
      }
      if (e.kind === 7 && (e.src?.k === 64 || e.src?.k === 73)) this.drawSpirit(c, e)
      else
        drawActor(
          e.kind === 7 && e.src?.k === 66 ? e.phase : e.kind === 7 && e.src?.k === 65 ? 5 : e.kind,
          e.x + dx,
          e.y + dy,
          e.a,
          this.time + (e.kind >= 0 && (mode === 'idle' || mode === 'run') ? e.id * 0.137 : 0),
          e === this.hero && mode === 'attack' && this.casting ? 'cast' : mode,
          p,
          mode !== 'dead' && e.flash > 0.043,
          !!e.elite,
        )
      c.globalAlpha = 1
      if (e.hexes.size)
        for (const [id, m] of e.hexes) {
          c.fillStyle = colors[id === 87 ? 8 : id === 69 ? 4 : m.z.e]
          const x = e.x + (id % 4) * 5 - 9
          c.fillRect(x, e.y - 35, 3, 5 + m.ticks * 2)
        }
      if (e.curse > 0) {
        c.fillStyle = '#dca5ff'
        c.fillRect(e.x - 4, e.y - 32, 9, 2)
        c.fillRect(e.x - 1, e.y - 35, 2, 9)
      }
      if (e.kind >= 0 && e.kind <= 6 && e.hp > 0) {
        const w = e.kind === 6 ? 62 : e.elite ? 34 : 20,
          x = e.x + dx - w / 2,
          y =
            e.y +
            dy -
            (this.chapter || this.region >= 0
              ? e.kind === 6
                ? 74
                : e.elite
                  ? 57
                  : 49
              : e.kind === 6
                ? 66
                : e.kind === 5
                  ? 42
                  : 36)
        if (e.hp < e.maxHp || e.elite || e.kind === 6) {
          c.fillStyle = '#110e1d'
          c.fillRect(x - 1, y - 1, w + 2, 4)
          c.fillStyle = e.elite ? '#ffcb59' : '#fe5364'
          c.fillRect(x, y, Math.max(1, Math.round((w * e.hp) / e.maxHp)), 2)
        }
        if (e.kind === 6) {
          if (this.region === 4 || (this.region < 0 && e.level % 4 === 3)) {
            c.fillStyle = e.exposed > 0 ? '#ffdc6f' : e.slow > 0 ? '#69e9ff' : '#cac2ac'
            c.fillRect(x, y + 4, w * (e.exposed > 0 ? e.exposed / 1.85 : 1), 2)
          }
          c.fillStyle = '#110e1d'
          for (const f of [0.33, 0.66]) c.fillRect(Math.round(x + w * f), y - 1, 1, 4)
        }
        if (e.affix >= 0) {
          c.font = 'bold 9px sans-serif'
          c.textAlign = 'center'
          c.lineWidth = 2
          c.strokeStyle = '#161124'
          c.fillStyle = '#ffe292'
          const str = ['迅捷', '鐵甲', '殉爆'][e.affix]
          c.strokeText(str, e.x, y - 3)
          c.fillText(str, e.x, y - 3)
        }
        if (e.slow > 0 || e.shock > 0 || e.tox > 0 || e.dot > 0) {
          c.strokeStyle = colors[e.slow > 0 ? 1 : e.shock > 0 ? 2 : e.tox > 0 ? 4 : 0]
          c.lineWidth = 1
          c.beginPath()
          c.ellipse(e.x, e.y, 10, 4, 0, 0, tau)
          c.stroke()
        }
      }
    }
    for (const b of this.shots) {
      const offset = this.freeze > 0 ? 0 : (blend * b.speed) / 60,
        x = b.x - Math.cos(b.a) * offset,
        y = b.y - Math.sin(b.a) * offset - 9
      if (!b.enemy && (b.src.basic === 'bow' || b.src.basic === 'crossbow')) {
        c.save()
        c.translate(x, y)
        c.rotate(b.a)
        c.fillStyle = '#4a2724'
        c.fillRect(-14, -1, 17, 3)
        c.fillStyle = '#ffdc88'
        c.fillRect(-14, 0, 18, 1)
        c.fillStyle = b.src.basic === 'bow' ? '#56efd9' : '#ff6954'
        c.fillRect(-14, -2, 4, 5)
        c.fillStyle = '#f3fffc'
        c.fillRect(1, -2, 3, 5)
        c.fillRect(4, -1, 2, 3)
        c.restore()
        continue
      }
      if (!b.enemy && [90, 91, 102, 103, 105, 106, 116, 117].includes(b.src.k)) {
        this.glyphShot(c, b, x, y)
        continue
      }
      if (!b.enemy && [16, 17, 21, 26, 37, 38, 39, 40, 48].includes(b.src.k)) {
        c.save()
        c.translate(x, y)
        c.rotate(b.a)
        c.fillStyle = colors[b.src.e]
        c.beginPath()
        c.moveTo(-12, -4)
        c.lineTo(7, 0)
        c.lineTo(-12, b.src.k === 21 ? 1 : 4)
        c.fill()
        c.fillStyle = '#ffffdc'
        c.fillRect(-7, 0, 13, 1)
        c.restore()
        continue
      }
      if (!b.enemy && b.src.k === 27) {
        c.save()
        c.translate(x, y)
        c.rotate(this.time * 14)
        c.strokeStyle = '#ffbeff'
        c.strokeRect(-6, -6, 12, 12)
        c.restore()
      }
      this.fx.orb(c, x, y, b.a, b.enemy ? 8 : b.src.e, this.time + b.life, b.enemy)
    }
    this.fx.draw(c)
    c.restore()
  }
}
