/* Original music-box cue, paper foley, bubble and toy cat synthesis.
   48 kHz signed stereo interleaved, internal concept render. */
const fs=require('fs'),sr=48000,L=new Float32Array(sr*10),R=new Float32Array(L.length)
const {sin,cos,PI,exp,min,max,tanh,pow}=Math, tau=2*PI
let seed=556
const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/2147483648-1)
function track(start,len,pan,func){
 let offset=Math.round(sr*start)
 let left=Math.sqrt(.5-pan*.5),right=Math.sqrt(.5+pan*.5)
 for(let n=0,j=offset;n<len*sr&&j<L.length;n++,j++){
  let v=func(n/sr,n)*min(1,(len*sr-n)/140)
  L[j]+=v*left;R[j]+=v*right
 }
}
function chime(a,key,vol=.16,len=1.75,p=0){
 let f=440*2**((key-69)/12)
 track(a,len,p,t=>{
  let z=t*f*tau
  return vol*(1-exp(-t*330))*(exp(-t*4.4/len)*(.77*sin(z)+.22*sin(z*1.0032))+.31*exp(-t*9)*sin(2.014*z)+.14*exp(-t*15)*sin(3.949*z)+.08*exp(-t*49)*sin(5.48*z))
 })
}
function chord(a,notes,len=1.8){
 notes.forEach((n,i)=>{chime(a+.044*i,n,.075,len,i*.25-.36)
 track(a+.05*i,len,.35-.15*i,t=>.026*sin(tau*t*440*2**((n-69)/12))*sin(PI*t/len)**2)})
}
chime(.023,83,.22,1.64,-.2);chime(.396,79,.19,1.53,.22)
chord(.712,[48,55,64]);chord(2.03,[53,60,64]);chord(3.39,[52,59,67]);chord(4.76,[50,57,65]);chord(6.13,[55,62,69]);chord(7.49,[53,60,67]);chord(8.94,[48,55,60,64],1.42)
for(let [i,n] of [[0,76],[1,79],[2,81],[4,84],[5,81],[6,79],[8,76],[9,74],[10,72],[12,74],[13,76],[14,79],[16,83],[17,86],[18,84]]){
 chime(.715+i*.342,n,.139,1.55,.22*cos(i))
}
for(let [i,n] of [72,76,79,84,88,91].entries())chime(6.05+i*.09,n,.096,1.34,-.52+.2*i)
for(let [i,n] of [79,84,88].entries())chime(9.04+i*.139,n,.145,1.11,-.2+.18*i)
function rustle(a,len,gain,pan,grain,lp){
 let b=0,c=0
 track(a,len,pan,(t,n)=>{
  b+=lp*(rand()-b);c+=.016*(b-c)
  return gain*(b-c)*sin(PI*t/len)**1.5*(.63+.22*sin(grain*t)+.2*sin(grain*t*2.35))
 })
}
function bump(a,str,p){
 track(a,.32,p,t=>str*(1-exp(-t*800))*exp(-t*23)*(sin(tau*(83*t+2.5*(1-exp(-t*38))))+.31*sin(tau*189*t)+.11*rand()*exp(-t*85)))
 rustle(a,.124,str*.8,p,345,.37)
}
rustle(.12,.56,.26,-.1,32,.08);bump(.68,.55,0);bump(.945,.11,.1)
rustle(1.22,.63,.25,-.18,67,.29);rustle(1.42,.33,.1,.1,172,.5)
rustle(4.86,.6,.32,.55,52,.16);rustle(5.324,.32,.36,0,282,.65)
for(let i=0;i<34;i++)rustle(5.327+.009*i,.017,.33+rand()*.21,.6*i/34-.3,244,.84)
for(let [i,p] of [0,.13,.39,.53].entries()){
 rustle(5.59+p,.43,.25,i%2?.45:-.45,45,.14);bump(6.04+p,.115,i%2?.45:-.45)
}
function bubble(a,f,vol,p){
 let z=0,h=0
 track(a,.16,p,t=>{
  z+=tau*f*(.76+2.5*exp(-t*164)+.192*sin(t*41))/sr
  h+=.57*(rand()-h)
  return vol*(1-exp(-2900*t))*(exp(-42*t)*(sin(z)+.3*sin(z*1.995))+.55*exp(-148*t)*h+.22*sin(t*863)*exp(-24*t))
 })
 rustle(a,.043,.2,p,730,.58)
}
for(let [i,d] of [7.12,7.25,7.34,7.43,7.54,7.61,7.69,7.76,7.84].entries())bubble(d+.5,[355,462,387,508,433,492,528,524,612][i],i?.39:.61,.33*sin(i*2.5))
let phase=0
track(8.485,.592,.08,t=>{
 let v=t/.592
 let f=476+346*(1-exp(-16*v))-407*v**1.66+15*sin(45*t)+3*rand()
 phase+=tau*f/sr
 let nas=exp(-v*11)
 return .245*(1-exp(-24*v))*(1-v**2.7)*(.88*sin(phase)+(.4-.28*nas)*sin(phase*2+.23)+.19*sin(phase*3)+.062*sin(phase*4)+.024*rand())
})
for(let i=0;i<L.length;i++){
 const v=(a,t)=>a[i-Math.round(t*sr)]||0
 L[i]+=.098*v(R,.075)+.067*v(L,.158)+.04*v(R,.206)
 R[i]+=.097*v(L,.089)+.072*v(R,.142)+.039*v(L,.221)
}
let buf=Buffer.alloc(L.length*4),peak=0
for(let i=0;i<L.length;i++)peak=max(peak,Math.abs(L[i]),Math.abs(R[i]))
for(let i=0;i<L.length;i++)for(let j=0;j<2;j++){
 let y=1.32*(j?R[i]:L[i])/peak
 buf.writeInt16LE(Math.round(31600*tanh(y)*min(1,(L.length-i)/14400)),4*i+2*j)
}
fs.writeFileSync('music.pcm',buf)
