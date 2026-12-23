// City coordinates refer to the skyline painting at 941 x 1672.
// Motion is driven by the scene clock, so pause and slow playback stay in sync.
const windowMask = new Path2D(
  'M135 0 H592 L879 61 L879 574 L817 619 L710 596 L563 681 L246 721 L145 590 L145 371 L116 220Z',
)
const nightStars = [
  [185, 28, 6],
  [238, 12, 2],
  [285, 152, 4],
  [251, 44, 2],
  [316, 22, 4],
  [347, 85, 3],
  [392, 168, 4],
  [415, 10, 2],
  [486, 41, 3],
  [449, 98, 5],
  [484, 132, 4],
  [700, 31, 3],
  [719, 66, 4],
  [768, 105, 6],
  [731, 193, 4],
  [700, 116, 2],
  [640, 57, 3],
  [558, 68, 3],
  [463, 216, 2],
  [195, 82, 4],
  [517, 190, 2],
  [450, 257, 3],
  [286, 184, 3],
  [305, 126, 2],
  [370, 147, 2],
  [223, 120, 2],
]
const litWindows = [
  [178, 398, 4, 5],
  [204, 431, 4, 6],
  [227, 413, 3, 6],
  [269, 402, 5, 5],
  [275, 423, 4, 5],
  [289, 430, 6, 6],
  [328, 413, 4, 4],
  [347, 370, 3, 4],
  [342, 384, 4, 3],
  [397, 381, 3, 5],
  [455, 403, 4, 5],
  [564, 362, 3, 4],
  [608, 383, 5, 8],
  [638, 356, 4, 6],
  [650, 388, 3, 5],
  [684, 357, 4, 4],
  [700, 361, 4, 4],
  [735, 413, 4, 6],
  [757, 419, 3, 6],
  [774, 357, 4, 6],
  [787, 404, 4, 6],
  [847, 389, 4, 6],
  [576, 474, 6, 7],
  [592, 495, 4, 6],
  [623, 535, 6, 7],
  [637, 511, 8, 7],
  [663, 520, 5, 7],
  [667, 554, 6, 7],
  [722, 425, 4, 6],
  [751, 484, 6, 7],
  [772, 510, 6, 6],
  [785, 538, 6, 8],
  [838, 484, 7, 9],
  [855, 520, 5, 7],
  [865, 545, 5, 7],
  [539, 608, 5, 9],
  [512, 563, 7, 9],
  [596, 598, 6, 9],
  [150, 584, 6, 9],
  [162, 603, 6, 8],
]
function pulse(time, period, phase, sharpness = 4) {
  return Math.pow(0.5 + 0.5 * cos(TAU * (time / period + phase)), sharpness)
}
function meteor(start, x, y, dx, dy, duration) {
  const h = (idle - start) / duration
  if (h < 0 || h >= 1) return
  const k = sin(h * PI),
    u = x + dx * h,
    v = y + dy * h
  alpha(k, () => {
    const ax = u - dx * 0.49,
      ay = v - dy * 0.49
    paint(
      'M' + ax + ' ' + ay + ' L' + u + ' ' + (v - 1.5) + ' L' + u + ' ' + (v + 1.5) + 'Z',
      lin(ax, ay, u, v, '#b2eeff00', '#b4e5ff7c', '#fffdda'),
    )
    halo(u, v, 16, '#aeeaff', 0.68)
    sparkle(u, v, 4.6 * k, '#fffbe7', 0.36)
    for (let j = 0; j < 7; j++)
      dot(u - j * dx * 0.043, v - j * dy * 0.043 + sin(42 * j) * 4, 0.95 - j * 0.12, '#d5efffcc')
  })
}
// Soft banks of very thin vapour moving behind the skyline.
const vapour = still(
  510,
  70,
  () => {
    for (let i = 0; i < 92; i++) {
      const x = rand() * 391 + 60,
        y = 36 + 5 * sin(x * 0.06) + 11 * (rand() - 0.5)
      at(x, y, 0, 1, () => {
        g.scale(1, 0.08 + 0.12 * rand())
        dot(0, 0, 58, rad(0, 0, 58, '#aedcff24', '#81d6ff00'))
      })
    }
  },
  1,
)
// Side-lit high clouds. Paint each bank once, then drift it across the window
// at a different depth. Smooth the alpha at the edge of the flight path.
function highCloud(seed) {
  const p = still(
    414,
    102,
    () => {
      for (let j = 0; j < 3; j++) {
        const pts = []
        for (let x = 0; x <= 384; x += 3) {
          let envelope = Math.pow(sin((x * PI) / 384), 2)
          let u = x + seed * 120 + j * 36
          let lobe =
            8 + 10 * cos(0.034 * u) + 6 * sin(0.091 * u) + 2.5 * cos(0.24 * u) + 1.2 * sin(u * 1.72)
          const y =
            62 - x * 0.022 + 5 * j + 0.77 * sin(u * 0.16) - envelope * (19 + lobe * (1 - j * 0.24))
          pts.push([x + 14, y])
        }
        const edge = new Path2D()
        for (let pt of pts) edge.lineTo(...pt)
        alpha(0.65 - j * 0.12, () =>
          paint(
            edge,
            null,
            lin(8, 0, 390, 0, '#addfff00', '#b9e8ffb9', '#ffedbc', '#d6f9ff99', '#b8ebff00'),
            1.6,
          ),
        )
        edge.lineTo(410, 92)
        edge.lineTo(12, 92)
        edge.closePath()
        paint(edge, lin(0, 18, 0, 83, '#ffe7b1', '#82b5d8cb', '#4c89c180', '#3678b100'))
      }
      g.globalCompositeOperation = 'destination-in'
      rect(0, 0, 414, 102, lin(0, 0, 414, 0, '#0000', '#000', '#000', '#000', '#0000'))
    },
    1,
  )
  return p
}
const banks = [highCloud(1), highCloud(4)]
function drift(time) {
  for (const [id, phase, speed, y, width, height, strength] of [
    [0, 0.422, 8, 162, 324, 58, 0.32],
    [1, 0.29, 5.2, 193, 413, 91, 0.39],
    [0, 0.86, 7.1, 157, 330, 69, 0.45],
    [1, 0.08, 9, 195, 360, 80, 0.41],
    [0, 0.68, 5.6, 243, 291, 54, 0.28],
  ]) {
    const v = (phase + (time * speed) / 1080) % 1
    alpha(strength * bump(v, 0, 0.16, 0.78, 1), () =>
      pic(banks[id], -230 + v * 1080, y + 3 * sin(v * 10), width, height),
    )
  }
}
// Windows of the near apartment blocks, aligned to the perspective of each
// facade. Separate the colour of television light from warm room lights.
const apartments = [
  [112, 574, 11, 1, 3, 6, 10],
  [122, 590, 11, 0, 2, 6, 10],
  [220, 397, 11, -1, 2, 6, 9],
  [276, 374, 8, 0, 3, 4.5, 6],
  [313, 401, 8, 0, 2, 5, 7],
  [448, 364, 9, 0, 3, 5, 6],
  [600, 361, 8, 0, 3, 5, 7],
  [599, 401, 8, 0, 3, 5, 7],
  [651, 416, 7, 0, 3, 4, 5],
  [820, 398, 11, -1, 2, 6, 9],
  [871, 449, 9, 0, 1, 5, 8],
  [790, 486, 12, 1, 2, 7, 10],
  [797, 515, 12, 2, 2, 7, 9],
  [820, 541, 9, 0, 1, 5, 7],
  [514, 553, 9, 1, 2, 6, 9],
  [510, 579, 10, 1, 2, 6, 8],
  [576, 556, 11.5, -1, 3, 8, 11],
  [576, 574, 11.5, -1, 3, 8, 11],
  [576, 592, 11.5, -1, 3, 8, 11],
  [622, 509, 9, -1, 2, 6, 8],
  [623, 520, 9, -1, 2, 6, 8],
  [681, 484, 9, -1, 3, 5, 8],
  [692, 508, 9, -1, 2, 6, 8],
  [763, 544, 9, 1, 2, 6, 10],
]
function cityLife(l) {
  for (let [i, [x, y, dx, dy, count, w, h]] of apartments.entries()) {
    const k = (l / (8 + ((i * 3.54) % 8)) + 0.629 * i) % 1
    const dim = bump(k, 0, 0.025, 0.34, 0.37),
      lit = bump(k, 0.33, 0.37, 0.68, 0.73)
    if (!lit && !dim) continue
    const color = i % 4 === 0 ? '#93eaff' : '#ffde8c'
    for (let j = 0; j < count; j++) {
      if (dim)
        alpha(0.96 * dim, () => rect(x + j * dx - 0.6, y + j * dy - 0.45, w + 1.4, h + 0.85, '#19354b'))
      if (lit) alpha(0.97 * lit, () => rect(x + j * dx, y + j * dy, w, h, color))
    }
    if (lit)
      lampGlow(
        x + dx * (count - 1) * 0.5 + w * 0.5,
        y + h * 0.5,
        29,
        21,
        i % 4 === 0 ? 0 : 2,
        0.38 * lit,
      )
  }
  const k = (l % 8.2) / 8.2
  for (let i = 0; i < 5; i++) {
    let x = 681 + i * 8,
      y = 381 - 157 * k + 4 * i
    let a = bump(k, 0.01, 0.16, 0.76, 0.94) * smooth((y - [309, 286, 261, 265, 306][i]) / 19)
    if (a > 0)
      alpha(a, () => {
        rect(x, y, 3, 42, lin(x, y, x, y + 42, '#e1ffff00', '#cbffff', '#49cfff00'))
        lampGlow(x, y + 13, 13, 35, 0, 0.8)
      })
  }
}
function sky() {
  const l = idle
  alpha(1 - go(2.88, 4.55), () => {
    save(() => {
      g.clip(windowMask)
      halo(574, 140, 161, '#ffd599', 0.1 + 0.12 * pulse(l, 5.7, 0, 1))
      halo(605, 172, 59, '#fff0ae', 0.14 + 0.22 * pulse(l, 5.7, 0.03, 1.4))
      for (let i = 0; i < nightStars.length; i++) {
        const [x, y, size] = nightStars[i]
        const lit = pulse(l, 2.8 + ((i * 2.331) % 3.3), i * 0.743, 3)
        if (lit > 0.035)
          alpha(lit, () => {
            halo(x, y, size * 3.55, '#8acaff', 0.54)
            sparkle(x, y, size * (1 + 0.58 * lit), '#fffde6')
            dot(x, y, size * 0.27, 'white')
          })
      }
      for (let i = 0; i < 3; i++) {
        let a = pulse(l, 4.37, 0.36 + i * 0.058, 20)
        if (a > 0.01)
          alpha(a, () => {
            let x = [627, 608, 554][i],
              y = [143, 177, 195][i]
            halo(x, y, 22, '#fff7aa', 0.9)
            sparkle(x, y, 6 + i, '#fffdda', 0.16)
          })
      }
      alpha(0.21, () => pic(vapour, 175 + 100 * sin(l * 0.041), 174, 529, 73))
      alpha(0.36, () => pic(vapour, 335 + 128 * sin(l * 0.026 + 0.9), 223, 493, 61))
      alpha(0.3, () => pic(vapour, 35 + 96 * sin(l * 0.034), 252, 612, 54))
      drift(l)
      cityLife(l)
      const cycle = idle % 22
      meteor(idle - cycle + 0.85, 510, 35, -261, 153, 1.17)
      meteor(idle - cycle + 12.47, 797, 56, -175, 106, 0.87)
      // Distant plane above the horizon, small paired position lights.
      const v = (idle / 44 + 0.12) % 1,
        x = 117 + v * 765,
        y = 282 - v * 72
      alpha(sat(v * 9) * sat((1 - v) * 9), () => {
        const flash = pulse(l, 1.43, 0.1, 28)
        line(x - 12, y + 1, x, y, '#d0e5fa65', 1.2)
        dot(x - 6, y, 1, '#ff8757')
        dot(x, y, 1.5, '#e7f5ff')
        halo(x, y, 7 + 7 * flash, '#deefff', 0.37 + flash * 0.55)
      })
      // Independent windows change brightness slowly; only a few change at once.
      for (let i = 0; i < litWindows.length; i++) {
        const [wx, wy, w, h] = litWindows[i],
          on = smooth(4 * sin(l * (0.28 + (i % 4) * 0.12) + i * 2.394))
        const c = i % 4 === 0 ? '#9de6ff' : '#ffcf75'
        rect(wx, wy, w, h, '#11263970')
        if (on) alpha(on, () => rect(wx, wy, w, h, c + 'd9'))
        if (on) halo(wx + w / 2, wy + h / 2, 2.3 * h, c, 0.34 * on)
      }
      for (let [x, y, p] of [
        [743, 380, 0.26],
        [862, 329, 0.76],
        [814, 371, 0.68],
        [640, 328, 0],
        [299, 362, 0.31],
        [700, 232, 0.8],
        [351, 313, 0.47],
      ]) {
        const f = pulse(l, 2.65, p, 6)
        halo(x, y, 8 + f * 9, '#ff5635', 0.2 + f * 0.69)
        dot(x, y, 1.15 + f, '#ffb181')
      }
      // A soft band of light travels up the glass tower and fades at the spire.
      const height = 400 - ((l * 0.129 + 0.37) % 1) * 193
      for (const [x, top] of [
        [682, 316],
        [688, 295],
        [697, 262],
        [702, 263],
        [711, 310],
      ]) {
        const y = max(top, height)
        if (y - height < 14)
          alpha((1 - (y - height) / 14) * sat((410 - y) / 24), () => {
            line(x, y, x, y + 9, '#cdffffb8', 1.4)
            halo(x, y, 12, '#44dbff', 0.38)
          })
      }
    })
  })
}
// Two lane splines and distance lookup tables. The roadway tapers from
// 120px across to the vanishing point; foreshorten length in the same ratio.
const tracks = [
  [
    [435, 424],
    [409, 426],
    [388, 430],
    [417, 435],
    [472, 442],
    [506, 452],
    [504, 459],
    [460, 469],
    [368, 480],
    [267, 495],
    [211, 513],
    [188, 531],
    [185, 546],
    [203, 560],
    [240, 578],
    [299, 599],
    [344, 615],
    [375, 632],
    [392, 648],
    [394, 663],
    [377, 679],
    [344, 693],
    [305, 703],
    [251, 716],
  ],
  [
    [433, 421],
    [399, 425],
    [385, 428],
    [409, 432],
    [489, 439],
    [529, 447],
    [538, 458],
    [521, 468],
    [469, 478],
    [373, 490],
    [299, 502],
    [255, 515],
    [235, 528],
    [231, 541],
    [246, 552],
    [283, 566],
    [365, 588],
    [420, 608],
    [448, 628],
    [453, 651],
    [445, 672],
    [421, 688],
    [382, 700],
    [322, 714],
  ],
]
function buildLane(knots) {
  const samples = []
  let total = 0,
    prev
  for (let i = 0; i < knots.length - 1; i++) {
    let a = knots[max(i - 1, 0)],
      b = knots[i],
      c = knots[i + 1],
      d = knots[min(i + 2, knots.length - 1)]
    for (let j = 0; j < 35; j++) {
      let h = j / 35
      let [x, y] = [0, 1].map(
        (k) =>
          b[k] +
          0.5 *
            h *
            (c[k] -
              a[k] +
              h * (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k] + h * (3 * (b[k] - c[k]) + d[k] - a[k]))),
      )
      let s = 0.106 + 0.92 * sat((y - 420) / 286) ** 0.71
      if (prev) total += Math.hypot(x - prev.x, (y - prev.y) * 2.2) / s
      prev = { x, y, s, dist: total }
      samples.push(prev)
    }
  }
  return (h) => {
    const d = total * sat(h)
    let i = 0,
      z = samples.length - 1
    while (z - i > 1) {
      let m = (i + z) >> 1
      if (samples[m].dist < d) i = m
      else z = m
    }
    let a = samples[i],
      b = samples[z],
      k = (d - a.dist) / (b.dist - a.dist)
    return { x: mix(a.x, b.x, k), y: mix(a.y, b.y, k), s: mix(a.s, b.s, k) }
  }
}
const streets = tracks.map(buildLane)
// Parameterize the long exposure along each lane. The two filaments are
// offsets perpendicular to travel in road space, before perspective projection.
const laneSamples = streets.map((lane) => {
  const n = 2400,
    samples = []
  for (let i = 0; i <= n; i++) {
    let u = i / n,
      p = lane(u),
      a = lane(u - 0.0012),
      b = lane(u + 0.0012)
    const k = 0.33 + 0.17 * p.s
    const angle = Math.atan2((b.y - a.y) / k, b.x - a.x)
    const dx = cos(angle),
      dy = sin(angle)
    samples.push([p.x, p.y, p.s, dx, dy * k, -dy * p.s, dx * k * p.s])
  }
  return (u, pt) => {
    const v = sat(u) * n,
      h = min(n - 1, floor(v))
    for (let i = 0; i < 7; i++) pt[i] = mix(samples[h][i], samples[h + 1][i], v - h)
  }
})
const roadGlows = ['#9cddff', '#ff431b', '#fff4aa'].map((c) =>
  still(72, 72, () => dot(36, 36, 36, rad(36, 36, 36, c, c + '6b', c + '19', c + '00')), 1),
)
function lampGlow(x, y, w, h, id, level) {
  alpha(level, () => pic(roadGlows[id], x - w, y - h, w * 2, h * 2))
}
function ribbon(u, d, unit, j, glide, level) {
  const samples = laneSamples[j],
    p = []
  samples(u, p)
  const [x, y, s, dx, dy, ox, oy] = p
  const span = 0.028 + 0.013 * sin(unit * 2.72) + 0.065 * glide
  const red = j === 1
  const energy = level * (red ? 1.12 : 0.82) * (0.83 + 0.17 * sin(unit * 4.7 + u * 12))
  const hot = red ? '#ff5b36' : '#fffdec',
    light = red ? '#ff2013' : '#98ddff'
  const path = new Path2D(),
    a = new Path2D(),
    b = new Path2D()
  const n = 10 + floor(glide * 18)
  for (let k = 0; k <= n; k++) {
    samples(u - (span * d * k) / n, p)
    path.lineTo(p[0], p[1])
    a.lineTo(p[0] + p[5] * 3.72, p[1] + p[6] * 3.72 - 1.8 * p[2])
    b.lineTo(p[0] - p[5] * 3.72, p[1] - p[6] * 3.72 - 1.8 * p[2])
  }
  // Use distance for the opacity ramp and geometry for the trajectory.
  const ax = p[0],
    ay = p[1]
  const c = lin(ax, ay, x, y, light + '00', light + '78', light + 'f9')
  const core = lin(ax, ay, x, y, hot + '00', hot + '5d', hot)
  g.globalCompositeOperation = 'lighter'
  alpha(0.29 * energy, () => paint(path, null, c, 16 * s))
  alpha(0.5 * energy, () => paint(path, null, c, 7.3 * s))
  alpha(0.78 * energy, () => {
    paint(a, null, core, 1.65 * s + 0.52)
    paint(b, null, core, 1.65 * s + 0.52)
  })
  lampGlow(x + dx * s * 6, y + dy * s * 6, 23 * s, 12 * s, j, energy * 0.46)
  // The roof catches a brief flash beneath each street lamp. Keep distant
  // vehicles below the pixel threshold as light only.
  const body = smooth((s - 0.41) / 0.48) * (1 - glide)
  if (body > 0.01) {
    g.globalCompositeOperation = 'source-over'
    alpha(body * 0.85, () => {
      const xx = x - 10 * dx * s,
        yy = y - 10 * dy * s
      oval(xx, yy, 10 * s, 4.3 * s, '#16233c', null, 1, Math.atan2(dy, dx))
      const key = 0.22 + 0.58 * pulse(u, 0.031, j * 0.25, 2)
      line(
        xx - 4 * dx * s,
        yy - 3.4 * s - 4 * dy * s,
        xx + 4 * dx * s,
        yy - 3.4 * s + 4 * dy * s,
        '#435776',
        4.5 * s,
      )
      alpha(key, () =>
        line(
          xx - 4 * dx * s,
          yy - 5 * s - 4 * dy * s,
          xx + 4 * dx * s,
          yy - 5 * s + 4 * dy * s,
          '#ffe2a2',
          1.45 * s,
        ),
      )
    })
    g.globalCompositeOperation = 'lighter'
  }
  if (red) {
    g.globalCompositeOperation = 'source-over'
    lampGlow(x, y - 2 * s, 16 * s, 8 * s, j, 0.85 * energy)
    g.globalCompositeOperation = 'lighter'
  }
  lampGlow(x, y - 2 * s, 12 * s, 8 * s, j, energy * 0.73)
  for (let h of [-3.7, 3.7]) {
    const xx = x + ox * h,
      yy = y + oy * h - 1.85 * s
    dot(xx, yy, 0.56 + 1.22 * s, hot)
    const end = red ? 12 : 25
    line(
      xx,
      yy + 2 * s,
      xx + dx * s * end,
      yy + (dy * end + 2) * s,
      lin(xx, yy, xx + dx * s * end, yy + dy * s * end, light + 'ab', light + '00'),
      2.95 * s,
    )
  }
}
const vehicles = laneSamples.map((lane, j) => {
  const points = []
  let elapsed = 0
  // Slight bunching, safe headways, no passing in a single lane.
  for (let i = 0; i < 31; i++) {
    points.push(elapsed)
    elapsed += 0.82 + 0.51 * sin(1.71 * i + j) ** 2 + (i % 6 === 1 ? 0.95 : 0)
  }
  return points.map((t) => t / elapsed)
})
const streetClip = new Path2D('M363 411 H593 L518 694 L246 721 L145 568 L144 479 L346 464Z')
function traffic() {
  const fade = 1 - go(3.23, 4.43),
    glide = go(1.61, 3.79)
  if (!fade) return
  save(() => {
    g.clip(streetClip)
    for (let j = 0; j < 2; j++) {
      const d = j ? -1 : 1,
        cycle = j ? 40.6 : 37.8
      const offset = (idle % cycle) / cycle
      for (let [i, phase] of vehicles[j].entries()) {
        let h = (2 + phase + offset * d) % 1
        const gate = smooth((h - 0.016) * 18) * smooth((1 - h) * 35)
        if (gate > 0) alpha(gate * fade, () => ribbon(h, d, i, j, glide, 0.89 + 0.18 * glide))
      }
    }
  })
}
