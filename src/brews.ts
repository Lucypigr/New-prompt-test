import { row, type Rule } from './inscriptions'
import { uid, weighted } from './roll'
import type { Stats } from './combat'
export const vessels = [
  ['赤露瓶', '焰心壺', '血珀甕', '紅月聖杯'],
  ['藍露瓶', '潮汐壺', '夜泉甕', '靛星聖杯'],
]
export const minima = [1, 6, 13, 20]
export const wonders = [
  ['返魂血', '生命低於 35% 時立即回復全劑量，額外回復最大生命 12%。'],
  ['鋼膽', '四秒內受傷再減 28%。'],
  ['燎原', '飲用時震退身邊敵人並造成 40 點基礎火焰法術傷害。'],
  ['獵神誓', '四秒內攻速 +35%，命中吸血 +1.5 百分點。'],
  ['靛日', '四秒內法術傷害 +35%，施速 +12%。'],
  ['亡者乳香', '四秒內召喚物暴擊 +25 百分點，現有召喚延壽兩秒並立即備戰。'],
  ['折光沙', '立即縮短三個手動技能冷卻 1.2 秒並重置閃避。'],
  ['空海', '四秒內承傷的 30% 優先由能量吸收。'],
]
export const vialLabels = {
  amount: '額外回復',
  quick: '回復速度 %',
  instant: '立即比例 %',
  capacity: '最大充能',
  saving: '降低消耗',
  purge: '解冰緩及免疫秒',
  rush: '四秒移速 %',
  ward: '四秒受傷降低 %',
  spark: '四秒法術 %',
  bond: '四秒召喚 %',
}
type K = keyof typeof vialLabels
const both = [0, 1]
export const infusions: Rule<K>[] = [
  row('前', '甘醇', 'amount', 'amount', 20, both, [
    [1, 4, 8, 25],
    [6, 9, 13, 30],
    [12, 14, 18, 23],
    [18, 19, 25, 16],
    [25, 26, 33, 6],
  ]),
  row('前', '飛沫', 'quick', 'rate', 16, both, [
    [1, 12, 18, 40],
    [7, 19, 28, 30],
    [14, 29, 40, 20],
    [22, 41, 55, 10],
  ]),
  row('前', '急救', 'instant', 'rate', 13, both, [
    [1, 15, 24, 43],
    [9, 25, 36, 32],
    [16, 37, 49, 18],
    [24, 50, 66, 7],
  ]),
  row('前', '深腹', 'capacity', 'size', 14, both, [
    [1, 3, 5, 32],
    [6, 6, 8, 29],
    [13, 9, 12, 23],
    [19, 13, 16, 11],
    [25, 17, 20, 5],
  ]),
  row('後', '節流', 'saving', 'saving', 13, both, [
    [1, 1, 1, 50],
    [10, 2, 2, 35],
    [21, 3, 3, 15],
  ]),
  row('後', '破冰', 'purge', 'clean', 11, both, [
    [1, 1, 2, 45],
    [9, 3, 4, 37],
    [18, 5, 6, 18],
  ]),
  row('後', '逐風', 'rush', 'move', 17, both, [
    [1, 7, 10, 37],
    [8, 11, 15, 32],
    [15, 16, 21, 22],
    [22, 22, 28, 9],
  ]),
  row(
    '後',
    '石膚',
    'ward',
    'buff',
    14,
    [0],
    [
      [4, 5, 9, 42],
      [10, 10, 14, 32],
      [16, 15, 18, 18],
      [24, 19, 24, 8],
    ],
  ),
  row(
    '後',
    '心火',
    'spark',
    'buff',
    15,
    [1],
    [
      [4, 8, 12, 39],
      [9, 13, 18, 32],
      [15, 19, 24, 20],
      [23, 25, 32, 9],
    ],
  ),
  row(
    '後',
    '結契',
    'bond',
    'buff',
    13,
    [1],
    [
      [3, 11, 15, 38],
      [8, 16, 21, 33],
      [14, 22, 28, 20],
      [22, 29, 38, 9],
    ],
  ),
]
type Roll = { crafted?: true; key: K; tier: number; value: number }
export type Bottle = {
  id: string
  kind: number
  base: number
  level: number
  rarity: number
  legend?: number
  charges: number
  mods: Roll[]
  locked?: boolean
}
export const vialName = (b: Bottle) =>
  b.legend === undefined ? vessels[b.kind][b.base] : wonders[b.legend][0]
