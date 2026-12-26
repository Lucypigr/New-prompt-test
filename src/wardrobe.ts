import { artId, bases, baseIndex, type Item } from './items'

import { suits, Collection } from './silk'
export let collection: Collection
export function loadLooks(slot: number) {
  try {
    collection = new Collection(localStorage, slot)
  } catch {}
}
export function sparkle(c: CanvasRenderingContext2D, id: number, t: number) {
  const count = (collection?.intensity ?? 0) * 5
  if (!count || id < 0) return
  c.save()
  const alpha = c.globalAlpha
  c.fillStyle = c.strokeStyle = suits[id].hue
  for (let j = 0; j < count; j++) {
    const phase = (t * 0.62 + j * 0.377) % 1
    const sign = j % 2 ? 1 : -1
    const x = Math.round(sign * (16 + 10 * Math.sin(j * 1.73 + phase * 3) ** 2)),
      y = -Math.round(phase * 42)
    c.globalAlpha = alpha * 0.78 * Math.sin(phase * Math.PI)
    switch (id) {
      case 0:
        c.fillRect(x, y, 1, 4)
        c.fillRect(x - 1, y + 1, 3, 1)
        break
      case 1:
        c.fillRect(x, y, 3, 2)
        c.fillRect(x + 1, y - 2, 1, 2)
        break
      case 2:
        c.fillRect(x, y, 2, 3)
        c.fillRect(x + sign, y + 3, 1, 3)
        break
      case 3:
        c.fillRect(x + Math.round(4 * Math.cos(phase * 9)), y, 2, 2)
        break
      case 4:
        c.fillRect(x, -42 - y, 1, 5)
        c.fillRect(x - 1, -40 - y, 3, 1)
        break
      case 5:
        c.strokeRect(x + 0.5, y + 0.5, 2, 2)
        break
      case 6:
        c.fillRect(x, y, 3, 1)
        c.fillRect(x + 2, y - 2, 1, 5)
        break
      case 7:
        c.fillRect(x, y, 1, 3)
        c.fillStyle = '#ffdf8a'
        c.fillRect(x + sign, y - 2, 1, 2)
        c.fillStyle = suits[id].hue
    }
  }
  c.restore()
}
// Only request the extra tracks on first wear. Use the matching base until decoded.
let oathAtlas: HTMLImageElement | undefined
let oathTracks: Record<string, number[]> | undefined
function requestOaths() {
  if (oathAtlas) return
  oathAtlas = new Image()
  oathAtlas.src = './oathwear.png'
  Promise.all([fetch('./oathwear.json').then((r) => r.json()), oathAtlas.decode()])
    .then(([data]) => {
      oathTracks = data
      last = ''
    })
    .catch(() => {
      console.warn('傳奇圖層未載入，保留底材')
    })
}
const inlay = new Image()
inlay.src = './inlay.png'
let trim: Record<string, number[]>
const silk = new Image()
silk.src = './silk.png?v=3'
const atlas = new Image()
atlas.src = './wardrobe.png?v=4'
let layers: Record<string, number[]>
const linen = new Image()
linen.src = './travellers.webp'
let clothes: Record<string, number[]>
let tracks: Record<string, number[]>
export const wardrobeReady = Promise.all([
  linen.decode(),
  fetch('./travellers.json')
    .then((r) => r.json())
    .then((data) => {
      clothes = data
    }),
  inlay.decode(),
  fetch('./inlay.json')
    .then((r) => r.json())
    .then((data) => {
      trim = data
    }),
  silk.decode(),
  fetch('./silk.json?v=3')
    .then((r) => r.json())
    .then((v) => {
      layers = v
    }),
  atlas.decode(),
  fetch('./wardrobe.json?v=4')
    .then((r) => r.json())
    .then((data) => {
      tracks = data
    }),
])

