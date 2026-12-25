import { mark, badge } from './astral'
import { astralInfo } from './items'
import {
  recipes,
  quote,
  orderKey,
  engrave,
  isGear,
  blankFrame,
  materials,
  unlocked,
  unlockText,
  outcome,
  type Material,
  type Recipe,
} from './engrave'
import {
  artId,
  colors,
  rares,
  slots,
  locationOf,
  places,
  labels,
  signed,
  pairText,
  calculate,
  type Item,
  type Key,
} from './items'
import { sprite, summary } from './phials'
import { infusions, vialName } from './brews'
import { img } from './art'
import type { Inventory } from './inventory'
import { socketLimit } from './forge'
import './workbench.css'

const esc = (s: string) => s.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
const name = (o: Material) => (isGear(o) ? badge(o) + esc(o.name) : vialName(o))
const icon = (v: Material) => img(isGear(v) ? artId(v) : sprite(v))
function detail(o: Material) {
  if (!isGear(o)) return summary(o)
  const s = o.sockets
  return `<b style="color:${colors[o.rarity]}">${name(o)}</b> · ${rares[o.rarity]} · 物等 ${o.level}${astralInfo(o)}<div>${o.affixes.map((a) => '<div class="' + (a.crafted ? 'etched' : '') + '">' + mark(o, a) + (a.crafted ? '✧ 工藝 ' : '') + a.side + ' T' + a.tier + ' ' + a.name + ' ' + labels[a.key] + signed(a.key, a.value) + pairText(a) + '</div>').join('') || '無隨機詞綴'}</div>
 ${socketLimit(o) ? '孔 ' + s.length + '/' + socketLimit(o) + '　' + s.map((a, j) => (j && s[j - 1].group === a.group ? '─' : ' ') + a.type + (a.gem ? '〔' + esc(a.gem.name) + '〕' : '')).join('') : '無孔'}`
}
function change(g: Inventory, a: Item, b: Item) {
  const stats = (v: Item) =>
    calculate(
      g.level,
      g.equipped.map((it, i) => (i === locationOf(g.equipped, a) ? v : it)),
      g.gift,
      g.talents,
    )
  const before = stats(a),
    after = stats(b)
  return (Object.keys(labels) as Key[])
    .flatMap((k) =>
      Math.abs(after[k] - before[k]) > 1e-6 ? [labels[k] + signed(k, after[k] - before[k])] : [],
    )
    .join(' · ')
}
export function workshop(g: Inventory, smith: string, back: () => void) {
  const el = document.createElement('dialog')
  el.id = 'bench'
  document.body.append(el)
  const rows = [...materials(g), ...g.belt, ...g.satchel]
  let v =
    rows.find((o) => !o.locked && o.rarity < 3 && (!isGear(o) || (!blankFrame(o) && !o.relic))) ?? rows[0]
  let category = '',
    mode = 'fit',
    query = '',
    chosen: Recipe | undefined,
    key = ''
  const groups = Array.from(new Set(recipes.map((r) => r.group)))
  el.innerHTML = `<header><strong>✦ 刻印工藝台</strong><small>${smith}</small><span>試煉拓印 ${Math.min(3, g.rubbings)}/3</span><button id="shutBench">返回 ×</button></header>
 <main><aside aria-label="選擇物品"></aside><section><div class="filter"><input type="search" placeholder="搜尋工藝" aria-label="搜尋工藝"><select aria-label="分類"><option value="">全部</option>${groups.map((t) => '<option>' + t + '</option>').join('')}</select></div><div class="filter"><button data-mode="fit">適用</button><button data-mode="ready">可做</button><button data-mode="book">圖鑑</button></div><div class="plans"></div></section>
 <article><div class="preview"></div><footer></footer></article></main>`
  const $ = (s: string) => el.querySelector<HTMLElement>(s)!
  const list = $('.plans')
  function items() {
    const top = $('aside').scrollTop
    $('aside').innerHTML = rows
      .map(
        (o, i) =>
          `<button data-target="${i}" aria-pressed="${o === v}">${icon(o)}<span style="color:${colors[o.rarity]}">${name(o)}<small>${isGear(o) ? (g.equipped.includes(o) ? places[g.equipped.indexOf(o)] : '行囊') : g.belt.includes(o) ? '佩帶' : '藥囊'} · ${isGear(o) ? slots[o.slot] : o.kind ? '藍' : '紅'} ${o.level}</small></span></button>`,
      )
      .join('')
    $('aside').scrollTop = top
  }
  function display(note = '') {
    key = ''
    const r = chosen
    const q = r ? quote(g, v, r) : undefined
    const result = q?.next
    const reason = v.locked
      ? '受保護，請先解除保護'
      : v.rarity === 3
        ? '傳奇僅適用原有通貨'
        : isGear(v) && (blankFrame(v) || v.relic)
          ? '初始、舊式、遺物不支援工藝'
          : ''
    const sides = isGear(v)
      ? v.affixes.map((a) => a.side)
      : v.mods.map((m) => infusions.find((r) => r.key === m.key)!.side)
    const cap = v.rarity >= 2 ? 3 : 1
    $('.preview').innerHTML =
      `<h4>目前　<small style="display:inline">${v.rarity === 0 ? '魔化後 ' : ''}前 ${sides.filter((s) => s === '前').length}/${cap}　後 ${sides.filter((s) => s === '後').length}/${cap}</small></h4>${detail(v)}${
        r && q
          ? `<h4>${r.name}</h4>${r.place} · ${unlockText(r)}${r.t ? ' · 物等 ' + r.t.min + ' 起' : ''}<p>${outcome(r)}${r.t ? ' · 階內中值，四捨五入' : ''}</p>
 ${result ? `<h4>刻印後</h4>${detail(result)}<p class="etched">${isGear(v) && isGear(result) ? '試穿變化　' + (change(g, v, result) || '屬性不變') : ''}${q.removed.map((o) => '退回行囊、解除快捷 · ' + esc(o.name) + ' Lv.' + o.level).join('、')}</p>` : ''}`
          : ''
      }
 <details><summary>規則與來源</summary>每件一條工藝，佔正常前後綴槽。普通裝備或藥水會升魔法。替換僅移除舊工藝，另收 2 餘燼。原有洗詞通貨仍可洗掉工藝。通關前章解鎖下一章配方。T1 另須完成三次戰役試煉房或打倒第四章首領。聖孔專用珠砂。改孔退回寶石需背包空格。</details>`
    $('.preview').scrollTop = 0
    $('footer').innerHTML =
      `<output>${note || reason || q?.error || (!r ? '請選擇物品與工藝' : '')}</output>${q ? '<small>持有／消耗　' + q.price + '</small>' : ''}<button id="stamp" ${!q || q.error ? 'disabled' : ''}>${note ? '重新選擇工藝' : '預備刻印'}</button>`
  }
  function render(note = '', keep = false) {
    items()
    const top = keep ? list.scrollTop : 0
    el.querySelectorAll<HTMLElement>('[data-mode]').forEach((b) =>
      b.setAttribute('aria-pressed', String(b.dataset.mode === mode)),
    )
    const options = recipes
      .filter(
        (r) =>
          (!category || category === r.group) &&
          (r.name + r.group + r.place + outcome(r) + unlockText(r)).includes(query),
      )
      .map((r) => ({ r, q: quote(g, v, r) }))
      .filter(({ q }) => mode === 'book' || (mode === 'ready' ? !q.error : !q.problem))
      .sort((a, b) => Number(!!a.q.error) - Number(!!b.q.error) || a.r.chapter - b.r.chapter)
    // A completed order must never arm the next affordable recipe on repeated taps.
    if (note) chosen = undefined
    else if (!options.some((o) => o.r === chosen)) chosen = options[0]?.r
    list.innerHTML =
      options
        .map(
          ({ r, q }) =>
            `<button data-recipe="${r.id}" aria-pressed="${chosen === r}"><b>${r.name}</b><small>${unlocked(g, r) ? q.problem || outcome(r) : '◇ ' + unlockText(r)}</small></button>`,
        )
        .join('') || '沒有相符項目，請查看圖鑑或選擇其他物品。'
    list.scrollTop = top
    display(note)
  }
  el.querySelector('input')!.oninput = (e) => {
    query = (e.target as HTMLInputElement).value.trim()
    render()
  }
  el.querySelector('select')!.onchange = (e) => {
    category = (e.target as HTMLSelectElement).value
    render()
  }
  el.onclick = (e) => {
    const btn = (e.target as Element).closest('button')
    if (!btn || !btn.isConnected || btn.disabled) return
    if (btn.id === 'shutBench') return el.close()
    const { target, mode: filter, recipe } = btn.dataset
    if (target !== undefined) {
      v = rows[+target]
      chosen = undefined
      return render()
    }
    if (filter) {
      mode = filter
      return render()
    }
    if (recipe) {
      chosen = recipes.find((o) => o.id === recipe)
      return render('', true)
    }
    if (btn.id === 'stamp' && chosen) {
      if (!key) {
        key = orderKey(g, v, chosen.id)
        btn.textContent = '確認消耗並刻印'
        $('.preview').querySelector('h4:last-of-type')?.scrollIntoView({ block: 'start' })
        return
      }
      btn.disabled = true
      const title = chosen.name,
        err = engrave(g, v, chosen.id, key)
      key = ''
      render(err || '完成 · ' + title, true)
    }
  }
  el.onclose = () => {
    el.remove()
    back()
  }
  el.showModal()
  render()
  $('#shutBench').focus()
}
