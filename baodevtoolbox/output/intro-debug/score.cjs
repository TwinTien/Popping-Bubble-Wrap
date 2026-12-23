/* Original music-box cue, paper foley, bubble and toy cat synthesis.
   48 kHz signed stereo interleaved, internal concept render. */
const fs = require('fs'),
  sr = 48000,
  L = new Float32Array(sr * 15.6),
  R = new Float32Array(L.length)
const { sin, cos, PI, exp, min, max, tanh, pow } = Math,
  tau = 2 * PI
let seed = 556
const rand = () => (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 2147483648 - 1
function track(start, len, pan, func) {
  let offset = Math.round(sr * start)
  let left = Math.sqrt(0.5 - pan * 0.5),
    right = Math.sqrt(0.5 + pan * 0.5)
  for (let n = 0, j = offset; n < len * sr && j < L.length; n++, j++) {
    let v = func(n / sr, n) * min(1, (len * sr - n) / 140)
    L[j] += v * left
    R[j] += v * right
  }
}
function chime(a, key, vol = 0.16, len = 1.75, p = 0) {
  let f = 440 * 2 ** ((key - 69) / 12)
  track(a, len, p, (t) => {
    let z = t * f * tau
    return (
      vol *
      (1 - exp(-t * 330)) *
      (exp((-t * 4.4) / len) * (0.77 * sin(z) + 0.22 * sin(z * 1.0032)) +
        0.31 * exp(-t * 9) * sin(2.014 * z) +
        0.14 * exp(-t * 15) * sin(3.949 * z) +
        0.08 * exp(-t * 49) * sin(5.48 * z))
    )
  })
}
function chord(a, notes, len = 1.8) {
  notes.forEach((n, i) => {
    chime(a + 0.044 * i, n, 0.075, len, i * 0.25 - 0.36)
    track(
      a + 0.05 * i,
      len,
      0.35 - 0.15 * i,
      (t) => 0.026 * sin(tau * t * 440 * 2 ** ((n - 69) / 12)) * sin((PI * t) / len) ** 2,
    )
  })
}
function rustle(a, len, gain, pan, grain, lp) {
  let b = 0,
    c = 0
  track(a, len, pan, (t, n) => {
    b += lp * (rand() - b)
    c += 0.016 * (b - c)
    return (
      gain *
      (b - c) *
      sin((PI * t) / len) ** 1.5 *
      (0.63 + 0.22 * sin(grain * t) + 0.2 * sin(grain * t * 2.35))
    )
  })
}
function bump(a, str, p) {
  track(
    a,
    0.32,
    p,
    (t) =>
      str *
      (1 - exp(-t * 800)) *
      exp(-t * 23) *
      (sin(tau * (83 * t + 2.5 * (1 - exp(-t * 38)))) +
        0.31 * sin(tau * 189 * t) +
        0.11 * rand() * exp(-t * 85)),
  )
  rustle(a, 0.124, str * 0.8, p, 345, 0.37)
}
/* Continuous original lullaby. City, rustle of sheets, tap, dream, water and twine. */
function air(start, len, gain, pan, lp) {
  let a = 0,
    b = 0,
    c = 0
  track(start, len, pan, (t, n) => {
    a += lp * (rand() - a)
    b += lp * (a - b)
    c += 0.009 * (b - c)
    return (
      (b - 0.73 * c) *
      gain *
      (0.75 + 0.12 * sin(t * 3.72) + 0.13 * sin(t * 1.9)) *
      min(1, t * 3, (len - t) * 1.4)
    )
  })
}
for (let pan of [-0.68, 0.68]) {
  air(0, 5.88, 0.38, pan, 0.021)
  air(5.12, 9.48, 0.148, pan, 0.084)
}
for (let i = 0; i < 75; i++) {
  let f = 290 + 375 * (1 + rand()),
    z = 0
  track(6.69 + i * 0.083, 0.11, rand() * 0.75, (t) => {
    z += (tau * f * (1 + t * 3)) / sr
    return 0.014 * (1 - exp(-250 * t)) * exp(-30 * t) * sin(z)
  })
}
rustle(0.69, 1.28, 0.11, -0.45, 11, 0.099)
rustle(1.03, 1.15, 0.17, 0.15, 13, 0.11)
rustle(4.04, 1.54, 0.095, -0.34, 9, 0.14)
bump(1.78, 0.16, 0.04)
bubble(1.85, 440, 0.36, -0.23)
chime(0.08, 91, 0.075, 0.31)
let origin = 0.06,
  beat = 0.47
for (let [i, n] of [
  [0, 72],
  [1, 76],
  [2, 79],
  [3, 81],
  [4, 79],
  [6, 76],
  [8, 74],
  [9, 76],
  [10, 79],
  [11, 84],
  [12, 83],
  [13, 81],
  [14, 79],
  [16, 76],
  [17, 79],
  [18, 81],
  [19, 84],
  [20, 79],
  [22, 76],
  [23, 74],
  [24, 72],
  [25, 76],
  [26, 79],
  [27, 84],
  [28, 79],
  [29, 76],
]) {
  let start = origin + beat * i
  chime(start, n, i < 8 ? 0.176 : 0.142, 2.45, 0.25 * sin(i))
  if (i >= 8) chime(start + 0.024, n - 12, 0.053, 2.21, -0.28)
  if (i == 3 || i === 14 || i === 27) chime(start + 0.021, n + 12, 0.037, 2.1, 0.22)
}
for (let [i, n] of [
  [0, [48, 55, 64]],
  [4, [45, 52, 60]],
  [8, [41, 48, 57]],
  [12, [43, 50, 59]],
  [16, [45, 52, 60]],
  [20, [41, 48, 57]],
  [24, [48, 55, 64]],
  [28, [48, 55, 60]],
]) {
  chord(origin + beat * i, n, 2.74)
  if (i >= 8)
    for (let [j, k] of n.entries()) {
      track(
        origin + beat * i,
        2.6,
        j * 0.4 - 0.45,
        (t) =>
          0.041 *
          sin((PI * t) / 2.6) ** 2 *
          sin(tau * t * 440 * 2 ** ((k + 12 - 69) / 12) + 0.08 * sin(28 * t)),
      )
    }
}
for (let [i, n] of [60, 64, 67, 72, 76, 79, 84, 88, 91].entries())
  chime(5.43 + i * 0.093, n, 0.067, 1.89, -0.54 + 0.138 * i)
rustle(6.25, 1.35, 0.19, 0.1, 17, 0.055)
rustle(10.33, 1.13, 0.2, 0.16, 41, 0.097)
for (let i = 0; i < 23; i++)
  rustle(11.62 + 0.03 * i, 0.058, 0.13 + 0.041 * rand(), rand() * 0.52, 244, 0.34)
rustle(11.51, 0.91, 0.28, 0.1, 105, 0.27)
rustle(12.19, 0.635, 0.24, -0.13, 78, 0.29)
for (let [i, p] of [0, 0.1, 0.38, 0.47].entries()) {
  rustle(13 + p, 0.51, 0.24, i % 2 ? 0.45 : -0.45, 45, 0.14)
  bump(13.56 + p, 0.117, i % 2 ? 0.45 : -0.45)
}
for (let [i, n] of [67, 72, 76, 79, 84, 88].entries())
  chime(13.535 + i * 0.088, n, 0.073, 1.62, -0.55 + 0.2 * i)
function bubble(a, f, vol, p) {
  let z = 0,
    h = 0
  track(a, 0.16, p, (t) => {
    z += (tau * f * (0.76 + 2.5 * exp(-t * 164) + 0.192 * sin(t * 41))) / sr
    h += 0.57 * (rand() - h)
    return (
      vol *
      (1 - exp(-2900 * t)) *
      (exp(-42 * t) * (sin(z) + 0.3 * sin(z * 1.995)) +
        0.55 * exp(-148 * t) * h +
        0.22 * sin(t * 863) * exp(-24 * t))
    )
  })
  rustle(a, 0.043, 0.2, p, 730, 0.58)
}

for (let at of [0.045, 0.184, 0.297, 0.49, 0.79, 1.08]) {
  bump(at, 0.058, 0)
  rustle(at, 0.038, 0.17, 0, 320, 0.8)
}
chord(14.04, [48, 55, 64, 72], 1.5)
for (let i = 0; i < L.length; i++) {
  const v = (a, t) => a[i - Math.round(t * sr)] || 0
  L[i] += 0.098 * v(R, 0.075) + 0.067 * v(L, 0.158) + 0.04 * v(R, 0.206)
  R[i] += 0.097 * v(L, 0.089) + 0.072 * v(R, 0.142) + 0.039 * v(L, 0.221)
}
let buf = Buffer.alloc(L.length * 4),
  peak = 0
for (let i = 0; i < L.length; i++) peak = max(peak, Math.abs(L[i]), Math.abs(R[i]))
for (let i = 0; i < L.length; i++)
  for (let j = 0; j < 2; j++) {
    let y = (1.32 * (j ? R[i] : L[i])) / peak
    buf.writeInt16LE(Math.round(31600 * tanh(y) * min(1, (L.length - i) / 14400)), 4 * i + 2 * j)
  }
fs.writeFileSync('qa/music.pcm', buf)
