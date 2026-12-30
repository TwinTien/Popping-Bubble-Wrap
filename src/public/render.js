import {clearMode} from './clear-five.js'
import { chapterArt } from './miniatures.js'
import { createParcelLabel } from './toy-phone.js'
import { filmArea, parcelScale } from './cascade.js'
import { drawToyNotes, drawRewards, drawFlight, prizeConfetti, drawStamp, drawPrizeFrames, regionOutlines, regionPath } from './rewards.js'
import { filmRaster, fillSheet, drawPocket, warmPocket, filmPose, sheetRim, drawRoll, drawReadyShine, emptyBox } from './pockets.js'
import { cells, clamp } from './game.js'
import { createMembrane, surfacePose } from './membrane.js'

// Impulses are sampled from game time so pausing and slow frames cannot accumulate drift.

const arrowColors={
  1:['#a7eeff','#399cff','#1956ae'],
  4:['#f5ccff','#be6aff','#6730a9'],
  3:['#ffcfbd','#ff6868','#b32647'],
  2:['#ffe3a4','#ff9033','#bb4916'],
  8:['#bdf9ff','#00b6cb','#075668'],
  12:['#eedaff','#8940df','#40108c'],
  5:['#ffd1fb','#f246a4','#9c1f69'],
  9:['#ffcbb4','#f47958','#9c311c'],
  6:['#deffa7','#79c334','#336d19'],
  10:['#a7ffdc','#28b789','#085e47'],
  7:['#ffc8d7','#e23866','#96113b'],
  11:['#fff2b6','#db9b38','#894715'],
  13:['#ccdaff','#595ee9','#262194'],
  14:['#f6c5ff','#bf33b0','#71166c'],
  15:['#fff9c3','#ffcf26','#a75c09']
}
function arrowPalette(ranks){
  if(clearMode)return ranks[0]===2 ? ['#fff7ad','#ffb41b','#9c420a'] : ['#affff9','#16b9aa','#09546b']
  return arrowColors[ranks.reduce((m,n,k)=>n?m|(1<<k):m,0)]
}
function drawArrowBubble(film,c,ranks,squeeze,scale,glint=0,hits=0){
 const busy=ranks.filter(Boolean).length>2
 const dot=(ctx,x,y,w,h,fill,angle=0)=>{
   ctx.beginPath();ctx.ellipse(x,y,w,h,angle,0,2*Math.PI);ctx.fillStyle=fill;ctx.fill()
 }
 film.save()
 film.translate(c.x,c.y)
 const [light,mid,dark]=arrowPalette(ranks)
 const full=clearMode?ranks[0]===2:ranks.includes(3)
 film.scale(scale,scale)
 if(full){
   film.shadowColor='#fff472'
   film.shadowBlur=13
 }
 // The weld stays in place while the colored dome compresses.
 dot(film,0,0,74,74,dark)
 film.shadowBlur=0
 dot(film,0,0,70,70,mid)
 film.scale(1+.06*squeeze,1-.18*squeeze)
 const grad=film.createLinearGradient(0,-69,0,69)
 grad.addColorStop(0,light);grad.addColorStop(.53,mid);grad.addColorStop(1,dark)
 dot(film,0,0,73,73,dark)
 dot(film,0,0,69,69,light)
 dot(film,0,0,66,66,grad)
 const gloss=film.createRadialGradient(-19,-48,2,-19,-48,73)
 gloss.addColorStop(0,'#ffffff60')
 gloss.addColorStop(1,'#ffffff00')
 dot(film,0,0,65,65,gloss)
 dot(film,-23,-44,24,9,'#ffffffe0',-.44)
 dot(film,-48,-23,6,5,'#fff')
 film.beginPath();film.arc(0,0,58,.26,1.77)
 film.lineWidth=5;film.strokeStyle=light;film.stroke()
 if(clearMode){
   if(hits)drawBlastCount(film,hits,dark)
 }else{
   const icon=new Path2D()
   for(let k=0;k<8;k++){
     const rank=ranks[[0,2,1,3][k%4]]
     if(!rank)continue
     const angle=k*Math.PI/4,x=Math.cos(angle),y=Math.sin(angle),a=busy?9:13
     if(rank>=2){
       icon.moveTo(44*x-a*y,44*y+a*x);icon.lineTo(56*x,56*y);icon.lineTo(44*x+a*y,44*y-a*x)
     }
     if(rank===3){
       film.save();film.shadowColor='#fff472';film.shadowBlur=10;film.strokeStyle='#ffffad';film.lineWidth=10;film.beginPath()
       film.arc(0,0,70,angle-.31,angle+.31);film.stroke();film.restore()
     }
     icon.moveTo(0,0);icon.lineTo(41*x,41*y)
     icon.moveTo(29*x-a*y,29*y+a*x);icon.lineTo(41*x,41*y);icon.lineTo(29*x+a*y,29*y-a*x)
   }
   film.save()
   const size=hits ? .65 : .76
   film.translate(0,hits?-17:0)
   film.scale(size,size)
   film.lineCap='round';film.lineJoin='round'
   for(const [color,w] of [[dark,15],['#fffdf2',busy?7:9]]){
     film.strokeStyle=color;film.lineWidth=w;film.stroke(icon)
   }
   film.restore()
   if(hits==='MAX' || hits>1)drawBlastCount(film,hits,dark)
 }
 if(glint>.03){
   film.translate(36,-43)
   film.scale(glint,glint)
   film.fillStyle='#ffffdf'
   film.fill(new Path2D('M0 -20 Q2 -2 15 0 Q2 2 0 20 Q-2 2 -15 0 Q-2 -2 0 -20'))
 }
 film.restore()
}

const blastPaths=new WeakMap()
function addBlastFrame(groups,game,trace,ranks){
  if(!trace?.length)return
  let frame=blastPaths.get(trace)
  if(!frame){
    const cover=trace.map(hit=>hit.i).sort((a,b)=>a-b)
    const overGift=game.prizes.some(p=>game.opened(p) && p.cover.some(i=>cover.includes(i)))
    frame={key:cover.join(','),path:regionPath(game,regionOutlines(game,cover),overGift?11:5,60)}
    blastPaths.set(trace,frame)
  }
  // Two bubbles in the same relay can have exactly the same footprint.
  // Alternate their dash colors on a single path.
  if(!groups.has(frame.key))groups.set(frame.key,{path:frame.path,colors:new Set()})
  groups.get(frame.key).colors.add(arrowPalette(ranks))
}

function drawBlastFrames(ctx,groups){
  ctx.save()
  ctx.lineCap='round'
  for(const {path,colors} of groups.values()){
    const step=colors.size===1?34:30
    ctx.setLineDash([15,step*colors.size-15])
    let offset=0
    for(const [light,mid,dark] of colors){
      ctx.lineDashOffset=offset
      for(const [w,color] of [[12,dark],[9,mid],[4,light]]){
        ctx.lineWidth=w
        ctx.strokeStyle=color
        ctx.stroke(path)
      }
      offset+=step
    }
  }
  ctx.restore()
}

function drawBlastPreview(ctx,game,press,t,reduced){
  const trace=game.blastPreview(press)
  if(!trace?.length)return
  const [light,mid,dark]=arrowPalette(game.arrows[press.cell])
  const elapsed=t-press.start, duration=Math.max(1,trace.at(-1).at)
  ctx.save()
  for(const {i,at} of trace){
    const {x,y,mark,firm}=game.cells[i]
    // Fit even a long chain into the first part of the existing hold.
    const progress=reduced?1:clamp((elapsed-85*at/duration)/65)
    if(!progress)continue
    ctx.globalAlpha=progress
    if(!game.arrows[i]){
      const tint=ctx.createLinearGradient(x,y-67,x,y+67)
      tint.addColorStop(0,light)
      tint.addColorStop(.63,mid)
      tint.addColorStop(1,dark)
      ctx.fillStyle=tint
      ctx.globalAlpha=progress*((mark || firm) ? .46 : .8)
      ctx.beginPath()
      ctx.arc(x,y,68,0,2*Math.PI)
      ctx.fill()
      ctx.globalAlpha=progress
      ctx.fillStyle='#ffffffbf'
      ctx.beginPath()
      ctx.ellipse(x-25,y-39,23,9,-.52,0,2*Math.PI)
      ctx.fill()
      if(!mark && !firm){
        ctx.save()
        ctx.translate(x+19,y+11)
        ctx.fillStyle='#ffffed'
        ctx.fill(blastSpark??=new Path2D('M0 -21 Q3 -2 16 0 Q3 2 0 21 Q-3 2 -16 0 Q-3 -2 0 -21'))
        ctx.restore()
      }
    }
    ctx.beginPath()
    ctx.arc(x,y,69,0,2*Math.PI)
    ctx.lineWidth=15
    ctx.strokeStyle=mid
    ctx.stroke()
    ctx.lineWidth=8
    ctx.strokeStyle='#fffff4'
    ctx.stroke()
  }
  ctx.restore()
}
let blastSpark

function drawBlastCount(ctx,hits,dark){
  ctx.save()
  ctx.textAlign='center'
  ctx.textBaseline='middle'
  ctx.font=clearMode?'900 48px system-ui,sans-serif':'900 40px system-ui,sans-serif'
  ctx.lineJoin='round'
  ctx.lineWidth=9
  ctx.strokeStyle=dark
  ctx.fillStyle='#fff9da'
  const label=hits==='MAX'?'MAX':'×'+hits
  ctx.strokeText(label,0,clearMode?3:32,108)
  ctx.fillText(label,0,clearMode?3:32,108)
  ctx.restore()
}

