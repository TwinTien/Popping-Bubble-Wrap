// Chapter toys share 100-unit local coordinates with the original stickers.
// Paint only the selected set. Keep its stills while the player browses the shelf.
const toyPages=new Map()
export function chapterArt(original,book){
  if(!book)return original
  if(!toyPages.has(book)){
    const page=Array.from({length:7},(_,id)=>{
      const image=document.createElement('canvas')
      image.width=image.height=256
      image.book=book
      const g=image.getContext('2d')
      g.translate(128,128)
      g.scale(2.56,2.56)
      paintMini(g,book,id)
      return image
    })
    toyPages.set(book,page)
    if(toyPages.size>2)toyPages.delete(toyPages.keys().next().value)
  }
  return toyPages.get(book)
}

export function paintMini(g,book,id,ms=-1,hold=0,dizzy=false){
  const t=Math.max(0,ms)/1150, wave=Math.sin(Math.PI*t), bounce=Math.abs(Math.sin(t*Math.PI*4))
  const ink='#66301e',dark='#30253b',pink='#ff8992',red='#f34444',gold='#ffbd29',blue='#429cf6',mint='#4cdac5',cream='#fff1ce'
  const shade=(color,y,h)=>{
    if(color===ink||color===dark||color==='#fff')return color
    const grad=g.createLinearGradient(0,y,0,y+h)
    grad.addColorStop(0,'#fff4cb')
    grad.addColorStop(.22,color)
    grad.addColorStop(.72,color)
    grad.addColorStop(1,'#b6633a')
    return grad
  }
  function fill(c,y,h,w=2.25){
    g.fillStyle=shade(c,y,h);g.fill()
    if(w){g.lineWidth=w;g.strokeStyle=ink;g.stroke()}
  }
  function oval(x,y,a,b,c,w){
    g.beginPath();g.ellipse(x,y,a,b,0,0,2*Math.PI);fill(c,y-b,2*b,w)
  }
  function box(x,y,w,h,r,c,n){
    g.beginPath();g.roundRect(x,y,w,h,r);fill(c,y,h,n)
  }
  function path(d,c,w=2.4){
    const p=new Path2D(d)
    if(c){g.fillStyle=c;g.fill(p)}
    g.strokeStyle=ink;g.lineWidth=w;g.stroke(p)
  }
  const eye=(x,y,r=4)=>{
    oval(x,y,r,1.25*r,dark,0);oval(x-1,y-1.7,1.35,1.6,'#fff',0)
  }
  const smile=(x,y)=>{g.save();g.translate(x,y);path('M-5 0Q0 7 5 0');g.restore()}
  const gloss=(x,y)=>oval(x,y,4,2,'#fff',0)
  const tire=x=>{oval(x,22,10,10,dark);oval(x,22,5,5,cream,1)}
  g.save()
  g.lineJoin=g.lineCap='round'
  if(book===1){
    const c=[gold,pink,'#eda857','#ff9844','#66cffa','#89d74e',cream][id]
    const f=hold-.16*wave*Math.sin(6*Math.PI*t)
    g.translate(0,-4*bounce)
    g.rotate(dizzy?.21*Math.sin(t*22):wave*.09*Math.sin(t*9))
    if(id===4){
      path('M-25 7Q-38 -10 -17 -21L-24 -35Q-10 -35 -3 -26Q25 -28 31 -9Q34 8 25 19L42 17L35 25L39 34Q26 35 15 24Q-5 3 -25 14Q-48 18 -44 9Z',c)
      oval(-9,-8,6,7,'#fff');eye(-11,-8);smile(-25,9)
      path('M2 3Q18 18 5 22L-5 9',blue);gloss(7,-19)
    }else if(id===0){
      for(const s of [-1,1])oval(11*s,37,10,5,red)
      box(-10,-19-9*f,20,45,10,gold)
      oval(0,21+6*f,21+7*f,17-6*f,gold)
      oval(-11,20+5*f,9,7,'#ff9317',1.6)
      g.translate(0,-9*f)
      for(const s of [-1,0,1])oval(s*7,-31+3*Math.abs(s),5,6,red,1.6)
      oval(0,-14,21,16,gold)
      for(const s of [-1,1]){
        oval(10*s,-17,8,9,'#fff',1.6)
        if(dizzy) {g.save();g.translate(10*s,-17);g.rotate(t*20);path('M0 0C-6 0 0 -6 3 -2Q7 4 -2 5');g.restore()}
        else eye(9*s,-17)
      }
      oval(0,-5,10,7+wave*6,red)
      oval(0,-5,6,3+wave*6,dark,0)
      box(-12,3,24,6,3,red,1.4)
    }else{
      g.translate(0,4*f);g.scale(1+.09*f,1-.22*f)
      oval(0,23,23,16,c)
      for(const s of [-1,1])oval(16*s,32,10,7,cream)
      if(id===5)path('M-31 3L-40 -10L-26 -14L-29 -29L-12 -25L-3 -40L6 -26L26 -29L25 -13',red)
      for(const s of [-1,1]){
        if(id===6){oval(15*s,-27,9,18,c);oval(15*s,-27,4,13,pink,0)}
        else if(id===2)oval(31*s,-6,10,22,'#955338')
        else if(id!==5){g.save();g.scale(s,1);path('M9 -23Q33 -47 32 -6Z',c);g.restore()}
      }
      oval(0,-3,31,25,c)
      if(id===2)oval(-14,-6,11,12,'#945332',0)
      if(id===3)for(const s of [-1,1,0])path('M'+(s*8)+' -26l0 8')
      for(const s of [-1,1]){eye(s*14,-6);oval(s*21,3,5,3,pink,0)}
      if(id===1){oval(0,7,13,9,'#fa6076');for(const s of [-1,1])oval(s*5,7,2,3,ink,0)}
      else if(id===5){oval(2,9,21,10,'#d1ee78');smile(3,11);for(const s of [-1,1])oval(2+s*7,5,1.6,2,ink,0)}
      else{oval(0,3,5,3,id===6?pink:dark,0);smile(0,9)}
      gloss(-14,-17)
    }
  }else if(book===2){
    const f=hold||wave*bounce
    g.rotate(.11*Math.sin(t*14)*wave)
    if(id===0){
      box(-30,-10,60,41,7,red);box(-31,23,62,9,4,blue)
      path('M-28 -5L-18 21L-6 -5L6 21L18 -5L28 21',null,3)
      oval(0,-9,31,10,cream)
      for(const s of [-1,1]){g.save();g.scale(s,1);g.translate(10,-23+12*f);path('M0 0L28 -15',null,5);oval(0,0,6,6,gold);g.restore()}
    }else if(id===1){
      box(22,-6,16,6,3,gold)
      g.save();g.translate(38,-3);g.scale(1,.25+.75*Math.abs(Math.cos((hold+t)*14)));box(-5,-14,10,28,4,gold);g.restore()
      for(const s of [-1,1]){oval(s*15,31,14,7,blue)}
      oval(0,2,29,21,dark)
      for(const s of [-1,1]){
        g.save();g.scale(1,s);g.translate(0,4+Math.abs(Math.sin(t*6*Math.PI))*10*wave)
        box(-31,5,62,13,6,red)
        for(let j=0;j<6;j++)box(-27+j*9,-4,9,14,3,'#fff',1.4)
        g.restore()
      }
      for(const s of [-1,1]){oval(12*s,-25,11,11,cream);eye(11*s,-24)}
    }else if(id===2){
      g.rotate(-.44);box(-41,-6,29,12,6,mint);path('M-23 -7L32 -26V26L-23 7Z',gold);oval(31,0,8,26,red);oval(31,0,4,17,ink);box(-13,-13,10,26,4,blue)
    }else if(id===3){
      box(-26,9,52,31,5,red);box(-5,10,10,30,2,gold,0)
      g.translate(0,13*hold-5*wave);path('M-8 8L8 5L-8 0L8 -3',null,4)
      for(const s of [-1,1])oval(22*s,-13,10,10,red)
      oval(0,-13,20,18,cream);path('M-14 -27L0 -42L15 -27Z',blue);oval(0,-41,5,5,gold)
      eye(-8,-16,3);eye(8,-16,3);oval(0,-11,6,5,red);smile(0,-6)
    }else if(id===4){
      box(-6,-40,12,30,5,red);oval(10*Math.sin(t*20),25,8,10,gold)
      path('M-30 21Q-20 13 -20 -6C-20 -34 20 -34 20 -6Q20 13 30 21Z',gold);box(-32,17,64,9,4,'#ff9830');gloss(-11,-8)
    }else if(id===5){
      for(const s of [-1,1]){g.save();g.scale(s,1);g.translate(19-9*f,0);g.rotate(.3);oval(8,0,13,12,red);oval(0,0,8,35,gold);oval(6,0,8,16,'#ff982f');g.restore()}
    }else{
      g.rotate(.42);box(-6,-6,12,49,6,mint);box(-26,-27,52,32,6,red)
      for(const s of [-1,1])for(let k=0;k<3;k++)box(s*(20+k*7)-4,-29+k,9,36-2*k,4,gold)
      smile(0,-7);eye(-8,-15,3);eye(8,-15,3)
    }
  }else if(book===3){
    const c=[red,mint,blue,gold,blue,red,gold][id]
    g.translate(-7*hold+6*wave*Math.sin(t*6),-3*bounce)
    if(id<4){
      if(id===0){box(-33,-16,39,29,4,red);box(-35,-26,54,7,2,cream);for(let j=-29;j<16;j+=9)path('M'+j+' -26v7')}
      if(id===1){box(-31,-29,30,40,3,mint);box(-35,-33,39,8,4,red);box(14,-28,11,22,3,ink);oval(19,-28,10,5,gold)}
      if(id>1){path('M-32 6L-20 -17Q-18 -22 -11 -22H9Q15 -22 26 3Z',c);box(-16,-17,25,18,4,'#c5f4ff')}
      else box(id===1?-25:6,-19,23,29,4,'#b7edf7')
      box(-38,-3,76,25,8,c)
      if(id===2||id===0)box(2,-29,14,10,4,t<.01||bounce<.5?red:blue)
      box(-34,4,64,7,2,cream,0);oval(32,7,5,5,gold)
      tire(-22);tire(22)
      if(id===0)oval(-15,3,10,10,blue)
      if(id===2)oval(0,6,9,9,gold)
      if(id===3)path('M-2 0L-8 9H-1L-3 16L8 5H2L5 0Z',red,1)
    }else if(id===5){
      box(-13,-34,14,20,3,red);box(-22,-22,43,27,6,cream)
      for(let j=-13;j<=13;j+=13)oval(j,-12,4,5,blue)
      path('M-39 -1H41L24 27H-22Z',red);box(-27,6,53,7,3,cream,0);oval(-2,13,10,10,cream);oval(-2,13,5,5,blue)
      path('M-38 28Q-28 39 -17 28Q-5 39 5 28Q17 39 28 28',null,3)
    }else{
      g.rotate(id===4?-.25:0)
      if(id===4)path('M-7 -7L-24 -33L-10 -36L13 -9Z',gold)
      else{box(-3,-27,8,20,3,ink);g.save();g.scale(.55+.45*Math.cos(20*t)**2,1);box(-32,-29,68,6,3,red);g.restore();path('M-11 10H30M-5 10V24M20 10V24M-18 24H34',null,4)}
      path('M-8 -7L-40 -22L-36 5L6 10Z',red)
      oval(10,0,27,16,c);oval(22,-4,11,9,'#b5f6ff');gloss(19,-7)
      if(id===4){path('M-7 3L-19 31H-4L15 4Z',gold);eye(3,-4,2)}
      else oval(-35,-13,8,8,mint)
    }
  }else{
    const c=[pink,blue,mint,pink,gold,'#ab88f3',mint][id]
    g.translate(0,-3*bounce)
    if(id===0){
      box(-17,-41,6,15,3,ink);box(-24,-34,48,74,12,c)
      box(-17,-23,34,25,4,'#9bebc2');eye(-7,-12,2);eye(7,-12,2);smile(0,-9)
      for(let j=0;j<9;j++)box(-15+j%3*11,9+Math.floor(j/3)*8,8,6,3,j===Math.floor(t*9)&&ms>=0?red:cream,1)
    }else if(id===1){
      box(-24,-29,18,10,3,red);box(-37,-21,74,49,9,c);box(12,-17,17,9,3,cream)
      oval(-5,4,21,21,cream);oval(-5,4,16,16,dark);oval(-5,5,11,11,blue);gloss(-9,-1)
      if(ms>=0&&ms<155)oval(21,-12,12,12,'#fff',0)
    }else if(id===2){
      path('M0 -35V-24',null,4);oval(0,-36,5,5,red)
      for(const s of [-1,1]){
        box(s*11-7,22,14,14,4,blue)
        box(23*s-6,1-12*bounce,12,23,5,gold)
      }
      box(-18,-4,36,30,7,c);box(-26,-30,52,33,10,c);box(-21,-24,42,20,6,dark)
      for(const s of [-1,1])oval(s*9,-15,4,5,'#fff',0)
      oval(0,12,7,7,bounce>.5?gold:red)
    }else if(id===3){
      g.rotate(.45);box(-9,-8,18,49,8,pink);oval(0,-16,21,21,'#aeabff')
      for(let j=-1;j<=1;j++){path('M-15 '+(-16+j*8)+'h30',null,1);path('M'+(j*8)+' -31v30',null,1)}
      box(-22,-16,44,6,3,gold);box(-4,9,8,11,3,mint)
    }else if(id===4){
      box(-41,-22,82,46,7,c);for(let j=0;j<7;j++)box(-35+j*10,-5,10,24,2,ms>=0&&j===Math.floor(t*7)?mint:cream,1.5)
      for(const j of [1,2,4,5,6])box(-38+j*10,-5,6,13,2,dark,0)
      for(let j=0;j<4;j++)oval(-28+j*12,-14,3,3,[red,blue,mint,pink][j])
    }else if(id===5){
      box(-33,-33,66,66,16,c);oval(0,-6,24,24,'#94eaff')
      g.save();g.translate(0,-6);g.rotate(12*t);gloss(4,-14);oval(0,0,7,7,cream);g.restore()
      for(const j of [-1,0,1])box(j*12-4,21,9,6,3,j?cream:red,1)
    }else{
      g.rotate(.24*Math.sin(23*t));path('M-29 1L0 38L30 1Z',blue)
      box(-7,-39,14,27,6,red);oval(0,-4,37,20,c);oval(0,-10,25,13,gold)
      for(let j=-1;j<=1;j++)oval(j*19,6,5,5,[red,'#fff',pink][j+1])
    }
  }
  g.restore()
}

