import { createIntroArt } from './intro-art.js'

export const introImages = [
  'intro/midnight.png',
  'intro/midnight-nod.png',
  'intro/midnight-asleep.png',
  'intro/crossing.png',
  'intro/menu.png',
  'intro/river.png',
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

export async function playIntro(board, sound, cfg, loadImage, asset) {
  const root = document.getElementById('intro')
  const view = root.querySelector('canvas')
  const sleep = root.querySelector('#sleep')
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
  const art = createIntroArt(view, board, images, cfg)
  const events = new AbortController()
  const listen = (target, type, fn) => target.addEventListener(type, fn, { signal: events.signal })
  let room, level, music, musicStart, roomStart
  let playing = false, elapsed = 0, idle = 0, last = performance.now()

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
    view.setAttribute('aria-label', 'Dòng sông ký ức')
    last = performance.now()
    sound.unlock()
    if (room) {
      const end = ctx.currentTime + cfg.roomFadeMs / 1000
      level.gain.linearRampToValueAtTime(0, end)
      room.stop(end)
    }
    if (score) {
      music = ctx.createBufferSource()
      music.buffer = score
      music.connect(sound.out)
      musicStart = ctx.currentTime
      music.start(musicStart)
    }
  }
  listen(view, 'pointerdown', hearRoom)
  listen(sleep, 'click', dream)
  listen(speaker, 'click', mute)
  listen(gear, 'click', () => showSettings(true))
  listen(toggle, 'click', mute)
  listen(root.querySelector('#closeSettings'), 'click', () => showSettings(false))
  function syncPlayback() {
    last = performance.now()
    if (document.hidden || root.inert) ctx?.suspend().catch(() => {})
    else if (room || playing) sound.unlock()
  }
  listen(document, 'keydown', e => {
    if (framePauseKey(e)) {
      root.inert = !root.inert
      syncPlayback()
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
            elapsed += dt
            // Follow the score after a slow frame, but never block a silent device.
            if (music && ctx.state === 'running') {
              const position = ctx.currentTime - musicStart
              if (Math.abs(position - elapsed) > 0.15) elapsed = position
            }
            if (elapsed * 1000 >= cfg.durationMs) return resolve()
          } else if (room && ctx.state === 'running') {
            idle = ctx.currentTime - roomStart
          }
          try {
            art.frame(elapsed, idle, sound.muted)
          } catch (err) {
            return reject(err)
          }
        }
        animationId = requestAnimationFrame(tick)
      }
      animationId = requestAnimationFrame(tick)
    })
  } finally {
    cancelAnimationFrame(animationId)
    events.abort()
    room?.stop()
    music?.stop()
    level?.disconnect()
  }
}
