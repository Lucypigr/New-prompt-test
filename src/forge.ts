import { activeIndex, supportIndex } from './codex'
import { compatible } from './combat'
import { bases, legends, rules, rollAffix, validateSockets, flat, type Item, type Mod } from './items'
export const seals = [
  ['月砂', '淬鍊', '隨機調整所有可變詞綴的數值，可能降低。保留階級。'],
  ['赤銅', '升格', '普通升魔法，魔法升稀有。保留詞綴並補至 1 或 3 條。'],
  ['星針', '銘刻', '隨機新增一條合法詞綴。魔法上限 2，稀有上限 6。'],
  ['蝕鹽', '剝離', '永久移除一條隨機詞綴。稀有度不變。'],
  ['幽墨', '重鑄', '重抽相同數量的詞綴與階級，可能失去原組合。'],
  ['潮鑽', '鑽孔', '末端增加一個獨立通用孔。保留現有寶石及連線。'],
  ['金縷', '接續', '連接最左側可安全合併的兩組，不改變已鑲寶石。'],
] as const
export const socketLimit = (it: Item) =>
  Math.min(bases[it.slot]?.find((b) => b.name === it.base)?.cap ?? 0, 3 + Math.floor((it.level + 1) / 3))
function pool(it: Item) {
  return rules.filter(
    (r) =>
      r.slots.includes(it.slot) &&
      it.level >= r.min &&
      !it.affixes.some((f) => f.group === r.group) &&
      it.affixes.filter((f) => f.side === r.side).length < (it.rarity === 1 ? 1 : 3),
  )
}
function join(it: Item) {
  for (let i = 1; i < it.sockets.length; i++) {
    const a = it.sockets[i - 1].group,
      b = it.sockets[i].group
    if (a === b) continue
    const sockets = it.sockets.map((s) => ({ ...s, group: s.group === b ? a : s.group }))
    const merged = sockets.filter((s) => s.group === a)
    const skill = merged.map((s) => activeIndex(s.gem?.gem)).find((k) => k >= 0)
    if (
      skill !== undefined &&
      merged.some((s) => {
        const id = supportIndex(s.gem?.gem)
        return id >= 0 && !compatible(skill, id)
      })
    )
      continue
    if (!validateSockets({ ...it, sockets })) {
      const groups = [...new Set(sockets.map((s) => s.group))]
      return { index: i, sockets: sockets.map((s) => ({ ...s, group: groups.indexOf(s.group) })) }
    }
  }
}
export function forgeReason(it: Item, n: number) {
  if (!seals[n] || it.slot < 0 || !socketLimit(it) || it.legacy) return '此物品無法打造'
  if (it.locked) return '請先解除保護'
  if (n === 5) return it.sockets.length >= socketLimit(it) ? '已達此等級或底材的孔數上限' : ''
  if (n === 6) return join(it) ? '' : '無安全連線，請檢查主動、相容及重複輔助'
  if (n === 0) return it.affixes.some((a) => a.lo !== a.hi) ? '' : '沒有可變數值'
  if (it.legend !== undefined || it.relic || it.rarity === 3) return '傳奇與遺物僅能淬鍊、鑽孔及接續'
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
  else if (n === 0) {
    for (const a of next.affixes) {
      const scale = flat(a.key) && a.key !== 'regen' ? 1 : 1000
      const steps = Math.round((a.hi - a.lo) * scale)
      if (!steps) continue
      a.value =
        (Math.round(a.lo * scale) +
          ((Math.round((a.value - a.lo) * scale) + 1 + Math.floor(Math.random() * steps)) % (steps + 1))) /
        scale
    }
  } else {
    if (n === 3) next.affixes.splice(Math.floor(Math.random() * count), 1)
    if (n === 4) next.affixes = []
    if (n === 1) next.rarity++
    const target = n === 1 ? (next.rarity === 1 ? 1 : 3) : n === 2 ? count + 1 : n === 4 ? count : count - 1
    while (next.affixes.length < target) {
      const choices = pool(next)
      if (!choices.length) return
      let w = Math.random() * choices.reduce((v, r) => v + r.weight, 0)
      next.affixes.push(rollAffix(choices.find((r) => (w -= r.weight) < 0) ?? choices[0], it.level))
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
  ]
  if (JSON.stringify(next.affixes) === JSON.stringify(it.affixes) && next.rarity === it.rarity && n < 5) return
  return next
}
