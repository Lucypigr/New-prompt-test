import { pin } from './astral'
import { chants, depths, polish, soundFrame } from './deep'
import { seals } from './forge'
import {
  baseIndex,
  bases,
  eligible,
  integer,
  labels,
  modText,
  pairText,
  pool,
  rollAffix,
  signed,
  validAffix,
  weighted,
  type Item,
  type Affix,
  type Key,
  type Mod,
} from './items'
import type { Inventory } from './inventory'
import type { Rule } from './inscriptions'

export const schools: Record<string, Key[]> = {
  近戰: ['close', 'strike', 'attackSpeed', 'edge', 'basic', 'impact', 'duet'],
  元素: ['cold', 'shock', 'fire', 'magic'],
  召喚: ['minion', 'minionCrit', 'spirit', 'command'],
  護甲: ['defense', 'plateRate', 'armor'],
  閃避: ['evasion', 'evadeRate', 'roll'],
  護盾: ['shield', 'recharge', 'delayCut', 'shieldRate'],
  遠射: ['shot', 'projectiles', 'trap', 'area'],
  異常: ['poison', 'hex', 'ritual', 'affliction', 'fracture'],
  續航: ['hp', 'mp', 'regen', 'gain', 'flow', 'leech'],
  星蝕: [],
  極境: [],
}
export const paths = [
  ['淬質', '依部位累進，最高四段。獨立於寶石品質與詞綴。'],
  ['定向', '普通先變魔法，從所選類別按權重增添一詞。'],
  ['護側', '保留一側，重抽另一側的非凝固詞。維持條數，工藝可能消失。'],
  ['留印', '保留指定詞與凝固詞，重抽其餘詞。維持條數。'],
  ['精磨', '只提高所選詞的階內數值，補足剩餘差距的一半，向上取整至最小單位。'],
  ['躍階', '指定天然詞提升一階，重擲新階數值。受物等限制。'],
  ['合成', '消耗同部位的行囊副材，移入一條天然詞。普通主材變魔法。同組覆蓋，否則需要空位。'],
  ['附魔', '物等 8 起，選一種永久生效的附魔。再附魔會覆蓋原效果。'],
  ['侵蝕', '物等 12 起，永久封存。不能再淬質、附魔、刻印、合成或改孔。保留所有寶石與連線，可更換寶石。'],
] as const
export const risks = depths.map((d) => d.weight + '% ' + d.name + ' · ' + (modText(d.mods) || '無額外效果'))
type Plan = {
  id: string
  title: string
  note: string
  reason: string
  cost: [number, number][]
  fee: number
  make: () => Item
  donor?: Item
  options?: string[]
  fixed?: boolean
}
const text = (a: Affix) =>
  a.side + ' ' + a.name + ' T' + a.tier + ' ' + labels[a.key] + signed(a.key, a.value) + pairText(a)
const open = (v: Item) =>
  !soundFrame(v)
    ? '僅限當代掉落底材，初始、舊式及遺物除外'
    : v.abyss !== undefined
      ? '侵蝕已封存'
      : v.locked
        ? '請先解除保護'
        : ''
const safe = (v: Item) => !open(v) && v.rarity < 3 && !v.seal && v.legend === undefined
const trained = (a: Affix) => !a.crafted && !a.old
function reline(v: Item, affixes: Affix[]): Item {
  const suffix = affixes.find((a) => a.side === '後')
  return {
    ...v,
    rarity: v.rarity || 1,
    affixes,
    name: (affixes.find((a) => a.side === '前')?.name ?? '') + v.base + (suffix ? '・' + suffix.name : ''),
    mods: [v.mods[0], ...affixes.map((a) => [a.key, a.value] as Mod)],
  }
}
const list = (rs: Rule[], v: Item) =>
  rs.map((r) => {
    const ts = r.tiers.filter((t) => t.min <= v.level)
    return (
      r.side +
      ' ' +
      r.name +
      ' · ' +
      labels[r.key] +
      (r.pair ? '＋' + labels[r.pair] : '') +
      ' T' +
      ts[0].tier +
      '–' +
      ts.at(-1)!.tier +
      ' · 權重 ' +
      r.weight
    )
  })
