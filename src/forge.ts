import { source } from './deep'
import { pin, immutable } from './astral'
import { pact } from './regalia'
import { activeIndex, supportIndex } from './codex'
import { compatible } from './combat'
import {
  socketCap,
  historicalCap,
  socketRoll,
  bases,
  legends,
  baseIndex,
  pool as available,
  rollNext,
  validateSockets,
  integer,
  type Item,
  type Mod,
} from './items'
// Append-only wallet IDs. Index 1 keeps both original upgrade paths.
export const families = [
  [7, 8, 9, 1, 12],
  [2, 3, 0, 4, 10, 11],
  [5, 13, 6, 14, 15],
]
export function rollSeal(elite = false, random = Math.random) {
  const weights = elite
    ? [9, 4, 10, 6, 8, 12, 12, 2, 7, 6, 2, 8, 3, 5, 5, 7]
    : [10, 3, 10, 6, 8, 9, 9, 10, 3, 5, 6, 4, 4, 6, 6, 9]
  let n = random() * weights.reduce((a, b) => a + b)
  return weights.findIndex((w) => (n -= w) < 0)
}
export const seals = [
  ['調值石', '淬鍊', '隨機調整所有可變詞綴的數值，可能降低。保留階級。'],
  ['升格石', '升格', '普通升魔法，魔法升稀有。保留詞綴並補至 1 或 3 條。'],
  ['增詞石', '銘刻', '隨機新增一條合法詞綴。魔法上限 2，稀有上限 6。'],
  ['除詞石', '剝離', '永久移除一條隨機詞綴。稀有度不變。'],
  ['重鑄石', '重鑄', '重抽相同數量的詞綴與階級，可能失去原組合。'],
  ['開孔石', '鑽孔', '物等 6／12／20 開放 4／5／6 孔。末端增一通孔。保留現有寶石及連線。'],
  ['接孔石', '接續', '由左合併安全組，四／五／六連需 2／6／18 枚。'],
  ['魔化石', '魔化', '普通變魔法，隨機獲得 1–2 條詞綴。'],
  ['點金石', '點金', '普通變稀有，隨機獲得 3–6 條可用詞綴。'],
  ['升階石', '升階', '魔法變稀有，保留原詞綴並補至 3 條。'],
  ['魔洗石', '魔洗', '重抽魔法詞綴與數量，最多 1 前 1 後。'],
  ['稀洗石', '稀洗', '重抽稀有詞綴與數量，最多 3 前 3 後。'],
  ['淨化石', '淨化', '清除一般詞綴並還原普通，保留孔與寶石。'],
  ['洗孔石', '洗孔', '依普通掉落權重重抽不同孔數。移除的寶石退回暫存，解除相關快捷鍵。'],
  ['洗連石', '洗連', '重抽相鄰連線。衝突寶石退回暫存並解除相關快捷鍵。'],
  ['改孔石', '改孔', '隨機改變一孔的主、輔、通類型。衝突寶石退回暫存並解除相關快捷鍵。'],
  ['爐晶', '高階工藝', '工藝台 · 淬質、定向、合成或附魔。' + source],
  ['淵核', '深淵侵蝕', '工藝台 · 一次性封存，可能永久弱化。' + source],
] as const
const capacity = (it: Item) => bases[it.slot]?.find((b) => b.name === it.base)?.cap ?? 0
export const savedLimit = (it: Item) => historicalCap(capacity(it), it.level)
const currentLimit = (it: Item) => socketCap(capacity(it), it.level)
export const socketLimit = (it: Item) => Math.max(it.sockets.length, currentLimit(it))
export function forgeCost(it: Item, n: number) {
  const size = it.sockets.length
  if (n === 5) return [1, 1, 1, 2, 5, 12][size] ?? 1
  if (n === 6) {
    const result = join(it)
    if (!result) return 1
    const merged = result.sockets.filter((s) => s.group === result.sockets[result.index].group).length
    return [0, 1, 1, 1, 2, 6, 18][merged]
  }
  if (n === 13) return size >= 5 ? 2 : 1
  if (n === 14) return size >= 6 ? 3 : size >= 5 ? 2 : 1
  return 1
}
const pool = (it: Item) => available(it, baseIndex(it))
function join(it: Item) {
  for (let i = 1; i < it.sockets.length; i++) {
    const a = it.sockets[i - 1].group,
      b = it.sockets[i].group
    if (a === b) continue
    const sockets = it.sockets.map((s) => ({ ...s, group: s.group === b ? a : s.group }))
    const merged = sockets.filter((s) => s.group === a)
    const skill = merged.map((s) => activeIndex(s.gem?.gem)).filter((k) => k >= 0)
    if (
      skill.length &&
      merged.some((s) => {
        const id = supportIndex(s.gem?.gem)
        return id >= 0 && !skill.some((k) => compatible(k, id))
      })
    )
      continue
    const groups = [...new Set(sockets.map((s) => s.group))]
    const compact = sockets.map((s) => ({ ...s, group: groups.indexOf(s.group) }))
    if (!validateSockets({ ...it, sockets: compact })) return { index: i, sockets: compact }
  }
}
export function forgeReason(it: Item, n: number) {
  if (it.abyss !== undefined) return '侵蝕封存，不可再加工'
  if (n >= 16) return '請至營地工藝台選高階'
  if (!seals[n] || it.slot < 0 || !bases[it.slot]?.some((b) => b.name === it.base) || it.legacy || it.starter)
    return '此物品無法打造'
  if (it.sockets.some((s) => s.gem?.locked) && [13, 14, 15].includes(n)) return '寶石受保護'
  if (it.sockets.some((s) => s.type === '聖') && [13, 14, 15].includes(n)) return '聖孔受保護，可用接孔石'
  if (it.locked) return '請先解除保護'
  if ([5, 6, 13, 14, 15].includes(n) && !socketLimit(it)) return '飾品無孔，僅可打造詞綴'
  if (n === 13 && it.sockets.length > currentLimit(it)) return '舊制超額孔受保護，無法洗孔'
  if (n === 13) return socketLimit(it) > 1 ? '' : '孔數固定'
  if (n === 14) return it.sockets.length >= 2 ? '' : '至少需要兩孔'
  if (n === 15) return it.sockets.length ? '' : '請先開孔'
  if (n === 5) return it.sockets.length >= socketLimit(it) ? '已達此等級或底材的孔數上限' : ''
  if (n === 6) return join(it) ? '' : '無安全連線，請檢查主動、相容及重複輔助'
  if (it.sky === 'frozen' && (n === 12 || ([3, 4].includes(n) && it.affixes.length === 1)))
    return '永久凝固，沒有可移除的詞綴'
  if (n === 0) return it.affixes.some((a) => !pin(it, a) && a.lo !== a.hi) ? '' : '沒有可變數值'
  if (it.legend !== undefined || it.relic || it.rarity === 3) return '傳奇與遺物僅可調值與修改孔洞'
  if (n === 7 || n === 8) return it.rarity ? '僅適用普通裝備' : ''
  if (n === 9 || n === 10) return it.rarity !== 1 ? '僅適用魔法裝備' : ''
  if (n === 11) return it.rarity !== 2 ? '僅適用稀有裝備' : ''
  if (n === 12) return it.rarity ? '' : '已是普通裝備'
  if (n === 1) return it.rarity >= 2 ? '最高只能升至稀有' : ''
  if (!it.rarity) return '普通裝備須先升格'
  if (n === 2) return pool(it).length ? '' : '已達詞綴上限'
  return it.affixes.length ? '' : '沒有詞綴'
}
export function previewJoin(it: Item) {
  const i = join(it)?.index
  return i ? '第 ' + i + '、' + (i + 1) + ' 孔相連' : ''
}
export function craft(it: Item, n: number): Item | undefined {
  if (forgeReason(it, n)) return
  const next = { ...it, affixes: it.affixes.map((a) => ({ ...a })), sockets: it.sockets.slice() }
  const count = next.affixes.length
  if (n === 5) next.sockets.push({ type: '通', group: 1 + (it.sockets.at(-1)?.group ?? -1) })
  else if (n === 6) next.sockets = join(it)!.sockets
  else if (n >= 13) {
    const a = (next.sockets = it.sockets.map((s) => ({ ...s })))
    const pick = (n: number) => Math.floor(Math.random() * n)
    if (n === 13) {
      const cap = socketLimit(it),
        len = socketRoll(cap, 0, Math.random, a.length)
      a.splice(len)
      while (a.length < len) a.push({ group: (a.at(-1)?.group ?? -1) + 1, type: '通' })
    }
    if (n === 14) {
      const masks = 1 << (a.length - 1)
      let mask = 0
      for (let j = 1; j < a.length; j++) if (a[j].group !== a[j - 1].group) mask |= 1 << (j - 1)
      mask = (mask + 1 + pick(masks - 1)) % masks
      for (let j = 1; j < a.length; j++) a[j].group = a[j - 1].group + Number(!!(mask & (1 << (j - 1))))
    }
    if (n === 15) {
      const s = a[pick(a.length)]
      s.type = (['主', '輔', '通'] as const).filter((t) => t !== s.type)[pick(2)]
    }
    // Re-seat actives first, then only compatible, distinct supports.
    const stones = a.map((s) => s.gem)
    for (const s of a) delete s.gem
    for (const main of [true, false])
      stones.forEach((stone, j) => {
        if (!stone || activeIndex(stone.gem) >= 0 !== main) return
        const s = a[j],
          skill = a
            .filter((o) => o.group === s.group)
            .map((o) => activeIndex(o.gem?.gem))
            .filter((i) => i >= 0)
        if (!main && skill.length && !skill.some((k) => compatible(k, supportIndex(stone.gem)))) return
        s.gem = stone
        if (validateSockets(next)) delete s.gem
      })
  } else if (n === 0) {
    for (const a of next.affixes) {
      if (pin(next, a)) continue
      const scale = integer(a.key) ? 1 : 1000
      const steps = Math.round((a.hi - a.lo) * scale)
      if (!steps) continue
      a.value =
        (Math.round(a.lo * scale) +
          ((Math.round((a.value - a.lo) * scale) + 1 + Math.floor(Math.random() * steps)) % (steps + 1))) /
        scale
    }
  } else {
    const keep = immutable(next)
    if (n === 3) next.affixes.splice(keep.length + Math.floor(Math.random() * (count - keep.length)), 1)
    if ([4, 10, 11, 12].includes(n)) next.affixes = keep
    if (n === 7) next.rarity = 1
    if (n === 8 || n === 9) next.rarity = 2
    if (n === 12) next.rarity = 0
    if (n === 1) next.rarity++
    const target =
      n === 12
        ? 0
        : n === 7 || n === 10
          ? keep.length
            ? 2
            : 1 + Math.floor(Math.random() * 2)
          : n === 8 || n === 11
            ? 3 + Math.floor(Math.random() * 4)
            : n === 9
              ? 3
              : n === 1
                ? next.rarity === 1
                  ? 1
                  : 3
                : n === 2
                  ? count + 1
                  : n === 4
                    ? count
                    : count - 1
    while (next.affixes.length < target) {
      const choices = pool(next)
      if (!choices.length) {
        if ((n === 8 || n === 11 || n === 10 || n === 7) && next.affixes.length) break
        return
      }
      next.affixes.push(rollNext(next, choices))
    }
    const suffix = next.affixes.find((a) => a.side === '後')
    next.name =
      (next.affixes.find((a) => a.side === '前')?.name ?? '') + it.base + (suffix ? '・' + suffix.name : '')
  }
  const base = bases[it.slot].find((b) => b.name === it.base)!
  next.mods = [
    base.mod,
    ...next.affixes.map((a) => [a.key, a.value] as Mod),
    ...(it.legend === undefined ? [] : legends[it.legend].mods),
    ...(it.seal ? [pact(it)!.price] : []),
  ]
  if (
    JSON.stringify(next.affixes) === JSON.stringify(it.affixes) &&
    next.rarity === it.rarity &&
    (n < 5 || [7, 8, 9, 10, 11, 12].includes(n))
  )
    return
  return next
}
