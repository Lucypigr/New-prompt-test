import './trading.css'
import { img, packed } from './art'
import { sky } from './astral'
import { artId, colors, rares, slots, modText, type Item } from './items'
import { names, stall } from './traders'
import { currency } from './stronghold'
import { materials, pageOf } from './warehouse'
import type { Inventory } from './inventory'
import {
  execute,
  quote,
  rate,
  gate,
  patterns,
  precious,
  links,
  valuation,
  refusal,
  maxBatch,
  maxLots,
} from './trade'

const escape = (s: string) => s.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('"', '&quot;')
const fmt = (n: number) => n.toLocaleString('en-US')
const label = (i: number) => materials[i][0]
const token = (i: number, n: number) => `<span class="unit">${currency(i)}${label(i)} × ${fmt(n)}</span>`
const btn = (job: string, title: string, active = false, disabled = false) =>
  `<button data-job="${job}" ${active ? 'class="prime"' : ''} ${disabled ? 'disabled' : ''}>${title}</button>`
const options = (list: string[], value: number) =>
  list.map((v, i) => `<option value="${i}" ${i === value ? 'selected' : ''}>${escape(v)}</option>`).join('')
export function trading(g: Inventory, money: boolean, done: () => void) {
  const root = document.createElement('dialog')
  root.id = 'tradeHall'
  document.body.append(root)
  let source = 0,
    rare = 0,
    slot = 0,
    low = 1,
    high = 100,
    page = 0,
    bank = false,
    stage = 'shop',
    from = 0,
    to = 10,
    count = 1,
    notice = '',
    stamp = '',
    drawFrame = 0
  const picked = new Set<Item>()
  const control = (id: string) => root.querySelector<HTMLInputElement>('#tr' + id)!
  const batch = 24
  let list: Item[] = []
  const request = () => (money ? { from, to, lots: count, bank } : { items: [...picked], bank })
  const where = (o: Item) => (o.pos >= 0 ? '行囊' : o.pos === -1 ? '暫存' : g.pages[pageOf(o)].name)
  const note = (o: Item) =>
    [
      rares[o.rarity],
      sky(o)?.name,
      o.abyss !== undefined ? '腐化' : '',
      o.temper ? '淬質' + o.temper : '',
      o.chant !== undefined ? '附魔' : '',
      o.sockets.length ? o.sockets.length + '孔 ' + links(o) + '連' : '',
      o.affixes.length ? 'T' + Math.min(...o.affixes.map((a) => a.tier)) : '',
    ]
      .filter(Boolean)
      .join(' · ')
  const tile = (o: Item, i: number, review = false) => {
    const lock = refusal(o),
      risk = precious(o)
    return `<button data-job="${review ? 'remove' : 'pick'}${i}" style="--rarity:${colors[o.rarity]}" class="lot ${picked.has(o) ? 'marked' : ''}" ${lock ? 'disabled' : ''} aria-pressed="${picked.has(o)}">${img(packed(artId(o)), o)}<span><b>${escape(o.name)}</b> · ${o.level}<small>${escape(where(o))} · ${note(o)}</small>${review ? '<small>' + escape(modText(o.mods)) + '</small><small>' + escape(o.affixes.map((a) => a.name + ' T' + a.tier + (a.crafted ? ' 工藝' : '')).join(' · ')) + '</small>' : ''}</span><em>${lock || (review ? (risk ? '⚠ 移除' : '移除') : (risk ? '⚠ ' : picked.has(o) ? '✓ ' : '') + '◇' + valuation(o))}</em></button>`
  }
  function recycling() {
    const sources = ['行囊', '所有倉頁', '暫存', ...g.pages.map((p, i) => i + 1 + ' · ' + p.name)]
    list = (source === 0 ? g.bag : g.reserve).filter(
      (o) =>
        o.slot >= 0 &&
        (source < 2 || pageOf(o) === source - 3) &&
        (!rare || o.rarity === rare - 1) &&
        (!slot || o.slot === slot - 1) &&
        o.level >= low &&
        o.level <= high,
    )
    page = Math.min(page, Math.max(0, Math.ceil(list.length / batch) - 1))
    const start = page * batch
    return `<section class="supply"><nav class="filters">
 <select id="trSource" aria-label="來源">${options(sources, source)}</select><select id="trRare" aria-label="稀有度">${options(['全稀有度', ...rares], rare)}</select><select id="trSlot" aria-label="部位">${options(['全部位', ...slots], slot)}</select></nav>
 <nav>物等<input aria-label="最低物等" id="trLow" type="number" min="1" max="100" value="${low}">～<input aria-label="最高物等" id="trHigh" type="number" min="1" max="100" value="${high}">${btn('bulk', '勾選本批')}${btn('reset', '重設')}</nav>
 <div id="trList">${
   list
     .slice(start, start + batch)
     .map((o, i) => tile(o, start + i))
     .join('') || '<p>無符合的裝備。只有未穿戴的裝備能回收，可切換行囊或倉頁。</p>'
 }</div>
 <nav>${btn('prev', '‹', false, !page)}<small>${list.length} 件 · ${page + 1} / ${Math.ceil(list.length / batch) || 1}</small>${btn('next', '›', false, start + batch >= list.length)}${btn('empty', '清空勾選', false, !picked.size)}</nav></section>`
  }
  function exchange() {
    const opts = materials.map(([s]) => s)
    return `<section class="supply tradeCoins"><nav>支付<select id="trFrom" aria-label="支付通貨">${options(opts, from)}</select>${btn('swap', '⇄ 對調', false, from === 2)}<select id="trTo" aria-label="取得通貨">${options(opts, to)}</select>取得</nav>
 <div id="trList" class="coins">${materials
   .map(([s], i) => {
     const r = rate(from, i),
       locked = gate(g, i)
     return `<button data-job="want${i}" class="${to === i ? 'prime' : ''}">${currency(i)}<span>${s} · ${fmt(g.available(i))}<small>${i === from ? '支付中' : locked || (r ? r.give + ' 換 ' + r.get : '')}</small></span></button>`
   })
   .join('')}</div>
 <nav>批數<input id="trCount" aria-label="批數" type="number" min="1" max="${maxLots}" value="${count}">${btn('max', '最大')}${btn('one', '單批')}</nav></section>`
  }
  function report() {
    let preview,
      reason = ''
    try {
      preview = quote(g, request())
    } catch (e) {
      reason = (e as Error).message
    }
    const r = rate(from, to)
    const balance = (i: number) => `<small>隨身 ${fmt(g.carried[i])} · 倉庫 ${fmt(g.bank[i])}</small>`
    return `<aside><div id="trBill">
 ${money ? `<b>${label(from)} → ${label(to)}</b>${balance(from)}<p>${gate(g, to) || (r ? '每批 ' + r.give + ' 換 ' + r.get : '請選不同通貨')}</p>${r && count > 0 && count <= maxLots && Number.isInteger(count) ? `<small>支付</small>${token(from, r.give * count)}<small>可用 ${fmt(g.available(from))} → ${g.available(from) >= r.give * count ? fmt(g.available(from) - r.give * count) : '不足'}</small>` : ''}` : `<b>回收清單 · ${picked.size} / ${maxBatch}</b>${preview?.sensitive.length ? '<p class="risk">珍貴裝備 ' + preview.sensitive.length + ' 件 · 需額外確認</p>' : ''}${preview?.hits.map((n, i) => (n ? '<p class="bonus">✦ ' + patterns[i].name + ' × ' + n + '</p>' : '')).join('') || ''}${!picked.size ? '<p>批量選取會略過 ⚠ 珍貴裝備。已鎖定、穿戴中或仍有寶石的物品不收。</p>' : ''}`}
 ${preview ? '<small>預計取得</small>' + preview.gain.map((n, i) => (n ? token(i, n) + '<small>可用 ' + fmt(g.available(i)) + ' → ' + fmt(g.available(i) + n) + '</small>' : '')).join('') : money ? '<p class="risk">' + reason + '</p>' : ''}
 ${money ? '<small>' + materials[to][1] + '</small>' : ''}
 </div><label><input id="trBank" type="checkbox" ${bank ? 'checked' : ''}>收益直接入庫</label>${btn('review', money ? '核對兌換' : '核對回收', true, !preview)}</aside>`
  }
  function book() {
    return `<section class="book"><h3>熔火手記 · ${patterns.filter((_, i) => g.trade.discoveries & (1 << i)).length} / ${patterns.length}</h3>同一件裝備只用一次，由上往下配對。符合時自動加算，成交後點亮記號。${patterns.map(({ name, hint, reward }, i) => `<p><b>${g.trade.discoveries & (1 << i) ? '◆' : '◇'} ${name}</b>　${hint}　${token(reward, 1)}</p>`).join('')}<p>回收價依稀有度、物等、底材門檻、詞綴階級、孔連及特殊工藝計算。傳奇另得稀洗石，非傳奇腐化裝另得調值石。</p></section>`
  }
  function review() {
    const q = quote(g, request())
    stamp = q.stamp
    const risk = !!q.sensitive.length || q.from === 2
    return `<section class="confirm"><div id="trReview">${money ? `<h3>${count} 批 · ${token(from, q.cost)} → ${token(to, q.gain[to])}</h3><p>先扣隨身，再扣倉庫。改格石只能換出。</p>` : `<b>永久分解 ${picked.size} 件 · 無法取回</b>${[...picked].map((o, i) => tile(o, i, true)).join('')}`}</div>
 ${risk ? `<label class="risk"><input id="trRisk" type="checkbox">${money ? '確認消耗異境改格石' : '確認分解 ' + q.sensitive.length + ' 件珍貴裝備'}</label>` : ''}
 </section><aside><div id="trBill"><b>${bank ? '收益入庫' : '收益入行囊'}</b>${q.gain.map((n, i) => (n ? token(i, n) + '<small>可用 ' + fmt(g.available(i)) + ' → ' + fmt(g.available(i) + n) + '</small>' : '')).join('')}</div>${btn('back', '返回修改')}${btn('submit', money ? '確認兌換' : '確認永久分解', true, risk)}</aside>`
  }
  function animate() {
    const c = root.querySelector('canvas')
    if (!c) return
    const ctx = c.getContext('2d')!
    ctx.clearRect(0, 0, 60, 48)
    ctx.drawImage(stall(g.village, money, drawFrame++ % 8), 0, 0)
  }
  function render(reset = false) {
    const scroll = control('List')?.scrollTop || 0
    root.innerHTML = `<header><canvas width="60" height="48"></canvas><strong>${money ? '通貨兌換' : '裝備回收'}<small>${names[g.village][Number(money)]}</small></strong>${stage !== 'shop' ? btn('back', '返回') : money ? '<small>村內可用含倉庫</small>' : btn('book', '配方手記')}${btn('exit', '離開 ×')}</header>
 <main>${stage === 'book' ? book() : stage === 'review' ? review() : (money ? exchange() : recycling()) + report()}</main><output role="status">${escape(notice) || (stage === 'review' ? '確認前請再次核對，交易無法撤銷。' : money ? '比率已含折耗 · 改格石僅換出' : '⚠ 需逐件勾選 · 跨頁保留清單')}</output>`
    if (!reset && control('List')) control('List').scrollTop = scroll
    animate()
  }
  const timer = setInterval(animate, 155)
  function close() {
    clearInterval(timer)
    root.onclose = null
    if (root.open) root.close()
    root.remove()
    done()
  }
  root.onclose = close
  root.oninput = (e) => {
    const target = e.target as HTMLInputElement
    if (target.id === 'trLow' || target.id === 'trHigh') {
      const n = +target.value
      if (target.id === 'trLow') low = Math.min(100, Math.max(1, Math.trunc(n)))
      else high = Math.min(100, Math.max(1, Math.trunc(n) || 100))
      page = 0
      const template = document.createElement('template')
      template.innerHTML = recycling()
      const list = control('List')
      list.nextElementSibling!.replaceWith(template.content.querySelector('#trList')!.nextElementSibling!)
      list.replaceWith(template.content.querySelector('#trList')!)
    }
    if (target.id === 'trCount') {
      count = Number(target.value)
      root.querySelector('aside')!.outerHTML = report()
    }
    if (target.id === 'trRisk')
      root.querySelector<HTMLButtonElement>('[data-job=submit]')!.disabled = !target.checked
    if (target.id === 'trBank') bank = target.checked
  }
  root.onchange = (e) => {
    const t = e.target as HTMLInputElement,
      n = +t.value
    if (t.id === 'trSource') source = n
    else if (t.id === 'trRare') rare = n
    else if (t.id === 'trSlot') slot = n
    else if (t.id === 'trLow' || t.id === 'trHigh') {
      t.value = String(t.id === 'trLow' ? low : high)
      return
    } else if (t.id === 'trFrom') {
      from = n
      count = 1
    } else if (t.id === 'trTo') {
      to = n
      count = 1
    } else return
    notice = ''
    page = 0
    render(true)
  }
  root.onclick = (e) => {
    const b = (e.target as Element).closest('button')
    if (!b?.isConnected || b.disabled) return
    const job = b.dataset.job!
    notice = ''
    if (job === 'exit') return close()
    if (job === 'book') stage = 'book'
    else if (job === 'back') stage = 'shop'
    else if (job === 'review') stage = 'review'
    else if (job === 'reset') {
      source = rare = slot = page = 0
      low = 1
      high = 100
    } else if (job === 'next' || job === 'prev') {
      page += job === 'next' ? 1 : -1
      return render(true)
    } else if (job === 'bulk') {
      for (const o of list.slice(page * batch, (page + 1) * batch))
        if (!refusal(o) && !precious(o) && picked.size < maxBatch) picked.add(o)
      notice = '只新增本批安全裝備 · 上限 60 件'
    } else if (job === 'empty') picked.clear()
    else if (job.startsWith('pick')) {
      const o = list[+job.slice(4)]
      if (picked.has(o)) picked.delete(o)
      else if (picked.size < maxBatch) picked.add(o)
      else notice = '單次上限 60 件'
    } else if (job.startsWith('remove')) {
      picked.delete([...picked][+job.slice(6)])
      if (!picked.size) stage = 'shop'
    } else if (job.startsWith('want')) {
      to = +job.slice(4)
      count = 1
    } else if (job === 'swap') {
      ;[from, to] = [to, from]
      count = 1
    } else if (job === 'one') count = 1
    else if (job === 'max') {
      const r = rate(from, to)
      count = r ? Math.min(maxLots, Math.floor(g.available(from) / r.give)) : 0
    } else if (job === 'submit') {
      b.disabled = true
      const req = request()
      try {
        const q = quote(g, req)
        const err = execute(g, req, stamp, !!control('Risk')?.checked)
        notice =
          err ||
          '已' +
            (bank ? '入庫' : '取得') +
            ' · ' +
            q.gain.flatMap((n, i) => (n ? [label(i) + ' × ' + fmt(n)] : [])).join('、')
        if (!err) {
          picked.clear()
          count = 1
        }
      } catch {
        notice = '報價失效，請重新確認'
      }
      stage = 'shop'
    }
    render()
  }
  render()
  root.showModal()
}
