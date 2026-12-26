import { glow } from './world'
export const names = [
  ['拆船匠・烏洛', '潮幣師・彌莎'],
  ['削角匠・棘', '籽金師・露苔'],
  ['鎔甲匠・赫丹', '赤銖師・鈴'],
  ['碎星匠・瓦倫', '月衡師・朔'],
]
const cloth = [
  ['#192344', '#314979', '#4285a2', '#91ebef'],
  ['#142c31', '#295047', '#609056', '#caec82'],
  ['#471c30', '#8b3040', '#df6134', '#ffb55c'],
  ['#261745', '#51358a', '#8758bb', '#d4a3ff'],
]
export const resident = new Image()
resident.src = './residents.png?hearth=1'
const frames = new Map<number, HTMLCanvasElement>()
// Eight hand-pixel frames for each guild and settlement. Anchors are the feet.
export function stall(town: number, money: boolean, f: number) {
  const id = town * 16 + Number(money) * 8 + f
  const cached = frames.get(id)
  if (cached) return cached
  const frame = document.createElement('canvas')
  frame.width = 60
  frame.height = 48
  const c = frame.getContext('2d')!
  const [d, m, h, l] = cloth[town]
  const ink = '#0b0b1c',
    gold = '#dc8d42',
    white = '#ffe39a'
  function r(x: number, y: number, w: number, z: number, color: string) {
    c.fillStyle = color
    c.fillRect(x, y, w, z)
  }
  c.imageSmoothingEnabled = false
  c.drawImage(resident, (f % 6) * 48, (town * 6 + (money ? 5 : 4)) * 56, 48, 56, money ? 0 : 11, 3, 44, 51)
  if (money) {
    // Inlaid counter, scales and independently swinging pans.
    r(7, 36, 45, 10, ink)
    r(9, 38, 41, 6, '#603239')
    r(8, 36, 43, 2, gold)
    r(10, 36, 39, 1, white)
    for (let n = 0; n < 4; n++) {
      r(10 + n * 12, 38, 2, 7, '#ac6141')
      r(10 + n * 12, 40, 1, 2, white)
    }
    r(21, 37, 15, 9, d)
    r(22, 37, 13, 7, m)
    for (let i = 0; i < 4; i++) {
      r(28 - i, 39 + i, 1, 1, l)
      r(28 + i, 39 + i, 1, 1, l)
    }
    r(40, 15, 3, 21, ink)
    r(41, 16, 1, 20, gold)
    r(39, 34, 5, 2, white)
    const tilt = [0, 1, 2, 1, 0, -1, -2, -1][f]
    for (let i = -10; i <= 10; i++) r(41 + i, 19 + Math.round((i * tilt) / 10), 1, 2, white)
    for (const side of [-1, 1]) {
      const u = 41 + side * 9,
        v = 20 + side * tilt
      for (let j = 0; j < 9; j++) {
        r(u - (j >> 1), v + j, 1, 1, gold)
        r(u + (j >> 1), v + j, 1, 1, gold)
      }
      r(u - 5, v + 9, 11, 1, white)
      r(u - 3, v + 10, 7, 2, '#b57136')
      r(u - 1, v + 6, 3, 3, side === 1 ? l : '#ffc257')
    }
    for (let k = 0; k < 4; k++) {
      r(11 + (k % 2) * 4, 34 - k, 4, 1, k % 2 ? gold : white)
    }
  } else {
    // Quench barrel, hot billet and hammer with the grip fixed at the hand.
    r(38, 32, 15, 13, ink)
    r(39, 33, 13, 11, '#854436')
    for (let i = 0; i < 3; i++) {
      r(40 + 4 * i, 33, 1, 10, '#bf7040')
      r(39, 33 + i * 4, 13, 1, '#a7a4a4')
    }
    r(8, 32, 26, 5, ink)
    r(9, 32, 24, 2, '#abbcd3')
    r(9, 34, 21, 2, '#536383')
    r(15, 36, 13, 8, ink)
    r(17, 36, 9, 6, '#4a5977')
    r(15, 43, 14, 2, '#8795a2')
    r(13, 30, 13, 2, '#fa562c')
    r(16, 30, 8, 1, '#ffea75')
    const lift = [11, 14, 15, 9, 0, 0, 4, 8][f]
    for (let i = 0; i < 10; i++) r(27 - i, 32 - Math.round(((lift + 4) * i) / 9), 2, 2, '#975941')
    r(13, 23 - lift, 11, 7, ink)
    r(14, 24 - lift, 9, 5, '#616e8b')
    r(14, 24 - lift, 9, 1, '#c5d8ea')
    r(17, 25 - lift, 3, 4, gold)
    r(26, 31, 4, 3, '#f4ab69')
    if (f >= 4 && f < 7)
      for (let j = 0; j < 7; j++)
        r(
          18 + Math.round((j - 3) * (f - 3) * 1.6),
          28 - ((j * 7 + f * 3) % 9) - (f - 4) * 2,
          1,
          2,
          j % 2 ? white : '#ff7b24',
        )
  }
  frames.set(id, frame)
  return frame
}
export function drawStall(
  c: CanvasRenderingContext2D,
  t: number,
  town: number,
  money: boolean,
  x: number,
  y: number,
  near: boolean,
) {
  const frame = Math.floor(t * (money ? 5 : 7)) % 8
  c.save()
  c.fillStyle = '#03041499'
  c.beginPath()
  c.ellipse(x, y, 26, 6, 0, 0, Math.PI * 2)
  c.fill()
  if (near) glow(c, x, y - 7, 38, '#f5bb61', 0.5)
  c.imageSmoothingEnabled = false
  c.drawImage(stall(town, money, frame), x - 35, y - 52, 70, 56)
  glow(
    c,
    x + (money ? 11 : -11),
    y - 15,
    money ? 13 : 20,
    money ? cloth[town][3] : '#ff7a34',
    money ? 0.25 : frame === 4 ? 0.86 : 0.3,
  )
  c.restore()
}
