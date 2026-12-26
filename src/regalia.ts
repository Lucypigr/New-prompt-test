import { dreams, summitSource } from './summit'
import { province } from './frontier'
import { designs, acts, gates, trades, penalties, grades, routeOf } from './myths'
import { supports } from './combat'
import type { Item, Mod } from './items'
import type { Weapon } from './weapons'
import { regions } from './rifts'
import { realms } from './realms'
// Sprite numbers are only for presentation. Saves use permanent base and pact IDs.
const names = [
  '潮痕長鋒 祈雨長杖 夜蠍短刺 破城斧 鐘樓槌',
  '掘墓面具 丹砂冠 北風戰盔 靈媒兜帽 海蛇盔',
  '堤衛胸鎧 焦皮大衣 雪貂裘 祭鐘禮服 刺鰭板甲',
  '鐵釘拳套 沙蠶手衣 捕鯨護腕 白骨掌甲 導雷指環甲',
  '鉛底戰靴 雲帆短靴 獵潮長靴 葬花足具 琥珀脛甲',
  '鹽鐵戒 石榴石戒 霧銀戒 綠髓戒 雷紋戒',
  '獅首墜 日蝕盤 風鈴墜 白鴉符 玻璃心盒',
]
const properties: Mod[][] = [
  [
    ['crit', 0.06],
    ['mp', 20],
    ['poison', 0.23],
    ['area', 0.14],
    ['damage', 0.16],
  ],
  [
    ['hp', 18],
    ['fire', 0.19],
    ['cold', 0.2],
    ['mp', 21],
    ['poison', 0.19],
  ],
  [
    ['armor', 0.08],
    ['leech', 0.012],
    ['hp', 25],
    ['regen', 1.5],
    ['armor', 0.065],
  ],
  [
    ['damage', 0.11],
    ['haste', 0.095],
    ['crit', 0.055],
    ['leech', 0.011],
    ['shock', 0.2],
  ],
  [
    ['armor', 0.05],
    ['speed', 0.11],
    ['haste', 0.07],
    ['regen', 1.4],
    ['hp', 16],
  ],
  [
    ['armor', 0.035],
    ['fire', 0.18],
    ['cold', 0.18],
    ['poison', 0.18],
    ['shock', 0.18],
  ],
  [
    ['area', 0.11],
    ['leech', 0.01],
    ['speed', 0.08],
    ['mp', 18],
    ['crit', 0.05],
  ],
]
export const additions = names.map((row, slot) =>
  row.split(' ').map((name, i) => ({
    name,
    code: [
      'tide',
      'rain',
      'scorpion',
      'siege',
      'belfry',
      'grave',
      'cinnabar',
      'north',
      'medium',
      'serpent',
      'levee',
      'char',
      'ermine',
      'vest',
      'fin',
      'nail',
      'silk',
      'harpoon',
      'palm',
      'coil',
      'lead',
      'sail',
      'hunter',
      'flower',
      'amber',
      'salt',
      'garnet',
      'mist',
      'jade',
      'spark',
      'lion',
      'disc',
      'chime',
      'raven',
      'heart',
    ][slot * 5 + i],
    mod: properties[slot][i],
    art: 256 + slot * 5 + i,
    cap: slot === 0 ? [4, 5, 4, 5, 4][i] : slot === 2 ? 6 : slot >= 5 ? 0 : 4,
    model: slot ? 1 + (i % 2) : [1, 2, 3, 4, 5][i],
    attack: slot ? undefined : (['sword', 'staff', 'dagger', 'axe', 'hammer'] as Weapon[])[i],
  })),
)
export type Seal = {
  design?: (typeof designs)[number]
  id: string
  name: string
  base: string
  zone: number
  style: string
  desc: string
  price: Mod
  slot: number
  art: number
}
function seal(
  id: string,
  name: string,
  base: string,
  zone: number,
  style: string,
  desc: string,
  price: Mod,
): Seal {
  const slot = additions.findIndex((row) => row.some((b) => b.code === base))
  return { id, name, base, zone, style, desc, price, slot, art: 0 }
}
export const seals = [
  seal('quake', '地脈回音', 'belfry', 1, '重擊', '重槌、重斬或地裂首擊在落點延遲震爆 58%', ['haste', -0.09]),
  seal('wildfire', '燈盡千家', 'garnet', 7, '燃燒', '火擊將灼傷的七成傳給附近三敵', ['hp', -10]),
  seal('reservoir', '沉船水密艙', 'levee', 5, '防禦', '受擊以能量抵掉四成傷害，每點消耗一能量', [
    'damage',
    -0.08,
  ]),
  seal('thaw', '囚雪之眼', 'north', 4, '控冰', '冰擊再中冰緩敵人時定身小怪或使強敵感電', ['hp', -9]),
  seal('streak', '雙生節拍', 'tide', -1, '連擊', '每次普攻首擊暴擊時，施放一次四成威力的環斬', ['hp', -8]),
  seal('raincall', '七港引航', 'rain', 6, '圖騰', '圖騰首次命中向四方放出小型飛彈', ['damage', -0.06]),
  seal(
    'venombank',
    '千針毒囊',
    'scorpion',
    0,
    '疊毒',
    '對已有毒素的敵人施毒時，堆疊上限提高至單擊的 2.5 倍',
    ['hp', -11],
  ),
  seal('undertow', '回港索', 'siege', -2, '聚怪', '普攻把非首領向自己拉回，取代擊退', ['haste', -0.06]),
  seal('mourn', '黑帷宴客', 'grave', 2, '詛咒', '命中受詛咒敵人時引發一次幽爆，威力 44%', ['damage', -0.06]),
  seal('charcoal', '不熄神龕', 'cinnabar', 7, '燃燒', '命中燃燒目標刷新灼傷至至少三秒', ['hp', -9]),
  seal('heir', '代行者', 'medium', 2, '召喚', '幽魂與弓靈繼承正向施放速度，至多加速 60%', ['damage', -0.08]),
  seal('molt', '換骨之舌', 'serpent', 0, '毒冰', '以冰命中中毒敵人時詛咒兩秒', ['hp', -8]),
  seal(
    'bloodwell',
    '餘命為薪',
    'char',
    -4,
    '低血',
    '半血以上施法再付 4 生命回 5 能量，半血以下技能首擊追加 55% 火爆',
    ['haste', -0.08],
  ),
  seal('snowdrift', '極夜回身', 'ermine', 4, '閃避', '閃避起點爆發冰霜，閃避冷卻增加 20%', ['damage', -0.04]),
  seal('echo', '暗潮經卷', 'vest', 6, '觸發', '普攻首擊花費 6 能量於敵足下召喚一次 75% 雷爆', ['hp', -12]),
  seal('briar', '沉礁倒刺', 'fin', 5, '反擊', '受傷時向近身敵人反射實受傷害的 120%', ['haste', -0.08]),
  seal('fault', '沉城鉚釘', 'nail', 1, '重擊', '重槌或地裂命中時暴露護甲 0.65 秒', ['hp', -10]),
  seal('weaver', '織雷線', 'silk', -3, '觸發', '技能首次暴擊返還所有快捷技能 0.16 秒冷卻', ['damage', -0.07]),
  seal('shard', '折光魚叉', 'harpoon', 5, '投射', '投射技能首次命中射出兩枚 45% 碎片，每次施法限一次', [
    'haste',
    -0.08,
  ]),
  seal('gravehand', '拾骨人', 'palm', 2, '召喚', '召喚物首擊詛咒敵人三秒，每次召喚一次', ['hp', -8]),
  seal('relay', '風暴轉運', 'coil', 6, '連鎖', '雷屬性命中多跳兩次，逐跳衰減', ['damage', -0.09]),
  seal('anchor', '千斤墜', 'lead', 1, '防守', '受擊免除擊退並將一半實受傷害轉為能量', ['haste', -0.1]),
  seal('squall', '追電之帆', 'sail', -3, '閃避', '閃避後一秒內普攻首擊附帶 50% 電爆', ['hp', -9]),
  seal('snare', '苔下獵場', 'hunter', 3, '陷阱', '陷阱首擊留下延遲 0.6 秒的 65% 冰爆', ['damage', -0.07]),
  seal('pilgrim', '歸途餘香', 'flower', -1, '回復', '閃避消耗 9 能量回復 5 生命，禁療時不觸發', [
    'damage',
    -0.06,
  ]),
  seal('carapace', '蜜蠟封瓶', 'amber', 3, '低血', '半血以下受擊時無敵延長至 0.72 秒', ['hp', -8]),
  seal('piercer', '貫日鹽環', 'salt', -2, '穿透', '投射技能額外穿透兩敵，分裂碎片也生效', ['damage', -0.08]),
  seal('vapour', '霧裡藏鋒', 'mist', 4, '冰暴', '玩家對冰緩敵人的直接命中增加 22 個百分點暴擊率', [
    'hp',
    -11,
  ]),
  seal('sepsis', '淤毒種子', 'jade', 0, '疊毒', '毒素每次疊加延長一秒，最多六秒', ['damage', -0.04]),
  seal('conduct', '天火導體', 'spark', 7, '火雷', '雷系直接命中也會附加灼傷', ['hp', -10]),
  seal('aftershock', '裂獅咆哮', 'lion', -4, '區域', '範圍技能首擊在自身追加一次 46% 震波', ['haste', -0.09]),
  seal('lantern', '殘燈召魂', 'raven', 3, '召喚', '幽魂或弓靈入場時釋放一次 85% 冰爆', ['damage', -0.07]),
].map((s, i) => ({ ...s, art: 291 + i }))
export const oaths: Seal[] = designs.map((d) => {
  const i = d.index,
    { grade, zone } = routeOf(i)
  const b = additions[d.slot][(i % 24) % 5]
  const link = d.link === undefined ? null : supports[d.link]
  const desc = link
    ? '相容技能內建「' + link.name + '」 · ' + link.desc + ' 同系不疊加，依穿戴欄順序每招最多兩個共鳴。'
    : d.trade !== undefined
      ? trades[d.trade][0]
      : gates[d.gate!] + '命中時，' + acts[d.act!] + '。每次施放或普攻限一次。'
  return {
    id: 'oath-' + i,
    base: b.code,
    slot: d.slot,
    name: d.name,
    zone,
    style: link ? link.tags.split(' ')[0] : d.style,
    desc,
    price: penalties[(i + grade) % 5],
    art: 1280 + i,
    design: d,
  }
})
export const archive = [...seals, ...oaths]
// Independent bonus roll, never replaces campaign relics, seals or astral loot.
const pools = Array.from({ length: 4 }, (_, grade) =>
  oaths.filter((s) => routeOf(s.design!.index).grade === grade),
)
export const itinerant = pools[0]
export function discover(zone: number, quality: number, chest: boolean, random = Math.random) {
  const roll = random()
  let grade = -1
  if (chest) {
    if (roll < 0.085) grade = 1
  } else if (zone >= 0 && quality === 2) grade = roll < 0.045 ? 3 : roll < 0.27 ? 2 : roll < 0.31 ? 0 : -1
  else if (zone >= 0 && quality === 1) grade = roll < 0.022 ? 2 : roll < 0.03 ? 0 : -1
  else if (quality === 2) grade = roll < 0.18 ? 1 : roll < 0.26 ? 0 : -1
  else if (roll < (quality === 1 ? 0.012 : 0.00055)) grade = 0
  if (grade < 0) return
  const pool = grade < 2 ? pools[grade] : pools[grade].filter((s) => s.zone === province(zone))
  return pool[Math.floor(random() * pool.length)]
}
// Hunt trophies use the formal base equipment art. Keep them outside all general/town pools.
export const trophies = [
  seal('forge-vow', '熾爐背誓', 'char', 78, '鑄日會', '護盾耗盡時，地面傷害降低 35%', ['haste', -0.06]),
  seal('dusk-star', '暮星回聲', 'disc', 99, '遺星庭', '直接命中蓄力中的敵人增傷 42%', ['hp', -9]),
].map((s) => ({ ...s, art: additions[s.slot].find((b) => b.code === s.base)!.art }))
export const byId = new Map([...archive, ...trophies, ...dreams].map((s) => [s.id, s]))
export const pact = (it?: Item | null) => (it?.seal ? byId.get(it.seal) : undefined)
export const sourceOf = (s: Seal) =>
  dreams.includes(s)
    ? summitSource(dreams.indexOf(s))
    : s.id === 'forge-vow'
      ? '鑄日會 · 封爐之戰'
      : s.id === 'dusk-star'
        ? '遺星庭 · 無時審判'
        : s.design
          ? ['常見', '流派核心', '稀有', '終局限定'][routeOf(s.design.index).grade] +
            ' · ' +
            grades[routeOf(s.design.index).grade] +
            ' · ' +
            [
              '世界掉落、潮市輪售',
              '寶箱與戰役首領',
              regions[s.zone].name + ' · 精英或首領',
              regions[s.zone].name + ' · 首領限定',
            ][routeOf(s.design.index).grade]
          : s.zone < 0
            ? realms[-s.zone - 1].boss
            : regions[s.zone].name + ' · ' + regions[s.zone].boss
export const description = (it?: Item | null) => {
  const s = pact(it)
  return s ? s.style + '｜' + s.desc + ' · 來源 ' + sourceOf(s) : ''
}
export function prize(region: number, depth: number, random = Math.random) {
  const zone = region < 0 ? -1 - ((depth - 1) % 4) : region
  const pool = seals.filter((s) => s.zone === province(zone))
  return random() < 0.32 ? pool[Math.floor(random() * pool.length)] : undefined
}
