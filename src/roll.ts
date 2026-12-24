export const uid = () =>
  crypto.randomUUID?.() ??
  Array.from(crypto.getRandomValues(new Uint8Array(16)), (n) => n.toString(16).padStart(2, '0')).join('')
export function weighted<T extends { weight: number }>(choices: T[], random = Math.random) {
  let n = random() * choices.reduce((s, t) => s + t.weight, 0)
  return choices.find((t) => (n -= t.weight) < 0) ?? choices[choices.length - 1]
}
