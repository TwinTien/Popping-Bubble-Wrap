import { drawPocketProfile, stillLayer } from './pockets.js'
import { drawToy } from './toys.js'
import { parcelScale } from './cascade.js'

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
  const g=tile.getContext('2d')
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
    const ctx=tile.getContext('2d')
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
  const display=g, card=stillLayer(), lidStickers=stillLayer(), lipStickers=stillLayer()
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
    g.fill(paper)
    g.shadowColor='transparent'
    g.strokeStyle=night?'#743558':sea?'#184f66':'#874518'
    g.lineWidth=6
    g.stroke(paper)
    g.save()
    g.setLineDash([11,9])
    g.strokeStyle=night?'#b55f4b':sea?'#39a0a6':'#cb8846'
    g.lineWidth=3
    g.stroke(stitch)
    g.beginPath()
    g.moveTo(24,-79)
    g.lineTo(24,79)
    g.stroke()
    g.restore()
    g.save()
    g.translate(-279,18)
    g.rotate(-.29)
    g.strokeStyle=g.fillStyle=night?'#ffdc85':sea?'#117a88':'#9b351dd6'
    g.lineWidth=5
    for(const r of [53,42]){
      g.beginPath()
      g.arc(0,0,r,0,2*Math.PI)
      g.stroke()
    }
    g.fill(new Path2D(night?'M7 -29A29 29 0 1 0 29 10Q-7 14 7 -29Z':
      sea?'M-32 4H32L19 21H-18ZM-3 -30V0H-24ZM3 -19L23 0H3Z':
      'M0 -30 L8 -10 30 -9 13 5 18 27 0 15 -18 27 -13 5 -30 -9 -8 -10Z'))
    for(const y of [-14,0,14]){
      g.beginPath()
      g.moveTo(49,y)
      g.bezierCurveTo(67,y-15,72,y+13,93,y)
      g.stroke()
    }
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
    const count=game.prizeSlots.length
    const slotX=k=>-89+(k-(count-1)/2)*100, size=count===1?142:92
    const slotAge=p=>t-game.revealAt-(p===game.second?650:0)
    const hidden=[]
    game.prizeSlots.forEach((p,k)=>{
      if(!game.opened(p) || slotAge(p)<0) hidden.push({x:slotX(k),size,toy:p.toy,shadow:game.opened(p) ? shadows[p.toy] : null})
    })
    card(display,[game.extraMode,...hidden.map(p=>p.x+(p.shadow?'s'+p.toy:'?'))].join(),[-350,-125,600,255],
      onLayer(()=>paintCard(night,sea,hidden)),765,lidY)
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
      }else if(game.opened(p) && age>=0){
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
      const start=676+(source-(count-1)/2)*100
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
