/* Gamejam11, office. Original procedural artwork and motion for Bao's concept.
   Canvas and FFmpeg from the existing project preview tools. Windows system
   typefaces used for rendered video only. Run from this directory with Node. */
const {createCanvas, Path2D}=require('../popspell-animatic/node_modules/@napi-rs/canvas')
const fs=require('fs'), {spawn}=require('child_process')
const {sin,cos,PI,min,max,sqrt,pow,abs,exp,round,floor}=Math, TAU=PI*2
const W=1080,H=1920,S=1.5, fps=30, duration=16.8
let master=createCanvas(W,H),g=master.getContext('2d'),t=0,seed=10
const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
const sat=x=>max(0,min(1,x)),mix=(a,b,x)=>a+(b-a)*x,smooth=x=>sat(x)**2*(3-2*sat(x)),go=(a,b)=>smooth((t-a)/(b-a)),out=x=>1-(1-sat(x))**3
const ink='#603525',cream='#fff2c7',orange='#ec7443',blue='#31899b',gold='#ffca49',chalk='#fff9df'
const comic='Comic Sans MS',pen='Segoe Print'
function save(fn){g.save();fn();g.restore()}
function at(x,y,a,s,fn){if(s<.0001)return;save(()=>{g.translate(x,y);g.rotate(a);g.scale(s,s);fn()})}
function alpha(v,fn){if(v>.001)save(()=>{g.globalAlpha*=sat(v);fn()})}
function shadow(c,r,y=0,x=0){g.shadowColor=c;g.shadowBlur=r*S;g.shadowOffsetY=y*S;g.shadowOffsetX=x*S}
function paint(p,c,b,w=2){if(typeof p=='string')p=new Path2D(p);if(c){g.fillStyle=c;g.fill(p)}if(b){g.strokeStyle=b;g.lineWidth=w;g.stroke(p)}}
function rect(x,y,w,h,c,b,l=2,r=0){let p=new Path2D();p.roundRect(x,y,w,h,r);paint(p,c,b,l)}
function oval(x,y,rx,ry,c,b,w,a=0){let p=new Path2D();p.ellipse(x,y,rx,ry,a,0,TAU);paint(p,c,b,w)}
function dot(x,y,r,c,b,w){oval(x,y,r,r,c,b,w)}
function line(x,y,u,v,c,w=2){g.beginPath();g.moveTo(x,y);g.lineTo(u,v);g.strokeStyle=c;g.lineWidth=w;g.stroke()}
function grad(z,colors){colors.forEach((c,i)=>z.addColorStop(i/(colors.length-1),c));return z}
function lin(x,y,u,v,...cs){return grad(g.createLinearGradient(x,y,u,v),cs)}
function rad(x,y,r,...cs){return grad(g.createRadialGradient(x,y,0,x,y,r),cs)}
function text(msg,x,y,size,c,f=comic,stroke,w=2){g.font='bold '+size+'px "'+f+'","Segoe UI"';g.textAlign='center';g.textBaseline='middle';if(stroke){g.lineWidth=w;g.strokeStyle=stroke;g.strokeText(msg,x,y)}g.fillStyle=c;g.fillText(msg,x,y)}
function still(w,h,fn,q=S){let temp=createCanvas(round(w*q),round(h*q)),prev=g;g=temp.getContext('2d');g.scale(q,q);g.lineJoin=g.lineCap='round';fn();g=prev;return temp}
function pic(img,x=0,y=0,w=img.width/S,h=img.height/S){g.drawImage(img,x,y,w,h)}
function sparkle(x,y,r,c=chalk,a=0){at(x,y,a,r,()=>paint('M0 -1 Q.09 -.09 .8 0 Q.09 .09 0 1 Q-.09 .09 -.8 0 Q-.09 -.09 0 -1',c))}
function star(x,y,r,a=0,b=ink){at(x,y,a,r/32,()=>{
 const p='M-5 -27 Q0 -37 5 -27 L12 -13 L27 -11 Q38 -10 30 -2 L18 9 L21 24 Q23 34 14 29 L0 21 L-15 29 Q-23 33 -21 23 L-18 9 L-30 -2 Q-38 -10 -27 -11 L-12 -13Z'
 paint(p,lin(0,-28,0,30,'#fff5a2',gold,'#f49437'),b,3)
 paint('M-24 -6 L-9 -9 L-2 -23',null,cream,4)
})}
function heart(x,y,r,a=0){at(x,y,a,r/30,()=>paint('M0 -11 C-21 -41 -54 -7 0 27 C54 -7 21 -41 0 -11','#ec6549',ink,2))}
function stamp(x,y,s,a,c,sym){at(x,y,a,s,()=>{
 rect(-44,-53,88,106,cream,ink,1)
 for(let i=-36;i<44;i+=12)for(let j of [-53,53])dot(i,j,5,cream)
 for(let i=-47;i<53;i+=12)for(let j of [-44,44])dot(j,i,5,cream)
 rect(-38,-47,76,94,c,'#ac764c',1)
 rect(-33,-42,66,84,null,cream,1)
 if(sym)star(0,-5,23,.2);else {
 dot(14,-19,10,cream)
 paint('M-32 26 L-8 -13 L9 15 L19 0 L32 26Z',cream)
 }
 line(-17,32,17,32,cream,3)
})}
function post(x,y,s,a,c){at(x,y,a,s,()=>{dot(0,0,32,null,c,2);dot(0,0,26,null,c,1.5)
 for(let i of [-9,0,9])at(0,i,0,1,()=>paint('M25 0 C50 -20 63 15 90 -3',null,c,2.5))
 text('06',0,0,23,c);line(-13,-14,13,-14,c,2);line(-13,15,13,15,c,2)
})}
const bg=still(720,1280,()=>{
 rect(0,0,720,1280,rad(325,635,840,'#cbefbc','#71d7bf','#38aba9','#186584'))
 for(let [x,y,a,c] of [[-96,53,-.23,'#478fa3'],[779,24,.27,'#348394'],[5,1340,.27,'#38929c'],[748,1289,-.25,'#3c8b99']]){
  at(x,y,a,1,()=>{rect(-195,-183,390,366,c,'#2f7287',3,24);g.setLineDash([12,9]);rect(-179,-168,358,336,null,'#acd2c790',3,14);g.setLineDash([])})
 }
 at(689,37,.23,1,()=>{stamp(-25,4,.95,0,'#74ada7');post(-49,10,1,0,'#23516caa')})
 at(55,1215,.29,1,()=>{stamp(-27,12,1.2,0,'#efac62',true);post(-46,10,1.2,-.2,'#2b596a99')})
 at(680,1240,-.22,1,()=>{rect(-115,-66,230,140,'#67b5b6','#275971',3,10);paint('M-112 -63 L-9 16 Q0 24 10 16 L112 -63',null,'#275971',3);heart(0,9,23)})
 for(let i=0;i<160;i++){let x=rand()*720,y=rand()*1280;dot(x,y,rand()*2.8+.6,'#fff5c554')}
 for(let [x,y,a] of [[15,340,.34],[678,945,-.16],[81,1048,.32],[648,430,-.24]])at(x,y,a,.8,()=>{g.setLineDash([8,10]);paint('M-120 60 C-16 44 75 -34 12 -10 C-35 8 15 52 125 -28',null,'#f4f8d878',3)})
})
const grain=still(720,1280,()=>{
 const data=g.createImageData(W,H),d=data.data
 for(let i=0;i<d.length;i+=4){const c=rand()<.5?255:0;d[i]=d[i+1]=d[i+2]=c;d[i+3]=rand()*18}
 g.putImageData(data,0,0)
})
function candy(x,y,a,s){at(x,y,a,s,()=>{
 for(let k of [-1,1])save(()=>{g.scale(k,1);paint('M13 0 L36 -15 L40 -5 L37 1 L41 12 L37 17Z','#fb8b66',ink,2);line(17,0,35,5,'#c3482c',2)})
 dot(0,0,20,'#fff1c8',ink,3)
 for(let i=0;i<6;i++)at(0,0,i*PI/3,1,()=>paint('M0 0 Q-2 -11 10 -16 A19 19 0 0 1 17 -8 Q9 -11 0 0','#eb6347'))
 oval(-7,-11,6,3,'#ffffffb0',null,0,-.5)
})}
function atmosphere(){
 pic(bg)
 for(let [x,y,k] of [[36,194,0],[97,85,1],[667,204,1],[613,97,0]]){
 at(x,-6,.055*sin(t*2.7+x)+.026*sin(t*4.3),1,()=>{line(0,0,0,y,'#6b4230',5);line(-.6,0,-.6,y,cream,2);if(k)star(0,y,25,.18*sin(t*3+x));else candy(0,y,.38*sin(t*2+x),.9)})}
 for(let i=0;i<40;i++){let x=(i*311%705)+12+9*sin(i+t),y=1280-((i*121+t*(8+i%11))%1280)
 alpha(.46+.36*sin(i*233+t*3),()=>i%3?sparkle(x,y,4+i%12):dot(x,y,3,cream))}
}
const logo=still(640,252,()=>{
 g.translate(320,89)
 const msg=[...'Bụp Bụp!'],widths=[74,62,64,29,74,62,64,37]
 let start=-233
 const letters=msg.map((m,i)=>{let x=start+widths[i]/2;start+=widths[i];return [m,x,23*(x/227)**2,.18*x/230+sin(i*4)*.04]})
 for(let j=0;j<4;j++)for(let [m,x,y,a] of letters)at(x,y,a,1,()=>{
  text(m,0,[10,6,0,0][j],104,[ink,'#bf6128',gold,lin(0,-44,0,44,'#fff7a4','#ffdc67','#ffab37')][j],comic,[ink,'#8f4424',ink,'#ffdc78'][j],[17,12,10,2][j])
 })
 at(0,118,-.025,1,()=>{
  for(let d of [-1,1])save(()=>{g.scale(d,1);paint('M130 -18 L198 -25 L186 0 L199 24 L131 25Z','#df9a55',ink,3)})
  paint('M-157 -31 Q0 -19 157 -31 L157 21 Q0 34 -157 21Z',lin(0,-26,0,26,'#fff6d6','#ffdda0'),ink,3)
  text('HỘP QUÀ KÝ ỨC',0,2,27,ink,'Segoe UI')
  for(let d of [-128,128])dot(d,0,4,orange)
 })
})
function heading(){
 let k=go(4.75,6.3)
 at(360,199-30*k+sin(t*2)*3,-.013+.012*sin(t*1.9),.99-.19*k+.055*exp(-(((t-.77)/.085)**2)),()=>{
  save(()=>{shadow('#12435460',7,6);pic(logo,-320,-126)})
  sparkle(-257,-29,19+5*sin(t*4));sparkle(251,-7,12+4*sin(t*4))
 })
}
const letter=still(604,432,()=>{
 g.translate(302,216)
 rect(-289,-200,578,400,lin(-120,-200,80,212,'#fffadd','#fff1cc','#f7dca7'),ink,4,15)
 save(()=>{g.setLineDash([23,24]);for(let i=0;i<2;i++){g.lineDashOffset=i*23.5;rect(-276,-187,552,374,null,i?'#3e91a0':'#e77551',8,9)}})
 rect(-263,-173,526,346,null,'#c48c5780',1.4,5)
 for(let y=-51;y<142;y+=60)line(-234,y,232,y,'#88b2af70',1.5)
 stamp(210,-115,.72,.12,'#70b7b6',true);post(159,-102,.87,-.15,'#7d5137bc')
 at(-55,-104,-.026,1,()=>text('Gửi tớ khi lớn lên,',0,0,36,ink,pen))
 at(-4,-5,-.015,1,()=>{
  text('Tớ gói cả tuổi thơ',0,-13,43,'#215875',pen)
  text('cho cậu đấy!',0,50,43,'#215875',pen)
 })
 at(74,126,-.048,1,()=>{
  text('Tớ, năm 6 tuổi',0,0,32,ink,pen)
  paint('M-114 27 Q-10 18 107 26',null,'#d18a48',3)
 })
 heart(231,107,20,.18)
 at(-179,109,-.15,.97,()=>{
  paint('M-37 -4 L-38 -36 L-16 -22 Q0 -28 14 -22 L34 -38 L35 -8 C63 50 -61 48 -37 -4Z',null,'#9c602f',4)
  for(let j of [-1,1]){dot(16*j,0,3,ink);for(let v of [-1,1])line(27*j,9,51*j,10+v*6,ink,2)}
  paint('M-11 9 Q-4 18 0 8 Q4 18 11 9',null,ink,2.6);dot(0,6,3,orange)
 })
 star(-108,88,12,.3)
 for(let i=0;i<3100;i++)dot(rand()*564-282,rand()*390-195,.35+rand()*.7,'#8b4d2115')
})
