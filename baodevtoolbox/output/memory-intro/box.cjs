function kraft(w,h,c,d){
 rect(0,0,w,h,lin(0,0,w*.19,h,c,d),ink,5)
 for(let x=4;x<w;x+=6)line(x,3,x,h-3,'#6c361315',1.3)
 for(let i=0;i<w*h/80;i++){let x=rand()*(w-10)+5,y=rand()*(h-10)+5;line(x,y,x+rand()*4,y+.3,rand()>.5?'#fff2c836':'#80472927',rand()*1.8+.5)}
 rect(6,6,w-12,h-12,null,'#fff2bb7f',2)
}
function tape(x,y,w,h){
 rect(x,y,w,h,'#ffedb993','#95522586',1)
 line(x+5,y,x+5,y+h,'#fff9ca9e',2)
 line(x+w-5,y,x+w-5,y+h,'#fff9ca9e',2)
 for(let a=y+20;a<y+h-12;a+=49)star(x+w/2,a,10,.2,'#a47042')
}
function paw(x,y,s,a,c){
 at(x,y,a,s,()=>{paint('M-20 4 Q0 -23 20 4 Q36 33 0 25 Q-36 33 -20 4',c)
 for(let k of [-1,1]){oval(k*12,-24,8,12,c,null,1,k*.17);oval(k*29,-10,7,10,c,null,1,k*.43)}})
}
const front=still(500,320,()=>{
 kraft(500,320,'#f2b770','#cc8548');tape(214,0,72,86)
 at(250,181,-.06,1,()=>{
  rect(-118,-78,236,156,cream,'#824421',3,17)
  g.setLineDash([6,7]);rect(-108,-68,216,136,null,'#cd874a',2,11);g.setLineDash([])
  paw(0,-21,.96,0,'#bb6134');text('Bụp Bụp!',0,33,34,ink)
 })
 stamp(73,77,.83,.14,'#3c9b9e');post(64,96,.95,.08,'#64351dd9')
 star(415,197,33,.22);heart(435,70,30,-.18)
 for(let i=0;i<19;i++)rect(30+i*6,249,2+sin(i)*1.5,35,ink)
})
const side=still(600,320,()=>{
 kraft(600,320,'#d89857','#af6938');tape(264,0,72,96)
 stamp(433,89,.85,-.12,'#63b2aa',true);post(461,105,1.3,-.25,'#68381bbc')
 star(105,116,42,-.2);star(163,182,22,.27)
 at(350,209,.05,1,()=>{rect(-74,-43,148,86,null,ink,3,10);for(let x of [-29,29]){line(x,-24,x,16,ink,7);line(x,-24,x-13,-10,ink,6);line(x,-24,x+13,-10,ink,6)}line(-54,28,54,28,ink,5)})
 paw(517,240,1,-.2,ink)
})
const flaps=[]
for(let i=0;i<4;i++){
 let w=i<2?500:600,h=i<2?300:250
 flaps.push(still(w,h,()=>{
  kraft(w,h,i<2?'#ffd18a':'#e1a258',i<2?'#ecab62':'#b9763e')
  if(i<2){
   tape(214,0,72,h)
   if(i==0){stamp(418,75,.93,.13,'#65acb2',true);post(346,78,1.2,-.16,'#873e21');heart(75,72,30,-.24)}
   else {stamp(78,67,1,.22,'#f08051');star(429,100,35,-.15)}
  }
 }))
}
const inner=[]
for(let i=0;i<2;i++){
 const w=i?600:500,h=i?250:300
 inner.push(still(w,h,()=>{
   kraft(w,h,'#bb713e','#ffc87c')
   rect(0,h-9,w,9,'#b86a34',ink,2)
   for(let x=5;x<w-4;x+=7)line(x,h-7,x+2,h-3,'#fbd493',2)
   line(5,11,w-5,11,'#814628',2)
   rect(4,17,w-8,h-36,lin(0,17,0,h-14,'#74431e61','#fcd89c1e','#ffe9b75f'))
   for(let x=30;x<w-24;x+=21)line(x,h-28,x+9,h-28,'#8b4a228c',2)
   paw(76,142,1.2,-.4,'#86451757');paw(143,96,.81,.18,'#86451757')
   star(w-70,h-95,27,.32);star(w-117,h-68,13,-.29)
 }))
}
function kitten(blink,meow){
 const fur=lin(-40,-110,10,80,'#ffce72','#f79741','#dc6e31')
 save(()=>{shadow('#59312580',9,7)
 paint('M-102 -30 Q-111 -118 -94 -117 Q-81 -124 -48 -79 Q0 -96 48 -79 Q81 -124 94 -117 Q111 -118 102 -30 C153 111 -153 111 -102 -30Z',fur,ink,5)})
 for(let j of [-1,1])save(()=>{g.scale(j,1)
  paint('M63 -74 Q80 -96 88 -98 Q92 -93 90 -53Z','#eb7753','#9b4c2b',2)
  paint('M77 -32 Q90 -42 102 -39 L104 -27 Q89 -21 77 -32 M79 -9 Q91 -18 106 -14 L107 -3 Q88 3 79 -9','#c46632')
  for(let y of [0,1])line(79,21+y*9,124,15+y*22,ink,3.5)
  oval(61,21,15,8,'#ee774f')
  if(blink>.82)paint('M28 -2 Q41 7 53 -2',null,ink,5)
  else {oval(41,-5,11,15*(1-blink),'#48291e');dot(38,-10+blink*5,4*(1-blink),chalk)}
 })
 for(let i of [-1,0,1])oval(i*18,-66,6,i?13:19,'#c46632',null,0,i*.22)
 oval(0,37,50,32,'#fff0bd')
 if(meow>0)oval(0,33,14,17*meow,'#983c28',ink,3)
 paint('M-24 22 Q-15 38 0 21 Q15 38 24 22',null,ink,4)
 paint('M-9 13 Q-10 7 0 8 Q10 7 9 13 L0 21Z','#783521')
 for(let j of [-1,1]){oval(j*62,76,31,22,cream,ink,4);for(let k of [-1,1])line(j*62+k*7,88,j*62+k*7,95,ink,2)}
}
const dome=still(104,104,()=>{
 g.translate(52,52)
 dot(1,3,46,'#422d2866')
 dot(0,0,46,lin(-24,-45,24,45,'#ffffff','#a1bbbf','#f6fcfc','#799199'),'#657e87',1.4)
 dot(0,0,43,rad(-10,-12,58,'#effaf9','#c9dedf','#8ea6ae','#526e79'))
 dot(0,0,41,rad(5,10,47,'#c4e2e8','#a8c2ce','#6e8a9a','#e4ffff'))
 dot(0,0,40,lin(-7,-42,10,40,'#faffffdd','#ffffff15','#ffffff00','#ffffff9a'))
 paint('M-34 -12 C-29 -35 -3 -39 14 -32 C-11 -29 -13 -16 -27 -8 Q-37 -4 -34 -12','#fffef5ee')
 oval(-22,-20,9,5,'white',null,0,-.74)
 oval(-32,1,3.2,4.5,cream)
 paint('M-9 32 Q19 41 33 10 Q26 37 -9 32','#fffbd6')
 oval(25,19,6,3,'#ffffff',null,0,-.93)
 for(let i=0;i<28;i++){let a=i*TAU/28;dot(cos(a)*44,sin(a)*44,1.2,'#fffefa88')}
})
const special=still(104,104,()=>{
 pic(dome);dot(52,52,42,rad(44,36,56,'#fff38a','#ffcd4a','#e58527','#ffef95'))
 star(52,53,24,.09,'#af571d')
 paint('M20 38 Q26 19 50 18 Q35 22 27 38 Q20 46 20 38','white')
 oval(78,72,8,3,cream,null,0,-.83)
})
const popTimes=[7.12,7.25,7.34,7.43,7.54,7.61,7.69,7.76,7.84]
const popOrder=[5,2,7,3,0,1,6,4,8]
function board(){
 rect(-250,-300,500,600,'#aa6a36',ink,6)
 rect(-242,-292,484,584,lin(-200,-260,200,290,'#95acb2','#d9e8e1','#8ca8ad'),ink,4,9)
 for(let j=0;j<7;j++)for(let i=0;i<6;i++)dot((i-2.5)*96,(j-3)*96,5,'#f9ffea85')
 let hole=new Path2D(),bits=[]
 for(let j=0;j<6;j++)for(let i=0;i<5;i++){
  let x=(i-2)*96,y=(j-2.5)*96,ix=(j-1)*3+i-1
  const time=i>=1&&i<=3&&j>=1&&j<=3?popTimes[popOrder[ix]]:99
  let d=t-time
  if(d>=0){
   let r=out(d/.14)*54;hole.roundRect(x-r,y-r,r*2,r*2,min(r,18))
   bits.push([x,y,d])
  }else {
   let active=ix==4&&i==2&&j==2, v=active?go(6.28,6.58):0
   let b=1+v*(.045+.045*sin((t-6.3)*12))-.19*smooth(1+d/.11)
   if(v>0)dot(x,y,84,rad(x,y,84,'#fff590','#ffe47b00'))
   at(x,y,0,b,()=>{pic(dome,-52,-52);alpha(v,()=>pic(special,-52,-52))})
  }
 }
 if(bits.length){
  save(()=>{g.clip(hole,'nonzero');rect(-155,-205,310,310,rad(0,-50,180,'#fff6c6','#ffd783','#d38a43'))
   for(let i=0;i<20;i++)sparkle(sin(i*481)*125,-49+cos(i*39)*120,7,cream)
   let b=exp(-(((t-8.57)/.068)**2)),meow=go(7.98,8.08)-go(8.36,8.51)
   at(0,-37-8*meow+3*sin(5*t),-.07*go(7.87,8.2)+.04*sin(t*5),1.07,()=>kitten(b,meow))
  })
  for(let [x,y,d] of bits){let h=sat(d/.46)
   alpha(1-h,()=>{
    dot(x,y,23+h*63,null,cream,6*(1-h)+1)
    for(let k=0;k<10;k++){let a=k*2.4+x+y,r=(29+out(h)*(43+24*sin(k)))
     let u=x+r*cos(a),v=y+r*sin(a)+50*h*h
     if(k%2)sparkle(u,v,14*(1-h),chalk,a+h);else star(u,v,10*(1-h),a+h*5,'#be7c32')
    }
   })
  }
 }
 if(t>7.11&&t<7.72)alpha(1-go(7.13,7.72),()=>{
  let h=out((t-7.11)/.64)
  dot(0,-48,45+h*155,null,'#fff3bb',7-6*h)
  for(let k=0;k<15;k++)at(0,-48,TAU*k/15,1,()=>paint('M-3 '+(52+104*h)+' l3 60 l3 -60Z',cream))
 })
 if(t>6.4&&t<7.12)for(let k=0;k<5;k++){let a=TAU*k/5+t; sparkle(cos(a)*61,-48+sin(a)*61,8+4*sin(k+t*12))}
 rect(-246,-296,492,592,null,'#6f3928',6,4)
}
function carton(){
 let enter=sat((t+.103)/.783),d=t-.68,fall=1-enter*enter,
 bounce=d>0?abs(sin(d*10.7))*69*exp(-5*d):0
 let spin=go(1.09,2.27),over=go(4.44,5.34)
 let tilt=.55+.38*spin+.07*over, az=.55*(1-spin)+.09*(spin-over)+fall*.22
 let z=sqrt(max(0,1-tilt*tilt)),scale=.806+.078*spin+.15*over+.064*go(6.3,8.25)
 const cx=360,cy=718-94*(1-spin)-1020*fall-bounce+29*over+5*sin(t*2)
 let u=[cos(az),tilt*sin(az)],v=[-sin(az),tilt*cos(az)]
 let proj=(x,y,h=0)=>[u[0]*x+v[0]*y,u[1]*x+v[1]*y-h*z]
 let plane=(pos,U,V,fn)=>save(()=>{if(abs(U[0]*V[1]-U[1]*V[0])>.0005){g.transform(...U,...V,...pos);fn()}})
 alpha(.18+.75*enter,()=>at(360,891-61*spin+30*over,0,1,()=>{g.scale(1,.41+.81*spin);dot(0,0,353,rad(0,0,353,'#1c5146ae','#2060527e','#26676300'))}))
 at(cx,cy,.06*sin(d*14)*exp(-max(0,d)*4)*(d>=0?1:0)-.11*fall,scale,()=>{
  let flatten=d>=0?.09*sin(d*24)*exp(-d*9):0;g.scale(1+flatten,1-flatten)
  plane(proj(-250,300),u,[0,z],()=>pic(front))
  plane(proj(250,300),[-v[0],-v[1]],[0,z],()=>pic(side))
  if(t>=5.12)plane([0,0],u,v,()=>{board()
   alpha(.65*(1-go(5.56,6.24)),()=>rect(-250,-300,500,600,'#59301b'))})
  for(let i of [2,3,0,1]){
   const side=i>1, sign=i%2?-1:1
   const start=[5.11,5.22,5.5,5.62][i],p=go(start,start+.61)
   const angle=p*2.09+.107*sin(max(0,t-start-.51)*13)*exp(-max(0,t-start-.51)*4)
   const U=side?v:u,V=side?u:v
   let B=[V[0]*sign*cos(angle),V[1]*sign*cos(angle)-z*sin(angle)]
   let pos=side?proj(-250*sign,-300):proj(-250,-300*sign)
   plane(pos,U,B,()=>{
    if(cos(angle)>0)pic(flaps[i]);else pic(inner[side?1:0])
   })
  }
  let peel=go(4.82,5.14)
  if(peel<1)plane([0,0],u,v,()=>{
   let len=500*(1-peel);save(()=>{g.rotate(PI/2);tape(-33,-250,len?66:0,len)})
   if(peel>0)paint('M'+(250-len)+' -33 l-37 -52 l-14 39 v66 l51 13Z','#ffe1a7',ink,2)
  })
 })
 if(d>=0&&d<.78)for(let k=0;k<12;k++){
  let sign=k%2?1:-1,h=sat(d/.75),x=360+sign*(130+out(h)*(125+55*sin(k))),y=870-80*cos(k*5)-sin(h*PI)*(90+90*cos(k))+100*h*h
  if(k%3)star(x,y,(12+9*sin(k*7))*(1-h),sign*h*6);else sparkle(x,y,30*(1-h))
 }
 let lift=go(1.2,2.02),leave=go(4.35,5.08)
 let cardS=mix(scale*.55,1.045,lift)-.38*leave
 at(cx+leave*535,cy-lift*37-leave*640,az-.18+.145*lift+.78*leave+.015*sin(t*3),cardS,()=>{
  g.scale(1,mix(tilt,1,lift));shadow('#46231266',4+16*lift,4+20*lift,4);pic(letter,-302,-216)
 })
}
