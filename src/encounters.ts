// Each formation reserves the player's approach and the space under touch controls.
// Alternate opposite sectors, selecting near and far ranks.
export function formation(
  count: number,
  hero: { x: number; y: number },
  walk: (x: number, y: number) => boolean,
  random: () => number,
  touch: boolean,
) {
  const points: { x: number; y: number; d: number; group: number }[] = []
  const angle = random() * Math.PI * 2
  for (let row = 0; row < 6; row++)
    for (let col = 0; col < 13; col++) {
      const x = 84 + col * 36 + (row % 2) * 16 + random() * 4,
        y = 111 + row * 36 + random() * 5
      const d = Math.hypot(x - hero.x, y - hero.y)
      if (d < 108 || (touch && x > 422 && y > 214) || !walk(x, y)) continue
      const a = Math.atan2(y - hero.y, x - hero.x)
      points.push({ x, y, d, group: Math.floor((((a - angle + Math.PI * 4) % (Math.PI * 2)) * 4) / Math.PI) })
    }
  for (let j = 0; j < 900 && points.length < count; j++) {
    const x = 80 + random() * 460,
      y = 111 + random() * 187,
      d = Math.hypot(x - hero.x, y - hero.y)
    if (
      d < 108 ||
      (touch && x > 422 && y > 214) ||
      !walk(x, y) ||
      points.some((p) => Math.hypot(x - p.x, y - p.y) < 18)
    )
      continue
    points.push({ x, y, d, group: j % 8 })
  }
  const groups = Array.from({ length: 8 }, (_, i) =>
    points.filter((p) => p.group === i).sort((a, b) => a.d - b.d),
  )
  const result = []
  while (result.length < count && result.length < points.length) {
    for (const i of [0, 4, 2, 6, 1, 5, 3, 7]) {
      const g = groups[i]
      if (!g.length || result.length >= count) continue
      result.push(result.length % 3 === 2 ? g.pop()! : g.shift()!)
    }
  }
  return result
}
export function pressure(depth: number, hard: boolean, region: number, ranks: number[]) {
  const tier =
    region >= 0
      ? Math.min(1, (depth + 1 + ranks.reduce((a, b) => a + b, 0) * 0.32) / 5)
      : Math.min(1, (depth - 1) / 3)
  return Math.min(0.35, 0.035 + 0.22 * tier + (hard ? 0.07 : region >= 0 ? 0.05 : 0))
}
