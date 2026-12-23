// Baked once per visit. The seal in the chapel centre is reserved for gameplay.
let layer: HTMLCanvasElement | undefined
let last = ''
export function decorate(c: CanvasRenderingContext2D, id: number, depth: number) {
  const key = id + '/' + depth
  if (!layer || key !== last) {
    layer = paint(id, depth)
    last = key
  }
  c.drawImage(layer, 0, 0)
}

function paint(id: number, depth: number) {
  let seed = 1237 + id * 4771 + depth * 199
  const rand = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
  const r = (a: number, b: number) => a + Math.floor(rand() * (b - a + 1))
  const pick = (a: string[]) => a[r(0, a.length - 1)]
  const out = document.createElement('canvas')
  out.width = 624
  out.height = 416
  const g = out.getContext('2d')!
  function dot(x: number, y: number, col: string, w = 1, h = 1) {
    g.fillStyle = '#' + col
    g.fillRect(Math.round(x), Math.round(y), w, h)
  }
  function stroke(x: number, y: number, u: number, v: number, col: string) {
    const len = Math.max(1, Math.abs(u - x), Math.abs(v - y))
    for (let i = 0; i <= len; i++) dot(x + (i / len) * (u - x), y + (i / len) * (v - y), col)
  }
  const soot = '080c1e',
    rust = '7b5238',
    bronze = '926844',
    bone = 'ab9978',
    ivory = 'dac69d'
  function rug(x: number, y: number, len: number, half: number, side = false) {
    g.save()
    g.translate(x, y)
    if (side) g.rotate(-Math.PI / 2)
    const fade = id === 8 || id === -1 ? 0.5 : 2
    dot(-half - 1, 2, '04071844', half * 2 + 3, len + 1)
    const threads = ['511633', '681830', '721b32', '64182f', '541630']
    // Render the cloth on its own so wear reveals the floor, not the frame.
    const holes = Array.from({ length: Math.ceil((len / 24) * fade) }, () => [
      r(-half + 2, half - 2),
      r(3, len - 3),
      r(1, 5),
    ])
    const fringe = Array.from({ length: half * 2 + 1 }, () => [r(0, 3), r(0, 3)])
    for (let v = -3; v <= len + 3; v++) {
      for (let u = -half; u <= half; u++) {
        const edge = half - Math.abs(u),
          [top, bot] = fringe[u + half]
        if (v < 0 || v > len) {
          if (v < -top || v > len + bot || u % 4 === 0) continue
          dot(u, v, pick(['54233a', rust, '33192a']))
          continue
        }
        if (
          (edge < 1 && rand() < 0.14 * fade) ||
          holes.some(([a, b, size]) => Math.abs(u - a) + Math.abs(v - b) * 0.62 < size + rand() * 0.8)
        )
          continue
        let colour = pick(threads)
        const phase = v % 14,
          border = Math.abs(phase - 7)
        const center = Math.abs(u),
          distance = Math.abs((v % 32) - 16)
        if (edge === 0 || edge === 6 || v === 0 || v === len) colour = '28142c'
        else if (edge === 1 || edge === 5 || v === 1 || v === len - 1) colour = pick([bronze, rust, '593037'])
        else if (edge <= 4) colour = border === Math.abs(edge - 3) + 1 || phase === 0 ? bronze : '321932'
        else if (center + distance === 12 || Math.abs(distance - center) === 13) colour = '913645'
        else if (
          center + distance * 0.5 === 6 ||
          (center === 0 && distance < 11) ||
          (distance === 0 && center < 8)
        )
          colour = 'a06143'
        else if (center + distance < 3) colour = '471531'
        if (rand() < 0.022 * fade) colour = '311329'
        dot(u, v, colour)
      }
    }
    g.restore()
  }
  function moss(x: number, y: number, n: number) {
    for (let i = 0; i < n; i++) {
      const a = x + r(-20, 20),
        b = y + r(-7, 7)
      dot(a - 1, b, '0e2027cb', r(3, 7), r(2, 4))
      for (let j = 0; j < 5; j++) {
        const u = a + r(-2, 3),
          v = b + r(-1, 1)
        dot(u, v, pick(['233b2e', '2e4130', '425229', '18312e']), r(2, 4), 2)
        if (rand() < 0.45) dot(u, v - 1, pick(['768338', 'a69c45', '466437']), r(1, 2))
      }
    }
  }
  function water(x: number, y: number) {
    for (let j = 0; j < 68; j++) {
      const u = x + r(-18, 18),
        v = y + r(-4, 27),
        width = r(2, 11)
      dot(u, v, '0c454b79', width, r(1, 3))
      if (rand() < 0.22) dot(u + 1, v, pick(['6ec2c593', '1b719b99', '1198aeaa']), r(1, 7))
    }
  }
  function grate(x: number, y: number) {
    dot(x - 15, y - 8, '52556a', 31, 19)
    dot(x - 15, y - 9, soot, 31, 18)
    dot(x - 14, y - 8, '4e4551', 29, 16)
    dot(x - 12, y - 6, '080f22', 25, 12)
    for (let u = -11; u < 12; u += 4) {
      dot(x + u, y - 6, '463c48', 2, 12)
      dot(x + u, y - 5, '736062', 1, 10)
      dot(x + u, y - 3, '312c40', 2, 1)
    }
    dot(x - 12, y - 1, '322e41', 25, 2)
    dot(x - 12, y - 1, '696476', 25)
    dot(x - 13, y + 6, '917561', 27)
    for (const j of [-1, 1])
      for (const k of [-1, 1]) {
        dot(x + j * 13 - 1, y + k * 7, soot, 2, 2)
        dot(x + j * 13 - 1, y + k * 7, bronze)
      }
    moss(x + 5, y + 8, 3)
  }
  function remains(x: number, y: number, n: number) {
    for (let i = 0; i < n; i++) {
      const u = x + r(-15, 15),
        v = y + r(-7, 8),
        z = r(3, 9),
        s = r(-4, 5)
      stroke(u, v + 1, u + z, v + s + 1, soot)
      stroke(u, v, u + z, v + s, pick([bone, '7e7061', '72695b']))
      dot(u - 1, v - 1, bone, 2, 2)
      dot(u + z, v + s, bone, 1, 2)
    }
    dot(x - 4, y - 3, soot, 9, 6)
    dot(x - 3, y - 5, soot, 7, 9)
    dot(x - 3, y - 3, '746761', 7, 5)
    dot(x - 2, y - 4, bone, 5, 6)
    dot(x - 2, y - 4, ivory, 4)
    dot(x - 3, y - 3, bone, 6, 2)
    dot(x - 2, y - 1, soot, 2, 2)
    dot(x + 1, y - 1, soot, 2, 2)
    dot(x - 2, y + 2, bone, 5)
    dot(x - 1, y + 2, '64514b')
    dot(x + 1, y + 2, '64514b')
    dot(x, y + 1, soot)
  }
  function candles(x: number, y: number) {
    for (let i = 0; i < 5; i++) {
      const u = x + r(-6, 6),
        v = y + r(-3, 3),
        h = r(3, 7)
      dot(u - 2, v, soot, 6, 2)
      dot(u, v - h, bone, 3, h + 1)
      dot(u, v - h, ivory, 1, h)
      dot(u + 1, v - h - 2, 'ff7027', 2, 3)
      dot(u + 1, v - h - 3, 'ffe69d', 1, 3)
    }
    const glow = g.createRadialGradient(x, y - 6, 0, x, y - 6, 21)
    glow.addColorStop(0, '#ff9e4355')
    glow.addColorStop(1, '#ff682300')
    g.save()
    g.globalCompositeOperation = 'lighter'
    g.fillStyle = glow
    g.fillRect(x - 21, y - 27, 42, 42)
    g.restore()
  }
  function pages(x: number, y: number) {
    for (let j = 0; j < 5; j++) {
      g.save()
      g.translate(x + r(-16, 16), y + r(-7, 7))
      g.rotate((r(-6, 6) * Math.PI) / 30)
      const u = -4,
        v = -3
      dot(u - 1, v, '0f1023ac', 10, 9)
      dot(u, v - 1, '8e745d', 8, 9)
      dot(u, v - 1, 'b79c72', 7, 7)
      for (let i = 0; i < 3; i++) dot(u + 1, v + i * 2, '695551', r(2, 5))
      g.restore()
    }
  }
  for (let n = 0; n < 10; n++) moss(r(91, 530), n % 2 ? 108 : 299, r(2, 5))
  switch (id) {
    case -1:
      rug(312, 254, 57, 21)
      candles(269, 151)
      candles(353, 151)
      candles(196, 199)
      candles(429, 199)
      pages(441, 168)
      break
    case 0:
      rug(82, 194, 83, 17, true)
      rug(452, 194, 88, 17, true)
      remains(132, 236, 3)
      candles(480, 168)
      break
    case 1:
      for (const x of [115, 506]) {
        remains(x, 153, 9)
        remains(x + 11, 249, 6)
        candles(x + 20, 251)
        grate(x, 210)
      }
      break
    case 2:
    case 4:
      for (const x of [102, 193, 427, 513]) {
        water(x, 100)
        grate(x, 124)
        moss(x, 112, 16)
        moss(x + 9, 287, 9)
        if (id === 4) {
          water(x, 265)
          grate(x, 292)
        }
      }
      if (id === 2) {
        rug(312, 98, 40, 19)
        rug(312, 258, 54, 19)
      }
      break
    case 3:
      rug(120, 108, 175, 17)
      rug(506, 133, 151, 17)
      pages(205, 235)
      remains(409, 172, 3)
      candles(463, 236)
      break
    case 5:
      for (let i = 0; i < 10; i++) {
        const x = r(98, 230) + (i % 2) * 281
        remains(x, i < 5 ? r(115, 161) : r(232, 285), r(4, 9))
      }
      grate(124, 177)
      grate(503, 217)
      break
    case 6:
      for (const x of [119, 420]) {
        for (const y of [146, 245]) {
          pages(x, y)
          pages(x + 42, y + 12)
          candles(x + 22, y)
        }
      }
      rug(311, 258, 49, 21)
      break
    case 7:
      rug(100, 195, 152, 19, true)
      rug(375, 195, 147, 19, true)
      for (const x of [150, 224, 390, 466]) {
        candles(x, 160)
        candles(x, 239)
      }
      break
    case 8:
      rug(312, 97, 43, 25)
      rug(312, 251, 60, 25)
      for (const x of [145, 479]) {
        rug(x, 112, 178, 15)
        for (const y of [145, 197, 261]) candles(x + (x < 312 ? 27 : -27), y)
        remains(x, 276, 7)
      }
  }
  // Pixel ornaments are baked into the room cache. Preserve the passages and centre seal.
  if (id >= 0 && depth % 4 === 2) {
    for (const side of [-1, 1]) {
      for (const y of [128, 266]) {
        for (let j = 0; j < 39; j++) {
          const x = 312 + side * r(130, 249),
            v = y + r(-22, 22)
          g.fillStyle = '#03292762'
          g.beginPath()
          g.ellipse(x, v, r(10, 25), r(4, 11), 0, 0, Math.PI * 2)
          g.fill()
          dot(x, v, pick(['3f9e9367', '6cd6ad52', '1978786b']), r(2, 10))
          if (j % 3 === 0) {
            dot(x - 2, v - 1, '08232a', 7, 4)
            dot(x - 1, v - 2, '377958', 5, 4)
            dot(x, v - 2, '8dc36e', 3)
            dot(x + 2, v, '0e4840', 2)
            if (j % 2 === 0) {
              dot(x, v - 4, 'ffa9bc', 2, 3)
              dot(x - 1, v - 3, 'fff7bc', 4)
            }
          }
        }
      }
      for (let i = 0; i < 21; i++) {
        const start = 312 + side * r(53, 258),
          len = r(17, 74)
        let x = start
        for (let y = 12; y < len + 24; y++) {
          x += r(-1, 1)
          dot(x, y, '092336', 3)
          dot(x, y, '437448')
          if (y % 5 === 0) {
            const d = r(0, 1) ? 1 : -1
            stroke(x, y, x + d * 4, y + 3, '1d543f')
            dot(x + d * 3 - 1, y + 1, '539555', 3, 3)
            dot(x + d * 3, y + 1, '9fcc72', 2)
          }
        }
      }
    }
  }
  if (id >= 0 && depth % 4 === 3) {
    for (const x of [106, 212, 412, 518]) {
      for (const y of [97, 292]) {
        dot(x - 16, y - 2, '131020', 32, 23)
        dot(x - 15, y - 1, '956142', 30, 20)
        for (let v = 0; v < 17; v++)
          for (let u = -14; u <= 13; u++) dot(x + u, y + v, pick(['d14012', 'ff7922', 'ffbf4c', '9a250b']))
        for (let i = -13; i < 14; i += 5) {
          dot(x + i, y - 1, '1d1220', 3, 20)
          dot(x + i, y, '824736', 1, 17)
        }
        for (const k of [0, 8, 16]) dot(x - 15, y + k, '291f2c', 30, 2)
      }
      let y = 0
      const n = r(6, 13)
      for (let j = 0; j < n; j++) {
        dot(x - 3, y, '140f1e', 7, 8)
        dot(x - 2, y + 1, 'ab7656', 5, 6)
        dot(x - 1, y + 2, '261729', 3, 4)
        dot(x, y + 4, 'cb9564', 1, 6)
        y += 8
      }
      for (let j = 0; j < 3; j++) {
        let u = x,
          v = j ? 291 : 117
        for (let i = 0; i < 36; i++) {
          const dx = r(-2, 2)
          u += dx
          v += j ? -1 : 1
          dot(u - 2, v, '451624b8', 5)
          dot(u - 1, v, i < 14 ? 'ff8233' : 'd13c1e', 2)
          if (i % 4 === 0) dot(u, v, 'ffdda2')
        }
      }
    }
  }
  if (id >= 0 && depth % 4 === 0) {
    for (const x of [144, 480]) {
      for (let i = 0; i < 5; i++) {
        let u = x + r(-75, 75),
          v = r(89, 301)
        for (let j = 0; j < 4; j++) {
          const a = x + r(-75, 75),
            b = r(85, 307)
          stroke(u, v, a, b, 'bf91ff42')
          u = a
          v = b
          dot(u - 2, v, 'e6c2ff', 5)
          dot(u, v - 2, 'b878ff', 1, 5)
          dot(u, v, 'fff9eb')
        }
      }
    }
    for (const radius of [68, 73, 96, 105, 109]) {
      for (let j = 0; j < 950; j++) {
        const a = (j * Math.PI) / 475
        dot(312 + Math.cos(a) * radius * 1.32, 194 + Math.sin(a) * radius * 0.89, j % 3 ? 'c0a7ee88' : 'f7ca84a1')
        if (j % 19 === 0 && radius === 105)
          stroke(
            312 + Math.cos(a) * 126,
            194 + Math.sin(a) * 85,
            312 + Math.cos(a) * 138,
            194 + Math.sin(a) * 93,
            'e8b56eac',
          )
      }
    }
  }
  return out
}