// A held squeeze winds up or compresses the toy. One animation per button.
export function playMini(button,book,id,sound,describe,reduced){
  const icon=button.querySelector('canvas')
  const g=icon.getContext('2d')
  const teeth=book===2&&id===1,hen=book===1&&id===0
  const hint=book===1?'Giữ rồi thả để nghe tiếng kêu':teeth?'Giữ để lên cót, thả cho răng nhảy':book===3?'Kéo lùi rồi thả để chạy':'Chạm để chơi, giữ để nghe lâu hơn'
  let pointer=null,loop,start,last=-Infinity,repeats=0,x,pull=0
  function draw(ms=-1,f=0,dizzy=false){
    g.setTransform(2.4,0,0,2.4,140,140)
    g.clearRect(-60,-60,120,120)
    paintMini(g,book,id,ms,f,dizzy)
  }
  const cancel=()=>{
    cancelAnimationFrame(loop)
    pointer=null
    icon.style.translate=''
    button.style.zIndex=''
    draw()
  }
  const stopped=()=>document.hidden||!button.isConnected||button.closest('[hidden],.arranging')
  function hold(now){
    if(stopped())return cancel()
    const f=Math.min(1,Math.max(pull,(now-start)/780))
    if(!reduced){
      draw(-1,f)
      if(book===3)icon.style.translate=(-f*13)+'% 0'
    }
    if(f<1)loop=requestAnimationFrame(hold)
  }
  function release(){
    if(stopped())return cancel()
    const now=performance.now()
    const strength=Math.min(1,Math.max(pull,(now-start)/780))
    repeats=now-last<450?repeats+1:1
    last=now
    cancel()
    describe(hint)
    sound.unlock()
    sound.play('listen',book*7+id,.28+.72*strength)
    if(reduced)return
    const duration=300+strength*(teeth?1250:800)
    const animate=time=>{
      if(stopped())return cancel()
      const t=Math.max(0,(time-now)/duration)
      if(t>=1)return cancel()
      if(teeth||book===3){
        const hop=teeth?Math.abs(Math.sin(t*6*Math.PI)):Math.sin(t*Math.PI)
        const direction=button.classList.contains('lastSlot')?1:button.style.order%3===2?-1:1
        button.style.zIndex='1'
        icon.style.translate=(direction*strength*62*Math.sin(Math.PI*t))+'% '+(-hop*strength*25)+'%'
      }
      draw(t*1150,0,hen&&repeats>=3)
      loop=requestAnimationFrame(animate)
    }
    loop=requestAnimationFrame(animate)
  }
  button.onpointerdown=e=>{
    if(e.button!==0||pointer!==null||stopped())return
    cancel()
    pointer=e.pointerId
    button.setPointerCapture(pointer)
    sound.unlock()
    start=performance.now()
    x=e.clientX;pull=0
    describe(hint)
    loop=requestAnimationFrame(hold)
  }
  button.onpointermove=e=>{
    if(e.pointerId===pointer&&book===3)pull=Math.max(pull,Math.min(1,Math.abs(e.clientX-x)/52))
  }
  button.onpointerup=e=>{if(e.pointerId===pointer)release()}
  button.onlostpointercapture=button.onpointercancel=e=>{if(e.pointerId===pointer)cancel()}
  button.onclick=e=>{if(!e.detail&&pointer===null){start=performance.now()-600;pull=0;release()}}
}