export function plans(g: Inventory, v: Item, n: number) {
  const result: Plan[] = []
  if (!Number.isInteger(n) || !paths[n] || v.slot < 0) return result
  const add = (
    key: string,
    title: string,
    note: string,
    crystals: number,
    fee: number,
    make: Plan['make'],
    reason = '',
    extra: Partial<Plan> = {},
  ) => {
    result.push({
      id: n + '/' + key,
      title,
      note,
      cost: [[n === 8 ? 17 : 16, crystals]],
      fee,
      make,
      reason: open(v) || (n >= 1 && n <= 6 && !safe(v) ? '傳奇只可淬質、附魔或侵蝕' : '') || reason,
      ...extra,
    })
  }
  const lines = v.affixes,
    index = baseIndex(v)
  if (n === 0) {
    const q = (v.temper ?? 0) + 1
    add(
      'q',
      '淬質 ' + Math.min(q, 4) + ' / 4',
      '累計 ' + (v.slot >= 0 ? modText([polish(v, Math.min(q, 4))]) : ''),
      q,
      q * 2,
      () => ({ ...v, temper: q }),
      q > 4 ? '已達上限' : '',
      { fixed: true },
    )
  }
  if (n === 7)
    chants.forEach((c, j) =>
      add(
        'c' + j,
        c.name,
        modText(c.mods),
        3,
        6,
        () => ({ ...v, chant: j }),
        v.level < 8 ? '需要物等 8' : v.chant === j ? '已附此魔' : '',
        { fixed: true },
      ),
    )
  if (n === 8)
    add(
      'a',
      '深淵侵蝕',
      '一次機會 · 28% 弱化，30% 無收益',
      1,
      12,
      () => ({ ...v, abyss: depths.indexOf(weighted(depths)) }),
      v.level < 12 ? '需要物等 12' : '',
      { options: risks },
    )
  if (n === 1) {
    const rs = pool({ ...v, rarity: v.rarity || 1 }, index)
    for (const [school, keys] of Object.entries(schools)) {
      if (school === '極境' && !bases[v.slot][index].summit) continue
      const candidates = rs.filter((r) =>
        school === '極境'
          ? r.group.startsWith('summit-')
          : school === '星蝕'
            ? r.group === 'orbit'
            : keys.includes(r.key) || (!!r.pair && keys.includes(r.pair)),
      )
      add(
        school,
        school + ' · ' + candidates.length + ' 詞',
        candidates.map((o) => o.name).join('、') || '無合格詞',
        school === '極境' ? 4 : school === '星蝕' ? 5 : 2,
        4,
        () => reline(v, [...lines, rollAffix(weighted(candidates), v.level)]),
        !candidates.length ? '部位、物等、互斥群或槽位不符' : '',
        { options: list(candidates, v) },
      )
    }
  }
  function redraw(key: string, title: string, hold: (a: Affix) => boolean, side?: string) {
    const kept = lines.filter((a) => pin(v, a) || hold(a))
    const choices = (a: Affix[]) => pool({ ...v, affixes: a }, index).filter((r) => !side || r.side !== side)
    const rs = choices(kept)
    add(
      key,
      title,
      '保留 ' +
        (kept.map((a) => a.name).join('、') || '無') +
        ' · 重抽 ' +
        (lines.length - kept.length) +
        ' 條',
      3,
      5,
      () => {
        const a = kept.slice()
        while (a.length < lines.length) {
          const candidates = choices(a)
          if (!candidates.length) throw Error('空池')
          a.push(rollAffix(weighted(candidates), v.level))
        }
        return reline(v, a)
      },
      kept.length === lines.length || !rs.length ? '無可重抽詞綴' : '',
      { options: list(rs, v) },
    )
  }
  if (n === 2)
    for (const side of ['前', '後']) redraw(side, '保護' + side + '綴', (a) => a.side === side, side)
  if (n >= 3 && n <= 5)
    lines.forEach((a, j) => {
      if (n === 3) return redraw('p' + j, '留 ' + text(a), (o) => o === a)
      const replace = (b: Affix) =>
        reline(
          v,
          lines.map((o) => (o === a ? b : o)),
        )
      const reason = pin(v, a) ? '凝固不可改動' : ''
      if (n === 4) {
        const scale = integer(a.key) ? 1 : 1000
        const value = Math.ceil(Math.round((a.hi + a.value) * scale) / 2) / scale
        add(
          'm' + j,
          text(a),
          '升至 ' + signed(a.key, value),
          1,
          3,
          () => replace({ ...a, value }),
          reason || (value <= a.value ? '已達上限' : ''),
          { fixed: true },
        )
      } else {
        const r = eligible(v.slot, index, v.level, v.sky).find(
          (r) => r.name === a.name && r.group === a.group && r.key === a.key,
        )
        const t = r?.tiers.find((t) => t.tier === a.tier - 1)
        add(
          't' + j,
          text(a),
          t
            ? 'T' + t.tier + ' · ' + signed(a.key, t.lo) + ' ～ ' + signed(a.key, t.hi) + ' · 物等 ' + t.min
            : '無更高階',
          t?.tier === 1 ? 8 : 4,
          t?.tier === 1 ? 18 : 9,
          () => replace(rollAffix({ ...r!, tiers: [t!] }, v.level)),
          reason || (!trained(a) ? '僅限天然詞' : !t ? '已是最高階' : t.min > v.level ? '物等不足' : ''),
        )
      }
    })
  if (n === 6)
    for (const d of g.bag) {
      if (d === v || d.slot !== v.slot) continue
      d.affixes.forEach((a, j) => {
        const old = lines.find((o) => o.group === a.group)
        const rest = lines.filter((o) => o !== old)
        const ok = pool({ ...v, rarity: v.rarity || 1, affixes: rest }, index).some(
          (r) => r.name === a.name && r.group === a.group,
        )
        const reason = !safe(d)
          ? '副材受保護、特殊限制或為傳奇'
          : d.sockets.some((s) => s.gem)
            ? '請先卸下副材的寶石'
            : !trained(a) || pin(d, a)
              ? '不可轉移工藝或凝固詞'
              : old && pin(v, old)
                ? '主材凝固詞不可覆蓋'
                : !ok || !validAffix(v, a)
                  ? '主材物等、星系、部位或欄位不符'
                  : ''
        add(
          d.id + '/' + j,
          text(a),
          '耗盡 ' + d.name + ' · ' + (old ? '覆蓋 ' + text(old) : '新增一詞'),
          5,
          10,
          () => reline(v, [...rest, { ...a }]),
          reason,
          { donor: d, fixed: true },
        )
      })
    }
  return result
}
export function price(g: Inventory, r: Plan) {
  return [
    ...r.cost.map(([id, c]) => seals[id][0] + ' ' + g.supplies[id] + '/' + c),
    '餘燼 ' + g.funds + '/' + r.fee,
  ].join(' · ')
}
export function problem(g: Inventory, r: Plan) {
  return (
    r.reason ||
    (g.readOnly || g.failed
      ? '存檔異常'
      : !g.atCamp
        ? '請回營地'
        : g.funds < r.fee || r.cost.some(([id, c]) => !(g.supplies[id] >= c))
          ? '材料不足'
          : '')
  )
}
export const ticket = (g: Inventory, v: Item, id: string) =>
  JSON.stringify([id, v, g.supplies, g.funds, g.bag, g.equipped.map((i) => i?.id), g.keys])
export function fire(g: Inventory, v: Item, id: string, key: string) {
  if (![...g.bag, ...g.equipped].includes(v) || ticket(g, v, id) !== key)
    return '物品或通貨已更新，請重新確認'
  const r = plans(g, v, Number(id.split('/')[0])).find((o) => o.id === id)
  if (!r || problem(g, r)) return r ? problem(g, r) : '配方失效'
  const before = { ...v },
    bag = g.bag
  let next: Item
  try {
    next = r.make()
  } catch {
    return '無合格結果，未扣款'
  }
  if (JSON.stringify(next) === JSON.stringify(v)) return '結果相同，未扣款'
  if (r.donor) g.bag = bag.filter((d) => d !== r.donor)
  const undo = g.charge(r.fee, 0, r.cost)
  Object.assign(v, next)
  try {
    g.verify()
    g.refresh()
    g.save()
    if (!g.failed) return ''
  } catch {}
  delete v.temper
  delete v.chant
  delete v.abyss
  Object.assign(v, before)
  g.bag = bag
  undo()
  g.refresh()
  return '寫入失敗，物品與材料已還原'
}
