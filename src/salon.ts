import { dressed, identity, sparkle, collection } from './wardrobe'
import type { Inventory } from './inventory'
import { suits, pairs } from './silk'
import { realms } from './realms'
import { regions } from './rifts'
import './salon.css'
export function salon(g: Inventory, leave: () => void) {
  const el = document.createElement('section')
  el.id = 'salon'
  document.body.append(el)
  const book = collection
  let selected = Math.max(0, book.worn),
    pose = 0,
    af = 0
  function render() {
    const suit = suits[selected],
      owned = book.owns(selected),
      worn = book.worn === selected,
      zone = regions[suit.zone]
    const campaign = realms[pairs.findIndex((p) => p.includes(suit.zone))]
    el.style.setProperty('--gleam', suit.hue)
    const last = el.querySelector('nav')?.scrollTop ?? 0
    el.innerHTML = `<header>衣 裝 典 藏　<small>本機共用　${suits.filter((_, j) => book.owns(j)).length} / ${suits.length}</small><button id="silkBack">返回 ×</button></header>
 <nav>${suits.map((s, i) => `<button data-suit="${i}" class="${i === selected ? 'selected' : ''}"><canvas width="80" height="64"></canvas><span>${s.name}<small>${i === book.worn ? '◆ 穿戴中' : book.owns(i) ? '已收藏' : '未收藏'}</small></span></button>`).join('')}</nav>
 <article><strong>${suit.name}</strong><div><canvas id="loom" width="128" height="84"></canvas></div>
 <p>${suit.text}</p><small>${zone.name} · ${zone.boss}　20%<br>戰役 · ${campaign.boss}　6%　／　重複不累計</small>
 <footer><button id="pose">${['待機', '奔跑', '攻擊', '閃避', '施法'][pose]}</button><button id="fx">粒子 · ${['關', '低', '全'][book.intensity]}</button><button id="wear" ${owned ? '' : 'disabled'}>${worn ? '卸下' : owned ? '穿戴' : '僅供預覽'}</button></footer></article>`
    const nav = el.querySelector('nav')!
    nav.scrollTop = last
    nav.querySelectorAll('button').forEach((b, i) => {
      b.querySelector('canvas')!
        .getContext('2d')!
        .drawImage(dressed(1, 0, 0, g.equipped, g.origin, i), -8, -13)
      b.onclick = () => {
        selected = i
        render()
      }
    })
    const act = (id: string, fn: () => void) => (el.querySelector<HTMLButtonElement>('#' + id)!.onclick = fn)
    act('silkBack', () => {
      cancelAnimationFrame(af)
      el.remove()
      leave()
    })
    act('pose', () => {
      pose = (pose + 1) % 5
      render()
    })
    act('wear', () => {
      if (book.wear(worn ? -1 : selected)) render()
      else el.querySelector('p')!.textContent = '儲存失敗'
    })
    act('fx', () => {
      if (book.cycle()) render()
      else el.querySelector('p')!.textContent = '儲存失敗'
    })
  }
  render()
  const draw = (t: number) => {
    const c = el.querySelector<HTMLCanvasElement>('#loom')!.getContext('2d')!
    c.clearRect(0, 0, 128, 84)
    c.save()
    c.translate(64, 68)
    c.fillStyle = '#040713ae'
    c.beginPath()
    c.ellipse(0, 0, 23, 5, 0, 0, 7)
    c.fill()
    const d = Math.floor(t / 1200) % 8
    if (d >= 5) c.scale(-1, 1)
    sparkle(c, selected, t / 1000)
    c.drawImage(
      dressed(
        [2, 1, 0, -1, -2, -1, 0, 1][d],
        [0, 1, 3, 4, 7][pose],
        Math.floor(t / (pose ? 94 : 215)) % 6,
        g.equipped,
        identity,
        selected,
      ),
      -48,
      -72,
    )
    c.restore()
    af = requestAnimationFrame(draw)
  }
  af = requestAnimationFrame(draw)
}
