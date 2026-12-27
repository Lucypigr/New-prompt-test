import { memory, readMemory } from './tale'
import {
  freshAtlas,
  validAtlas,
  sail,
  issue,
  drawMods,
  points as chartPoints,
  unlockedTier,
  chartJobs,
  held,
  vaultLimit,
  capacity as chartCapacity,
  title,
  quality,
  type Chart,
} from './charts'
import { rollSummit, summitBases } from './summit'
import { legends as chartLegends } from './charts'
import { rollSeal } from './forge'
import { offsets, road } from './campaign'
import {
  PackedPages,
  colors,
  address,
  grid,
  pageOf,
  cellOf,
  emptyBank,
  limit,
  pageInfo,
  price,
  migrateStorage,
  unpack,
  validateStorage,
} from './warehouse'
import { odds, chooseSky, signature, skies } from './astral'
import { vialName, bottle, formula, validVial, vialCraft, required, type Bottle } from './brews'
import { recipe, higher, parents, mutations } from './zenith'
import { holy, xpNeed, trigger } from './dawn'
import { upgradeGem, linked, imbue } from './items'
import { thresholds, lootFloor } from './mines'
import { discover, pact, prize, trophies } from './regalia'
import { combine, legal, balance, emptyBook, regions, type Ledger, type Boon } from './rifts'
import { origins, valid, effects, points } from './stars'
import { activeIds, supportIds } from './codex'
import { validLayers } from './deep'
import { savedLimit, forgeCost, seals, craft, forgeReason } from './forge'
import { isActive, activeIndex, supportIndex, gemIds } from './codex'
import { type Build, type Stats, compatible, mismatch } from './combat'
import {
  type Item,
  type Mod,
  labels,
  slots,
  places,
  locationOf,
  fitsPlace,
  resolve,
  shape,
  uid,
  gem,
  generate,
  calculate,
  relic,
  validateSockets,
  legends,
  validAffix,
  needLevel,
  profile,
  baseIndex,
  bases,
} from './items'
export const columns = 8,
  rows = 7,
  capacity = columns * rows
export const key = 'abyssfall.gear.v2',
  oldKey = 'abyssfall.gear.v1'
export const hasGems = (it: Item) => it.sockets.some((s) => s.gem)
export const canDrop = (it: Item) => !it.locked && !hasGems(it)
export const area = (it: Item) => shape(it)[0] * shape(it)[1]
export function fits(bag: Item[], it: Item, p: number) {
  const [w, h] = shape(it),
    x = p % columns,
    y = Math.floor(p / columns)
  return (
    Number.isInteger(p) &&
    p >= 0 &&
    x + w <= columns &&
    y + h <= rows &&
    !bag.some((o) => {
      if (o === it) return false
      const [a, b] = shape(o),
        u = o.pos % columns,
        v = Math.floor(o.pos / columns)
      return x < u + a && x + w > u && y < v + b && y + h > v
    })
  )
}
export function first(bag: Item[], it: Item) {
  for (let p = 0; p < capacity; p++) if (fits(bag, it, p)) return p
  return -1
}
const oldBases = ['斷刃', '鐵盔', '鎖甲', '護手', '旅靴', '指環', '聖印']
function legacy(it: Item): Item {
  return { ...it, id: uid(), base: oldBases[it.slot], affixes: [], legacy: true, pos: -1, sockets: [] }
}
function frame(slot: number): Item {
  return {
    slot,
    id: uid(),
    base: '守夜' + oldBases[slot],
    name: '守夜' + oldBases[slot],
    level: 1,
    rarity: 0,
    mods: [],
    affixes: [],
    pos: -1,
    sockets: [],
  }
}
function check(ok: unknown): asserts ok {
  if (!ok) throw Error('存檔資料不完整')
}
function validMods(mods: Mod[], fixed: Mod[] = []) {
  check(
    Array.isArray(mods) &&
      mods.every(
        ([k, v]) =>
          Object.hasOwn(labels, k) &&
          Number.isFinite(v) &&
          Math.abs(v) < 100000 &&
          (v >= 0 ||
            ['damage', 'haste', 'hp'].includes(k) ||
            fixed.some(([key, value]) => key === k && v === value)),
      ),
  )
}
export const activeSlot = 'abyssfall.active.v1'
export const slotKey = (n: number) => (n === 0 ? key : key + '.hero.' + n)
export function outfit(origin: number) {
  return places.map((_, i) => {
    if (i >= 7) return null
    const b = bases[i][origins[origin].kit[i]]
    return b ? { ...frame(i), name: b.name, base: b.name, mods: [b.mod] } : null
  })
}
import { maintained, reserve, imbueAuras } from './eclipse'
export function allocateAuras(wishes: string[], ready: Build[]) {
  const active: Build[] = []
  let percent = 0
  const inactive: string[] = []
  for (const id of wishes ?? []) {
    const b = ready.find((t) => t.id === id)
    if (!b) {
      inactive.push('未穿戴或已卸下')
      continue
    }
    if (active.some((t) => t.skill === b.skill)) {
      inactive.push('同名不疊加')
      continue
    }
    if (percent + reserve(b) >= 100) {
      inactive.push('預留不足')
      continue
    }
    active.push(b)
    percent += reserve(b)
  }
  return { active, percent, reason: [...new Set(inactive)].join('、') }
}

export function previewStats(
  level: number,
  set: (Item | null)[],
  gift: number,
  talents: Inventory['talents'],
  wishes: string[],
) {
  const st = calculate(level, set, gift, talents)
  if (!wishes.length) return st
  const ready = set.flatMap((it) =>
    it
      ? it.sockets.flatMap((s, i) => {
          if (!s.gem || !wishes.includes(s.gem.id)) return []
          const b = linked(it, i)
          return maintained(b.skill) ? [{ ...imbue(b, it.slot === 0 ? it : set[0], set), id: s.gem.id }] : []
        })
      : [],
  )
  const { active, percent } = allocateAuras(wishes, ready)
  return imbueAuras(st, active, percent)
}
export class Inventory {
  wishes: string[] = []
  souls: number[] = [0]
  ready: Build[] = []
  auraNote = ''
  get capacity() {
    return calculate(this.level, this.equipped, this.gift, this.talents).mp
  }
  allot() {
    return allocateAuras(this.wishes, this.ready)
  }
  toggleAura(id: string) {
    if (this.wishes.includes(id)) this.wishes = this.wishes.filter((x) => x !== id)
    else if (this.ready.some((b) => b.id === id)) this.wishes.push(id)
    this.auraNote = ''
    this.save()
  }
  // Only entitlements and credit persist. No credentials or active GM session.
  grants = { stones: 0, gemLevel: 0, quality: 0, bases: false, legends: false }
  trade = { version: 0, stones: 0, discoveries: 0 }
  atlas = freshAtlas()
  private activeChart?: Chart
  chartReceipt = ''
  private amendAtlas(change: () => void, embers = 0, seal = -1) {
    if (
      this.readOnly ||
      this.failed ||
      !this.atCamp ||
      this.ticket ||
      this.activeChart ||
      this.funds < embers ||
      (seal >= 0 && !this.supplies[seal])
    )
      return false
    const prev = this.atlas,
      undo = this.charge(embers, 0, seal >= 0 ? [[seal, 1]] : [])
    this.atlas = structuredClone(prev)
    change()
    const rollback = () => {
      this.atlas = prev
      undo()
    }
    if (!validAtlas(this.atlas)) {
      rollback()
      return false
    }
    return this.settle(rollback)
  }
  studyChart(n: number) {
    const { nodes } = this.atlas
    if (n === -1) return !!nodes.length && this.amendAtlas(() => (this.atlas.nodes = []), 8)
    if (
      !Number.isInteger(n) ||
      n < 0 ||
      n >= 30 ||
      nodes.includes(n) ||
      chartPoints(this.atlas) <= nodes.length ||
      (n % 5 && !nodes.includes(n - 1))
    )
      return false
    return this.amendAtlas(() => this.atlas.nodes.push(n))
  }
  editChart(id: number, action: string) {
    const i = this.atlas.charts.findIndex((m) => m.id === id),
      old = this.atlas.charts[i]
    if (!old) return false
    if (action === 'lock') return this.amendAtlas(() => (this.atlas.charts[i].locked = !old.locked))
    if (action === 'store') {
      const n = held(this.atlas)
      if (old.stored ? n >= chartCapacity : this.atlas.charts.length - n >= vaultLimit) return false
      return this.amendAtlas(() => (this.atlas.charts[i].stored = !old.stored))
    }
    if (old.locked || old.stored) return false
    if (action === 'discard') return this.amendAtlas(() => this.atlas.charts.splice(i, 1))
    const job = chartJobs(this.atlas, old).find((j) => j.action === action)
    if (!job) return false
    return this.amendAtlas(
      () => {
        const c = this.atlas.charts[i]
        if (action.startsWith('recall')) {
          c.legend = Number(action.slice(-1))
          const m = chartLegends[c.legend]
          c.zone = m.zone
          c.mods = m.mods.slice()
        } else if (action === 'raise') c.tier = unlockedTier(this.atlas)
        else if (action === 'wash') c.mods = drawMods(c.mods.length, Math.random, c.mods)
        else if (action === 'strip') c.mods = []
        else c.mods.push(...drawMods(job.count, Math.random, c.mods))
      },
      job.price,
      job.seal,
    )
  }
  consumeChart(id: number, zone: number) {
    const i = this.atlas.charts.findIndex((m) => m.id === id)
    const c = this.atlas.charts[i]
    if (!c || c.zone !== zone || c.stored || c.locked || c.tier > unlockedTier(this.atlas)) return false
    if (!this.amendAtlas(() => this.atlas.charts.splice(i, 1))) return false
    this.activeChart = c
    return true
  }
  campaignChart() {
    if (
      this.failed ||
      this.readOnly ||
      this.atCamp ||
      this.ticket ||
      this.activeChart ||
      held(this.atlas) >= chartCapacity
    )
      return ''
    const prev = this.atlas
    this.atlas = structuredClone(prev)
    const c = issue(this.atlas, Math.floor(Math.random() * regions.length), 1, Math.random() < 0.3 ? 1 : 0)!
    return this.settle(() => (this.atlas = prev)) ? '航圖入冊 · ' + title(c) : ''
  }
  summitDrops: Item[] = []
  private chartReward(index: number) {
    const c = this.activeChart
    if (!c) {
      const m = issue(this.atlas, index, 1)
      return m ? '入冊 T1 ' + title(m) : '圖匣已滿'
    }
    const peak = rollSummit(c, this.atlas)
    if (peak) {
      this.atlas.drought = peak.drought
      this.wallet[peak.currency] += peak.coins
      const { level, base, dream, sky } = peak
      if (base)
        this.summitDrops.push(
          generate(6, 2, base.slot, this.builds, { code: base.code, level, sky, rarity: 2 }),
        )
      if (dream) this.summitDrops.push(generate(6, 2, dream.slot, this.builds, { seal: dream.id, level }))
    }
    const { next, spare, f } = sail(this.atlas, c)
    this.embers += f.embers
    this.pearls += f.dust
    for (let n = 0; n < f.seals; n++) this.wallet[rollSeal(true)]++
    const bonus = this.atlas.nodes.includes(9) && quality(c) >= 2
    if (bonus) this.wallet[4]++
    return (
      (peak?.coins ? seals[peak.currency][0] + ' +' + peak.coins + ' · ' : '') +
      '入冊 ' +
      [next, spare]
        .filter(Boolean)
        .map((m) => 'T' + m!.tier + ' ' + title(m!))
        .join('、') +
      ' · 餘燼 +' +
      f.embers +
      ' · 工藝通貨 +' +
      (f.seals + Number(bonus)) +
      (f.dust ? ' · 珠砂 +' + f.dust : '')
    )
  }

