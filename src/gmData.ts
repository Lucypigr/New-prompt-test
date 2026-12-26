import { first, type Inventory } from './inventory'
import {
  bases,
  eligible,
  gem,
  generate,
  legends,
  pool,
  profile,
  rollNext,
  socketCap,
  type Item,
  type Socket,
} from './items'
import { archive, byId } from './regalia'
import { seals } from './forge'
import { gemIds } from './codex'
import { signature, skies, type Sky } from './astral'
import { depths } from './deep'

// A local convenience lock only. No shared account or remote data is involved.
export async function unlockGM(input: string) {
  const encode = new TextEncoder()
  const key = await crypto.subtle.importKey('raw', encode.encode(input), 'PBKDF2', false, ['deriveBits'])
  const result = await crypto.subtle.deriveBits(
    {
      name: 'PBKDF2',
      hash: 'SHA-256',
      salt: encode.encode('e36063407768f729fcf5cd3eb33d976f3020'),
      iterations: 600000,
    },
    key,
    256,
  )
  return (
    Array.from(new Uint8Array(result), (v) => v.toString(16).padStart(2, '0')).join('') ===
    '53b369dee148793aaa4f472984b023cf1dc3cf286ed3e4f34d672147456b0059'
  )
}

export const frames = bases.flatMap((row, slot) =>
  row.filter((b) => !b.summit).map((base, index) => ({ slot, index, base, min: profile(slot, index).min })),
)
export type Frame = (typeof frames)[number]
export const uniques = [
  ...legends.map((l, legend) => ({
    name: l.name,
    legend,
    seal: undefined,
    frame:
      frames.find((f) => f.base.unique === legend) ??
      frames.find((f) => f.slot === 0 && f.base.unique === undefined)!,
  })),
  ...archive.map((s) => ({
    name: s.name,
    legend: undefined,
    seal: s.id,
    frame: frames.find((f) => f.slot === s.slot && f.base.code === s.base)!,
  })),
]
export type Spec = {
  level: number
  rarity: number
  roll: 'random' | 'high' | 'low'
  sky?: Sky
  abyss?: number
  sockets?: Socket[]
}
export function sample(frame: Frame, s: Spec, unique?: (typeof uniques)[number]) {
  const { slot, base, index, min } = frame
  if (!Number.isInteger(s.level) || s.level < min || s.level > 100) throw Error('物等範圍 ' + min + '–100')
  if (![0, 1, 2, 3].includes(s.rarity)) throw Error('稀有度無效')
  if (s.sky && !Object.hasOwn(skies, s.sky)) throw Error('星器無效')
  if (s.abyss !== undefined && (!depths[s.abyss] || s.level < 12)) throw Error('侵蝕需要物等 12')
  const it = generate(1, 0, slot, [], {
    level: s.level,
    base: base.name,
    code: base.code,
    rarity: unique ? 3 : s.rarity,
    seal: unique?.seal,
    sky: s.sky,
  })
  if (unique?.legend !== undefined) {
    it.legend = unique.legend
    it.name = unique.name + '・' + base.name
  }
  if (s.roll !== 'random') {
    const high = s.roll === 'high'
    const max = it.rarity === 2 ? 6 : it.rarity === 1 ? 2 : it.affixes.length
    while (it.affixes.length < max) {
      const choices = pool(it, index)
      if (!choices.length) break
      it.affixes.push(rollNext(it, choices))
    }
    for (const a of it.affixes) {
      const rule = eligible(slot, index, it.level, it.sky).find(
        (r) => r.name === a.name && r.side === a.side && r.group === a.group && r.key === a.key,
      )!
      const unlocked = rule.tiers.filter((t) => t.min <= it.level)
      const { tier, lo, hi } = unlocked[high ? unlocked.length - 1 : 0]
      Object.assign(a, { tier, lo, hi, value: high ? hi : lo })
    }
    if (it.sky === 'frozen') it.pin = signature(it.affixes[0])
  }
  it.mods = [
    base.mod,
    ...it.affixes.map<Item['mods'][number]>((a) => [a.key, a.value]),
    ...(it.legend !== undefined ? legends[it.legend].mods : []),
    ...(unique?.seal ? [byId.get(unique.seal)!.price] : []),
  ]
  if (s.sockets) {
    if (s.sockets.length > socketCap(base.cap, it.level)) throw Error('超出孔數上限')
    it.sockets = s.sockets.map(({ type, group }) => ({ type, group }))
  }
  if (s.abyss !== undefined) it.abyss = s.abyss
  return it
}
export function issuedGem(g: Inventory, id: number) {
  if (!g.grants.gemLevel || !gemIds.includes(id)) throw Error('請先建立寶石清單')
  return { ...gem(id), level: g.grants.gemLevel, quality: g.grants.quality }
}
export type Grant =
  | { currency: number }
  | { gemLevel: 1 | 25; quality: 0 | 20 }
  | { equipment: true }
  | { item: Item }
// Stage changes against the active slot and write once through the existing stale-tab guard.
export function grant(g: Inventory, request: Grant) {
  if (g.readOnly || g.failed) throw Error('存檔不可寫，請重新載入')
  const before = { embers: g.embers, pearls: g.pearls, wallet: g.wallet, grants: g.grants, bag: g.bag }
  try {
    if ('currency' in request) {
      const n = request.currency
      if (!Number.isSafeInteger(n) || n < 1 || n > 999999999) throw Error('請輸入 1–999999999 的整數')
      if ([g.embers, g.pearls, g.grants.stones, ...g.wallet].some((x) => x + n > 1e12))
        throw Error('超過累計上限')
      g.embers += n
      g.pearls += n
      g.wallet = seals.map((_, i) => g.wallet[i] + n)
      g.grants = { ...g.grants, stones: g.grants.stones + n }
    } else if ('item' in request) {
      const pos = first(g.bag, request.item)
      if (pos < 0) throw Error('背包空間不足，清單已保留')
      g.bag = [{ ...request.item, pos }, ...g.bag]
    } else if ('equipment' in request) g.grants = { ...g.grants, bases: true, legends: true }
    else g.grants = { ...g.grants, gemLevel: request.gemLevel, quality: request.quality }
    g.verify()
    g.save()
    if (g.failed) throw Error('儲存失敗，已撤銷發放。請重新載入')
  } catch (e) {
    Object.assign(g, before)
    throw e
  }
}
