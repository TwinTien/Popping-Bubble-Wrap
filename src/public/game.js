export const clamp = (n) => Math.max(0, Math.min(1, n))
export const cells = Array.from({ length: 30 }, (_, i) => ({
  i,
  x: 157 + (i % 5) * 156.55,
  y: 554 + Math.floor(i / 5) * 156.55,
}))

// All times are milliseconds on the same pausable clock.
export class Game {
  constructor(config, sound = () => {}) {
    this.cfg = config
    this.seq = config.colors.map((color, i) => ({ color, cell: [6, 3, 17, 14, 24][i] }))
    this.sound = sound
    this.reset()
  }
  reset() {
    this.mode = 'ready'
    this.next = 0
    this.guide = -1
    this.wrong = null
    this.popAt = cells.map(() => Infinity)
    this.touchedAt = cells.map(() => Infinity)
    this.drag = null
    this.free = new Map()
    this.scroll = this.destination = this.crinkleAt = 0
  }
  start(t) {
    // Draw without replacement. Title interactions are independent of the next round.
    const pool = cells.map((c) => c.i)
    for (const step of this.seq) {
      const index = Math.floor(Math.random() * pool.length)
      step.cell = pool.splice(index, 1)[0]
    }
    this.review(t)
  }
  review(t) {
    this.reset()
    this.mode = 'guide'
    this.advanceAt = t + this.cfg.introMs
    this.sound('start')
  }
  get count() {
    // Count sequence hits and cells cleared by the roll, never free squeezes.
    return this.popAt.filter((time, cell) => Number.isFinite(time) && !this.free.has(cell)).length
  }
  freePreview(t) {
    if (this.mode === 'wrong' || this.mode === 'won' || this.destination > 0) return null
    let latest = null
    const target = this.seq[this.next - 1]?.cell
    for (const squeeze of this.free.values()) {
      if (t - this.popAt[squeeze.cell] >= this.cfg.profileHoldMs) continue
      if (
        this.next &&
        this.touchedAt[target] > squeeze.start &&
        (squeeze.id === null || t - this.popAt[target] < this.cfg.showPopMs)
      )
        continue
      if (!latest || squeeze.start >= latest.start) latest = squeeze
    }
    return latest
  }
  cancelHolds(id) {
    for (const [cell, press] of this.free) {
      if (press.id !== null && (id === undefined || press.id === id)) this.free.delete(cell)
    }
  }
  pop(cell, t) {
    this.popAt[cell] = t
    this.sound('pop', cell, this.mode !== 'clear')
  }
  update(t) {
    if (this.mode === 'guide' && t >= this.advanceAt) {
      // Always give each position its full preview, even after a slow frame.
      if (this.guide + 1 < this.seq.length) {
        this.guide++
        // An unrevealed target behaves just like any other silver pocket.
        const revealed = this.seq[this.guide].cell
        this.free.delete(revealed)
        this.popAt[revealed] = Infinity
        this.shownAt = t
        this.advanceAt = t + this.cfg.previewMs
        this.sound('voice', this.guide)
      } else {
        this.mode = 'play'
        this.sound('turn')
      }
    }
    for (const [cell, press] of this.free) {
      if (t >= press.due && !Number.isFinite(this.popAt[cell])) {
        this.popAt[cell] = t
        this.sound('squeezePop')
      }
    }
    // A touch is accepted immediately. Its animation never blocks another choice.
    if (this.mode === 'play' || this.mode === 'wrong') {
      for (const { cell } of this.seq) {
        if (t - this.touchedAt[cell] >= this.cfg.pressMs && !Number.isFinite(this.popAt[cell]))
          this.pop(cell, t)
      }
      if (this.mode === 'wrong' && t - this.wrong.t >= this.cfg.retryMs) this.review(t)
      else if (this.seq.every(({ cell }) => Number.isFinite(this.popAt[cell]))) {
        this.mode = 'clear'
        this.lastFrame = t
        this.sound('clear')
      }
    }
    if (this.mode === 'clear') {
      const step = Math.min(60, t - this.lastFrame) * this.cfg.rollSpeed
      this.lastFrame = t
      const old = this.scroll
      this.scroll = Math.min(this.destination, old + step)
      if (this.scroll > old) {
        if (t >= this.crinkleAt) {
          this.sound('crinkle')
          this.crinkleAt = t + 93
        }
        for (const c of cells) {
          const offset = (Math.floor(c.i / 5) % 2 ? 1 : -1) * ((c.i % 5) - 2) * 19
          if (this.edge > c.y + offset + 98) continue
          // An already flattened cell crosses the roller silently.
          this.free.delete(c.i)
          if (!Number.isFinite(this.popAt[c.i])) this.pop(c.i, t)
        }
      }
      if (this.scroll >= 1) {
        this.mode = 'won'
        this.wonAt = t
        this.drag = null
        this.sound('win')
      }
    }
  }
  get edge() {
    return 1438 - 1100 * this.scroll
  }
  down(t, x, y, id) {
    this.update(t)
    if (this.mode === 'wrong' || this.mode === 'won') return
    if (this.mode === 'clear') {
      if (this.drag || this.destination >= 1) return
      if (y >= Math.min(this.cfg.swipeStartY, this.edge - 130)) this.drag = { id, y, base: this.destination }
      if (this.destination > 0) return
    }
    const c = cells.find((c) => Math.hypot(x - c.x, y - c.y) <= 78)
    if (!c || this.free.has(c.i) || Number.isFinite(this.touchedAt[c.i])) return
    // On the cover, the source artwork already has two flat and three marked cells.
    if (this.mode === 'ready' && [0, 5, 7, 18, 21].includes(c.i)) return
    const rank = this.seq.findIndex((s) => s.cell === c.i)
    if (this.mode === 'ready' || rank < 0 || (this.mode === 'guide' && rank > this.guide)) {
      this.free.set(c.i, { cell: c.i, id, start: t, due: Infinity })
      this.sound('press')
      return
    }
    if (this.mode !== 'play' || this.next === this.seq.length) return
    if (c.i !== this.seq[this.next].cell) {
      this.wrong = { cell: c.i, t }
      this.mode = 'wrong'
      this.sound('retry')
      return
    }
    this.touchedAt[c.i] = t
    this.next++
    this.sound('press')
  }
  move(t, x, y, id) {
    if (this.drag?.id === id) {
      const amount = (this.drag.y - y) / 1060
      if (amount > this.cfg.swipeSlop || this.destination > 0) {
        this.cancelHolds()
        this.destination = Math.max(this.destination, clamp(this.drag.base + amount))
      }
    }
  }
  up(t, id, cancelled = false) {
    if (cancelled) this.cancelHolds(id)
    else {
      for (const press of this.free.values()) {
        if (press.id !== id) continue
        press.id = null
        press.due = Math.max(t, press.start + this.cfg.pressMs)
      }
      this.update(t)
    }
    if (this.drag?.id === id) {
      this.drag = null
      if (!cancelled && this.destination >= this.cfg.swipeCommit) this.destination = 1
      else if (cancelled) this.destination = this.scroll
    }
  }
  frame(cell, t) {
    const elapsed = t - this.popAt[cell]
    if (elapsed >= 0) return Math.min(17, 12 + Math.floor(elapsed * 0.06))
    const age = t - (this.free.get(cell)?.start ?? this.touchedAt[cell])
    if (age >= 0) return 1 + Math.floor(10 * clamp(age / this.cfg.pressMs))
    return 0
  }
}
