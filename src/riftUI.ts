import { affinity, disciplines, names as portents, perks, forecastPortent } from './portents'
import { rewardText } from './summit'
import { seals } from './forge'
import {
  paths,
  legends,
  hunt,
  inks,
  forecast,
  quality,
  qualities,
  held,
  vaultLimit,
  capacity,
  points,
  discovered,
  title,
  unlockedTier,
  summit,
  chartJobs,
  type Chart,
} from './charts'
import { land, layouts, province } from './frontier'
import { regions, branchNames, rates } from './rifts'
import type { Inventory } from './inventory'
import './rift.css'
const pct = (x: number) => +(100 * x).toFixed(1) + '%'
export function panel(g: Inventory, close: (index: number, chart?: Chart) => void, libraryFirst = false) {
  const el = document.createElement('section')
  el.id = 'riftPanel'
  document.body.append(el)
  let index = 0
  const exit = (i: number, c?: Chart) => {
    if (!el.isConnected) return
    el.remove()
    close(i, c)
  }
  let tab = Number(libraryFirst),
    selected = g.atlas.charts[0]?.id,
    route = 0,
    query = '',
    filter = '',
    confirm = '',
    status = ''
  const button = (key: string, label: string, on = false, disabled = false) =>
    '<button data-sea="' +
    key +
    '" class="' +
    (on ? 'lit' : '') +
    '" ' +
    (disabled ? 'disabled' : '') +
    '>' +
    label +
    '</button>'
  const header = () =>
    '<header>' +
    ['勘探', '圖匣 ' + g.atlas.charts.length, '星途 ' + (points(g.atlas) - g.atlas.nodes.length)]
      .map((x, i) => button('tab:' + i, x, tab === i))
      .join('') +
    '<span>' +
    (tab ? '餘燼 ' + g.funds : '◆ ' + g.stones) +
    '</span><button id="riftBack">返回 ×</button></header>'
  const landscape = (i: number) =>
    "background-image:linear-gradient(90deg,#061322e8 5%,#09111e35),url('./lands/chart.webp');background-size:100% 100%," +
    '100% ' +
    regions.length * 100 +
    '%;background-position:center ' +
    (100 * i) / (regions.length - 1) +
    '%'
  function visible() {
    return g.atlas.charts.filter((m) => {
      const z = regions[m.zone]
      return (
        (filter === '倉庫'
          ? m.stored
          : !m.stored && (!filter || (filter === '收藏' ? m.locked : qualities[quality(m)] === filter))) &&
        query
          .trim()
          .toLowerCase()
          .split(/\s+/)
          .every((t) =>
            [
              title(m),
              z.name,
              land(m.zone)?.theme,
              z.foes,
              z.prize,
              z.boss,
              'T' + m.tier,
              ...m.mods.map((i) => inks[i][0] + inks[i][1]),
            ]
              .join(' ')
              .toLowerCase()
              .includes(t),
          )
      )
    })
  }
  const tracks = () =>
    '<p class="amber">鑄日會　' +
    g.atlas.trail[0] +
    '/3 · T8 以上　／　遺星庭　' +
    g.atlas.trail[1] +
    '/4 · T12 以上</p><p>通關累計，滿額時續圖轉為專屬追獵。自身追獵不累積同勢力進度。封爐之戰掉熾爐背誓，無時審判掉暮星回聲。</p>'
  function library() {
    const list = visible()
    const m = list.find((x) => x.id === selected) ?? list[0]
    selected = m?.id
    const nav =
      '<nav>' +
      list
        .map(
          (c) =>
            '<button data-sea="pick:' +
            c.id +
            '" class="card q' +
            quality(c) +
            (c === m ? ' on' : '') +
            '" style="' +
            landscape(c.zone) +
            '"><strong>T' +
            c.tier +
            '　' +
            title(c) +
            '</strong><small>' +
            (c.locked ? '★ ' : '') +
            qualities[quality(c)] +
            ' · ' +
            (c.mods.map((i) => inks[i][0]).join(' / ') || '無詞綴') +
            '</small></button>',
        )
        .join('') +
      '</nav>'
    const finder =
      '<section class="finder"><input type="search" aria-label="搜尋航圖" placeholder="地名、詞綴、T3…"><select aria-label="航圖分類"><option value="">全部</option>' +
      [...qualities, '收藏', '倉庫'].map((x) => '<option>' + x + '</option>').join('') +
      '</select><span>' +
      (filter === '倉庫'
        ? g.atlas.charts.length - held(g.atlas) + '/' + vaultLimit
        : held(g.atlas) + '/' + capacity) +
      '</span></section>'
    if (!m)
      return (
        finder +
        nav +
        '<article><h3>' +
        (g.atlas.charts.length ? '沒有符合的航圖' : '圖匣空了') +
        '</h3><p>可在分類切換「倉庫」、清除篩選或前往「勘探」，免費挑戰任一地區。通關後取得同地 T1 航圖。</p>' +
        button('tab:0', '選擇勘探地區') +
        '</article>'
      )
    const z = regions[m.zone],
      f = forecast(m, g.atlas),
      myth = legends[m.legend],
      chase = legends[hunt(g.atlas, m).contract],
      tier = Math.min(summit, m.tier + 1)
    el.style.setProperty('--light', z.hue)
    return (
      finder +
      nav +
      '<article><div class="seascape q' +
      quality(m) +
      '" style="' +
      landscape(m.zone) +
      '"><div class="portraitFoe" style="background-image:url(./lands/lords.webp);background-position:0 -' +
      m.zone * 80 +
      'px"></div><strong>T' +
      m.tier +
      '　' +
      title(m) +
      '</strong><small>' +
      qualities[quality(m)] +
      ' · 敵階 ' +
      f.level +
      ' · ' +
      z.boss +
      '</small></div>' +
      (myth ? '<p class="amber">' + z.name + ' · ' + myth.desc + '</p>' : '') +
      '<div class="project"><strong>通關　T' +
      tier +
      (chase ? ' ' + chase.name : ' 航圖 ×1') +
      '</strong>　餘圖 ' +
      (held(g.atlas) === capacity ? 0 : f.spare) +
      '%<br>餘燼 +' +
      f.embers +
      '　通貨 ×' +
      (f.seals + Number(g.atlas.nodes.includes(9) && quality(m) >= 2)) +
      (f.dust ? '　珠砂 +' + f.dust : '') +
      '<br>' +
      z.prize +
      '寶石 · 改格石 ×1<br>額外裝備與寶石 ' +
      (f.drops ? '×' + f.drops + '，再擲 ' : '') +
      f.chance +
      '%</div>' +
      (g.campaignWins >= 26
        ? '<p>入口異兆 · ' +
          forecastPortent(m.tier, g.atlas.nodes) +
          '%　偏向' +
          portents[affinity(province(m.zone))] +
          ' · 星途可專精</p>'
        : '') +
      rewardText(m, g.atlas) +
      (m.tier >= 15 ? '<p class="amber">致命王技 · 撤離倒數光圈，或在命中前閃避。</p>' : '') +
      '<h3>' +
      (m.stored ? '倉庫保管' : myth ? '傳奇詞綴' : m.locked ? '收藏保護' : '航圖改造') +
      '　' +
      m.mods.length +
      '/4　<span>風險 ' +
      f.risk +
      '</span></h3>' +
      (m.mods
        .map((i) => '<p><strong>' + inks[i][0] + '</strong>　' + inks[i][1] + ' · +' + inks[i][2] + '</p>')
        .join('') || '<p>追加詞綴可提高通關收益。三詞以上為稀有。</p>') +
      '<div class="forgeRow">' +
      (m.stored
        ? ''
        : button('store', '存入倉庫', false, g.atlas.charts.length - held(g.atlas) >= vaultLimit)) +
      '<span>倉庫 ' +
      (g.atlas.charts.length - held(g.atlas)) +
      '/' +
      vaultLimit +
      '</span>' +
      chartJobs(g.atlas, m)
        .map((j) =>
          button(
            j.action,
            j.label + ' · ' + (j.seal < 0 ? j.price + ' 餘燼' : seals[j.seal][0] + ' ×1'),
            false,
            j.price > g.funds || (j.seal >= 0 && !g.supplies[j.seal]),
          ),
        )
        .join('') +
      '</div>' +
      '<p class="amber">' +
      status +
      '</p><p>首領生命 ×' +
      (rates(g.book(m.zone).ranks).life * f.life).toFixed(2) +
      ' · 近衛 ' +
      f.escorts +
      ' · ' +
      z.tip +
      '</p><p>' +
      z.foes +
      ' · ' +
      z.intro +
      '</p>' +
      tracks() +
      '<p>普通圖可花餘燼補繪至已開放階級。續圖傳奇率 ' +
      f.unique +
      '%。首通 T2、T5、T7 必得傳奇。未通關不返還，勘探可補圖。圖匣滿時只保留必得續圖。</p>' +
      button('discard', confirm === 'discard' ? '確定銷毀？' : '銷毀航圖', false, m.locked || !!m.stored) +
      '</article><footer>' +
      button('lock', m.locked ? '★ 解鎖' : '☆ 收藏') +
      button('forge', m.stored || m.locked || myth ? '詞綴 ↓' : '改造 ↓') +
      button(
        m.stored ? 'store' : 'launch',
        m.stored
          ? '從倉庫取出'
          : m.locked
            ? '已收藏'
            : confirm === 'launch'
              ? '確認消耗 · 進入'
              : '開啟航圖 ×1',
        true,
        (m.stored ? held(g.atlas) >= capacity : m.locked) || g.failed || g.readOnly,
      ) +
      '</footer>'
    )
  }
  function tree() {
    const a = g.atlas,
      pts = points(a) - a.nodes.length
    el.style.setProperty('--light', '#8be3db')
    return (
      '<nav>' +
      paths
        .map(
          ([name], i) =>
            '<button data-sea="route:' +
            i +
            '" style="' +
            landscape([6, 9, 14, 1, 5, 29][i]) +
            '" class="' +
            (route === i ? 'on' : '') +
            '"><strong>' +
            name +
            '</strong><small>' +
            a.nodes.filter((n) => Math.floor(n / 5) === i).length +
            ' / 5</small></button>',
        )
        .join('') +
      '</nav><article><b>星途 · ' +
      paths[route][0] +
      '</b><p>開放 T' +
      unlockedTier(a) +
      '　踏足 ' +
      discovered(a) +
      '/' +
      regions.length +
      '　傳奇 ' +
      a.crowns.length +
      '/5</p>' +
      tracks() +
      '<p>僅消耗航圖生效，最多 25 點。每突破一階、首次踏足與之後每三個新地區、每種傳奇首次通關各得一點。</p>' +
      (g.campaignWins >= 26
        ? '<h3>異兆專精 · ' + (portents[disciplines.indexOf(route)] ?? '全境') + '</h3>'
        : '') +
      paths[route]
        .slice(1)
        .map((v, i) => {
          const n = route * 5 + i,
            on = a.nodes.includes(n)
          return button(
            'star:' + n,
            '<strong>' +
              (on ? '✦' : i === 4 ? '♛' : '◇') +
              '　' +
              (i === 4 ? '核心' : i + 1) +
              '</strong><span>' +
              v +
              (g.campaignWins < 26 ? '' : route === 4 ? (i ? '' : ' · 異兆率 +8%') : ' · ' + perks[i]) +
              '</span>',
            on,
            on || !pts || (i > 0 && !a.nodes.includes(n - 1)),
          )
        })
        .join('') +
      '<h3>探勘紀錄 · ' +
      a.clears +
      ' 次通關</h3><p>' +
      legends.map((l, i) => (a.crowns.includes(i) ? '★' : '☆') + l.name).join('　') +
      '</p><p>' +
      regions.map((r, i) => r.name + ' ' + (a.best[i] ? 'T' + a.best[i] : '—')).join('　') +
      '</p></article><footer><span>可用 ' +
      pts +
      ' 點</span>' +
      button(
        'reset',
        confirm === 'reset' ? '確認重置？' : '重置 · 8 餘燼',
        false,
        !a.nodes.length || g.funds < 8,
      ) +
      '</footer>'
    )
  }
  el.onclick = (e) => {
    const b = (e.target as Element).closest<HTMLButtonElement>('[data-sea]')
    if (!b || b.disabled || !b.isConnected) return
    const [key, val] = b.dataset.sea!.split(':')
    const prior = confirm
    const old = el.querySelector('article')?.scrollTop || 0
    confirm = status = ''
    let keep = false
    if (key === 'forge') {
      el.querySelector('article h3')?.scrollIntoView({ block: 'start' })
      return
    }
    if (key === 'tab') {
      tab = +val
      query = filter = ''
    } else if (key === 'pick') selected = +val
    else if (key === 'route') route = +val
    else if (['launch', 'discard', 'reset'].includes(key) && prior !== key) {
      confirm = key
      keep = true
    } else if (key === 'launch') {
      const c = g.atlas.charts.find((c) => c.id === selected)
      if (c && !c.stored && !c.locked) exit(c.zone, c)
      return
    } else if (key === 'star' || key === 'reset') {
      g.studyChart(key === 'reset' ? -1 : +val)
      keep = true
    } else {
      const ok = g.editChart(selected, key)
      status = ok ? '已更新圖匣' : '操作失敗 · 請確認存檔與通貨'
      if (ok && key === 'store') {
        query = ''
        filter = g.atlas.charts.find((c) => c.id === selected)?.stored ? '倉庫' : ''
      } else if (ok && key !== 'discard') {
        filter = query = ''
      }
      keep = key !== 'discard' && key !== 'store'
    }
    render()
    if (keep) el.querySelector('article')!.scrollTop = old
  }
  function extra() {
    el.innerHTML = header() + (tab === 1 ? library() : tree())
    el.querySelector<HTMLButtonElement>('#riftBack')!.onclick = () => exit(-1)
    el.querySelector('.on')?.scrollIntoView({ block: 'nearest', inline: 'nearest' })
    if (tab !== 1) return
    const input = el.querySelector('input')!,
      select = el.querySelector('select')!
    input.value = query
    select.value = filter
    const search = () => {
      query = input.value
      filter = select.value
      confirm = status = ''
      const temp = document.createElement('div')
      temp.innerHTML = library()
      el.querySelectorAll('nav,article,footer').forEach((x) => x.remove())
      el.querySelector('.finder span')!.textContent = temp.querySelector('.finder span')!.textContent
      el.append(...temp.querySelectorAll('nav,article,footer'))
    }
    input.oninput = search
    select.onchange = search
    input.onkeydown = (e) => {
      if (e.key === 'Enter') input.blur()
    }
  }

  function render() {
    el.dataset.tab = String(tab)
    if (tab) return extra()
    const r = regions[index],
      { wins, ranks } = g.book(index),
      total = ranks.reduce((a, b) => a + b, 0)
    const effects = (v: number[], j: number) => {
      const t = rates(v)
      return j < 2
        ? [t.vault, t.hunt, t.plain].map(pct).join(' / ')
        : j === 2
          ? pct(t.stone)
          : pct(t.extra) + ' · ' + pct(t.life)
    }
    const z = land(index)
    el.style.setProperty('--light', r.hue)
    el.innerHTML = `${header()}
 <nav>${regions.map((z, i) => `<button data-rift="${i}" class="${i === index ? 'on' : ''}" style="background-image:linear-gradient(90deg,#07101aec,#080e1855),url('./lands/chart.webp');background-size:100% 100%,100% ${regions.length * 100}%;background-position:center ${(100 * i) / (regions.length - 1)}%"><strong>${z.name}</strong><small>難度 ${z.level}　◆ ${g.book(i).ranks.reduce((a, b) => a + b, 0)}/5</small></button>`).join('')}</nav>
 <article><div class="portraitFoe" style="background-image:url('./lands/lords.webp');background-position:0 -${index * 80}px"></div><select id="jumpRegion" aria-label="快速選擇異境">${regions.map((o, i) => '<option value="' + i + '" ' + (i === index ? 'selected' : '') + '>' + (i + 1) + ' · ' + o.name + '　' + (land(i)?.theme ?? '舊域') + '</option>').join('')}</select><p>${r.foes}　／　${r.intro}${z ? `<br>${layouts[z.layout]} · ${z.event}　同源裝備／${regions[province(index)].name}` : ''}</p>
 <strong>${r.boss}</strong>　${r.tip}<p><span class="amber">${held(g.atlas) === capacity ? '圖匣已滿 · 勘探不再收圖' : '免費勘探 · 通關取得同境 T1 航圖，至圖匣改造與開啟'}</span><br>賜福　入口、懸賞、試煉、王座前庭<br>首領通關　改格石 ×1、${r.prize}寶石 ×1</p>
 <h3>永久改造　${total}/5　·　通關 ${wins} 次</h3>
 <p>只影響本境，重入生效。最多五階，無法退還。四間分支各自抽選，顯示實際機率與倍率。</p>
 ${ranks
   .map((n, j) => {
     const next = ranks.slice()
     next[j]++
     const max = n >= 3 || total >= 5
     return `<div class="node"><strong>${branchNames[j]}　${n}/3</strong><button data-branch="${j}" ${!wins || max || g.stones < n + 1 ? 'disabled' : ''}>${max ? '已滿' : !wins ? '通關解鎖' : '投入 ◆ ' + (n + 1)}</button>
 <small>${['分支房　寶庫 / 獵團 / 普通', '分支房　寶庫 / 獵團 / 普通', '菁英追加主題寶石', '首領額外裝備與寶石 · 生命倍率'][j]}</small>
 ${effects(ranks, j)} ${max ? '' : ' → ' + effects(next, j)}</div>`
   })
   .join('')}</article>
 <footer><button id="embark">進入${r.name}　›</button></footer>`
    const jump = el.querySelector<HTMLSelectElement>('#jumpRegion')!
    jump.onchange = () => {
      index = Number(jump.value)
      render()
      el.querySelector('.on')?.scrollIntoView({ block: 'nearest', inline: 'nearest' })
    }
    el.querySelectorAll<HTMLButtonElement>('[data-rift]').forEach(
      (b, i) =>
        (b.onclick = () => {
          const nav = b.parentElement!,
            top = nav.scrollTop,
            left = nav.scrollLeft
          index = i
          render()
          el.querySelector('nav')!.scrollTo(left, top)
        }),
    )
    el.querySelectorAll<HTMLButtonElement>('[data-branch]').forEach(
      (b, i) =>
        (b.onclick = () => {
          b.textContent = '確認投入'
          b.onclick = () => {
            if (!b.isConnected) return
            const top = el.querySelector('article')!.scrollTop
            if (!g.improve(index, i)) {
              b.textContent = '儲存失敗'
              return
            }
            render()
            el.querySelector('article')!.scrollTop = top
            el.querySelector('.on')!.scrollIntoView({ block: 'nearest', inline: 'nearest' })
          }
        }),
    )
    el.querySelector<HTMLButtonElement>('#riftBack')!.onclick = () => exit(-1)
    el.querySelector<HTMLButtonElement>('#embark')!.onclick = () => exit(index)
  }
  render()
}
