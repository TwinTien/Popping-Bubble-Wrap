// The sheet and the phone share one painted cell, including its pressure pose.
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
export function drawPocket(ctx,c,material,flat=false,pose=null){
  const [base,ink,light,mid,low,spent]=skins[material]
  const d=Math.min(1,pose?.depth||0)
  ctx.save()
  ctx.translate(c.x,c.y)
  ctx.lineCap='round'
  dot(ctx,0,0,75,75,base)
  dot(ctx,0,3,71,71,ink+'80')
  dot(ctx,0,0,71,71,ink)
  if(flat){
    dot(ctx,0,0,69,69,spent)
    arcLine(ctx,65,.35,2.8,light+'b0',5)
    arcLine(ctx,63,3.7,5.5,ink+'66',5)
    ctx.rotate(c.i*2.4)
    for(let j=0;j<6;j++){
      ctx.rotate(Math.PI/3)
      ctx.beginPath()
      ctx.moveTo(-9,-54)
      ctx.quadraticCurveTo(0,-48,3,-28-(c.i+j)%3*6)
      ctx.lineTo(6,-54)
      ctx.fillStyle=j%2 ? light+'90' : ink+'56'
      ctx.fill()
    }
  }else{
    const color=ctx.createLinearGradient(0,-67,0,67)
    color.addColorStop(0,light)
    color.addColorStop(.52,mid)
    color.addColorStop(.92,low)
    color.addColorStop(1,mid)
    dot(ctx,0,0,66,66,color)
    arcLine(ctx,62,.24,2.2,light+'a8',5)
    arcLine(ctx,52,.56,1.04,light+'b5',6)
    if(d>.01){
      ctx.save()
      ctx.translate((pose.dx||0)*.26,(pose.dy||0)*.26)
      const r=42*d
      const dent=ctx.createLinearGradient(0,-r,0,r)
      dent.addColorStop(0,ink)
      dent.addColorStop(.5,low)
      dent.addColorStop(1,light)
      dot(ctx,0,0,r,.94*r,dent)
      arcLine(ctx,r,3.55,5.76,ink,3*d)
      ctx.restore()
    }
    dot(ctx,-29-9*d,-34+7*d,21-10*d,10,'#fffefa',-.71)
    dot(ctx,-47,-7,5.5,7.5,'#fffefa',.28)
    dot(ctx,-5+13*d,-48,5+8*d,4+2*d,'#fffefa',-.15)
  }
  ctx.restore()
}

export function sheetRim(ctx,material){
  ctx.save()
  ctx.beginPath()
  ctx.roundRect(315,1136,901,990,28)
  ctx.fillStyle=skins[material][0]
  ctx.fill()
  ctx.strokeStyle=skins[material][1]
  ctx.lineWidth=8
  ctx.stroke()
  ctx.beginPath()
  ctx.roundRect(326,1147,879,968,19)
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
