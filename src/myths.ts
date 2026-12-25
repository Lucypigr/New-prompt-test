import type { Mod } from './items'
import type { Stats } from './combat'

// Row offsets also identify the pixel artwork. Released rows are append-only.
export type Design = {
  name: string
  slot: number
  index: number
  style: string
  link?: number
  gate?: number
  act?: number
  trade?: number
}
export const designs: Design[] = []
function links(slot: number, indices: number[], names: string) {
  names
    .split(' ')
    .forEach((name, i) => designs.push({ name, slot, index: slot * 24 + i, style: '共鳴', link: indices[i] }))
}
links(
  0,
  [0, 1, 3, 7, 11, 12, 14, 18, 23, 27, 60, 84, 87, 90],
  '破雲列星 拔山釘 千刃岔路 烏雷獠牙 遲暮挽鐘 攬月鋒 霆下凍土 鐵棺栓 開城令 最後一息 飲紅斷浪 斬去虹霓 逆鱗鋸 首刑官',
)
links(
  1,
  [92, 8, 20, 24, 25, 32, 35, 37, 47, 65, 67, 89, 93, 103],
  '骸王之冕 長夢燈 引罪者 餓神假面 山不移 歲星迸裂 雪盲兜 促生咒 枯冬化石 寂月王權 封靈雪冠 灰鷹視界 代罪祭羊 璇璣司',
)
links(
  2,
  [13, 4, 15, 21, 29, 31, 36, 39, 49, 64, 69, 80, 81, 102],
  '千傷祈衣 四境帷幕 孿生之巢 針眼囚衣 啜露者 靜夜鐵律 祭火殮衣 垂死微光 赦免白袍 霜鐵絞索 匱乏聖所 昏黃壁垣 噬月舊皮 合唱者之衣',
)
links(
  3,
  [61, 2, 10, 22, 28, 34, 46, 48, 52, 53, 55, 57, 91, 105],
  '斷層之握 千河導索 鳴墓手 疾雨飛梭 斑斕腐觸 埋日 火葬師 失控腺體 藏雷掌 刺棘鳥籠 狹谷弦 手心烈蕊 鐵城鑿 飲川',
)
links(
  4,
  [38, 9, 16, 17, 26, 30, 33, 50, 51, 54, 56, 58, 59, 79],
  '隕星步 追晝逐夜 獵風鰭 回首渡鴉 失足雷 火線彼岸 鏡壁迴聲 巡禮逆旅 刻漏之踵 漫潮舟 沉錨之刑 留霜 過陣無痕 踏裂星關',
)
links(
  5,
  [99, 6, 19, 62, 63, 66, 68, 76, 77, 78, 85, 86, 88, 94],
  '歸海潮 冷焰輪轉 熔雪花 雷懼 燈芯餘骨 操偶師 界碑 白日群鴉 縛魂結 獄冬 無候之年 腐土之心 幽蝕滿月 不眠獵犬',
)
links(
  6,
  [98, 5, 82, 83, 95, 96, 97, 100, 101, 104, 106, 107, 108, 109],
  '澄心匣 第二聲禱詞 三次叩門 兩岸同咒 柴母 極北初雪 飛弧瓶 井下火藥 不倒戰旗 病樹之籽 七面冰棱 雙岔雷樁 餘燼沙漏 借來的明天',
)
export const gates = [
  '雙持普攻',
  '重槌或戰斧普攻',
  '召喚物',
  '近戰技能',
  '投射技能',
  '引導技能',
  '陷阱',
  '圖騰',
  '暴擊',
  '對燃燒目標',
  '低於半血',
  '對受詛咒目標',
  '持有護盾時',
  '戰鬥中護盾耗盡時',
  '閃避後一秒內施放的普攻',
  '對中毒目標',
  '火焰',
  '冰霜',
  '閃電',
  '毒素',
  '近距離（45 內）',
  '遠距離（90 外）',
  '對精英或首領',
  '能量低於三成',
  '常駐增益生效時',
  '對冰緩目標',
  '對感電目標',
  '範圍技能',
]
export const acts = [
  '0.32 秒後引爆 46% 火環',
  '引發 40% 冰霜震波',
  '分出兩道各 32% 的雷針',
  '在腳下爆發 55% 幽環',
  '暴露目標護甲 1.2 秒',
  '給目標施加三秒詛咒',
  '回復最多 6 點護盾',
  '回復 4 能量',
  '縮短閃避冷卻 0.24 秒',
  '向外釋放四枚 24% 毒刺',
  '使目標感電 2 秒',
  '使目標冰緩 2.5 秒',
]
export const trades: [string, (s: Stats) => void][] = [
  [
    '雙持時以 15% 技能施速換 32% 雙持普攻加成',
    (s) => {
      if (s.off) {
        s.haste *= 0.85
        s.duet += 0.32
      }
    },
  ],
  [
    '放棄全部護盾，每 1 點換 0.6% 召喚傷害，最多 60%',
    (s) => {
      s.minion += Math.min(0.6, s.shield * 0.006)
      s.shield = 0
    },
  ],
  [
    '卸去一半護甲值，將犧牲量的 65% 化作護盾，最多 85',
    (s) => {
      const n = Math.floor(s.defense / 2)
      s.defense -= n
      s.shield += Math.min(85, Math.floor(n * 0.65))
    },
  ],
  [
    '將玩家暴擊率的一半交給召喚物，最多轉移 20%',
    (s) => {
      const n = Math.min(0.2, Math.max(0, s.crit / 2))
      s.crit -= n
      s.minionCrit += n
    },
  ],
  [
    '消耗一半閃避值，每 100 點犧牲量增加 20% 移速，最多 24%',
    (s) => {
      const n = Math.floor(s.evasion / 2)
      s.evasion -= n
      s.speed += Math.min(0.24, n * 0.002)
    },
  ],
  [
    '犧牲 20% 生命上限，獲得等量護盾，至多 95',
    (s) => {
      const n = Math.floor(s.hp * 0.2)
      s.hp -= n
      s.shield += Math.min(n, 95)
    },
  ],
  [
    '以四分之一能量上限換取常駐增幅，每點 1%，最多 35%',
    (s) => {
      const n = Math.floor(s.mp / 4)
      s.mp -= n
      s.hymn += Math.min(0.35, n * 0.01)
    },
  ],
  [
    '每 100 護甲值增加 18% 攻擊傷害，最多 54%，無法獲得被動閃避',
    (s) => {
      s.strike += Math.min(0.54, s.defense * 0.0018)
      s.evasion = 0
    },
  ],
  [
    '每 80 護盾增加 20% 法術傷害，最多 45%，護盾回充延遲縮減歸零',
    (s) => {
      s.magic += Math.min(0.45, s.shield * 0.0025)
      s.delayCut = 0
    },
  ],
  [
    '放棄額外投射物屬性，每枚換取 24% 持續傷害，最多三枚',
    (s) => {
      s.affliction += Math.min(3, Math.max(0, s.projectiles)) * 0.24
      s.projectiles = 0
    },
  ],
  [
    '犧牲 12% 生命上限，將一半正向施速加至召喚攻速，最多 30%',
    (s) => {
      s.hp = Math.ceil(s.hp * 0.88)
      s.command += Math.min(0.3, Math.max(0, s.haste - 1) * 0.5)
    },
  ],
  [
    '同時穿戴兩枚戒指，護甲值與閃避值各自補足另一項的 25%，至多各 45',
    (s) => {
      const n = s.defense
      s.defense += Math.min(45, Math.floor(s.evasion / 4))
      s.evasion += Math.min(45, Math.floor(n / 4))
    },
  ],
  [
    '將一半正向火傷加成轉作閃電，另獲相同冰霜加成，每項最多 40%',
    (s) => {
      const n = Math.min(0.4, Math.max(0, s.fire / 2))
      s.fire -= n
      s.cold += n
      s.shock += n
    },
  ],
  [
    '每 10% 玩家暴擊率增加 5% 觸發冷卻縮減，最多 20%，普攻與攻擊技能傷害加成 −15%',
    (s) => {
      s.relayTempo += Math.min(0.2, Math.max(0, s.crit * 0.5))
      s.strike -= 0.15
    },
  ],
]
export const penalties: Mod[] = [
  ['hp', -11],
  ['haste', -0.055],
  ['damage', -0.06],
  ['mp', -8],
  ['speed', -0.035],
]
export const grades = ['旅人', '遠征', '契約', '秘藏']
export const routes = ['世界', '寶箱', '精英', '首領']
export function routeOf(i: number) {
  const row = i % 24,
    slot = Math.floor(i / 24)
  const grade = row < 4 ? 0 : row < 9 ? 1 : row < 20 ? 2 : 3
  const zone = (row + slot * 3) % 8
  return { grade, zone, route: grade === 0 ? 0 : grade === 1 ? 1 : grade === 2 ? 2 : 3 }
}

