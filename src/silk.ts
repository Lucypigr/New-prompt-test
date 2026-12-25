import { province } from './frontier'
// Permanent IDs, indexed to the two art tracks for each entry.
export const suits = [
  { id: 'regent', name: '曦輪金翎', zone: 1, hue: '#ffce60', text: '金羽逐層展開，赤絨長袍綴以日輪。' },
  { id: 'plague', name: '疫月渡鴉', zone: 0, hue: '#a5ed65', text: '鴉羽縫入舊獄袍，銅燈裡浮起磷火。' },
  { id: 'ossuary', name: '葬星骨冕', zone: 2, hue: '#d39afe', text: '象牙翼骨托起殉者的雙魂。' },
  { id: 'moth', name: '螢繭蝶后', zone: 3, hue: '#6affcb', text: '苔葉編成蝶翅，尾端垂落夜露。' },
  { id: 'prism', name: '霜曜晶庭', zone: 4, hue: '#8fdbff', text: '冠尖凝霜，晶簇折出礦脈深處的冷光。' },
  { id: 'nautilus', name: '淵海螺騎', zone: 5, hue: '#4defef', text: '螺殼護肩嵌入珊瑚，海沫繞過銅鰭。' },
  { id: 'orrery', name: '星軌禁典', zone: 6, hue: '#f397ff', text: '星儀引動殘頁，古老的刻文重現。' },
  { id: 'banner', name: '斷旗焰將', zone: 7, hue: '#ff884d', text: '兩面破旗仍在燃燒，黑鐵角盔披著火星。' },
]
export const pairs = [
  [5, 2],
  [0, 3],
  [4, 7],
  [1, 6],
]
export const prefix = 'abyssfall.silk.v1.'
export function poolFor(region: number, depth: number) {
  return suits.filter((s) =>
    region < 0 ? pairs[(depth - 1) % 4].includes(s.zone) : s.zone === province(region),
  )
}
export function rollLook(region: number, depth: number, random = Math.random) {
  const pool = poolFor(region, depth)
  if (random() >= (region < 0 ? 0.12 : 0.2)) return
  return pool[Math.floor(random() * pool.length)]
}
export class Collection {
  worn = -1
  intensity = 1
  private slot = 0
  constructor(
    private db: Storage,
    slot = 0,
  ) {
    this.slot = slot
    this.worn = suits.findIndex((s, i) => s.id === db.getItem(prefix + 'wear.' + slot) && this.owns(i))
    const n = Number(db.getItem(prefix + 'fx') ?? 1)
    if ([0, 1, 2].includes(n)) this.intensity = n
  }
  owns(i: number) {
    return !!suits[i] && this.db.getItem(prefix + 'found.' + suits[i].id) === '1'
  }
  award(region: number, depth: number, random = Math.random) {
    const s = rollLook(region, depth, random)
    if (!s) return ''
    const i = suits.indexOf(s)
    if (this.owns(i)) return '已收藏 · ' + s.name
    try {
      this.db.setItem(prefix + 'found.' + s.id, '1')
      return '獲得時裝 · ' + s.name
    } catch {
      return '時裝收藏寫入失敗'
    }
  }
  wear(i: number) {
    if (i !== -1 && !this.owns(i)) return false
    try {
      this.db.setItem(prefix + 'wear.' + this.slot, suits[i]?.id ?? '')
      this.worn = i
      return true
    } catch {
      return false
    }
  }
  cycle() {
    const n = (this.intensity + 1) % 3
    try {
      this.db.setItem(prefix + 'fx', String(n))
      this.intensity = n
      return true
    } catch {
      return false
    }
  }
}
