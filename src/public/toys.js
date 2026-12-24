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
function pet(cat){
  const coat=cat?'url(#ink)':'url(#cream)'
  const rim=cat?'#242033':'#813e1e'
  return toyBody(`
  <g fill="${coat}" stroke="${rim}">
    <path d="M68 75Q84 78 84 64C84 52 98 54 96 69Q93 89 70 87Z"/>
    <ellipse cx="50" cy="70" rx="26" ry="24"/>
    <ellipse fill="url(#cream)" cx="50" cy="76" rx="15" ry="17"/>
    <ellipse cx="29" cy="86" rx="14" ry="11"/><ellipse cx="71" cy="86" rx="14" ry="11"/>
    <path fill="${cat?'url(#red)':'url(#blue)'}" d="M25 53Q50 62 75 53L73 65Q50 73 27 65Z"/>
    <circle cx="50" cy="69" r="6" fill="url(#honey)" stroke="#8d451b"/>
    <path d="M50 62C18 62 11 46 19 28${cat?'L18 8Q18 1 26 6L40 15Q50 12 60 15L74 6Q82 1 82 8L81 28':'Q24 9 50 9Q76 9 81 28'}C89 46 82 62 50 62Z"/>
  </g>
  ${cat?`<path fill="#ffac91" stroke="none" d="M24 12L34 19L25 25ZM76 12L66 19L75 25Z"/>
  <path fill="none" stroke="#959fba" d="M43 17L45 23M50 16V24M57 17L55 23M24 45L9 42M24 49L10 51M76 45L91 42M76 49L90 51"/>
  <g fill="#ffdc63" stroke="none"><circle cx="36" cy="40" r="7"/><circle cx="64" cy="40" r="7"/></g>`:
  `<path fill="url(#cocoa)" d="M30 15Q12 5 5 37C0 59 23 51 22 37ZM70 15Q88 5 95 37C100 59 77 51 78 37Z"/>
  <ellipse cx="64" cy="38" rx="12" ry="14" fill="url(#cocoa)" stroke="none"/>
  <path fill="#ff8069" d="M44 50V57Q50 68 56 57V50Z"/>`}
  <ellipse fill="#fff1cf" stroke="none" cx="50" cy="49" rx="13" ry="8"/>
  <path fill="#432222" stroke="none" d="M44 44Q50 42 56 44Q50 54 44 44"/>
  <path fill="none" stroke-width="1.6" d="M41 50Q45 55 50 49Q55 55 59 50"/>
  ${eyes}
  <path fill="none" stroke="#fff" opacity=".7" stroke-width="3" d="M31 28Q34 24 39 23M21 84L25 81M64 84L68 81"/>`)
}
const stickers = [
  `<defs>
<radialGradient id="down" cx=".36" cy=".29" r=".72"><stop stop-color="#fff395"/><stop offset=".55" stop-color="#ffda36"/><stop offset=".88" stop-color="#f8b11c"/><stop offset="1" stop-color="#dc7914"/></radialGradient>
<radialGradient id="cap" cx=".35" cy=".18" r=".85"><stop stop-color="#a6ebfb"/><stop offset=".33" stop-color="#4caed7"/><stop offset=".8" stop-color="#2975ae"/><stop offset="1" stop-color="#1b4672"/></radialGradient>
<linearGradient id="bill" x2="0" y2="1"><stop stop-color="#ffcd4a"/><stop offset=".58" stop-color="#f78b1c"/><stop offset="1" stop-color="#d85515"/></linearGradient>
</defs>
<g stroke-width="1.75" stroke="#84451a">
<path fill="url(#down)" d="M13 57Q23 66 39 58Q66 45 82 65Q96 91 58 96Q19 101 10 74Q5 50 13 57Z"/>
<path stroke="none" fill="#cf6a0f" opacity=".48" d="M37 57Q43 75 66 71Q79 69 78 59Z"/>
<path fill="url(#down)" d="M34 40C34 14 75 14 80 36Q83 43 79 53C75 73 32 71 34 40Z"/>
<path fill="url(#bill)" d="M72 52Q77 57 87 54Q90 60 81 61Q75 61 72 52Z"/>
<path fill="url(#bill)" d="M71 51Q76 43 81 47Q86 51 94 49C101 55 81 60 71 51Z"/>
<ellipse cx="67" cy="44" rx="3.4" ry="4.8" fill="#382014" stroke="none"/>
<ellipse cx="68" cy="42" rx="1.3" ry="1.65" fill="white" stroke="none"/>
<ellipse cx="61" cy="52" rx="6" ry="3" fill="#ed881d" stroke="none" opacity=".5"/>
<path fill="url(#down)" d="M50 73Q31 76 22 68C19 88 47 95 54 76"/>
<g stroke="#153f5c" fill="url(#cap)">
<path d="M29 36Q30 13 54 12Q79 11 82 36Q65 31 51 37L50 51Q49 59 39 57Q27 53 29 36Z"/>
<path fill="#ffcf39" d="M53 12Q65 17 67 33L57 34Q56 21 45 14Z"/>
<path d="M43 36Q68 25 83 34Q86 36 82 38Q68 33 49 40Z"/>
<circle cx="40" cy="46" r="6.3"/><circle cx="40" cy="46" r="2.9" fill="#92daeb" stroke="none"/>
</g>
<path stroke="#822f21" fill="#e84c29" d="M54 8Q31 2 29 8Q27 14 54 10Q77 5 78 1Q77 -3 54 8Z"/>
<circle cx="54" cy="10" r="3.3" fill="#ffb72a"/>
<path fill="none" stroke="#fffbd7" stroke-width="2.6" opacity=".82" d="M35 32Q36 25 44 21M29 75L34 77M66 83L69 81M34 8H40"/>
</g>`,
  pet(true), pet(false),
  toyBody(`
    <circle cx="50" cy="83" r="12" fill="url(#red)"/>
    <path fill="url(#honey)" d="M13 71Q23 61 23 45C23 8 77 8 77 45Q77 61 87 71Z"/>
    <rect x="9" y="68" width="82" height="13" rx="6" fill="url(#honey)"/>
    <path fill="url(#red)" d="M50 15Q20 -10 23 20Q25 35 50 21Q75 35 77 20Q80 -10 50 15Z"/>
    <circle fill="url(#red)" cx="50" cy="18" r="8"/>
    <g transform="translate(10 17) scale(.8)">${eyes}</g>
    <path fill="none" d="M45 55Q50 61 55 55"/>
    <path fill="none" stroke="#fffce2" stroke-width="4" d="M31 41Q32 35 38 32M18 72H31M29 12L33 11"/>
  `),
  toyBody(`
    <rect fill="url(#honey)" x="18" y="80" width="14" height="16" rx="6"/>
    <rect fill="url(#honey)" x="68" y="80" width="14" height="16" rx="6"/>
    <rect fill="url(#mint)" x="14" y="9" width="72" height="59" rx="14"/>
    <rect fill="#ffedba" x="20" y="15" width="60" height="46" rx="10"/>
    <path fill="url(#red)" d="M43 43V26L67 20V43C64 52 48 48 57 40L61 39V29L49 32V46C47 56 30 51 38 44Z"/>
    <path fill="url(#mint)" d="M9 58H91V80Q91 89 80 89H20Q9 89 9 80Z"/>
    <rect x="6" y="54" width="88" height="12" rx="6" fill="url(#honey)"/>
    <path fill="url(#honey)" d="M50 81C22 65 49 61 50 70C51 61 78 65 50 81Z"/>
    <path fill="none" stroke="#fff" stroke-width="3" d="M16 58H37M16 73V79"/>
  `),
  toyBody(`
    <rect x="54" y="20" width="34" height="51" rx="6" fill="url(#blue)"/>
    <rect x="61" y="28" width="19" height="20" rx="4" fill="url(#cream)"/>
    <rect x="49" y="13" width="44" height="11" rx="5" fill="url(#red)"/>
    <path d="M22 48L18 22H38L34 48Z" fill="url(#honey)"/>
    <rect x="14" y="17" width="28" height="10" rx="5" fill="url(#red)"/>
    <rect x="12" y="41" width="48" height="32" rx="9" fill="url(#mint)"/>
    <ellipse cx="19" cy="57" rx="13" ry="16" fill="url(#blue)"/>
    <ellipse cx="17" cy="56" rx="7" ry="10" fill="url(#honey)"/>
    <rect x="6" y="65" width="88" height="12" rx="5" fill="url(#red)"/>
    <g fill="url(#red)"><circle cx="25" cy="82" r="12"/><circle cx="70" cy="77" r="18"/></g>
    <path d="M25 82L70 77" stroke-width="8"/><path d="M25 82L70 77" stroke="#ffcc51" stroke-width="4"/>
    <path d="M57 17H72M38 47H47M66 35L69 32" stroke="#fff" stroke-width="3"/>
  `),
  toyBody(`
    <g transform="rotate(36 50 50)">
    <path fill="url(#honey)" d="M39 73Q36 86 50 99Q64 86 61 73Z"/>
    <path fill="url(#red)" d="M35 44Q8 54 14 84L39 69H61L86 84Q92 54 65 44Z"/>
    <rect x="34" y="66" width="32" height="13" rx="5" fill="url(#blue)"/>
    <path fill="url(#cream)" d="M30 69Q18 28 50 2Q82 28 70 69Z"/>
    <path fill="url(#red)" d="M32 24Q37 11 50 2Q63 11 68 24Z"/>
    <circle cx="50" cy="45" r="15" fill="url(#honey)"/>
    <circle cx="50" cy="45" r="11" fill="url(#blue)"/>
    <path fill="none" stroke="#fff" stroke-width="3" d="M44 44Q45 40 49 39M41 19L46 13M33 35L35 30"/>
    </g>
  `)
]
async function decodeSticker(body){
    const img=new Image()
    const svg='<svg xmlns="http://www.w3.org/2000/svg" width="440" height="440" viewBox="-3 -3 106 106"><g stroke="#562d19" fill="#382218" stroke-width="4" stroke-linejoin="round" stroke-linecap="round">'+body+'</g></svg>'
    img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg)
    await img.decode()
    return img
}

