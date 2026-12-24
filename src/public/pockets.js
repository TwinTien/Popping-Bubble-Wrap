import { filmArea, parcelScale } from './cascade.js'

// The sheet and the magnifier share one painted cell, including its pressure pose.
const skins=[
  ['#d4c2a9','#285b76','#e8ffff','#9de3ed','#58bad8','#a6ccce'],
  ['#d6c198','#337c79','#edfff6','#89eaca','#47b5ac','#8cc8b8'],
  ['#f6da95','#ac6727','#fffbd9','#ffdc78','#ef9e3e','#deb473'],
  ['#d5b99f','#64649e','#f8f6ff','#c5c8ff','#898dda','#b6b6d7']
]
function dot(ctx,x,y,rx,ry,fill,angle=0){
  ctx.beginPath()
  ctx.ellipse(x,y,rx,ry,angle,0,Math.PI*2)
  ctx.fillStyle=fill
  ctx.fill()
}
function arcLine(ctx,r,start,end,color,width){
  ctx.beginPath()
  ctx.arc(0,0,r,start,end)
  ctx.strokeStyle=color
  ctx.lineWidth=width
  ctx.stroke()
}
export function filmPose(game,i,t,reduced){
  const age=t-game.popAt[i], press=game.presses.get(i)
  if(game.isFlat(i)){
    if(reduced || age>=135 || game.rubs.has(i)) return {flat:true,collapse:1,charge:0}
    // Air escapes almost instantly. Slack film springs back once.
    const recoil=Math.sin(Math.PI*Math.max(0,(age-24)/111))**2
    const height=Math.exp(-Math.max(age,0)/13)+.09*recoil
    return {depth:press ? 1 : .26,tension:1,dx:press?.dx,dy:press?.dy,collapse:1-height,
      charge:game.rings.find(r=>r.i===i)?.power||0}
  }
  const pose=press?game.deformation(press,t):{depth:0,tension:0}
  const jitter=reduced?0:Math.max(0,pose.tension-.73)*Math.sin(t*.105)
  pose.dx=(pose.dx||0)+jitter*9
  if(press?.released!=null && !reduced){
    const u=Math.min(1,(t-press.released)/game.cfg.recoverMs)
    pose.rebound=Math.sin(Math.PI*u)**2*game.pressure(press,t)
  }
  pose.depth=Math.min(1,pose.depth*1.05-.05*pose.tension**4+jitter*.045)
  pose.charge=game.charge[i]
  return pose
}

