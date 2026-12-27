import { scripts } from './tale'
import { names as portents, thresholds } from './portents'
import { road, offsets, type Stage } from './campaign'
import { realm } from './realms'
import './roadMap.css'

export function roadMap(
  container: HTMLElement,
  towns: { name: string }[],
  depth: number,
  unlocked: number,
  selected: number,
  choose: (index: number, depth: number) => void,
) {
  const panel = document.createElement('section')
  panel.id = 'road'
  container.replaceChildren(panel)
  const standard = document.getElementById('enter') as HTMLButtonElement
  const cruel = standard.nextElementSibling as HTMLButtonElement
  let chapter = road[selected]?.chapter ?? depth
  function describe(stage?: Stage) {
    const locked = stage ? stage.index > unlocked : chapter > depth
    standard.disabled = cruel.disabled = locked
    if (!locked) choose(stage?.index ?? -1, chapter)
    const card = panel.querySelector('aside')!
    card.innerHTML = stage
      ? `<div class="vista" style="background-position:0 ${stage.index * 4}%"></div>
    <b>${stage.name}</b>　Lv.${stage.level} · ${stage.size} 室
    ${!locked && scripts[stage.key] ? '<div style="color:#ffd998">' + scripts[stage.key][1] + '</div>' : ''}
    <strong>${stage.final ? '章末' : '首領'} · ${stage.boss}</strong>${stage.tip}
    <div>${stage.mission}淨化 ${stage.need} 室${!locked && thresholds.includes(stage.index) ? ' · ✦ ' + portents[thresholds.indexOf(stage.index)] : ''}</div>
    <small>${locked ? '先通關 ' + road[stage.index - 1].name : stage.index < unlocked ? '已通關 · 可重遊' : '當前目標'} · 殘酷追加精英與餘燼</small>`
      : `<b>深層遠征</b><div>第 ${chapter} 層 · ${realm(chapter).name}</div>${realm(chapter).boss} · ${realm(chapter).tip}<div>淨化 6 室後挑戰王座</div>`
    panel
      .querySelectorAll('button[data-stage]')
      .forEach((b) => b.classList.toggle('lit', b.getAttribute('data-stage') === String(stage?.index)))
  }
  function paint() {
    const start = offsets[chapter - 1],
      rows = road.filter((s) => s.chapter === chapter)
    panel.innerHTML = `<nav>${towns.map((t, i) => `<button data-chapter="${i + 1}" class="${chapter === i + 1 ? 'lit' : ''}">${t.name}<small>${Math.max(0, Math.min(unlocked, offsets[i + 1]) - offsets[i])}/${offsets[i + 1] - offsets[i]}</small></button>`).join('')}${depth > 4 ? `<button data-chapter="${depth}" class="${chapter > 4 ? 'lit' : ''}">深層</button>` : ''}</nav>
    <main>${rows.map((s) => `<button data-stage="${s.index}"><i>${s.index < unlocked ? '✓' : s.index === unlocked ? '◆' : '◇'}</i> ${s.step + 1}　${s.name} <small>${s.index > unlocked ? '未開放' : 'Lv.' + s.level}</small></button>`).join('')}</main><aside></aside>`
    panel.querySelectorAll<HTMLButtonElement>('[data-chapter]').forEach(
      (b) =>
        (b.onclick = () => {
          chapter = +b.dataset.chapter!
          selected = Math.min(offsets[chapter] - 1, Math.max(offsets[chapter - 1], unlocked))
          paint()
        }),
    )
    if (chapter > 4) {
      const select = document.createElement('select')
      select.setAttribute('aria-label', '戰役層數')
      for (let n = 5; n <= depth; n++)
        select.add(new Option('第 ' + n + ' 層 · ' + realm(n).name, String(n), false, n === chapter))
      select.onchange = () => {
        chapter = +select.value
        describe()
      }
      panel.querySelector('main')!.append(select)
      describe()
    } else {
      panel
        .querySelectorAll<HTMLButtonElement>('[data-stage]')
        .forEach((b) => (b.onclick = () => describe(road[+b.dataset.stage!])))
      const current =
        rows.find((r) => r.index === selected) ?? rows.find((r) => r.index === unlocked) ?? road[start]
      describe(current)
      const list = panel.querySelector('main')!
      list.scrollTop = list.querySelector<HTMLElement>('.lit')!.offsetTop - list.clientHeight / 2
    }
  }
  paint()
}
