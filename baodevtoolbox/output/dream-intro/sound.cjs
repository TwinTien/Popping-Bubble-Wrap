/* Original music-box cue, paper foley, bubble and toy cat synthesis.
   48 kHz signed stereo interleaved, internal concept render. */
const fs=require('fs'),sr=48000,L=new Float32Array(sr*16.8),R=new Float32Array(L.length)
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
/* Continuous original lullaby. City, rustle of sheets, tap, dream, water and twine. */
function air(start,len,gain,pan,lp){
 let a=0,b=0,c=0
 track(start,len,pan,(t,n)=>{
  a+=lp*(rand()-a); b+=lp*(a-b); c+=.009*(b-c)
  return (b-.73*c)*gain*(.75+.12*sin(t*3.72)+.13*sin(t*1.9)) * min(1,t*3,(len-t)*1.4)
 })
}
for(let pan of [-.68,.68]){
 air(0,5.88,.38,pan,.021)
 air(6.26,8.48,.148,pan,.084)
}
for(let i=0;i<75;i++){
 let f=290+375*(1+rand()),z=0
 track(6.69+i*.083,.11,rand()*.75,t=>{
 z+=tau*f*(1+t*3)/sr
 return .014*(1-exp(-250*t))*exp(-30*t)*sin(z)
 })
}
rustle(.69,1.28,.11,-.45,11,.099)
rustle(3.49,1.15,.17,.15,13,.11)
rustle(4.04,1.54,.095,-.34,9,.14)
bump(2.478,.12,.04)
chime(2.48,91,.075,.31)
let origin=2.535,beat=.47
for(let [i,n] of [[0,72],[1,76],[2,79],[3,81],[4,79],[6,76],[8,74],[9,76],[10,79],[11,84],[12,83],[13,81],[14,79],[16,76],[17,79],[18,81],[19,84],[20,79],[22,76],[23,74],[24,72],[25,76],[26,79],[27,84],[28,79],[29,76]]){
 let start=origin+beat*i
 chime(start,n,i<8?.176:.142,2.45,.25*sin(i))
 if(i>=8)chime(start+.024,n-12,.053,2.21,-.28)
 if(i==3||i===14||i===27)chime(start+.021,n+12,.037,2.1,.22)
}
for(let [i,n] of [[0,[48,55,64]],[4,[45,52,60]],[8,[41,48,57]],[12,[43,50,59]],[16,[45,52,60]],[20,[41,48,57]],[24,[48,55,64]],[28,[48,55,60]]]){
 chord(origin+beat*i,n,2.74)
 if(i>=8)for(let [j,k] of n.entries()){
 track(origin+beat*i,2.6,j*.4-.45,t=>.041*sin(PI*t/2.6)**2*sin(tau*t*440*2**((k+12-69)/12)+.08*sin(28*t)))
 }
}
for(let [i,n] of [60,64,67,72,76,79,84,88,91].entries())chime(6.23+i*.093,n,.067,1.89,-.54+.138*i)
rustle(6.25,1.35,.19,.1,17,.055)
rustle(10.33,1.13,.2,.16,41,.097)
for(let i=0;i<23;i++)rustle(11.62+.03*i,.058,.13+.041*rand(),rand()*.52,244,.34)
rustle(11.51,.91,.28,.1,105,.27)
rustle(12.19,.635,.24,-.13,78,.29)
for(let [i,p] of [0,.1,.38,.47].entries()){
 rustle(13+p,.51,.24,i%2?.45:-.45,45,.14);bump(13.56+p,.117,i%2?.45:-.45)
}
for(let [i,n] of [67,72,76,79,84,88].entries())chime(13.535+i*.088,n,.073,1.62,-.55+.2*i)
function bubble(a,f,vol,p){
 let z=0,h=0
 track(a,.16,p,t=>{
  z+=tau*f*(.76+2.5*exp(-t*164)+.192*sin(t*41))/sr
  h+=.57*(rand()-h)
  return vol*(1-exp(-2900*t))*(exp(-42*t)*(sin(z)+.3*sin(z*1.995))+.55*exp(-148*t)*h+.22*sin(t*863)*exp(-24*t))
 })
 rustle(a,.043,.2,p,730,.58)
}
for(let [i,d] of [7.12,7.25,7.34,7.43].entries())bubble(d+8,[355,462,387,508,433,492,528,524,612][i],i?.39:.61,.33*sin(i*2.5))
let phase=0
track(15.965,.592,.08,t=>{
 let v=t/.592
 let f=476+346*(1-exp(-16*v))-407*v**1.66+15*sin(45*t)+3*rand()
 phase+=tau*f/sr
 let nas=exp(-v*11)
 return .17*(1-exp(-24*v))*(1-v**2.7)*(.88*sin(phase)+(.4-.28*nas)*sin(phase*2+.23)+.19*sin(phase*3)+.062*sin(phase*4)+.024*rand())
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
