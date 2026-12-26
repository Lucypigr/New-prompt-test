import { gate } from './dawn'
import { itinerant, seals } from './regalia'
import { marketLevels } from './mines'
import { profile, bases, generate, socketCap, gem, type Item } from './items'
import { rng } from './rifts'
import { gemIds } from './codex'
import type { Inventory } from './inventory'
export type Lot = { id: string; item: Item; cost: number; stage: number }
export function stock(g: Inventory) {
  const out: Lot[] = []
  for (let stage = 0; stage <= 3; stage++) {
    const level = marketLevels[stage]
    const rand = rng(71131 + g.village * 99991 + g.voyage * 8191 + g.slot * 71 + stage * 3037)
    const put = (slot: number, index: number, seal?: string) => {
      const base = bases[slot][index]
      const item = generate(1, 0, slot, [], {
        code: base.code,
        base: base.name,
        level,
        rarity: Math.min(stage, 2),
        random: rand,
        seal,
      })
      item.sockets = Array.from(
        { length: Math.min(socketCap(base.cap, level), [2, 3, 4, 4][stage]) },
        (_, i) => ({
          type: i === 0 ? '主' : '通',
          group: i < [2, 3, 3, 4][stage] ? 0 : 1,
        }),
      )
      const id = [g.voyage, stage, slot, seal ?? base.code ?? index].join('/')
      out.push({ item, cost: seal ? 42 : [2, 6, 16, 32][stage], stage, id })
    }
    bases[0].forEach((_, i) => {
      if (!bases[0][i].summit && profile(0, i).min <= level) put(0, i)
    })
    for (let j = 1; j < 7; j++) {
      const indices = bases[j]
        .map((_, i) => i)
        .filter((i) => !bases[j][i].summit && profile(j, i).min <= level)
      const start = Math.floor(rand() * indices.length)
      for (let i = 0; i <= stage; i++) put(j, indices[(start + i) % indices.length])
    }
    if (stage === 2)
      for (const mark of seals.filter((s) => s.zone < 0 && ['pilgrim', 'undertow'].includes(s.id))) {
        put(
          mark.slot,
          bases[mark.slot].findIndex((b) => b.code === mark.base),
          mark.id,
        )
      }
  }
  const offered = new Set<string>()
  for (const stage of [1, 2, 3]) {
    const pool = itinerant.filter(
      (s) =>
        !offered.has(s.id) &&
        profile(
          s.slot,
          bases[s.slot].findIndex((b) => b.code === s.base),
        ).min <= marketLevels[stage],
    )
    const mark = pool[(g.voyage + stage - 1 + g.slot * 7) % pool.length]
    offered.add(mark.id)
    const random = rng(90081 + g.voyage * 591 + stage * 31 + g.slot)
    const item = generate(1, 1, mark.slot, [], { level: marketLevels[stage], seal: mark.id, random })
    out.push({ id: g.voyage + '/oath/' + stage, item, stage, cost: 22 + stage * 9 })
  }
  // One deterministic specimen per late trade tier, no star-eclipse stock.
  for (const stage of [2, 3]) {
    const random = rng(431 + g.voyage * 8191 + g.village * 3037 + g.slot * 71 + stage)
    const item = generate(4, 1, Math.floor(random() * 7), [], {
      level: marketLevels[stage],
      rarity: 1,
      sky: stage === 2 ? 'frozen' : 'cast',
      random,
    })
    out.push({ id: g.voyage + '/astral/' + stage, item, stage, cost: stage === 2 ? 36 : 54 })
  }
  // Also cap independent oath and astral stock. Never sell a five-link.
  for (const { item, stage } of out) {
    item.sockets.splice([2, 3, 4, 4][stage])
    if (stage === 2 && item.sockets.length === 4 && item.sockets[3].group === 0) item.sockets[3].group = 1
  }
  return out
}
export function order(g: Inventory, id: string) {
  const lot = stock(g).find((l) => l.id === id)
  if (!lot || lot.stage > g.stage || g.sold.includes(id)) return '商品已售出或尚未解鎖'
  return g.purchase(lot.item, lot.cost, id)
}
export function makeGem(g: Inventory, id: number) {
  return gemIds.includes(id) && gate(id) <= g.stage ? g.purchase(gem(id), 3) : '未知寶石'
}
