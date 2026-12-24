import { filmArea } from './cascade.js'

// The sheet and the magnifier share one painted cell, including its pressure pose.
const skins=[
  ['#bbdcd8','#467892','#e8ffff','#9de3ed','#61b4d6','#a6ccce'],
  ['#acdbcb','#337c79','#edfff6','#89eaca','#47b5ac','#8cc8b8'],
  ['#f6da95','#ac6727','#fffbd9','#ffdc78','#ef9e3e','#deb473'],
  ['#cbd5ee','#64649e','#f8f6ff','#c5c8ff','#898dda','#b6b6d7']
]
function dot(ctx,x,y,rx,ry,fill,angle=0){
  ctx.beginPath()
  ctx.ellipse(x,y,rx,ry,angle,0,Math.PI*2)
  ctx.fillStyle=fill
  ctx.fill()
}
function arcLine(ctx,r,start,end,color,width){
  ctx.beginPath()
  ctx.arc(0,0,r,start,end)
  ctx.strokeStyle=color
  ctx.lineWidth=width
  ctx.stroke()
}
export function drawPocket(ctx,c,material,flat=false,pose=null,charge=0,bounce=0){
  const [base,ink,light,mid,low,spent]=skins[material]
  const d=Math.min(1,pose?.depth||0)
  ctx.save()
  ctx.translate(c.x,c.y)
  ctx.lineCap='round'
  if(!charge) dot(ctx,0,0,75,75,base)
  const growth=1+charge*.024+bounce*.045
  ctx.scale(growth,growth)
  dot(ctx,0,3,71,71,ink+'80')
  dot(ctx,0,0,71,71,charge>=3 ? "#bf641c" : ink)
  if(flat){
    const hollow=ctx.createLinearGradient(0,-69,0,69)
    hollow.addColorStop(0,ink)
    hollow.addColorStop(.22,spent)
    hollow.addColorStop(1,base)
    dot(ctx,0,0,69,69,hollow)
    arcLine(ctx,65,.48,2.45,light+'ce',5)
    arcLine(ctx,61,3.65,5.12,ink+'66',4)
    arcLine(ctx,56,1.96,2.74,'#ffffff99',3)
  }else{
    const color=ctx.createLinearGradient(0,-67,0,67)
    color.addColorStop(0,light)
    color.addColorStop(.52,mid)
    color.addColorStop(.92,low)
    color.addColorStop(1,mid)
    dot(ctx,0,0,66,66,color)
    if(charge){
      const warm=ctx.createRadialGradient(-18,-24,0,0,0,67)
      warm.addColorStop(0,'#fff8ad')
      warm.addColorStop(.55,charge===5?'#ff4832':charge===4?'#ff9022':'#ffbe35')
      warm.addColorStop(.95,charge===5?'#c22917':charge===4?'#e5560e':'#ff8416')
      warm.addColorStop(1,'#ffe086')
      ctx.globalAlpha=[0,.14,.43,1,1,1][charge]
      dot(ctx,0,0,67,67,warm)
      ctx.globalAlpha=1
    }
    arcLine(ctx,62,.24,2.2,light+'a8',5)
    arcLine(ctx,52,.56,1.04,light+'b5',6)
    if(pose?.strain>0){
      ctx.save()
      ctx.beginPath()
      ctx.arc(0,0,64,0,Math.PI*2)
      ctx.clip()
      ctx.translate(66*pose.x,66*pose.y)
      const radius=66*.6/Math.sqrt(pose.width)
      for(let i=0;i<11;i++){
        const a=i*2.4+c.i
        const start=radius/Math.hypot(Math.cos(a),pose.aspect*Math.sin(a))
        const end=start+(14+7*Math.sin(5*i))*pose.strain
        ctx.save()
        ctx.rotate(a)
        ctx.globalAlpha=.52*pose.strain
        for(const side of [-1,1]){
          ctx.fillStyle=side>0?light:ink
          ctx.beginPath()
          ctx.moveTo(start,0)
          ctx.quadraticCurveTo(start+7,side*4,end,1)
          ctx.fill()
        }
        ctx.restore()
      }
      ctx.restore()
    }
    if(charge>=4){
      for(let i=0;i<charge-3;i++) arcLine(ctx,56-i*8,1.83,2.54,'#fff4ac',4)
    }
    ctx.globalAlpha=1-.65*d
    dot(ctx,-29-9*d,-34+7*d,21-10*d,10,'#fffefa',-.71)
    dot(ctx,-47,-7,5.5,7.5,'#fffefa',.28)
    dot(ctx,-5+13*d,-48,5+8*d,4+2*d,'#fffefa',-.15)
  }
  ctx.restore()
}

