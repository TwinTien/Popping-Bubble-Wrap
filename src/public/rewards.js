import { filmRaster } from './pockets.js'
import { tr } from './language.js'
import { drawToy } from './toys.js'
import { clamp } from './game.js'
import { filmArea, toyNames, parcels } from './cascade.js'

const spacing = 156.55

function prizeOrigin(board,prize){
  const cells=prize.cover.map(i=>board.cells[i])
  const mid=k=>(Math.min(...cells.map(c=>c[k]))+Math.max(...cells.map(c=>c[k])))/2
  return {x:mid('x'),y:mid('y'),col:mid('col'),row:mid('row')}
}

// Trace the exposed grid edges with occupied cells on the right. At a
// diagonal contact turn left to bridge the two cells. Gaps and holes each
// produce another closed contour rather than spanning unaffected bubbles.
export function regionOutlines(board,cover){
  const stride=board.cols+1, steps=[1,stride,-1,-stride]
  const inside=new Set(cover), edges=new Set()
  for(const i of cover){
    const {row,col}=board.cells[i], a=row*stride+col
    if(!inside.has(i-board.cols))edges.add(a*4)
    if(col===board.cols-1 || !inside.has(i+1))edges.add((a+1)*4+1)
    if(!inside.has(i+board.cols))edges.add((a+1+stride)*4+2)
    if(!col || !inside.has(i-1))edges.add((a+stride)*4+3)
  }
  const loops=[], first=board.cells[0]
  while(edges.size){
    const loop=[], start=edges.values().next().value
    let edge=start
    do {
      edges.delete(edge)
      const v=Math.floor(edge/4), dir=edge%4
      loop.push({x:first.x+(v%stride-.5)*spacing,y:first.y+(Math.floor(v/stride)-.5)*spacing})
      const next=v+steps[dir]
      for(const turn of [3,0,1]){
        edge=next*4+(dir+turn)%4
        if(edge===start || edges.has(edge))break
      }
    }while(edge!==start && edges.has(edge))
    loops.push(loop)
  }
  return loops
}

export function regionPath(board,loops,inset=0,radius=40){
  const path=new Path2D(), start=board.cells[0],end=board.cells.at(-1)
  for(const loop of loops){
    const points=loop.map(({x,y},k)=>{
      const prev=loop[(k+loop.length-1)%loop.length],next=loop[(k+1)%loop.length]
      // Offset into the covered cells so blast and gift borders stay distinct.
      x-=inset*Math.sign(next.y-prev.y)
      y+=inset*Math.sign(next.x-prev.x)
      return {x:Math.max(start.x-71,Math.min(end.x+71,x)),y:Math.max(start.y-71,Math.min(end.y+71,y))}
    })
    const first=points[0],last=points.at(-1)
    path.moveTo((last.x+first.x)/2,(last.y+first.y)/2)
    points.forEach(({x,y},k)=>{
      const next=points[(k+1)%points.length]
      path.arcTo(x,y,next.x,next.y,radius)
    })
    path.closePath()
  }
  return path
}

const prizeFrames=new WeakMap()
function prizeFrame(board,cover){
  const cached=prizeFrames.get(cover)
  if(cached)return cached
  const loops=regionOutlines(board,cover), path=regionPath(board,loops)
  const badge=loops[0].reduce((a,b)=>b.y<a.y || (b.y===a.y && b.x>a.x)?b:a)
  const frame={path,x:Math.min(badge.x-14,board.cells.at(-1).x+36),y:Math.max(badge.y+10,board.cells[0].y-36)}
  prizeFrames.set(cover,frame)
  return frame
}

