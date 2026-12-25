import { tr } from './language.js'
import { drawToy } from './toys.js'
import { clamp } from './game.js'
import { filmArea, toyNames } from './cascade.js'

const spacing = 156.55

// Only the alpha silhouette passes through the wrapper, even at 8/9.
const revealLayers = new WeakMap()
function underFilm(game,image) {
  const center=game.cells[game.center]
  const opened=game.openedCover
  const cached=revealLayers.get(center)
  if(cached?.opened===opened) return cached.layer
  const layer=document.createElement('canvas')
  layer.width=layer.height=480
  const g=layer.getContext('2d')
  const extent=spacing*2.68, inset=(480-extent)/2
  g.filter='blur('+(11-opened*.75)+'px)'
  g.drawImage(image,inset,inset,extent,extent)
  g.filter='none'
  g.globalCompositeOperation='source-in'
  g.fillStyle='rgba(8,6,5,'+(.29+.034*opened)+')'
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
  revealLayers.set(center,{opened,layer})
  return layer
}

export function drawRewards(ctx,game,art,t,reduced) {
  for(const prize of game.prizes) drawShadow(ctx,game,prize,art,t,reduced)
  if(reduced)return
  drawStreams(ctx,game,t)
}

function drawShadow(ctx,board,prize,art,t,reduced){
  const game=prize===board ? board : Object.assign(Object.create(board),prize)
  const at=game.cells[game.center]
  const note=t-game.noteAt
  ctx.save()
  if(game.openedCover>0 && t<game.revealAt){
    const toy = underFilm(game,art[game.toy])
    const u=clamp((t-game.reactAt)/390)
    const pulse=reduced || u>=1 ? 0 : Math.sin(u*Math.PI*2)*(1-u)*game.reactStrength
    const elapsed=t-game.reactAt
    const idle=reduced || elapsed<600 ? 0 : Math.sin(Math.PI*clamp(((elapsed-600)%3200)/580))**2
    const wiggle=idle*Math.sin(elapsed*[.016,.044,.021,.013,.032,.035,.024][game.toy])
    ctx.translate(at.x+wiggle*4,at.y+10*pulse-idle*(game.toy===2?13:4))
    ctx.rotate(wiggle*(game.toy===3 ? .15 : .052))

    ctx.rotate([.09,-.06,.07,.17,-.04,.025,-.09][game.toy]*pulse)
    ctx.scale(1+.09*pulse,1-.14*pulse)
    ctx.drawImage(toy,-240,-240)
  }
  ctx.restore()
  if(note<650){
    const c=game.cells[game.noteCell]
    ctx.save()
    ctx.font='bold 82px Arial'
    ctx.lineWidth=9
    ctx.strokeStyle='#633510'
    ctx.fillStyle='#fff6a4'
    const y=c.y-18-(reduced?0:note*.17)
    ctx.strokeText('♪',c.x-20,y)
    ctx.fillText('♪',c.x-20,y)
    ctx.restore()
  }
}
function drawStreams(ctx,game,t){
  for(const stream of game.streams){
    const a=game.cells[stream.from], b=game.cells[stream.to]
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
      ctx.strokeStyle='#4e94a87d'
      ctx.lineWidth=8
      ctx.stroke()
      ctx.strokeStyle='#fffceb'
      ctx.lineWidth=5
      ctx.stroke()
    }
    ctx.restore()
  }
}

