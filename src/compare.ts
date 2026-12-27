import { previewStats, type Inventory } from './inventory'
import {
  artId,
  places,
  locationOf,
  single,
  fitsPlace,
  needLevel,
  resolve,
  labels,
  signed,
  flat,
  legends,
  imbue,
  linked,
  specialization,
  pairText,
  type Item,
  type Key,
} from './items'
import {
  type Build,
  type Stats,
  skills,
  supports,
  nextHand,
  skillSpeed,
  evadeChance,
  rechargeSpeed,
  rechargeDelay,
  autoOf,
  contactScale,
  directDamage,
} from './combat'
import { attackInfo } from './weapons'
import { readings, fmt } from './lens'
import { isActive } from './codex'
import { description } from './regalia'
import { realm } from './realms'
import { img } from './art'

type Owner = Inventory & { context?: () => { apply: (b: Build) => Build }; vitals?: () => { hp: number } }
const esc = (s: string) => s.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
export function targets(g: Inventory, it: Item) {
  return it.slot === 5 ? [5, 7] : single(it) && single(g.equipped[0]) ? [0, 8] : [it.slot]
}
// Both states use the same resolver as a committed inventory. No temporary equip or save.
export function trial(g: Owner, it: Item, preferred = -1) {
  const choices = targets(g, it)
  const place = choices.includes(preferred) ? preferred : locationOf(g.equipped, it)
  const old = g.equipped[place]
  const set = g.equipped.slice()
  const blocked = !fitsPlace(set, it, place)
  if (blocked) set[8] = null // hypothetical two-handed setup, still requires manual removal
  set[place] = it
  const before = g.stats
  const after = previewStats(g.level, set, g.gift, g.talents, g.wishes)
  after.souls = g.souls
  const apply = g.context?.().apply ?? ((b: Build) => b)
  const builds = (items: typeof set) => resolve(items, g.keys).map((b) => (b.skill < 0 ? b : apply(b)))
  return {
    place,
    choices,
    old,
    set,
    blocked,
    before,
    after,
    prev: builds(g.equipped),
    next: builds(set),
    apply,
  }
}
type Row = { name: string; a?: number; b?: number; unit: string; lower?: boolean }
function line({ name, a, b, unit, lower }: Row) {
  const d = a === undefined || b === undefined ? 0 : +(b - a).toFixed(3)
  const tone =
    a === undefined ? 'up' : b === undefined ? 'down' : !d ? 'same' : d > 0 !== !!lower ? 'up' : 'down'
  const text = (v?: number) => (v === undefined ? '—' : fmt(v) + unit)
  return (
    '<div class="metric ' +
    tone +
    '"><span>' +
    name +
    '</span><span>' +
    text(a) +
    '</span><span>' +
    text(b) +
    '</span><b>' +
    (a === undefined ? '新增' : b === undefined ? '失去' : !d ? '＝' : (d > 0 ? '+' : '') + fmt(d) + unit) +
    '</b></div>'
  )
}
const changed = (r: Row) => r.a === undefined || r.b === undefined || Math.abs(r.a - r.b) >= 0.0005
const links = (it: Item | null) =>
  it?.sockets.length
    ? it.sockets.map((s, i) => (i ? (s.group === it.sockets[i - 1].group ? '━' : ' ') : '') + s.type).join('')
    : '無孔'
const special = (it: Item | null) =>
  !it
    ? ''
    : [
        it.legend !== undefined ? legends[it.legend].desc : '',
        it.seal ? description(it) : '',
        it.relic ? realm(it.relic).trait : '',
      ]
        .filter(Boolean)
        .join(' · ')