function giftBadge(ctx,x,y){
  ctx.save()
  ctx.translate(x,y)
  ctx.lineJoin=ctx.lineCap='round'
  const box=(x,y,w,h,fill)=>{
    ctx.beginPath()
    ctx.roundRect(x,y,w,h,5)
    ctx.fillStyle=fill
    ctx.fill()
    ctx.lineWidth=4
    ctx.strokeStyle='#863815'
    ctx.stroke()
  }
  ctx.beginPath()
  ctx.moveTo(0,-15)
  ctx.bezierCurveTo(-37,-13,-20,-53,0,-15)
  ctx.bezierCurveTo(37,-13,20,-53,0,-15)
  for(const [w,color] of [[12,'#883d10'],[6,'#ffda42']]){
    ctx.lineWidth=w
    ctx.strokeStyle=color
    ctx.stroke()
  }
  box(-26,-9,52,40,'#eb402a')
  box(-31,-18,62,17,'#ff6441')
  box(-7,-18,14,49,'#ffcd23')
  ctx.fillStyle='#fff4ab'
  ctx.fillRect(-4,-15,5,41)
  ctx.restore()
}

export function drawPrizeFrames(ctx,game){
  for(const prize of game.prizes){
    // Once discovered, the frame stays on the film until it rolls away.
    if(!game.opened(prize))continue
    const {path,x,y}=prizeFrame(game,prize.cover)
    ctx.save()
    ctx.lineCap='round'
    ctx.setLineDash([17,17])
    for(const [w,color] of [[12,'#995313cc'],[9,'#ffca51'],[5,'#fff7cc']]){
      ctx.lineWidth=w
      ctx.strokeStyle=color
      ctx.stroke(path)
    }
    ctx.restore()
    giftBadge(ctx,x,y)
  }
}

// Only the alpha silhouette passes through the wrapper.
const revealLayers = new WeakMap()
function underFilm(game,image) {
  const key=game.cells[game.center], center=prizeOrigin(game,game)
  const opened=game.openedCover
  const cached=revealLayers.get(key)
  if(cached?.opened===opened) return cached.layer
  // Only the diffuse shadow needs a blur. Reuse it as more pockets open.
  const layer=cached?.layer ?? document.createElement('canvas')
  if(!cached) layer.width=layer.height=240
  const g=layer.getContext('2d',filmRaster)
  g.save()
  g.clearRect(0,0,240,240)
  g.scale(.5,.5)
  const extent=spacing*(game.cover.length<=6?1.86:2.68), inset=(480-extent)/2
  g.filter='blur('+Math.max(1,3.5-opened*.28)+'px)'
  g.drawImage(image,inset,inset,extent,extent)
  g.filter='none'
  g.globalCompositeOperation='source-in'
  g.fillStyle='rgba(0,0,0,'+(.32+.034*opened)+')'
  g.fillRect(0,0,480,480)
  // Keep the reflections on intact domes in front of the shadow.
  g.globalCompositeOperation='destination-out'
  for(const i of game.cover) if(!game.isFlat(i)){
    const x=240+game.cells[i].x-center.x-34
    const y=240+game.cells[i].y-center.y-39
    const shine=g.createRadialGradient(x,y,8,x,y,45)
    shine.addColorStop(0,'rgba(0,0,0,.85)')
    shine.addColorStop(1,'transparent')
    g.fillStyle=shine
    g.fillRect(x-45,y-45,90,90)
  }
  g.restore()
  revealLayers.set(key,{opened,layer})
  return layer
}

export function drawRewards(ctx,game,art,t,reduced) {
  for(const prize of game.prizes) drawShadow(ctx,game,prize,art,t,reduced)
  if(reduced)return
  drawStreams(ctx,game,t)
}

