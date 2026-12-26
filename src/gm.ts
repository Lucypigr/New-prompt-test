import './gm.css'
import { byId } from './regalia'
import { frames, uniques, sample, grant, issuedGem, unlockGM, type Spec } from './gmData'
import type { Inventory } from './inventory'
import {
  ancientArt,
  artId,
  modText,
  nameOf,
  needLevel,
  rares,
  slots,
  socketCap,
  type Item,
  type Socket,
} from './items'
import { gemIds, isActive, stoneArt } from './codex'
import { family } from './zenith'
import { depths } from './deep'
import { seals } from './forge'
import { skies, type Sky } from './astral'
import { img, packed } from './art'

const options = (names: string[], selected = 0) =>
  names.map((n, i) => `<option value="${i}" ${i === selected ? 'selected' : ''}>${n}</option>`).join('')
const kinds = ['主', '輔', '通', '聖'] as const
const skyIds = Object.keys(skies) as Sky[]
const gems = gemIds.map((id) => ({
  id,
  name: nameOf(id),
  tag: family(id) || (isActive(id) ? '主動' : '輔助'),
}))
const groups = ['全部', ...new Set(gems.map((a) => a.tag))]
const tabs = ['發放', '寶石', '傳奇', '底材', '自訂']
const art = (it: Item) => img(packed(artId(it)), it)
const baseArt = (i: number) => frames[i].base.art ?? 20 + frames[i].slot * 2 + frames[i].index