const tokenArt={
  stamp:['#b63632','#fff4d6','M-33 -24H33V24H-33Z M-33 -23L0 2L33 -23 M-33 24L-9 -1 M33 24L9 -1'],
  heart:['#942143','#ff5c73','M0 31C-72 -15 -19 -45 0 -17C19 -45 72 -15 0 31Z'],
  cross:['#175342','#ffe675','M-42 0L-19 -21V-8H19V-21L42 0L19 21V8H-19V21Z'],
  moon:['#632c81','#ffe570','M11 -32A33 33 0 1 0 32 11A28 28 0 0 1 11 -32Z']
}
function drawToken(ctx,mark,x,y,size){
  const art=tokenArt[mark]
  const path=art[3]??=new Path2D(art[2])
  ctx.save()
  ctx.translate(x,y)
  ctx.scale(size,size)
  ctx.lineCap=ctx.lineJoin='round'
  ctx.strokeStyle='#fff9dd'
  ctx.lineWidth=12
  ctx.stroke(path)
  ctx.fillStyle=art[1]
  ctx.fill(path)
  ctx.strokeStyle=art[0]
  ctx.lineWidth=5
  ctx.stroke(path)
  ctx.restore()
}
function mailTray(ctx,game,t,reduced){
  ctx.save()
  ctx.translate(765,2166)
  ctx.beginPath()
  ctx.roundRect(-225,-60,450,120,36)
  ctx.fillStyle='#214772'
  ctx.fill()
  ctx.strokeStyle='#ffdf96'
  ctx.lineWidth=7
  ctx.stroke()
  let x=-140
  for(const c of game.cells){
    if(c.mark!=='stamp')continue
    const collected=game.isFlat(c.i)
    const u=reduced?1:clamp((t-game.popAt[c.i])/320)
    ctx.globalAlpha=collected?1:.34
    drawToken(ctx,'stamp',x,0,1.32+(collected ? .38*Math.sin(Math.PI*u):0))
    if(collected){
      ctx.beginPath()
      ctx.arc(x+41,22,22,0,Math.PI*2)
      ctx.fillStyle='#258559';ctx.fill()
      ctx.strokeStyle='#fff';ctx.lineWidth=4;ctx.stroke()
      ctx.beginPath();ctx.moveTo(x+31,22);ctx.lineTo(x+39,30);ctx.lineTo(x+52,13);ctx.stroke()
    }
    x+=140
  }
  ctx.restore()
}
export function cartonMotion(game,t,reduced=false){
  const m={x:0,y:0,tilt:0,top:0,bottom:0,left:0,right:0}
  if(reduced) return m
  for(const {i,t:start,power} of game.rings){
    const u=(t-start)/450
    if(u<0 || u>=1) continue
    const c=game.cells[i], x=2*c.col/(game.cols-1)-1,y=2*c.row/(game.rows-1)-1
    const force=(power>=3?1.5+.32*power:1)*(1-u)**2
    const kick=force*sin(23*u)
    m.x-=x*kick*6
    m.y-=kick*(5+3*y)
    m.tilt+=kick*x*.003
    const wave=(p,rate)=>force*(.12+.88*((1+p)/2)**2)*sin(rate*u)
    m.top+=wave(-y,15)
    m.bottom+=wave(y,17)
    m.left+=wave(-x,19)
    m.right+=wave(x,18)
  }
  if(game.aftershock){
    const age=clamp((t-game.aftershock.t)/390)
    const flex=sin(age*Math.PI*3)*(1-age)**2*Math.min(1.6,game.aftershock.hits*.16)
    m.top+=flex
    m.bottom+=flex
    m.left+=flex*.8
    m.right+=flex*.8
    m.y+=flex*5
  }
  const fill=clamp((t-game.waveAt)/930)
  if(fill>0 && fill<1){
    m.top+=.8*sin(Math.PI*fill)
    m.bottom+=.6*sin(2*Math.PI*fill)
  }
  if(game.clutch && t>=game.revealAt){
    const j=clamp((t-game.revealAt)/450)
    m.y+=19*sin(j*19)*(1-j)**2
    m.left+=sin(j*12)*(1-j)
    m.right+=sin(j*12)*(1-j)
  }
  const roll=game.rollProgress(t)
  if(roll>0 && roll<1){
    const tap=sin(roll*game.rows*Math.PI*2)*sin(roll*Math.PI)
    m.left+=.24*tap
    m.right+=.24*tap
    m.bottom+=roll*.6*tap
  }
  const cap=Math.tanh
  m.x=12*cap(m.x/12)
  m.y=14*cap(m.y/14)
  m.tilt=.006*cap(m.tilt/.006)
  for(const k of ['top','bottom','left','right']) m[k]=.19*cap(m[k]*.76)
  // The lower lip has only a narrow clearance above the move counter.
  m.bottom=max(m.bottom,-.035)
  return m
}

// Paint each flap about its crease. A narrow overlap hides subpixel seams at the hinges.
function cartonParts(box,raster){
  const part=(x,y,w,h,path)=>{
    const tile=document.createElement('canvas')
    tile.width=w
    tile.height=h
    const ctx=tile.getContext('2d',raster)
    ctx.translate(-x,-y)
    ctx.clip(new Path2D(path))
    ctx.drawImage(box,0,0)
    const shadow=document.createElement('canvas')
    shadow.width=w
    shadow.height=h
    const shade=shadow.getContext('2d',raster)
    shade.drawImage(tile,0,0)
    shade.globalCompositeOperation='source-in'
    shade.fillStyle='#632807'
    shade.fillRect(0,0,w,h)
    return {tile,shadow,x,y}
  }
  const top=part(149,426,786,148,'M149 426H935V549L888 573H190L149 551Z')
  const bottom=part(130,1336,820,120,'M190 1336H889L950 1432V1456H130V1432Z')
  const left=part(55,520,138,877,'M55 520L193 571V1338L55 1397Z')
  const right=part(886,520,138,877,'M886 571L1024 520V1397L886 1338Z')
  return (ctx,m)=>{
    ctx.save()
    ctx.translate(765,1360)
    const scale=parcelScale*1530/1080
    ctx.scale(scale,scale)
    ctx.translate(-540,-960)
    const flap=({tile,shadow,x,y},px,py,dx,dy)=>{
      ctx.save()
      ctx.translate(px,py)
      ctx.transform(1-dx,dx*.22,-dy*.19,1-dy,0,0)
      ctx.drawImage(tile,x-px,y-py)
      if(dx+dy>.005){
        ctx.globalAlpha=(dx+dy)*.94
        ctx.drawImage(shadow,x-px,y-py)
      }
      ctx.restore()
    }
    flap(left,190,0,m.left,0)
    flap(right,888,0,m.right,0)
    flap(top,0,571,0,m.top)
    flap(bottom,0,1338,0,m.bottom)
    ctx.drawImage(box,190,571,698,767,190,571,698,767)
    ctx.restore()
  }
}

const defaultCells = cells
const tau = 2 * Math.PI,
  brown = '#522609',
  blue = '#0665ba',
  red = '#cd261c'
const colors = [brown, blue, red]
const { sin, cos, sqrt, abs, min, max } = Math

// Derive motion from the pausable clock. A neighbor impulse never changes hit
// testing or pops another cell. Multiple nearby impacts share one displacement cap.
// Stretch the instant of impact visually. Keep input, combo and turn clocks real-time.
export const megaAge=ms=>ms<120?ms*.32:ms-81.6

export function sheetMotion(game, t, reduced = false) {
  const cells = game.cells || defaultCells, cols = game.cols || 5
  const cfg = game.cfg.motion
  const offsets = new Map()
  const kickAge = (t - game.lastSnap) / cfg.kickMs
  const kick = !reduced && kickAge >= 0 && kickAge < 1
    ? Math.round(cfg.kickPx * cos(tau * kickAge) * (1 - kickAge) ** 2) : 0
  if (reduced || game.scroll > 0) return { offsets, kick }
  for (const c of cells) {
    const age = t - game.popAt[c.i]
    if (age < 0 || age > cfg.neighborMs + 2 * cfg.neighborDelayMs) continue
    const press = game.presses.get(c.i)
    if (!press && !game.cols) continue
    const strength = press?.silver ? 0.82 : 1
    for (const n of cells) {
      if (game.presses.has(n.i)) continue
      const dx = (c.i % cols) - (n.i % cols)
      const dy = Math.floor(c.i / cols) - Math.floor(n.i / cols)
      if (abs(dx) > 1 || abs(dy) > 1) continue
      const diagonal = dx && dy
      const u = (age - cfg.neighborDelayMs * (diagonal ? 2 : 1)) / cfg.neighborMs
      if (u <= 0 || u >= 1) continue
      const pull = strength * (diagonal ? 0.38 : 1) * sin(tau * u) * (1 - u)
      const m = offsets.get(n.i) ?? { x: 0, y: 0, squeeze: 0 }
      m.x += dx * pull * cfg.pullPx
      m.y += dy * pull * cfg.pullPx
      m.squeeze += pull
      offsets.set(n.i, m)
    }
  }
  // The film draws adjacent pockets inward while the finger is still down.
  if(game.cols) for(const press of game.presses.values()){
    if(game.isFlat(press.cell)) continue
    const c=cells[press.cell], depth=game.deformation(press,t).depth
    for(const i of game.neighbors(press.cell)){
      if(game.isFlat(i) || game.presses.has(i))continue
      const dx=c.col-cells[i].col, dy=c.row-cells[i].row
      const facing=clamp(.5-(dx*press.dx+dy*press.dy)/156)
      const force=depth*(dx && dy ? .53 : 1.06)*(game.charge[c.i]>=4?1.5:1)*(.65+.7*facing)
      const m=offsets.get(i)??{x:0,y:0,squeeze:0}
      m.x+=dx*force*cfg.pullPx
      m.y+=dy*force*cfg.pullPx
      m.squeeze+=force*.56
      // When two fingers pull from opposite sides the shared dome rises.
      if(m.from!=null && m.from!==press.cell) m.bridge=Math.min(.13,m.squeeze*.105)
      m.from=press.cell
      offsets.set(i,m)
    }
  }
  if(game.cols){
    // A taut pocket compresses adjacent film. A burst pushes a travelling ripple outward.
    for(const c of cells){
      const level=game.charge[c.i]
      if(level<3) continue
      for(const j of game.neighbors(c.i)){
        if(game.isFlat(j)||game.presses.has(j)) continue
        const m=offsets.get(j)??{x:0,y:0,squeeze:0}
        const fill=clamp((t-game.chargedAt[c.i])/320)
        const f=-(level-2)*(.23*fill+.17*sin(Math.PI*fill))
        m.x+=(cells[j].col-c.col)*f*6
        m.y+=(cells[j].row-c.row)*f*6
        m.squeeze+=abs(f)
        offsets.set(j,m)
      }
    }
    if(game.aftershock && t-game.aftershock.t<680){
      const origin=cells[game.aftershock.i]
      for(const c of cells){
        if(game.isFlat(c.i) || game.presses.has(c.i))continue
        const dx=c.col-origin.col,dy=c.row-origin.row,d=Math.hypot(dx,dy)
        const u=(t-game.aftershock.t-42*d)/260
        if(!d || u<=0 || u>=1)continue
        const force=sin(tau*u)*(1-u)*Math.min(1.6,game.aftershock.hits*.16)
        const m=offsets.get(c.i)??{x:0,y:0,squeeze:0}
        m.x+=dx*force*10/d
        m.y+=dy*force*10/d
        m.squeeze+=force*.4
        offsets.set(c.i,m)
      }
    }
    if(game.mega && t-game.mega.t<670){
      const origin=cells[game.mega.i]
      for(const c of cells){
        if(game.isFlat(c.i)||game.presses.has(c.i)) continue
        const dx=c.col-origin.col,dy=c.row-origin.row,d=Math.hypot(dx,dy)
        const u=clamp((megaAge(t-game.mega.t)-47*d)/210)
        if(!u||u===1) continue
        const f=sin(tau*u)*(1-u)*(game.mega.power===5?2.45:1.95)
        offsets.set(c.i,{x:dx*f*8/d,y:dy*f*8/d,squeeze:f})
      }
    }
  }
  if(game.giant && !game.finishing && !Number.isFinite(game.claimAt)){
    for(const prize of game.prizes){
      const age=t-prize.stir
      if(!(age>=0 && age<540)) continue
      for(const i of prize.cover){
        if(game.isFlat(i) || game.presses.has(i)) continue
        const lift=sin(Math.PI*age/540)**2
        offsets.set(i,{x:5*lift*sin(age*.035),y:-10*lift,squeeze:-.7*lift})
      }
    }
    if(!game.isFlat(24) && game.giant.air){
      for(const i of game.giant.rim){
        if(game.isFlat(i) || game.presses.has(i)) continue
        const c=cells[i], force=game.giant.air*.008
        const m=offsets.get(i) || {x:0,y:0,squeeze:0}
        m.x+=(c.x-game.giant.x)*force
        m.y+=(c.y-game.giant.y)*force
        offsets.set(i,m)
      }
    }
  }
  for (const m of offsets.values()) {
    const k = min(1, cfg.pullPx*(game.cols?1.36:1) / (Math.hypot(m.x, m.y) || 1))
    m.x *= k
    m.y *= k
    m.squeeze = min(1, max(-0.5, m.squeeze))
  }
  return { offsets, kick }
}

