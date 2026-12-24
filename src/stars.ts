import type { Key } from './items'
export const traits = {
  basic: '普攻',
  spell: '技能傷害',
  close: '近戰',
  far: '遠程普攻',
  shot: '投射技能',
  spirit: '召喚與圖騰',
  rot: '異常傷害',
  impact: '玩家暴擊倍率',
  flow: '每秒回能',
  gain: '普攻回能',
  roll: '閃避冷卻縮減',
  curse: '詛咒增幅',
  arc: '射線與引導',
  field: '範圍技能',
  trap: '陷阱',
  stride: '位移技能',
  hex: '幽系',
  ritual: '持續標籤',
  breaker: '地裂',
  icebound: '冰緩增傷',
  charged: '感電增傷',
  bleed: '中毒或流血增傷',
  ash: '燃燒增傷',
  elite: '精英與首領',
  rush: '閃避後一秒增傷',
  focus: '靜止施放增傷',
  hunt: '距離超過90增傷',
  guard: '距離45內增傷',
}
export type Extra = keyof typeof traits
export type Bonus = Partial<Record<Key | Extra, number>>
export type Origin = {
  id: string
  name: string
  role: string
  color: string
  kit: number[]
  gems: number[][]
  base: Bonus
}
export const origins: Origin[] = [
  {
    id: 'bell',
    name: '沉鐘衛',
    role: '重裝錘擊 · 迎擊反攻',
    color: '#ffb962',
    kit: [4, 0, 0],
    gems: [
      [24, 4, 9],
      [3, 8, 7],
      [5, 5, 10],
    ],
    base: { hp: 12 },
  },
  {
    id: 'veil',
    name: '緋影',
    role: '匕首伏擊 · 施毒收割',
    color: '#ff8388',
    kit: [2, 1, 0],
    gems: [
      [23, 4, 9],
      [4, 0, 8],
      [10, 7, 4],
    ],
    base: { speed: 0.07, crit: 0.02 },
  },
  {
    id: 'pine',
    name: '霧獵手',
    role: '長弓游擊 · 陷阱控場',
    color: '#87e7ac',
    kit: [6, 0, 1],
    gems: [
      [16, 1, 7],
      [9, 4, 8],
      [26, 0, 9],
    ],
    base: { far: 0.09 },
  },
  {
    id: 'tide',
    name: '潮星使',
    role: '元素輪轉 · 冰雷連鎖',
    color: '#80dafa',
    kit: [1, 1, 1],
    gems: [
      [2, 2, 7],
      [1, 4, 8],
      [0, 0, 11],
    ],
    base: { flow: 2 },
  },
  {
    id: 'wake',
    name: '渡魂師',
    role: '幽魂圍獵 · 喪鐘詛咒',
    color: '#bc96ff',
    kit: [9, 0, 1],
    gems: [
      [6, 8, 9],
      [15, 4, 8],
      [28, 5, 7],
    ],
    base: { spirit: 0.09, mp: 6 },
  },
  {
    id: 'brand',
    name: '燭誓者',
    role: '長劍近身 · 聖火護體',
    color: '#ff9864',
    kit: [0, 1, 0],
    gems: [
      [10, 4, 7],
      [14, 8, 9],
      [7, 5, 2],
    ],
    base: { fire: 0.08, close: 0.04 },
  },
]
export type Star = {
  id: string
  name: string
  mod: Bonus
  rule?: string
  text?: string
  owner: number
  private: boolean
  gate: number
  x: number
  y: number
  links: string[]
  large: boolean
}
type Seed = [string, Bonus, string?, string?]
const routes: Seed[][][] = [
  [
    [
      ['回火', { regen: 0.4 }],
      ['磐石', { armor: 0.02 }],
      ['金鐘', { hp: 10, regen: 0.25 }],
      ['赤壘', { guard: 0.08 }],
      ['鑄骨', { hp: 14 }],
      ['熔爐誓約', { gain: 10 }, 'furnace', '普攻命中回能 +10，手動技能傷害 ×1.45'],
    ],
    [
      ['沉腕', { basic: 0.05 }],
      ['壓制', { close: 0.05 }],
      ['斷層', { breaker: 0.22 }],
      ['圓盾', { area: 0.05 }],
      ['重心', { focus: 0.08 }],
      ['山崩', { close: 0.1, area: 0.06 }],
    ],
    [
      ['銅釘', { hp: 7 }],
      ['緩息', { flow: 1 }],
      ['沸血', { leech: 0.004 }],
      ['鎚音', { field: 0.05 }],
      ['裂甲', { elite: 0.08 }],
      ['巨像', { hp: 16, armor: 0.025 }],
    ],
    [
      ['磨刃', { damage: 0.035 }],
      ['揮擊', { haste: 0.04 }],
      ['重環', { area: 0.08 }],
      ['地鳴', { breaker: 0.15 }],
      ['臨陣', { guard: 0.07 }],
      ['鑄星', { basic: 0.1, impact: 0.15 }],
    ],
    [
      ['衛城', { armor: 0.03 }],
      ['城垛', { regen: 1 }],
      ['銅牆', { speed: -0.14 }, 'wall', '每次閃避後一秒內承傷減半'],
    ],
    [
      ['攻城', { close: 0.08 }],
      ['破門', { basic: 0.09 }],
      ['震鐘', { haste: -0.16 }, 'bell', '普攻傷害 ×1.55，命中非首領使其定身 0.85 秒'],
    ],
  ],
  [
    [
      ['踏霧', { speed: 0.04 }],
      ['爪痕', { crit: 0.02 }],
      ['穿喉', { impact: 0.18 }],
      ['短打', { guard: 0.06 }],
      ['沉氣', { roll: 0.07 }],
      ['無面', { crit: -0.08 }, 'veil', '閃避後一秒內，玩家直接命中必定暴擊'],
    ],
    [
      ['蛇行', { poison: 0.07 }],
      ['染刃', { bleed: 0.08 }],
      ['青瘴', { rot: 0.16 }],
      ['苦藥', { hp: 9 }],
      ['螫針', { poison: 0.09 }],
      ['萃血', { bleed: 0.13, leech: 0.003 }],
    ],
    [
      ['掠光', { stride: 0.11 }],
      ['殘步', { roll: 0.06 }],
      ['斷後', { rush: 0.16 }],
      ['疾刺', { haste: 0.045 }],
      ['獵心', { crit: 0.024 }],
      ['雙牙', { basic: 0.07, crit: 0.03 }],
    ],
    [
      ['影舞', { close: 0.045 }],
      ['夜行', { speed: 0.05 }],
      ['飲露', { leech: 0.005 }],
      ['鳶尾', { stride: 0.15 }],
      ['血月', { impact: 0.12 }],
      ['刃雨', { shot: 0.1, close: 0.06 }],
    ],
    [
      ['綠火', { rot: 0.12 }],
      ['毒壺', { poison: 0.16 }],
      ['蝕骨', { basic: -0.25 }, 'venom', '普攻附毒三秒，疊毒上限由 140% 提至 200%'],
    ],
    [
      ['奪命', { rush: 0.12 }],
      ['翻刃', { roll: 0.12 }],
      ['夜梟', { hp: -24 }, 'owl', '本人暴擊縮短閃避冷卻 0.18 秒，兩次起步至少間隔 0.42 秒'],
    ],
  ],
  [
    [
      ['遠望', { hunt: 0.07 }],
      ['穩弦', { far: 0.06 }],
      ['鷹眼', { crit: 0.03 }],
      ['引風', { shot: 0.065 }],
      ['撥弦', { haste: 0.035 }],
      ['隔岸', { guard: -0.35 }, 'bank', '距離超過 90 的直接命中 ×1.4，使普通敵人定身 0.6 秒'],
    ],
    [
      ['蔓生', { trap: 0.12 }],
      ['拒馬', { cold: 0.08 }],
      ['雪窟', { icebound: 0.14 }],
      ['絆索', { area: 0.045 }],
      ['逆風', { gain: 2 }],
      ['巡林', { trap: 0.16, ritual: 0.06 }],
    ],
    [
      ['連羽', { basic: 0.04 }],
      ['遠足', { speed: 0.035 }],
      ['山風', { roll: 0.09 }],
      ['扁舟', { rush: 0.075 }],
      ['架弩', { far: 0.08 }],
      ['追星', { hunt: 0.12, crit: 0.015 }],
    ],
    [
      ['穿雲', { shot: 0.055 }],
      ['瞄星', { impact: 0.1 }],
      ['定弦', { focus: 0.11 }],
      ['收線', { mp: 8 }],
      ['秋露', { flow: 1.2 }],
      ['分岔', { projectiles: 1, shot: -0.09 }],
    ],
    [
      ['巡哨', { far: 0.07 }],
      ['獵隼', { hunt: 0.13 }],
      ['凜羽', { haste: -0.16 }, 'frost', '遠程普攻 ×1.5 並冰緩目標 1.4 秒'],
    ],
    [
      ['陷井', { trap: 0.16 }],
      ['冰棘', { cold: 0.11 }],
      ['捕風', { basic: -0.35 }, 'snare', '陷阱技能冷卻減半'],
    ],
  ],
  [
    [
      ['融雪', { cold: 0.07 }],
      ['霜面', { icebound: 0.07 }],
      ['晶壁', { armor: 0.03, cold: 0.04 }],
      ['冰眼', { mp: 10 }],
      ['潮聲', { flow: 1.35 }],
      ['零界', { fire: -0.45 }, 'zero', '冰霜技能 ×1.4，冰系直接命中額外感電 1.5 秒'],
    ],
    [
      ['雷緒', { shock: 0.08 }],
      ['引流', { flow: 1.1 }],
      ['怒潮', { charged: 0.12 }],
      ['風暴', { area: 0.055 }],
      ['電極', { shock: 0.09 }],
      ['雷海', { arc: 0.09, charged: 0.08 }],
    ],
    [
      ['焚書', { fire: 0.085 }],
      ['餘火', { ash: 0.08 }],
      ['赤晶', { fire: 0.11, mp: 5 }],
      ['耀斑', { field: 0.055 }],
      ['灰雪', { rot: 0.09 }],
      ['熾雨', { ash: 0.14, area: 0.04 }],
    ],
    [
      ['棱光', { arc: 0.085 }],
      ['觀星', { focus: 0.07 }],
      ['星盤', { spell: 0.075 }],
      ['潮池', { mp: 12 }],
      ['光井', { haste: 0.05 }],
      ['雙棱', { arc: 0.13, crit: 0.018 }],
    ],
    [
      ['電荷', { charged: 0.11 }],
      ['放電', { shock: 0.14 }],
      ['雷鏈', { mp: -30 }, 'storm', '每次技能首次直接命中已感電敵人回 8 能量'],
    ],
    [
      ['彗核', { flow: 2 }],
      ['虹吸', { arc: 0.16 }],
      ['冰鏡', { speed: -0.14 }, 'mirror', '射線與引導傷害 ×1.4，直接命中可冰緩 1.2 秒'],
    ],
  ],
  [
    [
      ['白骨', { spirit: 0.065 }],
      ['輓歌', { hex: 0.065 }],
      ['長明', { ritual: 0.105 }],
      ['送魂', { flow: 1.25 }],
      ['靈帷', { hp: 11 }],
      ['眾魂', { spell: -0.18 }, 'host', '召喚傷害 ×1.45，幽魂召喚上限增加一隻'],
    ],
    [
      ['黑書', { curse: 0.075 }],
      ['封緘', { hex: 0.075 }],
      ['悲鳴', { curse: 0.13 }],
      ['歸塵', { area: 0.06 }],
      ['魂芯', { mp: 11 }],
      ['墓園', { field: 0.065, hex: 0.085 }],
    ],
    [
      ['魂燈', { spirit: 0.075 }],
      ['骨盾', { armor: 0.018 }],
      ['永夜', { regen: 0.7 }],
      ['渡船', { ritual: 0.07 }],
      ['深河', { flow: 1.5 }],
      ['幽冥', { spirit: 0.14, mp: 7 }],
    ],
    [
      ['枯萎', { rot: 0.08 }],
      ['惡兆', { poison: 0.085 }],
      ['病土', { bleed: 0.1, rot: 0.05 }],
      ['斂骨', { guard: 0.075 }],
      ['血印', { leech: 0.003 }],
      ['死寂', { curse: 0.1, elite: 0.07 }],
    ],
    [
      ['役使', { spirit: 0.12 }],
      ['繫魂', { ritual: 0.12 }],
      ['共葬', { hp: -20 }, 'bond', '受擊時每隻在場幽魂額外減傷 9%（最多 54%）'],
    ],
    [
      ['長咒', { hex: 0.105 }],
      ['咒骸', { curse: 0.15 }],
      ['引渡', { flow: -4 }, 'ferry', '普攻使目標受詛咒四秒'],
    ],
  ],
  [
    [
      ['燈油', { fire: 0.075 }],
      ['烙鐵', { close: 0.055 }],
      ['薪火', { ash: 0.12 }],
      ['紅蓮', { area: 0.052 }],
      ['燭心', { regen: 0.5 }],
      ['點燈', { basic: -0.22 }, 'kindle', '普攻附帶雙倍灼燒'],
    ],
    [
      ['晨光', { spell: 0.04 }],
      ['銀輝', { focus: 0.085 }],
      ['戒律', { gain: 3 }],
      ['獻花', { ritual: 0.075 }],
      ['明鏡', { mp: 9 }],
      ['聖域', { field: 0.085, armor: 0.015 }],
    ],
    [
      ['踏焰', { stride: 0.12 }],
      ['進擊', { rush: 0.085 }],
      ['渡火', { roll: 0.08, speed: 0.02 }],
      ['光刃', { close: 0.065 }],
      ['聖裁', { elite: 0.075 }],
      ['逐日', { stride: 0.18, fire: 0.06 }],
    ],
    [
      ['祈願', { hp: 8 }],
      ['殉道', { regen: 0.45 }],
      ['織甲', { armor: 0.028 }],
      ['劍訣', { basic: 0.055 }],
      ['劍氣', { arc: 0.1 }],
      ['日蝕', { spell: 0.055, basic: 0.08 }],
    ],
    [
      ['持炬', { ash: 0.1 }],
      ['熾輪', { area: 0.1 }],
      ['餘燼心', { mp: -24 }, 'ember', '技能首次命中燃燒目標回復 5 生命'],
    ],
    [
      ['誓刃', { close: 0.085 }],
      ['誓火', { spell: 0.08 }],
      ['逆流', { gain: -4 }, 'reverse', '手動施技後一秒內普攻命中回復 8 生命，單次普攻限一次'],
    ],
  ],
]
// The first spur belongs to the starting class. The second is on the public ring.
const crowns: Seed[][] = [
  [
    ['鐵山墜', {}, 'anvil', '護甲率每 1% 使普攻與攻擊技能多 2.5% 傷害'],
    ['裂甲回音', {}, 'retort', '受傷後半徑 78 反擊，基準為生命上限 30% 加防禦值 40%，每 0.8 秒一次'],
  ],
  [
    ['隙間紅月', {}, 'riftblade', '瞬影突襲改為最多五人，瞬移與位移技能必暴擊'],
    ['百蟲宴', {}, 'plague', '燃燒與毒傷 ×3，毒殺時向 68 內敵人散播一半毒傷 2 秒'],
  ],
  [
    ['百步穿心', {}, 'horizon', '遠程普攻和自身投射技能在距離 90 外命中 ×2.25'],
    ['伏雷網', {}, 'fuse', '陷阱首次命中追加 76 半徑雷爆，造成基準 140% 傷害'],
  ],
  [
    ['深潮凝鏡', {}, 'prism', '射線與引導傷害 ×2.35'],
    ['逆轉星漏', {}, 'relay', '自動觸發技能傷害 ×1.8，自動技能與觸發冷卻 ×0.55'],
  ],
  [
    ['萬魂出海', {}, 'legion', '召喚傷害 ×1.65，每次多召一隻，上限 +2（最高 6）'],
    ['共鳴骨笛', {}, 'choir', '場上至少兩種幽魂時，召喚物直接命中 ×2.4'],
  ],
  [
    ['燃命契', {}, 'tithe', '非召喚技能傷害 ×1.65，所有技能一半能耗改付生命（向下取整）'],
    ['燎原聖痕', {}, 'pyre', '轉換後的火焰技能傷害 ×2.1，含灼燒來源'],
  ],
]
export const sacrifices: Record<string, string> = {
  furnace: '停止自然回能，含裝備與天賦的每秒回能',
  anvil: '移速 ×0.75，閃避冷卻 ×1.65',
  retort: '自然回血歸零，能量上限 ×0.7',
  riftblade: '生命上限 ×0.72；連斬須有安全落點',
  plague: '自身直接命中 ×0.55，散播不再傳染',
  horizon: '距離 90 以內該類命中 ×0.45，不作用於持續傷害',
  fuse: '非陷阱技能傷害 ×0.6，每次施放只追加一次',
  prism: '其他法術傷害 ×0.55',
  relay: '自然回能 ×0.4，仍須支付費用且不能自觸發',
  legion: '普攻和非召喚技能 ×0.45',
  choir: '生命上限 ×0.75，同兵種不疊加',
  tithe: '生命須大於總支付額，與耗血輔助相加',
  pyre: '護甲率 ×0.45，非火技能 ×0.75',
}
export const audience: Record<string, string> = {
  furnace: '普攻回能、手動技能',
  wall: '閃避、承傷',
  bell: '普攻、重擊',
  veil: '閃避後本人命中',
  venom: '普攻、毒素',
  owl: '本人暴擊',
  bank: '遠距命中',
  frost: '遠程普攻',
  snare: '陷阱',
  zero: '冰霜技能',
  storm: '感電目標',
  mirror: '射線、引導',
  host: '召喚物',
  bond: '在場幽魂',
  ferry: '普攻詛咒',
  kindle: '普攻、灼燒',
  ember: '燃燒目標',
  reverse: '施法接普攻',
  anvil: '普攻、攻擊',
  retort: '本人承傷',
  riftblade: '位移、瞬移',
  plague: '燃燒、毒素',
  horizon: '本人投射物',
  fuse: '陷阱',
  prism: '射線、引導',
  relay: '自動觸發輔助',
  legion: '召喚物',
  choir: '不同召喚兵種',
  tithe: '所有技能',
  pyre: '火焰技能',
}
export const stars = new Map<string, Star>()
function wire(a: string, b: string) {
  const l = stars.get(a)!,
    r = stars.get(b)!
  l.links.push(b)
  r.links.push(a)
}
origins.forEach((o, i) => {
  const add = (id: string, seed: Seed, r: number, deg: number, gate = 1, large = true) => {
    const [name, mod, rule, text] = seed,
      theta = ((60 * i + deg - 90) * Math.PI) / 180
    stars.set(id, {
      id,
      name,
      mod,
      rule,
      text,
      owner: i,
      private: gate > 1,
      gate,
      x: r * Math.cos(theta),
      y: r * Math.sin(theta),
      links: [],
      large,
    })
  }
  add(o.id, [o.name, o.base], 580, 0)
  routes[i].forEach((branch, b) => {
    let prev = o.id
    branch.forEach((seed, j) => {
      const id = o.id + '-' + b + '-' + j
      const inner = b < 4
      add(
        id,
        seed,
        inner ? 505 - 63 * j : 655 + j * 75,
        inner ? (b - 1.5) * (6 + j * 1.72) : (b === 4 ? -1 : 1) * (5 + j * 3),
        inner ? 1 : 3 + j * 2,
        j % 3 === 2,
      )
      wire(prev, id)
      prev = id
    })
  })
  crowns[i].forEach((seed, j) => {
    const id = o.id + '-c-' + j
    add(id, seed, j ? 430 : 662, j ? 23 : -17, j ? 1 : 5)
    wire(o.id + (j ? '-3-2' : '-4-0'), id)
  })
  for (let b = 0; b < 3; b++)
    for (const j of [1, 4]) wire(o.id + '-' + b + '-' + j, o.id + '-' + (b + 1) + '-' + j)
})
origins.forEach((o, i) => {
  const next = origins[(i + 1) % origins.length]
  for (const j of [2, 5]) wire(o.id + '-3-' + j, next.id + '-0-' + j)
})
export const points = (level: number) => Math.min(72, 2 + level - 1 + Math.floor(level / 5))
export function valid(origin: number, ids: string[], level: number) {
  if (origin === -1) return !ids.length
  const o = origins[origin]
  if (!o || ids.length > points(level) || new Set(ids).size !== ids.length || ids.includes(o.id)) return false
  const todo = new Set(ids),
    seen = new Set([o.id])
  for (const id of seen)
    for (const next of stars.get(id)!.links) {
      const s = stars.get(next)!
      if (
        todo.has(next) &&
        s.gate <= level &&
        (!s.private || origin === s.owner) &&
        !origins.some((o) => o.id === next)
      ) {
        seen.add(next)
        todo.delete(next)
      }
    }
  return !todo.size
}
export function effects(origin: number, ids: string[]) {
  const mod: Bonus = {},
    rules: string[] = []
  if (origins[origin])
    for (const id of [origins[origin].id, ...ids]) {
      const s = stars.get(id)!
      for (const k of Object.keys(s.mod) as (keyof Bonus)[]) mod[k] = (mod[k] ?? 0) + s.mod[k]!
      if (s.rule) rules.push(s.rule)
    }
  return { mod, rules }
}
export function route(origin: number, path: string[], target: string, level: number) {
  const root = origins[origin].id,
    paths = new Map<string, string[]>([root, ...path].map((k) => [k, []]))
  for (const [id, steps] of paths) {
    if (id === target) return steps
    for (const next of stars.get(id)!.links) {
      const s = stars.get(next)!
      if (!paths.has(next) && s.gate <= level && (!s.private || s.owner === origin) && next.includes('-'))
        paths.set(next, [...steps, next])
    }
  }
}
