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
    this.drag = null
    this.presses = new Map()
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
    return this.popAt.filter(
      (time, cell) => Number.isFinite(time) && !this.presses.get(cell)?.silver && cell !== this.wrong?.cell,
    ).length
  }
  preview(t) {
    if (this.wrong) return this.wrong
    if (this.mode === 'won' || this.destination > 0) return null
    let held = null, latest = null
    for (const press of this.presses.values()) {
      if (t - this.popAt[press.cell] >= this.cfg.profileHoldMs) continue
      if (press.id != null) held = press
      latest = press
    }
    return held ?? latest
  }
  pressure(press, t) {
    const elapsed = (press.released ?? t) - press.start
    const recovery = press.released == null ? 1 : clamp(1 - (t - press.released) / this.cfg.recoverMs) ** 2
    return clamp(elapsed / this.cfg.pressMs) * recovery
  }
  cancelHolds(t, id) {
    for (const press of this.presses.values()) {
      if (press.id != null && (id === undefined || press.id === id)) {
        press.id = null
        press.released = t
      }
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
        this.presses.delete(revealed)
        this.popAt[revealed] = Infinity
        this.shownAt = t
        this.advanceAt = t + this.cfg.previewMs
        this.sound('voice', this.guide)
      } else {
        this.mode = 'play'
        this.sound('turn')
      }
    }
    // Resolve simultaneous holds in press order. Only a rupture commits a choice.
    for (const [cell, press] of this.presses) {
      if (press.released != null && t - press.released >= this.cfg.recoverMs) this.presses.delete(cell)
      if (press.id == null || t - press.start < this.cfg.pressMs) continue
      press.id = null
      if (press.silver) {
        this.popAt[cell] = t
        this.sound('squeezePop')
      } else if (press.rank !== this.next) {
        this.popAt[cell] = t
        this.wrong = press
        this.mode = 'wrong'
        this.cancelHolds(t)
        this.sound('retry')
        break
      } else {
        this.pop(cell, t)
        this.next++
        if (this.next === this.seq.length) {
          this.mode = 'clear'
          this.lastFrame = t
          this.sound('clear')
        }
      }
    }
    if (this.wrong && t - this.popAt[this.wrong.cell] >= this.cfg.retryMs) this.review(t)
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
          this.presses.delete(c.i)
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
    if (!c || this.presses.get(c.i)?.id != null || Number.isFinite(this.popAt[c.i])) return
    // On the cover, the source artwork already has two flat and three marked cells.
    if (this.mode === 'ready' && [0, 5, 7, 18, 21].includes(c.i)) return
    const rank = this.seq.findIndex((s) => s.cell === c.i)
    const silver = this.mode === 'ready' || rank < 0 || (this.mode === 'guide' && rank > this.guide)
    if (!silver && this.mode !== 'play') return
    // Re-pressing a recovering cell starts a fresh hold at the end of the queue.
    this.presses.delete(c.i)
    this.presses.set(c.i, { cell: c.i, id, start: t, rank, silver, dx: x - c.x, dy: y - c.y })
    this.sound('press')
  }
  move(t, x, y, id) {
    for (const press of this.presses.values()) {
      if (press.id !== id) continue
      const c = cells[press.cell]
      if (Math.hypot(x - c.x, y - c.y) > 78) this.cancelHolds(t, id)
      else {
        press.dx = x - c.x
        press.dy = y - c.y
      }
    }
    if (this.drag?.id === id) {
      const amount = (this.drag.y - y) / 1060
      if (amount > this.cfg.swipeSlop || this.destination > 0) {
        this.cancelHolds(t)
        this.destination = Math.max(this.destination, clamp(this.drag.base + amount))
      }
    }
  }
  up(t, id, cancelled = false) {
    // A release at the threshold can land between two animation frames.
    if (!cancelled) this.update(t)
    this.cancelHolds(t, id)
    if (this.drag?.id === id) {
      this.drag = null
      if (!cancelled && this.destination >= this.cfg.swipeCommit) this.destination = 1
      else if (cancelled) this.destination = this.scroll
    }
  }
  frame(cell, t) {
    const elapsed = t - this.popAt[cell]
    if (elapsed >= 0) return Math.min(17, 12 + Math.floor(elapsed * 0.06))
    const press = this.presses.get(cell)
    return press ? Math.ceil(11 * this.pressure(press, t)) : 0
  }
}
