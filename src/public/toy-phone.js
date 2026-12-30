import {clearMode} from './clear-five.js'
import { filmRaster, drawPocketProfile, stillLayer } from './pockets.js'
import { drawToy } from './toys.js'
import { parcelScale } from './cascade.js'
import { tr } from './language.js'

export function lidTurns(game,t){
  if(game.endless) return Infinity
  if(game.underlay && t>=game.revealAt) return game.lowerLimit
  if(game.finishing || Number.isFinite(game.claimAt)) return null
  return game.remaining
}

function paintColorTimer(g,game,t,reduced){
  const left=game.untilColor, every=game.spawnEvery
  g.save()
  g.translate(475,0)
  g.beginPath()
  g.roundRect(-110,-102,220,204,38)
  g.fillStyle='#fff2c5'
  g.fill()
  g.strokeStyle='#874518'
  g.lineWidth=6
  g.stroke()
  g.save()
  g.translate(-44,-21)
  if(!reduced && left===1){
    const pulse=1+.07*Math.sin(t/135)
    g.scale(pulse,pulse)
  }
  const hue=g.createLinearGradient(-40,-42,37,44)
  for(const [i,color] of ['#9af7ff','#209ee3','#9851ed','#ff6789'].entries())hue.addColorStop(i/3,color)
  g.beginPath()
  g.arc(0,0,49,0,Math.PI*2)
  g.fillStyle=hue
  g.fill()
  g.strokeStyle='#473578'
  g.lineWidth=5
  g.stroke()
  g.beginPath()
  g.ellipse(-19,-30,15,6,-.5,0,Math.PI*2)
  g.fillStyle='white'
  g.fill()
  g.strokeStyle='white'
  g.lineWidth=9
  g.lineJoin=g.lineCap='round'
  if(clearMode){g.beginPath();g.arc(-26,-11,6,0,Math.PI*2);g.fill()}
  else g.stroke(new Path2D('M-30 3H30M-14 -12L-30 3L-14 18M14 -12L30 3L14 18'))
  g.restore()
  g.fillStyle=left===1?'#b93917':'#663316'
  g.font='1000 97px system-ui'
  g.textAlign='center'
  g.textBaseline='middle'
  g.fillText(String(left),53,-22)
  const step=184/every
  for(let k=0;k<every;k++){
    g.beginPath()
    g.roundRect(-92+k*step+3,49,step-6,29,10)
    g.fillStyle=k<every-left?'#16bea2':'#d7ad79'
    g.fill()
    g.strokeStyle='#845324'
    g.lineWidth=4
    g.stroke()
  }
  g.restore()
}

function paintTurns(g,n,sea,night){
  const low=n!==null && n<=3
  const dark=low?'#801c12':'#62300c'
  g.save()
  const face=g.createLinearGradient(0,-102,0,102)
  face.addColorStop(0,low?'#ff7746':sea?'#ffab62':night?'#fff9af':'#ffed86')
  face.addColorStop(1,low?'#bc2214':sea?'#db4830':night?'#cf8335':'#ff9d1b')
  g.beginPath()
  g.roundRect(-110,-102,220,204,sea?102:night?18:42)
  g.fillStyle=face
  g.shadowColor='#57200d99'
  g.shadowBlur=7
  g.shadowOffsetY=8
  g.fill()
  g.shadowColor='transparent'
  g.strokeStyle=dark
  g.lineWidth=8
  g.stroke()
  g.beginPath()
  g.roundRect(-96,-88,192,176,sea?88:night?10:30)
  g.setLineDash([12,10])
  g.lineCap='round'
  g.strokeStyle=low||sea?'#ffd5aa':'#b76517'
  g.lineWidth=4
  g.stroke()
  g.fillStyle=low||sea?'#fffdeb':'#462008'
  g.textAlign='center'
  g.textBaseline='middle'
  g.font='900 116px system-ui'
  if(Number.isFinite(n)){
    g.fillText(String(n),0,-23,161)
    g.font='850 47px system-ui'
    g.fillText((n===1?tr('1 lượt').slice(1):tr(' lượt')).trim(),0,53,160)
  }else g.fillText(n===null?'✓':'∞',0,3)
  g.restore()
}

