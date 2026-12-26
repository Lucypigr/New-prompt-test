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
// New milestones are deterministic and independent of the old drop pool.
export const outfits = [
  ...suits,
  ...[
    ['wraith', '幽冥收割者', '#43f394', '冥火纏上鐮鉤，骨角間浮著失落的魂。'],
    ['drake', '龍焰近衛', '#ff5727', '赤鱗覆肩，背負碎火與斬龍巨刃。'],
    ['astral', '星環使徒', '#be8aff', '紫晶星盤與長杖沿星軌同轉。'],
    ['tempest', '霆光劍客', '#65afff', '電光躍過雙肩，劍尖引落蒼雷。'],
    ['briar', '荊棘夜后', '#ff6198', '玫瑰鋸斧與荊冠散落緋色花瓣。'],
    ['swan', '霜羽槍衛', '#6deaff', '霜翎隨長槍舒展，寒羽飄落。'],
    ['cook', '煎蛋大師', '#fff3cb', '帶著一顆半熟蛋和全村最大的平底鍋。'],
    ['frog', '荷塘領主', '#51ed84', '戴上蛙頭，舉起池塘裡的三葉權杖。'],
    ['tomato', '番茄勇者', '#ff533c', '新鮮串燒，出爐時仍在冒泡。'],
    ['hare', '蘿蔔急送', '#ff92ba', '長耳迎風，特大胡蘿蔔專件直送。'],
    ['bucket', '鐵桶骷髏', '#fff4dc', '水桶當盔，牙齒當錘，骨屑跟著飛。'],
    ['honey', '蜂蜜巡官', '#ffba34', '蜜勺在手，穿著圓滾滾的蜂衣出巡。'],
  ].map(([id, name, hue, text]) => ({ id, name, hue, text, zone: -1 })),
]
export const finishes = [
  '獄火飛散',
  '碎星流雨',
  '雙雷落印',
  '幽魂升空',
  '霜晶崩裂',
  '慶典紙花',
  '飛天氣球',
  '血翼骷髏',
].map((name, i) => ({
  name,
  id: ['ash', 'star', 'bolt', 'soul', 'ice', 'party', 'balloon', 'skull'][i],
  hue: ['#ff5824', '#bf91ff', '#68bbff', '#55ffb9', '#a3f6ff', '#ffcf37', '#ff4886', '#ff395e'][i],
  text: [
    '熾焰分岔上湧',
    '流星沿星軌炸開',
    '兩道閃電交會',
    '三隻小幽魂飄向高處',
    '冰棱向外碎散',
    '彩紙隨風飄落',
    '彩色氣球搖晃升空',
    '緋翼托起骷髏',
  ][i],
  zone: -1,
}))
export const threshold = (i: number, kill = false) =>
  kill ? i * 2 : ((i - 8) % 6) * 3 + (i >= 14 && i !== 14 ? 1 : 0)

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
  finish = -1
  detail = 1
  wins = 0
  worn = -1
  intensity = 1
  private slot = 0
  constructor(
    private db: Storage,
    slot = 0,
  ) {
    this.slot = slot
    this.wins = Math.max(0, Number(db.getItem(prefix + 'wins')) || 0)
    this.finish = finishes.findIndex(
      (s, i) => s.id === db.getItem(prefix + 'finish.' + slot) && this.owns(i, true),
    )
    const quality = Number(db.getItem(prefix + 'detail') ?? 1)
    if ([0, 1, 2].includes(quality)) this.detail = quality
    this.worn = outfits.findIndex((s, i) => s.id === db.getItem(prefix + 'wear.' + slot) && this.owns(i))
    const n = Number(db.getItem(prefix + 'fx') ?? 1)
    if ([0, 1, 2].includes(n)) this.intensity = n
  }
  owns(i: number, kill = false) {
    if (kill || i >= 8) return !!(kill ? finishes : outfits)[i] && this.wins >= threshold(i, kill)
    return !!suits[i] && this.db.getItem(prefix + 'found.' + suits[i].id) === '1'
  }
  clear() {
    if (this.wins >= 16) return ''
    try {
      this.db.setItem(prefix + 'wins', String(this.wins + 1))
      this.wins++
    } catch {
      return '典藏進度寫入失敗'
    }
    const rewards = [
      ...outfits.filter((_, i) => i >= 8 && threshold(i) === this.wins),
      ...finishes.filter((_, i) => threshold(i, true) === this.wins),
    ]
    return rewards.length ? '解鎖 · ' + rewards.map((r) => r.name).join('、') : ''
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
  wear(i: number, kill = false) {
    if (i !== -1 && !this.owns(i, kill)) return false
    try {
      if (kill) {
        this.db.setItem(prefix + 'finish.' + this.slot, finishes[i]?.id ?? '')
        this.finish = i
        return true
      }
      this.db.setItem(prefix + 'wear.' + this.slot, outfits[i]?.id ?? '')
      this.worn = i
      return true
    } catch {
      return false
    }
  }
  cycle(kill = false) {
    if (kill) {
      try {
        const n = (this.detail + 1) % 3
        this.db.setItem(prefix + 'detail', String(n))
        this.detail = n
        return true
      } catch {
        return false
      }
    }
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