// The collapsed crown reflects narrow strips near the pinch and a broader
// crescent along the lower wall. Keep the circular weld fixed during rubbing.
const folds=[
  [6,-5,30,-34,49,-30,19], [1,-2,18,-9,56,-15,5],
  [-9,1,-38,7,-57,-17,8], [-2,3,-12,31,-12,56,4],
  [1,4,6,32,19,57,4], [0,-8,-4,-26,3,-46,7]
]
export function drawSlackFilm(ctx,index,collapse,offsetX=0,offsetY=0,flex=0){
  ctx.save()
  ctx.beginPath()
  ctx.arc(0,0,65,0,Math.PI*2)
  ctx.clip()
  const seed=Math.sin(index*4.31)
  const x=offsetX+seed*6,y=offsetY+6
  const depth=.36+.64*collapse
  const shade=ctx.createRadialGradient(x,y,1,x,y,65)
  shade.addColorStop(0,'#19395665')
  shade.addColorStop(.67,'#34557028')
  shade.addColorStop(1,'#defbff00')
  ctx.globalAlpha=depth
  dot(ctx,0,0,65,65,shade)
  ctx.translate(x,y)
  ctx.rotate(.36*seed+.18*flex)
  ctx.scale(1,depth)
  for(const [i,[ax,ay,bx,by,cx,cy,w]] of folds.entries()){
    const variation=.5+.5*Math.sin(3.6*index+2.1*i)
    ctx.save()
    ctx.globalAlpha=depth*(i===0 ? .93 : .24+.5*variation)
    const length=i===0?1:.6+.4*variation
    ctx.scale(length,length)
    ctx.rotate(.26*(variation-.5))
    const width=w*(1+flex*.42)
    for(const side of [-1,1]){
      ctx.beginPath()
      ctx.moveTo(ax,ay)
      ctx.quadraticCurveTo(bx,by,cx,cy)
      ctx.quadraticCurveTo(bx-side*width*cy/55,by+side*width*cx/55,ax,ay)
      ctx.fillStyle=side<0?'#23456650':'#f4ffffec'
      ctx.fill()
    }
    ctx.restore()
  }
  ctx.restore()
}

// Use only the cardboard from the old still. Keep transparent space around
// the flaps so the stream can pass behind the sheet throughout play.
export function emptyBox(scene){
  const bed=document.createElement('canvas')
  bed.width=1080
  bed.height=1920
  const ctx=bed.getContext('2d')
  ctx.translate(0, -192)
  const carton = new Path2D('M190 762 L80 724 Q65 718 65 732 L65 1565 Q66 1576 84 1572 L185 1530 L189 1537 L142 1622 L146 1641 L938 1641 L940 1622 L892 1536 L895 1529 L998 1573 Q1014 1574 1014 1564 L1014 734 Q1014 720 998 724 L887 763 Z')
  ctx.save()
  ctx.clip(carton)
  ctx.drawImage(scene,0,0,1080,1920)
  ctx.restore()
  // The old phone was printed on the flap. Continue the plain kraft grain
  // across the whole flap, with its own fold, rim and edge highlights.
  const flap = new Path2D('M190 763 L160 649 Q155 628 177 628 H903 Q925 628 920 649 L888 763 Z')
  ctx.save()
  ctx.clip(flap)
  ctx.drawImage(scene,206,560,144,182,152,624,778,144)
  const kraft=ctx.createLinearGradient(0,628,0,763)
  kraft.addColorStop(0,'#ffe3a498')
  kraft.addColorStop(.7,'#cc783538')
  kraft.addColorStop(1,'#78310688')
  ctx.fillStyle=kraft
  ctx.fillRect(150,622,780,148)
  ctx.strokeStyle='#80411622'
  ctx.lineWidth=3
  for(let x=170;x<925;x+=19){
    ctx.beginPath()
    ctx.moveTo(x,635)
    ctx.lineTo(x+(540-x)*.08,765)
    ctx.stroke()
  }
  ctx.strokeStyle='#ffe5ac'
  ctx.strokeRect(158,638,768,133)
  ctx.restore()
  ctx.strokeStyle='#753c1e'
  ctx.lineWidth=6
  ctx.stroke(flap)
  ctx.save()
  ctx.clip(new Path2D('M231 798 L848 798 L861 812 L864 1500 L884 1529 L193 1529 L216 1501 L217 811 Z'))
  ctx.drawImage(scene,242,1545,594,64,190,797,698,736)
  const depth=ctx.createLinearGradient(0,797,0,1529)
  depth.addColorStop(0,'#57250be0')
  depth.addColorStop(.19,'#89401599')
  depth.addColorStop(.8,'#9f521f75')
  depth.addColorStop(1,'#7f350f57')
  ctx.fillStyle=depth
  ctx.fillRect(190,797,700,737)
  const shade=ctx.createLinearGradient(216,0,864,0)
  for(const stop of [0,1]) shade.addColorStop(stop,'#53220888')
  for(const stop of [.1,.9]) shade.addColorStop(stop,'#53220800')
  ctx.fillStyle=shade
  ctx.fillRect(190,797,700,737)
  ctx.restore()
  return bed
}

