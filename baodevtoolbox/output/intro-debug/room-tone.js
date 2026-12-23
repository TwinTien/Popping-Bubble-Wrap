// The key contacts and ventilation bed share the same 12 second loop as the
// hands. No network, microphone access, or decoding on the first tap.
const roomRate = 24000
function createRoomTone() {
  const bed = new Float32Array(phraseTime * roomRate)
  let random = 3101,
    low = 0,
    mid = 0
  function noise() {
    random = (Math.imul(random, 1664525) + 1013904223) >>> 0
    return random / 2147483648 - 1
  }
  for (let i = 0; i < bed.length; i++) {
    const time = i / roomRate
    const wind = noise()
    low += 0.04 * (wind - low)
    mid += 0.16 * (wind - mid)
    const passing = bump(time, 0.6, 2.91, 3.33, 5.87) + 0.77 * bump(time, 6.8, 8.48, 8.96, 11.82)
    const hum = sin(TAU * 96 * time) + 0.46 * sin(TAU * 143 * time)
    bed[i] =
      (0.0026 * hum + 0.034 * low + (0.006 + passing * 0.019) * (mid - low)) *
      bump(time, 0, 0.032, 11.968, 12)
  }
  for (let [hit, k] of phrase) {
    const pitch = (k === 7 ? 0.75 : 1) + 0.09 * noise()
    const weight = 0.82 + 0.18 * noise() + (k === 7 ? 0.18 : 0)
    // A muted bottom-out, keycap resonance and a quieter release.
    for (let up = 0; up < 2; up++) {
      const start = round((hit + up * 0.066) * roomRate)
      let filtered = 0
      for (let i = 0; i < 3120; i++) {
        let s = i / roomRate,
          f = s * TAU * pitch * (1 + 0.29 * up)
        filtered += 0.5 * (noise() - filtered)
        const body = 0.117 * sin(284 * f) * exp(-s * 100) + 0.071 * sin(747 * f) * exp(-s * 138)
        const cap = 0.037 * sin(1279 * f) * exp(-s * 168) + 0.028 * sin(3179 * f) * exp(-s * 274)
        bed[start + i] +=
          weight * (up ? 0.32 : 1) * min(1, s * 1900) * (body + cap + 0.23 * filtered * exp(-s * 132))
      }
    }
  }
  return bed
}
let toneContext, roomSource, roomLevel, loopOffset
function syncRoom() {
  if (!toneContext) return
  const ctx = toneContext,
    now = ctx.currentTime
  const audible = !muted && !document.hidden && loaded && nowSec === 0 && !playing
  const level = roomLevel.gain
  level.cancelScheduledValues(now)
  level.setTargetAtTime(audible ? 1 : 0, now, audible ? 0.075 : playing ? 0.062 : 0.012)
  if (!audible || ctx.state !== 'running') return
  const phase = clock + (last ? max(0, performance.now() - last) / 1000 : 0)
  const delta = phase - now - loopOffset
  if (roomSource && abs(delta - phraseTime * round(delta / phraseTime)) < 0.048) return
  if (roomSource) roomSource.stop()
  roomSource = ctx.createBufferSource()
  roomSource.buffer = toneBuffer
  roomSource.loop = true
  roomSource.connect(roomLevel)
  loopOffset = phase - now
  roomSource.start(now, phase % phraseTime)
}
let toneBuffer
function unlockRoom() {
  if (!loaded || nowSec !== 0 || playing || muted) return
  const Context = window.AudioContext || window.webkitAudioContext
  if (!Context) return
  if (!toneContext) {
    toneContext = new Context()
    roomLevel = toneContext.createGain()
    roomLevel.gain.value = 0
    roomLevel.connect(toneContext.destination)
    const data = createRoomTone()
    toneBuffer = toneContext.createBuffer(1, data.length, roomRate)
    toneBuffer.copyToChannel(data, 0)
  }
  toneContext
    .resume()
    .then(syncRoom)
    .catch(() => {})
}
document.addEventListener('pointerdown', unlockRoom, { passive: true })
document.addEventListener('keydown', unlockRoom)
document.addEventListener('visibilitychange', syncRoom)