// Use the same sheet coordinates as Cascade.point, independent of screen size.
export function magnifierPose(game, press, t, reduced) {
  const cfg = game.cfg.magnifier
  if (!cfg || !press || game.presses.get(press.cell) !== press) return null
  // The floating lens would hide cells in the blast preview.
  if(!clearMode && game.story && (game.arrows?.[press.cell] || press.blast))return null
  const age = t - game.popAt[press.cell]
  const charged = age>=0 && age<cfg.holdMs+cfg.closeMs && game.rings.some(r=>r.i===press.cell && r.power>=3)
  const closing = press.released != null ? t - press.released : age - (charged ? 0 : cfg.holdMs)
  if (closing >= cfg.closeMs) return null
  const smooth = u => u*u*(3-2*u)
  const open = smooth(clamp(((press.released ?? t) - press.start) / cfg.openMs))
  const opacity = open * (1 - smooth(clamp(closing / cfg.closeMs)))
  const {col, row} = game.cells[press.cell]
  return {
    x: filmArea.x + (col + .5) * filmArea.w / game.cols,
    y: filmArea.y + (row + .5) * filmArea.h / game.rows - cfg.lift,
    radius: cfg.radius * (reduced ? 1 : .78 + .22 * opacity),
    opacity,
  }
}

// The glass and its soft shadow, painted once and scaled while the lens opens.
let lensBase
function lensShadow(radius) {
  if (lensBase?.radius === radius) return lensBase.tile
  const tile = document.createElement('canvas')
  tile.width = tile.height = 2 * (radius + 60)
  const ctx = tile.getContext('2d',filmRaster)
  ctx.shadowColor = '#06344488'
  ctx.shadowBlur = 18
  ctx.shadowOffsetY = 10
  ctx.fillStyle = '#176b76'
  ctx.beginPath()
  ctx.arc(radius + 60, radius + 60, radius + 10, 0, tau)
  ctx.fill()
  lensBase = {radius, tile}
  return tile
}

function drawMagnifier(ctx, sheet, cell, kick, pose, pressure) {
  const {x, y, radius:r, opacity} = pose
  const layer = ctx.canvas
  layer.hidden = false
  layer.style.left = 'calc(var(--board-left,0%) + var(--board-size,100%) * '+(x/1530)+')'
  layer.style.top = 'calc(var(--axis,50%) + var(--board-height,177.778cqw) * '+(y/2720-.5)+')'
  ctx.clearRect(0, 0, layer.width, layer.height)
  ctx.save()
  ctx.translate(layer.width/2, layer.height/2)
  ctx.globalAlpha = opacity
  const full = layer.width/2 - 60, half = (full + 60) * (r + 10) / (full + 10)
  ctx.drawImage(lensShadow(full), -half, -half, 2*half, 2*half)
  ctx.save()
  ctx.beginPath()
  ctx.arc(0, 0, r, 0, tau)
  ctx.clip()
  // Sample the painted film before compositing the lens, including the rupture.
  ctx.drawImage(sheet, cell.x - 78, cell.y + kick - 78, 156, 156, -r, -r, r*2, r*2)
  ctx.restore()
  ctx.lineCap = 'round'
  const arc = (radius, start, end, color, width) => {
    ctx.beginPath()
    ctx.arc(0, 0, radius, start, end)
    ctx.strokeStyle = color
    ctx.lineWidth = width
    ctx.stroke()
  }
  arc(r, 0, tau, '#efffff', 9)
  if (pressure > 0) arc(r, -tau/4, tau*(pressure-.25), '#4fffd1', 9)
  arc(r-13, 3.65, 4.35, '#ffffffdb', 7)
  arc(r-13, 4.43, 4.5, '#fff', 7)
  ctx.restore()
}

