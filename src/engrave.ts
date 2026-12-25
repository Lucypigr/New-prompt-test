import {
  rules,
  labels,
  bases,
  slots,
  profile,
  baseIndex,
  integer,
  pool,
  validateSockets,
  signed,
  type Item,
  type Mod,
} from './items'
import { infusions, formula, vialLabels, vialPool, validVial, type Bottle } from './brews'
import { first, type Inventory } from './inventory'
import { socketLimit, seals } from './forge'
import { activeIndex, supportIndex } from './codex'
import { compatible } from './combat'
import type { Tier } from './inscriptions'

export type Material = Item | Bottle
export const isGear = (v: Material): v is Item => 'slot' in v
// Older v2 saves can contain named starting frames with no starter flag or base modifier.
export const blankFrame = (v: Item) =>
  v.starter || v.legacy || !bases[v.slot]?.some((b) => (v.code ? b.code === v.code : b.name === v.base))
export function chapterFor(t: Tier) {
  return Math.min(4, Math.max(t.tier === 1 ? 4 : 1, 1 + Math.floor((t.min - 1) / 5)))
}
export const sourceFor = (t: Tier) =>
  '第 ' + chapterFor(t) + ' 章' + (t.tier === 1 ? ' · 試煉拓印 3 次或通關第四章' : '')
function category(key: string) {
  if (/^(strike|basic|edge|attackSpeed|close|impact|crit|shot)$/.test(key)) return '武技'
  if (/^(minion|minionCrit|spirit)$/.test(key)) return '召喚'
  if (/^(hp|mp|flow|gain|regen|leech)$/.test(key)) return '生命與能量'
  if (key === 'chillWard') return '抗性'
  if (/^(defense|armor|plateRate|evasion|evadeRate|shield|shieldRate|recharge|delayCut)$/.test(key))
    return '防禦'
  if (/^(speed|roll|haste|stride)$/.test(key)) return '迅捷'
  if (/^(affliction|fire|cold|shock|poison|ritual)$/.test(key)) return '元素異常'
  return '秘法'
}
export type Recipe = {
  id: string
  name: string
  group: string
  place: string
  chapter: number
  die: number
  count: number
  fee: number
  master?: boolean
  gear?: number
  flask?: number
  t?: Tier
  size?: number
  link?: number
  hole?: number
  type?: '主' | '通' | '輔'
  remove?: boolean
}
export const recipes: Recipe[] = []
for (const [prefix, list] of [
  ['g', rules],
  ['b', infusions],
] as const) {
  list.forEach((rule, i) => {
    const gear = prefix === 'g'
    const label = gear
      ? labels[rule.key as keyof typeof labels]
      : vialLabels[rule.key as keyof typeof vialLabels]
    const place =
      rule.slots.map((n) => (gear ? slots[n] : n ? '藍水' : '紅水')).join('／') +
      (rule.tag ? ' · ' + rule.tag : '')
    for (const t of rule.tiers) {
      const chapter = chapterFor(t)
      recipes.push({
        id: prefix + i + '-' + t.tier,
        name:
          rule.name +
          ' · ' +
          label +
          ('pair' in rule && rule.pair ? '＋' + labels[rule.pair] : '') +
          ' T' +
          t.tier,
        group: gear ? category(rule.key) : '藥水',
        place: rule.side + '綴 · ' + place,
        die: 2,
        count: t.tier === 1 ? 2 : 1,
        fee: chapter * 2,
        chapter,
        master: t.tier === 1,
        t,
        ...(gear ? { gear: i } : { flask: i }),
      })
    }
  })
}
recipes.push({
  id: 'remove',
  name: '退印 · 只移除工藝詞綴',
  remove: true,
  group: '退印',
  place: '裝備／藥水',
  chapter: 1,
  die: 3,
  count: 1,
  fee: 0,
})
for (let n = 1; n <= 6; n++) {
  const spec = {
    group: '孔洞',
    place: '非飾品 · 無聖孔',
    count: [0, 1, 1, 2, 4, 9, 20][n],
    fee: [0, 1, 2, 3, 6, 15, 36][n],
    chapter: [0, 1, 1, 1, 2, 3, 5][n],
  }
  recipes.push({ ...spec, id: 'size' + n, size: n, name: '定孔 · ' + n + ' 孔', die: 13 })
  if (n > 1)
    recipes.push({
      ...spec,
      count: [0, 1, 1, 2, 4, 10, 24][n],
      id: 'link' + n,
      link: n,
      name: '首 ' + n + ' 孔連線',
      die: 6,
    })
  for (const type of ['主', '輔', '通'] as const)
    recipes.push({
      ...spec,
      count: 1 + Number(n >= 5),
      fee: n,
      chapter: Math.max(1, n - 2),
      id: 'type' + n + type,
      hole: n - 1,
      type,
      name: '孔 ' + n + ' → ' + type,
      die: 15,
    })
}
const index = new Map(recipes.map((r) => [r.id, r]))
export function unlocked(g: Inventory, r: Recipe) {
  return g.depth >= r.chapter && (!r.master || g.rubbings >= 3 || g.depth >= 5)
}
export const unlockText = (r: Recipe) => (r.t ? sourceFor(r.t) : '第 ' + r.chapter + ' 章')
const midpoint = (t: Tier, scale = 1) =>
  Math.round((Math.round(t.lo * scale) + Math.round(t.hi * scale)) / 2) / scale
