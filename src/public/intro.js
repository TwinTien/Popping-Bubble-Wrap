import { tr } from './language.js'
import { createIntroArt } from './intro-art.js'

// The night desk only plays with dream.desk. The default intro goes from the falling sheet to the stream.
export const deskImages = [
  'intro/midnight.png',
  'intro/midnight-wrap.png',
  'intro/midnight-wrap-nod.png',
  'intro/midnight-wrap-rest.png',
  'intro/menu.png',
]
export const introImages = [
  'intro/memory-mist.png',
  'intro/closed-ref.png',
]
export const introFoley = 'intro/dream-foley.mp3'

// Consume repeats too, so a held Space never clicks a focused button or scrolls.
export function framePauseKey(e) {
  if (e.code !== 'Space' || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey || e.isComposing) return false
  e.preventDefault()
  return !e.repeat
}

async function loadEffects(ctx, url) {
  if (!ctx) return null
  try {
    const response = await fetch(url)
    if (!response.ok) throw new Error('HTTP ' + response.status)
    return await ctx.decodeAudioData(await response.arrayBuffer())
  } catch (err) {
    console.warn('Intro effects unavailable', err)
    return null
  }
}

// Reuse the same blade hit area, partial swipes and keyboard controls on every parcel.
export function bindTape(cut, view, sound, blocked, onSlice, listen = (target, type, fn) => target.addEventListener(type, fn)) {
  let progress = 0, drag = null
  function sliceTo(value) {
    if (cut.hidden || blocked() || value <= progress) return
    const before = progress
    progress = value >= 0.96 ? 1 : value
    if (sound.ctx && !sound.muted && Math.floor(progress * 16) > Math.floor(before * 16))
      sound.sample(sound.buffers[5], 0.21, 1.3 + 0.4 * progress, 0.08)
    if (progress === 1) {
      cut.hidden = true
      drag = null
    }
    onSlice(progress)
  }
  listen(cut, 'pointerdown', e => {
    if (drag || e.button !== 0 || cut.hidden || blocked()) return
    e.preventDefault()
    cut.setPointerCapture(e.pointerId)
    // A thumb sits on the handle, a little ahead of the blade. Reaching the
    // right edge of the tape should still finish a single swipe.
    const box = view.getBoundingClientRect()
    const width = box.width * 386 / 566
    const tip = box.left + box.width * 90 / 566 + progress * width
    // A swipe can start midway along the tape. Keep the remaining distance
    // reachable without making a tiny touch near the right edge finish it.
    const grab = Math.min(width * .8, Math.max(0, e.clientX - tip))
    const travel = Math.max(width * 0.08, width * (1 - progress) - grab)
    drag = { id: e.pointerId, x: e.clientX, start: progress, travel }
  })
  function dragBlade(e) {
    if (blocked() || drag?.id !== e.pointerId) return
    sliceTo(drag.start + (1 - drag.start) * (e.clientX - drag.x) / drag.travel)
  }
  listen(cut, 'pointermove', dragBlade)
  listen(cut, 'pointerup', e => {
    dragBlade(e)
    if (drag?.id === e.pointerId) drag = null
  })
  for (const event of ['pointercancel', 'lostpointercapture'])
    listen(cut, event, e => { if (drag?.id === e.pointerId) drag = null })
  listen(cut, 'click', e => { if (e.detail === 0) sliceTo(1) })
  listen(cut.ownerDocument, 'keydown', e => {
    if (!cut.hidden && !blocked() && e.key === 'ArrowRight') {
      e.preventDefault()
      sliceTo(progress + 0.125)
    }
  })
  return {
    cancel() { drag = null },
    reset() {
      drag = null
      progress = 0
    },
  }
}

// The interlude uses the pause-aware gameplay clock. Waiting for Next or a
// complete swipe holds the parcel animation.
export class ParcelSequence {
  constructor(cfg, now, phase = 'memory') {
    this.cfg = cfg
    this.phase = phase
    this.start = now
    this.cut = 0
  }
  age(now) {
    return (now-this.start)*(this.phase==='opening' && this.compact ? 1.8 : 1)
  }
  // Only the tutorial moves the cutter. Use the same game clock as the flaps.
  autoSlice(now) {
    if(!this.automatic || !this.canCut(now))return
    const u=Math.min(1,(this.age(now)-this.cfg.nextParcelMs)/720)
    this.slice(now,u*u*(3-2*u))
  }
  ready(now) { return this.phase === 'memory' && this.age(now) >= this.cfg.memoryReadyMs }
  next(now) {
    if (!this.ready(now)) return false
    this.phase = 'incoming'
    this.start = now
    return true
  }
  canCut(now) { return this.phase === 'incoming' && this.age(now) >= this.cfg.nextParcelMs }
  slice(now, progress) {
    if (!this.canCut(now)) return
    this.cut = progress
    if (progress === 1) {
      this.phase = 'opening'
      this.start = now
    }
  }
  done(now) {
    return this.phase === 'opening' && this.age(now) >= this.cfg.durationMs - this.cfg.openAtMs
  }
}

