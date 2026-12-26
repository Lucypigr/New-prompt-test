import { originText } from './summit'
import { province } from './frontier'
import { source as furnaceSource } from './deep'
import { effects as skyEffects, immutable, mark, orbits, skies, hunts, inlays } from './astral'
import { regions } from './rifts'
import { sourceFor } from './engrave'
import {
  paired,
  astralInfo,
  orbitRules,
  inlayText,
  edgeOf,
  pairText,
  bases,
  profile,
  labels,
  value,
  signed,
  slots,
  places,
  protection,
  artId,
  calculate,
  baseIndex,
  needLevel,
  legends,
  pool,
  eligible,
  specialization,
  type Key,
  type Item,
} from './items'
import { rules, type Rule } from './inscriptions'
import { forgeCost, forgeReason, seals, socketLimit } from './forge'
import { thresholds, routeTo, marketLevels, stages } from './mines'
import { img } from './art'
import { realm } from './realms'
import { description } from './regalia'
import { weapons } from './weapons'
import { effects } from './stars'
import { previewStats, type Inventory } from './inventory'
import './lexicon.css'

const explain: Record<Key, string> = {
  ...skyEffects,
  edge: '加在此武器基礎攻擊。普攻與攻擊技能有效，不加法術或召喚物。',
  flow: '每秒回能基礎 11，另加此值。熔爐禁止自然回能時無效。',
  gain: '普攻命中時加在武器回能上。',
  roll: '基礎閃避間隔乘以 1 減此值，最多縮短 55%。',
  basic: '只加普攻，與對應近戰或遠程普攻加算。',
  shot: '投射標籤技能，與其他技能增傷加算。',
  close: '近戰普攻與近戰技能，同類相加。',
  field: '帶範圍標籤的技能增傷，不影響半徑。',
  spirit: '召喚及圖騰標籤技能增傷，與技能增傷相加。',
  arc: '射線或引導技能增傷，兩個標籤同時存在只套用一次。',
  trap: '陷阱標籤技能增傷，與技能增傷相加。',
  stride: '位移技能增傷，不改變移速。',
  hex: '幽系技能增傷，含幽魂。',
  ritual: '持續標籤技能基準增傷，非所有異常。',
  breaker: '地裂技能增傷，與技能增傷相加。',
  impact: '加在玩家暴擊的 195% 倍率，不影響召喚物。',

  hp: '生命上限，受到傷害時扣除。',
  mp: '能量上限，施放技能消耗。',
  plateRate: '全身護甲值相加後，乘以 1 ＋ 護甲增幅。',
  evasion:
    '近戰、衝鋒和飛行物有機率完全避開。閃避值 ÷（閃避值 ＋ 310），上限 50%。成功後 0.32 秒內避開同類攻擊。獨立於翻滾，地面法術、爆炸和殘影無效。',
  evadeRate: '全身閃避值相加後乘以 1 ＋ 閃避增幅。',
  shield: '優先吸收敵人與場地傷害，不抵生命消耗。停止受傷 3 秒後每秒恢復上限的 20%。',
  shieldRate: '護盾總量乘以 1 ＋ 護盾增幅。',
  recharge: '護盾每秒恢復量乘以 1 ＋ 恢復速度，速度加成上限 100%。',
  delayCut: '延遲為 3 秒乘以 1 減縮減率，最短 1.5 秒。',
  defense:
    '護甲值降低近戰、衝鋒與飛行物的物理傷害。地面法術、爆炸和殘影僅計固定減傷。防禦 ÷（防禦 ＋ 500），再加固定減傷，合計最多 55%。',
  chillWard: '抵抗敵人造成的冰緩，持續時間依比例縮短，最多 75%。',
  armor: '固定百分點與防禦換算相加，上限 55%。其他有條件護盾另計。',
  damage: '所有來源共用倍率，含普攻、法術與召喚物。100% 為原傷害。',
  strike: '普攻和攻擊技能的專精乘區，不影響法術。',
  magic: '法術專精乘區。提高火焰彈，不提高幽魂攻擊或法杖普攻。',
  minion: '幽魂與弓靈的專精乘區。召喚物不繼承玩家法術或攻擊專精。',
  minionCrit: '召喚物獨立暴擊機率，最多 65%。',
  attackSpeed: '普攻與攻擊技能間隔除以（1 ＋ 攻速），與全域施速相乘。',
  affliction: '燃燒、毒素每秒傷害，與灼毒相加。不提高直接命中。',
  crit: '玩家命中暴擊機率，最多 65%，不傳給召喚物。',
  speed: '角色行走倍率，100% 為原速。',
  haste: '普攻間隔與技能冷卻除以此倍率。100% 為原速。',
  regen: '每秒恢復生命，禁療時無效。',
  leech: '玩家命中按傷害比例回復生命，上限 3.5%，禁療時無效。',
  fire: '最終火焰屬性增傷，燃燒依基準衍生，不重複乘。',
  cold: '最終冰霜屬性增傷，轉換後依新屬性。',
  shock: '最終閃電屬性增傷，與感電承傷分開。',
  poison: '最終毒素增傷，持續毒傷由基準衍生。',
  area: '範圍倍率，影響作用半徑，並非傷害。',
  skillRank: '非常駐主動技能以額外等級計算成長傷害與敏捷型技能冷卻，最多 +3。寶石本身等級不變。',
  projectiles: '額外投射數上限 3，限有採用投射數的技能。',
}
const categories: Record<string, string> = {
  技能: 'skillRank field shot close stride trap arc ritual breaker hex spirit',
  攻擊: 'duet fracture strike attackSpeed crit leech edge basic close breaker impact gain',
  法術: 'magic haste mp arc flow trap',
  召喚: 'command minion minionCrit spirit hex',
  常駐與觸發: 'hymn relayTempo',
  生存: 'hp defense armor plateRate evasion evadeRate shield shieldRate recharge delayCut chillWard regen speed roll',
  元素與異常: 'fire cold shock poison affliction ritual',
}
const opt = (name: string, list: string[], v: number) =>
  `<select aria-label="${name}"><option value="-1">${name}</option>${list.map((s, i) => `<option value="${i}" ${i === v ? 'selected' : ''}>${s}</option>`).join('')}</select>`
