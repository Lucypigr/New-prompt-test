import { accept, remember, scripts, side, reported, retry, response, keepers } from './tale'
import { logbook } from './logbook'
import { Rite } from './rites'
import { encounter, names as riteNames, thresholds } from './portents'
import { forecast, inks, title as chartTitle, type Chart } from './charts'
import { emblems } from './art'
import { burst, clearEchoes, echoes } from './echoes'
import { road, destination, expedition, progress, remaining, nextExit, type Stage } from './campaign'
import { roadMap } from './roadMap'
import { trading } from './trading'
import { stronghold } from './stronghold'
import { land, province, navigation } from './frontier'
import {
  syncLightUI,
  choice,
  selectLight,
  levels,
  adaptLight,
  illuminate,
  lightEnd,
  castShadow,
} from './radiance'
import { rootLink } from './zenith'
import { formation, pressure } from './encounters'
import { workshop } from './workbench'
import { Village, towns, stops as stations, nearestStop, canWalk, folkReady } from './village'
import { autoOf, bloodCost, threshold } from './combat'
import { gate, holy } from './dawn'
import { potionHUD } from './phials'
import { readyStage, loadLand, foe, scatter } from './riftArt'
import { rng, regions, configure, rates, traps, bonusLoot, drawBoons, common, native } from './rifts'
import { panel } from './riftUI'
import { atlas as openAtlas } from './atlas'
import { spoils } from './deep'
import { seals, rollSeal } from './forge'
import { upgradeOtherSlots } from './inventory'
import { salon } from './salon'
import { collection, loadLooks, dressed, identify } from './wardrobe'
import { ranged, attackInfo } from './weapons'
import { market } from './dealer'
import { drawTraining, counter, omens } from './hall'
import { activeIds, gemIds } from './codex'
import { sky, badge } from './astral'
import { trophies } from './regalia'
import { artId, gem, generate } from './items'
import { Display } from './display'
import { realm, pattern, waves } from './realms'
import './main.css'
import { actor, actorReady } from './actors'
import { sound, unlock, mute } from './audio'
import { nextHand, Combat, skills, cost, compatible } from './combat'
import { Gear } from './gear'
import { sheet, cells, position, effect, img as artwork } from './art'
import { loadout } from './loadout'
import './loadout.css'
import { layouts, viewport } from './layout'
import './portrait.css'
import {
  cx,
  cy,
  dirs,
  doors,
  dungeon,
  walk,
  rarity,
  scenery,
  prop,
  glow,
  label,
  shadow,
  ready,
  titles,
  type Room,
} from './world'
const $ = (id: string) => document.getElementById(id)!
const canvas = $('view') as HTMLCanvasElement,
  c = canvas.getContext('2d', { alpha: false })!
const map = ($('map') as HTMLCanvasElement).getContext('2d')!
let chart: Chart | undefined
let voyage: ReturnType<typeof forecast> | undefined
const tide = (i: number) => !!chart?.mods.includes(i)
const talent = (i: number) => !!chart && gear.atlas.nodes.includes(i)
let region = -1,
  furnaceRoll = rng(3),
  oathRoll = rng(2),
  astralRoll = rng(1),
  seed = 0,
  ranks: number[] = [],
  ticket: ReturnType<typeof gear.expedition>,
  paid = false
const village = new Village()
const gear = new Gear(dressed, actor)
identify(gear.origin)
loadLooks(gear.slot)
let silkNotice = ''
let depth = gear.depth,
  rooms: Room[] = [],
  room: Room,
  camp = true,
  paused = false,
  muted = false
let cameraX = 0,
  cameraY = 0,
  clock = 0,
  notice = 0,
  dead = 0,
  kills = 0,
  wave = 0,
  wait = 0,
  won = false,
  runTime = 0
let hazardWait = 0,
  round = 0,
  trialLeft = 0,
  hunt = 0
const marks: ReturnType<typeof pattern> = []
let rite: Rite | undefined
let stage: Stage | undefined
let selected = -1
const zone = () => stage ?? (region < 0 ? realm(depth) : regions[region])
const terrain = () => stage?.family ?? region
function waveCount() {
  if (tide(6) && !room.trial && (room.id === 0 || room.id === 7)) return 2
  if (stage && !room.trial && hunt !== -1 && room.id !== 8) {
    if (room.beacon) return stage.task === 'watch' ? 3 : 2
    if (stage.index > 0)
      return room.id === 0 || room.id === 5
        ? 1
        : 1 + Number(room.group % 3 === 0 || (depth >= 3 && risks[room.id] === 1))
  }
  return room.trial || hunt === -1 ? 1 : region >= 0 ? (room.id === 3 ? 2 : 1) : waves(depth, room.id)
}
let omenPhase = 0
function danger(dt: number) {
  if (
    (region < 0 && depth % 4 === 1 && (!stage || stage.index === 0 || stage.final)) ||
    room.cleared ||
    !combat.enemies.length
  ) {
    marks.length = 0
    return
  }
  const king = room.id === 8 && land(terrain()) ? combat.enemies.find((e) => e.kind === 6) : undefined
  if (king && king.phase > omenPhase) {
    omenPhase = king.phase
    // Lock the local hazard to each phase, without overlapping a previous wave.
    if (!marks.length) hazardWait = 0
  }
  if ((hazardWait -= dt) <= 0) {
    const h = hero()
    hazardWait = Math.max(3.7, 6 - depth * 0.45) * (voyage?.interval ?? 1)
    marks.push(
      ...(region < 0 && (!stage || stage.final)
        ? pattern(depth, h.x, h.y, round++)
        : traps(
            tide(8) && round % 2 ? (region + 1) % regions.length : terrain(),
            h.x,
            h.y,
            round++,
            combat.enemies.find((e) => e.kind === 6)?.phase ?? 0,
          )
      ).filter((m) => walk(room, m.x, m.y, 2, true)),
    )
    if (chart?.legend === 0 && walk(room, 624 - h.x, 388 - h.y, 2, true)) {
      marks.push({ x: 624 - h.x, y: 388 - h.y, left: 1.3, duration: 1.3, delay: 0.3 })
    }
    sound('warning')
  }
  for (let i = marks.length - 1; i >= 0; i--) {
    const m = marks[i]
    if ((m.delay -= dt) > 0) continue
    if ((m.left -= dt) <= 0) {
      combat.hazard(m.x, m.y, depth)
      marks.splice(i, 1)
    }
  }
}
function drawDanger() {
  for (const m of marks) {
    if (m.delay > 0) continue
    c.save()
    c.translate(m.x, m.y)
    c.rotate(clock * 1.4)
    c.strokeStyle = '#ff6650'
    c.fillStyle = '#ff292932'
    c.beginPath()
    c.arc(0, 0, 35, 0, Math.PI * 2)
    c.fill()
    if (region >= 0 || stage) {
      c.lineWidth = 3
      c.strokeStyle = '#23091b'
      c.stroke()
      c.lineWidth = 1
      c.strokeStyle = '#fff1a9'
    }
    c.stroke()
    c.strokeStyle = zone().hue
    c.beginPath()
    c.arc(0, 0, 35 * (1 - m.left / m.duration), 0, Math.PI * 2)
    c.stroke()
    for (let j = 0; j < 6; j++) {
      c.rotate(Math.PI / 3)
      c.beginPath()
      c.moveTo(-4, 39)
      c.lineTo(0, 29)
      c.lineTo(4, 39)
      c.stroke()
    }
    c.restore()
  }
}
let stickX = 0,
  stickY = 0,
  mouseX = 0,
  mouseY = 0,
  mouse = false,
  dash = false,
  queued = -2,
  buffer = 0
const held = new Map<string, number>(),
  keys = new Set<string>()
const combat = new Combat(
  (x, y, r) => {
    if (camp && !training) return canWalk(village.index, x, y, r)
    return walk(room, x, y, r, !room.cleared)
  },
  killed,
  sound,
)
const hero = () => combat.hero
const { sip, updatePotions, showCharge } = potionHUD(
  gear,
  combat,
  () => camp,
  () => !!(paused || config.active || dead || gear.opened || layout.settling),
  clear,
  say,
)
gear.vitals = hero
gear.meter = (id) => combat.meters.get(id)
const skillButtons = [...document.querySelectorAll<HTMLButtonElement>('.skill')]
const oathPage = new Image()

const crestSheet = new Image()
crestSheet.src = './marks.png'
const ancients = new Image()
// Decode additional legendary icon pages only on first drop. DOM thumbnails use the same URLs.
function onDrop(page: HTMLImageElement, file: string) {
  if (!page.src) page.src = file
  return page
}
const dawnPage = new Image()
const zenithPage = new Image()
zenithPage.src = './zenith.png'
const eclipsePage = new Image()
eclipsePage.src = './eclipse.png'
dawnPage.src = './dawn.png'
const atlas = new Image()
atlas.src = sheet
const cacheArt = new Image()
cacheArt.src = './treasury.png'
// External production CSS resolves relative URLs from assets/, not the game page.
document.documentElement.style.setProperty('--atlas', 'url("' + atlas.src + '")')
$('sword').querySelector('img')!.outerHTML = artwork(56)
$('dash').querySelector('img')!.outerHTML = artwork(57)
$('gems').querySelector('img')!.outerHTML = artwork(7)
$('bag').querySelector('img')!.outerHTML = artwork(24, null, true)
const config = loadout(gear, skillButtons, clear)
const orders = document.createElement('div')
orders.id = 'orders'
orders.innerHTML = '<button hidden>引爆</button><button hidden>插旗</button>'
$('ui').append(orders)
const [fireMine, placeFlag] = orders.querySelectorAll('button')
fireMine.onclick = () => combat.detonate()
placeFlag.onclick = () => combat.plant()

