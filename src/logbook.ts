import { road, type Stage } from './campaign'
import {
  accept,
  chapters,
  due,
  forks,
  help,
  keepers,
  lesson,
  prizes,
  report,
  reported,
  response,
  scripts,
  side,
  tips,
  legacyEnd,
  hiddenNote,
} from './tale'
import { seals } from './forge'
import type { Inventory } from './inventory'
import './logbook.css'

export function logbook(
  g: Inventory,
  active: Stage | undefined,
  live: string,
  open: (title: string) => void,
  leave: () => void,
  go: (index: number) => void,
  direction: string,
) {
  const current = road[g.campaignWins]
  const focus = active ?? due(g) ?? current ?? road[25]
  function page(s: Stage, mode = 'read', choice = '', note = '') {
    const i = s.index,
      key = s.key,
      done = i < g.campaignWins,
      paid = reported(g, s),
      ready = g.atCamp && s === due(g)
    const [name, brief, trace, end] = scripts[key]
    const callbacks: Record<string, () => void> = {}
    const button = (id: string, text: string, action: () => void) => {
      callbacks[id] = action
      return '<button data-log="' + id + '">' + text + '</button>'
    }
    open('航誌　' + s.chapter + ' · ' + chapters[s.chapter - 1])
    const box = document.createElement('section')
    box.id = 'logbook'
    const pick = (n: number) => {
      const msg = n < 0 ? '餘燼 ×' + (2 + s.chapter) : prizes(g, s)[n].label
      if (!report(g, s, choice, n))
        return page(
          s,
          mode,
          choice,
          g.failed ? '存檔失敗，請重新載入' : '背包空間不足。整理後再回報，或改領餘燼。',
        )
      page(s, 'read', '', '已領取 · ' + msg)
    }
    const branch = forks[key]?.find((b) => b[0] === (choice || g.tale.decisions[key]))
    let content = ''
    if (mode === 'reward') {
      const items = prizes(g, s)
      content =
        '<h3>' +
        (branch ? branch[1] + ' · ' : '') +
        '選一份謝禮</h3>' +
        items
          .map((p, n) => button('gift' + n, p.label + '<small>' + p.desc + '</small>', () => pick(n)))
          .join('') +
        button('coin', '餘燼 ×' + (2 + s.chapter), () => pick(-1))
    } else if (mode === 'choose') {
      content =
        '<h3>你的決定</h3>' +
        forks[key]
          .map(([id, label, , stone]) =>
            button(id, label + ' · ' + seals[stone][0], () => page(s, 'reward', id)),
          )
          .join('')
    } else {
      const sub = side[key]
      const accepted = g.tale.accepted.includes(key)
      const clue = done || (active === s && live.startsWith('擊敗'))
      const memory = paid || !done ? response(g, s.chapter - 1) : ''
      const actions = []
      if (ready)
        actions.push(
          button('report', '回報 · ' + keepers[s.chapter - 1].split('・')[1], () =>
            page(s, forks[key] ? 'choose' : 'reward'),
          ),
        )
      if (g.atCamp && s === current)
        actions.push(
          button('accept', accepted ? '前往行圖' : '接取並前往行圖', () => {
            accept(g, s)
            leave()
            go(i)
          }),
        )
      if (g.atCamp && done && s !== focus)
        actions.push(
          button('replay', '重訪此地', () => {
            leave()
            go(i)
          }),
        )
      if (g.atCamp && paid && i < 25)
        actions.push(button('next', '下一頁 · ' + road[i + 1].name, () => page(road[i + 1])))
      if (g.atCamp && paid && i === 25)
        actions.push(
          button('atlas', '追查異境', () => {
            leave()
            go(-1)
          }),
        )
      content =
        '<h3>' +
        (done ? (paid ? '已回報' : ready ? '可回報' : '已通關') : accepted ? '進行中' : '待接取') +
        ' · ' +
        s.name +
        '</h3>' +
        '<div class="aim">' +
        (active === s
          ? live
          : done
            ? paid
              ? '擊敗 ' + s.boss
              : ready
                ? '向' + keepers[s.chapter - 1] + '回報'
                : '回村依序交付航誌'
            : s.mission + '淨化 ' + s.need + ' 室 → 擊敗 ' + s.boss) +
        '</div>' +
        actions.join('') +
        (clue && trace ? '<div class="clue">' + trace + '</div>' : '') +
        (memory ? '<div class="aside">' + memory + '</div>' : '') +
        (g.tale.helped.length === 4 && (sub || i === 25)
          ? '<details><summary>燈下的字</summary>' + hiddenNote + '</details>'
          : '') +
        (lesson(s) ? '<div class="clue">' + lesson(s) + '</div>' : '') +
        (sub
          ? '<h3>支線 · ' +
            sub[1] +
            '</h3>' +
            (g.tale.traces.includes(key)
              ? sub[3] +
                (g.tale.helped.includes(key)
                  ? ' · 已交付'
                  : g.atCamp
                    ? button('help', '交付線索 · 餘燼 ×4', () => {
                        help(g, s)
                        page(s)
                      })
                    : ' · 回村交付')
              : sub[2] +
                (active === s && direction ? ' · ' + direction : '') +
                (done && g.atCamp
                  ? button('seek', '重遊找線索', () => {
                      leave()
                      go(i)
                    })
                  : ''))
          : '') +
        (tips[key] ? '<div class="clue">' + tips[key] + '</div>' : '')
    }
    const text =
      branch && paid
        ? branch[2]
        : paid && i === 25
          ? legacyEnd
          : paid && forks[key]
            ? brief
            : done
              ? end
              : brief
    box.innerHTML =
      '<div class="dispatch"><div class="horizon" style="background-position:0 ' +
      i * 4 +
      '%"></div><h3>' +
      name +
      '</h3><b>' +
      keepers[s.chapter - 1] +
      '</b><div>' +
      text +
      '</div>' +
      (done ? '<details><summary>重讀委託</summary>' + brief + '<br>' + end + '</details>' : '') +
      '</div><div class="report">' +
      (note ? '<div class="warning">' + note + '</div>' : '') +
      content +
      '</div>'
    const wrapper = document.querySelector('#dialog p')!
    wrapper.replaceChildren(box)
    const nav = document.createElement('nav')
    const lead = road.find((t) => g.tale.traces.includes(t.key) && !g.tale.helped.includes(t.key))
    nav.innerHTML =
      button('home', '當前', () => page(active ?? due(g) ?? current ?? road[25])) +
      (i > 0 ? button('prev', '‹ 前頁', () => page(road[i - 1])) : '') +
      (i < Math.min(g.campaignWins, 25) ? button('later', '後頁 ›', () => page(road[i + 1])) : '') +
      (current && s !== current ? button('front', '進度 ' + (current.index + 1), () => page(current)) : '') +
      (lead && lead !== s && g.atCamp && mode === 'read'
        ? button('lead', '支線回報', () => page(lead))
        : '') +
      (mode !== 'read' ? button('back', '取消', () => page(s)) : '')
    wrapper.append(nav)
    wrapper.querySelectorAll<HTMLButtonElement>('[data-log]').forEach(
      (b) =>
        (b.onclick = () => {
          if (b.isConnected && !document.querySelector<HTMLElement>('#dialog')!.hidden)
            callbacks[b.dataset.log!]()
        }),
    )
  }
  page(focus)
}
