import { paintMini } from './miniatures.js'
import { filmRaster } from './pockets.js'
// Original toy stickers, shared by the film, phone and shelf.
// The toys share molded plastic finishes and small painted details.
const finishes={
  honey:['fff9a1','ffca35','d77a12'], blue:['9dedff','399ce2','225297'],
  red:['ffb585','f75b3b','ac2e23'], mint:['acffea','39c8be','177c86'],
  cream:['fffef1','ffebbd','e6a355'], cocoa:['ffc37b','bd6835','743318'],
  ink:['8290ac','414966','212039']
}
const plastic='<defs>'+Object.entries(finishes).map(([id,c])=>
  '<radialGradient id="'+id+'" cx=".32" cy=".2" r=".86"><stop stop-color="#'+c[0]+'"/><stop offset=".58" stop-color="#'+c[1]+'"/><stop offset="1" stop-color="#'+c[2]+'"/></radialGradient>').join('')+'</defs>'
const toyBody=s=>plastic+'<g stroke="#713817" stroke-width="2.25">'+s+'</g>'
const eyes='<g stroke="none" fill="#301c23"><ellipse cx="36" cy="40" rx="4" ry="5.6"/><ellipse cx="64" cy="40" rx="4" ry="5.6"/><g fill="white"><circle cx="35" cy="38" r="1.6"/><circle cx="63" cy="38" r="1.6"/></g><g fill="#ff9381" opacity=".72"><ellipse cx="27" cy="47" rx="5" ry="2.8"/><ellipse cx="73" cy="47" rx="5" ry="2.8"/></g></g>'
const round=(x,y,w,h,r,c)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'" fill="url(#'+c+')"/>'
const disk=(x,y,r,c)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="url(#'+c+')"/>'
const shine='<path stroke="#fffbe6" stroke-width="4" opacity=".85" fill="none" d="M27 29Q30 22 39 19"/>'
const lcd=(x,y,w,h)=>round(x-3,y-3,w+6,h+6,5,'ink')+'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="3" fill="#cddda5" stroke="#566645"/>'
const keyButtons=disk(35,75,5,'honey')+disk(50,79,5,'honey')+disk(65,75,5,'honey')
const pixelPet='<path fill="#314747" stroke="none" d="M38 42v-8h4v4h16v-4h4v8h4v13h-4v5h-8v-4h-8v4h-8v-5h-4V42Z"/><path stroke="#dff4af" d="M42 45v4M58 45v4M47 51q3 4 6 0"/>'
const brick=(x,y)=>'<rect x="'+x+'" y="'+y+'" width="6" height="6" stroke-width="1" stroke="#344b44" fill="#64775a"/>'
const brickPile=[0,1,2,3,5,6,7,8,11].map(k=>brick(30+k%6*7,47-Math.floor(k/6)*7)).join('')
const bodies=[
 u=>toyBody(round(45,48,10,49,5,'cocoa')+round(43,74,14,8,3,'mint')+
 '<path fill="none" d="M7 '+(22+34*u)+'L29 38H71L93 '+(56-34*u)+'"/>'+disk(7,22+34*u,6,'red')+disk(93,56-34*u,6,'red')+
 '<g transform="translate(50 0) scale('+(1-.24*u)+' 1) translate(-50 0)">'+disk(50,38,34,'red')+disk(50,38,28,'cream')+'<circle cx="50" cy="38" r="24" fill="none" stroke-dasharray="2 5" stroke="#d57230"/><path fill="url(#honey)" d="M50 18L56 31L70 32L59 42L63 56L50 49L37 56L41 42L30 32L44 31Z"/></g>'),
 u=>toyBody('<g transform="rotate('+(u*90)+' 83 26)">'+disk(75,26,7,'cream')+disk(91,26,7,'cream')+'<path d="M83 26V48" stroke-width="5"/></g>'+
 '<g fill="url(#mint)"><path d="M28 80C-9 92 0 41 29 57M72 80C109 92 100 41 71 57"/><ellipse cx="50" cy="65" rx="32" ry="24"/><ellipse cx="50" cy="43" rx="40" ry="25"/></g>'+disk(50,72,15,'cream')+
 disk(30,28,17,'mint')+disk(66,28,17,'mint')+disk(30,28,12,'cream')+disk(66,28,12,'cream')+
 '<g transform="translate(-2 -12) scale(1 1)">'+eyes.replaceAll('36','32').replaceAll('64','68')+'</g><path d="M34 48Q48 62 64 48" fill="#f97553"/>'+round(11,77+u*7,27,10,5,'honey')+round(62,77+u*7,27,10,5,'honey')),
 u=>toyBody(disk(50,65,31,'red')+disk(16,57,11,'cream')+disk(84,57,11,'cream')+disk(50,34,32,'red')+disk(50,37,24,'cream')+
 '<path d="M30 25Q38 9 63 17Q51 29 43 25L46 20Z" fill="url(#honey)"/><g transform="translate(10 6) scale(.8 .8)">'+eyes+'</g><path d="M45 47Q50 54 55 47" fill="#ed5242"/>'+disk(50,74,6,'honey')+shine),
 u=>toyBody(disk(66,13,11,'honey')+disk(66,13,6,'ink')+'<path fill="url(#mint)" d="M50 8C15 8 -17 96 50 96C117 96 85 8 50 8Z"/>'+shine+lcd(28,28,44,37)+'<g transform="translate(0 '+(-5*u)+')">'+pixelPet+'</g>'+keyButtons),
 u=>toyBody('<path fill="url(#cocoa)" d="M35 54L94 26L98 42L80 54Q84 91 40 88Q12 85 16 58Z"/><path fill="url(#honey)" d="M23 28L3 39L25 45Z"/>'+disk(38,38,24,'cocoa')+
 '<path fill="url(#red)" d="M27 17Q18 1 38 11Q51 -1 50 17Z"/>'+disk(33,34,6,'ink')+'<circle cx="31" cy="32" r="2" stroke="none" fill="white"/><path fill="url(#mint)" transform="rotate('+(-22*u)+' 42 61)" d="M35 60Q44 48 78 52Q54 94 35 60Z"/><path stroke="#fff4bd" fill="none" d="M42 61L49 66L56 59M28 26L32 23"/>'+disk(69,40,4,'ink')),
 u=>toyBody(round(17,5,66,92,10,'blue')+round(21,3,58,90,8,'honey')+lcd(28,13,44,43)+brickPile+
 [0,1,2,7].map(k=>brick(37+k%6*7,16+Math.round(u*2)*7+Math.floor(k/6)*7)).join('')+
 '<path fill="url(#ink)" d="M32 62H41V69H48V78H41V85H32V78H25V69H32Z"/>'+disk(64,70,9,'red')+disk(55,83,4,'blue')+'<path stroke="#fffbcb" d="M25 10L30 7H48M61 67L64 66"/>')
]
async function decodeSticker(body){
    const img=new Image()
    const svg='<svg xmlns="http://www.w3.org/2000/svg" width="440" height="440" viewBox="-3 -3 106 106"><g stroke="#562d19" fill="#382218" stroke-width="4" stroke-linejoin="round" stroke-linecap="round">'+body+'</g></svg>'
    img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg)
    await img.decode()
    return img
}