function show(id: string, b: boolean) {
  const el = $(id)
  if (el.hidden === b) el.hidden = !b
}
function setText(el: Element, value: string) {
  if (el.textContent !== value) el.textContent = value
}
function say(s: string) {
  $('toast').textContent = currencyNotice ? currencyNotice + '　·　' + s : s
  currencyNotice = ''
  notice = 2
}
function clear() {
  campTap = undefined
  dragAim = queuedAim = NaN
  pointers.clear()
  joystick = -1
  keys.clear()
  held.clear()
  dash = false
  queued = -2
  buffer = stickX = stickY = 0
  knob.style.transform = ''
  document.querySelectorAll('#commands .on').forEach((b) => b.classList.remove('on'))
}
function full(st = gear.stats) {
  combat.shield = st.shield
  combat.shieldWait = 0
  hero().hp = st.hp
  hero().mp = st.mp
}
function nearest(x: number, y: number) {
  return Math.hypot(x - hero().x, y - hero().y)
}
function heal(hp: number, mp: number) {
  hero().hp = Math.min(gear.stats.hp, hero().hp + hp)
  hero().mp = Math.min(gear.stats.mp, hero().mp + mp)
}
function dangerRanks() {
  return region >= 0 ? ranks.reduce((a, b) => a + b, 0) : 0
}
function killed(x: number, y: number, kind: number, elite: boolean) {
  if (rite?.fighting) {
    rite.kill()
    kills++
    burst(x, y, clock, elite ? 1 : 0)
    return
  }
  const boss = kind === 6,
    l = gear.level
  if (!camp && kind >= 0 && kind < 6 && !gear.souls.includes(kind)) {
    gear.souls.push(kind)
    gear.save()
    say('已收集靈體 · ' + ['刀魂', '炎弓', '引雷', '疾爪', '冷箭', '震槌'][kind])
  }
  if (!camp) burst(x, y, clock, boss ? 2 : elite ? 1 : 0)
  kills++
  if (!camp && !boss && Math.random() < (elite ? 0.34 : 0.024)) coin(elite)
  if (region >= 0 && (elite || boss)) {
    const reward = bonusLoot(region, ranks, boss, elite, Math.random)
    if (reward.gem !== undefined) room.items.push({ x: x + (x > cx ? -32 : 32), y, item: gem(reward.gem) })
    if (!boss && elite && voyage && Math.random() < voyage.gem)
      room.items.push({
        x,
        y,
        item: gem(regions[region].gems[Math.floor(Math.random() * regions[region].gems.length)]),
      })
    if (reward.bonus) drop(x, y + (y > cy ? -24 : 24), 1, true)
  }
  if (hunt > 0) {
    if (elite) {
      hunt = -1
      drop(x + 5, y, 1, true)
      say('懸賞達成 · 援軍撤退')
    } else if (--hunt === 0) say('援軍正趕往此地')
  }
  if (!camp && !training) {
    const up = gear.cultivate(boss ? 18 : elite ? 5 : 1)
    showCharge(gear.chargeKill(boss, elite))
    if (up) say('寶石升階 ×' + up)
    if (elite && !boss) {
      const loot = gear.harvest(depth, region, hard, ranks, false)
      if (loot) say(loot)
    }
  }
  if (!camp && !training)
    gear.gain((boss ? 20 : elite ? 5 : 1) * (talent(12) ? 1.15 : 1), depth, hard, dangerRanks())
  if (l !== gear.level) {
    say('靈魂升階　Lv. ' + gear.level + (gear.origin >= 0 ? ' · 天賦 ' + gear.remaining + ' 點' : ''))
    sound('level')
    heal(35, 30)
  }
  if (elite || boss || Math.random() < 0.064) drop(x, y, boss ? 2 : elite ? 1 : 0)
  if (!camp && !training) {
    bonusOath(x, y, boss ? 2 : elite ? 1 : 0, false)
    const prize = gear.special(depth, boss ? 2 : elite ? 1 : 0, hard, region, ranks, astralRoll)
    if (prize) {
      room.items.push({ x: x + (x > cx ? -14 : 14), y, item: prize })
      say(badge(prize) + prize.name)
    }
  }
}
function bonusOath(x: number, y: number, q: number, chest: boolean) {
  const item = gear.oath(depth, q, chest, hard, region, ranks, oathRoll)
  if (!item) return
  room.items.push({ x: x + (x > cx ? -27 : 27), y: y + 7, item })
  sound('loot')
  say('✧ ' + item.name)
}
function drop(x: number, y: number, q: number, chest = false) {
  if (chest && !training && !camp) bonusOath(x, y, q, true)
  const item =
    q === 2
      ? gear.relic(depth, hard, region, ranks, stage?.minimumRoll)
      : gear.roll(depth, q, chest, hard, region, ranks, stage?.minimumRoll)
  if (
    q === 2 &&
    depth >= (region < 0 ? 4 : 3) &&
    item.level >= 13 &&
    item.sockets.length >= 2 &&
    Math.random() < 0.1
  ) {
    const last = item.sockets.at(-1)!,
      prev = item.sockets.at(-2)!
    last.group = prev.group
    last.type = '聖'
    if (prev.type === '輔') prev.type = '通'
    say('✧ 聖潔孔 · ' + item.name)
  }
  room.items.push({ x, y, item })
  if (chest || q === 2 || (q === 1 && Math.random() < 0.18)) {
    const pool = gemIds.filter((n) => !holy(n) && gate(n) <= depth - (region < 0 ? 1 : 0))
    const stone = gem(pool[Math.floor(Math.random() * pool.length)])
    if (depth >= 3 && Math.random() < 0.24) stone.quality = 1 + Math.floor(Math.random() * 8)
    room.items.push({ x: x + (x > cx ? -19 : 19), y, item: stone })
  }
  if (item.rarity > 1) sound('loot')
}
let hard = false,
  training = false,
  lootCount = 0,
  earned = 0,
  recorded = false,
  bargain = -1
const contracts = [
  ['燼債', '技能附帶延時火雷，施法多消耗 25% 能量。', 34],
  ['冬饑', '首擊冰緩，命中冰緩可定身。生命再生與吸血歸零。', 35],
  ['雷祭', '閃避後首擊引雷，敵人加速。', 26],
  ['舊神', '命中附帶詛咒，受傷時額外失去 6 能量。', 20],
] as const
let offered = -1
function contract() {
  const offer = contracts[offered]
  menu('沉沒契約', offer[0] + ' · ' + offer[1] + '\n本層有效。拒絕可拿取 2 餘燼。', [
    [
      '立約',
      () => {
        bargain = offered
        offered = -1
        say('契約 · ' + offer[0])
      },
    ],
    [
      '拒絕',
      () => {
        gear.embers += 2
        earned += 2
        gear.save()
        offered = -1
        say('所得 ◇2')
      },
    ],
    ['稍後', () => {}],
  ])
}
let choices: number[][] = [],
  traits: number[] = [],
  risks: number[] = []
