// The camera is measured in world units. Only the backing store follows device density.
export class Display {
  width = 500
  height = 280
  portrait = false
  private lastWidth = 0
  private lastDpr = 0
  private ceiling: number
  private samples = 0
  private late = 0
  private stable = 0
  private pending = true
  private gradient!: CanvasGradient

  constructor(
    private c: CanvasRenderingContext2D,
    private touch: boolean,
  ) {
    this.ceiling = touch ? 2 : 2.5
    const invalidate = () => {
      this.pending = true
    }
    new ResizeObserver(invalidate).observe(c.canvas)
    new MutationObserver(invalidate).observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-tall'],
    })
    window.addEventListener('resize', invalidate)
    window.visualViewport?.addEventListener('resize', invalidate)
    // Older mobile Safari versions may emit proprietary gestures despite touch-action.
    for (const name of ['gesturestart', 'gesturechange'])
      document.addEventListener(name, (e) => e.preventDefault(), { passive: false })
    this.resize()
  }
  frame(ms: number, active: boolean) {
    if (!active || ms > 125 || ms <= 0) {
      this.samples = this.late = this.stable = 0
    } else {
      if (ms > 24) this.late++
      if (++this.samples >= 90) {
        const old = this.ceiling
        if (this.late >= 8) {
          this.ceiling = Math.max(1.5, this.ceiling - 0.5)
          this.stable = 0
        } else if (this.late <= 2) {
          if (++this.stable >= 6) {
            this.ceiling = Math.min(2.5, this.ceiling + 0.5)
            this.stable = 0
          }
        } else this.stable = 0
        if (old !== this.ceiling) this.pending = true
        this.samples = this.late = 0
      }
    }
    if (!this.pending && devicePixelRatio === this.lastDpr) return false
    return this.resize()
  }
  private resize() {
    const c = this.c,
      canvas = c.canvas
    const w = canvas.clientWidth,
      h = canvas.clientHeight
    this.pending = false
    if (!w || !h) return false
    const portrait = document.documentElement.hasAttribute('data-tall')
    const changed = this.portrait !== portrait
    this.portrait = portrait
    this.lastDpr = devicePixelRatio || 1
    const oldWidth = this.width,
      oldHeight = this.height
    // A moving address bar should reveal more floor, not change the size of the hero.
    if (portrait) {
      this.width = Math.round(Math.min(624, Math.max(364, (280 * w) / h)))
      this.lastWidth = w
    } else if (changed || !this.touch || w !== this.lastWidth) {
      this.width = Math.round(Math.min(624, Math.max((272 * w) / h, Math.min(500, (366 * w) / h))))
      this.lastWidth = w
    }
    this.height = (this.width * h) / w
    const scale = Math.min(
      this.ceiling,
      Math.max(1, (w * this.lastDpr) / this.width),
      Math.sqrt(1100000 / (this.width * this.height)),
    )
    const px = Math.round(this.width * scale),
      py = Math.round(this.height * scale)
    if (
      canvas.width === px &&
      canvas.height === py &&
      this.gradient &&
      oldWidth === this.width &&
      oldHeight === this.height
    )
      return false
    if (canvas.width !== px) canvas.width = px
    if (canvas.height !== py) canvas.height = py
    c.setTransform(px / this.width, 0, 0, py / this.height, 0, 0)
    c.imageSmoothingEnabled = false
    this.gradient = c.createLinearGradient(0, 0, 0, this.height)
    this.gradient.addColorStop(0, '#030616ce')
    this.gradient.addColorStop(0.24, '#05082000')
    this.gradient.addColorStop(0.73, '#05082000')
    this.gradient.addColorStop(1, '#030417ac')
    return true
  }
  shade() {
    this.c.fillStyle = this.gradient
    this.c.fillRect(0, 0, this.width, this.height)
  }
}
