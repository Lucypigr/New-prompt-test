import { realm } from './realms'
import { directDamage, element, cost, skills, supports, compatible, type Stats, type Build } from './combat'
import './gear.css'

const slots = ['武器', '頭盔', '護甲', '手套', '鞋', '戒指', '護符']
const bases = ['斷刃', '鐵盔', '鎖甲', '護手', '旅靴', '指環', '聖印']
const rares = ['普通', '魔法', '稀有', '傳奇']
const colors = ['#e2e2d4', '#8acafa', '#ffdd79', '#ff9556']
const labels: Record<Exclude<keyof Stats, 'gift' | 'relics'>, string> = {
  hp: '最大生命',
  mp: '最大能量',
  damage: '傷害',
  armor: '減傷',
  crit: '暴擊率',
  speed: '移速',
  haste: '施放速度',
  regen: '每秒回血',
  leech: '吸血',
  fire: '火焰',
  cold: '冰霜',
  shock: '閃電',
  poison: '毒素',
  area: '範圍',
  projectiles: '額外投射',
}
type Mod = [keyof typeof labels, number]
export type Item = { relic?: number; slot: number; name: string; rarity: number; level: number; mods: Mod[] }
const basic: Mod[] = [
  ['damage', 0.12],
  ['mp', 12],
  ['armor', 0.065],
  ['haste', 0.075],
  ['speed', 0.07],
  ['crit', 0.04],
  ['hp', 20],
]
const prefixes: [string, ...Mod][] = [
  ['熔金', 'fire', 0.22],
  ['霜痕', 'cold', 0.22],
  ['風暴', 'shock', 0.22],
  ['蛇吻', 'poison', 0.22],
  ['斬魂', 'damage', 0.075],
  ['噬血', 'leech', 0.009],
  ['巨人', 'area', 0.085],
]
const suffixes: [string, ...Mod][] = [
  ['獵隼', 'crit', 0.03],
  ['潮汐', 'mp', 9],
  ['荊棘', 'armor', 0.04],
  ['疾風', 'haste', 0.05],
  ['荒野', 'regen', 0.7],
  ['磐石', 'hp', 12],
]
const pick = <T>(a: T[]) => a[Math.floor(Math.random() * a.length)]
const round = (n: number) => +n.toFixed(3)
const key = 'abyssfall.gear.v1'
export const icon = (n: number) => './runes/' + n + '.png'
const img = (n: number) => '<img draggable="false" src="' + icon(n) + '" alt="">'
const btn = (cmd: string, txt: string, active = false, dis = false) =>
  `<button data-cmd="${cmd}" class="${active ? 'glit' : ''}" ${dis ? 'disabled' : ''}>${txt}</button>`
function display(k: keyof Stats, v: number) {
  return ['hp', 'mp', 'projectiles', 'regen'].includes(k) ? String(+v.toFixed(1)) : +(v * 100).toFixed(1) + '%'
}