export function outcome(r: Recipe) {
  if (r.gear !== undefined) {
    const rule = rules[r.gear],
      v = midpoint(r.t!, integer(rule.key) ? 1 : 1000)
    return (
      labels[rule.key] +
      signed(rule.key, v) +
      (rule.pair ? '、' + labels[rule.pair] + signed(rule.pair, v) : '')
    )
  }
  if (r.flask !== undefined) return vialLabels[infusions[r.flask].key] + ' +' + midpoint(r.t!)
  if (r.link) return '前 ' + r.link + ' 孔同組，其餘獨立'
  if (r.size) return '保留前 ' + r.size + ' 孔，新孔為獨立通孔'
  return r.name
}
function prepare(v: Material, r: Recipe, removed: Item[]): Material | string {
  if (v.locked) return '物品受保護'
  if (isGear(v) && v.abyss !== undefined) return '侵蝕封存，不可再加工'
  if (isGear(v) && blankFrame(v)) return '初始、舊式與寶石不可刻印'
  if (v.rarity === 3 || (isGear(v) && (v.relic || v.legend !== undefined || v.seal)))
    return '傳奇請用高階工藝，遺物只可用原有通貨'
  if (r.t && v.level < r.t.min) return '物等需 ' + r.t.min
  if (isGear(v)) {
    if (r.flask !== undefined) return '需藥水'
    const next = { ...v, affixes: v.affixes.slice(), sockets: v.sockets.map((s) => ({ ...s })) }
    if (r.remove || r.gear !== undefined) {
      const old = v.affixes.find((a) => a.crafted)
      if (r.remove && !old) return '沒有工藝詞綴'
      next.affixes = v.affixes.filter((a) => !a.crafted)
      if (!r.remove) {
        const rule = rules[r.gear!],
          t = r.t!
        const base = profile(v.slot, baseIndex(v))
        if (!rule.slots.includes(v.slot) || (rule.tag && base.tag !== rule.tag)) return '部位或底材不符'
        if (!next.rarity) next.rarity = 1
        if (!pool(next, baseIndex(v)).includes(rule))
          return next.affixes.some((a) => a.group === rule.group) ? '與自然詞綴同組' : rule.side + '綴已滿'
        const { tier, lo, hi } = t
        next.affixes.push({
          key: rule.key,
          side: rule.side,
          group: rule.group,
          name: rule.name,
          tier,
          lo,
          hi,
          value: midpoint(t, integer(rule.key) ? 1 : 1000),
          crafted: true,
        })
      }
      const suffix = next.affixes.find((a) => a.side === '後')
      next.name =
        (next.affixes.find((a) => a.side === '前')?.name ?? '') + v.base + (suffix ? '・' + suffix.name : '')
      next.mods = [bases[v.slot][baseIndex(v)].mod, ...next.affixes.map((a) => [a.key, a.value] as Mod)]
    } else {
      const cap = socketLimit(v),
        s = next.sockets
      if (!cap) return '飾品沒有孔洞'
      if (s.some((a) => a.type === '聖')) return '含聖孔，普通孔藝不能改動'
      if (s.some((a) => a.gem?.locked)) return '孔內寶石受保護'
      if (r.size) {
        if (r.size > cap) return '此底材及物等最多 ' + cap + ' 孔'
        for (const a of s.splice(r.size)) if (a.gem) removed.push(a.gem)
        while (s.length < r.size) s.push({ type: '通', group: (s.at(-1)?.group ?? -1) + 1 })
      } else if (r.link) {
        if (s.length < r.link) return '孔數不足'
        const chain = s.slice(0, r.link)
        const skills = chain.map((a) => activeIndex(a.gem?.gem)).filter((n) => n >= 0)
        if (
          skills.length &&
          chain.some((a) => {
            const k = supportIndex(a.gem?.gem)
            return k >= 0 && !skills.some((n) => compatible(n, k))
          })
        )
          return '輔助與連線技能不符'
        s.forEach((a, j) => (a.group = Math.max(0, j - r.link! + 1)))
      } else {
        const a = s[r.hole!]
        if (!a) return '沒有這個孔'
        a.type = r.type!
        if (a.gem && validateSockets(next)) {
          removed.push(a.gem)
          delete a.gem
        }
      }
      const reason = validateSockets(next)
      if (reason) return reason
    }
    return next
  }
  if (r.gear !== undefined || (!r.remove && r.flask === undefined)) return '藥水無裝備孔或裝備詞綴'
  const next = { ...v, mods: v.mods.filter((m) => !m.crafted) }
  if (r.remove && next.mods.length === v.mods.length) return '沒有工藝詞綴'
  if (!r.remove) {
    const rule = infusions[r.flask!]
    if (!rule.slots.includes(v.kind)) return '藥水種類不符'
    if (!next.rarity) next.rarity = 1
    if (!vialPool(next).includes(rule)) return '同組衝突或' + rule.side + '綴已滿'
    next.mods.push({ key: rule.key, tier: r.t!.tier, value: midpoint(r.t!), crafted: true })
  }
  next.charges = Math.min(v.charges, formula(next).max)
  return validVial(next) ? next : '藥水詞綴不合法'
}
export const materials = (g: Inventory) =>
  [...g.equipped, ...g.bag].filter((o): o is Item => !!o && o.slot >= 0) as Material[]
