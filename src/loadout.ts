import { readiness } from './readiness'
import { maintained } from './eclipse'
import { autoOf } from './combat'
import { activeIds } from './codex'
import { img, effect } from './art'
import { cost, skills } from './combat'
import { imbue, linked, places } from './items'
import type { Gear } from './gear'

export function loadout(gear: Gear, buttons: HTMLButtonElement[], reset: () => void) {
  const toggle = document.getElementById('configure')!
  const ui = document.getElementById('ui')!
  const modal = document.getElementById('loadout')!
  const popup = document.getElementById('choices')!
  const keys = 'QER'
  const others = Array.from(
    ui.querySelectorAll<HTMLElement>(':scope > :not(#commands,#loadout), #sword, #dash'),
  )
  function isolate(active: boolean) {
    for (const el of others) el.inert = active
    ui.classList.toggle('configuring', active)
    toggle.setAttribute('aria-expanded', String(active))
    modal.hidden = !active
  }
  let row = -1
  function finish() {
    reset()
    isolate(false)
    popup.replaceChildren()
    buttons.forEach((b) => b.classList.remove('editing'))
    row = -1
  }
  function select(index: number) {
    row = index
    buttons.forEach((b, i) => b.classList.toggle('editing', i === row))
    const list: string[] = []
    gear.equipped.forEach((it, slot) => {
      if (!it) return
      it.sockets.forEach((s, i) => {
        const base = imbue(linked(it, i), it.slot === 0 ? it : gear.equipped[0], gear.equipped)
        const b = gear.context?.().apply(base) ?? base
        if (b.skill < 0 || maintained(b.skill) || !s.gem) return
        const old = gear.keys.indexOf(s.gem.id)
        const badge =
          old < 0
            ? ''
            : old === row
              ? '已選'
              : gear.builds[row].skill < 0
                ? '移自 ' + keys[old]
                : '交換 ' + keys[old]
        list.push(
          `<button data-source="${slot}:${i}" data-skill="${b.skill}">${img(effect(activeIds[b.skill]))}<span>${skills[b.skill].name}<small>${autoOf(b) === undefined ? '' : '自動 · '}${places[slot]} · 第 ${s.group + 1} 組　◇${cost(b, (gear.vitals?.().hp ?? gear.stats.hp) < gear.stats.hp * 0.5, gear.stats)}</small></span><b>${badge}</b></button>`,
        )
      })
    })
    popup.innerHTML = `<header>配置　${keys[row]}<button data-exit aria-label="關閉">×</button></header><div>${list.join('') || '<p>請先在穿戴裝備鑲入主動寶石。</p>'}</div><button data-empty>清空此格</button>`
    position()
  }
  function position() {
    if (modal.hidden || row < 0) return
    const bounds = buttons[row].getBoundingClientRect()
    popup.style.bottom =
      Math.max(8, Math.min(innerHeight - popup.offsetHeight - 8, innerHeight - bounds.bottom - 20)) + 'px'
  }
  window.addEventListener('resize', position)
  function menu() {
    popup.innerHTML =
      '<header>選擇技能格 · 常駐／戰備<button data-exit aria-label="關閉">×</button></header>' +
      readiness(gear)
  }
  toggle.onclick = () => {
    if (!modal.hidden) return finish()
    reset()
    isolate(true)
    popup.style.bottom = '14vh'
    menu()
  }
  buttons.forEach(
    (b, i) =>
      (b.onclick = () => {
        if (!modal.hidden) select(i)
      }),
  )
  modal.onclick = (e) => {
    if (e.target === modal) return finish()
    const button = (e.target as Element).closest('button')
    if (!button) return
    if (button.dataset.aura !== undefined) {
      gear.toggleAura(gear.ready[+button.dataset.aura].id!)
      menu()
      return
    }
    if (button.hasAttribute('data-empty')) gear.unbind(row)
    if (button.dataset.source) {
      const [slot, i] = button.dataset.source.split(':').map(Number)
      const stone = gear.equipped[slot]?.sockets[i].gem
      if (stone) gear.assign(stone.id, row)
    }
    finish()
  }
  return {
    get active() {
      return !modal.hidden
    },
    finish,
    select,
  }
}
