import { lapidary } from './lapidary'
import { gate } from './dawn'
import { makeGem } from './market'
import { activeIds, supportIds, isActive, activeIndex, supportIndex, stoneArt, effectArt } from './codex'
import { nameOf } from './items'
import { img } from './art'
import { skills, supports, compatible } from './combat'
import type { Inventory } from './inventory'
import { glow, label, prop } from './world'
export function drawTraining(c: CanvasRenderingContext2D) {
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
}
export type Menu = (title: string, info: string, choices: [string, () => void][]) => void
export function counter(g: Inventory, menu: Menu, edit: () => void) {
  let tab = 0,
    idx = 0
  function browse(note = '') {
    const list = (tab === 0 ? activeIds : supportIds)
      .filter((n) => gate(n) <= g.stage)
      .sort((a, b) => Number(b >= 100) - Number(a >= 100))
    idx = Math.max(0, Math.min(idx, list.length - 1))
    const id = list[idx]
    const info =
      id === undefined ? undefined : isActive(id) ? skills[activeIndex(id)] : supports[supportIndex(id)]
    const active = skills[activeIndex(id)]
    const tags = active
      ? active.tags + ' · ' + active.cost + ' 能量 / ' + active.cd + ' 秒'
      : (info?.tags ?? '')
    const detail = info ? tags + ' ' + info.desc : '此處尚無物品'
    const actions: [string, () => void][] = []
    if (list.length)
      actions.push([
        '製作 ◇3',
        () => {
          if (g.funds < 3) return browse('餘燼不足 · 清理地城房間可取得')
          const receipt = g.receipt(),
            error = makeGem(g, id)
          browse(error || nameOf(id) + ' 已移至行囊 · ' + receipt())
        },
      ])
    actions.push(['鑲嵌', edit], ['返回', () => {}])
    menu('晶石工坊　◇ ' + g.funds, note || ' ', actions)
    const article = document.querySelector('#dialog article')!
    const block = document.createElement('section')
    block.id = 'counter'
    const tabs = document.createElement('nav'),
      grid = document.createElement('div'),
      desc = document.createElement('aside')
    for (const [i, n] of ['主動', '輔助'].entries()) {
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
    {
      const b = document.createElement('button')
      b.id = 'cutStone'
      b.textContent = '養成'
      b.onclick = () => lapidary(g)
      tabs.append(b)
    }
    block.append(tabs, grid, desc)
    list.forEach((it, i) => {
      const b = document.createElement('button')
      b.innerHTML = img(stoneArt(it))
      b.title = nameOf(it)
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
    title.textContent = nameOf(id)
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
