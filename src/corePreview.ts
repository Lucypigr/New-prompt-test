import { audience, sacrifices, type Star } from './stars'
import { describe } from './starText'
import {
  skills,
  flowRate,
  summonCount,
  summonLimit,
  cycle,
  cost,
  bloodCost,
  contactScale,
  directDamage,
  critical,
  counterPower,
  ailmentScale,
  type Stats,
  type Build,
} from './combat'
import { attackInfo } from './weapons'
// Representative gem for a character without a matching socket yet.
const samples: Record<string, number[]> = {
  anvil: [24, 3],
  retort: [],
  plague: [4, 0],
  riftblade: [30, 10],
  horizon: [16, 4],
  fuse: [9, 20],
  relay: [2, 0],
  prism: [11, 29],
  legion: [6, 17],
  choir: [6, 17],
  tithe: [7, 0],
  pyre: [0, 10],
  furnace: [5],
  wall: [],
  bell: [],
  veil: [23],
  venom: [4],
  owl: [23],
  bank: [16],
  frost: [],
  snare: [9, 20],
  zero: [1, 9],
  storm: [2],
  mirror: [7, 11],
  host: [6, 17],
  bond: [6],
  ferry: [15],
  kindle: [0],
  ember: [0, 10],
  reverse: [10],
}
export function corePreview(s: Star, old: Stats, st: Stats, builds: Build[]) {
  const r = s.rule!,
    ids = samples[r],
    rows: string[] = []
  const diff = (name: string, get: (a: Stats) => number) => {
    const a = +get(old).toFixed(2),
      b = +get(st).toFixed(2)
    if (a !== b) rows.push(`<div>${name}　${a} → <b>${b}</b></div>`)
  }
  const on = (a: Stats) => a.rules?.includes(r)
  const probe: Build = { skill: ids[0] ?? -1, supports: r === 'relay' ? [42] : [] }
  if (r === 'anvil')
    diff(
      '閃避冷卻 秒',
      (a) => (a.gift === 4 ? 0.616 : 0.88) * (1 - Math.min(0.55, a.bonus?.roll ?? 0)) * (on(a) ? 1.65 : 1),
    )
  if (r === 'retort') diff('反擊基準', (a) => (on(a) ? counterPower(a) : 0))
  if (r === 'riftblade') diff('瞬影連斬上限', (a) => (on(a) ? 5 : 3))
  if (r === 'plague') diff('異常倍率', ailmentScale)
  if (r === 'fuse') diff('伏印雷爆', (a) => (on(a) ? directDamage(probe, a) * 1.4 : 0))
  if (r === 'bond' || r === 'wall')
    diff(r === 'wall' ? '閃避後承傷 %' : '三魂承傷 %', (a) => (on(a) ? (r === 'wall' ? 50 : 73) : 100))
  if (r === 'owl') diff('暴擊減冷卻 秒', (a) => (on(a) ? 0.18 : 0))
  if (r === 'veil') diff('閃避後暴率 %', (a) => (on(a) ? 100 : a.crit * 100))
  if (r === 'venom') diff('普攻毒上限 %', (a) => (on(a) ? 200 : 140))
  if (r === 'ferry') diff('普攻詛咒 秒', (a) => (on(a) ? 4 : 0))
  if (r === 'kindle') diff('普攻灼燒／秒', (a) => (on(a) ? attackInfo(a).hit * 0.38 * ailmentScale(a) : 0))
  if (['reverse', 'ember', 'storm'].includes(r))
    diff(r === 'storm' ? '條件回能' : '條件回血', (a) => (on(a) ? (r === 'ember' ? 5 : 8) : 0))
  if (r === 'legion' || r === 'host') {
    diff('每次召喚', (a) => summonCount([], a))
    diff('一般上限', (a) => summonLimit([], a))
  }
  if (ids.length) {
    const sample = skills[probe.skill],
      title = sample.name + (r === 'relay' ? '＋暴擊觸發' : '')
    const direct = (a: Stats, d: number) =>
      directDamage(probe, a) *
      contactScale(a, probe.skill, d, sample.source === '召喚物', undefined, r === 'choir')
    diff(title + (r === 'choir' ? '・雙兵種' : r === 'horizon' ? '・近' : '') + ' 單擊', (a) => direct(a, 45))
    if (r === 'horizon' || r === 'bank') diff('遠距單擊', (a) => direct(a, 120))
    diff('冷卻 秒', (a) => cycle(probe, a))
    diff('生命消耗', (a) => bloodCost(probe, a))
    diff('能量消耗', (a) => cost(probe, false, a))
    diff('暴擊率 %', (a) => critical(probe.skill, a) * 100)
  }
  diff('施速倍率', (a) => a.haste)
  diff('火焰增傷 %', (a) => a.fire * 100)
  diff('暴擊率（本人）%', (a) => a.crit * 100)
  diff('普攻基準', (a) => attackInfo(a).hit)
  diff('自然回能／秒', flowRate)
  diff('普攻回能', (a) => attackInfo(a).gain)
  diff('生命', (a) => a.hp)
  diff('能量', (a) => a.mp)
  diff('護甲 %', (a) => a.armor * 100)
  diff('移速 %', (a) => a.speed * 100)
  diff('回復／秒', (a) => a.regen)
  for (const b of builds) if (b.skill >= 0) diff(skills[b.skill].name + ' 基準', (a) => directDamage(b, a))
  const loss = sacrifices[r] || describe(s.mod)
  return `<div class="edict"><b>獲得</b> ${s.text}<br><em>犧牲／限制</em> ${loss}<br>作用對象　${audience[r]}<br>相容技能例　${ids.map((k) => skills[k].name).join('、') || '全技能通用，依條件生效'}<section>${rows.length ? '目前 → 預覽（含路徑）' + rows.join('') : '目前無法接通，請查看路徑限制'}</section></div>`
}
