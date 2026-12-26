import { mountLens } from './lensPanel'
import { categoryOf, readings, show, why, type Sample } from './lens'
import { sky, badge, mark } from './astral'
import { crystal } from './crystal'
import { astralInfo } from './items'
import {
  evadeChance,
  rechargeDelay,
  rechargeSpeed,
  nextHand,
  contactScale,
  missiles,
  summonLimit,
  spawnCount,
  flowRate,
  autoOf,
  cycle,
  threshold,
  bloodCost,
} from './combat'
import { guideGem, originName } from './lapidary'
import { family, rootLink } from './zenith'
import { upgradeGem } from './items'
import { holy, xpNeed, sourceText } from './dawn'
import { phials, chargeRule, summary as vialInfo } from './phials'
import { inspect, vacancies } from './lexicon'
import { edgeOf, pairText, needLevel, profile } from './items'
import { description } from './regalia'
import { stars, origins } from './stars'
import { source } from './starText'
import { families, forgeCost, forgeReason, seals, socketLimit, previewJoin } from './forge'
import type { dressed } from './wardrobe'
import { attackInfo, weapons } from './weapons'
import { isActive, activeIndex, supportIndex, activeIds, gemIds, stoneArt } from './codex'
import { img, effect, packed } from './art'
import {
  attackInterval,
  ailmentScale,
  ailmentRate,
  element,
  cost,
  skills,
  supports,
  compatible,
  mismatch,
  directDamage,
  type Build,
} from './combat'
import { realm } from './realms'
import {
  imbue,
  artId,
  labels,
  specialization,
  baseIndex,
  bases,
  colors,
  rares,
  slots,
  places,
  fitsPlace,
  slotAt,
  single,
  protection,
  locationOf,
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
import { previewStats, Inventory, columns, capacity, canDrop, fits } from './inventory'
import './gear.css'
import './vault.css'
import './folio.css'
import './lens.css'
import type { actor } from './actors'
import { examples, play, showcase } from './folio'
export type { Item } from './items'
const fold = (name: string, content: string) =>
  content ? '<details><summary>' + name + '</summary>' + content + '</details>' : ''
const esc = (s: string) =>
  s.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;')
const btn = (cmd: string, txt: string, on = false, disabled = false, extra = '') =>
  `<button data-cmd="${cmd}" class="${on ? 'glit' : ''}" ${disabled ? 'disabled' : ''} ${extra}>${txt}</button>`
const radiance = (it?: Item | null) =>
  it?.sky
    ? 'data-shine data-sky="' + sky(it)!.glyph + '"'
    : it && ((it.gem !== undefined && it.gem >= 500 && it.gem <= 523) || it.rarity >= 2 || it.relic)
      ? 'data-shine'
      : ''
const tone = (it: Item) => sky(it)?.color ?? (it.relic ? '#72e8d4' : colors[it.rarity])
function desc(it: Item) {
  const n = it.gem!
  const info = isActive(n) ? skills[activeIndex(n)] : supports[supportIndex(n)]
  return (
    '<div class="effect">' +
    img(effect(n)) +
    '<span>' +
    esc(info.tags) +
    '<br>' +
    esc(info.desc) +
    '</span></div>'
  )
}
const hot = 'QER'
const linkNames = (b: Build) =>
  b.skill < 0
    ? '空格'
    : [
        skills[b.skill].name,
        ...b.supports.map(
          (i, j) => (b.free && j >= b.supports.length - b.free ? '內建 ' : '') + supports[i].name,
        ),
      ].join('・')
const summary = (b: Build, st: Inventory['stats']) =>
  b.skill < 0 ? '空格' : linkNames(b) + '  ◇' + cost(b, false, st) + (b.source ? ' · 來自' + b.source : '')
const token = (n: number) => '<i class="coin" style="background-position:' + (n * 100) / 15 + '% center"></i>'
const sections = ['升降稀有度', '詞綴與數值', '孔型與連線']
function chain(it: Item, focus = -1, interactive = false) {
  return (
    '<div class="chain">' +
    it.sockets
      .map((s, i) => {
        const wire = i && s.group === it.sockets[i - 1].group ? '<i></i>' : i ? '<u></u>' : ''
        const off =
          s.gem &&
          !isActive(s.gem.gem) &&
          !it.sockets.some(
            (t) => t.group === s.group && compatible(activeIndex(t.gem?.gem), supportIndex(s.gem?.gem)),
          )
        const lit = it.sockets[focus]?.group === s.group ? 'shared ' : ''
        const dot = `<span class="${lit}${off ? 'dormant' : s.gem ? 'filled' : ''}" data-type="${s.type}" title="${s.type}孔">${s.gem ? img(artId(s.gem)) : s.type}</span>`
        return wire + (interactive ? btn('socket:' + i, dot, i === focus) : dot)
      })
      .join('') +
    '</div>'
  )
}
export function weaponText(it: Item) {
  if (it.slot !== 0) return ''
  const kind = bases[0][baseIndex(it)]?.attack ?? 'sword',
    w = weapons[kind]
  return (
    '<div class="gain">' +
    (single(it) ? '單手' : '雙手') +
    ' · 武器攻擊 ' +
    (w.power + edgeOf(it)) +
    ' · 間隔 ' +
    w.interval +
    ' 秒' +
    specialization(it)
      .map(([k, n]) => ' · ' + labels[k] + signed(k, n))
      .join('') +
    '</div>'
  )
}
export function compare(
  it: Item,
  equipped: (Item | null)[],
  keys: string[],
  level: number,
  gift: number,
  talents: Inventory['talents'],
  apply: (b: Build) => Build = (b) => b,
  wishes: string[] = [],
) {
  const targets = it.slot === 0 ? [0, 8] : it.slot === 5 ? [5, 7] : [it.slot]
  return targets
    .map((place) => {
      const name = '<h4>' + places[place] + '</h4>'
      if (!fitsPlace(equipped, it, place))
        return name + (place === 8 ? '雙持限長劍、匕首、戰斧與短杖' : '請先卸下副手')
      return (
        (targets.length > 1 ? name : '') +
        previewPlace(place, it, equipped, keys, level, gift, talents, apply, wishes)
      )
    })
    .join('')
}
function previewPlace(
  place: number,
  it: Item,
  equipped: (Item | null)[],
  keys: string[],
  level: number,
  gift: number,
  talents: Inventory['talents'],
  apply: (b: Build) => Build,
  wishes: string[],
) {
  const set = equipped.map((o, i) => (i === place ? it : o))
  const before = previewStats(level, equipped, gift, talents, wishes),
    after = previewStats(level, set, gift, talents, wishes)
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
      if (a.skill < 0 && b.skill < 0) return ''
      const left = apply(b),
        right = apply(a)
      const change =
        summary(left, before) !== summary(right, after)
          ? '<div>' + hot[i] + ' <s>' + summary(left, before) + '</s> → ' + summary(right, after) + '</div>'
          : ''
      const hit = (build: Build, st: typeof before) => +directDamage(build, st).toFixed(2)
      if (a.skill !== b.skill) return change + (a.skill < 0 ? '' : '單擊 ' + hit(right, after))
      const diff = (name: string, x: number, y: number) =>
        +x.toFixed(3) === +y.toFixed(3)
          ? ''
          : '<div>' + name + ' ' + +x.toFixed(3) + ' → ' + +y.toFixed(3) + '</div>'
      const burn = (v: Build, st: typeof before) =>
        directDamage(v, st) * ailmentRate(element(v)) * ailmentScale(st)
      const stats =
        diff('單擊', hit(left, before), hit(right, after)) +
        (skills[a.skill].tags.includes('投射')
          ? diff('投射數', missiles(b.skill, left.supports, before), missiles(a.skill, right.supports, after))
          : '') +
        (skills[a.skill].source === '召喚物'
          ? diff('召喚上限', summonLimit(left.supports, before), summonLimit(right.supports, after)) +
            diff(
              '每次召喚',
              spawnCount(b.skill, left.supports, before),
              spawnCount(a.skill, right.supports, after),
            )
          : '') +
        (before.cores?.includes('apex-ouro') || after.cores?.includes('apex-ouro')
          ? diff(
              '近距直擊',
              hit(left, before) * contactScale(before, b.skill, 45, skills[b.skill].source === '召喚物'),
              hit(right, after) * contactScale(after, a.skill, 45, skills[a.skill].source === '召喚物'),
            )
          : '') +
        diff('冷卻秒', cycle(left, before), cycle(right, after)) +
        diff('異常／秒', burn(left, before), burn(right, after)) +
        ([6, 8, 17, 25, 47, 48, 49, 64, 65, 66, 73].includes(a.skill)
          ? diff(
              '間隔秒',
              attackInterval(b.skill, left.supports, before),
              attackInterval(a.skill, right.supports, after),
            )
          : '')
      return (
        change +
        (stats ? '<div class="skillDiff">' + hot[i] + ' ' + skills[b.skill].name + stats + '</div>' : '')
      )
    })
    .join('')
  const lost = equipped[place]
  const prior = attackInfo(nextHand(before, place === 8)),
    future = attackInfo(nextHand(after, place === 8))
  const unbound = it.sockets
    .map((s, i) =>
      s.gem && isActive(s.gem.gem) && !keys.includes(s.gem.id)
        ? '<div>可指派 ' + summary(imbue(linked(it, i), it.slot === 0 ? it : set[0], set), after) + '</div>'
        : '',
    )
    .join('')
  return (
    (it.seal ? '<p class="gold">' + description(it) + '</p>' : '') +
    (lost?.seal ? '<p>失去 ' + description(lost) + '</p>' : '') +
    (it.slot === 0 || prior.hit !== future.hit || prior.seconds !== future.seconds
      ? '<div>' +
        (place === 8 && !before.off ? '空' : prior.name) +
        ' → ' +
        future.name +
        ' · ' +
        future.style +
        '</div><div>射程 ' +
        (place === 8 && !before.off ? 0 : prior.reach) +
        ' → ' +
        future.reach +
        '　普攻 ' +
        (place === 8 && !before.off ? 0 : prior.hit) +
        ' → ' +
        future.hit +
        '　回能 ' +
        (place === 8 && !before.off ? 0 : prior.gain) +
        ' → ' +
        future.gain +
        '　間隔 ' +
        (place === 8 && !before.off ? 0 : prior.seconds) +
        ' → ' +
        future.seconds +
        ' 秒' +
        '</div>'
      : '') +
    (before.evasion !== after.evasion
      ? '<div>被動閃避 ' +
        value('armor', evadeChance(before)) +
        ' → ' +
        value('armor', evadeChance(after)) +
        '</div>'
      : '') +
    (before.shield !== after.shield ||
    before.recharge !== after.recharge ||
    before.delayCut !== after.delayCut
      ? '<div>護盾恢復 ' +
        +rechargeSpeed(after).toFixed(1) +
        '／秒 · 延遲 ' +
        +rechargeDelay(after).toFixed(2) +
        ' 秒</div>'
      : '') +
    (changes + stats + unbound || '數值及快捷鍵不變') +
    (lost
      ? '<h4>原裝備 · ' +
        badge(lost) +
        esc(lost.name) +
        '</h4>' +
        chain(lost) +
        lost.sockets
          .map((s, i) =>
            s.gem && isActive(s.gem.gem)
              ? '<div class="loss">卸下 ' +
                summary(imbue(linked(lost, i), lost.slot === 0 ? lost : equipped[0], equipped), before) +
                '</div>'
              : '',
          )
          .join('') +
        (lost.legend !== undefined ? legends[lost.legend].desc : '') +
        (lost.relic ? realm(lost.relic).trait : '')
      : '')
  )
}
import { maintained } from './eclipse'
import { openReadiness } from './readiness'
export class Gear extends Inventory {
  private bookFilter = ''
  onSilk?: () => void
  opened = false
  private panel = document.createElement('div')
  private movingItem = false
  private purse = false
  private chosen = -1
  private sheetPage = 0
  context?: () => { floor: string[]; contract: number; noRecovery: boolean; apply: (b: Build) => Build }
  private die = 0
  private tab = 'gear'
  private place = ''
  private query = ''
  private category = 'socket'
  meter?: (id: string) => { cd: number; hurt: number; casts: number; spent: number; why: string } | undefined
  vitals?: () => { hp: number; mp: number }
  private gemPage = 0
  private largeShelf?: (terms: string[]) => string
  private search() {
    const input = this.panel.querySelector<HTMLInputElement>('.finder input')
    if (!input) return
    this.query = input.value
    const terms = this.query.toLocaleLowerCase().trim().split(/\s+/)
    if (this.largeShelf) {
      const grid = this.panel.querySelector<HTMLElement>('.glist')!
      grid.innerHTML = this.largeShelf(terms)
      grid.dispatchEvent(new Event('scroll'))
      return
    }
    let count = 0
    this.panel.querySelectorAll<HTMLButtonElement>('.glist button').forEach((el) => {
      const text = el.dataset.search!.toLocaleLowerCase()
      el.hidden =
        (!!this.place &&
          this.category !== 'book' &&
          (this.place === '超限' ? !el.dataset.limit : el.dataset.place !== this.place)) ||
        (this.category === 'book' &&
          !!this.bookFilter &&
          !el.dataset.kind?.split(' ').includes(this.bookFilter)) ||
        !terms.every((t) => text.includes(t)) ||
        (this.category === 'fit' && !!el.dataset.blocked)
      if (!el.hidden) count++
    })
    this.panel.querySelector<HTMLElement>('.emptyList')!.hidden = !!count
    this.panel.querySelector<HTMLElement>('.glist')!.dispatchEvent(new Event('scroll'))
  }
  private study?: number
  private mode = 1
  private physical?: Build
  private stop?: () => void
  private resetSearch() {
    this.study = undefined
    this.mode = 1
    this.place = ''
    this.query = ''
    this.gemPage = 0
    this.category = 'socket'
  }

