import { createIntroArt } from './intro-art.js'

export const introImages = [
  'intro/midnight.png',
  'intro/midnight-nod.png',
  'intro/midnight-asleep.png',
  'intro/menu.png',
  'intro/memory-mist.png',
  'intro/closed-ref.png',
]
export const introMusic = 'intro/lullaby.mp3'

// Consume repeats too, so a held Space never clicks a focused button or scrolls.
export function framePauseKey(e) {
  if (e.code !== 'Space' || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey || e.isComposing) return false
  e.preventDefault()
  return !e.repeat
}

async function loadScore(ctx, url) {
  if (!ctx) return null
  try {
    const response = await fetch(url)
    if (!response.ok) throw new Error('HTTP ' + response.status)
    return await ctx.decodeAudioData(await response.arrayBuffer())
  } catch (err) {
    console.warn('Intro music unavailable', err)
    return null
  }
}

export async function playIntro(board, sound, cfg, loadImage, asset, firstFeed) {
  const root = document.getElementById('intro')
  const view = root.querySelector('canvas')
  const sleep = root.querySelector('#sleep')
  const record = root.querySelector('#record')
  const cut = root.querySelector('#cutTape')
  const skip = root.querySelector('#skip')
  const gear = root.querySelector('#gear')
  const speaker = root.querySelector('#speaker')
  const settings = root.querySelector('#settings')
  const toggle = root.querySelector('#toggleAudio')
  const ctx = sound.ctx
  const [images, score] = await Promise.all([
    Promise.all(introImages.map(loadImage)),
    loadScore(ctx, asset(introMusic)),
  ])
  const art = createIntroArt(view, board, images, cfg, firstFeed)
  const events = new AbortController()
  const listen = (target, type, fn) => target.addEventListener(type, fn, { signal: events.signal })
  let room, level, music, musicLevel, roomStart
  let playing = false, elapsed = 0, idle = 0, last = performance.now()
  const recordAt = cfg.recordAtMs / 1000, cutAt = cfg.cutAtMs / 1000, openAt = cfg.openAtMs / 1000
  let recordedAt = null, progress = 0, drag = null

  function hearRoom() {
    sound.unlock()
    if (playing || room || !ctx || sound.muted) return
    const data = art.createRoomTone()
    const buffer = ctx.createBuffer(1, data.length, art.roomRate)
    buffer.copyToChannel(data, 0)
    level = ctx.createGain()
    level.connect(sound.out)
    room = ctx.createBufferSource()
    room.buffer = buffer
    room.loop = true
    room.connect(level)
    roomStart = ctx.currentTime - idle
    room.start(0, idle % art.phraseTime)
  }
  function mute() {
    sound.mute()
    const label = sound.muted ? 'Bật tiếng' : 'Tắt tiếng'
    speaker.setAttribute('aria-label', label)
    toggle.textContent = label
    if (!sound.muted) hearRoom()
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
    view.setAttribute('aria-label', 'Dòng chảy ký ức')
    last = performance.now()
    sound.unlock()
    if (room) {
      const end = ctx.currentTime + cfg.roomFadeMs / 1000
      level.gain.linearRampToValueAtTime(0, end)
      room.stop(end)
    }
    playScore(0, recordAt)
  }
  // Leave space for the player's gestures between the two musical phrases.
  function playScore(from, until) {
    if (!score || from >= score.duration) return
    music?.stop()
    musicLevel?.disconnect()
    const now = ctx.currentTime, end = now + until - from
    musicLevel = ctx.createGain()
    musicLevel.gain.setValueAtTime(0, now)
    musicLevel.gain.linearRampToValueAtTime(1, now + 0.1)
    musicLevel.gain.setValueAtTime(1, end - 0.6)
    musicLevel.gain.linearRampToValueAtTime(0, end)
    musicLevel.connect(sound.out)
    music = ctx.createBufferSource()
    music.buffer = score
    music.connect(musicLevel)
    music.start(now, from, until - from)
  }
  listen(record, 'click', () => {
    if (record.hidden || root.inert) return
    record.hidden = true
    recordedAt = idle
    last = performance.now()
    sound.unlock()
    if (ctx) {
      sound.chime(740, 0.12, 0.13)
      sound.chime(1108, 0.12, 0.2, 0.09)
    }
  })
  function sliceTo(value) {
    if (cut.hidden || root.inert || value <= progress) return
    const before = progress
    progress = value >= 0.96 ? 1 : value
    if (ctx && Math.floor(progress * 16) > Math.floor(before * 16))
      sound.sample(sound.buffers[5], 0.21, 1.3 + 0.4 * progress, 0.08)
    if (progress < 1) return
    cut.hidden = true
    drag = null
    elapsed = openAt
    last = performance.now()
    playScore(openAt, cfg.durationMs / 1000)
  }
  listen(cut, 'pointerdown', e => {
    if (drag || e.button !== 0 || cut.hidden || root.inert) return
    e.preventDefault()
    cut.setPointerCapture(e.pointerId)
    // A thumb sits on the handle, a little ahead of the blade. Reaching the
    // right edge of the tape should still finish a single swipe.
    const box = view.getBoundingClientRect()
    const width = box.width * 386 / 566
    const tip = box.left + box.width * 90 / 566 + progress * width
    const grab = Math.min(width * 0.2, Math.max(0, e.clientX - tip))
    const travel = Math.max(width * 0.08, width * (1 - progress) - grab)
    drag = { id: e.pointerId, x: e.clientX, start: progress, travel }
  })
  function dragBlade(e) {
    if (drag?.id !== e.pointerId) return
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
  listen(view, 'pointerdown', hearRoom)
  listen(sleep, 'click', dream)
  listen(speaker, 'click', mute)
  listen(gear, 'click', () => showSettings(true))
  listen(toggle, 'click', mute)
  listen(root.querySelector('#closeSettings'), 'click', () => showSettings(false))
  function syncPlayback() {
    last = performance.now()
    if (document.hidden || root.inert) {
      drag = null
      ctx?.suspend().catch(() => {})
    } else if (room || playing) sound.unlock()
  }
  listen(document, 'keydown', e => {
    if (framePauseKey(e)) {
      root.inert = !root.inert
      syncPlayback()
    } else if (!root.inert && !cut.hidden && e.key === 'ArrowRight') {
      e.preventDefault()
      sliceTo(progress + 0.125)
    } else if (!root.inert && e.key === 'Escape' && !settings.hidden) showSettings(false)
  })
  listen(document, 'visibilitychange', syncPlayback)

  let animationId
  try {
    art.frame(0, 0, sound.muted)
    root.hidden = false
    document.getElementById('loading').hidden = true
    await new Promise((resolve, reject) => {
      listen(skip, 'click', () => {
        sound.unlock()
        resolve()
      })
      function tick(now) {
        const dt = Math.max(0, now - last) / 1000
        last = now
        if (!document.hidden && !root.inert) {
          idle += dt
          if (playing) {
            // Hold the scene clock at each interaction. Ambient motion and REC run on idle.
            const limit = recordedAt === null ? recordAt : progress < 1 ? cutAt : Infinity
            elapsed = Math.min(limit, elapsed + dt)
            if (elapsed === limit) {
              if (recordedAt === null) record.hidden = false
              else cut.hidden = false
            }
            if (elapsed * 1000 >= cfg.durationMs) return resolve()
          } else if (room && ctx.state === 'running') {
            idle = ctx.currentTime - roomStart
          }
          try {
            art.frame(elapsed, idle, sound.muted, recordedAt === null ? null : idle - recordedAt, progress)
          } catch (err) {
            return reject(err)
          }
        }
        animationId = requestAnimationFrame(tick)
      }
      animationId = requestAnimationFrame(tick)
    })
    return art.continueStream(idle, recordedAt ?? idle)
  } finally {
    cancelAnimationFrame(animationId)
    events.abort()
    room?.stop()
    music?.stop()
    musicLevel?.disconnect()
    level?.disconnect()
  }
}