// Each pair is an explicit hit condition and response. Shared cast tokens prevent recursion.
function vows(slot: number, pairs: number[][], names: string) {
  names.split(' ').forEach((name, j) => {
    const [gate, act] = pairs[j] ?? []
    const trade = j >= 8 ? slot + 7 * (j - 8) : undefined
    designs.push({
      slot,
      index: slot * 24 + 14 + j,
      name,
      gate,
      act,
      trade,
      style: trade === undefined ? gates[gate] : '轉化',
    })
  })
}
vows(
  0,
  [
    [1, 4],
    [0, 2],
    [3, 3],
    [4, 9],
    [5, 10],
    [8, 0],
    [15, 5],
    [22, 8],
  ],
  '破門王 鴉齒雙鳴 無影繞身 飛蛇子嗣 風暴長喉 烈陽末梢 蛇禱 弒王舞 雙刃同盟 玄鐵霸權',
)
vows(
  1,
  [
    [2, 1],
    [6, 5],
    [7, 2],
    [9, 11],
    [11, 7],
    [16, 10],
    [17, 0],
    [24, 4],
  ],
  '冬葬祭官 捕獸鬼面 四方風塔 冰燼輪 噩夢啜飲者 雷火相逢 冷日之冠 唱詩班的裂口 空心王座 鏡宮守夜',
)
vows(
  2,
  [
    [12, 3],
    [13, 6],
    [10, 1],
    [20, 4],
    [21, 7],
    [23, 8],
    [25, 10],
    [26, 11],
  ],
  '紫晶反照 裂甲自癒 垂危寒潮 近衛破口 遠岸甘露 枯井疾行 冰川落電 雷後之雪 城牆化霧 孤弦病衣',
)
vows(
  3,
  [
    [18, 9],
    [19, 0],
    [27, 5],
    [14, 2],
    [0, 6],
    [1, 1],
    [3, 7],
    [8, 4],
  ],
  '蛇雷十指 赤沼引信 有罪之地 瞬電扣 雙刃補縫 凍石之錘 掌心泉 碎鏡者 提線者 犬群飼主',
)
vows(
  4,
  [
    [20, 8],
    [21, 2],
    [14, 5],
    [6, 11],
    [13, 3],
    [12, 0],
    [5, 6],
    [4, 8],
  ],
  '戰圈踏步 遠方鳴笛 逐魂跡 雪中陷坑 破壁歸魂 灰燼行宮 引流脛甲 飛矢隨行 剝風 遠足雙約',
)
vows(
  5,
  [
    [16, 9],
    [17, 5],
    [18, 7],
    [19, 11],
    [9, 2],
    [25, 3],
    [26, 0],
    [15, 10],
  ],
  '火蛇巢 冬咒戒 引雷古井 蛇蛻冰玉 焦土閃弧 霜下幽光 電燃 碧髓雷擊 以血為牆 三色日蝕',
)
vows(
  6,
  [
    [2, 4],
    [7, 11],
    [11, 1],
    [10, 7],
    [22, 5],
    [23, 9],
    [24, 6],
    [27, 2],
  ],
  '渡魂鑿 凍潮哨兵 死者冷息 最後之泉 王之烙印 空瓶毒雨 頌歌修補者 雷網之眼 禱詞的重量 金瞳機關',
)
designs.sort((a, b) => a.index - b.index)