// The pop pushes the toy away from the finger, then it rocks back into place.
export function toyResponse(board,prize,t,reduced){
  const rest={x:0,y:0,turn:0,squash:0}
  if(reduced || !board.opened(prize)) return rest
  const center=prizeOrigin(board,prize), id=prize.toy
  let x=0,y=0,turn=0,squash=0
  for(const r of board.rings){
    const u=(t-r.t)/450
    if(u<=0 || u>=1 || !prize.cover.includes(r.i)) continue
    const c=board.cells[r.i],dx=center.col-c.col,dy=center.row-c.row
    const side=dx || (r.i%2?1:-1)
    const strength=(r.manual?1:.66)*(r.power>=3?1.28:1)*(1-u)**2
    const kick=strength*Math.sin(10*u)
    const rock=strength*Math.sin([12,24,11,14,28,17,20][id]*u)
    x+=dx*kick*26+side*rock*(id===3?29:6)
    y+=dy*kick*17-[16,5,43,3,8,12,6][id]*Math.max(0,kick)
    turn+=side*rock*[.19,.27,.11,.36,.07,.21,.08][id]
    squash+=kick*[.13,.02,.11,.02,.015,.04,.01][id]
  }
  const cap=Math.tanh
  return {x:36*cap(x/36),y:40*cap(y/40),turn:.28*cap(turn/.28),squash:.12*cap(squash/.12)}
}

function drawShadow(ctx,board,prize,art,t,reduced){
  const game=prize===board ? board : Object.assign(Object.create(board),prize)
  const at=prizeOrigin(game,game)
  ctx.save()
  if(game.openedCover>0 && t<game.revealAt){
    if(board.story)ctx.clip(prizeFrame(board,prize.cover).path)
    const toy = underFilm(game,art[game.toy])
    const motion=toyResponse(board,prize,t,reduced)
    const elapsed=t-game.reactAt
    const idle=reduced || elapsed<600 ? 0 : Math.sin(Math.PI*clamp(((elapsed-600)%3200)/580))**2
    const almost=!reduced && game.openedCover===game.cover.length-1 && !Number.isFinite(board.claimAt)
    const hop=almost?Math.sin(Math.PI*clamp((elapsed-100)/480))**2:0
    const wiggle=(idle+hop)*Math.sin(elapsed*[.016,.044,.021,.013,.032,.035,.024][game.toy])
    ctx.translate(at.x+motion.x+wiggle*(almost?20:board.giant?15:4),at.y+motion.y-idle*(game.toy===2?13:4)-hop*19)
    ctx.rotate(motion.turn+wiggle*(game.toy===3 ? .15 : .052))
    ctx.scale(1+motion.squash*.72,1-motion.squash)
    ctx.drawImage(toy,-240,-240,480,480)
  }
  ctx.restore()
}
export function drawToyNotes(ctx,game,t,reduced){
  for(const prize of game.prizes){
    const age=t-prize.noteAt
    if(!(age>=0 && age<650)) continue
    const cell=game.cells[prize.noteCell]
    const u=age/650
    const hop=reduced?0:Math.sin(Math.PI*u)
    const side=cell.col>=game.cols/2?-1:1
    ctx.save()
    ctx.translate(cell.x+side*hop*31,cell.y-10-hop*(cell.row===0?29:81))
    ctx.rotate(reduced?0:side*.17*hop)
    const size=reduced?1:.8+.32*hop
    ctx.scale(size,size)
    ctx.globalAlpha*=clamp((1-u)*4)
    ctx.lineJoin='round'
    ctx.lineWidth=9
    ctx.strokeStyle='#66320c'
    ctx.fillStyle='#ffdf55'
    ctx.beginPath()
    ctx.moveTo(-3,7)
    ctx.lineTo(-3,-36)
    ctx.bezierCurveTo(7,-36,28,-32,23,-10)
    ctx.quadraticCurveTo(17,-20,8,-20)
    ctx.lineTo(8,16)
    ctx.bezierCurveTo(8,35,-25,38,-23,21)
    ctx.quadraticCurveTo(-22,8,-3,7)
    ctx.closePath()
    ctx.stroke()
    ctx.fill()
    ctx.fillStyle='#fff8c5'
    ctx.beginPath()
    ctx.ellipse(-13,16,5,2.5,-.5,0,Math.PI*2)
    ctx.fill()
    ctx.restore()
  }
}
function drawStreams(ctx,game,t){
  for(const stream of game.streams){
    const a=game.cells[stream.from], b=game.giant && stream.to===24 ? game.giant:game.cells[stream.to]
    if(game.isFlat(b.i)) continue
    const u=clamp((t-stream.t)/260)
    ctx.save()
    ctx.translate(a.x,a.y)
    ctx.rotate(Math.atan2(b.y-a.y,b.x-a.x))
    // A short travelling reflection shows which neighbour receives the air.
    const x=42+(Math.hypot(b.x-a.x,b.y-a.y)-76)*u
    ctx.globalAlpha=.85*Math.sin(Math.PI*u)
    ctx.lineCap='round'
    for(let k=0;k<stream.added;k++){
      const y=(k-(stream.added-1)/2)*15
      ctx.beginPath()
      ctx.moveTo(x-31,y+3)
      ctx.quadraticCurveTo(x-13,y-5,x,y)
      ctx.strokeStyle='#296782a1'
      ctx.lineWidth=8
      ctx.stroke()
      ctx.strokeStyle='#fffceb'
      ctx.lineWidth=5
      ctx.stroke()
      ctx.beginPath()
      ctx.ellipse(x,y,10,7,0,0,Math.PI*2)
      ctx.fillStyle='#ffffed'
      ctx.fill()
    }
    ctx.restore()
  }
}

