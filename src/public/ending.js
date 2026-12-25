import { createIntroArt } from './intro-art.js'
import { tr } from './language.js'
import { popSlots } from './audio.js'
import { endingSet } from './ending-set.js'

export const endingImages = [
  'intro/midnight.png', 'intro/memory-mist.png',
  'ending/room.png', 'ending/desk.png', 'ending/arrival-wide.png', 'ending/open-wide.png'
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
  const skip=document.createElement('button')
  skip.type='button'
  skip.textContent=tr('Bỏ qua')
  let skipped=false, last, time=0
  skip.onclick=()=>{skipped=true}
  const shot=document.createElement('div')
  shot.className='endingShot'
  shot.append(skip)
  layer.append(film,shot)
  layer.style.opacity=0
  const movie=createEnding(film,k,cfg.dream,sprites,pictures,ids,origin,layer)
  stage.after(layer)
  skip.focus({preventScroll:true})
  const resetClock=()=>{last=undefined}
  let prepared=false
  document.addEventListener('visibilitychange',resetClock)
  try {
    // The unfolding river, the sparks and the lid each stall a graphics card on their first use.
    // Show it one frame of each while the film is still transparent.
    for(const t of [k.fold[0]+.2,k.laugh,k.open+.3]){
      movie.draw(t)
      await new Promise(requestAnimationFrame)
    }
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
      // The opening stream is light. Use it to get the later scenes ready.
      if(!prepared && time<k.daughter) prepared=movie.prepare(4)
      layer.style.opacity=Math.min(1,time/.45)*movie.draw(time)
    }
  } finally {
    document.removeEventListener('visibilitychange',resetClock)
    movie.dispose()
    layer.remove()
  }
}