// Cache just the currently visible pose, including its alpha mask for hit flashes.
const frame = document.createElement('canvas')
frame.width = frame.height = 96
frame.dataset.actor = 'hero'
const ctx = frame.getContext('2d')!
ctx.imageSmoothingEnabled = false
// Six integers per crop: atlas x/y, width/height, destination x/y.
let last = ''
function paint(track: string, index: number) {
  const custom = track.startsWith('i') && +track.slice(1) >= 1024
  const a = custom
    ? oathTracks!['i' + (+track.slice(1) - 1024)]
    : (clothes[track] ?? tracks[track] ?? layers[track] ?? trim[track])
  ctx.drawImage(
    custom ? oathAtlas! : clothes[track] ? linen : tracks[track] ? atlas : layers[track] ? silk : inlay,
    a[index],
    a[index + 1],
    a[index + 2],
    a[index + 3],
    a[index + 4],
    a[index + 5],
    a[index + 2],
    a[index + 3],
  )
}
function variant(gear: (Item | null)[] | undefined, i: number) {
  if (!gear) return i < 3 ? 1 : 0
  const item = gear[i]
  // Legacy items share the first base, as in the inventory icon mapping.
  const id = item ? (bases[i]?.[baseIndex(item)]?.model ?? baseIndex(item) + 1) : 0
  return tracks[['weapon', 'head', 'body', 'free', 'boots'][i] + id] ? id : 1
}
export let identity = -1
export function identify(n: number) {
  identity = n
}
export function dressed(
  sector: number,
  pose: number,
  step: number,
  gear?: (Item | null)[],
  role = identity,
  look = role === identity ? (collection?.worn ?? -1) : -1,
) {
  const index = ((sector + 2) * 48 + pose * 6 + step) * 6
  const weapon = variant(gear, 0),
    head = variant(gear, 1),
    armor = variant(gear, 2),
    hands = variant(gear, 3),
    boots = variant(gear, 4)
  const pieces =
    gear?.slice(0, 5).map((it) => {
      if (!it?.code) return -1
      const piece = artId(it) - 256
      if (piece >= 1024 && !oathTracks) {
        requestOaths()
        return bases[it.slot][baseIndex(it)].art! - 256
      }
      return piece
    }) ?? []
  function over(slot: number) {
    if (!(pieces[slot] >= 0)) return false
    paint('i' + pieces[slot], index)
    return true
  }
  const template = Math.max(0, role)
  const traveller = look < 0 && !!gear
  const cloth = traveller && (!gear[2] || gear[2]?.starter || gear[2].base === '守夜鎖甲')
  const hair = traveller && (!gear[1] || gear[1]?.starter || gear[1].base === '守夜鐵盔')
  const key = [!!cloth, !!hair, pieces.join(','), look, role, index, weapon, head, armor, hands, boots].join(
    '/',
  )
  if (last === key) return frame
  ctx.clearRect(0, 0, 96, 96)
  // Rear attacks pass behind the helm and cloak. Mirror only the finished frame.
  const rear = sector < 0
  const wield = () => {
    if (!over(0)) paint('weapon' + weapon, index)
    const custom = pieces[3] >= 1024
    const gauntlet = custom ? oathTracks!['hand' + (pieces[3] - 1024)] : trim['hand' + pieces[3]]
    if (gauntlet && pose !== 6) {
      const anchor = tracks['grip' + weapon + '0']
      const x = anchor[index + 4] + Math.floor(anchor[index + 2] / 2)
      const y = anchor[index + 5] + Math.floor(anchor[index + 3] / 2)
      ctx.drawImage(
        custom ? oathAtlas! : inlay,
        gauntlet[0],
        gauntlet[1],
        gauntlet[2],
        gauntlet[3],
        x + gauntlet[4] - 48,
        y + gauntlet[5] - 62,
        gauntlet[2],
        gauntlet[3],
      )
    } else paint('grip' + weapon + hands, index)
  }
  if (look >= 0) paint('train' + look, index)
  if (!cloth && look < 0 && !rear) paint('cape' + armor, index)
  if (rear) wield()
  if (cloth && !boots) paint('legs0', index)
  else if (!over(4)) paint('boots' + boots, index)
  const torso = role === 0 ? 'heavy' : role === 1 || role === 2 ? 'light' : 'body'
  if (cloth) paint((armor ? 'coat' : 'shirt') + template, index)
  else {
    paint(torso + armor, index)
    over(2)
  }
  if (cloth && !hands) paint('arm0', index)
  else {
    paint('free' + hands, index)
    over(3)
  }
  if (!cloth && look < 0 && rear) paint('cape' + armor, index)
  if (hair) paint((head ? 'band' : 'hair') + template, index)
  else {
    paint('head' + head, index)
    over(1)
  }
  if (look >= 0) paint('crest' + look, index)
  if (role >= 0 && !cloth && !hair) paint('origin' + role, index)
  if (!rear) wield()
  frame.dataset.pose = key
  last = key
  return frame
}
