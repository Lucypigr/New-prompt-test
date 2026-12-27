import { sky, badge, mark } from './astral'
import { protection, astralInfo } from './items'
import { phials } from './phials'
import { gate } from './dawn'
import { inspect } from './lexicon'
import { pairText, needLevel, profile, baseIndex } from './items'
import { marketLevels, thresholds, stages as tiers } from './mines'
import { stock, order, makeGem } from './market'
import { bases, labels, signed, slots, artId, colors, rares, gem, generate } from './items'
import { activeIds, supportIds, activeIndex, supportIndex } from './codex'
import { skills, supports, compatible } from './combat'
import { comparison } from './compare'
import { weaponText } from './gear'
import { img } from './art'
import { actor } from './actors'
import { play } from './folio'
import { previewStats } from './inventory'
import { legends, imbue, single, type Item } from './items'
import { rootLink } from './zenith'
import { dreams } from './summit'
import { archive, trophies, pact, description } from './regalia'
import type { Inventory } from './inventory'
import './dealer.css'

export function market(g: Inventory, leave: (gems: boolean) => void, marketName = '潮市') {
  const el = document.createElement('section')
  el.id = 'dealer'
  document.body.append(el)
  let against = -1
  const wares = stock(g)
  const gems = [activeIds, supportIds].map((ids) =>
    ids.filter((n) => gate(n) <= g.stage).map((n) => ({ id: 'gem' + n, item: gem(n), stage: 0, cost: 3 })),
  )
  const catalogue = bases.flatMap((row, slot) =>
    row.map((b, i) => ({
      id: b.name,
      item: generate(3, 0, slot, [], {
        base: b.name,
        level: profile(slot, i).min,
        rarity: 0,
        random: () => 0.5,
      }),
      stage: 0,
      cost: 0,
    })),
  )
  let keyword = '',
    category = ''
  const groups = [
    '投射',
    '近戰',
    '暴擊',
    '雙持',
    '火',
    '冰',
    '雷',
    '毒',
    '召喚',
    '圖騰',
    '陷阱',
    '詛咒',
    '位移',
    '引導',
    '持續',
    '觸發',
    '護盾',
    '護甲',
    '閃避',
    '常駐',
    '生命',
    '能量',
    '轉化',
    '旅人',
    '遠征',
    '契約',
    '秘藏',
  ]
  const detail = (it: Item) =>
    it.legend !== undefined
      ? legends[it.legend].desc + ' · 常見 · 一般怪 0.9%／精英 5.2%／首領 29% 為傳奇，依底材決定'
      : description(it)
  const book = [...archive, ...trophies, ...dreams].map((s) => ({
    id: s.id,
    item: generate(4, 2, s.slot, [], { seal: s.id, random: () => 0.5 }),
    stage: 0,
    cost: 0,
  }))
  for (const i of legends.keys()) {
    const base = bases[0].find((b) => b.unique === i) ?? bases[0][0]
    book.push({
      id: 'old' + i,
      item: generate(6, 1, 0, [], {
        rarity: 3,
        base: base.name,
        level: 32,
        random: () => (i < 3 ? (i + 0.5) / 3 : 0.5),
      }),
      stage: 0,
      cost: 0,
    })
  }
  // Compare only fixed properties. A found item's random affixes stay unknown.
  for (const { item } of book) {
    item.mods.splice(1, item.affixes.length)
    item.affixes = []
    item.sockets = []
  }
  const index = book.map((l) => l.item.name + ' ' + detail(l.item))
  let library = 0,
    mode = 0,
    stage = g.stage,
    slot = -1,
    selected = 0,
    confirm = false,
    fit = false
  function close(gems = false) {
    el.remove()
    leave(gems)
  }
  function render(note = '', keepList = false) {
    const guide = mode === 3 && !library
    const list = (
      mode === 0
        ? wares.filter((l) => l.stage === stage)
        : mode === 3
          ? library
            ? catalogue
            : book.filter((_, i) => index[i].includes(keyword) && index[i].includes(category))
          : gems[mode - 1]
    ).filter((l) =>
      mode === 2 && fit
        ? g.builds.some((b) => compatible(b.skill, supportIndex(l.item.gem)))
        : slot === -1 || slot === l.item.slot,
    )
    const lot = list[selected],
      it = lot?.item,
      locked = stage > g.stage && mode === 0
    const buttons = (items: string[], name: string, n: number) =>
      items
        .map(
          (t, i) =>
            '<button data-' + name + '="' + i + '" class="' + (n === i ? 'lit' : '') + '">' + t + '</button>',
        )
        .join('')
    const sale = mode !== 3 && it
    const sold = lot && g.sold.includes(lot.id)
    const price = locked ? '未解鎖' : sold ? '已售出' : (confirm ? '確認支付' : '購買') + ' ◇' + lot?.cost
    const info =
      it?.gem === undefined
        ? undefined
        : mode === 1
          ? skills[activeIndex(it.gem)]
          : supports[supportIndex(it.gem)]
    const compatibleNames =
      mode === 2 && it
        ? g.builds.filter((b) => compatible(b.skill, supportIndex(it.gem))).map((b) => skills[b.skill].name)
        : []
    const requirement = '戰役最高通關層數 ＋ 已通關異境種類'
    const hint =
      mode === 3
        ? library
          ? '顯示底材固定加成 · 孔數另受物等限制'
          : list.length + ' / ' + book.length + ' 件 · 比較僅含固定屬性'
        : mode === 0
          ? locked
            ? requirement + ' ≥ ' + thresholds[stage]
            : '每次通關換貨 · ' +
              (g.stage < 3 ? '下階需' + requirement + ' ≥ ' + thresholds[g.stage + 1] : '已解鎖全階')
          : '晶石工坊直購 · 全職業共用配方'
    function stockInfo(item: Item) {
      const mods = item.mods.map(([k, n], i) => {
        const a = item.affixes[i - 1]
        return (
          (a ? mark(item, a) + a.name + ' T' + a.tier + ' ' : '') +
          labels[k] +
          signed(k, n) +
          (a ? pairText(a) : '')
        )
      })
      return (
        '<div class="shopLevel">' +
        rares[item.rarity] +
        ' · 物等 ' +
        item.level +
        ' · 需 Lv.' +
        needLevel(item) +
        '</div>' +
        comparison(g, item, against, '<p>' + mods.join(' · ') + '</p>')
      )
    }
    function productInfo(item: Item) {
      if (info)
        return (
          info.tags +
          ' · ' +
          info.desc +
          (mode === 2 ? '<p>目前相容 · ' + (compatibleNames.join('、') || '無') + '</p>' : '')
        )
      const base = profile(item.slot, baseIndex(item))
      const reference =
        '<button id="dealerGuide">詞綴圖鑑</button> ' +
        (mode === 3 ? '需 Lv.' + needLevel(item) : '') +
        protection(base) +
        astralInfo(item) +
        weaponText(item)
      if (mode === 0) return stockInfo(item) + reference
      if (library)
        return (
          reference +
          '固定 · ' +
          labels[item.mods[0][0]] +
          signed(...item.mods[0]) +
          '<p>孔數上限 ' +
          bases[item.slot].find((b) => b.name === item.base)!.cap +
          '</p>'
        )
      return (
        reference +
        detail(item) +
        '<p>固有 ' +
        item.mods.map(([k, n]) => labels[k] + signed(k, n)).join(' · ') +
        '</p><button id="tryOath">技能試演</button><div id="oathStage"></div><details><summary>換裝比較</summary>' +
        comparison(g, item, against) +
        '</details>'
      )
    }
    const sidebar = `${it ? `<div class="product">${img(artId(it), it)}<strong style="color:${sky(it)?.color ?? colors[it.rarity]}">${badge(it) + it.name}</strong></div><div class="details">${productInfo(it)}</div>` : ''}
 <output>${note}</output><nav>${sale ? '<button id="purchase" class="lit" ' + (locked || sold || lot.cost > g.funds ? 'disabled' : '') + '>' + price + (lot.cost > g.funds && !locked && !sold ? ' · 不足' : '') + '</button>' : ''}${confirm ? '<button id="cancelLot">取消</button>' : mode === 1 || mode === 2 ? '<button id="workshop">工坊</button>' : ''}</nav>`
    if (keepList) {
      el.querySelector('aside')!.innerHTML = sidebar
      el.querySelector('.lots .lit')?.classList.remove('lit')
      el.querySelector('[data-lot="' + selected + '"]')?.classList.add('lit')
    } else {
      el.innerHTML = `<header><img src="./dealer.png" alt="">${marketName} · ◇${g.funds}<nav>${buttons(['裝備', '主動', '輔助', '裝備圖鑑'], 'mode', mode)}</nav><button id="vialShop">藥水</button><button id="leaveShop">返回 ×</button></header>
 <div class="booth"><section>
 ${mode === 3 ? '<nav>' + buttons(['傳奇', '全部底材'], 'library', library) + '</nav>' : ''}
 ${
   mode === 0
     ? '<nav>' +
       buttons(
         tiers.map((v, i) => v + ' ' + marketLevels[i] + (i > g.stage ? ' ◇' : '')),
         'stage',
         stage,
       ) +
       '</nav>'
     : ''
 }
 ${mode === 0 || mode === 3 ? '<nav>' + buttons(['全', ...slots], 'slot', slot + 1) + '</nav>' : mode === 2 ? '<button id="fit">' + (fit ? '✓ ' : '') + '目前相容</button>' : ''}
  ${guide ? `<form class="hunt"><input type="search" placeholder="名稱、效果、來源" aria-label="搜尋傳奇" maxlength="28"><select aria-label="流派"><option value="">全流派</option>${groups.map((n) => '<option>' + n + '</option>').join('')}</select><button>搜尋</button></form>` : ''}
 <small>${hint}</small><div class="lots">${list.map((l, j) => '<button data-lot="' + j + '" class="' + (selected === j ? 'lit' : '') + '" style="color:' + (sky(l.item)?.color ?? colors[l.item.rarity]) + '">' + img(artId(l.item)) + '<span>' + badge(l.item) + (l.item.seal ? l.item.name.split('・')[0] : l.item.name) + '<small>' + (mode === 3 ? (library ? slots[l.item.slot] : l.item.base) : g.sold.includes(l.id) ? '已售出' : '◇ ' + l.cost) + '</small></span></button>').join('') || '目前沒有相符商品'}</div></section>
 <aside>${sidebar}</aside></div>`
      const form = el.querySelector<HTMLFormElement>('.hunt')
      if (form) {
        const input = form.querySelector('input')!,
          select = form.querySelector('select')!
        input.value = keyword
        select.value = category
        const filter = () => {
          category = select.value
          keyword = input.value.trim()
          selected = 0
          render()
        }
        select.onchange = filter
        input.addEventListener('search', filter)
        form.onsubmit = (e) => {
          e.preventDefault()
          filter()
        }
      }
      el.querySelector('#vialShop')!.addEventListener('click', () => phials(g, true, () => render()))
      el.querySelector('#leaveShop')!.addEventListener('click', () => close())
      el.querySelector('#workshop')?.addEventListener('click', () => close(true))
    }
    el.querySelectorAll<HTMLButtonElement>(keepList ? 'aside button' : 'button').forEach((b) => {
      if (b.closest('form') || b.id === 'leaveShop' || b.id === 'workshop') return
      b.onclick = () => {
        if (!b.isConnected) return
        const d = b.dataset
        if (d.vs !== undefined) {
          against = +d.vs
          const panel = el.querySelector('.details')!
          const scroll = panel.scrollTop
          render('', true)
          if (mode === 3) {
            const fold = el.querySelector<HTMLDetailsElement>('.details > details:has(.versus)')
            if (fold) fold.open = true
            el.querySelector('.details')!.scrollTop = scroll
          }
          return
        }
        against = -1
        if (b.id === 'tryOath') {
          const stage = el.querySelector<HTMLElement>('#oathStage')!
          const set = g.equipped.slice()
          if (it.slot === 0 && !single(it)) set[8] = null
          set[it.slot] = it
          const mark = pact(it)?.design
          const link = mark?.link ?? (it.legend === undefined ? undefined : legends[it.legend].innate)
          const gate = mark?.gate
          if ((gate === 0 || mark?.trade === 0) && !set[8] && single(set[0]))
            set[8] = generate(1, 0, 0, [], { base: '暮鋼長劍', rarity: 0, level: 32, random: () => 0.5 })
          const st = previewStats(g.level, set, g.gift, g.talents, [])
          if (gate === 12 || gate === 13) st.shield = Math.max(st.shield, 25)
          if (gate === 24) st.auras = [{ skill: 83, supports: [] }]
          if (gate === 8) st.crit = 1
          const dream = dreams.findIndex((s) => s.id === it.seal)
          if (dream === 0) st.crit = 1
          const skill =
            dream >= 0
              ? [3, 2, 37, 6, 74, 4, 0][dream]
              : link !== undefined
                ? skills.findIndex(
                    (_, k) =>
                      compatible(k, link) &&
                      imbue({ skill: k, supports: [] }, set[0], set).supports.includes(link),
                  )
                : ([3, 5, 6, 3, 0, 31, 9, 8, 2, 0, 3, 15, 0, 1, 3, 4, 0, 1, 2, 4, 3, 0, 0, 0, 0, 1, 2, 1][
                    gate ?? -1
                  ] ?? 0)
          if (skill < 0) {
            stage.textContent = '目前裝備優先共鳴，請先卸下其他共鳴裝備'
            return
          }
          const build = imbue({ skill, supports: dream === 1 ? [42] : [] }, set[0], set)
          stage.innerHTML =
            '<small>' +
            ([0, 1, 14].includes(gate ?? -1) ? '普通攻擊' : skills[skill].name) +
            ' · ' +
            (build.source ?? '單技') +
            ' · 試穿主欄，模擬觸發條件。</small><canvas width="240" height="100"></canvas>'
          play(
            stage.querySelector('canvas')!,
            {
              build,
              stats: st,
              title: it.name,
              condition: link === undefined ? -1 : rootLink(link),
              low: gate === 10,
              contract: -1,
              oathGate: gate,
            },
            actor,
            set,
          )
          stage.scrollIntoView({ block: 'nearest' })
          return
        }
        if (b.id === 'dealerGuide') return inspect(g, it)
        if (b.id === 'purchase') {
          if (!confirm) {
            confirm = true
            return render()
          }
          confirm = false
          const receipt = g.receipt(),
            err = it.gem === undefined ? order(g, lot.id) : makeGem(g, it.gem)
          return render(err || it.name + ' 已入袋 · ' + receipt())
        }
        confirm = false
        if (d.mode !== undefined) {
          mode = +d.mode
          slot = -1
          selected = 0
        }
        if (d.library !== undefined) {
          library = +d.library
          selected = 0
        }
        if (d.stage !== undefined) {
          stage = +d.stage
          selected = 0
        }
        if (d.slot !== undefined) {
          slot = +d.slot - 1
          selected = 0
        }
        if (b.id === 'fit') {
          fit = !fit
          selected = 0
        }
        if (d.lot !== undefined) selected = +d.lot
        render('', guide && d.lot !== undefined)
      }
    })
    el.querySelector('[data-lot].lit')?.scrollIntoView({ block: 'nearest' })
  }
  render(
    [
      '渡口新到的貨，先挑趁手的。',
      '獵人的皮甲，沾著蕨葉香。',
      '這批貨剛過爐，慢慢挑。',
      '星光會照出器物的暗紋。',
    ][g.village],
  )
}
