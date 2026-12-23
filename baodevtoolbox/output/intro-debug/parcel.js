// Parcel faces use the supplied closed-box art as a texture atlas. Project
// each face from its four painted corners, then rotate both pairs of flaps.
const lid = [
  [300, 379],
  [478, 458],
  [270, 559],
  [86, 470],
]
const leftFace = [lid[3], lid[2], [270, 752], [92, 655]]
const rightFace = [lid[2], lid[1], [476, 648], [270, 752]]
function polygon(points) {
  const p = new Path2D()
  for (let v of points) p.lineTo(...v)
  p.closePath()
  return p
}
function triangle(img, src, dst) {
  const [[ax, ay], [bx, by], [cx, cy]] = src
  const [[A, B], [C, D], [E, F]] = dst
  const det = (bx - ax) * (cy - ay) - (cx - ax) * (by - ay)
  const u = ((C - A) * (cy - ay) - (E - A) * (by - ay)) / det
  const v = ((D - B) * (cy - ay) - (F - B) * (by - ay)) / det
  const w = ((E - A) * (bx - ax) - (C - A) * (cx - ax)) / det
  const z = ((F - B) * (bx - ax) - (D - B) * (cx - ax)) / det
  save(() => {
    g.clip(polygon(dst))
    g.transform(u, v, w, z, A - u * ax - w * ay, B - v * ax - z * ay)
    pic(img, 0, 0, 566, 1006)
  })
}
function face(img, source, points) {
  const p = polygon(points)
  paint(p, '#edbb7d')
  for (let indexes of [
    [0, 1, 2],
    [0, 2, 3],
  ])
    triangle(
      img,
      indexes.map((i) => source[i]),
      indexes.map((i) => points[i]),
    )
  paint(p, null, '#723e21', 2.2)
}
function smallBox(x, y, s, angle) {
  save(() => {
    ripple(x, y - 21 * s, s * 0.64, 0)
    at(x, y, angle, s, () => {
      g.translate(-275, -750)
      g.clip(polygon([lid[0], lid[1], rightFace[2], rightFace[3], leftFace[3], lid[3]]))
      pic(closedRef, 0, 0, 566, 1006)
    })
  })
}
const mixPt = (a, b, h) => a.map((v, i) => mix(v, b[i], h))
const boardCorners = [
  [90, 362],
  [476, 362],
  [476, 786],
  [90, 786],
]
function rotateParcel(q) {
  // The projected up vector collapses as the camera approaches overhead.
  const yaw = 0.818 * (1 - q),
    tilt = 0.455 + 0.545 * q,
    drop = 195 * Math.cos(q * PI * 0.5)
  function rotate(x, y) {
    return [283 + x * cos(yaw) - y * sin(yaw), 574 + tilt * (x * sin(yaw) + y * cos(yaw)) - drop * 0.5]
  }
  const top = [
    [-193, -212],
    [193, -212],
    [193, 212],
    [-193, 212],
  ].map(([x, y], i) => {
    const origin = [lid[i][0], lid[i][1] + 10]
    return mixPt(origin, rotate(x, y), smooth(q * 3))
  })
  const bottom = (i) => [top[i][0] + (i === 3 ? 6 : i === 1 ? -2 : 0) * (1 - q), top[i][1] + drop]
  if (q < 0.999) {
    face(closedRef, leftFace, [top[3], top[2], bottom(2), bottom(3)])
    face(closedRef, rightFace, [top[2], top[1], bottom(1), bottom(2)])
  }
  face(closedRef, lid, top)
  // Project the same twine onto the moving lid and the two visible sides.
  const [a, b, c, d] = top,
    mid1 = mixPt(b, c, 0.5),
    mid2 = mixPt(d, c, 0.5)
  if (q < 0.99) {
    for (const [j, h] of [
      [mid1, 1],
      [mid2, 3],
    ]) {
      const [x, y] = mixPt(bottom(h), bottom(2), 0.5)
      cord('M' + j[0] + ' ' + j[1] + ' L' + x + ' ' + y, 7)
    }
  }
  save(() => {
    const mx = (a[0] + b[0] + c[0] + d[0]) / 4,
      my = (a[1] + b[1] + c[1] + d[1]) / 4
    g.transform(
      (mid1[0] - mx) / 250,
      (mid1[1] - my) / 250,
      (mid2[0] - mx) / 300,
      (mid2[1] - my) / 300,
      mx,
      my,
    )
    knot()
  })
}
const openTop = new Path2D('M79 268 Q284 262 488 268 L484 317 L476 363 L91 363 L81 309 Z')
const openSides = [
  new Path2D('M90 364 L22 341 L21 807 L90 786Z'),
  new Path2D('M476 363 L544 341 L545 808 L476 786Z'),
  openTop,
  new Path2D('M90 785 L476 785 L505 844 L63 846 L63 837 Z'),
]
function flap(i, amount) {
  const vertical = i < 2
  const faceAxis = vertical ? 193 : 212
  const angle = PI * amount
  const inward = cos(angle) > 0
  const hinge = vertical ? (i === 0 ? 90 : 476) : i === 2 ? 362 : 786
  const sign = i % 2 ? -1 : 1
  const k = cos(angle)
  if (abs(k) < 0.002) return
  save(() => {
    if (vertical) {
      g.translate(hinge, 0)
      g.scale(k, 1)
      g.translate(-hinge, 0)
    } else {
      g.translate(0, hinge)
      g.scale(1, k)
      g.translate(0, -hinge)
    }
    if (inward) {
      if (vertical)
        rect(
          i === 0 ? 90 : 282,
          362,
          194,
          424,
          lin(90, 0, 476, 0, '#b26a35', '#edb974', '#af632d'),
          ink,
          2,
        )
      else {
        const top = boardCorners.map(([x, y]) => [x, y])
        save(() => {
          const clip = new Path2D()
          clip.rect(88, i === 2 ? 360 : 574, 390, 215)
          g.clip(clip)
          face(closedRef, lid, top)
        })
        line(91, 574, 475, 574, '#754020', 2)
      }
      const size = sign * faceAxis
      const shade = 'rgba(85,39,7,' + 0.22 * sin(angle) + ')'
      if (vertical) rect(min(hinge, hinge + size), 362, abs(size), 424, shade)
      else rect(90, min(hinge, hinge + size), 386, abs(size), shade)
    } else {
      if (vertical) {
        g.translate(hinge, 0)
        g.scale(-1, 1)
        g.translate(-hinge, 0)
      } else {
        g.translate(0, hinge)
        g.scale(1, -1)
        g.translate(0, -hinge)
      }
      g.clip(openSides[i])
      pic(openRef, 0, 0, 566, 1006)
    }
  })
}
function openParcel() {
  const reveal = go(13.95, 14.96)
  save(() => {
    g.beginPath()
    g.rect(89, 361, 388, 426)
    g.clip()
    pic(openRef, 0, 0, 566, 1006)
    alpha(0.69 * (1 - go(13.47, 14.21)), () => rect(89, 361, 388, 426, '#412213'))
  })
  for (let i of [0, 1, 2, 3]) {
    const start = [13.39, 13.47, 13, 13.1][i]
    flap(i, go(start, start + 0.65))
  }
  if (t < 12.84)
    save(() => {
      g.translate(283, 574)
      g.scale(386 / 500, 424 / 600)
      knot()
    })
  // Bring in the exact game framing as the flaps settle.
  alpha(reveal, () => pic(openRef, 0, 0, 566, 1006))
  for (let [key, when] of popped) {
    const x = 150 + 66.4 * (key % 5),
      y = 423 + 61.5 * floor(key / 5)
    const h = sat((performance.now() - when) / 330)
    dot(x, y, 28, rad(x, y, 29, '#9c7859', '#bea08a', '#ebeadb'), '#f5f6e5', 1.5)
    for (let i = 0; i < 11; i++)
      at(x, y, (i * TAU) / 11, 1, () =>
        paint('M-7 -26 L-1 ' + (-10 - 7 * cos(i * 47)) + ' L8 -26Z', '#eee9dd99', '#fff3dfac', 1),
      )
    alpha(1 - h, () => dot(x, y, 27 + 18 * h, null, cream, 2))
  }
  if (muted) line(74, 929, 119, 976, ink, 5)
}
function dream() {
  const near = go(9.75, 11.56)
  const flow = go(6.24, 10.63)
  alpha(1 - near, () => {
    for (let i = 0; i < 3; i++) {
      const u = sat((t - 6.25) / 6)
      smallBox(
        [453 - 134 * u, 234 + 153 * u, 405 - 60 * u][i],
        [226 + 28 * u, 317 + 37 * u, 421 + 84 * u][i],
        [0.081, 0.144, 0.208][i] * (1 + 0.25 * u),
        0.028 * sin(t * 1.5 + i),
      )
    }
    for (let i = 0; i < 22; i++) {
      const a = i * 7.39 + t * 0.42
      alpha(0.37 * (1 + sin(a * 5)), () =>
        oval(344 + 294 * cos(a), 651 + i * 26 + sin(a) * 9, 9 + 6 * sin(a), 0.91, cream),
      )
    }
  })
  const scale = mix(0.248 + 0.698 * flow, 720 / 566, near)
  const x = 360 + sin(flow * TAU) * 81 * (1 - near)
  const y =
    mix(584 + 466 * flow - 186 * scale, (574 * 1280) / 1006, near) + sin(t * 2.3) * 5 * (1 - near)
  alpha(1 - near, () => ripple(x, y + 165 * scale, scale * 0.64, 0))
  alpha(0.59 * near * (1 - go(13.95, 14.96)), () => rect(0, 0, 720, 1280, '#002637'))
  at(x, y, 0.02 * cos(2.3 * t) * (1 - near), scale, () => {
    g.translate(-283, -574)
    if (t < 11.56) rotateParcel(near)
    else openParcel()
  })
}
