import { regions } from './rifts'
import { realm } from './realms'

export const marketLevels = [1, 9, 16, 25]
export const thresholds = [0, 1, 2, 4]
export const stages = ['啟程', '巡境', '深航', '王座']
export const lootFloor = (depth: number, quality: number, cruel = false, zone = -1, ranks: number[] = []) =>
  zone < 0
    ? 1 + (depth - 1) * 5 + (cruel ? 2 : 0) + quality
    : 3 + (regions[zone].level - 1) * 6 + ranks.reduce((a, b) => a + b, 0) + quality
export function routeTo(level: number) {
  const campaign = (hard: boolean) => {
    const depth = Math.max(1, Math.ceil((level - (hard ? 3 : 1)) / 5))
    const min = lootFloor(depth, 0, hard)
    return (
      (hard ? '殘酷' : '標準') +
      ' ' +
      depth +
      ' 層 ' +
      realm(depth).name +
      ' · ' +
      (level > min + 4 ? '首領' : level > min + 3 ? '精英以上' : '一般怪起') +
      ' (' +
      min +
      '–' +
      (min + 5) +
      ')'
    )
  }
  const zones = regions.flatMap((z, i) => {
    const needed = Math.max(0, level - lootFloor(z.level, 2, false, i) - 3)
    return needed > 5 ? [] : [z.name + (needed ? ' 改格合計 ≥' + needed : '')]
  })
  const shops = stages.flatMap((s, i) => (marketLevels[i] >= level ? [s + ' ' + marketLevels[i]] : []))
  const ordinary = Math.max(1, Math.ceil((level + 1) / 5))
  return [
    campaign(false),
    campaign(true),
    '普通白裝 · 標準 ' + ordinary + ' 層一般怪起（精英與首領不掉白裝）',
    '異境首領 · ' + (zones.join('、') || '物等不足'),
    '潮市 · ' + (shops.join('、') || '物等不足'),
  ]
}
