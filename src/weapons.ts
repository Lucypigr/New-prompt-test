import { staffTips } from './staffTips'
export const weapons = {
  sword: {
    name: '長劍 · 連斬',
    style: '扇形斬擊，連中兩次後重斬',
    range: 49,
    power: 19,
    interval: 0.3,
    duration: 0.25,
    contact: 0.08,
    energy: 6,
    icon: 56,
    sound: 'slash',
  },
  staff: {
    name: '法杖 · 潮光彈',
    style: '單發直線魔彈，命中或碰壁消散',
    range: 216,
    power: 23,
    interval: 0.51,
    duration: 0.38,
    contact: 0.14,
    energy: 5,
    icon: 58,
    sound: 'charge',
  },
  fist: {
    name: '空手 · 直拳',
    style: '貼身快速打擊單一目標',
    range: 26,
    power: 10,
    interval: 0.25,
    duration: 0.21,
    contact: 0.075,
    energy: 4,
    icon: 59,
    sound: 'punch',
  },
} as const
export type Weapon = keyof typeof weapons
export const facing = (angle: number) =>
  Math.round((Math.atan2(Math.sin(angle), Math.abs(Math.cos(angle))) * 4) / Math.PI)
export function muzzle(a: number) {
  const sector = facing(a),
    [x, y] = staffTips[sector + 2]
  return { x: Math.abs(sector) !== 2 && Math.cos(a) < 0 ? -x : x, y }
}
export function attackInfo(st: { weapon?: Weapon; haste: number; damage: number; area: number; gift?: number }) {
  const kind = st.weapon ?? 'sword',
    w = weapons[kind]
  return {
    ...w,
    reach: Math.round(w.range * (kind === 'sword' ? st.area : 1)),
    hit: +(w.power * st.damage).toFixed(1),
    seconds: +(w.interval / st.haste).toFixed(2),
    gain: w.energy + (st.gift === 1 ? 5 : 0),
  }
}