const claimed = new Set<number>()
function record(result: string) {
  if (camp || recorded) return
  recorded = true
  gear.record =
    result +
    ' · ' +
    zone().name +
    ' ' +
    depth +
    'F' +
    (hard ? ' · 殘酷' : '') +
    '\n擊殺 ' +
    kills +
    '　拾取 ' +
    lootCount +
    '　餘燼 +' +
    earned +
    '　' +
    Math.floor(runTime) +
    ' 秒\n' +
    traits.map((i) => omens[i][0]).join('、')
  gear.save()
}
function story() {
  if (config.active) config.finish()
  const exit = () => {
    paused = false
    show('dialog', false)
    clear()
  }
  const active = stage
  const live = !active
    ? ''
    : won
      ? '已擊敗 ' + active.boss + (reported(gear, active) ? '' : ' · 回村交付')
      : room.id === 8
        ? '擊敗 ' + active.boss
        : mission() +
          ' · ' +
          (!room.cleared
            ? '先清場'
            : room.beacon && !room.secured
              ? '中央收集'
              : (unlocked() ? '往王座 ' : '循金光 ') + (['北', '東', '南', '西'][path()] ?? ''))
  logbook(
    gear,
    active,
    live,
    (title) => menu(title, '', [['略過／返回', exit]]),
    exit,
    (i) => {
      if (i < 0) return openRifts()
      selected = i
      depth = road[i].chapter
      station(4)
    },
    active && side[active.key]
      ? (['北', '東', '南', '西'][nextExit(rooms, room, false, false, side[active.key][0])] ??
          (room.trial ? '試煉中' : room.site === side[active.key][0] ? '此處' : '重遊再找'))
      : '',
  )
}
function guide() {
  const town = towns[village.index]
  menu(town.name, town.keeper + '　' + (response(gear, village.index) || town.line), [
    ...['晶石工坊', '永久倉庫', '試煉木樁', '冒險紀錄', '戰役與異境', town.goods + '商人', '刻印工藝台'].map(
      (title, i): [string, () => void] => [title, () => station(i)],
    ),
    ['行旅圖', travel],
    [
      '補滿藥囊',
      () => {
        say(gear.restock() ? '紅藍藥水與藥囊已補滿' : '無法儲存補給')
      },
    ],
    ['裝備回收商', () => station(7)],
    ['通貨兌換商', () => station(8)],
    ['任務航誌', story],
    ['返回', () => {}],
  ])
  $('options').firstElementChild!.id = 'guideStone'
  stations.forEach(({ x, y }, j) => {
    const dx = x - hero().x,
      dy = y - hero().y
    const b = $('options').children[j >= 7 ? j + 2 : j] as HTMLButtonElement
    b.textContent =
      (Math.hypot(dx, dy) < 41
        ? '◆'
        : '→↘↓↙←↖↑↗'[(Math.round((Math.atan2(dy, dx) * 4) / Math.PI) + 8) % 8]) +
      ' ' +
      b.textContent
  })
}
function travel() {
  menu('行旅圖', '擊敗前章首領開通航路 · 倉庫與工藝跨村共享', [
    ...towns.map((t, i): [string, () => void] => [
      t.name +
        (gear.depth <= i
          ? ' · 擊敗' + realm(i).boss
          : i === village.index
            ? ' · 在此'
            : ' · ' + realm(i + 1).name),
      () => {
        if (i < gear.depth) {
          gear.village = i
          base()
        }
      },
    ]),
    ['返回', () => {}],
  ])
  towns.forEach((_, i) => {
    const b = $('options').children[i] as HTMLButtonElement
    b.disabled = gear.depth <= i || i === village.index
    b.id = 'port' + i
    b.dataset.stop = gear.depth <= i ? '未通' : i === village.index ? '所在' : '開放'
    b.style.setProperty('--port', ['#64c8df', '#a8d378', '#ff9258', '#bf9cff'][i])
  })
}
function station(i: number) {
  if (i === 7 || i === 8) {
    clear()
    paused = true
    show('ui', false)
    sound('click')
    return trading(gear, i === 8, () => {
      paused = false
      clear()
    })
  }
  if (i === 6) {
    clear()
    paused = true
    gear.atCamp = true
    show('ui', false)
    return workshop(gear, towns[village.index].smith, () => {
      paused = false
      clear()
    })
  }
  sound('click')
  if (i === 5) {
    clear()
    paused = true
    show('ui', false)
    return market(
      gear,
      (gems) => {
        paused = false
        clear()
        if (gems) station(0)
      },
      towns[village.index].goods,
    )
  }
  if (i === 0) return counter(gear, menu, () => open('gems'))
  if (i === 1) {
    clear()
    paused = true
    show('ui', false)
    return stronghold(gear, () => {
      paused = false
      clear()
    })
  }
  if (i === 2) {
    training = !training
    gear.atCamp = !training
    combat.reset(cx, cy + 20)
    combat.pressure = 0
    combat.training = training
    if (training)
      for (const [x, y] of [
        [360, 213],
        [392, 187],
        [412, 216],
      ])
        combat.spawn(0, x, y, 1)
    say(training ? '試煉開始 · 點木樁結束' : '試煉結束')
    return
  }
  if (i === 3)
    return menu(
      '冒險紀錄',
      (gear.record || '尚未出發') + '\n可用餘燼 ◇ ' + gear.funds + ' · 裝備與寶石永久保留',
      [['返回', () => {}]],
    )
  menu('戰役行圖', '', [
    [
      '標準出發',
      () => {
        hard = false
        start()
      },
    ],
    [
      '殘酷出發',
      () => {
        hard = true
        start()
      },
    ],
    ['異境', openRifts],
    ['行旅圖', travel],
    ['返回', () => {}],
  ])
  $('options').children[0].id = 'enter'
  $('options').children[2].id = 'riftGate'
  $('options').children[3].id = 'travel'
  roadMap($('dialog').querySelector('p')!, towns, gear.depth, gear.campaignWins, selected, (index, tier) => {
    selected = index
    depth = tier
  })
}
function draft() {
  if (offered >= 0) return contract()
  const ids = choices[0]?.filter((i) => !traits.includes(i))
  const info =
    (bargain >= 0 ? contracts[bargain][0] + ' · ' + contracts[bargain][1] + '\n' : '') +
    (gear.boons.length ? '異境 · ' + gear.boons.map((b) => b.name).join('、') + '\n' : '') +
    '已啟用 · ' +
    (traits.map((i) => omens[i][0]).join('、') || '無') +
    '\n本層免費輔助，僅套用相容技能，重複不疊加。'
  if (!ids) return menu('本層印記', info, [['返回', () => {}]])
  const actions: [string, () => void][] = ids.map((i) => [
    omens[i][0],
    () => {
      traits.push(i)
      choices.shift()
      choices = choices.filter((set) => set.some((j) => !traits.includes(j)))
      say('獲得 ' + omens[i][0])
    },
  ])
  menu('選擇印記', info + '\n' + ids.map((i) => omens[i][0] + ' · ' + omens[i][1]).join('\n'), [
    ...actions,
    ['稍後', () => {}],
  ])
}
function bonusBuilds() {
  if (!gear.boons.length && !traits.length && bargain < 0) return gear.builds
  return gear.builds.map(applyFloor)
}
function applyFloor(b: (typeof gear.builds)[number]) {
  const supports = b.supports.slice()
  for (const { support: n } of gear.boons)
    if (n !== undefined && !supports.some((i) => rootLink(i) === rootLink(n)) && compatible(b.skill, n))
      supports.push(n)
  for (const i of traits) {
    const n = omens[i][2]
    if (!supports.some((i) => rootLink(i) === rootLink(n)) && compatible(b.skill, n)) supports.push(n)
  }
  if (bargain >= 0) {
    const n = contracts[bargain][2]
    if (!supports.some((i) => rootLink(i) === rootLink(n)) && compatible(b.skill, n)) supports.push(n)
  }
  return { ...b, supports, tax: bargain === 0, free: (b.free ?? 0) + supports.length - b.supports.length }
}
gear.context = () => ({
  contract: bargain,
  apply: applyFloor,
  noRecovery: bargain === 1,
  floor: [
    ...gear.boons.map((b) => '異境 · ' + b.name + ' ' + b.desc),
    ...(gear.gift ? [realm(depth).gift] : []),
    ...traits.map((i) => omens[i][0] + ' · ' + omens[i][1]),
    ...(bargain >= 0 ? [contracts[bargain][0] + ' · ' + contracts[bargain][1]] : []),
  ],
})
function coin(rich = false) {
  const id = rollSeal(rich)
  if (gear.collect(id)) say('拾獲 · ' + seals[id][0])
}
let currencyNotice = ''
function bounty() {
  if (claimed.has(room.id)) return
  claimed.add(room.id)
  const count = room.id === 8 ? 3 : risks[room.id] === 1 || hard ? 2 : 1
  const drops: string[] = []
  for (let i = 0; i < count; i++) {
    const id = rollSeal(room.id === 8 || risks[room.id] === 1)
    if (gear.collect(id)) drops.push(seals[id][0])
  }
  if (!camp && !training)
    for (const id of spoils(
      depth,
      region,
      room.id === 8,
      !!risks[room.id] || !!room.trial,
      furnaceRoll,
      dangerRanks(),
      claimed.size - 1,
    ))
      if (gear.collect(id)) drops.push(seals[id][0])
  if (drops.length) currencyNotice = '獲得 ' + drops.join('、')
  if (claimed.size === 2) {
    const offers = contracts
      .map((_, j) => j)
      .filter((j) => !gear.boons.some((b) => b.support === contracts[j][2]))
    offered = offers[Math.floor(Math.random() * offers.length)] ?? -1
  }
  const n = (hard ? 2 : 1) + (room.id === 8 ? 4 : risks[room.id] === 1 ? 2 : 0)
  const extra = risks[room.id] === 1 && talent(11) ? 1 : risks[room.id] === 2 && talent(16) ? 2 : 0
  gear.embers += n + extra
  earned += n + extra
  gear.save()
  if (risks[room.id] === 2) {
    drop(cx, cy, 1, true)
    coin(true)
  }
  if (room.id !== 8 && [1, 3, 5, 7].includes(claimed.size)) {
    const available = omens
      .map((_, i) => i)
      .filter(
        (i) =>
          !traits.includes(i) &&
          bonusBuilds().some((b) => compatible(b.skill, omens[i][2]) && !b.supports.includes(omens[i][2])),
      )
    const options: number[] = []
    for (let j = 0; j < 3 && available.length; j++)
      options.push(available.splice(Math.floor(Math.random() * available.length), 1)[0])
    if (options.length) choices.push(options)
  }
}
function base(initial = false) {
  rite = undefined
  clearEchoes()
  record(won ? '通關' : dead ? '陣亡' : '撤離')
  stage = undefined
  if (region >= 0) void loadLand(-1)
  combat.chapter = 0
  chart = voyage = undefined
  region = combat.region = -1
  combat.route = undefined
  gear.expedition(-1)
  training = hard = false
  traits = []
  choices = []
  offered = bargain = combat.contract = -1
  marks.length = 0
  camp = true
  gear.atCamp = true
  combat.doses.clear()
  if (!initial) {
    if (!gear.failed) gear.save()
  }
  gear.gift = 0
  won = false
  wave = dead = wait = notice = 0
  room = dungeon(34)[0]
  rooms = [room]
  room.exits = [-1, -1, -1, -1]
  room.props = []
  room.cleared = true
  room.chest = false
  combat.reset(cx, cy + 20)
  full()
  depth = gear.village === (gear.depth - 1) % 4 ? gear.depth : gear.village + 1
  selected = destination(depth, gear.campaignWins)
  clear()
  if (!initial && gear.village !== village.index) {
    paused = true
    show('loading', true)
    village
      .prepare(gear.village)
      .then(() => {
        paused = false
        clear()
        draw(0)
        hud()
        show('loading', false)
      })
      .catch(() => {
        show('loading', false)
        menu('航路中斷', '無法讀取村落，請檢查連線。', [['重試', () => base()]])
      })
  }
}
gear.onSilk = () => {
  if (!camp || training || paused || gear.opened) return
  if (!collection) return say('瀏覽器未開放本機儲存')
  clear()
  paused = true
  show('ui', false)
  salon(gear, () => {
    paused = false
    clear()
  })
}
function openRifts(library = false) {
  if (!camp || training || paused || gear.opened) return
  clear()
  paused = true
  show('ui', false)
  panel(
    gear,
    async (i, map) => {
      if (i >= 0) {
        show('loading', true)
        try {
          await loadLand(i)
        } catch {
          menu('航路中斷', '無法讀取' + regions[i].name + '，請檢查連線。', [
            ['返回航圖', openRifts],
            ['回村', base],
          ])
          return
        } finally {
          show('loading', false)
        }
      }
      paused = false
      clear()
      if (i >= 0) {
        if (map && !gear.consumeChart(map.id, i)) {
          void loadLand(-1)
          say('航圖未開啟 · 請確認存檔與收藏狀態')
          return
        }
        chart = map
        voyage = map ? forecast(map, gear.atlas) : undefined
        region = i
        hard = false
        start()
      }
    },
    library,
  )
}
function start() {
  const next = region < 0 && depth <= 4 ? road[selected] : undefined
  if (
    region < 0 &&
    (depth > gear.depth || (depth <= 4 && (!next || next.chapter !== depth || selected > gear.campaignWins)))
  ) {
    say('尚未解鎖此路線')
    return
  }
  if (next && !readyStage(next.key)) {
    paused = true
    clear()
    show('loading', true)
    loadLand(next.family, next.key).then(
      () => {
        show('loading', false)
        paused = false
        start()
      },
      () => {
        show('loading', false)
        menu('航路中斷', '無法讀取' + next.name, [
          ['重試', start],
          ['回村', base],
        ])
      },
    )
    return
  }
  rite = undefined
  stage = next
  if (stage) accept(gear, stage)
  gear.atCamp = false
  if (region < 0) gear.village = (depth - 1) % 4
  if (camp && !gear.failed) gear.save()
  combat.doses.clear()
  record(won ? '通關' : '陣亡')
  training = false
  choices = []
  traits = []
  offered = bargain = combat.contract = -1
  claimed.clear()
  lootCount = earned = 0
  recorded = false

  clear()
  seed = (Math.random() * 4294967296) >>> 0
  furnaceRoll = rng(seed ^ 0x472fce)
  oathRoll = rng(seed ^ 0x57b929)
  astralRoll = rng(seed ^ 0x51a57)
  if (stage) {
    const generated = expedition(stage, rng(seed ^ 0x53b0b7))
    rooms = generated.rooms
    risks = generated.risks
  } else rooms = dungeon(seed)
  ticket = gear.expedition(region)
  combat.chapter = stage?.chapter ?? 0
  combat.contractMap = chart?.legend ?? -1
  combat.chartTier = chart?.tier ?? 0
  combat.region = stage && !stage.final ? stage.family : region
  paid = false
  silkNotice = ''
  if (region >= 0) {
    depth = voyage?.level ?? regions[region].level
    ranks = gear.book(region).ranks.slice()
  }
  if (!stage)
    risks =
      region >= 0
        ? configure(rooms, region, seed, ranks)
        : rooms.map((r) =>
            r.id === 0 || r.id === 8 || r.site || r.id === 3 ? 0 : Math.random() < 0.5 ? 1 : 2,
          )
  if (chart) {
    const branch = rng(seed ^ 0x12784)
    for (const id of [1, 4, 6, 7]) {
      if (chart.legend === 2) risks[id] = 1
      else if ((talent(19) && id === 1) || (talent(15) && branch() < 0.12)) risks[id] = 2
    }
  }
  kills = 0
  gear.gift = 0
  runTime = 0
  camp = false
  won = false
  full()
  enter(0, -1)
}
function enter(id: number, from: number) {
  clearEchoes()
  hunt = id === 3 && !rooms[id].cleared ? 4 : 0
  omenPhase = 0
  round = id
  hazardWait = 3
  marks.length = 0
  guided = undefined
  room = rooms[id]
  combat.route = land(terrain()) && id !== 8 ? navigation((x, y) => walk(room, x, y, 8, true)) : undefined
  room.seen = true
  wave = 0
  notice = 0
  wait = room.cleared ? 0 : 0.82
  const [dx, dy] = dirs[from] || [0, 0]
  combat.reset(cx + dx * 188, cy + (dy < 0 ? -64 : dy > 0 ? 86 : 0))
  if (!walk(room, hero().x, hero().y, 7, true)) combat.reset(cx, cy)
  sound('portal')
  if (risks[id])
    say(risks[id] === 1 ? '獵團 · 每波額外精英，清場多得 2 餘燼' : '寶庫 · 清場後中央掉落裝備與寶石')
  if (hunt) say('懸賞 · 前四殺擊敗精英，阻止援軍')
  if (id === 0)
    say(
      chart
        ? 'T' +
            chart.tier +
            ' ' +
            chartTitle(chart) +
            ' · ' +
            (chart.mods.map((i) => inks[i][0]).join('、') || zone().intro)
        : zone().intro,
    )
  if (stage && room.beacon && !room.secured)
    say(
      stage.objective +
        stage.mark +
        (stage.task === 'watch'
          ? ' · 守住三波'
          : stage.task === 'hunt'
            ? ' · 精英增援'
            : ' · 清場後觸碰中央'),
    )
  if (region >= 0 && id === 7 && !room.cleared) say('王座前庭 · 清場取得賜福')
  if (room.sanctum) say(land(region).event + ' · 清場後前往中央')
  if (room.site)
    say(room.site === 'trial' ? '血色試煉 · 可選挑戰換取遺物' : realm(depth).site + ' · 清場後可祈福')
  if (stage && id === 8 && !reported(gear, stage)) {
    say(scripts[stage.key][2])
    notice = 3.8
  }
  if (stage && room.site && side[stage.key]?.[0] === room.site && !gear.tale.traces.includes(stage.key))
    say('支線 · ' + side[stage.key][1] + ' · 清場後前往中央')
  if (id === 8 && !stage && region < 0) say(zone().boss + ' · ' + zone().tip)
}
function spawnWave() {
  wave++
  combat.pressure = Math.min(0.35, pressure(depth, hard, region, ranks) + (stage?.step ?? 0) * 0.009)
  if (room.id === 8) {
    combat.spawn(6, cx + (hero().x > cx ? -109 : 109), cy, depth)
    if (region >= 0) {
      const b = combat.enemies[0]
      b.hp = b.maxHp *= rates(ranks).life * (voyage?.life ?? 1)
      for (let i = 0; i < (voyage?.escorts ?? 0); i++) {
        combat.escort(
          chart?.legend === 1 && i < 4 ? 0 : zone().pack[i % zone().pack.length],
          cx + (i % 2 ? 1 : -1) * 132,
          cy + ((i >> 1) - 1) * 55,
          depth,
          true,
        )
      }
    }
    if (hard) {
      const boss = combat.enemies[0]
      boss.hp = boss.maxHp *= 1.45
      combat.escort(zone().pack[0], cx + 141, cy + 57, depth, true)
    }
    sound('roar')
    return
  }
  const roll =
    region < 0
      ? Math.random
      : rng(seed ^ Math.imul(room.id + 1, 1949659) ^ Math.imul(wave, 541239) ^ Number(room.trial || false))
  const special = risks[room.id] === 1
  const extra =
    region >= 0
      ? 6 +
        Math.min(
          5,
          ranks.reduce((a, b) => a + b, 0),
        )
      : [1, 5, 7, 8][Math.min(3, depth - 1)]
  const count =
    (room.trial ? 5 + Math.min(depth, 4) : 7 + Math.min(3, depth) + Math.floor(roll() * 3)) +
    extra +
    (voyage?.extra ?? 0) +
    (stage && !room.trial ? Math.floor(stage.step / 2) : 0) +
    (hard ? 3 : 0) +
    (special && depth > 1 ? 2 : 0)
  const positions = formation(count, hero(), (x, y) => walk(room, x, y, 11, true), roll, touch)
  const pack = zone().pack
  const back = pack.filter((k) => k === 1 || k === 4)
  const front = pack.filter((k) => k !== 1 && k !== 4)
  for (const [n, { x, y, d }] of positions.entries()) {
    const line = d > 185 ? back : front
    const k =
      !stage && region < 0 && risks[room.id] === 1 && n === 2
        ? Math.floor(Math.random() * 6)
        : n % 2 && line.length
          ? line[(room.group + Math.floor(n / 2) + wave) % line.length]
          : pack[(room.group + n + wave * 3) % pack.length]
    combat.spawn(
      k,
      x,
      y,
      depth + Number(hard),
      (tide(1) && n === 4) ||
        (talent(10) && room.id === 0 && n === 5) ||
        (hard && (n === 1 || n === 14)) ||
        (region >= 0 && n === 13 && extra >= 9) ||
        (special && n === 2)
        ? true
        : room.trial
          ? n < 2
          : hunt > 0
            ? n === 0
            : (n === 0 && wave === 2 && room.id > 0) || (wave === 3 && n < 2),
    )
  }
}
const cleared = () => rooms.filter((r) => r.cleared && r.id !== 8).length
const required = () =>
  tide(3) ? rooms.length - 1 : (stage?.need ?? Math.max(6, Math.ceil((rooms.length - 1) * 0.65)))
