import { comparison } from './compare'
import './stronghold.css'
import { img, packed } from './art'
import { crystal } from './crystal'
import { sky } from './astral'
import { artId, shape, colors as rarity, rares, slots, modText, type Item } from './items'
import { isActive } from './codex'
import { area, type Inventory } from './inventory'
import { colors, pageOf, cellOf, limit, materials, price } from './warehouse'
const esc = (s: string) => s.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('"', '&quot;')
const icon = (o: Item) => img(packed(artId(o)), o)
const categories = ['全部', '裝備', '傳奇', '主動', '輔助', '星器', '腐化', '保護', ...slots]
function matches(o: Item, n: number) {
  switch (n) {
    case 0:
      return true
    case 1:
      return o.slot >= 0
    case 2:
      return o.rarity === 3 && o.slot >= 0
    case 3:
      return isActive(o.gem)
    case 4:
      return o.gem !== undefined && !isActive(o.gem)
    case 5:
      return !!o.sky
    case 6:
      return o.abyss !== undefined
    case 7:
      return !!o.locked
    default:
      return o.slot === n - 8
  }
}
const mark = (o: Item) =>
  [sky(o)?.name, o.abyss !== undefined ? '腐化' : '', o.locked ? '保護' : ''].filter(Boolean).join(' ')
const summary = (o: Item) =>
  [o.slot < 0 ? o.base : rares[o.rarity] + ' ' + slots[o.slot], 'Lv.' + o.level, mark(o)]
    .filter(Boolean)
    .join(' · ')
const catalog = (o: Item) =>
  [
    o.name,
    o.base,
    summary(o),
    modText(o.mods),
    ...o.affixes.map((a) => a.name),
    ...o.sockets.map((s) => s.gem?.name),
  ]
    .join(' ')
    .toLowerCase()
