import forest from './town1.json'
import kiln from './town2.json'
import stars from './town3.json'
import wharf from './town0.json'
import { glow, label } from './world'

export const towns = [
  {
    name: '霧渡汀',
    keeper: '渡船人・梅洛',
    line: '沉鐘又響了。橋邊的燈別吹熄，那是給未歸的船看的。',
    smith: '潮匠・鐸爾',
    goods: '潮市',
  },
  {
    name: '鹿蕨寨',
    keeper: '獵手・霏',
    line: '別追白鹿過橋。牠角上的藤，昨天才勒死一棵松樹。',
    smith: '藤編師・恩夏',
    goods: '藥圃',
  },
  {
    name: '赤砧隘',
    keeper: '礦長・洛坎',
    line: '熔河漲了兩尺。最後一車礦砂裡，有人在敲求救的鐘。',
    smith: '爐師・錫安',
    goods: '礦集',
  },
  {
    name: '弦月臺',
    keeper: '守曆人・珂',
    line: '少了一顆星，河口就多了一盞燈。你還記得渡船人嗎？',
    smith: '星鑄師・斐蘿',
    goods: '夜市',
  },
]
export const posts = [
  [184, 164, '晶石'],
  [440, 164, '倉庫'],
  [203, 252, '試煉'],
  [424, 251, '紀錄'],
  [312, 136, '遠征'],
  [251, 173, '潮市'],
  [378, 170, '工藝台'],
] as const
export const stops: { x: number; y: number; name: string }[] = posts.map(([x, y, name]) => ({ x, y, name }))
const maps = [wharf, forest, kiln, stars]
const resident = new Image()
resident.src = './residents.png'
export const folkReady = resident.decode()
const cache = new Map<number, Promise<HTMLImageElement>>()
export function landscape(i: number) {
  if (!cache.has(i)) {
    const img = new Image()
    img.src = './town' + i + '.webp'
    cache.set(
      i,
      img
        .decode()
        .then(() => img)
        .catch((err) => {
          cache.delete(i)
          throw err
        }),
    )
  }
  return cache.get(i)!
}
export function canWalk(i: number, x: number, y: number, r: number) {
  if (x < -60 + r || x > 684 - r || y < -32 + r || y > 451 - r) return false
  return !maps[i].blocks.some(([u, v, w, h]) => x + r > u && x - r < u + w && y + r > v && y - r < v + h)
}
export function nearestStop(x: number, y: number) {
  let range = 41,
    index = -1
  stops.forEach((s, j) => {
    const d = Math.hypot(s.x - x, s.y - y)
    if (d < range) {
      range = d
      index = j
    }
  })
  return index
}
function walkers(t: number) {
  return [
    [141 + Math.sin(t * 0.54) * 68, 207, 1],
    [332 + Math.sin(t * 0.36) * 45, 275, 3],
  ]
}
export class Village {
  index = 0
  private atlas?: HTMLImageElement
  private ground = document.createElement('canvas')
  private near = -1
  conversation(t: number, x: number, y: number) {
    const j = walkers(t).findIndex(([u, v]) => Math.abs(x - u) < 14 && y > v - 35 && y < v + 5)
    if (j < 0) return
    const town = towns[this.index]
    return j === 0
      ? town.keeper + '　' + town.line
      : [
          '橋頭掛魚的地方，以前是渡口。',
          '藥圃的白花只在水道退潮時開。',
          '別沿礦車軌道走。熔河那頭還有車下來。',
          '等星儀上的兩道金環重疊，再許願。',
        ][this.index]
  }
  async prepare(i: number) {
    const img = await landscape(i)
    if (i !== this.index) cache.delete(this.index)
    this.index = i
    this.atlas = img
    const [tx, ty, rx, ry] = maps[i].anchors
    stops[2] = { x: tx, y: ty, name: '試煉' }
    stops[3] = { x: rx, y: ry, name: '紀錄' }
    stops[5].name = towns[i].goods
    this.ground.width = 800
    this.ground.height = 544
    const c = this.ground.getContext('2d')!
    c.drawImage(img, 0, 0, 800, 544, 0, 0, 800, 544)
    for (const [x, y, a, b, w, h, u, v] of maps[i].sprites) {
      c.fillStyle = '#04081780'
      c.beginPath()
      c.ellipse(x + 90, y + 63, w * 0.48, Math.min(12, w * 0.17), 0, 0, Math.PI * 2)
      c.fill()
      c.drawImage(img, u, v, w, h, x + a + 88, y + b + 64, w, h)
    }
  }
  draw(c: CanvasRenderingContext2D, t: number, x: number, y: number) {
    const i = this.index,
      z = maps[i]
    c.drawImage(this.ground, -88, -64)
    this.near = nearestStop(x, y)
    c.save()
    for (const [u, v] of z.flow) {
      if (Math.min(Math.abs(v - 207), Math.abs(v - 369)) < 21) continue
      c.fillStyle = i === 2 ? '#ffda6d99' : '#7dd4dd77'
      c.fillRect(
        u + Math.round(Math.sin(v * 54) * 17),
        v + Math.floor((t * 13 + v * 7) % 5),
        v % 4 ? 4 : 8,
        1,
      )
    }
    for (const [u, v] of z.smoke) {
      for (let j = 0; j < 5; j++) {
        const f = (j * 0.2 + t * 0.48) % 1
        c.fillStyle = 'rgba(169,161,167,' + 0.24 * (1 - f) + ')'
        const b = 2 + Math.floor(f * 7)
        c.fillRect(u - b + Math.round(Math.sin(f * 6) * 3 + f * 10), v - 3 - Math.floor(f * 38), b * 2, b)
      }
    }
    for (const [u, v] of z.fires) {
      glow(c, u, v, 30, '#ff6614', 0.56 + Math.sin(t * 11) * 0.16)
      for (let j = -4; j <= 4; j += 2) {
        const h = 4 + Math.floor(3 * Math.sin(j + Math.floor(t * 12)))
        c.fillStyle = '#ffab29'
        c.fillRect(u + j, v - h, 2, h)
        c.fillStyle = '#fff598'
        c.fillRect(u + j, v - h / 2, 1, h / 2)
      }
    }
    for (const [u, v] of z.lights) glow(c, u, v, 23, '#ff9236', 0.48 + 0.09 * Math.sin(t * 5 + u))
    glow(c, 312, 101, 47, '#42e9ff', 0.54 + 0.1 * Math.sin(t * 3))
    for (let j = 0; j < 42; j++) {
      const a = t * 2 + j * 0.46,
        d = j / 3
      c.fillStyle = j % 3 ? '#a4fff3' : '#effffe'
      c.fillRect(Math.round(312 + d * Math.cos(a)), Math.round(101 + d * 1.4 * Math.sin(a)), 2, 2)
    }
    for (const x of [276, 348]) {
      c.fillStyle = '#8a5939'
      c.fillRect(x, 79, 2, 55)
      c.fillStyle = '#fed592'
      c.fillRect(x - 1, 78, 4, 4)
      for (let k = 0; k < 15; k++) {
        const h = 84 + Math.round(Math.sin(k * 0.3 - t * 4) * k * 0.18)
        const u = x + (x < 312 ? -1 - k : 2 + k)
        c.fillStyle = ['#964135', '#507945', '#cc4b1e', '#8457a5'][i]
        c.fillRect(u, h, 1, 14 - Math.max(0, k - 8))
        c.fillStyle = '#eabc65'
        c.fillRect(u, h, 1, 1)
        c.fillRect(u, h + 4 + (Math.abs(k - 6) % 6), 1, 2)
      }
    }
    if (i)
      for (let j = 0; j < 45; j++) {
        const a = ((j * 137 + t * (i === 1 ? 8 : 3)) % 760) - 70,
          b = ((j * 181 + t * (i === 2 ? -17 : 6) + 54000) % 500) - 45
        c.fillStyle = ['', '#a4bf6599', '#ff983a99', '#a8deff99'][i]
        c.fillRect(Math.round(a + Math.sin(t + j) * 5), Math.round(b), i === 1 ? 3 : 1, 2)
      }
    const folk = [[163, 168, 0], [251, 177, 1], [389, 173, 2], [461, 169, 3], ...walkers(t)]
    for (const [u, v, k] of folk) {
      const walk = v >= 200
      const frame = walk ? Math.floor(t * 7) % 4 : Math.floor(t * 1.6 + u) % 2
      c.fillStyle = '#0606169a'
      c.beginPath()
      c.ellipse(u, v, 10, 4, 0, 0, Math.PI * 2)
      c.fill()
      c.drawImage(resident, frame * 32, (4 * i + k) * 32, 32, 32, Math.round(u) - 16, v - 31, 32, 32)
    }
    c.restore()
  }
  front(c: CanvasRenderingContext2D, x: number, y: number, tall: boolean) {
    if (!this.atlas) return
    for (const [u, v, a, b, w, h, s, q] of maps[this.index].sprites) {
      if (y >= v || x < u + a - 15 || x > u + a + w + 15 || y < v + b - 8) continue
      c.globalAlpha = 0.44
      c.drawImage(this.atlas, s, q, w, h, u + a, v + b, w, h)
      c.globalAlpha = 1
    }
    stops.forEach(({ x: u, y: v, name }, j) => {
      const near = j === this.near
      label(
        c,
        near ? '◆ ' + name : name,
        u,
        near && Math.abs(x - u) < 30 && y >= v + 4 ? v - (j === 4 ? 61 : 42) : v + (j === 4 ? 16 : 14),
        near ? '#ffffdc' : j === 4 ? '#96f4fa' : '#ffe1a3',
        tall ? 13 : near ? 12 : 10,
      )
    })
  }
}
