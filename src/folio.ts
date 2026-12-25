import { activeIds as allActive, supportIds as allSupport } from './codex'
import { ascended, rootSkill, rootLink, polish } from './zenith'
import { castRadius, starLimit, ailmentTime, spawnCount } from './combat'
import { facets, maintained, reserve, value, imbueAuras } from './eclipse'
import { sockets } from './dawn'
import {
  contactScale,
  flowRate,
  summonCount,
  summonLimit,
  autoOf,
  cycle,
  threshold,
  bloodCost,
} from './combat'
import { affinities } from './scaling'
import { byId } from './regalia'
import {
  Combat,
  skillSpeed,
  critical,
  coefficient,
  weaponRatio,
  weaponOf,
  baseHit,
  multipliers,
  ailmentScale,
  ailmentRate,
  attackInterval,
  skills,
  supports,
  compatible,
  directDamage,
  element,
  cost,
  cooldown,
  durationScale,
  radiusScale,
  missiles,
  type Build,
  type Stats,
} from './combat'
import { calculate, imbue, type Item } from './items'
import { activeIndex, supportIndex } from './codex'
import type { actor } from './actors'
import { img, effect } from './art'

type Example = {
  oathGate?: number
  build: Build
  stats: Stats
  title: string
  condition: number
  low: boolean
  contract: number
}
const demos = [
  0,
  0,
  2,
  0,
  1,
  0,
  0,
  2,
  3,
  0,
  0,
  0,
  0,
  0,
  0,
  8,
  0,
  0,
  0,
  1,
  0,
  1,
  0,
  0,
  0,
  0,
  3,
  0,
  0,
  4,
  0,
  3,
  2,
  0,
  0,
  0,
  1,
  8,
  10,
  0,
  ...sockets.map((s) => s[4]),
  ...facets.map((s) => s[3]),
  ...ascended.map((s) => s[3]),
]
const setups: Record<number, string> = {
  7: '必暴擊示範',
  10: '瀕死敵人',
  14: '已冰緩',
  19: '已燃燒',
  24: '已詛咒',
  25: '靜止',
  26: '先閃避',
  27: '敵血 12%',
  29: '已中毒',
  30: '遠距',
  31: '近距',
  33: '朝牆射擊',
  36: '先召喚',
  39: '半血以下',
}
// Rebuild both cases from physical links so an innate/free support is never charged twice.
export function examples(
  id: number,
  current: Build | undefined,
  stats: Stats,
  weapon?: Item | null,
  apply: (b: Build) => Build = (b) => b,
  low = false,
  book = false,
  contract = -1,
): Example[] {
  const sid = supportIndex(id)
  const match = current && compatible(current.skill, sid) && !book
  const k = sid < 0 ? activeIndex(id) : match ? current!.skill : demos[sid]
  const links =
    current?.skill === k && (sid < 0 || match)
      ? current.supports.filter((i) => rootLink(i) !== rootLink(sid))
      : []
  const condition = rootLink(sid)
  const make = (title: string, list: number[], base = false): Example => {
    const b = { ...(!base && !book && current?.skill === k ? current : {}), skill: k, supports: list }
    return {
      build: base ? b : apply(imbue(b, weapon, stats.cores)),
      stats: base ? { ...calculate(1, []), weapon: 'sword' } : stats,
      title,
      condition,
      contract: base ? -1 : contract,
      low: !base && (low || sid === 39),
    }
  }
  if (book && k >= 90 && sid < 0) {
    const orig = make(skills[rootSkill(k)].name, [])
    orig.build = { skill: rootSkill(k), supports: [] }
    return [orig, make('變異', [])]
  }
  if (book && sid >= 110 && sid < 130) return [make('原版', [rootLink(sid)]), make('覺醒', [sid])]
  return sid < 0
    ? [make('原始', [], true), make('構築', links)]
    : [make('加入前', links), make('加入後', [...links, sid])]
}
const fmt = (v: number) => String(+v.toFixed(3))
export function numbers({ build: b, stats: st, low }: Example) {
  const k = b.skill,
    s = b.supports,
    r = castRadius(b, st),
    t = durationScale(s),
    cd = cycle(b, st),
    e = element(b)
  const rows: Record<string, string> = {}
  const put = (key: string, v: string | number) => (rows[key] = typeof v === 'number' ? fmt(v) : v)
  const speed = skillSpeed(k, st),
    summon = skills[k].source === '召喚物'
  const hit = directDamage(b, st)
  put('單擊基準', hit)
  if (k === 74) put('盾刃防禦加成', (st.defense ?? 0) * 0.45)
  if (rootSkill(k) === 62) put('蓄星上限', starLimit(k, s, polish(b)))
  if (k === 63) put('五刃每擊', hit * 2.2)
  if (k === 67) put('爆裂', hit * 2.8)
  if (k === 68 || k === 69) put('每秒幽蝕', hit * 2 * (s.includes(86) ? 2.5 : 1) * ailmentScale(st))
  if (k === 71) put('第六雷', hit * 2.05)
  if (k === 72) put('延遲地裂', hit * 1.65)
  if (s.includes(87) || s.includes(124)) put('流血／秒', hit * 0.32 * ailmentScale(st))
  if (s.includes(88)) put('幽蝕／秒', hit * 0.38 * (s.includes(86) ? 2.5 : 1) * ailmentScale(st))
  if (s.includes(86)) put('直擊專精修正', hit * 0.4)
  if (s.includes(82) || s.includes(83)) put('追擊／回響', hit * (s.includes(82) ? 0.48 : 0.78))
  if (maintained(k)) {
    const cap = st.capacity ?? st.mp
    put('預留魔力', reserve(b) + '%')
    put('單獨保留', Math.ceil((Math.round(cap) * reserve(b)) / 100))
    put('滿級預留', reserve({ ...b, ranks: { ...b.ranks, 98: 25 } }) + '%')
    if (k >= 83 && k <= 89)
      put(['攻擊 %', '護甲 %', '速度 %', '每秒回復', '召喚 %', '詛咒半徑', '每層 %'][k - 83], value(b))
    if (rootSkill(k) === 60) put('每秒耗血', st.hp * (k === 94 ? 0.04 : k === 95 ? 0.08 : 0.05))
  }
  if (k >= 60)
    put('滿級基準', k >= 83 && k <= 89 ? value({ ...b, rank: 25 }) : directDamage({ ...b, rank: 25 }, st))
  if (k === 118) put('盾衝防禦加成', (st.defense ?? 0) * 0.6)
  if (rootSkill(k) === 71) {
    put('上限', s.includes(136) ? 12 : k === 100 ? 9 : k === 101 ? 2 : 6)
    put('每次部署', (k === 100 || s.includes(136) ? 3 : 1) + Number(s.includes(120)))
    put('引爆延遲 秒', k === 101 ? 1 : 0.01)
  }
  if (s.includes(130) || s.includes(123)) put('折返', s.includes(130) ? '2 次 · 60% / 36%' : '1 次 · 84%')
  if (s.includes(112) || s.includes(118) || s.includes(114))
    put('追擊／回響', hit * (s.includes(114) ? 0.44 : s.includes(112) ? 0.46 : 0.58))
  const near = contactScale(st, k, 45, summon),
    far = contactScale(st, k, 120, summon)
  if (near !== 1 || far !== 1) {
    put('近距命中（核心）', hit * near)
    put('遠距命中（核心）', hit * far)
  }
  if (summon && st.rules?.includes('choir')) put('雙兵種命中', hit * 2.4)
  if (k === 30) put('瞬移目標上限', st.rules?.includes('riftblade') ? 5 : 3)
  if (st.rules?.includes('fuse') && skills[k].tags.includes('陷阱')) put('首次雷爆', hit * 1.4)
  put('消耗能量', cost(b, low, st))
  put('冷卻 秒', cd)
  if (autoOf(b) !== undefined)
    put('自動施放', supports[s.includes(117) ? 117 : autoOf(b)!].name + ' · 禁手施')
  if (s.includes(40)) put('受傷門檻', threshold(b))
  if (bloodCost(b, st, low)) put('支付生命', bloodCost(b, st, low))
  if (summon && k !== 87) {
    put('召喚上限', summonLimit(s, st))
    put('每次召喚', spawnCount(k, s, st))
    put(
      '間隔 秒',
      attackInterval(rootSkill(k), s, st) *
        (summon ? (1 - polish(b) * 0.008) * (s.includes(115) ? 0.82 : 1) : 1),
    )
    put(
      '持續 秒',
      (k === 110
        ? 2
        : k === 113 || k === 99
          ? 4
          : k === 47
            ? 9
            : k === 49
              ? 6
              : [17, 48].includes(k)
                ? 7
                : 8) *
        t *
        (s.includes(92) ? 1.5 : 1),
    )
  }
  if (skills[k].tags.includes('投射')) put('正向／環射', missiles(k, s, st) + ' 枚')
  if (ailmentRate(e)) {
    put(e === 0 ? '燃燒／秒' : '每層毒／秒', hit * ailmentRate(e) * ailmentScale(st))
    put('異常 秒', (e === 0 ? 2 : 3) * ailmentTime(s, polish(b)))
    put('異常倍率', ailmentScale(st))
  }
  put('基礎傷害', baseHit(k, st))
  put(
    '暴擊率',
    fmt(
      Math.max(0, Math.min(1, critical(k, st) + (s.includes(89) ? 0.24 : 0) - (s.includes(90) ? 0.04 : 0))) *
        100,
    ) + '%',
  )
  put(
    '暴擊倍率',
    1.95 + (s.includes(90) ? 1.4 : 0) - (s.includes(89) ? 0.25 : 0) + (summon ? 0 : (st.bonus?.impact ?? 0)),
  )
  put('屬性', affinities[e])
  put('施速倍率', fmt(speed) + '×')
  put('施法動畫 秒', 0.25 / speed)
  put('起手 秒', 0.065 / speed)
  put('動作鎖 秒', 0.22 / speed)
  if (st.bonus && Object.keys(st.bonus).length) {
    put('自然回能 / 秒', flowRate(st))
  }
  if (s.includes(5)) put('重複施放', '62% / 0.29秒')
  if (s.includes(7)) put('次級雷弧', '52%')
  if (s.includes(10)) put('擊殺餘波', '68%')
  if (s.includes(11)) put('二次爆炸', '61%')
  if (s.includes(14)) put('冰緩雷環', '55%')
  if (s.includes(19)) put('冰爆', '64%')
  if (s.includes(26)) put('閃避雷擊', '85%')
  if (s.includes(28)) put('額外毒素', '42%')
  if (s.includes(32)) {
    put('星芒', '4 × 26%')
    put('首擊感電 秒', s.includes(8) ? 2.55 : 1.5)
  }
  if (s.includes(34)) put('延時火雷', '65% / 0.7秒')
  if (s.includes(36)) put('獻祭爆炸', '125%')
  if (s.includes(38)) put('起點爆炸', '65%')
  const radius = [
    28, 66, 0, 53, 0, 33, 0, 0, 0, 56, 32, 0, 32, 54, 58, 62, 0, 0, 45, 78, 43, 0, 104, 61, 51, 64, 0, 0, 80,
    0,
  ][k]
  if (radius) put('半徑', radius * r)
  const range: Record<number, number> = { 2: 188, 5: 133, 7: 214, 8: 135, 11: 192, 18: 158, 29: 165 }
  if (range[k]) put('射程', range[k])
  if (k === 7 || k === 11) put('束半寬', k === 7 ? 12 * r : fmt(9 * r) + '–' + fmt(12 * r))
  const duration: Record<number, number> = {
    44: 4,
    45: 4,
    46: 4,
    6: 8,
    8: 4,
    9: 4,
    13: 4,
    14: 3,
    15: 3,
    17: 7,
    19: 4,
    20: 4,
    22: 1.8,
    24: 1,
    25: 4,
  }
  if (duration[k]) put('持續 秒', duration[k] * t)
  if ([3, 6, 8, 13, 14, 17, 19, 25].includes(k))
    put(
      '間隔 秒',
      attackInterval(rootSkill(k), s, st) *
        (summon ? (1 - polish(b) * 0.008) * (s.includes(115) ? 0.82 : 1) : 1),
    )
  if (k === 17 || skills[k].tags.includes('投射')) {
    put('正向／環射', missiles(k, s, st) + ' 枚')
    if (s.includes(74)) put('反向鏡像', missiles(k, s, st) + ' 枚 · 65%')
    put('投射壽命', s.includes(54) ? '1.3 秒' : '1 秒')
    put(
      '飛速',
      (k === 0 ? 222 : k === 4 ? 205 : k === 27 ? 245 : k === 17 || k === 48 ? 248 : k >= 37 ? 212 : 200) *
        (s.includes(9) ? 1.32 : 1) *
        (s.includes(16) || k === 39 ? 0.85 : 1) *
        (s.includes(54) ? 1.45 : 1) *
        (s.includes(56) ? 0.75 : 1),
    )
    put(
      '穿透',
      (s.includes(56) ? 2 : 0) +
        (k === 38 ? 2 : k === 27 ? 5 : k === 4 ? 1 : 0) +
        (s.includes(1) ? 3 : 0) +
        (st.cores?.includes('piercer') ? 2 : 0),
    )
  }
  if (summon) put('追擊速度', s.includes(9) ? 171 : 117)
  if (k === 12) {
    put('落點距離', '42/84/126')
    put('落下 秒', '0.2/0.36/0.52')
  }

  if (k === 30) put('瞬移距離', 146)
  if (k === 58) {
    put('間隔 秒', 0.55 * (s.includes(9) ? 0.74 : 1) * (s.includes(37) ? 0.7 : 1))
    put('輪數', Math.round((6 * t) / (s.includes(37) ? 0.7 : 1)))
  }
  if (k === 50 || k === 51 || k === 43) put('震波次數', Math.round((k === 50 ? 6 : k === 51 ? 4 : 5) * t))
  if (k === 27) put('折返 秒', 0.5)
  if (k === 5) put('震波間距', 31)
  if (k === 9) put('定身 秒', 1)
  if (k === 8 || k === 9) put('放置距離', 53)
  if ([13, 19, 20, 25].includes(k)) put('放置距離', 61)
  if (k === 15) put('施術距離', 66)
  if (k === 23) put('收割回復', 3)
  const jumps =
    (k === 2 ? 1 : 0) + (s.includes(2) || k === 41 ? 2 : 0) + (e === 2 && st.cores?.includes('relay') ? 2 : 0)
  if (jumps) {
    put('跳躍衰減', '×75%')
    put('跳躍次數', jumps)
  }
  if (st.cores?.includes('bloodwell') && !low) put('施法後', '生命 −4，能量 +5')
  if (k === 17 || skills[k].tags.includes('投射'))
    put('齊射再中', s.includes(70) ? '8%' : k === 4 ? '45%' : '23%')
  if (k === 15 || k === 22) {
    put('詛咒承傷', '+28%')
    put('先咒後擊', hit * 1.28 * (1 + (st.bonus?.curse ?? 0)))
  }
  if (k === 23) put('收割加成', '最多 200%')
  if (k === 28) put('屍爆', '最多 5 × 70%')
  if (k === 29) put('引導目標', '1–4')
  if (k === 0) put('濺射', '67%')
  if (k === 3) put('連斬', Math.round(3 * t))
  if (k === 8 || k === 25 || k === 9 || k === 20) put('設置數', (k === 20 ? 3 : 1) * (s.includes(15) ? 2 : 1))
  if (k === 9 || k === 20) put('觸發半徑', (k === 9 ? 39 : 35) * r)
  if (k === 10 || k === 26) put('位移上限', k === 10 ? 64 : 48)
  if (k === 11) put('每段增幅', '+33%')
  if (k === 18) put('延遲 秒', 0.5)
  if (k === 28) put('屍爆半徑', 41 * r)

  if (s.includes(71)) put('冠冕', '引燃 2 秒、冰緩 1.6 秒、感電 1.5 秒')
  if (s.includes(17)) put('逆射', '1 × 70%')
  if (s.includes(25)) put('靜止／移動', '145/75%')
  if (s.includes(30)) put('遠／近', '145/80%')
  if ([0, 1, 2, 4].includes(e)) {
    put('異常 秒', [2, 1.6, 1.5, 0, 3][e] * ailmentTime(s, polish(b)))
    put('異常效果', ['燃燒取強', '緩速', '承傷+24%', '', '疊毒有上限'][e])
  }
  if (s.includes(85) || rootSkill(k) === 60 || (k >= 83 && k <= 89)) {
    for (const name of ['異常效果', '異常 秒', '燃燒／秒', '每層毒／秒']) delete rows[name]
  }
  if (s.includes(86) && ailmentRate(e))
    put(e === 0 ? '燃燒／秒' : '每層毒／秒', hit * ailmentRate(e) * ailmentScale(st) * 2.5)
  if (k === 65) {
    put('每次召喚', spawnCount(k, s, st))
    put('持續 秒', '常駐')
  }
  if (k >= 83 && k <= 89) {
    for (const key of ['單擊基準', '暴擊倍率', '暴擊率', '基礎傷害']) delete rows[key]
  }
  if (maintained(k)) {
    for (const key of ['動作鎖 秒', '起手 秒', '施法動畫 秒', '冷卻 秒', '施速倍率', '消耗能量'])
      delete rows[key]
    put('操作', k === 89 ? '蓄能後插旗' : '開關')
    put('單獨可用', (st.capacity ?? st.mp) - Number(rows['單獨保留']))
  }
  return rows
}
export function advice(b: Build, st: Stats) {
  const k = b.skill,
    t = skills[k].tags,
    source = skills[k].source,
    e = element(b)
  const weapon =
    source === '攻擊' ? '長劍、斧、錘' : source === '召喚物' ? '祈雨長杖、暮鴉鐮' : '迴聲法杖、焰心短杖'
  const fit = [
    source + '傷害',
    ...([0, 1, 2, 4].includes(e) ? [affinities[e]] : []),
    ...(ailmentRate(e) ? ['異常'] : []),
  ]
  const traits = [
    ['近戰', '近戰'],
    ['範圍', '範圍技能'],
    ['投射', '投射技能'],
    ['召喚', '召喚與圖騰'],
    ['圖騰', '召喚與圖騰'],
    ['陷阱', '陷阱'],
    ['位移', '位移技能'],
    ['射線', '射線與引導'],
    ['引導', '射線與引導'],
    ['持續', '持續標籤'],
    ['幽', '幽系'],
    ['地裂', '地裂'],
  ]
  const recommend = maintained(k)
    ? [98, 102, 101]
    : source === '召喚物'
      ? [9, 32, 37]
      : t.includes('投射')
        ? [0, 1, 3]
        : t.includes('範圍')
          ? [4, 9, 11]
          : [2, 5, 9]
  const m = multipliers(b, st)
  return {
    weapon,
    fit: fit.join('・'),
    traits: [...new Set(traits.filter(([tag]) => t.includes(tag)).map(([, name]) => name))].join('、'),
    supports: recommend
      .filter((id) => compatible(k, id))
      .map((id) => supports[id].name)
      .join('、'),
    formula:
      '基底 ' +
      fmt(baseHit(k, st)) +
      ' × 全域 ' +
      fmt(m.global) +
      ' × ' +
      source +
      ' ' +
      fmt(m.source) +
      ' × 技能與標籤 ' +
      fmt(m.skill) +
      ' × 屬性 ' +
      fmt(m.element) +
      ' × 輔助 ' +
      fmt(m.links),
  }
}
export function overview(ex: Example) {
  const b = ex.build,
    k = b.skill,
    r = numbers(ex),
    meta = skills[k]
  if (maintained(k))
    return (
      '<b>' +
      meta.name +
      ' · ' +
      ex.title +
      '</b>　預留 ' +
      reserve(b) +
      '% · ' +
      r['單獨保留'] +
      ' 魔力<br>' +
      meta.desc +
      '<br>' +
      (k >= 83 && k <= 89
        ? '強度 ' + value(b)
        : k === 60
          ? '灼燒 ' + fmt(directDamage(b, ex.stats) * ailmentScale(ex.stats)) + '／半秒'
          : '威力 ' + r['單擊基準'])
    )
  const parts = ['能量 ' + r['消耗能量'], '冷卻 ' + r['冷卻 秒'] + ' 秒']
  if (r['正向／環射']) parts.push(r['正向／環射'])
  if (r['間隔 秒']) parts.push('間隔 ' + r['間隔 秒'] + ' 秒')
  if (r['持續 秒']) parts.push('持續 ' + r['持續 秒'] + ' 秒')
  if (r['召喚上限']) parts.push('上限 ' + r['召喚上限'] + ' 隻')
  if (r['半徑']) parts.push('半徑 ' + r['半徑'])
  if (r['燃燒／秒'] || r['每層毒／秒'])
    parts.push(
      (r['燃燒／秒'] ? '燃燒 ' : '每層毒 ') +
        (r['燃燒／秒'] ?? r['每層毒／秒']) +
        '/秒 × ' +
        r['異常 秒'] +
        ' 秒',
    )
  return '<b>' + meta.name + ' · ' + ex.title + '</b>　' + parts.join(' · ')
}
export function showcase(id: number, pair: Example[], mode: number, note: string) {
  const sid = supportIndex(id),
    k = pair[mode].build.skill,
    skill = skills[k],
    info = sid < 0 ? skill : supports[mode === 0 && sid >= 110 && sid < 130 ? rootLink(sid) : sid]
  const [a, b] = pair.map(numbers)
  const rows = [...new Set([...Object.keys(a), ...Object.keys(b)])]
    .map(
      (key) =>
        '<tr><td>' +
        key +
        '</td><td>' +
        (a[key] ?? '—') +
        '</td><td class="' +
        (b[key] !== a[key] ? 'gain' : '') +
        '">' +
        (b[key] ?? '—') +
        '</td></tr>',
    )
    .join('')
  const full = pair[1].build
  const active = pair[mode],
    st = active.stats,
    guide = advice(active.build, st),
    src = skill.source
  const name = [15, 22].includes(k)
    ? '咒前基準'
    : src === '召喚物'
      ? '單隻命中'
      : skill.tags.includes('投射')
        ? '單發'
        : k === 3
          ? '每斬'
          : '單擊'
  const base =
    src === '攻擊'
      ? coefficient(k) / 2 +
        ' ＋ 武器 ' +
        (weaponOf(st).power + (st.edge ?? 0)) +
        ' × ' +
        fmt(weaponRatio(k) * 100) +
        '%'
      : '基礎 ' + coefficient(k)
  const label = info.tags
  const allowed = sid < 0 ? '' : skills.filter((_, i) => compatible(i, sid)).map((v) => v.name)
  const fit = allowed
    ? '<p>可連線 · ' + (allowed.length === skills.length ? '全部主動技能' : allowed.join('、')) + '</p>'
    : ''
  const bonus = full.supports.slice(full.supports.length - (full.free ?? 0)).map((i) => supports[i].name)
  const free = full.free ? '內建或樓層 · ' + bonus.join('、') + '。' : ''
  const warning =
    cost(pair[mode].build, pair[mode].low, pair[mode].stats) > pair[mode].stats.mp
      ? '能量上限不足，無法施放。'
      : ''

  const details = full.supports
    .filter((i) => i !== sid)
    .map((i) => '<p>' + supports[i].name + ' · ' + supports[i].desc + '</p>')
    .join('')
  return (
    '<section class="showcase"><div class="identity effect">' +
    img(
      effect(mode === 0 && sid >= 110 && sid < 130 ? allSupport[rootLink(sid)] : sid < 0 ? allActive[k] : id),
    ) +
    '<div><strong>' +
    info.name +
    '</strong><small>' +
    (sid < 0 ? '' : '輔助／') +
    label.replaceAll(' ', '／') +
    '</small></div></div><canvas width="240" height="100" aria-label="' +
    skill.name +
    ' 循環試演"></canvas><nav>' +
    pair
      .map(
        (x, i) =>
          '<button class="' +
          (i === mode ? 'glit' : '') +
          '" data-cmd="mode:' +
          i +
          '">' +
          x.title +
          '</button>',
      )
      .join('') +
    '</nav><div class="info"><div class="scaling"><b>' +
    (maintained(k)
      ? '預留 ' + reserve(active.build) + '%'
      : name + ' ' + fmt(directDamage(active.build, st))) +
    '</b>　' +
    base +
    '<br>' +
    guide.fit +
    '　' +
    guide.weapon +
    '</div><div class="caption">' +
    (sid < 0 ? '' : '示範 ' + skill.name + ' ') +
    (setups[sid] || '') +
    note +
    warning +
    '</div><p>' +
    info.desc +
    '</p><details class="formula"><summary>選裝與計算來源</summary>全武器可用 · 推薦 ' +
    guide.weapon +
    '<p>天賦 · 技能傷害、' +
    guide.traits +
    '</p>輔助 · ' +
    guide.supports +
    '<p>' +
    guide.formula +
    '</p>' +
    (sid < 0 && !mode && id < 800 ? '原始值不含穿戴及天賦。' : '含目前穿戴、天賦、本層與適用連線。') +
    '未計暴擊、目標狀態、站位與條件觸發。' +
    (sid < 0 && src === '攻擊' ? '原始欄以長劍為準。節奏取長劍與武器間隔平均，連弩按每矢換算。' : '') +
    (sid >= 0 ? '次級觸發依原技能基準與觸發倍率計算，另判定目標狀態。' : '') +
    (src === '召喚物' ? '召喚物獨立暴擊，不繼承玩家攻擊、法術或吸血。' : '') +
    (active.build.supports.includes(6) ? '轉換後依' + affinities[element(active.build)] + '結算。' : '') +
    '</details><table><thead><tr><th>數值</th><th>' +
    pair[0].title +
    '</th><th>' +
    pair[1].title +
    '</th></tr></thead><tbody>' +
    rows +
    '</tbody></table><p>基準未計暴擊、目標狀態與條件倍率。' +
    (pair[1].low ? '低血量試演。' : '') +
    (full.tax ? '契約能耗 ×1.25。' : '') +
    free +
    (pair[1].stats.cores ?? [])
      .map((id) => '<br>' + byId.get(id)!.name + ' · ' + byId.get(id)!.desc)
      .join('') +
    (full.source ? '傳奇 · ' + full.source : '') +
    '</p><p>試演上方顯示生命、能量及剩餘冷卻。距離以遊戲座標計。</p>' +
    details +
    fit +
    '</div></section>'
  )
}