// Positions on the two flaps, in the original 1080 x 1920 carton.
const stickerSpots=[
  [300,503,-.23],[778,502,.17],[392,1393,-.14],[696,1393,.18],
  [211,489,.16],[866,490,-.17],[540,1394,.08]
]

// Use the same 1530 x 2720 coordinates as the painted decals.
export function tapSticker(game,t,x,y){
  if(Number.isFinite(game.claimAt)||game.spreadProgress(t)<1) return false
  const z=parcelScale*1530/1080
  let pick=-1,nearest=94
  for(const id of game.found){
    const [sx,sy]=stickerSpots[id]
    const distance=Math.hypot(x-765-(sx-540)*z,y-1360-(sy-960)*z)
    if(distance<nearest){pick=id;nearest=distance}
  }
  if(pick<0) return false
  if(game.sticker?.id!==pick || t-game.sticker.t>160){
    game.sticker={id:pick,t}
    game.sound('listen',pick)
  }
  return true
}

function outlinedToy(img){
  const tile=document.createElement('canvas')
  tile.width=tile.height=256
  const g=tile.getContext('2d',filmRaster)
  for(let k=0;k<24;k++){
    const a=k*Math.PI/12
    g.drawImage(img,17+12*Math.cos(a),17+12*Math.sin(a),222,222)
  }
  g.globalCompositeOperation='source-in'
  g.fillStyle='#fffbed'
  g.fillRect(0,0,256,256)
  g.globalCompositeOperation='source-over'
  g.drawImage(img,17,17,222,222)
  return tile
}

