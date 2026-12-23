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
  const at=game.cells[game.center]
  const note=t-game.noteAt
  ctx.save()
  if(game.openedCover>0 && !Number.isFinite(game.claimAt)){
    const toy = underFilm(game,art[game.toy])
    ctx.drawImage(toy,at.x-240,at.y-240)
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
  if(game.star>=0){
    const c=game.cells[game.star],press=game.presses.get(c.i)
    const u=t-game.movedAt
    const pulse=reduced?0:(1+Math.sin(u*Math.PI/750))*.5
    const flash=!reduced && u<640?Math.sin(u*Math.PI/320)**2:0
    const depth = press ? game.deformation(press,t).depth : 0
    const r=70+5*pulse-6*depth
    ctx.save()
    ctx.translate(c.x,c.y)
    const gold=ctx.createRadialGradient(-25,-28,2,0,0,r)
    gold.addColorStop(0,'#fff4ac')
    gold.addColorStop(.45,'#ffcd55')
    gold.addColorStop(.87,'#ee8419')
    gold.addColorStop(1,'#ffd76c')
    ctx.globalAlpha = .79 - .08*depth
    ctx.fillStyle=gold
    ctx.strokeStyle='#fff8bd'
    ctx.lineWidth=4+6*flash
    ctx.shadowBlur=7+flash*12
    ctx.shadowColor='#ffd344'
    ctx.beginPath()
    ctx.arc(0,0,r,0,Math.PI*2)
    ctx.fill()
    ctx.stroke()
    ctx.shadowBlur=0
    if(depth>.01){
      const dent=ctx.createLinearGradient(0,-39*depth,0,39*depth)
      dent.addColorStop(0,'#ae5111')
      dent.addColorStop(.5,'#ffa21e')
      dent.addColorStop(1,'#ffec8a')
      ctx.beginPath()
      ctx.arc(0,0,39*depth,0,Math.PI*2)
      ctx.fillStyle=dent
      ctx.fill()
    }
    ctx.beginPath()
    ctx.ellipse(-r*.43,-r*.54,r*.255,r*.112,-.69,0,Math.PI*2)
    ctx.fillStyle='#fffef3'
    ctx.fill()
    ctx.beginPath()
    ctx.ellipse(-r*.7,-r*.21,r*.06,r*.07,0,0,Math.PI*2)
    ctx.fill()
    ctx.beginPath()
    ctx.arc(0,0,r*.85,.38,1.32)
    ctx.lineWidth=6
    ctx.strokeStyle='#fff7c5ab'
    ctx.stroke()
    if (press?.id != null) {
      ctx.beginPath()
      ctx.arc(0,0,75,-Math.PI/2,Math.PI*(2*game.pressure(press,t)-.5))
      ctx.strokeStyle='#fff'
      ctx.lineWidth=7
      ctx.stroke()
    }
    ctx.restore()
  }
  if(reduced)return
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
  const age=t-game.claimAt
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
  const age=t-game.claimAt
  const c=game.cells[game.center], w=filmArea.w/game.cols,h=filmArea.h/game.rows
  const x=filmArea.x+(c.col+.5)*w, y=filmArea.y+(c.row+.5)*h
  const u=clamp((age-460)/(game.arrival-game.claimAt-460))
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
  ctx.drawImage(art[game.toy],-1.34,-1.34,2.68,2.68)
  ctx.restore()
}

export function sheetCaption(game,t){
  const score=game.moves+' lượt'
  const best='Kỷ lục '+(game.best[game.cells.length]??'–')
  if(Number.isFinite(game.claimAt)) return score+'  •  '+best+'  •  '+(t<game.arrival?toyNames[game.toy]:'Bơm lại để chơi tiếp')
  if(!game.moves && !game.level && !game.found.size) return 'Tìm quà với ít lượt nhất • Thử bóng vàng!'
  const opened=game.openedCover
  return score+'   •   '+best+'   •   Đã mở '+opened+'/9 ô'
}
