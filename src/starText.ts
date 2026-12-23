import { traits, type Bonus, type Star } from './stars'
import { labels, signed, type Key } from './items'

export function describe(mod: Bonus) {
  return Object.entries(mod)
    .map(([k, v]) =>
      k in labels
        ? labels[k as Key] + signed(k as Key, v)
        : traits[k as keyof typeof traits] +
          (v > 0 ? '+' : '') +
          (['flow', 'gain'].includes(k) ? v : +(v * 100).toFixed(2) + '%'),
    )
    .join('　')
}
export function source(s: Star) {
  return describe(s.mod) + (s.text ? ' · ' + s.text : '')
}
