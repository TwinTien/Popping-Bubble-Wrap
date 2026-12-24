import { parcelScale } from './cascade.js'
import { drawPocketProfile } from './pockets.js'
import { drawToy } from './toys.js'
// The animated stream and phone continue on the gameplay canvas.
export function createIntroArt(master, board, images, cfg, firstFeed) {
  let [desk, nod, sleeping, menu, mist, parcelArt, childhoodDuck] = images
  let idle = 0, muted = false
  const { sin, cos, PI, min, max, abs, exp, round, floor } = Math,
    TAU = PI * 2
  const S = 1.5
  let g = master.getContext('2d'),
    t = 0
  function createCanvas(w, h) {
    return Object.assign(document.createElement('canvas'), { width: w, height: h })
  }
  const sat = (x) => max(0, min(1, x)),
    mix = (a, b, x) => a + (b - a) * x,
    smooth = (x) => sat(x) ** 2 * (3 - 2 * sat(x)),
    go = (a, b) => smooth((t - a) / (b - a))
  const ink = '#603525',
    cream = '#fff2c7'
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
  function halo(x, y, r, c = '#ffcc65', v = 0.5) {
    alpha(v, () => {
      g.globalCompositeOperation = 'screen'
      dot(x, y, r, rad(x, y, r, c, c + '00'))
    })
  }
  // Catch the same sticker in the desk light and again as the parcel arrives.
  function stickerLight(x, y, level) {
    alpha(level, () => {
      halo(x, y, 110, '#ffad37', 0.35)
      halo(x, y, 41, '#ffce58', 0.76)
      halo(x - 6, y - 8, 16, '#fff7bb', 0.9)
      oval(x - 6, y - 8, 4, 2, '#fffbe7', null, 0, -0.4)
    })
  }
  // Draw the English shipping label in parcel space before projecting each face.
  function label(x, y, width, height, slope, dark) {
    save(() => {
      g.transform(1, slope, 0, 1, x, y)
      rect(0, 0, width, height, dark ? '#cfaf8d' : '#ffedca', '#4b291b', 1.7, 4)
      g.fillStyle = '#301909'
      g.textAlign = 'center'
      g.textBaseline = 'middle'
      g.font = '900 21px "Segoe UI", sans-serif'
      g.fillText('Pop Pop!', width / 2, height * 0.42, width - 7)
      for (let i = 0; i < 19; i++) {
        const bx = 6 + i * (width - 12) / 19
        rect(bx, height * 0.73, 0.9 + i * 7 % 5 * 0.37, height * 0.15, '#543521')
      }
    })
  }
  const closedRef = still(566, 1006, () => {
    pic(parcelArt, 0, 0, 566, 1006)
    label(285, 572, 66, 60, -0.48, false)
  })
  // Desk animation in camera space. One contact timeline drives finger joints,
  // the editor, and the switches in the ambient sound track.
  const phrase = [
    [0.21, 2],
    [0.33, 5],
    [0.48, 1],
    [0.65, 4],
    [0.81, 3],
    [0.98, 1],
    [1.15, 6],
    [1.39, 2],
    [1.86, 5],
    [2.0, 4],
    [2.13, 2],
    [2.26, 0],
    [2.43, 6],
    [2.61, 1],
    [2.73, 4],
    [2.89, 2],
    [3.18, 7],
    [4.69, 3],
    [4.88, 1],
    [5.08, 5],
    [5.22, 2],
    [5.35, 4],
    [5.51, 0],
    [5.68, 1],
    [5.87, 6],
    [6.16, 7],
    [6.66, 2],
    [6.81, 4],
    [6.98, 3],
    [7.12, 1],
    [7.24, 6],
    [7.42, 2],
    [7.61, 5],
    [7.93, 3],
    [8.36, 1],
    [8.5, 5],
    [8.62, 0],
    [8.76, 4],
    [8.91, 2],
    [9.07, 6],
    [9.29, 3],
    [9.64, 7],
  ]
  const phraseTime = 12
  function bump(s, a, b, c, d) {
    return smooth((s - a) / (b - a)) * (1 - smooth((s - c) / (d - c)))
  }
  function rhythm(clock) {
    const s = clock % phraseTime
    const keys = [0, 0, 0, 0, 0, 0, 0, 0]
    let typed = 0,
      enter = -1
    for (let [hit, k] of phrase) {
      const a = s - hit
      if (a >= 0) {
        typed++
        if (k === 7) enter = hit
      }
      if (a < -0.2 || a > 0.24) continue
      const push = bump(a, -0.096, -0.004, 0.015, 0.104)
      const lift = bump(a, -0.157, -0.11, -0.084, -0.032)
      keys[k] = push - 0.36 * lift
    }
    const read = bump(s, 3.19, 3.7, 4.07, 4.67)
    const think = bump(s, 9.58, 10.63, 11.05, 11.92)
    return { s, keys, typed, enter, read, think }
  }
  // Syntax in the monitor's local perspective. Return advances the viewport by
  // one baseline. Completed lines and the cursor cross the loop boundary together.
  const syntax = ['#fe77d3', '#52d3ff', '#ffbe54', '#a9de72', '#b892f8']
  function editor(r) {
    const firstRow = floor((idle - max(0, t - 0.18)) / phraseTime) * 3
    let rows = firstRow,
      chars = 0
    for (let i = 0; i < r.typed; i++) {
      if (phrase[i][1] === 7) {
        rows++
        chars = 0
      } else chars++
    }
    const motion = r.enter < 0 ? 0 : 1 - smooth((r.s - r.enter) / 0.26)
    save(() => {
      g.transform(1, -0.13, 0.191, 1, 371, 747)
      g.beginPath()
      g.rect(0, 0, 195, 148)
      g.clip()
      rect(0, 0, 195, 149, lin(0, 0, 190, 140, '#163659', '#102943', '#11263d'))
      g.translate(0, 14 * motion)
      for (let j = -11; j <= 0; j++) {
        const row = rows + j
        let x = 9 + (row % 3 === 0 ? 0 : row % 3 === 1 ? 14 : 27)
        const y = 133 + j * 14
        if (j === 0) rect(0, y - 4, 198, 14, '#50698655')
        const length = j === 0 ? chars : row >= 0 ? [16, 8, 15][row % 3] : 6 + abs((27 * row + 4) % 12)
        let i = 0,
          c = 0
        while (i < length) {
          const chunk = min(length - i, 2 + abs((c * 7 + row * 3 + 2) % 4))
          const width = chunk * 7
          rect(x, y, width, 5.1, syntax[abs((row * 7 + c * 3) % 5)], null, 1, 2)
          line(x + 2, y + 0.85, x + width - 2, y + 0.85, '#ffffff52', 0.9)
          x += width + 4
          i += chunk
          c++
        }
        if (j === 0 && (idle % 0.94 < 0.56 || (r.typed && r.s - phrase[r.typed - 1][0] < 0.24)))
          rect(x, y - 3, 2.9, 11, '#fff2c7')
      }
    })
  }
  let shoulderCel, headCel
  function deskLayers() {
    // The chair stays in front of the character. Feather the shirt into the
    // immobile lower arm; its upper edge is free to follow the rib cage.
    shoulderCel = still(
      422,
      296,
      () => {
        g.translate(-530, -781)
        g.clip(
          new Path2D(
            'M538 1074 Q561 1030 572 995 Q597 902 623 880 Q645 864 702 849 Q742 823 824 813 Q833 807 862 817 Q916 822 950 846 V915 Q749 936 728 1033 L703 1079Z',
          ),
        )
        pic(desk, 0, 0, 941, 1672)
        g.globalCompositeOperation = 'destination-in'
        rect(520, 760, 460, 330, lin(0, 888, 0, 1040, '#000', '#000b', '#0000'))
      },
      1,
    )
    headCel = still(316, 304, () => {
      g.translate(-547, -563)
      g.clip(
        new Path2D(
          'M580 675 Q563 672 560 657 C577 674 589 643 606 643 Q579 655 583 616 Q590 632 614 621 C602 584 642 569 665 577 Q644 579 639 602 Q653 578 675 587 Q659 589 654 596 Q665 600 683 589 Q716 563 750 581 L737 570 Q760 572 764 605 Q785 593 811 624 L792 619 Q819 625 825 662 L840 674 Q839 681 828 680 Q834 703 818 724 Q817 751 805 764 L801 784 Q807 807 827 814 Q742 822 701 851 L696 837 Q676 844 663 831 Q639 810 620 751 Q592 747 592 722 C579 721 568 704 580 675Z',
        ),
      )
      pic(desk, 0, 0, 941, 1672)
    })
  }
  function posture(r) {
    if (!headCel) deskLayers()
    const breath = sin(idle * 1.67 + 0.34 * sin(0.93 * idle))
    const settling = go(0.07, 0.98)
    const down = bump(r.s, 7.75, 8.11, 8.23, 8.86)
    const raise = (r.read * 0.62 + r.think) * (1 - settling)
    const drop = down * (1 - settling) + settling * 1.85
    const sy = -3.7 * breath - 5.3 * raise + drop * 4.5
    const sx = raise * 6 - 1.5 * breath - 3 * drop
    // Reveal the previously hidden section of skyline as the head turns.
    save(() => {
      g.clip(
        new Path2D(
          'M545 548 H905 L942 562 V903 L852 882 L740 883 L690 896 L633 891 L616 923 L604 804 L585 758 L545 688Z',
        ),
      )
      pic(sleeping, 0, 0, 941, 1672)
    })
    pic(shoulderCel, 530 + sx, 781 + sy, 422, 296)

    const tilt = 0.016 * sin(1.4 * idle) + 0.066 * raise - 0.054 * drop + 0.011 * sin(idle * 3.64)
    at(751 + sx - 2.6 * cos(1.62 * idle), 826 + sy - 3 * raise + 3 * drop, tilt, 1, () => {
      pic(headCel, 547 - 751, 563 - 826, 316, 304)

      paint('M-52 24 Q-4 -4 73 -13 Q52 -4 38 -4 Q-2 4 -46 30 Z', '#101628')
      paint('M-50 24 Q-3 -5 69 -12', null, '#17141a', 2.6)
    })
  }
  // One continuous contour per hand. Only the distal joints follow the key;
  // all fingers share fixed roots in the painted palm, even between strokes.
  const keyBed = new Path2D(
    'M421 1009 Q430 985 445 979 L454 972 Q461 962 473 968 Q485 963 493 971 L504 985 ' +
    'L500 992 L455 1013 L446 1017 L437 1012 Q424 1017 421 1009Z ' +
    'M513 981 Q520 958 532 949 L546 949 L561 955 L556 969 L544 970 L524 984Z M524 986 Q525 976 543 979 L551 980 L551 998 L534 996 Q521 993 524 986Z',
  )
  const keyCaps = [
    [429, 1009], [442, 994], [459, 982], [480, 979], [519, 982], [537, 991],
  ]
  // Feather the fixed end of each silhouette into the original wrist.
  const palms = still(164, 85, () => {
    g.translate(-415, -939)
    pic(desk, 0, 0, 941, 1672)
    g.globalCompositeOperation = 'destination-in'
    save(() => {
      g.clip(new Path2D('M415 939H514V1024H415Z'))
      rect(415, 939, 99, 85, lin(464, 997, 469, 1010, '#0000', '#000'))
    })
    g.clip(new Path2D('M514 939H579V1024H514Z'))
    rect(514, 939, 65, 85, lin(547, 0, 563, 0, '#0000', '#000'))
  })
  function hands(r) {
    const travel = cfg.keyTravel * (1 - go(0.02, 0.62))
    const keys = r.keys
    const press = (v) => travel * min(1, max(-0.36, v))
    // The two inner fingertips are foreshortened behind the nearer fingers.
    const depths = [
      press(keys[0]), press(keys[1]) * 0.62, press(keys[2]) * 0.78, press(keys[3]),
      press(keys[4] + keys[7]), press(keys[5] + keys[6]),
    ]
    const [p, a, m, i, f, b] = depths
    // Cover the original contacts once, behind the whole silhouette. Moving
    // the cap and fingertip together keeps the pad seated through the press.
    save(() => {
      g.clip(keyBed)
      rect(420, 948, 143, 70, '#090f1b')
      keyCaps.forEach(([x, y], k) => {
        at(x, y + max(0, depths[k]), -0.22, 1, () =>
          rect(-10, -2, 20, 10, k < 2 ? '#342f32' : '#192c42', '#080e19', 2, 2))
      })
    })
    // Draw the left silhouette from the little finger along the knuckles.
    // The open ends lie inside the wrist. No stroke crosses the palm.
    const left = new Path2D(`M446 1018
      Q441 ${1013 + p * 0.5} 436 ${1010 + p}
      Q420 ${1017 + p} 425 ${1005 + p}
      C435 ${984 + p} 446 ${1003 + p * 0.55} 455 1002
      Q454 ${998 + a * 0.4} 446 ${991 + a}
      Q433 ${994 + a * 0.5} 439 ${986 + a}
      C452 ${968 + a} 461 ${989 + a * 0.65} 471 990
      Q460 ${977 + m * 0.55} 454 ${974 + m}
      C461 ${964 + m} 468 ${966 + m} 475 ${972 + m * 0.65}
      Q484 ${965 + i * 0.8 + m * 0.26} 493 ${973 + i}
      C500 ${980 + i * 0.8} 506 982 511 993`)
    paint(left, lin(435, 985, 507, 1009, '#ec9c62', '#c17d56', '#85554c'), '#211823', 1.8)
    paint(`M475 ${972 + m * 0.65} Q482 ${980 + m * 0.4} 490 985 Q485 ${978 + m * 0.5} 475 ${972 + m * 0.65}`, '#472625', '#3d2020', 1.2)
    save(() => {
      g.clip(left)
      // Soft shadows below the pads, fading into the palm.
      for (const [x, y] of [[434, 1011 + p], [444, 993 + a], [456, 976 + m]]) {
        dot(x, y, 11, rad(x, y, 11, '#59230dbb', '#83371466', '#87371500'))
      }
      const rim = new Path2D(`M426 ${1004 + p} Q434 ${989 + p} 447 ${1000 + p * 0.6}
        M439 ${987 + a} Q449 ${973 + a} 460 ${985 + a * 0.55}
        M456 ${974 + m} Q464 ${963 + m} 475 ${974 + m * 0.65}
        M478 ${972 + m * 0.6 + i * 0.42} Q486 ${968 + i} 494 ${976 + i}`)
      paint(rim, null, lin(431, 1005, 490, 964, '#ffcc90dd', '#ffdfc5ce', '#b9d8ffd0'), 1.55)
    })
    // The far hand is seen edge-on. Its index bends from a fixed knuckle
    // while the thumb rocks independently over the space bar.
    const right = new Path2D(`M566 954
      C541 953 535 ${946 + f * 0.45} 529 ${955 + f * 0.5}
      C522 ${965 + f} 509 ${983 + f} 519 ${982 + f}
      Q524 ${982 + f} 534 ${966 + f * 0.55}
      Q540 968 551 969 Q558 971 560 979
      C548 ${984 + b * 0.6} 528 ${974 + b} 526 ${985 + b}
      C523 ${998 + b} 548 ${993 + b * 0.5} 564 1000`)
    paint(right, lin(535, 950, 543, 997, '#d79873', '#ac6949', '#8b503a'), '#281a20', 1.9)
    save(() => {
      g.clip(right)
      paint(`M516 ${981 + f} Q531 ${963 + f * 0.55} 534 ${964 + f * 0.55} L552 969`,
        null, '#713c2d91', 5)
      paint(`M518 ${973 + f} Q530 ${950 + f * 0.5} 535 ${952 + f * 0.35} L565 955`,
        null, '#c2dcffbf', 1.6)
      oval(532, 987 + b, 5, 4.7, '#d4895e', '#8d4930', 1.3)
    })
    pic(palms, 415, 939, 164, 85)
  }
  function coffee() {
    // The plume rises in rolling curls and thins with age.
    save(() => {
      g.globalCompositeOperation = 'screen'
      for (let i = 0; i < 3; i++) {
        let path = new Path2D()
        for (let j = 0; j <= 26; j++) {
          const h = j / 26,
            z = idle * 2.3 - h * 6 + i * 1.3
          const x = 239 + i * 8 + (4 + 9 * h) * sin(z) + h * 9 * sin(z * 1.74 + 0.42 * idle)
          path.lineTo(x, 944 - h * (100 + 12 * i))
        }
        const color = lin(0, 944, 0, 824, '#ffdec100', '#ffeccc5a', '#feede124', '#ceebff00')
        alpha(0.28, () => paint(path, null, color, 12))
        alpha(0.69, () => paint(path, null, color, 3.4))
      }
    })
  }
  function workAtDesk() {
    const beat = rhythm(idle - max(0, t - 0.18))
    posture(beat)
    hands(beat)
    alpha(1 - go(0.68, 1), () => editor(beat))
  }

  // City coordinates refer to the skyline painting at 941 x 1672.
  // Motion is driven by the scene clock, so pause and slow playback stay in sync.
  const windowMask = new Path2D(
    'M135 0 H592 L879 61 L879 574 L817 619 L710 596 L563 681 L246 721 L145 590 L145 371 L116 220Z',
  )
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
  // Render two periods into each strip so subpixel scrolling has no tile seam.
  const cloudWidth = 960
  function cloudBank(seed, clusters) {
    const rand = () => (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296
    return still(2 * cloudWidth, 150, () => {
      for (const [cx, cy, radius, slope] of clusters) {
        for (let i = 0; i < 34; i++) {
          const d = rand() * 2 - 1
          const x = cx + d * radius
          const y = cy + d * slope + sin(5 * d) * 5 + (rand() - 0.5) * 27
          const w = 28 + rand() * 70
          const h = (0.6 + rand()) * (22 - abs(d) * 13)
          for (const u of [x - cloudWidth, x, x + cloudWidth, x + 2 * cloudWidth]) {
            if (u + w < 0 || u - w > 2 * cloudWidth) continue
            save(() => {
              g.translate(u, y)
              g.scale(w, h)
              dot(0, 0, 1, rad(0, 0, 1, '#849dbb25', '#54759b12', '#384d6900'))
            })
          }
        }
      }
    }, 1)
  }
  const clouds = [
    cloudBank(10, [[100, 96, 157, -8], [380, 58, 95, -12], [715, 86, 138, -6]]),
    cloudBank(73, [[78, 75, 124, -14], [357, 53, 99, 5], [732, 93, 167, -15]]),
  ]
  const stars = [[192,119], [312,57], [348,176], [481,99], [570,201], [638,76], [761,153]]
  function nightSky(l) {
    for (let i = 0; i < min(cfg.starCount, stars.length); i++) {
      const [x, y] = stars[i]
      const light = pulse(l, 3.3 + i * 0.41, i * 0.371, 2)
      alpha(0.24 + 0.62 * light, () => dot(x, y, 1.15 + 0.77 * light, '#d8eaff'))
    }
    clouds.forEach((bank, i) => {
      const x = ((l * cfg.cloudSpeed[i] + 330 * i) % cloudWidth) - cloudWidth
      const y = i ? 139 : 28
      alpha(cfg.cloudOpacity[i], () => pic(bank, x, y, 2 * cloudWidth, 150))
    })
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
  }
  function sky() {
    const l = idle
    const fade = 1 - go(2.88, 4.55)
    if (!fade) return
    save(() => {
      g.clip(windowMask)
      // Blue haze fades above the roofs. Keep the horizon and the road dark.
      alpha(cfg.skyHaze * fade, () => {
        rect(110, 0, 780, 365, lin(0, 0, 0, 365, '#28416780', '#2b4264', '#2d4764', '#1f364b00'))
      })
      alpha(fade, () => nightSky(l))
      alpha(cfg.cityLights * fade, () => {
        cityLife(l)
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
      })
    })
  }
  // Cross-sections traced on midnight.png from the skyline to the monitor.
  // Each row pairs the two asphalt edges with the painted center line.
  const road = [
    // White edge, divider, red edge
    [438, 425, 438, 426, 438, 427],
    [400, 428, 404, 429, 410, 430],
    [378, 431, 392, 431, 408, 431],
    [392, 435, 403, 433, 415, 432],
    [437, 440, 439, 438, 441, 436],
    [476, 446, 482, 442, 487, 440],
    [496, 452, 511, 448, 524, 445],
    [501, 459, 523, 458, 546, 457],
    [488, 466, 508, 469, 530, 470],
    [450, 474, 455, 479, 463, 484],
    [401, 481, 403, 486, 406, 491],
    [350, 488, 352, 493, 354, 498],
    [301, 496, 307, 502, 313, 508],
    [253, 505, 266, 511, 279, 518],
    [209, 516, 232, 522, 259, 529],
    [180, 528, 215, 533, 251, 539],
    [168, 544, 210, 545, 256, 550],
    [184, 563, 223, 562, 275, 564],
    [220, 586, 254, 577, 302, 576],
    [264, 603, 292, 591, 339, 589],
    [312, 621, 336, 607, 383, 603],
    [344, 635, 376, 621, 427, 619],
    [362, 646, 405, 636, 463, 638],
    [368, 657, 422, 655, 478, 657],
    [357, 670, 416, 671, 468, 675],
    [329, 684, 392, 686, 446, 689],
    [297, 695, 356, 702, 407, 704],
    [254, 708, 303, 718, 357, 714],
  ]
  // Use the same spline for the car centers and the two clipping masks.
  function spline(knots) {
    const points = []
    for (let i = 0; i < knots.length - 1; i++) {
      const a = knots[max(i - 1, 0)],
        b = knots[i],
        c = knots[i + 1],
        d = knots[min(i + 2, knots.length - 1)]
      for (let j = 0; j < 16; j++) {
        const h = j / 16
        points.push([0, 1].map((k) =>
          b[k] + 0.5 * h * (c[k] - a[k] + h * (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k] +
            h * (3 * (b[k] - c[k]) + d[k] - a[k]))),
        ))
      }
    }
    points.push(knots[knots.length - 1])
    return points
  }
  const edges = [0, 2, 4].map((i) => spline(road.map((row) => row.slice(i, i + 2))))
  const laneClips = [0, 1].map((i) => polygon([...edges[i], ...edges[i + 1].slice().reverse()]))
  function laneCenter(index, i) {
    const [ax, ay] = edges[index][i], [bx, by] = edges[index + 1][i]
    return [(ax + bx) / 2, (ay + by) / 2]
  }
  function buildLane(index) {
    const samples = []
    let total = 0, prev
    for (let i = 0; i < edges[index].length; i++) {
      const [x, y] = laneCenter(index, i)
      const s = 0.106 + 0.92 * sat((y - 420) / 286) ** 0.71
      if (prev) total += Math.hypot(x - prev.x, (y - prev.y) * 2.2) / s
      prev = { x, y, s, dist: total }
      samples.push(prev)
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
  const streets = [0, 1].map(buildLane)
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
    const span = 0.016 + 0.006 * sin(unit * 2.72) + 0.065 * glide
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
      // Project reflections along the bend, including the inside of the hairpin.
      const beam = new Path2D()
      beam.moveTo(xx, yy + 2 * s)
      const reach = red ? 0.0036 : 0.0075
      for (let k = 1; k <= 4; k++) {
        samples(u + reach * k / 4, p)
        beam.lineTo(p[0] + p[5] * h, p[1] + p[6] * h)
      }
      paint(beam, null, lin(xx, yy, p[0], p[1], light + 'ab', light + '00'), 2.95 * s)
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
  function traffic() {
    const fade = 1 - go(3.14, 4.74),
      glide = go(1.61, 3.79)
    if (!fade) return
    for (let j = 0; j < 2; j++) {
      save(() => {
        g.clip(laneClips[j])
        const d = j ? -1 : 1,
          cycle = j ? 40.6 : 37.8
        const offset = (idle % cycle) / cycle
        for (let [i, phase] of vehicles[j].entries()) {
          let h = (2 + phase + offset * d) % 1
          const gate = smooth((h - 0.016) * 18) * smooth((1 - h) * 35)
          if (gate > 0) alpha(gate * fade, () => ribbon(h, d, i, j, glide, mix(cfg.trafficLights, 1.07, glide)))
        }
      })
    }
  }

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
  const parcelShape = polygon([lid[0], lid[1], rightFace[2], rightFace[3], leftFace[3], lid[3]])
  function distantBox(x, y, s, phase) {
    at(x, y + sin(idle * 1.2 + phase) * 5, 0.022 * sin(idle + phase), s, () => {
      g.translate(-283, -574)
      g.clip(parcelShape)
      pic(closedRef, 0, 0, 566, 1006)
      paint(parcelShape, '#08243886')
    })
  }
  const mixPt = (a, b, h) => a.map((v, i) => mix(v, b[i], h))
  const boardCorners = [
    [90, 362],
    [476, 362],
    [476, 786],
    [90, 786],
  ]
  // Build the overhead texture at twice design resolution. The small painted
  // perspective reference loses detail when its top face is stretched flat.
  const kraftLid = still(566, 1006, () => {
    rect(90, 362, 386, 424, lin(90, 362, 409, 790, '#edb872', '#f7cf91', '#e6a962'))
    save(() => {
      g.clip(polygon(boardCorners))
      for (let i = 0; i < 1100; i++) {
        const x = 90 + (i * 179.431) % 386, y = 362 + (i * 43.49) % 424
        line(x, y, x + 0.4, y + 2 + 8 * sin(i * 37), i % 2 ? '#81431819' : '#ffedc233', 0.78)
      }
      for (let x = 99; x < 476; x += 8) line(x, 363, x, 785, '#b45b1510', 1)
      rect(244, 360, 78, 430, '#ffe5b4', '#ae6035', 1.8)
      function tapeMark(x, y) {
        at(x, y, -0.56, 1, () => {
          rect(-22, -13, 44, 26, '#d78b5f', null, 0, 4)
          rect(-20, -1.4, 40, 2.8, '#ffe3b0')
          rect(-2, -12, 4, 24, '#ffe3b0')
          line(-9, -6, -6, -9, '#fff3ce', 1.6)
          line(-6, -9, -3, -6, '#fff3ce', 1.6)
        })
      }
      for (let y = 365; y < 810; y += 68) tapeMark(283, y)
      rect(88, 534, 391, 80, lin(0, 534, 0, 614, '#fff0c0', '#ffe0ab', '#ffe8bb'), '#9e5529', 2)
      for (let x = 94; x < 510; x += 64) tapeMark(x, 574)
      for (const y of [540, 608]) line(90, y, 476, y, '#fff7cf', 2)
      line(90, 576, 476, 576, '#fff0b8', 2)
      line(90, 574, 476, 574, '#7f452b', 2.8)
      // Embossed star sticker and a paper shipping slip.
      at(407, 425, 0.15, 1, () => {
        const star = new Path2D('M-4 -31 Q0 -39 5 -30 L14 -14 L32 -12 Q40 -10 33 -3 L20 10 L24 29 Q25 37 17 33 L0 24 L-17 33 Q-25 37 -24 28 L-20 10 L-34 -3 Q-41 -10 -31 -12 L-13 -14 Z')
        g.translate(0, 4)
        paint(star, '#9a4d1d66')
        g.translate(0, -4)
        paint(star, lin(0, -32, 0, 35, '#fff8a0', '#ffda4f', '#ed9826'), '#9d5017', 3.3)
        paint('M-26 -7 L-10 -10 L-1 -26', null, '#fff9c7', 3)
      })
      rect(107, 677, 108, 86, '#b36a2c88', null, 0, 6)
      rect(107, 674, 108, 86, '#fff3d4', '#a3693a', 1.6, 6)
      for (let j = 0; j < 3; j++) line(119, 686 + 7 * j, 169 - j * 6, 686 + 7 * j, '#936342', 2)
      for (let j = 0; j < 25; j++) rect(119 + j * 3.37, 717, j % 3 === 0 ? 2.5 : 1.2, 31, '#613e2b')
      rect(184, 683, 21, 20, '#68a8af', '#5e7976', 1.4, 2)
      paint('M187 696 L202 687 L197 700 L194 695 Z', '#fff4cd')
    })
    rect(94, 366, 378, 416, null, '#ffeba966', 2, 3)
    rect(90, 362, 386, 424, null, '#693719', 3, 3)
  }, 2)
  function sealedLid(top) {
    if (top === boardCorners) pic(kraftLid, 0, 0, 566, 1006)
    else face(kraftLid, boardCorners, top)
  }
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
    // Keep the painted pose on the arriving parcel until the turn starts.
    if (q < 0.55) face(closedRef, lid, top)
    alpha(smooth(q / 0.55), () => sealedLid(top))
    // A soft highlight crosses the tape as it turns toward the light.
    alpha(0.34 * sin(PI * q), () => {
      g.clip(polygon(top))
      const x = mix(-90, 610, q)
      rect(0, 150, 566, 695, lin(x - 97, 0, x + 97, 58, '#fff4c300', '#fffadd', '#fff4c300'))
    })
  }
  // Sample the real sheet while the carton rises to the middle of the stage.
  // Its transparency lets the same memory stream show between the flaps.
  const openSides = [
    new Path2D('M90 364 L22 341 L21 807 L90 786Z'),
    new Path2D('M476 363 L544 341 L545 808 L476 786Z'),
    new Path2D('M79 295 H488 L477 364 H89 Z'),
    new Path2D('M90 785 L476 785 L505 864 L63 864 Z'),
  ]
  let sheetImage = board
  function playingBox() {
    pic(sheetImage, 0, 71, 566, 1006)
  }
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
          save(() => {
            const clip = new Path2D()
            clip.rect(88, i === 2 ? 360 : 574, 390, 215)
            g.clip(clip)
            sealedLid(boardCorners)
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
        playingBox()
      }
    })
  }
  function openParcel() {
    const reveal = go(13.98, 14.7)
    if (reveal === 1) return playingBox()
    save(() => {
      g.beginPath()
      g.rect(89, 361, 388, 426)
      g.clip()
      playingBox()
      alpha(0.69 * (1 - go(13.47, 14.21)), () => rect(89, 361, 388, 426, '#412213'))
    })
    for (let i of [0, 1, 2, 3]) {
      const start = [13.39, 13.47, 13, 13.1][i]
      flap(i, go(start, start + 0.65))
    }
    // Bring in the exact game framing as the flaps settle.
    alpha(reveal, playingBox)
  }
  const soft = createCanvas(300, 534)
  const preview = createCanvas(864, 720)
  const recordAt = cfg.recordAtMs / 1000
  const cutAt = cfg.cutAtMs / 1000
  const openAt = cfg.openAtMs / 1000
  const arrival = 8.32, turnAt = arrival + 0.4, phoneAt = recordAt - 1.17
  function caption(text, x, y, size, color = cream) {
    g.textAlign = 'center'
    g.textBaseline = 'middle'
    g.font = 'bold ' + size + 'px "Segoe UI", sans-serif'
    g.fillStyle = color
    g.fillText(text, x, y)
  }
  function hint(text) {
    rect(118, 1074, 484, 68, '#082433ec', '#daa962', 2, 34)
    caption(text, 360, 1106, 29)
  }
  // Both panes stay visible together. Use alpha compositing for the locked
  // toy so browsers without canvas filters cannot reveal its paint early.
  const silhouettes = new WeakMap()
  function silhouetteOf(toy) {
    if (!silhouettes.has(toy)) {
      const silhouette = createCanvas(256, 256)
      const ctx = silhouette.getContext('2d')
      ctx.drawImage(toy, 0, 0, 256, 256)
      ctx.globalCompositeOperation = 'source-in'
      ctx.fillStyle = '#1d2331'
      ctx.fillRect(0, 0, 256, 256)
      silhouettes.set(toy, silhouette)
    }
    return silhouettes.get(toy)
  }
  function capturePanes(feed) {
    rect(-197, -94, 306, 183, '#0c1e2f', null, 0, 20)
    rect(-190, -75, 133, 144, lin(0, -75, 0, 69, '#fff6ce', '#f9ce8b'), '#a56832', 2, 18)
    const slot = 128 / feed.toys.length
    if (feed.toys.length > 1) line(-123, -58, -123, 52, '#ad693b66', 2)
    feed.toys.forEach((toy, index) => {
      const x = -187 + (index + 0.5) * slot
      const size = slot - 6
      if (!toy) caption('?', x, -4, slot * 0.8, '#95491c')
      else if(feed.revealed && feed.performances) save(()=>{
        const {id,age}=feed.performances[index]
        g.translate(x,-3)
        const scale=size/(100+19*sin(PI*max(0,min(1,age/1150))))
        g.scale(scale,scale)
        drawToy(g,toy,id,age,false)
      })
      else pic(feed.revealed ? toy : silhouetteOf(toy), x - size / 2, -3 - size / 2, size, size)
    })
    save(() => {
      const clip = new Path2D()
      clip.roundRect(-42, -76, 146, 146, 18)
      g.clip(clip)
      if(feed.profile) drawPocketProfile(g,feed.material,feed.profile)
      else g.drawImage(feed.sheet, feed.x - 78, feed.y - 78, 156, 156, -42, -76, 146, 146)
    })
    rect(-42, -76, 146, 146, null, '#88d6df', 2, 18)
  }
  // Keep the camera in the upper part of the scene as the package opens.
  function phone(recorded, feed = firstFeed, docked = false, panes = feed ? go(14.04, 14.66) : 0) {
    const enter = docked ? 1 : go(phoneAt, recordAt), dock = docked ? 1 : go(12.95, 14.6)
    if (panes < 1) {
      const k = master.width / 720
      preview.getContext('2d').drawImage(master, 0, (430 - 90 * dock) * k,
        master.width, 600 * k, 0, 0, preview.width, preview.height)
    }
    // Sweep above the lid and settle before the REC hit target is enabled.
    const fly = 1 - enter, settle = docked ? 0 : bump(t, phoneAt + 0.46, recordAt - 0.24, recordAt - 0.24, recordAt)
    const x = 360 + fly * fly * 710 - settle * 5
    const y = 220 + fly * 320 - sin(PI * enter) * 113 - settle * 9 - dock * 113
    const angle = 0.41 * fly - 0.048 * sin(PI * enter) - settle * 0.016
    at(x, y, angle, 1 - dock * 0.29 + fly * 0.17, () => {
      for (let i = 3; i > 0; i--)
        rect(-250 - 6 * i, -103 - 4 * i, 500 + 12 * i, 232 + 10 * i, '#000d1826', null, 0, 54)
      rect(-249, -109, 506, 245, '#0006', null, 0, 55)
      rect(-253, -120, 506, 246, '#a75b27', '#492113', 5, 48)
      rect(-253, -124, 506, 242, lin(0, -124, 0, 118, '#fff0b0', '#de8b42', '#ffc672'), '#653313', 4, 48)
      rect(-241, -113, 482, 220, '#2c1c1b', '#ffde97', 3, 40)
      rect(-229, -104, 458, 202, '#101e2c', '#080c11', 3, 32)
      alpha(1 - panes, () => {
        const mask = new Path2D()
        mask.roundRect(-191, -99, 287, 192, 17)
        g.clip(mask)
        pic(preview, -191, -123, 287, 240)
        rect(-191, -99, 287, 192, '#002e3e14')
      })
      alpha(panes, () => capturePanes(feed))
      dot(-216, -45, 8, '#071c2b', '#46647b', 1.4)
      dot(-217, -47, 3, '#84bdcb')
      rect(-219, -29, 6, 55, '#526271', null, 0, 3)
      const lock = docked ? 0 : bump(t, recordAt - 0.43, recordAt - 0.19, recordAt - 0.17, recordAt + 0.03)
      const bracket = lock > 0.5 ? '#ffda77' : '#fff9dc'
      if (panes < 0.5) for (const h of [-1, 1]) for (const v of [-1, 1]) {
        const X = -47 + h * (125 - 16 * lock), Y = -3 + v * (78 - 10 * lock)
        line(X, Y, X - 24 * h, Y, bracket, 3)
        line(X, Y, X, Y - 22 * v, bracket, 3)
      }
      if (recorded === null) {
        dot(170, 0, 49, '#0d1b27', '#fff9df', 4)
        const ready = go(recordAt - 0.23, recordAt)
        if (!ready) return
        const pulse = (idle % 1.9) / 1.9
        alpha(0.62 * (1 - pulse) * ready, () =>
          oval(170, 0, 51 + 18 * pulse, 51 + 18 * pulse, null, '#ffb89d', 2.4))
        halo(170, 0, 75, '#ff5537', ready * (0.48 + 0.24 * cos(TAU * pulse)))
        dot(170, 0, 41 * ready, lin(170, -40, 170, 43, '#ff664b', '#de1428'))
        alpha(smooth((ready - 0.75) * 4), () => caption('REC', 170, -1, 27, '#fff'))
      } else {
        dot(165, -18, 12, sin(recorded * TAU) > -0.6 ? '#ff4635' : '#ae2424')
        caption('REC', 165, 14, 23, '#ffded0')
        const secs = floor(recorded)
        const stamp = [floor(secs / 60), secs % 60].map(n => String(n).padStart(2, '0')).join(':')
        caption(stamp, 165, 49, 23, '#fff')
      }
    })
  }
  function cutScene(progress) {
    const enter = go(recordAt, cutAt), exit = go(openAt, openAt + 0.48)
    const start = 90 * 720 / 566, end = 720 - start, y = 574 * 1280 / 1006
    const tip = mix(start, end, progress)
    if (progress > 0) alpha(1 - exit, () => {
      line(start, y + 4, tip, y + 4, '#fff0bf', 3)
      line(start, y, tip, y, '#472210', 7)
    })
    if (exit >= 1) return
    alpha(enter * (1 - exit), () => {
      if (progress < 1) {
        save(() => {
          line(tip, y, end, y, '#84441b', 6)
          g.setLineDash([13, 13])
          g.lineDashOffset = -idle * 38
          line(tip, y, end, y, '#fff9d8', 5)
        })
        const arrow = min(end, tip + 101 + 11 * sin(idle * 4))
        line(arrow - 14, y - 13, arrow, y, '#fff9dc', 7)
        line(arrow - 14, y + 13, arrow, y, '#fff9dc', 7)
      }
      // Tip stays on the seam. The handle pivots as the blade clears the edge.
      at(tip + exit * 96, y + (1 - enter) * 300 + exit * 150, 1.09 + exit * 0.47, 1, () => {
        rect(41, -14, 205, 49, '#47211355', null, 0, 19)
        paint('M0 0L26 -15H85V14H18Z', lin(0,-15,0,14,'#f6ffff','#a8c3cb','#ecf6f8'), '#343138', 3)
        for (let x = 25; x < 72; x += 15) line(x, -13, x + 18, 12, '#70818b', 1.6)
        rect(49, -24, 191, 48, '#333540', '#382116', 4, 16)
        rect(58, -25, 157, 50, lin(0,-25,0,25,'#ffe877','#ffb422','#d37212'), '#6d3712', 3, 11)
        rect(69, -9, 126, 18, '#482b23', '#ffda63', 2, 8)
        rect(95, -14, 50, 28, '#474959', '#221e28', 2, 6)
        for (let x = 104; x < 141; x += 8) line(x, -10, x, 9, '#888891', 3)
        dot(226, 0, 7, '#abbac1', '#222631', 2)
      })
    })
  }
  // The visible part of the stream is sampled from the actual two lanes.
  // Continue past the monitor only after the city has dissolved. Compress
  // lane spacing toward the same divider as the camera moves overhead.
  const flowLanes = [0, 1].map((j) => {
    const track = edges[1].map(([cx, cy], i) => {
      const [x, y] = laneCenter(j, i)
      return { x, y, u: mix(x, cx, 0.68), v: mix(y, cy, 0.68) }
    })
    const last = track[track.length - 1], side = j ? 1 : -1
    const tail = spline([
      [last.u, last.v], [230 + side * 6, 747 + side * 3],
      [178 + side * 8, 786], [205 + side * 6, 825 - side * 4],
      [310, 854 - side * 4], [460, 885 - side * 5], [590, 944 - side * 6],
    ])
    // Preserve the road tangent at the join. Both lanes keep a full-length
    // extension even while it is hidden behind the monitor.
    for (const [u, v] of tail.slice(1)) {
      const weight = 1 - smooth((v - last.v) / 152)
      track.push({ x: u + (last.x - last.u) * weight, y: v + (last.y - last.v) * weight, u, v })
    }
    return track
  })
  const colors = [
    { glow: '#28b7be', core: '#7ae7db', hot: '#d5fff4' },
    { glow: '#f2984c', core: '#ffcc7c', hot: '#fff5cf' },
  ]
  // Give the moving lights a colored edge once the road leaves the dark city.
  const laneInk = ['#076099', '#c26a1e']
  // Measure distance in illustration space. Even at a hairpin, a filament
  // advances by the same distance per second, independent of knot density.
  function flowGeometry(lane, unfold) {
    let dist = 0
    const points = []
    for (let i = 0; i < lane.length; i++) {
      if (!unfold && i >= edges[1].length) break
      const knot = lane[i]
      const x = mix(knot.x, knot.u, unfold), y = mix(knot.y, knot.v, unfold)
      const prev = points[points.length - 1]
      if (prev) {
        const dx = x - prev.x, dy = y - prev.y, length = Math.hypot(dx, dy)
        if (length < 0.001) continue
        dist += length
        prev.nx = -dy / length
        prev.ny = dx / length
      }
      points.push({ x, y, dist, nx: prev?.nx || 0, ny: prev?.ny || 0 })
    }
    return points
  }
  const streetLanes = flowLanes.map(lane => flowGeometry(lane, 0))
  const openLanes = flowLanes.map(lane => flowGeometry(lane, 1))
  function flowLane(j, unfold, points) {
    const { glow, core, hot } = colors[j]
    const travel = idle * cfg.flowSpeed[j]
    const spine = new Path2D()
    for (const p of points) spine.lineTo(p.x, p.y)
    // The first bright strands rise directly out of the headlights.
    const haze = lin(0, 424, 0, 806, glow + '00', glow + '75', glow + 'bc', glow)
    alpha(0.84 - 0.66 * unfold, () => paint(spine, null, haze, 0.9))
    for (const width of [49, 34, 23, 14, 8])
      alpha(0.045 + 0.055 * (1 - width / 49), () => paint(spine, null, haze, width))
    // Several translucent strands carry brighter, independently paced pulses.
    for (let strand = 0; strand < 7; strand++) {
      const wave = new Path2D()
      const phase = strand * 2.4
      const offset = travel * (0.7 + strand * 0.093)
      for (const p of points) {
        const width = (0.26 + 1.27 * unfold) * sat((p.y - 424) / 195)
        const bend = (strand - 3) * 1.78 + 3.1 * sin((p.dist - offset) * 0.021 + phase)
        const delta = bend * width
        wave.lineTo(p.x + delta * p.nx, p.y + delta * p.ny)
      }
      alpha(0.25, () => paint(wave, null, haze, 0.72))
      alpha(0.045, () => paint(wave, null, haze, 5.6))
      g.setLineDash([32 + strand * 6, 126 + 18 * strand, 3, 63 + strand * 11])
      g.lineDashOffset = -offset - phase * 38
      paint(wave, null, strand % 3 ? core + '6b' : hot + '91', strand % 3 ? 0.8 : 1.05)
      g.setLineDash([])
    }
    // Short wakes curve behind each moving light. Interpolate between samples
    // instead of snapping the head to the next point on the path.
    const end = points[points.length - 1].dist
    const direction = Math.sign(cfg.flowSpeed[j])
    const spacing = 143
    let index = 1
    for (let d = ((travel % spacing) + spacing) % spacing; d < end; d += spacing) {
      while (index < points.length - 1 && points[index].dist < d) index++
      const a = points[index - 1], b = points[index]
      const f = (d - a.dist) / (b.dist - a.dist)
      const x = mix(a.x, b.x, f), y = mix(a.y, b.y, f)
      const size = 0.28 + 0.85 * sat((y - 426) / 245)
      const tail = new Path2D()
      tail.moveTo(x, y)
      let tip = b
      for (let k = direction > 0 ? index - 1 : index; points[k]; k -= direction) {
        tip = points[k]
        tail.lineTo(tip.x, tip.y)
        if (abs(tip.dist - d) > 67 * size) break
      }
      alpha(smooth(d / 55) * smooth((end - d) / 40), () => {
        const trail = lin(x, y, tip.x, tip.y, core, glow + '85', glow + '00')
        alpha(0.21, () => paint(tail, null, trail, 7 * size))
        paint(tail, null, trail, 1.6 * size)
        lampGlow(x, y, 17 * size, 11 * size, j ? 2 : 0, 0.65)
        dot(x, y, 2.15 * size, hot)
      })
    }
    // Put the ink behind the lights, inside the same feathered mask.
    alpha(unfold, () => {
      g.globalCompositeOperation = 'destination-over'
      alpha(0.28, () => paint(spine, null, laneInk[j], 23))
      alpha(0.54, () => paint(spine, null, laneInk[j], 10))
    })
  }
  // All of the continuation exists from the start. Only its visibility
  // changes, so a short, compressed hairpin never grows out of the road.
  const lightLayer = createCanvas(master.width, master.height)
  function flowView(cam, unfold) {
    return {
      x: mix(cam.x, 360 - 355 * 1.83, unfold),
      y: mix(cam.y, 76 - 426 * 2.85, unfold),
      sx: mix(cam.s, 1.83, unfold), sy: mix(cam.s, 2.85, unfold),
      unfold,
    }
  }
  function memoryFlow(view) {
    const { x, y, sx, sy, unfold } = view
    const scene = g
    g = lightLayer.getContext('2d')
    g.clearRect(0, 0, lightLayer.width, lightLayer.height)
    save(() => {
      g.scale(lightLayer.width / 720, lightLayer.height / 1280)
      g.lineJoin = g.lineCap = 'round'
      save(() => {
        g.translate(x, y)
        g.scale(sx, sy)
        g.globalCompositeOperation = 'lighter'
        const spill = smooth(unfold * 8)
        for (let j = 0; j < 2; j++) {
          const points = unfold === 0 ? streetLanes[j] :
            unfold === 1 ? openLanes[j] : flowGeometry(flowLanes[j], unfold)
          alpha(1 - spill, () => {
            g.clip(laneClips[j])
            flowLane(j, unfold, points)
          })
          alpha(spill, () => flowLane(j, unfold, points))
        }
      })
      // Feather the entire light field, including moving heads and wakes.
      // The near edge stays inside the monitor mask until the city dissolves.
      g.globalCompositeOperation = 'destination-in'
      const near = mix(705, 956, go(4.82, 6.4))
      const mask = g.createLinearGradient(0, y + 425 * sy, 0, y + near * sy)
      mask.addColorStop(0, '#fff0')
      mask.addColorStop(24 / (near - 425), '#fff')
      mask.addColorStop(1 - (78 + 20 * unfold) / (near - 425), '#fff')
      mask.addColorStop(1, '#fff0')
      rect(0, 0, 720, 1280, mask)
    })
    g = scene
    save(() => {
      if (t < 3.32) g.globalCompositeOperation = 'lighter'
      pic(lightLayer, 0, 0, 720, 1280)
    })
    alpha(unfold, () => {
      for (let i = 0; i < 78; i++) {
        const x = 25 + (i * 197.7) % 670
        const y = 1280 - (idle * (9 + i % 7) + i * 81.2) % 1280
        alpha(0.39 + 0.36 * sin(i + idle * 1.7), () => {
          if (i % 4 === 0) halo(x, y, 7 + i % 9, '#ffc374', 0.47)
          dot(x, y, 0.9 + i % 3 * 0.6, '#ffe8ad')
        })
      }
      for (const [x, y, r] of [[232, 199, 12], [571, 357, 17], [126, 623, 15], [513, 852, 16], [79, 1115, 22]]) {
        at(x + sin(idle + y) * 5, y + 13 * sin(idle * 0.85 + x), -0.42, r, () => {
          oval(0, 0, 1, 0.69, lin(0, -0.7, 0, 0.7, '#ffb992a3', '#7bdfff22', '#41f4e86b'), '#a0f7feac', 0.06)
          oval(-0.38, -0.32, 0.23, 0.098, '#fff8e6')
        })
      }
    })
  }
  // Suggest a childhood place, never a collectible. These dark prints stay
  // out of focus even at their nearest point. Bake them once at low resolution.
  function oldPrint(scene) {
    const paper = still(256, 224, () => {
      rect(10, 10, 236, 201, lin(10, 16, 210, 221, '#d1b99a', '#6f807f', '#cdb193'), '#efd3ad', 2, 4)
      rect(23, 23, 210, 156, lin(48, 20, 163, 170, '#264252', '#6e7c77', '#e7ba7e'))
      save(() => {
        g.clip(polygon([[23, 23], [233, 23], [233, 179], [23, 179]]))
        const dark = '#03101c'
        dot(182, 77, 27, '#efd6a8a3')
        if (scene === 0) {
          // A swing below a spreading branch.
          paint('M18 164 L32 91 L30 37 L13 10 H240 L209 42 L130 44 L69 67 L57 102 L53 173 Z', dark)
          for (let i = 0; i < 11; i++) dot(38 + i * 18, 25 + 12 * sin(i * 1.4), 23, dark)
          line(113, 34, 99, 125, dark, 4)
          line(154, 34, 147, 125, dark, 4)
          rect(93, 123, 61, 9, dark)
        } else if (scene === 1) {
          // A bicycle at a low fence.
          for (let i = 0; i < 14; i++) rect(i * 19, 93, 7, 84, '#17222cb8')
          line(0, 110, 256, 110, '#17222cb8', 10)
          for (const x of [76, 175]) oval(x, 132, 28, 28, null, dark, 6)
          paint('M76 132 L110 90 L125 132 Z M125 132 L156 87 L108 90 L102 78 M175 132 L151 71 L168 64 M92 78 H112', null, dark, 6)
        } else {
          // Roofs and the outline of a kite.
          paint('M0 124 L63 79 L126 127 L170 101 L255 143 V190 H0 Z', dark)
          paint('M148 55 L181 36 L207 67 L167 90 Z', dark)
          paint('M167 90 Q165 119 143 110 T94 135', null, dark, 3)
        }
        paint('M0 152 Q75 170 143 151 T260 150 V200 H0 Z', dark)
      })
    }, 0.5)
    return still(256, 224, () => {
      g.filter = 'blur(2px)'
      pic(paper, 0, 0, 256, 224)
    }, 0.24)
  }
  const prints = [0, 1, 2].map(oldPrint)
  function memories() {
    const pass = go(4.2, 9.5)
    alpha(bump(t, 4.17, 5.55, 7.1, 9.05), () => {
      for (const [i, x, y, angle, size] of [
        [0, 151, 128, -0.22, 0.79], [1, 589, 385, 0.19, 0.95], [2, 110, 698, -0.17, 1.03],
      ]) {
        const dx = (x - 360) * pass * 0.31, dy = pass * (91 + i * 66)
        at(x + dx, y + dy + 8 * sin(idle * 0.52 + i), angle + 0.055 * sin(idle * 0.34 + i),
          size * (0.84 + 0.32 * pass), () => {
            const age = t - i * 0.63
            alpha(bump(age, 4.17, 5.38, 5.99, 7.8), () => {
              halo(0, 0, 186, '#8aa7a9', 0.08)
              alpha(0.32, () => pic(prints[i], -128, -112, 256, 224))
            })
          })
      }
    })
  }
  // Cache wisps of different sizes in a single soft texture. A fixed noise
  // field avoids shimmer when the banks slide or the player pauses.
  function makeFog() {
    const w = 480, h = 148
    const layer = createCanvas(w, h), ctx = layer.getContext('2d')
    const img = ctx.createImageData(w, h)
    const grid = Float32Array.from({ length: 4096 }, (_, i) => sin(i * 7.35 + i * i * 0.57))
    function noise(x, y) {
      const i = floor(x), j = floor(y)
      const u = smooth(x - i), v = smooth(y - j), k = i + j * 89
      return mix(mix(grid[k & 4095], grid[(k + 1) & 4095], u),
        mix(grid[(k + 89) & 4095], grid[(k + 90) & 4095], u), v)
    }
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const u = x / 92, v = y / 41
        const bend = v + noise(u, v * 0.55) * 0.59
        const density = 0.43 + 0.3 * noise(u, bend) + 0.18 * noise(2 * u, 3 * bend) +
          0.1 * noise(4 * u, 7 * bend) + 0.045 * noise(11 * u, 15 * bend)
        const edge = sin(PI * y / h) ** 2 * smooth(min(x, w - 1 - x) / 42)
        const i = (y * w + x) * 4
        img.data[i] = 151
        img.data[i + 1] = 201
        img.data[i + 2] = 217
        img.data[i + 3] = 255 * edge * density
      }
    }
    ctx.putImageData(img, 0, 0)
    return layer
  }
  const fog = makeFog()
  function driftFog(front) {
    const amount = go(3.7, 4.97) * (1 - go(arrival, phoneAt) * 0.72)
    const phase = idle * (front ? 0.18 : 0.107)
    alpha(amount * (front ? 0.23 : 0.27), () => {
      const offset = 165 * sin(phase)
      const lift = 24 * cos(phase * 1.3)
      if (front) {
        pic(fog, -250 + offset, 165 + lift, 1240, 244)
        g.translate(720, 0)
        g.scale(-1, 1)
        pic(fog, -255 + offset, 676 - lift, 1260, 325)
      } else {
        pic(fog, -210 - offset, -78 - lift, 1220, 400)
        pic(fog, -280 - offset, 837 - lift, 1280, 534)
        g.translate(720, 0)
        g.scale(-1, 1)
        pic(fog, -230 - offset, 275 + lift, 1250, 520)
      }
    })
  }

  // Measure the median once in final screen pixels. Sampling by arc length
  // keeps the boxes moving evenly through both tight turns. Project the same
  // knots with the current camera while the stream is still unfolding.
  const parcelRoute = []
  const overhead = flowView({ x: 0, y: 0, s: 1 }, 1)
  for (const [i, a] of flowLanes[0].entries()) {
    const b = flowLanes[1][i], prev = parcelRoute[i - 1]
    const u = (a.u + b.u) / 2, v = (a.v + b.v) / 2
    const dist = prev ? prev.dist + Math.hypot((u - prev.u) * overhead.sx, (v - prev.v) * overhead.sy) : 0
    parcelRoute.push({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, u, v, dist })
  }
  function onStream(d, view) {
    d = min(parcelRoute[parcelRoute.length - 1].dist, max(0, d))
    const i = max(1, parcelRoute.findIndex(p => p.dist >= d))
    const a = parcelRoute[i - 1], b = parcelRoute[i]
    const h = (d - a.dist) / (b.dist - a.dist)
    return {
      x: view.x + view.sx * mix(mix(a.x, b.x, h), mix(a.u, b.u, h), view.unfold),
      y: view.y + view.sy * mix(mix(a.y, b.y, h), mix(a.v, b.v, h), view.unfold),
    }
  }
  // Short acceleration and braking ramps, with constant speed in between.
  function parcelDistance(time) {
    // Start 50 ms before the fade-in so the initial pan cannot reverse the box.
    const u = sat((time - 4.84) / 3.48)
    const ramp = 0.16
    const travel = u < ramp ? u * u / (2 * ramp) :
      u > 1 - ramp ? 1 - ramp - (1 - u) ** 2 / (2 * ramp) : u - ramp / 2
    return mix(710, 1850, travel / (1 - ramp))
  }
  const sharpBox = still(566, 1006, () => rotateParcel(0))
  const softBox = still(566, 1006, () => {
    g.filter = 'blur(3px)'
    pic(sharpBox)
  }, 0.25)
  // Keep the shadow on the current while the parcel coasts, dips and lifts.
  function landingLight(x, y, s, settle) {
    at(x, y, 0, s, () => {
      save(() => {
        g.scale(1, 0.33)
        dot(0, 0, 254, rad(0, 0, 254, '#000f24f2', '#001021b0', '#00132100'))
        halo(0, 0, 332, '#ffb653', 0.47 + 0.24 * settle)
      })
      const ring = go(arrival - 0.19, turnAt + 0.28)
      alpha(sin(PI * ring) * 0.8, () => {
        const r = 143 + 185 * ring
        oval(0, 0, r, r * 0.27, null, lin(-r, 0, r, 0, '#ffdb7b00', '#ffe8a1', '#ffd99600'), 3)
      })
      for (let i = 0; i < 21; i++) {
        const h = (idle * 0.51 + 0.618 * i) % 1
        const dx = (153 + 70 * h) * cos(i * 4.7 + h * 0.2)
        alpha(sin(PI * h) * 0.78, () => {
          const dy = 42 * sin(i * 4.7) - 125 * h
          halo(dx, dy, 11, '#ffc560', 0.58)
          dot(dx, dy, 1.5 + i % 3 * 0.55, '#ffeac6')
        })
      }
    })
  }
  function dream(recorded, cut, view, docked = false) {
    const d = parcelDistance(t), turn = go(turnAt, phoneAt)
    const settle = bump(t, arrival - 0.15, arrival + 0.13, arrival + 0.13, turnAt + 0.06)
    const attention = go(6.2, arrival)
    for (let i = docked ? 0 : 3; i >= 1; i--) {
      const behind = d - 422 * i
      const depth = sat((behind - 300) / 1220)
      alpha((0.63 - 0.32 * attention) * smooth(depth * 3) * (1 - turn), () => {
        const p = onStream(behind, view), size = 0.1 + 0.33 * depth
        distantBox(p.x, p.y - 124 * size, size, i)
      })
    }
    const focus = smooth((d - 742) / 795)
    const opacity = go(4.89, 5.79)
    const scale = mix(0.19, 0.84, sat((d - 710) / 1140))
    const p = onStream(d, view)
    const arc = sin(PI * turn)
    const x = mix(p.x, 360, turn) + 17 * arc
    const drift = 4 * sin(idle * 2.5) * (1 - go(7.72, arrival))
    const y = mix(p.y - 124 * scale + drift + 12 * settle, 574 * 1280 / 1006, turn) - 22 * arc - 71 * (720 / 566) * go(13, 14.7)
    const s = mix(scale, 720 / 566, turn) * mix(1, parcelScale, go(13, 14.7))
    const bank = 0.068 * bump(d, 772, 979, 1010, 1230) - 0.07 * bump(d, 1350, 1500, 1540, 1760)
    const tilt = bank + 0.026 * settle + 0.017 * sin(idle * 2.2) * (1 - attention)
    alpha(smooth((turn - 0.92) / 0.08) * (1 - go(openAt, openAt + 0.6)), () => {
      halo(x, y - 14, 433, '#df9254', 0.17)
      for (let i = 1; i <= 7; i++)
        rect(x - 245 - 5 * i, y - 253 - 3 * i, 490 + 10 * i, 536 + 7 * i, '#010d1c17', null, 0, 15 + 3 * i)
    })
    alpha(opacity * focus * (1 - turn), () => {
      halo(x, y, 350 * scale, '#ffc674', 0.13 + 0.25 * attention + 0.21 * settle)
      landingLight(p.x, p.y + 8, scale, settle)
    })
    alpha(opacity, () => at(x, y, tilt, s, () => {
      g.translate(-283, -574)
      alpha(0.89 * (1 - focus), () => pic(softBox, 0, 0, 566, 1006))
      alpha(focus, () => {
        if (turn === 0) pic(sharpBox)
        else if (turn < 1) rotateParcel(turn)
        else openParcel()
        stickerLight(232, 606, bump(t, 7.87, arrival + 0.08, arrival + 0.14, turnAt))
      })
    }))
    if (!docked) alpha(1 - focus, () => driftFog(true))
    if (t < phoneAt && !docked) return
    if (recorded !== null) cutScene(cut)
    phone(recorded, firstFeed, docked)
    if (recorded === null) alpha(go(recordAt - 0.29, recordAt), () => hint('Chạm REC để ghi lại ký ức'))
    else alpha(go(recordAt, cutAt) * (1 - go(openAt, openAt + 0.19)), () =>
      hint('Kéo dao sang phải để mở hộp'))
  }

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

  function overlay() {
    for (const [x, y] of [
      [80, 81],
      [862, 81],
    ]) {
      save(() => {
        let c = new Path2D()
        c.arc(x, y, 54, 0, TAU)
        g.clip(c)
        pic(menu, 0, 0, 941, 1672)
      })
    }
    if (muted) {
      line(829, 48, 893, 113, '#562c15', 11)
      line(829, 48, 893, 113, cream, 6)
    }
    save(() => {
      g.translate(0, 24)
      const p = new Path2D()
      p.roundRect(200, 1455, 539, 164, 81)
      g.clip(p)
      pic(menu, 0, 0, 941, 1672)
      const shine = (idle + 1.85) % 8.1
      if (shine < 1.75) {
        let u = 80 + shine * 488
        rect(211, 1459, 514, 131, lin(u - 90, 1475, u + 72, 1544, '#fffadc00', '#fffadc33', '#fffadc00'))
      }
    })
  }
  function camera() {
    const lean = go(0.36, 2.75),
      lift = go(2.38, 4.74),
      s = (1 + 0.29 * lean + 0.78 * lift) * max(720 / 941, 1280 / 1672)
    const X = 470.5 + 53 * lean - 140 * lift - 43 * bump(t, 0.68, 1.96, 2.11, 3.44),
      Y = 836 + 91 * lean - 310 * lift
    return { x: 360 - s * X, y: 640 - s * Y, s }
  }
  function room(cam) {
    save(() => {
      g.translate(cam.x, cam.y)
      g.scale(cam.s, cam.s)
      const h = go(0.99, 1.14),
        rest = go(1.5, 1.7)
      pic(desk, 0, 0, 941, 1672)
      if (h < 1) workAtDesk()
      // Restrict the keyframes to the actor. The city and the stickers do not move.
      if (h > 0)
        save(() => {
          g.clip(
            new Path2D(
              'M335 954L378 930L389 831L463 703L550 680L563 545L936 550L954 584L954 1409L594 1380L503 1219L453 1152L390 1142L404 1076L335 1037Z',
            ),
          )
          alpha(h, () => {
            // Keep the same distant buildings behind the moving silhouette.
            pic(nod, 0, 0, 941, 1672)
            save(() => {
              g.clip(
                new Path2D(
                  'M503 530 H941 V838 L738 838 L704 798 L667 748 L635 719 L592 723 L565 738 L536 736 L512 703 Z',
                ),
              )
              pic(sleeping, 0, 0, 941, 1672)
            })
          })
          alpha(rest, () => pic(sleeping, 0, 0, 941, 1672))
        })
      label(197, 1208, 82, 56, -0.315, true)
      alpha(1 - go(2.35, 3.48), coffee)
      sky()
      traffic()
      alpha(1 - go(0, 0.49), overlay)
      stickerLight(165, 1222, bump(t, 1.54, 2.06, 2.12, 2.76))
    })
  }
  // Paint a souvenir with the actual unlocked toy(s). The low-resolution
  // print and the finished picture always have the same composition.
  function makePrint(ids, art, title, level) {
    const water = ids.includes(0), dusk = ids.includes(6) || ids.includes(4)
    const photo = still(552, 570, () => {
      rect(0, 0, 552, 570, lin(0, 0, 400, 570, '#fffef4', '#fff6de', '#f5dfb6'), '#78492d', 4, 13)
      save(() => {
        const crop = new Path2D()
        crop.roundRect(20, 20, 512, 450, 6)
        g.clip(crop)
        if (level === 1 && childhoodDuck) {
          const scale = max(512 / childhoodDuck.width, 450 / childhoodDuck.height)
          const w = childhoodDuck.width * scale, h = childhoodDuck.height * scale
          pic(childhoodDuck, 276 - w/2, 245 - h/2, w, h)
          rect(21, 21, 510, 448, null, '#6e381d66', 4, 5)
          return
        }
        const sky = dusk ? ['#423e86','#ae75a0','#ffbf8a'] : ['#4ba5da','#9be3e6','#fff1bc']
        rect(20, 20, 512, 320, lin(0, 20, 0, 315, ...sky))
        halo(411, 132, 147, '#ffe798', 0.85)
        dot(411, 132, 54, '#fff4c6')
        dot(405, 126, 50, '#fffbe2')
        for (const [x,y,s] of [[66,118,1.2],[446,163,.84],[261,69,.49]]) {
          at(x, y, 0, s, () => {
            paint('M-90 16 Q-96 -7 -60 -4 C-61 -51 -6 -56 9 -24 C28 -46 60 -25 58 -7 Q91 -13 91 16 Z', '#fffce1ce')
            line(-36, 24, 94, 24, '#fff9db99', 5)
          })
        }
        if (dusk) for (let i = 0; i < 54; i++)
          dot(28 + i * 137 % 492, 27 + i * 73 % 204, 1 + i % 3 * .65, '#fff6cb')
        paint('M12 260Q80 176 163 225T327 234Q447 169 542 229V350H12Z', dusk ? '#90628a' : '#6db4ab')
        paint('M11 239 Q120 202 222 275L350 264Q440 237 540 196V342H11Z', dusk ? '#644e82' : '#3b9688')
        if (water) {
          // Red-striped lighthouse on the far shore.
          at(90, 245, .02, .85, () => {
            paint('M-22 0L-12 -88H12L22 0Z', '#fff1c7', '#7f5742', 2)
            paint('M-18 -24L-16 -43H16L18 -24ZM-15 -62L-13 -78H13L15 -62Z', '#e56944')
            rect(-13, -110, 26, 22, '#ffe192', '#714644', 3)
            paint('M-21 -109L0 -128L21 -109ZM-22 -89H22V-83H-22Z', '#c54937', '#784131', 2)
            rect(-6, -15, 12, 15, '#6e5653', null, 0, 5)
          })
          paint('M0 252Q61 221 113 244T220 269H0Z', '#277b76')
        }
        const ground = water ? ['#69dcca','#2899b8','#235987'] :
          dusk ? ['#91688e','#644f7f','#353c6f'] : ['#d2de77','#83b75b','#31836a']
        rect(20, 265, 512, 211, lin(0, 265, 0, 472, ...ground))
        for (let i = 0; i < 79; i++) {
          const x = 23 + (i * 139) % 504, y = 269 + i * 31 % 198
          if (water) line(x, y, x + 7 + i%6*5, y, i%3 ? '#b9fff184' : '#fff5bda6', 2+i%3)
          else {
            line(x, y, x+4, y-8, '#25494d38', 3)
            if (i % 3 === 0) dot(x+4, y-8, 2+i%5, i%2 ? '#fffad5' : '#f8b756')
          }
        }
        if (water) {
          at(443, 298, -.11, .8, () => {
            oval(0, 10, 62, 7, '#21558466')
            paint('M-55 -12H55L34 10H-29Z', '#e96c3f', '#b95234', 3)
            paint('M-41 -19L-6 -94V-19Z', '#fff1cf', '#e2a563', 2)
            paint('M1 -76L42 -19H1Z', '#ffcc60', '#c47738', 2)
            line(-3, -99, -3, -12, '#75482e', 3)
            paint('M-3 -99L-32 -91L-3 -83Z','#ef5135')
          })
        }
        for (let i = 0; i < ids.length; i++) {
          const pair = ids.length === 2
          const x = pair ? 160 + i*230 : 264, y = pair ? 280 - i*28 : 253
          const size = pair ? 244 : 325
          oval(x, y+size*.39, size*.43, 22, '#14305150')
          at(x, y, i ? .07 : -.08, 1, () => pic(art[ids[i]], -size/2, -size/2, size, size))
          if (water && ids[i] === 0) {
            const base = y + size*.39
            oval(x, base, size*.45, 21, null, '#e0fff8b5', 4)
            paint('M'+(x-133)+' '+base+'q38 -25 73 -10t84 7t99 3q-70 27 -152 16Z', '#93edeb9e')
          }
        }
        for (const [x,y,r] of [[75,362,22],[125,415,13],[466,394,30],[487,320,10],[163,102,13]]) {
          dot(x,y,r,'#ebfff824','#f6fff9ac',2)
          oval(x-r*.32,y-r*.5,r*.35,r*.14,'#fff',null,0,-.62)
        }
        // A string of paper flags crosses the upper corner.
        paint('M10 40Q125 116 301 0',null,'#815738',3)
        for (let i=0;i<6;i++) {
          const x=41+41*i
          at(x, 67 - (x-99)**2*.0022, (99-x)*.004, 1, () =>
            paint('M-16 0H16L-1 40Z', ['#f66645','#ffcc4c','#32aca8'][i%3], '#fff0c9', 2))
        }
        rect(21, 21, 510, 448, null, '#6e381d66', 4, 5)
      })
      caption(title, 268, 515, ids.length > 1 ? 30 : 42, '#603921')
      at(493, 516, .18, 1, () =>
        paint('M0 17C-45 -14 -13 -31 0 -12C16 -31 44 -11 0 17Z', '#ef7150', '#9f412e', 2))
      caption(String(level).padStart(2,'0'), 59, 516, 28, '#a77148')
    }, 1.65)
    const haze = still(552, 570, () => {
      g.filter = 'blur(2px)'
      pic(photo, 0, 0, 552, 570)
    }, .17)
    return { photo, haze }
  }
  function showPrint(print, reveal, away, stillFrame) {
    if (reveal <= 0 || away >= 1) return
    const drift = stillFrame ? 0 : 5*sin(idle*1.7)
    const lift = stillFrame ? 0 : 64*(1-reveal) - 174*away
    alpha(reveal*(1-away), () => {
      halo(360, 620, 504, '#ffedab', .81)
      at(360-(stillFrame ? 0 : 257*away), 638+lift+drift, -.056+.14*away,
        stillFrame ? 1 : (.6+.4*reveal)*(1-.77*away), () => {
          g.translate(-276,-285)
          for (let i=1;i<=6;i++) rect(-i*2, 11-i, 552+i*4, 570+i*4, '#06445019', null, 0, 12+3*i)
          alpha(1-reveal, () => pic(print.haze,0,0,552,570))
          alpha(smooth((reveal-.25)/.75), () => pic(print.photo,0,0,552,570))
          at(275, 1, -.047, 1, () => {
            rect(-86,-22,172,48,'#ffdda4dd','#a8754666',2,3)
            for(let i=-75;i<80;i+=22) line(i, -21, i+12, 25, '#fff8d05c', 7)
          })
        })
      for (let i=0;i<12;i++) {
        const a = i*2.4, h = stillFrame ? .5 : .5+.5*sin(idle*3+i)
        at(360+cos(a)*320,638+sin(a)*371,0,h*(i%2 ? .56 : 1),() =>
          paint('M0 -22Q3 -2 15 0Q3 2 0 22Q-3 2 -15 0Q-3 -2 0 -22','#fff8c8'))
      }
    })
  }
  // One textured surface behind the road dissolve, the unboxing and the live board.
  const memoryBackdrop = still(720, 1280, () => {
    rect(0, 0, 720, 1280, rad(360, 650, 685, ...cfg.memoryColors))
    alpha(0.15, () => {
      g.globalCompositeOperation = 'screen'
      pic(mist, 0, 0, 720, 1280)
    })
    for (let x = 1; x < 720; x += 4) line(x, 0, x, 1280, '#0756730a', 1)
    for (let y = 1; y < 1280; y += 4) line(0, y, 720, y, '#f3ffdf0c', 1)
  }, 1)
  // Transfer the same animation clock and recorder to the game canvas.
  // The game clock already excludes Space, pause menus and background time.
  function continueStream(start, recordedAt) {
    master = board
    g = board.getContext('2d')
    desk = nod = sleeping = menu = mist = parcelArt = null
    firstFeed = null
    t = cfg.durationMs / 1000
    // Cache only the scenery. The camera and film must update together on
    // every press frame even when the display runs faster than the stream.
    const backdrop = createCanvas(720, 1280)
    const bg = backdrop.getContext('2d')
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')
    let lastBackground = -Infinity, lastGlow = 0, print
    function snapshot(feed) {
      // The board is also our destination after the intro. Cache only the
      // transparent carton to avoid sampling previously painted frames.
      if (sheetImage === board) sheetImage = createCanvas(board.width, board.height)
      const layer = sheetImage.getContext('2d')
      layer.clearRect(0, 0, board.width, board.height)
      layer.drawImage(board, 0, 0)
      firstFeed = feed
    }
    function stage(fn) {
      save(() => {
        g.scale(board.width / 720, board.height / 1280)
        g.lineCap = g.lineJoin = 'round'
        fn()
      })
    }
    function background(ms, glow = 0) {
      t = cfg.durationMs / 1000
      idle = start + ms / 1000
      if (lastBackground === -Infinity || lastGlow !== glow || (!reduced.matches && ms - lastBackground >= 32)) {
        const output = g
        g = bg
        pic(memoryBackdrop, 0, 0, 720, 1280)
        streamLight(overhead)
        alpha(glow * .76, () => {
          g.globalCompositeOperation = 'lighter'
          pic(lightLayer, 0, 0, 720, 1280)
        })
        g = output
        lastGlow = glow
        lastBackground = ms
      }
      pic(backdrop, 0, 0, board.width, board.height)
    }
    return {
      background,
      monitor(feed) {
        stage(() => phone(idle - recordedAt, feed))
      },
      remember(feed, ids, art, title, level) {
        snapshot(feed)
        print = makePrint(ids, art, title, level)
      },
      prepareParcel: snapshot,
      interlude(ms, sequence) {
        const age = sequence.age(ms), quiet = reduced.matches
        const leaving = sequence.phase === 'memory', opening = sequence.phase === 'opening'
        const away = leaving ? 0 : opening ? 1 : smooth(age/680)
        const glow = leaving ? smooth((age-340)/1040) : 1-away
        background(ms, glow)
        stage(() => {
          if (leaving) {
            const slide = smooth((age-180)/1280)
            showPrint(print, smooth((age-790)/(cfg.memoryReadyMs-790)), 0, quiet)
            if (slide < 1) alpha(quiet ? 1-slide : 1, () => {
              const swing = quiet ? 0 : sin(PI*slide)
              at(360-85*swing,640+(quiet ? 0 : 1070*slide),-.13*swing,1-(quiet ? 0 : .23*slide),
                () => pic(sheetImage,-360,-640,720,1280))
            })
            phone(idle-recordedAt, firstFeed, true, 1-smooth(age/450))
            return
          }
          showPrint(print, 1, away, quiet)
          if (away === 1) print = null
          // Reuse the original bends, lid, blade and flaps without replaying Sleep or REC.
          t = opening ? openAt+age/1000 : mix(4.84,cutAt,sat(age/cfg.nextParcelMs))
          dream(idle-recordedAt, sequence.cut, overhead, true)
        })
      },
    }
  }

  function streamLight(view) {
    driftFog(false)
    const softness = 1 - 0.32 * go(6.24, arrival) + 0.16 * go(turnAt, phoneAt)
    alpha(go(2.9, 4.35) * cfg.flowBrightness * softness, () => memoryFlow(view))
  }
  let lastMemory = 0
  function frame(time, clock, silent, recorded = null, cut = 0) {
    muted = silent
    t = time
    idle = clock
    save(() => {
      g.scale(master.width / 720, master.height / 1280)
      g.lineCap = g.lineJoin = 'round'
      const cam = camera()
      const memory = go(3.32, 4.74)
      // Match the desktop margins to the camera, including a mid-fade Space pause.
      if (memory !== lastMemory) {
        document.body.style.setProperty('--night-opacity', 1 - memory)
        lastMemory = memory
      }
      if (memory < 1) {
        room(cam)
        // Let the desk fall into shadow as the viewer's gaze follows the road.
        alpha(go(1.62, 2.96), () => {
          const cy = mix(951, 405, go(1.63, 3.31))
          rect(0, 0, 720, 1280, rad(323, cy, 832, '#00132800', '#05112738', '#010916d4'))
        })
        const blur = go(2.85, 4.76)
        if (blur > 0) {
          // Soften the moving street lights before the light trail takes their place.
          const w = round(mix(300, 32, blur)), h = round(w * 16 / 9)
          soft.getContext('2d').drawImage(master, 0, 0, w, h)
          alpha(blur, () => g.drawImage(soft, 0, 0, w, h, 0, 0, 720, 1280))
          alpha(blur * 0.63, () => rect(0, 0, 720, 1280, '#031828'))
        }
      }
      alpha(memory, () => pic(memoryBackdrop, 0, 0, 720, 1280))
      const view = flowView(cam, go(4.74, 6.35))
      memories()
      streamLight(view)
      if (memory === 1) dream(recorded, cut, view)
      else driftFog(true)
    })
  }

  return { frame, createRoomTone, roomRate, phraseTime, continueStream }
}
