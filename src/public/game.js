export const clamp = (n) => Math.max(0, Math.min(1, n))
export const cells = Array.from({ length: 30 }, (_, i) => ({
  i,
  x: 157 + (i % 5) * 156.55,
  y: 554 + Math.floor(i / 5) * 156.55,
}))

// All times are milliseconds on the same pausable clock.
export class Game {
  constructor(config, sound = () => {}) {
    this.cells = cells
    this.cfg = config
    this.seq = config.freePlay ? [] : config.colors.map((color, i) => ({ color, cell: [6, 3, 17, 14, 24][i] }))
    this.sound = sound
    this.reset()
  }
  reset(t = 0) {
    if (this.presses) this.cancelHolds(t)
    this.mode = this.cfg.freePlay ? 'free' : 'ready'
    this.next = 0
    this.guide = -1
    this.wrong = null
    this.popAt = this.cells.map(() => Infinity)
    this.waveAt = -Infinity
    this.waveSkipped = new Set()
    this.lastSnap = -Infinity
    this.chain = 0
    this.drag = null
    this.presses = new Map()
    this.rubs = new Map()
    this.scroll = this.destination = this.crinkleAt = 0
  }
  start(t) {
    if (this.cfg.freePlay) return this.review(t)
    // Draw without replacement. Title interactions are independent of the next round.
    const pool = cells.map((c) => c.i)
    for (const step of this.seq) {
      const index = Math.floor(Math.random() * pool.length)
      step.cell = pool.splice(index, 1)[0]
    }
    this.review(t)
  }
  review(t) {
    this.reset(t)
    this.waveAt = t
    if (this.cfg.freePlay) return
    this.mode = 'guide'
    this.advanceAt = t + this.cfg.introMs
    this.sound('start')
  }
  get count() {
    if (this.mode === 'free') return this.popAt.filter(Number.isFinite).length
    // Count sequence hits and cells cleared by the roll, never free squeezes.
    return this.popAt.filter(
      (time, cell) => Number.isFinite(time) && !this.presses.get(cell)?.silver && cell !== this.wrong?.cell,
    ).length
  }
  isFlat(cell) {
    // The cover photograph already includes two collapsed pockets.
    return Number.isFinite(this.popAt[cell]) || (this.mode === 'ready' && (cell === 0 || cell === 5))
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
    if (held) return held
    for (const rub of this.rubs.values()) {
      if (rub.id != null) held = rub
      if (!latest || rub.start >= latest.start) latest = rub
    }
    return held ?? latest
  }
  crumple(cell, t) {
    const rub = this.rubs.get(cell)
    if (!rub) return 0
    const { settleMs, liftMs } = this.cfg.crumple
    const touch = clamp((t - rub.start) / settleMs)
    const lift = rub.released == null ? 0 : clamp((t - rub.released) / liftMs)
    // A very quick tap still gets a short audible and visible response.
    return (0.55 + 0.45 * touch + 0.2 * Math.sin(Math.PI * touch)) * (1 - lift) ** 2
  }
  pressure(press, t) {
    return clamp(((press.released ?? t) - press.start) / (press.duration ?? this.cfg.pressMs))
  }
  // A re-grip inherits the recovering shape, never the previous hold timer.
  deformation(press, t) {
    const p = this.pressure(press, t)
    const u = press.released == null ? 0 : clamp((t - press.released) / this.cfg.recoverMs)
    const spring = (1 + 7 * u) * Math.exp(-7 * u) * (1 - u ** 4)
    const depth = 0.88 * (1 - (1 - p) ** 3) + 0.12 * p ** 4
    const { prior, dx, dy } = press
    const blend = prior ? clamp(1 - ((press.released ?? t) - press.start) / this.cfg.membrane.regripMs) ** 2 : 0
    return {
      depth: (depth + (1 - depth) * (prior?.depth ?? 0)) * spring,
      tension: (p + (1 - p) * (prior?.tension ?? 0) * blend) * spring,
      dx: dx + ((prior?.dx ?? dx) - dx) * blend,
      dy: dy + ((prior?.dy ?? dy) - dy) * blend,
    }
  }
  cancelHolds(t, id, rebound = false) {
    for (const rub of this.rubs.values()) {
      if (rub.id != null && (id === undefined || id === rub.id)) {
        rub.id = null
        rub.released = t
      }
    }
    for (const press of this.presses.values()) {
      if (press.id != null && (id === undefined || press.id === id)) {
        this.sound('release', press.cell, rebound ? this.pressure(press, t) : 0)
        press.id = null
        press.released = t
      }
    }
  }
  pop(cell, t, press = null, wave=1) {
    this.popAt[cell] = t
    if (!press) {
      this.sound('pop', cell, false, wave)
      return
    }
    this.chain = t - this.lastSnap <= this.cfg.combo.windowMs ? this.chain + 1 : 1
    this.lastSnap = t
    press.chain = this.chain
    const color = press.silver ? null : this.seq[press.rank].color
    this.sound(press.silver ? 'squeezePop' : 'pop', cell, !press.silver, this.chain, color)
  }
  update(t) {
    for (const [cell, rub] of this.rubs) {
      if (rub.released != null && t - rub.released >= this.cfg.crumple.liftMs) this.rubs.delete(cell)
    }
    if (this.mode === 'guide' && t >= this.advanceAt) {
      // Always give each position its full preview, even after a slow frame.
      if (this.guide + 1 < this.seq.length) {
        this.guide++
        // An unrevealed target behaves just like any other silver pocket.
        const revealed = this.seq[this.guide].cell
        if (this.presses.get(revealed)?.id != null) this.sound('release', revealed, 0)
        this.presses.delete(revealed)
        this.rubs.delete(revealed)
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
      if (press.id == null) continue
      if (t < (press.deferUntil ?? 0) || t - press.start < (press.duration ?? this.cfg.pressMs)) {
        this.sound('stretch', cell, this.pressure(press, t))
        continue
      }
      press.id = null
      this.sound('snap', cell)
      if (press.silver) {
        this.pop(cell, t, press)
      } else if (press.rank !== this.next) {
        this.popAt[cell] = t
        this.chain = 0
        this.lastSnap = t
        this.wrong = press
        this.mode = 'wrong'
        this.cancelHolds(t)
        this.sound('retry')
        break
      } else {
        this.pop(cell, t, press)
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
    if (this.mode === 'won') return
    if (this.mode === 'clear') {
      if (this.drag || this.destination >= 1) return
      if (y >= Math.min(this.cfg.swipeStartY, this.edge - 130)) this.drag = { id, y, base: this.destination }
      if (this.destination > 0) return
    }
    const c = this.cells.find((c) => Math.hypot(x - c.x, y - c.y) <= 78)
    if (!c || this.presses.get(c.i)?.id != null || this.rubs.get(c.i)?.id != null) return
    // Keep the original rupture time, position and score independent of later touches.
    if (this.isFlat(c.i)) {
      this.rubs.delete(c.i)
      this.rubs.set(c.i, {
        cell: c.i, id, flat: true, silver: true, start: t, dx: x - c.x, dy: y - c.y,
        rubX: x, rubY: y, rubAt: t,
      })
      this.sound('crumple', c.i)
      return
    }
    if (this.mode === 'wrong' || (this.mode === 'ready' && [7, 18, 21].includes(c.i))) return
    const rank = this.seq.findIndex((s) => s.cell === c.i)
    const silver = this.mode === 'ready' || rank < 0 || (this.mode === 'guide' && rank > this.guide)
    if (!silver && this.mode !== 'play') return
    const old = this.presses.get(c.i)
    if (this.mode === 'guide' || this.mode === 'free') this.waveSkipped.add(c.i)
    const prior = old ? this.deformation(old, t) : null
    this.presses.delete(c.i)
    this.presses.set(c.i, {
      cell: c.i, id, start: t, rank, silver, dx: x - c.x, dy: y - c.y, prior,
      rubX: x, rubY: y, rubAt: t,
    })
    this.sound('press', c.i)
  }
  move(t, x, y, id) {
    for (const contacts of [this.presses, this.rubs]) {
      const press = Array.from(contacts.values()).find(contact => contact.id === id)
      if (!press) continue
      const c = this.cells[press.cell]
      if (Math.hypot(x - c.x, y - c.y) > 78) this.cancelHolds(t, id, true)
      else {
        press.dx = x - c.x
        press.dy = y - c.y
        if (t - press.rubAt >= this.cfg.rubIntervalMs &&
            Math.hypot(x - press.rubX, y - press.rubY) >= this.cfg.rubDistance) {
          this.sound('rub', press.cell, press.flat ? 0.25 : this.pressure(press, t))
          press.rubX = x
          press.rubY = y
          press.rubAt = t
        }
      }
    }
    if (this.drag?.id === id) {
      const amount = (this.drag.y - y) / 1060
      if (amount > this.cfg.swipeSlop || this.destination > 0) {
        this.cancelHolds(t)
        this.rubs.clear()
        this.destination = Math.max(this.destination, clamp(this.drag.base + amount))
      }
    }
  }
  up(t, id, cancelled = false) {
    // A release at the threshold can land between two animation frames.
    if (!cancelled) this.update(t)
    this.cancelHolds(t, id, !cancelled)
    if (this.drag?.id === id) {
      this.drag = null
      if (!cancelled && this.destination >= this.cfg.swipeCommit) this.destination = 1
      else if (cancelled) this.destination = this.scroll
    }
  }
  frame(cell, t) {
    const elapsed = t - this.popAt[cell]
    if (elapsed >= 0) return Math.min(17, 12 + Math.floor(elapsed * 0.06))
    if (this.isFlat(cell)) return 17
    const press = this.presses.get(cell)
    return press ? Math.ceil(11 * this.deformation(press, t).depth) : 0
  }
}
