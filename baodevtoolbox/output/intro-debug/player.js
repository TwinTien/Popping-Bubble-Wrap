const $ = (id) => document.getElementById(id)
const audio = $('song'),
  slider = $('seek'),
  play = $('play'),
  sleep = $('sleep'),
  film = $('film')
const stages = [
  [0, 'Đêm muộn'],
  [1.1, 'Ngủ gục'],
  [3.25, 'Đèn xe hóa dòng sông'],
  [6.65, 'Dòng sông ký ức'],
  [9.5, 'Đón hộp quà'],
  [11.57, 'Tháo dây'],
  [13, 'Mở hộp'],
  [15.6, 'Bàn chơi thử'],
]
let nowSec = 0,
  playing = false,
  loaded = false,
  startedAt = 0,
  offset = 0,
  rate = 1,
  clock = 0,
  last = 0
let popAudio,
  audioProblem = false,
  attempt = 0
let stateKey = ''
const chapters = stages.map(([start, label]) => {
  const button = document.createElement('button')
  button.innerHTML = label + '<small>' + start.toFixed(1) + ' s</small>'
  button.onclick = () => {
    seekTo(start, playing)
    if (document.body.classList.contains('expanded')) togglePanel(false)
  }
  $('chapters').append(button)
  return button
})
function sync() {
  let id = stages.findLastIndex((s) => s[0] <= nowSec)
  let home = nowSec === 0 && !playing,
    done = nowSec >= lengthSec
  master.dataset.phase = String(id)
  master.dataset.playing = String(playing)
  if ($('scene').textContent !== stages[id][1]) $('scene').textContent = stages[id][1]
  if (document.activeElement !== slider || !scrubbing) slider.value = nowSec
  $('time').textContent = nowSec.toFixed(1) + ' / ' + lengthSec + ' s'
  let nextKey = [id, home, playing, done, audioProblem].join('-')
  if (stateKey === nextKey) return
  stateKey = nextKey
  play.textContent = playing ? 'Tạm dừng' : home ? 'Phát intro' : done ? 'Phát lại' : 'Tiếp tục'
  for (let el of [sleep, $('gear'), $('speaker')]) el.hidden = !home
  film.classList.toggle('ready', done)
  $('caption').textContent = audioProblem
    ? 'Nhạc chưa phát được. Thử nhấn Tạm dừng rồi Tiếp tục.'
    : done
      ? 'Chạm một bóng để thử. Chọn ↺ để về màn hình Sleep.'
      : home
        ? 'Chạm vào cảnh để nghe tiếng đêm. Nhấn Sleep để bắt đầu.'
        : 'Chọn một mốc bên dưới để đến thẳng cảnh cần xem.'
  chapters.forEach((btn, i) => btn.classList.toggle('active', i === id))
}
function render() {
  frame(nowSec, clock)
  sync()
}
function alignAudio() {
  let token = ++attempt
  if (!playing) {
    audio.pause()
    return
  }
  audio.currentTime = nowSec
  audio.playbackRate = rate
  audio
    .play()
    .then(() => {
      if (token === attempt) {
        audioProblem = false
        sync()
      }
    })
    .catch(() => {
      if (token === attempt) {
        audioProblem = true
        sync()
      }
    })
}
function seekTo(seconds, run) {
  if (!loaded) return
  $('hint').hidden = true
  nowSec = min(lengthSec, max(0, seconds))
  playing = Boolean(run && nowSec < lengthSec)
  offset = nowSec
  startedAt = performance.now()
  popped.clear()
  alignAudio()
  syncRoom()
  render()
}
function toggle() {
  seekTo(nowSec === lengthSec ? 0 : nowSec, !playing)
}
function tick(ms) {
  const menuActive = nowSec === 0 && !playing
  if (ms - last >= 14) {
    let delta = last && !document.hidden ? (ms - last) / 1000 : 0
    last = ms
    if (menuActive || playing || nowSec === lengthSec) clock += delta * (playing ? rate : 1)
    // Gently track the actual key loop without introducing 128-sample
    // steps into the camera or the moving traffic.
    if (menuActive && roomSource && !muted && toneContext.state === 'running' && !document.hidden) {
      const drift = toneContext.currentTime + loopOffset - clock
      const error = drift - phraseTime * round(drift / phraseTime)
      clock += max(-0.002, min(0.002, error * 0.08))
    }
    if (playing) {
      let pos = offset + ((ms - startedAt) * rate) / 1000
      if (
        !audio.paused &&
        audio.readyState >= 2 &&
        !audioProblem &&
        Math.abs(audio.currentTime - pos) > 0.22
      ) {
        pos = audio.currentTime
        offset = pos
        startedAt = ms
      }
      nowSec = max(0, min(lengthSec, pos))
      if (nowSec >= lengthSec) {
        nowSec = lengthSec
        playing = false
        audio.pause()
        // Hook for a future integration. No navigation or writes to game state.
        master.dispatchEvent(new CustomEvent('intro:ready', { bubbles: true }))
      }
      render()
    } else if (menuActive || nowSec === lengthSec) frame(nowSec, clock)
  }
  requestAnimationFrame(tick)
}
let scrubbing = false,
  resumeAfter = false
