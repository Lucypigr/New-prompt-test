import { isActive, activeIndex, supportIndex, activeIds } from './codex'
import { img, effect, packed } from './art'
import { cost, skills, supports, compatible, directDamage, type Build } from './combat'
import { realm } from './realms'
import {
  artId,
  labels,
  colors,
  rares,
  slots,
  shape,
  signed,
  value,
  linked,
  resolve,
  calculate,
  legends,
  type Item,
  type Key,
} from './items'
import { Inventory, columns, capacity, canDrop, fits } from './inventory'
import './gear.css'
export type { Item } from './items'
const fold = (name: string, content: string) =>
  content ? '<details><summary>' + name + '</summary>' + content + '</details>' : ''
const esc = (s: string) => s.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
const btn = (cmd: string, txt: string, on = false, disabled = false, extra = '') =>
  `<button data-cmd="${cmd}" class="${on ? 'glit' : ''}" ${disabled ? 'disabled' : ''} ${extra}>${txt}</button>`
const tone = (it: Item) => (it.relic ? '#72e8d4' : colors[it.rarity])
function desc(it: Item) {
  const n = it.gem!
  const info = isActive(n) ? skills[activeIndex(n)] : supports[supportIndex(n)]
  return '<div class="effect">' + img(effect(n)) + '<span>' + esc(info.desc) + '</span></div>'
}
const hot = 'QER'
const summary = (b: Build) =>
  b.skill < 0
    ? '空格'
    : [skills[b.skill].name, ...b.supports.map((i) => supports[i].name)].join('・') + '  ◇' + cost(b)
