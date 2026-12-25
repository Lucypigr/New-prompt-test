import { sky, badge, mark } from './astral'
import { protection, astralInfo } from './items'
import { phials } from './phials'
import { gate } from './dawn'
import { inspect } from './lexicon'
import { pairText, needLevel, profile, baseIndex } from './items'
import { marketLevels, thresholds, stages as tiers } from './mines'
import { stock, order, makeGem } from './market'
import { bases, labels, signed, slots, artId, colors, rares, gem, nameOf, generate } from './items'
import { activeIds, supportIds, activeIndex, supportIndex } from './codex'
import { skills, supports, compatible } from './combat'
import { compare, weaponText } from './gear'
import { img } from './art'
import { seals, description } from './regalia'
import type { Inventory } from './inventory'
import './dealer.css'

export function market(g: Inventory, leave: (gems: boolean) => void, marketName = '潮市') {
  const el = document.createElement('section')
  el.id = 'dealer'
  document.body.append(el)
  const wares = stock(g)
  const gems = [activeIds, supportIds].map((ids) =>
    ids.filter((n) => gate(n) <= g.stage).map((n) => ({ id: 'gem' + n, item: gem(n), stage: 0, cost: 3 })),
  )
  const catalogue = bases.flatMap((row, slot) =>
    row.map((b, i) => ({
      id: b.name,
      item: generate(3, 0, slot, [], {
        base: b.name,
        level: profile(slot, i).min,
        rarity: 0,
        random: () => 0.5,
      }),
      stage: 0,
      cost: 0,
    })),
  )
  const book = seals.map((s) => ({
    id: s.id,
    item: generate(4, 2, s.slot, [], { seal: s.id, random: () => 0.5 }),
    stage: 0,
    cost: 0,
  }))
  let library = 0,
    mode = 0,
    stage = g.stage,
    slot = -1,
    selected = 0,
    confirm = false,
    fit = false
  function close(gems = false) {
    el.remove()
    leave(gems)
  }
  function render(note = '') {
    const list = (
      mode === 0
        ? wares.filter((l) => l.stage === stage)
        : mode === 3
          ? library
            ? catalogue
            : book
          : gems[mode - 1]
    ).filter((l) =>
      mode === 2 && fit
        ? g.builds.some((b) => compatible(b.skill, supportIndex(l.item.gem)))
        : slot === -1 || slot === l.item.slot,
    )
    const lot = list[selected],
      it = lot?.item,
      locked = stage > g.stage && mode === 0
    const buttons = (items: string[], name: string, n: number) =>
      items
        .map(
          (t, i) =>
            '<button data-' + name + '="' + i + '" class="' + (n === i ? 'lit' : '') + '">' + t + '</button>',
        )
        .join('')
    const sale = mode !== 3 && it
    const sold = lot && g.sold.includes(lot.id)
    const price = locked ? '未解鎖' : sold ? '已售出' : (confirm ? '確認支付' : '購買') + ' ◇' + lot?.cost
    const info =
      it?.gem === undefined
        ? undefined
        : mode === 1
          ? skills[activeIndex(it.gem)]
          : supports[supportIndex(it.gem)]
    const compatibleNames =
      mode === 2 && it
        ? g.builds.filter((b) => compatible(b.skill, supportIndex(it.gem))).map((b) => skills[b.skill].name)
        : []
    const requirement = '戰役最高通關層數 ＋ 已通關異境種類'
    const hint =
      mode === 3
        ? library
          ? '顯示底材固定加成 · 孔數另受物等限制'
          : '首領另有 32% 機率掉落池中一件 · 隨機詞綴依掉落為準'
        : mode === 0
          ? locked
            ? requirement + ' ≥ ' + thresholds[stage]
            : '每次通關換貨 · ' +
              (g.stage < 3 ? '下階需' + requirement + ' ≥ ' + thresholds[g.stage + 1] : '已解鎖全階')
          : '晶石工坊直購 · 全職業共用配方'
    el.innerHTML = `<header><img src="./dealer.png" alt="">${marketName} · ◇${g.embers}<nav>${buttons(['裝備', '主動', '輔助', '裝備圖鑑'], 'mode', mode)}</nav><button id="vialShop">藥水</button><button id="leaveShop">返回 ×</button></header>
 <div class="booth"><section>
 ${mode === 3 ? '<nav>' + buttons(['首領傳奇', '全部底材'], 'library', library) + '</nav>' : ''}
 ${
   mode === 0
     ? '<nav>' +
       buttons(
         tiers.map((v, i) => v + ' ' + marketLevels[i] + (i > g.stage ? ' ◇' : '')),
         'stage',
         stage,
       ) +
       '</nav>'
     : ''
 }
 ${mode === 0 || mode === 3 ? '<nav>' + buttons(['全', ...slots], 'slot', slot + 1) + '</nav>' : mode === 2 ? '<button id="fit">' + (fit ? '✓ ' : '') + '目前相容</button>' : ''}
 <small>${hint}</small><div class="lots">${list.map((l, j) => '<button data-lot="' + j + '" class="' + (selected === j ? 'lit' : '') + '" style="color:' + (sky(l.item)?.color ?? colors[l.item.rarity]) + '">' + img(artId(l.item)) + '<span>' + badge(l.item) + (l.item.seal ? l.item.name.split('・')[0] : l.item.name) + '<small>' + (mode === 3 ? (library ? slots[l.item.slot] : l.item.base) : g.sold.includes(l.id) ? '已售出' : '◇ ' + l.cost) + '</small></span></button>').join('') || '目前沒有相符商品'}</div></section>
 <aside>${it ? `<div class="product">${img(artId(it))}<strong style="color:${sky(it)?.color ?? colors[it.rarity]}">${badge(it) + it.name}</strong></div><div class="details">${it.slot >= 0 ? '<button id="dealerGuide">詞綴圖鑑</button> 需 Lv.' + needLevel(it) + (profile(it.slot, baseIndex(it)).defense ? ' · ' + protection(profile(it.slot, baseIndex(it))) : '') : ''}${astralInfo(it)}${weaponText(it)}${info ? info.tags + ' · ' + info.desc + (mode === 2 ? '<p>目前相容 · ' + (compatibleNames.join('、') || '無') + '</p>' : '') : mode === 3 ? (library ? '固定 · ' + labels[it.mods[0][0]] + signed(...it.mods[0]) + '<p>孔數上限 ' + bases[it.slot].find((b) => b.name === it.base)!.cap + '</p>' : description(it) + '<p>固定代價 ' + signed(...it.mods.at(-1)!) + labels[it.mods.at(-1)![0]] + '</p>') : rares[it.rarity] + ' · 物等 ' + it.level + ' · ' + (it.sockets.length ? it.sockets.map((s, i) => (i ? (s.group === it.sockets[i - 1].group ? '─' : '　') : '') + s.type).join('') : '無孔') + '<p>' + it.mods.map(([k, n], i) => (it.affixes[i - 1] ? mark(it, it.affixes[i - 1]) + it.affixes[i - 1].name + ' T' + it.affixes[i - 1].tier + ' ' : '') + labels[k] + signed(k, n) + (it.affixes[i - 1] ? pairText(it.affixes[i - 1]) : '')).join(' · ') + '</p><strong>換裝比較</strong><div>' + compare(it, g.equipped, g.keys, g.level, g.gift, g.talents, undefined, g.wishes) + '</div>'}</div>` : ''}
 <output>${note}</output><nav>${sale ? '<button id="purchase" class="lit" ' + (locked || sold || lot.cost > g.embers ? 'disabled' : '') + '>' + price + (lot.cost > g.embers && !locked && !sold ? ' · 不足' : '') + '</button>' : ''}${confirm ? '<button id="cancelLot">取消</button>' : mode === 1 || mode === 2 ? '<button id="workshop">工坊</button>' : ''}</nav></aside></div>`
    el.querySelector('#vialShop')!.addEventListener('click', () => phials(g, true, () => render()))
    el.querySelector('#leaveShop')!.addEventListener('click', () => close())
    el.querySelector('#workshop')?.addEventListener('click', () => close(true))
    el.querySelectorAll<HTMLButtonElement>('button').forEach((b) => {
      if (b.id === 'leaveShop' || b.id === 'workshop') return
      b.onclick = () => {
        if (!b.isConnected) return
        const d = b.dataset
        if (b.id === 'dealerGuide') return inspect(g, it)
        if (b.id === 'purchase') {
          if (!confirm) {
            confirm = true
            return render()
          }
          confirm = false
          const err = it.gem === undefined ? order(g, lot.id) : makeGem(g, it.gem)
          return render(err || it.name + ' 已入袋')
        }
        confirm = false
        if (d.mode !== undefined) {
          mode = +d.mode
          slot = -1
          selected = 0
        }
        if (d.library !== undefined) {
          library = +d.library
          selected = 0
        }
        if (d.stage !== undefined) {
          stage = +d.stage
          selected = 0
        }
        if (d.slot !== undefined) {
          slot = +d.slot - 1
          selected = 0
        }
        if (b.id === 'fit') {
          fit = !fit
          selected = 0
        }
        if (d.lot !== undefined) selected = +d.lot
        render()
      }
    })
    el.querySelector('[data-lot].lit')?.scrollIntoView({ block: 'nearest' })
  }
  render(
    [
      '渡口新到的貨，先挑趁手的。',
      '獵人的皮甲，沾著蕨葉香。',
      '這批貨剛過爐，慢慢挑。',
      '星光會照出器物的暗紋。',
    ][g.village],
  )
}