const unlocked = () => cleared() >= required() && !remaining(rooms)
const mission = () => (stage ? progress(stage, rooms) : '') + '淨化 ' + cleared() + '/' + required()
function bossSpoils() {
  const note = gear.harvest(depth, region, hard, ranks, true)
  if (note) gear.save()
  return gear.failed ? '寫入失敗' : note
}
function finish() {
  const blessing =
    region >= 0 &&
    ((room.id === 0 && !tide(9) && !talent(19)) || room.id === 7 || room.id === 3 || room.trial)
  bounty()
  if (!camp && !training && !room.cleared) {
    const up = gear.cultivate(3)
    if (up) say('寶石升階 ×' + up)
    gear.save()
  }
  room.cleared = true
  if (stage && room.beacon && stage.task !== 'relic') room.secured = true
  guided = undefined
  const recovery = tide(2) ? 0.5 : 1
  heal((20 + Number(talent(21)) * 8) * recovery, (36 + (room.id === 7 && talent(23) ? 25 : 0)) * recovery)
  if (room.id === 8) {
    won = true
    if (region >= 0) {
      paid = gear.complete(ticket)
      if (paid && voyage) {
        gear.summitDrops
          .splice(0)
          .forEach((item, j) => room.items.push({ x: cx + (j ? -28 : 28), y: cy + 61, item }))
        const trophy = trophies[(chart?.legend ?? -1) - 3]
        if (trophy)
          room.items.push({
            x: cx,
            y: cy + 52,
            item: generate(depth, 2, trophy.slot, gear.builds, { seal: trophy.id, level: 25 }),
          })
        const batches = voyage.drops + Number(Math.random() * 100 < voyage.chance)
        for (let j = 0; j < batches; j++)
          drop(cx + (j % 2 ? 1 : -1) * (45 + Math.floor(j / 2) * 40), cy + 44, 1, true)
      }
      if (paid)
        silkNotice = [
          gear.chartReceipt,
          collection?.award(region, depth),
          collection?.clear(),
          gear.reward(region, depth, hard, ranks),
          bossSpoils(),
        ]
          .filter(Boolean)
          .join(' · ')
      expire()
      sound('level')
      say(paid ? '異境通關 · 改格石 +1 ' + silkNotice : '存檔失敗，未獲改格石')
      return
    }
    if (stage) {
      if (!gear.finishStage(stage.index)) {
        say('存檔失敗，未解鎖')
        return
      }
    } else {
      gear.depth = Math.max(gear.depth, depth + 1)
      gear.village = depth % 4
      gear.clears++
      gear.save()
    }
    if (!gear.failed)
      silkNotice = [
        gear.campaignChart(),
        collection?.award(region, depth),
        collection?.clear(),
        gear.reward(region, depth, hard, ranks),
        bossSpoils(),
      ]
        .filter(Boolean)
        .join(' · ')
    say(
      silkNotice +
        ' ' +
        zone().boss +
        '殞落 · ' +
        (stage ? (road[stage.index + 1]?.name ?? '深層遠征') : '第 ' + (depth + 1) + ' 層') +
        '已開放',
    )
    sound('level')
  } else if (room.trial) {
    if (stage && side[stage.key]?.[0] === 'trial') remember(gear, stage, 'traces')
    if (region < 0 && gear.rubbings < 3) {
      gear.rubbings++
      gear.save()
    }
    room.trial = false
    coin(true)
    drop(cx, cy, 2, true)
    if (trialLeft > 0) drop(cx + 28, cy, 1, true)
    sound('chest')
    say(
      (trialLeft > 0 ? '試煉速勝 · 遺物與額外裝備' : '試煉完成 · 遺物已降臨') +
        (region < 0 ? ' · 拓印 ' + gear.rubbings + '/3' : ''),
    )
  } else if (room.sanctum) say('中央 · ' + land(region).event)
  else if (room.site) say('前往中央 · ' + (room.site === 'trial' ? '血色試煉' : realm(depth).site))
  else say(room.chest ? '封印解除　·　寶箱已解鎖' : '封印解除　·　沿青光前進')
  if (room.id === 0 && !rite && !camp && !training && !gear.failed) {
    const id = encounter(
      gear.campaignWins,
      gear.offerings,
      stage?.index ?? -1,
      chart,
      province(region),
      gear.atlas.nodes,
      rng(seed ^ 0xa4e91),
    )
    if (id >= 0) {
      rite = new Rite(id, { gear, combat, room, depth, tier: chart?.tier ?? 0, touch, menu, say })
      if (stage) rite.open()
      else say('異兆 · ' + rite.title + ' 已在入口顯現')
    }
  }
  if (blessing) {
    const pool = drawBoons(
      region,
      seed ^ Math.imul(room.id + 1, 0x884511),
      bonusBuilds(),
      gear.boons,
      gear.talents.rules,
      gear.origin,
    )
    let taken = false
    menu(
      '異境賜福',
      '本次探索有效 · 同名限一次 · 已選 ' + (gear.boons.map((b) => b.name).join('、') || '無'),
      pool.map((b) => [
        b.name + '　' + b.desc,
        () => {
          if (!taken) {
            taken = true
            gear.boons.push(b)
            choices = choices
              .map((list) => list.filter((i) => omens[i][2] !== b.support))
              .filter((list) => list.length)
            say('獲得 ' + b.name)
          }
        },
      ]),
    )
    pool.forEach((b, j) => {
      const icon = document.createElement('i')
      icon.style.backgroundPosition =
        -32 * (common.includes(b) ? common.indexOf(b) : common.length + province(native.indexOf(b))) + 'px 0'
      $('options').children[j].prepend(icon)
    })
  }
}
function expire() {
  gear.expedition(-1)
  traits = []
  choices = []
  offered = bargain = combat.contract = -1
  gear.gift = 0
}
let gmSlot = -1
async function developer() {
  const current = gear.slot
  clear()
  paused = true
  show('dialog', false)
  show('ui', false)
  try {
    const { showGM } = await import('./gm')
    if (gear.slot !== current) return
    gmSlot = (await showGM(gear, gmSlot === current)) ? current : -1
  } catch {
    say('無法開啟，請檢查連線')
  } finally {
    paused = false
    clear()
    pause()
  }
}
function menu(title: string, info: string, choices: [string, () => void][]) {
  $('counter')?.remove()
  clear()
  paused = true
  show('ui', false)
  show('dialog', true)
  const heading = $('dialog').querySelector('h1')!
  delete $('dialog').dataset.rite
  heading.textContent = title
  let taps = 0,
    last = 0
  heading.onclick =
    title === '版面設定'
      ? () => {
          const now = performance.now()
          taps = now - last > 1300 ? 1 : taps + 1
          last = now
          if (taps === 5) void developer()
        }
      : null
  $('dialog').querySelector('p')!.textContent = info
  $('dialog').querySelector('article')!.scrollTop = 0
  $('options').classList.toggle('boons', title === '異境賜福')
  $('options').replaceChildren(
    ...choices.map(([name, fn]) => {
      const b = document.createElement('button')
      b.textContent = name
      b.onclick = () => {
        if (!paused || !b.isConnected || $('dialog').hidden) return
        $('counter')?.remove()
        paused = false
        show('dialog', false)
        clear()
        fn()
      }
      return b
    }),
  )
}
function starsPage() {
  clear()
  paused = true
  show('ui', false)
  openAtlas(gear, camp && !training, () => {
    paused = false
    clear()
    if (camp && !training) full()
  })
}
function journal() {
  const list: [string, () => void][] = []
  riteNames.forEach((name, i) => {
    if (gear.campaignWins > thresholds[i] || gear.learned & (1 << i) || rite?.id === i)
      list.push([
        (gear.learned & (1 << i) ? '' : '✦ ') + name,
        () => new Rite(i, { gear, combat, room, depth, tier: 0, touch, menu, say }).guide(journal),
      ])
  })
  menu('異兆手札', '✦ 尚未學習 · 重訪對應關卡入口可補課。已領主線獎勵的事件仍可在終局航圖遇見。', [
    ...list,
    ['返回', pause],
  ])
}
function pause() {
  if (config.active) config.finish()
  if (paused || gear.opened || dead) return
  const info = attackInfo(gear.stats)
  menu(
    '深淵靜止',
    (camp
      ? ''
      : (!stage && region < 0 ? titles[room.id] : zone().name) +
        ' · 經驗 ' +
        gear.xpPercent(depth, hard, dangerRanks()) +
        '% · ' +
        (gear.gift ? realm(depth).gift : '金菱祈福，紅菱試煉') +
        '\n') +
      (stage
        ? mission() + ' · ' + stage.mission + '循金光前往王座。\n'
        : chart
          ? 'T' +
            chart.tier +
            ' ' +
            chartTitle(chart) +
            ' · ' +
            mission() +
            '\n' +
            chart.mods.map((i) => inks[i].slice(0, 2).join(' · ')).join('\n') +
            '\n'
          : '淨化六座廳室，再沿金色箭頭前往王座。\n') +
      info.name +
      ' · ' +
      info.style +
      '，命中回能 ' +
      info.gain +
      '。\n' +
      (touch
        ? '左側移動，右側拖曳瞄準。點按自動選敵。'
        : '左鍵普攻　Q E R 技能　F 拾取　I 背包　C 角色　G 寶石') +
      (gear.keys[0] && !gear.keys[1] && !gear.keys[2]
        ? '\n首格 Q 可長按施放。拾取主動寶石後，鑲嵌並用滑桿指派至空格。'
        : '') +
      '\n角色、裝備與解鎖層數自動儲存。回村會重置本層。',
    [
      ['繼續', () => {}],
      ...(gear.campaignWins >= 5 || gear.learned || rite
        ? [['異兆手札', journal] as [string, () => void]]
        : []),
      [
        muted ? '開啟音效' : '靜音',
        () => {
          mute((muted = !muted))
          pause()
        },
      ],
      [
        '版面 · ' + layouts[layout.preference],
        () =>
          menu('版面設定', '依視窗調整操作區，偏好會保存在此裝置。', [
            ...layouts.map((label, i): [string, () => void] => [
              (layout.preference === i ? '◆ ' : '') + label,
              () => {
                layout.select(i)
                pause()
              },
            ]),
            ['返回', pause],
          ]),
      ],
      [gear.origin < 0 ? '角色與天賦' : '天賦 · ' + gear.remaining, starsPage],
      [
        '光影 · ' + levels[choice],
        () =>
          menu('光影品質', '調整施法照明與角色受光。原版關閉所有新增光影，設定保存在此裝置。', [
            ...levels.map((name, n): [string, () => void] => [
              (n === choice ? '◆ ' : '') + name,
              () => {
                selectLight(n)
                draw(0)
                pause()
              },
            ]),
            ['返回', pause],
          ]),
      ],
      ...(gmSlot === gear.slot ? [['GM Mode', developer] as [string, () => void]] : []),
      ['任務航誌', story],
      ['回村', base],
    ],
  )
}
function open(t: 'gear' | 'gems' | 'character') {
  if (dead || paused) return
  clear()
  sound('click')
  gear.atCamp = camp && !training
  gear.open(t)
}
let guided: Room | undefined,
  direction = -1
