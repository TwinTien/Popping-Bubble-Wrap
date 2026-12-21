import { Game } from './game.js'
import { Sound, createHaptics } from './audio.js'
import { createRenderer } from './render.js'

const el = (id) => document.getElementById(id)
const canvas = document.querySelector('canvas')
const asset = (name) => window.packed?.assets[name] || 'assets/' + name
async function loadImage(name) {
  const img = new Image()
  img.src = asset(name)
  await img.decode()
  return img
}
async function boot() {
  const cfg = window.packed?.config || (await (await fetch('tuning.json')).json())
  if (cfg.freePlay) {
    document.title = 'Bụp Bụp! • Bóp tự do'
    el('stage').setAttribute('aria-label', document.title)
    canvas.setAttribute('aria-label', '30 bóng bạc. Nhấn giữ ô bất kỳ để bóp, miết ô đã vỡ để nghe tiếng nhựa.')
    el('freeHelp').hidden = false
    el('memoryHelp').hidden = true
    el('reset').textContent = 'Bơm lại'
  }
  const sound = new Sound(cfg)
  const [parcel, duck, domes, wrap] = await Promise.all([
    loadImage('parcel.png'),
    loadImage('duck.png'),
    loadImage('domes.webp'),
    loadImage('wrap.png'),
    sound.prepare(asset).catch((err) => console.warn('Audio unavailable', err)),
  ])
  const pulse = (pattern) => {
    if (navigator.maxTouchPoints > 0 && navigator.vibrate) {
      try { navigator.vibrate(pattern) } catch { /* Optional device feedback. */ }
    }
  }
  const haptics = createHaptics(cfg.haptics, (pattern) => {
    if (!sound.muted) pulse(pattern)
  })
  const game = new Game(cfg, (event, ...args) => {
    sound.play(event, ...args)
    haptics(event, ...args)
  })
  const render = createRenderer(canvas, game, { parcel, duck, domes, wrap })
  let paused = false,
    frozen = 0,
    offset = 0,
    lastStatus = ''
  const clock = () => (paused ? frozen : performance.now() - offset)
  function pause(help = false) {
    if (paused) return
    frozen = clock()
    game.cancelHolds(frozen)
    pulse(0)
    if (game.drag) game.up(frozen, game.drag.id, true)
    paused = true
    sound.ctx?.suspend().catch(() => {})
    el('overlay').hidden = false
    el('overlay').querySelector('h1').textContent = help ? 'Cách chơi' : 'Tạm dừng'
    el('resume').textContent = game.mode === 'ready' ? 'Đã hiểu' : 'Tiếp tục'
    el('reset').hidden = game.mode === 'ready'
    el('resume').focus()
  }
  function resume() {
    offset = performance.now() - frozen
    paused = false
    el('overlay').hidden = true
    sound.unlock()
  }
  function start() {
    sound.unlock()
    game.start(clock())
    el('action').hidden = !cfg.freePlay
  }
  el('pause').onclick = () => pause()
  el('help').onclick = () => pause(true)
  el('resume').onclick = resume
  el('reset').onclick = () => {
    resume()
    start()
  }
  el('action').onclick = () => {
    if (game.mode === 'play') game.review(clock())
    else start()
  }
  el('sound').onclick = () => {
    sound.unlock()
    sound.mute()
    if (sound.muted) pulse(0)
    el('sound').classList.toggle('muted', sound.muted)
    el('sound').setAttribute('aria-label', sound.muted ? 'Bật tiếng' : 'Tắt tiếng')
    if (!sound.muted) sound.play('turn')
  }
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      if (game.mode === 'ready') game.cancelHolds(clock())
      else if (game.mode !== 'won') pause()
    }
  })
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') paused ? resume() : pause()
  })
  document.addEventListener('contextmenu', (e) => e.preventDefault())
  function point(e) {
    const box = canvas.getBoundingClientRect()
    return [((e.clientX - box.left) * 941) / box.width, ((e.clientY - box.top) * 1672) / box.height]
  }
  canvas.onpointerdown = (e) => {
    if (paused || e.button !== 0) return
    e.preventDefault()
    if (sound.ctx?.state === 'suspended') sound.unlock()
    canvas.setPointerCapture(e.pointerId)
    game.down(clock(), ...point(e), e.pointerId)
  }
  canvas.onpointermove = (e) => {
    if (!paused) game.move(clock(), ...point(e), e.pointerId)
  }
  canvas.onpointerup = (e) => {
    if (paused) return
    const t = clock()
    game.move(t, ...point(e), e.pointerId)
    game.up(t, e.pointerId)
  }
  canvas.onpointercancel = canvas.onlostpointercapture = (e) => {
    if (!paused) game.up(clock(), e.pointerId, true)
  }
  let lastPaint = -Infinity
  function frame() {
    if (!paused) {
      const t = clock()
      game.update(t)
      if (
        (game.mode !== 'ready' && game.mode !== 'won') ||
        (game.mode === 'ready' && game.preview(t)) ||
        t - lastPaint > 48 ||
        game.mode !== canvas.dataset.mode
      ) {
        render(t)
        lastPaint = t
      }
      const status = game.mode + '-' + game.next + '-' + game.guide + '-' + game.count
      if (status !== lastStatus) {
        lastStatus = status
        canvas.dataset.mode = game.mode
        canvas.dataset.hits = game.next
        canvas.dataset.popped = game.count
        el('action').hidden =
          !['free', 'ready', 'play', 'won'].includes(game.mode) ||
          (game.next === game.seq.length && game.mode === 'play')
        el('action').classList.toggle('review', game.mode === 'play' || game.mode === 'free')
        el('action').textContent =
          cfg.freePlay ? 'Bơm lại' : game.mode === 'play' ? 'Xem lại' : game.mode === 'won' ? 'Ván mới' : 'Chơi ngay'
        el('status').textContent = {
          free: 'Bóp tự do. Còn ' + (game.popAt.length - game.count) + ' bóng phồng.',
          ready: 'Bụp Bụp!',
          guide: 'Ghi nhớ thứ tự 5 ô',
          play: 'Đã làm vỡ đúng ' + game.next + ' trên 5 ô',
          wrong: 'Chưa đúng. Xem lại từ đầu.',
          clear: 'Vuốt lên để mở hộp',
          won: 'Bạn đã nhận được Vịt!',
        }[game.mode]
      }
    }
    requestAnimationFrame(frame)
  }
  for (const id of ['pause', 'sound', 'help']) el(id).hidden = false
  el('loading').hidden = true
  frame()
}
boot().catch((err) => {
  console.error(err)
  el('loading').textContent = 'Không tải được trò chơi. Hãy tải lại trang.'
})