function owned(g: Inventory, v: Material) {
  return isGear(v) ? g.equipped.includes(v) || g.bag.includes(v) : g.belt.includes(v) || g.satchel.includes(v)
}
export function quote(g: Inventory, v: Material, r: Recipe) {
  const removed: Item[] = []
  const copy = prepare(v, r, removed)
  const next = typeof copy === 'string' ? undefined : copy
  const die = r.t && !v.rarity ? 7 : r.die
  const fee = r.fee + (r.t && (isGear(v) ? v.affixes : v.mods).some((a) => a.crafted) ? 2 : 0)
  const price = seals[die][0] + ' ' + g.supplies[die] + '/' + r.count + ' · 餘燼 ' + g.funds + '/' + fee
  const bag = g.bag.slice()
  for (const stone of removed) {
    const pos = first(bag, stone)
    if (pos < 0) break
    bag.push({ ...stone, pos })
  }
  const problem =
    typeof copy === 'string'
      ? copy
      : JSON.stringify(v) === JSON.stringify(next)
        ? '已是相同結果'
        : bag.length !== g.bag.length + removed.length
          ? '背包空格不足'
          : ''
  const error =
    g.failed || g.readOnly
      ? '存檔異常'
      : !owned(g, v)
        ? '物品已移動'
        : problem ||
          (!unlocked(g, r) ? '尚未解鎖' : g.supplies[die] < r.count || g.funds < fee ? '通貨不足' : '')
  return { next, bag, removed, die, fee, price, problem, error }
}
// Bind confirmation to the exact item and current balances. Always recompute from the canonical recipe.
export function orderKey(g: Inventory, v: Material, id: string) {
  return JSON.stringify([id, v, g.supplies, g.funds, g.keys, g.bag.map((b) => [b.id, b.pos])])
}
export function engrave(g: Inventory, v: Material, id: string, key: string) {
  const r = index.get(id)
  if (!r || !g.atCamp || orderKey(g, v, id) !== key) return '物品或通貨已更新，請重新確認'
  const { next, bag, removed, die, fee, error } = quote(g, v, r)
  if (error || !next) return error || '無法打造'
  const before = { ...v },
    keys = g.keys,
    oldBag = g.bag
  const undo = g.charge(fee, 0, [[die, r.count]])
  g.bag = bag
  g.keys = keys.map((k) => (removed.some((o) => o.id === k) ? '' : k))
  Object.assign(v, next)
  try {
    g.verify()
    g.refresh()
    g.save()
    if (!g.failed) return ''
  } catch {}
  Object.assign(v, before)
  g.keys = keys
  g.bag = oldBag
  undo()
  g.refresh()
  return '寫入失敗，已退還通貨'
}
