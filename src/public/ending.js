import { createIntroArt } from './intro-art.js'
import { tr } from './language.js'
import { popSlots } from './audio.js'

export const endingImages = [
  'intro/midnight.png', 'intro/memory-mist.png',
  'ending/room.png', 'ending/desk.png', 'ending/arrival.png', 'ending/open.png'
]

// Keep playback on a foreground clock. The real board starts under the gold.
export async function playEnding(stage, cfg, sprites, pictures, ids, origin, sound, reveal) {
  const k=cfg.ending
  const layer=document.createElement('section')
  layer.id='ending'
  layer.setAttribute('aria-label',tr('Góc tuổi thơ'))
  const film=document.createElement('canvas')
  film.width=720
  film.height=1280
  const movie=createEnding(film,k,cfg.dream,sprites,pictures,ids,origin)
  const skip=document.createElement('button')
  skip.type='button'
  skip.textContent=tr('Bỏ qua')
  let skipped=false, last, time=0
  skip.onclick=()=>{skipped=true}
  layer.append(film,skip)
  layer.style.opacity=0
  stage.after(layer)
  skip.focus({preventScroll:true})
  const resetClock=()=>{last=undefined}
  document.addEventListener('visibilitychange',resetClock)
  try {
    while(!skipped && time<k.duration){
      const now=await new Promise(requestAnimationFrame)
      if(document.hidden || skipped) continue
      const prev=time
      time+=Math.max(0,now-(last??now))/1000
      last=now
      if(prev<k.pop && time>=k.pop) sound.play('wrapPop',2/popSlots,1,0)
      if(prev<k.secondPop && time>=k.secondPop) sound.play('wrapPop',4/popSlots,1,0)
      if(prev<k.reveal[0] && time>=k.reveal[0]){
        skip.hidden=true
        reveal()
      }
      layer.style.opacity=Math.min(1,time/.45)*movie.draw(time)
    }
  } finally {
    document.removeEventListener('visibilitychange',resetClock)
    layer.remove()
  }
}