export function prizeConfetti(ctx,game,t,reduced){
  const age=t-game.revealAt
  if(reduced || age<0 || age>=1450) return
  const c=game.cells[game.center]
  const x=filmArea.x+(c.col+.5)*filmArea.w/game.cols
  const y=filmArea.y+(c.row+.5)*filmArea.h/game.rows
  const colors=['#ff6250','#ffce30','#25dac7','#a996ff','#fffad4','#ff859d']
  for(let i=0;i<78;i++){
    const u=(age-i%7*16)/1000
    if(u<=0) continue
    const a=(i*137.508%156-78)*Math.PI/180
    const v=870+(i*317%1140)
    const travel=125+v*u/(1+.85*u)
    ctx.save()
    ctx.translate(x+Math.sin(a)*travel+18*Math.sin(u*10+i),y-Math.cos(a)*travel+795*u*u)
    ctx.rotate(i+u*(i%2?8:-7))
    ctx.scale(.38+.62*Math.abs(Math.cos(i+u*8)),1)
    ctx.globalAlpha=clamp((1450-age)/410)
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
function drawOneToy(ctx,game,prize,art,t,reduced,delay){
  const age=t-game.revealAt-delay
  const c=game.cells[prize.center], w=filmArea.w/game.cols,h=filmArea.h/game.rows
  const x=filmArea.x+(c.col+.5)*w, y=filmArea.y+(c.row+.5)*h
  const u=clamp((t-game.liftAt-delay)/1000)
  const p=reduced?0:u*u*(3-2*u)
  const bounce=reduced?0:Math.sin(Math.PI*clamp(age/460))
  const scale=1+.13*bounce-.84*p
  ctx.save()
  ctx.translate(x+(1360-x)*p,y+(145-y)*p-46*bounce-225*Math.sin(Math.PI*p))
  ctx.rotate(.19*Math.sin(Math.PI*p)-.08*bounce)
  ctx.scale(w*scale,h*scale)
  ctx.globalAlpha=clamp((1-u)*(reduced?2:9))
  ctx.shadowColor='rgba(82,43,12,.4)'
  ctx.shadowBlur=15
  ctx.shadowOffsetY=12
  ctx.scale(.0268,.0268)
  drawToy(ctx,art[prize.toy],prize.toy,age,reduced)
  ctx.restore()
}

export function sheetCaption(game,t){
  if(game.level===7 && !game.exhausted){
    if(game.moreLayers && Number.isFinite(game.claimAt)) return t<game.revealAt?tr('Đã mở lớp 1!'):tr('Còi chim đất')+tr(' • Còn một lớp!')
    if(!Number.isFinite(game.claimAt)){
      const label=tr('Lớp ')+game.layer+'/2 • '
      return label+(game.progressCount?game.progressCount+'/9':tr('Tìm đồ chơi'))
    }
  }
  if(game.spreadProgress(t)<1) return tr('Màn ')+(game.level+1)+tr(' • Đang trải tấm mới…')
  const score=game.moves===1?tr('1 lượt'):game.moves+tr(' lượt')
  const best=tr('Kỷ lục ')+(game.best[game.scoreKey]??'–')
  if(Number.isFinite(game.claimAt) && t<game.revealAt) return score+tr('  •  Đã mở đủ ')+game.total+tr(' ô!')
  if(game.level===7 && t>=game.arrival) return score+tr(' • Xong màn 8! Trở về màn 1')
  if(Number.isFinite(game.claimAt)) return score+'  •  '+best+'  •  '+(t<game.arrival?tr(toyNames[game.second && t>=game.revealAt+650 ? game.second.toy : game.toy]):tr('Sắp vào màn ')+(game.level+2))
  if(game.mega && t-game.mega.t<800 && !game.exhausted) return 'Mega Pop!  ×'+game.mega.power
  if(game.exhausted) return game.pending.size ? tr('Đang nổ lan…') : tr('Hết lượt • Đã mở ')+game.progressCount+'/'+game.total+tr(' ô')
  if(game.difficulty){
    if(!game.moves) return (game.second?tr('Tìm 2 món • Giữ đường truyền hơi'):tr('Ô xẹp chặn đường truyền hơi'))
    if(t-game.relayAt<850) return tr('Nổ cộng hưởng!')
    if(t-game.bonusAt<950) return tr('Trúng rồi! +2 hơi')
    if(!game.progressCount && t-game.nearAt<1200) return tr('Có tiếng gì gần đây…')
    if(game.second) return game.prizeSlots.map(p=>game.opened(p)+'/9').join('   •   ')
    return (game.progressCount?tr('Đã mở ')+game.progressCount+tr('/9 ô'):tr('Bóp quanh một ô để dồn hơi'))
  }
  if(!game.moves && !game.level && !game.found.size) return tr('Bóp 3 bóng quanh một ô để dồn hơi')
  const opened=game.openedCover
  if(!opened) return (t-game.nearAt<1300?tr('Có tiếng gì gần đây…'):tr('Bóp quanh một ô để dồn hơi'))
  if(t-game.bonusAt<1300) return tr('Trúng rồi! +2 hơi   •   ')+opened+tr('/9 ô')
  return best+tr('   •   Đã mở ')+opened+tr('/9 ô')
}
