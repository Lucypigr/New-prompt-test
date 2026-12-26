import {
  categoryOf,
  guide,
  readings,
  show,
  options,
  simulate,
  swapSupport,
  recommendations,
  type Setup,
  type Sample,
  fmt,
} from './lens'
import { supports, skills, autoOf } from './combat'
import { supportIndex } from './codex'
import type { Inventory } from './inventory'
import { specialization, type Item } from './items'
import { rootLink } from './zenith'
const esc = (x: string) => x.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
function compare(a: Sample, b: Sample) {
  const first = readings(a),
    second = readings(b)
  const rows = [...new Set([...first, ...second].map((x) => x.name))]
  return (
    '<table><thead><tr><th>能力</th><th>原配置</th><th>試算後</th></tr></thead><tbody>' +
    rows
      .map((key) => {
        const x = first.find((v) => v.name === key),
          y = second.find((v) => v.name === key)
        const delta = x && y ? +(y.n - x.n).toFixed(3) : 0
        return (
          '<tr><td>' +
          key +
          '</td><td>' +
          (x ? show(x) : '—') +
          '</td><td class="' +
          (!delta ? '' : delta > 0 !== y?.lower ? 'gain' : 'loss') +
          '">' +
          (y ? show(y) : '—') +
          (delta ? ' <small>' + (delta > 0 ? '+' : '') + fmt(delta) + '</small>' : '') +
          '</td></tr>'
        )
      })
      .join('') +
    '</tbody></table>'
  )
}
type Preview = (sample?: Sample, set?: (Item | null)[], support?: number) => void
function controls(
  el: HTMLElement,
  g: Inventory,
  ctx: Setup,
  before: Sample,
  stones: Item[],
  ids: number[],
  preview: Preview,
) {
  const wanted = guide(before).keys
  const score = ({ item, level }: ReturnType<typeof options>[number]) =>
    level > g.level
      ? -1
      : [...item.mods, ...specialization(item)].filter(([key, v]) => v > 0 && wanted.includes(key)).length
  const gear = options(g, ctx).sort((a, b) => score(b) - score(a)),
    links = ctx.raw.supports
  const stored = new Set(g.reserve)
  const choices = stones
    .slice()
    .sort((a, b) => Number(!ids.includes(supportIndex(a.gem))) - Number(!ids.includes(supportIndex(b.gem))))
    .map((o) => ({
      s: supportIndex(o.gem),
      level: o.level,
      quality: o.quality ?? 0,
      place: g.bag.includes(o) ? '行囊' : stored.has(o) ? '倉庫' : '鑲嵌',
    }))
  for (const s of ids) choices.push({ s, level: 1, quality: 0, place: '預覽' })
  const select = (title: string, list: string[]) =>
    '<select aria-label="' +
    title +
    '"><option value="-1">' +
    title +
    '</option>' +
    list.map((v, i) => '<option value="' + i + '">' + esc(v) + '</option>').join('') +
    '</select>'
  el.innerHTML =
    select(
      '試穿持有裝備',
      gear.map(
        ({ item, i, name, level }) =>
          name +
          ' · ' +
          item.name +
          ' Lv.' +
          level +
          (level > g.level ? ' 等級不足' : '') +
          ' ← ' +
          (ctx.set[i]?.name ?? '空位'),
      ),
    ) +
    select(
      '加入輔助',
      choices.map(
        ({ s, level, quality, place }) =>
          place + ' · ' + supports[s].name + ' Lv.' + level + ' / ' + quality + '%',
      ),
    ) +
    (links.length
      ? select(
          '追加到空孔',
          links.map((s) => '替換 ' + supports[s].name),
        )
      : '') +
    '<div aria-live="polite"></div>'
  const [equip, gem, replace] = el.querySelectorAll('select')
  const output = el.querySelector('div')!
  const update = () => {
    const choice = choices[+gem.value],
      item = gear[+equip.value]
    output.replaceChildren()
    if (!choice && !item) {
      preview(before, ctx.set)
      output.textContent = gear.length
        ? '可同時試穿與換輔助，原配置不變。'
        : '行囊與可用倉庫中沒有可試穿的裝備，可先試配輔助。'
      return
    }
    try {
      const raw = choice
        ? swapSupport(ctx.raw, choice.s, choice.level, choice.quality, links[+(replace?.value ?? -1)])
        : ctx.raw
      const after = simulate(g, ctx, item?.item, item?.i, raw)
      const worn = ctx.set.slice()
      if (item) worn[item.i] = item.item
      preview(after, worn, choice?.s)
      output.innerHTML =
        (item && item.level > g.level ? '<p class="loss">等級不足，僅預覽</p>' : '') +
        compare(before, after) +
        (choice ? '<p>' + supports[choice.s].name + ' · ' + supports[choice.s].desc + '</p>' : '') +
        '<p>試算連線 · ' +
        (after.build.supports.map((s) => supports[s].name).join('、') || '無') +
        '</p><p>假設有相容空孔並保留此技能，實穿須重新連孔。常駐啟用與預留依裝備原孔計算。</p>'
    } catch (e) {
      preview(before, ctx.set)
      output.textContent = (e as Error).message
    }
  }
  el.onchange = update
  update()
}
export function mountLens(
  panel: HTMLElement,
  g: Inventory,
  id: number,
  stone: Item | undefined,
  ctx: Setup,
  pair: Sample[],
  mode: number,
  book: boolean,
  preview: boolean,
  warning: string,
  replay: Preview,
) {
  panel.classList.toggle('reading', book)
  const stage = panel.querySelector<HTMLElement>('.showcase')!,
    info = stage.querySelector<HTMLElement>('.info')!
  const active = pair[mode],
    b = active.build,
    k = b.skill,
    sid = supportIndex(id),
    data = guide(active, g.origin)
  const values = readings(active),
    baseline = readings(pair[0])[0]
  const stones = g
    .owned()
    .map((x) => x.o)
    .filter((o) => supportIndex(o.gem) >= 0)
  const owned = stones.map((o) => supportIndex(o.gem))
  const ids = recommendations(k, owned)
  const related = ids.filter((s) => !b.supports.some((i) => rootLink(i) === rootLink(s))).slice(0, 3)
  const stat = stage.querySelector<HTMLElement>('.scaling')!
  const caption = stage.querySelector<HTMLElement>('.caption')!
  const intro = caption.nextElementSibling!
  const rank = stone?.level ?? 1
  stage
    .querySelector('strong')!
    .insertAdjacentHTML(
      'afterend',
      '<small class="rank">' +
        categoryOf(id, rank) +
        '　Lv.' +
        rank +
        ' · 品質 ' +
        (stone?.quality ?? 0) +
        '%</small>',
    )
  stat.innerHTML = values
    .map((v, i) =>
      i === 0
        ? '<b>' + v.name + ' ' + show(v) + '</b>'
        : '<span>' + v.name + ' <strong>' + show(v) + '</strong></span>',
    )
    .join('')
  intro.className = 'description'
  const guideBox = document.createElement('div')
  guideBox.className = 'guidance'
  const manual = autoOf(b) === undefined
  const linked = b.supports
    .map((s, i) => supports[s].name + (i >= b.supports.length - (b.free ?? 0) ? '（附贈）' : ''))
    .join('、')
  const linkLabel = book || preview || !mode ? '試演連線' : '有效連線'
  const main = mode
    ? book
      ? '圖鑑預覽'
      : preview
        ? '模擬配置'
        : '目前構築'
    : stage.querySelector('nav button')!.textContent
  const note =
    '<div class="basis">' +
    main +
    ' · ' +
    skills[k].name +
    (k >= 83 && k <= 89 ? '' : ' · ' + data.element) +
    (manual ? '' : ' · 自動觸發，禁止手施') +
    (active.low ? ' · 低血量' : '') +
    (mode && !preview && !book && k >= 0 && g.ready.some((x) => x.skill === k)
      ? active.stats.auras?.some((x) => x.skill === k)
        ? ' · 啟用中'
        : ' · 未啟用'
      : '') +
    '</div>'
  stat.insertAdjacentHTML('afterbegin', note)
  if (mode)
    stat.insertAdjacentHTML(
      'beforeend',
      '<div class="basis">' +
        stage.querySelector('nav button')!.textContent +
        ' · ' +
        show(baseline) +
        ' ／ ' +
        show(readings(pair[0])[1]) +
        ' ／ ' +
        show(readings(pair[0])[2]) +
        '</div>',
    )
  if (warning && !caption.textContent?.includes(warning))
    caption.textContent = warning + ' · ' + caption.textContent
  if (!warning && caption.textContent?.trim() === '圖鑑試演 · 僅計相容連線') caption.hidden = true
  guideBox.innerHTML =
    '<p>' +
    linkLabel +
    ' · ' +
    (linked || '無') +
    '</p>' +
    (manual ? '' : '<p>' + supports[b.supports.includes(117) ? 117 : autoOf(b)!].desc + '</p>') +
    (sid >= 0
      ? '<p>適用 · ' +
        supports[sid].tags +
        '　' +
        readings(pair[0])
          .slice(0, 3)
          .map((v, i) => v.name + ' ' + show(v) + ' → ' + show(readings(pair[1])[i]))
          .join(' ／ ') +
        '</p>'
      : '') +
    '<p class="muted">依單次效果估算。未計暴擊、敵人狀態或額外命中。' +
    (sid < 0 && pair[0].stats !== pair[1].stats ? '原始欄採 Lv.1 無詞綴長劍，未計裝備、天賦與連線。' : '') +
    '</p>' +
    '<h4>如何提升技能威力</h4><p>' +
    (k >= 83 && k <= 89 ? '' : '基礎 ' + fmt(data.raw) + '。') +
    data.why +
    '</p><p><strong>選裝</strong>　' +
    data.weapon +
    '</p><div class="affixList">' +
    data.lines.map((v) => '<span>' + v + '</span>').join('') +
    '</div><p><strong>天賦</strong>　' +
    data.direction +
    (data.talent ? ' · ' + data.talent.name : '') +
    '</p><p class="muted">' +
    data.avoid +
    '</p>' +
    '<h4>相容輔助</h4>' +
    (related.length ? '' : '目前已連上全部可用種類。') +
    related
      .map(
        (s) =>
          '<p><strong>' +
          (owned.includes(s) ? '持有 · ' : '') +
          supports[s].name +
          '</strong>　' +
          supports[s].desc +
          '</p>',
      )
      .join('') +
    '<h4 class="tryTitle">配裝試算 · ' +
    skills[pair[1].build.skill].name +
    (book ? ' · 圖鑑' : '') +
    '</h4><div class="tryout"></div>'
  const layout = document.createElement('div')
  layout.className = 'intro'
  layout.innerHTML = '<button data-cmd="guide">提升攻略 ↓</button>'
  layout.append(intro)
  if (warning || caption.textContent?.includes('不相容')) info.prepend(layout, caption, stat, guideBox)
  else info.prepend(layout, stat, caption, guideBox)
  const area = guideBox.querySelector<HTMLElement>('.tryout')!
  const init = () => {
    if (!area.childElementCount)
      controls(area, g, ctx, pair[1], stones, recommendations(ctx.raw.skill, owned), replay)
    else area.dispatchEvent(new Event('change'))
  }
  const nav = stage.querySelector('nav')!
  nav.insertAdjacentHTML('beforeend', '<button data-cmd="tryout">配裝試算</button>')
  const button = nav.lastElementChild!
  let previous = 0
  const toggle = (on: boolean) => {
    if (on) previous = info.scrollTop
    panel.classList.toggle('trying', on)
    button.textContent = on ? '返回' : '配裝試算'
    if (on) init()
    else replay()
    info.scrollTop = on ? 0 : previous
  }
  if (panel.classList.contains('trying')) toggle(true)

  stage.addEventListener('compare', () => toggle(!panel.classList.contains('trying')))
}