export function prizeConfetti(ctx,game,t,reduced){
  const finale=game.giant?.final && t-game.claimAt<1450
  if(reduced) return
  if(game.clutch && t>=game.revealAt && t<game.arrival){
    for(const x of [100,1430]) confettiAt(ctx,x,1870,t-game.revealAt,32)
  }
  if(finale) return confettiAt(ctx,765,1360,t-game.claimAt,78)
  if(t<game.revealAt || t>=game.arrival) return
  game.prizes.forEach((prize,k)=>{
    const x=spotlightX(game,prizeOrigin(game,prize))
    confettiAt(ctx,x,1270,t-game.revealAt-105-k*650,game.second?42:70)
  })
}
function spotlightX(game,c){
  return game.second?(c.col<game.cols/2?480:1050):765
}
function confettiAt(ctx,x,y,age,count){
  if(age<0 || age>=1450) return
  const colors=['#ff6250','#ffce30','#25dac7','#a996ff','#fffad4','#ff859d']
  for(let i=0;i<count;i++){
    const u=(age-i%7*16)/1000
    if(u<=0) continue
    const a=(i*137.508%156-78)*Math.PI/180
    const v=870+(i*317%1140)
    const travel=125+v*u/(1+.85*u)
    ctx.save()
    ctx.translate(x+Math.sin(a)*travel+18*Math.sin(u*10+i),y-Math.cos(a)*travel+795*u*u)
    ctx.rotate(i+u*(i%2?8:-7))
    ctx.scale(.38+.62*Math.abs(Math.cos(i+u*8)),1)
    ctx.globalAlpha=clamp((1355-age)/410)
    ctx.fillStyle=colors[i%colors.length]
    ctx.strokeStyle='#823c2877'
    ctx.lineWidth=2
    ctx.beginPath()
    ctx.roundRect(-10,-16,20,32,i%3?4:10)
    ctx.fill()
    ctx.stroke()
    ctx.restore()
  }
}