export class Gear {
  gift = 0
  level = 1
  depth = 1
  xp = 0
  opened = false
  builds: Build[] = [
    { skill: 0, supports: [0, 11] },
    { skill: 1, supports: [4, 10] },
    { skill: 2, supports: [2, 7] },
  ]
  equipped: (Item | null)[] = slots.map(() => null)
  bag: Item[] = []
  private panel: HTMLDivElement
  private tab = 'gear'
  private row = 0
  private socket = 0
  private selected = 0
  private preview = -1
  private cleanup = false
  private warn = false
  private failed = false
  constructor() {
    try {
      const save = JSON.parse(localStorage.getItem(key) || 'null')
      if (save && save.builds?.length === 3 && save.equipped?.length === 7 && Array.isArray(save.bag)) {
        const { builds, level, xp, depth, equipped, bag } = save
        Object.assign(this, { builds, level, xp, depth, equipped, bag })
      }
    } catch {
      this.failed = true
    }
    this.panel = document.createElement('div')
    this.panel.id = 'vault'
    this.panel.hidden = true
    this.panel.setAttribute('role', 'dialog')
    this.panel.setAttribute('aria-label', '角色整備')
    document.body.appendChild(this.panel)
    this.panel.onclick = (e) => {
      e.stopPropagation()
      const cmd = (e.target as Element).closest('button')?.dataset.cmd
      if (cmd) this.act(cmd)
      else if (e.target === this.panel) this.close()
    }
    this.panel.onpointerdown = this.panel.onpointerup = (e) => e.stopPropagation()
  }
  get next() {
    return 12 + this.level * 6
  }
  get stats(): Stats {
    return Gear.calculate(this.level, this.equipped, this.gift)
  }
  private static calculate(level: number, equipped: (Item | null)[], gift = 0) {
    const l = level - 1
    const a: Stats = {
      hp: 100 + l * 8,
      mp: 100 + l * 2,
      damage: 1 + l * 0.074,
      armor: 0,
      crit: 0.07,
      speed: 1,
      haste: 1,
      regen: 0,
      leech: 0,
      fire: 0,
      cold: 0,
      shock: 0,
      poison: 0,
      area: 1,
      projectiles: 0,
    }
    for (const it of equipped) if (it) for (const [k, n] of it.mods) a[k] += n
    a.hp = Math.round(a.hp)
    a.mp = Math.round(a.mp)
    a.armor = Math.min(0.55, a.armor)
    a.leech = Math.min(0.035, a.leech)
    a.crit = Math.min(0.65, a.crit)
    a.projectiles = Math.min(3, a.projectiles)
    a.gift = gift
    if (gift === 3) a.damage *= 1.15
    a.relics = equipped.reduce((mask, it) => (it?.relic ? mask | (1 << (it.relic - 1)) : mask), 0)
    return a
  }
  save() {
    const { level, depth, xp, builds, equipped, bag } = this
    try {
      localStorage.setItem(key, JSON.stringify({ level, depth, xp, builds, equipped, bag }))
      this.failed = false
    } catch {
      this.failed = true
    }
  }
  gain(amount: number) {
    this.xp += amount
    while (this.xp >= this.next) {
      this.xp -= this.next
      this.level++
    }
    this.save()
  }
  roll(depth: number, quality: number, chest = false): Item {
    const empty = chest ? slots.map((_, i) => i).filter((i) => !this.equipped[i]) : []
    const slot = empty.length ? pick(empty) : Math.floor(Math.random() * 7),
      roll = Math.random()
    const rarity =
      quality >= 2
        ? roll < 0.7
          ? 3
          : 2
        : quality === 1
          ? roll < 0.14
            ? 3
            : roll < 0.72
              ? 2
              : 1
          : roll < 0.026
            ? 3
            : roll < 0.25
              ? 2
              : roll < 0.68
                ? 1
                : 0
    const level = Math.max(1, (depth - 1) * 3 + Math.ceil(Math.random() * 3) + quality)
    const scale = (m: Mod): Mod => [
      m[0],
      round(m[1] * (0.86 + 0.055 * level + 0.12 * rarity + Math.random() * 0.22)),
    ]
    const mods = [scale(basic[slot])]
    let name = bases[slot]
    if (rarity) {
      const matching =
        quality >= 2 && this.builds
          ? prefixes.filter(([, key]) =>
              this.builds.some((b) => ['fire', 'cold', 'shock', '', 'poison'][element(b)] === key),
            )
          : []
      const [p, k, v] = pick(matching.length ? matching : prefixes)
      name = p + name
      mods.push(scale([k, v]))
    }
    if (rarity >= 2) {
      const [s, k, v] = pick(suffixes)
      name += '・' + s
      mods.push(scale([k, v]))
    }
    if (rarity === 3) {
      const i = Math.floor(Math.random() * 3)
      name = ['千矢', '長夜', '亡息'][i] + '・' + bases[slot]
      mods.push(
        ...(
          [
            [
              ['projectiles', 1],
              ['damage', -0.08],
            ],
            [
              ['area', 0.32],
              ['haste', -0.05],
            ],
            [
              ['leech', 0.02],
              ['crit', 0.065],
            ],
          ] as Mod[][]
        )[i],
      )
    }
    return { slot, name, rarity, mods, level }
  }
  relic(depth: number) {
    const item = this.roll(depth, 2, true)
    item.relic = ((depth - 1) % 4) + 1
    item.name = realm(depth).relic + '・' + bases[item.slot]
    return item
  }
  take(it: Item) {
    if (this.bag.length >= 48) return false
    this.bag.unshift(it)
    this.selected = 0
    this.save()
    return true
  }
  open(tab: 'gear' | 'gems') {
    this.cleanup = this.warn = false
    this.opened = true
    this.panel.hidden = false
    this.tab = tab
    this.preview = -1
    this.panel.innerHTML = ''
    this.selected = this.bag.length ? 0 : -1
    this.warn = false
    this.render()
  }
  close() {
    this.opened = false
    this.panel.hidden = true
    this.save()
  }
  private act(cmd: string) {
    const [op, id] = cmd.split(':'),
      n = +id,
      bag = this.bag,
      b = this.builds[this.row],
      item = bag[this.selected]
    const confirm = this.warn,
      cleanup = this.cleanup
    this.warn = this.cleanup = false
    switch (op) {
      case 'tidy':
        if (cleanup) {
          this.bag = bag.filter((it) => it.rarity >= 2)
          this.selected = this.bag.length ? 0 : -1
        } else this.cleanup = true
        break
      case 'close':
        return this.close()
      case 'gear':
      case 'gems':
        return this.open(op)
      case 'slot':
        this.selected = -1 - n
        break
      case 'item':
        this.selected = n
        break
      case 'drop':
        if (item && confirm) {
          bag.splice(this.selected, 1)
          this.selected = Math.min(this.selected, bag.length - 1)
        } else this.warn = true
        break
      case 'equip':
        if (item) {
          const old = this.equipped[item.slot]
          this.equipped[item.slot] = item
          if (old) bag[this.selected] = old
          else bag.splice(this.selected, 1)
          this.selected = -item.slot - 1
        }
        break
      case 'remove': {
        const idx = -this.selected - 1,
          old = this.equipped[idx]
        if (old && this.take(old)) this.equipped[idx] = null
        break
      }
      case 'socket':
        this.row = Math.floor(n / 3)
        this.socket = n % 3
        this.preview = -1
        break
      case 'gem':
        this.preview = n
        break
      case 'clear':
        b.supports.splice(this.socket - 1, 1)
        this.preview = -1
        break
      case 'link':
        if (this.socket === 0) {
          b.skill = this.preview
          b.supports = b.supports.filter((s) => compatible(b.skill, s))
        } else if (compatible(b.skill, this.preview)) {
          b.supports.splice(this.socket - 1, 1, this.preview)
          this.socket = b.supports.indexOf(this.preview) + 1
        }
        this.preview = -1
        break
    }
    this.save()
    this.render()
  }
  private itemChanges(item: Item) {
    const current = this.stats,
      next = Gear.calculate(
        this.level,
        this.equipped.map((v, i) => (i === item.slot ? item : v)),
        this.gift,
      )
    const delta = (label: string, value: number, unit = '') =>
      value
        ? `<span class="gmod${value < 0 ? ' neg' : ''}">${label} ${value > 0 ? '+' : ''}${value}${unit}</span>`
        : ''
    const changes = this.builds
      .map((b) => delta(skills[b.skill].name, +(directDamage(b, next) - directDamage(b, current)).toFixed(1)))
      .join('')
    const extra = (
      ['hp', 'armor', 'crit', 'projectiles', 'area', 'haste', 'mp', 'speed', 'leech', 'regen'] as const
    )
      .map((k) => {
        const flat = ['hp', 'mp', 'projectiles', 'regen'].includes(k)
        return delta(labels[k], +((next[k] - current[k]) * (flat ? 1 : 100)).toFixed(1), flat ? '' : '%')
      })
      .join('')
    return '<h4>換裝變化 · 技能按單次非暴擊計</h4>' + (changes || '<small>技能單次傷害不變</small>') + extra
  }
  private itemInfo(it?: Item | null) {
    if (!it) return '<small>尚未裝備</small>'
    return `<strong style="color:${colors[it.rarity]}">${it.name}</strong>${it.relic ? '<small style="color:#ffcf80">' + realm(it.relic).trait + '（同名不疊加）</small>' : ''}<small>${rares[it.rarity]} ${slots[it.slot]} · 等級 ${it.level}</small><div>${it.mods.map(([k, v]) => `<span class="gmod${v < 0 ? ' neg' : ''}">${labels[k]} ${v > 0 ? '+' : ''}${display(k, v)}</span>`).join('')}</div>`
  }
  private gear() {
    const it = this.bag[this.selected],
      slot = it?.slot ?? -1 - this.selected,
      old = this.equipped[slot],
      a = this.stats
    return `<section><h3>已穿戴</h3><div class="geq">${slots.map((s, i) => btn('slot:' + i, `${img(20 + i)}<span style="color:${colors[this.equipped[i]?.rarity ?? 0]}">${s} ${this.equipped[i] ? '◆' : '·'}</span>`, slot === i)).join('')}</div>
  <p>${(Object.keys(labels) as (keyof typeof labels)[])
    .filter((k) => (a[k] ?? 0) > 0)
    .map((k) => `<span class="gmod">${labels[k]} ${display(k, a[k] ?? 0)}</span>`)
    .join('')}</p></section>
  <section><h3>背包　${this.bag.length} / 48</h3>${this.bag.length >= 12 && this.bag.some((it) => it.rarity < 2) ? btn('tidy', this.cleanup ? '確定銷毀全部白、藍裝？' : '清理白、藍裝') : ''}<div class="gstash">${this.bag.map((v, i) => btn('item:' + i, `<div style="border-color:${colors[v.rarity]}">${img(v.slot + 20)}<small>${v.level}</small></div>`, this.selected === i)).join('')}</div>${this.bag.length ? '' : '<p>擊敗敵人或開啟寶箱，拾取戰利品後在此換裝。</p>'}</section>
  <section class="compare"><h3>${slots[slot]} · 比較</h3><div class="ginfo">${it ? this.itemInfo(it) + this.itemChanges(it) : ''}<h4>已穿戴</h4>${this.itemInfo(old)}</div>
  <div class="gbottom">${it ? btn('drop', this.warn ? '確認銷毀' : '丟棄') + btn('equip', '穿戴', true) : old ? btn('remove', '卸下', true, this.bag.length >= 48) : ''}</div></section>`
  }
  private gems() {
    const b = this.builds[this.row],
      aux = !!this.socket,
      list = aux ? supports : skills,
      current = aux ? b.supports[this.socket - 1] : b.skill
    const i = this.preview < 0 ? current : this.preview,
      g = list[i],
      invalid = aux && !compatible(b.skill, i),
      linked = aux && b.supports.includes(i) && i !== current
    const future: Build = { skill: aux || i === undefined ? b.skill : i, supports: b.supports.slice() }
    if (aux && i !== undefined) future.supports.splice(this.socket - 1, 1, i)
    future.supports = future.supports.filter((s) => compatible(future.skill, s))
    const lost = !aux ? b.supports.filter((s) => !compatible(i, s)).map((s) => supports[s].name) : []
    return `<section><h3>技能連結</h3>${this.builds.map((build, j) => `<div class="grow"><small>${j + 1}　${skills[build.skill].name}　·　${cost(build)}</small><div>${[build.skill, build.supports[0], build.supports[1]].map((s, k) => btn('socket:' + (j * 3 + k), s === undefined ? '＋' : img(s + (k ? 8 : 0)), j === this.row && this.socket === k)).join('')}</div></div>`).join('')}</section>
  <section><h3>${aux ? '輔助' : '主動'}寶石</h3><div class="glist">${list.map((v, k) => btn('gem:' + k, `${img(k + (aux ? 8 : 0))}<span>${v.name}</span>`, k === i, aux && !compatible(b.skill, k))).join('')}</div></section>
  <section><h3>${skills[b.skill].name} · ${aux ? '輔助 ' + this.socket : '主動'}</h3>
  <div class="ginfo">${g ? `<strong>${g.name}</strong><small>${skills[future.skill].tags} · 能量 ${cost(b)}${cost(future) === cost(b) ? '' : ' → ' + cost(future)}</small><p>${g.desc}</p>` : ''}
  <small>${linked ? '此技能已連結此寶石' : lost.length ? '將卸下不相容的' + lost.join('、') : aux ? '灰色寶石與此技能不相容。' : '選擇左欄的第二或第三格，鑲入輔助寶石。'}</small></div>
  <div class="gbottom">${aux && current !== undefined ? btn('clear', '卸下') : ''}${this.preview >= 0 && i !== current ? btn('link', '鑲入', true, linked || invalid) : ''}</div></section>`
  }
  private render() {
    const middle = this.panel.querySelectorAll('section')[1]?.scrollTop || 0
    this.panel.innerHTML = `<article><header>${btn('gear', '裝備', this.tab === 'gear')}${btn('gems', '寶石', this.tab === 'gems')}<em aria-hidden="true">◇　A B Y S S F A L L　◇</em><b>Lv. ${this.level}　${this.failed ? '無法存檔' : 'EXP ' + this.xp + ' / ' + this.next}</b>${btn('close', '返回 ×')}</header><div class="gcols">${this.tab === 'gear' ? this.gear() : this.gems()}</div></article>`
    this.panel.querySelectorAll('section')[1].scrollTop = middle
  }
}