export function drawPocketProfile(ctx,material,pose){
  const [base,ink,light,mid,low,spent]=skins[material]
  const {charge,depth=0,tension=0,collapse=0}=pose
  const edge=charge>=3?'#ae561d':ink
  const h=1-collapse
  ctx.save()
  ctx.translate(31,24)
  ctx.scale(.84,.84)
  ctx.lineCap='round'
  const back=ctx.createLinearGradient(0,-125,0,48)
  back.addColorStop(0,light)
  back.addColorStop(1,base)
  ctx.fillStyle=back
  ctx.fillRect(-90,-130,180,186)
  dot(ctx,0,9,73,15,ink+'30')
  dot(ctx,0,2,70,13,spent)
  ctx.strokeStyle=ink+'aa'
  ctx.lineWidth=3
  ctx.stroke()
  const r=64+depth*7+charge
  const x=depth*Math.max(-21,Math.min(21,(pose.dx||0)*.37))
  const valley=-4-h*(69+charge*2-59*depth+6*(pose.rebound||0))
  const crest=valley-h*depth*(38+14*tension)
  const dome=new Path2D()
  dome.moveTo(-r,0)
  // Round contact pad with a horizontal tangent at its lowest point.
  const left=x-(r+x)*.65,right=x+(r-x)*.65
  const shoulder=valley*.77+(crest-valley)*.55
  const tangent=shoulder-11*h*(1-depth)
  dome.bezierCurveTo(-r,shoulder*.52,left-14,tangent+22*h*(1-depth),left,shoulder)
  dome.bezierCurveTo(left+14,tangent,x-19,valley,x,valley)
  dome.bezierCurveTo(x+19,valley,right-14,tangent,right,shoulder)
  dome.bezierCurveTo(right+14,tangent+22*h*(1-depth),r,shoulder*.52,r,0)
  dome.bezierCurveTo(r*.72,14,-r*.72,14,-r,0)
  const film=ctx.createLinearGradient(0,crest,0,11)
  film.addColorStop(0,light)
  film.addColorStop(.28,mid)
  film.addColorStop(.59,'#badae1')
  film.addColorStop(.9,low)
  film.addColorStop(1,light)
  ctx.fillStyle=film
  ctx.globalAlpha*=.32+.68*h
  ctx.fill(dome)
  if(charge){
    ctx.globalAlpha*=[0,.14,.43,1,1,1][charge]
    const warm=ctx.createLinearGradient(0,crest,0,10)
    warm.addColorStop(0,'#fff8ad')
    warm.addColorStop(.55,charge===5?'#ff4832':charge===4?'#ff9022':'#ffbe35')
    warm.addColorStop(1,charge===5?'#c22917':charge===4?'#e5560e':'#ff8416')
    ctx.fillStyle=warm
    ctx.fill(dome)
  }
  ctx.globalAlpha=.65+.35*h
  ctx.strokeStyle=edge
  ctx.lineWidth=4
  ctx.stroke(dome)
  ctx.clip(dome)
  ctx.globalAlpha*=h
  ctx.strokeStyle='#fffefa'
  ctx.lineWidth=8
  ctx.beginPath()
  ctx.moveTo(-r+14,crest*.39)
  ctx.quadraticCurveTo(-r+20,shoulder+9,x-(r+x)*(.30+.26*depth),shoulder+10-10*(1-depth))
  ctx.stroke()
  ctx.lineWidth=5
  ctx.beginPath()
  ctx.moveTo(r-12,-9)
  ctx.quadraticCurveTo(r-13,crest*.41,r-22,shoulder*.55)
  ctx.stroke()
  ctx.globalAlpha=collapse*.8
  ctx.beginPath()
  ctx.moveTo(-62,2)
  ctx.lineTo(-28,-3)
  ctx.lineTo(-16,5)
  ctx.lineTo(18,-3)
  ctx.lineTo(33,3)
  ctx.lineTo(56,0)
  ctx.stroke()
  ctx.restore()
}

// Reuse each folded surface instead of redrawing every crease on every frame.
const foldedSurfaces=new Map()
export function drawPocket(ctx,c,material,flat=false,pose=null,charge=0,bounce=0){
  if(!flat) return paintPocket(ctx,c,material,false,pose,charge,bounce)
  const key=material*100+c.i
  if(!foldedSurfaces.has(key)){
    const tile=document.createElement('canvas')
    tile.width=tile.height=156
    paintPocket(tile.getContext('2d'),{i:c.i,x:78,y:78},material,true,null,0,0)
    foldedSurfaces.set(key,tile)
  }
  ctx.drawImage(foldedSurfaces.get(key),c.x-78,c.y-78)
}

// The weld stays on the sheet while the inflated cap bends above it.
function filmContour(seed,r,press=0,slack=0){
  const points=[]
  for(let n=0;n<24;n++){
    const angle=n*Math.PI/12, x=Math.cos(angle), y=Math.sin(angle)
    const ripple=.024*Math.sin(3*angle+seed)+.017*Math.cos(5*angle-seed)
    const crease=slack*(.075*Math.sin(7*angle+seed)+.05*Math.cos(11*angle+seed))
    const radius=r*(1+ripple+crease-.024*Math.cos(4*angle))
    points.push([x*radius*(1+.05*press),y*radius*(1-press*(.083+.16*(1-x*x)**3))])
  }
  const path=new Path2D()
  const last=points[23],first=points[0]
  path.moveTo((last[0]+first[0])/2,(last[1]+first[1])/2)
  points.forEach(([x,y],j)=>{
    const [nx,ny]=points[(j+1)%24]
    path.quadraticCurveTo(x,y,(x+nx)/2,(y+ny)/2)
  })
  path.closePath()
  return path
}

