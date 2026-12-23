// Each illustrated pose has the same camera. Only the live part of the frame
// changes on a keystroke, keeping the screen, traffic and the parcel stable.
const filenames = [
  'assets/skyline.png',
  'assets/nod-v2.png',
  'assets/skyline-asleep.png',
  'assets/crossing.png',
  'assets/menu.png',
  'assets/river.png',
  'assets/closed-ref.png',
  'assets/open-ref.png',
]
const images = filenames.map(() => new Image())
const [desk, nod, sleeping, crossing, menu, river, closedRef, openRef] = images
const lengthSec = 15.6
const popped = new Map()
let idle = 0,
  muted = false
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
          // The nod cel was drawn against the previous skyline. Composite the
          // exposed towers behind his silhouette from the new night plate.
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
    alpha(1 - go(2.35, 3.48), coffee)
    sky()
    traffic()
    alpha(flow, () => pic(crossing, 0, 0, 941, 1672))
    alpha(1 - go(0, 0.49), overlay)
    if (t >= 1.84 && t < 2.24) halo(435, 1163, 48, '#ffe3ab', 0.42 * sin((PI * (t - 1.84)) / 0.4))
  })
}
function frame(time, clock) {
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