export async function toyArt(atlas){
  const duck=document.createElement('canvas')
  duck.width=duck.height=338
  duck.getContext('2d',filmRaster).drawImage(atlas,22,56,299,338,19,0,299,338)
  const toys=await Promise.all(bodies.map(async make=>{
    const still=await decodeSticker(make(0))
    const sprite=document.createElement('canvas')
    sprite.width=sprite.height=440
    sprite.getContext('2d',filmRaster).drawImage(still,0,0)
    return sprite
  }))
  // The first board only needs stills. Decode one toy's moving poses per
  // idle slot, retaining the still if any optional frame fails to decode.
  const schedule=fn=>globalThis.requestIdleCallback
    ? globalThis.requestIdleCallback(fn,{timeout:400}) : setTimeout(fn,40)
  function prepare(index){
    if(index>=toys.length) return
    schedule(async()=>{
      const sprite=toys[index]
      const frames=await Promise.all(Array.from({length:8},(_,i)=>
        decodeSticker(bodies[index]((i+1)/8)).catch(()=>sprite)))
      sprite.poses=[sprite,...frames]
      prepare(index+1)
    })
  }
  prepare(0)
  return [duck,...toys]
}

export const toyLines=[
 'Quạc quạc! Đến giờ tắm rồi!',
 'Tùng tùng! Xoay cán cho hai hạt gõ trống.',
 'Tạch tạch! Lên cót rồi nhảy hai bước.',
 'Leng keng! Nghiêng bên nào cũng đứng dậy.',
 'Bíp bíp! Bé đói rồi, cho ăn nhé!',
 'Huýt! Chim nhỏ vỗ cánh gọi bạn.',
 'Tít! Thêm một khối nữa là đầy hàng.'
]

export function drawToy(ctx,img,id,age,reduced){
  if(img.book && !reduced && age>=0 && age<1150)return paintMini(ctx,img.book,id,age)
  if(reduced || age<0 || age>=1150){
    ctx.drawImage(img,-50,-50,100,100)
    return
  }
  const u=age/1150, pulse=Math.sin(Math.PI*u)
  const ramp=(start,end)=>Math.min(1,Math.max(0,(age-start)/(end-start)))
  const arc=(a,b)=>Math.sin(Math.PI*ramp(a,b))
  const cycle=(n)=>.5-.5*Math.cos(n*2*Math.PI*u)
  let phase=0
  ctx.save()
  if(id===0){
    ctx.translate(0,-8*pulse)
    ctx.rotate(.15*pulse*Math.sin(4*Math.PI*u))
  }
  if(id===1){
    phase=cycle(5)
    ctx.rotate(.24*Math.sin(10*Math.PI*u)*(1-u))
  }
  if(id===2){
    phase=arc(0,435)+arc(435,890)
    ctx.translate(0,-17*phase)
    ctx.rotate(.14*phase)
  }
  if(id===3){
    ctx.translate(0,44)
    ctx.rotate(.58*Math.sin(Math.PI*6*u)*(1-u))
    ctx.translate(0,-44)
  }
  if(id===4){
    phase=cycle(3)
    ctx.scale(1+.08*phase,1-.06*phase)
  }
  if(id===5){
    phase=cycle(4)
    ctx.rotate(-.18*pulse)
    ctx.translate(0,-7*pulse)
    ctx.strokeStyle='#fff8bd'
    ctx.lineWidth=3
    for(let k=0;k<3;k++){
      ctx.beginPath()
      ctx.moveTo(-48,-9+k*7)
      ctx.lineTo(-50-10*phase,-16+k*14)
      ctx.stroke()
    }
  }
  if(id===6){
    phase=ramp(0,710)*(1-ramp(900,940))
    ctx.translate(0,4*arc(710,860))
    ctx.rotate(.075*Math.sin(Math.PI*4*u)*pulse)
  }
  ctx.drawImage(img.poses?.[Math.round(phase*8)]||img,-50,-50,100,100)
  ctx.restore()
}
