import { tr } from './language.js'
import { parcelScale } from './cascade.js'

// The last opening frame must use the same scale and horizontal origin as live play.
// The vertical anchor is resolved by CSS against the actual stage height.
export function parcelPose(thumb, settle) {
  const scale = 1 + ((thumb?.scale ?? 1) - 1) * settle
  return { x: 720 * (thumb?.x ?? 0) * settle, y: 640 * (1 - scale), scale }
}

// The desk is an idle loop. Use the pausable scene clock, never the board state.
export function deskWrapPose(seconds, cfg) {
  const {route, beatMs, pressMs, liftPx} = cfg
  const beats = seconds * 1000 / beatMs
  const step = Math.floor(beats)
  const index = step % route.length
  const phase = beats - step
  const ease = x => {
    const u = Math.max(0, Math.min(1, x))
    return u*u*(3-2*u)
  }
  const contact = .18
  const sincePop = (phase-contact)*beatMs-pressMs
  const travel = ease((phase-.62)/.38)
  return {
    index, cell: route[index], next: route[(index+1)%route.length],
    travel, sincePop, step,
    pressure: ease((phase-contact)*beatMs/pressMs),
    lift: liftPx*(1-ease(phase/contact)+ease((phase-.54)/.22)*(1+.3*Math.sin(Math.PI*travel))),
  }
}