// The parcel enters behind the last photograph while it is still readable.
export class FilmReel {
  time = 0
  arrive = 2.55
  stops = [2.95, 3.91, 4.88, 5.83, 6.78, 7.82]
  get pose() {
    // The unexposed frame stays black until it settles at center.
    if (this.time < this.stops[0]) return Math.max(-1, (this.time-this.stops[0])/.28)
    let i = 0
    while (i+1 < this.stops.length && this.time >= this.stops[i+1]) i++
    if (i+1 === this.stops.length) return i
    const u = Math.max(0, 1 - (this.stops[i+1] - this.time) / .14)
    return i + u*u*(3-2*u)
  }
  leave = this.stops.at(-1) + .83
  parcelAt = this.leave - .43
  constructor(cfg, insertAt = 4.84) {
    this.insertAt = insertAt
    this.duration = this.leave + cfg.filmExit.fadeMs / 1000
    // Enter the parcel clock late enough to land one approach after the dissolve.
    this.parcelStart = (cfg.overheadAtMs - cfg.filmExit.approachMs) / 1000 -
      (this.duration - this.parcelAt)
  }
  get done() { return this.time >= this.duration }
  advance(dt) {
    const previous = this.time
    const step = Math.min(dt, .1)
    this.time = Math.min(this.duration, previous + step)
    // Ease the scenery clock forward during projection. At the first
    // visible parcel frame it is already synchronized with the approach.
    const lead = time => {
      const u = Math.min(1, Math.max(0,(time-this.arrive)/(this.parcelAt-this.arrive)))
      return (this.parcelStart-this.insertAt)*u*u*(3-2*u)
    }
    return lead(this.time)-lead(previous) + Math.max(0, step - Math.max(0, this.parcelAt - previous))
  }
}

export async function prepareParcels(board, cfg, loadImage) {
  const images = await Promise.all(introImages.map(name => loadImage(name)))
  const art = createIntroArt(board, board, [...deskImages.map(() => null), ...images], cfg)
  return art.parcels()
}

export async function prepareIntro(board, sound, cfg, loadImage, asset) {
  const view = document.querySelector('#intro canvas')
  const [desk, images, foley, family] = await Promise.all([
    cfg.desk ? Promise.all(deskImages.map(name => loadImage(name))) : deskImages.map(() => null),
    Promise.all(introImages.map(name => loadImage(name))),
    Promise.race([loadEffects(sound.ctx, asset(introFoley)), new Promise(done=>setTimeout(()=>done(null),2500))]),
    cfg.family && Promise.all(cfg.family.map(name => loadImage(name))),
  ])
  images.unshift(...desk)
  if (family) images.push(family)
  return {art:createIntroArt(view, board, images, cfg), foley}
}