// Only the dimpled outer face wraps around the roll. The smooth lining
// is visible in the spiral ends. Never bake the hidden toy into this texture.
const rollTextures=new WeakMap()
function flatStrip(game){
  if(rollTextures.has(game.cells)) return rollTextures.get(game.cells)
  const strip=document.createElement('canvas')
  strip.width=156*game.cols
  strip.height=156*4
  const g=strip.getContext('2d')
  g.fillStyle=skins[game.material][0]
  g.fillRect(0,0,strip.width,strip.height)
  for(let i=0;i<game.cols*3;i++){
    const x=78+156*(i%game.cols),y=78+156*Math.floor(i/game.cols)
    drawPocket(g,{i,x,y},game.material,true)
    g.save()
    g.translate(x,y)
    drawSlackFilm(g,i,1)
    g.restore()
  }
  rollTextures.set(game.cells,strip)
  g.drawImage(strip,0,0,strip.width,156,0,468,strip.width,156)
  return strip
}
export function drawRoll(ctx,game,edge,progress){
  const [base,ink,light]=skins[game.material]
  const r=game.rollRadius(progress)
  if(r<1) return
  ctx.save()
  ctx.translate(765,edge)
  const shell=new Path2D()
  shell.roundRect(-455,-r,910,2*r,Math.min(21,r))
  ctx.fillStyle=base
  ctx.shadowColor='#56250887'
  ctx.shadowBlur=15
  ctx.shadowOffsetY=12
  ctx.fill(shell)
  ctx.shadowColor='transparent'
  ctx.save()
  ctx.clip(shell)
  const strip=flatStrip(game)
  const step=Math.PI/64
  for(let i=0;i<64;i++){
    const angle=(i/64-.5)*Math.PI
    const y=r*Math.sin(angle)
    const next=r*Math.sin(angle+step)
    const v=(234+angle*102-progress*game.rows*156+1872)%468
    ctx.drawImage(strip,0,v,strip.width,step*102,-426,y,852,next-y+.7)
  }
  const shade=ctx.createLinearGradient(0,-r,0,r)
  shade.addColorStop(0,ink+'c0')
  shade.addColorStop(.27,light+'aa')
  shade.addColorStop(.39,'#ffffffad')
  shade.addColorStop(.55,base+'55')
  shade.addColorStop(1,ink+'ed')
  ctx.fillStyle=shade
  ctx.fill(shell)
  ctx.restore()
  ctx.strokeStyle=ink
  ctx.lineWidth=5
  ctx.stroke(shell)
  for(const sign of [-1,1]){
    ctx.save()
    ctx.translate(sign*441,0)
    ctx.scale(.32,1)
    dot(ctx,0,0,r,r,light)
    ctx.stroke()
    ctx.rotate(progress*13)
    ctx.lineWidth=8
    ctx.beginPath()
    for(let i=0;i<84;i++){
      const a=i*.18,rho=r*i/96
      ctx.lineTo(rho*Math.cos(a),rho*Math.sin(a))
    }
    ctx.stroke()
    ctx.restore()
  }
  ctx.restore()
}

export function sheetRim(ctx,material){
  ctx.save()
  ctx.beginPath()
  ctx.roundRect(filmArea.x-25,filmArea.y-22,900,990,28)
  ctx.fillStyle=skins[material][0]
  ctx.fill()
  ctx.strokeStyle=skins[material][1]
  ctx.lineWidth=8
  ctx.stroke()
  ctx.beginPath()
  ctx.roundRect(filmArea.x-14,filmArea.y-11,878,968,19)
  ctx.strokeStyle='#ffffffaa'
  ctx.lineWidth=5
  ctx.stroke()
  ctx.restore()
}
export function fillSheet(ctx,game){
  const w=156.55*game.cols,h=156.55*game.rows
  ctx.fillStyle=skins[game.material][0]
  ctx.fillRect(76,473,w+6,h+6)
  for(const c of game.cells){
    if(c.col && c.row) dot(ctx,c.x-78,c.y-78,9,9,'#ffffff88')
    drawPocket(ctx,c,game.material)
  }
}
