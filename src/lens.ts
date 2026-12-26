// Read-only projections. Combat owns damage, mana rounding, speeds and proc gates.
import {
  type Build,
  type Stats,
  skills,
  supports,
  critical,
  compatible,
  attackInterval,
  autoOf,
  cycle,
  threshold,
  element,
  baseHit,
  directDamage,
  ailmentScale,
  ailmentRate,
  ailmentTime,
  bloodCost,
  cost,
  missiles,
  spawnCount,
  summonLimit,
  durationScale,
  radiusScale,
  skillSpeed,
  castRadius,
  mismatch,
} from './combat'
import { maintained, reserve, value } from './eclipse'
import { trigger, holy } from './dawn'
import { polish, rootLink, rootSkill, family } from './zenith'
import { affinities } from './scaling'
import { activeIndex, supportIds } from './codex'
import { imbue, labels, rules, places, fitsPlace, needLevel, type Key, type Item } from './items'
import { previewStats, type Inventory } from './inventory'
import { traits, stars, type Bonus } from './stars'

export type Sample = { build: Build; stats: Stats; low: boolean }
export const fmt = (x: number) => String(+x.toFixed(3))
export function categoryOf(id: number, level = 1) {
  const k = activeIndex(id)
  return [
    family(id),
    level > 20 ? '超限' : '',
    k === 89 ? '戰備' : maintained(k) ? '常駐' : k >= 0 ? '主動' : holy(id) ? '' : '輔助',
  ]
    .filter(Boolean)
    .join('・')
}
export function why(k: number, s: number) {
  if (compatible(k, s)) return ''
  if (maintained(k)) return '此常駐或戰備效果不接受這種輔助'
  if (trigger(s) && skills[k].tags.includes('引導')) return '引導只能驅動其他技能，不能自動施放'
  if ([98, 112, 73].includes(k) && [15, 72, 115, 131].includes(s)) return '這種召喚受數量規則限制'
  if (s === 84) return '只支援原始物理技能'
  if (s === 86) return '需要火焰、毒素或指定持續詛咒'
  if (rootSkill(k) === 71 && s === 15) return '地雷不能用這顆輔助增加布置數'
  if (k === 27 && [99, 123, 130].includes(s)) return '飛輪本身就會折返'
  if ([82, 83, 112, 114, 117, 118].includes(s) && /位移|引導/.test(skills[k].tags))
    return '此位移或引導不能追加這種追擊'
  return mismatch(s).replaceAll('|', ' 或 ')
}
const buff = (k: number) => k >= 83 && k <= 89
type Reading = { name: string; n: number; unit: string; lower: boolean }
export function readings({ build: b, stats: st, low }: Sample) {
  const k = b.skill,
    s = b.supports,
    root = rootSkill(k),
    tag = skills[k].tags,
    summon = skills[k].source === '召喚物'
  const e = element(b),
    hit = directDamage(b, st),
    auto = autoOf(b)
  const dot = ailmentScale(st) * (s.includes(86) ? 2.5 : 1)
  const list: Reading[] = []
  const put = (name: string, n: number, unit = '', lower = false) => list.push({ name, n, unit, lower })
  if (buff(k)) {
    const v = value(b, st.hymn)
    put(
      ['攻擊增幅', '護甲增幅', '速度增幅', '每秒回復', '召喚增幅', '詛咒半徑', '每層增傷'][k - 83],
      k === 88 ? v * radiusScale(s, st) : k === 89 ? v + Number(s.includes(101)) : v,
      [86, 88].includes(k) ? '' : '%',
    )
  } else if (root === 60) put('每半秒', hit * ailmentScale(st))
  else if (root === 68 || root === 69) put('首跳／半秒', hit * dot)
  else if (root === 67) put('引爆', hit * 2.8)
  else
    put(
      summon
        ? '單體基準'
        : k >= 80 && k <= 82
          ? '擊殺觸發'
          : k === 15 || k === 22
            ? '施咒前'
            : k === 3
              ? '每斬'
              : tag.includes('投射')
                ? '單發基準'
                : '單擊基準',
      hit * (s.includes(86) ? 0.4 : 1),
    )
  if (maintained(k)) {
    put('預留', reserve(b), '%', true)
    put('單獨占用', Math.ceil(((st.capacity ?? st.mp) * reserve(b)) / 100), ' MP', true)
    if (root === 60) put('每秒耗血', st.hp * (k === 94 ? 0.04 : k === 95 ? 0.08 : 0.05), '', true)
    if (k === 89) put('插旗時間', s.includes(101) ? 10 : 7, ' 秒')
  } else {
    put(auto === undefined ? '冷卻' : '觸發間隔', cycle(b, st), ' 秒', true)
    put('消耗', cost(b, low, st), ' MP', true)
    if (bloodCost(b, st, low)) put('耗血', bloodCost(b, st, low), ' HP', true)
    if (s.includes(40)) put('承傷門檻', threshold(b), '', true)
  }
  if (buff(k)) {
    put('單獨剩餘', (st.capacity ?? st.mp) - list[2].n, ' MP')
    return list
  }
  if (summon) {
    put(
      '基礎攻擊間隔',
      attackInterval(root, s, st) * (1 - polish(b) * 0.008) * (s.includes(115) ? 0.82 : 1),
      ' 秒',
      true,
    )
    put(k === 65 ? '常駐數量' : '每次召喚', spawnCount(k, s, st), ' 隻')
    put('共用上限', summonLimit(s, st), ' 隻')
  }
  if (s.includes(11)) put('延遲爆炸基準', hit * 0.61 * (s.includes(86) ? 0.4 : 1))
  if (s.includes(5)) put('重複施放基準', hit * 0.62 * (s.includes(86) ? 0.4 : 1))
  if (tag.includes('投射') || k === 17) put('投射基數', missiles(k, s, st), ' 枚')
  if (k === 3) {
    put('斬擊間距', 0.17, ' 秒', true)
    put('揮斬次數', Math.round(3 * durationScale(s)))
  }
  if (![60, 68, 69].includes(root) && !s.includes(85) && !s.includes(84) && ailmentRate(e)) {
    put(e === 0 ? '燃燒／秒' : '每層毒／秒', hit * ailmentRate(e) * dot)
    put('異常時長', (e === 0 ? 2 : 3) * ailmentTime(s, polish(b)), ' 秒')
  }
  if (s.includes(87) || s.includes(124)) put('靜止流血／秒', hit * 0.32 * dot)
  if (s.includes(88)) put('幽蝕／秒', hit * 0.38 * dot)
  if (tag.includes('範圍')) put('範圍倍率', castRadius(b, st), '×')
  if (![60, 68, 69].includes(root))
    put(
      '暴擊率',
      100 *
        Math.min(
          1,
          Math.max(
            0,
            critical(k, st) + (!summon && s.includes(89) ? 0.24 : 0) - (!summon && s.includes(90) ? 0.04 : 0),
          ),
        ),
      '%',
    )
  if (!maintained(k)) put(skills[k].source === '攻擊' ? '攻速倍率' : '施速倍率', skillSpeed(k, st), '×')
  return list
}
export const show = (v: Reading) => fmt(v.n) + v.unit
export function guide({ build: b, stats: st }: Sample, role = -1) {
  const k = b.skill,
    { source, tags } = skills[k],
    e = element(b)
  const attack = source === '攻擊',
    summon = source === '召喚物'
  const keys: Key[] = buff(k)
    ? k <= 87
      ? ['hymn', 'mp']
      : k === 88
        ? ['area', 'mp']
        : ['mp']
    : [attack ? 'strike' : summon ? 'minion' : 'magic', 'damage']
  const tagsToMod: [string, keyof typeof traits][] = [
    ['近戰', 'close'],
    ['投射', 'shot'],
    ['範圍', 'field'],
    ['持續', 'ritual'],
    ['召喚', 'spirit'],
    ['圖騰', 'spirit'],
    ['地裂', 'breaker'],
    ['位移', 'stride'],
    ['射線', 'arc'],
    ['引導', 'arc'],
    ['幽', 'hex'],
    ['陷阱', 'trap'],
  ]
  const mods: (keyof Bonus)[] = []
  if (!buff(k)) {
    if ([0, 1, 2, 4].includes(e)) keys.push((['fire', 'cold', 'shock', 'damage', 'poison'] as Key[])[e])
    if (k === 74 || k === 118) keys.push('defense')
    if (attack) keys.push('attackSpeed', 'edge')
    if (tags.includes('範圍')) keys.push('area')
    if (tags.includes('投射') || k === 17) keys.push('projectiles')
    if (summon) keys.push('command', 'minionCrit')
    if (!maintained(k)) keys.push('haste')
    if (autoOf(b) !== undefined) keys.push('relayTempo')
    if (
      (ailmentRate(e) && !b.supports.includes(85) && !b.supports.includes(84)) ||
      [60, 68, 69].includes(rootSkill(k)) ||
      b.supports.some((n) => [87, 88, 124].includes(n))
    )
      keys.push('affliction')
    mods.push(...new Set(tagsToMod.filter(([t]) => tags.includes(t)).map(([, m]) => m)), 'spell')
  }
  const lines = keys.map((key) => {
    const rule = rules.find((r) => r.key === key)
    return labels[key] + (rule ? '（' + rule.name + '）' : '')
  })
  const pool = [...stars.values()].filter((v) => !v.rule && (!v.private || v.owner === role))
  const talent = [...mods, ...keys].map((key) => pool.find((v) => (v.mod[key] ?? 0) > 0)).find(Boolean)
  const direction = mods.map((m) => traits[m as keyof typeof traits]).join('、')
  const weapon = buff(k)
    ? '不限武器。保留其他主力技能的武器，潮汐冠可增加魔力上限。'
    : summon
      ? '暮鴉鐮有召喚傷害專精，迴聲法杖也能增強召喚。召喚攻速縮短夥伴攻擊間隔。'
      : attack
        ? '暮鋼長劍兼顧節奏與傷害。燼牙戰斧提高傷害，換裝時也要看冷卻。'
        : e === 0
          ? '焰心短杖同時提供法術與火焰加成。迴聲法杖提供法術傷害和施速。'
          : '迴聲法杖提供法術傷害和施速。若需要單手，可選有法術專精的焰心短杖。'
  const avoid = buff(k)
    ? '武器攻擊、暴擊與法術傷害不提高這個增益。' + (k >= 88 ? '光環增幅也不提高這項數值。' : '')
    : summon
      ? '不繼承玩家的攻擊與法術傷害、暴擊率或吸血。'
      : attack
        ? '法術與召喚物傷害不提高這次攻擊。'
        : '武器攻擊、攻擊速度和攻擊傷害不提高法術基準。'
  const why = buff(k)
    ? '用寶石等級與相容輔助提高效果。魔力上限增加可用餘額，不降低預留比例。'
    : (attack
        ? '主手武器威力與局部攻擊參與基礎值，攻速會縮短技能冷卻。'
        : summon
          ? '使用召喚物自己的暴擊率與攻擊間隔。'
          : '法術基礎值由技能決定，武器只提供適用的加成。') +
      (keys.includes('affliction') ? '異常傷害強化持續扣血，不增加直接命中。' : '') +
      (keys.includes('defense') ? '防禦值的 ' + (k === 74 ? 45 : 60) + '% 另加到基礎值。' : '')
  return {
    keys,
    lines,
    weapon,
    avoid,
    why,
    direction: direction || '魔力上限',
    talent,
    element: affinities[e],
    raw: baseHit(k, st),
  }
}
export function recommendations(k: number, owned: number[]) {
  const list = maintained(k)
    ? [98, 102, 119, 134, 101, 4]
    : skills[k].source === '召喚物'
      ? [9, 37, 15, 92, 94]
      : skills[k].tags.includes('投射')
        ? [0, 1, 3, 9]
        : [9, 4, 5, 11, 8]
  return [...new Set([...owned, ...list, ...supports.map((_, i) => i)])].filter((s) => compatible(k, s))
}
export function swapSupport(b: Build, s: number, level = 1, quality = 0, replace = -1) {
  const supports = b.supports.filter((i) => i !== replace)
  if (!compatible(b.skill, s)) throw Error(why(b.skill, s))
  if (supports.some((i) => rootLink(i) === rootLink(s))) throw Error('同組同系輔助不能疊加，請改選替換。')
  if (trigger(s) && supports.some(trigger)) throw Error('一組只能有一個自動觸發，請先替換原觸發。')
  if (supports.length >= 5) throw Error('已達六孔，請選擇要替換的輔助。')
  if (holy(supportIds[s]) && supports.some((i) => holy(supportIds[i]))) throw Error('每件裝備只有一個聖孔。')
  return {
    ...b,
    supports: [...supports, s],
    ranks: { ...b.ranks, [s]: level },
    grades: { ...b.grades, [s]: quality },
  }
}
export type Setup = {
  raw: Build
  set: (Item | null)[]
  slot: number
  apply: (b: Build) => Build
  low: boolean
}
export function simulate(g: Inventory, ctx: Setup, candidate?: Item, place = -1, raw = ctx.raw): Sample {
  const set = ctx.set.slice()
  if (candidate) {
    if (!fitsPlace(set, candidate, place)) throw Error('武器與副手不相容')
    set[place] = candidate
  }
  const stats = previewStats(g.level, set, g.gift, g.talents, g.wishes)
  const weapon = ctx.slot === 8 ? set[8] : set[0]
  const linked = imbue(raw, weapon, set)
  return { build: ctx.apply(linked), stats, low: ctx.low }
}
export function options(g: Inventory, ctx: Setup) {
  return [...g.bag, ...(g.atCamp ? g.reserve : [])]
    .flatMap((item) =>
      item.slot < 0
        ? []
        : places.flatMap((name, i) =>
            fitsPlace(ctx.set, item, i) ? [{ item, i, name, level: needLevel(item) }] : [],
          ),
    )
    .sort((a, b) => Number(a.level > g.level) - Number(b.level > g.level))
}