function paintPocket(ctx,c,material,flat,pose,charge,bounce){
  const [base,ink,light,mid,low]=skins[material]
  const seed=(c.i+2)*17.41,a=Math.sin(seed),b=Math.cos(seed*2.23)
  const d=pose?.depth||0, load=pose?.tension||0
  const vent=pose?.collapse||0, warm=charge>=3
  const shade=warm?'#a94d12':ink
  const stroke=(path,color,width)=>{
    ctx.strokeStyle=color
    ctx.lineWidth=width
    ctx.stroke(typeof path==='string'?new Path2D(path):path)
  }
  const fill=(path,color)=>{
    ctx.fillStyle=color
    ctx.fill(typeof path==='string'?new Path2D(path):path)
  }
  ctx.save()
  ctx.translate(c.x,c.y)
  ctx.lineCap='round'
  ctx.lineJoin='round'
  const seam=filmContour(seed,74)
  if(!vent){
    stroke(seam,base,7)
    fill(seam,base)
    stroke(seam,'#fff7dfad',3)
  }
  if(flat){
    ctx.rotate(seed)
    const loose=filmContour(seed,65,0,.68)
    const clear=ctx.createLinearGradient(-20,-63,14,54)
    clear.addColorStop(0,'#938577')
    clear.addColorStop(.34,'#cfbba6')
    clear.addColorStop(.6,'#bca593')
    clear.addColorStop(1,'#e6d5bc')
    fill(loose,clear)
    stroke(loose,'#fff4d999',4)
    ctx.clip(loose)
    // Long collapsed pleats, offset from the centre, with uneven folded lips.
    for(let j=0;j<7;j++){
      ctx.rotate(.90+.17*Math.cos(seed+j))
      const m=21*Math.sin(seed+j*3.7), v=23+15*Math.cos(seed*j+1)
      const pleat=new Path2D()
      pleat.moveTo(-21,-65)
      pleat.quadraticCurveTo(m,-37,m*.52,-v)
      pleat.lineTo(14,-41)
      pleat.lineTo(22,-61)
      fill(pleat,j%2?'#fff2d966':'#725e4f42')
      ctx.beginPath()
      ctx.moveTo(-20,-66)
      ctx.quadraticCurveTo(m,-37,m*.52,-v)
      ctx.strokeStyle=j%3?'#fff9e5ac':'#78483177'
      ctx.lineWidth=j%3?3:4
      ctx.stroke()
    }
    stroke('M-54 6 Q-31 -5 -13 3 L8 -4 Q27 5 50 -15','#6753458a',6)
    stroke('M-55 10 Q-31 -1 -13 7 L8 0 Q27 9 50 -11','#fff8ecd6',4)
  }else{
    const growth=1+charge*.015+bounce*.046-.18*vent
    ctx.rotate(a*.06+d*(pose?.dx||0)*.003)
    ctx.scale(growth+.016*b,growth-.018*b+.058*(pose?.rebound||0))
    const dome=filmContour(seed,70+1.4*a,d,vent*.65)
    ctx.save()
    ctx.translate(2,5-d*4)
    fill(dome,'#50342585')
    stroke(dome,'#55382342',6)
    ctx.restore()
    const body=ctx.createRadialGradient(-12+10*b,-9+6*a,3,-2,-2,75)
    body.addColorStop(0,'#eddabb')
    body.addColorStop(.42,material===0?(b>0?'#a4e5dd':'#aed4e3'):mid)
    body.addColorStop(.69,low)
    body.addColorStop(.85,ink)
    body.addColorStop(.98,light)
    fill(dome,body)
    ctx.save()
    ctx.clip(dome)
    const glaze=ctx.createLinearGradient(0,-68,0,62)
    glaze.addColorStop(0,'#faffffed')
    glaze.addColorStop(.37,mid+'6d')
    glaze.addColorStop(.66,'#fff5d31f')
    glaze.addColorStop(1,ink+'70')
    fill(dome,glaze)
    if(charge){
      const hot=ctx.createRadialGradient(-21,-23,4,0,0,73)
      hot.addColorStop(0,'#fff9be')
      hot.addColorStop(.59,charge===5?'#ff4931':charge===4?'#ff941c':'#ffcf33')
      hot.addColorStop(.91,charge===5?'#b92412':charge===4?'#dc500d':'#ec7d0f')
      hot.addColorStop(1,'#ffe39e')
      ctx.save()
      ctx.globalAlpha*=[0,.19,.45,1,1,1][charge]
      fill(dome,hot)
      ctx.restore()
    }
    ctx.save()
    ctx.rotate(.16*b)
    ctx.translate(0,-d*19)
    fill('M-73 28 Q-67 -31 14 -26 Q58 -23 70 2 L68 -76 H-72Z','#ffffff30')
    ctx.restore()
    if(d>.01){
      ctx.save()
      ctx.translate((pose.dx||0)*.28,(pose.dy||0)*.18)
      ctx.rotate(-.13+a*.1)
      ctx.globalAlpha*=Math.min(1,d*2.2)
      ctx.scale(.5+.53*d,.50+.62*d)
      const dip=new Path2D('M-49 -7 C-45 -41 39 -43 49 -10 C63 30 4 41 -32 28 Q-57 19 -49 -7Z')
      const dent=ctx.createLinearGradient(0,-32,0,33)
      dent.addColorStop(0,shade)
      dent.addColorStop(.5,warm?'#ffc54a':'#c0c8b6')
      dent.addColorStop(.95,'#fff7d8')
      fill(dip,dent)
      stroke('M-42 -17 Q-6 -45 39 -21',shade+'cf',5)
      stroke('M-39 22 Q1 46 42 17','#fffdf1',5+load*2)
      ctx.restore()
    }
    ctx.save()
    ctx.rotate(.25*b)
    ctx.translate(-32-d*20,-36+d*19)
    ctx.rotate(-.68-.65*d)
    ctx.scale(1+.13*a-.37*d,1-.5*d)
    fill('M-25 -1 C-18 -17 19 -16 24 -5 C29 8 7 5 -5 10 C-19 17 -31 11 -25 -1','#fffef9')
    ctx.restore()
    dot(ctx,-51-d*7,2+10*a,5.4,7.5,'#fffdf1ea',.2)
    dot(ctx,-4+24*d+6*b,-51+11*d,7+10*d,4.3,'#ffffffcb',-.23+.72*d)
    ctx.save()
    ctx.rotate(.18*a)
    ctx.translate(6*d,-13*d)
    fill('M8 55 Q43 46 51 14 Q55 6 58 15 Q54 51 15 61 Q1 62 8 55',warm?'#fff4aa':'#e4ffffe8')
    stroke('M25 44 Q34 38 39 30','#fffefa9a',4)
    ctx.restore()
    ctx.restore()
    stroke(dome,shade,6.5)
    ctx.save()
    ctx.clip(dome)
    stroke(dome,light+'b3',9)
    ctx.restore()
  }
  ctx.restore()
}
// Use only the cardboard from the old still. Keep transparent space around
// the flaps so the stream can pass behind the sheet throughout play.
export function emptyBox(scene){
  const bed=document.createElement('canvas')
  bed.width=1080
  bed.height=1920
  const ctx=bed.getContext('2d')
  ctx.translate(0, -192)
  const carton = new Path2D('M190 762 L80 724 Q65 718 65 732 L65 1565 Q66 1576 84 1572 L185 1530 L189 1537 L142 1622 L146 1641 L938 1641 L940 1622 L892 1536 L895 1529 L998 1573 Q1014 1574 1014 1564 L1014 734 Q1014 720 998 724 L887 763 Z')
  ctx.save()
  ctx.clip(carton)
  ctx.drawImage(scene,0,0,1080,1920)
  ctx.restore()
  // The old phone was printed on the flap. Continue the plain kraft grain
  // across the whole flap, with its own fold, rim and edge highlights.
  const flap = new Path2D('M190 763 L160 649 Q155 628 177 628 H903 Q925 628 920 649 L888 763 Z')
  ctx.save()
  ctx.clip(flap)
  ctx.drawImage(scene,206,560,144,182,152,624,778,144)
  const kraft=ctx.createLinearGradient(0,628,0,763)
  kraft.addColorStop(0,'#ffe3a498')
  kraft.addColorStop(.7,'#cc783538')
  kraft.addColorStop(1,'#78310688')
  ctx.fillStyle=kraft
  ctx.fillRect(150,622,780,148)
  ctx.strokeStyle='#80411622'
  ctx.lineWidth=3
  for(let x=170;x<925;x+=19){
    ctx.beginPath()
    ctx.moveTo(x,635)
    ctx.lineTo(x+(540-x)*.08,765)
    ctx.stroke()
  }
  ctx.strokeStyle='#ffe5ac'
  ctx.strokeRect(158,638,768,133)
  ctx.restore()
  ctx.strokeStyle='#753c1e'
  ctx.lineWidth=6
  ctx.stroke(flap)
  ctx.save()
  ctx.clip(new Path2D('M231 798 L848 798 L861 812 L864 1500 L884 1529 L193 1529 L216 1501 L217 811 Z'))
  ctx.drawImage(scene,242,1545,594,64,190,797,698,736)
  const depth=ctx.createLinearGradient(0,797,0,1529)
  depth.addColorStop(0,'#57250be0')
  depth.addColorStop(.19,'#89401599')
  depth.addColorStop(.8,'#9f521f75')
  depth.addColorStop(1,'#7f350f57')
  ctx.fillStyle=depth
  ctx.fillRect(190,797,700,737)
  const shade=ctx.createLinearGradient(216,0,864,0)
  for(const stop of [0,1]) shade.addColorStop(stop,'#53220888')
  for(const stop of [.1,.9]) shade.addColorStop(stop,'#53220800')
  ctx.fillStyle=shade
  ctx.fillRect(190,797,700,737)
  ctx.restore()
  return bed
}