function path() {
  // A cleared room's waypoint only changes after collecting a relic or changing rooms.
  if (guided !== room || !room.cleared) {
    direction = nextExit(rooms, room, unlocked(), remaining(rooms) > 0)
    guided = room.cleared ? room : undefined
  }
  return direction
}
let use: undefined | (() => void)
function sanctuary() {
  const z = land(region),
    blessing = native[region]
  const consume = () => {
    room.sanctum = false
    sound('chest')
  }
  const gift = z.gems[room.group % z.gems.length]
  const choices: [string, () => void][] = []
  const rite: Record<string, [string, () => void]> = {
    grove: ['飲露 · 補滿生命與能量', () => heal(gear.stats.hp, gear.stats.mp)],
    maze: ['發掘 · 取得一件裝備', () => drop(cx, cy, 1, true)],
    ward: [
      '委託 · 挑戰限時精英',
      () => {
        room.site = 'trial'
        room.chest = false
        visit()
      },
    ],
    delta: ['打撈 · 取得工藝通貨', () => coin(true)],
    span: [
      '重燃 · 恢復生命並取得通貨',
      () => {
        heal(48, 12)
        coin()
      },
    ],
    ring: [
      '共鳴 · 獲得另一枚寶石',
      () => room.items.push({ x: cx, y: cy, item: gem(z.gems[(room.group + 1) % z.gems.length]) }),
    ],
  }
  const [name, offer] = rite[z.layout]
  choices.push([
    name,
    () => {
      consume()
      offer()
    },
  ])

  if (!gear.boons.includes(blessing))
    choices.push([
      blessing.name + ' · ' + blessing.desc,
      () => {
        consume()
        gear.boons.push(blessing)
      },
    ])
  choices.push(
    [
      gem(gift).name + ' · 主題寶石',
      () => {
        consume()
        room.items.push({ x: cx, y: cy, item: gem(gift) })
      },
    ],
    ['稍後決定', () => {}],
  )
  menu(z.event, z.name + ' · 只能領取一次，賜福持續至本次探索結束。', choices)
}
function visit() {
  const trial = room.site === 'trial',
    r = realm(depth)
  const consume = () => {
    room.site = undefined
    room.chest = false
    sound('chest')
  }
  menu(
    trial ? '血色試煉' : r.site,
    trial
      ? '再戰一波精英，獲得「' +
          r.relic +
          '」遺物。\n' +
          r.trait +
          '\n15 秒內再得一件裝備。也可直接領取寶箱。'
      : '祈福效果持續至本層結束，或選擇裝備帶回村落。\n' + r.gift,
    [
      [
        trial ? '接受試煉' : '祈福',
        () => {
          consume()
          if (trial) {
            room.cleared = false
            room.trial = true
            wave = 0
            wait = 0.85
            trialLeft = 15
            hazardWait = 3
            say('試煉開始 · 擊敗精英')
          } else {
            if (stage && side[stage.key]?.[0] === 'shrine') remember(gear, stage, 'traces')
            gear.gift = ((depth - 1) % 4) + 1
            heal(35, 45)
            say(r.gift)
          }
        },
      ],
      [
        '領取寶箱',
        () => {
          consume()
          coin()
          drop(cx, cy, 1, true)
          heal(25, 25)
        },
      ],
      ['稍後', () => {}],
    ],
  )
}
function contextual() {
  use = undefined
  const action = (s: string, fn: () => void) => {
    setText($('use'), s + (touch ? '' : '　F'))
    use = fn
  }
  if (camp) {
    if (training) return
    const j = nearestStop(hero().x, hero().y)
    if (j >= 0) action(stations[j].name, () => station(j))
    return
  }
  if (stage && room.cleared && room.beacon && !room.secured && nearest(cx, cy) < 55)
    return action('收集' + stage.mark, () => {
      room.secured = true
      guided = undefined
      sound('chest')
      say(mission())
    })
  if (room.cleared && room.sanctum && nearest(cx, cy) < 40) return action(land(region).event, sanctuary)
  const drops = room.items.sort((a, b) => nearest(a.x, a.y) - nearest(b.x, b.y))
  const loot = drops[0]
  if (loot && nearest(loot.x, loot.y) < 48)
    action('拾取 ' + badge(loot.item) + loot.item.name, () => {
      if (gear.take(loot.item)) {
        drops.splice(drops.indexOf(loot), 1)
        lootCount++
        sound('loot')
        say((loot.item.pos < -1 ? '背包已滿，送至倉庫　' : '已拾取　') + badge(loot.item) + loot.item.name)
      } else say('背包已滿，請整理裝備')
    })
  else if (room.cleared && room.site && nearest(cx, cy) < 55)
    action(room.site === 'trial' ? '血色試煉' : realm(depth).site, visit)
  else if (room.cleared && room.chest && nearest(cx, cy) < 55)
    action('開啟寶箱', () => {
      room.chest = false
      coin()
      drop(cx, cy, 1, true)
      heal(25, 25)
      sound('chest')
    })
  else if (won && region >= 0)
    action('結算異境', () =>
      menu(
        zone().name + ' · 通關',
        silkNotice +
          '\n' +
          zone().boss +
          '殞落 · ' +
          (paid ? '改格石 +1' : '存檔失敗') +
          ' · 持有 ' +
          gear.stones +
          ' 顆',
        [
          chart
            ? [
                '選擇航圖',
                () => {
                  base()
                  openRifts(true)
                },
              ]
            : ['再次挑戰', start],
          ['返回' + towns[gear.village].name, base],
        ],
      ),
    )
  else if (won)
    action('結算本層', () =>
      menu(
        stage ? stage.name + ' · 通關' : '破除封印',
        silkNotice +
          '\n第 ' +
          depth +
          ' 層　·　擊殺 ' +
          kills +
          '　·　歷時 ' +
          Math.floor(runTime / 60) +
          ' 分 ' +
          Math.floor(runTime % 60) +
          ' 秒\n' +
          (gear.failed
            ? '儲存失敗，請重新載入'
            : stage
              ? (reported(gear, stage) ? '' : scripts[stage.key][3]) +
                '\n下一站 · ' +
                (road[stage.index + 1]?.name ?? '深層遠征') +
                (reported(gear, stage) ? '' : ' · 回村點航誌領賞')
              : '新深度與裝備已儲存。'),
        [
          [
            stage ? '繼續冒險' : '挑戰下一層',
            () => {
              record('通關')
              if (gear.failed) return base()
              if (stage) {
                selected = stage.index + 1
                depth = road[selected]?.chapter ?? 5
                if (depth > 4) selected = -1
              } else depth++
              start()
            },
          ],
          ['前往' + towns[gear.village].name + '整備', base],
        ],
      ),
    )
}
function interact() {
  if (dead || paused) return
  if (camp) {
    contextual()
    if (use) use()
    else if (!training) station(4)
    else station(2)
  } else {
    contextual()
    use?.()
  }
}
function update(dt: number) {
  const h = hero(),
    stats = gear.stats
  if (room.trial && wave) trialLeft = Math.max(0, trialLeft - dt)
  clock += dt
  notice -= dt
  if (!camp) runTime += dt
  const key = (a: string, b: string) => Number(keys.has(a) || keys.has(b))
  let x = stickX + key('KeyD', 'ArrowRight') - key('KeyA', 'ArrowLeft'),
    y = stickY + key('KeyS', 'ArrowDown') - key('KeyW', 'ArrowUp')
  const len = Math.max(1, Math.hypot(x, y))
  for (const [id, p] of pointers) if (!held.has(id) && performance.now() >= p.ready) hold(id, p.action)
  const lastKey = Array.from(held.keys()).at(-1)
  dragAim = pointers.get(lastKey ?? '')?.aim ?? NaN
  const aim =
    buffer > 0 && Number.isFinite(queuedAim)
      ? queuedAim
      : Number.isFinite(dragAim)
        ? dragAim
        : mouse
          ? Math.atan2(cameraY + mouseY - h.y + 10, cameraX + mouseX - h.x)
          : NaN
  const heldAction = Array.from(held.values()).at(-1) ?? -2
  const action = buffer > 0 ? queued : heldAction
  combat.contract = bargain
  combat.circuits = gear.circuits.map(applyFloor)
  const safe = camp && !training
  combat.sanctuary = safe
  if (stats.auras) stats.auras = stats.auras.map(applyFloor)
  combat.update(
    dt,
    {
      x: x / len,
      y: y / len,
      aim,
      action: safe ? -2 : action,
      held: safe ? -2 : heldAction,
      dash: !safe && dash,
    },
    stats,
    bonusBuilds(),
  )
  if (combat.extinguished) {
    const id = stats.auras?.find((b) => b.skill === combat.quenched)?.id
    combat.extinguished = false
    if (id) {
      gear.toggleAura(id)
      gear.auraNote = '生命過低，' + skills[combat.quenched].name + ' 已停用'
      say(gear.auraNote)
    }
  }
  dash = false
  buffer -= dt
  if (combat.accepted) buffer = 0
  if (h.hp <= 0) {
    if (!dead && stage) remember(gear, stage, 'returns')
    record('陣亡')
    if (!dead && region >= 0) expire()
    dead += dt
    if (dead > 0.86)
      menu(
        '魂歸聖堂',
        '第 ' +
          depth +
          ' 層　·　擊殺 ' +
          kills +
          '　·　淨化 ' +
          cleared() +
          ' 座廳室' +
          (stage
            ? '\n' + keepers[stage.chapter - 1] + ' · ' + retry[stage.chapter - 1] + ' ' + stage.tip
            : '') +
          (rite?.fighting ? '\n' + rite.title + '失敗 · 未領報酬已消散。' : '') +
          '\n保留經驗、裝備與餘燼。本層印記、賜福與契約重置。',
        [
          [
            chart ? '航圖已耗用 · 回村選圖' : '再次挑戰',
            () => {
              dead = 0
              if (chart) {
                base()
                openRifts(true)
                return
              }
              start()
            },
          ],
          ['回村整備', base],
        ],
      )
    return
  }
  if (camp) {
    full(stats)
    return
  }
  if (rite?.fighting) {
    rite.tick(dt)
    return
  }
  danger(dt)
  if (!room.cleared && combat.enemies.length === 0) {
    if (wait > 0) {
      wait -= dt
      if (wait <= 0) spawnWave()
    } else if (wave >= waveCount()) finish()
    else {
      wait = 1.45
      heal(Math.max(5, 14 - depth * 2) * (tide(2) ? 0.5 : 1), tide(2) ? 9 : 18)
      say(wave === 1 ? '第二波將至' : '精英援軍　·　最後一波')
    }
  }
  if (room.cleared && !won) {
    const d = h.x < 48 ? 3 : h.x > 576 ? 1 : h.y < 74 ? 0 : h.y > 342 ? 2 : -1
    if (d >= 0 && room.exits[d] >= 0) {
      const next = room.exits[d]
      if (next === 8 && !unlocked()) {
        say('王座封鎖 · ' + mission())
        h.x -= dirs[d][0] * 45
        h.y -= dirs[d][1] * 45
      } else enter(next, (d + 2) % 4)
    }
  }
}
const touch = matchMedia('(pointer:coarse)').matches || navigator.maxTouchPoints > 0
const pointers = new Map<string, { id: number; action: number; ready: number; aim: number }>()
let queuedAim = NaN,
  queuedId = ''
