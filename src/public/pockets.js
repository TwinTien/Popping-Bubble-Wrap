import { filmArea, parcelScale } from './cascade.js'

// Shared 2D context options for every film canvas. Keep willReadFrequently out: it forces CPU
// drawing, and on a PC with a graphics card each frame then costs about three times as much.
export const filmRaster={}

// Paint still artwork once at the resolution of its display, then reuse the pixels. Phones pay
// for every live shadow, clip and glyph on each frame. ox, oy is where the local origin rests, so
// a resting layer lands on whole pixels.
export function stillLayer(){
  let key, tile, left, top
  return (ctx,name,[x,y,w,h],paint,ox=0,oy=0)=>{
    const k=ctx.canvas.width/1530
    if(key!==name+'/'+k){
      key=name+'/'+k
      left=Math.floor((x+ox)*k)/k-ox
      top=Math.floor((y+oy)*k)/k-oy
      tile ??= document.createElement('canvas')
      tile.width=Math.ceil(w*k)+1
      tile.height=Math.ceil(h*k)+1
      const g=tile.getContext('2d',filmRaster)
      g.scale(k,k)
      g.translate(-left,-top)
      paint(g)
    }
    ctx.drawImage(tile,left,top,tile.width/k,tile.height/k)
  }
}

// The sheet and the magnifier share one painted cell, including its pressure pose.
const skins=[
  ['#c4e4d6','#306663','#f5fff2','#9aedcc','#53bfaa','#83b8a8'],
  ['#c9def1','#405d88','#f5fbff','#a7d9ff','#669fe3','#93afcf'],
  ['#f6da95','#ac6727','#fffbd9','#ffdc78','#ef9e3e','#deb473'],
  ['#e3d7ed','#64487c','#fff9ff','#d7b6ff','#ae86de','#aa99c4'],
  ['#50518c','#312450','#fff5eb','#e7c5ff','#9965da','#8277ac'],
  ['#b7f3ea','#176185','#fffef0','#8ef1ff','#27b4dd','#6ac1cf'],
  ['#123f43','#123b37','#ffffdd','#7df5ae','#0dad85','#39706a'],
  ['#52bdd2','#145985','#fffffe','#c0f9ff','#449ded','#6ab5cd']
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
// Pressure rises as the contact patch displaces the trapped air. At full
// extension the stretched skin resists further travel, then buckles at rupture.
function membraneState(pose){
  const h=1-(pose.collapse||0)
  const load=pose.tension, d=pose.depth
  const taut=Math.max(0,Math.min(1,(load-.66)/.26))
  pose.taut=taut*taut*(3-2*taut)*h
  pose.bulge=d*(.45+.55*load)*h
  pose.folds=(3.6*d*(1-d)*Math.min(1,d*1.55)*(1-.8*pose.taut)+.12*d)*h
  return pose
}

export function filmPose(game,i,t,reduced){
  const age=t-game.popAt[i], press=game.presses.get(i)
  if(game.isFlat(i)){
    if(reduced || age>=135 || game.rubs.has(i)) return {flat:true,collapse:1,charge:0}
    // Air escapes almost instantly. Slack film springs back once.
    const recoil=Math.sin(Math.PI*Math.max(0,(age-24)/111))**2
    const height=Math.exp(-Math.max(age,0)/13)+.09*recoil
    return membraneState({depth:press ? 1 : .26,tension:1,dx:press?.dx,dy:press?.dy,collapse:1-height,
      settle:(1-Math.max(0,age)/135)**2*Math.cos(Math.max(0,age)*.054),
      charge:game.rings.find(r=>r.i===i)?.power||0})
  }
  const pose=press?game.deformation(press,t):{depth:0,tension:0}
  const jitter=reduced?0:Math.max(0,pose.tension-.76)*Math.sin(t*.105)
  // The stiffer pockets resist until the thumb loads the rim.
  if(game.cells[i].firm)pose.depth*=.77+.23*pose.tension
  if(!reduced && press?.id!=null && game.presses.size>1){
    for(const other of game.presses.values()){
      if(other.id==null || other===press || !game.neighbors(i).includes(other.cell))continue
      const from=game.cells[i],to=game.cells[other.cell]
      const load=Math.min(pose.tension,game.pressure(other,t))
      pose.dx+=(to.col-from.col)*load*18
      pose.dy+=(to.row-from.row)*load*18
      pose.tension=Math.min(1,pose.tension+.15*load)
    }
  }
  pose.dx=(pose.dx||0)+jitter*9
  if(press?.released!=null && !reduced){
    const u=Math.min(1,(t-press.released)/game.cfg.recoverMs)
    pose.rebound=Math.sin(Math.PI*u)**2*game.pressure(press,t)
  }
  // Make contact immediately, then spread the pad and tension the outer rim.
  const held=press?.released==null ? 1 : Math.max(0,1-(t-press.released)/game.cfg.recoverMs)**2
  const contact=press ? .075*(1-pose.depth)*held : 0
  const spread=pose.depth*pose.depth*(2-pose.depth)
  pose.depth=Math.min(1,spread+contact+jitter*.035)
  pose.charge=game.charge[i]
  return membraneState(pose)
}

export function drawPocketProfile(ctx,material,pose){
  const [base,ink,light,mid,low,spent]=skins[material]
  const {charge,depth=0,tension=0,collapse=0}=pose
  const edge=pose.palette?.[2] ?? (charge>=3?'#ae561d':ink)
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
  const crest=valley-h*depth*(32+10*tension)-15*(pose.bulge||0)
  const dome=new Path2D()
  dome.moveTo(-r,0)
  // Round contact pad with a horizontal tangent at its lowest point.
  const left=x-(r+x)*.65,right=x+(r-x)*.65
  const shoulder=valley*.77+(crest-valley)*.54
  const tangent=shoulder-11*h*(1-depth)
  dome.bezierCurveTo(-r,shoulder*.52,left-14,tangent+22*h*(1-depth),left,shoulder)
  dome.bezierCurveTo(left+14,tangent,x-23,valley,x,valley)
  dome.bezierCurveTo(x+23,valley,right-14,tangent,right,shoulder)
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
    const colors=pose.palette ?? ['#fff8ad',charge===5?'#ff4832':charge===4?'#ff9022':'#ffbe35',charge===5?'#c22917':charge===4?'#e5560e':'#ff8416']
    warm.addColorStop(0,colors[0])
    warm.addColorStop(.55,colors[1])
    warm.addColorStop(1,colors[2])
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
  if(charge && !flat && !pose) return drawCharged(ctx,c,material,charge,bounce)
  if(!flat || pose?.settle) return paintPocket(ctx,c,material,flat,pose,charge,bounce)
  const key=material*100+c.i
  if(!foldedSurfaces.has(key)){
    const tile=document.createElement('canvas')
    tile.width=tile.height=156
    paintPocket(tile.getContext('2d',filmRaster),{i:c.i,x:78,y:78},material,true,null,0,0)
    foldedSurfaces.set(key,tile)
  }
  ctx.drawImage(foldedSurfaces.get(key),c.x-78,c.y-78)
}

// A waiting charged pocket only swells about its center. Paint its weld and cap once
// per charge, then scale the cap. Entries leave with the cells of their sheet.
const chargedSurfaces=new WeakMap(), chargedHalf=112
const capGrowth=[0,.023,.052,.094,.164,.235]
function capPose(i,charge,bounce,vent=0){
  const seed=(i+2)*17.41, b=Math.cos(seed*2.23)
  const growth=1+capGrowth[charge]+bounce*.046-.18*vent
  return {angle:Math.sin(seed)*.135,x:growth+.033*b,y:growth-.046-.029*b}
}
// Returns true when it had to paint. Several pockets fill at once, so the renderer uses the short
// delay before they swell to paint a couple per frame.
export function warmPocket(c,material,charge){
  // Keep the pocket's own subpixel offset, so a still tile lands exactly on the sheet.
  const x=Math.floor(c.x)-chargedHalf, y=Math.floor(c.y)-chargedHalf
  let tile=chargedSurfaces.get(c)
  if(!tile || tile.charge!==charge || tile.material!==material){
    const paint=(old,layer)=>{
      const surface=old || document.createElement('canvas')
      surface.width=surface.height=2*chargedHalf
      paintPocket(surface.getContext('2d',filmRaster),{i:c.i,x:c.x-x,y:c.y-y},material,false,null,charge,0,layer)
      return surface
    }
    tile={charge,material,weld:tile?.material===material ? tile.weld : paint(null,'weld'),cap:paint(tile?.cap,'cap')}
    chargedSurfaces.set(c,tile)
    return true
  }
  return false
}
function drawCharged(ctx,c,material,charge,bounce){
  warmPocket(c,material,charge)
  const tile=chargedSurfaces.get(c)
  const x=Math.floor(c.x)-chargedHalf, y=Math.floor(c.y)-chargedHalf
  ctx.drawImage(tile.weld,x,y)
  if(!bounce) return ctx.drawImage(tile.cap,x,y)
  const rest=capPose(c.i,charge,0), swell=capPose(c.i,charge,bounce)
  ctx.save()
  ctx.translate(c.x,c.y)
  ctx.rotate(rest.angle)
  ctx.scale(swell.x/rest.x,swell.y/rest.y)
  ctx.rotate(-rest.angle)
  ctx.drawImage(tile.cap,x-c.x,y-c.y)
  ctx.restore()
}

// The weld stays on the sheet while the inflated cap bends above it.
function filmContour(seed,r,press=0,slack=0,dx=0,dy=0,bulge=0){
  const points=[]
  for(let n=0;n<24;n++){
    const angle=n*Math.PI/12, x=Math.cos(angle), y=Math.sin(angle)
    const ripple=.019*Math.sin(2*angle-seed)+.015*Math.sin(3*angle+seed)+.01*Math.cos(5*angle-seed)
    const crease=slack*(.075*Math.sin(7*angle+seed)+.05*Math.cos(11*angle+seed))
    const radius=r*(1+ripple+crease-.024*Math.cos(4*angle))
    // The seal stays in place while the cap flattens on the touched side.
    const side=(dx*x+dy*y)/78
    const displaced=bulge*(.076-.082*side+.042*(x*x-y*y))
    const rim=radius*(1+displaced-press*(.068*side+.16*Math.max(0,side)**2))
    points.push([x*rim,y*rim*(1-.046*press)])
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

const menuColors=[
  ['#ffe4a3','#93440d','#fff7c8','#ffbc36','#f17a17','#e89749'],
  ['#ffc6d7','#941943','#fff0ef','#ff729f','#e53869','#d4638b'],
  ['#e3ceff','#58288e','#fff1ff','#b38aff','#8447dc','#aa80c9'],
  ['#befaf0','#105d64','#f2fff9','#49d5ce','#15a69f','#61b5ac']
]
export function drawMenuPocket(ctx,index,flat,pressure=0,dx=0,dy=0){
  const depth=.88*(1-(1-pressure)**3)+.12*pressure**4
  const pose=membraneState({depth:depth*depth*(2-depth),tension:pressure,dx,dy})
  ctx.save()
  const scale=ctx.canvas.width/196
  ctx.scale(scale,scale)
  ctx.clearRect(0,0,196,196)
  paintPocket(ctx,{x:98,y:98,i:index,colors:menuColors[index%4]},0,flat,pose,0,0)
  ctx.restore()
}
function paintPocket(ctx,c,material,flat,pose,charge,bounce,layer=''){
  const [base,ink,light,mid,low,spent]=c.colors||skins[material]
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
  if(!vent && layer!=='cap'){
    const seam=filmContour(seed,74)
    stroke(seam,base,7)
    fill(seam,base)
    stroke(seam,'#ebffff63',2)
  }
  if(layer==='weld') return ctx.restore()
  if(flat){
    ctx.rotate(seed)
    const loose=filmContour(seed,65,0,.68)
    // Shallow dish with a soft welded rim. Wide curled folds catch light
    // on just one edge and taper back into the slack film.
    const recoil=pose?.settle||0
    const clear=ctx.createRadialGradient(6*a,9*b,5,0,0,66)
    clear.addColorStop(0,base)
    clear.addColorStop(.63,spent+'bf')
    clear.addColorStop(.91,ink+'94')
    clear.addColorStop(1,base)
    fill(loose,clear)
    stroke(loose,ink+'79',3)
    ctx.clip(loose)
    ctx.rotate(.23*a)
    for(let j=0;j<3;j++){
      const y=(j-1)*36+6*Math.sin(seed+3*j)
      const wave=(j===1?-1:1)*(13+5*Math.cos(seed+j)+9*recoil)
      const x=22*Math.cos(seed+4*j), span=39+13*Math.sin(seed+j*4)
      ctx.save()
      ctx.translate(x,y)
      ctx.rotate(.18*Math.cos(seed+j*5))
      const band=ctx.createLinearGradient(0,-13,0,15)
      band.addColorStop(0,ink+'00')
      band.addColorStop(.44,ink+'52')
      band.addColorStop(.57,light+'99')
      band.addColorStop(1,light+'00')
      const curl=new Path2D()
      curl.moveTo(-span,-wave*.48)
      curl.bezierCurveTo(-18,wave-23,9,-wave-16,span,wave*.46)
      curl.bezierCurveTo(12,-wave+17,-20,wave+19,-span,-wave*.48)
      fill(curl,band)
      const lip=new Path2D()
      lip.moveTo(-span,-wave*.48)
      lip.bezierCurveTo(-18,wave,10,-wave,span,wave*.46)
      stroke(lip,ink+'42',4)
      ctx.translate(0,3)
      stroke(lip,light+'93',2.6)
      ctx.restore()
    }
    stroke('M-52 -16 Q-45 -48 -16 -54',light+'99',4)
    stroke('M27 49 Q47 41 51 23',light+'84',3)
  }else{
    const {angle,x:growX,y:growY}=capPose(c.i,charge,bounce,vent)
    const cs=Math.cos(angle), sn=Math.sin(angle)
    const dx=(pose?.dx||0)*cs+(pose?.dy||0)*sn
    const dy=(pose?.dy||0)*cs-(pose?.dx||0)*sn
    ctx.rotate(angle)
    ctx.scale(growX,growY+.058*(pose?.rebound||0))
    const slack=.5+.5*Math.sin(seed*1.37)
    const {bulge=0,taut=0,folds=0}=pose||{}
    const dome=filmContour(seed,69-3*slack+a,d,vent*.78+.28*slack*(1-taut),dx,dy,bulge)
    ctx.save()
    ctx.translate(2-dx*bulge*.075,5-d*4+bulge*5-dy*bulge*.075)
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
    ctx.globalAlpha*=1-.86*d
    ctx.translate(0,-d*8)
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
    const shine=(x,y,w,h,core,halo)=>{
      ctx.save()
      ctx.translate(x,y)
      ctx.scale(w,h)
      const spot=ctx.createRadialGradient(0,0,0,0,0,1)
      spot.addColorStop(0,core)
      spot.addColorStop(.48,halo)
      spot.addColorStop(1,core.slice(0,7)+'00')
      ctx.fillStyle=spot
      ctx.fillRect(-1,-1,2,2)
      ctx.restore()
    }
    if(d>.01){
      ctx.save()
      // Broad contact changes the slope of the film. Fade the shading into the
      // cap so there is no second outline around the fingertip.
      const footprint=Math.sqrt(d)
      // Two raised shoulders frame a broad pad. Pressure shifts the stronger
      // reflection to the side opposite the fingertip, away from the weld.
      for(const side of [-1,1]){
        ctx.save()
        ctx.scale(side,1)
        ctx.translate(-dx*side*.08*bulge,-dy*.13*d)
        ctx.globalAlpha*=Math.min(1,(.21*d+.86*bulge)*(1-side*dx/98))
        shine(54,0,21,51,warm?'#ffea99ed':light+'eb',light+'68')
        ctx.translate(4*bulge,0)
        fill('M42 -40 C58 -34 69 5 46 34 C58 8 57 -19 42 -40Z','#ffffefbf')
        ctx.restore()
      }
      ctx.translate(dx*(.69-.22*d),dy*(.69-.22*d))
      ctx.rotate(-.32)
      ctx.scale(.46+.52*footprint,.34+.52*footprint-.06*taut)
      ctx.globalAlpha*=d
      shine(0,-10,59,45,shade+'80',shade+'50')
      shine(-4,-24,47,22,shade+'65',shade+'38')
      shine(3,18,52,31,warm?'#ffdf8ccc':light+'c5',warm?'#ffcd7066':light+'63')
      shine(8,28,34,10,'#fffef4b8','#fffcdf55')
      // A short tapered reflection slides out as the lower lip rises.
      ctx.translate(0,7*load-4)
      ctx.globalAlpha*=.45+.4*load
      fill('M-19 28 Q7 33 30 20 C21 32 2 37 -19 28Z','#fffef6')
      ctx.restore()
      // Paired curved folds taper into the contact area and pull smooth
      // again during the last part of the hold.
      if(folds>.01){
        ctx.save()
        ctx.translate(.16*dx,.16*dy)
        ctx.rotate(.1*a+.002*dx)
        ctx.globalAlpha*=folds*.55
        for(const side of [-1,1]){
          ctx.save()
          ctx.scale(side,1)
          for(const end of [-1,1]){
            ctx.save()
            ctx.scale(1,end)
            ctx.translate(4*Math.sin(seed+side+end)+3,4)
            fill('M51 50 Q43 31 25 21 Q45 27 51 50Z',shade+'bc')
            fill('M52 48 Q48 30 30 23 Q49 25 52 48Z','#fffef1eb')
            ctx.restore()
          }
          ctx.restore()
        }
        ctx.restore()
      }
      stroke(dome,light+'80',d*(4+load*2))
    }
    ctx.save()
    ctx.rotate(-.74+.13*b)
    ctx.translate(-d*dx*.19,-d*dy*.16)
    ctx.translate(a*6+bulge*5,-d*4-bulge*3)
    ctx.scale((1+b*.15)*(1-.19*d),1-d*.32)
    ctx.globalAlpha*=1-.44*d+.25*taut
    fill('M-35 -38 Q-28 -55 -6 -54 Q9 -53 4 -44 Q1 -39 -11 -37 L-27 -32 Q-40 -29 -35 -38','#fffdf3')
    dot(ctx,16,-48,5.5,5,'#fffdf3')
    ctx.globalAlpha*=1-d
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
// Printed once, before the renderer separates the moving flaps.
function printParcel(ctx,theme){
  const night=theme==='mystery'
  const ink=night?'#312044':'#783724',trim=night?'#ffc972':'#fff7d9'
  ctx.save()
  ctx.globalCompositeOperation='source-atop'
  const stroke=(path,color,width)=>{
    ctx.strokeStyle=color
    ctx.lineWidth=width
    ctx.stroke(new Path2D(path))
  }
  ctx.lineJoin=ctx.lineCap='round'
  // Wide brass corner braces or painted surf. Cached with the carton.
  if(night){
    const lacquer=ctx.createLinearGradient(0,628,0,1642)
    lacquer.addColorStop(0,'#10494ac2');lacquer.addColorStop(.25,'#042932d4')
    lacquer.addColorStop(.8,'#051c2acd');lacquer.addColorStop(1,'#145453d1')
    ctx.fillStyle=lacquer
    ctx.fillRect(0,609,1080,1050)
    const brass=ctx.createLinearGradient(0,620,0,1640)
    for(const [u,c] of [[0,'#fff1a7'],[.12,'#df8f39'],[.39,'#ffe08a'],[.65,'#b86523'],[.9,'#ffda76'],[1,'#e99241']])brass.addColorStop(u,c)
    for(const side of [0,1]){
      ctx.save()
      if(side){ctx.translate(1080,0);ctx.scale(-1,1)}
      for(const y of [775,1420]){
        const band='M68 '+y+'h114v78H68Z'
        ctx.fillStyle=brass
        ctx.fill(new Path2D(band))
        stroke(band,'#532719',7)
        stroke('M75 '+(y+10)+'h108','#fff3ad',4)
        for(const x of [99,165]){
          dot(ctx,x,y+40,13,13,'#683816')
          dot(ctx,x,y+37,10,10,'#f7b443')
          dot(ctx,x-3,y+33,5,4,'#fff8bb')
        }
      }
      stroke('M187 866V1406','#ce8936',8)
      stroke('M177 866V1406','#f4bc59',2)
      ctx.restore()
    }
    const sparkle=new Path2D('M0 -13Q2 -2 10 0Q2 2 0 13Q-2 2 -10 0Q-2 -2 0 -13')
    ctx.fillStyle=trim
    for(const [x,y,size] of [[360,729,.68],[728,677,.55],[200,738,.5],[310,748,.28],
      [877,732,.64],[850,747,.3],[463,1567,.5],[620,1572,.6],[350,1559,.3],[759,1562,.36]]){
      ctx.save()
      ctx.translate(x,y)
      ctx.scale(size,size)
      ctx.fill(sparkle)
      ctx.restore()
    }
  }
  if(!night){
    const deck=ctx.createLinearGradient(0,620,0,1640)
    deck.addColorStop(0,'#09afd0');deck.addColorStop(.16,'#116895');deck.addColorStop(.8,'#126e93');deck.addColorStop(1,'#24c8d1')
    ctx.globalAlpha=.75
    ctx.fillStyle=deck
    ctx.fillRect(0,620,1080,1030)
    ctx.globalAlpha=1
    for(const y of [689,1568]){
      for(const [shift,fill] of [[0,'#fffbe1'],[9,'#6af7e1'],[25,'#009bb4']]){
        let wave='M0 '+(y+shift)
        for(let k=0;k<10;k++)wave+='q27 -28 54 0t54 0'
        ctx.fillStyle=fill
        ctx.fill(new Path2D(wave+'v70H0Z'))
      }
    }
    for(const x of [140,940]){
      for(let y=810;y<1510;y+=84){
        stroke('M'+(x-44)+' '+y+'q20 -20 40 0t40 0','#95f9ef',6)
        dot(ctx,x-12,y+32,7,7,'#fffbcf')
      }
    }
  }
  const fold='M185 763H895L865 798H215ZM185 763V1530L215 1500V798ZM895 763V1530L865 1500V798ZM185 1530H895L865 1500H215Z'
  ctx.fillStyle=night?'#09131f91':'#043a6282'
  ctx.fill(new Path2D(fold))
  stroke(fold,night?'#161d24':'#114867',5)
  stroke('M189 758H891M187 1534H893',night?'#ebb766':'#a2f1e7',4)
  for(const [y,span] of [[639,384],[1626,400]]){
    ctx.save()
    ctx.translate(540,y)
    const line='M-'+span+' 0H'+span
    stroke(line,ink,30)
    stroke(line,trim,24)
    if(night){
      stroke(line,'#9a5535',7)
      ctx.fillStyle=trim
      for(let x=-360;x<=360;x+=45){
        ctx.save()
        ctx.translate(x,0)
        ctx.rotate(Math.PI/4)
        ctx.fillRect(-8,-8,16,16)
        ctx.restore()
      }
    }else{
      ctx.beginPath()
      ctx.rect(-span,-12,span*2,24)
      ctx.clip()
      for(let x=-span;x<span;x+=62)
        stroke('M'+x+' 14l23 -28','#d4954e',8)
    }
    ctx.restore()
  }
  // Bottom flap fittings are clear of the collectible stickers.
  if(night){
    for(const x of [269,811]){
      ctx.save()
      ctx.translate(x,1579)
      const frame='M-46 -49H46V14L0 48L-46 14Z'
      ctx.fillStyle='#ffbd53';ctx.fill(new Path2D(frame));stroke(frame,'#632d15',6)
      stroke('M-37 -40H37V9L0 36L-37 9Z','#fff1a3',5)
      dot(ctx,0,-12,16,16,'#302032')
      ctx.fillStyle='#302032';ctx.fill(new Path2D('M-6 -10L-12 17H12L6 -10Z'))
      ctx.restore()
    }
    ctx.restore()
    return
  }
  for(const [x,y,r] of [[270,1580,37],[810,1580,37]]){
    ctx.save()
    ctx.translate(x,y)
    ctx.scale(r/44,r/44)
    for(const sign of [-1,1]){
      ctx.save()
      ctx.scale(sign,1)
      for(let i=0;i<3;i++){
        const p='M40 '+(i*11-10)+'q'+(23-i*5)+' 1 '+(42-i*10)+' -7'
        stroke(p,ink,10)
        stroke(p,trim,5)
      }
      ctx.restore()
    }
    dot(ctx,0,4,45,45,ink)
    dot(ctx,0,0,44,44,trim)
    dot(ctx,0,0,39,39,'#fff8dc')
    for(let i=0;i<4;i++) arcLine(ctx,35,i*Math.PI/2-.33,i*Math.PI/2+.33,'#ec5341',15)
    dot(ctx,0,0,26,26,'#187a99')
    ctx.fillStyle='#fff7d4'
    ctx.fill(new Path2D('M-22 1H22L12 13H-12ZM-2 -21V-2H-17ZM2 -14L15 -2H2Z'))
    ctx.restore()
  }
  ctx.restore()
}

// Static foil bands, tiny stars and twin seals sit on the moving flaps.
// Paint each cardboard face with its own value range. The outer silhouette
// comes from the original carton mask, including the animated flap hinges.
function chapterPrint(ctx,ch){
  const [light,face,fold,deep,ink,trim,accent]=[
    ['#9acfff','#4e91d6','#305fa4','#192f60','#193668','#ffdf8f','#eb5934'],
    ['#ffab92','#ed6969','#b03b53','#631f39','#752344','#ffeaad','#f24561'],
    ['#a1d793','#4d9967','#256248','#0f392d','#11362a','#efc970','#177e65'],
    ['#ba96ed','#865cc3','#513184','#30194c','#312044','#ffc972','#cd2b49']
  ][ch]
  ctx.save()
  ctx.globalCompositeOperation='source-atop'
  ctx.lineCap=ctx.lineJoin='round'
  const stroke=(p,color,w)=>{
    ctx.strokeStyle=color;ctx.lineWidth=w;ctx.stroke(new Path2D(p))
  }
  const fill=(p,color)=>{ctx.fillStyle=color;ctx.fill(new Path2D(p))}
  const ramp=(x,y,endX,endY,...colors)=>{
    const gradient=ctx.createLinearGradient(x,y,endX,endY)
    colors.forEach((color,i)=>gradient.addColorStop(i/(colors.length-1),color))
    return gradient
  }
  // Recessed bed and four inner walls.
  ctx.fillStyle=deep
  ctx.fillRect(0,620,1080,1040)
  fill('M189 762H891L860 799H220Z',ramp(0,762,0,799,fold,deep))
  fill('M190 1530H890L863 1497H217Z',ramp(0,1497,0,1530,deep,fold))
  for(const side of [0,1]){
    ctx.save()
    if(side){ctx.translate(1080,0);ctx.scale(-1,1)}
    fill('M189 762L220 799V1497L190 1530Z',ramp(189,0,220,0,fold,deep))
    const flap='M58 713L190 762V1530L58 1587Z'
    ctx.clip(new Path2D(flap))
    fill(flap,ramp(70,0,197,0,light,face,face,fold))
    const ribs=new Path2D()
    for(let y=728;y<1585;y+=19){
      ribs.moveTo(70,y);ribs.lineTo(190,y+(1146-y)*.095)
    }
    ctx.strokeStyle=deep+'32';ctx.lineWidth=3;ctx.stroke(ribs)
    stroke('M64 717L189 765V1529L65 1582',ink,9)
    stroke('M67 726L181 770V1520L66 1573',light,4)
    ctx.restore()
  }
  const lid='M190 763L160 649Q155 628 177 628H903Q925 628 920 649L888 763Z'
  const lip='M188 1530H892L942 1622H141Z'
  for(const [shape,y,height,inset] of [[lid,628,135,.09],[lip,1530,92,-.14]]){
    ctx.save()
    ctx.clip(new Path2D(shape))
    const colors=inset>0?[light,face,face,fold]:[face,light,face]
    fill(shape,ramp(0,y,0,y+height,...colors))
    const grain=new Path2D()
    for(let x=133;x<953;x+=19){
      grain.moveTo(x,y);grain.lineTo(x+(540-x)*inset,y+height)
    }
    ctx.strokeStyle=deep+'29';ctx.lineWidth=3;ctx.stroke(grain)
    ctx.translate(4,0);ctx.strokeStyle='#fffbe425';ctx.lineWidth=2;ctx.stroke(grain)
    ctx.restore()
    stroke(shape,ink,7)
  }
  stroke('M185 1536H896M174 666L194 755H885L905 666',light,4)
  stroke('M190 763L220 799H860L890 763M189 1530L217 1497H863L891 1530',deep,6)
  const flute=new Path2D()
  flute.moveTo(147,1636)
  for(let x=147;x<939;x+=24){
    flute.lineTo(x+12,1625);flute.lineTo(x+24,1636)
  }
  ctx.strokeStyle=face;ctx.lineWidth=4;ctx.stroke(flute)
  stroke('M143 1621H938M149 1639H933',light,3)
  for(const [y,span] of [[651,384],[1596,400]]){
    ctx.save()
    ctx.translate(540,y)
    const line='M-'+span+' 0H'+span
    stroke(line,ink,30);stroke(line,trim,24)
    stroke(line,ch===3?'#9a5535':ink,7)
    for(let x=-360;x<=360;x+=45){
      ctx.save();ctx.translate(x,0)
      if(ch===0)dot(ctx,0,0,7,7,'#fffde8')
      if(ch===1)fill('M-10 -9H10L0 10Z',x%90?'#58a99f':accent)
      if(ch===2)fill('M-12 6Q-8 -9 12 -6Q7 8 -12 6',ink)
      if(ch===3)fill('M0 -11L11 0L0 11L-11 0Z',trim)
      ctx.restore()
    }
    ctx.restore()
  }
  for(const [x,y,r] of [[360,729,9],[728,677,8],[200,738,7],[310,748,4],[877,732,9],[850,747,4],[463,1567,7],[620,1572,8],[350,1559,4],[759,1562,5]]){
    ctx.save();ctx.translate(x,y);ctx.scale(r,r)
    fill('M0 -1.45Q.2 -.2 1 0Q.2 .2 0 1.45Q-.2 .2 -1 0Q-.2 -.2 0 -1.45',trim)
    ctx.restore()
  }
  for(const x of [270,810]){
    ctx.save();ctx.translate(x,1580);ctx.scale(.85,.85)
    for(const side of [-1,1]){
      ctx.save();ctx.scale(side,1)
      for(let j=0;j<3;j++){
        const p='M40 '+(j*11-10)+'q'+(23-j*5)+' 1 '+(42-j*10)+' -7'
        stroke(p,ink,10);stroke(p,trim,5)
      }
      ctx.restore()
    }
    dot(ctx,0,4,45,45,ink);dot(ctx,0,0,44,44,trim)
    dot(ctx,0,0,39,39,ink);dot(ctx,0,-1,35,35,accent)
    if(ch===0){
      fill('M-27 -4L27 -22L10 22L-3 8L-12 17L-11 2Z','#fff9de')
      fill('M-11 2L27 -22L-3 8L-12 17Z','#8dd6ff')
    }else if(ch===1){
      fill('M0 24C-55 -12 -12 -38 0 -13C12 -38 55 -12 0 24Z','#fff3bb')
      dot(ctx,-13,-11,6,4,'#fff',-.55)
    }else if(ch===2){
      fill('M-22 22L-9 -9L22 -22L9 9Z','#fff5b9')
      fill('M-9 -9L22 -22L9 9Z','#fc8947')
      dot(ctx,0,0,5,5,ink)
    }else{
      dot(ctx,0,-2,33,32,'#e64561')
      fill('M-25 -14H25V15H-25Z','#ffdf91')
      stroke('M-25 -14L0 3L25 -14M-24 14L-8 -2M24 14L8 -2','#a54b36',4)
      dot(ctx,0,2,5,5,'#cc2943')
    }
    ctx.restore()
  }
  ctx.restore()
}

export function emptyBox(scene,theme='',bed=document.createElement('canvas')){
  bed.width=1080
  bed.height=1920
  const ctx=bed.getContext('2d',filmRaster)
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
  if(theme==='ch4'){
    ctx.save()
    ctx.globalCompositeOperation='source-atop'
    ctx.fillStyle='#ca543642'
    ctx.fillRect(0,620,1080,1040)
    const mark=new Path2D('M-32 -20H32V20H-32Z M-32 -20L0 4L32 -20')
    ctx.strokeStyle='#832f29';ctx.fillStyle='#fff4d2';ctx.lineWidth=5
    for(const x of [239,841]){
      ctx.save();ctx.translate(x,700);ctx.rotate(x<540?-.16:.16)
      ctx.fillStyle='#fff1d1';ctx.fillRect(-33,-73,66,146)
      for(let j=-2;j<=2;j++){
        ctx.fillStyle=j%2?'#b43530':'#215180'
        ctx.fill(new Path2D('M-33 '+(j*26)+' l66 -20 v13 l-66 20 Z'))
      }
      ctx.restore()
    }
    for(const x of [274,806]){
      ctx.save();ctx.translate(x,1587);ctx.fill(mark);ctx.stroke(mark);ctx.restore()
    }
    ctx.restore()
  }else if(theme.startsWith('ch'))chapterPrint(ctx,Number(theme[2]))
  else if(theme) printParcel(ctx,theme)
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
  const g=strip.getContext('2d',filmRaster)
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
  // The two ends wind in opposite directions as the last rows leave the box.
  const twist=fresh?0:Math.sin(Math.PI*Math.max(0,(progress-.52)/.48))**2
  ctx.rotate(-.038*twist)
  ctx.scale(parcelScale*(1-.095*twist),1-.13*twist)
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
  // Limit sampling to the projected diameter as the roll grows and shrinks.
  const bands=Math.max(12,Math.min(64,Math.ceil(r*ctx.canvas.width/1530)))
  const step=Math.PI/bands
  for(let i=0;i<bands;i++){
    const angle=i*step-Math.PI/2
    const y=r*Math.sin(angle)
    const next=r*Math.sin(angle+step)
    const v=(234+angle*102-progress*game.rows*156+1872)%468
    const pinch=twist*Math.cos(angle)*34
    ctx.drawImage(strip,0,v,strip.width,step*102,-426+pinch,y,852-2*pinch,next-y+.7)
  }
  if(twist>.001){
    ctx.save()
    ctx.globalAlpha=.5*twist
    ctx.lineWidth=9
    for(let x=-470;x<480;x+=106){
      const wind=twist*(x/470)*r
      ctx.strokeStyle=light
      ctx.beginPath()
      ctx.moveTo(x-wind,-r)
      ctx.quadraticCurveTo(x+wind*.45,0,x+wind,r)
      ctx.stroke()
    }
    ctx.restore()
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
    ctx.rotate(progress*13+sign*twist*1.8)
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

// Match the language picker gloss, with one shared reflection across the sheet.
export function drawReadyShine(ctx,game,u,reduced){
  const {x,y,w,h}=filmArea
  ctx.save()
  ctx.translate(x,y)
  ctx.scale(w,h)
  const slope=.4
  const front=-.07+1.54*u
  if(reduced){
    ctx.fillStyle='rgba(255,255,230,'+.32*Math.sin(Math.PI*u)+')'
  }else{
    // A constant x + slope*y describes a diagonal band in normalized film space.
    const dx=.18/(1+slope*slope)
    const band=ctx.createLinearGradient(front-dx,-dx*slope,front+dx,dx*slope)
    for(const [at,color] of [[0,'#beffff00'],[.19,'#deffff66'],[.25,'#ffffff12'],
      [.42,'#fffbd970'],[.51,'#fffffff2'],[.59,'#fffef5b0'],[.73,'#edffff42'],[1,'#ceffff00']])
      band.addColorStop(at,color)
    ctx.fillStyle=band
    ctx.globalAlpha=.24
    ctx.fillRect(0,0,1,1)
    ctx.globalAlpha=.92
  }
  const giant=game.giant
  for(const {i,col,row} of game.cells){
    if(game.isFlat(i) || game.presses.has(i)) continue
    const large=giant?.tiles.includes(i)
    if(large && i!==giant.i) continue
    const half=large?1:.5
    const cx=(col+half)/game.cols, cy=(row+half)/game.rows
    const rx=(large ? .75 : .427)/game.cols, ry=(large ? .72 : .404)/game.rows
    const distance=cx+slope*cy-front
    if(!reduced && Math.abs(distance)>.18+rx+slope*ry) continue
    dot(ctx,cx,cy,rx,ry,ctx.fillStyle)
    if(reduced || (col+row*3)%5!==0) continue
    const flash=1-Math.abs(distance-.05)/.1
    if(flash<=0) continue
    ctx.save()
    ctx.translate(cx-rx*.45,cy-ry*.48)
    ctx.scale(.022*flash,.029*flash)
    ctx.beginPath()
    ctx.moveTo(0,-1)
    ctx.quadraticCurveTo(.09,-.1,1,0)
    ctx.quadraticCurveTo(.09,.1,0,1)
    ctx.quadraticCurveTo(-.09,.1,-1,0)
    ctx.quadraticCurveTo(-.09,-.1,0,-1)
    ctx.fillStyle='#ffffef'
    ctx.fill()
    ctx.restore()
  }
  ctx.restore()
}

// Two sheets are visible at most, while one rolls off the other.
const rimLayers=new Map()
export function sheetRim(ctx,material,cols=5){
  const key=material+'-'+cols
  const layer=rimLayers.get(key) ?? stillLayer()
  rimLayers.delete(key)
  rimLayers.set(key,layer)
  if(rimLayers.size>2) rimLayers.delete(rimLayers.keys().next().value)
  const {x,y,w,h}=filmArea
  layer(ctx,key,[x-60,y-60,w+120,h+140],g=>paintRim(g,material,cols))
}
function paintRim(ctx,material,cols){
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
      if(game.material===6){
        ctx.fillStyle='#eba950';ctx.fill(new Path2D('M0 -12L9 0L0 12L-9 0Z'))
        dot(ctx,-1,-3,3,3,'#fff9ca')
      }else if(game.material===7){
        dot(ctx,0,0,11,11,'#a4f8ff');dot(ctx,-3,-4,5,4,'#ffffff')
      }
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
    if(!game.giant?.tiles.includes(c.i)) drawPocket(ctx,c,game.material)
  }
}