// Only the dimpled outer face wraps around the roll. The smooth lining
// is visible in the spiral ends. Never bake the hidden toy into this texture.
const rollTextures=new WeakMap(), freshTextures=new WeakMap()
function rollStrip(game,fresh){
  const cache=fresh?freshTextures:rollTextures
  if(cache.has(game.cells)) return cache.get(game.cells)
  const strip=document.createElement('canvas')
  strip.width=156*game.cols
  strip.height=156*4
  const g=strip.getContext('2d')
  g.fillStyle=skins[game.material][0]
  g.fillRect(0,0,strip.width,strip.height)
  for(let i=0;i<game.cols*3;i++){
    const x=78+156*(i%game.cols),y=78+156*Math.floor(i/game.cols)
    drawPocket(g,{i,x,y},game.material,!fresh)
    if(fresh) continue
    g.save()
    g.translate(x,y)
    g.rotate(i*2.17)
    arcLine(g,34,.35,1.68,'#fff8df99',3)
    g.restore()
  }
  cache.set(game.cells,strip)
  g.drawImage(strip,0,0,strip.width,156,0,468,strip.width,156)
  return strip
}
export function drawRoll(ctx,game,edge,progress,fresh=false){
  const [base,ink,light]=skins[game.material]
  const r=game.rollRadius(progress)
  if(r<1) return
  ctx.save()
  ctx.translate(765,edge)
  ctx.scale(parcelScale,1)
  const shell=new Path2D()
  shell.roundRect(-455,-r,910,2*r,Math.min(21,r))
  ctx.fillStyle=base
  ctx.shadowColor='#56250887'
  ctx.shadowBlur=15
  ctx.shadowOffsetY=12
  ctx.fill(shell)
  ctx.shadowColor='transparent'
  ctx.save()
  ctx.clip(shell)
  const strip=rollStrip(game,fresh)
  const step=Math.PI/64
  for(let i=0;i<64;i++){
    const angle=(i/64-.5)*Math.PI
    const y=r*Math.sin(angle)
    const next=r*Math.sin(angle+step)
    const v=(234+angle*102-progress*game.rows*156+1872)%468
    ctx.drawImage(strip,0,v,strip.width,step*102,-426,y,852,next-y+.7)
  }
  const shade=ctx.createLinearGradient(0,-r,0,r)
  shade.addColorStop(0,ink+'c0')
  shade.addColorStop(.27,light+'aa')
  shade.addColorStop(.39,'#ffffffad')
  shade.addColorStop(.55,base+'55')
  shade.addColorStop(1,ink+'ed')
  ctx.fillStyle=shade
  ctx.fill(shell)
  ctx.restore()
  ctx.strokeStyle=ink
  ctx.lineWidth=5
  ctx.stroke(shell)
  for(const sign of [-1,1]){
    ctx.save()
    ctx.translate(sign*441,0)
    ctx.scale(.32,1)
    dot(ctx,0,0,r,r,light)
    ctx.stroke()
    ctx.rotate(progress*13)
    ctx.lineWidth=8
    ctx.beginPath()
    for(let i=0;i<84;i++){
      const a=i*.18,rho=r*i/96
      ctx.lineTo(rho*Math.cos(a),rho*Math.sin(a))
    }
    ctx.stroke()
    ctx.restore()
  }
  ctx.restore()
}