let dragAim = NaN,
  joystick = -1
const knob = $('stick').firstElementChild as HTMLElement
const keyActions: Record<string, number> = { KeyQ: 0, KeyE: 1, KeyR: 2, Digit1: 0, Digit2: 1, Digit3: 2 }
function hold(id: string, action: number) {
  if (action >= 0 && gear.builds[action].skill < 0) {
    say('空格 · 先鑲嵌主動寶石，再點技能列旁的滑桿指派')
    return
  }
  if (action >= 0 && autoOf(gear.builds[action]) !== undefined) {
    const b = gear.builds[action],
      m = combat.meters.get(b.id ?? '')
    say(
      '僅自動 · ' +
        (m?.why ?? '等待條件') +
        (autoOf(b) === 40 ? ' ' + Math.floor(m?.hurt ?? 0) + '/' + threshold(b) : '') +
        ' · ' +
        (m?.casts ?? 0) +
        ' 次',
    )
    return
  }
  if (
    action >= 0 &&
    hero().hp <= bloodCost(bonusBuilds()[action], gear.stats, hero().hp < gear.stats.hp * 0.5)
  )
    say(
      '需保留超過 ' + bloodCost(bonusBuilds()[action], gear.stats, hero().hp < gear.stats.hp * 0.5) + ' 生命',
    )
  else if (
    action >= 0 &&
    hero().mp < cost(bonusBuilds()[action], hero().hp < gear.stats.hp * 0.5, gear.stats)
  )
    say('能量不足　·　普攻命中回能')
  held.set(id, action)
  queued = action
  queuedAim = pointers.get(id)?.aim ?? NaN
  queuedId = id
  buffer = 0.25
}
window.addEventListener('pointerdown', unlock, { passive: true })
window.addEventListener('keydown', (e) => {
  if ($('gmPanel') || $('stronghold') || $('tradeHall')) return
  if ($('auraTray')) return
  if (!$('loading').hidden || $('phials') || $('bench')) return
  if ($('salon')) {
    if (e.code === 'Escape') $('silkBack').click()
    return
  }
  if ($('riftPanel')) {
    if (e.code === 'Escape') $('riftBack').click()
    return
  }
  if ($('astral')) {
    if (e.code === 'Escape') $('leaveStars').click()
    return
  }
  if (e.repeat) return
  unlock()
  const k = e.code
  if (document.querySelector('#lexicon')) return
  if (['Space', 'Enter', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(k) && !gear.opened)
    e.preventDefault()
  if (config.active) {
    e.preventDefault()
    if (k === 'Escape') config.finish()
    else if (k in keyActions) config.select(keyActions[k])
    return
  }
  if (gear.opened) {
    if (e.target instanceof HTMLInputElement) {
      if (k === 'Escape') e.target.blur()
      return
    }
    if (!e.repeat) gear.shortcut(k)
    return
  }
  if (paused) {
    if ($('dealer')) {
      if (k === 'Escape') $('leaveShop').click()
      return
    }
    if ($('options').classList.contains('boons')) {
      const index = ['Digit1', 'Digit2', 'Digit3'].indexOf(k)
      if (index >= 0) ($('options').children[index] as HTMLButtonElement)?.click()
      return
    }
    if (
      k === 'Escape' &&
      ($('counter') || ['稍後', '返回'].includes($('options').lastChild?.textContent ?? ''))
    ) {
      ;($('options').lastChild as HTMLElement).click()
      return
    }
    if (k === 'Escape' || k === 'Enter') ($('options').firstChild as HTMLElement)?.click()
    return
  }
  if (k === 'KeyZ' || k === 'KeyX') {
    sip(k === 'KeyZ' ? 0 : 1)
    return
  }
  if (k === 'KeyT' && !dead) {
    starsPage()
    return
  }
  if (k === 'KeyM' && camp && !training) return guide()
  keys.add(k)
  if (k in keyActions) hold(k, keyActions[k])
  if (k === 'Space') dash = true
  if (camp && k === 'Enter') training ? station(2) : start()
  else if (k === 'KeyF' || k === 'Enter') interact()
  if (k === 'KeyC') open('character')
  if (k === 'KeyI' || k === 'KeyG') open(k === 'KeyI' ? 'gear' : 'gems')
  if (k === 'Escape') pause()
})
window.addEventListener('keyup', (e) => {
  keys.delete(e.code)
  held.delete(e.code)
})
function point(e: PointerEvent) {
  const bounds = canvas.getBoundingClientRect()
  mouseX = ((e.clientX - bounds.left) * display.width) / bounds.width
  mouseY = ((e.clientY - bounds.top) * display.height) / bounds.height
  mouse = e.pointerType === 'mouse'
}
let campTap: { id: number; x: number; y: number } | undefined
function campAction() {
  const x = mouseX + cameraX,
    y = mouseY + cameraY
  if (training) return Math.abs(x - 214) < 44 && Math.abs(y - 218) < 48 ? () => station(2) : undefined
  const i = stations.findIndex(
    (s, j) =>
      Math.abs(x - s.x) < (j < 2 ? 36 : 30) && y >= s.y - (j < 2 ? 62 : j === 4 ? 70 : 46) && y <= s.y + 24,
  )
  if (i >= 0) return () => station(i)
  const line = village.conversation(clock, x, y)
  if (line) return () => say(line)
}
window.addEventListener(
  'pointerdown',
  (e) => {
    if (!e.isPrimary) campTap = undefined
  },
  true,
)
canvas.onpointermove = (e) => {
  point(e)
  if (campTap && Math.hypot(e.clientX - campTap.x, e.clientY - campTap.y) > 10) campTap = undefined
}
canvas.onpointercancel = () => {
  campTap = undefined
}
canvas.onpointerup = (e) => {
  if (campTap?.id !== e.pointerId) return
  campTap = undefined
  point(e)
  if (camp) {
    const act = campAction()
    const epoch = layout.epoch
    if (act)
      setTimeout(() => {
        if (epoch === layout.epoch && camp && !paused && !gear.opened) act()
      }, 30)
  }
}
canvas.onpointerdown = (e) => {
  point(e)
  if (camp) {
    if (e.pointerType === 'touch') {
      if (e.isPrimary && campAction()) {
        e.preventDefault()
        campTap = { id: e.pointerId, x: e.clientX, y: e.clientY }
      }
      return
    }
    const action = campAction()
    if (action) return action()
  }
  if (e.pointerType === 'mouse') {
    canvas.setPointerCapture(e.pointerId)
    hold('mouse', e.button === 2 ? 0 : -1)
  }
}
canvas.onlostpointercapture = () => held.delete('mouse')
window.oncontextmenu = (e) => e.preventDefault()
const stick = $('stick')
stick.onpointerdown = (e) => {
  joystick = e.pointerId
  stick.setPointerCapture(joystick)
  moveStick(e)
}
function moveStick(e: PointerEvent) {
  if (joystick !== e.pointerId) return
  const b = stick.getBoundingClientRect(),
    dx = e.clientX - b.x - b.width / 2,
    dy = e.clientY - b.y - b.height / 2,
    d = Math.max(b.width * 0.28, Math.hypot(dx, dy))
  if (Math.hypot(dx, dy) < b.width * 0.05) {
    stickX = stickY = 0
    knob.style.transform = ''
    return
  }
  stickX = dx / d
  stickY = dy / d
  knob.style.transform = 'translate(' + stickX * 65 + '%,' + stickY * 65 + '%)'
}
stick.onpointermove = moveStick
stick.onlostpointercapture = (e) => {
  if (joystick !== e.pointerId) return
  stickX = stickY = 0
  joystick = -1
  knob.style.transform = ''
}
;[$('sword'), ...skillButtons, $('dash')].forEach((b, i) => {
  const code = 'b' + i
  let sx = 0,
    sy = 0
  b.onpointerdown = (e) => {
    if (config.active) return
    mouse = false
    b.setPointerCapture(e.pointerId)
    sx = e.clientX
    sy = e.clientY
    b.classList.add('on')
    if (i === 4) {
      dash = true
      return
    }
    const directional =
      i === 0
        ? ranged(nextHand(gear.stats, combat.alternate).weapon ?? 'sword')
        : ![-1, 1, 3, 6, 14, 17, 21, 23, 28].includes(gear.builds[i - 1].skill)
    const delay = e.pointerType === 'touch' && directional ? 105 : 0
    pointers.set(code, { action: i - 1, id: e.pointerId, ready: performance.now() + delay, aim: NaN })
    if (!delay) hold(code, i - 1)
  }
  b.onpointermove = (e) => {
    const p = pointers.get(code)
    if (!p || p.id !== e.pointerId || Math.hypot(e.clientY - sy, e.clientX - sx) < 10) return
    p.aim = Math.atan2(e.clientY - sy, e.clientX - sx)
    if (!held.has(code)) hold(code, p.action)
    if (queuedId === code) queuedAim = p.aim
  }
  b.onpointerup = (e) => {
    const p = pointers.get(code)
    if (p?.id !== e.pointerId) return
    if (!held.has(code)) hold(code, p.action)
    pointers.delete(code)
    held.delete(code)
  }
  b.onlostpointercapture = (e) => {
    const p = pointers.get(code)
    if (p && p.id !== e.pointerId) return
    if (p && queuedId === code) buffer = 0
    pointers.delete(code)
    held.delete(code)
    b.classList.remove('on')
  }
})
$('use').onclick = interact
$('fate').onclick = () => (camp ? guide() : draft)
$('starsButton').onclick = () => {
  if (config.active) config.finish()
  if (!paused && !gear.opened && !dead) starsPage()
}
$('pause').onclick = pause
$('title').onclick = () => {
  if (camp && !training && !paused && !dead && !gear.opened) story()
}
$('bag').onclick = () => open('gear')
$('gems').onclick = () => open('gems')
window.onblur = () => {
  clear()
  if (!camp) pause()
}
document.onvisibilitychange = () => {
  if (document.hidden) {
    clear()
    if (!camp) pause()
  }
}
let mapRoom: Room | undefined,
  mapState = ''
function minimap() {
  const state = String(room.cleared) + room.site + room.sanctum + room.secured
  if (mapRoom === room && mapState === state) return
  mapRoom = room
  mapState = state
  map.clearRect(0, 0, 130, 94)
  map.fillStyle = '#050b19a6'
  map.fillRect(0, 0, 130, 94)
  const X = rooms.map((r) => r.x),
    Y = rooms.map((r) => r.y)
  const scale = Math.min(19, 112 / (Math.max(...X) - Math.min(...X)), 75 / (Math.max(...Y) - Math.min(...Y)))
  const pos = (a: Room) => [
    Math.round(65 + scale * (a.x - (Math.max(...X) + Math.min(...X)) / 2)),
    Math.round(47 + scale * (a.y - (Math.max(...Y) + Math.min(...Y)) / 2)),
  ]
  map.strokeStyle = '#83796a'
  map.lineWidth = 2
  map.beginPath()
  for (const r of rooms)
    for (const id of r.exits)
      if (id > r.id) {
        const [x, y] = pos(r),
          [u, v] = pos(rooms[id])
        map.moveTo(x, y)
        map.lineTo(u, v)
      }
  map.stroke()
  for (const r of rooms) {
    const [x, y] = pos(r)
    map.save()
    map.translate(x, y)
    const shrink = Math.min(1, scale / 14)
    map.scale(shrink, shrink)
    map.translate(-x, -y)
    map.fillStyle = r === room ? '#fff5b9' : r.id === 8 ? '#fb7557' : r.cleared ? '#4dcbc4' : '#9d94a2'
    map.fillRect(x - 5, y - 4, 10, 8)
    if (!r.cleared && r !== room) {
      map.fillStyle = '#131528'
      map.fillRect(x - 3, y - 2, 6, 4)
    }
    if (!r.cleared && risks[r.id]) {
      map.fillStyle = risks[r.id] === 1 ? '#ff9356' : '#9affe0'
      map.fillRect(x - 2, y - 2, 4, 4)
    }
    if (r.id === 3 && !r.cleared) {
      map.fillStyle = '#d487ff'
      map.fillRect(x - 2, y - 2, 4, 4)
    }
    if (r.beacon && !r.secured) {
      map.fillStyle = '#ffda68'
      map.fillRect(x - 4, y - 1, 8, 2)
      map.fillRect(x - 1, y - 4, 2, 8)
    }
    if (r.site || r.sanctum) {
      map.fillStyle = r.sanctum ? zone().hue : r.site === 'trial' ? '#ff525e' : '#ffca42'
      map.save()
      map.translate(x, y)
      map.rotate(0.785)
      map.fillRect(-3, -3, 6, 6)
      map.restore()
    }
    if (r === room) {
      map.strokeStyle = '#f9d568'
      map.strokeRect(x - 7, y - 6, 14, 12)
    }
    map.restore()
  }
}
let lastTitle = ''
const omen = document.createElement('button')
omen.id = 'portent'
omen.hidden = true
$('ui').append(omen)
omen.onclick = () => {
  if (!paused && !camp && !dead && !gear.opened && !config.active && room.id === 0 && room.cleared)
    rite?.open()
}
function hud() {
  const visible = !!(rite && !rite.done && !rite.fighting && room.id === 0 && room.cleared && !config.active)
  if (omen.hidden === visible) omen.hidden = !visible
  if (!omen.hidden && rite) setText(omen, '✦ ' + rite.title + ' ›')
  fireMine.hidden = (camp && !training) || !combat.mines
  placeFlag.hidden = (camp && !training) || !gear.stats.auras?.some((b) => b.skill === 89)
  if (!fireMine.hidden) setText(fireMine, '引爆 ' + combat.mines)
  if (!placeFlag.hidden) {
    placeFlag.disabled = combat.standard < 3
    setText(placeFlag, '插旗 ' + combat.standard)
  }

  show('ui', !gear.opened && !paused && !dead)
  if (gear.opened || paused || dead) return
  const h = hero(),
    st = gear.stats
  for (const [id, v, max] of [
    ['life', h.hp, st.hp],
    ['mana', h.mp, st.mp],
  ] as const) {
    $(id).style.width = Math.min(100, (v / max) * 100) + '%'
    setText($(id).nextElementSibling!, Math.ceil(v) + ' / ' + Math.round(max))
  }
  const shield = $('aegis')
  shield.hidden = !st.shield
  if (st.shield) {
    const current = Math.ceil(Math.min(combat.shield, st.shield))
    shield.classList.toggle('broken', !current)
    ;(shield.firstElementChild as HTMLElement).style.width = (100 * current) / st.shield + '%'
    setText(
      shield.lastElementChild!,
      '盾 ' +
        current +
        ' / ' +
        st.shield +
        (combat.shieldWait > 0 ? ' · ' + combat.shieldWait.toFixed(1) + 's' : ''),
    )
  }
  setText($('starsButton'), gear.origin < 0 ? (camp ? '選職' : '角色') : '天賦' + (gear.remaining ? '⁺' : ''))
  setText($('lv'), '' + gear.level)
  $('xp').style.width = (gear.xp / gear.next) * 100 + '%'
  const crowd = [h, ...combat.enemies]
  $('commands').style.opacity =
    touch && crowd.some((e) => e.x - cameraX > display.width * 0.74 && e.y - cameraY > display.height * 0.52)
      ? '.73'
      : '1'
  $('stick').style.opacity = crowd.some(
    (e) => e.x - cameraX < display.width * 0.22 && e.y - cameraY > display.height * 0.62,
  )
    ? '.4'
    : '1'
  $('map').style.opacity = h.y > 235 ? '.42' : '.92'
  $('title').style.opacity = stage && room.id === 8 && !won ? '0' : !camp && h.y > 252 ? '.3' : '1'
  const title = camp
    ? training
      ? '試煉場'
      : towns[village.index].name +
        '<small>第 ' +
        (village.index + 1) +
        ' 章</small><span>✦ 航誌 · ' +
        (gear.campaignWins > gear.tale.legacy + gear.tale.paid.length
          ? '回報'
          : (road[gear.campaignWins]?.name ?? '異境')) +
        '</span>'
    : region >= 0
      ? (chart ? chartTitle(chart) : zone().name) +
        '<small>' +
        (chart ? 'T' + chart.tier : '異 境') +
        ' · ' +
        cleared() +
        ' / ' +
        (rooms.length - 1) +
        '</small>'
      : (stage ? '第 ' + depth + ' 章 · ' + (stage.step + 1) : '第 ' + depth + ' 層') +
        '<small>' +
        (room.id === 8 ? zone().boss : zone().name) +
        (gear.gift ? ' ◆' : '') +
        '</small>'
  if (camp) show('bossHp', false)
  if (title !== lastTitle) {
    $('title').toggleAttribute('data-book', camp && !training)
    $('title').innerHTML = title
    lastTitle = title
  }
  show('camp', training)
  if (training) setText($('hint'), '累積傷害 ' + Math.round(combat.dealt) + ' · 再點木樁結束')
  show(
    'fate',
    camp
      ? !training
      : gear.boons.length > 0 || offered >= 0 || choices.length > 0 || traits.length > 0 || bargain >= 0,
  )
  setText(
    $('fate'),
    camp
      ? '◇ 村誌'
      : offered >= 0
        ? '◇ 契約'
        : choices.length
          ? '✦ 選印記 ' + choices.length
          : '✦ 本層 ' + traits.length,
  )
  show('map', !camp && room.id !== 8)
  show('toast', notice > 0)
  show('objective', !camp)
  if (!camp) {
    minimap()
    const boss = combat.enemies.find((e) => e.kind === 6)
    if (boss) {
      $('bossHp').style.setProperty('--hp', Math.max(0, boss.hp / boss.maxHp) * 100 + '%')
      setText(
        $('bossHp'),
        (rite?.fighting ? ['裂王 · ', '', '', '', '契主 · '][rite.id] + zone().boss : zone().boss) +
          '　·　' +
          ['巡狩', '甦醒', '焚天'][boss.phase],
      )
    }
    show('bossHp', !!boss)
    $('bossHp').classList.toggle('campaign', !!stage)
    setText(
      $('objective'),
      rite?.fighting
        ? rite.objective
        : boss
          ? (region === 4 || (region < 0 && depth % 4 === 3)) && boss.exposed > 0
            ? '破綻 · 傷害 +45%'
            : zone().tip
          : stage && room.beacon && !room.secured
            ? (room.cleared ? '中央收集' : stage.objective) +
              stage.mark +
              (room.cleared ? '' : ' · ' + Math.max(1, wave) + '/' + waveCount() + ' 波')
            : hunt > 0
              ? '懸賞 · ' + hunt + ' 殺內擊敗精英'
              : room.trial
                ? '試煉 · ' + Math.ceil(trialLeft) + ' 秒 · 餘敵 ' + combat.enemies.length
                : won
                  ? '王座已破　·　收集戰利品'
                  : room.cleared && room.sanctum
                    ? '中央 · ' + land(region).event
                    : room.cleared && room.site
                      ? '中央 · ' + (room.site === 'trial' ? '血色試煉' : realm(depth).site)
                      : room.cleared
                        ? unlocked()
                          ? '前往王座'
                          : mission() + ' · 循金光前進'
                        : '第 ' +
                          Math.max(1, wave) +
                          ' / ' +
                          waveCount() +
                          ' 波　·　餘敵 ' +
                          combat.enemies.length,
    )
  }
  updatePotions(st)
  const basic = $('sword')
  const hand = nextHand(st, combat.alternate)
  const weapon = gear.equipped[hand === st ? 0 : 8]
  const key = [
    weapon?.code,
    weapon?.legend,
    weapon?.sky,
    weapon?.relic,
    weapon?.abyss,
    weapon?.seal,
    hand.weapon,
    hand.edge,
    st.off,
    st.haste,
    st.attackSpeed,
    st.strike,
    st.fire,
    st.poison,
    st.gift,
    st.area,
    st.damage,
  ].join('/')
  if (basic.dataset.weapon !== key) {
    basic.dataset.weapon = key
    const w = attackInfo(hand)
    basic.dataset.label = w.name.split('·')[1].trim()[0]
    basic.querySelector('.art')!.outerHTML = artwork(weapon ? artId(weapon) : w.icon, weapon, true)
    basic.title = w.name + ' · ' + w.style + ' · 命中回能 ' + w.gain
    basic.setAttribute('aria-label', basic.title)
  }
  basic.classList.toggle('charged', hand.weapon === 'sword' && combat.combo === 2)
  contextual()
  show('use', !!use)
  const current = bonusBuilds()
  ;[...skillButtons, $('dash')].forEach((b, i) => {
    const cd =
      i === 3
        ? combat.dashCd
        : autoOf(current[i]) !== undefined
          ? (combat.meters.get(current[i].id ?? '')?.cd ?? 0)
          : combat.cds[i]
    if (i < 3) {
      const build = current[i],
        img = b.querySelector<HTMLElement>('.art')!
      if (build.skill < 0) {
        b.classList.remove('automatic')
        if (img.hidden) return
        img.hidden = true
        b.title = '尚未指派'
        b.classList.add('empty')
        delete img.dataset.art
        delete b.dataset.cd
        return
      }
      if (img.hidden) {
        img.hidden = false
        b.classList.remove('empty')
      }
      if (img.dataset.art !== String(effect(activeIds[build.skill]))) {
        img.dataset.art = String(effect(activeIds[build.skill]))
        img.style.backgroundPosition = position(effect(activeIds[build.skill]) % 256)
        img.style.backgroundImage =
          effect(activeIds[build.skill]) >= 1024
            ? 'url(./zenith.png)'
            : effect(activeIds[build.skill]) >= 768
              ? 'url(./eclipse.png)'
              : effect(activeIds[build.skill]) >= 512
                ? 'url(./dawn.png)'
                : ''
        b.title = skills[build.skill].name
      }
      b.classList.toggle('automatic', autoOf(build) !== undefined)
      img.style.opacity =
        h.mp < cost(build, h.hp < st.hp * 0.5, st) || h.hp <= bloodCost(build, st, h.hp < st.hp * 0.5)
          ? '.34'
          : '1'
    }
    if (cd > 0) {
      const timer = (Math.ceil(cd * 10) / 10).toFixed(1)
      if (b.dataset.cd !== timer) b.dataset.cd = timer
    } else if (current[i]?.skill === 76 && combat.rage) {
      b.dataset.cd = '怒' + combat.rage
    } else if (b.dataset.cd !== undefined) delete b.dataset.cd
  })
}
const layout = viewport(() => {
  clear()
  combat.cancelBufferedDash()
  mouse = false
  gear.interrupt()
})
const display = new Display(c, touch)
function draw(blend: number) {
  const h = hero(),
    w = display.width,
    v = display.height
  const bound = (a: number, b: number) => (b < 0 ? b / 2 : Math.max(0, Math.min(a, b)))
  const hx = h.x + (h.previousX - h.x) * blend,
    hy = h.y + (h.previousY - h.y) * blend
  cameraX = bound(hx - w / 2, 624 - w)
  cameraY = display.portrait
    ? bound(camp ? 192 - v / 2 : hy - v * 0.54, 416 - v)
    : bound(camp ? Math.max(28, 164 - v / 2) : hy - v * 0.55, 416 - v)
  if (camp && !training) {
    const [l, t, right, bottom] = village.bounds
    cameraX = Math.round(Math.max(l, Math.min(right - w, hx - w / 2)))
    cameraY = Math.round(
      Math.max(
        t,
        Math.min(bottom - v, hy - 214 + (display.portrait ? 192 - v / 2 : Math.max(28, 164 - v / 2))),
      ),
    )
  }
  if (combat.shake > 0 || v >= 415 || w >= 623) {
    c.fillStyle = '#030715'
    c.fillRect(0, 0, w, v)
  }
  c.save()
  c.translate(
    -cameraX + Math.round((Math.random() - 0.5) * combat.shake),
    -cameraY + Math.round((Math.random() - 0.5) * combat.shake),
  )
  if (camp && !training) village.draw(c, clock, h.x, h.y, cameraX, cameraY, w, v)
  else {
    scenery(c, room, clock, depth, !room.cleared, camp)
    if (camp) drawTraining(c)
  }
  illuminate(
    c,
    combat,
    camp && !training ? village.index : -1,
    room,
    depth,
    cameraX,
    cameraY,
    w,
    v,
    blend,
    clock,
  )
  if (!camp && room.cleared && !won) {
    const d = path()
    if (d >= 0) {
      const [x, y] = doors[d]
      const a = Math.atan2(y - h.y, x - h.x)
      const dist = Math.min(53, nearest(x, y) * 0.6)
      c.save()
      c.translate(h.x + Math.cos(a) * dist, h.y + Math.sin(a) * dist)
      c.rotate(a)
      glow(c, 0, 0, 18, '#efb74c', 0.52)
      c.fillStyle = '#ffe59c'
      c.beginPath()
      c.moveTo(7, 0)
      c.lineTo(-6, -5)
      c.lineTo(-2, 0)
      c.lineTo(-6, 5)
      c.fill()
      c.restore()
      if (!rooms[room.exits[d]].site && (room.exits[d] !== 3 || rooms[3].cleared))
        label(
          c,
          room.exits[d] === 8
            ? '王座'
            : rooms[room.exits[d]].cleared
              ? '回廊'
              : ['前進', '獵團 ◇3', '寶庫'][risks[room.exits[d]]],
          x - dirs[d][0] * 32,
          y - dirs[d][1] * 32,
          '#ffe59c',
        )
    }
    for (const [i, id] of room.exits.entries()) {
      if (id === 3 && !rooms[id].cleared) {
        label(c, '懸賞', doors[i][0] - dirs[i][0] * 32, doors[i][1] - dirs[i][1] * 32, '#e4acff')
      }
      if (id < 0 || !rooms[id].site) continue
      const trial = rooms[id].site === 'trial'
      label(
        c,
        trial ? '試煉' : '祈福',
        doors[i][0] - dirs[i][0] * 32,
        doors[i][1] - dirs[i][1] * 32,
        trial ? '#ff9481' : '#ffdc75',
      )
    }
    if (stage && room.beacon && !room.secured) {
      prop(c, 8, cx, cy, 52)
      glow(c, cx, cy - 23, 46, '#ffce75', 0.65)
      label(c, '收集' + stage.mark, cx, cy - 55, '#ffdc75')
    } else if (room.site || room.sanctum) {
      const trial = room.site === 'trial',
        color = trial ? '#ff6153' : zone().hue
      prop(c, trial ? 11 : 8, cx, cy, 52)
      glow(c, cx, cy - 24, 44, color, 0.44 + 0.1 * Math.sin(clock * 4))
      label(c, room.sanctum ? land(region).event : trial ? '血色試煉' : realm(depth).site, cx, cy - 56, color)
    } else if (room.chest) {
      prop(c, 4, cx, cy, 36)
      glow(c, cx, cy - 14, 34, '#ffb835', 0.27)
    }
  }
  const labels: { x: number; y: number }[] = []
  for (const { x, y, item } of room.items) {
    const star = sky(item)
    const color = star?.color ?? (item.relic ? '#96fff1' : rarity[item.rarity])
    if (star) {
      glow(c, x, y - 17, 31, color, 0.46)
      label(c, star.glyph, x, y - 34 + Math.sin(clock * 3) * 2, color, 13)
      c.fillStyle = color
      for (let n = 0; n < 4; n++)
        c.fillRect(
          Math.round(x + 8 * Math.cos(clock * 1.7 + n * 1.57)),
          Math.round(y - 6 + 4 * Math.sin(clock * 1.7 + n * 1.57)),
          2,
          2,
        )
    }
    if (item.relic) {
      glow(c, x, y - 15, 37, color, 0.35)
      label(c, '◆', x, y - 36 + 2 * Math.sin(clock * 3), color)
    }
    glow(c, x, y - 4, 24, color, 0.4)
    c.fillStyle = color
    c.fillRect(x, y - 20 - item.rarity * 6, 1, 20 + item.rarity * 6)
    const id = artId(item),
      art = id % 256,
      texture =
        id >= 1536
          ? onDrop(ancients, './ancients.png')
          : id >= 1280
            ? onDrop(oathPage, './oaths.png')
            : id >= 1024
              ? zenithPage
              : id >= 768
                ? eclipsePage
                : id >= 512
                  ? dawnPage
                  : id >= 256
                    ? cacheArt
                    : atlas,
      size = texture.naturalWidth / cells
    if (size)
      c.drawImage(
        texture,
        (art % cells) * size,
        Math.floor(art / cells) * size,
        size,
        size,
        x - 10,
        y - 17 + Math.sin(clock * 3),
        20,
        20,
      )
    if (crestSheet.naturalWidth && (item.sky || item.relic || item.abyss !== undefined))
      emblems(item).forEach((m, j) => c.drawImage(crestSheet, m * 32, 0, 32, 32, x + 3 - j * 7, y - 5, 8, 8))
    if (room.cleared) {
      const lx = Math.min(cameraX + w - 48, Math.max(cameraX + 48, x))
      let ly = Math.max(y - 27, cameraY + 47)
      while (labels.some((l) => Math.abs(l.x - lx) < 88 && Math.abs(l.y - ly) < 12)) ly += 12
      labels.push({ x: lx, y: ly })
      label(c, badge(item) + item.name, lx, ly, color, 9)
    }
  }
  echoes(c, clock)
  drawDanger()
  rite?.draw(c)
  glow(c, h.x, h.y - 10, 50, '#4dccfe', 0.18)
  const off = combat.usingOff && h.mode === 'attack' && !!gear.equipped[8]
  let silhouette: (() => void) | undefined
  combat.draw(
    c,
    (k, x, y, a, t, state, p, f, elite) => {
      castShadow(c, x, y, k === 6 ? 23 : 12)
      shadow(c, x, y, k === 6 ? 23 : 12)
      if (terrain() >= 0 && (k === 6 || zone().pack.includes(k)))
        foe(c, terrain(), k, x, y, a, t, state, p, f, elite)
      else actor(c, k, x, y, a, t, state, p, f, gear.equipped, off)
      if (!stage && region < 0 && k === 6 && state !== 'dead' && depth % 4 !== 1) {
        const color = zone().hue
        for (let i = -2; i <= 2; i++) {
          const u = x + i * 10,
            v = y - 58 + Math.abs(i) * 4 + Math.sin(t * 3 + i) * 2
          glow(c, u, v, 10, color, 0.55)
          c.fillStyle = color
          c.fillRect(Math.round(u) - 1, Math.round(v) - 2, 3, 5)
          if (depth % 4 === 0) c.fillRect(Math.round(u) - 3, Math.round(v), 7, 1)
        }
      }
      if (k === -1 && state !== 'dead' && state !== 'dash') {
        silhouette = () => {
          c.save()
          c.globalAlpha = 0.58
          actor(c, k, x, y, a, t, state, p, false, gear.equipped, off)
          c.restore()
        }
      }
    },
    blend,
  )
  for (const p of room.props)
    if (p.r && p.y > h.y && Math.abs(p.x - h.x) < p.size * 0.45 && p.y - h.y < p.size) {
      c.globalAlpha = 0.4
      if (terrain() >= 0) scatter(c, terrain(), p)
      else prop(c, p.k, p.x, p.y, p.size)
      c.globalAlpha = 1
    }
  if (camp && !training) village.front(c, h.x, h.y, display.portrait)
  else silhouette?.()
  lightEnd()
  if (Number.isFinite(dragAim)) {
    c.strokeStyle = '#93fbff'
    c.setLineDash([4, 4])
    c.beginPath()
    c.moveTo(h.x, h.y - 10)
    const range =
      Array.from(held.values()).at(-1) === -1 ? attackInfo(nextHand(gear.stats, combat.alternate)).reach : 110
    c.lineTo(h.x + Math.cos(dragAim) * range, h.y - 10 + Math.sin(dragAim) * range)
    c.stroke()
  }
  if (!camp && (display.portrait || combat.enemies.length <= 2))
    for (const e of combat.enemies) {
      const x = e.x - cameraX,
        y = e.y - cameraY
      if (x >= 5 && x < w - 5 && y > 6 && y < v - 4) continue
      const a = Math.atan2(e.y - h.y, e.x - h.x)
      c.save()
      if (display.portrait) {
        // Mark threats at the viewport rim, with a gold flash during wind-up.
        c.translate(cameraX + Math.max(9, Math.min(w - 9, x)), cameraY + Math.max(9, Math.min(v - 9, y - 10)))
      } else c.translate(h.x + Math.cos(a) * 40, h.y - 8 + Math.sin(a) * 40)
      c.rotate(a)
      c.beginPath()
      c.moveTo(6, 0)
      c.lineTo(-4, -5)
      c.lineTo(-2, 0)
      c.lineTo(-4, 5)
      c.closePath()
      c.setLineDash([])
      c.strokeStyle = '#250b21'
      c.lineWidth = 3
      c.stroke()
      c.fillStyle = display.portrait && e.mode === 'wind' ? '#ffdf76' : '#ff715e'
      c.fill()
      c.restore()
    }
  c.restore()
  display.shade()
}
let last = 0,
  acc = 0,
  lastHud = 0,
  stopped = false
function loop(now: number) {
  const ms = now - last
  last = now
  const blocked =
    !!document.getElementById('phials') ||
    paused ||
    config.active ||
    gear.opened ||
    layout.settling ||
    document.hidden
  if (!blocked) adaptLight(ms)
  const resized = display.frame(ms, !blocked)
  if (blocked) {
    acc = 0
    if (!stopped) clear()
    if (resized) draw(0)
  } else {
    acc += Math.max(0, Math.min(0.1, ms / 1000))
    while (acc + 1e-9 >= 1 / 60) {
      update(1 / 60)
      acc = Math.max(0, acc - 1 / 60)
    }
    draw(Math.max(0, 1 - acc * 60))
  }
  if (resized || blocked !== stopped || (!blocked && now - lastHud >= 49)) {
    hud()
    lastHud = now
  }
  stopped = blocked
  requestAnimationFrame(loop)
}
syncLightUI()
base(true)
if (import.meta.env.DEV)
  Object.assign(window, {
    game: {
      collection,
      dressed,
      actor,
      identify,
      get camera() {
        return { x: cameraX, y: cameraY, w: display.width, h: display.height }
      },
      combat,
      gear,
      get room() {
        return room
      },
      get rooms() {
        return rooms
      },
      get depth() {
        return depth
      },
      get runTime() {
        return runTime
      },
      get cleared() {
        return cleared()
      },
      get region() {
        return region
      },
      get seed() {
        return seed
      },
      get ranks() {
        return ranks
      },
      get wave() {
        return wave
      },
      get won() {
        return won
      },
      get paused() {
        return paused
      },
      path,
    },
  })
Promise.all([
  ...(road[selected] ? [loadLand(road[selected].family, road[selected].key)] : []),
  folkReady,
  village.prepare(gear.village),
  actorReady,
  ready,
  cacheArt.decode(),
  zenithPage.decode(),
  eclipsePage.decode(),
  dawnPage.decode(),
  atlas.decode(),
])
  .then(() => {
    if (!gear.failed) {
      const skipped = upgradeOtherSlots(localStorage, gear.slot)
      if (gear.migration || skipped.length)
        say(
          [gear.migration, skipped.length ? '遷移失敗，保留原檔 · 角色 ' + skipped.join('、') : '']
            .filter(Boolean)
            .join(' · '),
        )
      gear.migration = ''
    }
    // The first tappable frame must already have world-space camera coordinates.
    display.frame(0, false)
    draw(0)
    hud()
    show('loading', false)
    requestAnimationFrame(loop)
  })
  .catch(() => {
    $('loading').textContent = '素材讀取失敗，請重新整理'
  })