export async function toyArt(){
  return Promise.all(stickers.map(async (body,i)=>{
    const img=await decodeSticker(body)
    // Animate the moving pieces independently of the painted body.
    if(i<6){
      img.poses=await Promise.all(Array.from({length:9},(_,k)=>{
        const u=k/8
        let pose=body
        if(i===0) pose=body.replace('<path stroke="#822f21"','<path transform="translate(54 0) scale('+(1-1.95*u)+' 1) translate(-54 0)" stroke="#822f21"').replace('M34 8H40','')
        if(i===1) pose=body.replace('L18 8Q18 1 26 6','L'+(18-7*u)+' '+(8+10*u)+'Q'+(18-5*u)+' '+(1+10*u)+' 26 '+(6+7*u)).replace('M24 12L34 19L25 25','M'+(24-6*u)+' '+(12+9*u)+'L34 19L25 25')
        if(i===2) pose=body.replace('<path d="M68 75','<path transform="rotate('+(-48*u)+' 74 80)" d="M68 75')
        if(i===4) pose=body.replace('<rect fill="url(#mint)" x="14"', '<g transform="translate(0 60) scale(1 '+(.1+.9*u)+') translate(0 -60)"><rect fill="url(#mint)" x="14"').replace('<path fill="url(#mint)" d="M9 58','</g><path fill="url(#mint)" d="M9 58')
        if(i===0) pose=pose.replace('d="M50 73','transform="rotate('+(28*u)+' 50 73)" d="M50 73')
        if(i===1) pose=pose.replace(eyes,'<g transform="translate(0 40) scale(1 '+(1-.88*u)+') translate(0 -40)">'+eyes+'</g>')
        if(i===2) pose=pose.replace('d="M44 50','transform="translate(0 50) scale(1 '+(1+.54*u)+') translate(0 -50)" d="M44 50')
        if(i===3) pose=pose.replace('cx="50" cy="83"', 'cx="50" cy="'+(83-6*u)+'"')
        if(i===5) pose=pose.replaceAll('M25 82L70 77','M'+(25+5*u)+' '+(82-5*u)+'L'+(70+5*u)+' '+(77-5*u))
        return decodeSticker(pose)
      }))
    }
    return img
  }))
}