// The review timeline and the game use the same seekable film.
export function createEnding(film, k, dream, sprites, [skyline,mist,room,desk,arrival,opening], collection, origin=0) {
  const ctx = film.getContext('2d',{alpha:false})
  const art = createIntroArt(film,film,[skyline,null,null,null,null,mist,null,[]],dream,{endingOnly:true})
  const mix = (a,b,p)=>a+(b-a)*p
  const phase = (t,[a,b])=>{
    const u = Math.max(0,Math.min(1,(t-a)/(b-a)))
    return u*u*(3-2*u)
  }
  // Measure painted feet once. The duck and SVG stickers have different gutters.
  const feet = sprites.map(sprite=>{
    const pixels=sprite.getContext('2d').getImageData(0,0,sprite.width,sprite.height).data
    let end=pixels.length-1
    while(end>0 && pixels[end]<90) end-=4
    return (1+Math.floor(end/(4*sprite.width)))/sprite.height
  })
  const plate = document.createElement('canvas')
  plate.width=941
  plate.height=1672
  const positions=[]
  function arrange(ids){
    const g=plate.getContext('2d')
    g.drawImage(room,0,0,plate.width,plate.height)
    g.drawImage(desk,0,0,desk.width,desk.height/2-1,0,960,941,712)
    positions.length=0
    for(const [y,capacity] of k.shelves){
      const row=ids.slice(positions.length,positions.length+capacity)
      const gap=840/Math.max(3,row.length)
      row.forEach((id,i)=>{
        const x=470.5+(i-(row.length-1)/2)*gap, w=k.sizes[id]
        const top=y-feet[id]*w
        g.save()
        g.translate(x,y)
        g.scale(1,.14)
        const penumbra=g.createRadialGradient(0,0,0,0,0,w*.53)
        penumbra.addColorStop(0,'#240b00ea')
        penumbra.addColorStop(1,'#230d0000')
        g.fillStyle=penumbra
        g.fillRect(-w,-w,2*w,2*w)
        g.restore()
        g.save()
        g.shadowColor='#220b00b0'
        g.shadowOffsetY=4
        g.shadowBlur=11
        g.drawImage(sprites[id],x-w/2,top,w,w)
        g.restore()
        positions.push([x,top+w*.33])
      })
    }
  }
  arrange(collection)
  const [wx,wy,ww,wh]=k.window
  const [cx,cy,cw]=k.city
  const scale=1280/plate.height
  // Trace the leaves that extend over the glass.
  const glass=new Path2D('M87 34H859V241L856 271L859 275V441H87V327Q131 272 87 253V232Q108 226 117 247Q116 215 87 201V166Q112 169 117 185Q117 148 87 144Z')
  function drawRoom(t){
    const fold=1-phase(t,k.fold), mist=1-phase(t,k.dissolve)
    const pull=phase(t,k.pullback)
    // The near frame recedes faster than the distant road. Both layers
    // share a single center on the glass, so headlights never slide off a lane.
    const start=1286/wh
    const push=phase(t,[k.pop,k.daughter])
    const z=start*Math.pow(scale/start,pull)*(1+.21*push)
    // Keep the top edge outside the frame even when seeking directly into the zoom.
    const top=(640-(wy+wh/2)*start)*(1-pull)**2-238*push
    const center=top+(wy+wh/2)*z
    const [rx,ry,rs]=k.road
    const s=mix(rs,scale*ww/cw,pull)*(1+.21*push)
    const x=mix(rx,cx+cw/2,pull)
    const y=mix(ry,cy+wh*cw/ww/2,pull)-34*Math.sin(Math.PI*pull)
    const cam={x:360+33*push-x*s,y:center-y*s,s}
    ctx.save()
    ctx.lineCap=ctx.lineJoin='round'
    if(pull>0){
      const left=360-mix(wx+ww/2,plate.width/2,pull)*z+33*push
      ctx.setTransform(z,0,0,z,left,top)
      ctx.drawImage(plate,0,0)
      if(t>=k.turn) ctx.drawImage(desk,0,desk.height/2+1,desk.width,desk.height/2-1,0,960,941,712)
      const typed=Math.min(k.pop,t)*6
      ctx.fillStyle='#8ce5ff'
      if(t<k.pop || (t*3|0)%2===0) ctx.fillRect(509+Math.floor(typed%10)*6,1254,3,10)
      const sweep=phase(t,k.shine)
      ctx.globalCompositeOperation='screen'
      for(const [i,[tx,ty]] of positions.entries()){
        const r=1-Math.abs(sweep*(positions.length+1)-i-1)
        if(r<=0) continue
        const px=tx-18,py=ty-10
        const glow=ctx.createRadialGradient(px,py,0,px,py,76)
        glow.addColorStop(0,'rgba(255,216,130,'+.54*r+')')
        glow.addColorStop(1,'#ffbb7000')
        ctx.fillStyle=glow
        ctx.fillRect(px-76,py-76,152,152)
        ctx.save()
        ctx.translate(px,py)
        ctx.scale(r,r)
        ctx.fillStyle='#fffbd9'
        ctx.fill(new Path2D('M0 -17Q1 -1 13 0Q1 1 0 17Q-1 1 -13 0Q-1 -1 0 -17'))
        ctx.restore()
      }
      ctx.globalCompositeOperation='source-over'
      ctx.clip(glass)
      ctx.resetTransform()
    }
    art.drawReturn(origin+t,cam,{unfold:fold,mist,light:1-phase(t,k.trails),glide:1-phase(t,k.headlights)})
    ctx.restore()
  }
  const glint=new Path2D('M0 -1Q.07 -.07 .78 0Q.07 .07 0 1Q-.07 .07 -.78 0Q-.07 -.07 0 -1')
  function sparkle(x,y,size){
    if(size<=0) return
    ctx.save()
    ctx.translate(x,y)
    ctx.scale(size,size)
    ctx.fillStyle='#ffffef'
    ctx.fill(glint)
    ctx.restore()
  }
  function glow(x,y,radius,alpha){
    if(alpha<=0) return
    ctx.save()
    ctx.globalCompositeOperation='screen'
    ctx.globalAlpha=alpha
    const gradient=ctx.createRadialGradient(x,y,0,x,y,radius)
    gradient.addColorStop(0,'#ffffe7')
    gradient.addColorStop(.27,'#ffde77dd')
    gradient.addColorStop(1,'#ff9a1400')
    ctx.fillStyle=gradient
    ctx.fillRect(x-radius,y-radius,radius*2,radius*2)
    ctx.restore()
  }
  function soundMark(age,x,y){
    if(age<0 || age>.75) return
    const u=age/.75, q=1-Math.exp(-21*u)*Math.cos(26*u)
    ctx.save()
    ctx.translate(x,y-44*u)
    ctx.scale(q,q)
    ctx.rotate(-.16)
    ctx.globalAlpha=1-phase(u,[.58,1])
    ctx.font='1000 69px system-ui'
    ctx.lineJoin='round'
    ctx.textAlign='center'
    ctx.strokeStyle='#6d300e'
    ctx.lineWidth=13
    ctx.strokeText('POP!',0,0)
    ctx.fillStyle='#ffd469'
    ctx.fillText('POP!',0,0)
    ctx.fillStyle='#fffce1'
    ctx.fillText('POP!',0,-5)
    for(let i=-1;i<=1;i++){
      ctx.save()
      ctx.translate(-105,-26)
      ctx.rotate(i*.65)
      ctx.fillRect(-22,-3,15,6)
      ctx.restore()
    }
    ctx.restore()
  }
  // Four hand-drawn poses per sheet. Leave a narrow guard at the cell boundaries.
  function shot(sheet,id,zoom=1,focusX=360,focusY=640){
    const w=sheet.width/2,h=sheet.height/2
    ctx.translate(focusX*(1-zoom),focusY*(1-zoom))
    ctx.scale(zoom,zoom)
    ctx.drawImage(sheet,(id%2)*w+3,Math.floor(id/2)*h+3,w-6,h-6,0,0,720,1280)
  }
  // In local illustration coordinates the side walls recede from x=6 to 70.
  // Each hinge point and the flap's width use the same perspective scale.
  function lidAngle(t){
    const lid=k.lid
    // Change grip on the same exposure as the hands. Only the released
    // flaps move freely; interpolating through the palm would cut across it.
    const degrees=t<k.lift ? lid.graspDegrees*phase(t,[k.reach,k.lift])
      : t<k.open ? mix(lid.liftDegrees,lid.releaseDegrees,phase(t,[k.lift,k.open]))
      : mix(lid.releaseDegrees,lid.openDegrees,phase(t,[k.open,k.open+lid.fallSeconds]))
    return degrees*Math.PI/180
  }
  function flap(angle){
    const c=Math.cos(angle), s=Math.sin(angle)
    function corner(depth,width){
      const radius=mix(165,229,depth)
      const reach=radius*k.lid.halfWidth*width
      return [235-radius+reach*c,mix(493,635,depth)-reach*s]
    }
    const back=corner(0,0),front=corner(1,0),tip=corner(1,1),far=corner(0,1)
    const path=new Path2D()
    path.moveTo(...back)
    for(const point of [front,tip,far]) path.lineTo(...point)
    path.closePath()
    const inside=142*c<64*s
    const kraft=ctx.createLinearGradient(...back,...tip)
    kraft.addColorStop(0,inside?'#ab5827':'#db8e41')
    kraft.addColorStop(.55,inside?'#e59951':'#f6ba70')
    kraft.addColorStop(1,inside?'#ffd68e':'#eba65b')
    ctx.save()
    ctx.lineJoin='round'
    ctx.fillStyle=kraft
    ctx.save()
    ctx.shadowOffsetY=5
    ctx.shadowBlur=9
    ctx.shadowColor='#581d0066'
    ctx.fill(path)
    ctx.restore()
    ctx.clip(path)
    for(let i=1;i<42;i++){
      ctx.beginPath()
      ctx.moveTo(...corner(i/42,0))
      ctx.lineTo(...corner(i/42,1))
      ctx.strokeStyle=i%2?'#8131060e':'#ffebaf1e'
      ctx.lineWidth=.85
      ctx.stroke()
    }
    ctx.restore()
    ctx.lineJoin='round'
    ctx.strokeStyle='#723212'
    ctx.lineWidth=3.6
    ctx.stroke(path)
    ctx.strokeStyle='#ffdc90'
    ctx.lineWidth=1.6
    ctx.stroke(path)
    // The exposed corrugated edge turns with the board, including edge-on.
    ctx.beginPath()
    ctx.moveTo(...front)
    ctx.lineTo(...tip)
    ctx.strokeStyle='#793a19'
    ctx.lineWidth=4
    ctx.stroke()
    ctx.setLineDash([1.5,3])
    ctx.strokeStyle='#ffc170'
    ctx.lineWidth=2.5
    ctx.stroke()
    ctx.setLineDash([])
  }
  const fingers=[
    null,
    new Path2D('M144 440 L144 464 L165 470 Q163 505 176 508 Q184 516 192 510 Q202 523 214 512 L217 526 Q224 538 230 525 L231 506 L242 506 L243 526 Q249 538 256 525 L259 512 Q269 522 279 513 Q297 517 307 493 L314 470 L332 464 L333 440 Z'),
    new Path2D('M44 321 L44 345 Q41 380 72 381 L89 375 Q102 391 113 370 L123 340 L123 321 Z M346 321 L346 340 Q345 385 365 382 L378 375 Q414 396 423 355 L422 321 Z')
  ]
  function carton(t,cel){
    ctx.save()
    ctx.scale(720/470,1280/835)
    const sx=cel%2*470,sy=cel>1?834:0
    const picture=()=>ctx.drawImage(opening,sx+1,sy+2,468,831,0,0,470,835)
    picture()
    // Hold the decorated front in registration across all four poses.
    ctx.drawImage(opening,1,636,468,197,0,637,470,198)
    const angle=lidAngle(t)
    for(const side of [1,-1]){
      ctx.save()
      if(side<0){ctx.translate(470,0);ctx.scale(-1,1)}
      flap(angle)
      ctx.restore()
    }
    if(fingers[cel]){
      ctx.clip(fingers[cel])
      picture()
    }
    ctx.restore()
  }
  function family(t){
    ctx.save()
    if(t<k.carry){
      shot(arrival,t<k.laugh?0:1,1+.064*phase(t,[k.daughter,k.carry]),400,742)
      const p=phase(t,[k.secondPop,k.secondPop+.38])
      const flash=Math.sin(Math.PI*Math.sqrt(p))
      glow(403,783,105,flash*.94)
      sparkle(403,783,flash*49)
      for(let j=0;j<7;j++){
        const a=j*2*Math.PI/7
        sparkle(403+Math.cos(a)*91*p,783+Math.sin(a)*91*p,flash*9)
      }
    } else if(t<k.give){
      shot(arrival,2,1+.095*phase(t,[k.carry,k.give]),263,188)
    } else if(t<k.wonder){
      shot(arrival,3,1.055-.055*phase(t,[k.give,k.wonder]),360,870)
    } else {
      const cel=t<k.reach?0:t<k.lift?1:t<k.open?2:3
      const light=phase(t,k.gold)
      const zoom=1+1.7*light**3
      ctx.translate(360*(1-zoom),900*(1-zoom))
      ctx.scale(zoom,zoom)
      carton(t,cel)
      if(cel===0){
        for(const [x,y,lag] of [[326,400,0],[452,405,.075]]){
          const pulse=Math.sin(Math.PI*phase(t,[k.wonder+lag,k.wonder+.75+lag]))
          glow(x,y,42,.52*pulse)
          sparkle(x,y,19*pulse)
        }
      }
      if(t>=k.lift){
        const age=t-k.lift
        glow(360,850,255+.9*light*720,.3+.7*light)
        ctx.globalCompositeOperation='screen'
        for(let j=0;j<52;j++){
          const u=(age*(.42+.12*(j%5))+.618*j)%1
          const x=66+(j*163)%581+Math.sin(u*7+j)*26
          const y=871-u*(280+j%9*38)
          const size=Math.sin(Math.PI*u)*(2+j%8)*Math.min(1,age*4)
          glow(x,y,1+size*3,.72)
          sparkle(x,y,size)
        }
      }
    }
    ctx.restore()
    if(t>k.gold[0]){
      const f=phase(t,k.gold)
      const wash=ctx.createRadialGradient(360,822,0,360,822,990)
      wash.addColorStop(0,'#fffef2')
      wash.addColorStop(.52,'#fff1b4')
      wash.addColorStop(1,'#ffc552')
      ctx.save()
      ctx.globalAlpha=f*f
      ctx.fillStyle=wash
      ctx.fillRect(0,0,720,1280)
      ctx.restore()
    }
  }

  return {
    arrange,
    draw(t) {
      if(t<k.daughter){
        drawRoom(t)
        soundMark(t-k.pop,474,835)
      } else family(t)
      return 1-phase(t,k.reveal)
    }
  }
}