// The review timeline and the game use the same seekable film.
export function createEnding(film, k, dream, sprites, [skyline,mist,room,desk,arrival,opening], collection, origin=0, frame=null) {
  const ctx = film.getContext('2d',{alpha:false})
  const art = createIntroArt(film,film,[skyline,null,null,null,null,mist,null,[]],dream,{endingOnly:true})
  const set=endingSet(skyline,room,desk)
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
  function drawRoom(t,mist){
    const pull=phase(t,k.pullback)
    // The near frame recedes faster than the distant road. Both layers
    // share a single center on the glass, so headlights never slide off a lane.
    const height=film.height/zoom, width=film.width/zoom
    const start=Math.max((height+6)/wh,(width+12)/ww)
    const push=phase(t,[k.pop,k.daughter])
    const z=start*Math.pow(scale/start,pull)*(1+.21*push)
    const top=(640-(wy+wh/2)*start)*(1-pull)**2-238*push+(height-1280)*.5*pull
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
      const view=ctx.getTransform()
      ctx.translate(left,top)
      ctx.scale(z,z)
      if(left>360-width/2 || left+941*z<360+width/2 || top>640-height/2) set.study(ctx)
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
      ctx.setTransform(view)
    }
    art.drawReturn(origin+t,cam,{
      unfold:1-phase(t,k.fold),mist,light:1-phase(t,k.trails),glide:1-phase(t,k.headlights),
      city:set.city
    })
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
  // Each 627px cel is a complete room. Keep the artwork, hand masks,
  // cardboard hinges and sparks in the same local coordinates.
  const cell=627, inset=4, span=cell-2*inset
  function picture(sheet,id){
    ctx.drawImage(sheet,id%2*cell+inset,(id>>1)*cell+inset,span,span,inset,inset,span,span)
  }
  function shot(sheet,id,push,focusX,focusY){
    const ratio=film.width/film.height
    const h=film.height/zoom, w=film.width/zoom
    const mag=h/span*push
    const halfHeight=span/(2*push)
    focusY=Math.max(inset+halfHeight,Math.min(cell-inset-halfHeight,focusY))
    ctx.translate(360,640)
    ctx.scale(mag,mag)
    ctx.translate(-focusX,-focusY)
    const left=focusX-w/(2*mag), right=focusX+w/(2*mag)
    // Only landscape views can see past the square. Continue the empty
    // bookcase and sofa bays, staying clear of hair, clothing and the rug shadow.
    if(ratio>1){
      const sideSpace=sheet===opening?[110,109]:id===3?[59,106]:[142,137]
      for(const side of [-1,1]){
        const edge=side<0?inset:cell-inset
        const distance=side<0?edge-left:right-edge
        if(distance<=0) continue
        const room=sideSpace[side<0?0:1]
        const width=Math.max(room*1.25,distance/2)
        const sx=(id%2)*cell+(side<0?inset:cell-inset-room)
        const sy=(id>>1)*cell+inset
        ctx.save()
        ctx.translate(edge,0)
        ctx.scale(side,1)
        for(let n=0;n<2;n++){
          ctx.save()
          ctx.translate(n*width,0)
          if((n===0)===(side>0)){
            ctx.translate(width,0)
            ctx.scale(-1,1)
          }
          ctx.drawImage(sheet,sx,sy,room,span,-.5,inset,width+1,span)
          ctx.restore()
        }
        const shade=ctx.createLinearGradient(0,0,width*1.7,0)
        shade.addColorStop(0,'#18132600')
        shade.addColorStop(1,'#160f25dc')
        ctx.fillStyle=shade
        ctx.fillRect(0,inset,2*width,span)
        ctx.restore()
      }
    }
    picture(sheet,id)
  }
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
      const radius=mix(126.5,181.5,depth)
      const reach=radius*k.lid.halfWidth*width
      return [313.5-radius+reach*c,mix(361,473,depth)-reach*s]
    }
    const back=corner(0,0),front=corner(1,0),tip=corner(1,1),far=corner(0,1)
    const path=new Path2D()
    path.moveTo(...back)
    for(const point of [front,tip,far]) path.lineTo(...point)
    path.closePath()
    const inside=112*c<55*s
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
    new Path2D('M249 318L255 357Q256 376 266 373Q271 378 277 375Q285 383 291 375L293 385Q298 394 303 385L304 371L309 371L312 366L313 385Q317 394 322 385L325 375Q331 383 339 376Q347 378 349 372Q361 370 363 346L366 316Z'),
    new Path2D('M173 222L174 261Q176 281 192 277L202 273Q229 288 232 262L238 235L239 222Z M389 219L392 261Q397 287 415 275Q453 285 453 259L456 221Z'),
    new Path2D('M224 224L195 247L179 236Q170 234 174 245L180 253L158 250Q149 251 157 259L172 263L151 267Q144 269 150 274L171 273L152 282Q148 291 161 286L173 281L162 293Q160 301 170 296L180 288Q193 288 201 280Q217 285 234 278Z M382 224L412 254L425 238Q435 234 429 252L453 244Q462 244 454 252L441 261L463 260Q471 264 463 268L444 270L462 277Q467 285 456 283L442 280L452 292Q454 300 444 294L434 287Q422 289 414 284Q394 292 377 285Z')
  ]
  function carton(t,cel){
    const angle=lidAngle(t)
    for(const side of [1,-1]){
      ctx.save()
      if(side<0){ctx.translate(cell,0);ctx.scale(-1,1)}
      flap(angle)
      ctx.restore()
    }
    if(fingers[cel]){
      ctx.save()
      ctx.clip(fingers[cel])
      picture(opening,cel)
      ctx.restore()
    }
  }
  function family(t){
    set.release()
    ctx.save()
    const aspect=film.width/film.height
    const narrow=1-phase(aspect,[.45,.71])
    if(t<k.carry){
      const u=phase(t,[k.daughter,k.carry])
      shot(arrival,t<k.laugh?0:1,1.09-.08*narrow+.05*u,316,318+3*u)
      const p=phase(t,[k.secondPop,k.secondPop+.38])
      const flash=Math.sin(Math.PI*Math.sqrt(p))
      glow(341,386,55,flash*.94)
      sparkle(341,386,flash*25)
      for(let j=0;j<7;j++){
        const a=j*2*Math.PI/7
        sparkle(341+Math.cos(a)*46*p,386+Math.sin(a)*39*p,flash*5)
      }
    } else if(t<k.give){
      const u=phase(t,[k.carry,k.give])
      shot(arrival,2,1+.062*u,313.5+4*u,313.5-12*u)
    } else if(t<k.wonder){
      const u=1-phase(t,[k.give,k.wonder])
      shot(arrival,3,1+.026*u,313.5+25*narrow,313.5+4*u)
    } else {
      const cel=t<k.reach?0:t<k.lift?1:t<k.open?2:3
      const light=phase(t,k.gold)
      const push=1+1.7*light**3
      shot(opening,cel,push,313.5,mix(313.5,428,1-1/push))
      carton(t,cel)
      if(cel===0){
        for(const [x,y,lag] of [[293,186,0],[353,186,.075]]){
          const pulse=Math.sin(Math.PI*phase(t,[k.wonder+lag,k.wonder+.75+lag]))
          glow(x,y,20,.52*pulse)
          sparkle(x,y,10*pulse)
        }
      }
      if(t>=k.lift){
        const age=t-k.lift
        glow(313.5,404,126+light*312,.3+.7*light)
        ctx.globalCompositeOperation='screen'
        for(let j=0;j<52;j++){
          const u=(age*(.42+.12*(j%5))+.618*j)%1
          const x=175+(j*79)%277+Math.sin(u*7+j)*13
          const y=415-u*(137+j%9*18)
          const size=(Math.sin(Math.PI*u)*(2+j%8)*Math.min(1,age*4))*.5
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
      ctx.resetTransform()
      ctx.fillRect(0,0,film.width,film.height)
      ctx.restore()
    }
  }

  // All shots share a single full-bleed camera. The original 720 x 1280
  // rectangle remains the safe area for actors, collectibles and the box.
  let lastTime, observer, zoom=1
  function resize(w,h){
    if(!w || !h) return
    const unit=Math.min(w/720,h/1280)
    const ratio=Math.min(1/unit,2560/w,1920/h)
    film.width=Math.round(w*ratio)
    film.height=Math.round(h*ratio)
    zoom=unit*ratio
    art.resizeReturn(zoom)
    if(lastTime!==undefined) draw(lastTime)
  }
  // Paint the city and study in small slices, then hand the family sheets to the graphics card
  // one call at a time. Everything drawn here is covered by the next frame. True when done.
  const uploads=[arrival,opening]
  function prepare(ms){
    if(!set.prepare(ms)) return false
    const sheet=uploads.shift()
    if(sheet){
      ctx.resetTransform()
      ctx.drawImage(sheet,0,0,8,8,0,0,8,8)
    }
    return !uploads.length
  }
  function draw(t){
    lastTime=t
    ctx.setTransform(zoom,0,0,zoom,film.width/2-360*zoom,film.height/2-640*zoom)
    if(t<k.daughter){
      drawRoom(t,1-phase(t,k.dissolve))
      soundMark(t-k.pop,474,835)
    } else family(t)
    return 1-phase(t,k.reveal)
  }
  if(frame){
    observer=new ResizeObserver(()=>resize(frame.clientWidth,frame.clientHeight))
    observer.observe(frame)
  }
  return {arrange,draw,prepare,resize,dispose:()=>observer?.disconnect()}
}