export function sheetRim(ctx,material,cols=5){
  const {x,y,w,h}=filmArea
  ctx.save()
  ctx.translate(x,y)
  const edge=new Path2D()
  edge.moveTo(-16,-14)
  for(let side=0;side<4;side++){
    const len=side%2?h:w, count=side%2?cols+1:cols
    const point=(u,v)=>[[u,-v],[w+v,u],[w-u,h+v],[-v,h-u]][side]
    for(let i=0;i<count;i++){
      const z=len/count
      edge.bezierCurveTo(...point(z*(i+.24),28+8*Math.sin(i*3+side)),...point(z*(i+.78),22),...point(z*(i+1),14))
    }
    edge.quadraticCurveTo(...point(len+18,22),...point(len+15,0))
  }
  edge.closePath()
  ctx.fillStyle=skins[material][0]
  ctx.shadowColor='#44200cc4'
  ctx.shadowBlur=12
  ctx.shadowOffsetY=12
  ctx.fill(edge)
  ctx.shadowColor='transparent'
  ctx.lineJoin='round'
  ctx.strokeStyle='#885331'
  ctx.lineWidth=12
  ctx.stroke(edge)
  ctx.strokeStyle='#fff3d9'
  ctx.lineWidth=7
  ctx.stroke(edge)
  ctx.restore()
}
export function fillSheet(ctx,game){
  const w=156.55*game.cols,h=156.55*game.rows
  ctx.fillStyle=skins[game.material][0]
  ctx.fillRect(76,473,w+6,h+6)
  for(const c of game.cells){
    if(c.col && c.row){
      ctx.save()
      ctx.translate(c.x-78,c.y-78)
      const seam=new Path2D('M-55 -6 Q-21 -11 -8 -47 Q-10 -14 13 -15 Q5 3 54 7 Q12 8 5 45 Q4 5 -55 -6')
      ctx.rotate(Math.PI*.5*(c.i%4)+.14*Math.cos(c.i*3))
      ctx.fillStyle='#69452f47'
      ctx.fill(seam)
      ctx.lineCap='round'
      ctx.strokeStyle='#fffae482'
      ctx.lineWidth=5
      ctx.stroke(seam)
      ctx.rotate(.29*Math.sin(c.i))
      ctx.fillStyle='#fffbea99'
      dot(ctx,-12,-11,14,5,'#fffceaab',-.72)
      ctx.restore()
    }
    drawPocket(ctx,c,game.material)
  }
}
