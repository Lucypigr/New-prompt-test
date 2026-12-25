import type { Inventory } from './inventory'
import { reserve, value } from './eclipse'
import { skills } from './combat'
import { activeIds, stoneArt } from './codex'
import { img } from './art'
export function readiness(g: Inventory) {
  const { active, percent, reason } = g.allot()
  const note = g.auraNote || reason
  return `<div class="readiness"><p>保留 ${percent}%　${g.capacity - g.stats.mp} / ${g.capacity}　可用 ${g.stats.mp}</p>${note ? '<small>暫停 · ' + note + '</small>' : ''}${
    g.ready
      .map((b, i) => {
        const info = skills[b.skill],
          on = active.includes(b)
        return `<button data-aura="${i}" aria-pressed="${on}">${img(stoneArt(activeIds[b.skill]))}<span>${info.name} · ${reserve(b)}%<small>${info.desc}${b.skill >= 83 && b.skill <= 89 ? ' ' + value(b, g.stats.hymn) + (b.skill === 86 ? '／秒' : b.skill === 88 ? ' 距離' : '%') : ''}</small></span><b>${on ? '開啟' : g.wishes.includes(b.id!) ? '暫停' : '關閉'}</b></button>`
      })
      .join('') || '<small>將常駐或戰備寶石鑲入穿戴裝備的主孔即可開啟，不占快捷格。</small>'
  }<small>拾魂渡舟 · ${g.souls.map((i) => ['刀', '炎弓', '雷', '爪', '霜箭', '槌'][i]).join(' / ')}</small></div>`
}
export function openReadiness(g: Inventory, exit: () => void) {
  const d = document.createElement('dialog')
  d.id = 'auraTray'
  document.body.append(d)
  const paint = () => {
    d.innerHTML = '<header>常駐／戰備<button data-dismiss>返回 ×</button></header>' + readiness(g)
  }
  paint()
  d.onclick = (e) => {
    const el = (e.target as Element).closest('button')
    if (!el) return
    if (el.dataset.aura !== undefined) {
      g.toggleAura(g.ready[+el.dataset.aura].id!)
      paint()
    } else d.close()
  }
  d.onclose = () => {
    d.remove()
    exit()
  }
  d.showModal()
}
