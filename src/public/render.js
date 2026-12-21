import { cells } from './game.js'

const tau = 2 * Math.PI,
  brown = '#522609',
  blue = '#0665ba',
  red = '#cd261c'
const colors = [brown, blue, red]
const { sin, cos, sqrt, abs, min, max } = Math

export function createRenderer(canvas, game, { parcel, duck, domes }) {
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
  function dome(x, y, r, type, frame, side = false) {
    const row = (type + (side ? 2 : 0)) * 3 + Math.floor(frame / 6)
    const k = r / 112
    if (side) {
      oval(x, y + 9, r * 1.04, r * 0.37, '#68350950')
      oval(x, y, r * 1.04, r * 0.35, '#fff5d1', '#bf8a46', 3)
    } else oval(x, y + 4, r + 1, r * 0.96, '#56392065', '#ffffffd4', 3)
    g.drawImage(
      domes,
      (frame % 6) * 240,
      row * 240,
      240,
      240,
      x - 120 * k,
      y - (side ? 155 : 120) * k,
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
  scope(() => {
    const plate = new Path2D()
    plate.roundRect(78.8, 475.8, 782.75, 939.3, 25)
    g.clip(plate)
    for (let j = 0; j < 7; j++)
      for (let i = 0; i < 6; i++) {
        g.drawImage(parcel, 234.2, 1102.2, 155.7, 155.7, 78.8 + 156.55 * i, 475.8 + 156.55 * j, 157.2, 157.2)
      }
  })
  for (const c of cells) dome(c.x, c.y, 76.3, 0, 0)
  bar(58, 451, 825, 991, 25, null, '#fff4e3bb', 5)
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
  function focus(c, t) {
    const pulse = sin(t * 0.012)
    scope(() => {
      glow('#ffad17', 18)
      circle(c.x, c.y, 78, null, '#fffdea', 7)
      circle(c.x, c.y, 84 + 2 * pulse, null, '#ffbd1e', 6)
      for (let i = -1; i <= 1; i++) {
        const a = -Math.PI / 2 + i * 0.38,
          len = 19 + 5 * pulse
        path(
          'M' + (c.x + 91 * cos(a)) + ' ' + (c.y + 91 * sin(a)) + ' l' + len * cos(a) + ' ' + len * sin(a),
          null,
          '#fff4ad',
          10,
        )
      }
    })
  }
  function monitor(t, frames) {
    const { mode, next, guide, cfg } = game
    const show = mode === 'guide',
      ready = mode === 'ready',
      done = mode === 'won'
    const previous = seq[next - 1]?.cell
    const recent = next > 0 && t - game.popAt[previous] < cfg.showPopMs
    const active = show ? guide : next - 1
    const now = seq[active]
    bar(350, 115, 501, 274, 26, gradient(115, 274, ['#ffefc1', '#ffedbd', '#fff1d5']))
    if (ready || (show && guide < 0)) {
      text(ready ? 'Bụp Bụp!' : 'Nhìn kỹ nhé!', 599, 192, ready ? 83 : 59)
      text(ready ? 'Thử tài trí nhớ' : 'Nhớ thứ tự 5 ô', 599, 264, 42, '#9c4610')
    } else if (mode === 'wrong') {
      text('Chưa đúng!', 599, 192, 60, red)
      text('Cùng xem lại nhé', 599, 260, 42, brown)
    } else if ((mode === 'clear' || done) && !recent) {
      text(done ? 'Quà của bạn!' : game.scroll ? 'Cuộn lên nào!' : 'Vuốt lên!', 599, 188, 56)
      if (done) {
        for (let i = -1; i <= 1; i++)
          star(599 + i * 76, 259 + abs(i) * 10, 35 + 5 * sin(t * 0.006 + i), '#ffa20b')
      } else text('Từ mép dưới hộp', 599, 259, 38, '#924317')
    } else if (!show && !recent) {
      text(next ? 'Đúng rồi!' : 'Đến lượt bạn!', 599, 190, 58)
      text('Chạm ô thứ ' + (next + 1), 599, 258, 44, '#954112')
    } else {
      const v = types[active]
      const popped = frames[now.cell] >= 12
      text(show ? 'Ghi nhớ' : popped ? 'Bụp!' : 'Đúng!', 467, 187, 47, colors[v], 218)
      text(show ? 'Ô thứ ' + (guide + 1) : next + ' / 5', 467, 248, 38, brown, 205)
      scope(() => {
        const box = new Path2D()
        box.roundRect(581, 125, 252, 170, 22)
        path(box, gradient(125, 170, ['#efb967', '#fff6d5']), '#bf772b', 4)
        g.clip(box)
        dome(707, 243, 105, v, frames[now.cell], true)
        burst(707, 225, 77, t - game.popAt[now.cell])
      })
    }
    path('M405 346 L788 346', null, '#dfaa60', 10)
    seq.forEach((_, i) => {
      const x = [405, 500, 595, 690, 785][i],
        v = types[i]
      const on = show && i === guide
      const visible = ready || (show && i <= guide) || i < next
      const r = on ? 35 + 2 * sin(t * 0.012) : 30
      const fill = !visible
        ? ['#fffdf6', '#ffe8b2', '#ffd28a']
        : v === 1
          ? ['#57e1ff', '#1090ff', '#0164c9']
          : ['#ff9687', '#ff3734', '#cf161d']
      circle(x, 346, r, gradient(346 - r, 2 * r, fill), visible ? colors[v] : '#ce8f44', 3)
      if (i < next) path('M' + (x - 15) + ' 344 l11 12 20 -22', null, '#fffdf0', 7)
      else if (ready) oval(x - 10, 331, 7, 5, '#ffffffdd')
      else text(String(i + 1), x, 343, 37, visible ? '#ffffff' : '#935822')
      if (on) path('M' + x + ' 306 l-12 -16 h24 Z', '#ffbf24', '#923c0a', 3)
    })
    if (show && now && t - game.shownAt < 330) {
      for (let j = 0; j < 3; j++) {
        const a = -1.38 + j * 0.45,
          m = 32 + 8 * sin(t * 0.037)
        path(
          'M' + (284 + 33 * cos(a)) + ' ' + (239 + 33 * sin(a)) + ' l' + m * cos(a) + ' ' + m * sin(a),
          null,
          '#ff9412',
          9,
        )
      }
    }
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
        gradient(-r, r * 2, ['#596678', '#cedde9', '#faf8ec', '#abc0d6', '#7790ac', '#576277']),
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
  return function render(t) {
    const frames = cells.map((c) => game.frame(c.i, t))
    const { mode, guide, scroll, edge } = game
    g.drawImage(board, 0, 0)
    if (scroll > 0) {
      bar(52, 447, 837, 998, 12, '#9c582b', '#81401f', 6)
      g.drawImage(duck, 58, 452, 825, 988)
      bar(58, 452, 825, 988, 10, gradient(452, 988, ['#6c250d72', '#884b0600', '#6e320900', '#4c290330']))
      if (edge > 445) g.drawImage(board, 0, 445, 941, edge - 445, 0, 445, 941, edge - 445)
    }
    scope(() => {
      g.beginPath()
      g.rect(0, 440, 941, max(0, edge - 440))
      g.clip()
      for (const c of cells) {
        const i = seq.findIndex((s) => s.cell === c.i)
        const visible = i >= 0 && (mode !== 'guide' || i <= guide)
        if ((visible || frames[c.i]) && edge > c.y - 83)
          dome(c.x, c.y, 76.3, visible ? types[i] : 0, frames[c.i])
      }
    })
    if (mode === 'guide' && guide >= 0) {
      const c = cells[seq[guide].cell]
      focus(c, t)
      text(String(guide + 1), c.x, c.y, 70, '#fff')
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