export function drawFlight(ctx,game,art,t,reduced){
  if(!Number.isFinite(game.claimAt) || t>=game.arrival) return
  game.prizes.forEach((prize,k)=>drawOneToy(ctx,game,prize,art,t,reduced,k*650))
}
// Local coordinates match the 100-unit toy sticker. Accents stay at
// the discovery point as the toy starts its trip to the collection.
const accents=[
  ['#59d9ec','M0 -11 C-3 -5 -8 0 -8 4 A8 8 0 0 0 8 4 Q8 0 0 -11Z'],
  ['#ffad35','M-8 -11 L5 -11 -1 -2 9 -2 -6 12 -3 3 -11 3Z'],
  ['#71da97','M0 10 Q-13 0 -10 -6 Q-4 -10 0 -2 Q5 -10 11 -6 Q12 2 0 10Z'],
  ['#ffe15b','M0 -12 L3 -4 12 0 3 4 0 12 -3 4 -12 0 -3 -4Z'],
  ['#ff7894','M-10 -6 H-6 V-10 H-2 V-6 H2 V-10 H6 V-6 H10 V2 H6 V6 H2 V10 H-2 V6 H-6 V2 H-10Z'],
  ['#ffcf46','M-1 2 V-11 L9 -8 V-3 L3 -5 V6 A6 5 0 1 1 -1 2Z'],
  ['#79baff','M-11 -4 H-4 V-11 H4 V-4 H11 V4 H-11Z']
]
function discovery(ctx,id,age){
  if(age<0 || age>=620) return
  const [color,shape]=accents[id]
  const motif=new Path2D(shape)
  ctx.save()
  const glow=ctx.createRadialGradient(0,0,20,0,0,84)
  glow.addColorStop(0,'#fffbce')
  glow.addColorStop(.58,color+'99')
  glow.addColorStop(1,color+'00')
  ctx.globalAlpha*=Math.sin(Math.PI*age/620)
  ctx.fillStyle=glow
  ctx.fillRect(-84,-84,168,168)
  ctx.lineJoin='round'
  // A warm burst opens behind the toy before the little accents scatter.
  const burst=clamp(age/455)
  ctx.save()
  ctx.globalAlpha*=.85*(1-burst)
  ctx.rotate(.23*burst)
  const ray=ctx.createRadialGradient(0,0,0,0,0,93)
  ray.addColorStop(0,'#fff5ac00')
  ray.addColorStop(.48,'#fff8bc')
  ray.addColorStop(1,'#ffcb4300')
  ctx.fillStyle=ray
  for(let i=0;i<14;i++){
    ctx.rotate(Math.PI/7)
    const reach=(i%2?100:80)*(1-(1-burst)**4)
    ctx.beginPath()
    ctx.moveTo(0,-14)
    ctx.lineTo(-12,-reach)
    ctx.lineTo(12,-reach)
    ctx.fill()
  }
  ctx.restore()
  for(let i=0;i<4;i++){
    const u=clamp((age-52*(i%3))/510)
    if(!u || u===1) continue
    const side=i%2?1:-1
    const a=(i<2?-.68:.45)+side*.12
    const distance=48+30*(1-(1-u)**3)
    const size=Math.sin(Math.PI*u)**.6*(i<2?.72:.52)
    ctx.save()
    ctx.translate(side*distance*Math.cos(a),distance*Math.sin(a)-13*u)
    ctx.rotate(side*(id===4||id===6?0:.22+.38*u))
    ctx.scale(size,size)
    ctx.strokeStyle='#fffce4'
    ctx.lineWidth=5
    ctx.stroke(motif)
    ctx.strokeStyle='#713817'
    ctx.lineWidth=1.9
    ctx.stroke(motif)
    ctx.fillStyle=color
    ctx.fill(motif)
    ctx.restore()
  }
  ctx.restore()
}

// Clear the level button and badge through the gap on the left of the gift.
// A scalloped foil seal, shared by the carton and the parcel picker.
export function drawSeal(ctx,rank,x,y,r){
  if(!Number.isInteger(rank)||rank<1||rank>3)return
  const [pale,mid,edge,ink]=[
    [],['#ffdaa2','#e78845','#a94921','#742e15'],
    ['#ffffff','#bfdeef','#638cae','#254d72'],
    ['#fffbc3','#ffcf36','#ec8610','#873b09']
  ][rank]
  ctx.save()
  ctx.translate(x,y)
  ctx.scale(r/50,r/50)
  ctx.lineJoin=ctx.lineCap='round'
  const foil=ctx.createLinearGradient(-15,-45,15,45)
  for(const [at,color] of [[0,pale],[.37,mid],[.5,pale],[.72,mid],[1,edge]]) foil.addColorStop(at,color)
  ctx.beginPath()
  for(let i=0;i<32;i++){
    const a=i*Math.PI/16,d=i%2?44:49
    ctx.lineTo(d*Math.cos(a),d*Math.sin(a))
  }
  ctx.closePath()
  ctx.strokeStyle=ink
  ctx.fillStyle=foil
  ctx.lineWidth=4
  ctx.stroke();ctx.fill()
  ctx.beginPath()
  ctx.arc(0,0,36,0,Math.PI*2)
  ctx.lineWidth=2.6
  ctx.stroke()
  ctx.beginPath()
  ctx.moveTo(-19,0);ctx.lineTo(-5,14);ctx.lineTo(20,-14)
  ctx.lineWidth=11
  ctx.stroke()
  ctx.restore()
}

