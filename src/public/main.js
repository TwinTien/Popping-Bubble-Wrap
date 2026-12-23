import { Game } from './game.js'
import { Sound, createHaptics } from './audio.js'
import { createRenderer } from './render.js'
import { Cascade, toyNames } from './cascade.js'
import { toyArt } from './toys.js'
import { sheetCaption } from './rewards.js'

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
    document.title = 'Bóc Bóc! • Thùng đồ chơi'
    el('stage').classList.add('boc')
    el('stage').setAttribute('aria-label', document.title)
    canvas.setAttribute('aria-label', '30 bóng bạc. Nhấn giữ ô bất kỳ để bóp, miết ô đã vỡ để nghe tiếng nhựa.')
    el('freeHelp').hidden = false
    el('memoryHelp').hidden = true
    el('reset').textContent = 'Bơm lại'
  }
  const sound = new Sound(cfg)
  const [parcel, duck, domes, wrap, scene] = await Promise.all([
    cfg.freePlay ? null : loadImage('parcel.png'),
    cfg.freePlay ? null : loadImage('duck.png'),
    loadImage('domes.webp'),
    loadImage('wrap.png'),
    cfg.freePlay ? loadImage('board.webp') : null,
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
  let storage
  try { storage = window.localStorage } catch { /* private browsing */ }
  const reload = scene && performance.getEntriesByType('navigation')[0]?.type === 'reload'
  const Engine = scene ? Cascade : Game
  const game = new Engine(cfg, (event, ...args) => {
    sound.play(event, ...args)
    haptics(event, ...args)
  }, storage, reload)
  const art = scene ? await toyArt() : []
  const render = createRenderer(canvas, game, { parcel, duck, domes, wrap, scene, art })
  const movie = el('unbox')
  const delivery = el('delivery')
  const controls = ['pause', 'sound', 'help', 'action']
  if (scene) controls.push('chest', 'caption')
  function newSheet(first) {
    game.sheet(clock(), first)
    canvas.dataset.level = game.level
    canvas.setAttribute('aria-label', game.cells.length + ' bóng. Nhấn giữ để bóp.')
    el('chest').textContent = game.chestLabel(clock())
    lastStatus = ''
  }
  function showCover() {
    movie.pause()
    movie.currentTime = 0
    delivery.hidden = false
    el('skip').hidden = true
    el('receive').hidden = false
    controls.forEach(id => { el(id).hidden = true })
  }
  function playBoard() {
    if (delivery.hidden) return
    movie.pause()
    newSheet(true)
    render(clock())
    delivery.hidden = true
    controls.forEach(id => { el(id).hidden = false })
  }
  if (scene) {
    movie.poster = asset('cover.webp')
    movie.src = asset('intro.mp4')
    movie.onended = playBoard
    movie.ontimeupdate = () => {
      if (!delivery.hidden && el('receive').hidden) el('skip').hidden = movie.currentTime > 9.3
    }
    el('skip').onclick = playBoard
    el('receive').onclick = () => {
      sound.unlock()
      el('receive').hidden = true
      el('skip').hidden = false
      movie.muted = sound.muted
      movie.play().catch(playBoard)
    }
    el('replay').hidden = false
    el('replay').onclick = () => { resume(); showCover() }
    el('chest').onclick = () => {
      pause()
      el('overlay').hidden = true
      el('shelf').hidden = false
      const list = el('toys')
      list.replaceChildren()
      toyNames.forEach((name,i) => {
        if (i === 6 && game.found.size < 6) return
        const button = document.createElement('button')
        button.disabled = !game.found.has(i)
        if (button.disabled) button.textContent='?'
        else button.append(art[i],name)
        button.onclick = () => {
          sound.unlock()
          sound.play('listen',i)
          button.animate([{transform:'scale(.92)'},{transform:'scale(1.08)'},{transform:'scale(1)'}],260)
        }
        list.append(button)
      })
      el('back').focus()
    }
    el('back').onclick = resume
  }
  let paused = false,
    frozen = 0,
    offset = 0,
    lastStatus = ''
  const clock = () => (paused ? frozen : performance.now() - offset)
  function pause(help = false) {
    if (paused || !delivery.hidden) return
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
    el('shelf').hidden = true
    offset = performance.now() - frozen
    paused = false
    el('overlay').hidden = true
    sound.unlock()
  }
  function start() {
    if (scene && Number.isFinite(game.claimAt) && clock()<game.arrival) return
    sound.unlock()
    if (scene) newSheet(false)
    else game.start(clock())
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
    if (scene) return game.point((e.clientX - box.left) / box.width, (e.clientY - box.top) / box.height)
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
    if (!paused && delivery.hidden) {
      const t = clock()
      game.update(t)
      if (scene) {
        const caption = sheetCaption(game,t)
        if (el('caption').textContent !== caption) el('caption').textContent = caption
        el('caption').classList.toggle('tip', game.moves===0 && !game.level)
        el('action').classList.toggle('next', t>=game.arrival)
        el('chest').classList.toggle('earned', t>=game.arrival && t-game.arrival<1100)
        const label=game.chestLabel(t)
        if (el('chest').textContent!==label) el('chest').textContent=label
      }
      if (
        (game.mode !== 'ready' && game.mode !== 'won' && game.mode !== 'free') ||
        (scene && (game.presses.size || game.rubs.size || t - game.waveAt < 1200 || t - game.lastSnap < 1600 || t-game.claimAt < 1500)) ||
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
          ready: 'Bóc Bóc!',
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
  if (scene) showCover()
  el('loading').hidden = true
  frame()
}
boot().catch((err) => {
  console.error(err)
  el('loading').textContent = 'Không tải được trò chơi. Hãy tải lại trang.'
})
