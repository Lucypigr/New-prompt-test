import { zlibSync, unzlibSync, strToU8, strFromU8 } from 'fflate'
import { shape, uid, type Item } from './items'
import { seals } from './forge'

export const width = 12,
  cells = 144,
  limit = 30
export const colors = ['#ebc380', '#65daca', '#85b9ff', '#d59aff', '#fd918a', '#b6db77']
export const pageInfo = (i: number) => ({ name: '庫藏 ' + (i + 1), color: i % colors.length })
export type Shelf = ReturnType<typeof pageInfo>
// Bag positions are nonnegative. -1 remains the unbounded return queue.
// Lower values encode an absolute warehouse cell without changing item IDs.
export const address = (page: number, cell: number) => -2 - page * cells - cell
export const pageOf = (o: Item) => Math.floor((-2 - o.pos) / cells)
export const cellOf = (o: Item) => (-2 - o.pos) % cells
export const price = (n: number) => 12 + 4 * (n - 4) + Math.floor((n - 4) ** 2 / 4)
export function grid() {
  const used = new Uint8Array(cells)
  function put(o: Item, p: number) {
    const [w, h] = shape(o)
    if (!Number.isInteger(p) || p < 0 || (p % width) + w > width || p + width * (h - 1) >= cells) return false
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) if (used[p + j * width + i]) return false
    for (let j = 0; j < h; j++) used.fill(1, p + j * width, p + j * width + w)
    return true
  }
  function place(o: Item) {
    for (let p = 0; p < cells; p++) if (!used[p] && put(o, p)) return p
    return -1
  }
  return { put, place }
}
export function migrateStorage(items: Item[]) {
  const grids = Array.from({ length: 4 }, grid)
  for (const o of items) {
    o.pos = -1
    for (const [i, g] of grids.entries()) {
      const p = g.place(o)
      if (p >= 0) {
        o.pos = address(i, p)
        break
      }
    }
  }
}
export function validateStorage(items: Item[], pages: Shelf[]) {
  if (
    !Array.isArray(pages) ||
    pages.length < 4 ||
    pages.length > limit ||
    pages.some(
      (x) =>
        !x ||
        typeof x.name !== 'string' ||
        !x.name.trim() ||
        x.name.length > 24 ||
        !Number.isInteger(x.color) ||
        !colors[x.color],
    )
  )
    throw Error('倉頁資料異常')
  const grids = pages.map(grid)
  for (const o of items) if (o.pos !== -1 && !grids[pageOf(o)]?.put(o, cellOf(o))) throw Error('倉位異常')
}
export const materials = [
  ['餘燼', '購物、晶石養成、工藝與擴充倉頁。'],
  ['珠砂', '寶石突破、聖潔寶石與藥劑工藝。'],
  ['改格石', '通關異境後投入航圖分支。'],
  ...seals.map(([name, , desc]) => [name, desc]),
]
export const emptyBank = () => materials.map(() => 0)
export function unpack(parts: string[]): Item[] {
  if (!Array.isArray(parts) || parts.length > limit) throw Error('倉頁損毀')
  return parts.flatMap((s, i) => {
    if (!s) return []
    const items = JSON.parse(strFromU8(unzlibSync(Uint8Array.from(atob(s), (c) => c.charCodeAt(0)))))
    if (!Array.isArray(items) || items.some((o) => pageOf(o) !== i)) throw Error('倉頁錯誤')
    return items
  })
}
// Keep one atomic v2 write. Compress populated pages separately, reusing
// unaffected streams across combat saves and single-page transfers.
export class PackedPages {
  private refs: string[] = []
  private streams: string[] = []
  private creating: string[] = []
  private data(db: Storage, key: string, refs: string[]) {
    if (!Array.isArray(refs) || refs.length > limit) throw Error('頁數異常')
    return refs.map((id, i) => {
      if (id === '') return ''
      if (typeof id !== 'string' || !/^[0-9a-f-]{32,36}$/.test(id)) throw Error('倉頁索引異常')
      const text = db.getItem(key + '.page.' + i + '.' + id)
      if (!text) throw Error('倉頁缺失')
      return text
    })
  }
  load(db: Storage, key: string, refs: string[]) {
    this.refs = refs
    this.streams = this.data(db, key, refs)
    const items = unpack(this.streams)
    for (const [i, data] of this.streams.entries())
      if (data) {
        const row = items.filter((o) => pageOf(o) === i)
        this.cache.set(i, { items: row, positions: row.map((o) => o.pos), data })
      }
    return items
  }
  // Historical backup keys must remain self-contained when live pages are replaced.
  backup(db: Storage, key: string, raw: string) {
    const state = JSON.parse(raw)
    if (!state.pageRefs) return raw
    state.packed = this.data(db, key, state.pageRefs)
    delete state.pageRefs
    return JSON.stringify(state)
  }
  private clean(db: Storage, keys: string[]) {
    for (const key of keys)
      try {
        db.removeItem(key)
      } catch {
        /* Orphaned blocks are never used as a save. */
      }
  }
  cancel(db: Storage) {
    this.clean(db, this.creating)
    this.creating = []
    this.invalidate()
  }
  // Stage immutable blocks first. Only the final character key publishes them.
  write(db: Storage, key: string, previous: string | null, state: object, items: Item[], count: number) {
    const { reserve, packed = [] } = this.encode(items, count)
    const refs = packed.map((data, i) => {
      if (!data) return ''
      if (data === this.streams[i]) return this.refs[i]
      const id = uid(),
        k = key + '.page.' + i + '.' + id
      this.creating.push(k)
      db.setItem(k, data)
      return id
    })
    const raw = JSON.stringify({ ...state, reserve, ...(refs.length ? { pageRefs: refs } : {}) })
    if (db.getItem(key) !== previous) throw Error('存檔已更新')
    db.setItem(key, raw)
    this.creating = []
    const obsolete = this.refs.flatMap((id, i) =>
      id && id !== refs[i] ? [key + '.page.' + i + '.' + id] : [],
    )
    this.refs = refs
    this.streams = packed
    this.clean(db, obsolete)
    return raw
  }
  private cache = new Map<number, { items: Item[]; positions: number[]; data: string }>()
  // Item mutations may also be on a socketed gem. Membership/position
  // changes are recognized by encode; invalidate only edited content here.
  changed(...items: Item[]) {
    for (const [index, page] of this.cache)
      if (page.items.some((o) => items.includes(o) || o.sockets.some((s) => s.gem && items.includes(s.gem))))
        this.cache.delete(index)
  }
  private invalidate() {
    this.cache.clear()
  }
  private encode(items: Item[], count: number) {
    if (items.length <= 144) {
      this.invalidate()
      return { reserve: items }
    }
    const groups: Item[][] = Array.from({ length: count }, () => []),
      reserve: Item[] = []
    for (const o of items)
      if (o.pos === -1) reserve.push(o)
      else groups[pageOf(o)].push(o)
    const packed = groups.map((row, i) => {
      if (!row.length) {
        this.cache.delete(i)
        return ''
      }
      const old = this.cache.get(i)
      if (
        old &&
        row.length === old.items.length &&
        row.every((o, j) => o === old.items[j] && o.pos === old.positions[j])
      )
        return old.data
      const bytes = zlibSync(strToU8(JSON.stringify(row)), { level: 3 })
      let binary = ''
      for (let j = 0; j < bytes.length; j += 8192)
        binary += String.fromCharCode(...bytes.subarray(j, j + 8192))
      const data = btoa(binary)
      this.cache.set(i, { items: row, positions: row.map((o) => o.pos), data })
      return data
    })
    return { reserve, packed }
  }
}
