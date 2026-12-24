import { gate } from './dawn'
import { makeGem } from './market'
import { activeIds, supportIds, isActive, activeIndex, supportIndex, stoneArt, effectArt } from './codex'
import { artId, nameOf } from './items'
import { img } from './art'
import { skills, supports, compatible } from './combat'
import type { Inventory } from './inventory'
import { glow, label, prop } from './world'
export const stations = [
  { x: 184, y: 160, name: '晶石工坊', light: '#bb70ff' },
  { x: 440, y: 160, name: '永久倉庫', light: '#ffb044' },
  { x: 214, y: 226, name: '試煉木樁', light: '#ff7651' },
  { x: 410, y: 226, name: '冒險紀錄', light: '#ffcc62' },
  { x: 312, y: 125, name: '深淵之門', light: '#39e0ff' },
  { x: 251, y: 169, name: '裝備商人', light: '#ffc66b' },
]
const art = new Image()
art.src = './guild.png'
const merchant = new Image()
merchant.src = './dealer.png'
export const guildReady = Promise.all([art.decode(), merchant.decode()])
export function drawGuild(c: CanvasRenderingContext2D, t: number, x: number, y: number, training: boolean) {
  if (training) {
    for (const [a, b] of [
      [360, 213],
      [392, 187],
      [412, 216],
    ]) {
      prop(c, 8, a, b, 22)
      glow(c, a, b, 24, '#69f5ff', 0.24)
    }
    prop(c, 10, 214, 239, 43)
    label(c, '離開試煉', 214, 167, '#ffdc94')
    return
  }
  c.drawImage(art, 0, 0)
  c.drawImage(merchant, 232, 134)
  prop(c, 8, 312, 146, 60)
  for (const [i, spot] of stations.entries()) {
    const near = Math.hypot(x - spot.x, y - spot.y) < 48
    glow(c, spot.x, spot.y, near ? 50 : 32, spot.light, 0.22 + 0.08 * Math.sin(t * 4 + i) + (near ? 0.22 : 0))
    if (i === 4) label(c, '戰役・異境', 312, 90, '#aef6ff')
    else
      label(
        c,
        (near ? '◆ ' : '') + spot.name,
        spot.x,
        spot.y - (i < 2 ? 56 : 32),
        near ? '#ffffff' : '#ffe4ad',
      )
    for (let j = 0; j < 5; j++) {
      const age = (t * 0.38 + j * 0.21 + i * 0.07) % 1
      c.fillStyle = spot.light
      c.fillRect(spot.x + Math.round(Math.sin(i * 44 + j * 15 + t) * 18), spot.y - Math.round(age * 38), 1, 2)
    }
  }
}
export type Menu = (title: string, info: string, choices: [string, () => void][]) => void
export function counter(g: Inventory, menu: Menu, shop: boolean, edit: () => void) {
  let tab = 0,
    idx = 0
  function browse(note = '') {
    const storing = !shop && tab === 0
    const list = shop
      ? (tab === 0 ? activeIds : supportIds)
          .filter((n) => gate(n) <= g.stage)
          .sort((a, b) => Number(b >= 100) - Number(a >= 100))
      : storing
        ? g.bag
        : g.reserve
    idx = Math.max(0, Math.min(idx, list.length - 1))
    const selected = list[idx]
    const id = typeof selected === 'number' ? selected : undefined
    const item = typeof selected === 'object' ? selected : undefined
    const info =
      id === undefined ? undefined : isActive(id) ? skills[activeIndex(id)] : supports[supportIndex(id)]
    const active = skills[activeIndex(id)]
    const tags = active
      ? active.tags + ' · ' + active.cost + ' 能量 / ' + active.cd + ' 秒'
      : (info?.tags ?? '')
    const detail = info
      ? tags + ' ' + info.desc
      : item
        ? item.base +
          ' · Lv.' +
          item.level +
          ' · ' +
          item.sockets.length +
          ' 孔' +
          (item.locked ? ' ◆ 保護' : '')
        : '此處尚無物品'
    const actions: [string, () => void][] = []
    if (list.length)
      actions.push([
        shop ? '製作 ◇3' : storing ? '存入' : '取回',
        () => {
          if (shop && g.embers < 3) return browse('餘燼不足 · 清理地城房間可取得')
          let ok = false
          if (id !== undefined) {
            const error = makeGem(g, id)
            if (error) return browse(error)
            ok = true
          } else if (item) ok = storing ? g.deposit(item) : g.recover(item)
          browse(
            !ok
              ? '背包空間不足'
              : g.failed
                ? '儲存失敗，請檢查瀏覽器空間'
                : (id !== undefined ? nameOf(id) : item!.name) + (storing ? ' 已入庫' : ' 已移至行囊'),
          )
        },
      ])
    actions.push([shop ? '鑲嵌' : '整理裝備', edit], ['返回', () => {}])
    menu(shop ? '晶石工坊　◇ ' + g.embers : '永久倉庫　' + g.reserve.length, note || ' ', actions)
    const article = document.querySelector('#dialog article')!
    const block = document.createElement('section')
    block.id = 'counter'
    const tabs = document.createElement('nav'),
      grid = document.createElement('div'),
      desc = document.createElement('aside')
    for (const [i, n] of (shop ? ['主動', '輔助'] : ['行囊', '庫藏']).entries()) {
      const b = document.createElement('button')
      b.textContent = n
      b.classList.toggle('chosen', i === tab)
      b.onclick = () => {
        tab = i
        idx = 0
        browse()
      }
      tabs.append(b)
    }
    block.append(tabs, grid, desc)
    list.forEach((it, i) => {
      const b = document.createElement('button')
      b.innerHTML = img(typeof it === 'number' ? stoneArt(it) : artId(it))
      b.title = typeof it === 'number' ? nameOf(it) : it.name
      b.setAttribute('aria-label', b.title)
      b.classList.toggle('chosen', i === idx)
      b.onclick = () => {
        idx = i
        browse()
      }
      grid.append(b)
    })
    if (id !== undefined) desc.innerHTML = img(effectArt(id))
    const title = document.createElement('strong')
    title.textContent = id !== undefined ? nameOf(id) : (item?.name ?? '空')
    desc.append(title, document.createElement('br'), detail)
    if (id !== undefined && !isActive(id)) {
      const fits = g.builds
        .filter((b) => compatible(b.skill, supportIndex(id)))
        .map((b) => skills[b.skill].name)
      desc.append(document.createElement('br'), '目前相容 · ' + (fits.join('、') || '無'))
    }
    article.querySelector('p')!.before(block)
    grid.children[idx]?.scrollIntoView({ block: 'nearest' })
  }
  browse()
}
export const omens = [
  ['風暴枝杈', '命中向鄰敵跳電兩次', 2],
  ['鏡湖', '短暫延遲後重施一次', 5],
  ['寒潮', '元素轉換，冰轉火，其餘轉冰', 6],
  ['星屑', '暴擊迸出雷弧', 7],
  ['獵時', '縮短冷卻並加快投射物', 9],
  ['葬鐘', '擊殺時引爆屍體', 10],
  ['熔心', '命中後延時爆炸', 11],
  ['潮汐', '命中拉近非首領', 12],
  ['碎冰', '命中冰緩目標時引爆雷環', 14],
] as const
