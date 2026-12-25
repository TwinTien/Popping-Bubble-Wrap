import { filmArea, parcelScale } from './cascade.js'

// The sheet and the magnifier share one painted cell, including its pressure pose.
const skins=[
  ['#c4e4d6','#306663','#f5fff2','#9aedcc','#53bfaa','#83b8a8'],
  ['#c9def1','#405d88','#f5fbff','#a7d9ff','#669fe3','#93afcf'],
  ['#f6da95','#ac6727','#fffbd9','#ffdc78','#ef9e3e','#deb473'],
  ['#e3d7ed','#64487c','#fff9ff','#d7b6ff','#ae86de','#aa99c4']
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
  const valley=-4-h*(69+charge*3.5-59*depth+6*(pose.rebound||0))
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
  if(depth>.12){
    ctx.beginPath()
    ctx.moveTo(x+15+19*depth,shoulder+7)
    ctx.quadraticCurveTo(r-24,shoulder+5,r-14,shoulder*.42)
    ctx.stroke()
  }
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
    const ripple=.019*Math.sin(2*angle-seed)+.015*Math.sin(3*angle+seed)+.01*Math.cos(5*angle-seed)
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
    stroke(seam,'#ebffff63',2)
  }
  if(flat){
    ctx.rotate(seed)
    const loose=filmContour(seed,65,0,.68)
    const clear=ctx.createLinearGradient(-20,-63,14,54)
    clear.addColorStop(0,ink+'aa')
    clear.addColorStop(.52,base)
    clear.addColorStop(1,ink+'72')
    fill(loose,clear)
    stroke(loose,ink+'8a',4)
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
    const growth=1+[0,.023,.052,.094,.164,.235][charge]+bounce*.046-.18*vent
    ctx.rotate(a*.135+d*(pose?.dx||0)*.003)
    ctx.scale(growth+.033*b,growth-.046-.029*b+.058*(pose?.rebound||0))
    const slack=.5+.5*Math.sin(seed*1.37)
    const dome=filmContour(seed,69-3*slack+a,d,vent*.65+.28*slack)
    ctx.save()
    ctx.translate(2,5-d*4)
    fill(dome,'#583b2578')
    stroke(dome,'#59381f2b',4)
    ctx.restore()
    // Painted bands follow the compressed cap, with the weld staying on the sheet.
    const body=ctx.createLinearGradient(-19,-65,10,66)
    body.addColorStop(0,light)
    body.addColorStop(.33,mid)
    body.addColorStop(.71,mid)
    body.addColorStop(1,low)
    fill(dome,body)
    ctx.save()
    ctx.clip(dome)
    ctx.save()
    ctx.translate(0,-d*13)
    fill('M-78 14 Q-18 47 38 23 Q57 16 77 -13 L80 82 H-80Z',low+'c9')
    fill('M-74 -5 Q-45 -36 2 -30 Q49 -28 71 -4 L72 -80 H-78Z',light+'67')
    ctx.restore()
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
    // The near side sinks under the touch and light gathers on the far side.
    const dx=pose?.dx||0,dy=pose?.dy||0
    const shine=(x,y,w,h,core,halo)=>{
      ctx.save()
      ctx.translate(x,y)
      ctx.scale(w,h)
      const spot=ctx.createRadialGradient(0,0,0,0,0,1)
      spot.addColorStop(0,core)
      spot.addColorStop(.48,halo)
      spot.addColorStop(1,'#ffffff00')
      ctx.fillStyle=spot
      ctx.fillRect(-1,-1,2,2)
      ctx.restore()
    }
    if(d>.01){
      ctx.save()
      ctx.translate(dx*.49,dy*.49)
      ctx.globalAlpha*=d
      ctx.scale(.58+.53*d,.52+.45*d)
      const dip=ctx.createRadialGradient(0,-7,1,0,0,59)
      dip.addColorStop(0,shade+'a5')
      dip.addColorStop(.53,shade+'78')
      dip.addColorStop(.77,light+'c9')
      dip.addColorStop(1,light+'00')
      ctx.fillStyle=dip
      ctx.fillRect(-62,-62,124,124)
      shine(0,36,43,15,'#ffffffe0','#ffffff85')
      ctx.restore()
      stroke(dome,light+'ac',d*(7+load*5))
    }
    ctx.save()
    ctx.rotate(-.74+.13*b)
    ctx.translate(-d*dx*.19,-d*dy*.16)
    ctx.translate(a*6,d*14)
    ctx.scale(1+b*.15,1-d*.32)
    fill('M-35 -38 Q-28 -55 -6 -54 Q9 -53 4 -44 Q1 -39 -11 -37 L-27 -32 Q-40 -29 -35 -38','#fffdf3')
    dot(ctx,16,-48,5.5,5,'#fffdf3')
    stroke('M-14 50 Q10 54 30 43',light+'c9',6)
    ctx.restore()
    ctx.restore()
    // Creases at the weld stay short and follow each pocket's contour.
    ctx.save()
    ctx.rotate(seed)
    ctx.globalAlpha*=.27+.32*d
    for(let k=0;k<5;k++){
      ctx.rotate(1.24+.26*a)
      const h=6+3*Math.sin(seed+k)+slack*5
      if(k%2===0 && !charge){
        stroke('M'+(67-h)+' 3 Q62 7 73 6','#faffffab',2.6)
        stroke('M61 11 Q69 10 75 13','#81583568',2)
      }
      stroke('M'+(68-h)+' -4 Q68 0 75 1','#82533255',2.4)
      stroke('M'+(68-h)+' -6 Q68 -1 75 -1','#fff6deac',2)
    }
    ctx.restore()
    stroke(dome,shade,5.6)
    ctx.save()
    ctx.clip(dome)
    stroke(dome,light+'82',8)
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
      ctx.globalAlpha*=.44
      ctx.fillStyle='#22495647'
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
