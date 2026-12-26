import { dressed, identity, sparkle, collection } from './wardrobe'
import type { Inventory } from './inventory'
import { outfits, pairs, finishes, threshold } from './silk'
import { realms } from './realms'
import { regions } from './rifts'
import { drawEcho, prepareEchoes } from './echoes'
import { img } from './art'
import { artId, places } from './items'
import './salon.css'

export function salon(g: Inventory, leave: () => void) {
  const el = document.createElement('section')
  el.id = 'salon'
  document.body.append(el)
  const book = collection
  let selected = Math.max(0, book.worn),
    tab = selected < 8 ? 0 : selected < 14 ? 1 : 2,
    pose = 0,
    af = 0
  const labels = ['秘境', '戰甲', '趣味', '擊殺', '現裝']
  const starts = [0, 8, 14, 0, 0]
  function render(reset = false) {
    const kill = tab === 3,
      gear = tab === 4
    const i = selected,
      list = kill ? finishes : outfits
    const suit = list[i],
      owned = book.owns(i, kill),
      current = kill ? book.finish : book.worn,
      worn = current === i
    const zone = regions[suit.zone],
      campaign = realms[pairs.findIndex((p) => p.includes(suit.zone))]
    const need = threshold(i, kill)
    const hint =
      tab === 0
        ? zone.name + ' · ' + zone.boss + '　20%<br>戰役 · ' + campaign.boss + '　6%　／　重複不累計'
        : need
          ? '討伐首領 · 通關 ' + Math.min(need, book.wins) + ' / ' + need + ' 次'
          : '初始收藏'
    el.style.setProperty('--gleam', gear ? '#f7cc91' : suit.hue)
    const last = reset ? 0 : (el.querySelector('nav')?.scrollTop ?? 0)
    const entries = gear
      ? places
          .map((name, j) => {
            const it = g.equipped[j]
            return (
              '<button data-place="' +
              j +
              '" class="' +
              (i === j ? 'selected' : '') +
              '">' +
              (it ? img(artId(it), it) : '<i>—</i>') +
              name +
              '</button>'
            )
          })
          .join('')
      : list
          .map((s, j) =>
            j < starts[tab] || j >= [8, 14, 20, 8][tab]
              ? ''
              : '<button data-suit="' +
                j +
                '" class="' +
                (i === j ? 'selected' : '') +
                '"><canvas width="80" height="64"></canvas><span>' +
                s.name +
                '<small>' +
                (j === current ? '◆ 穿戴中' : book.owns(j, kill) ? '已收藏' : '未收藏') +
                '</small></span></button>',
          )
          .join('')
    const it = g.equipped[i]
    el.innerHTML = `<header>衣裝典藏 <small>本機共用　${list.filter((_, j) => book.owns(j, kill)).length} / ${list.length}</small><button id="silkBack">返回 ×</button></header>
    <aside>${labels.map((l, j) => '<button data-filter="' + j + '" class="' + (tab === j ? 'selected' : '') + '">' + l + '</button>').join('')}</aside>
    <nav>${entries}</nav>
    <article><strong>${gear ? places[i] : suit.name}</strong><div><canvas id="loom" width="128" height="84"></canvas>${gear && it ? img(artId(it), it) : ''}</div>
    <p>${gear ? '穿戴原貌 · 隱藏時裝' : suit.text}</p><small></small>
    <footer><button id="pose">${['待機', '奔跑', '攻擊', '閃避', '施法'][pose]}</button>${gear ? '' : '<button id="fx">' + (kill ? '擊殺' : '粒子') + ' · ' + ['關', '低', '全'][kill ? book.detail : book.intensity] + '</button><button id="wear" ' + (owned ? '' : 'disabled') + '>' + (worn ? '卸下' : owned ? '穿戴' : '僅供預覽') + '</button>'}</footer></article>`
    const desc = el.querySelector('article small')!
    if (gear) desc.textContent = it?.name ?? '未裝備'
    else desc.innerHTML = hint
    el.querySelectorAll<HTMLButtonElement>('aside button').forEach(
      (b, j) =>
        (b.onclick = () => {
          tab = j
          selected = j === 3 ? Math.max(0, book.finish) : starts[j]
          render(true)
        }),
    )
    const nav = el.querySelector('nav')!
    nav.scrollTop = last
    nav.querySelectorAll('button').forEach((b) => {
      const j = Number(b.dataset.place ?? b.dataset.suit)
      if (!gear) {
        const c = b.querySelector('canvas')!.getContext('2d')!
        if (kill) {
          const draw = () => drawEcho(c, j, 6, 40, 46)
          if (prepareEchoes().naturalWidth) draw()
          else prepareEchoes().addEventListener('load', draw, { once: true })
        } else c.drawImage(dressed(2, 0, 0, g.equipped, g.origin, j), -8, -13)
      }
      b.onclick = () => {
        selected = j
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
    if (gear) return
    act('wear', () => {
      if (book.wear(worn ? -1 : i, kill)) render()
      else desc.textContent = '儲存失敗'
    })
    act('fx', () => {
      if (book.cycle(kill)) render()
      else desc.textContent = '儲存失敗'
    })
  }
  render()
  const draw = (t: number) => {
    const c = el.querySelector<HTMLCanvasElement>('#loom')!.getContext('2d')!
    c.clearRect(0, 0, 128, 84)
    c.save()
    c.translate(tab === 3 || tab === 4 ? 36 : 64, 65)
    c.fillStyle = '#040713ae'
    c.beginPath()
    c.ellipse(0, 0, 23, 5, 0, 0, 7)
    c.fill()
    const d = Math.floor(t / 1200) % 8
    if (d >= 5) c.scale(-1, 1)
    const look = tab === 4 ? -1 : tab === 3 ? book.worn : selected
    sparkle(c, look, t / 1000)
    c.drawImage(
      dressed(
        [2, 1, 0, -1, -2, -1, 0, 1][d],
        [0, 1, 3, 4, 7][pose],
        Math.floor(t / (pose ? 94 : 215)) % 6,
        g.equipped,
        identity,
        look,
      ),
      -48,
      -72,
    )
    c.restore()
    if (tab === 3) drawEcho(c, selected, Math.floor(t / 59) % 16, 93, 53)
    af = requestAnimationFrame(draw)
  }
  af = requestAnimationFrame(draw)
}