export function createParcelLabel(g,art){
  const decals=art.map(outlinedToy)
  const shadows=art.map(img=>{
    const tile=document.createElement('canvas')
    tile.width=tile.height=222
    const ctx=tile.getContext('2d',filmRaster)
    ctx.drawImage(img,0,0,222,222)
    ctx.globalCompositeOperation='source-in'
    ctx.fillStyle='#35263a'
    ctx.fillRect(0,0,222,222)
    return tile
  })
  const paper=new Path2D()
  paper.moveTo(-230,-105)
  for(const [x,y,dx,dy,n] of [[-230,-105,23,0,20],[230,-105,0,21,10],[230,105,-23,0,20],[-230,105,0,-21,10]]){
    for(let i=0;i<n;i++){
      const px=x+i*dx,py=y+i*dy
      paper.lineTo(px+dx*.17,py+dy*.17)
      paper.quadraticCurveTo(px+dx*.5-dy*.67,py+dy*.5+dx*.67,px+dx*.83,py+dy*.83)
      paper.lineTo(px+dx,py+dy)
    }
  }
  paper.closePath()
  const stitch=new Path2D()
  stitch.roundRect(-201,-84,402,168,15)
  const zoom=parcelScale*1530/1080
  const lidY=1360+(503-960)*zoom
  const hinge=(y,amount)=>{
    const pivot=1360+(y-960)*zoom
    g.translate(0,pivot)
    g.transform(1,0,-amount*.19,1-amount,0,0)
    g.translate(0,-pivot)
  }
  const display=g, card=stillLayer(), badge=stillLayer(), lidStickers=stillLayer(), lipStickers=stillLayer()
  const cardOffset=118
  let lastCount,changedAt=-Infinity
  // Run the same drawing code on a cached layer.
  const onLayer=paint=>ctx=>{
    g=ctx
    paint()
    g=display
  }
  function paintCard(night,sea,slots){
    g.save()
    g.shadowColor='#57220f88'
    g.shadowBlur=8
    g.shadowOffsetY=7
    const cream=g.createLinearGradient(0,-105,0,105)
    cream.addColorStop(0,'#fffdf0')
    cream.addColorStop(1,night?'#ffda8e':sea?'#c4fff2':'#ffe3a5')
    g.fillStyle=cream
    const frame=sea||night?new Path2D():paper
    if(sea||night)frame.roundRect(-230,-105,460,210,sea?75:22)
    g.fill(frame)
    g.shadowColor='transparent'
    g.strokeStyle=night?'#9a571b':sea?'#184f66':'#874518'
    g.lineWidth=6
    g.stroke(frame)
    g.save()
    g.setLineDash([11,9])
    g.strokeStyle=night?'#a5692f':sea?'#39a0a6':'#cb8846'
    g.lineWidth=3
    if(!sea)g.stroke(stitch)
    g.beginPath()
    g.moveTo(24,-79)
    g.lineTo(24,79)
    g.stroke()
    g.restore()
    for(const {x,size,shadow} of slots){
      if(shadow) g.drawImage(shadow,x-size/2,-size/2,size,size)
      else{
        g.textAlign='center'
        g.textBaseline='middle'
        g.font='900 '+size*.86+'px system-ui'
        g.fillStyle='#874317'
        g.fillText('?',x,-5)
      }
    }
    g.restore()
  }
  function restSticker(id){
    const [sx,sy,angle]=stickerSpots[id], size=sy>900?144:167
    g.save()
    g.translate(765+(sx-540)*zoom,1360+(sy-960)*zoom)
    g.rotate(angle)
    g.shadowColor='#48200da8'
    g.shadowBlur=4
    g.shadowOffsetY=5
    g.drawImage(decals[id],-size/2,-size/2,size,size)
    g.restore()
  }
  return (game,t,profile,reduced,pose)=>{
    const night=game.extraMode==='mystery', sea=game.endless
    const near=(t-game.nearAt)/430
    const wobble=!reduced && near>=0 && near<1 ? Math.sin(near*19)*(1-near) : 0
    g.save()
    hinge(571,pose.top)
    g.translate(765+9*wobble,lidY)
    g.rotate(.052*wobble)
    const turns=lidTurns(game,t)
    if((game.hasColors && !(game.guiding && game.isAirLesson(game.level)))){g.translate(-90,0);g.scale(.77,.82)}
    if(turns!==lastCount){
      changedAt=Number.isFinite(lastCount) && Number.isFinite(turns) ? t : -Infinity
      lastCount=turns
    }
    g.save()
    g.translate(-242,0)
    const age=t-changedAt
    if(!reduced && age>=0 && age<220){
      const bump=1+.074*Math.sin(age*Math.PI/220)
      g.scale(bump,bump)
    }
    badge(g,game.extraMode+String(turns),[-128,-120,256,252],ctx=>paintTurns(ctx,turns,sea,night),523,lidY)
    g.restore()
    if((game.hasColors && !(game.guiding && game.isAirLesson(game.level))) && turns!==null)paintColorTimer(g,game,t,reduced)
    g.translate(cardOffset,0)
    const count=game.prizeSlots.length
    const slotX=k=>-89+(k-(count-1)/2)*100, size=count===1?142:92
    const slotAge=p=>t-game.revealAt-(p===game.second?650:0)
    const hidden=[]
    game.prizeSlots.forEach((p,k)=>{
      if(!game.opened(p) || slotAge(p)<0) hidden.push({x:slotX(k),size,toy:p.toy,shadow:game.opened(p) ? shadows[p.toy] : null})
    })
    card(display,[game.extraMode,...hidden.map(p=>p.x+(p.shadow?'s'+p.toy:'?'))].join(),[-250,-125,500,255],
      onLayer(()=>paintCard(night,sea,hidden)),765+cardOffset,lidY)
    game.prizeSlots.forEach((p,k)=>{
      const x=slotX(k), age=slotAge(p)
      const fresh=game.newStickers.indexOf(p.toy)
      if(fresh>=0 && t>=game.arrival+fresh*145){
        g.beginPath()
        g.save()
        const u=reduced?1:Math.min(1,(t-game.arrival-fresh*145)/240)
        const scale=1+.55*(1-u)**3-.12*Math.sin(u*Math.PI)
        g.translate(x,0)
        g.scale(scale,scale)
        g.rotate(-.12)
        g.strokeStyle='#238770'
        for(const r of [.39,.45]){
          g.beginPath()
          g.arc(0,0,size*r,0,2*Math.PI)
          g.lineWidth=size*.03
          g.stroke()
        }
        g.translate(-x,0)
        g.beginPath()
        g.moveTo(x-size*.24,-3)
        g.lineTo(x-size*.07,size*.17)
        g.lineTo(x+size*.27,-size*.21)
        g.lineWidth=size*.095
        g.lineCap=g.lineJoin='round'
        g.stroke()
        g.restore()
      }else if(game.opened(p) && age>=0 && (!clearMode || t>=game.arrival)){
        g.save()
        g.translate(x,0)
        g.scale(size/110,size/110)
        drawToy(g,art[p.toy],p.toy,age,reduced)
        g.restore()
      }
    })
    g.save()
    const windowPath=new Path2D()
    windowPath.roundRect(41,-72,144,144,20)
    g.clip(windowPath)
    g.translate(82,3)
    drawPocketProfile(g,game.material,profile)
    g.restore()
    g.lineWidth=4
    g.strokeStyle='#996034'
    g.stroke(windowPath)
    g.restore()

    // Stickers at rest share one layer per flap. Only a landing or tapped one is drawn live.
    const resting=id=>{
      const index=game.newStickers.indexOf(id), age=t-game.arrival-index*145
      return !(game.sticker?.id===id && t-game.sticker.t<700) && (index<0 || age>=(reduced?0:520))
    }
    const still=[...game.found].filter(resting)
    for(const [layer,low,hingeY,amount,y] of [[lidStickers,false,571,pose.top,500],[lipStickers,true,1338,pose.bottom,1393]]){
      const ids=still.filter(id=>stickerSpots[id][1]>900===low)
      if(!ids.length) continue
      g.save()
      hinge(hingeY,amount)
      layer(display,ids.join(),[20,1360+(y-960)*zoom-140,1490,280],onLayer(()=>ids.forEach(restSticker)))
      g.restore()
    }
    for(const id of game.found){
      if(resting(id)) continue
      const [sx,sy,angle]=stickerSpots[id]
      const index=game.newStickers.indexOf(id)
      const age=t-game.arrival-index*145
      if(index>=0 && age<0) continue
      const u=index<0 || reduced ? 1 : Math.min(1,age/520)
      const p=1-(1-u)**3
      const x=765+(sx-540)*zoom,y=1360+(sy-960)*zoom
      const source=game.prizeSlots.findIndex(q=>q.toy===id)
      const origin=cardOffset+slotX(source)
      const start=765+((game.hasColors && !(game.guiding && game.isAirLesson(game.level)))?origin*.77-90:origin)
      const size=(sy>900?144:167)*(1+.24*Math.sin(Math.PI*u)+.12*Math.sin(3*Math.PI*u))
      g.save()
      if(sy>900) hinge(1338,pose.bottom*p)
      else hinge(571,pose.top)
      g.translate(start+(x-start)*p,lidY+(y-lidY)*p-90*Math.sin(Math.PI*p))
      g.rotate(angle*p+.26*Math.sin(Math.PI*p))
      const tap=game.sticker
      if(tap?.id===id && t-tap.t<700){
        const v=(t-tap.t)/700
        const hop=reduced?0:Math.sin(v*Math.PI)
        const rock=Math.sin(v*Math.PI*[4,10,4,5,12,6,8][id])*hop
        g.translate(0,-hop*(id===2?56:18))
        g.rotate(rock*(id===3?.42:.18))
        g.scale(1+.14*hop,1+.14*hop-.09*rock)
        g.beginPath()
        g.arc(0,0,size*.58,0,Math.PI*2)
        g.fillStyle='rgba(255,239,136,'+(.65*(1-v))+')'
        g.fill()
      }
      g.shadowColor='#48200da8'
      g.shadowBlur=4+(1-p)*12
      g.shadowOffsetY=5+12*(1-p)
      g.drawImage(decals[id],-size/2,-size/2,size,size)
      g.restore()
    }
  }
}
