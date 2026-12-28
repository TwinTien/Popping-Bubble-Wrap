import { chapterArt } from './miniatures.js'
import { tr } from './language.js'
import { drawToy } from './toys.js'

export const playHints=['Giữ để bóp vịt, thả để nghe quạc','Vuốt qua lại để gõ trống','Xoay ngón tay để lên cót rồi thả','Kéo nghiêng rồi thả tay','Chạm để cho thú ăn','Giữ để thổi còi','Chạm để xoay và thả khối']

export function shelfPlay(button,id,sound,paint,describe,reduced){
  let grip,loop,rotation=0
  const stop=()=>{cancelAnimationFrame(loop);grip=null}
  const play=(strength=1)=>{
    sound.unlock()
    sound.play('listen',id,strength)
  }
  function tick(now){
    if(!button.isConnected || button.closest('[hidden]') || document.hidden) return stop()
    if(!grip)return
    const age=now-grip.start
    if(id===5 && age>grip.whistle+690){
      play()
      grip.whistle=age
    }
    if(!reduced)paint(id===5?age%1150:-1,grip,age)
    loop=requestAnimationFrame(tick)
  }
  button.onpointerdown=e=>{
    if(grip||e.button!==0||button.closest('.arranging'))return
    button.setPointerCapture(e.pointerId)
    button.birth=null
    const box=button.getBoundingClientRect()
    const x=box.left+box.width/2,y=box.top+.42*box.height
    grip={pointer:e.pointerId,start:performance.now(),x,y,offset:e.clientX,delta:0,wind:0,
      angle:Math.atan2(e.clientY-y,e.clientX-x),last:e.clientX,whistle:0}
    describe(playHints[id])
    if(id===5)play()
    loop=requestAnimationFrame(tick)
  }
  button.onpointermove=e=>{
    if(grip?.pointer!==e.pointerId)return
    grip.delta=Math.max(-1,Math.min(1,(e.clientX-grip.offset)/45))
    const angle=Math.atan2(e.clientY-grip.y,e.clientX-grip.x)
    const diff=angle-grip.angle
    grip.angle=angle
    grip.wind+=Math.abs(Math.atan2(Math.sin(diff),Math.cos(diff)))
    if(id===1 && Math.abs(e.clientX-grip.last)>24){
      play()
      grip.last=e.clientX
      grip.beat=true
    }
  }
  function release(){
    const held=grip?performance.now()-grip.start:0
    if(!grip || !(id===5 || grip.beat))play(id===0 && grip?.pointer!=null ? .48+.52*Math.min(1,held/570):1)
    const tilt=grip?.delta||0,wind=grip?.wind||0
    if(id===6)rotation=(rotation+1)%4
    stop()
    describe(playHints[id])
    if(reduced){paint(-1,null,0,{rotation});return}
    const birth=button.birth=performance.now()
    const animate=now=>{
      if(button.birth!==birth || !button.isConnected || button.closest('[hidden]'))return
      const ms=Math.min(1150,now-birth)
      paint(ms,null,0,{tilt,wind,rotation})
      if(ms<1150)requestAnimationFrame(animate)
    }
    requestAnimationFrame(animate)
  }
  button.onpointerup=e=>{if(grip?.pointer===e.pointerId)release()}
  button.onlostpointercapture=button.onpointercancel=()=>{if(grip){stop();paint(-1)}}
  button.onclick=e=>{if(!e.detail && !grip)release()}
}

export function shelfPose(ctx,id,ms,grip,age,action){
  if(grip){
    if(id===0){
      const f=Math.min(1,age/560)
      ctx.translate(0,13*f)
      ctx.scale(1+.18*f,1-.29*f)
    }
    if(id===1||id===3){
      ctx.translate(0,40)
      ctx.rotate(grip.delta*(id===1?.47:.86))
      ctx.translate(0,-40)
    }
    if(id===2){
      ctx.rotate(.12*Math.sin(grip.wind*3))
      ctx.scale(1,1-.18*Math.min(1,grip.wind/6))
      return 110*(grip.wind%4)
    }
  }else if(action && ms>=0){
    const t=ms/1150
    if(id===2)ctx.translate(0,-10*Math.min(1,action.wind/5)*Math.abs(Math.sin(t*Math.PI*3)))
    if(id===3 && action.tilt){
      ctx.translate(0,40)
      ctx.rotate(action.tilt*.86*Math.cos(6*Math.PI*t)*(1-t)**2)
      ctx.translate(0,-40)
      return -1
    }
  }
  return ms
}

