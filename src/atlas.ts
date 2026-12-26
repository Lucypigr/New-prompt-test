import { sigil } from './sigils'
import { corePreview } from './corePreview'
import { combine } from './rifts'
import { Inventory, outfit } from './inventory'
import { origins, stars, effects, route, valid, type Star } from './stars'
import { describe, source } from './starText'
import { calculate, artId } from './items'
import { flowRate, skills, supports, directDamage } from './combat'
import { stoneArt, activeIds, supportIds } from './codex'
import { img, packed } from './art'
import { attackInfo } from './weapons'
import { dressed } from './wardrobe'
import './atlas.css'

export function atlas(g: Inventory, camp: boolean, done: () => void) {
  const el = document.createElement('section')
  el.id = 'astral'
  el.setAttribute('role', 'dialog')
  el.innerHTML =
    '<header><button id="roster">角色</button><button id="tree">天賦</button><strong></strong><button id="leaveStars">返回 ×</button></header><main></main>'
  document.body.append(el)
  const $ = (id: string) => el.querySelector<HTMLElement>('#' + id)!
  if (g.failed) {
    el.querySelector('strong')!.textContent = '存檔異常，請重載'
    $('leaveStars').onclick = () => {
      el.remove()
      done()
    }
    return
  }
  const main = el.querySelector('main')!,
    title = el.querySelector('strong')!
  let stop = () => {},
    scroll = 0,
    selected = Math.max(0, g.origin)
  function close() {
    stop()
    el.remove()
    done()
  }
  const leave = $('leaveStars')
  leave.onclick = close
  // A drag cancelled by rotation can suppress the next synthetic click.
  let exitTap: Touch | undefined
  leave.ontouchstart = (e) => {
    exitTap = e.touches.length === 1 ? e.touches[0] : undefined
  }
  leave.ontouchcancel = () => {
    exitTap = undefined
  }
  leave.ontouchend = (e) => {
    const t = e.changedTouches[0]
    if (
      exitTap &&
      !e.touches.length &&
      t.identifier === exitTap.identifier &&
      Math.hypot(t.clientX - exitTap.clientX, t.clientY - exitTap.clientY) < 10
    ) {
      e.preventDefault()
      close()
    }
    exitTap = undefined
  }
  $('roster').onclick = roster
  $('tree').onclick = tree
  function switchTo(i: number, create = -1) {
    if (g.select(i, create)) location.reload()
    else title.textContent = '存檔失敗，請重載'
  }
  function roster() {
    stop()
    main.className = 'roster'
    const o = origins[selected],
      [skill, support] = o.starter,
      kit = outfit(selected),
      initial = calculate(1, kit),
      w = attackInfo(initial),
      list = g.choices(),
      empty = list.indexOf(null)
    title.textContent = '現役 · ' + (origins[g.origin]?.name ?? '守夜人')
    main.innerHTML = `<div class="lineup">${origins.map((a, i) => `<button data-class="${i}" class="${selected === i ? 'lit' : ''}"><canvas width="64" height="54"></canvas>${a.name}</button>`).join('')}</div>
 <div class="heroView"><div class="sun"></div><canvas width="96" height="96"></canvas><h2 style="color:${o.color}">${o.name}</h2>${o.role}</div>
 <aside><h3>初始裝備 · ${describe(o.base)}</h3><div class="weave">${kit
   .slice(0, 3)
   .map((u) => img(packed(artId(u!))))
   .join('')}${kit[0]!.name}</div>
 <small>${w.style} · 命中回能 ${w.gain}<br>${kit[1]!.name} · ${kit[2]!.name}</small>
 <h3>新角色 · 1 主動＋1 輔助 · 僅 Q</h3>
 <div class="weave">${img(stoneArt(activeIds[skill]))}${skills[skill].name} ＋ ${img(stoneArt(supportIds[support]))}${supports[support].name}</div>
 <p>${skills[skill].desc}${supports[support].desc}</p>

 ${
   camp
     ? `<button id="newHero" ${empty < 0 ? 'disabled' : ''}>${empty < 0 ? '已滿' : '建立新角色 · ' + o.name}</button>
 ${g.origin < 0 ? `<button id="adopt">原角選職 · 保留現有 ${g.jewels.length} 顆，不另發放</button>` : ''}
 <h3>本機角色 · 倉庫與進度各自獨立</h3>${list.map((s, i) => (s ? `<button data-slot="${i}" ${i === g.slot ? 'disabled' : ''}>${i === g.slot ? '◆ ' : ''}${i || '原'}　${s}</button>` : '')).join('')}`
     : '回村落後可建立和切換角色'
 }
 <h3>核心方向 · 五路可兼修</h3>${[...stars.values()]
   .filter((s) => s.owner === selected && s.rule)
   .map((s) => {
     return '<p>' + s.name + '　' + source(s) + '</p>'
   })
   .join('')}</aside>`
    el.querySelectorAll<HTMLElement>('[data-class]').forEach(
      (b, i) =>
        (b.onclick = () => {
          scroll = el.querySelector('.lineup')!.scrollTop
          selected = i
          roster()
        }),
    )
    el.querySelector('.lineup')!.scrollTop = scroll
    el.querySelectorAll<HTMLElement>('[data-slot]').forEach(
      (b) => (b.onclick = () => switchTo(+b.dataset.slot!)),
    )
    if (camp) {
      $('newHero').onclick = () => switchTo(empty, selected)
      if ($('adopt'))
        $('adopt').onclick = () => {
          $('adopt').textContent = '確認綁定 ' + o.name + '？不可改職'
          $('adopt').onclick = () => {
            if (g.adopt(selected)) location.reload()
            else title.textContent = '備份失敗，未變更'
          }
        }
    }
    $('roster').className = 'lit'
    $('tree').className = ''
    const kits = origins.map((_, i) => outfit(i).map((it) => it && { ...it, starter: true }))
    let raf = 0,
      last = -1
    function draw(t: number) {
      const tick = Math.floor(t / 110)
      if (last !== tick) {
        last = tick
        el.querySelectorAll('canvas').forEach((c, i) => {
          const big = i === kits.length,
            n = big ? selected : i,
            ctx = c.getContext('2d')!,
            step = tick % 24
          ctx.clearRect(0, 0, c.width, c.height)
          const pose =
            big && step >= 18 ? (['staff', 'wand', 'bow', 'crossbow'].includes(initial.weapon!) ? 7 : 3) : 0
          ctx.drawImage(
            dressed(big ? [1, 2, 0, -1][Math.floor(tick / 24) % 4] : 1, pose, tick % 6, kits[n], n, -1),
            big ? 0 : -16,
            big ? 0 : -22,
          )
        })
      }
      raf = requestAnimationFrame(draw)
    }
    draw(0)
    stop = () => cancelAnimationFrame(raf)
  }
  function tree() {
    if (g.origin < 0) {
      roster()
      title.textContent = '請先選職'
      return
    }
    stop()
    $('roster').className = ''
    $('tree').className = 'lit'
    main.className = 'tree'
    main.innerHTML =
      '<div class="sky"><canvas></canvas><nav><button id="homeStar">起點</button><button id="allStars">全圖</button><button id="plusStar">＋</button><button id="minusStar">－</button></nav></div><aside><div class="query"><input id="findStar" placeholder="搜尋核心或效果"><button id="nextStar">下一個</button></div><div id="detail"></div><div id="coreNav"></div><button id="resetStars">免費重置</button><div class="legend"><span style="color:#ffce82">◆ 已點</span>　<span style="color:#77ffff">◉ 可點</span>　✦ 核心<br>拖曳移動 · 雙指縮放 · 點選預覽路徑<br>起始 2 點，每升級 +1，逢五級再 +1，最多 72 點。外圈專精於 3、5、7 級解鎖，兩支可兼修。<div id="acquired"></div></div></aside>'
    const c = el.querySelector('canvas')!,
      ctx = c.getContext('2d')!,
      search = $('findStar') as HTMLInputElement
    const root = origins[g.origin],
      all = [...stars.values()]
    let pick = stars.get(root.id)!,
      z = 1,
      ox = pick.x,
      oy = pick.y,
      w = 0,
      h = 0,
      steps: string[] = [],
      hits: Star[] = [],
      hitIndex = 0
    function draw() {
      ctx.clearRect(0, 0, w, h)
      const coreX = w / 2 - ox * z,
        coreY = h / 2 - oy * z
      ctx.strokeStyle = '#c9a46938'
      ctx.lineWidth = 1
      for (const radius of [112, 118, 123, 578, 590, 812]) {
        ctx.beginPath()
        ctx.arc(coreX, coreY, radius * z, 0, Math.PI * 2)
        ctx.stroke()
      }
      for (let j = 0; j < 12; j++) {
        const a = (Math.PI * j) / 6,
          b = a + (Math.PI * 5) / 6
        ctx.beginPath()
        ctx.moveTo(coreX + 109 * z * Math.cos(a), coreY + 109 * z * Math.sin(a))
        ctx.lineTo(coreX + 109 * z * Math.cos(b), coreY + 109 * z * Math.sin(b))
        ctx.stroke()
      }
      ctx.fillStyle = '#f4d18c'
      ctx.font = 'bold ' + Math.max(10, Math.round(z * 23)) + 'px serif'
      ctx.textAlign = 'center'
      ctx.fillText('星 契', coreX, coreY + 5 * z)

      const lit = new Set([root.id, ...g.path]),
        trail = new Set([...lit, ...steps])
      const X = (s: Star) => Math.round(w / 2 + (s.x - ox) * z),
        Y = (s: Star) => Math.round(h / 2 + (s.y - oy) * z)
      for (const s of all)
        for (const k of s.links) {
          if (k < s.id) continue
          const b = stars.get(k)!,
            on = lit.has(k) && lit.has(s.id),
            next = trail.has(k) && trail.has(s.id)
          ctx.strokeStyle = on ? '#ffe3a1' : next ? '#53ece5' : b.rule || s.rule ? '#a67b49' : '#435069'
          ctx.lineWidth = on ? 3 : next ? 2 : 1.4
          ctx.beginPath()
          ctx.moveTo(X(s), Y(s))
          ctx.lineTo(X(b), Y(b))
          ctx.stroke()
        }
      for (const s of all) {
        const x = X(s),
          y = Y(s),
          r = Math.max(3, Math.round((s.rule ? 26 : s.large ? 18 : 13) * Math.min(z, 1.4)))
        if (x < -60 || x > w + 60 || y < -60 || y > h + 60) continue
        const color = origins[s.owner].color,
          on = lit.has(s.id),
          near =
            s.links.some((k) => lit.has(k)) &&
            s.gate <= g.level &&
            (!s.private || s.owner === g.origin) &&
            s.id.includes('-') &&
            g.remaining > 0
        ctx.save()
        ctx.translate(x, y)
        const ring = (radius: number, stroke: string, fill: string) => {
          ctx.beginPath()
          const n = s.rule ? 8 : s.large ? 8 : 12
          for (let i = 0; i < n; i++)
            ctx.lineTo(
              Math.round(radius * Math.sin((2 * Math.PI * i) / n)),
              Math.round(radius * Math.cos((2 * Math.PI * i) / n)),
            )
          ctx.closePath()
          ctx.fillStyle = fill
          ctx.fill()
          ctx.strokeStyle = stroke
          ctx.stroke()
        }
        ctx.lineWidth = 1.5
        if (s === pick || hits.includes(s)) ring(r + 4, s === pick ? '#fff8cc' : '#64ffad', '#183944')
        if (on || near) {
          ctx.shadowColor = on ? '#ffa32a' : '#46d9ed'
          ctx.shadowBlur = 10
        }
        ring(
          r,
          on ? '#ffe5a5' : near || trail.has(s.id) ? '#72fcff' : color,
          on ? '#824219' : near ? '#10465c' : '#101729',
        )
        ctx.shadowBlur = 0
        if (s.rule && r >= 5) {
          ctx.lineWidth = 1
          ring(r - 2, on ? '#ffe29d' : '#a68051', '#111024')
          ring(r * 0.81, color, '#091221')
          ctx.imageSmoothingEnabled = false
          const u = Math.round(r * 0.68)
          ctx.drawImage(sigil(s.rule, color), -u, -u, u * 2, u * 2)
          ctx.fillStyle = '#ffe3aa'
          for (const [a, b] of [
            [-r, 0],
            [r, 0],
            [0, -r],
            [0, r],
          ])
            ctx.fillRect(a - 2, b - 2, 4, 4)
        } else if (r >= 9) {
          const key = Object.keys(s.mod)[0]
          const motif = /hp|regen|leech/.test(key)
            ? 0
            : /armor|guard/.test(key)
              ? 1
              : /speed|haste|roll|rush/.test(key)
                ? 2
                : /mp|flow|gain/.test(key)
                  ? 3
                  : /fire|ash/.test(key)
                    ? 4
                    : /crit|impact|focus/.test(key)
                      ? 5
                      : /shot|far|hunt/.test(key)
                        ? 6
                        : /spirit|hex|curse/.test(key)
                          ? 7
                          : s.owner + 8
          const rows = [
            [0, 54, 127, 127, 62, 28, 8],
            [127, 65, 73, 73, 93, 34, 28],
            [6, 12, 30, 60, 24, 48, 96],
            [8, 28, 54, 99, 65, 99, 62],
            [4, 22, 22, 55, 127, 107, 54],
            [8, 42, 28, 119, 28, 42, 8],
            [31, 3, 7, 13, 25, 48, 32],
            [62, 99, 65, 85, 99, 62, 42],
            [8, 28, 62, 42, 42, 127, 8],
            [1, 3, 6, 44, 24, 52, 64],
            [60, 34, 73, 127, 73, 34, 60],
            [8, 28, 42, 93, 42, 28, 8],
            [42, 28, 62, 85, 62, 20, 34],
            [8, 42, 42, 62, 28, 8, 8],
          ][motif]
          const px = Math.max(1, Math.floor(r / 5))
          ctx.fillStyle = on ? '#fff2bf' : near ? '#b5ffff' : color
          rows.forEach((line, j) => {
            for (let i = 0; i < 7; i++)
              if (line & (1 << i))
                ctx.fillRect(Math.round((i - 3.5) * px), Math.round((j - 3.5) * px), px, px)
          })
        }
        if ((s.rule && z > 0.8) || (!s.id.includes('-') && z > 0.27)) {
          ctx.font = 'bold 12px serif'
          ctx.textAlign = 'center'
          ctx.lineWidth = 3
          ctx.strokeStyle = '#050815'
          ctx.strokeText(s.name, 0, r + 14)
          ctx.fillStyle = color
          ctx.fillText(s.name, 0, r + 14)
        }
        ctx.restore()
      }
    }
    function refresh() {
      const owned = g.path.includes(pick.id),
        routeTo = route(g.origin, g.path, pick.id, g.level)
      steps = routeTo ?? []
      const next = owned ? g.path.filter((k) => k !== pick.id) : g.path.concat(steps)
      const ok = valid(g.origin, next, g.level) && (owned ? camp : steps.length > 0)
      const reason =
        pick.id === root.id
          ? '職業起點'
          : !pick.id.includes('-')
            ? '其他職業起點'
            : pick.private && pick.owner !== g.origin
              ? '其他職業專精'
              : pick.gate > g.level
                ? '需要 Lv.' + pick.gate
                : owned
                  ? !camp
                    ? '回村洗點'
                    : ok
                      ? '退還 1 點'
                      : '會斷開路徑'
                  : steps.length > g.remaining
                    ? '需要 ' + steps.length + ' 點'
                    : '投入 ' + steps.length + ' 點'
      $('coreNav').innerHTML = all
        .filter((n) => n.owner === g.origin && n.rule)
        .map(
          (n) =>
            '<button data-star="' +
            n.id +
            '" class="' +
            (pick === n ? 'lit' : '') +
            '">' +
            n.name +
            '</button>',
        )
        .join('')
      $('coreNav')
        .querySelectorAll('button')
        .forEach((b) => (b.onclick = () => center(stars.get(b.dataset.star!)!)))
      title.textContent = root.name + ' · ' + g.remaining + ' 點'
      $('acquired').innerHTML =
        '<h3>已啟用 · ' +
        g.path.length +
        '</h3>' +
        [root.id, ...g.path]
          .map((id) => {
            const n = stars.get(id)!
            return '<p>' + n.name + '　' + source(n) + '</p>'
          })
          .join('')
      const old = g.stats,
        st = calculate(g.level, g.equipped, g.gift, combine(effects(g.origin, next), g.boons))
      const preview = (name: string, a: number, b: number) =>
        Math.abs(a - b) < 0.001 ? '' : name + ' ' + +a.toFixed(1) + ' → ' + +b.toFixed(1) + '　'
      const summary =
        preview('普攻', attackInfo(old).hit, attackInfo(st).hit) +
        g.builds
          .filter((b) => b.skill >= 0)
          .map((b) => preview(skills[b.skill].name, directDamage(b, old), directDamage(b, st)))
          .join('') +
        preview('生命', old.hp, st.hp) +
        preview('能量', old.mp, st.mp) +
        preview('命中回能', attackInfo(old).gain, attackInfo(st).gain) +
        preview('自然回能', flowRate(old), flowRate(st))
      $('detail').innerHTML =
        `<h3 class="nodeName">${pick.name} · ${pick.rule ? (pick.private ? '專屬核心' : '跨職核心') : pick.private ? '專精' : pick.large ? '要點' : '星點'}${owned ? ' ◆' : ''}</h3>${pick.rule ? '' : source(pick)}<button id="invest" ${ok ? '' : 'disabled'}>${reason}</button>${pick.rule ? corePreview(pick, old, st, [...g.builds, ...g.circuits]) : '<small>' + summary + '</small>'}<p>${steps.map((k) => stars.get(k)!.name).join(' › ') || '永久天賦 · 回村可免費洗點'}</p>`
      $('invest').onclick = () => {
        if (ok && g.allocate(next)) refresh()
        else title.textContent = '存檔失敗'
      }
      $('resetStars').textContent = camp ? '免費重置' : '回村可洗點'
      ;($('resetStars') as HTMLButtonElement).disabled = !camp || !g.path.length
      $('resetStars').onclick = () => {
        $('resetStars').textContent = '確認退還全部點數？'
        $('resetStars').onclick = () => {
          if (camp && g.allocate([])) refresh()
        }
      }
      draw()
    }
    function center(s: Star) {
      el.querySelector('aside')!.scrollTop = 0
      pick = s
      ox = s.x
      oy = s.y
      z = 1
      refresh()
    }
    $('homeStar').onclick = () => center(stars.get(root.id)!)
    $('allStars').onclick = () => {
      ox = oy = 0
      z = Math.min(w, h) / 1780
      draw()
    }
    const zoom = (q: number, x = w / 2, y = h / 2) => {
      const before = z
      z = Math.max(Math.min(w, h) / 1800, Math.min(2.4, z * q))
      ox += (x - w / 2) * (1 / before - 1 / z)
      oy += (y - h / 2) * (1 / before - 1 / z)
      draw()
    }
    $('plusStar').onclick = () => zoom(1.4)
    $('minusStar').onclick = () => zoom(0.72)
    search.oninput = () => {
      hits = search.value ? all.filter((s) => (s.name + source(s)).includes(search.value)) : []
      hitIndex = 0
      if (hits.length) center(hits[0])
      else draw()
      $('nextStar').textContent = hits.length ? '1/' + hits.length : '無結果'
    }
    $('nextStar').onclick = () => {
      if (hits.length) {
        hitIndex = (hitIndex + 1) % hits.length
        center(hits[hitIndex])
        $('nextStar').textContent = hitIndex + 1 + '/' + hits.length
      }
    }
    type Point = { x: number; y: number }
    const touches = new Map<number, Point>()
    let start: Point | undefined
    const at = (e: MouseEvent) => ({
      x: e.clientX - c.getBoundingClientRect().left,
      y: e.clientY - c.getBoundingClientRect().top,
    })
    const dist = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.y - b.y)
    c.onwheel = (e) => {
      e.preventDefault()
      const p = at(e)
      zoom(Math.exp(-e.deltaY * 0.002), p.x, p.y)
    }
    c.onpointerdown = (e) => {
      c.setPointerCapture(e.pointerId)
      touches.set(e.pointerId, at(e))
      start = touches.size === 1 ? at(e) : undefined
    }
    c.onpointermove = (e) => {
      const old = touches.get(e.pointerId),
        p = at(e)
      if (!old) return
      if (start && dist(start, p) > 5) start = undefined
      if (touches.size === 1) {
        ox -= (p.x - old.x) / z
        oy -= (p.y - old.y) / z
        draw()
      } else {
        const other = [...touches].find(([id]) => id !== e.pointerId)![1]
        zoom(dist(other, p) / Math.max(1, dist(other, old)), other.x, other.y)
      }
      touches.set(e.pointerId, p)
    }
    c.onpointercancel = c.onlostpointercapture = (e) => {
      touches.delete(e.pointerId)
      start = undefined
    }
    c.onpointerup = (e) => {
      if (start && touches.has(e.pointerId)) {
        const p = at(e),
          distance = (s: Star) => Math.hypot(w / 2 + (s.x - ox) * z - p.x, h / 2 + (s.y - oy) * z - p.y)
        const nearest = all.slice().sort((a, b) => distance(a) - distance(b))[0]
        if (distance(nearest) < Math.max(21, (nearest.rule ? 28 : 22) * z)) {
          el.querySelector('aside')!.scrollTop = 0
          pick = nearest
          if (z < 0.74) center(pick)
          else refresh()
        }
      }
      touches.delete(e.pointerId)
      start = undefined
    }
    const observer = new ResizeObserver(() => {
      touches.clear()
      start = undefined
      w = c.clientWidth
      h = c.clientHeight
      const ratio = Math.min(devicePixelRatio, 2)
      c.width = w * ratio
      c.height = h * ratio
      ctx.scale(ratio, ratio)
      draw()
    })
    observer.observe(c)
    stop = () => observer.disconnect()
    refresh()
  }
  if (g.origin >= 0) tree()
  else roster()
}