  ledger: Ledger = {}
  boons: Boon[] = []
  private ticket?: { index: number }
  get stones() {
    return balance(this.ledger) + this.grants.stones - this.trade.stones
  }
  book(i: number) {
    return this.ledger[regions[i].id] ?? emptyBook()
  }
  private updateBook(index: number, branch = -1) {
    if (this.failed || this.readOnly || !regions[index]) return false
    const before = this.ledger,
      old = this.book(index),
      entry = { wins: old.wins, ranks: old.ranks.slice() }
    if (branch < 0) entry.wins++
    else {
      if (!entry.wins || !Number.isInteger(branch) || branch > 3) return false
      entry.ranks[branch]++
    }
    const next = { ...before, [regions[index].id]: entry }
    if (!legal(next, this.grants.stones - this.trade.stones)) return false
    const banked = this.bank[2],
      total = balance(next) + this.grants.stones - this.trade.stones
    if (!this.atCamp && total < banked) return false
    this.bank[2] = Math.min(total, banked)
    this.ledger = next
    const prev = this.atlas,
      money = this.carried
    if (branch < 0) {
      this.atlas = structuredClone(prev)
      this.chartReceipt = this.chartReward(index)
    }
    this.save()
    if (this.failed) {
      this.summitDrops = []
      this.ledger = before
      this.atlas = prev
      this.chartReceipt = ''
      this.setCarried(money)
      this.bank[2] = banked
    }
    return !this.failed
  }
  improve(index: number, branch: number) {
    return !this.ticket && branch >= 0 && this.updateBook(index, branch)
  }
  expedition(index: number) {
    this.summitDrops = []
    this.boons = []
    if (this.ticket || this.activeChart?.zone !== index) this.activeChart = undefined
    this.chartReceipt = ''
    this.ticket = index < 0 ? undefined : { index }
    return this.ticket
  }
  complete(ticket?: { index: number }) {
    if (!ticket || this.ticket !== ticket || !this.updateBook(ticket.index)) return false
    this.ticket = undefined
    this.activeChart = undefined
    return true
  }
  slot = 0
  origin = -1
  path: string[] = []
  private previous: string | null = null
  get remaining() {
    return points(this.level) - this.path.length
  }
  private cached?: { path: string[]; origin: number; bonus: ReturnType<typeof effects> }
  get talents() {
    if (!this.cached || this.cached.origin !== this.origin || this.cached.path !== this.path)
      this.cached = { origin: this.origin, path: this.path, bonus: effects(this.origin, this.path) }
    return combine(this.cached.bonus, this.boons)
  }
  choices() {
    if (this.failed) return []
    return Array.from({ length: 13 }, (_, i) => {
      const data = this.storage!.getItem(slotKey(i))
      if (data === null) return null
      try {
        const { origin, level } = JSON.parse(data)
        return (origins.find((o) => o.id === origin)?.name ?? '守夜人') + ' Lv.' + Number(level)
      } catch {
        return '無法讀取'
      }
    })
  }
  // Each tab keeps its original destination. A stale tab cannot overwrite a newer save.
  select(slot: number, create = -1) {
    if (this.failed || !Number.isInteger(slot) || slot < 0 || slot > 12) return false
    try {
      const db = this.storage!,
        src = slotKey(slot)
      if (create >= 0) {
        if (!slot || db.getItem(src) !== null || !origins[create]) return false
        const fresh = new Inventory(db, slot, create)
        if (fresh.failed) return false
      } else if (db.getItem(src) === null || new Inventory(db, slot).failed) return false
      db.setItem(activeSlot, String(slot))
      return true
    } catch {
      return false
    }
  }
  adopt(i: number) {
    if (this.failed || this.origin !== -1 || !origins[i]) return false
    try {
      const backup = slotKey(this.slot) + '.before-stars'
      if (!this.storage!.getItem(backup) && this.previous)
        this.storage!.setItem(
          backup,
          this.packedPages.backup(this.storage!, slotKey(this.slot), this.previous),
        )
      this.origin = i
      this.save()
      if (this.failed) this.origin = -1
      return !this.failed
    } catch {
      return false
    }
  }
  allocate(ids: string[]) {
    if (this.origin < 0 || this.failed || !valid(this.origin, ids, this.level)) return false
    const old = this.path
    this.path = ids.slice()
    this.save()
    if (this.failed) this.path = old
    return !this.failed
  }
  private initiate(i = -1) {
    this.origin = i
    if (i >= 0) {
      this.equipped = outfit(i)
      for (const it of this.equipped) if (it) it.starter = true
    } else {
      for (const slot of [0, 1, 2]) this.equipped[slot] = frame(slot)
    }
    // Preserve the three linked starter frames for later drops. Only Q is occupied.
    check(i === -1 || !!origins[i])
    const [skill, support] = i === -1 ? [0, 11] : origins[i].starter
    check(compatible(skill, support))
    for (const slot of [0, 1, 2]) {
      this.equipped[slot]!.sockets = [
        { type: '主', group: 0 },
        { type: '輔', group: 0 },
        { type: '輔', group: 0 },
      ]
    }
    const sockets = this.equipped[0]!.sockets
    sockets[0].gem = gem(activeIds[skill])
    sockets[1].gem = gem(supportIds[support])
    this.keys = [sockets[0].gem.id, '', '']
  }

