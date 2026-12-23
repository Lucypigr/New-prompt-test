import { byId } from './regalia'
import {
  Combat,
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

type Example = { build: Build; stats: Stats; title: string; condition: number; low: boolean; contract: number }
const demos = [
  0, 0, 2, 0, 1, 0, 0, 2, 3, 0, 0, 0, 0, 0, 0, 8, 0, 0, 0, 1, 0, 1, 0, 0, 0, 0, 3, 0, 0, 4, 0, 3, 2, 0, 0, 0, 1, 8,
  10, 0,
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
  const links = current?.skill === k && (sid < 0 || match) ? current.supports.filter((i) => i !== sid) : []
  const condition = sid
  const make = (title: string, list: number[], base = false): Example => {
    const b = { skill: k, supports: list }
    return {
      build: base ? b : apply(imbue(b, weapon)),
      stats: base ? calculate(1, []) : stats,
      title,
      condition,
      contract: base ? -1 : contract,
      low: !base && (low || sid === 39),
    }
  }
  return sid < 0
    ? [make('原始', [], true), make('構築', links)]
    : [make('加入前', links), make('加入後', [...links, sid])]
}
const fmt = (v: number) => String(+v.toFixed(3))
export function numbers({ build: b, stats: st, low }: Example) {
  const k = b.skill,
    s = b.supports,
    r = radiusScale(s, st),
    t = durationScale(s),
    cd = cooldown(b, st),
    e = element(b)
  const rows: Record<string, string> = {}
  const put = (key: string, v: string | number) => (rows[key] = typeof v === 'number' ? fmt(v) : v)
  put('單擊基準', directDamage(b, st))
  if (st.bonus && Object.keys(st.bonus).length) {
    const bare = directDamage(b, { ...st, bonus: undefined })
    if (bare !== directDamage(b, st)) put('天賦技能修正', fmt((directDamage(b, st) / bare - 1) * 100) + '%')
    put('自然回能 / 秒', st.rules?.includes('furnace') ? 0 : 11 + (st.bonus.flow ?? 0))
    put('暴擊倍率', 1.95 + (st.bonus.impact ?? 0))
    if (k === 6 || k === 17) put('召喚上限', st.rules?.includes('host') ? 4 : 3)
    if (st.bonus.rot) put('灼毒跳傷倍率', 1 + st.bonus.rot)
  }
  if (s.includes(5)) put('重複施放', '62% / 0.29秒')
  if (s.includes(7)) put('次級雷弧', '52%')
  if (s.includes(10)) put('擊殺餘波', '68%')
  if (s.includes(11)) put('二次爆炸', '61%')
  if (s.includes(14)) put('冰緩雷環', '55%')
  if (s.includes(19)) put('冰爆', '64%')
  if (s.includes(26)) put('閃避雷擊', '85%')
  if (s.includes(28)) put('額外毒素', '42%')
  if (s.includes(32)) put('星芒', '4 × 26%')
  if (s.includes(34)) put('延時火雷', '65% / 0.7秒')
  if (s.includes(36)) put('獻祭爆炸', '125%')
  if (s.includes(38)) put('起點爆炸', '65%')
  put('消耗能量', cost(b, low))
  put('冷卻 秒', cd)
  put('施速倍率', fmt(st.haste) + '×')
  put('施法動畫 秒', 0.25 / st.haste)
  put('起手 秒', 0.065 / st.haste)
  put('動作鎖 秒', 0.22 / st.haste)
  put('暴擊率', fmt(st.crit * 100) + '%')
  put('屬性', ['火', '冰', '雷', '物理', '毒', '地裂', '幽', '奧'][e])
  const radius = [
    28, 66, 0, 53, 0, 33, 0, 0, 0, 56, 32, 0, 32, 54, 58, 62, 0, 0, 45, 78, 43, 0, 104, 61, 51, 64, 0, 0, 80, 0,
  ][k]
  if (radius) put('半徑', radius * r)
  const range: Record<number, number> = { 2: 188, 5: 133, 7: 214, 8: 135, 11: 192, 18: 158, 29: 165 }
  if (range[k]) put('射程', range[k])
  if (k === 7 || k === 11) put('束半寬', k === 7 ? 12 * r : fmt(9 * r) + '–' + fmt(12 * r))
  const duration: Record<number, number> = {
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
  const interval: Record<number, number> = {
    3: 0.17,
    6: 0.64,
    8: 0.5,
    13: 0.5,
    14: 0.5,
    17: 0.8,
    19: 0.5,
    25: 0.65,
  }
  if (interval[k])
    put(
      '間隔 秒',
      (interval[k] * (s.includes(37) ? 0.7 : 1)) /
        ((k === 6 || k === 17) && st.cores?.includes('heir') ? Math.max(1, Math.min(1.6, st.haste)) : 1),
    )
  if (skills[k].tags.includes('投射')) {
    put('正向／環射', missiles(k, s, st) + ' 枚')
    put(
      '飛速',
      (k === 0 ? 222 : k === 4 ? 205 : k === 27 ? 245 : 200) *
        (s.includes(9) ? 1.32 : 1) *
        (s.includes(16) ? 0.85 : 1),
    )
    put(
      '穿透',
      (k === 27 ? 5 : k === 4 ? 1 : 0) + (s.includes(1) ? 3 : 0) + (st.cores?.includes('piercer') ? 2 : 0),
    )
  }
  if (k === 6 || k === 17) put('追擊速度', s.includes(9) ? 171 : 117)
  if (k === 12) {
    put('落點距離', '42/84/126')
    put('落下 秒', '0.2/0.36/0.52')
  }
  if (k === 17) put('幽矢飛速', 248)
  if (k === 27) put('折返 秒', 0.5)
  if (k === 5) put('震波間距', 31)
  if (k === 9) put('定身 秒', 1)
  if (k === 8 || k === 9) put('放置距離', 53)
  if ([13, 19, 20, 25].includes(k)) put('放置距離', 61)
  if (k === 15) put('施術距離', 66)
  if (k === 23) put('收割回復', 3)
  const jumps = (k === 2 ? 1 : 0) + (s.includes(2) ? 2 : 0) + (e === 2 && st.cores?.includes('relay') ? 2 : 0)
  if (jumps) {
    put('跳躍衰減', '×75%')
    put('跳躍次數', jumps)
  }
  if (st.cores?.includes('bloodwell') && !low) put('施法後', '生命 −4，能量 +5')
  if (skills[k].tags.includes('投射')) put('齊射再中', k === 4 ? '45%' : '23%')
  if (k === 15 || k === 22) put('詛咒承傷', '+28%')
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
  if (k === 2 || s.includes(2)) put('跳躍次數', Number(k === 2) + (s.includes(2) ? 2 : 0))
  if (s.includes(13)) put('消耗生命', 6)
  if (s.includes(17)) put('逆射', '1 × 70%')
  if (s.includes(25)) put('靜止／移動', '145/75%')
  if (s.includes(30)) put('遠／近', '145/80%')
  if ([0, 1, 2, 4].includes(e)) {
    put('異常 秒', [2, 1.6, 1.5, 0, 3][e] * (s.includes(8) ? 1.7 : 1))
    put('異常效果', ['19%/秒', '緩速', '承傷+24%', '', '36%/秒'][e])
  }
  return rows
}
export function showcase(id: number, pair: Example[], mode: number, note: string) {
  const sid = supportIndex(id),
    k = pair[0].build.skill,
    skill = skills[k],
    info = sid < 0 ? skill : supports[sid]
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
  const allowed = sid < 0 ? '' : skills.filter((_, i) => compatible(i, sid)).map((v) => v.name)
  const fit = allowed
    ? '<p>可連線 · ' + (allowed.length === skills.length ? '全部主動技能' : allowed.join('、')) + '</p>'
    : ''
  const bonus = full.supports.slice(full.supports.length - (full.free ?? 0)).map((i) => supports[i].name)
  const free = full.free ? '內建或樓層 · ' + bonus.join('、') + '。' : ''
  const warning = cost(pair[mode].build, pair[mode].low) > pair[mode].stats.mp ? '能量上限不足，無法施放。' : ''

  const details = full.supports
    .filter((i) => i !== sid)
    .map((i) => '<p>' + supports[i].name + ' · ' + supports[i].desc + '</p>')
    .join('')
  return (
    '<section class="showcase"><div class="identity effect">' +
    img(effect(id)) +
    '<div><strong>' +
    info.name +
    '</strong><small>' +
    (sid < 0 ? '主動' : '輔助 · ' + skill.name) +
    '　' +
    skill.tags +
    '</small></div></div><canvas width="240" height="100" aria-label="' +
    skill.name +
    ' 循環試演"></canvas><nav>' +
    pair
      .map(
        (x, i) =>
          '<button class="' + (i === mode ? 'glit' : '') + '" data-cmd="mode:' + i + '">' + x.title + '</button>',
      )
      .join('') +
    '</nav><div class="info"><div class="caption">' +
    (sid < 0 ? '' : '示範 ' + skill.name + ' ') +
    (setups[sid] || '') +
    note +
    warning +
    '</div><p>' +
    info.desc +
    '</p><table><thead><tr><th>數值</th><th>' +
    pair[0].title +
    '</th><th>' +
    pair[1].title +
    '</th></tr></thead><tbody>' +
    rows +
    '</tbody></table><p>基準未計暴擊、目標狀態與條件倍率。' +
    (pair[1].low ? '低血量試演。' : '') +
    (full.tax ? '契約能耗 ×1.25。' : '') +
    free +
    (pair[1].stats.cores ?? []).map((id) => '<br>' + byId.get(id)!.name + ' · ' + byId.get(id)!.desc).join('') +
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
  let seed = 621
  const arena = new Combat(
    (x, y) => x > 1 && x < (c === 33 ? 180 : 239) && y > 15 && y < 99,
    () => {},
    () => {},
    () => (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296,
  )
  const near = [1, 3, 14, 23, 24, 28].includes(k),
    x = k === 26 || c === 17 || c === 33 ? 95 : near ? 91 : 42
  arena.reset(x, 63)
  arena.contract = ex.contract
  arena.hero.hp = stats.hp * (ex.low ? 0.4 : c === 29 ? 0.7 : 1)
  arena.hero.mp = stats.mp
  arena.training = ![10, 12, 18, 23, 27, 35, 39].includes(c) && ![19, 22, 24].includes(k)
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
    if (c === 10) enemy.hp = 1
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
  const start = c === 36 ? 45 : 22,
    loop = [6, 8, 13, 14, 17, 19, 25].includes(k) ? 245 : 160
  const trial = c === 7 ? { ...stats, crit: 1 } : stats
  return {
    arena,
    step() {
      if (k === 28 && frame === start) {
        arena.spawn(0, x + 49, 75, 1)
        const corpse = arena.enemies.pop()!
        corpse.set('dead', 0.49)
        corpse.hp = 0
        arena.corpses.push(corpse)
      }
      const cast =
        frame === start ||
        ((k === 11 || k === 29 || c === 22 || c === 9 || c === 20) && frame > start && frame < 100)
      arena.update(
        1 / 60,
        { aim: 0, x: 0, y: 0, action: cast ? 0 : c === 36 && frame === 2 ? 1 : -2, dash: c === 26 && frame === 2 },
        trial,
        [build, { skill: 6, supports: [] }],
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
      'CD ' + cds[0].toFixed(1) + 's',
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