export function drawStamp(ctx,game,t,reduced){
  const age=t-game.revealAt-430
  if(!game.stamp || age<0) return
  const fall=reduced?1:clamp(age/110)
  const rebound=reduced?0:Math.sin(Math.PI*clamp((age-110)/165))
  ctx.save()
  ctx.translate(1100,1830)
  ctx.rotate(-.16)
  ctx.globalAlpha=fall
  const scale=1+.72*(1-fall)**2-.09*rebound
  ctx.scale(scale,scale)
  ctx.fillStyle='#743411'
  ctx.beginPath()
  ctx.roundRect(-164,-57,328,114,32)
  ctx.fill()
  ctx.fillStyle='#fff1bf'
  ctx.beginPath()
  ctx.roundRect(-157,-50,314,96,25)
  ctx.fill()
  ctx.font='900 52px system-ui'
  ctx.textAlign='center'
  ctx.textBaseline='middle'
  ctx.fillStyle='#632b0f'
  ctx.fillText(game.totalMoves+tr(' lượt'),52,-3,177)
  drawSeal(ctx,game.stamp,-111,-3,79)
  ctx.restore()
}

export function giftRoute(u){
  const climb=clamp(u/.76)
  const enter=clamp((u-.68)/.32)
  const ease=v=>v*v*(3-2*v)
  return {approach:ease(clamp(u/.60)),rise:ease(climb),slide:ease(enter)}
}

