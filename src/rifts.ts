import { land, outlands, expeditionRooms, carve, obstructed } from './frontier'
import type { Room } from './world'
import type { Bonus } from './stars'
import { compatible, skills, type Build } from './combat'
export type Region = {
  id: string
  name: string
  boss: string
  tip: string
  intro: string
  hue: string
  pack: number[]
  foes: string
  level: number
  gems: number[]
  prize: string
}
export const regions: Region[] = [
  {
    id: 'drain',
    name: '腐渠地牢',
    boss: '百齒獄母',
    tip: '橫移避疫池，先清鼠群',
    intro: '獄鼠繞背 · 疫池會再爆一次',
    hue: '#9ad960',
    pack: [3, 3, 1, 3, 5, 3, 1, 3],
    foes: '獄鼠、疫弩囚徒、鏈錘獄卒',
    level: 1,
    gems: [4, 105, 115, 216],
    prize: '毒素與萃毒',
  },

  {
    id: 'court',
    name: '失落皇宮',
    boss: '空座攝政',
    tip: '擊破盾衛解除護陣，避開兩側劍雨',
    intro: '盾衛替近處友軍減傷，先切前排',
    hue: '#ffd77a',
    pack: [0, 2, 4, 0, 2, 0, 4],
    foes: '盾衛、槍騎、宮廷術士',
    level: 2,
    gems: [116, 114, 219, 211],
    prize: '盾擊與控場',
  },
  {
    id: 'crypt',
    name: '灰骨王陵',
    boss: '編骨聖徒',
    tip: '棺陣內圈安全，轉階喚醒骨弓',
    intro: '殉葬兵死亡時散射骨針',
    hue: '#ba9cff',
    pack: [0, 1, 5, 1, 0, 5, 0],
    foes: '殉葬兵、骨弓、石棺守衛',
    level: 1,
    gems: [6, 109, 120, 224],
    prize: '幽魂與獻祭',
  },
  {
    id: 'fen',
    name: '螢瘴濕地',
    boss: '千眼菌后',
    tip: '拉開孢子群，避開延時回爆',
    intro: '菇巫落印可治療附近的同伴',
    hue: '#77ffd7',
    pack: [3, 4, 0, 3, 0, 4, 3],
    foes: '刺蛛、菇巫、藤鬼',
    level: 1,
    gems: [105, 113, 217, 216],
    prize: '毒池與汲取',
  },
  {
    id: 'mine',
    name: '冰封礦坑',
    boss: '裂晶鑽王',
    tip: '橫避衝鋒，碎甲時集火',
    intro: '晶甲抵禦直擊，異常可破防',
    hue: '#8de9ff',
    pack: [2, 5, 1, 2, 1, 5, 2],
    foes: '鑽頭工、凍甲巨像、晶弩',
    level: 2,
    gems: [101, 108, 117, 223],
    prize: '冰霜與陷阱',
  },
  {
    id: 'coast',
    name: '海蝕洞窟',
    boss: '沉船領航者',
    tip: '閃過潮汐拉力，從浪線缺口穿出',
    intro: '潮術士落印會拉近玩家',
    hue: '#5cdcff',
    pack: [5, 3, 4, 3, 4, 5, 3],
    foes: '鐵鉗蟹、鰭獵手、潮術士',
    level: 2,
    gems: [111, 114, 200, 117],
    prize: '牽引與寒潮',
  },
  {
    id: 'script',
    name: '禁忌書庫',
    boss: '抹名者',
    tip: '追蹤轉階瞬移，避開十字封印',
    intro: '飛書退射雙彈，禁術師交錯封路',
    hue: '#fa89ff',
    pack: [1, 4, 2, 1, 2, 4, 1],
    foes: '飛書、禁術師、墨刃',
    level: 2,
    gems: [7, 103, 121, 208],
    prize: '引導與烙印',
  },
  {
    id: 'siege',
    name: '熔火戰墟',
    boss: '斷旗元帥',
    tip: '先拔火砲，逆著砲列移動',
    intro: '火砲扇射，衝鋒兵快速逼近',
    hue: '#ff9057',
    pack: [1, 2, 5, 2, 1, 5, 2],
    foes: '火砲、破陣兵、戰槌衛',
    level: 3,
    gems: [104, 112, 222, 102],
    prize: '火雨與爆破',
  },
  ...outlands,
]
export function rng(seed: number) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    return seed / 4294967296
  }
}
export type RecordBook = { wins: number; ranks: number[] }
export const emptyBook = (): RecordBook => ({ wins: 0, ranks: [0, 0, 0, 0] })
export type Ledger = Record<string, RecordBook>
export const spent = (b: RecordBook) => b.ranks.reduce((a, n) => a + (n * (n + 1)) / 2, 0)
export const balance = (data: Ledger) => Object.values(data).reduce((a, b) => a + b.wins - spent(b), 0)
export function legal(data: Ledger, credit = 0) {
  return (
    !!data &&
    typeof data === 'object' &&
    !Array.isArray(data) &&
    Object.entries(data).every(
      ([key, v]) =>
        regions.some((r) => r.id === key) &&
        v &&
        Number.isSafeInteger(v.wins) &&
        v.wins >= 0 &&
        v.wins < 1e9 &&
        Array.isArray(v.ranks) &&
        v.ranks.length === 4 &&
        v.ranks.every((n) => Number.isInteger(n) && n >= 0 && n <= 3) &&
        v.ranks.reduce((a, b) => a + b, 0) <= 5,
    ) &&
    balance(data) + credit >= 0
  )
}
export function rates([vault, hunt, gem, boss]: number[]) {
  const total = 10 + vault * 3 + hunt * 3
  return {
    vault: (3 + vault * 3) / total,
    hunt: (3 + hunt * 3) / total,
    plain: 4 / total,
    stone: 0.08 + 0.12 * gem,
    extra: boss * 0.28,
    life: 1 + boss * 0.12,
  }
}
export const branchNames = ['藏金密道', '獵團徵召', '晶脈鑿井', '王座重鑄']
export function roomRisk(random: () => number, r: ReturnType<typeof rates>) {
  const x = random()
  return x < r.vault ? 2 : x < r.vault + r.hunt ? 1 : 0
}
export function configure(rooms: Room[], index: number, seed: number, ranks: number[]) {
  const random = rng(seed ^ 0x2bd192a),
    odds = rates(ranks)
  if (land(index)) expeditionRooms(rooms, index, random)
  return rooms.map((room) => {
    room.region = index
    if (land(index)) carve(room, index, random)
    const risk = [1, 4, 6, 7].includes(room.id) ? roomRisk(random, odds) : 0
    const props: Room['props'] = []
    if (room.id !== 8) {
      const layout = (index + room.group) % 4
      for (let i = 0; i < 6; i++) {
        const side = i % 2 ? 1 : -1,
          row = Math.floor(i / 2)
        if ((row === 2 && layout !== 3) || (row < 2 && layout === 2 && i === 1) || random() < 0.13) continue
        const x =
          312 +
          side * (row === 2 ? 106 : layout === 0 ? 130 : layout === 1 ? 78 + row * 64 : 98 + random() * 54)
        const y =
          194 + (row === 2 ? -33 : (row === 0 ? -1 : 1) * (layout === 0 ? 48 : 62)) + random() * 12 - 6
        if (!obstructed(room, x, y, 34) && props.every((p) => Math.hypot(x - p.x, y - p.y) > 50))
          props.push({ x: Math.round(x), y: Math.round(y), k: Math.floor(random() * 3), r: 11, size: 39 })
      }
    }
    if (land(index) && room.id !== 8) {
      const size = 2 + (room.group % 3)
      for (let j = 0; j < 40 && props.length < size; j++) {
        const x = Math.round(312 + (random() < 0.5 ? -1 : 1) * (51 + random() * 157))
        const y = Math.round(194 + (random() < 0.5 ? -1 : 1) * (41 + random() * 34))
        if (obstructed(room, x, y, 32) || props.some((p) => Math.hypot(p.x - x, p.y - y) < 59)) continue
        props.push({ x, y, k: Math.floor(random() * 3), r: 11, size: 39 })
      }
    }
    room.props = props
    return risk
  })
}
export function bonusLoot(
  index: number,
  ranks: number[],
  boss: boolean,
  elite: boolean,
  random: () => number,
) {
  const r = rates(ranks),
    pool = regions[index].gems
  return {
    gem: boss || (elite && random() < r.stone) ? pool[Math.floor(random() * pool.length)] : undefined,
    bonus: boss && random() < r.extra,
  }
}
export function traps(index: number, x: number, y: number, round: number, stage: number) {
  const marks: { x: number; y: number; delay: number; left: number; duration: number }[] = []
  const put = (dx: number, dy: number, delay = 0, duration = 1.18) =>
    marks.push({ x: x + dx, y: y + dy, delay, left: duration, duration })
  const n = stage + 1
  const z = land(index)
  if (z) {
    if (z.pattern === 'bough') {
      for (let j = 0; j < 4 + stage; j++)
        for (const side of [-1, 1]) put(side * (j * 28 + 14), Math.sin(round) * j * 31, j * 0.29)
    } else if (z.pattern === 'broadside') {
      for (const s of [-1, 1]) for (let j = -n; j <= n; j++) put(j * 50, s * 74, 0.18 * (n + j))
      put(0, 0, 1.1)
    } else if (z.pattern !== 'cross') {
      const axis = round * (0.31 + (index % 4) * 0.22)
      const ray = (a: number, r: number, delay: number) => put(Math.cos(a) * r, Math.sin(a) * r, delay, 1.27)
      switch (z.pattern) {
        case 'trident':
        case 'feather':
        case 'prism': {
          const count = z.pattern === 'prism' ? 6 : 3
          for (let j = 0; j < count; j++)
            for (let k = 1; k <= n + 1; k++)
              ray(
                axis + (j * 2 * Math.PI) / count + (z.pattern === 'feather' ? k * 0.26 : 0),
                k * 48,
                (z.pattern === 'trident' ? n + 1 - k : k) * 0.24,
              )
          break
        }
        case 'mirror':
        case 'hands':
        case 'bolt':
        case 'tail':
          for (let j = -n - 2; j <= n + 2; j++) {
            const delay = (j + n + 2) * 0.2
            if (z.pattern === 'mirror') {
              put(j * 42, j * 24, delay)
              if (j) put(-j * 42, j * 24, delay)
            }
            if (z.pattern === 'hands') {
              ray(axis, j * 45, delay)
              if (j) ray(axis + Math.PI / 2, j * 41, 1 + delay)
            }
            if (z.pattern === 'bolt') put(j * 43, j % 2 ? 42 : 0, delay)
            if (z.pattern === 'tail') put(j * 44, Math.sin(j) * 29, delay)
          }
          break
        case 'wings':
        case 'tongs':
        case 'horns':
        case 'cannon':
          for (let j = 0; j < n + 3; j++)
            for (const s of [-1, 1]) {
              if (z.pattern === 'cannon') put((round % 2 ? 1 : -1) * (125 - j * 52), s * 36, j * 0.36)
              else if (z.pattern === 'horns') put(s * (28 + 14 * j), j * 39 - 72, j * 0.16)
              else
                ray(
                  axis + s * (z.pattern === 'tongs' ? 1.25 - 0.19 * j : 0.65 + 0.23 * j),
                  z.pattern === 'tongs' ? 148 - j * 25 : 42 + j * 21,
                  j * 0.33,
                )
            }
          break
        case 'web':
        case 'bloom':
        case 'pinwheel':
        case 'sting': {
          const count = { web: 8, bloom: 5, pinwheel: 4, sting: 3 }[z.pattern]
          for (let j = 0; j < count; j++)
            for (let k = 0; k < 2 + (stage === 2 ? 1 : 0); k++)
              ray(
                axis +
                  (z.pattern === 'sting' ? (j - 1) * 0.48 : (j * 2 * Math.PI) / count) +
                  (z.pattern === 'pinwheel' ? k * 0.56 : 0),
                47 + k * 51,
                k * 0.5,
              )
          if (z.pattern === 'bloom' || z.pattern === 'sting') put(0, 0, 1)
          break
        }
        default:
          for (let j = 0; j < 7 + stage * 2; j++) {
            if (z.pattern === 'halo') ray(axis + j * 0.49, 74, j * 0.07)
            if (z.pattern === 'scythe') ray(axis + j * 0.31, 91, j * 0.16)
            if (z.pattern === 'orbit') ray(axis + j * 0.8, 44 + (j % 3) * 29, j * 0.29)
            if (z.pattern === 'void') ray(axis - j * 1.2, (11 - j) * 11, j * 0.21)
          }
      }
    } else {
      for (let j = -n - 1; j <= n + 1; j++) {
        put(j * 51, 0, 0.14 * Math.abs(j))
        if (j) put(0, j * 53, 0.95)
      }
    }
    return marks
  }
  switch (index) {
    case 1:
      for (const s of [-1, 1]) for (let j = -n; j <= n; j++) put(s * 74, j * 55, 0.16 * Math.abs(j))
      break
    case 2:
      for (let j = 0; j < 6 + stage; j++) {
        const a = ((j + round * 0.3) * Math.PI * 2) / (6 + stage)
        put(Math.cos(a) * 81, Math.sin(a) * 81)
      }
      break
    case 3:
      for (let j = 0; j <= 3 + stage; j++) {
        const a = round + j * 2.4
        put(Math.cos(a) * j * 19, Math.sin(a) * j * 19, j * 0.36, 1.34)
      }
      put(0, 0, 1.64)
      break
    case 4:
      for (let j = -n - 1; j <= n + 1; j++) put(j * 55, (round % 2 ? 1 : -1) * j * 36, (j + n + 1) * 0.12)
      break
    case 5:
      for (let j = -2; j <= 2; j++)
        for (let k = -1; k <= stage; k++) {
          if (j !== ((round + k + 3) % 5) - 2) put(k * 69, j * 57, (k + 1) * 0.48, 1.32)
        }
      break
    case 6:
      for (let j = -n - 1; j <= n + 1; j++) {
        put(j * 58, 0)
        put(0, j * 55, 1.39)
      }
      break
    case 7:
      for (let j = -2; j <= 2; j++) {
        put(j * 74, 0, (j + 2) * 0.32)
        if (stage) put(j * 74, round % 2 ? 65 : -65, (j + 2) * 0.32 + 0.58)
        if (stage > 1) put(j * 74, round % 2 ? -65 : 65, (j + 2) * 0.32 + 1)
      }
      break
    case 0:
      for (let i = -n; i <= n; i++) {
        put(i * 63, 0)
        put(i * 63, 0, 1.28, 0.92)
      }
      break
  }
  return marks
}
export type Boon = {
  name: string
  desc: string
  mod: Bonus
  rule?: string
  support?: number
  tag?: RegExp
  origin?: number
}
export const common: Boon[] = [
  { name: '溯潮', desc: '普攻回能 +4，普攻傷害 +12%', mod: { gain: 4, basic: 0.12 } },
  { name: '鋼羽', desc: '閃避冷卻縮減 15%，閃後一秒增傷 20%', mod: { roll: 0.15, rush: 0.2 } },
  { name: '舍身', desc: '生命上限 −12，技能傷害 +25%', mod: { hp: -12, spell: 0.25 } },
  { name: '沉錨', desc: '減傷 +7%，每秒回復 1.2 生命', mod: { armor: 0.07, regen: 1.2 } },
  { name: '分雷', desc: '相容技能連鎖兩次，閃電增傷 12%', mod: { shock: 0.12 }, support: 2 },
  { name: '燐蝶', desc: '普攻附帶雙倍灼燒，異常傷害 +20%', mod: { rot: 0.2 }, rule: 'kindle' },
  {
    name: '靈潮',
    desc: '幽魂上限 +1，召喚傷害 ×1.45，召喚與圖騰增傷 25%',
    mod: { spirit: 0.25 },
    rule: 'host',
    tag: /召喚/,
  },
  { name: '裂弓', desc: '投射技能分裂，遠程普攻增傷 15%', mod: { far: 0.15 }, support: 3, tag: /投射/ },
  { name: '回聲刃', desc: '相容技能重複施放，近戰增傷 10%', mod: { close: 0.1 }, support: 5, tag: /近戰/ },
  {
    name: '鐵露',
    desc: '本人暴擊減閃避冷卻 0.18 秒，起步間隔至少 0.42 秒，玩家暴擊率 +6%',
    mod: { crit: 0.06 },
    rule: 'owl',
  },

  {
    name: '暮鐘',
    origin: 0,
    desc: '普攻 ×1.55 並定身非首領，近身增傷 12%',
    mod: { guard: 0.12 },
    rule: 'bell',
  },
  {
    name: '血櫻',
    origin: 1,
    desc: '中毒或流血增傷 20%，玩家暴擊倍率 +25%',
    mod: { bleed: 0.2, impact: 0.25 },
  },
  {
    name: '鷹隼',
    origin: 2,
    desc: '遠程普攻 ×1.5 並冰緩，投射技能增傷 15%',
    mod: { shot: 0.15 },
    rule: 'frost',
  },
  {
    name: '星流',
    origin: 3,
    desc: '射線與引導 ×1.4 並冰緩，回能 +3/秒',
    mod: { flow: 3 },
    rule: 'mirror',
    tag: /射線|引導/,
  },
  { name: '引魂渡', origin: 4, desc: '普攻附 4 秒詛咒，幽系技能增傷 16%', mod: { hex: 0.16 }, rule: 'ferry' },
  { name: '熔心', origin: 5, desc: '燃燒增傷 18%，範圍增傷 12%', mod: { ash: 0.18, field: 0.12 } },
  { name: '獵首', desc: '精英與首領增傷 18%，移速 +6%', mod: { elite: 0.18, speed: 0.06 } },
  { name: '孤燈', desc: '靜止施放增傷 26%，每秒回能 +2', mod: { focus: 0.26, flow: 2 } },
  { name: '倒鉤', desc: '相容技能牽引敵人，近身增傷 15%', mod: { guard: 0.15 }, support: 12 },
  { name: '爆心', desc: '相容技能追加延遲爆炸，範圍增傷 10%', mod: { field: 0.1 }, support: 11 },
  { name: '霜火', desc: '相容技能追加結霜，冰緩增傷 15%', mod: { icebound: 0.15 }, support: 35 },
  { name: '迴廊', desc: '相容射擊撞牆折返一次，投射增傷 12%', mod: { shot: 0.12 }, support: 33, tag: /投射/ },
]
export const native: Boon[] = [
  { name: '鼠王之血', desc: '普攻帶毒，疊毒上限 200%，毒素增傷 18%', mod: { poison: 0.18 }, rule: 'venom' },

  { name: '攝政之印', desc: '普攻 ×1.55 並定身非首領，減傷 +5%', mod: { armor: 0.05 }, rule: 'bell' },
  { name: '冥河銅錢', desc: '普攻附 4 秒詛咒，對詛咒敵人增傷 15%', mod: { curse: 0.15 }, rule: 'ferry' },
  { name: '孢子寄生', desc: '相容技能擊殺時引爆敵人，回復 1 生命/秒', mod: { regen: 1 }, support: 10 },
  {
    name: '雷晶',
    desc: '冰霜技能 ×1.4，冰系命中感電，冰冷增傷 20%',
    mod: { cold: 0.2 },
    rule: 'zero',
    tag: /冰/,
  },
  { name: '浪返', desc: '相容技能範圍擴展 40%，閃避冷卻縮減 10%', mod: { roll: 0.1 }, support: 4 },
  { name: '禁頁', desc: '相容技能暴擊觸發雷弧，玩家暴擊率 +5%', mod: { crit: 0.05 }, support: 7 },
  { name: '引信', desc: '相容技能首擊埋火雷，火焰增傷 18%', mod: { fire: 0.18 }, support: 34 },
  ...outlands.map((o) => {
    const label: Record<string, string> = {
      regen: '每秒回血',
      speed: '移速',
      fire: '火焰',
      armor: '減傷',
      roll: '閃避冷卻縮減',
      cold: '冰冷',
      crit: '暴擊率',
      curse: '詛咒增幅',
      basic: '普攻',
      spirit: '召喚與圖騰',
      spell: '技能傷害',
      shot: '投射技能',
      field: '範圍技能',
      poison: '毒素',
      impact: '暴擊倍率',
      gain: '普攻回能',
      flow: '每秒回能',
      trap: '陷阱',
      arc: '射線與引導',
      close: '近戰',
      rot: '異常傷害',
      far: '遠程普攻',
    }
    return {
      name: o.boon,
      desc: label[o.key] + ' +' + (o.bonus >= 1 ? o.bonus : Math.round(o.bonus * 100) + '%'),
      mod: { [o.key]: o.bonus },
    }
  }),
]
export function drawBoons(
  index: number,
  seed: number,
  builds: Build[],
  owned: Boon[],
  rules: string[],
  origin = -1,
) {
  const random = rng(seed),
    tags = builds.map((b) => skills[b.skill]?.tags ?? '').join(' ')
  const allowed = (b: Boon) =>
    (b.origin === undefined || b.origin === origin) &&
    !owned.includes(b) &&
    (!b.rule || !rules.includes(b.rule)) &&
    (!b.tag || b.tag.test(tags)) &&
    (b.support === undefined ||
      builds.some((x) => compatible(x.skill, b.support!) && !x.supports.includes(b.support!)))
  const pool = common.filter(allowed),
    result: Boon[] = []
  const take = (from: Boon[]) => {
    if (!from.length) return
    const b = from[Math.floor(random() * from.length)]
    result.push(b)
    pool.splice(pool.indexOf(b), 1)
  }
  if (allowed(native[index])) result.push(native[index])
  if (random() < 0.6) take(pool.filter((b) => b.origin !== undefined))
  if (result.length < 3 && random() < 0.65) take(pool.filter((b) => b.tag))
  while (result.length < 3 && pool.length) take(pool)
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1))
    ;[result[i], result[j]] = [result[j], result[i]]
  }
  return result
}
export function combine(base: { mod: Bonus; rules: string[] }, boons: Boon[]) {
  if (!boons?.length) return base
  const mod = { ...base.mod },
    rules = new Set(base.rules)
  for (const b of boons) {
    for (const k of Object.keys(b.mod) as (keyof Bonus)[]) mod[k] = (mod[k] ?? 0) + b.mod[k]!
    if (b.rule) rules.add(b.rule)
  }
  return { mod, rules: [...rules] }
}
