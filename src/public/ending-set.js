// Cache the city and study in world space so the shelves move with the actors.
// Each plate is a generator, so prepare() can spread its painting over the opening frames.
export function endingSet(skyline,room,desk){
  let g, seed=1, town, office, job
  function random(){
    seed=(Math.imul(seed,1664525)+1013904223)>>>0
    return seed/4294967296
  }
  // One plate is painted at a time because g and seed are shared.
  function* surface(x,y,w,h,q,paint){
    const canvas=document.createElement('canvas')
    canvas.width=Math.ceil(w*q)
    canvas.height=Math.ceil(h*q)
    g=canvas.getContext('2d')
    g.scale(canvas.width/w,canvas.height/h)
    g.translate(-x,-y)
    seed=301
    yield* paint()
    g=null
    return ctx=>ctx.drawImage(canvas,x,y,w,h)
  }
  function finish(){
    while(job) step()
  }
  function step(){
    const {value,done}=job.steps.next()
    if(!done) return
    job.keep(value)
    job=null
  }
  function startCity(){
    job={steps:surface(-760,-300,2180,1420,1,cityPlate),keep:plate=>{town=plate}}
  }
  function startStudy(){
    job={steps:surface(-1900,-480,4741,2170,.63,studyPlate),keep:plate=>{office=plate}}
  }
  // Paint for at most ms. Returns true once both plates are ready.
  function prepare(ms){
    const end=performance.now()+ms
    while(performance.now()<end){
      if(!job){
        if(!town) startCity()
        else if(!office) startStudy()
        else return true
      }
      step()
    }
    return false
  }
  function ramp(gradient,colors){
    colors.forEach((color,i)=>gradient.addColorStop(i/(colors.length-1),color))
    return gradient
  }
  const across=(x,w,...colors)=>ramp(g.createLinearGradient(x,0,x+w,0),colors)
  const down=(y,h,...colors)=>ramp(g.createLinearGradient(0,y,0,y+h),colors)
  function fill(x,y,w,h,color,r=0){
    g.fillStyle=color
    if(!r) return g.fillRect(x,y,w,h)
    g.beginPath()
    g.roundRect(x,y,w,h,r)
    g.fill()
  }
  function path(d,color,line,width=1){
    const p=new Path2D(d)
    g.fillStyle=color
    g.fill(p)
    if(line){
      g.strokeStyle=line
      g.lineWidth=width
      g.stroke(p)
    }
  }
  function glow(x,y,r,c){
    fill(x-r,y-r,2*r,2*r,ramp(g.createRadialGradient(x,y,0,x,y,r),[c,c.slice(0,7)+'00']))
  }
  function* cityPlate(){
    // The source painting includes the old desk, window and the father's
    // head. Keep the highway and roofs, then continue the streets beyond them.
    g.save()
    g.clip(new Path2D('M145 60H858V562L748 567L615 571L553 654L505 685L244 707L170 618L145 592Z'))
    g.drawImage(skyline,0,0,941,1672)
    g.restore()
    g.globalCompositeOperation='destination-in'
    fill(130,40,760,706,down(60,180,'#0000','#000'))
    fill(130,40,760,706,across(144,36,'#0000','#000'))
    fill(130,40,760,706,across(810,48,'#000','#0000'))
    g.globalCompositeOperation='destination-over'
    fill(-900,-450,2800,1800,down(0,485,'#010710','#030f1e','#061422','#020911'))
    g.globalCompositeOperation='source-over'
    for(let i=0;i<360;i++){
      const x=random()*2400-750,y=random()*510-200
      if(x<145||x>858) fill(x,y,1,1,'#c4dbf37f')
    }
    for(const side of [-1,1]){
      g.save()
      g.translate(side<0?145:858,0)
      g.scale(side,1)
      for(let row=0;row<4;row++){
        let x=-8
        while(x<1010){
          const w=13+random()*27+row*11
          const y=369+row*73-random()*(53+row*19)
          fill(x,y,w,440,across(x,w,'#0a1c2b','#050f1b','#030913'))
          fill(x+w*.7,y+2,w*.3,434,'#020710a8')
          fill(x+5,y-5,w*.38,6,'#06121d')
          if(random()<.23){
            fill(x+w/2,y-21,1,22,'#0c1725')
            glow(x+w/2,y-21,8,'#ff623574')
            fill(x+w/2,y-22,1.8,2,'#ffac78')
          }
          const step=6+row*3
          for(let a=x+4;a<x+w-4;a+=step)
            for(let b=y+6;b<y+210;b+=step*1.35){
              const light=random()
              fill(a,b,step*.43,step*.63,light<.8?'#122130':light<.9?'#273744':light<.98?'#816241':'#ffbd60')
            }
          x+=w-1
          yield
        }
      }
      g.restore()
    }
    // Nearest roofs flank the viaduct.
    for(const [x,y,w] of [[-224,573,373],[556,573,132],[680,565,460]]){
      for(let i=x;i<x+w;i+=54){
        const top=y-30*random()
        fill(i,top,57,315,across(i,57,'#091725','#020b15','#040b12'))
        for(let j=0;j<16;j++) for(let k=0;k<3;k++){
          fill(i+6+k*13,top+9+j*19,7,11,random()<.86?'#102030':'#725036')
        }
        yield
      }
    }
    fill(-900,545,2800,335,down(545,260,'#02081000','#02081028','#020810'))
  }
  function city(ctx){
    if(!town){
      finish()
      if(!town) startCity()
      finish()
    }
    ctx.fillStyle='#020810'
    ctx.fillRect(-10000,-10000,20000,20000)
    town(ctx)
  }
  // Lit edges on the leaves catch the light from the shelf and desk lamp.
  function leaves(x,y,size,count,angle=0){
    g.save()
    g.translate(x,y)
    g.rotate(angle)
    g.scale(size,size)
    for(let i=0;i<count;i++){
      const tilt=(random()-.5)*2.9
      const length=.55+random()*.63
      g.save()
      g.rotate(tilt)
      g.scale(length,length)
      const light=tilt>0?'#b8b83c':'#7e912e'
      path('M0 0 Q-55 -72 8 -138 Q51 -59 0 0Z',
        across(-26,54,'#091610','#263d08',light,'#12300d'),'#171905',2)
      path('M0 0 Q-12 -78 8 -138 Q-5 -73 0 0','#efe07356')
      path('M8 -138 Q33 -105 26 -59 Q28 -105 8 -138','#ffdb5fbb')
      g.restore()
    }
    g.restore()
  }
  function planter(x,y,s){
    g.save()
    g.translate(x,y)
    g.scale(s,s)
    glow(0,0,80,'#1d0805ad')
    leaves(0,-60,.69,12)
    path('M-48 -76H48Q55 -20 33 0H-32Q-55 -25 -48 -76',
      across(-49,99,'#44251e','#f2c695','#ae815f','#452626'),'#31170f',2)
    fill(-48,-76,96,5,'#fdd9a3',2)
    g.restore()
  }
  function books(x,y,width,height){
    const covers=['#a45736','#435c66','#293946','#6e372a','#c99553','#425750','#86563f']
    let a=x
    while(a<x+width-23){
      const w=17+random()*19,h=(.61+random()*.39)*height
      const ink=covers[Math.floor(random()*covers.length)]
      fill(a-2,y-h-3,w+4,h+6,'#190e0c',3)
      fill(a,y-h,w,h,across(a,w,'#291312',ink,ink,'#301818'),3)
      for(const v of [11,15,h-14]) fill(a+2,y-v,w-4,1.7,'#ffc97987')
      fill(a+5,y-h+24,w-10,h*.18,'#180e1044',2)
      a+=w+1
    }
  }
  function* studyPlate(){
    // The runner and shelf trim are strips of the same walnut as the center.
    const width=1900
    fill(-width,-520,941+2*width,2700,down(-420,2500,'#111122','#63321e','#23100c','#151019'))
    for(const left of [true,false]){
      const x=left?-width:941
      // A second pane behind each plant.
      fill(x,-380,width,835,down(-200,655,'#060e1c','#0a1d38','#324460'))
      for(let i=0;i<38;i++){
        const a=x+random()*width, top=253+random()*121
        fill(a,top,65,212,'#101d32')
        for(let k=0;k<12;k++)fill(a+random()*51,top+random()*150,6,9,random()>.7?'#ffb05b':'#354357')
      }
      for(let j=0;j<6;j++){
        const a=left?-342-j*343:941+343*j
        const w=342
        // Recessed side bays, with a continuous sill and two reading shelves.
        g.drawImage(room,220,0,306,34,a,-1,w+1,36)
        g.drawImage(room,310,441,280,520,a,441,w+1,520)
        fill(a,500,w,452,across(a,w,'#120608c7','#25100f55','#180a08c9'))
        const base=left?a+26:a+32
        if(left===(j%2===0)){
          books(base,694,238,149)
          if(j===0) planter(a+178,913,.91)
          else books(a+95,914,166,115)
        }else{
          if(j===0) planter(a+203,694,.92)
          else books(a+93,694,218,113)
          books(base+12,914,268,137)
        }
        const post=left?a:a+w-28
        fill(post,-500,33,1950,across(post,33,'#130c0c','#774327','#2d170f','#120b0c'))
        fill(post+5,20,2,970,'#ffb14f3a')
        g.drawImage(desk,495,5,110,94,a,960,w+1,477)
        fill(a,960,w+1,437,down(960,437,'#0f0608ad','#2e171800','#0b081199'))
        if(left || j>0) books(a+50,1361,241,200)
        yield
      }
      g.drawImage(desk,855,629,154,122,x,1514,width,580)
      // Follow the lit desktop back to the rear edge behind the mug.
      fill(x,1362,width,132,down(1362,132,'#301a11','#82401f','#c7793b','#83421b','#582a10'))
      fill(x,1493,width,31,down(1493,31,'#a56230','#411f10','#2c170e','#1a0e09'))
      fill(x,1524,width,68,down(1524,68,'#10080bd4','#130e1400'))
      for(let i=0;i<170;i++) fill(x+random()*width,1362+random()*129,60+random()*180,random()*2,'#44170549')
      glow(left?-248:966,1417,82,'#ff9c292a')
      if(!left){
        // Match the desktop's grain and beveled edge just beyond the flowerpot.
        fill(941,1449,271,44,across(941,222,'#55270e68','#592c1000'))
        fill(941,1494,width,29,down(1494,29,'#522306','#401d0c','#2b130b'))
        fill(941,1492,width,2,'#ab692c')
      }
      fill(x,-500,width,2550,across(x,width,...(left?['#0f0c18f5','#13101ca5','#25141418']:['#25141418','#13101ca5','#0f0c18f5'])))
    }
    yield
    // Continue the cut edges of the chair, potted plants and vine.
    path('M4 1253 Q-38 1281 -22 1361 L6 1499Z',across(-31,36,'#171017','#3f2f29','#191518'),'#160e10',4)
    path('M4 1258 Q-29 1281 -25 1336 Q-21 1278 4 1268','#f0b566')
    // Finish individual props around the central plate, following their silhouettes.
    function prop(edge,d,source=room,tilt=0){
      g.save()
      g.translate(edge,0)
      g.transform(-1,tilt,0,1,0,0)
      g.translate(-edge,0)
      g.clip(new Path2D(d))
      if(source===desk) g.drawImage(desk,0,0,1024,767,0,960,941,712)
      else g.drawImage(source,0,0)
      g.restore()
    }
    prop(0,'M-1 90 Q54 89 66 140 L99 144 L111 188 L84 170 L68 199 L93 252 L80 288 L46 330 L60 354 L31 435 L39 467 L19 555 L-1 544Z',room,.33)
    prop(941,'M942 160 Q909 160 908 198 L914 219 L884 246 L862 281 L875 279 L873 330 L900 311 L901 352 L930 380 Q889 382 906 459 L942 463Z')
    prop(941,'M943 1272 L919 1274 L905 1300 L880 1307 L870 1333 L888 1326 L896 1342 L886 1345 L891 1407 Q891 1452 921 1449 L943 1450Z',desk)
    prop(0,'M-1 1480 Q38 1486 48 1520 Q103 1506 120 1577 Q199 1569 210 1672 H-1Z',desk,.28)
    yield
    leaves(-246,1774,1.68,12,-.38)
    books(1079,1410,162,168)
    g.drawImage(room,280,548,348,136,-10,-480,962,482)
    fill(-10,-480,962,482,down(-480,482,'#0e0a13f0','#160a0aa6','#0c080be6'))
    for(const x of [-6,65,862,930]) fill(x,-480,16,481,across(x,16,'#0d0909','#623723','#211114'))
    for(const x of [260,680]){
      glow(x,-140,172,'#ff93274d')
      fill(x-46,-162,92,12,'#321a10',5)
      fill(x-37,-158,74,6,'#ffcf78',3)
    }
    fill(-1230,1670,3350,440,down(1670,250,'#14101a00','#130e16','#090912'))
  }
  function study(ctx){
    if(!office){
      finish()
      if(!office) startStudy()
      finish()
    }
    ctx.fillStyle='#170f19'
    ctx.fillRect(-10000,-10000,20000,20000)
    office(ctx)
  }
  return {city,study,prepare,release(){town=office=job=null}}
}
