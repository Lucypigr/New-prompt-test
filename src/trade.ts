import type { Inventory } from './inventory'
import { baseIndex, profile, type Item } from './items'
import { emptyBank, materials } from './warehouse'

// Integer appraisal points per unit, in the same append-only order as materials.
// Every exchange destroys at least one quarter of the input value, even after rounding.
export const worth = [
  10, 60, 120, 40, 100, 65, 60, 55, 70, 95, 30, 125, 85, 35, 75, 40, 45, 45, 45, 360, 1200,
]
export const maxBatch = 60
export const maxLots = 999999
export function gate(g: Inventory, id: number) {
  if (id === 2) return '改格石只由異境取得，僅能換出'
  if (id === 20 && Object.values(g.ledger).filter((b) => b.wins).length < 3) return '完成三座不同異境後開放'
  if (id === 19 && g.depth < 4) return '戰役第 4 層開放'
  if ((id === 1 || id === 11 || id === 14) && g.depth < 3) return '戰役第 3 層開放'
  if ([4, 5, 6, 9, 12].includes(id) && g.depth < 2) return '戰役第 2 層開放'
  return ''
}
export function rate(from: number, to: number) {
  if (
    from === to ||
    to === 2 ||
    ![from, to].every((i) => Number.isInteger(i) && i >= 0 && materials[i] && worth[i])
  )
    return
  // Buying a core burns half the appraised value on every inbound route.
  if (to === 20) return { give: Math.ceil((2 * worth[to]) / worth[from]), get: 1 }
  const give = Math.ceil((4 * worth[to]) / (3 * worth[from]))
  const get = Math.floor((3 * give * worth[from]) / (4 * worth[to]))
  return { give, get }
}
export function refusal(o: Item) {
  if (o.slot < 0 || o.gem !== undefined) return '不收寶石'
  if (o.locked) return '已鎖定'
  if (o.sockets.some((s) => s.gem)) return '請先卸下寶石'
  return ''
}
export function links(o: Item) {
  const groups = new Map<number, number>()
  for (const s of o.sockets) groups.set(s.group, (groups.get(s.group) || 0) + 1)
  return Math.max(0, ...groups.values())
}
export function precious(o: Item) {
  return !!(
    o.rarity === 3 ||
    o.abyss !== undefined ||
    o.sky ||
    o.legend !== undefined ||
    o.seal ||
    o.relic !== undefined ||
    o.temper ||
    o.chant !== undefined ||
    o.starter ||
    o.legacy ||
    o.inherited ||
    o.sockets.some((s) => s.type === '聖') ||
    o.sockets.length >= 5 ||
    o.affixes.some((a) => a.tier === 1 || a.crafted) ||
    (o.level >= 25 && o.affixes.length >= 5)
  )
}
export function valuation(o: Item) {
  const base = profile(o.slot, baseIndex(o)).min
  const tiers = o.affixes.reduce((n, a) => n + (a.tier === 1 ? 4 : a.tier === 2 ? 2 : 1), 0)
  const sockets = o.sockets.length + Math.max(0, links(o) - 1) * 2
  const special =
    (o.sky ? 6 : 0) + (o.abyss !== undefined ? 4 : 0) + (o.temper || 0) + (o.chant !== undefined ? 3 : 0)
  const points = Math.min(40, o.level) + Math.floor(base / 2) + tiers + sockets + special
  return [1, 1, 2, 4][o.rarity] + Math.floor(points / 36)
}
// One item can feed only one pattern. Prefer the rarer patterns first.
type Match = (o: Item) => boolean
export const patterns: { name: string; hint: string; reward: number; parts: Match[] }[] = [
  {
    name: '雙星餘火',
    hint: '兩件物等 12 以上的星器',
    reward: 19,
    parts: Array(2).fill((o: Item) => !!o.sky && o.level >= 12),
  },
  {
    name: '重續斷環',
    hint: '兩件各有至少四連的裝備',
    reward: 9,
    parts: Array(2).fill((o: Item) => links(o) >= 4),
  },
  {
    name: '生機與鐵',
    hint: '物等 12 以上，生命與護甲值詞綴各一件',
    reward: 1,
    parts: [
      (o) => o.level >= 12 && o.affixes.some((a) => a.key === 'hp'),
      (o) => o.level >= 12 && o.affixes.some((a) => a.key === 'defense'),
    ],
  },
  {
    name: '三色熔料',
    hint: '普通、魔法、稀有各一件',
    reward: 3,
    parts: [0, 1, 2].map((n) => (o) => o.rarity === n),
  },
  {
    name: '整軍',
    hint: '武器、頭盔、護甲、手套、鞋各一件',
    reward: 10,
    parts: [0, 1, 2, 3, 4].map((n) => (o) => o.slot === n),
  },
]
export function salvage(items: Item[]) {
  const gain = emptyBank(),
    used = new Set<Item>()
  for (const o of items) {
    gain[0] += valuation(o)
    if (o.rarity === 3) gain[14]++
    else if (o.abyss !== undefined) gain[3]++
  }
  const hits = patterns.map(({ parts, reward }) => {
    let times = 0
    while (true) {
      const group: Item[] = []
      for (const part of parts) {
        const candidates = items.filter((o) => !used.has(o) && !group.includes(o) && part(o))
        const found = candidates.find((o) => !parts.some((p) => p !== part && p(o))) ?? candidates[0]
        if (!found) break
        group.push(found)
      }
      if (group.length !== parts.length) break
      group.forEach((o) => used.add(o))
      gain[reward]++
      times++
    }
    return times
  })
  return { gain, hits }
}
type Request = { items: Item[]; bank: boolean } | { from: number; to: number; lots: number; bank: boolean }
export function quote(g: Inventory, req: Request) {
  if (g.failed || g.readOnly || !g.atCamp) throw Error('需要可寫入的村莊存檔')
  const items = 'items' in req ? req.items : []
  let gain = emptyBank(),
    hits: number[] = []
  let cost = 0,
    from = 0
  if ('items' in req) {
    if (!items.length || items.length > maxBatch || new Set(items.map((o) => o.id)).size !== items.length)
      throw Error('請選擇不同裝備，最多 60 件')
    const eligible = new Set([...g.bag, ...g.reserve])
    for (const o of items) {
      if (!eligible.has(o) || g.equipped.includes(o)) throw Error('已穿戴或物品已移動')
      if (refusal(o)) throw Error(refusal(o))
    }
    ;({ gain, hits } = salvage(items))
  } else {
    const r = rate(req.from, req.to)
    if (!r || !Number.isSafeInteger(req.lots) || req.lots < 1 || req.lots > maxLots)
      throw Error('請選不同通貨並輸入有效整數')
    const reason = gate(g, req.to)
    if (reason) throw Error(reason)
    from = req.from
    cost = r.give * req.lots
    if (cost > g.available(from)) throw Error('可用餘額不足')
    gain[req.to] = r.get * req.lots
  }
  if (gain.some((n, i) => !Number.isSafeInteger(g.available(i) + n))) throw Error('已達持有上限')
  const sensitive = items.filter(precious)
  const stamp = JSON.stringify([g.slot, g.trade, g.village, g.carried, g.bank, req, gain, hits])
  return { gain, hits, cost, from, sensitive, stamp }
}
export function execute(g: Inventory, req: Request, stamp: string, confirmed = false) {
  let order
  try {
    order = quote(g, req)
  } catch (e) {
    return (e as Error).message
  }
  if (order.stamp !== stamp) return '報價已變更，請重新確認'
  if ((order.sensitive.length || order.from === 2) && !confirmed) return '請先確認珍貴物品或改格石'
  const { gain, cost, from, hits } = order
  const before = {
    bag: g.bag,
    reserve: g.reserve,
    embers: g.embers,
    pearls: g.pearls,
    wallet: g.wallet,
    bank: g.bank,
    trade: g.trade,
  }
  try {
    const removed = new Set('items' in req ? req.items : [])
    if (removed.size) {
      g.bag = g.bag.filter((o) => !removed.has(o))
      g.reserve = g.reserve.filter((o) => !removed.has(o))
    }
    g.bank = g.bank.slice()
    g.wallet = g.wallet.slice()
    if (from === 2) g.bank[2] = Math.min(g.bank[2], g.stones - cost)
    else if (cost) g.charge(from === 0 ? cost : 0, from === 1 ? cost : 0, from >= 3 ? [[from - 3, cost]] : [])
    g.trade = {
      version: g.trade.version + 1,
      stones: g.trade.stones + (from === 2 ? cost : 0),
      discoveries: g.trade.discoveries | hits.reduce((a, n, i) => (n ? a | (1 << i) : a), 0),
    }
    if (req.bank) g.bank = g.bank.map((n, i) => n + gain[i])
    else {
      g.embers += gain[0]
      g.pearls += gain[1]
      g.wallet = g.wallet.map((n, i) => n + gain[3 + i])
    }
    g.verify()
    g.save()
    if (!g.failed) return ''
  } catch {}
  Object.assign(g, before)
  return '寫入失敗，物品及通貨已還原'
}