slider.onpointerdown = () => {
  scrubbing = true
  resumeAfter = playing
  seekTo(nowSec, false)
}
slider.oninput = () => seekTo(+slider.value, scrubbing ? false : playing)
function endScrub() {
  if (scrubbing) {
    scrubbing = false
    seekTo(+slider.value, resumeAfter)
  }
}
window.addEventListener('pointerup', endScrub)
window.addEventListener('pointercancel', endScrub)
$('speed').onchange = () => {
  rate = +$('speed').value
  offset = nowSec
  startedAt = performance.now()
  audio.playbackRate = rate
}
$('reset').onclick = () => seekTo(0, false)
sleep.onclick = () => seekTo(0, true)
play.onclick = toggle
function mute() {
  muted = !muted
  audio.muted = muted
  if (!muted) unlockRoom()
  syncRoom()
  $('wave').setAttribute('d', muted ? 'M16 9l6 6m0-6-6 6' : 'M16 8q4 4 0 8m3-11q7 7 0 14')
  for (const el of [$('mute'), $('speaker')]) {
    el.setAttribute('aria-label', muted ? 'Bật âm thanh' : 'Tắt âm thanh')
    el.setAttribute('aria-pressed', String(muted))
  }
  if (loaded) render()
}
$('mute').onclick = $('speaker').onclick = mute
function togglePanel(show) {
  document.body.classList.toggle('expanded', show)
  $('compact').setAttribute('aria-expanded', String(show))
  $('compact').textContent = show ? 'Đóng' : 'Cảnh'
  if (show) $('controls').scrollIntoView({ block: 'nearest' })
  else window.scrollTo(0, 0)
}
$('compact').onclick = () => togglePanel(!document.body.classList.contains('expanded'))
$('gear').onclick = () => {
  document.body.classList.remove('clean')
  if (getComputedStyle($('compact')).display !== 'none') $('compact').click()
  else {
    $('speed').focus()
    $('speed').animate([{ boxShadow: '0 0 0 4px #ffd07b' }, { boxShadow: 'none' }], 650)
  }
}
$('clean').onclick = () => {
  togglePanel(false)
  document.body.classList.add('clean')
}
$('show').onclick = () => document.body.classList.remove('clean')
document.addEventListener('visibilitychange', () => {
  last = 0
  if (document.hidden && playing) seekTo(nowSec, false)
})
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    document.body.classList.remove('clean')
    togglePanel(false)
  }
  if (!loaded || ['INPUT', 'SELECT'].includes(document.activeElement.tagName)) return
  if (e.code === 'Space' && document.activeElement.tagName === 'BUTTON') return
  if (e.code === 'Space') {
    e.preventDefault()
    toggle()
  }
  if (['ArrowLeft', 'ArrowRight'].includes(e.key))
    seekTo(nowSec + (e.key === 'ArrowLeft' ? -0.25 : 0.25), playing)
})
master.addEventListener('pointerdown', (e) => {
  if (nowSec < lengthSec || !e.isPrimary) return
  const box = master.getBoundingClientRect()
  const x = ((e.clientX - box.left) * 566) / box.width,
    y = ((e.clientY - box.top) * 1006) / box.height
  if (y > 890) {
    if (x < 155) mute()
    else if (x > 410) {
      $('hint').hidden = !$('hint').hidden
      $('hint').textContent = 'Chạm một bóng để bóp thử. Bấm Bơm lại để làm đầy tấm bóng.'
    } else popped.clear()
    return
  }
  $('hint').hidden = true
  if (y < 120 && x > 420) {
    seekTo(0, false)
    return
  }
  const c = round((x - 150) / 66.4),
    r = round((y - 423) / 61.5),
    key = r * 5 + c
  if (
    c < 0 ||
    r < 0 ||
    c > 4 ||
    r > 5 ||
    popped.has(key) ||
    Math.hypot(x - 150 - 66.4 * c, y - 423 - 61.5 * r) > 31
  )
    return
  popped.set(key, performance.now())
  if (muted) return
  popAudio ??= new (window.AudioContext || window.webkitAudioContext)()
  if (popAudio.state === 'suspended') popAudio.resume()
  const a = popAudio.currentTime,
    o = popAudio.createOscillator(),
    vol = popAudio.createGain()
  o.connect(vol).connect(popAudio.destination)
  o.frequency.setValueAtTime(1200 + key * 7, a)
  o.frequency.exponentialRampToValueAtTime(205, a + 0.045)
  vol.gain.setValueAtTime(0.0001, a)
  vol.gain.linearRampToValueAtTime(0.31, a + 0.002)
  vol.gain.exponentialRampToValueAtTime(0.0001, a + 0.13)
  o.start(a)
  o.stop(a + 0.14)
})
Promise.all(
  images.map((img, i) => {
    img.src = filenames[i]
    return img.decode()
  }),
)
  .then(() => {
    loaded = true
    $('hint').hidden = true
    play.disabled = sleep.disabled = slider.disabled = false
    render()
    requestAnimationFrame(tick)
  })
  .catch((error) => {
    $('hint').textContent = 'Không tải được hình. Mở lại bản HTML đóng gói.'
    console.error(error)
  })
