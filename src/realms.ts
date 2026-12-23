// The same four rulesets recur beyond the first campaign at higher monster levels.
export const realms = [
  {
    name: '沉水聖堂',
    boss: '厄燈王',
    site: '守夜聖壇',
    hue: '#72dfff',
    tip: '閃過衝鋒，穿過火網',
    intro: '金色菱形可祈福，紅色菱形可挑戰',
    pack: [0, 0, 1, 0, 2, 1, 3, 5],
    escort: [1, 4],
    gift: '聖光 · 普攻命中多回 5 能量',
    relic: '守夜',
    trait: '回響 · 重斬命中回復 4 生命',
  },
  {
    name: '荊棘水道',
    boss: '寄生王',
    site: '苔心之井',
    hue: '#77f9b1',
    tip: '先殺綠線相連的護衛',
    intro: '毒池會再爆一次，離開後別回頭',
    pack: [3, 3, 4, 3, 0, 4, 1, 2],
    escort: [3, 4],
    gift: '淨泉 · 免疫緩速',
    relic: '棘心',
    trait: '侵蝕 · 對中毒或緩速敵人增傷 18%',
  },
  {
    name: '燼鐵熔爐',
    boss: '鑄獄王',
    site: '淬火砧',
    hue: '#ffab55',
    tip: '凍緩削甲，重擊後反攻',
    intro: '熔火沿直線追爆，往側面閃避',
    pack: [5, 2, 0, 5, 1, 2, 0, 1],
    escort: [5, 2],
    gift: '鍛火 · 傷害提高 15%',
    relic: '熔鑄',
    trait: '破甲 · 對精英與首領增傷 14%',
  },
  {
    name: '蝕月星庭',
    boss: '蝕星王',
    site: '星軌儀',
    hue: '#d5acff',
    tip: '轉階瞬移，閃過雙重星環',
    intro: '星印環繞落下，中心是安全區',
    pack: [4, 1, 2, 3, 1, 4, 0, 5],
    escort: [1, 4],
    gift: '星移 · 閃避冷卻縮短 30%',
    relic: '蝕月',
    trait: '逐星 · 閃避後 1 秒內暴擊率 +20%',
  },
]
export const realm = (depth: number) => realms[(depth - 1) % 4]
export type Site = 'shrine' | 'trial'
export function waves(depth: number, id: number) {
  if (id === 8) return 1
  if (id === 5) return 1
  if (id === 2 || id === 0 || id === 3 || id === 6) return 2
  return depth === 1 ? 2 : depth === 2 && id % 2 === 0 ? 2 : 3
}
export function pattern(depth: number, x: number, y: number, round: number) {
  const kind = (depth - 1) % 4
  const marks: { x: number; y: number; left: number; duration: number; delay: number }[] = []
  const put = (dx: number, dy: number, delay = 0, duration = 1.24) =>
    marks.push({ x: x + dx, y: y + dy, delay, duration, left: duration })
  if (kind === 1) {
    for (const dx of [-67, 0, 67]) {
      put(dx, 0)
      put(dx, 0, 1.25, 0.85)
    }
  } else if (kind === 2) {
    for (let j = -2; j <= 2; j++) put(round % 2 ? j * 61 : 0, round % 2 ? 0 : j * 61, 0.22 * (j + 2), 1.05)
  } else if (kind === 3) {
    for (let j = 1; j < 8; j++) {
      const angle = ((j + round) * Math.PI) / 4
      put(68 * Math.cos(angle), 68 * Math.sin(angle))
    }
  }
  return marks
}
