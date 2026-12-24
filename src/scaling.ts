import { rootSkill, ascended } from './zenith'
import { facets, specialTags } from './eclipse'
import { sockets } from './dawn'
// Permanent combat indices, independent of gem IDs and delivery tags.
export function sourceOf(k: number) {
  k = rootSkill(k)
  if (k === 6 || k === 17 || [47, 48, 49, 64, 65, 66, 73].includes(k)) return '召喚物'
  return [
    -1, 3, 5, 10, 22, 23, 24, 26, 27, 30, 32, 33, 34, 35, 36, 37, 38, 39, 40, 54, 70, 72, 74, 76, 77,
  ].includes(k)
    ? '攻擊'
    : '法術'
}
export const affinities = ['火焰', '冰霜', '閃電', '物理', '毒素', '地裂', '幽系', '奧術']
export function formalTags(k: number, tags: string) {
  const words = tags.split(' ').map(
    (t) =>
      ({
        火: '火焰',
        冰: '冰霜',
        雷: '閃電',
        毒: '毒素',
        幽: '幽系',
        奧: '奧術',
        投射: '投射物',
        召喚: '召喚物',
      })[t] ?? t,
  )
  if (k === 0) return '法術 火焰 投射物 範圍'
  if (k === 3) return '攻擊 近戰 範圍'
  if (k === 17) words.push('投射物')
  if (k === 5) words.push('近戰')
  if (k === 7) words.push('範圍')
  return Array.from(new Set([sourceOf(k), ...words, ...(specialTags[k] ? [specialTags[k]] : [])])).join(' ')
}
export const supportTags = [
  '投射物 數量',
  '投射物 穿透',
  '命中 連鎖',
  '投射物 分裂',
  '範圍',
  '施放 重複',
  '轉換 冰霜 火焰',
  '暴擊 觸發 閃電',
  '持續 異常',
  '冷卻 速度 召喚物 圖騰 投射物',
  '擊殺 觸發 範圍',
  '命中 觸發 範圍',
  '命中 牽引',
  '生命 能耗 傷害',
  '冰霜 閃電 觸發 範圍',
  '召喚物 圖騰 陷阱 持續 數量',
  '投射物 追蹤',
  '投射物 逆射',
  '命中 定身',
  '燃燒 冰霜 範圍 觸發',
  '命中 詛咒',
  '範圍 能耗',
  '冷卻 能耗',
  '命中 擊退 能耗',
  '詛咒 回能 觸發',
  '靜止 傷害',
  '閃避 閃電 觸發 範圍',
  '命中 處決',
  '觸發 能耗 毒素 異常',
  '毒素 回復',
  '距離 傷害',
  '近距 防禦',
  '閃電 感電 觸發 召喚物 圖騰 陷阱',
  '投射物 反射',
  '火焰 觸發 範圍',
  '冰霜 定身',
  '召喚物 獻祭 幽系 範圍',
  '召喚物 圖騰 速度 持續',
  '位移 觸發 範圍',
  '低血 能耗 擊退',
  ...sockets.map((r, i) => (i >= 30 ? '聖潔 ' : '') + r[2]),
  ...facets.map((f) => f[2].replaceAll('|', ' ')),
  ...ascended.map((f) => f[2].replaceAll('|', ' ')),
]
