import { quality, dressTown, loadLight } from './radiance'
import forest from './town1.json'
import kiln from './town2.json'
import stars from './town3.json'
import wharf from './town0.json'
import { drawStall, resident } from './traders'
import tradePosts from './tradePosts.json'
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
export const stops = [...wharf.posts, ...tradePosts[0]].map(([x, y], j) => ({
  x,
  y,
  name: ['晶石', '倉庫', '試煉', '紀錄', '遠征', '潮市', '工藝台', '回收商', '兌換商'][j],
}))
const maps = [wharf, forest, kiln, stars].map((map, i) => ({
  ...map,
  posts: [...map.posts, ...tradePosts[i]],
  blocks: [...map.blocks, ...tradePosts[i].map(([x, y]) => [x - 20, y - 10, 40, 12])],
}))
export const folkReady = resident.decode()
const cache = new Map<number, Promise<HTMLImageElement>>()
export function landscape(i: number) {
  if (!cache.has(i)) {
    const img = new Image()
    img.src = './town' + i + '.webp?hearth=1'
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
  const [l, t, right, b] = maps[i].bounds
  if (x < l + 55 + r || x > right - 55 - r || y < t + 65 + r || y > b - 52 - r) return false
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
    [323 + Math.sin(t * 0.36) * 35, 275, 3],
    [-114 + Math.sin(t * 0.43) * 92, 209, 3],
    [743 + Math.sin(t * 0.48) * 110, 207, 2],
    [185 + Math.sin(t * 0.32) * 166, 549, 0],
    [710 + Math.sin(t * 0.38) * 146, 550, 1],
    [330 + Math.sin(t * 0.22) * 193, -54, 2],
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
  private mapImage?: HTMLImageElement
  async prepare(i: number) {
    const [img, illumination] = await Promise.all([landscape(i), loadLight('town' + i)])
    this.mapImage = illumination
    if (i !== this.index) cache.delete(this.index)
    this.index = i
    this.atlas = img
    maps[i].posts.forEach(([x, y], j) => Object.assign(stops[j], { x, y }))
    stops[5].name = towns[i].goods
    this.bake()
  }
  private lit = false
  private bake() {
    if (!this.atlas) return
    const i = this.index,
      img = this.atlas
    this.lit = !!quality
    const [l, t, right, bottom] = this.bounds
    const w = (this.ground.width = right - l),
      h = (this.ground.height = bottom - t)
    const c = this.ground.getContext('2d')!
    c.drawImage(img, 0, 0, w, h, 0, 0, w, h)
    if (this.lit && this.mapImage) {
      for (const [x, y, a, b, w, h, u, v] of maps[i].sprites)
        c.drawImage(img, u, v, w, h, x + a - l, y + b - t, w, h)
      dressTown(c, maps[i], this.mapImage)
      return
    }
    for (const [x, y, a, b, w, h, u, v] of maps[i].sprites) {
      c.fillStyle = '#04081780'
      c.beginPath()
      c.ellipse(x - l + 2, y - t - 1, w * 0.48, Math.min(12, w * 0.17), 0, 0, Math.PI * 2)
      c.fill()
      c.drawImage(img, u, v, w, h, x + a - l, y + b - t, w, h)
    }
  }
  get bounds() {
    return maps[this.index].bounds
  }
  draw(
    c: CanvasRenderingContext2D,
    t: number,
    x: number,
    y: number,
    left: number,
    top: number,
    w: number,
    h: number,
  ) {
    if (this.lit !== !!quality) this.bake()
    const visible = (u: number, v: number) =>
      u > left - 52 && u < left + w + 52 && v > top - 52 && v < top + h + 52
    const i = this.index,
      z = maps[i]
    c.drawImage(this.ground, left - this.bounds[0], top - this.bounds[1], w, h, left, top, w, h)
    this.near = nearestStop(x, y)
    c.save()
    for (const [u, v] of z.flow) {
      if (!visible(u, v) || z.crossings.some((a) => Math.abs(v - a) < 21)) continue
      c.fillStyle = i === 2 ? '#ffda6d99' : '#7dd4dd77'
      c.fillRect(
        u + Math.round(Math.sin(v * 54) * 17),
        v + Math.floor((t * 13 + v * 7) % 5),
        v % 4 ? 4 : 8,
        1,
      )
    }
    for (const [u, v] of z.smoke) {
      if (!visible(u, v)) continue
      for (let j = 0; j < 5; j++) {
        const f = (j * 0.2 + t * 0.48) % 1
        c.fillStyle = 'rgba(169,161,167,' + 0.24 * (1 - f) + ')'
        const b = 2 + Math.floor(f * 7)
        c.fillRect(u - b + Math.round(Math.sin(f * 6) * 3 + f * 10), v - 3 - Math.floor(f * 38), b * 2, b)
      }
    }
    for (const [u, v] of z.fires) {
      if (!visible(u, v)) continue
      glow(c, u, v, 30, '#ff6614', 0.56 + Math.sin(t * 11) * 0.16)
      for (let j = -4; j <= 4; j += 2) {
        const h = 4 + Math.floor(3 * Math.sin(j + Math.floor(t * 12)))
        c.fillStyle = '#ffab29'
        c.fillRect(u + j, v - h, 2, h)
        c.fillStyle = '#fff598'
        c.fillRect(u + j, v - h / 2, 1, h / 2)
      }
    }
    for (const [u, v] of z.lights)
      if (visible(u, v)) glow(c, u, v, 23, '#ff9236', 0.48 + 0.09 * Math.sin(t * 5 + u))
    const portal = stops[4]
    if (visible(portal.x, portal.y - 35)) {
      c.save()
      c.translate(portal.x - 312, portal.y - 136)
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
      c.restore()
    }
    if (i)
      for (let j = 0; j < 100; j++) {
        const a = ((j * 137 + t * (i === 1 ? 8 : 3)) % 1280) - 296,
          b = ((j * 181 + t * (i === 2 ? -17 : 6) + 54000) % 896) - 192
        c.fillStyle = ['', '#a4bf6599', '#ff983a99', '#a8deff99'][i]
        c.fillRect(Math.round(a + Math.sin(t + j) * 5), Math.round(b), i === 1 ? 3 : 1, 2)
      }
    for (const j of [7, 8]) {
      const { x: u, y: v } = stops[j]
      if (visible(u, v)) drawStall(c, t, i, j === 8, u, v, this.near === j)
    }
    const folk = [
      [0, -21, 3, 0],
      [5, 0, 4, 1],
      [6, 11, 3, 2],
      [1, 18, 2, 3],
    ].map(([j, dx, dy, k]) => [stops[j].x + dx, stops[j].y + dy, k])
    const next = walkers(t + 0.03)
    for (const [j, [u, v, k]] of [...folk, ...walkers(t)].entries()) {
      if (!visible(u, v)) continue
      const walk = j >= folk.length
      const frame = walk ? 6 + (Math.floor(t * 8) % 6) : Math.floor(t * 4 + u) % 6
      c.fillStyle = '#0606169a'
      c.beginPath()
      c.ellipse(u, v, 10, 4, 0, 0, Math.PI * 2)
      c.fill()
      c.save()
      c.translate(Math.round(u), v)
      if (walk && next[j - folk.length][0] < u) c.scale(-1, 1)
      c.imageSmoothingEnabled = false
      c.drawImage(resident, frame * 48, (6 * i + k) * 56, 48, 56, -24, -44, 48, 56)
      c.restore()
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