export function shelfDetail(ctx,id,ms,action){
  if(!action)return
  ctx.save()
  if(id===4 && ms>=0 && ms<880){
    const u=Math.min(1,ms/520)
    ctx.translate(0,-55+35*u)
    ctx.fillStyle=ms<520?'#ffae34':'#ff5365'
    ctx.strokeStyle='#fff4ce'
    ctx.lineWidth=2
    const bite=new Path2D(ms<520?'M-7 -4H7V5H-7Z':'M0 8 Q-16 -4 -7 -8 Q-3 -10 0 -5 Q4 -10 8 -7 Q15 -3 0 8')
    ctx.fill(bite);ctx.stroke(bite)
  }
  if(id===6){
    ctx.fillStyle='#bbd287'
    ctx.fillRect(-21,-36,42,41)
    ctx.fillStyle='#193c38'
    for(let k=0;k<7;k++)ctx.fillRect(k*6-21,0,5,5)
    ctx.translate(0,ms<0?-10:-25+15*Math.min(1,ms/620))
    ctx.rotate(action.rotation*Math.PI/2)
    ctx.fillStyle='#193c38'
    for(const [x,y] of [[-6,0],[0,0],[6,0],[0,-6]])ctx.fillRect(x-2.5,y-2.5,5,5)
  }
  ctx.restore()
}

// A delivery owns the open lid until the last toy has landed.
function giftIdle(game,t){
  return t-Math.max(game.startAt,game.lastSnap,game.waveAt,game.lastTouch??-Infinity)
}
export function giftPose(game,t,reduced){
  if(reduced || game.exhausted) return 'closed'
  if(Number.isFinite(game.claimAt)) return t>=game.liftAt && t<game.arrival ? 'receiving':'closed'
  const idle=giftIdle(game,t)
  if(!game.delivered || idle<6000 || game.finishing || game.preview(t)?.id!=null) return 'closed'
  return (idle-6000)%9600<1900 ? 'peek':'closed'
}

export function makeLookout(stage,art,game){
  const peek=document.createElement('span')
  peek.id='lookout'
  peek.hidden=true
  peek.setAttribute('aria-hidden','true')
  const portrait=document.createElement('canvas')
  portrait.width=portrait.height=180
  peek.append(portrait)
  stage.querySelector('#chest').prepend(peek)
  let last=-1,previous=-Infinity
  return (t,reduced)=>{
    const pose=giftPose(game,t,reduced)
    if(pose==='closed'){if(!peek.hidden)peek.hidden=true;return}
    if(portrait.hidden!==(pose==='receiving'))portrait.hidden=pose==='receiving'
    if(peek.hidden)peek.hidden=false
    if(portrait.hidden)return
    const idle=giftIdle(game,t)
    const cycle=(idle-6000)%9600
    const ids=[...game.found].slice(0,game.delivered)
    const id=ids[Math.floor((idle-6000)/9600)%ids.length]??ids[0]
    if(last!==id || t-previous>65){
      const g=portrait.getContext('2d')
      g.setTransform(1,0,0,1,90,90)
      g.clearRect(-90,-90,180,180)
      g.scale(1.35,1.35)
      drawToy(g,chapterArt(art,game.book)[id],id,cycle,false)
      previous=t;last=id
    }
  }
}

export function morningRoom(stage,game,art,sound,select){
  const room=document.createElement('section')
  room.id='morning'
  room.setAttribute('role','dialog')
  room.setAttribute('aria-label',tr('Góc tuổi thơ'))
  room.innerHTML='<div class="sunrise"><i></i></div><div class="windowFrame"></div><div class="ledge"></div><div class="morningCard"><h1></h1><p></p></div>'
  const card=room.lastElementChild
  card.firstElementChild.textContent=tr('Chào buổi sáng!')
  card.querySelector('p').textContent=tr('Giấc mơ đã qua. Đồ chơi vẫn ở đây.')
  const shelf=room.querySelector('.ledge')
  const drapes=document.createElement('div')
  drapes.className='drapes'
  room.insertBefore(drapes,shelf)
  const ids=[...game.found]
  ids.forEach((id,k)=>{
    const c=document.createElement('canvas')
    c.width=c.height=240
    c.style.setProperty('--delay',(.64+k*.105)+'s')
    const g=c.getContext('2d')
    g.translate(120,120);g.scale(2,2)
    drawToy(g,art[id],id,-1,true)
    shelf.append(c)
  })
  for(const [key,label] of [['relax','Bóp tùy thích'],['mystery','Kiện bí ẩn'],['','Chơi lại từ đầu']]){
    const btn=document.createElement('button')
    btn.dataset.mode=key
    btn.textContent=tr(label)
    btn.onclick=()=>{room.remove();select(key)}
    card.append(btn)
  }
  stage.append(room)
  sound.play('postcard')
  const focus=()=>card.querySelector('button').focus({preventScroll:true})
  if(matchMedia('(prefers-reduced-motion: reduce)').matches)focus()
  else card.addEventListener('animationend',focus,{once:true})
  return room
}