// sheet is the popped language screen. It keeps covering the stage until the stream is painted behind it.
export async function playIntro(sound, cfg, prepared, fps, sheet) {
  const root = document.getElementById('intro')
  const view = root.querySelector('canvas')
  const sleep = root.querySelector('#sleep')
  const cut = root.querySelector('#cutTape')
  const skip = root.querySelector('#skip')
  const gear = root.querySelector('#gear')
  const speaker = root.querySelector('#speaker')
  const settings = root.querySelector('#settings')
  const toggle = root.querySelector('#toggleAudio')
  const ctx = sound.ctx
  const {art, foley} = prepared
  // Remove all intro controls before gameplay takes ownership of Space and audio.
  const unbind = []
  function listen(target, type, fn) {
    target.addEventListener(type, fn)
    unbind.push(() => target.removeEventListener(type, fn))
  }
  let effects, effectsLevel
  let playing = false, elapsed = 0, idle = sheet?.seconds() ?? 0, last = performance.now()
  const cutAt = cfg.cutAtMs / 1000, openAt = cfg.openAtMs / 1000
  // Keep the original parcel and tape cues on their original clock.
  const insertAt = 4.84
  const reel = cfg.family ? new FilmReel(cfg,insertAt) : null
  let progress = 0
  // Without the desk the scene clock starts where the stream already fills the screen.
  // Let the player look at it for a moment before the film arrives.
  let look = 0
  if (!cfg.desk) elapsed = insertAt - .04

  function mute() {
    sound.mute()
    const label = sound.muted ? tr('Bật tiếng') : tr('Tắt tiếng')
    speaker.setAttribute('aria-label', label)
    toggle.textContent = label
  }
  function showSettings(show) {
    settings.hidden = !show
    for (const button of [gear, speaker, sleep, skip]) button.hidden = show
    if (show) toggle.focus()
    else gear.focus()
  }
  function dream() {
    if (playing) return
    playing = true
    root.classList.add('playing')
    for (const button of [gear, speaker, sleep]) button.hidden = true
    view.setAttribute('aria-label', tr('Dòng chảy ký ức'))
    last = performance.now()
    sound.unlock()
    if (cfg.desk) playEffects(0, reel ? insertAt : cutAt)
  }
  // Only scene effects follow the cut points. The music belongs to Sound.
  function playEffects(from, until) {
    if (!foley || from >= foley.duration) return
    effects?.stop()
    effectsLevel?.disconnect()
    const now = ctx.currentTime, end = now + until - from
    effectsLevel = ctx.createGain()
    // Skip the baked keyboard taps without shifting the desk pop or later cuts.
    const delay = from === 0 ? cfg.deskFoleyInMs / 1000 : 0
    effectsLevel.gain.setValueAtTime(0, now + delay)
    effectsLevel.gain.linearRampToValueAtTime(0.62, now + delay + 0.1)
    effectsLevel.gain.setValueAtTime(0.62, end - 0.6)
    effectsLevel.gain.linearRampToValueAtTime(0, end)
    effectsLevel.connect(sound.sfx)
    effects = ctx.createBufferSource()
    effects.buffer = foley
    effects.connect(effectsLevel)
    effects.start(now + delay, from + delay, until - from - delay)
  }
  const tape = bindTape(cut, view, sound, () => root.inert, value => {
    progress = value
    if (progress < 1) return
    elapsed = openAt
    last = performance.now()
    playEffects(openAt, cfg.durationMs / 1000)
  }, listen)
  let dropTimer
  function dropSheet() {
    const {streamMs} = cfg.sheet
    look = streamMs / 1000
    dream()
    if (sheet) sound.play('sheetFall')
    sheet?.drop()
  }
  listen(sleep, 'click', dream)
  // A dome that burst under a held finger leaves iPhone audio asleep until that finger lifts.
  for (const event of ['touchend', 'pointerup', 'click'])
    listen(window, event, () => {
      if (playing && !root.inert && ctx && ctx.state !== 'running') sound.unlock()
    })
  listen(speaker, 'click', mute)
  listen(gear, 'click', () => showSettings(true))
  listen(toggle, 'click', mute)
  listen(root.querySelector('#closeSettings'), 'click', () => showSettings(false))
  function syncPlayback() {
    last = performance.now()
    if (document.hidden || root.inert) {
      tape.cancel()
      ctx?.suspend().catch(() => {})
    } else if (playing) sound.unlock()
  }
  function toggleCapture() {
    root.inert = !root.inert
    fps?.setPaused(root.inert)
    syncPlayback()
  }
  if (fps) fps.toggle = toggleCapture
  listen(document, 'keydown', e => {
    if (framePauseKey(e)) toggleCapture()
    else if (!root.inert && e.key === 'Escape' && !settings.hidden) showSettings(false)
  })
  listen(document, 'visibilitychange', syncPlayback)

  let animationId
  try {
    if (!cfg.desk) for (const button of [gear, speaker, sleep]) button.hidden = true
    skip.hidden = false
    art.frame(elapsed, idle, sound.muted, 0, reel)
    root.hidden = false
    document.getElementById('loading').hidden = true
    await new Promise((resolve, reject) => {
      listen(skip, 'click', () => {
        if (cfg.desk && !playing && !sound.muted) sound.mute()
        resolve()
      })
      function tick(now) {
        const dt = Math.max(0, now - last) / 1000
        last = now
        if (!document.hidden && !root.inert) {
          idle += dt
          if (look > 0) look -= Math.min(dt, .1)
          else if (playing) {
            // Keep both poses visible even if the first desk frames stall.
            const step = elapsed < cfg.sleepPose.visibleUntilMs / 1000
              ? Math.min(dt, cfg.sleepPose.maxStepMs / 1000) : dt
            let advance = step
            if (reel && !reel.done && elapsed + step >= insertAt) {
              const before = Math.max(0, insertAt - elapsed)
              const waiting = reel.time < reel.parcelAt
              const previous = reel.time
              advance = before + reel.advance(step - before)
              if (reel.stops.some(stop => previous < stop && reel.time >= stop)) sound.play('frameSlide')
              if (waiting && reel.time >= reel.parcelAt) {
                playEffects(reel.parcelStart, cutAt)
              }
            }
            elapsed = Math.min(progress < 1 ? cutAt : Infinity, elapsed + advance)
            if (progress < 1 && elapsed === cutAt) cut.hidden = false
            if (elapsed * 1000 >= cfg.durationMs) return resolve()
          }
          try {
            art.frame(elapsed, idle, sound.muted, progress, reel)
            fps?.('Intro')
          } catch (err) {
            return reject(err)
          }
        } else fps?.(null)
        animationId = requestAnimationFrame(tick)
      }
      animationId = requestAnimationFrame(tick)
      if (!cfg.desk) dropTimer=setTimeout(dropSheet,Math.max(0,cfg.sheet.settleMs-(sheet?.age()??cfg.sheet.settleMs)))
    })
    return art.parcels()
  } finally {
    clearTimeout(dropTimer)
    if (fps) fps.toggle = null
    cancelAnimationFrame(animationId)
    for (const remove of unbind) remove()
    effects?.stop()
    effectsLevel?.disconnect()
  }
}