export function showGM(g: Inventory, active: boolean) {
  const slot = g.slot
  const dialog = document.createElement('dialog')
  dialog.id = 'gmPanel'
  document.body.append(dialog)
  const el = (id: string) => dialog.querySelector<HTMLElement>('#gm' + id)!
  const field = (id: string) => el(id) as HTMLInputElement
  const num = (id: string) => Number(field(id).value)
  const action = (id: string, fn: () => void) => (el(id).onclick = fn)
  let page = 0,
    filter = 0,
    offset = 0,
    query = '',
    level = 30,
    roll: Spec['roll'] = 'high'
  let preview: Item | undefined
  const feedback = (message: string, bad = false) => {
    el('Note').textContent = message
    el('Note').classList.toggle('warn', bad)
  }
  function transact(fn: () => string) {
    try {
      if (g.slot !== slot || !active || !dialog.open) throw Error('請重新登入')
      const message = fn()
      el('Bag').textContent = '背包 ' + g.used + '/' + g.capacity
      feedback(message)
    } catch (e) {
      feedback(e instanceof Error ? e.message : '發放失敗', true)
    }
  }
  function take(it: Item) {
    grant(g, { item: it })
    return '已領取　' + it.name
  }
  function home() {
    el('Body').innerHTML = `<section class="supply">
   <div><h3>通貨補給</h3><p>餘燼 ${g.embers}　珠砂 ${g.pearls}　◆ ${g.stones}</p>
   <label>每種數量<input id="gmCount" type="number" min="1" max="999999999" value="10000" inputmode="numeric"></label>
   <button id="gmFunds">發放全部通貨</button><small>三種資源與 ${seals.length} 種材料，含${seals
     .slice(-2)
     .map((s) => s[0])
     .join('、')}</small></div>
   <div><h3>寶石典藏</h3>
   <label>等級<select id="gmLevel">${options(['Lv.1', 'Lv.25'], g.grants.gemLevel === 1 ? 0 : 1)}</select></label>
   <label>品質<select id="gmQuality">${options(['0%', '20%'], g.grants.gemLevel && !g.grants.quality ? 0 : 1)}</select></label>
   <button id="gmAllGems">加入全部 ${gems.length} 顆</button><small>更新清單不改動已領取寶石</small></div>
   <div><h3>軍械典藏</h3><p>${uniques.length} 件傳奇<br>${frames.length} 種普通底材</p>
   <button id="gmAllGear">加入全部裝備</button><small>在傳奇或底材頁逐件領取，可重複</small></div>
   </section>`
    action('Funds', () =>
      transact(() => {
        const amount = num('Count')
        grant(g, { currency: amount })
        home()
        return '已發放全部通貨與材料，各 +' + amount
      }),
    )
    action('AllGems', () =>
      transact(() => {
        grant(g, { gemLevel: num('Level') ? 25 : 1, quality: num('Quality') ? 20 : 0 })
        tab(1)
        return gems.length + ' 顆寶石已加入領取清單'
      }),
    )
    action('AllGear', () =>
      transact(() => {
        grant(g, { equipment: true })
        tab(2)
        return '已加入全部傳奇與普通底材'
      }),
    )
  }
  function settings() {
    return `<label>物等<input id="gmIlvl" type="number" min="1" max="100" value="${level}" inputmode="numeric"></label>
   <label>詞綴<select id="gmRoll">${options(['最高階滿值', '自然', '最低階低值'], ['high', 'random', 'low'].indexOf(roll))}</select></label>`
  }
  function spec() {
    level = num('Ilvl')
    roll = (['high', 'random', 'low'] as const)[num('Roll')]
    return { level, roll }
  }
  function list() {
    const jewels = page === 1,
      legend = page === 2
    if (!(jewels ? g.grants.gemLevel : legend ? g.grants.legends : g.grants.bases)) {
      el('Body').innerHTML = '<p>請先在「發放」加入全部' + (jewels ? '寶石' : '裝備') + '。</p>'
      return
    }
    el('Body').innerHTML =
      `<div class="tools"><input id="gmSearch" type="search" placeholder="搜尋名稱" aria-label="搜尋名稱"><select aria-label="類別" id="gmType">${options(jewels ? groups : ['全部', ...slots])}</select>
   ${jewels ? `<small>Lv.${g.grants.gemLevel}　品質 ${g.grants.quality}%</small>` : settings()}</div><div id="gmList"></div><div class="pager"><button id="gmPrev">上一頁</button><small id="gmPage"></small><button id="gmNext">下一頁</button></div>`
    const size = 12
    function render() {
      const indices = (jewels ? gems : legend ? uniques : frames)
        .map((_, i) => i)
        .filter((i) => {
          if (jewels) return (!filter || groups[filter] === gems[i].tag) && gems[i].name.includes(query)
          const f = legend ? uniques[i].frame : frames[i]
          return (
            (!filter || f.slot === filter - 1) &&
            (f.base.name + ' ' + (legend ? uniques[i].name : '')).includes(query)
          )
        })
      el('List').innerHTML = indices
        .slice(offset, offset + size)
        .map((i) => {
          const f = jewels ? undefined : legend ? uniques[i].frame : frames[i]
          const icon = jewels
            ? stoneArt(gems[i].id)
            : legend && uniques[i].seal
              ? byId.get(uniques[i].seal!)!.art
              : legend
                ? ancientArt(uniques[i].legend!, f!.slot, f!.index)
                : baseArt(frames.indexOf(f!))
          return `<button data-claim="${i}">${img(packed(icon))}<span>${jewels ? gems[i].name : legend ? uniques[i].name : f!.base.name}<small>${jewels ? gems[i].tag : slots[f!.slot] + ' · 物等 ≥ ' + f!.min}</small></span></button>`
        })
        .join('')
      el('Page').textContent =
        `${indices.length} 件 · ${1 + offset / size} / ${Math.max(1, Math.ceil(indices.length / size))}`
      field('Prev').disabled = !offset
      field('Next').disabled = offset + size >= indices.length
      el('Body').scrollTop = 0
    }
    field('Search').oninput = () => {
      query = field('Search').value.trim()
      offset = 0
      render()
    }
    field('Type').onchange = () => {
      filter = num('Type')
      offset = 0
      render()
    }
    action('Prev', () => {
      offset -= size
      render()
    })
    action('Next', () => {
      offset += size
      render()
    })
    el('List').onclick = (e) => {
      const b = (e.target as Element).closest<HTMLButtonElement>('button[data-claim]')
      if (!b) return
      const i = Number(b.dataset.claim)
      transact(() =>
        jewels
          ? take(issuedGem(g, gems[i].id))
          : take(
              sample(
                legend ? uniques[i].frame : frames[i],
                { ...spec(), rarity: legend ? 3 : 0 },
                legend ? uniques[i] : undefined,
              ),
            ),
      )
    }
    render()
  }
  function custom() {
    el('Body').innerHTML = `<div class="craft"><section>
   <label>底材<select id="gmBase">${options(frames.map((f) => slots[f.slot] + ' · ' + f.base.name))}</select></label>
   ${settings()}
   <label>稀有度<select id="gmRarity">${options(rares, 2)}</select></label>
   <label hidden id="gmNamed">款式<select id="gmUnique">${options(['依底材生成', ...uniques.map((u) => u.name)])}</select></label>
   <label>星器<select id="gmSky">${options(['無', ...skyIds.map((id) => skies[id].name)])}</select></label>
   <label>侵蝕<select id="gmAbyss">${options(['無', ...depths.map((d) => d.name)])}</select></label>
   <label>孔數<select id="gmSockets"></select></label>
   <div id="gmLinks"></div>
   <small>點孔切換主／輔／通／聖，點相鄰金鏈切換連線。</small>
   </section><section><h3>試製預覽</h3><div id="gmPreview"></div><div class="pager"><button id="gmRefresh">重抽</button><button id="gmTake">領取樣本</button></div></section></div>`
    let sockets: Socket[] = []
    function redraw() {
      preview = undefined
      field('Take').disabled = true
      try {
        const it = sample(
          frames[num('Base')],
          {
            ...spec(),
            rarity: num('Rarity'),
            sky: skyIds[num('Sky') - 1],
            abyss: num('Abyss') ? num('Abyss') - 1 : undefined,
            sockets,
          },
          uniques[num('Unique') - 1],
        )
        el('Preview').innerHTML =
          `${art(it)}<b>${it.name}</b><p>物等 ${it.level} · 需 Lv.${needLevel(it)} · ${rares[it.rarity]}</p>${it.affixes.map((a) => `<div>T${a.tier}　${a.name} · ${modText([[a.key, a.value]])}</div>`).join('')}${it.abyss !== undefined ? '<p>封存 · ' + depths[it.abyss].name + '</p>' : ''}`
        preview = it
        field('Take').disabled = false
      } catch (e) {
        el('Preview').textContent = (e as Error).message
      }
    }
    function links() {
      el('Links').innerHTML = sockets
        .map(
          (s, i) =>
            `${i ? `<button class="join" aria-label="連線 ${i}" data-join="${i}">${s.group === sockets[i - 1].group ? '━' : '┄'}</button>` : ''}<button data-hole="${i}">${s.type}</button>`,
        )
        .join('')
      if (preview) preview.sockets = sockets.map((s) => ({ ...s }))
    }
    el('Links').onclick = (e) => {
      const b = (e.target as HTMLElement).dataset
      if (b.join) {
        const i = Number(b.join),
          delta = sockets[i].group === sockets[i - 1].group ? 1 : -1
        for (const s of sockets.slice(i)) s.group += delta
      } else if (b.hole) {
        const s = sockets[Number(b.hole)]
        const next = kinds[(kinds.indexOf(s.type) + 1) % kinds.length]
        s.type = next === '聖' && sockets.some((o) => o.type === '聖') ? '主' : next
      }
      links()
    }
    function reset() {
      sockets = Array.from({ length: num('Sockets') }, (_, i) => ({ type: i ? '通' : '主', group: 0 }))
      links()
      redraw()
    }
    function limits() {
      const cap = socketCap(frames[num('Base')].base.cap, Math.max(1, num('Ilvl')))
      field('Sockets').innerHTML = options(
        Array.from({ length: cap + 1 }, (_, i) => String(i)),
        cap,
      )
      reset()
    }
    field('Ilvl').oninput = limits
    field('Base').onchange = () => {
      field('Unique').value = '0'
      limits()
    }
    field('Unique').onchange = () => {
      const chosen = uniques[num('Unique') - 1]
      if (chosen) field('Base').value = String(frames.indexOf(chosen.frame))
      limits()
    }
    field('Rarity').onchange = () => {
      const legendary = num('Rarity') === 3
      el('Named').hidden = !legendary
      field('Unique').value = '0'
      if (legendary) field('Sky').value = '0'
      redraw()
    }
    field('Sky').onchange = () => {
      if (num('Sky') && ![1, 2].includes(num('Rarity'))) {
        el('Named').hidden = true
        field('Unique').value = '0'
        field('Rarity').value = '2'
      }
      redraw()
    }
    field('Sockets').onchange = reset
    for (const id of ['Roll', 'Abyss']) field(id).onchange = redraw
    action('Refresh', redraw)
    action('Take', () =>
      transact(() => {
        const message = take(preview!)
        redraw()
        return message
      }),
    )
    limits()
  }
  function tab(n: number) {
    page = n
    offset = filter = 0
    query = ''
    preview = undefined
    dialog
      .querySelectorAll<HTMLButtonElement>('nav button')
      .forEach((b, i) => b.classList.toggle('on', i === n))
    feedback(
      page === 0
        ? '只寫入目前角色。關閉模式不會撤銷已領物品。'
        : page === 4
          ? '星器需要物等 12 以上的魔法或稀有裝備。'
          : '點選物品領取到背包。',
    )
    if (!n) home()
    else if (n === 4) custom()
    else list()
    el('Body').scrollTop = 0
  }
  function panel() {
    dialog.innerHTML = `<header><strong>GM Mode</strong><small>角色 ${slot + 1}</small><small id="gmBag">背包 ${g.used}/${g.capacity}</small><button id="gmLock">關閉 GM</button><button id="gmBack">返回</button></header>
   <nav>${tabs.map((name) => '<button>' + name + '</button>').join('')}</nav><main id="gmBody"></main><footer id="gmNote" role="status"></footer>`
    dialog.querySelectorAll<HTMLButtonElement>('nav button').forEach((b, i) => (b.onclick = () => tab(i)))
    action('Back', () => dialog.close())
    action('Lock', () => {
      active = false
      dialog.close()
    })
    tab(0)
  }
  return new Promise<boolean>((resolve) => {
    dialog.onclose = () => {
      dialog.remove()
      resolve(active)
    }
    if (active) panel()
    else {
      dialog.innerHTML = `<form><h2>開發者模式</h2><p>本機測試 · 僅影響目前角色</p><input type="password" id="gmPass" aria-label="開發者密碼" placeholder="密碼" autocomplete="off" autocapitalize="none" spellcheck="false" maxlength="128" required><p id="gmNote" role="status"></p><button type="button" id="gmCancel">取消</button><button id="gmLogin">解鎖</button></form>`
      action('Cancel', () => dialog.close())
      dialog.querySelector('form')!.onsubmit = async (e) => {
        e.preventDefault()
        const input = field('Pass'),
          login = field('Login')
        if (login.disabled) return
        login.disabled = true
        const attempt = unlockGM(input.value)
        input.value = ''
        try {
          const valid = await attempt
          if (!dialog.open) return
          if (valid) {
            active = true
            panel()
          } else {
            feedback('密碼錯誤', true)
            input.focus()
          }
        } catch {
          feedback('此瀏覽器需要 HTTPS 與 Web Crypto', true)
        } finally {
          login.disabled = false
        }
      }
    }
    dialog.showModal()
  })
}
