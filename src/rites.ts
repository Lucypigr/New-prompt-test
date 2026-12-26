import { names, mastery } from './portents'
import { seals } from './forge'
import { generate, relic } from './items'
import { summitBases } from './summit'
import { discover, itinerant } from './regalia'
import type { Inventory } from './inventory'
import type { Combat } from './combat'
import { cx, cy, walk, type Room } from './world'
import { formation } from './encounters'
import './rites.css'

const rules = [
  '先清裂獸與精英，再決定封口或追殺裂王。守住中央星環可削弱裂王。擊敗牠才有裂界寶藏。',
  '選擇祭品。每殺一敵蓄一點，身在金環再得一點。清場後用祭能兌換一組工藝石，餘額消散。',
  '淺掘取得防具，深鑿喚醒守衛領主。金圈守衛會治療護衛，優先擊破。限時內完工多得餘燼。',
  '先選植株，再選摘取部位。藤蔓會分裂，花群會回血。結晶換工藝石，留種可收穫特殊底材。',
  '每輪清場可領走全部報酬，續約則敵人更強。第三輪領主守護誓印。陣亡、回村或重讀失去全部未領報酬。',
]
const colors = ['#94dfff', '#ffca73', '#ffe9b6', '#96f8c0', '#dfb1ff']
type Choice = [string, () => void]
type Host = {
  gear: Inventory
  combat: Combat
  room: Room
  depth: number
  tier: number
  touch: boolean
  menu: (name: string, info: string, choices: Choice[]) => void
  say: (s: string) => void
}
export class Rite {
  fighting = false
  done = false
  round = 0
  energy = 0
  private elapsed = 0
  private leaf = 0
  private risk = 0
  private split = false
  private rank: number
  private anchor?: Combat['enemies'][number]
  private x = cx
  private y = cy
  constructor(
    readonly id: number,
    private h: Host,
  ) {
    this.rank = h.tier ? mastery(id, h.gear.atlas.nodes) : 0
  }
  get title() {
    return names[this.id]
  }
  private get intro() {
    return !(this.h.gear.learned & (1 << this.id))
  }
  private get inside() {
    const u = this.h.combat.hero
    return Math.hypot(u.x - this.x, u.y - this.y) <= 68
  }
  private panel(body: string, list: Choice[]) {
    if (this.done) return
    const extra =
      this.round && !this.fighting && this.rank >= 2
        ? '\n專精另加 2 餘燼' + (this.rank >= 4 ? '及所選工藝石 ×1' : '')
        : ''
    this.h.menu(this.title, body + extra, list)
    const el = document.getElementById('dialog')!
    el.dataset.rite = String(this.id)
    el.style.setProperty('--tone', colors[this.id])
    el.style.setProperty('--scene', (100 * [29, 9, 14, 5, 1][this.id]) / 99 + '%')
  }
  guide(back: () => void) {
    this.panel('守燈人　·　' + rules[this.id] + '\n尚未開戰可離開。開戰後撤離或陣亡會失去本次事件獎勵。', [
      ['知道了', back],
    ])
  }
  open() {
    if (this.done || this.fighting || this.round) return
    const { gear, tier } = this.h
    const start =
      (risk = 0) =>
      () => {
        this.risk = risk
        this.begin()
      }
    const grow = (leaf: number) => () => {
      this.leaf = leaf
      this.panel(
        (leaf ? '夜蘭每三秒恢復生命。' : '棘藤母株半血時分裂。') + '\n選擇收成，清除突變群後收取。',
        [
          [tier ? (leaf ? '採淵核' : '採爐晶') : '採增詞石', start()],
          [leaf ? '留種 · 星鑄首飾' : '留種 · 凝固防具', start(1)],
          ['重選植株', () => this.open()],
        ],
      )
    }
    const plans: Choice[][] = [
      [['撕開裂隙', start()]],
      [
        ['奉上微光 · 無消耗', start()],
        ['獻當前生命 20% · 祭能 +4', start(1)],
      ],
      [
        ['淺掘 · 甲胄', start()],
        ['深鑿 · 星蝕武器', start(1)],
      ],
      [
        ['分裂棘藤', grow(0)],
        ['再生夜蘭', grow(1)],
      ],
      [['簽下首輪 · 2 餘燼', start()]],
    ]
    const list = plans[this.id]
    if (this.intro)
      list.push([
        '略過教學',
        () => {
          if (gear.settlePortent(this.id, false)) this.open()
          else this.h.say('寫入失敗')
        },
      ])
    else list.push(['查看規則', () => this.guide(() => this.open())])
    list.push([
      '安全離開',
      () => {
        this.done = true
        this.h.say('事件已關閉 · 可繼續探索')
      },
    ])
    this.panel(
      (this.intro
        ? '守燈人　·　' + rules[this.id]
        : [
            '擊破裂獸，追獵裂王',
            '站在金環內擊殺可獲雙倍祭能',
            '18 秒內完工額外獲得 3 餘燼',
            '選植株，再選收成',
            '續約失敗將失去未領報酬',
          ][this.id]) + (tier ? '\n星途專精 ' + this.rank + '/5 · T' + tier : '\n初探 · 主線獎勵每角色一次'),
      list,
    )
  }
  private begin() {
    if (this.fighting || this.done) return
    const { combat: c, room, depth, tier, touch, say } = this.h
    const i = this.id
    this.round++
    this.fighting = true
    room.cleared = false
    this.elapsed = 0
    const boss = (i === 0 && this.round === 2) || (i === 2 && this.risk) || (i === 4 && this.round === 3)
    const count =
      (boss ? 1 : i === 1 ? 6 : i === 4 ? 2 + this.round : 4) +
      Number(this.rank >= 4) +
      Number(i === 2 && !!boss) * 2
    if (!walk(room, c.hero.x, c.hero.y, 7, true)) c.reset(cx, cy)
    c.escortLimit = 8
    const points = formation(count, c.hero, (x, y) => walk(room, x, y, 12, true), Math.random, touch)
    if (!points.length) {
      this.stop()
      say('此處無法開戰')
      return
    }
    if (i === 1 && this.risk) {
      c.hero.hp = Math.max(1, c.hero.hp * 0.8)
      this.energy = 4
    }
    const packs = [
      [3, 2, 0, 3],
      [0, 1, 0, 4, 0, 3],
      [5, 1, 4, 0],
      [this.leaf ? 4 : 3, 3, 2, 0],
      [5, 2, 3, 1, 0],
    ]
    points.forEach(({ x, y }, j) => {
      const king = !!boss && !j
      const k = king ? 6 : packs[i][j % packs[i].length]
      c.spawn(k, x, y, depth, !king && ((!j && i !== 1) || (this.rank >= 4 && j === points.length - 1)))
      const e = c.enemies.at(-1)!
      if (!j) this.anchor = e
      e.hp = e.maxHp *=
        (tier ? 1 + tier * 0.04 : king ? 0.24 : 0.59) *
        (this.rank >= 3 ? 0.85 : 1) *
        (this.rank === 5 && !j ? 0.8 : 1) *
        (i === 4 ? 1 + (this.round - 1) * 0.32 : 1)
    })
    if (i === 2 && this.risk && this.anchor) {
      this.x = this.anchor.x
      this.y = this.anchor.y
      this.anchor.root = 18
    }
    say(this.objective)
  }
  get objective() {
    return [
      this.round === 1 ? '擊破裂獸與精英' : this.inside ? '裂王破綻 · 傷害 +45%' : '站入星環削弱裂王',
      '祭能 ' + this.energy + '/18 · ' + (this.inside ? '獻祭 ×2' : '入環加倍'),
      (this.risk && this.anchor!.hp > 0 ? '先破金圈守衛' : '清除護衛') +
        ' · ' +
        Math.max(0, Math.ceil(18 - this.elapsed)) +
        ' 秒加賞',
      this.leaf ? '夜蘭 · 集火阻止再生' : '棘藤 · 留意分裂',
      '契約 ' + this.round + '/3 · 敗亡失去報酬',
    ][this.id]
  }
  kill() {
    if (this.id === 1) this.energy = Math.min(18, this.energy + (this.inside ? 2 : 1))
  }
  draw(c: CanvasRenderingContext2D) {
    if (
      !this.fighting ||
      !(
        this.id === 1 ||
        (this.id === 0 && this.round === 2) ||
        (this.id === 2 && this.risk && this.anchor && this.anchor.hp > 0)
      )
    )
      return
    c.save()
    c.strokeStyle = c.fillStyle = colors[this.id]
    c.globalAlpha = 0.76
    const r = this.id === 2 ? 24 : 68
    c.beginPath()
    c.arc(this.x, this.y, r, 0, 2 * Math.PI)
    c.stroke()
    c.globalAlpha = this.inside ? 0.12 : 0.055
    c.fill()
    c.globalAlpha = 0.95
    c.setLineDash([5, 12])
    c.lineDashOffset = -this.elapsed * 10
    c.beginPath()
    c.arc(this.x, this.y, r - 4, 0, 2 * Math.PI)
    c.stroke()
    c.restore()
  }
  tick(dt: number) {
    const { combat: c, depth } = this.h
    const a = this.anchor!
    this.elapsed += dt
    if (this.id === 0 && this.round === 2 && this.inside) a.exposed = Math.max(0.2, a.exposed)
    if (this.id === 2 && this.risk && a.hp > 0)
      for (const e of c.enemies) if (e !== a) e.hp = Math.min(e.maxHp, e.hp + e.maxHp * dt * 0.16)
    if (this.id === 3) {
      if (this.leaf && this.elapsed % 3 < dt)
        for (const e of c.enemies) e.hp = Math.min(e.maxHp, e.hp + e.maxHp * 0.23)
      if (!this.leaf && !this.split && a.hp <= a.maxHp / 2) {
        this.split = true
        for (const d of [-1, 1]) c.escort(3, a.x + d * 35, a.y, depth)
      }
    }
    if (c.enemies.length) return
    this.fighting = false
    this.resolve()
  }
  private stop() {
    this.done = true
    this.fighting = false
    this.h.room.cleared = true
    this.h.combat.escortLimit = Infinity
  }
  private resolve() {
    const { tier } = this.h
    const take = (s: number, n: number, m: number) => () => this.claim(s, n, m)
    const more = () => this.begin()
    const out: Choice = ['放棄報酬離開', () => this.stop()]
    if (this.id === 0 && this.round === 1)
      return this.panel('精英已倒下。封口保留接孔石，或進入星環削弱裂王，奪取裂界遺物武器。', [
        ['追獵裂王', more],
        ['封口 · 接孔石', take(6, 1, 0)],
      ])
    if (this.id === 1) {
      const n = Math.floor(this.energy / 3)
      const choices: Choice[] = [
        ['接孔石 ×' + n, take(6, n, 0)],
        ['增詞石 ×' + n, take(2, n, 0)],
      ]
      if (this.energy >= 9) choices.push([tier ? '爐晶 ×2' : '點金石 ×2', take(tier ? 16 : 8, 2, 0)])
      this.panel('祭能 ' + this.energy + '　·　任選一份。每三點換一枚，九點開放珍品。', choices)
      return
    }
    if (this.id === 4 && this.round < 3) {
      const m = this.round === 1 ? 2 : 6
      return this.panel(
        '已累積 ' +
          m +
          ' 餘燼。續約增加敵人生命，失敗全失。' +
          (this.round === 1 ? '下一輪可領 6 餘燼。' : '擊敗領主可領 12 餘燼與誓印裝備。'),
        [
          ['領取離開', take(4, 1, m)],
          ['續約 · 第 ' + (this.round + 1) + ' 輪', more],
        ],
      )
    }
    const s = [tier ? 17 : 8, 0, 5, tier ? (this.leaf ? 17 : 16) : 2, 4][this.id]
    const m = this.id === 4 ? 12 : this.id === 2 && this.elapsed <= 18 ? 3 : 0
    const n = this.id === 3 && !this.risk ? 2 : 1
    this.panel(
      [
        '裂王已殞 · 裂界遺物武器',
        '',
        '封印解除 · ' + (this.risk ? '星蝕武器' : '護甲'),
        this.risk ? '採收完成 · ' + (this.leaf ? '星鑄首飾' : '凝固防具') : '採收完成',
        '契約履行 · 誓印裝備',
      ][this.id] +
        '\n' +
        seals[s][0] +
        ' ×' +
        n +
        (m ? '　餘燼 +' + m : '') +
        (this.id === 3 && !this.risk ? '' : ' · 裝備請在原地拾取。'),
      [['領取離開', take(s, n, m)], out],
    )
  }
  private claim(stone: number, count: number, embers: number) {
    if (this.done || this.fighting) return
    const { gear: g, room, combat: c, tier, depth, say } = this.h
    const i = this.id
    const level = tier ? Math.min(35, 15 + tier) : Math.min(30, Math.max(12, g.level))
    const rare = (slot: number, base: number, sky?: 'eclipse' | 'cast' | 'frozen') =>
      generate(depth, 2, slot, g.builds, {
        rarity: 2,
        level,
        sky,
        code: tier >= 15 && Math.random() < 0.35 ? summitBases[base].code : undefined,
      })
    const loot = () => {
      if (i === 0 && this.round === 2) return relic(rare(0, 1), depth)
      if (i === 2) return this.risk ? rare(0, 0, 'eclipse') : rare(2, 4, 'frozen')
      if (i === 3 && this.risk) return this.leaf ? rare(6, 6, 'cast') : rare(1, 3, 'frozen')
      if (i === 4 && this.round === 3) {
        const s =
          discover(tier ? c.region : -1, 2, false) ?? itinerant[Math.floor(Math.random() * itinerant.length)]
        return generate(depth, 2, s.slot, g.builds, { seal: s.id, level })
      }
    }
    const item = loot()
    embers += this.rank >= 2 ? 2 : 0
    count += Number(this.rank >= 4)
    if (!g.settlePortent(i, !tier, stone, count, embers)) {
      this.panel('無法寫入，未發放報酬。請檢查儲存空間。', [['離開', () => this.stop()]])
      return
    }
    this.stop()
    if (item) room.items.push({ x: c.hero.x, y: c.hero.y, item })
    say(
      seals[stone][0] +
        ' ×' +
        count +
        (embers ? ' · 餘燼 +' + embers : '') +
        (item ? ' · 拾取 ' + item.name : ''),
    )
  }
}
