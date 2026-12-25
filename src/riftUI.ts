import { land, outlands, layouts, province } from './frontier'
import { regions, branchNames, rates } from './rifts'
import type { Inventory } from './inventory'
import './rift.css'
const pct = (x: number) => +(100 * x).toFixed(1) + '%'
export function panel(g: Inventory, close: (index: number) => void) {
  const el = document.createElement('section')
  el.id = 'riftPanel'
  document.body.append(el)
  let index = 0
  const exit = (i: number) => {
    el.remove()
    close(i)
  }
  function render() {
    const r = regions[index],
      { wins, ranks } = g.book(index),
      total = ranks.reduce((a, b) => a + b, 0)
    const effects = (v: number[], j: number) => {
      const t = rates(v)
      return j < 2
        ? [t.vault, t.hunt, t.plain].map(pct).join(' / ')
        : j === 2
          ? pct(t.stone)
          : pct(t.extra) + ' · ' + pct(t.life)
    }
    const z = land(index)
    el.style.setProperty('--light', r.hue)
    el.innerHTML = `<header><b>異境航圖</b><span>◆ 改格石　${g.stones}</span><button id="riftBack">返回 ×</button></header>
 <nav>${regions.map((z, i) => `<button data-rift="${i}" class="${i === index ? 'on' : ''}" style="${land(i) ? `background-image:linear-gradient(90deg,#07101aec,#080e1855),url('./lands/ports.webp');background-size:100% 100%,100% ${outlands.length * 100}%;background-position:center ${(100 * (i - 8)) / (outlands.length - 1)}%` : `background-position:center ${(i * 100) / 7}%`}"><strong>${z.name}</strong><small>難度 ${z.level}　◆ ${g.book(i).ranks.reduce((a, b) => a + b, 0)}/5</small></button>`).join('')}</nav>
 <article><div class="portraitFoe" style="${z ? `background-image:url('./lands/kings.png');background-position:0 -${(index - 8) * 80}px` : `background-position:0 -${(4 * index + 3) * 80}px`}"></div><b>${r.name}　·　推薦第 ${r.level} 層</b><p>${r.foes}　／　${r.intro}${z ? `<br>${layouts[z.layout]} · ${z.event}　同源裝備／${regions[province(index)].name}` : ''}</p>
 <strong>${r.boss}</strong>　${r.tip}<p>清場賜福　入口、懸賞、試煉、王座前庭<br>首領通關　改格石 ×1、${r.prize}寶石 ×1</p>
 <h3>永久改造　${total}/5　·　通關 ${wins} 次</h3>
 <p>只影響本境，重入生效。最多五階，無法退還。四間分支各自抽選，顯示實際機率與倍率。</p>
 ${ranks
   .map((n, j) => {
     const next = ranks.slice()
     next[j]++
     const max = n >= 3 || total >= 5
     return `<div class="node"><strong>${branchNames[j]}　${n}/3</strong><button data-branch="${j}" ${!wins || max || g.stones < n + 1 ? 'disabled' : ''}>${max ? '已滿' : !wins ? '通關解鎖' : '投入 ◆ ' + (n + 1)}</button>
 <small>${['分支房　寶庫 / 獵團 / 普通', '分支房　寶庫 / 獵團 / 普通', '菁英追加主題寶石', '首領加掉裝備與寶石 · 生命倍率'][j]}</small>
 ${effects(ranks, j)} ${max ? '' : ' → ' + effects(next, j)}</div>`
   })
   .join('')}</article>
 <footer><button id="embark">進入${r.name}　›</button></footer>`
    el.querySelectorAll<HTMLButtonElement>('[data-rift]').forEach(
      (b, i) =>
        (b.onclick = () => {
          const nav = b.parentElement!,
            top = nav.scrollTop,
            left = nav.scrollLeft
          index = i
          render()
          el.querySelector('nav')!.scrollTo(left, top)
        }),
    )
    el.querySelectorAll<HTMLButtonElement>('[data-branch]').forEach(
      (b, i) =>
        (b.onclick = () => {
          b.textContent = '確認投入'
          b.onclick = () => {
            if (!b.isConnected) return
            const top = el.querySelector('article')!.scrollTop
            if (!g.improve(index, i)) {
              b.textContent = '儲存失敗'
              return
            }
            render()
            el.querySelector('article')!.scrollTop = top
            el.querySelector('.on')!.scrollIntoView({ block: 'nearest', inline: 'nearest' })
          }
        }),
    )
    el.querySelector<HTMLButtonElement>('#riftBack')!.onclick = () => exit(-1)
    el.querySelector<HTMLButtonElement>('#embark')!.onclick = () => exit(index)
  }
  render()
}