  private selected?: Item
  private socket = 0
  private stone?: Item
  private filter = 0
  private warning = ''
  private message = ''
  private dragging?: {
    id: number
    item: Item
    x: number
    y: number
    dx: number
    dy: number
    ghost?: HTMLElement
  }
  interrupt = () => {}
  private ignoreClick = false
  private hold?: number
  constructor(
    private readonly portrait: typeof dressed,
    private readonly renderActor: typeof actor,
  ) {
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
      const cmd = el.closest<HTMLElement>('[data-cmd]')?.dataset.cmd
      if (cmd) this.act(cmd)
      else if (this.tab === 'gear' && el.closest('.paper,.pack') && !el.closest('button')) this.act('dismiss')
      else if (el === p) this.close()
    }
    // Browsers may suppress the next synthetic click after a captured touch drag.
    let touch: { id: number; button: HTMLButtonElement; x: number; y: number } | undefined
    this.interrupt = () => {
      if (touch || this.dragging) this.ignoreClick = true
      touch = undefined
      this.cancel()
    }
    p.addEventListener(
      'touchend',
      (e) => {
        if (e.cancelable && this.ignoreClick) e.preventDefault()
      },
      { passive: false },
    )
    p.oncontextmenu = (e) => {
      if ((e.target as Element).closest('[data-tile],[data-slot]')) e.preventDefault()
    }
    p.onpointerdown = (e) => {
      clearTimeout(this.hold)
      e.stopPropagation()
      if (!e.isPrimary) return
      this.ignoreClick = false
      const button = (e.target as HTMLElement).closest('button')
      touch =
        e.pointerType === 'touch' && button && !button.disabled
          ? { id: e.pointerId, button, x: e.clientX, y: e.clientY }
          : undefined
      const tile = (e.target as HTMLElement).closest<HTMLElement>('[data-tile]')
      if (this.tab === 'gear' && button?.matches('[data-tile],[data-slot]:enabled')) {
        this.hold = window.setTimeout(() => {
          if (!button.isConnected || this.dragging?.ghost) return
          this.cancel()
          this.ignoreClick = true
          touch = undefined
          this.act(button.dataset.cmd!)
        }, 470)
      }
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
      if (touch && Math.hypot(touch.x - e.clientX, touch.y - e.clientY) > 6) clearTimeout(this.hold)
      const d = this.dragging
      if (!d || e.pointerId !== d.id || (!d.ghost && Math.hypot(e.clientX - d.x, e.clientY - d.y) < 6)) return
      clearTimeout(this.hold)
      if (!d.ghost) {
        const tile = p.querySelector<HTMLElement>('[data-tile="' + this.bag.indexOf(d.item) + '"]')!
        const box = tile.getBoundingClientRect()
        d.ghost = tile.cloneNode(true) as HTMLElement
        d.ghost.removeAttribute('data-cmd')
        d.ghost.className = 'ghost'
        Object.assign(d.ghost.style, { width: box.width + 'px', height: box.height + 'px' })
        p.append(d.ghost)
        p.classList.add('moving')
      }
      d.ghost.style.left = e.clientX - d.dx + 'px'
      d.ghost.style.top = e.clientY - d.dy + 'px'
      const pos = this.target(e)
      const over = document.elementFromPoint(e.clientX, e.clientY)?.closest<HTMLElement>('[data-slot]')
      d.ghost.classList.toggle(
        'bad',
        over ? !fitsPlace(this.equipped, d.item, Number(over.dataset.slot)) : !fits(this.bag, d.item, pos),
      )
      p.querySelectorAll('.landing').forEach((el) => el.classList.remove('landing'))
      if (over && fitsPlace(this.equipped, d.item, Number(over.dataset.slot))) over.classList.add('landing')
      else if (!over && fits(this.bag, d.item, pos)) {
        const [w, h] = shape(d.item)
        for (let y = 0; y < h; y++)
          for (let x = 0; x < w; x++)
            p.querySelector('[data-cmd="cell:' + (pos + x + y * columns) + '"]')?.classList.add('landing')
      }
    }
    p.onpointerup = (e) => {
      clearTimeout(this.hold)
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
        this.movingItem = false
        this.selected = d.item
        const ok = slot ? this.equip(d.item, +slot.dataset.slot!) : this.move(d.item, pos)
        this.message = ok
          ? ''
          : slot && this.level < needLevel(d.item)
            ? '需角色 Lv.' + needLevel(d.item)
            : '位置無效，已復原'
        if (slot && ok) this.selected = undefined
        this.warning = ''
        d.ghost.remove()
        p.classList.remove('moving')
        this.purse = false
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
      y = Math.round((e.clientY - d.dy - b.y) / (b.height / (capacity / columns)))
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
    clearTimeout(this.hold)
    this.panel.classList.remove('moving')
    this.panel.querySelectorAll('.landing').forEach((el) => el.classList.remove('landing'))
    this.dragging?.ghost?.remove()
    this.dragging = undefined
  }
  open(tab: 'gear' | 'gems' | 'character') {
    this.resetSearch()
    this.movingItem = false
    this.opened = true
    this.panel.hidden = false
    this.tab = tab
    this.purse = false
    this.sheetPage = 0
    this.selected =
      tab !== 'gems'
        ? undefined
        : (this.equipped.find((o) => o?.sockets.length) ?? this.bag.find((o) => o.slot >= 0))
    this.socket = 0
    this.stone = undefined
    this.warning = this.message = ''
    this.chosen = -1
    this.filter = 0
    this.panel.innerHTML = ''
    this.render()
  }
  close() {
    this.stop?.()
    this.stop = this.physical = undefined
    this.cancel()
    this.opened = false
    this.panel.hidden = true
    this.save()
  }
  shortcut(k: string) {
    if (this.dragging) return
    if (k === 'Escape') {
      if (this.tab === 'forge') this.act('back')
      else if (this.tab === 'gear' && (this.selected || this.purse)) this.act('dismiss')
      else this.close()
      return
    }
    const tab = k === 'KeyC' ? 'character' : k === 'KeyI' ? 'gear' : k === 'KeyG' ? 'gems' : null
    if (tab) tab === this.tab ? this.close() : this.open(tab)
  }
  private act(cmd: string) {
    if (this.dragging) return
    if (cmd.startsWith('help:')) {
      const [, action, id] = cmd.split(':')
      inspect(
        this,
        action === 'item' ? this.selected : undefined,
        action === 'stat' ? (id as Key) : undefined,
        this.tab === 'forge' ? this.die : undefined,
        action === 'item' ? id : undefined,
        this.context?.(),
      )
      return
    }
    if (cmd === 'tryout') {
      this.panel.querySelector('.showcase')!.dispatchEvent(new Event('compare'))
      return
    }
    if (cmd === 'guide') {
      const info = this.panel.querySelector<HTMLElement>('.showcase .info')!
      const title = info.querySelector('h4')!
      info.scrollTop += title.getBoundingClientRect().top - info.getBoundingClientRect().top
      return
    }
    if (cmd === 'expand') {
      const expanded = this.panel.querySelector('.gems')!.classList.toggle('expanded')
      this.panel.querySelector('[data-cmd="expand"]')!.setAttribute('aria-expanded', String(expanded))
      return
    }
    const [action, id] = cmd.split(':'),
      n = Number(id),
      it = this.selected,
      confirm = this.warning === cmd
    this.warning = this.message = ''
    if (!['item', 'slot', 'choose', 'filter'].includes(action)) this.chosen = -1
    if (action !== 'wallet') this.purse = false
    if (action !== 'mode') {
      this.mode = 1
      this.study = undefined
    }
    this.movingItem = action === 'relocate'
    switch (action) {
      case 'aura':
        return openReadiness(this, () => this.render())
      case 'vialInfo':
      case 'vials':
        return phials(this, false, () => this.render())
      case 'autolv':
        if (this.failed || this.readOnly) return
        this.autoLevel = !this.autoLevel
        this.cultivate(0)
        this.save()
        break
      case 'levelGem': {
        const o = this.stone ?? it?.sockets[this.socket]?.gem
        if (!this.failed && !this.readOnly && o && upgradeGem(o)) {
          this.packedPages.changed(o)
          this.refresh()
          this.save()
          this.message = o.name + ' Lv.' + o.level
        }
        break
      }
      case 'consecrate':
        if (it?.abyss !== undefined) {
          this.message = '侵蝕封存，不可改孔'
          break
        }
        if (!confirm) {
          this.warning = cmd
          this.message = '消耗 4 珠砂改成聖潔專孔，再點確認'
          break
        }
        this.message =
          it && this.consecrate(it, this.socket)
            ? '聖潔孔已開啟'
            : '需要 4 珠砂、物等 13、同組主或通孔，限一聖孔'
        break
      case 'relocate':
        this.message = '點選空格移動物品'
        break
      case 'study':
        this.study = n
        this.panel.querySelector('.glist .glit')?.classList.remove('glit')
        this.panel.querySelector('[data-cmd="study:' + n + '"]')?.classList.add('glit')
        return this.displayTrial()
      case 'mode':
        this.mode = n
        return this.displayTrial(true)
      case 'compare': {
        const info = this.panel.querySelector<HTMLElement>('.float .info')
        const comparison = info?.querySelector<HTMLDetailsElement>('details:last-of-type')
        if (!comparison || !info) break
        comparison.open = true
        info.scrollTop += comparison.getBoundingClientRect().top - info.getBoundingClientRect().top
        return
      }
      case 'dismiss':
        this.selected = undefined
        break
      case 'choose':
        this.chosen = n
        this.message = '請選要使用' + seals[n][0] + '的裝備'
        break
      case 'depositAll':
        this.purse = true
        this.message = this.transfer() ? '隨身通貨已全部入庫' : '未存入'
        break
      case 'wallet':
        this.purse = !this.purse
        this.selected = undefined
        break
      case 'sheet':
        this.sheetPage = n
        break
      case 'forge':
        if (it && it.slot >= 0) {
          this.tab = 'forge'
          this.die = seals.findIndex((_, i) => this.supplies[i] >= forgeCost(it, i) && !forgeReason(it, i))
          if (this.die === -1) this.die = 0
        }
        break
      case 'back':
        this.tab = 'gear'
        break
      case 'die':
        this.die = n
        break
      case 'strike':
        if (it && this.supplies[this.die] >= forgeCost(it, this.die) && !forgeReason(it, this.die)) {
          if (!confirm) this.warning = cmd
          else
            this.message = this.forge(it, this.die)
              ? seals[this.die][1] + '完成 · 餘 ' + this.supplies[this.die] + '　' + this.returns
              : '未變更，通貨已保留'
        }
        break
      case 'silk':
        this.close()
        this.onSilk?.()
        return
      case 'close':
        return this.close()
      case 'character':
      case 'gear':
      case 'gems':
        return this.open(action)
      case 'gpage':
        this.gemPage = n
        this.search()
        this.panel.querySelector('.glist')!.scrollTop = 0
        return
      case 'category':
        this.gemPage = 0
        this.category = id
        this.stone = undefined
        break
      case 'filter':
        this.selected = undefined
        this.filter = n
        break
      case 'sort':
        this.selected = undefined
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
        if (this.tab === 'gear' && this.equipped[n] === it) {
          this.selected = undefined
          break
        }
        if (this.tab === 'character') this.tab = 'gear'
        this.resetSearch()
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
        if (it && this.bag.includes(it)) {
          if (!this.move(it, n)) this.message = '沒有足夠的相鄰空格'
          else this.selected = undefined
        } else this.selected = undefined
        break
      case 'recover':
        if (this.recover(this.pending[n])) {
          this.selected = this.bag[0]
          this.filter = 0
        } else this.message = '請先騰出空格'
        break
      case 'lock':
        if (it) {
          it.locked = !it.locked
          this.packedPages.changed(it)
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
        if (it && !this.equip(it, id ? n : it.slot)) this.message = '雙持須兩把單手武器，換雙手前請卸副手'
        break
      case 'remove':
        if (it && !this.remove(this.equipped.indexOf(it))) this.message = '背包空間不足'
        break
      case 'match': {
        if (!it || it.gem === undefined) break
        const candidates = this.equipped
          .flatMap((item) =>
            item
              ? item.sockets.flatMap((s, i) => {
                  if (this.reason(item, i, it)) return []
                  const linked = item.sockets.some((o) => o.group === s.group && isActive(o.gem?.gem))
                  return [{ item, i, rank: (s.gem ? 1 : 0) + (!isActive(it.gem) && !linked ? 2 : 0) }]
                })
              : [],
          )
          .sort((a, b) => a.rank - b.rank)
        const target = candidates[0]
        if (!target) {
          this.message = '穿戴裝備沒有相容孔洞'
          break
        }
        this.resetSearch()
        this.tab = 'gems'
        this.selected = target.item
        this.socket = target.i
        this.stone = it
        break
      }
      case 'edit':
        this.resetSearch()
        this.tab = 'gems'
        this.socket = 0
        this.stone = undefined
        break
      case 'socket':
        this.resetSearch()
        this.socket = n
        this.stone = undefined
        break
      case 'gem':
        this.stone = this.bag.find((o) => o.gem === n)
        break
      case 'owned':
        {
          const gem = this.owned().find((e) => e.o.id === decodeURIComponent(id))?.o
          this.stone = it?.sockets[this.socket]?.gem === gem ? undefined : gem
        }
        break
      case 'pick':
        this.stone = this.bag[n]
        break
      case 'cancelStone':
        this.stone = undefined
        break
      case 'link':
        if (it && this.stone) {
          this.message = this.reason(it, this.socket, this.stone)
          if (!this.message && this.insert(it, this.socket, this.stone)) {
            this.stone = undefined
            this.message = '已鑲嵌'
          } else if (!this.message) this.message = '移轉失敗，已保留原配置'
        }
        break
      case 'clear':
        if (it && !this.extract(it, this.socket)) this.message = '受保護、背包已滿或寫入失敗，寶石留在原孔'
        else this.stone = undefined
        break
    }
    if (this.chosen >= 0 && this.selected && ['slot', 'item'].includes(action)) {
      if (this.selected.slot >= 0) {
        this.tab = 'forge'
        this.die = this.chosen
      }
      this.chosen = -1
    }
    this.render()
  }
  private equippedList() {
    return (
      '<div class="geq">' +
      places
        .map((name, i) => {
          const it = this.equipped[i]
          if (this.tab === 'gems' && slotAt(i) >= 5 && !it?.sockets.length) return ''
          const badges =
            it && this.tab === 'gems'
              ? it.sockets.map((s) => hot[this.keys.indexOf(s.gem?.id ?? '-')] ?? '').join('')
              : ''
          return btn(
            'slot:' + i,
            img(
              it
                ? slotAt(i) === 0 && this.tab !== 'gems'
                  ? packed(artId(it))
                  : artId(it)
                : 20 + slotAt(i) * 2,
              it,
            ) +
              '<b>' +
              name +
              '</b>' +
              (it && this.tab !== 'gems'
                ? chain(it)
                : badges
                  ? '<span class="keys">' + badges + '</span>'
                  : ''),
            !!it && this.tab !== 'character' && this.selected === it,
            !it,
            `${radiance(it)} data-slot="${i}" title="${it ? badge(it) + esc(it.name) : name + ' · 空'}" style="--tone:${it ? tone(it) : '#768692'}"`,
          )
        })
        .join('') +
      '</div>'
    )
  }
  private paper() {
    const w = attackInfo(this.stats)
    const center =
      this.tab === 'gear'
        ? btn('wallet', '製裝通貨　' + this.supplies.reduce((a, b) => a + b, 0))
        : btn('gear', '返回行囊')
    return `<section class="portrait paper"><div class="stage"><canvas width="76" height="64" aria-label="目前穿戴外觀"></canvas></div>
    <div class="title"><strong>${origins[this.origin]?.name ?? '守 夜 人'}</strong><small>Lv. ${this.level}　${w.name}</small></div>
    ${this.equippedList()}<div class="foot">${center}</div></section>`
  }
  private walletView() {
    return `<section class="float purse"><h3>製裝通貨　·　餘燼 ${this.funds}　◆ ${this.available(2)}${btn('dismiss', '×')}</h3><div class="info">${families.map((ids, k) => '<strong>' + sections[k] + '</strong>' + ids.map((i) => btn('choose:' + i, token(i) + '<span>' + seals[i][0] + '</span><b>× ' + this.supplies[i] + '</b>')).join('')).join('')}<strong>營地工藝台 · 高階</strong>${[16, 17].map((i) => '<span>' + crystal(i) + seals[i][0] + ' × ' + this.supplies[i] + '</span>').join('')}</div><small>${this.atCamp ? btn('depositAll', '一鍵存入全部通貨', false, !this.carried.some(Boolean)) + ' 可用含倉庫' : '點通貨，再選裝備預覽。確認才扣除。'}</small></section>`
  }
  private character() {
    const ctx = this.context?.(),
      a = this.stats,
      w = attackInfo(a),
      v = this.vitals?.() ?? a
    if (ctx?.noRecovery) a.regen = a.leech = 0
    const group = (name: string, keys: Key[]) =>
      '<div><h4>' +
      name +
      '</h4>' +
      keys
        .map((k) => {
          return (
            '<div role="button" tabindex="0" class="stat" data-cmd="help:stat:' +
            k +
            '">' +
            labels[k] +
            '<b>' +
            value(k, a[k]) +
            '</b></div>'
          )
        })
        .join('') +
      '</div>'
    const meter = (k: 'hp' | 'mp', name: string) => {
      const current = Math.min(a[k], Math.ceil(v[k]))
      return `<div data-cmd="help:stat:${k}" class="meter ${k}" style="--fill:${Math.max(0, (100 * current) / a[k])}%">${name} <b>${current} / ${a[k]}</b></div>`
    }
    const totals = `<div class="meters">${meter('hp', '生命')}${meter('mp', '能量')}</div><div class="profile">${img(w.icon)}<div><strong>${w.name}</strong>　${w.style}<br><span class="metrics"><span>傷害 ${w.hit}</span><span>射程 ${w.reach}</span><span>間隔 ${w.seconds} 秒</span><span>回能 ${w.gain}</span></span></div></div>
      ${a.off ? '<p>雙持輪擊 · 普攻速度 +10%　副手 ' + attackInfo(nextHand(a, true)).name + ' · 傷害 ' + attackInfo(nextHand(a, true)).hit + ' · 間隔 ' + attackInfo(nextHand(a, true)).seconds + ' 秒</p>' : ''}
      <p>物理減傷 ${value('armor', a.armor)} · 被動閃避 ${value('armor', evadeChance(a))}（近戰／衝鋒／飛行物）<br>能量護盾 ${a.shield} · 停傷 ${+rechargeDelay(a).toFixed(2)} 秒後恢復 ${+rechargeSpeed(a).toFixed(1)}／秒</p>
      <p>自然回能 ${+flowRate(a).toFixed(2)}／秒　普攻回能 ${w.gain}</p><div class="numbers">${group('防禦與回復', ['defense', 'armor', 'evasion', 'shield', 'plateRate', 'evadeRate', 'shieldRate', 'recharge', 'delayCut', 'regen', 'leech'])}${group('攻擊與速度', ['damage', 'crit', 'speed', 'haste'])}${group('傷害來源', ['strike', 'magic', 'minion', 'affliction'])}${group('技能', ['attackSpeed', 'minionCrit', 'area', 'projectiles'])}${group('武器與流派', ['skillRank', 'command', 'hymn', 'relayTempo', 'fracture', 'duet', 'chillWard', 'edge', 'flow', 'gain', 'roll', 'basic', 'shot', 'close', 'field', 'spirit', 'arc', 'trap', 'stride', 'hex', 'ritual', 'breaker', 'impact'].filter((k) => a[k as Key]) as Key[])}${group('元素與毒素增傷', ['fire', 'cold', 'shock', 'poison'])}</div>`
    const base = calculate(this.level, [])
    const entries = (Object.keys(labels) as Key[])
      .filter((k) => base[k])
      .map((k) => labels[k] + ' ' + value(k, base[k]))
      .join('　')
    const sources =
      '<h4>等級基礎 · Lv. ' +
      this.level +
      '</h4>' +
      entries +
      (this.origin < 0
        ? ''
        : '<h4>永久天賦 · ' +
          this.remaining +
          ' 點待分配</h4>' +
          [origins[this.origin].id, ...this.path]
            .map((k) => {
              const node = stars.get(k)!
              return '<p>' + node.name + '　' + source(node) + '</p>'
            })
            .join('')) +
      '<h4>穿戴加成 · 套用上限前</h4>' +
      this.equipped
        .map((o, i) => {
          if (!o) return ''
          const count = o.legend === undefined ? 0 : legends[o.legend].mods.length
          return (
            '<p>' +
            places[i] +
            '　' +
            badge(o) +
            esc(o.name) +
            astralInfo(o) +
            weaponText(o) +
            (o.slot >= 1 && o.slot <= 4 && !o.legacy
              ? ' · ' + protection(profile(o.slot, baseIndex(o)))
              : '') +
            o.affixes.map(pairText).join('') +
            '<br><span class="gain">' +
            (o.mods
              .slice(0, o.mods.length - count)
              .map(([k, v]) => labels[k] + signed(k, v))
              .join('　') || '無額外數值') +
            '</span></p>'
          )
        })
        .join('') +
      '<h4>傳奇與遺物</h4>' +
      ([
        ...new Set(
          this.equipped
            .flatMap((o) => [
              description(o),
              o?.relic ? realm(o.relic).trait : '',
              o?.legend !== undefined ? legends[o.legend].name + ' · ' + legends[o.legend].desc : '',
            ])
            .filter(Boolean),
        ),
      ]
        .map((t) => '<p class="gold">' + t + '</p>')
        .join('') || '無')
    const skillsView =
      '<h4>快捷技能 · 目前配置</h4>' +
      this.builds
        .map((b, i) => {
          if (b.skill < 0) return '<p>' + hot[i] + '　未指派</p>'
          return (
            '<div class="effect">' +
            img(effect(activeIds[b.skill])) +
            '<span>' +
            hot[i] +
            '　' +
            this.skillText(b) +
            '</span></div>'
          )
        })
        .join('') +
      (this.circuits.length
        ? '<h4>生效中的自動連線</h4>' + this.circuits.map((b) => '<p>' + this.skillText(b) + '</p>').join('')
        : '') +
      '<h4>藥囊 · 珠砂 ' +
      this.dust +
      '</h4>' +
      this.belt.map((b) => '<p>' + vialInfo(b) + '</p>').join('') +
      '<p>' +
      chargeRule +
      '</p>' +
      btn('vialInfo', '藥水圖鑑與改造') +
      '<h4>本層效果</h4>' +
      (ctx?.floor.map((t) => '<p>' + t + '</p>').join('') || '目前無暫時效果')
    return (
      this.paper() +
      `<section class="sheet"><nav>${['戰鬥屬性', '數值來源', '寶石與本層'].map((t, i) => btn('sheet:' + i, t, i === this.sheetPage)).join('')}${btn('help:all', '詞綴圖鑑')}</nav><div class="readout">${[totals, sources, skillsView][this.sheetPage]}</div></section>`
    )
  }
  private skillText(b: Build) {
    const z = this.context?.().apply(b) ?? b
    const added = z.supports.slice(b.supports.length).map((i) => supports[i].name)
    const set =
      this.selected && !this.equipped.includes(this.selected)
        ? this.equipped.map((item, i) =>
            i === locationOf(this.equipped, this.selected!) ? this.selected! : item,
          )
        : this.equipped
    const st = previewStats(this.level, set, this.gift, this.talents, this.wishes),
      low = (this.vitals?.().hp ?? st.hp) < st.hp * 0.5,
      primary = readings({ build: z, stats: st, low }),
      auto = autoOf(z),
      m = this.meter?.(z.id ?? '')
    return (
      'Lv.' +
      (z.rank ?? 1) +
      ' ' +
      (auto === undefined
        ? ''
        : `<strong>自動 · 不可手施</strong> ${m?.why ?? (auto === 41 && !z.driver ? '缺同組引導' : '等待條件')} ${auto === 40 ? '承傷 ' + Math.floor(m?.hurt ?? 0) + '/' + threshold(z) : ''} · 餘${(m?.cd ?? 0).toFixed(1)}秒 · ${m?.casts ?? 0} 次 / 耗 ${m?.spent ?? 0}<br>`) +
      linkNames(b) +
      (b.source ? ' · 來自' + b.source : '') +
      (added.length ? ' · 本層 ' + added.join('、') : '') +
      '<br><span class="gain">' +
      primary
        .slice(0, 3)
        .map((r) => r.name + ' ' + show(r))
        .join(' · ') +
      (st.rules?.some((r) => ['horizon', 'plague', 'choir', 'bank'].includes(r))
        ? ' · 近／遠 ' +
          [45, 120]
            .map(
              (d) =>
                +(
                  directDamage(z, st) * contactScale(st, z.skill, d, skills[z.skill].source === '召喚物')
                ).toFixed(1),
            )
            .join('/')
        : '') +
      (bloodCost(z, st, low) ? ' · 生命 ' + bloodCost(z, st, low) : '') +
      '</span>'
    )
  }
  private inventory() {
    const it = this.selected
    const overlay = this.movingItem ? '' : this.purse ? this.walletView() : it ? this.detail() : ''
    return this.paper() + this.grid() + overlay
  }
  private preview() {
    const canvas = this.panel.querySelector<HTMLCanvasElement>('.portrait canvas')
    if (!canvas) return
    const c = canvas.getContext('2d')!
    let prev = -1
    const draw = (time: number) => {
      if (!canvas.isConnected || !this.opened) return
      const step = Math.floor(time / 250) % 6
      if (prev !== step) {
        prev = step
        c.clearRect(0, 0, 76, 64)
        c.drawImage(this.portrait(1, 0, step, this.equipped), -12, -19)
      }
      requestAnimationFrame(draw)
    }
    draw(performance.now())
  }
  private grid() {
    const list = this.bag
    const filters = [
      '全部',
      '裝備',
      '寶石',
      '保護',
      ...(this.pending.length ? ['暫存 ' + this.pending.length] : []),
    ]
    const controls = filters.map((f, i) => btn('filter:' + i, f, this.filter === i)).join('')
    const tiles = list
      .map((it, i) => {
        const [w, h] = shape(it),
          shown = [true, it.slot >= 0, it.slot < 0, it.locked][this.filter]
        const style = `grid-column:${(it.pos % columns) + 1}/span ${w};grid-row:${Math.floor(it.pos / columns) + 1}/span ${h};--tone:${tone(it)}`
        return btn(
          'item:' + i,
          img(packed(artId(it)), it) + (it.locked ? '<b>◆</b>' : '') + (it.slot >= 0 ? chain(it) : ''),
          it === this.selected,
          false,
          `${radiance(it)} data-tile="${i}" data-slot-kind="${it.slot}" data-width="${w}" aria-label="${badge(it) + esc(it.name).replaceAll('"', '&quot;')}" style="${style}" ${shown ? '' : 'data-dim'}`,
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
          this.pending
            .map((it, i) => btn('recover:' + i, img(artId(it), it) + badge(it) + esc(it.name) + ' · 取回'))
            .join('') +
          '</div>'
        : '<div class="grid">' + cells + tiles + '</div>') +
      '<nav><small>' +
      this.used +
      ' / ' +
      capacity +
      '</small>' +
      btn('sort', '整理') +
      btn('tidy', this.warning === 'tidy' ? '確認清理' : '清理白藍') +
      '</nav></section>'
    )
  }
  private detail() {
    const it = this.selected!
    const worn = this.equipped.includes(it),
      stone = it.gem !== undefined
    const line = (k: Key, v: number) =>
      '<span class="' + (v < 0 ? 'loss' : 'gain') + '">' + labels[k] + ' ' + signed(k, v) + '</span>'
    const mods = it.mods.map(([k, v]) => line(k, v))
    const defense = stone || it.legacy ? '' : protection(profile(it.slot, baseIndex(it)))
    const affixes = it.affixes
      .map(
        (a) =>
          `<div class="affix" data-cmd="help:item:${esc(a.name)}"><small>${mark(it, a)}${a.crafted ? '✧ 工藝 ' : a.old ? '舊制 ' : ''}${a.side}綴 T${a.tier} · ${esc(a.name)}</small><span>${line(a.key, a.value)}${pairText(a)} <small>〔${value(a.key, a.lo)}–${value(a.key, a.hi)}〕</small></span></div>`,
      )
      .join('')
    const spec = it.relic ? '<p class="gold">' + realm(it.relic).trait + '（同名不疊加）</p>' : ''
    const bagPreview = () => {
      const ex = examples(it.gem!, undefined, this.stats, this.equipped[0], this.context?.().apply)[1]
      const b = ex.build,
        sid = supportIndex(it.gem)
      if (sid < 0) {
        b.rank = it.level
        b.quality = it.quality
      } else {
        b.ranks = { [sid]: it.level }
        b.grades = { [sid]: it.quality ?? 0 }
      }
      return (
        '<div class="description">' +
        desc(it) +
        '</div><div class="scaling">' +
        categoryOf(it.gem!, it.level) +
        ' · 品質 ' +
        (it.quality ?? 0) +
        '%<br>預覽 · ' +
        skills[b.skill].name +
        '<br>' +
        readings(ex)
          .slice(0, 3)
          .map((r) => r.name + ' ' + show(r))
          .join('　') +
        '</div>'
      )
    }
    const attrs = stone
      ? bagPreview()
      : (it.legacy
          ? '<h4>舊裝 · 保留原值</h4>' + mods.join(' ')
          : '<div class="base">固定 ' +
            (mods[0] ?? '初始刻座') +
            (defense ? ' · ' + defense : '') +
            '</div>' +
            (affixes || '<small>無隨機詞綴</small>')) +
        (it.legend !== undefined
          ? '<p class="gold">' +
            legends[it.legend].name +
            ' · ' +
            legends[it.legend].desc +
            ' · ' +
            mods.slice(1 + it.affixes.length).join(' · ') +
            '（觸發效果不疊加）</p>'
          : '') +
        (it.seal ? '<p class="gold">' + description(it) + ' · ' + mods.at(-1) + '</p>' : '') +
        spec +
        (it.sockets.length ? chain(it) : '') +
        astralInfo(it) +
        weaponText(it) +
        (single(it)
          ? '<p>雙持普攻輪擊，速度 +10%。技能取主手攻擊力，武器內建輔助僅套用一把（副手孔用副手，其餘用主手）。</p>'
          : it.slot === 0 && this.equipped[8]
            ? '<p>雙手武器 · 請先卸下副手</p>'
            : '') +
        (!worn
          ? fold(
              '換裝比較',
              compare(
                it,
                this.equipped,
                this.keys,
                this.level,
                this.gift,
                this.talents,
                this.context?.().apply,
                this.wishes,
              ),
            )
          : '')
    const actions =
      (stone
        ? btn('match', '找孔鑲嵌', true)
        : btn('edit', '鑲嵌') +
          btn(
            worn ? 'remove' : 'equip',
            worn ? '卸裝' : it.slot === 5 ? '戒Ⅰ' : single(it) ? '主手' : '穿戴',
            true,
            !worn && (this.level < needLevel(it) || !fitsPlace(this.equipped, it, it.slot)),
          ) +
          (!worn && (single(it) || it.slot === 5)
            ? btn(
                it.slot === 5 ? 'equip:7' : 'equip:8',
                it.slot === 5 ? '戒Ⅱ' : '副手',
                false,
                this.level < needLevel(it) || (it.slot === 0 && !single(this.equipped[0])),
              )
            : '')) +
      (!stone && !it.legacy && !it.starter ? btn('forge', '打造') : '') +
      btn('lock', it.locked ? '解鎖' : '保護') +
      (!worn ? btn('drop', this.warning === 'drop' ? '確認丟棄' : '丟棄', false, !canDrop(it)) : '')
    return `<section class="detail float ${worn ? 'worn' : ''}"><h3>${btn('dismiss', '×')}${worn ? '' : btn('relocate', '移位')}${stone ? esc(it.base) : (worn ? places[this.equipped.indexOf(it)] : slots[it.slot]) + (worn ? ' · 已穿戴' : btn('compare', '換裝比較'))}${stone ? '' : btn('help:item', '圖鑑', false, false, 'aria-label="詞綴圖鑑"')}</h3><div class="info"><div class="identity" style="--tone:${tone(it)}">${img(artId(it), it)}<div><strong>${badge(it) + esc(it.name)}</strong><small>${stone ? esc(it.base) : rares[it.rarity] + ' · 物等 ' + it.level + ' · 需 Lv.' + needLevel(it)} · ${shape(it).join('×')}</small></div></div>${attrs}</div><nav>${actions}</nav></section>`
  }
  private smith(it: Item) {
    const n = this.die
    const cost = forgeCost(it, n)
    const reason = forgeReason(it, n) || (this.supplies[n] < cost ? '通貨不足，清理地城房間可取得' : '')
    return `<section class="tools">${families.map((ids, k) => '<strong>' + sections[k] + '</strong>' + ids.map((i) => btn('die:' + i, token(i) + '<span>' + seals[i][0] + '<small>持有 ' + this.supplies[i] + '</small></span>', i === n)).join('')).join('')}</section>
    <section class="detail smith"><div class="identity" style="--tone:${tone(it)}">${img(artId(it), it)}<div><strong>${badge(it) + esc(it.name)}</strong><small>${rares[it.rarity]} · 物等 ${it.level}　孔 ${it.sockets.length}/${socketLimit(it)}</small></div></div>
    <div class="info">${btn('help:item', '合格池 · ' + vacancies(it))}${chain(it)}${astralInfo(it)}${weaponText(it)}${it.legend !== undefined ? '<div class="gold">固有 · ' + legends[it.legend].name + '（保留）</div>' : ''}
    ${it.affixes.map((a) => '<span class="gain">' + mark(it, a) + (a.crafted ? '✧ 工藝 ' : a.old ? '舊制 ' : '') + a.side + ' T' + a.tier + ' ' + a.name + ' ' + labels[a.key] + signed(a.key, a.value) + pairText(a) + '</span> ').join('') || '無隨機詞綴'}
    </div><div class="terms"><p>${seals[n][2]} ${n === 6 ? previewJoin(it) : ''}</p><div class="loss">${reason || (this.warning === 'strike' ? '消耗 ' + cost + ' 枚' + seals[n][0] + '，無法還原。' : '每次消耗 ' + cost + ' 枚' + seals[n][0])}</div></div>
    <nav>${btn('back', this.warning ? '取消' : '返回背包')}${btn('strike', this.warning ? '確定消耗 ×' + cost : seals[n][1] + ' ×' + cost, true, !!reason)}</nav></section>`
  }
  private displayTrial(keepScroll = false) {
    this.stop?.()
    const target = this.panel.querySelector<HTMLElement>('.showcase')!
    const top = keepScroll ? target.querySelector('.info')?.scrollTop : 0
    const it = this.selected,
      s = it?.sockets[this.socket],
      current = this.physical,
      book = this.category === 'book'

    const id = this.study ?? this.stone?.gem ?? s?.gem?.gem ?? (current ? activeIds[current.skill] : 0)
    const sid = supportIndex(id)
    const worn = book || !it || this.equipped.includes(it)
    const set = worn
      ? this.equipped
      : this.equipped.map((v, i) => (i === locationOf(this.equipped, it) ? it : v))
    const stats =
      worn && !book ? this.stats : previewStats(this.level, set, this.gift, this.talents, this.wishes)
    const active = activeIndex(id)
    const ctx = this.context?.()
    const linkedHere =
      active >= 0 && it && s && current?.skill !== active
        ? {
            skill: active,
            supports: [
              ...new Set(
                it.sockets
                  .filter((o) => o.group === s.group)
                  .map((o) => supportIndex(o.gem?.gem))
                  .filter((i) => compatible(active, i)),
              ),
            ],
          }
        : current
    const pair = examples(
      id,
      book ? undefined : linkedHere,
      stats,
      !book && it?.slot === 0 ? it : set[0],
      ctx?.apply,
      (this.vitals?.().hp ?? stats.hp) < stats.hp / 2,
      book,
      ctx?.contract,
    )

    const stone = book ? undefined : (this.stone ?? s?.gem)
    const level = stone?.level ?? 1
    if (stone && stone.gem === id) {
      const b = pair[1].build
      if (sid < 0) {
        b.rank = level
        b.quality = stone.quality
      } else {
        b.ranks = { ...b.ranks, [sid]: level }
        b.grades = { ...b.grades, [sid]: stone.quality ?? 0 }
      }
    }
    const promote = (v: number) => {
      const b = pair[1].build
      return sid < 0 ? { ...b, rank: v } : { ...b, ranks: { ...b.ranks, [sid]: v } }
    }
    if (stone) pair[1].build = promote(level)
    const incompatible = sid >= 0 && current && !compatible(current.skill, sid)
    const reason = incompatible
      ? '與' + skills[current.skill].name + '不相容 · ' + why(current.skill, sid)
      : sid >= 0 && !current && !book
        ? '同組無主動'
        : book
          ? sid < 0
            ? '圖鑑試演 · 僅計相容連線'
            : '圖鑑試演'
          : !this.stone && !s?.gem && !current
            ? '範例 · 尚未鑲嵌'
            : ''
    target.outerHTML = showcase(id, pair, this.mode, ' ' + reason + (worn ? '' : ' · 試穿'))
    const next = (v: number) =>
      readings({ ...pair[1], build: promote(v) })
        .slice(0, 3)
        .map((r) => r.name + ' ' + show(r))
        .join(' · ')
    const training = stone
      ? `<div class="cultivate">Lv.${level} ${level >= 20 ? (level === 25 ? '滿級' : '可突破') : '<progress value="' + stone.xp + '" max="' + xpNeed(level) + '"></progress> ' + stone.xp + '/' + xpNeed(level)} ${btn('autolv', this.autoLevel ? '自動開' : '自動關')}${level < 20 && (stone.xp ?? 0) >= xpNeed(level) ? btn('levelGem', '升級') : ''}<br>${next(level)}${level < 20 ? '<br>下級 ' + next(level + 1) : ''}</div>`
      : ''
    this.panel
      .querySelector('.showcase .info')!
      .insertAdjacentHTML(
        'afterbegin',
        training +
          '<details class="formula"><summary>品質 ' +
          (stone?.quality ?? 0) +
          '% · 突破與協同</summary>' +
          guideGem(id, stone?.quality, level) +
          '</details>' +
          '<p>' +
          (holy(id) ? '白金聖孔限定 · 同組相容技能生效<br>' : '') +
          sourceText(id) +
          '</p>',
      )
    if (ctx?.floor.length)
      this.panel
        .querySelector('.showcase .info')!
        .insertAdjacentHTML(
          'beforeend',
          '<details><summary>本次探索 · 暫時效果</summary>' +
            ctx.floor.map((t) => '<p>' + esc(t) + '</p>').join('') +
            '</details>',
        )

    if (this.origin >= 0) {
      const list = [origins[this.origin].id, ...this.path]
        .map((id) => {
          const s = stars.get(id)!
          return '<p>' + s.name + ' · ' + source(s) + '</p>'
        })
        .join('')
      this.panel
        .querySelector('.showcase .info')!
        .insertAdjacentHTML(
          'beforeend',
          '<details><summary>永久天賦 · ' + origins[this.origin].name + '</summary>' + list + '</details>',
        )
    }
    this.panel
      .querySelector('.showcase')!
      .insertAdjacentHTML(
        'beforeend',
        btn(
          'expand',
          '⛶',
          false,
          false,
          'aria-label="放大或縮小試演" aria-expanded="' +
            this.panel.querySelector('.gems')!.classList.contains('expanded') +
            '"',
        ),
      )
    const { free = 0, source: origin, tax, ...raw } = pair[1].build
    raw.supports = raw.supports.slice(0, raw.supports.length - free)
    const warning = !book && this.stone && it && s ? this.reason(it, this.socket, this.stone) : ''
    const replay = (sample?: Sample, worn = set, support?: number) => {
      this.stop?.()
      const demo = sample
        ? { ...pair[1], ...sample, condition: support === undefined ? pair[1].condition : rootLink(support) }
        : pair[this.mode]
      this.stop = play(
        this.panel.querySelector<HTMLCanvasElement>('.showcase canvas')!,
        demo,
        this.renderActor,
        worn,
      )
    }
    mountLens(
      this.panel.querySelector('.gems')!,
      this,
      id,
      stone,
      {
        raw,
        set,
        slot: it && !book ? set.indexOf(it) : -1,
        apply: ctx?.apply ?? ((b) => b),
        low: pair[1].low,
      },
      pair,
      this.mode,
      book,
      !worn || !!this.stone || !s?.gem || !!incompatible || !current,
      warning,
      replay,
    )
    if (top) this.panel.querySelector('.showcase .info')!.scrollTop = top
    replay()
  }
  private gems() {
    this.physical = undefined
    const it = this.selected,
      s = it?.sockets[this.socket]
    const tabs = [
      ['socket', '持有'],
      ['primary', '主動'],
      ['support', '輔助'],
      ['holy', '聖潔'],
      ['fit', '相容'],
      ['book', '圖鑑'],
    ]
    const entries = this.owned()
    const list = entries
      .filter(({ o }) =>
        this.category === 'primary'
          ? isActive(o.gem)
          : this.category === 'support'
            ? !isActive(o.gem) && !holy(o.gem)
            : this.category === 'holy'
              ? holy(o.gem)
              : true,
      )
      .sort((a, b) => a.o.gem! - b.o.gem!)
    const book = this.category === 'book'
    const bookRows = book
      ? gemIds
          .map((id) => {
            const data = isActive(id) ? skills[activeIndex(id)] : supports[supportIndex(id)]
            const kind = categoryOf(id) + ' · ' + data.tags
            return btn(
              'study:' + id,
              img(stoneArt(id)) + '<span>' + data.name + '<small>' + kind + '</small></span>',
              this.study === id,
              false,
              'data-kind="' +
                esc(
                  family(id) +
                    ' ' +
                    (isActive(id)
                      ? '主動 ' +
                        (activeIndex(id) === 89 ? '戰備' : maintained(activeIndex(id)) ? '常駐' : '') +
                        ' ' +
                        kind
                      : holy(id)
                        ? '聖潔'
                        : '輔助'),
                ) +
                '" data-search="' +
                esc(
                  originName(id) +
                    ' ' +
                    family(id) +
                    ' ' +
                    data.name +
                    ' ' +
                    kind +
                    ' ' +
                    data.desc +
                    ' ' +
                    sourceText(id),
                ) +
                '"',
            )
          })
          .join('')
      : ''
    const row = ({ o, label, place }: (typeof list)[number], j: number) => {
      const id = o.gem!,
        active = isActive(id)
      const cmd =
        this.bag.includes(o) && (!j || list[j - 1].o.gem !== id)
          ? 'gem:' + id
          : 'owned:' + encodeURIComponent(o.id)
      const plan = it && s ? this.plan(it, this.socket, o, [list[j]]) : '請選擇孔洞'
      const reason = typeof plan === 'string' ? plan : ''
      const text = active ? '主動 ' + skills[activeIndex(id)].tags : '輔助 ' + supports[supportIndex(id)].tags
      const info = active ? skills[activeIndex(id)] : supports[supportIndex(id)]
      return btn(
        cmd,
        img(artId(o), o) +
          '<span>' +
          esc(o.name) +
          ' · ' +
          o.level +
          ((o.xp ?? 0) >= xpNeed(o.level) && o.level < 20 ? ' ↑' : '') +
          '<small>' +
          categoryOf(id, o.level) +
          ' · ' +
          esc(label) +
          (reason ? '<br>' + esc(reason) : '') +
          '</small></span>',
        this.stone === o,
        false,
        (reason ? 'data-blocked="true" ' : '') +
          (o.level > 20 ? 'data-limit="true" ' : '') +
          'data-place="' +
          place +
          '" data-search="' +
          esc(categoryOf(id, o.level) + ' ' + label + ' ' + info.name + ' ' + text + ' ' + info.desc) +
          '"',
      )
    }
    if (!book && list.length > 120) {
      this.largeShelf = (terms) => {
        const batch = 64
        const filtered: number[] = []
        for (const [j, entry] of list.entries()) {
          if (this.place && (this.place === '超限' ? entry.o.level <= 20 : entry.place !== this.place))
            continue
          const id = entry.o.gem!,
            active = isActive(id)
          const info = active ? skills[activeIndex(id)] : supports[supportIndex(id)]
          const str = [
            categoryOf(id, entry.o.level),
            entry.label,
            info.name,
            active ? '主動' : '輔助',
            info.tags,
            info.desc,
          ]
            .join(' ')
            .toLocaleLowerCase()
          if (!terms.every((t) => str.includes(t))) continue
          if (
            this.category === 'fit' &&
            (!it || !s || typeof this.plan(it, this.socket, entry.o, [entry]) === 'string')
          )
            continue
          filtered.push(j)
        }
        const pages = Math.ceil(filtered.length / batch)
        if (!pages) return '<p class="emptyList">沒有符合的寶石</p>'
        const i = (this.gemPage = Math.max(0, Math.min(this.gemPage, pages - 1)))
        const controls =
          pages === 1
            ? ''
            : '<div style="grid-column:1/-1;text-align:center">' +
              btn('gpage:' + (i - 1), '上一頁', false, i === 0) +
              ' ' +
              (i + 1) +
              ' / ' +
              pages +
              ' ' +
              btn('gpage:' + (i + 1), '下一頁', false, i + 1 === pages) +
              '</div>'
        return (
          controls +
          filtered
            .slice(i * batch, i * batch + batch)
            .map((j) => row(list[j], j))
            .join('')
        )
      }
    }
    const shelf = book ? bookRows : this.largeShelf ? '' : list.map(row).join('')
    const catalog = `<section class="catalog"><div class="finder"><div class="findRow">${book ? '<select aria-label="圖鑑分類"><option value="">全部</option><option>主動</option><option>輔助</option><option>常駐</option><option>戰備</option><option>聖潔</option><option>變異</option><option>覺醒</option></select>' : '<select aria-label="寶石來源"><option value="">持有 ' + entries.length + '</option><option>穿戴</option><option>行囊</option><option>超限</option>' + (this.atCamp ? '<option>倉庫</option>' : '') + '</select>'}<input type="search" autocomplete="off" placeholder="搜尋名稱、標籤或效果" aria-label="搜尋寶石"></div><nav>${tabs.map(([id, name]) => btn('category:' + id, name, this.category === id)).join('')}</nav></div><div class="glist">${shelf}<p class="emptyList">沒有符合的寶石，請更換搜尋或分類。</p></div></section>`
    const stage = '<section class="showcase"></section>'
    if (!it || !s)
      return (
        catalog +
        '<div class="side">' +
        this.equippedList() +
        '<section>請選有孔的裝備，或從背包選取裝備後按「鑲嵌」。</section></div>' +
        stage
      )

    const preview = this.stone ? this.plan(it, this.socket, this.stone, entries) : undefined
    const move = typeof preview === 'string' ? undefined : preview
    const sample = move?.target ?? it
    const sid = supportIndex(sample.sockets[this.socket].gem?.gem)
    const leads = sample.sockets.flatMap((o, i) => (o.group === s.group && isActive(o.gem?.gem) ? [i] : []))
    const primary = leads.includes(this.socket)
      ? this.socket
      : (leads.find((i) => compatible(activeIndex(sample.sockets[i].gem?.gem), sid)) ?? leads[0] ?? -1)
    this.physical = primary < 0 ? undefined : linked(sample, primary)
    const worn = this.equipped.includes(it)
    const line = (i: number) => {
      const b = imbue(linked(sample, i), it.slot === 0 ? it : this.equipped[0], this.equipped)
      const row = (move?.keys ?? this.keys).indexOf(sample.sockets[i].gem!.id)
      const issues = sample.sockets.filter(
        (o) =>
          o.group === s.group &&
          o.gem &&
          !isActive(o.gem.gem) &&
          !compatible(b.skill, supportIndex(o.gem.gem)),
      )
      return (
        '<div class="links">' +
        (row < 0 ? '' : '<kbd>' + hot[row] + '</kbd> ') +
        this.skillText(b) +
        issues
          .map(
            (o) =>
              '<div class="loss">' +
              esc(o.gem!.name) +
              ' 未生效 · ' +
              mismatch(supportIndex(o.gem!.gem)) +
              '</div>',
          )
          .join('') +
        '</div>'
      )
    }
    const details = leads.length
      ? [primary, ...leads.filter((i) => i !== primary)].map(line).join('')
      : '同組無主動 · 輔助待啟用'
    const transfer = move
      ? '<div class="route">' +
        esc(move.label) +
        ' → ' +
        esc(it.base) +
        ' #' +
        (this.socket + 1) +
        (s.gem ? '<br>' + esc(s.gem.name) + ' → ' + esc(move.returnTo) : '') +
        '<br>快捷 ' +
        (move.changed.map((i) => hot[i] + ' ' + (skills[move.builds[i].skill]?.name ?? '停用')).join('、') ||
          '不變') +
        '</div>'
      : ''
    const actions = book
      ? btn('category:socket', '返回鑲嵌')
      : (!s.gem && !this.stone && it.level >= 13 && !it.sockets.some((o) => o.type === '聖')
          ? btn('consecrate', this.warning === 'consecrate' ? '確認 −4' : '祝聖')
          : '') +
        (this.stone ? btn('cancelStone', '取消') : '') +
        (s.gem && !this.stone
          ? btn('clear', it.locked || s.gem.locked ? '受保護' : '取下', false, !!(it.locked || s.gem.locked))
          : '') +
        (this.stone ? btn('link', !s.gem ? '鑲入' : move?.swap ? '交換' : '替換', true, !move) : '')
    const effectRow = s.gem ? '<p>孔內 · ' + esc(s.gem.name) + '</p>' : '點選左側寶石預覽連線效果'
    return (
      catalog +
      `<div class="side">${this.equippedList()}<section class="detail grow">
    <div class="socketHead"><div><strong style="--tone:${tone(it)}">${badge(it) + esc(it.name)}</strong>　${worn ? '' : '未穿戴 · '}第 ${s.group + 1} 組 ${move ? '· 預覽' : ''}</div>
    ${chain(sample, this.socket, true)}</div>
    <div class="info">${transfer}${details}${this.stone ? '' : effectRow}</div>
    <nav><small>${book ? '圖鑑預覽 · 非持有清單' : '金線同組 · ' + s.type + '孔'}</small>${actions}</nav></section></div>` +
      stage
    )
  }
  private render() {
    this.stop?.()
    this.stop = this.physical = undefined
    const p = this.panel
    const scroll = p.querySelector('.tools')?.scrollTop
    this.largeShelf = undefined
    const old = p.querySelector('.glist')?.scrollTop ?? 0
    const content =
      this.tab === 'forge' && this.selected
        ? this.smith(this.selected)
        : this.tab === 'character'
          ? this.character()
          : this.tab === 'gear'
            ? this.inventory()
            : this.gems()
    p.innerHTML = `<article><header>${btn('gear', '背包', this.tab === 'gear')}${btn('character', '角色資訊', this.tab === 'character')}${btn('gems', '寶石', this.tab === 'gems')}${btn('vials', '藥囊')}${this.atCamp ? btn('silk', '時裝', false, false, 'id="silkGate"') : ''}${this.tab === 'gems' ? btn('aura', '常駐／戰備 ' + this.allot().percent + '%') : '<b>' + (this.failed ? '存檔異常 · 暫停寫入' : 'Lv. ' + this.level + '　' + this.xp + ' / ' + this.next) + '</b>'}${btn('close', '返回 ×')}</header><div class="gcols ${this.tab}">${content}</div></article>`
    for (const el of p.querySelectorAll<HTMLElement>('.info,.readout,.glist')) {
      const hint = () =>
        el.classList.toggle('moreBelow', el.scrollTop + el.clientHeight < el.scrollHeight - 5)
      el.onscroll = hint
      el.addEventListener('toggle', hint, true)
      hint()
    }
    const tools = p.querySelector('.tools')
    if (tools) {
      if (scroll !== undefined) tools.scrollTop = scroll
      else tools.querySelector('.glit')?.scrollIntoView({ block: 'nearest' })
    }
    this.preview()
    if (this.tab === 'gems') this.displayTrial()
    const card = p.querySelector<HTMLElement>('.gear .float')
    const source = p.querySelector('.gear [data-tile].glit,.gear [data-slot].glit')
    if (card && source) {
      const position = () => {
        const b = card.parentElement!.getBoundingClientRect(),
          o = source.getBoundingClientRect()
        if (document.documentElement.hasAttribute('data-tall')) {
          card.style.left = card.style.right = card.style.width = ''
          const above = o.top - b.top,
            below = b.bottom - o.bottom
          card.style.top = above > below ? '0' : 'auto'
          card.style.bottom = above > below ? 'auto' : '0'
          card.style.height = Math.min(b.height * 0.66, Math.max(above, below) - 3) + 'px'
          return
        }
        card.style.top = card.style.bottom = card.style.height = ''
        const l = o.left - b.left,
          r = b.right - o.right
        card.style.left = l > r ? '0' : 'auto'
        card.style.right = l > r ? 'auto' : '0'
        card.style.width =
          Math.min(b.width * (card.querySelector('.affix') ? 0.5 : 0.44), Math.max(l, r) - 3) + 'px'
      }
      position()
      const resize = new ResizeObserver(position)
      resize.observe(source)
      resize.observe(card.parentElement!)
      this.stop = () => resize.disconnect()
    }
    const input = p.querySelector<HTMLInputElement>('.finder input')
    if (input) {
      const select = p.querySelector<HTMLSelectElement>('.finder select')
      if (select) {
        select.value = this.category === 'book' ? this.bookFilter : this.place
        select.onchange = () => {
          if (this.category === 'book') this.bookFilter = select.value
          else this.place = select.value
          this.gemPage = 0
          this.search()
        }
      }
      input.value = this.query
      input.oninput = () => {
        this.gemPage = 0
        this.search()
      }
      input.onkeydown = (e) => {
        if (e.key === 'Enter' && !e.isComposing) input.blur()
      }
      input.placeholder = this.category === 'book' ? '搜尋圖鑑 · 僅預覽' : '搜尋持有寶石'
      this.search()
      p.querySelector('.glist')!.scrollTop = this.stone || this.study !== undefined ? old : 0
    }
    if (this.message) {
      const note = document.createElement('aside')
      note.textContent = this.message
      p.append(note)
      setTimeout(() => note.remove(), 1800)
    }
  }
}
