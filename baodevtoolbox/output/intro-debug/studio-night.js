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
  let left = 0,
    right = 0,
    typed = 0,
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
    const palm = push + 0.33 * lift
    if (k < 4) left += palm
    else right += palm
  }
  const read = bump(s, 3.19, 3.7, 4.07, 4.67)
  const think = bump(s, 9.58, 10.63, 11.05, 11.92)
  return { s, keys, left, right, typed, enter, read, think }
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
    rect(0, 0, 195, 149, lin(0, 0, 190, 140, '#263146', '#1c2739', '#1e293b'))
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
let keyboardPlate, shoulderCel, headCel
function deskLayers() {
  // Reserve the key bed under both hands. The wrists are painted over it.
  keyboardPlate = still(272, 137, () => {
    g.translate(-346, -931)
    g.transform(1, -0.224, 1.06, 0.886, 362, 994)
    rect(0, 0, 224, 59, lin(0, 0, 0, 55, '#997867', '#514241', '#322b32'), '#261828', 2, 3)
    for (let row = 0; row < 5; row++) {
      for (let i = 0; i < 12; i++) {
        let x = 6 + i * 18 + (row % 2) * 3,
          y = 5 + row * 10
        if (row === 4 && i > 2 && i < 8) continue
        let w = row === 4 && i === 2 ? 106 : 15.9
        rect(x, y + 2, w, 9, '#170f1c', null, 1, 1.6)
        rect(x, y, w, 7.7, lin(x, y, x + 2, y + 8, '#756465', '#372f37'), '#261b28', 1.2, 1.3)
        line(x + 1, y + 0.6, x + w - 1, y + 0.6, '#fcbd8275', 0.9)
      }
    }
  })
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
  if (!keyboardPlate) deskLayers()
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

    paint('M-52 24 Q-4 -4 73 -13 Q52 -4 38 -4 Q-2 4 -46 30 Z', '#303242')
    paint('M-50 24 Q-3 -5 69 -12', null, '#17141a', 2.6)
  })
}
// Independent knuckles, distal contact points, and wrist loading. Draw the
// far hand behind the foreground sleeve and the near arm over the keyboard.
function hands(r) {
  const stop = go(0.02, 0.62),
    rest = (r.read + 0.75 * r.think) * (1 - stop) + stop
  const taps = r.keys.map((k) => k * (1 - stop))
  const l = r.left * (1 - stop),
    rr = r.right * (1 - stop)
  const lx = 1 + 4 * sin(idle * 2.7) - 3 * rest + 1.2 * l,
    ly = 4.2 * l + 4 * rest - 1.1 * cos(4.7 * idle)
  const rx = -1 + 4 * cos(idle * 2.2) + 2 * rest - 1.5 * rr,
    ry = 4.2 * rr + 4 * rest + 0.92 * sin(3.1 * idle)
  const border = '#53251b'
  paint('M436 992 L555 1003 L548 1038 L519 1053 L541 1081 L521 1091 L492 1051 L467 1055Z', '#623b2e')
  paint('M450 1010 L555 1003 L548 1038 L466 1050Z', '#1e1921')
  paint('M435 1000 L472 1003 L480 1047 L440 1055Z', '#1c1520')
  paint('M422 1044 L478 1034 L479 1045 L422 1056Z', '#56423f')
  paint('M517 954 Q557 924 586 937 L577 972Z', '#764633')
  save(() => {
    g.clip(
      new Path2D(
        'M363 984 L445 965 L511 962 L547 953 L582 949 L566 1016 L515 1028 L445 1039 L421 1044Z',
      ),
    )
    pic(keyboardPlate, 346, 931, 272, 137)
  })
  function finger(x, y, dx, h, k, w) {
    const p = taps[k]
    const ex = x + dx - 3 * p,
      ey = y + h + 9 * p
    const a = x + dx * 0.7,
      b = y - 23 + 10 * p
    const path =
      'M' + x + ' ' + y + ' C' + (x - 10) + ' ' + (y - 12) + ' ' + a + ' ' + b + ' ' + ex + ' ' + ey
    paint(path, null, border, w + 3.5)
    paint(path, null, lin(x, y - 13, x, y + 10, '#ffcd83', '#ffb169', '#e67c46'), w)
    paint(
      'M' +
        (x - 2) +
        ' ' +
        (y - w * 0.38) +
        ' Q' +
        a +
        ' ' +
        (b - w * 0.43) +
        ' ' +
        (ex + 5) +
        ' ' +
        (ey - 7),
      null,
      '#ffe6a595',
      2.4,
    )
  }
  save(() => {
    g.clip(new Path2D('M481 911 L594 925 L564 1017 L490 1023Z'))
    g.translate(rx, ry)
    oval(551, 978, 54, 16, '#1a1016a6')
    for (let i = 3; i >= 0; i--) finger(553 + 9 * i, 968 - i * 4, -37 + i * 2, 7 - i * 2, i + 4, 12.8)
    paint(
      'M597 950 Q579 934 566 945 Q557 947 547 957 Q545 969 558 973 L539 978 Q524 973 522 983 Q520 992 535 993 Q548 995 563 1000 L592 1010',
      lin(562, 934, 553, 999, '#ffcd80', '#ff9f57', '#e17138'),
      border,
      2.3,
    )
    paint('M545 958 L562 953 L565 970 L551 970Z', '#ffb666')
    paint('M528 985 Q529 978 537 982 L536 988 Q531 990 528 985Z', '#ffd599')
    paint('M549 955 Q558 955 566 963 M558 949 Q568 949 575 958', null, '#cb6136', 1.8)
  })
  // Anchor the elbow. The wrist rises while the heel of the hand travels.
  const x = lx,
    y = ly
  oval(474 + x, 1016, 56, 23, '#1e1218a9')
  for (let i = 3; i >= 0; i--)
    finger(
      456 + 15 * i + x,
      1012 - 6 * i + y,
      [-29, -33, -34, -32][i],
      [6, 0, -6, -7][i],
      i,
      13.1 + i * 0.79,
    )
  save(() => {
    g.translate(x, y)
    const skin = lin(471, 991, 532, 1064, '#ffcb83', '#ffb267', '#fda35e', '#ffb96b')
    const limb =
      'M448 1007 Q450 1036 474 1052 L' +
      (481 - x) +
      ' ' +
      (1118 - y) +
      ' Q' +
      (530 - x) +
      ' ' +
      (1155 - y) +
      ' ' +
      (541 - x) +
      ' ' +
      (1082 - y) +
      ' Q528 1051 521 1035 Q532 1010 502 985'
    paint(limb, skin, border, 3)
    paint('M448 1004 Q467 988 499 985 L511 998 L496 1019 L456 1029Z', skin)
    paint(
      'M452 1019 Q463 1040 480 1044 L' +
        (491 - x) +
        ' ' +
        (1112 - y) +
        ' L' +
        (484 - x) +
        ' ' +
        (1094 - y) +
        ' L475 1052 Q457 1041 452 1019Z',
      '#e77c40a1',
    )
    paint('M500 991 Q526 1006 520 1034 Q519 1017 500 991Z', '#db693530')
    paint('M506 990 Q520 1004 525 1017 Q532 1000 506 990Z', '#e88347', '#56251c', 1.6)
    paint('M476 1051 L' + (484 - x) + ' ' + (1107 - y), null, '#ffeb9b', 2)
  })
  paint('M521 1123 Q533 1092 543 1078 Q528 1092 521 1123Z', '#8b3e27')
  // Re-expose the elbow, sleeve rim and their original contact shadows.
  save(() => {
    g.clip(
      new Path2D(
        'M453 1073 L475 1073 Q484 1119 517 1114 Q539 1107 544 1066 L575 1093 L566 1181 L456 1187Z',
      ),
    )
    pic(desk, 0, 0, 941, 1672)
  })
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
