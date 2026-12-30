import { filmArea } from './cascade.js'

// Camera offsets use the original film width and height as units. Gesture
// thresholds always use screen CSS pixels, regardless of zoom and device DPI.
export class CartonCamera {
  constructor(game) {
    this.game = game
    this.cfg = game.cfg.camera
    this.contacts = new Map()
    this.reset()
  }
  reset() {
    this.cancel()
    this.view = { x: 0, y: 0, scale: 1 }
    this.animation = null
  }
  get changed() {
    const { x, y, scale } = this.view
    return x !== 0 || y !== 0 || scale !== 1
  }
  bounds(x, y, scale) {
    if(scale<=1)return {x:0,y:0,scale:1}
    // Fade in overscroll only while zooming. Keep the film inside thumb reach.
    const travel=Math.min(1,(scale-1)/.55)
    const sideRoom=.12*travel, bottomRoom=.16*travel
    const topRowReach=Math.min(this.cfg.topRowReach,.38*travel+scale/(2*this.game.rows))
    return {
      x: Math.max(1 - scale - sideRoom, Math.min(sideRoom, x)),
      y: Math.max(1 - scale - bottomRoom, Math.min(topRowReach - scale / (2 * this.game.rows), y)),
      scale,
    }
  }
  project(u, v) {
    const { x, y, scale } = this.view
    return [x + scale * u, y + scale * v]
  }
  // Apply this transform once to the entire 1530 x 2720 carton scene.
  get transform() {
    const { x, y, scale } = this.view
    return {
      dx: filmArea.x * (1-scale) + x * filmArea.w,
      dy: filmArea.y * (1-scale) + y * filmArea.h,
      scale,
    }
  }
  // Use the original film rectangle for gesture distances, including hand mode.
  measure(box) {
    const { scale = 1, x = 0 } = this.game.thumb ?? {}
    const width = box.height * 9/16
    const margin = (box.width-width)/2
    this.sideMargin = Math.max(0,margin/width)
    const w = width * scale, h = box.height * scale
    this.rect = {
      left: box.left + margin + x * width + filmArea.x / 1530 * w,
      top: box.top + (box.height - h) / 2 + filmArea.y / 2720 * h,
      w: filmArea.w / 1530 * w, h: filmArea.h / 2720 * h,
    }
  }
  local(p) {
    const { left, top, w, h } = this.rect
    return [(p.x - left) / w, (p.y - top) / h]
  }
  // Use the visible canvas, including the space beyond the original film.
  // A drag can start behind the HUD, but a hidden bubble must never pop there.
  visible(u,v) {
    const { scale=1, x=0 } = this.game.thumb ?? {}
    const px = x + scale * (filmArea.x + u * filmArea.w) / 1530
    const py = .5 + scale * (v-.5) * filmArea.h / 2720
    const margin = this.sideMargin ?? 0
    return px >= -margin && px <= 1+margin && py >= .13 && py <= .86
  }
  cartonPoint(p) {
    const [u, v] = this.local(p)
    const { x, y, scale } = this.view
    return [filmArea.x + (u-x) / scale * filmArea.w, filmArea.y + (v-y) / scale * filmArea.h]
  }
  point(p) {
    if (!this.visible(...this.local(p))) return null
    const [x,y] = this.cartonPoint(p)
    if (x < filmArea.x || x > filmArea.x + filmArea.w ||
        y < filmArea.y || y > filmArea.y + filmArea.h) return null
    return this.game.point(x / 1530, y / 2720)
  }
  zoomFrom(start, anchor, focus, factor) {
    const scale = Math.max(1, Math.min(this.cfg.maxScale, start.scale * factor))
    const k = scale / start.scale
    return this.bounds(focus[0] - (anchor[0] - start.x) * k, focus[1] - (anchor[1] - start.y) * k, scale)
  }
  toggle(t, reduced) {
    if (this.contacts.size) return
    const { w, h } = this.rect
    const pitch = Math.min(w / this.game.cols, h / this.game.rows)
    const target = Math.max(this.cfg.detailScale, this.cfg.detailPitchPx / pitch)
    const to = this.changed ? {x:0, y:0, scale:1}
      : this.zoomFrom(this.view, [.5,.5], [.5,.5], target)
    if (reduced) this.view = to
    else this.animation = { from: this.view, to, start: t }
  }
  tick(t) {
    if (!this.animation) return
    const { from, to, start } = this.animation
    const u = Math.min(1, (t - start) / this.cfg.zoomMs)
    if (u === 1) {
      this.view = to
      this.animation = null
      return
    }
    const k = 1 - (1 - u) ** 2
    const mix = key => from[key] + k * (to[key] - from[key])
    this.view = { x: mix('x'), y: mix('y'), scale: mix('scale') }
  }
  cancel() {
    if (this.mode === 'press') this.game.up(this.time, this.primary, true)
    this.contacts.clear()
    this.mode = null
    this.animation = null
  }
  pair() {
    const [a,b] = this.contacts.values()
    return {
      midpoint: this.local({x:(a.x+b.x)/2, y:(a.y+b.y)/2}),
      distance: Math.max(1, Math.hypot(a.x-b.x,a.y-b.y)),
    }
  }
  down(t, id, p, handle = false) {
    if (this.contacts.size >= 2 || this.mode === 'handle') return false
    this.animation = null
    this.time = t
    this.contacts.set(id,p)
    if (this.contacts.size === 2) {
      if (this.mode === 'press') this.game.up(t, this.primary, true)
      this.mode = 'pinch'
      this.pinch = this.pair()
      this.startView = this.view
      return true
    }
    this.primary = id
    this.origin = p
    this.startView = this.view
    this.afterPinch = false
    this.dragged = false
    this.mode = handle ? 'handle' : 'press'
    if (handle) return true
    const point = this.point(p)
    if (point) this.game.down(t, ...point, id)
    this.press = Array.from(this.game.presses.values()).find(hold => hold.id === id)
    this.drift = 0
    return true
  }
  move(t, id, p) {
    const prev = this.contacts.get(id)
    if (!prev) return
    this.time = t
    this.contacts.set(id,p)
    if (this.mode === 'pinch') {
      const pair = this.pair()
      this.view = this.zoomFrom(this.startView, this.pinch.midpoint, pair.midpoint, pair.distance / this.pinch.distance)
      return
    }
    const { w,h } = this.rect
    const dx = p.x - this.origin.x, dy = p.y - this.origin.y
    const distance = Math.hypot(dx,dy)
    const { dragPx, zoomDragPx, driftPx, settleMs, doubleScalePx } = this.cfg
    if (this.mode === 'handle') {
      if (distance >= zoomDragPx) this.dragged = true
      if (this.dragged) {
        const delta = Math.sign(dy) * Math.max(0, Math.abs(dy) - zoomDragPx)
        this.view = this.zoomFrom(this.startView, [.5,.5], [.5,.5], 2 ** (-delta / doubleScalePx))
      }
      return
    }
    let mx = p.x - prev.x, my = p.y - prev.y
    if (this.mode === 'press') {
      // An already ruptured bubble owns its finger until lift.
      if (this.press && Number.isFinite(this.game.popAt[this.press.cell])) return
      if (distance < dragPx) {
        // A slow drag can be halfway across the slop radius at the hold deadline.
        // Only outward progress delays the snap. A steady fingertip still pops.
        if (this.press && distance >= driftPx && Math.floor(distance) > this.drift) {
          this.drift = Math.floor(distance)
          this.press.deferUntil = t + settleMs
        }
        const point = this.point(p)
        if (point) this.game.move(t, ...point, id)
        else this.game.cancelHolds(t,id)
        return
      }
      this.game.up(t,id,true)
      this.mode = 'pan'
      mx = dx * (1 - dragPx / distance)
      my = dy * (1 - dragPx / distance)
    }
    if (this.game.finishing) return
    const { x,y,scale } = this.view
    // In hand mode, extend longer one-finger drags without magnifying small corrections.
    // Use distance from the gesture origin so coalesced events give the same travel.
    if (this.game.thumb && this.contacts.size===1 && !this.afterPinch) {
      const extra = q => {
        const length = Math.hypot(q.x-this.origin.x,q.y-this.origin.y)
        const r = length > dragPx+24 ? (this.cfg.thumbPanGain-1)*(1-(dragPx+24)/length) : 0
        return [(q.x-this.origin.x)*r,(q.y-this.origin.y)*r]
      }
      const [px,py]=extra(prev), [nx,ny]=extra(p)
      mx+=nx-px
      my+=ny-py
    }
    this.view = this.bounds(x + mx / w, y + my / h, scale)
  }
  up(t, id, p, reduced) {
    if (!this.contacts.has(id)) return
    this.move(t,id,p)
    this.contacts.delete(id)
    if (this.mode === 'pinch') {
      // Rebase the remaining contact as camera-only even if it never moved.
      this.mode = 'pan'
      this.afterPinch = true
      this.origin = this.contacts.values().next().value
      return
    }
    const mode = this.mode
    this.mode = null
    if (mode === 'press') {
      if (this.press) delete this.press.deferUntil
      this.game.up(t,id)
      return this.visible(...this.local(p)) && !this.point(this.origin) && !this.point(p)
    }
    if (mode === 'handle' && !this.dragged) this.toggle(t,reduced)
  }
}