export function currency(i: number) {
  if (i >= 19) return crystal(i - 3) || img(54)
  if (i >= 3) return `<i class="mint" style="background-position:${((i - 3) * 100) / 15}% center"></i>`
  const [a, b, path] = [
    ['#ff8647', '#fff5aa', 'M3 11V7H5V9H6V5H8V1H9V3H11V6H13V12H11V14H5V12H3ZM7 12H10V9H9V7H8V10H7Z'],
    ['#99d8ff', '#ffefde', 'M2 11V8H3V6H5V5H8V7H9V5H11V7H13V9H14V12H12V14H4V13H2ZM10 1H12V3H10ZM4 2H6V4H4Z'],
    ['#9a7aff', '#afffff', 'M7 1H9V3H11V5H13V7H15V9H13V11H11V13H9V15H7V13H5V11H3V9H1V7H3V5H5V3H7Z'],
  ][i]
  return `<svg viewBox="0 0 16 16" shape-rendering="crispEdges"><path fill="${a}" d="${path}"/><path fill="${b}" d="M5 8h2V6h2V4h1v4H8v2H5ZM10 10h2v2h-2Z"/><path fill="#121129" opacity=".4" d="M4 11h3v1h4v-1h2v2H5Z"/></svg>`
}
let last = 0
export function stronghold(g: Inventory, done: () => void) {
  const root = document.createElement('dialog')
  root.id = 'stronghold'
  document.body.append(root)
  let page = Math.min(last, g.pages.length - 1),
    selected: Item | undefined,
    quick = false,
    bank = false,
    coin = 0,
    query = '',
    filter = 0,
    offset = 0,
    note = '',
    popup = '',
    pending = false
  const el = (id: string) => root.querySelector<HTMLElement>('#wh' + id)!
  const input = (id: string) => <HTMLInputElement>el(id)
  const scroll = (id: string) => el(id)?.scrollTop || 0
  const name = (i: number) => (i < 0 ? '暫存' : esc(g.pages[i].name))
  const options = (chosen: number) =>
    g.pages
      .map(
        (p, i) => `<option value="${i}" ${i === chosen ? 'selected' : ''}>${i + 1} · ${esc(p.name)}</option>`,
      )
      .join('')
  const button = (id: string, s: string, on = false, off = false) =>
    `<button data-op="${id}" class="${on ? 'lit' : ''}" ${off ? 'disabled' : ''}>${s}</button>`
  const index = new WeakMap<Item, string>()
  function searchable(o: Item) {
    if (!index.has(o)) index.set(o, catalog(o))
    return index.get(o)!
  }
  let visible: Item[] = []
  function item(o: Item, style = '') {
    const i = visible.push(o) - 1
    return `<button data-item="${i}" aria-label="${esc(o.name)}" style="--r:${rarity[o.rarity]};${style}" class="relic ${o === selected ? 'focus' : ''}">${icon(o)}${style ? (o.locked ? '<b>◆</b>' : '') : `<span>${esc(o.name)}<small>${name(pageOf(o))} · Lv.${o.level}</small></span>`}</button>`
  }
  function pack(list: Item[], cols: number, rows: number) {
    return `<div class="lattice" style="--cols:${cols};--rows:${rows}">${list
      .map((o) => {
        const [w, h] = shape(o),
          p = cols === 8 ? o.pos : cellOf(o)
        return item(
          o,
          `grid-column:${(p % cols) + 1}/span ${w};grid-row:${1 + Math.floor(p / cols)}/span ${h};--min:${Math.min(w, h)}`,
        )
      })
      .join('')}</div>`
  }
  let against = -1
  function inventory() {
    const o = selected,
      inBag = o && g.bag.includes(o)
    const subset = g.reserve.filter((o) => pageOf(o) === page)
    const search = query.trim() || filter || pending
    const result = search
      ? g.reserve.filter(
          (it) =>
            (!pending || it.pos === -1) &&
            matches(it, filter) &&
            (!query.trim() || searchable(it).includes(query.trim().toLowerCase())),
        )
      : []
    offset = Math.min(offset, Math.max(0, Math.floor((result.length - 1) / 24) * 24))
    return `<section class="shelves">
 <nav style="--accent:${colors[g.pages[page].color]}">${button('prev', '‹', false, !page)}<select aria-label="倉庫頁" id="whPage">${options(page)}</select>${button('next', '›', false, page === g.pages.length - 1)}<b>${subset.reduce((a, o) => a + area(o), 0)}/144</b>${button('label', '編輯')}${button('sort', '整理')}</nav>
 <nav><input type="search" id="whSearch" aria-label="跨頁搜尋" placeholder="搜尋所有頁 · 名稱、詞綴" value="${esc(query)}"><select aria-label="分類" id="whType">${categories.map((s, i) => `<option value="${i}" ${i === filter ? 'selected' : ''}>${s}</option>`).join('')}</select>${button('pending', '暫存 ' + g.pending.length, pending)}</nav>
 <div id="whGrid">${
   search
     ? `<nav>${button('reset', '回倉頁')}<span>${result.length} 件</span>${button('less', '‹', false, !offset)}${Math.floor(offset / 24) + 1} / ${Math.max(1, Math.ceil(result.length / 24))}${button('more', '›', false, offset + 24 >= result.length)}</nav><div class="results">${result
         .slice(offset, offset + 24)
         .map((o) => item(o))
         .join('')}</div>`
     : pack(subset, 12, 12)
 }</div>
 </section><section class="satchel"><nav><strong>行囊</strong>${g.bag.reduce((n, o) => n + area(o), 0)}/56 ${button('quick', quick ? '快存取 ✓' : '快存取', quick)}</nav>
 <div id="whBag">${pack(g.bag, 8, 7)}</div>
 ${o ? `<div class="inspect ${o.slot >= 0 ? (inBag ? 'checks fromBag' : 'checks') : ''}"><div class="meta">${o.slot >= 0 ? icon(o) : ''}<b style="color:${rarity[o.rarity]}">${esc(o.name)}</b> · ${summary(o)}${o.slot >= 0 ? comparison(g, o, against) : ''}<small>${esc(modText(o.mods))} ${o.gem !== undefined ? '品質 ' + (o.quality ?? 0) + '%' : o.sockets.map((s, i) => (i && s.group === o.sockets[i - 1].group ? '━' : ' ') + s.type + (s.gem ? '〔' + esc(s.gem.name) + '〕' : '')).join('')}</small></div><nav>${inBag ? button('store', '存入本頁', true) : button('take', '提領', true) + '<select id="whTo" aria-label="移動目的頁">' + options(pageOf(o) === page ? (page + 1) % g.pages.length : page) + '</select>' + button('move', '移頁')}${button('clear', '×')}</nav></div>` : ''}</section>`
  }
  function money() {
    const pocket = g.carried,
      stored = g.bank[coin]
    return `<section id="whGrid" class="riches">${materials.map(([s], i) => button('coin' + i, currency(i) + `<span>${s}<small>${pocket[i]} ／ ${g.bank[i]}</small></span>`, i === coin)).join('')}</section>
 <section class="cash"><strong>${currency(coin)} ${materials[coin][0]}</strong><p>${materials[coin][1]}</p><div>隨身 ${pocket[coin]}　倉庫 ${stored}</div><b>可用 ${g.available(coin)}</b><nav><input aria-label="提領數量" id="whCount" type="number" inputmode="numeric" min="1" max="${stored}" value="1">${button('max', '全部')}${button('withdraw', '提領', false, !stored)}</nav>${button('bank', '一鍵存入全部通貨', true, !pocket.some(Boolean))}<small>村內先扣隨身，不足再扣倉庫。</small></section>`
  }
  function draw(reset = false) {
    const top = scroll('Grid'),
      bag = scroll('Bag'),
      cash = root.querySelector('.cash')?.scrollTop || 0
    visible = []
    const current = g.pages[page],
      count = g.pages.length
    root.innerHTML = `<header><strong>永久倉庫</strong>${button('items', '倉頁 ' + count, !bank)}${button('money', '通貨', bank)}${count < limit ? button('buy', '＋ 擴充') : ''}${button('close', '返回 ×')}</header>
 <main>${bank ? money() : inventory()}</main><output role="status">${g.failed ? '存檔失敗 · 請檢查儲存空間或重新載入' : esc(note) || (bank ? '通貨數量 · 隨身 ／ 倉庫' : quick ? '快存取 · 點行囊存入本頁，點庫藏直接提領' : '點選物品查看詳情 · 開啟快存取可單點轉移')}</output>
 ${popup ? `<div class="veil"><section>${popup === 'buy' ? `<strong>開啟第 ${count + 1} 頁 · 144 格</strong><p>餘燼 ${g.funds} → ${Math.max(0, g.funds - price(count))}（含倉庫 ${g.bank[0]}）</p>${button('confirm' + count, '支付 ' + price(count) + ' 餘燼', true, g.funds < price(count))}` : `<strong>第 ${page + 1} 頁 · 名稱與色標</strong><input id="whName" maxlength="12" aria-label="倉頁名稱" value="${name(page)}"><nav>${colors.map((c, i) => `<label style="--dot:${c}"><input type="radio" name="tone" aria-label="色標 ${i + 1}" value="${i}" ${i === current.color ? 'checked' : ''}></label>`).join('')}</nav>${button('apply', '儲存', true)}`}${button('cancel', '取消')}</section></div>` : ''}`
    if (!reset) el('Grid').scrollTop = top
    if (!bank) el('Bag').scrollTop = bag
    else root.querySelector('.cash')!.scrollTop = cash
    if (popup) {
      root.querySelector('main')!.inert = true
      root.querySelector('header')!.inert = true
    }
  }
  function turn(i: number) {
    bank = false
    last = page = i
    pending = false
    query = ''
    filter = offset = 0
    selected = undefined
    draw(true)
  }
  function exchange(o: Item, source: boolean, to = page) {
    const ok = source ? g.deposit(o, to) : g.recover(o)
    note = ok
      ? o.name + (source ? ' → ' + g.pages[to].name : ' → 行囊')
      : source
        ? '倉頁空間不足或已在此頁'
        : '行囊空間不足'
    if (ok) selected = undefined
    draw()
  }
  root.onchange = (e) => {
    const target = e.target as HTMLSelectElement
    if (target.id === 'whPage') turn(+target.value)
    if (target.id === 'whType') {
      filter = +target.value
      offset = 0
      selected = undefined
      draw(true)
    }
  }
  root.oninput = (e) => {
    const t = e.target as HTMLInputElement
    if (t.id !== 'whSearch') return
    query = t.value
    offset = 0
    selected = undefined
    // Keep the original input mounted during IME composition.
    visible = []
    const box = document.createElement('div')
    box.innerHTML = inventory()
    el('Grid').replaceChildren(...box.querySelector('#whGrid')!.childNodes)
    el('Grid').scrollTop = 0
    root.querySelector('.inspect')?.remove()
    root.querySelectorAll('.focus').forEach((b) => b.classList.remove('focus'))
    const bag = scroll('Bag')
    el('Bag').replaceChildren(...box.querySelector('#whBag')!.childNodes)
    el('Bag').scrollTop = bag
  }
  root.onclick = (e) => {
    const b = (e.target as Element).closest('button')
    if (!b || !b.isConnected || b.disabled) return
    note = ''
    const k = b.dataset.op || ''
    if (b.dataset.vs !== undefined) {
      against = +b.dataset.vs
      return draw()
    }
    if (b.dataset.item !== undefined) {
      against = -1
      const o = visible[+b.dataset.item]
      if (quick) return exchange(o, g.bag.includes(o))
      selected = selected === o ? undefined : o
    } else if (k === 'close') {
      finish()
      return
    } else if (k === 'money' || k === 'items') {
      bank = k === 'money'
      selected = undefined
      return draw(true)
    } else if (k === 'prev' || k === 'next') return turn(page + (k === 'next' ? 1 : -1))
    else if (k === 'reset') return turn(page)
    else if (k === 'quick') {
      quick = !quick
      selected = undefined
    } else if (k === 'clear') selected = undefined
    else if (k === 'pending') {
      pending = !pending
      query = ''
      filter = offset = 0
      selected = undefined
      return draw(true)
    } else if (k === 'more' || k === 'less') {
      offset += k === 'more' ? 24 : -24
      selected = undefined
      return draw(true)
    } else if (k === 'label' || k === 'buy') popup = k
    else if (k === 'cancel') popup = ''
    else if (k === 'apply') {
      const tone = root.querySelector<HTMLInputElement>('input:checked')!
      note = g.labelPage(page, input('Name').value, +tone.value) ? '倉頁已更新' : '名稱不可空白'
      popup = ''
    } else if (k.startsWith('confirm') && popup === 'buy') {
      const n = +k.slice(7)
      popup = ''
      if (g.buyPage(n)) {
        note = '已扣除 ' + price(n) + ' 餘燼 · 可用 ' + g.funds
        return turn(n)
      }
      note = '未購買 · 餘燼不足'
    } else if (k === 'sort') note = g.sortPage(page) ? '本頁整理完成' : '無法重新排列 · 已保留原位'
    else if (k === 'store' && selected) return exchange(selected, true)
    else if (k === 'take' && selected) return exchange(selected, false)
    else if (k === 'move' && selected) return exchange(selected, true, +input('To').value)
    else if (k.startsWith('coin')) coin = +k.slice(4)
    else if (k === 'max') {
      input('Count').value = String(g.bank[coin])
      return
    } else if (k === 'bank') note = g.transfer() ? '隨身通貨已全部入庫' : '未存入'
    else if (k === 'withdraw') {
      const n = +input('Count').value
      note = g.transfer(coin, n) ? '已提領 ' + materials[coin][0] + ' × ' + n : '請填入庫存範圍內的正整數'
    }
    draw()
  }
  // The native close event runs on a later animation frame. Release the
  // paused world synchronously so the very next movement input is accepted.
  function finish() {
    root.onclose = null
    if (root.open) root.close()
    root.remove()
    done()
  }
  root.onclose = finish
  draw()
  root.showModal()
}
