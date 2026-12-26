import type { Chart } from './charts'

export const names = ['異界裂隙', '禁忌祭壇', '遺跡考掘', '異化培育', '深淵契約']
export const thresholds = [4, 7, 13, 19, 23] // zero-based campaign stages
export const disciplines = [2, 0, 3, 1, 5]
// Local monster families favour the same encounter throughout their related maps.
const affinities = [3, 2, 0, 1, 2, 4, 4, 0, 1, 3, 4, 2]
export const affinity = (family: number) => affinities[family % affinities.length]
export const perks = [
  '遭遇權重 ×3',
  '結算多 2 餘燼',
  '敵人生命 −15%',
  '追加精英，多一枚工藝石',
  '首名守衛或首領生命 −20%',
]
export const mastery = (i: number, nodes: number[]) =>
  nodes.filter((n) => Math.floor(n / 5) === disciplines[i]).length
export function forecastPortent(tier: number, nodes: number[]) {
  return 30 + tier * 2 + Number(nodes.includes(20)) * 8
}
export function encounter(
  wins: number,
  paid: number,
  stage: number,
  chart: Chart | undefined,
  family: number,
  nodes: number[],
  random = Math.random,
) {
  if (!chart) {
    const id = thresholds.indexOf(stage)
    return id >= 0 && wins >= stage && !(paid & (1 << id)) ? id : -1
  }
  if (wins < 26 || random() * 100 >= forecastPortent(chart.tier, nodes)) return -1
  const native = affinity(family)
  const weights = names.map((_, i) => (i === native ? 3 : 1) * (mastery(i, nodes) ? 3 : 1))
  let pick = random() * weights.reduce((a, b) => a + b, 0)
  return weights.findIndex((n) => (pick -= n) < 0)
}