export function scene(ex: Example) {
  const { build, stats, condition: c } = ex,
    k = build.skill
  const gate = ex.oathGate
  let seed = 621
  const arena = new Combat(
    (x, y) => x > 1 && x < (c === 33 ? 180 : 239) && y > 15 && y < 99,
    () => {},
    () => {},
    () => (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296,
  )
  const near =
      [
        60, 63, 72, 76, 77, 80, 81, 82, 83, 84, 85, 86, 87, 88, 89, 1, 3, 14, 23, 24, 28, 33, 35, 50, 51, 52,
        53, 57,
      ].includes(rootSkill(k)) || [118, 119, 124, 125, 106].includes(k),
    x = k === 26 || c === 17 || c === 33 ? 95 : near ? 91 : 42
  arena.reset(x, 63)
  arena.contract = ex.contract
  arena.hero.hp = stats.hp * (ex.low ? 0.4 : c === 29 ? 0.7 : 1)
  arena.hero.mp = gate === 23 ? stats.mp * 0.25 : stats.mp
  if (gate === 12) arena.shield = stats.shield
  if (gate === 13) arena.shieldWait = 3
  const auto = autoOf(build)
  if (auto !== undefined) arena.circuits = [{ ...build, id: 'trial', driver: 'hold' }]
  arena.training =
    ![80, 81, 82, 69].includes(k) &&
    auto !== 40 &&
    auto !== 43 &&
    ![10, 12, 18, 23, 27, 35, 39].includes(c) &&
    ![19, 22, 24].includes(k)
  const d = near ? 30 : k === 10 ? 33 : [9, 13, 15, 20, 22, 25].includes(k) ? 69 : 104
  const targets = [
    [x + d, 63],
    [Math.min(214, x + d + 39), c === 1 || k === 7 ? 63 : 43],
    [Math.min(223, x + d + 51), 84],
  ]
  if (near) targets.splice(1, 2, [x - 36, 52], [x + 17, 88])
  if (c === 4 || c === 21) targets[2] = [x + 59, 80]
  if (c === 33) targets.splice(0, 3, [37, 63])
  if (c === 17) targets.push([32, 63])
  if (c === 2 || k === 29) targets.push([119, 39])
  if (c === 26) targets.splice(0, 3, [131, 63], [145, 84])
  for (const [tx, ty] of targets) {
    arena.spawn(0, tx, ty, 1)
    const enemy = arena.enemies.at(-1)!
    enemy.wait = k === 24 ? 0.48 : 99
    enemy.hp = enemy.maxHp = 1000
    if (k === 69 && tx === targets[0][0]) enemy.hp = 9
    if ([80, 81, 82].includes(k) && tx === targets[0][0]) {
      enemy.hp = 2
      if (k === 80) enemy.dot = 3
      if (k === 81) enemy.slow = 3
      if (k === 82) enemy.shock = 3
    }
    if (gate === 9) enemy.dot = 3
    if (gate === 11) enemy.curse = 3
    if (gate === 15) enemy.tox = 3
    if (gate === 22) enemy.elite = true
    if (gate === 25) enemy.slow = 3
    if (gate === 26) enemy.shock = 3
    if (c === 45) enemy.shock = 3
    if (c === 46) enemy.dot = 3
    if (c === 47 || k === 56) enemy.slow = 3
    if (c === 49) enemy.curse = 3
    if (c === 48 || k === 55) enemy.tox = 3
    if (c === 10 || (auto === 43 && tx === targets[0][0])) enemy.hp = 1
    if (c === 27) enemy.hp = 120
    if (c === 14) enemy.slow = 3
    if (c === 19) enemy.dot = 3
    if (c === 24) enemy.curse = 3
    if (c === 29 || k === 23) {
      enemy.tox = 3
      enemy.poison = 13
    }
  }
  let frame = 0
  const start = c === 66 || c === 36 ? 45 : 22,
    loop = [6, 8, 13, 14, 17, 19, 25].includes(k) ? 245 : 160
  const demo = maintained(k)
  const trial =
    demo && !stats.auras?.some((x) => x.skill === build.skill)
      ? imbueAuras({ ...stats, mp: stats.capacity ?? stats.mp }, [build], reserve(build))
      : auto === 42 || c === 7
        ? { ...stats, crit: 1, minionCrit: 1 }
        : stats
  return {
    arena,
    step() {
      if (frame === start + 37 && rootSkill(k) === 71) arena.detonate()
      if (frame === start + 7 && k === 89) {
        arena.standard = 8
        arena.plant()
      }
      if (k === 28 && frame === start) {
        arena.spawn(0, x + 49, 75, 1)
        const corpse = arena.enemies.pop()!
        corpse.set('dead', 0.49)
        corpse.hp = 0
        arena.corpses.push(corpse)
      }
      if (k === 59 && frame === start + 13) for (const t of arena.enemies) t.curse = 2
      if (frame === start && auto === 40) arena.hazard(x, 63, 6)
      const cast =
        frame === start ||
        ((rootSkill(k) === 62 ||
          k === 63 ||
          k === 71 ||
          k === 31 ||
          k === 57 ||
          c === 73 ||
          k === 11 ||
          k === 29 ||
          c === 22 ||
          c === 9 ||
          c === 20) &&
          frame > start &&
          frame < 100)
      arena.update(
        1 / 60,
        {
          aim: 0,
          x: rootSkill(k) === 62 && frame > 98 && frame < 135 ? 0.6 : 0,
          y: 0,
          action: [0, 1, 14].includes(gate ?? -1)
            ? frame === start
              ? -1
              : -2
            : demo
              ? rootSkill(k) !== 60 && k !== 65 && (frame === start + 12 || frame === start + 69)
                ? 1
                : -2
              : [70, 75].includes(k) && frame === start + 62
                ? 1
                : auto === 41 && frame >= start && frame < 110
                  ? 2
                  : auto !== undefined
                    ? [42, 43, 45].includes(auto) && frame === start
                      ? 1
                      : -2
                    : cast
                      ? 0
                      : (c === 66 || c === 36) && frame === 2
                        ? 1
                        : -2,
          dash: (gate === 14 && frame === 2) || (auto === 44 && frame === start) || (c === 26 && frame === 2),
        },
        trial,
        [
          build,
          {
            skill: demo ? (k === 87 ? 6 : 3) : k === 70 ? 2 : k === 75 ? 1 : auto !== undefined ? 7 : 6,
            supports: [],
          },
          { skill: 31, supports: [], channel: 'hold' },
        ],
      )
      frame++
      return frame >= loop
    },
  }
}
export function play(canvas: HTMLCanvasElement, ex: Example, render: typeof actor, gear: (Item | null)[]) {
  const ctx = canvas.getContext('2d')!
  ctx.imageSmoothingEnabled = false
  let trial = scene(ex),
    last = performance.now(),
    acc = 0,
    handle = 0
  function draw() {
    ctx.clearRect(0, 0, 240, 100)
    trial.arena.draw(ctx, (k, x, y, a, t, mode, p, flash) => {
      ctx.fillStyle = '#02050bc0'
      ctx.beginPath()
      ctx.ellipse(x, y, 12, 4, 0, 0, Math.PI * 2)
      ctx.fill()
      render(ctx, k, x, y, a, t, mode, p, flash, gear)
    })
    const { hero, cds } = trial.arena
    ctx.save()
    ctx.fillStyle = '#030914cc'
    ctx.fillRect(0, 0, 240, 15)
    ctx.font = 'bold 12px monospace'
    ctx.textAlign = 'left'
    ctx.textBaseline = 'middle'
    for (const [i, label] of [
      'HP ' + Math.floor(hero.hp),
      'MP ' + Math.floor(hero.mp),
      'CD ' + (trial.arena.meters.get('trial')?.cd ?? cds[0]).toFixed(1) + 's',
    ].entries()) {
      ctx.fillStyle = ['#ffa797', '#89dfff', '#f3d194'][i]
      ctx.fillText(label, 8 + 76 * i, 8)
    }
    ctx.restore()
  }
  function reel(now: number) {
    if (!canvas.isConnected) return
    handle = requestAnimationFrame(reel)
    acc += document.hidden ? 0 : (Math.max(0, Math.min(100, now - last)) * 60) / 1000
    last = now
    if (acc < 2 - 1e-6) return
    while (acc >= 2 - 1e-6) {
      for (let i = 0; i < 2; i++) if (trial.step()) trial = scene(ex)
      acc -= 2
    }
    draw()
  }
  draw()
  handle = requestAnimationFrame(reel)
  return () => cancelAnimationFrame(handle)
}