function drawOneToy(ctx,game,prize,art,t,reduced,delay){
  const age=t-game.revealAt-delay
  const c=prizeOrigin(game,prize), w=filmArea.w/game.cols,h=filmArea.h/game.rows
  const x=filmArea.x+(c.col+.5)*w, y=filmArea.y+(c.row+.5)*h
  const flight=game.arrival-game.liftAt-(game.second?650:0)
  // The first toy waits for the other to spring up, then they bump.
  const wait=game.second && !delay ? 260 : 0
  const u=clamp((t-game.liftAt-delay-wait)/(flight-wait))
  if(u>=1) return
  const smooth=v=>v*v*(3-2*v)
  const p=reduced?0:smooth(u)
  // Dip, kick up into the light, land with a squash, then take off.
  const ramp=(ms,len)=>reduced?0:clamp((age-ms)/len)
  const dip=Math.sin(Math.PI*ramp(0,145))
  const rise=1-(1-ramp(75,290))**3
  const leap=Math.sin(Math.PI*ramp(75,335))
  const land=Math.sin(Math.PI*ramp(355,185))
  const ready=Math.sin(Math.PI*ramp(620,170))
  const tx=spotlightX(game,c)
  const ty=game.second?1370:1380
  const route=giftRoute(reduced?0:u)
  const dockX=game.thumb?(1353-1530*game.thumb.x)/game.thumb.scale:1353
  const px=x+(tx-x)*rise*(1-route.approach)+(dockX-193-x)*route.approach+193*route.slide
  const py=y+(ty-y)*rise*(1-route.rise)+(112-y)*route.rise+20*route.slide-132*leap+30*land+32*ready
  const scale=(1+((game.second?174:230)/w-1)*rise)*(1-route.rise)+.16*route.rise+.19*leap
  const squeeze=.16*dip+.11*land+.07*ready-.07*leap
  ctx.save()
  if(!reduced && age>=75 && age<695){
    ctx.save()
    ctx.translate(px,py)
    const size=(game.second?4.4:5.4)
    ctx.scale(size,size)
    discovery(ctx,prize.toy,age-75)
    ctx.restore()
  }
  const duet=game.second && !reduced?Math.sin(Math.PI*clamp((t-game.revealAt-795)/315))**2:0
  const side=tx<765?1:-1
  const twirl=game.difficulty===1&&!reduced?Math.sin(Math.PI*2*ramp(230,495)):0
  ctx.translate(px+side*86*duet,py-54*duet-34*Math.abs(twirl))
  const reaction=Math.sin(Math.PI*ramp(180,450))
  if(prize.toy%3===0)ctx.rotate(.19*reaction*Math.sin(age/48))
  else if(prize.toy%3===1)ctx.translate(0,-34*reaction)
  else ctx.scale(1+.08*reaction,1-.06*reaction)
  ctx.rotate(.18*twirl+.19*side*duet+.23*Math.sin(Math.PI*p)+(prize.toy%2?1:-1)*(.15*leap-.055*land))
  ctx.scale(w*scale*(1+squeeze),h*scale*(1-squeeze))
  ctx.globalAlpha=clamp((1-u)*(reduced?2:9))
  ctx.shadowColor='rgba(82,43,12,.4)'
  ctx.shadowBlur=15
  ctx.shadowOffsetY=12
  ctx.scale(.0268,.0268)
  if(game.underlay){
    ctx.shadowColor='#32194799'
    ctx.shadowBlur=14
    ctx.shadowOffsetY=9
  }
  drawToy(ctx,art[prize.toy],prize.toy,age,reduced)
  ctx.restore()
}

function playHint(game,t){
  if(t-game.specialAt<1250)return tr(game.specialText)
  if(game.challenge?.day){
    if(game.progressCount===game.total)return tr('Thu nốt tem thư!')
    if(game.mailCount<3)return tr(!game.moves?'Thu 3 tem, tìm 2 món':'Nổ lan lấy tem +1 lượt')
    return tr('Đủ tem! Tìm đồ chơi')
  }
  if(t-game.partyAt<1300)return tr('Mở quà! +2 lượt')
  if(game.challenge && !game.moves && t-game.startAt<4200)return tr(['Giữ lâu bóng có vân','Bóp tim để nổ đôi','Mũi tên nổ ngang',game.layer===1?'Bóp trăng để dành hơi':'Nạp hơi cho bóng lớn'][game.challenge.chapter])
  if(game.giant && t-game.refundAt<1100) return tr('Nổ chuỗi! +1 lượt')
  if(game.mega && t-game.mega.t<800) return 'Mega Pop!  ×'+game.mega.power
  if(t-game.hitNoticeAt<1300){
    if(game.bonusAt>=game.hitNoticeAt) return tr('Trúng rồi! +2 hơi')
    return tr('Trúng đồ chơi!')+' '+game.progressCount+'/'+game.total
  }
  if(t-game.relayAt<850) return tr('Nổ cộng hưởng!')
  if(!game.progressCount && t-game.nearAt<1100) return tr('Có tiếng gì gần đây…')
  if(game.story && game.level>=3){
    if(!game.moves && game.campaignHint)return tr(game.campaignHint)
    const hint=game.goldRims.length?'Bóp ô trong khung quà':game.moves?'Lắng nghe đồ chơi':game.second?'Tìm 2 món đồ':'Tìm đồ vật'
    return tr(hint)+' · '+game.progressCount+'/'+game.total
  }
  if(!game.story && game.level>=5 && t-game.startAt<1700 && !game.moves) return tr('Lớp ')+game.layer+'/2 • '+tr('Tìm đồ chơi')
  if(game.giant && !game.isFlat(24)) return tr(game.giant.air>=3?'Giữ bóng lớn!':'Bóp quanh bóng lớn')
  if(!game.count || (!game.level && !game.moves && !game.endless)) return tr('Nhấn giữ một bóng đến khi nổ')
  if(game.arrows){
    if(!game.arrows.some(Boolean))return tr(game.progressCount?'Bóp quanh bóng mờ':'Tìm đồ chơi')
    return tr(game.streams.length || game.moves%2===0?'Giữ bóng màu để nổ lan':'Bóp cạnh bóng màu để nâng cấp')
  }
  if(game.charge.includes(5)) return tr('Bóp bóng đỏ để nổ lớn')
  if(game.charge.includes(4)) return tr('Bóp bóng cam để nổ lan')
  if(game.charge.includes(3)) return tr('Bóp bóng vàng để nổ lan')
  if(game.progressCount) return tr('Bóp quanh bóng mờ')
  if(game.difficulty && !game.moves && !game.endless) return tr('Ô xẹp chặn đường truyền hơi')
  return tr('Bóp 3 bóng quanh một ô để dồn hơi')
}