// V8 end-frame coordinates in the original 1530 × 2720 artwork.
export function createRenderer(display, game, { parcel, duck, domes, wrap, scene, art }) {
  let cells = defaultCells
  const canvas = scene ? document.createElement('canvas') : display
  if (scene) {
    canvas.width = 1300
    canvas.height = 1860
    // Keep board coordinates fixed, but avoid a 1080p composite on small displays.
    const pixels = Math.min(innerWidth, innerHeight * 9/16) * devicePixelRatio
    const maxUnits = matchMedia('(pointer: coarse)').matches ? 90 : 120
    const units = Math.max(80, Math.min(maxUnits, Math.ceil(pixels/9)))
    display.width = units * 9
    display.height = units * 16
  }
  // Keep the sheet, lens and flap caches on the same raster path for low-DPI screens.
  const raster=scene ? filmRaster : {}
  const output = display.getContext('2d', { alpha: Boolean(scene), ...raster })
  // Float over the level selector without intercepting any pointer events.
  const originals=art
  let activeBook=0,label=scene && createParcelLabel(output,art)
  let lensContext
  if (scene && game.cfg.magnifier) {
    const layer = document.createElement('canvas')
    layer.width = layer.height = 2 * (game.cfg.magnifier.radius + 60)
    layer.hidden = true
    layer.setAttribute('aria-hidden', 'true')
    layer.style.cssText = 'position:absolute;pointer-events:none;transform:translate(-50%,-50%);height:auto;width:' + (100*layer.width/1530) + '%'
    document.getElementById('chest').after(layer)
    lensContext = layer.getContext('2d',{willReadFrequently:true})
  }
  const empty=scene && emptyBox(scene)
  const portraitWidth=display.width
  let layoutDirty=true, between
  if(scene) {
    // A narrow viewport needs the missing flap pixels for the opening animation.
    empty.id='flaps'
    empty.hidden=true
    document.getElementById('stage').before(empty)
    window.addEventListener('resize',()=>{
      layoutDirty=true
      if(between && !display.parentElement.inert)fitViewport()
    })
  }
  function fitViewport(){
    between=display.parentElement.classList.contains('between')
    if(!layoutDirty)return
    layoutDirty=false
    const width=display.parentElement.getBoundingClientRect().width
    // Keep one backing store through the entire reveal. Resizing it clears the frame.
    const ratio=!width ? 1 : Math.min(6,Math.max(1,innerWidth/width))
    const pixels=portraitWidth+2*Math.ceil((ratio-1)*portraitWidth/2)
    if(display.width!==pixels){
      display.width=pixels
      display.style.setProperty('--viewport-width',100*pixels/portraitWidth+'%')
      restingCells=null
    }
    if(!between && width)game.camera?.measure(display.getBoundingClientRect())
  }
  let paintCarton=scene && cartonParts(empty,raster), cartonTheme=''
  let g = canvas.getContext('2d', { alpha: false, ...raster,willReadFrequently:!!scene })
  const seq = game.seq
  const types = seq.map((s) => (s.color === 'blue' ? 1 : 2))
  const motion = game.cfg.motion
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
  function path(p, fill, stroke, w = 2) {
    if (typeof p === 'string') p = new Path2D(p)
    if (fill) {
      g.fillStyle = fill
      g.fill(p)
    }
    if (stroke) {
      g.strokeStyle = stroke
      g.lineWidth = w
      g.stroke(p)
    }
  }
  function bar(x, y, w, h, r, ...paint) {
    const p = new Path2D()
    p.roundRect(x, y, w, h, r)
    path(p, ...paint)
  }
  function oval(x, y, rx, ry, ...paint) {
    const p = new Path2D()
    p.ellipse(x, y, rx, ry, 0, 0, tau)
    path(p, ...paint)
  }
  function circle(x, y, r, ...paint) {
    oval(x, y, r, r, ...paint)
  }
  function gradient(y, h, stops) {
    const gr = g.createLinearGradient(0, y, 0, y + h)
    stops.forEach((s, i) => gr.addColorStop(i / (stops.length - 1), s))
    return gr
  }
  function text(s, x, y, size, color = brown, width = 475) {
    g.font = '900 ' + size + 'px "Segoe UI",system-ui,sans-serif'
    g.fillStyle = color
    g.textAlign = 'center'
    g.textBaseline = 'middle'
    g.fillText(s, x, y, width)
  }
  function scope(draw) {
    g.save()
    draw()
    g.restore()
  }
  function glow(c, b) {
    g.shadowColor = c
    g.shadowBlur = b
  }
  function star(x, y, size, fill, angle = 0) {
    scope(() => {
      g.translate(x, y)
      g.rotate(angle)
      g.scale(size, size)
      path('M0 -1 Q.13 -.1 .8 0 Q.1 .1 0 1 Q-.11 .1 -.8 0 Q-.13 -.1 0 -1', fill)
    })
  }
  // Source regions in Bao's 992 × 1586 wrap.png. The board only uses the film below the HUD.
  const pitch = cells[1].x - cells[0].x
  const tints = [
    null,
    { x: 683, y: 834, ink: '#00e2e7', core: '#00b7bf', mid: '#00c9cf' },
    { x: 304, y: 1025, ink: '#ff0061', core: '#e50650', mid: '#f40b59' },
  ]
  const left = [0, 211, 401, 591, 783, 992]
  const rowY = [170, 361, 553, 744, 936, 1128, 1318, 1509]
  // Each entry chooses an unmarked row of the same column. Keep the original light direction.
  const clean = [
    [2, 6, 5, 6, 0],
    [5, 6, 6, 5, 1],
    [2, 6, 5, 6, 2],
    [5, 6, 6, 5, 4],
    [2, 6, 5, 6, 5],
    [6, 6, 6, 6, 6],
  ]
  function filmBase() {
    // Continue the sheet right to the box edges, without extra grid lines or color grading.
    g.drawImage(wrap, 0, 155, 992, 20, 58, 452, 825, 26)
    g.drawImage(wrap, 0, 1507, 992, 33, 58, 1413, 825, 27)
    for (const c of cells) {
      const col = c.i % 5,
        row = Math.floor(c.i / 5)
      const sy = clean[row][col]
      const x0 = col === 0 ? 58 : Math.round(c.x - pitch / 2)
      const x1 = col === 4 ? 883 : Math.round(c.x + pitch / 2)
      const y0 = Math.round(c.y - pitch / 2),
        y1 = Math.round(c.y + pitch / 2)
      g.drawImage(
        wrap,
        left[col],
        rowY[sy],
        left[col + 1] - left[col],
        rowY[sy + 1] - rowY[sy],
        x0,
        y0,
        x1 - x0,
        y1 - y0,
      )
    }
  }
  function rupture(c, type, frame) {
    g.drawImage(
      domes,
      (frame - 12) * 240 + 0.65,
      type * 240 + 0.65,
      238.7,
      238.7,
      c.x - pitch / 2,
      c.y - pitch / 2,
      pitch,
      pitch,
    )
  }
  function filmCell(c, type, frame) {
    const { x, y } = c
    if (frame >= 12) {
      // Use both actual ruptured pockets from the first column, including the crumpled flange.
      const sy = c.i % 2 ? 361 : 171
      const d = pitch + 0.5
      scope(() => {
        if (scene) return drawPocket(g,c,game.material,true)
        g.drawImage(wrap, 19, sy, 191, 190, x - d / 2, y - d / 2, d, d)
      })
      if (!scene && frame < 14)
        scope(() => {
          g.globalAlpha = (14 - frame) * 0.31
          rupture(c, type, frame)
        })
      return
    }
    if (type === 0) return
    const tint = tints[type]
    const r = pitch * 0.462
    scope(() => {
      glow(tint.ink + '60', 21)
      circle(x, y, r, tint.core)
      glow('transparent', 0)
      g.beginPath()
      g.arc(x, y, r, 0, tau)
      g.clip()
      // Keep the photographed highlights. Cover the printed example digit so memory
      // cues can be shown and hidden independently from each persistent colored pocket.
      g.drawImage(wrap, tint.x - 88, tint.y - 88, 176, 176, x - r, y - r, r * 2, r * 2)
      const center = g.createRadialGradient(x, y, 0, x, y, r)
      center.addColorStop(0, tint.core)
      center.addColorStop(0.54, tint.mid)
      center.addColorStop(0.72, tint.mid + '00')
      circle(x, y, r, center)
    })
  }
  const tilt = sin(game.cfg.profileDegrees * Math.PI / 180)
  const magnifier = { x: 636, y: 268, r: 148 }
  const surface = createMembrane(game.cfg)
  const elastic = game.cfg.membrane
  // Cache each unloaded material with the exact same projection as an active squeeze.
  const rest = [0, 1, 2].map((type) => {
    const layer = document.createElement('canvas')
    layer.width = layer.height = 320
    surface.solve(surfacePose({ dx: 0, dy: 0, depth: 0, tension: 0 }, elastic, 0), type, true)
    surface.monitor(layer.getContext('2d',raster), 160, 160, magnifier.r)
    return layer
  })
  // Cache by the original press so rubbing, repainting and the angled view share one split.
  const tears = new WeakMap()
  function splitFor(cell) {
    const key = game.presses.get(cell) ?? cells[cell]
    if (tears.has(key)) return tears.get(key)
    // A fixed crease pattern per tutorial pocket keeps replays visually consistent.
    let sample=cell
    const variation=game.tutorialBoard ? ()=>((sample++*37+17)%101)/101 : Math.random
    const half = 19 + variation() * 35
    const angle = (variation() - 0.5) * Math.PI
    const bend = (variation() - 0.5) * 16
    const width = 3 + variation() * 3.5
    const segments = Math.round(half / 6) + 1
    const fold = new Path2D(), lower = new Path2D()
    const points = []
    fold.moveTo(-half, 0)
    lower.moveTo(-half, 0)
    for (let i = 1; i < segments; i++) {
      const u = (i + variation() * 0.6 - 0.3) / segments
      const x = (2 * u - 1) * half
      const taper = sin(Math.PI * u)
      const y = bend * taper + (variation() - 0.5) * 6
      const gap = width * taper * (0.65 + 0.7 * variation())
      fold.lineTo(x, y - gap)
      lower.lineTo(x, y + gap)
      points.push({ x, y: y + gap, curl: taper * (2 + 5 * variation()) })
    }
    fold.lineTo(half, 0)
    lower.lineTo(half, 0)
    const slit = new Path2D(fold)
    for (const p of points.reverse()) {
      slit.lineTo(p.x, p.y)
      lower.lineTo(p.x, p.y + p.curl)
    }
    slit.closePath()
    lower.closePath()
    // Keep the tips on the plastic even when a long split starts near the rim.
    const dx = key.dx ?? 0, dy = key.dy ?? 0
    const inset = min(0.34, (65 - half) / (Math.hypot(dx, dy) || 1))
    const split = { slit, fold, lip: lower, angle, x: dx * inset, y: dy * inset }
    tears.set(key, split)
    return split
  }
  function tear(cell, x, y, radius, t, oblique) {
    // The painted sheet shows a crease only under a finger.
    if (scene && !game.rubs.has(cell)) return
    const split = splitFor(cell)
    const age = t - game.popAt[cell]
    const snap = !reducedMotion.matches && age >= 0 && age < elastic.snapMs ? sin(Math.PI * age / elastic.snapMs) : 0
    const amount = game.crumple(cell, t)
    const rub = game.rubs.get(cell)
    scope(() => {
      g.translate(x, y)
      g.scale(radius / 73, radius / 73 * (oblique ? tilt : 1))
      if (rub) {
        const inset = min(1, 50 / (Math.hypot(rub.dx, rub.dy) || 1))
        const X = rub.dx * inset, Y = rub.dy * inset
        const dent = g.createRadialGradient(X, Y, 0, X, Y, 31)
        dent.addColorStop(0, '#3345669e')
        dent.addColorStop(0.6, '#51617b57')
        dent.addColorStop(0.82, '#ffffffcd')
        dent.addColorStop(1, '#ffffff00')
        g.globalAlpha = min(1, amount)
        circle(X, Y, 31, dent)
        g.globalAlpha = 1
      }
      g.translate(split.x, split.y)
      g.rotate(split.angle)
      g.scale(1, 1 + snap * 0.9 + amount * 0.6)
      if (scene) {
        if(rub) path('M-23 6 Q-8 -4 4 1 Q17 4 29 -5',null,'#fdfcec99',2)
        return
      }
      path(split.slit, '#334059', '#fcfeff', 3.5)
      path(split.slit, gradient(-9, 18, ['#152138', '#394861', '#8595aa']))
      path(split.fold, null, '#526078', 1.6)
      path(split.lip, gradient(0, 14, ['#fff', '#f3faff', '#96a6bd']), '#ffffffef', 1.2)
    })
  }
  function pressFilm(cell, x, y, radius, t) {
    const rub = game.rubs.get(cell)
    if (!rub || reducedMotion.matches) return
    const amount = game.crumple(cell, t)
    const { shiftPx, squash } = game.cfg.crumple
    const shift = radius / 73 * shiftPx * amount
    g.translate(x + shift * rub.dx / 73, y + shift * (0.45 + rub.dy / 73))
    g.scale(1 - squash * amount * 0.36, 1 - squash * amount)
    g.translate(-x, -y)
  }
  function touchPoint(press) {
    const c = cells[press.cell]
    circle(c.x + press.dx, c.y + press.dy, 5, '#fff', '#462344aa', 2)
  }
  function profile(x, y, r, type, frame, press) {
    const k = r / 112
    if (!type && frame < 12) {
      // Leave the angled view open to the panel behind the unbroken film.
      const h = r * tilt
      const seal = gradient(y - h, h * 2, ['#b8ddff26', '#e1f5ffa3', '#f6fdfff2'])
      oval(x, y + 4, r * 1.01, h, null, '#0816326b', 4)
      oval(x, y, r, h, null, seal, 2.5)
      scope(() => {
        glow('#bde5ff', 9)
        const glint = new Path2D()
        glint.ellipse(x, y, r - 3, h - 3, 0, 0.18 * Math.PI, 0.46 * Math.PI)
        const highlight = gradient(y + h * 0.5, h * 0.47, ['#cff6ff00', '#efffffed', '#cff6ff00'])
        path(glint, null, highlight, 3)
      })
    } else {
      const rim = type && frame < 12 ? tints[type].ink : '#f5f6ff'
      oval(x, y + 7, r * 1.035, r * tilt, '#080d29aa')
      scope(() => {
        glow(rim, 12)
        oval(x, y, r * 1.025, r * tilt, type ? '#315178' : '#bfc3d2', rim, 4)
      })
    }
    if (frame < 12) {
      if (press) surface.monitor(g, x, y, r)
      else g.drawImage(rest[type], x - 160, y - 160)
      return
    }
    // Project the same photographed film and recoil frames as the board.
    if (!type && press) {
      const cell = cells[press.cell]
      scope(() => {
        g.beginPath()
        g.ellipse(x, y, r, r * tilt, 0, 0, tau)
        g.clip()
        g.translate(x, y)
        g.scale(r / 73, r / 73 * tilt)
        g.translate(-cell.x, -cell.y)
        filmCell(cell, type, frame)
      })
      return
    }
    g.drawImage(
      domes,
      (2 + frame - 12) * 240,
      type * 240,
      240,
      240,
      x - 120 * k,
      y - 136 * k,
      240 * k,
      240 * k,
    )
  }
  // Cache the film and the intact board. Redraw only moving membranes.
  const board = document.createElement('canvas')
  board.width = canvas.width
  board.height = canvas.height
  const screen = g
  g = board.getContext('2d',{...raster,willReadFrequently:!!scene})
  if (!scene) g.drawImage(parcel, 0, 0, 941, 1672)
  const plate = new Path2D()
  plate.roundRect(58, 452, scene ? 1140 : 825, scene ? 1300 : 988, 23)
  scope(() => {
    g.clip(plate)
    if (!scene) filmBase()
  })
  g = screen
  g.lineJoin = g.lineCap = 'round'
  function bounce(age) {
    if (reducedMotion.matches || age < 0 || age >= motion.squashMs) return 0
    const u = age / motion.squashMs
    return sin(2.5 * Math.PI * u) * (1 - u) ** 1.5
  }
  function squash(x, y, age) {
    const b = bounce(age)
    g.translate(x, y)
    g.scale(1 + 0.085 * b, 1 - 0.18 * b)
    g.translate(-x, -y)
  }
  function inflate(c, progress) {
    const { x, y } = c
    if (progress >= 1) return
    filmCell(c, 0, 17)
    if (progress <= 0) return
    const u = 1 - (1 - progress) ** 3
    const rise = sin(Math.PI * progress)
    const r = 73 * (0.25 + 0.75 * u + 0.05 * rise)
    scope(() => {
      g.translate(x, y + 10 * (1 - u))
      g.scale(1, 0.62 + 0.38 * u + 0.065 * rise)
      const p = new Path2D()
      p.arc(0, 0, r, 0, tau)
      g.clip(p)
      g.globalAlpha = min(1, u * 1.5)
      g.drawImage(board, x - 73, y - 73, 146, 146, -r, -r, 2 * r, 2 * r)
      g.globalAlpha = rise * 0.78
      circle(0, 0, r - 3, null, '#fffbea', 5)
      star(-r * 0.51, -r * 0.54, 20 * rise, '#fff')
    })
  }
  // One round cut-out of the painted sheet per pocket. A chain moves dozens of pockets at once.
  const flexTiles = new WeakMap()
  function flexTile(c, left, top) {
    let tile = flexTiles.get(c)
    if (!tile) {
      flexTiles.set(c, tile = document.createElement('canvas'))
      tile.width = tile.height = 160
      const ctx = tile.getContext('2d',filmRaster)
      ctx.beginPath()
      ctx.arc(c.x - left, c.y - top, 78, 0, tau)
      ctx.fill()
      ctx.globalCompositeOperation = 'source-in'
      ctx.drawImage(board, left, top, 160, 160, 0, 0, 160, 160)
    }
    return tile
  }
  function flex(c, type, m) {
    if (scene) {
      const left = Math.floor(c.x) - 80, top = Math.floor(c.y) - 80
      g.save()
      g.translate(c.x + m.x, c.y + m.y)
      g.scale(1 - m.squeeze * 0.036, 1 - m.squeeze * 0.095 + (m.bridge||0))
      g.drawImage(flexTile(c, left, top), left - c.x, top - c.y)
      if (m.squeeze > 0) {
        g.globalAlpha = m.squeeze * .085
        g.fillStyle = '#374373'
        g.beginPath()
        g.ellipse(0, 0, 69, 67, 0, 0, tau)
        g.fill()
      }
      g.restore()
      return
    }
    // Reuse the photographed pocket and compress its highlights with the film.
    scope(() => {
      const { x, y } = c
      const clip = new Path2D()
      clip.arc(x, y, 78, 0, tau)
      g.clip(clip)
      g.translate(x + m.x, y + m.y)
      g.scale(1 - m.squeeze * 0.036, 1 - m.squeeze * 0.095)
      g.translate(-x, -y)
      g.drawImage(board, x - 78, y - 78, 156, 156, x - 78, y - 78, 156, 156)
      if (type) filmCell(c, type, 0)
      if (m.squeeze > 0) {
        g.globalAlpha = m.squeeze * .19
        oval(x, y, 69, 67, '#374373')
      }
    })
  }
  // Refract a moving band of the sheet, leaving the cut itself in focus.
  const air = document.createElement('canvas')
  air.width = air.height = 272
  const lens = air.getContext('2d',raster)
  const mask = lens.createRadialGradient(136, 136, 0, 136, 136, 136)
  mask.addColorStop(0.2, '#ffffff00')
  mask.addColorStop(0.55, '#ffffff80')
  mask.addColorStop(0.76, '#fff')
  mask.addColorStop(0.86, '#fff')
  mask.addColorStop(1, '#ffffff00')
  // Tapered reflections on opposite sides of the jet, normal to the split.
  const gust = new Path2D('M-.76 -.51 Q-.18 -1.1 .62 -.63 Q-.16 -.98 -.76 -.51')
  const wisp = new Path2D('M-.34 -.64 Q-.23 -.53 -.13 -.26 Q-.25 -.46 -.34 -.64')
  function releaseAir(cell, x, y, radius, age, oblique) {
    if (reducedMotion.matches || age < 0 || age >= motion.airMs || game.wrong?.cell === cell) return
    const split = splitFor(cell)
    const aspect = oblique ? tilt : 1
    x += split.x * radius / 73
    y += split.y * radius / 73 * aspect
    const u = age / motion.airMs
    if(scene && u>.54)return
    const wave = 1 - (1 - u) ** 2
    const reach = radius * (0.42 + (oblique ? 1.26 : 1.96) * wave)
    const strength = scene ? .44*(1-u/.54)**2 : (1 - u * u) ** 2
    const zoom = u < 0.06 ? -0.16 : 0.35 * (1 - u) ** 1.5
    const sample = reach / (1 + zoom)
    const kick = g.getTransform().f
    lens.globalCompositeOperation = 'copy'
    lens.drawImage(canvas, x - sample, y + kick - sample * aspect,
      2 * sample, 2 * sample * aspect, 0, 0, air.width, air.height)
    lens.globalCompositeOperation = 'destination-in'
    lens.fillStyle = mask
    lens.fillRect(0, 0, air.width, air.height)
    scope(() => {
      if (!oblique) g.clip(plate)
      g.translate(x, y)
      g.scale(1, aspect)
      // The first frame draws inward. The following frames sweep past the fingertip.
      g.globalAlpha = 0.55 * strength
      for (let i = 1; i <= 3; i++) {
        const r = sample + (reach - sample) * i / 3
        g.drawImage(air, -r, -r, 2 * r, 2 * r)
      }
      if (u < 0.06) return
      g.globalAlpha = strength
      g.rotate(split.angle)
      g.scale(reach, reach)
      for (let i = 0; i < 2; i++) {
        g.translate(0, 0.033)
        path(gust, '#46658685')
        g.translate(0, -0.033)
        path(gust, '#ffffffed')
        path(wisp, '#ffffffde')
        g.rotate(Math.PI + 0.19)
        g.scale(0.84, 0.92)
      }
    })
  }
  function spill(x, y, age, scale) {
    const u = age / game.cfg.retryMs
    const flow = min(1, age / 190)
    scope(() => {
      g.translate(x, y)
      g.scale(scale, scale)
      g.globalAlpha = min(1, (1 - u) * 5)
      const water = gradient(-10, 102, ['#74faff', '#129cee', '#00d5ff'])
      const line = '#0061a6'
      // An initial splash, followed by a continuous stream and falling beads.
      for (let i = 0; i < 12; i++) {
        const a = i * 2.4, f = age / (415 + (i % 4) * 58)
        if (f >= 1) continue
        const X = cos(a) * f * 125, Y = sin(a) * f * 72 - 135 * f + 243 * f ** 2
        const r = (7 + i % 5) * sqrt(1 - f)
        circle(X, Y, r, water, line, 1.5)
        circle(X - r / 3, Y - r / 3, r / 3, 'white')
      }
      const length = 95 * flow
      const stream = new Path2D()
      for (let i = 0; i <= 22; i++) {
        const d = i / 22
        const X = sin(d * 8 - age * 0.018) * 4 * d + 12 * sin(d * 4)
        stream.lineTo(X, d * length)
      }
      const width = 7 + 11 * (1 - u)
      path(stream, null, line, width + 4)
      path(stream, null, water, width)
      g.translate(-width / 4, 0)
      path(stream, null, '#ddffff', width * 0.22)
      g.translate(width / 4, 0)
      oval(0, 0, 17, 11, water, line, 2)
      oval(-5, -4, 7, 3, '#fff')
      const drop = (age % 300) / 300
      oval(-9, length, width * 0.76, width, water, line, 2)
      if (flow === 1) oval(-9, length + 95 * drop ** 2, 6, 10, water, line, 2)
    })
  }
  function focus(c, type) {
    const ink = tints[type].ink
    scope(() => {
      glow(ink + '58', 18)
      circle(c.x, c.y, 79, null, '#ffffffee', 8)
      circle(c.x, c.y, 79, null, ink, 5)
      for (const dx of [-1, 1])
        for (const dy of [-1, 1]) {
          const p = new Path2D()
          p.moveTo(c.x + dx * 61, c.y + dy * 61)
          p.lineTo(c.x + dx * 74, c.y + dy * 74)
          path(p, null, ink, 9)
        }
    })
    scope(() => {
      g.shadowOffsetY = 7
      g.shadowOffsetX = 4
      glow('#130522d9', 10)
      g.font = 'italic 1000 80px "Arial Black","Segoe UI",system-ui,sans-serif'
      g.textBaseline = 'middle'
      g.textAlign = 'center'
      g.fillStyle = 'white'
      g.fillText(String(game.guide + 1), c.x - 2, c.y - 2)
    })
  }
  // Keep the same large viewing area throughout the demonstration and the player's turn.
  // The preview reads only the demonstrated cell or a cell already touched by the player.
  const panel = new Path2D()
  panel.roundRect(87, 117, 767, 289, 44)
  const windowBox = new Path2D()
  windowBox.roundRect(430, 124, 413, 266, 32)
  const panelBackground = gradient(117, 289, ['#fff6d8', '#ffedbc', '#ffe6ab'])
  const night = gradient(124, 266, ['#121938', '#273966', '#475b8c'])
  const mascot = new Path2D('M96 151 Q169 124 199 135 L239 164 L239 235 L211 256 L211 280 Q180 300 101 283 Z')
  function closeUp(type, frame, age, press, t) {
    scope(() => {
      const { x, y, r } = magnifier
      g.clip(windowBox)
      path(windowBox, night, '#a85b22', 6)
      const light = g.createRadialGradient(636,296,10,636,296,233)
      light.addColorStop(0,'#6faaff90')
      light.addColorStop(1,'#3873e000')
      g.fillStyle=light
      g.fillRect(428,119,418,277)
      scope(() => {
        if (age >= 0) squash(x, y, age)
        if (press?.flat) pressFilm(press.cell, x, y, r, t)
        profile(x, y, r, type, frame, press)
        if (press && frame >= 12) tear(press.cell, x, y, r, t, true)
      })
      if (press && !press.flat) releaseAir(press.cell, x, y, r, age, true)
      if (press && !press.flat && game.wrong && age >= 0) {
        const scale = r / max(73, Math.hypot(press.dx, press.dy) / 0.86)
        spill(x + press.dx * scale, y + press.dy * scale * tilt, age, 1.45)
      }
    })
  }
  function steps(mode, guide, next, t) {
    const show = mode === 'guide'
    path('M127 345 H393', null, '#d4994c', 8)
    seq.forEach((_, i) => {
      const x = 127 + i * 66,
        v = types[i]
      const on = show && i === guide
      const visible = mode === 'ready' || (show && i <= guide) || i < next
      const pulse = i < next ? bounce(t - game.popAt[seq[i].cell]) : 0
      const r = on ? 31 : 26 + 7 * pulse
      const fill = !visible
        ? ['#fffdf6', '#ffe8b2', '#ffd28a']
        : v === 1
          ? ['#72ffff', '#00cbd1', '#0099a6']
          : ['#ff90b1', '#ff1464', '#cd004a']
      circle(x, 345, r, gradient(345 - r, 2 * r, fill), visible ? colors[v] : '#ce8f44', 3)
      if (i < next) path('M' + (x - 13) + ' 344 l10 10 18 -20', null, '#fffdf0', 6)
      else if (mode === 'ready') oval(x - 9, 333, 6, 4, '#ffffffdd')
      else text(String(i + 1), x, 343, 34, visible ? 'white' : '#935822')
      if (on) circle(x, 345, r + 3, null, '#f69a14', 4)
    })
  }
  function monitor(t, frames) {
    const { mode, guide, next, cfg } = game
    const free = mode === 'free',
      ready = mode === 'ready',
      show = mode === 'guide',
      done = mode === 'won',
      wrong = mode === 'wrong'
    const press = game.preview(t)
    const age = press ? t - game.popAt[press.cell] : -Infinity
    const recent = !press?.flat && age >= 0 && age < cfg.showPopMs
    const finished = done || (mode === 'clear' && !recent && press?.id == null && !press?.silver)
    const type = press ? (press.silver ? 0 : types[press.rank]) : ready ? 1 : show && guide >= 0 ? types[guide] : 0
    const frame = press ? frames[press.cell] : 0
    let labels
    if (press?.flat && !show && !ready) labels = ['Ô đã', 'vỡ']
    else if (press?.id != null && !press.flat && !show) labels = ['Giữ...', press.silver ? 'Ô bạc' : 'Ô màu']
    else if (press?.silver && !show && recent) labels = ['Bụp!', press.chain > 1 ? '×' + press.chain : 'Ô bạc']
    else if (ready || free) labels = ['Bụp', 'Bụp!']
    else if (show) labels = guide < 0 ? ['Nhìn kỹ', 'nhé!'] : ['Ghi nhớ', 'Ô ' + (guide + 1)]
    else if (wrong) labels = ['Sai ô!', 'Xem lại']
    else if (done) labels = ['Bạn', 'thắng!']
    else if (mode === 'clear' && !recent) labels = ['Vuốt lên', 'mở quà']
    else if (recent) labels = ['Bụp!', next + ' / 5']
    else labels = ['Giữ', 'ô thứ ' + (next + 1)]
    scope(() => {
      g.clip(panel)
      g.fillStyle = panelBackground
      g.fillRect(85, 115, 774, 295)
      // Reuse the mascot on the original parcel at a smaller scale.
      scope(() => {
        g.clip(mascot)
        g.drawImage(parcel, 97, 129, 254, 273, 96, 136, 142, 153)
      })
      text(labels[0], 332, 181, ready || free ? 57 : 42, wrong ? red : brown, 166)
      text(
        labels[1],
        332,
        246,
        ready || free ? 60 : 48,
        wrong ? brown : type === 1 ? '#007589' : type === 2 ? '#c70e46' : '#9c4511',
        167,
      )
      if (free) {
        const hint = game.count === cells.length || press?.flat ? 'Miết nhẹ ô đã vỡ' : 'Nhấn giữ để bóp'
        text(hint, 258, 345, 36, '#8c451b', 310)
      } else steps(mode, guide, next, t)
      if (!finished) closeUp(type, frame, age, press, t)
      else {
        path(windowBox, night, '#a85b22', 6)
        if (done) {
          text('Quà của bạn!', 636, 203, 47, '#fff5d2', 371)
          for (let i = -1; i <= 1; i++)
            star(636 + i * 88, 304 + abs(i) * 10, 42 + 5 * sin(t * 0.006 + i), '#ffca3a')
        } else {
          text('Từ mép dưới hộp', 636, 318, 40, '#fff5d2', 376)
          for (let i = 0; i < 3; i++) {
            const y = 261 - i * 33 - 10 * sin(t * 0.007)
            path('M580 ' + y + ' l56 -28 56 28', null, i === 2 ? '#ffca3a' : '#fff6dd', 13)
          }
        }
      }
    })
  }
  function rollUp() {
    const p = game.scroll,
      y = game.edge,
      r = 31 + 61 * sqrt(p)
    scope(() => {
      g.translate(469, y)
      const w = 405 - 10 * p
      let body = new Path2D()
      body.roundRect(-w, -r, 2 * w, 2 * r, Math.min(r, 23))
      glow('#491609ab', 18)
      path(
        body,
        gradient(-r, r * 2, ['#727184', '#d2d6e3', '#fffbf2', '#d3d9e4', '#b2bacb', '#75788a']),
        '#fff3db',
        3,
      )
      glow('transparent', 0)
      scope(() => {
        g.clip(body)
        let phi = (2200 * p) / (31 + r)
        for (let j = 0; j < 15; j++) {
          let q = phi + (j * tau) / 15
          if (cos(q) <= 0) continue
          let Y = -r * sin(q),
            h = r * 0.161 * cos(q)
          for (let k = 0; k < 13; k++) {
            let x = -411 + k * 68 + (j % 2) * 29
            oval(x, Y, 31, h, '#4c65832c', '#f7faff88', 2)
            path('M' + (x - 26) + ' ' + Y + ' q15 ' + -1.77 * h + ' 38 ' + -h * 0.72, null, '#ffffffaa', 2)
          }
        }
        for (let j = 0; j < 38; j++) {
          let a = j * 0.52 + phi,
            X = -400 + ((j * 151) % 830)
          path(
            'M' + X + ' ' + -r + ' q' + sin(a) * 31 + ' ' + 0.72 * r + ' ' + cos(a) * 19 + ' ' + 2 * r,
            null,
            j % 3 ? '#eaf5ff55' : '#4f64813d',
            2,
          )
        }
        g.fillStyle = gradient(-r, 2 * r, ['#041c4526', '#ffffff55', '#ffffff88', '#ffffff11', '#28426030'])
        g.fillRect(-w, -r, 2 * w, 2 * r)
      })
      for (let d of [-1, 1]) {
        for (let i = 0; i < 5; i++)
          oval(d * (w - 6), 0, 19 - 3 * i, r * (1 - i * 0.18), i % 2 ? '#9aacbf' : '#dfe9eb', '#647892', 2)
      }
    })
  }

  function confetti(t) {
    const age = (t - game.wonAt) / 1000
    if (age > 3.5) return
    for (let j = 0; j < 116; j++) {
      const u = age - (j % 13) * 0.025
      if (u < 0) continue
      const x = 470 + (j % 2 ? 1 : -1) * (274 + sin(j * 193) * 224) * u + sin(j * 4 + u * 6) * 45
      const y = 1050 - (760 + 480 * sin(j * 6.21)) * u + 570 * u * u
      scope(() => {
        g.translate(x, y)
        g.rotate(j + u * 6)
        g.fillStyle = ['#ff6545', '#ffe273', '#00c4ff', '#fffbd2', '#ff8ab3'][j % 5]
        g.fillRect(-6, -12, 13, 23 * cos(j + u * 11))
      })
    }
  }
  // The printed rings cross onto adjacent silver cells. Preserve those narrow
  // parts of the cover when drawing the free-squeeze animation underneath.
  const rings = new Path2D()
  for (const [x, y, rx, ry] of [
    [488.5, 456, 164, 165],
    [683, 834, 128, 133],
    [304, 1025, 97, 98],
  ]) {
    for (const pad of [-6, 6]) {
      rings.moveTo(x + rx + pad, y)
      rings.ellipse(x, y, rx + pad, ry + pad, 0, 0, tau)
    }
  }
  let restingCells = null, restingTurns, lastView
  let lowerSheet=null
  function drawGiant(ctx,grid,t,reduced,flat=false,pose=null){
    const {x,y,air,at,final,nudge}=grid.giant
    const growth=final ? clamp((t-at)/600) : 1
    const bounce=reduced?0:sin(Math.PI*clamp((t-at)/330))*.09
    const wobble=reduced?0:Math.sin(t/106)*.026*(air>=3)
    const scale=flat?1.96:final?1.35+growth*1.28:1.72+.059*air
    ctx.save()
    ctx.translate(x,y)
    ctx.scale(scale+bounce+wobble,scale+bounce-wobble)
    drawPocket(ctx,{x:0,y:0,i:24},grid.material,flat,pose,air)
    if(!flat && !final){
      ctx.translate(0,32)
      if(!reduced && t-nudge<350) ctx.translate(3*sin((t-nudge)/23),0)
      for(let k=0;k<5;k++){
        ctx.beginPath()
        ctx.arc((k-2)*13,0,4.6,0,tau)
        ctx.fillStyle=k<air?'#fff490':'#45669399'
        ctx.fill()
        ctx.lineWidth=1.5
        ctx.strokeStyle=k===2?'#ffbd36':'#fff9df'
        ctx.stroke()
      }
    }
    ctx.restore()
  }
  function drawLowerSheet(){
    const {grid,flat}=game.underlay
    if(lowerSheet?.layout!==game.underlay){
      const layer=lowerSheet?.layer ?? document.createElement('canvas')
      if(!lowerSheet){
        layer.width=board.width
        layer.height=board.height
      }
      const ctx=layer.getContext('2d',raster)
      ctx.clearRect(0,0,layer.width,layer.height)
      fillSheet(ctx,grid)
      for(const i of flat) drawPocket(ctx,grid.cells[i],grid.material,true)
      if(grid.giant) drawGiant(ctx,grid,0,true)
      lowerSheet={layout:game.underlay,layer}
    }
    sheetRim(output,grid.material,grid.cols)
    output.drawImage(lowerSheet.layer,78.725,475.725,pitch*grid.cols,pitch*grid.rows,
      filmArea.x,filmArea.y,filmArea.w,filmArea.h)
  }
  let lastThumb
  return function render(t, idle = false) {
    if(scene)fitViewport()
    if(scene && activeBook!==game.book){
      activeBook=game.book
      art=chapterArt(originals,activeBook)
      label=createParcelLabel(output,art)
      restingCells=null
    }
    const theme=game.challenge?'ch'+game.challenge.chapter:game.story && game.book?'ch'+(game.book-1):game.extraMode
    if (scene && cartonTheme!==theme) {
      cartonTheme=theme
      emptyBox(scene,cartonTheme,empty)
      paintCarton=cartonParts(empty,raster)
    }
    const rest = scene && idle && game.canReuseSheet(t)
    const view = game.camera?.view
    if (rest && restingCells === game.cells && restingTurns===game.remaining && game.thumb===lastThumb) {
      if (view !== lastView) {
        lastView = view
        composite(t,game.cols,reducedMotion.matches,Infinity,null,0,0,0)
      }
      return
    }
    lastView = view
    lastThumb=game.thumb
    restingCells = rest ? game.cells : null
    if(rest) restingTurns=game.remaining
    const cols = game.cols || 5
    if (scene && game.cells !== cells) {
      cells = game.cells
      if(lowerSheet) lowerSheet.layout=null
      fillSheet(board.getContext("2d"), game)
    }
    const reduced = reducedMotion.matches
    const incoming=scene ? 1-game.spreadProgress(t) : 0
    const rolled=scene ? incoming || game.rollProgress(t) : 0
    const burst=scene && !reduced && game.mega ? t-game.mega.t : Infinity
    const preview=game.preview(t)
    // Once the roll clears the box, only the toy, lower sheet and HUD are visible.
    const kick=rolled<1 ? drawSheet(t,cols,reduced,burst,preview) : 0
    if (scene) {
      composite(t,cols,reduced,burst,preview,kick,incoming,rolled)
      return
    }
  }
  function drawSheet(t,cols,reduced,burst,preview) {
    const frames = cells.map((c) => game.frame(c.i, t))
    const { mode, guide, scroll, edge } = game
    const { offsets, kick } = sheetMotion(game, t, reduced)
    const giant=game.giant
    const drawCell = (c, type) => {
      if(giant?.tiles.includes(c.i)) return
      const press = game.presses.get(c.i)
      const age = t - game.popAt[c.i]
      const delay = scene ? game.refillDelay(c.row) : (c.i % cols + Math.floor(c.i / cols)) * motion.waveStepMs
      const wave = (t - game.waveAt - delay) / motion.inflateMs
      if (!reduced && (mode === 'guide' || mode === 'free') && !type && wave < 1 && !game.waveSkipped.has(c.i) && !game.isFlat(c.i)) {
        inflate(c, clamp(wave))
      } else if (frames[c.i] >= 12) {
        const snap=scene && game.mega?.i===c.i && game.mega.t===game.popAt[c.i]?megaAge(age):age
        if(scene && !reduced && snap<135 && !game.rubs.has(c.i)){
          const pose=filmPose(game,c.i,t-age+snap,false)
          drawPocket(g,c,game.material,true,pose)
          tear(c.i,c.x,c.y,73,t,false)
          scope(()=>{
            g.globalAlpha=1-pose.collapse**2
            const ranks=game.arrows && game.rings.find(r=>r.i===c.i)?.ranks
            if(ranks)drawArrowBubble(g,c,ranks,pose.depth,1-.35*pose.collapse)
            else drawPocket(g,c,game.material,false,pose,pose.charge)
          })
          return
        }
        const moving = !reduced && (game.rubs.has(c.i) || (!scene && press && age < motion.squashMs))
        if (!moving) {
          filmCell(c, type, frames[c.i])
          tear(c.i, c.x, c.y, 73, t, false)
          return
        }
        filmCell(c, type, 17)
        scope(() => {
          g.beginPath()
          g.arc(c.x, c.y, 77, 0, tau)
          g.clip()
          squash(c.x, c.y, age)
          pressFilm(c.i, c.x, c.y, 73, t)
          filmCell(c, type, frames[c.i])
          tear(c.i, c.x, c.y, 73, t, false)
        })
      } else if (offsets.has(c.i)) {
        flex(c, type, offsets.get(c.i))
      } else if (type || frames[c.i]) filmCell(c, type, frames[c.i])
    }
    g.save()
    if (scene) {
      // Copy only the sheet. During recoil keep the exposed edge stationary.
      const w=Math.ceil(pitch*cols)+6, h=Math.ceil(pitch*game.rows)+6
      if(kick){
        const edgeY=kick>0?473:473+h-Math.ceil(-kick)-2
        const band=Math.ceil(Math.abs(kick))+2
        g.drawImage(board,76,edgeY,w,band,76,edgeY,w,band)
        g.translate(0,kick)
      }
      g.drawImage(board,76,473,w,h,76,473,w,h)
    } else {
      if(kick){
        g.drawImage(board,0,0)
        g.translate(0,kick)
      }
      g.drawImage(board,0,0)
    }
    if (mode === 'ready')
      scope(() => {
        // The cover shows the sample's three colored pockets. Skip one unmarked row to fit 5 × 6.
        g.clip(plate)
        g.drawImage(wrap, 0, 155, 992, 972, 58, 452, 825, 805)
        g.drawImage(wrap, 0, 1318, 992, 221, 58, 1257, 825, 183)
      })
    if (scroll > 0) {
      bar(52, 447, 837, 998, 12, '#9c582b', '#81401f', 6)
      g.drawImage(duck, 58, 452, 825, 988)
      bar(58, 452, 825, 988, 10, gradient(452, 988, ['#6c250d72', '#884b0600', '#6e320900', '#4c290330']))
      if (edge > 445) g.drawImage(board, 0, 445, 941, edge - 445, 0, 445, 941, edge - 445)
    }
    scope(() => {
      if (mode === 'ready') {
        for (const c of cells) {
          if (![7, 18, 21].includes(c.i)) drawCell(c, 0)
        }
        g.translate(58, 452)
        g.scale(825 / 992, 805 / 972)
        g.translate(0, -155)
        g.clip(rings, 'evenodd')
        g.drawImage(wrap, 0, 0)
        return
      }
      g.beginPath()
      g.rect(0, 440, canvas.width, scene ? 1420 : max(0, edge - 440))
      g.clip()
      for (const c of cells) {
        const i = seq.findIndex((s) => s.cell === c.i)
        const visible = i >= 0 && (mode !== 'guide' || i <= guide)
        if (scene || edge > c.y - 83) drawCell(c, visible ? types[i] : 0)
      }
    })
    if (mode === 'guide' && guide >= 0) {
      const c = cells[seq[guide].cell]
      focus(c, types[guide])
    }
    if (scene) {
      let budget=2
      const waiting=c=>{
        if(reduced || t-game.chargedAt[c.i]>=120) return false
        if(budget && warmPocket(c,game.material,game.charge[c.i])) budget--
        return true
      }
      for(const c of cells){
        const level=game.charge[c.i]
        if(!level || level>=3 || game.presses.has(c.i) || game.isFlat(c.i)) continue
        const age=t-game.chargedAt[c.i]
        if(waiting(c)) continue
        const swell=reduced ? 0 : age<400 ? sin(Math.PI*(age-120)/280)*1.6 : 0
        drawPocket(g,c,game.material,false,null,level,swell)
      }
      if(game.challenge || game.story) for(const c of cells){
        if(!c.firm || c.mark || game.isFlat(c.i) || game.presses.has(c.i) || game.isGold(c.i) || t<game.waveAt+game.refillDelay(c.row)+motion.inflateMs)continue
        g.save()
        g.translate(c.x,c.y)
        g.beginPath()
        g.arc(0,0,65,0,tau)
        g.strokeStyle='#633408';g.lineWidth=6;g.stroke()
        g.beginPath()
        g.arc(0,0,59,0,tau)
        g.strokeStyle='#fff2b8';g.lineWidth=4;g.stroke()
        g.translate(0,9)
        g.lineCap='round'
        for(const offset of [-21,0,21]){
          g.beginPath()
          g.moveTo(offset-9,14);g.lineTo(offset+9,-14)
          g.strokeStyle='#753b0d';g.lineWidth=16;g.stroke()
          g.strokeStyle='#fff9df';g.lineWidth=8;g.stroke()
        }
        g.restore()
      }
      drawRewards(g, game, art, t, reduced)
      // Keep the full-pressure finish bright even over a dark toy.
      for(const c of cells){
        if(game.arrows || !game.isGold(c.i) || game.presses.has(c.i)) continue
        const age=t-game.chargedAt[c.i]
        if(waiting(c)) continue
        const level=game.charge[c.i]
        const swell=reduced ? 0 : age<400 ? sin(Math.PI*(age-120)/280)*1.55 : level===5 ? .82*sin(age/57)+.21*sin(age/23) : level===4 ? .49*sin(age/65) : .24*sin(age/85)
        drawPocket(g,c,game.material,false,null,level,swell)
      }
    }
    if(game.challenge || game.story) for(const c of cells){
      if(!c.mark || game.isFlat(c.i) || (!reduced && t<game.waveAt+game.refillDelay(c.row)+motion.inflateMs))continue
      const badge=game.isGold(c.i) && !game.pending.size
      drawToken(g,c.mark,c.x,c.y+(badge?-31:3),badge ? .57 : game.presses.has(c.i) ? .74 : 1)
    }
    if(scene && !reduced){
      // The air front inflates only the next pockets in the scheduled sequence.
      for(const [i,due] of game.pending){
        const q=clamp(1-(due-t)/105)
        if(q && !game.arrows?.[i] && !game.presses.has(i)) drawPocket(g,cells[i],game.material,false,null,game.charge[i],3.35*q*q)
      }
      for(const r of game.rings){
        const age=t-r.t
        if(r.manual || r.chain<2 || age<0 || age>=190) continue
        scope(()=>{
          const c=cells[r.i], u=age/190
          g.translate(c.x,c.y)
          g.rotate(r.i*2.4)
          g.globalAlpha=(1-u)**1.5
          g.lineCap='round'
          for(let k=0;k<6;k++){
            g.rotate(tau/6)
            const radius=40+66*(1-(1-u)**2)
            g.beginPath()
            g.moveTo(radius,0)
            g.lineTo(radius+(k%2?24:14)*(1-u),0)
            g.strokeStyle=k%2?'#fffef4':'#c8ffff'
            g.lineWidth=7*(1-u)+1
            g.stroke()
          }
        })
      }
    }
    if(scene && t<game.revealAt){
      for(const [i,at] of game.crushedAt) if(t>=at && !giant?.tiles.includes(i)) drawPocket(g,cells[i],game.material,true)
    }
    for (const press of game.presses.values()) {
      const c = cells[press.cell]
      if (frames[c.i] >= 12 || giant?.tiles.includes(c.i)) continue
      if (scene) {
        if(!game.arrows?.[c.i])drawPocket(g,c,game.material,false,filmPose(game,c.i,t,reduced),game.charge[c.i])
        continue
      }
      const pose = surfacePose(game.deformation(press, t), elastic, t)
      surface.solve(pose, press.silver ? 0 : types[press.rank], press === preview)
      scope(() => {
        g.globalAlpha = min(1, pose.depth * 4)
        surface.board(g, c.x, c.y, 73)
      })
      if (press.id != null) touchPoint(press)
    }
    const plan=!clearMode && scene && game.arrows ? game.airPreview(preview,t) : null
    const fill=plan?clamp((game.pressure(preview,t)-.08)/.78):0
    const filling=fill*fill*(3-2*fill)
    const framesByArea=!clearMode && scene && game.hasColors ? new Map() : null
    const focusBlast=preview?.id!=null && game.arrows?.[preview.cell]
    if(scene && game.arrows)for(const c of cells){
      if(!game.arrows[c.i] || game.isFlat(c.i) || game.crushedAt.has(c.i))continue
      if(!reduced && t<game.waveAt+game.refillDelay(c.row)+motion.inflateMs)continue
      const age=t-game.chargedAt[c.i]
      const ranks=game.arrows[c.i], full=clearMode?ranks[0]===2:ranks.includes(3)
      const pulse=!reduced && full ? .035+.016*sin(t*.024):0
      const pending=game.pending.get(c.i)
      const swell=reduced?0:.08*sin(Math.PI*clamp(age/330))+(pending ? .07*clamp(1-(pending-t)/105):0)
      const pose=filmPose(game,c.i,t,reduced)
      const glint=reduced || pose.depth?0:Math.max(0,Math.cos(t*.003-c.col*1.18-c.row*.84))**8
      const nextAir=plan?.get(c.i)
      const predicted=nextAir && filling>.42
      const hits=predicted ? nextAir.hits : game.forecast(c.i)
      if(framesByArea && hits && (!focusBlast || c.i===preview.cell)){
        if(predicted)addBlastFrame(framesByArea,game,nextAir.trace,nextAir.ranks)
        else if(!plan || filling<=.42)addBlastFrame(framesByArea,game,game.blastTrace(c.i),ranks)
      }
      const pumped=game.guiding && game.isAirLesson(game.level) && c.i===game.center
      const size=clearMode ? (full?1:.94) : pumped ? .88+.18*clamp((hits-3)/3) : 1
      const expansion=nextAir && !nextAir.maxed && !reduced ? .075*filling : 0
      drawArrowBubble(g,c,predicted?nextAir.ranks:ranks,pose.depth,size+pulse+swell+expansion,
        nextAir && !nextAir.maxed && !reduced?Math.max(glint,filling):glint,predicted && nextAir.maxed?'MAX':hits)
      if(c.mark==='heart')drawToken(g,'heart',c.x+44,c.y-44,.79)
    }
    if(giant) drawGiant(g,game,t,reduced,game.isFlat(24),filmPose(game,24,t,reduced))
    // The number includes the initial pocket. Recompute only after a wave settles.
    if(scene && !game.arrows && !game.pending.size && !game.finishing && !Number.isFinite(game.claimAt)){
      for(const c of cells){
        const big=giant && c.i===24
        if(!(big?giant.air>=3:game.isGold(c.i)))continue
        const hits=game.forecast(c.i)
        if(!hits)continue
        const age=t-(big?giant.at:game.chargedAt[c.i])
        const bounce=reduced?0:.13*Math.sin(Math.PI*clamp((age-120)/240))
        const size=(big?1.72:1)*(1+bounce)
        const spot=big?giant:c
        g.save()
        g.translate(spot.x,spot.y+(big?-10:c.mark?17:1))
        g.scale(size,size)
        g.textAlign='center'
        g.textBaseline='middle'
        g.lineJoin='round'
        g.font='1000 '+(hits>9?49:57)+'px system-ui,sans-serif'
        g.lineWidth=11
        g.strokeStyle='#71350f'
        g.fillStyle='#fffbe1'
        g.strokeText('×'+hits,0,-2,110)
        g.fillText('×'+hits,0,-2,110)
        g.restore()
      }
    }
    if(burst>=0 && megaAge(burst)<350) scope(()=>{
      const origin=giant && game.mega.i===24?giant:cells[game.mega.i], u=megaAge(burst)/350
      g.translate(origin.x,origin.y)
      g.lineCap='round'
      // Broken reflections chase the air front across the sheet.
      for(let k=0;k<14;k++){
        g.rotate(tau/14)
        const r=65+(k%3*36+285)*(1-(1-u)**2)
        g.globalAlpha=(1-u)**1.65
        g.beginPath()
        g.arc(0,0,r,-.095,.09)
        g.lineWidth=10*(1-u)+1
        g.strokeStyle=k%3?'#fffde6':'#ffb741'
        g.stroke()
        g.fillStyle='#fff'
        g.beginPath()
        g.ellipse(r+18,0,15*(1-u),4,0,0,tau)
        g.fill()
      }
    })
    // Draw after all cells, outside the per-pocket clip, so air can cross the seam.
    if (!reduced && scroll === 0) {
      for (const { cell } of game.presses.values()) {
        const c = cells[cell]
        releaseAir(cell, c.x, c.y, 73, t - game.popAt[cell], false)
      }
    }
    if(scene){
      if(game.arrows && !clearMode)drawBlastPreview(g,game,preview,t,reduced)
      if(framesByArea?.size)drawBlastFrames(g,framesByArea)
      drawPrizeFrames(g,game)
    }
    if(scene && t<game.rollAt) drawToyNotes(g,game,t,reduced)
    if (mode === 'wrong') {
      const { cell, dx, dy } = game.wrong
      const c = cells[cell]
      circle(c.x, c.y, 74, null, '#e63728', 7)
      spill(c.x + dx, c.y + dy, t - game.popAt[cell], 1)
      circle(c.x + 51, c.y - 51, 26, '#e63728', '#fff', 4)
      text('×', c.x + 51, c.y - 56, 48, '#fff')
    }
    if (mode === 'clear') {
      rollUp()
      if (!game.drag && game.destination < 1) {
        for (let i = 0; i < 3; i++)
          scope(() => {
            const y = edge - 95 - i * 39 - 20 * sin(t * 0.007)
            g.globalAlpha = 0.7 + 0.29 * sin(t * 0.006 + i)
            glow('#723400', 11)
            path('M416 ' + y + ' l54 -28 54 28', null, '#fff8dc', 16)
          })
      }
    }
    g.restore()
    if(!scene) drawLights(t,frames,mode)
    return kick
  }
  function composite(t,cols,reduced,burst,preview,kick,incoming,rolled) {
      const giant=game.giant
      output.clearRect(0, 0, display.width, display.height)
      output.save()
      output.translate((display.width-portraitWidth)/2,0)
      output.scale(portraitWidth/1530,display.height/2720)
      // Capture a neutral carton. The opening moves it into the selected hand pose.
      if(game.thumb && !between){
        output.translate(game.thumb.x*1530,(1-game.thumb.scale)*1360)
        output.scale(game.thumb.scale,game.thumb.scale)
      }
      const boxPose=cartonMotion(game,t,reduced)
      const camera=game.camera
      const {dx,dy,scale}=camera?.transform ?? {dx:0,dy:0,scale:1}
      output.translate(dx,dy)
      output.scale(scale,scale)
      const pad=(1-parcelScale)/2
      output.drawImage(empty,1530*pad,2720*pad,1530*parcelScale,2720*parcelScale)
      display.classList.toggle('camera-active',!!camera?.changed)
      output.translate(765+boxPose.x,1360+boxPose.y)
      output.rotate(boxPose.tilt)
      output.translate(-765,-1360)
      if(boxPose.x || boxPose.y || boxPose.tilt || boxPose.top || boxPose.bottom ||
          boxPose.left || boxPose.right) paintCarton(output,boxPose)
      if(game.challenge?.day)mailTray(output,game,t,reduced)
      if(game.underlay && rolled>0) drawLowerSheet()
      if(rolled<1){
        // The wrapper and its rolled edge occlude the stationary toy.
        if(!incoming && rolled>0){
          output.save()
          if(clearMode){
            output.beginPath()
            output.rect(0,0,1530,game.rollEdge(rolled))
            output.clip()
          }
          drawFlight(output,game,art,t,reduced)
          output.restore()
        }
        output.save()
        const edge=game.rollEdge(rolled)
        if(reduced && !clearMode) output.globalAlpha=1-rolled
        else {
          output.beginPath()
          output.rect(0,edge,1530,Math.max(0,filmArea.y+filmArea.h+40-edge))
          output.clip()
        }
        sheetRim(output,game.material,game.cols)
        output.drawImage(canvas,78.725,475.725,pitch*cols,pitch*game.rows,
          filmArea.x,filmArea.y,filmArea.w,filmArea.h)
        const shine=game.readyShine(t)
        if(shine!==null) drawReadyShine(output,game,shine,reduced)
        output.restore()
        if(!reduced && rolled>0) drawRoll(output,game,edge,rolled,!!incoming)
      }
      if (!reduced && t-game.finishAt < 440) {
        output.fillStyle = "rgba(255,222,118," + .13*(1-(t-game.finishAt)/440) + ")"
        output.fillRect(0,0,1530,2720)
      }
      // Keep live touches in focus. Only auto-zoom a fully charged pocket while idle.
      const full = game.highlights
      const zoom = full && preview?.id == null && t - full.t > 120 &&
        t - full.t < 1500 && game.charge[full.i] === 5
      const slow=burst<405 && preview?.id==null && (!preview || preview.start<=game.mega.t)
      const sample = cells[game.finishing ? 24 : slow ? game.mega.i : zoom ? full.i : (preview?.cell ?? game.lastPocket ?? 0)]
      const profile=filmPose(game,sample.i,slow ? game.mega.t+burst/3 : t,reduced)
      if(!reduced && !game.isFlat(sample.i) && !game.waveSkipped.has(sample.i)){
        const wave=clamp((t-game.waveAt-game.refillDelay(sample.row))/motion.inflateMs)
        if(wave<1) profile.collapse=(1-wave)**3
      }
      if(giant && sample.i===24 && !game.isFlat(24)) profile.charge=giant.air
      const ranks=game.arrows && (game.arrows[sample.i] || game.rings.find(r=>r.i===sample.i)?.ranks)
      if(ranks)profile.palette=arrowPalette(ranks)
      label(game,t,profile,reduced,boxPose)
      prizeConfetti(output,game,t,reduced)
      if(game.stamp && rolled===1) drawStamp(output,game,t,reduced)
      if(!incoming && rolled===1) drawFlight(output,game,art,t,reduced)
      if (lensContext) {
        const lens = !rolled && !(giant && preview?.cell===24) && magnifierPose(game, preview, t, reduced)
        if(lens && game.camera?.changed){
          const cell=cells[preview.cell]
          const [u,v]=game.camera.project((cell.col+.5)/game.cols,(cell.row+.5)/game.rows)
          lens.x=filmArea.x+u*filmArea.w
          lens.y=filmArea.y+v*filmArea.h-game.cfg.magnifier.lift
        }
        if(lens && lens.y<630){
          // Clear the label and place the lens beside the top-row fingertip.
          lens.x+=lens.x<765 ? 343 : -343
          lens.y=805
        }
        if (lens) {
          const margin=(display.width/portraitWidth-1)*765
          lens.x=Math.max(lens.radius-margin,Math.min(1530+margin-lens.radius,lens.x))
          drawMagnifier(lensContext, canvas, cells[preview.cell], kick, lens, game.pressure(preview,t))
        }
        else if (!lensContext.canvas.hidden) lensContext.canvas.hidden = true
      }
      output.restore()
  }
  function drawLights(t,frames,mode) {
    monitor(t, frames)
    if (mode === 'won') confetti(t)
    for (const x of [121, 237, 338, 452, 578, 659, 820]) {
      const y = 35 + 20 * cos(x * 0.017),
        light = g.createRadialGradient(x, y, 0, x, y, 48)
      light.addColorStop(0, '#ffce5b4c')
      light.addColorStop(1, '#ffca4c00')
      g.globalAlpha = 0.55 + 0.4 * sin(t * 0.003 + x)
      g.fillStyle = light
      g.fillRect(x - 48, y - 48, 96, 96)
    }
    g.globalAlpha = 1
  }
}