function chain(it: Item, focus = -1, interactive = false) {
  return (
    '<div class="chain">' +
    it.sockets
      .map((s, i) => {
        const wire = i && s.group === it.sockets[i - 1].group ? '<i></i>' : i ? '<u></u>' : ''
        const lead = it.sockets.find((t) => t.group === s.group && isActive(t.gem?.gem))?.gem
        const off =
          s.gem && !isActive(s.gem.gem) && (!lead || !compatible(activeIndex(lead.gem), supportIndex(s.gem.gem)))
        const dot = `<span class="${off ? 'dormant' : s.gem ? 'filled' : ''}" data-type="${s.type}" title="${s.type}孔">${s.gem ? img(artId(s.gem)) : s.type}</span>`
        return wire + (interactive ? btn('socket:' + i, dot, i === focus) : dot)
      })
      .join('') +
    '</div>'
  )
}
function compare(it: Item, equipped: (Item | null)[], keys: string[], level: number, gift: number) {
  const set = equipped.map((o, i) => (i === it.slot ? it : o))
  const before = calculate(level, equipped, gift),
    after = calculate(level, set, gift)
  const prev = resolve(equipped, keys),
    next = resolve(set, keys)
  const delta = (name: string, n: number, str: string) =>
    Math.abs(n) < 0.00001 ? '' : `<span class="${n < 0 ? 'loss' : 'gain'}">${name} ${str}</span> `
  const stats = (Object.keys(labels) as Key[])
    .map((k) => delta(labels[k], after[k] - before[k], signed(k, after[k] - before[k])))
    .join('')
  const changes = prev
    .map((b, i) => {
      const a = next[i]
      if (summary(a) !== summary(b))
        return '<div>' + hot[i] + ' <s>' + summary(b) + '</s> → ' + summary(a) + '</div>'
      if (a.skill < 0) return ''
      const d = +(directDamage(a, after) - directDamage(b, before)).toFixed(1)
      return delta(hot[i] + ' 單擊', d, (d > 0 ? '+' : '') + d)
    })
    .join('')
  const lost = equipped[it.slot]
  const unbound = it.sockets
    .map((s, i) =>
      s.gem && isActive(s.gem.gem) && !keys.includes(s.gem.id)
        ? '<div>可指派 ' + summary(linked(it, i)) + '</div>'
        : '',
    )
    .join('')
  return (
    (stats + changes + unbound || '數值及快捷鍵不變') +
    (lost
      ? '<h4>原裝備 · ' +
        esc(lost.name) +
        '</h4>' +
        chain(lost) +
        lost.sockets
          .map((s, i) =>
            s.gem && isActive(s.gem.gem) ? '<div class="loss">卸下 ' + summary(linked(lost, i)) + '</div>' : '',
          )
          .join('') +
        (lost.legend !== undefined ? legends[lost.legend].desc : '') +
        (lost.relic ? realm(lost.relic).trait : '')
      : '')
  )
}
export class Gear extends Inventory {
  opened = false
  private panel = document.createElement('div')
  private tab = 'gear'
  private selected?: Item
  private socket = 0
  private stone?: Item
  private filter = 0
  private warning = ''
  private message = ''
  private dragging?: { id: number; item: Item; x: number; y: number; dx: number; dy: number; ghost?: HTMLElement }
  private ignoreClick = false
  constructor() {
    super()
    const p = this.panel
    p.style.setProperty('--chapel', `url("${new URL('./chapel.png', document.baseURI).href}")`)
    p.hidden = true
    p.id = 'vault'
    p.setAttribute('role', 'dialog')
    p.setAttribute('aria-label', '角色整備')
    document.body.append(p)
    p.onclick = (e) => {
      e.stopPropagation()
      if (this.dragging) return
      if (this.ignoreClick) {
        this.ignoreClick = false
        return
      }
      const el = e.target as HTMLElement
      const cmd = el.closest('button')?.dataset.cmd
      if (cmd) this.act(cmd)
      else if (el === p) this.close()
    }
    // Browsers may suppress the next synthetic click after a captured touch drag.
    let touch: { id: number; button: HTMLButtonElement; x: number; y: number } | undefined
    p.addEventListener(
      'touchend',
      (e) => {
        if (e.cancelable && this.ignoreClick) e.preventDefault()
      },
      { passive: false },
    )
    p.onpointerdown = (e) => {
      e.stopPropagation()
      if (!e.isPrimary) return
      this.ignoreClick = false
      const button = (e.target as HTMLElement).closest('button')
      touch =
        e.pointerType === 'touch' && button && !button.disabled
          ? { id: e.pointerId, button, x: e.clientX, y: e.clientY }
          : undefined
      const tile = (e.target as HTMLElement).closest<HTMLElement>('[data-tile]')
      if (!tile || this.dragging) return
      const box = tile.getBoundingClientRect()
      this.dragging = {
        id: e.pointerId,
        item: this.bag[+tile.dataset.tile!],
        x: e.clientX,
        y: e.clientY,
        dx: e.clientX - box.x,
        dy: e.clientY - box.y,
      }
      tile.setPointerCapture(e.pointerId)
    }
    p.onpointermove = (e) => {
      const d = this.dragging
      if (!d || e.pointerId !== d.id || (!d.ghost && Math.hypot(e.clientX - d.x, e.clientY - d.y) < 6)) return
      if (!d.ghost) {
        const tile = p.querySelector<HTMLElement>('[data-tile="' + this.bag.indexOf(d.item) + '"]')!
        const box = tile.getBoundingClientRect()
        d.ghost = tile.cloneNode(true) as HTMLElement
        d.ghost.removeAttribute('data-cmd')
        d.ghost.className = 'ghost'
        Object.assign(d.ghost.style, { width: box.width + 'px', height: box.height + 'px' })
        p.append(d.ghost)
      }
      d.ghost.style.left = e.clientX - d.dx + 'px'
      d.ghost.style.top = e.clientY - d.dy + 'px'
      const pos = this.target(e)
      d.ghost.classList.toggle('bad', !fits(this.bag, d.item, pos))
    }
    p.onpointerup = (e) => {
      e.stopPropagation()
      const d = this.dragging
      if (touch?.id === e.pointerId && !d?.ghost) {
        const { button, x, y } = touch
        touch = undefined
        this.dragging = undefined
        this.ignoreClick = true
        if (
          button.dataset.cmd &&
          Math.hypot(x - e.clientX, y - e.clientY) < 10 &&
          button.contains(document.elementFromPoint(e.clientX, e.clientY))
        )
          this.act(button.dataset.cmd)
        return
      }
      if (!d || d.id !== e.pointerId) return
      if (d.ghost) {
        this.ignoreClick = true
        const pos = this.target(e)
        const slot = document.elementFromPoint(e.clientX, e.clientY)?.closest<HTMLElement>('[data-slot]')
        this.selected = d.item
        const ok = slot ? +slot.dataset.slot! === d.item.slot && this.equip(d.item) : this.move(d.item, pos)
        this.message = ok ? '' : '位置無效，已復原'
        this.warning = ''
        d.ghost.remove()
        this.render()
      }
      this.dragging = undefined
    }
    p.onpointercancel = () => {
      touch = undefined
      this.cancel()
    }
  }
  private target(e: PointerEvent) {
    const b = this.panel.querySelector('.grid')!.getBoundingClientRect()
    const d = this.dragging!,
      cell = b.width / columns
    const x = Math.round((e.clientX - d.dx - b.x) / cell),
      y = Math.round((e.clientY - d.dy - b.y) / cell)
    return x < 0 ||
      x >= columns ||
      y < 0 ||
      e.clientX < b.x ||
      e.clientX >= b.right ||
      e.clientY < b.top ||
      e.clientY >= b.bottom
      ? -1
      : y * columns + x
  }
  private cancel() {
    this.dragging?.ghost?.remove()
    this.dragging = undefined
  }
  open(tab: 'gear' | 'gems') {
    this.opened = true
    this.panel.hidden = false
    this.tab = tab
    this.selected =
      tab === 'gear'
        ? (this.bag.find((o) => o.slot >= 0) ?? this.equipped.find((o) => o) ?? this.bag[0])
        : (this.equipped.find((o) => o?.sockets.length) ?? this.bag.find((o) => o.slot >= 0))
    this.socket = 0
    this.stone = undefined
    this.warning = this.message = ''
    this.filter = 0
    this.panel.innerHTML = ''
    this.render()
  }
  close() {
    this.cancel()
    this.opened = false
    this.panel.hidden = true
    this.save()
  }
  private act(cmd: string) {
    if (this.dragging) return
    const [action, id] = cmd.split(':'),
      n = Number(id),
      it = this.selected,
      confirm = this.warning === cmd
    this.warning = this.message = ''
    switch (action) {
      case 'close':
        return this.close()
      case 'gear':
      case 'gems':
        return this.open(action)
      case 'filter':
        this.filter = n
        break
      case 'sort':
        if (!this.sort()) this.message = '無法重新排列，保留原位'
        break
      case 'tidy':
        if (!confirm) this.warning = cmd
        else {
          this.tidy()
          if (it && !this.all().includes(it)) this.selected = undefined
        }
        break
      case 'slot':
        this.selected = this.equipped[n] ?? undefined
        this.socket = 0
        this.stone = undefined
        break
      case 'item':
        this.selected = this.bag[n]
        this.socket = 0
        this.stone = undefined
        break
      case 'cell':
        if (it && this.bag.includes(it) && !this.move(it, n)) this.message = '沒有足夠的相鄰空格'
        break
      case 'recover':
        if (this.recover(this.reserve[n])) {
          this.selected = this.bag[0]
          this.filter = 0
        } else this.message = '請先騰出空格'
        break
      case 'lock':
        if (it) {
          it.locked = !it.locked
          this.save()
        }
        break
      case 'drop':
        if (it && canDrop(it)) {
          if (!confirm) this.warning = cmd
          else if (this.discard(it)) this.selected = undefined
        }
        break
      case 'equip':
        if (it) this.equip(it)
        break
      case 'remove':
        if (it && !this.remove(it.slot)) this.message = '背包空間不足'
        break
      case 'edit':
        this.tab = 'gems'
        this.socket = 0
        this.stone = undefined
        break
      case 'socket':
        this.socket = n
        this.stone = undefined
        break
      case 'gem':
        this.stone = this.bag.find((o) => o.gem === n)
        break
      case 'pick':
        this.stone = this.bag[n]
        break
      case 'link':
        if (it && this.stone) {
          this.message = this.reason(it, this.socket, this.stone)
          if (!this.message && this.insert(it, this.socket, this.stone)) {
            this.stone = undefined
            this.message = '已鑲嵌'
          }
        }
        break
      case 'clear':
        if (it && !this.extract(it, this.socket)) this.message = '背包已滿，寶石留在原孔'
        else this.stone = undefined
        break
    }
    this.render()
  }
  private equippedList(gems = false) {
    return (
      '<section><h3>穿戴部位</h3><div class="geq">' +
      slots
        .map((name, i) => {
          const it = this.equipped[i]
          return btn(
            'slot:' + i,
            img(it ? artId(it) : 20 + i * 2) + '<b>' + name + '</b>' + (it ? chain(it) : '<small>空</small>'),
            !!it && it === this.selected,
            !it,
            `data-slot="${i}" style="--tone:${it ? tone(it) : '#5d6470'}"`,
          )
        })
        .join('') +
      '</div>' +
      (gems
        ? '<div class="bindings">' +
          this.builds
            .map((b, i) => '<span>' + hot[i] + (b.skill < 0 ? ' —' : img(effect(activeIds[b.skill]))) + '</span>')
            .join('') +
          '</div>'
        : fold('角色屬性', this.statsHTML())) +
      '</section>'
    )
  }
  private statsHTML() {
    const a = this.stats
    return (Object.keys(labels) as Key[])
      .filter((k) => a[k] > 0)
      .map((k) => '<div class="stat">' + labels[k] + '<b>' + value(k, a[k]) + '</b></div>')
      .join('')
  }
  private grid() {
    const list = this.bag
    const filters = [
      '全部',
      '裝備',
      '寶石',
      '保護',
      ...(this.reserve.length ? ['暫存 ' + this.reserve.length] : []),
    ]
    const controls = filters.map((f, i) => btn('filter:' + i, f, this.filter === i)).join('')
    const tiles = list
      .map((it, i) => {
        const [w, h] = shape(it),
          shown = [true, it.slot >= 0, it.slot < 0, it.locked][this.filter]
        const style = `grid-column:${(it.pos % columns) + 1}/span ${w};grid-row:${Math.floor(it.pos / columns) + 1}/span ${h};--tone:${tone(it)}`
        return btn(
          'item:' + i,
          img(packed(artId(it))) + (it.locked ? '<b>◆</b>' : '') + (it.slot >= 0 ? chain(it) : ''),
          it === this.selected,
          false,
          `data-tile="${i}" data-slot-kind="${it.slot}" data-width="${w}" aria-label="${esc(it.name).replaceAll('"', '&quot;')}" style="${style}" ${shown ? '' : 'data-dim'}`,
        )
      })
      .join('')
    const cells = Array.from({ length: capacity }, (_, i) =>
      btn(
        'cell:' + i,
        '',
        false,
        false,
        `aria-label="格 ${i + 1}" style="grid-column:${(i % columns) + 1};grid-row:${Math.floor(i / columns) + 1}"`,
      ),
    ).join('')
    return (
      '<section class="pack" aria-label="行囊"><nav>' +
      controls +
      '</nav>' +
      (this.filter === 4
        ? '<div class="reserve">' +
          this.reserve.map((it, i) => btn('recover:' + i, img(artId(it)) + esc(it.name) + ' · 取回')).join('') +
          '</div>'
        : '<div class="grid">' + cells + tiles + '</div>') +
      '<nav><small>' +
      this.used +
      ' / ' +
      capacity +
      '</small>' +
      btn('sort', '整理') +
      btn('tidy', this.warning === 'tidy' ? '確認清理？' : '清理白藍裝') +
      '</nav></section>'
    )
  }
  private detail() {
    const it = this.selected
    if (!it)
      return '<section><h3>物品詳情</h3><p>點選物品，再點空格或拖曳放置。拖至對應部位可穿戴。</p><p>◆ 保護物品與已鑲寶石的裝備不會被清理。</p></section>'
    const worn = this.equipped.includes(it),
      stone = it.gem !== undefined
    const line = (k: Key, v: number) =>
      '<span class="' + (v < 0 ? 'loss' : 'gain') + '">' + labels[k] + ' ' + signed(k, v) + '</span>'
    const mods = it.mods.map(([k, v]) => line(k, v))
    const affixes = it.affixes
      .map(
        (a) =>
          `<div class="affix"><small>${a.side} · T${a.tier} ${esc(a.name)}</small> ${line(a.key, a.value)}<small> 〔${value(a.key, a.lo)}–${value(a.key, a.hi)}〕</small></div>`,
      )
      .join('')
    const spec = it.relic ? '<p class="gold">' + realm(it.relic).trait + '（同名不疊加）</p>' : ''
    const attrs = stone
      ? fold('寶石效果', desc(it))
      : chain(it) +
        (it.legacy
          ? '<h4>舊裝 · 保留原值</h4>' + mods.join(' ')
          : '<div class="base">固定 ' +
            (mods[0] ?? '初始刻座') +
            '</div>' +
            fold('詞綴詳情 · ' + it.affixes.length, affixes)) +
        (it.legend !== undefined
          ? '<p class="gold">' +
            legends[it.legend].name +
            ' · ' +
            legends[it.legend].desc +
            '（觸發效果不疊加）</p>'
          : '') +
        spec +
        (!worn ? fold('換裝比較', compare(it, this.equipped, this.keys, this.level, this.gift)) : '')
    const actions =
      (stone ? '' : btn('edit', '鑲嵌') + btn(worn ? 'remove' : 'equip', worn ? '卸裝' : '穿戴', true)) +
      btn('lock', it.locked ? '解鎖' : '保護') +
      (!worn ? btn('drop', this.warning === 'drop' ? '確定銷毀' : '丟棄', false, !canDrop(it)) : '')
    return `<section class="detail"><h3>${stone ? esc(it.base) : slots[it.slot] + (worn ? ' · 已穿戴' : ' · 比較')}</h3><div class="info"><div class="identity" style="--tone:${tone(it)}">${img(artId(it))}<div><strong>${esc(it.name)}</strong><small>${stone ? esc(it.base) : rares[it.rarity] + ' · Lv.' + it.level} · ${shape(it).join('×')}</small></div></div>${attrs}</div><nav>${actions}</nav></section>`
  }
  private gems() {
    const it = this.selected,
      s = it?.sockets[this.socket]
    if (!it || !s) return '<section>請先穿戴裝備，或在行囊選裝備後按「鑲嵌」。</section><section></section>'
    const active = isActive(s.gem?.gem)
    const preview = this.stone ?? s.gem
    const list = this.bag
      .map((o, i) => ({ o, i }))
      .filter(({ o }) => o.gem !== undefined && (s.type === '通' || (s.type === '主') === isActive(o.gem)))
      .sort((a, b) => a.o.gem! - b.o.gem!)
    const shelf = list
      .map(({ o, i }, j) => {
        const cmd = j && list[j - 1].o.gem === o.gem ? 'pick:' + i : 'gem:' + o.gem
        const reason = this.reason(it, this.socket, o)
        return btn(
          cmd,
          img(artId(o)) + '<span>' + esc(o.name) + (reason ? '<small>' + reason + '</small>' : '') + '</span>',
          this.stone === o,
          !!reason,
        )
      })
      .join('')
    const sample = this.stone
      ? { ...it, sockets: it.sockets.map((o, i) => (i === this.socket ? { ...o, gem: this.stone } : o)) }
      : it
    const primary = sample.sockets.findIndex((o) => o.group === s.group && isActive(o.gem?.gem))
    const b = primary < 0 ? undefined : linked(sample, primary)
    const row = this.keys.indexOf(s.gem?.id ?? '-')
    const worn = this.equipped.includes(it)
    const group = sample.sockets.filter((o) => o.group === s.group)
    const inactive = group.filter(
      (o) => o.gem && !isActive(o.gem.gem) && (!b || !compatible(b.skill, supportIndex(o.gem.gem))),
    )
    const bind = !this.stone && active && worn && row >= 0 ? '<kbd>' + hot[row] + '</kbd>' : ''
    const actions =
      (s.gem ? btn('clear', '取下') : '') + (this.stone ? btn('link', s.gem ? '交換' : '鑲入', true) : '')
    return `<section class="grow"><h3 style="color:${tone(it)}">${esc(it.name)}</h3>${chain(it, this.socket, true)}<small>金線同組 · 主動限一顆 · 通用孔兩用</small><h4>行囊 · ${s.type}孔</h4><div class="glist">${shelf || '尚無對應寶石，可先從其他部位取下。'}</div></section>
   <section class="detail"><h3>第 ${s.group + 1} 組 · ${worn ? '已穿戴' : '未穿戴'}</h3><div class="info">${this.stone ? '預覽 · ' : ''}${b ? summary(b) : '未連結主動寶石'}${inactive.map((o) => '<div class="loss">' + esc(o.gem!.name) + ' · 未生效</div>').join('')}
    ${preview ? (this.stone ? '<h4>待鑲入</h4>' : '') + '<div class="identity">' + img(artId(preview)) + '<strong>' + esc(preview.name) + '</strong>' + bind + '</div>' + fold('技能說明', desc(preview)) : '<p>選擇寶石後按「鑲入」。</p>'}
   </div><nav>${actions}</nav></section>`
  }
  private render() {
    const p = this.panel,
      old = Array.from(p.querySelectorAll('section,.info,.glist,.reserve')).map((e) => e.scrollTop)
    p.innerHTML = `<article><header>${btn('gear', '裝備行囊', this.tab === 'gear')}${btn('gems', '寶石', this.tab === 'gems')}<em>◇　A B Y S S F A L L　◇</em><b>${this.failed ? '存檔異常 · 暫停寫入' : 'Lv. ' + this.level + '　' + this.xp + ' / ' + this.next}</b>${btn('close', '返回 ×')}</header><div class="gcols ${this.tab}">${this.equippedList(this.tab === 'gems')}${this.tab === 'gear' ? this.grid() + this.detail() : this.gems()}</div></article>`
    p.querySelectorAll('section,.info,.glist,.reserve').forEach((e, i) => {
      if (old[i] && !e.classList.contains('info')) e.scrollTop = old[i]
    })
    if (this.message) {
      const note = document.createElement('aside')
      note.textContent = this.message
      p.append(note)
      setTimeout(() => note.remove(), 1800)
    }
  }
}