export function sheetCaption(game,t){
  if(game.endless){
    const level=tr('Màn ')+(game.level+1)+'/'+parcels.length+' • '
    if(game.finishing) return t<game.finalAt+600?tr('Đang gom hơi…'):tr('Giữ bóng lớn để mở quà!')
    if(t>=game.revealAt) return level+tr((game.names||toyNames)[game.second && t>=game.revealAt+650?game.second.toy:game.toy])
    return playHint(game,t)
  }
  if(game.clutch && t>=game.revealAt && t<game.arrival) return tr('Vừa kịp lượt cuối!')
  if(game.challenge && !game.moreLayers && Number.isFinite(game.claimAt))return tr('Mở đủ rồi!')+' · '+game.totalMoves+tr(' lượt')
  if(game.extraMode==='mystery' && Number.isFinite(game.claimAt)) return tr('Kiện bí ẩn')+' • '+game.totalMoves+tr(' lượt')
  if(game.lastStorySheet && t>=game.arrival)return tr('Đã mở 2 chế độ!')
  if(game.giant && !game.exhausted){
    if(game.finishing) return t<game.finalAt+600?tr('Đang gom hơi…'):tr('Giữ bóng lớn để kết thúc!')
    if(game.moreLayers && Number.isFinite(game.claimAt)) return tr('Đã mở lớp 1!')+tr(' • Còn một lớp!')
  }
  if(game.story && game.moreLayers && Number.isFinite(game.claimAt))return tr("Lớp tiếp theo")
  if(game.level===5 && game.moreLayers && Number.isFinite(game.claimAt))
    return t<game.revealAt?tr('Đã mở lớp 1!'):tr('Lớp ')+'2/2 • '+tr('Tìm đồ chơi')
  if(game.exhausted) return game.pending.size ? tr('Đang nổ lan…') : tr('Hết lượt • Đã mở ')+game.progressCount+'/'+game.total+tr(' ô')
  if(Number.isFinite(game.claimAt)){
    const score=game.totalMoves===1?tr('1 lượt'):game.totalMoves+tr(' lượt')
    if(t<game.revealAt) return score+tr('  •  Đã mở đủ ')+game.total+tr(' ô!')
    return score+' • '+(t<game.arrival?tr((game.names||toyNames)[game.second && t>=game.revealAt+650 ? game.second.toy : game.toy]):tr('Sắp vào màn ')+(game.level+2))
  }
  if((game.distanceLevel || game.upgradeLevel) && game.guideEnabled && game.goldRims.length && !game.pending.size)return tr('Bóp ô trong khung quà')+' · '+game.progressCount+'/'+game.total
  if(game.distanceLevel)return tr(game.goldRims.length?'Mở quanh bóng mờ':t-game.nearAt<1100?'Có tiếng gì gần đây…':'Lắng nghe đồ chơi')+' · '+game.progressCount+'/'+game.total
  return playHint(game,t)
}
