import { cells } from './game.js'

const tau = 2 * Math.PI,
  brown = '#522609',
  blue = '#0665ba',
  red = '#cd261c'
const colors = [brown, blue, red]
const { sin, cos, sqrt, abs, min, max } = Math

export function createRenderer(canvas, game, { parcel, duck, domes, wrap }) {
  let g = canvas.getContext('2d', { alpha: false })
  const seq = game.seq
  const types = seq.map((s) => (s.color === 'blue' ? 1 : 2))
  function path(p, fill, stroke, w = 2) {
    if (typeof p === 'string') p = new Path2D(p)
    if (fill) {
      g.fillStyle = fill
      g.fill(p)
    }
    if (stroke) {
      g.strokeStyle = stroke
      g.lineWidth = w
      g.stroke(p)
    }
  }
  function bar(x, y, w, h, r, ...paint) {
    const p = new Path2D()
    p.roundRect(x, y, w, h, r)
    path(p, ...paint)
  }
  function oval(x, y, rx, ry, ...paint) {
    const p = new Path2D()
    p.ellipse(x, y, rx, ry, 0, 0, tau)
    path(p, ...paint)
  }
  function circle(x, y, r, ...paint) {
    oval(x, y, r, r, ...paint)
  }
  function gradient(y, h, stops) {
    const gr = g.createLinearGradient(0, y, 0, y + h)
    stops.forEach((s, i) => gr.addColorStop(i / (stops.length - 1), s))
    return gr
  }
  function text(s, x, y, size, color = brown, width = 475) {
    g.font = '900 ' + size + 'px "Segoe UI",system-ui,sans-serif'
    g.fillStyle = color
    g.textAlign = 'center'
    g.textBaseline = 'middle'
    g.fillText(s, x, y, width)
  }
  function scope(draw) {
    g.save()
    draw()
    g.restore()
  }
  function glow(c, b) {
    g.shadowColor = c
    g.shadowBlur = b
  }
  function star(x, y, size, fill, angle = 0) {
    scope(() => {
      g.translate(x, y)
      g.rotate(angle)
      g.scale(size, size)
      path('M0 -1 Q.13 -.1 .8 0 Q.1 .1 0 1 Q-.11 .1 -.8 0 Q-.13 -.1 0 -1', fill)
    })
  }
  // Source regions in Bao's 992 × 1586 wrap.png. The board only uses the film below the HUD.
  const pitch = cells[1].x - cells[0].x
  const tints = [
    null,
    { x: 683, y: 834, ink: '#00e2e7', core: '#00b7bf', mid: '#00c9cf' },
    { x: 304, y: 1025, ink: '#ff0061', core: '#e50650', mid: '#f40b59' },
  ]
  const left = [0, 211, 401, 591, 783, 992]
  const rowY = [170, 361, 553, 744, 936, 1128, 1318, 1509]
  // Each entry chooses an unmarked row of the same column. Keep the original light direction.
  const clean = [
    [2, 6, 5, 6, 0],
    [5, 6, 6, 5, 1],
    [2, 6, 5, 6, 2],
    [5, 6, 6, 5, 4],
    [2, 6, 5, 6, 5],
    [6, 6, 6, 6, 6],
  ]
  function filmBase() {
    // Continue the sheet right to the box edges, without extra grid lines or color grading.
    g.drawImage(wrap, 0, 155, 992, 20, 58, 452, 825, 26)
    g.drawImage(wrap, 0, 1507, 992, 33, 58, 1413, 825, 27)
    for (const c of cells) {
      const col = c.i % 5,
        row = Math.floor(c.i / 5)
      const sy = clean[row][col]
      const x0 = col === 0 ? 58 : Math.round(c.x - pitch / 2)
      const x1 = col === 4 ? 883 : Math.round(c.x + pitch / 2)
      const y0 = Math.round(c.y - pitch / 2),
        y1 = Math.round(c.y + pitch / 2)
      g.drawImage(
        wrap,
        left[col],
        rowY[sy],
        left[col + 1] - left[col],
        rowY[sy + 1] - rowY[sy],
        x0,
        y0,
        x1 - x0,
        y1 - y0,
      )
    }
  }
  function dent(c, type, frame) {
    const row = type * 3 + Math.floor(frame / 6)
    g.drawImage(
      domes,
      (frame % 6) * 240 + 0.65,
      row * 240 + 0.65,
      238.7,
      238.7,
      c.x - pitch / 2,
      c.y - pitch / 2,
      pitch,
      pitch,
    )
  }
  function filmCell(c, type, frame) {
    const { x, y } = c
    if (frame >= 12) {
      // Use both actual ruptured pockets from the first column, including the crumpled flange.
      const sy = c.i % 2 ? 361 : 171
      const d = pitch + 0.5
      g.drawImage(wrap, 19, sy, 191, 190, x - d / 2, y - d / 2, d, d)
      if (frame < 14)
        scope(() => {
          g.globalAlpha = (14 - frame) * 0.31
          dent(c, type, frame)
        })
      return
    }
    if (type === 0) {
      scope(() => {
        g.globalAlpha = min(1, frame / 6)
        dent(c, 0, frame)
      })
      return
    }
    const tint = tints[type]
    const r = pitch * 0.462
    scope(() => {
      glow(tint.ink + '60', 21)
      circle(x, y, r, tint.core)
      glow('transparent', 0)
      g.beginPath()
      g.arc(x, y, r, 0, tau)
      g.clip()
      // Keep the photographed highlights. Cover the printed example digit so memory
      // cues can be shown and hidden independently from each persistent colored pocket.
      g.drawImage(wrap, tint.x - 88, tint.y - 88, 176, 176, x - r, y - r, r * 2, r * 2)
      const center = g.createRadialGradient(x, y, 0, x, y, r)
      center.addColorStop(0, tint.core)
      center.addColorStop(0.54, tint.mid)
      center.addColorStop(0.72, tint.mid + '00')
      circle(x, y, r, center)
    })
    if (frame)
      scope(() => {
        g.globalAlpha = min(1, frame / 7)
        dent(c, type, frame)
      })
  }
  function profile(x, y, r, type, frame) {
    const row = type * 3 + Math.floor(frame / 6)
    const k = r / 112
    const rim = type && frame < 12 ? tints[type].ink : '#d0efff'
    oval(x, y + 9, r * 1.035, r * 0.37, '#080d29aa')
    scope(() => {
      glow(rim, 12)
      oval(x, y, r * 1.025, r * 0.35, '#315178', rim, 4)
    })
    g.drawImage(
      domes,
      (6 + (frame % 6)) * 240,
      row * 240,
      240,
      240,
      x - 120 * k,
      y - 155 * k,
      240 * k,
      240 * k,
    )
  }
  // Cache the film and the intact board. Redraw only moving membranes.
  const board = document.createElement('canvas')
  board.width = 941
  board.height = 1672
  const screen = g
  g = board.getContext('2d')
  g.drawImage(parcel, 0, 0, 941, 1672)
  const plate = new Path2D()
  plate.roundRect(58, 452, 825, 988, 23)
  scope(() => {
    g.clip(plate)
    filmBase()
  })
  g = screen
  g.lineJoin = g.lineCap = 'round'
  function burst(x, y, r, age) {
    if (age < 0 || age > 360) return
    const u = age / 360
    scope(() => {
      g.globalAlpha = (1 - u) ** 1.6
      circle(x, y, r * (0.45 + sqrt(u)), null, '#fffdeb', 8 * (1 - u))
      for (let i = 0; i < 15; i++) {
        const a = i * 2.4,
          d = r * (0.43 + sqrt(u) * (1 + (i % 4) * 0.21))
        const X = x + d * cos(a),
          Y = y + d * sin(a) + 44 * u * u
        if (i % 2) star(X, Y, (i % 3 ? 18 : 29) * (1 - u), i % 3 ? '#fffadd' : '#ffba27', a + u)
        else circle(X, Y, 6 * (1 - u), 'white')
      }
    })
  }
  function focus(c, type) {
    const ink = tints[type].ink
    scope(() => {
      glow(ink + '58', 18)
      circle(c.x, c.y, 79, null, '#ffffffee', 8)
      circle(c.x, c.y, 79, null, ink, 5)
      for (const dx of [-1, 1])
        for (const dy of [-1, 1]) {
          const p = new Path2D()
          p.moveTo(c.x + dx * 61, c.y + dy * 61)
          p.lineTo(c.x + dx * 74, c.y + dy * 74)
          path(p, null, ink, 9)
        }
    })
    scope(() => {
      g.shadowOffsetY = 7
      g.shadowOffsetX = 4
      glow('#130522d9', 10)
      g.font = 'italic 1000 80px "Arial Black","Segoe UI",system-ui,sans-serif'
      g.textBaseline = 'middle'
      g.textAlign = 'center'
      g.fillStyle = 'white'
      g.fillText(String(game.guide + 1), c.x - 2, c.y - 2)
    })
  }
  // Keep the same large viewing area throughout the demonstration and the player's turn.
  // The preview reads only the demonstrated cell or a cell already touched by the player.
  const panel = new Path2D()
  panel.roundRect(87, 117, 767, 289, 44)
  const windowBox = new Path2D()
  windowBox.roundRect(430, 124, 413, 266, 32)
  const panelBackground = gradient(117, 289, ['#fff6d8', '#ffedbc', '#ffe6ab'])
  const night = gradient(124, 266, ['#121938', '#273966', '#475b8c'])
  const mascot = new Path2D('M96 151 Q169 124 199 135 L239 164 L239 235 L211 256 L211 280 Q180 300 101 283 Z')
  function closeUp(type, frame, age) {
    scope(() => {
      path(windowBox, night, '#a85b22', 6)
      g.clip(windowBox)
      const light = g.createRadialGradient(636, 296, 10, 636, 296, 233)
      light.addColorStop(0, '#6faaff90')
      light.addColorStop(1, '#3873e000')
      g.fillStyle = light
      g.fillRect(428, 119, 418, 277)
      profile(636, 304, 180, type, frame)
      if (age >= 0 && age < 360) {
        g.translate(636, 283)
        g.scale(1, 0.62)
        burst(0, 0, 145, age)
      }
    })
  }
  function steps(mode, guide, next) {
    const show = mode === 'guide'
    path('M127 345 H393', null, '#d4994c', 8)
    seq.forEach((_, i) => {
      const x = 127 + i * 66,
        v = types[i]
      const on = show && i === guide
      const visible = mode === 'ready' || (show && i <= guide) || i < next
      const r = on ? 31 : 26
      const fill = !visible
        ? ['#fffdf6', '#ffe8b2', '#ffd28a']
        : v === 1
          ? ['#72ffff', '#00cbd1', '#0099a6']
          : ['#ff90b1', '#ff1464', '#cd004a']
      circle(x, 345, r, gradient(345 - r, 2 * r, fill), visible ? colors[v] : '#ce8f44', 3)
      if (i < next) path('M' + (x - 13) + ' 344 l10 10 18 -20', null, '#fffdf0', 6)
      else if (mode === 'ready') oval(x - 9, 333, 6, 4, '#ffffffdd')
      else text(String(i + 1), x, 343, 34, visible ? 'white' : '#935822')
      if (on) circle(x, 345, r + 3, null, '#f69a14', 4)
    })
  }
  function monitor(t, frames) {
    const { mode, guide, next, cfg } = game
    const ready = mode === 'ready',
      show = mode === 'guide',
      done = mode === 'won',
      wrong = mode === 'wrong'
    const free = game.freePreview(t)
    const index = show ? guide : next - 1
    const current = seq[index]?.cell
    const age = free ? t - game.popAt[free.cell] : next > 0 ? t - game.popAt[current] : -Infinity
    const recent = !free && next > 0 && age < cfg.showPopMs
    const finished = done || (mode === 'clear' && !recent && !free)
    const showContact = next > 0 && !wrong && age < cfg.profileHoldMs
    const type = free ? 0 : ready ? 1 : (show && guide >= 0) || showContact ? types[index] : 0
    const frame = free ? frames[free.cell] : type && !ready ? frames[current] : 0
    let labels
    if (free && !show && age < cfg.showPopMs) labels = frame >= 12 ? ['Bụp!', 'Ô bạc'] : ['Bóp', 'tự do']
    else if (ready) labels = ['Bụp', 'Bụp!']
    else if (show) labels = guide < 0 ? ['Nhìn kỹ', 'nhé!'] : ['Ghi nhớ', 'Ô ' + (guide + 1)]
    else if (wrong) labels = ['Sai ô!', 'Xem lại']
    else if (done) labels = ['Bạn', 'thắng!']
    else if (mode === 'clear' && !recent) labels = ['Vuốt lên', 'mở quà']
    else if (recent) labels = [frame >= 12 ? 'Bụp!' : 'Đúng!', next + ' / 5']
    else labels = ['Chạm', 'ô thứ ' + (next + 1)]
    scope(() => {
      g.clip(panel)
      g.fillStyle = panelBackground
      g.fillRect(85, 115, 774, 295)
      // Reuse the mascot on the original parcel at a smaller scale.
      scope(() => {
        g.clip(mascot)
        g.drawImage(parcel, 97, 129, 254, 273, 96, 136, 142, 153)
      })
      text(labels[0], 332, 181, ready ? 57 : 42, wrong ? red : brown, 166)
      text(
        labels[1],
        332,
        246,
        ready ? 60 : 48,
        wrong ? brown : type === 1 ? '#007589' : type === 2 ? '#c70e46' : '#9c4511',
        167,
      )
      steps(mode, guide, next)
      if (!finished) closeUp(type, frame, age)
      else {
        path(windowBox, night, '#a85b22', 6)
        if (done) {
          text('Quà của bạn!', 636, 203, 47, '#fff5d2', 371)
          for (let i = -1; i <= 1; i++)
            star(636 + i * 88, 304 + abs(i) * 10, 42 + 5 * sin(t * 0.006 + i), '#ffca3a')
        } else {
          text('Từ mép dưới hộp', 636, 318, 40, '#fff5d2', 376)
          for (let i = 0; i < 3; i++) {
            const y = 261 - i * 33 - 10 * sin(t * 0.007)
            path('M580 ' + y + ' l56 -28 56 28', null, i === 2 ? '#ffca3a' : '#fff6dd', 13)
          }
        }
      }
    })
  }
  function rollUp() {
    const p = game.scroll,
      y = game.edge,
      r = 31 + 61 * sqrt(p)
    scope(() => {
      g.translate(469, y)
      const w = 405 - 10 * p
      let body = new Path2D()
      body.roundRect(-w, -r, 2 * w, 2 * r, Math.min(r, 23))
      glow('#491609ab', 18)
      path(
        body,
        gradient(-r, r * 2, ['#727184', '#d2d6e3', '#fffbf2', '#d3d9e4', '#b2bacb', '#75788a']),
        '#fff3db',
        3,
      )
      glow('transparent', 0)
      scope(() => {
        g.clip(body)
        let phi = (2200 * p) / (31 + r)
        for (let j = 0; j < 15; j++) {
          let q = phi + (j * tau) / 15
          if (cos(q) <= 0) continue
          let Y = -r * sin(q),
            h = r * 0.161 * cos(q)
          for (let k = 0; k < 13; k++) {
            let x = -411 + k * 68 + (j % 2) * 29
            oval(x, Y, 31, h, '#4c65832c', '#f7faff88', 2)
            path('M' + (x - 26) + ' ' + Y + ' q15 ' + -1.77 * h + ' 38 ' + -h * 0.72, null, '#ffffffaa', 2)
          }
        }
        for (let j = 0; j < 38; j++) {
          let a = j * 0.52 + phi,
            X = -400 + ((j * 151) % 830)
          path(
            'M' + X + ' ' + -r + ' q' + sin(a) * 31 + ' ' + 0.72 * r + ' ' + cos(a) * 19 + ' ' + 2 * r,
            null,
            j % 3 ? '#eaf5ff55' : '#4f64813d',
            2,
          )
        }
        g.fillStyle = gradient(-r, 2 * r, ['#041c4526', '#ffffff55', '#ffffff88', '#ffffff11', '#28426030'])
        g.fillRect(-w, -r, 2 * w, 2 * r)
      })
      for (let d of [-1, 1]) {
        for (let i = 0; i < 5; i++)
          oval(d * (w - 6), 0, 19 - 3 * i, r * (1 - i * 0.18), i % 2 ? '#9aacbf' : '#dfe9eb', '#647892', 2)
      }
    })
  }

  function confetti(t) {
    const age = (t - game.wonAt) / 1000
    if (age > 3.5) return
    for (let j = 0; j < 116; j++) {
      const u = age - (j % 13) * 0.025
      if (u < 0) continue
      const x = 470 + (j % 2 ? 1 : -1) * (274 + sin(j * 193) * 224) * u + sin(j * 4 + u * 6) * 45
      const y = 1050 - (760 + 480 * sin(j * 6.21)) * u + 570 * u * u
      scope(() => {
        g.translate(x, y)
        g.rotate(j + u * 6)
        g.fillStyle = ['#ff6545', '#ffe273', '#00c4ff', '#fffbd2', '#ff8ab3'][j % 5]
        g.fillRect(-6, -12, 13, 23 * cos(j + u * 11))
      })
    }
  }
  // The printed rings cross onto adjacent silver cells. Preserve those narrow
  // parts of the cover when drawing the free-squeeze animation underneath.
  const rings = new Path2D()
  for (const [x, y, rx, ry] of [
    [488.5, 456, 164, 165],
    [683, 834, 128, 133],
    [304, 1025, 97, 98],
  ]) {
    for (const pad of [-6, 6]) {
      rings.moveTo(x + rx + pad, y)
      rings.ellipse(x, y, rx + pad, ry + pad, 0, 0, tau)
    }
  }
  return function render(t) {
    const frames = cells.map((c) => game.frame(c.i, t))
    const { mode, guide, scroll, edge } = game
    g.drawImage(board, 0, 0)
    if (mode === 'ready')
      scope(() => {
        // The cover shows the sample's three colored pockets. Skip one unmarked row to fit 5 × 6.
        g.clip(plate)
        g.drawImage(wrap, 0, 155, 992, 972, 58, 452, 825, 805)
        g.drawImage(wrap, 0, 1318, 992, 221, 58, 1257, 825, 183)
      })
    if (scroll > 0) {
      bar(52, 447, 837, 998, 12, '#9c582b', '#81401f', 6)
      g.drawImage(duck, 58, 452, 825, 988)
      bar(58, 452, 825, 988, 10, gradient(452, 988, ['#6c250d72', '#884b0600', '#6e320900', '#4c290330']))
      if (edge > 445) g.drawImage(board, 0, 445, 941, edge - 445, 0, 445, 941, edge - 445)
    }
    scope(() => {
      if (mode === 'ready') {
        if (!game.free.size) return
        for (const i of game.free.keys()) filmCell(cells[i], 0, frames[i])
        g.translate(58, 452)
        g.scale(825 / 992, 805 / 972)
        g.translate(0, -155)
        g.clip(rings, 'evenodd')
        g.drawImage(wrap, 0, 0)
        return
      }
      g.beginPath()
      g.rect(0, 440, 941, max(0, edge - 440))
      g.clip()
      for (const c of cells) {
        const i = seq.findIndex((s) => s.cell === c.i)
        const visible = i >= 0 && (mode !== 'guide' || i <= guide)
        if ((visible || frames[c.i]) && edge > c.y - 83) filmCell(c, visible ? types[i] : 0, frames[c.i])
      }
    })
    if (mode === 'guide' && guide >= 0) {
      const c = cells[seq[guide].cell]
      focus(c, types[guide])
    }
    if (mode === 'wrong') {
      const c = cells[game.wrong.cell]
      circle(c.x, c.y, 73, '#7819097a', '#ff4b34', 9)
      text('×', c.x, c.y - 5, 98, '#fff')
    }
    if (mode === 'clear') {
      rollUp()
      if (!game.drag && game.destination < 1) {
        for (let i = 0; i < 3; i++)
          scope(() => {
            const y = edge - 95 - i * 39 - 20 * sin(t * 0.007)
            g.globalAlpha = 0.7 + 0.29 * sin(t * 0.006 + i)
            glow('#723400', 11)
            path('M416 ' + y + ' l54 -28 54 28', null, '#fff8dc', 16)
          })
      }
    }
    for (const c of cells) burst(c.x, c.y, 77, t - game.popAt[c.i])
    monitor(t, frames)
    if (mode === 'won') confetti(t)
    for (const x of [121, 237, 338, 452, 578, 659, 820]) {
      const y = 35 + 20 * cos(x * 0.017),
        light = g.createRadialGradient(x, y, 0, x, y, 48)
      light.addColorStop(0, '#ffce5b4c')
      light.addColorStop(1, '#ffca4c00')
      g.globalAlpha = 0.55 + 0.4 * sin(t * 0.003 + x)
      g.fillStyle = light
      g.fillRect(x - 48, y - 48, 96, 96)
    }
    g.globalAlpha = 1
  }
}