  migration = ''
  returns = ''
  private refund(stones: Item[]) {
    if (!stones.length) return
    const keys: string[] = []
    for (const g of stones) {
      check(g.slot === -1)
      const row = this.keys.indexOf(g.id)
      if (row >= 0) {
        this.keys[row] = ''
        keys.push('QER'[row])
      }
      g.pos = -1
    }
    this.reserve.unshift(...stones)
    this.returns = stones.length + ' 顆寶石退回暫存' + (keys.length ? ' · 已解除 ' + keys.join('、') : '')
  }
  clears = 0
  sold: string[] = []
  get voyage() {
    return this.clears + Object.values(this.ledger).reduce((n, b) => n + b.wins, 0)
  }
  get stage() {
    const rank = this.depth - 1 + Object.values(this.ledger).filter((b) => b.wins).length
    return thresholds.filter((n) => rank >= n).length - 1
  }
  reward(zone: number, depth: number, cruel = false, ranks: number[] = []) {
    const s = prize(zone, depth)
    if (!s || this.failed || this.readOnly) return ''
    const item = generate(depth, 2, s.slot, this.builds, {
      seal: s.id,
      level: lootFloor(depth, 2, cruel, zone, ranks) + Math.floor(Math.random() * 4),
    })
    const pos = first(this.bag, item),
      dest = pos < 0 ? this.reserve : this.bag
    item.pos = pos
    dest.unshift(item)
    this.save()
    if (this.failed) {
      dest.shift()
      return '傳奇儲存失敗'
    }
    return '◆ ' + s.name + (pos < 0 ? ' · 已入暫存' : ' · 已入袋')
  }
  wallet: number[] = seals.map(() => 0)
  collect(n: number) {
    if (this.readOnly || !Number.isInteger(n) || !seals[n] || this.wallet[n] >= Number.MAX_SAFE_INTEGER)
      return false
    this.wallet[n]++
    this.save()
    if (this.failed) {
      this.wallet[n]--
      return false
    }
    return true
  }
  forge(it: Item, n: number) {
    if (
      this.readOnly ||
      !Number.isInteger(n) ||
      !seals[n] ||
      this.available(3 + n) < forgeCost(it, n) ||
      (!this.equipped.includes(it) && !this.bag.includes(it)) ||
      forgeReason(it, n)
    )
      return false
    const price = forgeCost(it, n)
    const next = craft(it, n)
    if (!next) return false
    const before = { ...it },
      keys = this.keys.slice(),
      stash = this.reserve.slice()
    this.returns = ''
    this.refund(
      it.sockets.flatMap((s) => (s.gem && !next.sockets.some((t) => t.gem === s.gem) ? [s.gem] : [])),
    )
    Object.assign(it, next)
    const undo = this.charge(0, 0, [[n, price]])
    try {
      this.verify()
      this.refresh()
      this.save()
      if (!this.failed) return true
    } catch {}
    this.keys = keys
    this.reserve = stash
    this.returns = ''
    Object.assign(it, before)
    undo()
    this.refresh()
    return false
  }
  embers = 12
  record = ''
  pages = Array.from({ length: 4 }, (_, i) => pageInfo(i))
  bank = emptyBank()
  protected packedPages = new PackedPages()
  get pending() {
    return this.reserve.filter((o) => o.pos === -1)
  }
  get carried() {
    return [this.embers, this.pearls, this.stones - this.bank[2], ...this.wallet]
  }
  available(index: number) {
    const held =
      index === 0
        ? this.embers
        : index === 1
          ? this.pearls
          : index === 2
            ? this.stones - this.bank[2]
            : this.wallet[index - 3]
    return held + (this.atCamp ? this.bank[index] : 0)
  }
  receipt() {
    const before = this.carried.map((_, i) => this.available(i))
    return () =>
      before
        .flatMap((n, i) =>
          n > this.available(i)
            ? [
                (['餘燼', '珠砂', '改格石'][i] ?? seals[i - 3][0]) +
                  ' −' +
                  (n - this.available(i)) +
                  '（餘 ' +
                  this.available(i) +
                  '）',
              ]
            : [],
        )
        .join(' · ')
  }
  get funds() {
    return this.available(0)
  }
  get dust() {
    return this.available(1)
  }
  get supplies() {
    return this.wallet.map((_, i) => this.available(i + 3))
  }
  private setCarried(a: number[]) {
    this.embers = a[0]
    this.pearls = a[1]
    this.wallet = a.slice(3)
  }
  // Deduct carried first. Stone consumption belongs exclusively to updateBook.
  charge(embers: number, pearls = 0, cost: readonly (readonly [number, number])[] = []) {
    const held = this.carried,
      bank = this.bank,
      next = bank.slice(),
      amount = emptyBank()
    amount[0] = embers
    amount[1] = pearls
    for (const [id, n] of cost) amount[3 + id] += n
    if (amount.some((n, i) => !Number.isSafeInteger(n) || n < 0 || n > this.available(i)))
      throw Error('通貨不足')
    this.setCarried(
      held.map((n, i) => {
        next[i] -= Math.max(0, amount[i] - n)
        return Math.max(0, n - amount[i])
      }),
    )
    this.bank = next
    return () => {
      this.bank = bank
      this.setCarried(held)
    }
  }
  private settle(rollback: () => void) {
    this.save()
    if (!this.failed && !this.readOnly) return true
    rollback()
    return false
  }
  transfer(index = -1, amount = 0) {
    if (!this.atCamp || this.failed || this.readOnly) return false
    const old = this.bank,
      held = this.carried
    if (index === -1) {
      if (!held.some(Boolean)) return false
      this.bank = old.map((n, i) => n + held[i])
      this.setCarried(emptyBank())
    } else {
      if (
        !Number.isInteger(index) ||
        index < 0 ||
        index >= old.length ||
        !Number.isSafeInteger(amount) ||
        amount <= 0 ||
        amount > old[index]
      )
        return false
      this.bank = old.slice()
      this.bank[index] -= amount
      this.setCarried(held.map((n, i) => n + (i === index ? amount : 0)))
    }
    return this.settle(() => {
      this.bank = old
      this.setCarried(held)
    })
  }
  buyPage(expected: number) {
    if (
      this.readOnly ||
      this.failed ||
      !this.atCamp ||
      this.pages.length !== expected ||
      expected >= limit ||
      this.funds < price(expected)
    )
      return false
    const undo = this.charge(price(expected))
    this.pages.push(pageInfo(expected))
    return this.settle(() => {
      this.pages.pop()
      undo()
    })
  }
  labelPage(i: number, name: string, color: number) {
    const old = this.pages[i]
    if (
      !old ||
      !this.atCamp ||
      this.failed ||
      this.readOnly ||
      !name.trim() ||
      name.length > 24 ||
      !Number.isInteger(color) ||
      !colors[color]
    )
      return false
    this.pages[i] = { name: name.trim(), color }
    return this.settle(() => {
      this.pages[i] = old
    })
  }
  sortPage(page: number) {
    if (!this.pages[page] || this.failed || this.readOnly || !this.atCamp) return false
    const list = this.reserve
      .filter((o) => pageOf(o) === page)
      .sort(
        (a, b) =>
          area(b) - area(a) ||
          b.rarity - a.rarity ||
          a.slot - b.slot ||
          b.level - a.level ||
          a.name.localeCompare(b.name),
      )
    const board = grid(),
      positions = list.map(board.place),
      prior = list.map((it) => it.pos)
    if (positions.includes(-1)) return false
    list.forEach((it, i) => (it.pos = address(page, positions[i])))
    return this.settle(() => list.forEach((it, i) => (it.pos = prior[i])))
  }
  deposit(it: Item, page = 0) {
    if (this.failed || this.readOnly || !this.pages[page] || !Number.isInteger(page)) return false
    const bag = this.bag.indexOf(it),
      prior = it?.pos
    if (bag < 0 && (!this.atCamp || !this.reserve.includes(it) || pageOf(it) === page)) return false
    const board = grid()
    for (const other of this.reserve) if (pageOf(other) === page) board.put(other, cellOf(other))
    const cell = board.place(it)
    if (cell < 0) return false
    if (bag >= 0) {
      this.bag.splice(bag, 1)
      this.reserve.unshift(it)
    }
    it.pos = address(page, cell)
    return this.settle(() => {
      it.pos = prior
      if (bag >= 0) {
        this.reserve.shift()
        this.bag.splice(bag, 0, it)
      }
    })
  }
  gift = 0
  level = 1
  xp = 0
  private xpCarry = 0
  // Depth remains the economy tier. Wins is the unlocked prefix of the main road.
  learned = 0
  offerings = 0
  settlePortent(id: number, story: boolean, stone = -1, count = 0, embers = 0) {
    const bit = 1 << id
    if (
      !Number.isInteger(id) ||
      id < 0 ||
      id >= 5 ||
      this.failed ||
      this.readOnly ||
      (story && this.offerings & bit) ||
      (count && !seals[stone])
    )
      return false
    const before = [this.learned, this.offerings, this.embers, this.wallet[stone]]
    this.learned |= bit
    if (story) this.offerings |= bit
    this.embers += embers
    if (count) this.wallet[stone] += count
    return this.settle(() => {
      ;[this.learned, this.offerings, this.embers] = before
      if (count) this.wallet[stone] = before[3]
    })
  }
  tale = memory()
  private wonStages = 0
  get campaignWins() {
    return Math.max(this.wonStages, offsets[Math.min(4, this.depth - 1)])
  }
  finishStage(index: number) {
    const stage = road[index]
    if (!stage || this.failed || index > this.campaignWins) return false
    const old = [this.wonStages, this.depth, this.village, this.clears]
    this.wonStages = Math.max(this.campaignWins, index + 1)
    if (stage.final) this.depth = Math.max(this.depth, stage.chapter + 1)
    this.village = (stage.chapter - 1 + Number(stage.final)) % 4
    this.clears++
    this.save()
    if (this.failed) [this.wonStages, this.depth, this.village, this.clears] = old
    return !this.failed
  }
  depth = 1
  equipped: (Item | null)[] = places.map(() => null)
  bag: Item[] = []
  reserve: Item[] = []
  keys = ['', '', '']
  // A reward source supplies a permanent gem ID and commits its own progress with the item.
  private awardGem(id: number, quality = 0) {
    const item = gem(id)
    item.quality = quality
    this.store(item)
    return item
  }
  harvest(depth: number, zone: number, cruel: boolean, ranks: number[], boss: boolean, rng = Math.random) {
    if (this.readOnly || this.failed) return ''
    const notes: string[] = []
    const high = depth >= (zone < 0 ? 4 : 3)
    if (boss && high) {
      this.pearls++
      notes.push('珠砂 +1')
      if (rng() < 0.06) {
        const o = this.awardGem(500 + Math.floor(rng() * 24), 1 + Math.floor(rng() * 12))
        notes.push('✧ 聖潔 · ' + o.name)
      }
    }
    if (boss && high && rng() < 0.2) {
      const list = rng() < 0.23 ? higher : mutations
      const o = this.awardGem(
        (list === higher ? 900 : 800) + Math.floor(rng() * list.length),
        3 + Math.floor(rng() * 13),
      )
      notes.push(o.name + ' · 品質 ' + o.quality + '%')
    }
    if (rng() < (boss ? 0.55 : 0.14)) {
      const level = lootFloor(depth, boss ? 2 : 1, cruel, zone, ranks),
        kind = Math.floor(rng() * 2)
      const rarity = level >= 13 && rng() < (boss ? 0.12 : 0.04) ? 3 : rng() < 0.38 ? 2 : 1
      const b = bottle(kind, level, rarity, rarity === 3 ? kind * 4 + Math.floor(rng() * 4) : undefined, rng)
      this.satchel.push(b)
      notes.push('藥囊 · ' + vialName(b))
    }
    return notes.join(' · ')
  }
  exchange(id: number) {
    if (!holy(id) || this.failed || this.readOnly || this.dust < 12) return false
    const o = this.awardGem(id)
    const undo = this.charge(0, 12)
    this.save()
    if (this.failed) {
      undo()
      for (const list of [this.bag, this.reserve]) if (list.includes(o)) list.splice(list.indexOf(o), 1)
      return false
    }
    return true
  }
  village = 0
  rubbings = 0
  autoLevel = true
  pearls = 0
  belt = [bottle(0), bottle(1)]
  satchel: Bottle[] = []
  circuits: Build[] = []
  private refill() {
    for (const b of [...this.belt, ...this.satchel]) b.charges = formula(b).max
  }
  restock() {
    if (!this.atCamp || this.failed || this.readOnly) return false
    const bottles = [...this.belt, ...this.satchel],
      before = bottles.map((b) => b.charges)
    this.refill()
    this.save()
    if (this.failed) bottles.forEach((b, i) => (b.charges = before[i]))
    return !this.failed
  }
  // Combat.hit invokes killed once per living → dead transition. gain() persists the kill.
  chargeKill(boss: boolean, elite: boolean) {
    return this.belt.map((b) => {
      if (this.atCamp || this.failed || this.readOnly) return 0
      const gain = Math.min(formula(b).max - b.charges, boss ? 10 : elite ? 3 : 1)
      b.charges += gain
      return gain
    })
  }
  cultivate(amount: number) {
    let gained = 0
    for (const it of this.equipped)
      if (it) {
        const active = it.sockets.map((_, i) => linked(it, i))
        for (const socket of it.sockets) {
          const o = socket.gem
          if (!o || o.level >= 20) continue
          if (
            !isActive(o.gem) &&
            !active.some(
              (b, i) =>
                socket.group === it.sockets[i].group &&
                b.supports.includes(supportIndex(o.gem)) &&
                (supportIndex(o.gem) !== 41 || b.driver),
            )
          )
            continue
          o.xp = Math.min(5000, (o.xp ?? 0) + amount)
          if (this.autoLevel) while (upgradeGem(o)) gained++
        }
      }
    if (gained) this.refresh()
    return gained
  }
  changeVial(b: Bottle, n: number) {
    if (
      this.failed ||
      this.readOnly ||
      !this.available(3 + n) ||
      ![...this.satchel, ...this.belt].includes(b)
    )
      return false
    const v = vialCraft(b, n)
    if (!v) return false
    const old = { ...b }
    const undo = this.charge(0, 0, [[n, 1]])
    Object.assign(b, v)
    this.save()
    if (this.failed) {
      Object.assign(b, old)
      undo()
      return false
    }
    return true
  }
  putOn(b: Bottle) {
    const i = this.satchel.indexOf(b)
    if (this.failed || this.readOnly || i < 0 || this.level < required(b)) return false
    const old = this.belt[b.kind]
    this.satchel[i] = old
    this.belt[b.kind] = b
    this.save()
    if (this.failed) {
      this.satchel[i] = b
      this.belt[b.kind] = old
      return false
    }
    return true
  }
  consecrate(it: Item, index: number) {
    const socket = it.sockets[index]
    if (
      this.failed ||
      this.readOnly ||
      it.abyss !== undefined ||
      this.dust < 4 ||
      !this.all().includes(it) ||
      it.level < 13 ||
      it.starter ||
      it.legacy ||
      it.locked ||
      !socket ||
      socket.gem ||
      it.sockets.some((s) => s.type === '聖') ||
      !it.sockets.some((s) => s !== socket && s.group === socket.group && s.type !== '輔')
    )
      return false
    const type = socket.type
    socket.type = '聖'
    this.packedPages.changed(it)
    const undo = this.charge(0, 4)
    this.refresh()
    this.save()
    if (this.failed) {
      socket.type = type
      undo()
      this.refresh()
      return false
    }
    return true
  }
  builds: Build[] = []
  failed = false
  readOnly = false
  constructor(
    private storage?: Storage,
    slot?: number,
    create = -1,
  ) {
    try {
      this.storage ??= localStorage
      this.slot = slot ?? Number(this.storage.getItem(activeSlot) ?? 0)
      check(Number.isInteger(this.slot) && this.slot >= 0 && this.slot <= 12)
      const raw = (this.previous = this.storage.getItem(slotKey(this.slot)))
      if (create >= 0) check(raw === null)
      if (this.slot && raw === null) check(create >= 0)
      let created = false
      let upgrade = false,
        awaken = false
      if (raw !== null) {
        const data = JSON.parse(raw)
        check(data.inscriptions === undefined || data.inscriptions === 1)
        upgrade = data.inscriptions === undefined
        check(data.version === 2)
        awaken = data.dawn === undefined
        if (!awaken) {
          const d = data.dawn
          check(
            d.version === 1 &&
              typeof d.auto === 'boolean' &&
              Number.isSafeInteger(d.pearls) &&
              d.pearls >= 0 &&
              d.belt.length === 2 &&
              Array.isArray(d.satchel),
          )
          this.autoLevel = d.auto
          this.pearls = d.pearls
          this.satchel = d.satchel
          this.belt = d.belt
        }
        if (data.grants !== undefined) {
          const { stones, gemLevel, quality, bases, legends } = data.grants
          check(
            Number.isSafeInteger(stones) &&
              stones >= 0 &&
              stones <= 1e12 &&
              [0, 1, 25].includes(gemLevel) &&
              [0, 20].includes(quality) &&
              typeof bases === 'boolean' &&
              typeof legends === 'boolean',
          )
          this.grants = { stones, gemLevel, quality, bases, legends }
        }
        if (data.trade !== undefined) {
          const { version, stones, discoveries } = data.trade
          check(
            [version, stones, discoveries].every((n) => Number.isSafeInteger(n) && n >= 0) &&
              discoveries < 32,
          )
          this.trade = { version, stones, discoveries }
        }
        if (data.atlas !== undefined) {
          if (Array.isArray(data.atlas?.best) && data.atlas.best.length === 30)
            data.atlas.best.push(...Array(regions.length - 30).fill(0))
          if (data.atlas?.trail === undefined && data.atlas) data.atlas.trail = [0, 0]
          check(validAtlas(data.atlas))
          this.atlas = data.atlas
        }
        if (data.rifts !== undefined) {
          check(legal(data.rifts, this.grants.stones - this.trade.stones))
          this.ledger = data.rifts
        }
        check(this.atlas.clears <= Object.values(this.ledger).reduce((n, r) => n + r.wins, 0))
        check(this.atlas.best.every((tier, i) => !tier || this.book(i).wins > 0))
        this.progress(data)
        this.village = data.road?.village ?? (this.depth - 1) % 4
        this.rubbings = data.road?.rubbings ?? 0
        this.learned = data.road?.learned ?? 0
        this.offerings = data.road?.offerings ?? 0
        check([this.learned, this.offerings].every((v) => Number.isInteger(v) && v >= 0 && v < 32))
        this.wonStages = data.road?.wins ?? 0
        check(
          Number.isInteger(this.wonStages) &&
            this.wonStages >= 0 &&
            (this.depth > 4 ? this.wonStages <= road.length : this.wonStages < offsets[this.depth]),
        )
        check(
          Number.isInteger(this.village) &&
            this.village >= 0 &&
            this.village < Math.min(4, this.depth) &&
            Number.isSafeInteger(this.rubbings) &&
            this.rubbings >= 0,
        )
        this.tale = readMemory(data.tale, this.campaignWins)
        if (data.origin !== undefined) {
          this.origin = origins.findIndex((o) => o.id === data.origin)
          check(this.origin >= 0 && Array.isArray(data.path) && valid(this.origin, data.path, this.level))
          this.path = data.path
        }
        if (data.wallet !== undefined) {
          check(
            Array.isArray(data.wallet) &&
              (data.wallet.length === 7 ||
                data.wallet.length === 16 ||
                (data.wallet.length >= 18 && data.wallet.length <= seals.length)) &&
              data.wallet.every((n: number) => Number.isSafeInteger(n) && n >= 0),
          )
          data.wallet.forEach((n: number, i: number) => (this.wallet[i] = n))
        }
        if (data.market) {
          const { clears, sold } = data.market
          check(
            Number.isSafeInteger(clears) &&
              clears >= 0 &&
              Array.isArray(sold) &&
              sold.every((id: unknown) => typeof id === 'string'),
          )
          this.clears = clears
          this.sold = sold
        }
        if (data.hall) {
          check(
            Number.isSafeInteger(data.hall.embers) &&
              data.hall.embers >= 0 &&
              typeof data.hall.record === 'string',
          )
          this.embers = data.hall.embers
          this.record = data.hall.record
        }
        if (typeof data.silkNotice === 'string') this.migration = data.silkNotice.slice(0, 80)
        this.keys = data.keys
        if (Array.isArray(data.wishes))
          this.wishes = [...new Set<string>(data.wishes.filter((x: unknown) => typeof x === 'string'))]
        if (Array.isArray(data.souls))
          this.souls = [
            ...new Set<number>([
              0,
              ...data.souls.filter((x: number) => Number.isInteger(x) && x >= 0 && x < 6),
            ]),
          ]
        this.bag = data.bag
        this.reserve = data.reserve
        if (data.warehouse !== undefined) {
          check(data.warehouse.version === 1)
          this.pages = data.warehouse.pages
          const bank = data.warehouse.bank
          check(Array.isArray(bank) && bank.length <= this.bank.length && bank.length >= 21)
          bank.forEach((n: number, i: number) => (this.bank[i] = n))
          if (data.pageRefs !== undefined) {
            check(data.packed === undefined && data.pageRefs.length === this.pages.length)
            this.reserve = this.reserve.concat(
              this.packedPages.load(this.storage, slotKey(this.slot), data.pageRefs),
            )
          } else if (data.packed !== undefined) this.reserve = this.reserve.concat(unpack(data.packed))
        } else {
          check(data.pageRefs === undefined && data.packed === undefined)
          migrateStorage(this.reserve)
        }
        this.equipped = data.equipped.length === 7 ? [...data.equipped, null, null] : data.equipped
      } else {
        // Only the original slot may import a v1 hero. Never mix an import with a starter kit.
        const old = this.slot === 0 && create < 0 ? this.storage.getItem(oldKey) : null
        if (old !== null) this.importLegacy(JSON.parse(old))
        else {
          this.initiate(create)
          created = true
        }
      }
      for (const o of this.jewels) o.quality ??= 0
      if (awaken || raw === null) {
        this.refill()
        for (const it of this.all())
          for (const o of [it, ...it.sockets.map((s) => s.gem)]) if (o?.gem !== undefined) o.xp ??= 0
      }
      if (upgrade)
        for (const it of this.all())
          if (it.slot >= 0) {
            it.inherited = true
            for (const a of it.affixes) a.old = true
          }
      const oldAccessories = this.all().filter((it) => it.slot >= 5 && it.sockets.length)
      const migrate = raw !== null && (oldAccessories.length > 0 || JSON.parse(raw).wallet?.length === 7)
      if (migrate) {
        const k = slotKey(this.slot) + '.before-silk'
        if (this.storage.getItem(k) === null) this.storage.setItem(k, raw)
        this.refund(
          oldAccessories.flatMap((it) => it.sockets.splice(0).flatMap((s) => (s.gem ? [s.gem] : []))),
        )
        this.migration = this.returns
      }
      this.verify()
      this.refresh()
      // Enforce the grant at the first write only. Existing inventories are never trimmed.
      if (created) {
        const [main, support] = this.equipped[0]!.sockets
        check(this.jewels.length === 2 && main.gem && support.gem && main.group === support.group)
        check(this.keys[0] === main.gem.id && !this.keys[1] && !this.keys[2])
        check(this.builds[0].supports.includes(supportIndex(support.gem.gem)))
      }
      if (raw !== null && this.origin === -1 && this.slot === 0) {
        try {
          if (this.storage.getItem(key + '.before-stars') === null)
            this.storage.setItem(key + '.before-stars', this.packedPages.backup(this.storage, key, raw))
        } catch {
          this.readOnly = this.failed = true
        }
      }
      if (raw !== null && upgrade) {
        const firstBackup = slotKey(this.slot) + '.before-inscriptions'
        const previous = this.storage.getItem(firstBackup)
        const backup = previous !== null && previous !== raw ? firstBackup + '.' + uid() : firstBackup
        if (this.storage.getItem(backup) === null) this.storage.setItem(backup, raw)
        check(this.storage.getItem(backup) === raw)
      }
      if (awaken && raw !== null && !upgrade) {
        const bk = slotKey(this.slot) + '.before-dawn'
        if (this.storage.getItem(bk) === null) this.storage.setItem(bk, raw)
        check(this.storage.getItem(bk) === raw)
      }
      if (raw === null || migrate || upgrade || awaken) this.save()
    } catch {
      // Never replace a save that could not be read.
      this.readOnly = this.failed = true
      this.origin = -1
      this.path = []
      this.village = this.rubbings = 0
      this.level = this.depth = 1
      this.xp = 0
      this.bag = []
      this.reserve = []
      this.keys = ['', '', '']
      this.equipped = places.map(() => null)
      this.initiate()
      this.refresh()
    }
  }
  private progress(data: { level: number; depth: number; xp: number; xpCarry?: number }) {
    check(
      [data.level, data.depth, data.xp].every(Number.isSafeInteger) &&
        data.level > 0 &&
        data.depth > 0 &&
        data.xp >= 0,
    )
    this.level = data.level
    this.xp = data.xp
    const carry = data.xpCarry ?? 0
    check(Number.isInteger(carry) && carry >= 0 && carry < 100)
    this.xpCarry = carry
    this.depth = data.depth
  }
  private importLegacy(data: {
    level: number
    depth: number
    xp: number
    equipped: (Item | null)[]
    bag: Item[]
    builds: Build[]
  }) {
    this.progress(data)
    this.village = (this.depth - 1) % 4
    check(data.equipped.length === 7 && data.builds.length === 3 && Array.isArray(data.bag))
    this.equipped = data.equipped.map((it) => (it ? legacy(it) : null)).concat([null, null])
    for (const o of data.bag) this.store(legacy(o))
    for (const [i, b] of data.builds.entries()) {
      check(b.skill >= 0 && b.skill < 8 && b.supports.length <= 2)
      const slot = [0, 2, 1][i],
        it = (this.equipped[slot] ??= frame(slot))
      const main = gem(b.skill)
      this.keys[i] = main.id
      it.sockets = [
        { type: '主', group: 0, gem: main },
        ...[0, 1].map((j) => ({
          type: '輔' as const,
          group: 0,
          gem: b.supports[j] === undefined ? undefined : gem(8 + b.supports[j]),
        })),
      ]
    }
    for (const it of [...this.equipped, ...this.bag, ...this.reserve])
      if (it && it.slot < 5 && !it.sockets.length) {
        it.sockets = [{ type: '主', group: 0 }]
        if (it.slot !== 5) it.sockets.push({ type: '輔', group: 0 })
      }
  }
  get jewels() {
    return this.all().flatMap((o) =>
      o.gem !== undefined ? [o] : o.sockets.flatMap((s) => (s.gem ? [s.gem] : [])),
    )
  }
  designs(o: Item) {
    const k = activeIndex(o.gem),
      s = supportIndex(o.gem)
    return [
      ...mutations.filter((_, i) => parents[i >> 1] === k).map((t) => Number(t[0])),
      ...higher.flatMap((t, i) => (t[5] === s ? [900 + i] : [])),
    ]
  }
  // 0 polish, 1 ascend; all others are permanent copy recipes. Preview never mutates.
  quote(o: Item, action: number) {
    const q = o.quality ?? 0,
      l = o.level,
      copy = action >= 800
    const { price, dust } = copy
      ? recipe(action)
      : action === 0
        ? { price: 2 + Math.floor(q / 5), dust: 0 }
        : { price: 8, dust: Math.max(1, l - 19) }
    const reason =
      this.readOnly || this.failed
        ? '存檔不可寫'
        : o.gem === undefined || !this.jewels.includes(o)
          ? '寶石已移動'
          : copy
            ? !this.designs(o).includes(action)
              ? '原石不符'
              : this.depth < (action >= 900 ? 4 : 2)
                ? '需戰役第' + (action >= 900 ? 4 : 2) + '層'
                : ''
            : action === 0
              ? q >= 20
                ? '品質已滿'
                : ''
              : action !== 1
                ? '未知工藝'
                : l < 20
                  ? '先升至 Lv.20'
                  : l >= 25
                    ? '已達上限'
                    : this.depth < 4
                      ? '需戰役第四層'
                      : this.level < l
                        ? '角色需要 Lv.' + l
                        : ''
    return {
      price,
      dust,
      reason: reason || (this.funds < price ? '餘燼不足' : this.dust < dust ? '珠砂不足' : ''),
    }
  }
  refine(o: Item, action: number) {
    const { price, dust, reason } = this.quote(o, action)
    if (reason) return reason
    const original = o.quality,
      l = o.level
    const result = action >= 800 ? gem(action) : undefined
    if (result) this.store(result)
    else if (action === 0) o.quality = (original ?? 0) + 1
    else o.level++
    this.packedPages.changed(o)
    const undo = this.charge(price, dust)
    this.refresh()
    this.save()
    if (this.failed) {
      undo()
      o.level = l
      o.quality = original
      if (result)
        for (const a of [this.bag, this.reserve]) if (a.includes(result)) a.splice(a.indexOf(result), 1)
      this.refresh()
      return '儲存失敗，已退回材料'
    }
    return ''
  }
  private store(it: Item) {
    it.pos = first(this.bag, it)
    if (it.pos < 0) this.reserve.push(it)
    else this.bag.push(it)
  }
  all() {
    return [...this.bag, ...this.reserve, ...this.equipped.filter((it): it is Item => !!it)]
  }
  verify() {
    validateStorage(this.reserve, this.pages)
    this.validateFunds()
    check(
      this.equipped.length === places.length &&
        this.keys.length === 3 &&
        Array.isArray(this.reserve) &&
        Array.isArray(this.bag),
    )
    const bottles = [...this.belt, ...this.satchel]
    check(
      this.belt.length === 2 &&
        this.belt.every((b, i) => b.kind === i) &&
        bottles.every(validVial) &&
        new Set(bottles.map((b) => b.id)).size === bottles.length,
    )
    const ids = new Set<string>(bottles.map((b) => b.id)),
      actives = new Set<string>()
    function visit(it: Item) {
      check(typeof it.id === 'string' && it.id.length && !ids.has(it.id))
      ids.add(it.id)
      if (it.gem !== undefined && isActive(it.gem)) actives.add(it.id)
      check(
        typeof it.name === 'string' &&
          typeof it.base === 'string' &&
          Number.isInteger(it.level) &&
          it.level > 0 &&
          Number.isInteger(it.rarity) &&
          it.rarity >= 0 &&
          it.rarity <= 3,
      )
      check(Number.isInteger(it.slot) && Array.isArray(it.sockets))
      check(validLayers(it))
      if (it.sky !== undefined) {
        check(
          typeof it.sky === 'string' &&
            Object.hasOwn(skies, it.sky) &&
            it.slot >= 0 &&
            it.level >= 12 &&
            it.rarity < 3 &&
            !it.relic &&
            !it.seal &&
            !it.starter &&
            !it.legacy &&
            !it.inherited,
        )
        if (it.sky === 'frozen')
          check(
            it.rarity > 0 && it.affixes[0] && !it.affixes[0].crafted && it.pin === signature(it.affixes[0]),
          )
      }
      if (it.sky !== 'frozen') check(it.pin === undefined)
      check(it.legend === undefined || (Number.isInteger(it.legend) && legends[it.legend] && it.rarity === 3))
      check(it.relic === undefined || (Number.isInteger(it.relic) && it.relic >= 1 && it.relic <= 4))
      const mark = pact(it)
      if (it.seal !== undefined)
        check(
          mark &&
            it.rarity === 3 &&
            it.legend === undefined &&
            !it.legacy &&
            mark.base === it.code &&
            mark.slot === it.slot,
        )
      validMods(it.mods, mark ? [mark.price] : it.legend === undefined ? [] : legends[it.legend].mods)
      check(
        it.sockets.length <= Math.max(0, ...(bases[it.slot] ?? []).map((b) => b.cap)) &&
          Array.isArray(it.affixes) &&
          !validateSockets(it),
      )
      if (it.slot === -1)
        check(
          it.level <= 25 &&
            Number.isInteger(it.quality ?? 0) &&
            (it.quality ?? 0) >= 0 &&
            (it.quality ?? 0) <= 20 &&
            Number.isSafeInteger(it.xp) &&
            it.xp! >= 0 &&
            it.xp! <= 5000 &&
            it.gem !== undefined &&
            Number.isInteger(it.gem) &&
            it.gem >= 0 &&
            gemIds.includes(it.gem) &&
            it.sockets.length === 0,
        )
      else check(slots[it.slot] && it.gem === undefined)
      check(
        it.affixes.filter((a) => a.crafted).length <= 1 &&
          it.affixes.every((a) => a.crafted === undefined || (a.crafted === true && !a.old && it.rarity < 3)),
      )
      const groups = new Set<string>()
      for (const a of it.affixes) {
        check(validAffix(it, a))
        if (a.group === 'orbit') check(it.sky === 'eclipse' && !a.crafted && !a.old)
        check(
          [a.lo, a.value, a.hi].every(Number.isFinite) &&
            a.lo <= a.value &&
            a.value <= a.hi &&
            !groups.has(a.group),
        )
        groups.add(a.group)
      }
      for (const side of ['前', '後'])
        check(it.affixes.filter((a) => a.side === side).length <= [0, 1, 3, 3][it.rarity])
      const base = bases[it.slot]?.find((b) => (it.code ? b.code === it.code : b.name === it.base))
      if (it.code && base) it.base = base.name
      if (it.slot >= 0 && !it.legacy) check(base || it.base === '守夜' + oldBases[it.slot])
      check(base?.code === it.code)
      if (base?.summit) check(!it.legacy && !it.inherited && it.level >= 30 && (it.rarity !== 3 || !!mark))
      if ((it.legend ?? 0) >= 3) check(!it.legacy && it.slot === 0 && base?.unique === it.legend)
      if (base && !it.legacy) {
        check(it.inherited === true || it.starter || it.level >= profile(it.slot, baseIndex(it)).min)
        const expected = [
          base.mod,
          ...it.affixes.map((a) => [a.key, a.value]),
          ...(it.legend === undefined ? [] : legends[it.legend].mods),
          ...(mark ? [mark.price] : []),
        ]
        check(JSON.stringify(it.mods) === JSON.stringify(expected) && it.sockets.length <= savedLimit(it))
      } else if (!it.legacy) check(!it.mods.length && !it.affixes.length && it.legend === undefined)
      for (const socket of it.sockets) {
        check(['主', '輔', '通', '聖'].includes(socket.type) && Number.isInteger(socket.group))
        if (socket.gem) {
          check(socket.gem.slot === -1)
          visit(socket.gem)
        }
      }
    }
    for (const it of this.all()) visit(it)
    this.equipped.forEach((it, i) => check(!it || fitsPlace(this.equipped, it, i)))
    for (const it of this.bag) check(fits(this.bag, it, it.pos))
    check(
      this.keys.every((k) => typeof k === 'string' && (!k || actives.has(k))) &&
        new Set(this.keys.filter(Boolean)).size === this.keys.filter(Boolean).length,
    )
    for (const b of bottles) ids.delete(b.id)
    return ids
  }
  get next() {
    return 12 + this.level * 6
  }
  get stats(): Stats {
    const st = calculate(this.level, this.equipped, this.gift, this.talents)
    const { active, percent } = this.allot()
    st.souls = this.souls
    return imbueAuras(st, active, percent)
  }
  get used() {
    return this.bag.reduce((sum, it) => sum + area(it), 0)
  }
  refresh() {
    this.ready = this.equipped.flatMap((it) =>
      it
        ? it.sockets.flatMap((s, i) => {
            const b = linked(it, i)
            if (!maintained(b.skill)) return []
            if (this.keys.includes(s.gem!.id)) this.keys = this.keys.map((id) => (id === s.gem!.id ? '' : id))
            return [{ ...imbue(b, it.slot === 0 ? it : this.equipped[0], this.equipped), id: s.gem!.id }]
          })
        : [],
    )
    this.builds = resolve(this.equipped, this.keys)
    this.circuits = this.equipped.flatMap((it) =>
      it
        ? it.sockets.flatMap((s, i) => {
            if (!isActive(s.gem?.gem)) return []
            const b = linked(it, i)
            return b.supports.some(trigger)
              ? [imbue(b, it.slot === 0 ? it : this.equipped[0], this.equipped)]
              : []
          })
        : [],
    )
  }
  private validateFunds() {
    const held = this.carried
    check(Number.isSafeInteger(this.trade.version))
    check(
      this.bank.every(
        (v, i) => Number.isSafeInteger(v) && v >= 0 && held[i] >= 0 && Number.isSafeInteger(held[i] + v),
      ),
    )
  }
  save() {
    if (this.readOnly) return
    const { level, xp, depth, equipped, bag, reserve, keys } = this
    try {
      this.validateFunds()
      const target = slotKey(this.slot)
      if (this.storage!.getItem(target) !== this.previous) throw Error('存檔已更新')
      const raw = this.packedPages.write(
        this.storage!,
        target,
        this.previous,
        {
          version: 2,
          wishes: this.wishes,
          souls: this.souls,
          tale: this.tale,
          road: {
            village: this.village,
            ...(this.learned ? { learned: this.learned } : {}),
            ...(this.offerings ? { offerings: this.offerings } : {}),
            rubbings: this.rubbings,
            ...(this.wonStages ? { wins: this.wonStages } : {}),
          },
          inscriptions: 1,
          dawn: {
            version: 1,
            auto: this.autoLevel,
            pearls: this.pearls,
            belt: this.belt,
            satchel: this.satchel,
          },
          ...(this.sold.length || this.clears ? { market: { clears: this.clears, sold: this.sold } } : {}),
          ...(this.trade.version ? { trade: this.trade } : {}),
          ...(this.migration ? { silkNotice: this.migration } : {}),
          ...(Object.values(this.grants).some(Boolean) ? { grants: this.grants } : {}),
          atlas: this.atlas,
          ...(Object.keys(this.ledger).length ? { rifts: this.ledger } : {}),
          ...(this.origin >= 0 ? { origin: origins[this.origin].id, path: this.path } : {}),
          ...(this.wallet.some(Boolean) ? { wallet: this.wallet } : {}),
          ...(this.embers !== 12 || this.record
            ? { hall: { embers: this.embers, record: this.record } }
            : {}),
          level,
          xp,
          ...(this.xpCarry ? { xpCarry: this.xpCarry } : {}),
          depth,
          equipped,
          bag,
          warehouse: { version: 1, pages: this.pages, bank: this.bank },
          keys,
        },
        reserve,
        this.pages.length,
      )
      this.previous = raw
      this.failed = false
    } catch {
      this.packedPages.cancel(this.storage!)
      this.failed = true
    }
  }
  private commit() {
    this.refresh()
    this.save()
    return true
  }
  xpPercent(depth: number, hard = false, ranks = 0) {
    const expected = depth * 5 + 3 + Number(hard) * 3 + ranks
    return Math.max(45, 100 - 5 * Math.max(0, this.level - expected))
  }
  gain(amount: number, depth?: number, hard = false, ranks = 0) {
    if (depth !== undefined) {
      // Persist hundredths so even single-XP kills contribute at every level.
      const scaled = Math.round(amount * this.xpPercent(depth, hard, ranks)) + this.xpCarry
      this.xpCarry = scaled % 100
      amount = Math.floor(scaled / 100)
    }
    this.xp += amount
    while (this.xp >= this.next) {
      this.xp -= this.next
      this.level++
    }
    this.save()
  }
  oath(
    depth: number,
    quality: number,
    chest = false,
    hard = false,
    zone = -1,
    ranks: number[] = [],
    random = Math.random,
  ) {
    const s = discover(zone, quality, chest, random)
    if (s)
      return generate(depth, quality, s.slot, this.builds, {
        seal: s.id,
        level: lootFloor(depth, quality, hard, zone, ranks) + Math.floor(random() * 4),
        random,
      })
  }
  special(
    depth: number,
    quality: number,
    cruel = false,
    zone = -1,
    ranks: number[] = [],
    random = Math.random,
  ) {
    const chance = odds(depth, zone, quality)
    if (!chance || random() >= chance) return
    const kind = chooseSky(zone, random)
    const level = Math.max(12, lootFloor(depth, quality, cruel, zone, ranks)) + Math.floor(random() * 4)
    const slot = Math.floor(random() * slots.length)
    return generate(depth, quality, slot, this.builds, {
      sky: kind,
      level,
      rarity: quality === 2 || random() < 0.65 ? 2 : 1,
      random,
    })
  }
  roll(
    depth: number,
    q: number,
    chest = false,
    cruel = false,
    zone = -1,
    ranks: number[] = [],
    minimumRoll = 0,
  ) {
    const empty = chest ? slots.map((_, i) => i).filter((i) => !this.equipped[i]) : []
    const slot = empty.length
      ? empty[Math.floor(Math.random() * empty.length)]
      : Math.max(0, Math.floor(Math.random() * 8) - 1)
    return generate(depth, q, slot, this.builds, {
      danger: zone < 0 ? 0 : ranks.reduce((sum, n) => sum + n, 0),
      level:
        lootFloor(depth, q, cruel, zone, ranks) + minimumRoll + Math.floor(Math.random() * (4 - minimumRoll)),
    })
  }
  relic(depth: number, cruel = false, zone = -1, ranks: number[] = [], minimumRoll = 0) {
    return relic(this.roll(depth, 2, true, cruel, zone, ranks, minimumRoll), depth)
  }
  purchase(it: Item, cost: number, lot?: string) {
    if (
      this.readOnly ||
      this.failed ||
      !Number.isSafeInteger(cost) ||
      cost <= 0 ||
      (lot && this.sold.includes(lot))
    )
      return '交易無效'
    if (this.funds < cost) return '餘燼不足'
    const pos = first(this.bag, it)
    if (pos < 0) return '背包空間不足'
    const prior = this.sold
    if (lot) this.sold = [...prior.filter((k) => k.startsWith(this.voyage + '/')), lot]
    it.pos = pos
    this.bag.unshift(it)
    const undo = this.charge(cost)
    try {
      this.verify()
      this.save()
      if (!this.failed) return ''
    } catch {}
    this.bag.shift()
    it.pos = -1
    undo()
    this.sold = prior
    return '交易失敗，未扣款'
  }
  take(it: Item) {
    const pos = first(this.bag, it)
    if (this.all().some((o) => o.id === it.id || o.sockets.some((s) => s.gem?.id === it.id))) return false
    if (this.readOnly || this.failed) return false
    const prior = it.pos
    if (pos < 0) {
      if (!trophies.includes(pact(it)!) && !summitBases.some((b) => b.code === it.code)) return false
      for (let page = 0; page < this.pages.length; page++) {
        const board = grid()
        for (const o of this.reserve) if (pageOf(o) === page) board.put(o, cellOf(o))
        const cell = board.place(it)
        if (cell < 0) continue
        it.pos = address(page, cell)
        this.reserve.unshift(it)
        return this.settle(() => {
          this.reserve.shift()
          it.pos = prior
        })
      }
      return false
    }
    it.pos = pos
    this.bag.unshift(it)
    return this.settle(() => {
      this.bag.shift()
      it.pos = prior
    })
  }
  recover(it: Item) {
    if (!it) return false
    const i = this.reserve.indexOf(it),
      pos = first(this.bag, it)
    if (i < 0 || pos < 0 || this.failed || this.readOnly) return false
    const prior = it.pos
    this.reserve.splice(i, 1)
    it.pos = pos
    this.bag.unshift(it)
    return this.settle(() => {
      this.bag.shift()
      it.pos = prior
      this.reserve.splice(i, 0, it)
    })
  }
  move(it: Item, pos: number) {
    if (!this.bag.includes(it) || !fits(this.bag, it, pos)) return false
    it.pos = pos
    return this.commit()
  }
  sort() {
    const plan: Item[] = []
    for (const it of [...this.bag].sort(
      (a, b) => area(b) - area(a) || b.rarity - a.rarity || a.slot - b.slot,
    )) {
      const pos = first(plan, it)
      if (pos < 0) return false
      plan.push({ ...it, pos })
    }
    for (const it of this.bag) it.pos = plan.find((x) => x.id === it.id)!.pos
    return this.commit()
  }
  equip(it: Item, place = locationOf(this.equipped, it)) {
    if (!fitsPlace(this.equipped, it, place)) return false
    const i = this.bag.indexOf(it)
    if (i < 0 || it.slot < 0 || this.level < needLevel(it)) return false
    const old = this.equipped[place]
    if (old) {
      old.pos = it.pos
      this.bag[i] = old
    } else this.bag.splice(i, 1)
    it.pos = -1
    this.equipped[place] = it
    return this.commit()
  }
  remove(slot: number) {
    const it = this.equipped[slot]
    if (!it) return false
    const pos = first(this.bag, it)
    if (pos < 0) return false
    this.equipped[slot] = null
    if (slot === 0 && this.equipped[8]) {
      this.equipped[0] = this.equipped[8]
      this.equipped[8] = null
    }
    it.pos = pos
    this.bag.unshift(it)
    return this.commit()
  }
  assign(id: string, row: number) {
    if (
      ![0, 1, 2].includes(row) ||
      !this.equipped.some((o) =>
        o?.sockets.some(
          (s) => s.gem?.id === id && isActive(s.gem.gem) && !maintained(activeIndex(s.gem.gem)),
        ),
      )
    )
      return false
    const i = this.keys.indexOf(id)
    if (i >= 0) this.keys[i] = this.keys[row]
    this.keys[row] = id
    return this.commit()
  }
  unbind(row: number) {
    if (![0, 1, 2].includes(row)) return false
    this.keys[row] = ''
    return this.commit()
  }
  atCamp = false
  owned() {
    const entries: { o: Item; parent?: Item; index: number; place: string; label: string }[] = []
    const scan = (items: (Item | null)[], place: string) => {
      for (const it of items) {
        if (!it) continue
        if (it.gem !== undefined) entries.push({ o: it, index: -1, place, label: place })
        it.sockets.forEach(({ gem }, index) => {
          if (gem)
            entries.push({
              o: gem,
              parent: it,
              index,
              place,
              label: place + '・' + it.base + ' #' + (index + 1),
            })
        })
      }
    }
    scan(this.bag, '行囊')
    scan(this.equipped, '穿戴')
    if (this.atCamp) scan(this.reserve, '倉庫')
    return entries
  }
  plan(it: Item, index: number, stone: Item, entries = this.owned()) {
    const dest = it.sockets[index],
      source = entries.find((e) => e.o === stone)
    if (
      !dest ||
      !source ||
      stone.gem === undefined ||
      (!this.bag.includes(it) && !this.equipped.includes(it))
    )
      return '無法存取'
    const { parent, index: from, place, label } = source,
      old = dest.gem
    if (old === stone) return '目前孔位'
    if (this.readOnly || this.failed) return '存檔異常'
    if (parent?.locked || it.locked || stone.locked || old?.locked) return '受保護'
    const clone = (item: Item) => ({ ...item, sockets: item.sockets.map((s) => ({ ...s })) })
    const target = clone(it),
      origin = parent === it ? target : parent ? clone(parent) : undefined
    if (origin) delete origin.sockets[from].gem
    target.sockets[index].gem = stone
    function problem(item: Item, i: number) {
      const err = validateSockets(item)
      if (err) return err
      const socket = item.sockets[i],
        sid = supportIndex(socket.gem?.gem)
      if (sid < 0) return ''
      const main = item.sockets.filter((o) => o.group === socket.group && isActive(o.gem?.gem))
      if (!main.length || main.some((o) => compatible(activeIndex(o.gem!.gem), sid))) return ''
      return mismatch(sid)
    }
    let swap = false
    if (origin && old) {
      origin.sockets[from].gem = old
      swap = !problem(origin, from) && !problem(target, index)
      if (!swap) delete origin.sockets[from].gem
    }
    const err = problem(target, index)
    if (err) return err
    const keys = this.keys.slice()
    if (
      old &&
      (!swap ||
        (parent &&
          !this.equipped.includes(parent) &&
          this.equipped.includes(it) &&
          isActive(stone.gem) &&
          !keys.includes(stone.id))) &&
      keys.includes(old.id)
    )
      keys[keys.indexOf(old.id)] =
        isActive(stone.gem) && !maintained(activeIndex(stone.gem)) && !keys.includes(stone.id) ? stone.id : ''
    const loose = place === '倉庫' ? this.reserve : this.bag
    const returnTo = swap ? label : origin ? '倉庫' : place
    const worn = this.equipped.map((o) => (o === it ? target : o === parent ? origin! : o))
    const builds = resolve(worn, keys)
    const changed = builds
      .map((b, i) =>
        JSON.stringify(b) !== JSON.stringify(this.builds[i]) ||
        keys[i] !== this.keys[i] ||
        keys[i] === stone.id ||
        keys[i] === old?.id
          ? i
          : -1,
      )
      .filter((i) => i >= 0)
    return { target, origin, keys, parent, loose, old, swap, label, returnTo, builds, changed }
  }
  reason(it: Item, index: number, stone: Item) {
    const p = this.plan(it, index, stone)
    return typeof p === 'string' ? p : ''
  }
  private socketChange(items: Item[], apply: () => void) {
    const before = items.map((o) => ({ ...o })),
      bag = this.bag,
      reserve = this.reserve,
      keys = this.keys
    this.bag = bag.slice()
    this.reserve = reserve.slice()
    try {
      this.packedPages.changed(...items)
      apply()
      this.verify()
      this.refresh()
      this.save()
      if (!this.failed) return true
    } catch {}
    items.forEach((o, i) => Object.assign(o, before[i]))
    Object.assign(this, { bag, reserve, keys })
    this.refresh()
    return false
  }
  insert(it: Item, index: number, stone: Item) {
    const p = this.plan(it, index, stone)
    if (typeof p === 'string') return false
    const { target, origin, keys, parent, loose, old, swap } = p
    const bag = loose === this.bag
    return this.socketChange([it, stone, ...(parent ? [parent] : []), ...(old ? [old] : [])], () => {
      if (parent && origin) {
        parent.sockets = origin.sockets
        if (old && !swap) {
          old.pos = -1
          this.reserve.unshift(old)
        }
      } else {
        if (old) old.pos = stone.pos
        ;(bag ? this.bag : this.reserve).splice(loose.indexOf(stone), 1, ...(old ? [old] : []))
      }
      it.sockets = target.sockets
      stone.pos = -1
      this.keys = keys
    })
  }
  extract(it: Item, index: number) {
    const stone = it.sockets[index]?.gem
    if (
      !stone ||
      it.locked ||
      stone.locked ||
      this.failed ||
      this.readOnly ||
      (!this.bag.includes(it) && !this.equipped.includes(it))
    )
      return false
    const pos = first(this.bag, stone)
    if (pos < 0) return false
    return this.socketChange([it, stone], () => {
      it.sockets = it.sockets.map((s, i) => (i === index ? { ...s, gem: undefined } : s))
      stone.pos = pos
      this.bag.unshift(stone)
    })
  }
  discard(it: Item) {
    const i = this.bag.indexOf(it)
    if (i < 0 || !canDrop(it)) return false
    this.wishes = this.wishes.filter((id) => id !== it.id)
    this.keys = this.keys.map((k) => (k === it.id ? '' : k))
    this.bag.splice(i, 1)
    return this.commit()
  }
  tidy() {
    this.bag = this.bag.filter(
      (it) =>
        it.slot < 0 ||
        it.legacy ||
        it.sky ||
        summitBases.some((b) => b.code === it.code) ||
        it.rarity > 1 ||
        it.relic ||
        !canDrop(it),
    )
    return this.commit()
  }
}

// Use the same validated loader and per-character backup for inactive saves.
// Never initialize an empty slot or switch the active player during migration.
export function upgradeOtherSlots(db: Storage, current: number) {
  const failures: number[] = []
  for (let slot = 0; slot <= 12; slot++)
    if (slot !== current) {
      try {
        const raw = db.getItem(slotKey(slot))
        if (!raw) continue
        const v = JSON.parse(raw)
        if (
          v.version === 2 &&
          (v.inscriptions === undefined ||
            v.wallet?.length === 7 ||
            [...v.equipped, ...v.bag, ...v.reserve].some((it) => it?.slot >= 5 && it.sockets?.length))
        ) {
          if (new Inventory(db, slot).failed) failures.push(slot)
        }
      } catch {
        failures.push(slot)
      }
    }
  return failures
}