export const required = (b: Bottle) => [1, 2, 4, 5][b.base]
export function formula(b: Bottle) {
  const v = (k: K) => b.mods.find((m) => m.key === k)?.value ?? 0
  return {
    amount: (b.kind ? [34, 48, 63, 78] : [38, 60, 86, 115])[b.base] + v('amount'),
    seconds: (2.4 + b.base * 0.3) / (1 + v('quick') / 100),
    max: 30 + 6 * b.base + v('capacity'),
    cost: 10 + b.base - v('saving'),
    instant: v('instant') / 100,
    purge: v('purge'),
    rush: v('rush') / 100,
    ward: v('ward') / 100,
    spark: v('spark') / 100,
    bond: v('bond') / 100,
    legend: b.legend,
  }
}
export function vialPool(b: Bottle) {
  return infusions.filter(
    (r) =>
      r.min <= b.level &&
      r.slots.includes(b.kind) &&
      !b.mods.some((m) => infusions.find((a) => a.key === m.key)!.group === r.group) &&
      b.mods.filter((m) => infusions.find((a) => a.key === m.key)!.side === r.side).length <
        [0, 1, 3, 3][b.rarity],
  )
}
function fill(b: Bottle, count: number, rng: () => number) {
  while (b.mods.length < count) {
    const pool = vialPool(b)
    if (!pool.length) break
    const r = weighted(pool, rng),
      t = weighted(
        r.tiers.filter((t) => t.min <= b.level),
        rng,
      )
    b.mods.push({ key: r.key, tier: t.tier, value: t.lo + Math.floor(rng() * (1 + t.hi - t.lo)) })
  }
}
export function bottle(kind: number, level = 1, rarity = 0, legend?: number, rng = Math.random) {
  const b: Bottle = {
    id: uid(),
    kind,
    level,
    rarity,
    legend,
    base: minima.filter((m) => level >= m).length - 1,
    charges: 0,
    mods: [],
  }
  if (rarity)
    fill(b, rarity === 1 ? 1 + Math.floor(rng() * 2) : rarity === 2 ? 3 + Math.floor(rng() * 4) : 2, rng)
  return b
}
export function validVial(b: Bottle) {
  if (
    !b ||
    typeof b.id !== 'string' ||
    ![0, 1].includes(b.kind) ||
    ![0, 1, 2, 3].includes(b.rarity) ||
    !Number.isSafeInteger(b.level) ||
    b.level < 1 ||
    b.base !== minima.filter((x) => x <= b.level).length - 1 ||
    !Array.isArray(b.mods)
  )
    return false
  if (
    b.rarity === 3
      ? !Number.isInteger(b.legend) ||
        !wonders[b.legend!] ||
        Math.floor(b.legend! / 4) !== b.kind ||
        b.mods.length !== 2 ||
        b.level < 13
      : b.legend !== undefined
  )
    return false
  if (
    b.mods.filter((m) => m.crafted).length > 1 ||
    b.mods.some((m) => m.crafted !== undefined && (m.crafted !== true || b.rarity === 3))
  )
    return false
  const test = { ...b, mods: [] as Roll[] }
  for (const m of b.mods) {
    const t = vialPool(test)
      .find((r) => r.key === m.key)
      ?.tiers.find((t) => t.tier === m.tier && t.min <= b.level)
    if (!t || !Number.isInteger(m.value) || m.value < t.lo || m.value > t.hi) return false
    test.mods.push(m)
  }
  return Number.isInteger(b.charges) && b.charges >= 0 && b.charges <= formula(b).max
}
export function vialCraft(b: Bottle, n: number, rng = Math.random) {
  if (b.locked || (b.rarity === 3 && n !== 0) || !validVial(b)) return
  const next = { ...b, mods: b.mods.map((m) => ({ ...m })) },
    len = b.mods.length
  if (n === 0) {
    for (const m of next.mods) {
      const t = infusions.find((r) => r.key === m.key)!.tiers.find((t) => t.tier === m.tier)!
      if (t.hi > t.lo)
        m.value = t.lo + ((m.value - t.lo + 1 + Math.floor(rng() * (t.hi - t.lo))) % (t.hi - t.lo + 1))
    }
  } else if (n === 3 && len) next.mods.splice(Math.floor(rng() * len), 1)
  else if (n === 12 && b.rarity) {
    next.rarity = 0
    next.mods = []
  } else if (n === 2 && vialPool(b).length) fill(next, len + 1, rng)
  else if (n === 4 && len) {
    next.mods = []
    fill(next, len, rng)
  } else if ((n === 1 && b.rarity < 2) || (n === 9 && b.rarity === 1)) {
    next.rarity++
    fill(next, next.rarity === 1 ? 1 : 3, rng)
  } else if (
    ((n === 7 || n === 8) && !b.rarity) ||
    (n === 10 && b.rarity === 1) ||
    (n === 11 && b.rarity === 2)
  ) {
    next.rarity = n === 7 || n === 10 ? 1 : 2
    next.mods = []
    fill(next, next.rarity === 1 ? 1 + Math.floor(rng() * 2) : 3 + Math.floor(rng() * 4), rng)
  } else return
  next.charges = Math.min(next.charges, formula(next).max)
  if (JSON.stringify(b) !== JSON.stringify(next) && validVial(next)) return next
}
type Dose = ReturnType<typeof formula> & { left: number; buff: number; rate: number }
export class Doses {
  list = new Map<number, Dose>()
  clear() {
    this.list.clear()
  }
  reason(b: Bottle, h: { hp: number; mp: number }, st: Stats, contract: number) {
    if (h.hp <= 0) return '已陣亡'
    if (!b.kind && contract === 1) return '禁療中'
    if (this.list.has(b.kind)) return '藥效中'
    if (b.charges < formula(b).cost) return '充能不足'
    if (b.kind ? h.mp >= st.mp - 0.001 : h.hp >= st.hp - 0.001) return b.kind ? '能量已滿' : '生命已滿'
    return ''
  }
  drink(b: Bottle, h: { hp: number; mp: number; slow: number }, st: Stats, contract: number) {
    const reason = this.reason(b, h, st, contract)
    if (reason) return reason
    const f = formula(b),
      key = b.kind ? 'mp' : 'hp',
      rescue = f.legend === 0 && h.hp < st.hp * 0.35
    const now = f.amount * (rescue ? 1 : f.instant)
    b.charges -= f.cost
    h[key] = Math.min(st[key], h[key] + now + (rescue ? st.hp * 0.12 : 0))
    if (f.purge) h.slow = 0
    this.list.set(b.kind, {
      ...f,
      left: f.seconds,
      buff: Math.max(
        f.seconds,
        f.purge,
        f.ward || f.rush || f.bond || f.spark || [1, 3, 4, 5, 7].includes(f.legend ?? -1) ? 4 : 0,
      ),
      rate: (f.amount - now) / f.seconds,
    })
    return ''
  }
  tick(dt: number, h: { hp: number; mp: number; slow: number }, st: Stats, contract: number) {
    if (!this.list.size) return st
    if (h.hp <= 0) {
      this.clear()
      return st
    }
    const a = { ...st }
    for (const [i, d] of this.list) {
      const k = i ? 'mp' : 'hp'
      if (i || contract !== 1) h[k] = Math.min(st[k], h[k] + d.rate * Math.min(dt, Math.max(0, d.left)))
      if (d.purge > 0) h.slow = 0
      d.purge -= dt
      if (d.seconds - d.left < 4) {
        a.speed += d.rush
        a.magic += d.spark
        a.minion += d.bond
        if (d.legend === 3) {
          a.attackSpeed += 0.35
          a.leech = Math.min(0.035, a.leech + 0.015)
        }
        if (d.legend === 4) {
          a.magic += 0.35
          a.haste += 0.12
        }
        if (d.legend === 5) a.minionCrit = Math.min(0.65, a.minionCrit + 0.25)
      }
      d.left -= dt
      d.buff -= dt
      if (d.buff <= 0) this.list.delete(i)
    }
    return a
  }
}
