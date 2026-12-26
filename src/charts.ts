import { regions } from './rifts'

export const capacity = 60,
  vaultLimit = 120,
  summit = 20
export const qualities = ['普通', '魔法', '稀有', '傳奇']
export const inks = [
  ['裂潮', '環境陷阱間隔縮短 30%', 18],
  ['夜巡', '每波增加一名精英', 22],
  ['空井', '清場與波次回復減半', 16],
  ['長夜', '開王座前須淨化全部支路', 24],
  ['尖牙', '每波增加 4 名敵人', 16],
  ['鐵幕', '首領生命再增 45%', 18],
  ['回聲', '入口與前庭各多一波', 22],
  ['隨葬', '首領帶兩名精英近衛', 24],
  ['逆流', '陷阱交替施放另一境的攻勢', 14],
  ['斷願', '入口無賜福', 20],
] as const
// Named expeditions combine existing biomes and mechanics. Persist indices in append-only order.
export const legends = [
  { name: '熔鐘十二響', zone: 9, mods: [0, 6, 7], desc: '熔爐逆鳴，每次環境陷阱都追加鏡像落點。' },
  { name: '無主的冠冕', zone: 1, mods: [1, 5, 9], desc: '王座衛隊分列兩翼，追加四名精英。' },
  { name: '百齒歸巢', zone: 0, mods: [3, 4, 8], desc: '四個支路固定為獵團，覆蓋秘庫天賦。' },
  {
    name: '鑄日會 · 封爐之戰',
    zone: 78,
    mods: [0, 4, 7, 6],
    desc: '焚城機神啟動連爆爐心，必掉「熾爐背誓」。',
  },
  {
    name: '遺星庭 · 無時審判',
    zone: 99,
    mods: [1, 8, 2, 9],
    desc: '星葬君主在身側投下逆行星環，必掉「暮星回聲」。',
  },
]
export type Chart = {
  id: number
  zone: number
  tier: number
  mods: number[]
  legend: number
  stored?: boolean
  locked: boolean
}
export type Atlas = {
  next: number
  charts: Chart[]
  best: number[]
  nodes: number[]
  crowns: number[]
  drought?: number[]
  trail: number[]
  clears: number
}
export function freshAtlas(): Atlas {
  return {
    next: 2,
    charts: [{ id: 1, zone: 0, tier: 1, mods: [], legend: -1, locked: false }],
    best: regions.map(() => 0),
    nodes: [],
    crowns: [],
    trail: [0, 0],
    clears: 0,
  }
}
export const quality = (c: Chart) => (c.legend >= 0 ? 3 : c.mods.length >= 3 ? 2 : c.mods.length ? 1 : 0)
export const title = (c: Chart) => legends[c.legend]?.name ?? regions[c.zone].name
export const highest = (a: Atlas) => Math.max(...a.best)
export const unlockedTier = (a: Atlas) => Math.min(summit, 1 + highest(a))
export const discovered = (a: Atlas) => a.best.filter(Boolean).length
export const points = (a: Atlas) => Math.min(25, highest(a) + Math.ceil(discovered(a) / 3) + a.crowns.length)
export const paths = [
  [
    '引航',
    '餘圖機率 +12%',
    '續圖有 35% 優先未踏足區域',
    '魔法以上地圖機率 +15%',
    '餘圖提升至續圖階級',
    '每次必定另得原地續圖，取代隨機餘圖',
  ],
  [
    '鑄印',
    '完成地圖多 2 餘燼',
    '重洗少花 1 餘燼',
    '完成多一枚工藝通貨',
    '完成多 1 珠砂',
    '稀有以上再得一枚重鑄石',
  ],
  [
    '獵旗',
    '入口追加精英，裝備加掉 +12%',
    '狩獵房清場多 1 餘燼',
    '經驗 +15%',
    '精英額外主題寶石 +5%',
    '各波增加 3 人，首領額外一組裝備與寶石',
  ],
  [
    '秘庫',
    '支路有 12% 轉為寶庫',
    '寶庫清場多 2 餘燼',
    '額外裝備機率 +15%',
    '稀有地圖機率 +8%',
    '第一間支路固定寶庫，失去入口賜福',
  ],
  [
    '燈塔',
    '陷阱間隔 +12%',
    '清場多回復 8 生命',
    '首領生命倍率減 10%',
    '前庭多回復 25 魔力',
    '首領近衛少兩名，額外裝備機率 −10%',
  ],
  [
    '遺王',
    '傳奇地圖機率 +3%',
    '首領戰後多 3 餘燼',
    '精英額外主題寶石 +4%',
    '傳奇地圖再得 2 珠砂',
    '傳奇地圖再加兩名近衛，額外兩組裝備與寶石',
  ],
]
export const held = (a: Atlas) => a.charts.reduce((n, c) => n + Number(!c?.stored), 0)
export function validAtlas(a: Atlas) {
  const integer = (x: number, lo: number, hi: number) => Number.isSafeInteger(x) && x >= lo && x <= hi
  const ids = (v: number[], max: number) =>
    Array.isArray(v) &&
    v.length <= max &&
    new Set(v).size === v.length &&
    v.every((x) => integer(x, 0, max - 1))
  return (
    !!a &&
    integer(a.next, 2, 1e9) &&
    integer(a.clears, 0, 1e9) &&
    Array.isArray(a.best) &&
    a.best.length === regions.length &&
    a.best.every((x) => integer(x, 0, summit)) &&
    (a.drought === undefined ||
      (Array.isArray(a.drought) &&
        a.drought.length === 7 &&
        a.drought.every((v, i) => integer(v, 0, Math.min(a.clears, [2, 5].includes(i) ? 39 : 15))))) &&
    Array.isArray(a.trail) &&
    a.trail.length === 2 &&
    a.trail.every((x, i) => integer(x, 0, Math.min(a.clears, 3 + i))) &&
    a.next > a.clears &&
    a.clears >= Math.max(discovered(a), highest(a)) &&
    ids(a.crowns, legends.length) &&
    a.crowns.every((i) => a.best[legends[i].zone] > 0) &&
    ids(a.nodes, paths.length * 5) &&
    a.nodes.length <= points(a) &&
    a.nodes.every((i) => i % 5 === 0 || a.nodes.includes(i - 1)) &&
    Array.isArray(a.charts) &&
    a.charts.length <= capacity + vaultLimit &&
    held(a) <= capacity &&
    a.charts.length - held(a) <= vaultLimit &&
    a.charts.every(
      (c) =>
        c &&
        integer(c.id, 1, a.next - 1) &&
        integer(c.zone, 0, regions.length - 1) &&
        integer(c.tier, 1, unlockedTier(a)) &&
        typeof c.locked === 'boolean' &&
        (c.stored === undefined || typeof c.stored === 'boolean') &&
        integer(c.legend, -1, legends.length - 1) &&
        ids(c.mods, inks.length) &&
        c.mods.length <= 4 &&
        (c.legend < 0 ||
          (c.zone === legends[c.legend].zone && c.mods.join() === legends[c.legend].mods.join())),
    ) &&
    new Set(a.charts.map((c) => c.id)).size === a.charts.length
  )
}
export const drawMods = (n: number, random = Math.random, prev: number[] = []) => {
  const pool = inks.map((_, i) => i).filter((i) => !prev.includes(i))
  return Array.from({ length: n }, () => pool.splice(Math.floor(random() * pool.length), 1)[0])
}
export function forecast(c: Chart, a: Atlas) {
  const has = (n: number) => a.nodes.includes(n),
    mod = (n: number) => c.mods.includes(n)
  const risk = c.mods.reduce((s, i) => s + inks[i][2], 0),
    myth = c.legend >= 0
  return {
    risk,
    level:
      regions[c.zone].level + Math.floor(Math.min(c.tier, 8) / 2) + Math.floor(Math.max(0, c.tier - 8) / 4),
    life:
      (1 + (Math.min(c.tier, 8) - 1) * 0.12 + Math.max(0, c.tier - 8) * 0.047) *
      (mod(5) ? 1.45 : 1) *
      (has(22) ? 0.9 : 1),
    interval: (mod(0) ? 0.7 : 1) * (has(20) ? 1.12 : 1),
    escorts: Math.max(
      0,
      (mod(7) ? 2 : 0) + (c.legend === 1 ? 4 : 0) + (myth && has(29) ? 2 : 0) - (has(24) ? 2 : 0),
    ),
    extra: Number(c.tier >= 10) + Number(c.tier >= 17) + (mod(4) ? 4 : 0) + (has(14) ? 3 : 0),
    embers: 2 + c.tier + Math.floor(risk / 10) + (has(5) ? 2 : 0) + (has(26) ? 3 : 0),
    dust: Number(has(8)) + (myth ? (has(28) ? 4 : 2) : 0),
    seals: 1 + Math.floor((c.tier + 1) / 4) + Math.floor(risk / 40) + Number(has(7)),
    drops: Number(has(14)) + (myth ? (has(29) ? 3 : 1) : 0),
    chance: Math.min(
      100,
      10 + c.tier * 3 + risk + Number(has(10)) * 12 + Number(has(17)) * 15 - Number(has(24)) * 10,
    ),
    gem: Number(has(13)) * 0.05 + Number(has(27)) * 0.04,
    spare: has(4) ? 100 : Math.min(85, 18 + Math.floor(risk / 2) + Number(has(0)) * 12),
    unique: 2 + Number(has(25)) * 3 + Math.floor(risk / 30),
    rare: 10 + Number(has(18)) * 8 + Math.floor(risk / 5),
    magic: 30 + Number(has(2)) * 15,
  }
}
export function issue(a: Atlas, zone: number, tier: number, count = 0, legend = -1) {
  if (held(a) >= capacity) return
  const map: Chart = {
    id: a.next++,
    tier,
    zone: legends[legend]?.zone ?? zone,
    legend,
    mods: legends[legend]?.mods.slice() ?? drawMods(count),
    locked: false,
  }
  a.charts.unshift(map)
  return map
}
// Every cleared chart advances the two independently banked tracks. A full case still fits the contract.
export function hunt(a: Atlas, c: Chart) {
  const trail = a.trail.map((n, i) => Math.min(3 + i, n + Number(c.tier >= 8 + 4 * i && c.legend !== 3 + i)))
  const contract = trail[1] >= 4 ? 4 : trail[0] >= 3 ? 3 : -1
  if (contract >= 0) trail[contract - 3] = 0
  return { trail, contract }
}
// Only called inside the same save transaction as the regional clear.
export function sail(a: Atlas, c: Chart) {
  const f = forecast(c, a),
    first = c.tier > highest(a)
  const { trail, contract } = hunt(a, c)
  a.trail = trail
  a.clears++
  a.best[c.zone] = Math.max(c.tier, a.best[c.zone])
  if (c.legend >= 0 && !a.crowns.includes(c.legend)) a.crowns.push(c.legend)
  const tier = Math.min(summit, c.tier + 1)
  const pool = regions.map((_, i) => i).filter((i) => i !== c.zone)
  const newLands = pool.filter((i) => !a.best[i])
  const pick = (arr: number[]) => arr[Math.floor(Math.random() * arr.length)]
  const zone = newLands.length && a.nodes.includes(1) && Math.random() < 0.35 ? pick(newLands) : pick(pool)
  const roll = Math.random() * 100
  const legend =
    contract >= 0
      ? contract
      : first && [2, 5, 7].includes(c.tier)
        ? [2, 5, 7].indexOf(c.tier)
        : roll < f.unique
          ? pick([0, 1, 2])
          : -1
  const next = issue(
    a,
    zone,
    tier,
    roll < f.unique + f.rare ? 3 : roll < f.unique + f.rare + f.magic ? 1 : 0,
    legend,
  )!
  const spare =
    Math.random() * 100 < f.spare
      ? issue(a, a.nodes.includes(4) ? c.zone : pick(pool), a.nodes.includes(3) ? tier : c.tier)
      : undefined
  if (spare) [a.charts[0], a.charts[1]] = [next, spare]
  return { next, spare, f }
}
export function chartJobs(a: Atlas, c: Chart) {
  const jobs: { action: string; label: string; price: number; seal: number; count: number }[] = []
  const add = (action: string, label: string, count: number, price = 0, seal = -1) =>
    jobs.push({ action, label, count, price, seal })
  if (!c.locked && !c.stored && c.legend < 0) {
    const n = c.mods.length
    if (!n && c.tier < unlockedTier(a))
      add('raise', '補繪至 T' + unlockedTier(a), 0, 4 + 2 * (unlockedTier(a) - c.tier))
    if (c.tier >= 15 && n >= 3)
      for (const id of [0, 1, 2])
        if (a.crowns.includes(id)) add('recall' + id, '重訪 ' + legends[id].name, 0, 14)
    if (n < 4) add('add', '追加一詞', 1, 2 + n * 2)
    if (n < 3) add('gold', '升至稀有', 3 - n, 0, 8)
    if (n) {
      add('wash', '全數重洗', 0, a.nodes.includes(6) ? 2 : 3)
      if (n < 4) add('augment', '增詞', 1, 0, 2)
      add('strip', '洗回普通', 0, 2)
    }
  }
  return jobs
}