const fixed = (it: Item) =>
  [
    it.legend !== undefined ? legends[it.legend].desc : description(it),
    it.seal ? '固定代價 ' + labels[it.mods.at(-1)![0]] + signed(...it.mods.at(-1)!) : '',
    it.relic ? realm(it.relic).trait : '',
  ]
    .filter(Boolean)
    .join(' · ')
export function vacancies(it: Item) {
  if (it.rarity === 3 || it.relic) return '固定組合'
  const cap = [0, 1, 3][it.rarity]
  return (
    ['前', '後']
      .map((side) => side + ' ' + (cap - it.affixes.filter((a) => a.side === side).length))
      .join(' ／ ') + ' 空位'
  )
}
export function inspect(
  g: Inventory,
  item?: Item,
  key?: Key,
  die?: number,
  focus?: string,
  context?: { floor: string[]; noRecovery: boolean },
) {
  if (document.querySelector('#lexicon')) return
  const box = document.createElement('dialog')
  box.id = 'lexicon'
  document.body.append(box)
  const it = item && item.slot >= 0 && !item.legacy && !item.starter && item.mods.length ? item : undefined
  let slot = it?.slot ?? -1,
    index = it ? baseIndex(it) : -1,
    level = it?.level ?? 0,
    side = -1,
    build = -1,
    query = '',
    selected = focus ?? '',
    tab = key ? '屬性' : it ? '這件裝備' : '詞綴',
    stat = key ?? 'defense'
  const tabs = [...(it ? ['這件裝備'] : []), '詞綴', '底材', '屬性', '說明', '星器']
  box.onclose = () => box.remove()
  box.onkeydown = (e) => e.stopPropagation()
  function body() {
    box.innerHTML = `<header>✦ 詞綴圖鑑 <button id="lexExit">返回 ×</button></header><nav>${tabs.map((t) => `<button aria-pressed="${t === tab}">${t}</button>`).join('')}</nav><div class="controls"></div><section></section>`
    box.querySelector('#lexExit')!.addEventListener('click', () => box.close())
    box.querySelectorAll('nav button').forEach((b) =>
      b.addEventListener('click', () => {
        tab = b.textContent!
        body()
      }),
    )
    const controls = box.querySelector<HTMLElement>('.controls')!,
      area = box.querySelector('section')!
    function filters() {
      if (tab === '星器' || tab === '屬性' || tab === '這件裝備' || tab === '說明') return
      controls.innerHTML = `<input placeholder="搜尋名稱、屬性" type="search">${opt('部位', slots, slot)}${opt('底材', bases[slot]?.map((b) => b.name) ?? bases.flat().map((b) => b.name), index)}<input type="number" min="1" placeholder="物等" aria-label="物等" value="${level || ''}">${tab === '詞綴' ? opt('前後綴', ['前綴', '後綴'], side) + opt('流派', Object.keys(categories), build) : ''}`
      const [search, lv] = controls.querySelectorAll('input')
      search.value = query
      search.oninput = () => {
        query = search.value
        render()
      }
      lv.oninput = () => {
        level = Math.max(0, Math.floor(+lv.value))
        render()
      }
      controls.querySelectorAll('select').forEach(
        (s, i) =>
          (s.onchange = () => {
            const n = +s.value
            if (i === 0) {
              slot = n
              index = -1
              filters()
            }
            if (i === 1) {
              index = n
              if (slot < 0 && n >= 0) {
                const b = bases.flat()[n]
                slot = bases.findIndex((row) => row.includes(b))
                index = bases[slot].indexOf(b)
                filters()
              }
            }
            if (i === 2) side = n
            if (i === 3) build = n
            render()
          }),
      )
    }
    function breakdown(k: Key) {
      const a = g.stats,
        initial = calculate(g.level, []),
        equipment = calculate(g.level, g.equipped),
        permanent = calculate(g.level, g.equipped, 0, effects(g.origin, g.path))
      const noHeal =
        (context?.noRecovery && ['leech', 'regen'].includes(k)) ||
        (k === 'flow' && a.rules?.includes('furnace'))
      const actual = noHeal ? 0 : a[k]
      const DEF = ['armor', 'defense'].includes(k)
      const gearOnly = g.equipped.map((o) => {
        if (!o) return null
        const n = o.seal ? 1 : o.legend !== undefined ? legends[o.legend].mods.length : 0
        return n ? { ...o, mods: o.mods.slice(0, -n), legend: undefined, seal: undefined } : o
      })
      const plain = calculate(g.level, gearOnly)
      return `<h3>${labels[k]}　<b>${value(k, actual)}</b></h3>${explain[k]}${DEF ? `<p>防禦 ${a.defense} · 物理減傷 ${value('armor', a.armor)}<br>原傷 100 → 承受 ${+(100 - 100 * a.armor).toFixed(2)}（其他效果前）</p>` : ''}<h4>目前構築 · 依序套用，已計上限</h4>等級基礎　${value(k, initial[k])}<br>裝備　${signed(k, plain[k] - initial[k])}<br>傳奇固定　${signed(k, equipment[k] - plain[k])}<br>永久天賦　${signed(k, permanent[k] - equipment[k])}<br>局內與祈福　${signed(k, actual - permanent[k])}<p>${g.equipped
        .map((o, i) => {
          if (!o) return ''
          const diff = noHeal
            ? 0
            : a[k] -
              previewStats(
                g.level,
                g.equipped.map((x, j) => (i === j ? null : x)),
                g.gift,
                g.talents,
                g.wishes,
              )[k]
          return Math.abs(diff) > 0.00001
            ? places[i] +
                ' · ' +
                (o.sky ? skies[o.sky].glyph : '') +
                o.base +
                ' ' +
                signed(k, diff) +
                ' ' +
                o.affixes
                  .filter((f) => f.key === k || paired(f)?.[0] === k)
                  .map((f) => f.name + ' T' + f.tier)
                  .join('、') +
                '<br>'
            : ''
        })
        .join(
          '',
        )} </p><small>部位以單獨卸下的差額顯示，非線性與上限會影響結果。寶石、條件傳奇另見技能預演。${context?.floor.join(' · ') ?? ''}</small>`
    }
    function card(r: Rule, lv: number, baseMin = 1) {
      const active = r.tiers.filter((t) => !lv || t.min <= lv).at(-1)
      const next = r.tiers.find((t) => t.min > lv)
      const held = it?.affixes.find((a) => !a.old && a.name === r.name)
      return `<h3>${r.group === 'orbit' ? '◐ 星蝕限定 · ' : r.group.startsWith('summit-') ? '極境限定 · ' : ''}${r.name}　<b>${labels[r.key]}</b> <button class="attrLink" data-attr="${r.key}">來源 ›</button></h3>${r.slots.map((i) => slots[i]).join(' · ')} ${r.tag ?? ''}　${r.side}綴 ${r.weight} 權重
 <p>${r.key === 'edge' || r.key === 'defense' ? '局部' : '全域'} · ${explain[r.key]}${r.pair ? ' 複合 · 同值另加' + labels[r.pair] + '，共佔一格。' + explain[r.pair] : ''}</p>${lv ? `<b>物等 ${lv} · ${active ? '最高可出 T' + active.tier + ' (' + value(r.key, active.lo) + '–' + value(r.key, active.hi) + ')' : '未開放'}${next ? ' ／ 下一階物等 ' + next.min : ' ／ 已開放 T1'}</b>` : 'T1 為最高階，高物等仍可出低階。'}
 <table><thead><tr><th>階級</th><th>物等</th><th>範圍</th><th>權重</th></tr></thead><tbody>${[...r.tiers]
   .reverse()
   .map(
     (t) =>
       `<tr class="${held?.tier === t.tier ? 'owned' : lv && t.min > lv ? 'locked' : ''}"><td>T${t.tier}${held?.tier === t.tier ? ' ◆' : ''}</td><td>${t.min}</td><td>${value(r.key, t.lo)}–${value(r.key, t.hi)}</td><td>${t.weight}</td></tr>`,
   )
   .join('')}</tbody></table>
 <small>階級旁 ◆ 代表此件持有。自然掉落先抽詞綴再抽階級，權重不等於掉率。${r.group.startsWith('summit-') ? '限極境底材 · T15 起首領掉落，T20 物等 35。工藝台可定向極境或轉移。' : r.group === 'orbit' ? '限星蝕底材，不可指定刻印。優先刷螢瘴濕地、禁忌書庫、熔火戰墟。' : '村落工藝指定階內中值，每件限一條。' + r.tiers.map((t) => 'T' + t.tier + ' ' + sourceFor(t)).join(' ／ ')}</small>
 ${r.group.startsWith('summit-') ? '' : `<h4>取得線索 · 點下方階級查詢</h4><div class="tracks">${r.tiers.map((t) => `<button data-track="${Math.max(baseMin, t.min)}">T${t.tier}</button>`).join('')}</div><p class="route">${routeTo(Math.max(baseMin, active?.min ?? r.min)).join('<br>')}</p>`}
 <small>同組互斥 · ${
   orbitRules
     .filter((x) => x.group === r.group && x !== r && x.slots.some((s) => r.slots.includes(s)))
     .map((x) => x.name)
     .join('、') || '不可重複'
 }。每條佔一格。<br>普通可魔化或點金；魔法、稀有可增詞、重鑄或對應洗石。調值保階。傳奇與遺物不可換詞。以上僅有機會取得。</small>`
    }
    function render() {
      area.scrollTop = 0
      if (tab === '說明') {
        area.innerHTML = `<article class="manual"><h3>從一頂頭盔開始</h3>選「詞綴」，將部位設為頭盔，清空物等並搜尋生命。守誓物等 20 才開放，點 T5 查最低可刷樓層。沉鐘盔的減傷與掘墓面具的生命是底材固有，不佔詞綴。
 <h4>找底材</h4>角色等級決定穿戴資格。物等決定可出底材、詞綴與孔數。普通保留底材和固有，魔法最多 1 前 1 後，稀有最多 3 前 3 後。傳奇固定效果另計，專屬印記 2 條，其他傳奇 3 條。舊制物品保留原值及穿戴資格。
 <h4>刷物等</h4>戰役第 1 層一般怪物等 1–4，每深入一層 +5。殘酷 +2、精英或寶箱 +1、首領或試煉遺物 +2。異境一般怪起始 3／9／15／21，改格每級 +1，再擲 0–3。指定傳奇至少達到底材門檻。<p>潮市進度 ＝ 戰役最高開放層 − 1 ＋ 已通關異境種類。現為第${g.stage + 1}階，通關刷新。</p>${stages.map((name, i) => name + ' · 進度 ' + thresholds[i] + ' 起 ／ 物等 ' + marketLevels[i]).join('<br>')}
 <h4>孔洞與連線</h4>先看底材上限。物等 1／6／12／20 開放至 3／4／5／6 孔。六孔底材達標後，一般／精英／首領的六孔率為 1%／2%／4%。商人最多四連。五孔以上需手動回收。<p>第四、五、六孔需 2、5、12 枚開孔石。接孔依合併後的長度計價。第五層可定六孔或六連，分別消耗 20 洗孔石或 24 接孔石，另各收 36 餘燼。</p>
 <h4>高階材料</h4>${furnaceSource} 通關三座不同異境後可兌換淵核，每批折耗至少一半估值。侵蝕限物等 12 以上，28% 弱化、30% 無收益，全部結果永久封存。<h4>打造</h4>點金將普通升為稀有，增詞補空位，重鑄重抽同條數，調值只變動階內數值。消耗後無法還原，物等不變。舊制詞綴被重抽後依新表生成。T1 最高，同組不能重複。傳奇可淬質、附魔、侵蝕，遺物只適用原有通貨。營地工藝台切換高階可查配方與侵蝕結果。封存後只能更換寶石，不可再加工。<p>可點選下列通貨查看用途。</p>${seals.map(([name, , desc], i) => '<details><summary>' + name + ' · 持有 ' + g.wallet[i] + '</summary>' + desc + '</details>').join('')}</article>`
        return
      }
      let rows: { id: string; label: string; html: () => string }[] = []
      let intro = ''
      if (tab === '星器') {
        rows.push({
          id: 'hunt',
          label: '✧ 刷取路線',
          html: () =>
            `<h3>星器 · 物等 12 起</h3><details><summary>爐晶與淵核</summary>${furnaceSource}</details>三類互斥，額外掉落。一般／精英／首領各擲一次。<p>戰役三層起　0.1% ／ 4.5% ／ 32%<br>所有異境　0.18% ／ 7.5% ／ 48%</p>戰役掉出星器時，凝固 45%、星蝕 33%、星鑄 22%。異境先以 60% 指定下列類別，其餘按戰役比例。提高改格與層數可追求更高階級。${Object.entries(
              skies,
            )
              .map(
                ([id, v]) =>
                  `<h4 style="color:${v.color}">${v.glyph} ${v.name} · ${regions
                    .filter((_, i) => hunts[province(i)] === id)
                    .map((z) => z.name)
                    .join('、')}</h4>${v.note}`,
              )
              .join('')}<p>潮市深航、王座分別限售一件魔法凝固、星鑄品，通關刷新。快速清理保留星器。</p>`,
        })
        rows.push({
          id: 'cast',
          label: '✦ 星鑄固有',
          html: () =>
            '<h3>星鑄 · 額外固有</h3>' +
            skies.cast.note +
            Object.entries(inlays)
              .map(
                ([k, a]) =>
                  '<h4>' +
                  (k === '重裝' || k === '輕裝' ? k + '護甲' : k) +
                  ' ／ ' +
                  a.title +
                  '</h4>' +
                  a.mods.map(([key, n]) => labels[key] + signed(key, n)).join(' · '),
              )
              .join(''),
        })
        for (const r of orbits)
          rows.push({ id: r.name, label: '◐ ' + r.name + ' · ' + labels[r.key], html: () => card(r, 0) })
      } else if (tab === '屬性') {
        const stats = g.stats
        rows = (Object.keys(labels) as Key[]).map((k) => ({
          id: k,
          label:
            labels[k] +
            '　' +
            value(
              k,
              (context?.noRecovery && ['regen', 'leech'].includes(k)) ||
                (k === 'flow' && stats.rules?.includes('furnace'))
                ? 0
                : stats[k],
            ),
          html: () => breakdown(k),
        }))
        selected = stat
      } else if (tab === '底材') {
        bases.forEach((row, s) =>
          row.forEach((b, i) => {
            const p = profile(s, i),
              w = b.attack ? weapons[b.attack] : null
            if (
              (slot >= 0 && slot !== s) ||
              (index >= 0 && index !== i) ||
              (level && level < p.min) ||
              ![
                b.name,
                p.tag,
                '星鑄' + inlayText(s, i),
                labels[b.mod[0]],
                p.defense ? '防禦' + protection(p) : '',
                ...(b.attack
                  ? specialization({ slot: s, base: b.name, code: b.code } as Item).map(([k]) => labels[k])
                  : []),
              ]
                .join(' ')
                .includes(query.trim())
            )
              return
            rows.push({
              id: b.name,
              label: b.name + ' · ' + p.min,
              html: () =>
                `<h3>${img(b.art ?? 20 + s * 2 + i)} ${b.name}　${slots[s]} · ${p.tag}</h3>開放物等 ${p.min} ／ 穿戴 Lv.${p.required} ／ 最多 ${b.cap} 孔<p>固有　${labels[b.mod[0]]} ${signed(...b.mod)}${p.defense ? ' · ' + protection(p) : ''}${
                  w
                    ? ' · 攻擊 ' +
                      (w.power + p.edge) +
                      ' ／ ' +
                      w.interval +
                      ' 秒 ' +
                      specialization({ slot: s, base: b.name, code: b.code } as Item)
                        .map(([k, n]) => labels[k] + signed(k, n))
                        .join(' ')
                    : ''
                }</p><p>✦ 星鑄變體 · ${inlayText(s, i)}（物等 ${Math.max(p.min, 12)} 起）</p><button data-base="${s},${i}">查可出詞綴</button><h4>可能取得 · 非保證</h4>${b.summit ? originText({ code: b.code } as Item) : routeTo(p.min).join('<br>') + '<p>潮市　' + stages.map((s, i) => s + ' ' + marketLevels[i]).join(' ／ ') + '</p>'}`,
            })
          }),
        )
      } else {
        let list = rules,
          lv = level,
          min = index < 0 ? 1 : profile(slot, index).min
        if (tab === '這件裝備' && it) {
          const idx = baseIndex(it),
            p = profile(it.slot, idx)
          lv = it.level
          min = p.min
          const locked = it.rarity === 3 || it.relic
          const rarity =
            die === 1
              ? it.rarity + 1
              : die === 7 || die === 10
                ? 1
                : die === 8 || die === 9 || die === 11
                  ? 2
                  : it.rarity
          const reroll = die !== undefined && [4, 10, 11].includes(die)
          const add = pool({ ...it, rarity, affixes: reroll ? immutable(it) : it.affixes }, idx)
          list = eligible(it.slot, idx, it.level, it.sky)
          if (die !== undefined && forgeReason(it, die)) add.length = 0
          const current = it.affixes
            .map(
              (a) =>
                `<button data-attr="${a.key}" data-held="${a.old ? 'old' : a.name}">${mark(it, a)}${a.crafted ? '✧ 工藝 ' : a.old ? '舊制 ' : ''}${a.side} T${a.tier} ${a.name} · ${labels[a.key]}${signed(a.key, a.value)}${pairText(a)}〔${value(a.key, a.lo)}–${value(a.key, a.hi)}〕</button>`,
            )
            .join('')
          intro = `<div class="piece">${img(artId(it), it)}<div>${it.base}　物等 ${it.level} · 需 Lv.${needLevel(it)} · 孔 ${it.sockets.length}/${socketLimit(it)}<br>固有 ${labels[it.mods[0][0]]}${signed(...it.mods[0])} ${p.defense ? protection(p) : ''}${
            it.slot === 0
              ? ' · 攻擊 ' +
                (weapons[bases[0][idx].attack!].power + edgeOf(it)) +
                ' ／ ' +
                weapons[bases[0][idx].attack!].interval +
                ' 秒 ' +
                specialization(it)
                  .map(([k, n]) => labels[k] + signed(k, n))
                  .join(' ')
              : ''
          }　${vacancies(it)}</div></div>${astralInfo(it)}${fixed(it)}${current}${die === undefined ? '' : `<p>${seals[die][0]} ×${forgeCost(it, die)} · ${forgeReason(it, die) || seals[die][2]}</p>`}<small>${locked ? '不可換詞，以下僅供查閱' : die !== undefined && ![1, 2, 4, 7, 8, 9, 10, 11].includes(die) ? '本操作不生成新詞，以下為底材合格池' : '◆ ' + (reroll ? '重抽' : '可新增') + '候選 ／ 全表為此物等重抽池，普通須先升格'}</small>`
          rows = list.map((r) => ({
            id: r.name,
            label:
              (add.includes(r) && !locked && (die === undefined || [1, 2, 4, 7, 8, 9, 10, 11].includes(die))
                ? '◆ '
                : '') +
              r.side +
              ' · ' +
              r.name +
              ' ' +
              labels[r.key],
            html: () => card(r, lv, min),
          }))
        } else {
          list = orbitRules.filter(
            (r) =>
              (!r.group.startsWith('summit-') || index < 0 || bases[slot]?.[index]?.summit) &&
              (slot < 0 || r.slots.includes(slot)) &&
              (index < 0 || !r.tag || profile(slot, index).tag === r.tag) &&
              (!level || level >= Math.max(min, r.min)) &&
              (side < 0 || r.side === ['前', '後'][side]) &&
              (build < 0 ||
                Object.values(categories)[build].split(' ').includes(r.key) ||
                r.key === 'damage' ||
                (!!r.pair && Object.values(categories)[build].split(' ').includes(r.pair))) &&
              (
                (r.group === 'orbit' ? '星蝕' : r.group.startsWith('summit-') ? '極境' : '') +
                r.name +
                labels[r.key] +
                (r.pair ? labels[r.pair] : '') +
                r.slots.map((i) => slots[i]).join('') +
                (r.tag ?? '')
              ).includes(query.trim()),
          )
          rows = list.map((r) => ({
            id: r.name,
            label:
              (r.group === 'orbit' ? '◐ ' : r.group.startsWith('summit-') ? '極境 ' : '') +
              r.side +
              ' · ' +
              r.name +
              ' ' +
              labels[r.key],
            html: () => card(r, lv, min),
          }))
        }
      }
      if (focus && it && tab === '這件裝備' && it.affixes.some((a) => a.old && a.name === focus)) {
        stat = it.affixes.find((a) => a.name === focus)!.key
        focus = undefined
        tab = '屬性'
        body()
        return
      }
      const current = rows.find((x) => x.id === selected) ?? rows[0]
      area.innerHTML = `<aside>${intro}<small>${rows.length} 項　${tab === '底材' ? '· 開放物等' : ''}</small>${rows.map((r, i) => `<button data-row="${i}" aria-pressed="${r === current}">${r.label}</button>`).join('')}</aside><article>${current?.html() ?? '此條件沒有符合項目，請調整物等或部位。'}</article>`
      area.onclick = (e) => {
        const b = (e.target as Element).closest('button')
        if (!b) return
        const d = b.dataset
        if (d.track) {
          area
            .querySelectorAll('[data-track]')
            .forEach((el) => el.setAttribute('aria-pressed', String(el === b)))
          area.querySelector('.route')!.innerHTML =
            '物等 ≥ ' + d.track + '<br>' + routeTo(+d.track).join('<br>')
          return
        }
        if (d.base) {
          ;[slot, index] = d.base.split(',').map(Number)
          tab = '詞綴'
          side = build = -1
          query = ''
          body()
          return
        }
        const r = d.held ? rows.find((x) => x.id === d.held) : rows[Number(d.row)]
        if (!r) {
          if (d.attr) {
            stat = d.attr as Key
            tab = '屬性'
            body()
            return
          }
          return
        }
        selected = r.id
        if (tab === '屬性') stat = r.id as Key
        const article = area.querySelector('article')!
        article.innerHTML = r.html()
        article.scrollTop = 0
        area
          .querySelectorAll<HTMLElement>('[data-row]')
          .forEach((el) => el.setAttribute('aria-pressed', String(rows[+el.dataset.row!] === r)))
      }
    }
    filters()
    render()
  }
  body()
  box.showModal()
}