// Shelf captions stay hidden until the toy has actually been collected.
export const toyLines=[
  'Đội mũ rồi. Quác! Cất cánh thôi!',
  'Tớ ngủ rồi… trừ cái tai bên trái.',
  'Gọi tớ à? Gọi nữa đi!',
  'Tớ cúi chào là ngân vang!',
  'Tớ cất một khúc hát trong tim.',
  'Mời lên tàu! Trạm tới là nhà.',
  'Ba, hai, một… đuổi theo sao!'
]

export function drawToy(ctx,img,id,age,reduced){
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
    // Lean into a single quack, then bank and glide.
    const lift=arc(190,1030)
    phase=cycle(9)
    ctx.translate(6*lift,-12*lift)
    ctx.rotate(.12*arc(0,170)-.20*lift)
  }
  if(id===1){
    const stretch=arc(140,1040)
    phase=Math.max(arc(10,260),arc(540,960))
    ctx.translate(0,-6*stretch)
    ctx.scale(1-.10*stretch,1+.13*stretch)
    ctx.rotate(-.13*stretch)
  }
  if(id===2){
    const hop=16*arc(45,355)+10*arc(355,650)
    phase=cycle(5)
    ctx.translate(0,-hop)
    ctx.rotate(.16*arc(640,1120))
    const land=arc(315,415)+arc(615,715)
    ctx.translate(0,4*land)
    ctx.scale(1+.08*land,1-.09*land)
  }
  if(id===3){
    const swing=Math.sin(Math.PI*6*u)*(1-u)
    phase=Math.abs(swing)
    ctx.translate(0,-32)
    ctx.rotate(.51*swing)
    ctx.translate(0,32)
  }
  if(id===4){
    phase=1-arc(0,350)*.83
    ctx.scale(1+.04*cycle(5)*pulse,1)
  }
  if(id===5){
    const run=ramp(100,890)
    phase=cycle(4)
    ctx.translate(5*arc(0,200)-14*arc(160,1150),-3*phase*pulse)
    ctx.rotate(-.09*arc(700,1020))
    for(let n=0;n<3;n++){
      const p=ramp(60+n*218,450+n*218)
      ctx.fillStyle='rgba(255,249,219,'+(.95*Math.sin(Math.PI*p))+')'
      ctx.beginPath()
      ctx.arc(-21+(24+18*run)*p,-32-24*p,3+7*p,0,Math.PI*2)
      ctx.fill()
    }
  }
  if(id===6){
    const launch=arc(330,1150), rumble=arc(0,400)
    ctx.translate(13*launch+2*rumble*Math.sin(age*.084),5*rumble-17*launch)
    ctx.rotate(-.19*launch)
    ctx.save()
    ctx.rotate(.628)
    const flare=launch*(16+5*Math.sin(age*.048))
    for(const [width,len,color] of [[10,flare,'#ff651b'],[6,flare*.69,'#fff39a']]){
      ctx.fillStyle=color
      ctx.beginPath()
      ctx.moveTo(-width,27)
      ctx.quadraticCurveTo(-width,40,0,42+len)
      ctx.quadraticCurveTo(width,40,width,27)
      ctx.fill()
    }
    ctx.restore()
  }
  ctx.drawImage(img.poses?.[Math.round(phase*8)]||img,-50,-50,100,100)
  if(id===4){
    ctx.shadowColor='transparent'
    ctx.font='bold 19px system-ui'
    for(let n=0;n<4;n++){
      const p=ramp(170+n*155,640+n*155)
      ctx.save()
      ctx.globalAlpha*=Math.sin(Math.PI*p)
      ctx.fillStyle=['#ef5350','#239aa9','#b158b0','#df8515'][n]
      ctx.strokeStyle='#fff6cc'
      ctx.lineWidth=3
      const x=-35+n*20+6*Math.sin(6*p)
      ctx.strokeText('♪',x,-21-p*32)
      ctx.fillText('♪',x,-21-p*32)
      ctx.restore()
    }
  }
  ctx.restore()
}
