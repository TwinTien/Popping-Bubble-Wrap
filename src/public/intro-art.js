// Adapted from the project V4 canvas animation. Keep its drawing state local
// so the city, poses and textures can be released once the box opens.
// The playing canvas supplies the lid textures and the final frame.
export function createIntroArt(master, board, images, cfg) {
  const [desk, nod, sleeping, crossing, menu, river, parcelArt] = images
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
    cream = '#fff2c7',
    chalk = '#fff9df'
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
  function sparkle(x, y, r, c = chalk, a = 0) {
    at(x, y, a, r, () => paint('M0 -1 Q.09 -.09 .8 0 Q.09 .09 0 1 Q-.09 .09 -.8 0 Q-.09 -.09 0 -1', c))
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
  function buildLane(index) {
    const samples = []
    let total = 0, prev
    for (const [i, [ax, ay]] of edges[index].entries()) {
      const [bx, by] = edges[index + 1][i]
      const x = (ax + bx) / 2, y = (ay + by) / 2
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
    const fade = 1 - go(3.23, 4.43),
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
        pic(board, 0, 0, 566, 1006)
      }
    })
  }
  function openParcel() {
    const reveal = go(13.95, 14.96)
    save(() => {
      g.beginPath()
      g.rect(89, 361, 388, 426)
      g.clip()
      pic(board, 0, 0, 566, 1006)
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
    alpha(reveal, () => pic(board, 0, 0, 566, 1006))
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
      lift = go(2.38, 5.42),
      s = ((1 + 0.29 * lean + 0.78 * lift) * 720) / 941
    const X = 470.5 + 53 * lean - 140 * lift,
      Y = 836 + 91 * lean - 310 * lift
    return { x: 360 - s * X, y: 640 - s * Y, s }
  }
  function room(cam) {
    save(() => {
      g.translate(cam.x, cam.y)
      g.scale(cam.s, cam.s)
      const h = go(0.99, 1.14),
        rest = go(1.5, 1.7),
        flow = go(3.02, 4.76)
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
      alpha(flow, () => pic(crossing, 0, 0, 941, 1672))
      alpha(1 - go(0, 0.49), overlay)
      if (t >= 1.84 && t < 2.24) halo(240, 1149, 44, '#ffe3ab', 0.42 * sin((PI * (t - 1.84)) / 0.4))
    })
  }
  function frame(time, clock, silent) {
    muted = silent
    t = time
    idle = clock
    save(() => {
      g.scale(master.width / 720, master.height / 1280)
      g.lineCap = g.lineJoin = 'round'
      const memory = go(4.74, 6.65)
      if (memory < 1) {
        room(camera())
        const dark = go(2.15, 4.68)
        const fog = rad(350, 455, 675, '#021c3400', '#00162c83', '#000d1bef')
        alpha(dark, () => rect(0, 0, 720, 1280, fog))
        alpha(0.28 * dark, () => rect(0, 0, 720, 1280, '#00142a'))
      }
      alpha(memory, () => pic(river, 0, 0, 720, 1280))
      if (t > 4.87 && t < 6.99) {
        const v = go(4.87, 6.99)
        halo(358, 443, 970, '#fff2b0', 0.49 * sin(v * PI))
      }
      alpha(go(6.19, 7.39), dream)
    })
  }

  return { frame, createRoomTone, roomRate, phraseTime }
}
