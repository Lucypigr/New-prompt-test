import { relics } from './zenith'
import { img } from './art'
import {
  bottle,
  vialName,
  required,
  formula,
  wonders,
  infusions,
  vialLabels,
  vessels,
  minima,
  type Bottle,
} from './brews'
import type { Combat } from './combat'
import type { Inventory } from './inventory'
import { seals } from './forge'
import { marketLevels } from './mines'
import { stoneArt } from './codex'
import { sockets } from './dawn'
import { rares, colors } from './items'
import './phials.css'

export const chargeRule =
  '每次擊殺為兩瓶已裝藥水各充能，普通 +1、精英 +3、首領 +10，含技能與召喚物擊殺。備瓶不獲充能。木樁、等待、清房、重試不充能。可在村誌補滿藥囊。'
export const sprite = (b: Bottle) => 656 + (b.legend === undefined ? 4 * b.kind + b.base : 8 + b.legend)
function fullBottle(kind: number, level: number) {
  const b = bottle(kind, level)
  b.charges = formula(b).max
  return b
}
export function summary(b: Bottle) {
  const f = formula(b)
  return `<b style="color:${colors[b.rarity]}">${vialName(b)}</b> · ${rares[b.rarity]} · 物等 ${b.level} · 需 Lv.${required(b)}<br>${f.seconds.toFixed(2)} 秒回復 ${f.amount} ${b.kind ? '能量' : '生命'} · 即時 ${Math.round(f.instant * 100)}%<br>充能 ${b.charges} / ${f.max} · 每次 −${f.cost} · 可飲 ${Math.floor(b.charges / f.cost)} 次${b.legend === undefined ? '' : '<p>' + wonders[b.legend][1] + '</p>'}${b.mods
    .map((m) => {
      const row = infusions.find((r) => r.key === m.key)!
      return (
        '<div>' +
        (m.crafted ? '✧ 工藝 ' : '') +
        row.side +
        ' · ' +
        row.name +
        ' T' +
        m.tier +
        '　' +
        vialLabels[m.key] +
        ' +' +
        m.value +
        '</div>'
      )
    })
    .join('')}`
}
export function phials(g: Inventory, shop = false, close = () => {}, kind = 0) {
  if (document.querySelector('#phials')) return
  const el = document.createElement('dialog')
  el.id = 'phials'
  document.body.append(el)
  el.onclose = () => {
    el.remove()
    close()
  }
  let selected = g.belt[kind],
    confirm = ''
  const offer = [0, 1].map((i) => fullBottle(i, marketLevels[g.stage]))
  function render(note = '') {
    const b = selected,
      owned = [...g.belt, ...g.satchel],
      stock = offer.includes(b),
      equipped = g.belt.includes(b)
    const row = (v: Bottle) =>
      `<button class="${v === b ? 'pick' : ''}" data-id="${v.id}">${img(sprite(v))}<span>${vialName(v)}<small>${offer.includes(v) ? '商人 ◇4' : (g.belt.includes(v) ? '已裝 ' : '') + (v.locked ? '🔒' : '') + v.charges + '/' + formula(v).max}</small></span></button>`
    const btn = (k: string, t: string) =>
      `<button data-do="${k}">${confirm === k ? '確認 · ' : ''}${t}</button>`
    const buy = shop && stock
    el.innerHTML = `<header>煉金藥囊　◇${g.funds}　珠砂 ${g.dust} ${btn('close', '返回 ×')}</header>
 <main><nav>${(shop ? offer : []).concat(owned).map(row).join('')}</nav>
 <article><output>${note}</output>${summary(b)}
 <p>${chargeRule}</p>
 <section>${buy ? btn('buy', '購入 ◇4') : (equipped ? '已裝備' : btn('wear', '換裝')) + btn('lock', b.locked ? '解除保護' : '保護') + (!equipped && !b.locked ? btn('discard', '丟棄') : '')}</section>
 ${equipped ? '' : '<hr>目前裝備<br>' + summary(g.belt[b.kind])}
 ${
   !stock && !b.locked
     ? '<details><summary>通貨改造 · 不補充能</summary>' +
       seals
         .slice(0, 13)
         .map(([name, , desc], i) =>
           [5, 6].includes(i) ? '' : '<p>' + btn('craft' + i, name + ' ×' + g.supplies[i]) + desc + '</p>',
         )
         .join('') +
       '</details>'
     : ''
 }
 <details><summary>藥水圖鑑 · 基底、傳說與詞綴</summary>
 <p>精英 14% · 首領 55% 掉落。物等 13 起掉落藥水有 4%／首領 12% 為傳說。商人出售當階滿瓶。以下基底以滿瓶計，藥水無孔。</p>
 ${vessels.map((list, i) => list.map((_, j) => summary(fullBottle(i, minima[j]))).join('<hr>')).join('<hr>')}
 ${wonders.map(([name, desc], i) => '<p>' + img(664 + i) + (i < 4 ? '生命' : '能量') + ' · ' + name + ' ' + desc + '</p>').join('')}
 ${infusions.map((r) => '<p>' + r.side + ' · ' + r.name + ' ' + vialLabels[r.key] + ' · ' + r.slots.map((i) => (i ? '藍' : '紅')).join('/') + '<br>' + r.tiers.map((t) => '物等' + t.min + ' T' + t.tier + ' ' + t.lo + '–' + t.hi).join(' / ') + '</p>').join('')}</details>
 <details><summary>聖潔寶石 · 珠砂兌換</summary><p>戰役四層或異境難度三起，每場首領通關獲 1 珠砂，另有 6% 聖潔寶石。二孔以上的高階首領裝有 10% 含聖孔。寶石頁可用 4 珠砂將物等 13 以上同組空孔祝聖，限一孔。12 珠砂任選一顆。</p>${[
   ...sockets.slice(30),
   ...relics,
 ]
   .map(([name, desc], i) => '<p>' + btn('gem' + i, img(stoneArt(500 + i)) + name) + desc + '</p>')
   .join('')}</details>
 <p>按 Z／X 或點藥瓶飲用，長按檢視。相同藥效結束前不可再飲。</p></article></main>`
    el.querySelector('.pick')?.scrollIntoView({ block: 'nearest' })
  }
  el.onclick = (e) => {
    const button = (e.target as Element).closest('button')
    if (!button) return
    const { id, do: k } = button.dataset
    if (k === 'close') return el.close()
    if (id) {
      selected = [...g.belt, ...g.satchel, ...offer].find((b) => b.id === id)!
      confirm = ''
      render()
      return
    }
    if (!k || g.failed || g.readOnly) return
    const b = selected
    if (k === 'wear') {
      render(g.putOn(b) ? '已換裝' : '等級不足或寫入失敗')
      return
    }
    if (k === 'lock') {
      b.locked = !b.locked
      g.save()
      if (g.failed) b.locked = !b.locked
      render(g.failed ? '儲存失敗' : '')
      return
    }
    if (confirm !== k) {
      confirm = k
      button.prepend('確認 · ')
      return
    }
    confirm = ''
    if (k === 'buy' && shop && offer.includes(b) && g.funds >= 4) {
      const undo = g.charge(4)
      selected = fullBottle(b.kind, b.level)
      g.satchel.push(selected)
      g.save()
      if (g.failed) {
        g.satchel.pop()
        undo()
        selected = b
      }
    } else if (k === 'discard' && !b.locked && g.satchel.includes(b)) {
      const i = g.satchel.indexOf(b)
      g.satchel.splice(i, 1)
      selected = g.belt[b.kind]
      g.save()
      if (g.failed) {
        g.satchel.splice(i, 0, b)
        selected = b
      }
    } else if (k.startsWith('gem'))
      return render(g.exchange(500 + Number(k.slice(3))) ? '已送入行囊或暫存' : '需要 12 珠砂')
    else if (k.startsWith('craft'))
      return render(g.changeVial(b, Number(k.slice(5))) ? '改造完成' : '通貨不足或不適用')
    else return render('餘燼不足')
    render(g.failed ? '存檔寫入失敗' : '已更新')
  }
  render()
  el.showModal()
}
export function potionHUD(
  g: Inventory,
  c: Combat,
  camp: () => boolean,
  blocked: () => boolean,
  clear: () => void,
  say: (s: string) => void,
) {
  function sip(i: number) {
    if (blocked() || document.querySelector('#phials')) return
    if (g.failed || g.readOnly) return say('存檔異常 · 無法飲用')
    const why = camp() ? '村落無需飲用' : c.drink(g.belt[i], g.stats)
    if (why) return say(why)
    g.save()
    say(g.failed ? '存檔寫入失敗' : vialName(g.belt[i]) + ' · 生效')
  }
  const buttons = [0, 1].map((i) => {
    const b = document.createElement('button')
    b.id = i ? 'manaVial' : 'lifeVial'
    b.className = 'vial'
    document.getElementById('commands')!.append(b)
    let timer = 0
    b.onpointerdown = (e) => {
      if (blocked() || timer) return
      e.stopPropagation()
      b.setPointerCapture(e.pointerId)
      timer = window.setTimeout(() => {
        timer = 0
        if (!blocked()) {
          clear()
          phials(g, false, () => {}, i)
        }
      }, 460)
    }
    b.onpointerup = (e) => {
      if (timer && b.hasPointerCapture(e.pointerId)) {
        clearTimeout(timer)
        timer = 0
        sip(i)
      }
    }
    b.onlostpointercapture = b.onpointercancel = () => {
      clearTimeout(timer)
      timer = 0
    }
    b.oncontextmenu = (e) => e.preventDefault()
    return b
  })
  function showCharge(gains: number[]) {
    buttons.forEach((el, i) => {
      if (!gains[i]) return
      const tag = document.createElement('b')
      tag.className = 'refuel'
      tag.textContent = '+' + gains[i]
      el.querySelector('.refuel')?.remove()
      el.append(tag)
      window.setTimeout(() => tag.remove(), 800)
    })
  }
  function updatePotions(st = g.stats) {
    buttons.forEach((el, i) => {
      const b = g.belt[i],
        f = formula(b),
        d = c.doses.list.get(i)
      const low = b.charges < f.cost
      const why = camp() ? '村落' : c.doses.reason(b, c.hero, st, c.contract)
      const state = d ? '藥效中' : low ? '充能不足' : why
      const count = b.charges + '/' + f.max
      const hint = d ? Math.ceil(d.buff) + 's' : low ? '不足' : ''
      const label = [
        vialName(b),
        i ? 'X' : 'Z',
        count,
        '消耗 ' + f.cost,
        '可飲 ' + Math.floor(b.charges / f.cost) + ' 次',
        state,
        hint,
      ].join(' ')
      if (el.title === label && el.dataset.sprite === String(sprite(b))) return
      el.dataset.sprite = String(sprite(b))
      el.title = label
      el.dataset.state = state
      el.setAttribute('aria-label', label)
      el.style.setProperty('--fill', (b.charges / f.max) * 360 + 'deg')
      el.classList.toggle('dry', low)
      el.classList.toggle('activeDose', !!d)
      const tag = el.querySelector('.refuel')
      el.innerHTML =
        img(sprite(b)) +
        '<small>' +
        count +
        '</small><kbd>' +
        (i ? 'X' : 'Z') +
        '</kbd>' +
        (hint ? '<em>' + hint + '</em>' : '')
      if (tag) el.append(tag)
    })
  }
  return { sip, updatePotions, showCharge }
}
