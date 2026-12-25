import { activeIndex, activeIds, supportIndex, supportIds, stoneArt } from './codex'
import { family, rootSkill, rootLink, resonance, isRite, temper } from './zenith'
import { skills, supports } from './combat'
import { nameOf, type Item } from './items'
import type { Inventory } from './inventory'
import { img } from './art'
import { sourceText } from './dawn'
export function originName(id: number) {
  const k = activeIndex(id),
    s = supportIndex(id)
  return id >= 900 ? nameOf(supportIds[rootLink(s)]) : id >= 800 ? nameOf(activeIds[rootSkill(k)]) : ''
}
export function trait(id: number, q: number, l: number) {
  const k = activeIndex(id),
    s = supportIndex(id),
    v = temper(q, l)
  const pct = (f: number) => +(f * v).toFixed(2) + '%'
  if (s >= 0)
    return (
      '連線冷卻 −' +
      pct(0.15) +
      '／常駐預留係數 −' +
      pct(0.2) +
      (l === 25 ? '，另減 4% 耗能或預留係數' : '') +
      (s === 40 ? '，門檻 −' + Math.floor(v / 5) : '')
    )
  if (isRite(k)) return '預留係數 −' + pct(0.7)
  const t = skills[k].tags
  return (
    '冷卻 −' +
    pct(0.4) +
    (/範圍/.test(t) ? '，半徑 +' + pct(0.8) : '') +
    (/召喚/.test(t) ? '，攻擊間隔 −' + pct(0.8) : '') +
    (/火焰|毒素|冰霜|閃電/.test(t) ? '，異常時間 +' + pct(1) : '') +
    (rootSkill(k) === 62 ? '，蓄星 +' + Math.floor(v / 5) : '')
  )
}
export function guideGem(id: number, q = 0, l = 1) {
  const k = activeIndex(id)
  const links = resonance.filter(([a, b]) => a === k || b === k)
  return (
    (originName(id) ? '<b>' + family(id) + ' · ' + originName(id) + ' 分支</b><br>' : '') +
    '品質 ' +
    q +
    '% · ' +
    trait(id, q, l) +
    '<br>滿品質 · ' +
    trait(id, 20, l) +
    '<br>Lv.25 額外視為 +10 品質 · ' +
    trait(id, 20, 25) +
    (links.length
      ? '<br>協同 · 四秒內依序手施，消耗前式<br>' +
        links
          .map(([a, b, n, d]) => skills[a].name + ' → ' + skills[b].name + ' · ' + n + '，' + d)
          .join('<br>')
      : '')
  )
}
export function lapidary(g: Inventory) {
  const box = document.createElement('dialog')
  box.id = 'lapis'
  document.body.append(box)
  let o = g.jewels[0],
    q = '',
    start = 0,
    tab = 0,
    notice = ''
  function paint() {
    const matches = g.jewels.filter((x) => (!tab || g.designs(x).length) && x.name.includes(q))
    const size = 64
    start = Math.min(start, Math.max(0, Math.floor((matches.length - 1) / size) * size))
    const list = matches.slice(start, start + size)
    if (!list.includes(o)) o = list[0]
    const id = o?.gem ?? 0,
      v = o?.quality ?? 0,
      l = o?.level ?? 1
    const index = activeIndex(id)
    const levelUp = (n: number) => {
      const rank = Math.min(25, n) - 1
      if (index < 0)
        return (
          '冷卻係數 ' +
          (100 * Math.pow(0.996, rank)).toFixed(1) +
          '%／常駐強度 +' +
          (rank * 0.3).toFixed(1) +
          '%'
        )
      const term =
        isRite(index) && index >= 83 && index <= 89
          ? 0.029
          : skills[index].source === '召喚物'
            ? 0.033
            : /引導|位移/.test(skills[index].tags)
              ? 0.019
              : 0.029
      return '成長係數 ' + (100 * (1 + term * rank)).toFixed(1) + '%'
    }
    const button = (a: number, n: string, text: string) => {
      const { price, dust, reason } = g.quote(o, a)
      return `<button data-make="${a}" ${reason ? 'disabled' : ''}><b>${n}</b><strong>◇ ${price}${dust ? '　珠砂 ' + dust : ''}</strong><small>${text}${reason ? ' · ' + reason : ''}</small></button>`
    }
    box.innerHTML = `<header>晶石工坊　<em>◇ ${g.funds}　珠砂 ${g.dust}</em><button data-back>返回 ×</button></header>
 <div><aside><nav><button data-all>${tab ? '顯示全部' : '只看可分支'}</button><input type="search" placeholder="搜尋原石"></nav><section>${matches.length > size ? `<button data-page="${Math.max(0, start - size)}" ${!start ? 'disabled' : ''}>上一頁 · ${1 + start / size}/${Math.ceil(matches.length / size)}</button><button data-page="${start + size}" ${start + size >= matches.length ? 'disabled' : ''}>下一頁</button>` : ''}${list.map((x, i) => `<button data-pick="${i}" aria-pressed="${o === x}">${img(stoneArt(x.gem!))}${x.name}<small>${g.equipped.some((y) => y?.sockets.some((s) => s.gem === x)) ? '穿戴' : g.bag.includes(x) ? '行囊' : g.reserve.includes(x) ? '倉庫' : '鑲嵌'} · Lv.${x.level}　${x.quality ?? 0}%</small></button>`).join('')}</section></aside>
 <main>${notice ? '<em>' + notice + '</em>' : ''}${
   o
     ? `<h3>${img(stoneArt(id))} ${o.name}　Lv.${l}　品質 ${v}%</h3>
 <p>${guideGem(id, v, l)}</p>
 ${button(0, v === 20 ? '研磨完成' : '研磨 ' + v + '% → ' + (v + 1) + '%', trait(id, Math.min(20, v + 1), l))}
 ${button(1, l === 25 ? '突破完成' : '突破 Lv.' + l + ' → ' + (l + 1), l === 25 ? '已解鎖完成獎勵' : levelUp(l) + ' → ' + levelUp(l + 1))}
 ${g
   .designs(o)
   .map((a) =>
     button(
       a,
       img(stoneArt(a)) + family(a) + ' · ' + nameOf(a),
       (skills[activeIndex(a)] ?? supports[supportIndex(a)]).desc + '　另製 Lv.1、0% 新石，原石保留',
     ),
   )
   .join('')}
 <p>突破需戰役四層、角色等級至少等於現有寶石等級。餘燼來自清房。戰役四層、異境難度三起首領給珠砂。行囊滿時新石送倉庫。<br>${sourceText(id)}</p>`
     : '無符合寶石'
 }</main></div>`
    const input = box.querySelector('input')!
    input.value = q
    input.oninput = (event) => {
      if ((event as InputEvent).isComposing) return
      start = 0
      q = input.value
      paint()
      box.querySelector('input')!.focus()
    }
    box.querySelector('[aria-pressed=true]')?.scrollIntoView({ block: 'nearest' })
    box.onclick = (e) => {
      const b = (e.target as Element).closest('button')
      if (!b || !b.isConnected) return
      notice = ''
      if (b.hasAttribute('data-back')) return box.close()
      if (b.dataset.page) start = +b.dataset.page
      if (b.hasAttribute('data-all')) {
        start = 0
        tab = 1 - tab
      }
      if (b.dataset.pick) o = list[+b.dataset.pick]
      if (b.dataset.make) {
        const a = +b.dataset.make
        const receipt = g.receipt()
        notice =
          g.refine(o, a) ||
          (a >= 800 ? nameOf(a) + ' 已製成，原石保留' : '完成 · ' + o.name) + ' · ' + receipt()
      }
      paint()
    }
  }
  box.onclose = () => box.remove()
  paint()
  box.showModal()
}
