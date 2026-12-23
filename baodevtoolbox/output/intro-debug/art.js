const { sin, cos, PI, min, max, sqrt, pow, abs, exp, round, floor } = Math,
  TAU = PI * 2
const S = 1.5,
  master = document.querySelector('#view')
let g = master.getContext('2d'),
  t = 0,
  seed = 10
function createCanvas(w, h) {
  return Object.assign(document.createElement('canvas'), { width: w, height: h })
}
const rand = () => (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296
const sat = (x) => max(0, min(1, x)),
  mix = (a, b, x) => a + (b - a) * x,
  smooth = (x) => sat(x) ** 2 * (3 - 2 * sat(x)),
  go = (a, b) => smooth((t - a) / (b - a)),
  out = (x) => 1 - (1 - sat(x)) ** 3
const ink = '#603525',
  cream = '#fff2c7',
  orange = '#ec7443',
  blue = '#31899b',
  gold = '#ffca49',
  chalk = '#fff9df'
const comic = 'Comic Sans MS',
  pen = 'Segoe Print'
function save(fn) {
  g.save()
  fn()
  g.restore()
}
function at(x, y, a, s, fn) {
  if (s < 0.0001) return
  save(() => {
    g.translate(x, y)
    g.rotate(a)
    g.scale(s, s)
    fn()
  })
}
function alpha(v, fn) {
  if (v > 0.001)
    save(() => {
      g.globalAlpha *= sat(v)
      fn()
    })
}
function shadow(c, r, y = 0, x = 0) {
  g.shadowColor = c
  g.shadowBlur = r * S
  g.shadowOffsetY = y * S
  g.shadowOffsetX = x * S
}
function paint(p, c, b, w = 2) {
  if (typeof p == 'string') p = new Path2D(p)
  if (c) {
    g.fillStyle = c
    g.fill(p)
  }
  if (b) {
    g.strokeStyle = b
    g.lineWidth = w
    g.stroke(p)
  }
}
function rect(x, y, w, h, c, b, l = 2, r = 0) {
  let p = new Path2D()
  p.roundRect(x, y, w, h, r)
  paint(p, c, b, l)
}
function oval(x, y, rx, ry, c, b, w, a = 0) {
  let p = new Path2D()
  p.ellipse(x, y, rx, ry, a, 0, TAU)
  paint(p, c, b, w)
}
function dot(x, y, r, c, b, w) {
  oval(x, y, r, r, c, b, w)
}
function line(x, y, u, v, c, w = 2) {
  g.beginPath()
  g.moveTo(x, y)
  g.lineTo(u, v)
  g.strokeStyle = c
  g.lineWidth = w
  g.stroke()
}
function grad(z, colors) {
  colors.forEach((c, i) => z.addColorStop(i / (colors.length - 1), c))
  return z
}
function lin(x, y, u, v, ...cs) {
  return grad(g.createLinearGradient(x, y, u, v), cs)
}
function rad(x, y, r, ...cs) {
  return grad(g.createRadialGradient(x, y, 0, x, y, r), cs)
}
function text(msg, x, y, size, c, f = comic, stroke, w = 2) {
  g.font = 'bold ' + size + 'px "' + f + '","Segoe UI"'
  g.textAlign = 'center'
  g.textBaseline = 'middle'
  if (stroke) {
    g.lineWidth = w
    g.strokeStyle = stroke
    g.strokeText(msg, x, y)
  }
  g.fillStyle = c
  g.fillText(msg, x, y)
}
function still(w, h, fn, q = S) {
  let temp = createCanvas(round(w * q), round(h * q)),
    prev = g
  g = temp.getContext('2d')
  g.scale(q, q)
  g.lineJoin = g.lineCap = 'round'
  fn()
  g = prev
  return temp
}
function pic(img, x = 0, y = 0, w = img.width / S, h = img.height / S) {
  g.drawImage(img, x, y, w, h)
}
function sparkle(x, y, r, c = chalk, a = 0) {
  at(x, y, a, r, () => paint('M0 -1 Q.09 -.09 .8 0 Q.09 .09 0 1 Q-.09 .09 -.8 0 Q-.09 -.09 0 -1', c))
}
function star(x, y, r, a = 0, b = ink) {
  at(x, y, a, r / 32, () => {
    const p =
      'M-5 -27 Q0 -37 5 -27 L12 -13 L27 -11 Q38 -10 30 -2 L18 9 L21 24 Q23 34 14 29 L0 21 L-15 29 Q-23 33 -21 23 L-18 9 L-30 -2 Q-38 -10 -27 -11 L-12 -13Z'
    paint(p, lin(0, -28, 0, 30, '#fff5a2', gold, '#f49437'), b, 3)
    paint('M-24 -6 L-9 -9 L-2 -23', null, cream, 4)
  })
}
function halo(x, y, r, c = '#ffcc65', v = 0.5) {
  alpha(v, () => {
    g.globalCompositeOperation = 'screen'
    dot(x, y, r, rad(x, y, r, c, c + '00'))
  })
}
function cord(path, width = 10) {
  paint(path, null, '#5f301a', width + 3)
  paint(path, null, '#bf702f', width + 1)
  paint(path, null, '#ffcd70', width - 4)
  save(() => {
    g.setLineDash([2.2, 9])
    paint(path, null, '#915127b0', width - 1)
  })
}
function knot() {
  let p = go(11.57, 12.23),
    e = go(12.17, 12.84)
  for (let k of [-1, 1])
    save(() => {
      g.scale(k, 1)
      let x = e * 385,
        y = 300 * e
      if (e < 1) {
        alpha(1 - go(12.68, 12.83), () => {
          cord(
            'M' +
              x +
              ' ' +
              k * 300 +
              ' Q' +
              x * 0.35 +
              ' ' +
              k * 100 +
              ' ' +
              x +
              ' ' +
              y +
              ' Q' +
              (195 + e * 130) +
              ' ' +
              (6 + e * 165) +
              ' ' +
              (250 + e * 170) +
              ' ' +
              y,
          )
          if (p < 0.98)
            at(0, 0, -0.17, 1 - p, () => {
              cord('M2 -4 C52 -90 157 -117 136 -51 C117 3 58 6 0 0', 18)
            })
          let tip = 129 + p * 137 + e * 200
          cord(
            'M' +
              x +
              ' ' +
              y +
              ' Q' +
              (70 + p * 65 + x) +
              ' ' +
              (70 + y) +
              ' ' +
              tip +
              ' ' +
              (135 + p * 64 + e * 220),
            14,
          )
        })
      }
    })
  alpha(1 - p, () => {
    oval(0, 0, 26, 22, '#c37a33', ink, 4)
    line(-13, -15, -2, 17, cream, 6)
    line(-2, -18, 9, 16, cream, 6)
  })
}
function ripple(x, y, s, k) {
  at(x, y, 0, s, () => {
    oval(0, 10, 388, 119, rad(0, 0, 386, '#093b47bb', '#15463d80', '#19545400'))
    for (let j = 0; j < 5; j++) {
      let h = (t * 0.68 + j * 0.2 + k) % 1
      alpha(0.94 * (1 - h), () => {
        let p = new Path2D()
        p.ellipse(0, 0, 262 + h * 243, 65 + h * 84, 0, 0, TAU)
        g.setLineDash([93 + j * 4, 21, 139, 7, 309, 13])
        g.lineDashOffset = -t * 67
        paint(p, null, j % 2 ? '#fff1a2' : '#ffce78', 5 - j * 0.56)
      })
    }
    for (let j = 0; j < 10; j++) {
      let a = j * 38 + t * 0.88
      sparkle(cos(a) * 376, sin(a) * 102, 10 * (1 + sin(t * 4 + j)), cream)
    }
  })
}
