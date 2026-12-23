import { bases, baseIndex, type Item } from './items'

const atlas = new Image()
atlas.src = './wardrobe.png?v=4'
let tracks: Record<string, number[]>
export const wardrobeReady = Promise.all([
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
  const a = tracks[track]
  ctx.drawImage(
    atlas,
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
export function dressed(sector: number, pose: number, step: number, gear?: (Item | null)[], role = identity) {
  const index = ((sector + 2) * 48 + pose * 6 + step) * 6
  const weapon = variant(gear, 0),
    head = variant(gear, 1),
    armor = variant(gear, 2),
    hands = variant(gear, 3),
    boots = variant(gear, 4)
  const key = [role, index, weapon, head, armor, hands, boots].join('/')
  if (last === key) return frame
  ctx.clearRect(0, 0, 96, 96)
  // Rear attacks pass behind the helm and cloak. Mirror only the finished frame.
  const rear = sector < 0
  const wield = () => {
    paint('weapon' + weapon, index)
    paint('grip' + weapon + hands, index)
  }
  if (!rear) paint('cape' + armor, index)
  if (rear) wield()
  paint('boots' + boots, index)
  const torso = role === 0 ? 'heavy' : role === 1 || role === 2 ? 'light' : 'body'
  paint(torso + armor, index)
  paint('free' + hands, index)
  if (rear) paint('cape' + armor, index)
  paint('head' + head, index)
  if (role >= 0) paint('origin' + role, index)
  if (!rear) wield()
  last = key
  return frame
}