function affixRows(old: Item | null, it: Item) {
  const collect = (item: Item | null) => {
    const entries = new Map<string, [string, string, number]>()
    if (!item) return entries
    for (const [i, [k, n]] of [...item.mods, ...specialization(item)].entries()) {
      const mod = item.affixes[i - 1]
      const tag = mod
        ? mod.name + ' T' + mod.tier
        : i === 0 && !item.legacy
          ? '固有'
          : i >= item.mods.length
            ? '專精'
            : ''
      let id = k as string
      while (entries.has(id)) id += '+'
      entries.set(id, [labels[k], (tag ? esc(tag) + ' ' : '') + signed(k, n) + (mod ? pairText(mod) : ''), n])
    }
    return entries
  }
  const a = collect(old),
    b = collect(it)
  const ids = Array.from(new Set([...a.keys(), ...b.keys()]))
  ids.sort((x, y) => Number(a.has(y) && b.has(y)) - Number(a.has(x) && b.has(x)))
  return ids
    .map((id) => {
      const left = a.get(id),
        right = b.get(id)
      const diff = (right?.[2] ?? 0) - (left?.[2] ?? 0)
      const tone = diff > 0 ? 'up' : diff < 0 ? 'down' : 'same'
      return `<div class="modPair ${tone}"><span>${(left ?? right)![0]}</span><span>${left?.[1] ?? '—'}</span><span>${right?.[1] ?? '—'}</span></div>`
    })
    .join('')
}
export function comparison(g: Owner, it: Item, preferred = -1, details = '') {
  const { place, choices, old, set, blocked, before, after, prev, next, apply } = trial(g, it, preferred)
  const warnings: string[] = [],
    primary: Row[] = [],
    other: Row[] = [],
    extra: string[] = []
  if (single(it) && !single(g.equipped[0])) warnings.push('副手須搭配單手主武器')
  if (blocked) warnings.push('須先卸下副手 · 已計入副手移除')
  if (g.level < needLevel(it)) warnings.push('尚需 Lv.' + needLevel(it))
  const hp = g.vitals?.().hp
  const sample = (build: Build, stats: Stats) =>
    readings({ build, stats, low: (hp ?? stats.hp) < stats.hp * 0.5 })
  const add = (name: string, a: number, b: number, unit = '', lower = false) =>
    other.push({ name, a, b, unit, lower })
  const removed = [old, ...(blocked ? [g.equipped[8]] : [])].filter((o): o is Item => !!o)
  const gems = (o: Item, items: typeof set) =>
    o.sockets.flatMap((s, i) =>
      s.gem && isActive(s.gem.gem)
        ? [{ ...apply(imbue(linked(o, i), o.slot === 0 ? o : items[0], items)), id: s.gem.id }]
        : [],
    )
  const names = (b: Build) => [skills[b.skill].name, ...b.supports.map((i) => supports[i].name)].join('・')
  for (const o of removed) {
    for (const b of gems(o, g.equipped)) {
      if (autoOf(b) !== undefined && !g.keys.includes(b.id))
        warnings.push('卸下觸發 · ' + skills[b.skill].name)
      extra.push('卸下 ' + names(b) + (b.source ? ' · ' + b.source : ''))
    }
  }
  for (const b of gems(it, set)) extra.push((g.keys.includes(b.id) ? '裝入 ' : '可配置 ') + names(b))
  for (const b of before.auras ?? [])
    if (!after.auras?.some((x) => x.skill === b.skill)) warnings.push('常駐失效 · ' + skills[b.skill].name)
  for (const b of after.auras ?? [])
    if (!before.auras?.some((x) => x.skill === b.skill)) extra.push('啟用常駐 ' + skills[b.skill].name)
  prev.forEach((b, i) => {
    const n = next[i],
      key = 'QER'[i] + ' '
    if (b.skill < 0 && n.skill < 0) return
    if (n.skill < 0) {
      const hit = sample(b, before)[0]
      warnings.unshift(key + skills[b.skill].name + ' 失效 · ' + hit.name + ' ' + fmt(hit.n) + hit.unit)
      return
    }
    const title = key + skills[n.skill].name
    const left = b.skill < 0 ? [] : sample(b, before),
      right = sample(n, after)
    if (b.skill >= 0) {
      const lost = b.supports.filter((id) => !n.supports.includes(id))
      if (lost.length) warnings.push(key + '失去 ' + lost.map((id) => supports[id].name).join('、'))
      if (names(b) !== names(n) || b.source !== n.source)
        extra.push(key + names(b) + ' → ' + names(n) + (n.source ? ' · ' + n.source : ''))
      if (before.cores?.includes('apex-ouro') || after.cores?.includes('apex-ouro')) {
        const hit = (v: Build, s: Stats) =>
          directDamage(v, s) * contactScale(s, v.skill, 45, skills[v.skill].source === '召喚物')
        add(key + '近距直擊', hit(b, before), hit(n, after))
      }
    }
    for (const label of new Set([...right, ...left].map((x) => x.name))) {
      const x = left.find((r) => r.name === label),
        y = right.find((r) => r.name === label),
        r = (y ?? x)!
      const first = r === right[0]
      const row = {
        name: first ? title + ' ' + label.replace('基準', '') : key + label,
        a: x?.n,
        b: y?.n,
        unit: r.unit.trim(),
        lower: r.lower,
      }
      if (first || changed(row)) (first ? primary : other).push(row)
    }
  })
  for (const o of removed)
    if (special(o) && !set.some((x) => special(x) === special(o)))
      warnings.push('卸下特殊效果 · ' + esc(o.name))
  const hand = (st: Stats, off = false) => attackInfo(nextHand(st, off))
  const a = hand(before),
    b = hand(after)
  const rate = (s: Stats) => (2 * skillSpeed(-1, s)) / (hand(s).interval + hand(s, true).interval)
  const essentials: Row[] = [
    { name: '普攻單擊', a: a.hit, b: b.hit, unit: '' },
    { name: '攻速／秒', a: rate(before), b: rate(after), unit: '' },
    ...(['crit', 'hp', 'defense', 'evasion', 'shield', 'mp', 'minion', 'command', 'minionCrit'] as Key[]).map(
      (k) => ({
        name: labels[k],
        a: before[k] * (flat(k) ? 1 : 100),
        b: after[k] * (flat(k) ? 1 : 100),
        unit: flat(k) ? '' : '%',
      }),
    ),
  ]
  if (before.off || after.off)
    essentials.unshift({
      name: '副手單擊',
      a: before.off ? hand(before, true).hit : undefined,
      b: after.off ? hand(after, true).hit : undefined,
      unit: '',
    })
  add('閃避率', evadeChance(before) * 100, evadeChance(after) * 100, '%')
  add('護盾恢復／秒', rechargeSpeed(before), rechargeSpeed(after))
  add('恢復延遲', rechargeDelay(before), rechargeDelay(after), '秒', true)
  const handInfo = (st: Stats, off: boolean) => {
    const x = hand(st, off)
    return (
      (off ? '副手 ' : '') +
      x.name +
      ' · ' +
      x.style +
      ' · 射程 ' +
      x.reach +
      ' · 回能 ' +
      x.gain +
      ' · ' +
      x.seconds +
      ' 秒'
    )
  }
  if (it.slot === 0)
    for (const off of [false, true])
      if (!off || before.off || after.off)
        extra.push(
          (off && !before.off ? '空' : handInfo(before, off)) +
            ' → ' +
            (off && !after.off ? '空' : handInfo(after, off)),
        )
  for (const k of Object.keys(labels) as Key[]) {
    if (essentials.some((r) => r.name === labels[k])) continue
    const scale = flat(k) ? 1 : 100
    add(labels[k], before[k] * scale, after[k] * scale, flat(k) ? '' : '%')
  }
  const rows = [
    ...primary.filter(changed),
    ...essentials.filter(changed),
    ...other.filter(changed),
    ...primary.filter((r) => !changed(r)),
    ...essentials.filter((r) => !changed(r)),
  ]
  const tab =
    choices.length === 1
      ? places[place]
      : choices
          .map(
            (p) =>
              '<button type="button" data-cmd="vs:' +
              p +
              '" data-vs="' +
              p +
              '" aria-pressed="' +
              (p === place) +
              '">' +
              places[p] +
              '</button>',
          )
          .join('')
  const traits = removed
    .map((o) => (special(o) ? '<div class="trait">' + esc(o.name) + ' · ' + special(o) + '</div>' : ''))
    .join('')
  const affixes = affixRows(old, it)
  const title = old ? img(artId(old), old) + esc(old.name) + ' · 物等 ' + old.level : '空欄'
  return (
    '<div class="versus" data-target="' +
    place +
    '"><div class="vsTarget">' +
    tab +
    '<span>' +
    title +
    '</span></div>' +
    '<div class="modPair legend"><span>裝備詞綴</span><span>原裝備</span><span>候選</span></div>' +
    (affixes || '<div class="vsNote">無裝備詞綴</div>') +
    (special(it) ? '<div class="trait">' + special(it) + '</div>' : '') +
    traits +
    (it.sockets.length || old?.sockets.length
      ? '<div class="vsSockets"><span>' +
        (old ? links(old) : '—') +
        '</span> → <span>' +
        links(it) +
        '</span></div>'
      : '') +
    (warnings.length ? '<div class="vsWarn">' + [...new Set(warnings)].join('　') + '</div>' : '') +
    '<div class="metric legend"><span>能力</span><span>目前</span><span>換裝後</span><b>增減</b></div>' +
    rows.slice(0, 6).map(line).join('') +
    '<details><summary>詞綴範圍與其他能力</summary>' +
    details +
    '<div class="metric legend"><span>其他能力</span><span>目前</span><span>換裝後</span><b>增減</b></div>' +
    rows.slice(6).map(line).join('') +
    extra.map((t) => '<div class="vsNote">' + t + '</div>').join('') +
    '</details></div>'
  )
}
