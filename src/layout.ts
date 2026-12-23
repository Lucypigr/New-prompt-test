// Orientation is a preference. The available space, including split-screen,
// always wins outside the range where both control arrangements fit.
export const layouts = ['自動', '直向優先', '橫向優先']
const key = 'abyssfall.layout.v1'
export function viewport(cancel: () => void) {
  const root = document.documentElement,
    hint = document.getElementById('orientationHint')!
  const vv = window.visualViewport
  let pref = 0,
    w = 0,
    h = 0,
    timer = 0,
    stale = false,
    epoch = 0,
    until = 0
  const down = new Set<number>()
  try {
    const saved = Number(localStorage.getItem(key))
    if (layouts[saved]) pref = saved
  } catch {}
  function interrupt() {
    epoch++
    if (down.size) stale = true
    down.clear()
    cancel()
  }
  // A Safari click synthesized after a cancelled tap must never confirm a
  // transaction on the rearranged screen. A fresh pointerdown starts a new tap.
  window.addEventListener(
    'pointerdown',
    (e) => {
      stale = false
      down.add(e.pointerId)
    },
    true,
  )
  for (const event of ['pointerup', 'pointercancel'] as const)
    window.addEventListener(event, (e) => down.delete(e.pointerId), true)
  window.addEventListener(
    'click',
    (e) => {
      if (stale && e.detail) {
        e.preventDefault()
        e.stopImmediatePropagation()
      }
    },
    true,
  )
  function keyboard() {
    const search = document.activeElement instanceof HTMLInputElement
    const inset = !!vv && search && vv.height < Math.max(innerHeight, h) - 60
    root.toggleAttribute('data-keyboard', inset)
    if (inset) {
      root.style.setProperty('--visible-top', vv.offsetTop + 'px')
      root.style.setProperty('--visible-height', vv.height + 'px')
    }
  }
  function fit(force = false) {
    const width = innerWidth,
      height = innerHeight
    if (!width || !height) return
    const typing = document.activeElement instanceof HTMLInputElement
    if (typing && width === w && !force) {
      keyboard()
      return
    }
    const tall = width / height < (pref === 1 ? 1.09 : pref === 2 ? 0.91 : 1)
    const changed = tall !== root.hasAttribute('data-tall')
    if (w && (changed || width !== w || height !== h)) {
      interrupt()
      if (changed || width !== w) {
        until = performance.now() + 180
        if (typing) (document.activeElement as HTMLInputElement).blur()
      }
    }
    root.toggleAttribute('data-tall', tall)
    if (!w || changed || force) {
      clearTimeout(timer)
      hint.hidden = !pref || tall === (pref === 1)
      hint.textContent = '已適應視窗 · 轉為' + (pref === 1 ? '直向' : '橫向') + '可用偏好版面'
      timer = window.setTimeout(() => (hint.hidden = true), 3400)
    }
    w = width
    h = height
    keyboard()
  }
  // WebKit can report the previous layout viewport during a rotation.
  let recheck = 0
  function resize() {
    fit()
    cancelAnimationFrame(recheck)
    recheck = requestAnimationFrame(() => fit())
  }
  window.addEventListener('resize', resize)
  window.addEventListener('pageshow', () => fit())
  window.addEventListener('orientationchange', () => {
    interrupt()
    resize()
  })
  window.addEventListener('blur', interrupt)
  document.addEventListener('visibilitychange', () => (document.hidden ? interrupt() : fit()))
  document.addEventListener('focusout', () => requestAnimationFrame(() => fit()))
  document.addEventListener('focusin', keyboard)
  vv?.addEventListener('resize', resize)
  vv?.addEventListener('scroll', keyboard)
  fit()
  return {
    get preference() {
      return pref
    },
    get epoch() {
      return epoch
    },
    get settling() {
      return performance.now() < until
    },
    select(i: number) {
      pref = i
      try {
        localStorage.setItem(key, '' + i)
      } catch {}
      fit(true)
    },
  }
}
