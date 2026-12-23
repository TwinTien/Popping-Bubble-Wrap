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
  g.filter='blur('+(19-opened)+'px)'
  g.drawImage(image,inset,inset,extent,extent)
  g.filter='none'
  g.globalCompositeOperation='source-in'
  g.fillStyle='rgba(8,6,5,'+(.23+.034*opened)+')'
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
    ctx.translate(at.x,at.y+10*pulse)
    ctx.rotate([.09,-.06,.07,.17,-.04,.025,-.09][game.toy]*pulse)
    ctx.scale(1+.09*pulse,1-.14*pulse)
    ctx.drawImage(toy,-240,-240)
  }
  ctx.restore()
  if(note<650){
    const c=game.cells[game.spot]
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
    const x=28+(Math.hypot(b.x-a.x,b.y-a.y)-64)*u
    ctx.globalAlpha=Math.sin(Math.PI*u)
    ctx.fillStyle='#fffce3'
    ctx.strokeStyle='#4ab6d7'
    ctx.lineWidth=2
    for(let j=0;j<3;j++){
      for(let k=0;k<stream.added;k++){
        ctx.beginPath()
        ctx.ellipse(x-j*21,8*Math.sin(u*6-j)+(k-(stream.added-1)/2)*19,14-j*5,8-j*2,0,0,Math.PI*2)
        ctx.fill()
        ctx.stroke()
      }
    }
    ctx.restore()
  }
  for(const {i,t:birth,chain} of game.rings){
    const u=clamp((t-birth)/420),c=game.cells[i]
    ctx.save()
    ctx.translate(c.x,c.y)
    ctx.globalAlpha=(1-u)**2
    ctx.lineWidth=5
    ctx.strokeStyle='#fff8b5'
    ctx.beginPath()
    ctx.arc(0,0,26+u*(90+Math.min(chain,6)*13),0,Math.PI*2)
    ctx.stroke()
    ctx.fillStyle='#ffffffd0'
    for(let j=0;j<7;j++){
      const angle=j*6.283/7+i
      const d=32+u*(49+12*(j%3))
      ctx.beginPath()
      ctx.ellipse(d*Math.cos(angle),d*Math.sin(angle)+u*u*58,5,12,angle+u*4,0,6.283)
      ctx.fill()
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
  ctx.translate(x+(1377-x)*p,y+(235-y)*p-46*bounce-225*Math.sin(Math.PI*p))
  ctx.rotate(.19*Math.sin(Math.PI*p)-.08*bounce)
  ctx.scale(w*scale,h*scale)
  ctx.globalAlpha=clamp((1-u)*(reduced?2:9))
  ctx.shadowColor='rgba(82,43,12,.4)'
  ctx.shadowBlur=15
  ctx.shadowOffsetY=12
  ctx.drawImage(art[prize.toy],-1.34,-1.34,2.68,2.68)
  ctx.restore()
}

export function sheetCaption(game,t){
  const score=game.moves+' lượt'
  const best='Kỷ lục '+(game.best[game.scoreKey]??'–')
  if(Number.isFinite(game.claimAt) && t<game.revealAt) return score+'  •  Đã mở đủ '+game.total+' ô!'
  if(game.level===7 && t>=game.arrival) return score+' • Xong màn 8! Bơm lại từ màn 1'
  if(Number.isFinite(game.claimAt)) return score+'  •  '+best+'  •  '+(t<game.arrival?toyNames[game.second && t>=game.revealAt+650 ? game.second.toy : game.toy]:'Bơm lại để chơi tiếp')
  if(game.exhausted) return game.pending.size ? 'Đang nổ lan…' : 'Hết lượt • Đã mở '+game.progressCount+'/'+game.total+' ô'
  if(game.difficulty){
    const left='Còn '+game.remaining+' lượt • '
    if(!game.moves) return left+(game.second?'Tìm 2 món • Giữ đường truyền hơi':'Ô xẹp chặn đường truyền hơi')
    if(t-game.relayAt<850) return left+'Nổ cộng hưởng!'
    if(t-game.bonusAt<950) return left+'Trúng rồi! +2 hơi'
    if(!game.progressCount && t-game.nearAt<1200) return left+'Có tiếng gì gần đây…'
    if(game.second) return left+game.prizeSlots.map(p=>game.opened(p)+'/9').join('   •   ')
    return left+(game.progressCount?'Đã mở '+game.progressCount+'/9 ô':'Bóp quanh một ô để dồn hơi')
  }
  if(!game.moves && !game.level && !game.found.size) return game.limit+' lượt • Bóp 3 bóng quanh một ô để tích khí'
  const opened=game.openedCover
  const left='Còn '+game.remaining+' lượt   •   '
  if(!opened) return left+(t-game.nearAt<1300?'Có tiếng gì gần đây…':'Bóp quanh một ô để dồn hơi')
  if(t-game.bonusAt<1300) return left+'Trúng rồi! +2 hơi   •   '+opened+'/9 ô'
  return 'Còn '+game.remaining+' lượt   •   '+best+'   •   Đã mở '+opened+'/9 ô'
}