// The animated stream continues on the gameplay canvas.
export function createIntroArt(master, board, images, cfg, {endingOnly=false} = {}) {
  let [skyline, desk, nod, rest, menu, mist, parcelArt, family] = images
  let idle = 0, muted = false
  const { sin, cos, PI, min, max, abs, exp, round, floor } = Math,
    TAU = PI * 2
  const S = Math.min(1.5,Math.max(1,Math.min(innerWidth,innerHeight*9/16)*devicePixelRatio/650))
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
  const closedRef = !endingOnly && still(566, 1006, () => {
    pic(parcelArt, 0, 0, 566, 1006)
    label(285, 572, 66, 60, -0.48, false)
  })
  function bump(s, a, b, c, d) {
    return smooth((s - a) / (b - a)) * (1 - smooth((s - c) / (d - c)))
  }
  // Reveal the existing syntax strokes in monitor coordinates.
  const rows = [[25,76],[34,36],[40,95],[42,127],[33,7],[38,87],[47,103],
    [48,69],[34,7],[34,99],[47,150],[44,24],[36,5]]
  function editor() {
    save(() => {
      g.transform(1,-.031,.035,1,685,721)
      const progress = (idle % cfg.codeLoopSeconds) / cfg.codeLoopSeconds
      const cursor = progress * (rows.length + 3)
      for (const [i,[start,width]] of rows.entries()) {
        const x = start + width * sat(cursor-i)
        const y = 8 + i*10.75
        if (cursor < i+1) {
          rect(x-2,y-6,222-x,11,'#0e233b')
          if (cursor >= i) rect(x,y-5,2.5,10,'#c9fff9')
        }
      }
      halo(205,1,18,'#67e7ff',.32+.19*sin(idle*5))
      g.font='bold 20px sans-serif'
      g.fillStyle='#a6f5ff'
      g.fillText('AI',163,9)
      rect(25,154,180*progress,3,'#65deee')
    })
  }
  // The left hand and shirt use the original foreground contours. Only the
  // tabletop behind the moving hand needs to be exposed.
  const tablePatch = new Path2D('M99 1013L238 986L254 1024Q304 1000 337 1062L311 1139L212 1164L115 1121Z')
  const thumbMask = new Path2D('M84 1118L88 1084Q91 1065 120 1050L127 1084Q118 1048 131 1048Q139 1046 147 1068L164 1097L174 1138L222 1185L180 1218L97 1143Z')
  const armEdge = new Path2D('M56 911H454L370 991Q345 1009 329 1067L312 1134L291 1174V1235H56Z')
  const looseGrip = new Path2D('M0 920H320V1004L274 1016Q252 1004 237 1016Q221 1015 215 1025Q191 1031 179 1052L181 1056Q138 1087 154 1117L188 1140L0 1170Z')
  let lastWrapTime = 0
  let idlePockets, idleCars, idleLights, restingSheet, fadingRoom
  function releaseRoom() {
    idleCars = idlePockets = idleLights = restingSheet = fadingRoom = null
  }
  function pocketDetail(r,h,spent) {
    oval(0,1,r,h,'#351c1930','#39212c66',1.2)
    if(spent){
      oval(0,0,r,h,'#abdbeb30','#e5f4ff80',1)
      paint('M-7 -3L1 1L6 -5L2 1L3 6L0 2Z','#e8faffba')
      return
    }
    oval(0,0,r,h,lin(0,-h,0,h,'#dcffff8a','#8dccff1f','#44719e44','#ccf8ff8c'),'#f6fcff98',1)
    oval(-3,-h*.57,3.35,1.55,'#fffdf4',null,0,-.48)
    paint('M2 6Q6 5 7 1',null,'#efffffaa',1.2)
  }
  // Bake only the two resting shapes. Their centers still follow the moving sheet.
  function restingPocket(spent) {
    return still(24,24,()=>{
      g.translate(12,12)
      g.rotate(-.21)
      pocketDetail(8.9,8.9*(spent ? .76 : .94),spent)
    },2)
  }
  function deskWrap(lower) {
    idlePockets ??= [restingPocket(false),restingPocket(true)]
    const cfgWrap = cfg.deskWrap
    // Stop pressing at Sleep while the editor and street keep moving.
    if (t === 0) lastWrapTime = idle
    const pose = deskWrapPose(lastWrapTime, cfgWrap)
    const {columns, rows, route} = cfgWrap
    const {cell, next, travel, pressure, sincePop, lift} = pose
    const release = go(.04,.42)
    const contact = pressure * (1-smooth(sincePop/115)) * (1-release)
    const drop = go(.33,.93)
    const settle = go(.93,1.42)
    // The left grip stays fixed. Let the free edge settle before the next reach.
    const recoil = sincePop < 0 || sincePop >= 200 ? 0 :
      3*sin(sincePop*.039)*exp(-sincePop/95)*(1-smooth(sincePop/200))
    function point(col,row) {
      const u=col/columns, v=row/rows
      const d=Math.hypot(col-cell%columns-.5,row-floor(cell/columns)-.5)
      const dip=contact*6*exp(-d*d*.58)
      const heldX=95+u*178+v*39+sin(v*TAU+u*3)*4
      const heldY=1005+v*164-u*34+sin(u*8+v*3)*5+dip+u*recoil
      // Rotate down around the corner tucked beneath the relaxed fingertips.
      const slack=(1-u)*settle
      const lowX=65+u*155+v*28+12*slack+4*sin(v*4+u*3)
      const lowY=1019-u*16+v*99+slack*(26-18*v)+4*sin(u*6+v*2)
      return [mix(heldX,lowX,drop),mix(heldY,lowY,drop)]
    }
    const center = i => point(i%columns+.5,floor(i/columns)+.5)
    const a=center(cell), b=center(next)
    const x=mix(a[0],b[0],travel), y=mix(a[1],b[1],travel)-lift-12*release
    save(() => {
      if(lower<1) g.clip(armEdge)
      alpha(1-lower,() => {
        g.clip(tablePatch)
        rect(80,975,280,220,lin(118,981,317,1110,'#ab632b','#79411c','#532c18','#261920'))
        for(let i=0;i<52;i++){
          const v=986+i*4
          line(96,v,334,v-38+sin(i)*4,i%3?'#ffd9940b':'#290e0b14',1.5)
        }
        paint('M154 1146L263 1134L298 1161L208 1189Z','#48271d')
      })
    })
    save(() => {
      if(lower>.5) g.clip(looseGrip)
      const outline=new Path2D()
      for(let i=0;i<=columns;i++) outline.lineTo(...point(i,0))
      for(let i=1;i<=rows;i++) outline.lineTo(...point(columns,i))
      for(let i=columns-1;i>=0;i--) outline.lineTo(...point(i,rows))
      for(let i=rows-1;i>=0;i--) outline.lineTo(...point(0,i))
      outline.closePath()
      save(()=>{
        g.translate(3,7-4*settle)
        paint(outline,'#24131936')
      })
      paint(outline,lin(100,1010,300,1110,'#fff2d050','#bcecff33','#e4faff54','#a2caeb27'),'#ffeacc9c',1.6)
      save(() => {
        g.clip(outline)
        for(let j=1;j<columns;j++){
          const seam=new Path2D()
          for(let k=0;k<=rows;k++)seam.lineTo(...point(j,k))
          paint(seam,null,j%3?'#ecfaff37':'#fffce966',j%3?1:2.5)
        }
        for(let i=0;i<columns*rows;i++){
          const [cx,cy]=center(i)
          const last=route.indexOf(i)
          const ago=(pose.index-last+route.length)%route.length
          const spent=last>=0 && (ago===0 ? sincePop>=0 : ago<=pose.step && ago<route.length-1)
          const squeeze=i===cell ? contact : 0
          const r=8.9+.35*sin(i*7)
          if(!squeeze && !drop){
            const half=12*r/8.9
            pic(idlePockets[spent ? 1 : 0],cx-half,cy-half,2*half,2*half)
            continue
          }
          at(cx,cy,mix(-.21,.12,drop),1,()=>{
            g.scale(1-.12*drop-.08*settle,1-.32*drop-.14*settle*(1-i%columns/columns))
            if(squeeze) return pocketDetail(r,r*(spent ? .76 : .94-.22*squeeze),spent)
            const half=12*r/8.9
            g.rotate(.21)
            pic(idlePockets[spent ? 1 : 0],-half,-half,2*half,2*half)
          })
        }
      })
    })
    alpha(1-lower,()=>{
      g.clip(armEdge)
      save(() => {
        g.clip(thumbMask)
        pic(desk,0,0,941,1672)
      })
      // Bend the index at the knuckle as the wrist follows the target.
      const kx=x+41, ky=y-25-5*contact
      const wx=x+81, wy=y-23+lift*.28
      oval(x+5,y+lift+3,16+lift*.3,6,'#301a204e')
      // The remaining fingers curl behind the index and meet the thumb.
      at(wx,wy,0,1,()=>{
        paint('M-42 12 Q-38 2 -20 3 L-6 13 L-7 41 L-22 42 Q-29 42 -32 34 Q-39 34 -40 26 Q-48 24 -42 12Z',
          lin(-37,8,-18,39,'#64301e','#a65830','#6c341f'),'#281518',2.5)
        paint('M-41 25 Q-39 17 -30 15 L-19 20 M-33 34 Q-31 26 -25 25 L-17 29',null,'#52251b',2)
        paint('M-38 22 Q-34 16 -30 18 M-30 31 Q-28 27 -25 28',null,'#d0844a',1.6)
      })
      const hand=new Path2D(`M380 ${wy+54} L${wx+8} ${wy-10}
        Q${wx} ${wy-15} ${wx-13} ${wy-9}
        Q${wx-24} ${wy-7} ${kx} ${ky-4} Q${kx-8} ${ky-3} ${x+15} ${y-13}
        L${x-3} ${y-3} C${x-10} ${y+4} ${x} ${y+8} ${x+11} ${y+4}
        Q${x+20} ${y+1} ${kx} ${ky+15}
        Q${wx-24} ${wy+9} ${wx-15} ${wy+13} Q${wx-3} ${wy+26} ${wx-14} ${wy+38}
        Q${wx-28} ${wy+32} ${wx-37} ${wy+26}
        C${wx-49} ${wy+21} ${wx-54} ${wy+35} ${wx-43} ${wy+43}
        Q${wx-9} ${wy+68} ${wx+16} ${wy+65} L371 ${wy+87}Z`)
      paint(hand,lin(wx,wy-11,wx-19,wy+68,'#ffce94','#d88a52','#ac5f37','#733821'),'#1a1015',2.6)
      save(()=>{
        g.clip(hand)
        paint(`M${x-2} ${y-2} L${kx} ${ky} L${wx} ${wy-9} L367 ${wy+47}`,null,'#ffe0ad',3)
        oval(wx-40,wy+35,5,7,'#e4a371','#89432a',1.3,-.55)
        line(x+20,y-11,x+23,y-9,'#aa6036',1.3)
        line(x+23,y-13,x+25,y-11,'#aa6036',1.1)
        paint(`M${wx-34} ${wy+29} Q${wx-19} ${wy+42} ${wx-12} ${wy+39}`,null,'#ffba72',1.9)
        paint(`M${wx-20} ${wy+15} Q${wx-3} ${wy+21} ${wx-7} ${wy+34} L${wx-17} ${wy+29}Z`,'#713721')
        line(wx-15,wy+14,wx-10,wy+6,'#8f4d34',1.5)
      })
      if(t===0 && sincePop>=0 && sincePop<200){
        const u=sincePop/200
        alpha(1-u,()=>at(a[0],a[1],0,1,()=>{
          for(const angle of [2.7,3.9,4.55,1.4]){
            const r=10+u*16
            line(r*cos(angle),r*sin(angle),(r+7)*cos(angle),(r+7)*sin(angle),'#fff7ca',2.6)
          }
        }))
      }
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
  // Only the apartment lights change slowly. Keep the aircraft, clouds,
  // blinking beacons and traffic on the display clock.
  function windows(l) {
    idleLights ??= { image: createCanvas(840,320), next: -1 }
    if (l >= idleLights.next) {
      const output = g
      g = idleLights.image.getContext('2d')
      g.clearRect(0,0,840,320)
      save(() => {
        g.translate(-80,-320)
        g.globalAlpha = cfg.cityLights
        paintWindows(l)
      })
      g = output
      idleLights.next = l + cfg.idleCache.windowsMs / 1000
    }
    save(() => {
      g.globalAlpha = 1 - go(2.88,4.55)
      pic(idleLights.image,80,320,840,320)
    })
  }
  function paintWindows(l) {
    cityLife(l)
    for (let i = 0; i < litWindows.length; i++) {
      const [wx, wy, w, h] = litWindows[i],
        on = smooth(4 * sin(l * (0.28 + (i % 4) * 0.12) + i * 2.394))
      const c = i % 4 === 0 ? '#9de6ff' : '#ffcf75'
      rect(wx, wy, w, h, '#11263970')
      if (on) alpha(on, () => rect(wx, wy, w, h, c + 'd9'))
      if (on) halo(wx + w / 2, wy + h / 2, 2.3 * h, c, 0.34 * on)
    }
  }
  function sky() {
    const l = idle
    const fade = 1 - go(2.88, 4.55)
    if (!fade) return
    save(() => {
      if (!endingOnly) g.clip(windowMask)
      // Blue haze fades above the roofs. Keep the horizon and the road dark.
      alpha(cfg.skyHaze * fade, () => {
        rect(-1600, -900, 4000, 1265, lin(0, 0, 0, 365, '#28416780', '#2b4264', '#2d4764', '#1f364b00'))
      })
      alpha(fade, () => nightSky(l))
      alpha(cfg.cityLights * fade, () => {
        windows(l)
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
  function ribbon(u, d, unit, j, glide, level, car, w, h) {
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
    let left=x, right=x, top=y, bottom=y
    for (let k = 0; k <= n; k++) {
      samples(u - (span * d * k) / n, p)
      left=min(left,p[0])
      right=max(right,p[0])
      top=min(top,p[1])
      bottom=max(bottom,p[1])
      path.lineTo(p[0], p[1])
      a.lineTo(p[0] + p[5] * 3.72, p[1] + p[6] * 3.72 - 1.8 * p[2])
      b.lineTo(p[0] - p[5] * 3.72, p[1] - p[6] * 3.72 - 1.8 * p[2])
    }
    // Fit the stretching trails into their existing slots, including the
    // headlight halos. Keep the head anchored to the live lane sample.
    car.w = max(w,right-left+64)
    car.h = max(h,bottom-top+40)
    car.ox = car.w/2 + (glide ? x-(left+right)/2 : 0)
    car.oy = car.h/2 + (glide ? y-(top+bottom)/2 : 0)
    g.translate(car.x,car.y)
    g.scale(w/car.w,h/car.h)
    g.translate(car.ox-x,car.oy-y)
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
  // Each idle trail spans at most 46 x 22 road pixels plus the glow.
  // Finish all atlas writes before sampling it on the display canvas.
  function traffic(glide = go(1.61, 3.79)) {
    const fade = 1 - go(3.14, 4.74)
    if (!fade) return
    const w = 120, h = 72
    if (!idleCars) {
      const atlas = createCanvas(8*w, 8*h)
      idleCars = { atlas, lanes: vehicles.map((lane,j) => lane.map((phase,i) => ({
        phase, i, x: (i%8)*w, y: (4*j+floor(i/8))*h, p: [], until: -1,
      }))) }
    }
    const {atlas, lanes} = idleCars
    const output = g
    g = atlas.getContext('2d')
    g.lineCap = g.lineJoin = 'round'
    const stale = []
    for (const [j,lane] of lanes.entries()) {
      const d = j ? -1 : 1, offset = idle / (j ? 40.6 : 37.8)
      for (const car of lane) {
        const {phase,p} = car
        const u = (2 + phase + (offset % 1)*d) % 1
        car.gate = smooth((u-.016)*18)*smooth((1-u)*35)
        if (!car.gate) continue
        laneSamples[j](u,p)
        // Translate every frame. Refresh the shape sooner on tight bends.
        if (idle < car.until && abs(p[3]-car.dx)+abs(p[4]-car.dy)<.06 &&
            abs(u-car.u)<.005 && abs(glide-car.glide)<.055) continue
        stale.push({car,u,d,j})
      }
    }
    // In the ending every trail shortens at once. Repaint the oldest few per frame. The others
    // keep moving with their last shape, and new ones appear while the mist covers the city.
    if (endingOnly && stale.length > 14) stale.sort((a,b) => a.car.until-b.car.until).length = 14
    for (const {car,u,d,j} of stale) {
      const {i,x,y,p} = car
      car.glide = glide
      car.dx = p[3]
      car.dy = p[4]
      car.u = u
      const stagger = car.until < 0 ? (1+i%8)/8 : 1
      car.until = idle + stagger * cfg.idleCache.trailsMs / 1000
      g.clearRect(x,y,w,h)
      save(() => {
        ribbon(u,d,i,j,glide,mix(cfg.trafficLights,1.07,glide),car,w,h)
      })
    }
    g = output
    lanes.forEach((lane,j) => save(() => {
      g.clip(laneClips[j])
      if (glide > 0) g.globalCompositeOperation = 'lighter'
      for (const {gate,x,y,p,ox,oy,w:dw,h:dh,until} of lane) {
        if (!gate || until < 0) continue
        g.globalAlpha = gate * fade
        g.drawImage(atlas,x,y,w,h,p[0]-ox,p[1]-oy,dw,dh)
      }
    }))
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
  let smallParcel
  function distantBox(x, y, s, phase) {
    smallParcel ??= still(566,1006,()=>{
      g.clip(parcelShape)
      pic(closedRef,0,0,566,1006)
      paint(parcelShape,'#08243886')
    },.5)
    at(x, y + sin(idle * 1.2 + phase) * 5, 0.022 * sin(idle + phase), s, () => {
      pic(smallParcel,-283,-574,566,1006)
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
  // Keep the capture in portrait units, independent of the live viewport width.
  let sheetImage
  function captureSheet() {
    const w = board.height * 9/16
    const room = Math.ceil(w*(parcelScale-1)/2)
    sheetImage ??= createCanvas(w + 2*room, board.height)
    const layer = sheetImage.getContext('2d'), carton = document.getElementById('flaps')
    const pad = (1 - parcelScale) / 2
    layer.clearRect(0, 0, sheetImage.width, sheetImage.height)
    if (carton && board.width < sheetImage.width)
      layer.drawImage(carton, room + w*pad, board.height*pad, w*parcelScale, board.height*parcelScale)
    layer.drawImage(board, (sheetImage.width-board.width)/2, 0)
  }
  function picSheet(x, y, w, h) {
    const extra = w * (sheetImage.width / (sheetImage.height*9/16) - 1) / 2
    pic(sheetImage, x - extra, y, w + 2*extra, h)
  }
  function playingBox() {
    // The captured board already includes the enlarged parcel.
    if (!sheetImage) captureSheet()
    const w = 566 / parcelScale, h = 1006 / parcelScale
    picSheet(283 - w/2, 574 - h/2, w, h)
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
  const cutAt = cfg.cutAtMs / 1000
  const openAt = cfg.openAtMs / 1000
  const arrival = 8.32, turnAt = arrival + 0.4, overheadAt = cfg.overheadAtMs / 1000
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
  // Light follows the cut, leaving the blade and its direction cue readable.
  function seamLight(start, tip, end, y, progress) {
    const pulse = .5 + .5*sin(idle*2.9)
    save(() => {
      g.globalCompositeOperation = 'screen'
      const mid = (start+end)/2
      g.translate(mid,y)
      g.scale(1,.13)
      dot(0,0,238,rad(0,0,238,'#ffdd72da','#ffab3188','#ff810000'))
    })
    const center = progress ? tip : mix(start+66,end-66,pulse)
    halo(center,y,35,'#ffc13e',.62)
    if (progress === 0) {
      const glow = lin(center-66,y,center+66,y,'#ff9b0000','#fffaa4','#ff9b0000')
      line(center-66,y,center+66,y,glow,12)
      halo(center,y,18,'#fffac0',.85)
    }
    if (tip <= start) return
    const width = 18+30*progress
    rect(start,y-width,tip-start,2*width,lin(0,y-width,0,y+width,
      '#ff940000','#ffc12e66','#ffffbcfa','#ffba2266','#ff940000'))
    line(start,y,tip,y,'#fff9c8',3+3*progress)
  }
  function cutScene(progress,automatic) {
    const enter = go(overheadAt, cutAt), exit = go(openAt, openAt + 0.48)
    const start = 90 * 720 / 566, end = 720 - start, y = 574 * 1280 / 1006
    const tip = mix(start, end, progress)
    if (progress > 0) alpha(1 - exit, () => {
      line(start, y + 4, tip, y + 4, '#fff0bf', 3)
      line(start, y, tip, y, '#472210', 7)
    })
    if (exit >= 1) return
    if (family) alpha(enter*(1-exit), () => seamLight(start,tip,end,y,progress))
    alpha(enter * (1 - exit), () => {
      if (!automatic && progress < 1) {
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
  // During the dissolve the light follows the fixed road. Retain the
  // original arc distances for the moving pulses and every fourth sample
  // for the strands. The unfolding stream still uses the full spline.
  const streetStrands = streetLanes.map(lane => lane.filter((_,i) => i % 4 === 0))
  const openLanes = flowLanes.map(lane => flowGeometry(lane, 1))
  function strandPath(points,unfold,strand,travel,near=Infinity) {
    const wave = new Path2D()
    const phase = strand * 2.4
    const offset = travel * (0.7 + strand * 0.093)
    for (const p of points) {
      if (p.y > near+20) break
      const width = (0.26 + 1.27 * unfold) * sat((p.y - 424) / 195)
      const bend = (strand - 3) * 1.78 + 3.1 * sin((p.dist - offset) * 0.021 + phase)
      const delta = bend * width
      wave.lineTo(p.x + delta * p.nx, p.y + delta * p.ny)
    }
    return wave
  }
  function flowLane(j, unfold, points, bake) {
    const { glow } = colors[j]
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
      const wave = strandPath(unfold === 0 ? streetStrands[j] : points,unfold,strand,travel)
      alpha(0.25, () => paint(wave, null, haze, 0.72))
      alpha(0.045, () => paint(wave, null, haze, 5.6))
      if (bake) {
        // Moving dashes bypass the offscreen mask. Fade their tips at the
        // same horizon so a dash never starts abruptly above the river.
        const color = strand % 3 ? colors[j].core : colors[j].hot
        const ink = color + (strand % 3 ? '6b' : '91')
        const near = unfold ? 956 : 705
        const fade = g.createLinearGradient(0,425,0,near)
        fade.addColorStop(0,color+'00')
        fade.addColorStop(24/(near-425),ink)
        fade.addColorStop(1-(78+20*unfold)/(near-425),ink)
        fade.addColorStop(1,color+'00')
        riverWaves[j][strand] = {wave,fade}
      }
      else movingDash(j, strand, wave, travel)
    }
    if (!bake) flowPulses(j,points)
    // Put the ink behind the lights, inside the same feathered mask.
    alpha(unfold, () => {
      g.globalCompositeOperation = 'destination-over'
      alpha(0.28, () => paint(spine, null, laneInk[j], 23))
      alpha(0.54, () => paint(spine, null, laneInk[j], 10))
    })
  }
  function movingDash(j, strand, wave, travel, fade) {
    const {core,hot} = colors[j]
    g.setLineDash([32 + strand * 6, 126 + 18 * strand, 3, 63 + strand * 11])
    g.lineDashOffset = -travel * (0.7 + strand * .093) - strand * 2.4 * 38
    paint(wave, null, fade ?? (strand % 3 ? core + '6b' : hot + '91'), strand % 3 ? .8 : 1.05)
    g.setLineDash([])
  }
  function flowPulses(j,points,near) {
    const { glow, core, hot } = colors[j]
    const travel = idle * cfg.flowSpeed[j]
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
      const edge = near ? sat((near-y)/90)*sat((y-425)/24) :
        points === streetLanes[j] ? sat((705-y)/78)*sat((y-425)/24) : 1
      if (!edge) continue
      alpha(edge * smooth(d / 55) * smooth((end - d) / 40), () => {
        const trail = lin(x, y, tip.x, tip.y, core, glow + '85', glow + '00')
        alpha(0.21, () => paint(tail, null, trail, 7 * size))
        paint(tail, null, trail, 1.6 * size)
        lampGlow(x, y, 17 * size, 11 * size, j ? 2 : 0, 0.65)
        dot(x, y, 2.15 * size, hot)
      })
    }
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
  // The intro camera stops moving once the river opens. Reuse the masked
  // riverbed until the game takes ownership of the same light layer.
  let cachedLanes = null
  const riverWaves = [[],[]]
  const sparks = Array.from({length: 12}, (_,i) => still(36,36,()=>{
    if (i < 9) halo(18,18,7+i,'#ffc374',.47)
    dot(18,18,.9+i%3*.6,'#ffe8ad')
  }))
  const introLanes = flowLanes.map(lane => lane.filter((_,i) => i % 4 === 0))
  function drawRiver(view, bake) {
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
            unfold === 1 ? openLanes[j] : flowGeometry(introLanes[j], unfold)
          alpha(1 - spill, () => {
            g.clip(laneClips[j])
            flowLane(j, unfold, points, bake)
          })
          alpha(spill, () => flowLane(j, unfold, points, bake))
        }
      })
      // Feather the entire light field, including moving heads and wakes.
      // The near edge stays inside the monitor mask until the city dissolves.
      g.globalCompositeOperation = 'destination-in'
      const near = mix(705, 956, family ? unfold : go(4.82, 6.4))
      const mask = g.createLinearGradient(0, y + 425 * sy, 0, y + near * sy)
      mask.addColorStop(0, '#fff0')
      mask.addColorStop(24 / (near - 425), '#fff')
      mask.addColorStop(1 - (78 + 20 * unfold) / (near - 425), '#fff')
      mask.addColorStop(1, '#fff0')
      rect(0, 0, 720, 1280, mask)
      // The widest glow touches the stage edge. Let it die out there instead of ending in a line.
      if (margins && unfold === 1) {
        const sides = g.createLinearGradient(0, 0, 720, 0)
        for (const [stop, color] of [[0,'#fff0'],[.012,'#fff4'],[.035,'#fff'],[.965,'#fff'],[.988,'#fff4'],[1,'#fff0']])
          sides.addColorStop(stop, color)
        rect(0, 0, 720, 1280, sides)
      }
    })
    g = scene
  }
  // During the pan the river changes every frame. Feather the strokes
  // directly instead of compositing a full-screen mask on every redraw.
  function unfoldingRiver({x,y,sx,sy,unfold}) {
    g.translate(x,y)
    g.scale(sx,sy)
    const near = mix(705,956,family ? unfold : go(4.82,6.4))
    function feather(color) {
      const gradient = g.createLinearGradient(0,425,0,near)
      gradient.addColorStop(0,color+'00')
      gradient.addColorStop(24/(near-425),color)
      gradient.addColorStop(1-(78+20*unfold)/(near-425),color)
      gradient.addColorStop(1,color+'00')
      return gradient
    }
    const lanes = introLanes.map(lane=>flowGeometry(lane,unfold))
    for (const [j,points] of lanes.entries()) {
      const spine = new Path2D()
      for (const p of points) spine.lineTo(p.x,p.y)
      const ink = feather(laneInk[j]), light = feather(colors[j].glow)
      alpha(.28*unfold,()=>paint(spine,null,ink,23))
      alpha(.48*unfold,()=>paint(spine,null,ink,10))
      alpha(.06,()=>paint(spine,null,light,34))
      alpha(.13,()=>paint(spine,null,light,12))
    }
    for (const [j,points] of lanes.entries()) {
      const travel = idle * cfg.flowSpeed[j]
      const core = feather(colors[j].core), hot = feather(colors[j].hot)
      for (let strand=0;strand<7;strand++) {
        const wave = strandPath(points,unfold,strand,travel,near)
        alpha(.78,()=>movingDash(j,strand,wave,travel,strand%3 ? core : hot))
      }
      flowPulses(j,points,near)
    }
  }
  function memoryFlow(view) {
    const {x,y,sx,sy,unfold} = view
    const fixed = unfold === 1 && (family || t >= 6.4)
    // Before the river unfolds the camera moves, but the road geometry
    // does not. Cache in road coordinates so the lights track that zoom.
    const street = unfold === 0 && t < 4.74
    const lanes = street ? streetLanes : fixed ? openLanes : null
    const zoom = 720 / 440
    const opening = master !== board && unfold >= .125 && !fixed
    if (opening) cachedLanes = null
    else if (!lanes || cachedLanes !== lanes) {
      drawRiver(street ? {x:-136*zoom,y:-400*zoom,sx:zoom,sy:zoom,unfold:0} : view, !!lanes)
      cachedLanes = lanes
    }
    save(() => {
      if (opening) return unfoldingRiver(view)
      if (t < 3.32) g.globalCompositeOperation = 'lighter'
      if (street) {
        const h = lightLayer.height * 320 * zoom / 1280
        g.drawImage(lightLayer,0,0,lightLayer.width,h,x+136*sx,y+400*sy,440*sx,320*sy)
      } else pic(lightLayer, 0, 0, 720, 1280)
      if (lanes) {
        g.translate(x,y)
        g.scale(sx,sy)
        for (let j = 0; j < 2; j++) {
          const travel = idle * cfg.flowSpeed[j]
          riverWaves[j].forEach(({wave,fade},i) => movingDash(j,i,wave,travel,fade))
          flowPulses(j,lanes[j])
        }
      }
    })
    alpha(unfold, () => {
      const opacity = g.globalAlpha
      for (let i = 0; i < 78; i++) {
        const x = 25 + (i * 197.7) % 670
        const y = 1280 - (idle * (9 + i % 7) + i * 81.2) % 1280
        g.globalAlpha = opacity * (0.39 + 0.36 * sin(i + idle * 1.7))
        pic(sparks[i%4 === 0 ? i%9 : 9+i%3],x-18,y-18,36,36)
      }
      g.globalAlpha = opacity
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
  const printGlow = still(372,372,()=>halo(186,186,186,'#8aa7a9',.08),.25)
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
              pic(printGlow,-186,-186,372,372)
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
  // The fog moves only inside the stage. With side margins it thins out before the join,
  // so the wide background shows no column. Low resolution is enough for something this soft.
  const fogLayer = createCanvas(240, 427), fogEdge = createCanvas(240, 1)
  let margins = false
  {
    const ctx = fogEdge.getContext('2d'), fade = ctx.createLinearGradient(0, 0, 240, 0)
    for (const [stop, color] of [[0,'#0000'],[.06,'#0002'],[.24,'#000'],[.76,'#000'],[.94,'#0002'],[1,'#0000']])
      fade.addColorStop(stop, color)
    ctx.fillStyle = fade
    ctx.fillRect(0, 0, 240, 1)
  }
  function driftFog(front) {
    if (!margins) return fogBanks(front)
    const output = g
    g = fogLayer.getContext('2d')
    g.setTransform(1, 0, 0, 1, 0, 0)
    g.clearRect(0, 0, 240, 427)
    save(() => {
      g.scale(240 / 720, 427 / 1280)
      fogBanks(front)
    })
    save(() => {
      g.globalCompositeOperation = 'destination-in'
      g.drawImage(fogEdge, 0, 0, 240, 427)
    })
    g = output
    pic(fogLayer, 0, 0, 720, 1280)
  }
  function fogBanks(front) {
    const amount = go(3.7, 4.97) * (1 - go(arrival, overheadAt) * 0.72)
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
  const sharpBox = !endingOnly && still(566, 1006, () => rotateParcel(0))
  const softBox = !endingOnly && still(566, 1006, () => {
    g.filter = 'blur(3px)'
    pic(sharpBox)
  }, 0.25)
  // Keep the shadow on the current while the parcel coasts, dips and lifts.
  const flecks = [0,1,2].map(i=>still(24,24,()=>{
    halo(12,12,11,'#ffc560',.58)
    dot(12,12,1.5+i*.55,'#ffeac6')
  }))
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
          pic(flecks[i%3],dx-12,dy-12,24,24)
        })
      }
    })
  }
  let parcelShadow
  function dream(cut, view, returning = false, reel = null, automatic = false) {
    const approaching = reel && t < overheadAt
    const approach = approaching ? go(reel.parcelStart,overheadAt) : 1
    const d = parcelDistance(t), turn = approaching ?
      go(overheadAt - cfg.filmExit.approachMs/1000 - .18,overheadAt) : go(turnAt, overheadAt)
    const settle = bump(t, arrival - 0.15, arrival + 0.13, arrival + 0.13, turnAt + 0.06)
    const attention = go(6.2, arrival)
    for (let i = returning ? 0 : 3; i >= 1; i--) {
      const behind = d - 422 * i
      const depth = sat((behind - 300) / 1220)
      alpha((0.63 - 0.32 * attention) * smooth(depth * 3) * (1 - turn), () => {
        const p = onStream(behind, view), size = 0.1 + 0.33 * depth
        distantBox(p.x, p.y - 124 * size, size, i)
      })
    }
    const focus = approaching ? 1 : smooth((d - 742) / 795)
    const opacity = approaching ? go(reel.parcelStart,reel.parcelStart+.4) :
      family ? go(4.86, 5.34) : go(4.89, 5.79)
    const scale = approaching ? mix(.24,.84,approach) : mix(0.19, 0.84, sat((d - 710) / 1140))
    const p = approaching ? {x:360,y:640+124*scale+90*approach} : onStream(d, view)
    const arc = sin(PI * turn)
    const x = mix(p.x, 360, turn) + 17 * arc
    const drift = 4 * sin(idle * 2.5) * (1 - go(7.72, arrival))
    const y = mix(p.y - 124 * scale + drift + 12 * settle, 574 * 1280 / 1006, turn) - 22 * arc - 71 * (720 / 566) * go(13, 14.7)
    // Leave room for the box to keep growing as the lid turns face-on.
    const size = approaching ? mix(.24,720/566,approach**1.55) : mix(scale,720/566,turn)
    const s = size * mix(1, parcelScale, go(13, 14.7))
    const bank = 0.068 * bump(d, 772, 979, 1010, 1230) - 0.07 * bump(d, 1350, 1500, 1540, 1760)
    const tilt = bank + 0.026 * settle + 0.017 * sin(idle * 2.2) * (1 - attention)
    alpha(smooth((turn - 0.92) / 0.08) * (1 - go(openAt, openAt + 0.6)), () => {
      parcelShadow ??= still(880,880,()=>{
        halo(440, 426, 433, '#df9254', 0.17)
        for (let i = 1; i <= 7; i++)
          rect(195 - 5 * i, 187 - 3 * i, 490 + 10 * i, 536 + 7 * i, '#010d1c17', null, 0, 15 + 3 * i)
      },.5)
      pic(parcelShadow,x-440,y-440,880,880)
    })
    alpha(opacity * focus * (1 - turn), () => {
      halo(x, y, 350 * scale, '#ffc674', 0.13 + 0.25 * attention + 0.21 * settle)
      landingLight(p.x, p.y + 8, scale, settle)
    })
    // Let the star appear before the parcel resolves out of the mist.
    if (family) alpha(bump(t,4.87,5.18,5.44,6.26), () => {
      at(x,y,tilt,s, () => {
        halo(-51,32,174,'#ffc341',.7)
        at(-51,32,0,1.45, () => {
          paint('M0 -31L10 -10L33 -7L16 9L20 31L0 20L-20 31L-16 9L-33 -7L-10 -10Z','#fff3ac','#ffb942',3)
        })
      })
    })
    alpha(opacity, () => at(x, y, tilt, s, () => {
      g.translate(-283, -574)
      alpha(0.89 * (1 - focus), () => pic(softBox, 0, 0, 566, 1006))
      alpha(focus, () => {
        if (turn === 0) pic(sharpBox)
        else if (turn < 1) rotateParcel(turn)
        else if (t < openAt) sealedLid(boardCorners)
        else openParcel()
        stickerLight(232, 606, bump(t, 7.87, arrival + 0.08, arrival + 0.14, turnAt))
      })
    }))
    if (!returning) alpha(1 - focus, () => driftFog(true))
    if (t < overheadAt) return
    cutScene(cut,automatic)
    if(automatic)return
    alpha(go(overheadAt, cutAt) * (1 - go(openAt, openAt + 0.19)), () =>
      hint(tr('Kéo dao sang phải để mở hộp')))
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
      if (tr('Ngủ') !== 'Sleep') {
        rect(218,1468,502,123,lin(0,1468,0,1591,'#ffdb76','#ffc13d','#f9aa22'),null,0,62)
        paint('M371 1487A46 46 0 1 0 409 1550A40 40 0 0 1 371 1487Z','#562c15')
        caption(tr('Ngủ'), 515, 1530, 84, '#562c15')
      }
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
  // Cover the baked-in sample sheet on the two resting cels with kraft flaps.
  function cartonLid(){
    paint('M13 1159L154 1117L256 1174L111 1221Z',lin(43,1134,193,1203,'#ffbf69','#cc7e38','#a65b2a'),'#502a19',2)
    paint('M55 1183L196 1140L212 1149L70 1193Z','#432319')
    save(()=>{
      g.clip(new Path2D('M55 1183L196 1140L212 1149L70 1193Z'))
      for(let j=0;j<8;j++){
        const x=66+19*j, y=1187-5.8*j
        oval(x,y,9,6,'#8b7770','#bca18b',1,-.3)
        oval(x-2,y-2,2.6,1.3,'#ffe5b9')
      }
    })
    paint('M14 1159L154 1118L195 1140L53 1184Z',lin(75,1137,96,1178,'#ffc06c','#d2823e'),'#ffe3a5',1.6)
    paint('M70 1193L213 1148L255 1174L111 1219Z',lin(148,1161,160,1205,'#efac58','#bc6c32'),'#ffd18b',1.5)
    paint('M79 1141L94 1136L136 1159L120 1164Z M139 1172L155 1167L196 1192L180 1197Z','#ffe4b271')
  }
  function room(cam) {
    save(() => {
      g.translate(cam.x, cam.y)
      g.scale(cam.s, cam.s)
      const {nodMs,restMs,blendMs}=cfg.sleepPose
      const lower=smooth((t*1000-nodMs)/blendMs)
      const asleep=smooth((t*1000-restMs)/blendMs)
      if(lower<1) pic(desk,0,0,941,1672)
      if(asleep<1) alpha(lower,()=>pic(nod,0,0,941,1672))
      alpha(asleep,()=>pic(rest,0,0,941,1672))
      if (t < 1.42) {
        alpha(lower,cartonLid)
        deskWrap(lower)
      } else if (cam.y + 900*cam.s < 1280) {
        // The sheet has settled. Preserve this particular grip and popped
        // pattern as the camera rises, without redrawing all 72 pockets.
        restingSheet ??= still(470,340,()=>{
          g.translate(0,-900)
          cartonLid()
          deskWrap(1)
        })
        pic(restingSheet,0,900,470,340)
      }
      // Keep the original skyline and road exactly aligned with the traffic.
      save(() => {
        g.clip(new Path2D('M0 0H941V540H540V620H0Z'))
        pic(skyline, 0, 0, 941, 1672)
      })
      editor()
      save(() => {
        g.translate(24,-43)
        alpha(1 - go(2.35, 3.48), coffee)
      })
      sky()
      save(() => {
        if(lower<1) g.clip(new Path2D('M0 0H941V643H340L300 703H0Z'))
        traffic()
      })
      alpha(1 - go(0, 0.49), overlay)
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
          const trio=ids.length===3
          const x = trio? [264,144,384][i] : pair ? 160 + i*230 : 264, y = trio?(i?318:161):pair ? 280 - i*28 : 253
          const size = trio?190:pair ? 244 : 325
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
      if(ids.length===3){
        g.font='bold 21px "Segoe UI", sans-serif'
        caption(title,283,515,Math.min(21,21*380/g.measureText(title).width),'#603921')
      }else caption(title,268,515,ids.length>1?30:42,'#603921')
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
  const sideMist = still(180,320,()=>pic(mist,0,0,180,320),1)
  let panorama
  if (endingOnly) return {drawReturn, resizeReturn}
  // Keep the portrait stage and all hit targets unchanged. Paint the side
  // margins once per viewport size, independently of the animation loop.
  const stage = document.getElementById('stage')
  const scenery = createCanvas(1,1), night = createCanvas(1,1)
  for (const layer of [scenery,night]) {
    layer.className = layer === night ? 'scenery night' : 'scenery'
    layer.setAttribute('aria-hidden','true')
    if (layer === scenery || cfg.desk) stage.before(layer)
  }
  // The separate intro canvas uses this layer for artwork outside the portrait frame.
  const reach = createCanvas(1, 1), reachG = reach.getContext('2d')
  let reachSide = 0
  reach.id = 'reach'
  reach.setAttribute('aria-hidden','true')
  if (master !== board) master.after(reach)
  function moving(fn) {
    if (!margins || cfg.desk) return fn()
    const output = g
    g = reachG
    g.setTransform(1, 0, 0, 1, 0, 0)
    g.clearRect(0, 0, reach.width, reach.height)
    save(() => {
      const q = reach.height / 1280
      g.scale(q, q)
      g.translate(reachSide, 0)
      g.lineCap = g.lineJoin = 'round'
      fn()
    })
    g = output
  }
  function resizeReach(side, height) {
    reachSide = min(280, floor(side))
    const q = min(1.25, height * (window.devicePixelRatio || 1) / 1280)
    const w = round((720 + 2*reachSide) * q), h = round(1280 * q)
    // Setting a size clears the canvas, so leave a paused picture alone when nothing changed.
    if (reach.width !== w || reach.height !== h) Object.assign(reach, {width: w, height: h})
    reach.style.left = -reachSide / 7.2 + '%'
    reach.style.width = 100 + reachSide / 3.6 + '%'
  }
  // Bounds are relative to the host, which can be shorter than the window
  // when the review timeline is visible.
  function paintScenery(surface, bounds, w=surface.clientWidth, h=surface.clientHeight) {
    if (!w || !h || !bounds.width || !bounds.height) return
    const edge = max(bounds.left,w-bounds.left-bounds.width)
    const wide = edge >= 1
    if (wide !== margins) cachedLanes = null
    margins = wide
    const extra = endingOnly ? max(0,bounds.top,h-bounds.top-bounds.height) : 0
    if (!endingOnly && !wide && extra < 1) {
      surface.width = surface.height = 1
      return
    }
    const scale = bounds.height/1280
    const res = endingOnly ? 1 : Math.min(1,2048/w)
    surface.width = round(w*res)
    surface.height = round(h*res)
    const prev = g
    g = surface.getContext('2d')
    g.scale(res,res)
    g.translate(bounds.left,bounds.top)
    g.scale(bounds.width/720,scale)
    const side = Math.ceil(edge*720/bounds.width)+2
    const pad = Math.ceil(extra/scale)
    rect(-side,-pad,720+side*2,1280+2*pad,rad(360,650,685,...cfg.memoryColors))
    for (const direction of wide ? [-1,1] : []) save(()=>{
      g.translate(direction<0 ? 0 : 720,0)
      g.scale(direction,1)
      // Continue the mist at its original intensity along the join.
      alpha(.15,()=>{
        g.globalCompositeOperation = 'screen'
        if (direction>0) {
          g.translate(720,0)
          g.scale(-1,1)
        }
        pic(sideMist,0,0,720,1280)
      })
      const shade = lin(0,0,Math.max(500,side),0,'#073f5900','#0a53742e','#072d5170')
      rect(0,-pad,side,1280+2*pad,shade)
      for (let i=0;i<side/12;i++) {
        // Golden-ratio steps scatter the lights without lining them up in rows.
        const x = 12+(i*.618034+(direction>0 ? .37 : 0))%1*(side-12), y = (i*i*.7548777+i*.31+direction*.17+1)%1*1280
        if (i%8===3) {
          oval(x,y,13,9,'#d0fff919','#c7fff759',1,-.42)
          dot(x-6,y-2,2,'#fff9df95')
        } else {
          if (i%4===1) halo(x,y,14,'#ffda8f',.32)
          dot(x,y,1+i%3*.6,'#fff1bc85')
        }
      }
    })
    for (let x=1-4*Math.ceil(side/4);x<720+side;x+=4) line(x,-pad,x,1280+pad,'#0756730a',1)
    for (let y=1-4*Math.ceil(pad/4);y<1280+pad;y+=4) line(-side,y,720+side,y,'#f3ffdf0c',1)
    if (endingOnly) pic(memoryBackdrop,0,0,720,1280)
    g = prev
  }
  function resizeReturn(zoom){
    panorama ??= createCanvas(1,1)
    const width=720*zoom, height=1280*zoom
    paintScenery(panorama,{left:(master.width-width)/2,top:(master.height-height)/2,width,height},
      master.width,master.height)
  }
  function paintMemory(){
    if (!panorama) return pic(memoryBackdrop,0,0,720,1280)
    save(()=>{
      g.resetTransform()
      pic(panorama,0,0,master.width,master.height)
    })
  }
  function resizeScenery() {
    const bounds = stage.getBoundingClientRect()
    const w = scenery.clientWidth, h = scenery.clientHeight
    paintScenery(scenery,bounds)
    reach.hidden = !margins || !!cfg.desk
    if (!reach.hidden && master!==board) resizeReach(max(bounds.left,w-bounds.right)*1280/bounds.height,bounds.height)
    if (!margins) {
      night.width = 1
      return
    }
    if (night.isConnected && desk) {
      // Extend the desk's edge colours without duplicating buttons or hands.
      night.width = Math.ceil(w/5)
      night.height = Math.ceil(h/15)
      const ctx = night.getContext('2d')
      ctx.scale(night.width/w,night.height/h)
      for (const [x,width,right] of [[0,bounds.left,false],[bounds.right,w-bounds.right,true]]) {
        if (width<=0) continue
        ctx.drawImage(desk,right ? desk.width-12 : 0,0,12,desk.height,x-6,bounds.top,width+12,bounds.height)
        const a = right ? x : x+width
        const shade = ctx.createLinearGradient(a,0,a+(right?1:-1)*Math.max(120,width),0)
        shade.addColorStop(0,'#07142500')
        shade.addColorStop(.28,'#07142592')
        shade.addColorStop(1,'#071425f5')
        ctx.fillStyle=shade
        ctx.fillRect(x,bounds.top,width,bounds.height)
      }
    }
  }
  const resize = new ResizeObserver(resizeScenery)
  resize.observe(stage)
  resize.observe(document.body)
  // The language sheet and live board share the same mist, lanes and light pulses.
  function drawStream(ctx, seconds, glow = 0, redraw = true) {
    const output = g
    t = cfg.durationMs / 1000
    idle = seconds
    if (!redraw) return
    g = ctx
    paintMemory()
    streamLight(overhead)
    if (glow > 0) alpha(glow * .76, () => {
      g.globalCompositeOperation = 'lighter'
      pic(lightLayer, 0, 0, 720, 1280)
    })
    g = output
  }
  // Ending. Use the same world coordinates for the road and both light
  // lanes. The camera comes back, but the traffic clock still runs forwards.
  function drawReturn(seconds, cam, { unfold, mist, light, glide, city }) {
    if (seconds < idle) idleCars = idleLights = null
    if (unfold === 1 && mist === 1) return drawStream(g, seconds)
    const view=flowView(cam,unfold)
    idle = seconds
    t = 0
    if (mist < 1) save(() => {
      g.translate(view.x, view.y)
      g.scale(view.sx, view.sy)
      if (city) city(g)
      else pic(skyline, 0, 0, 941, 1672)
      sky()
      traffic(glide)
    })
    t = cfg.durationMs / 1000
    alpha(mist, () => {
      paintMemory()
      driftFog(false)
    })
    alpha(light, () => streamLight(view, true))
  }
  function parcels() {
    night.remove()
    releaseRoom()
    smallParcel = riverBackground = null
    parcelShadow = null
    master = board
    g = board.getContext('2d')
    film = family = skyline = desk = nod = rest = menu = mist = parcelArt = null
    t = cfg.durationMs / 1000
    memoryBackdrop.id = 'streamBackdrop'
    memoryBackdrop.setAttribute('aria-hidden','true')
    board.before(memoryBackdrop)
    // The board now spans the window and can carry the animation through to play.
    reach.remove()
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')
    let print, lastSettle
    function stage(thumb,settle,fn) {
      if(settle!==lastSettle){
        board.style.setProperty('--parcel-settle',settle)
        lastSettle=settle
      }
      save(() => {
        const q=board.height/1280
        g.translate((board.width-720*q)/2,0)
        g.scale(q,q)
        const pose=parcelPose(thumb,settle)
        g.translate(pose.x,pose.y)
        g.scale(pose.scale,pose.scale)
        g.lineCap = g.lineJoin = 'round'
        fn()
      })
    }
    return {
      remember(ids, art, title, level) {
        // The board is also our destination after the intro. Cache only the
        // transparent carton to avoid sampling previously painted frames.
        captureSheet()
        print = makePrint(ids, art, title, level)
      },
      prepareParcel: captureSheet,
      interlude(ms, sequence, thumb) {
        const age = sequence.age(ms), quiet = reduced.matches
        const leaving = sequence.phase === 'memory', opening = sequence.phase === 'opening'
        const away = leaving ? 0 : opening ? 1 : smooth(age/680)
        const slide = smooth((age-180)/1280)
        if(!leaving)t = opening ? openAt+age/1000 : mix(4.84,cutAt,sat(age/cfg.nextParcelMs))
        const settle=leaving ? 1-slide : opening ? go(13,14.7) : 0
        const landed=opening && settle===1
        idle = ms / 1000
        g.clearRect(0,0,board.width,board.height)
        stage(thumb,settle,() => {
          if (leaving) {
            showPrint(print, smooth((age-790)/(cfg.memoryReadyMs-790)), 0, quiet)
            if (slide < 1) alpha(quiet ? 1-slide : 1, () => {
              const swing = quiet ? 0 : sin(PI*slide)
              at(360-85*swing,640+(quiet ? 0 : 1070*slide),-.13*swing,1-(quiet ? 0 : .23*slide),
                () => picSheet(-360,-640,720,1280))
            })
            return
          }
          if (print) showPrint(print, 1, away, quiet)
          if (away === 1) print = null
          // Reuse the original bends, lid, blade and flaps without replaying the desk scene.
          if(landed)picSheet(0,0,720,1280)
          else {
            const ready=sequence.canCut(ms) && !sequence.automatic
            const wiggle=ready && !quiet && !sequence.cut ? Math.sin(ms/52)*Math.max(0,1-(ms%2100)/380)*3 : 0
            save(()=>{
              g.translate(wiggle,0)
              dream(sequence.cut, overhead, true, null, sequence.automatic)
            })
            const result=sequence.reward
            if(result && !opening)save(()=>{
              g.globalAlpha*=smooth((age-160)/520)*(1-sequence.cut)
              g.textAlign='center'
              g.lineJoin='round'
              g.strokeStyle='#603114'
              g.lineWidth=10
              function line(text,y,size,color){
                g.font='900 '+size+'px system-ui,sans-serif'
                g.strokeText(text,360,y)
                g.fillStyle=color
                g.fillText(text,360,y)
              }
              line('★'.repeat(result.stars)+'☆'.repeat(3-result.stars),188,79,'#ffde58')
              line(tr('Màn ')+result.level+'  ·  '+result.moves+tr(' lượt')+(result.chain>1?'  ·  ×'+result.chain:''),242,32,'#fff9db')
            })
          }
        })
        return landed
      },
    }
  }

  function streamLight(view, fogCached = false) {
    if (!fogCached) driftFog(false)
    const softness = 1 - 0.32 * go(6.24, arrival) + 0.16 * go(turnAt, overheadAt)
    alpha(go(2.9, 4.35) * cfg.flowBrightness * softness, () => memoryFlow(view))
  }
  // Bake the perforations, image and edge markings once per film cel.
  let film = []
  function filmCel(i, count) {
    // Sheet index, row, row count for original shots 1, 3, 4, 6, 8, 9.
    const [sheet, row, rows] = [
      [0,0,2], [1,0,3], [1,1,3], [1,2,3], [2,0,2], [2,1,2],
    ][i] ?? []
    const sharp = still(672,400, () => {
      rect(1,1,670,398,lin(0,0,672,400,'#51372a','#211d25','#101522','#392820'),'#e6ab62',2,11)
      rect(13,36,646,328,'#080e18','#c68c55',1.5,5)
      if (i < 0) rect(16,40,640,320,'#030407')
      else {
        const image = family[sheet]
        const h = image.height/rows
        g.drawImage(image,0,h*row+2,image.width,h-4,16,40,640,320)
      }
      save(() => {
        g.globalCompositeOperation = 'destination-out'
        for (const y of [10,374]) {
          for (let j=0;j<20;j++) {
            if (y===374 && j>=16) continue
            rect(14+33*j,y,17,16,'#000',null,0,3)
          }
        }
      })
      g.font = 'bold 17px monospace'
      g.fillStyle = '#ffd48f'
      g.fillText('0'+(i+1)+' / 0'+count,550,388)
      paint('M638 374L650 382L638 390Z','#ffd48f')
    },1.25)
    // A tiny copy gives a soft silhouette on mobile without a live blur filter.
    const soft = still(672,400, () => pic(sharp,0,0,672,400),.074)
    return {sharp,soft}
  }
  function familyMemory(reel, view) {
    const {time, stops, leave, duration, pose} = reel
    const arrive = reel.arrive
    const cel = i => film[i+1] ??= filmCel(i,stops.length)
    const depart = smooth((time-leave)/(duration-leave))
    function show(i, x, y, size, angle, visibility, blur, blend = 0) {
      alpha(visibility, () => {
        at(x,y,angle,size, () => {
          rect(-331,-186,662,398,'#0e26314d',null,0,15)
          const {sharp,soft} = cel(i)
          pic(sharp,-336,-200,672,400)
          alpha(blur, () => pic(soft,-336,-200,672,400))
          alpha(blend, () => pic(cel(i+1).sharp,-336,-200,672,400))
          if (i===3) halo(168,69,33,'#ffdc8c',.47+.24*sin(4*idle))
          if (i>=4) halo(-119,122,96,'#ffcb49',.25+.09*sin(idle*5))
          if (i===5) at(-284,146,0,.54, () => stickerLight(0,0,bump(time,leave-.64,leave-.18,leave,leave+.35)))
        })
      })
    }
    if (time < arrive) {
      const travel = smooth(time/arrive)
      const distance = mix(100,1470,travel)
      const p = onStream(distance,view)
      const lock = smooth((travel-.62)/.38)
      const size = mix(.16+.24*travel,1,lock)
      const angle = (1-lock)*(.095*sin(distance*.008)-.03)
      const x = mix(p.x,360,lock), y = mix(p.y,640,lock)
      halo(x,y,478*size,'#ffd578',.3*lock)
      show(-1,x,y,size,angle,smooth(time/.55),.4*(1-lock))
      return
    }
    // The final print enlarges in place while the parcel approaches behind it.
    const i = floor(pose)
    if (i>=0) film[i] = null
    halo(360,640,478,'#ffd578',.3*(1-depart))
    show(i,360,640,mix(1,cfg.filmExit.zoom,depart),0,1-depart,.28*depart,pose-i)
  }
  const compactView = window.matchMedia('(max-width: 540px)')
  let lastMemory = 0, riverBackground, backdropAt = -Infinity
  function drawMemoryBackground(memory,view) {
    // Only distant photos and fog drift slowly. Reuse their composite
    // between updates; the lights and parcels follow the display clock.
    if (memory === 1 && t < overheadAt && !family && compactView.matches) {
      if (!riverBackground || idle-backdropAt >= cfg.idleCache.photosMs/1000) {
        riverBackground ??= createCanvas(540,960)
        const display = g
        g = riverBackground.getContext('2d')
        g.setTransform(.75,0,0,.75,0,0)
        pic(memoryBackdrop,0,0,720,1280)
        memories()
        driftFog(false)
        g = display
        backdropAt = idle
      }
      pic(riverBackground,0,0,720,1280)
      streamLight(view,true)
    } else {
      riverBackground = null
      alpha(memory, () => pic(memoryBackdrop, 0, 0, 720, 1280))
      if (!family) memories()
      streamLight(view)
    }
  }
  function frame(time, clock, silent, cut = 0, reel = null) {
    if (time >= 4.74 && idleCars) releaseRoom()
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
        // Once the river takes over the motion, keep the receding room
        // in world coordinates. Never read the live display for its blur.
        if (t >= 3.48) {
          fadingRoom ??= still(941,1340,()=>room({x:0,y:0,s:1}),.85)
          pic(fadingRoom,cam.x,cam.y,941*cam.s,1340*cam.s)
        } else room(cam)
        // Let the desk fall into shadow as the viewer's gaze follows the road.
        if (!fadingRoom) alpha(go(1.62, 2.96), () => {
          const cy = mix(951, 405, go(1.63, 3.31))
          rect(0, 0, 720, 1280, rad(323, cy, 832, '#00132800', '#05112738', '#010916d4'))
        })
        const blur = go(2.85, 4.76)
        if (blur > 0) {
          // Soften the moving street lights before the light trail takes their place.
          const w = round(mix(300, 32, blur)), h = round(w * 16 / 9)
          const ctx = soft.getContext('2d')
          if (fadingRoom) {
            const rx = fadingRoom.width / (941*cam.s), ry = fadingRoom.height / (1340*cam.s)
            ctx.drawImage(fadingRoom,-cam.x*rx,-cam.y*ry,720*rx,1280*ry,0,0,w,h)
          } else ctx.drawImage(master, 0, 0, w, h)
          alpha(blur, () => g.drawImage(soft, 0, 0, w, h, 0, 0, 720, 1280))
          if (fadingRoom) rect(0,0,720,1280,rad(323,405,832,'#00132800','#05112738','#010916d4'))
          alpha(blur * 0.63, () => rect(0, 0, 720, 1280, '#031828'))
        }
      }
      // Behind the falling sheet the stream is already open, exactly as the sheet showed it.
      const view = cfg.desk ? flowView(cam, smooth((t + (reel?.time ?? 0) - 4.74) / 1.61)) : overhead
      drawMemoryBackground(memory,view)
      if (memory < 1) driftFog(true)
      else {
        if (reel && !reel.done) driftFog(true)
        moving(() => {
          if (!reel || reel.time >= reel.parcelAt) dream(cut, view, !!family, reel)
          if (reel && !reel.done) familyMemory(reel,view)
        })
      }
    })
  }

  return { frame, drawStream, drawReturn, parcels }
}
