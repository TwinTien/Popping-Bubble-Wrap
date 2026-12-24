// Simulates a nylon dome losing its air under a rolling fingertip, then photographs the creases.
// Output: public/assets/film/. Runs one mold per worker.
import { deflateSync } from 'node:zlib'
import { writeFileSync, mkdirSync } from 'node:fs'
import { availableParallelism } from 'node:os'
import { Worker, isMainThread, workerData } from 'node:worker_threads'
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)), step=(a,b,v)=>{const k=clamp((v-a)/(b-a));return k*k*(3-2*k)}
function rng(seed){return()=>{seed|=0;seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
// Position-based film: a pinned dome loses its air, a fingertip flattens it, then it relaxes.
function collapse({seed=1,spacing=.035,dome=.5,bend=.08,push=[.1,.1],steps=330,relax=70,floor=0,finger=.5,pokes=3,drag=.35,spring=.0}={}){
  const rand=rng(seed), P=[], id=new Map(), row=spacing*Math.sqrt(3)/2, n=Math.ceil(1/row)+1
  const shape=r=>dome*Math.pow(Math.max(0,1-Math.pow(r,3.2)),.55)
  for(let j=-n;j<=n;j++)for(let i=-n*2;i<=n*2;i++){let x=(i+(j&1?.5:0))*spacing,y=j*row,r=Math.hypot(x,y);if(r>1+spacing*.95)continue
    if(r>1-spacing*.45){x/=r;y/=r;r=1}
    id.set(j+','+i,P.length);P.push([x,y,shape(r),r>=1?0:1])}
  const T=[]
  for(let j=-n;j<=n;j++)for(let i=-n*2;i<=n*2;i++){const o=j&1?1:0,a=id.get(j+','+i),b=id.get(j+','+(i+1)),c=id.get((j+1)+','+(i+o)),d=id.get((j+1)+','+(i+o-1))
    if(a!=null&&b!=null&&c!=null)T.push([a,b,c]);if(a!=null&&c!=null&&d!=null)T.push([a,c,d])}
  const N=P.length,X=new Float64Array(N*3),V=new Float64Array(N*3),O=new Float64Array(N*3),W=P.map(p=>p[3])
  P.forEach((p,k)=>{X[k*3]=p[0];X[k*3+1]=p[1];X[k*3+2]=p[2]})
  const E=new Map(), key=(a,b)=>a<b?a+'_'+b:b+'_'+a
  for(const [a,b,c] of T)for(const [p,q,o] of [[a,b,c],[b,c,a],[c,a,b]]){const k=key(p,q);(E.get(k)??E.set(k,{p,q,o:[]}).get(k)).o.push(o)}
  const C=[],len=(a,b)=>Math.hypot(X[a*3]-X[b*3],X[a*3+1]-X[b*3+1],X[a*3+2]-X[b*3+2])
  for(const e of E.values()){C.push([e.p,e.q,len(e.p,e.q),1]);if(e.o.length===2)C.push([e.o[0],e.o[1],len(e.o[0],e.o[1]),bend])}
  for(let k=0;k<N;k++)if(W[k])for(let c=0;c<3;c++)X[k*3+c]+=(rand()-.5)*spacing*.35
  const dt=1/60, turn=rand()*6.28, each=steps/pokes
  // Each poke lands somewhere else and smears the film sideways, as a rolling fingertip does.
  const path=Array.from({length:pokes},(_,k)=>{const a=turn+k*2.4+rand(),d=k?.3+.25*rand():.1+.15*rand(),b=rand()*6.28;return {x:Math.cos(a)*d+(k?0:push[0]),y:Math.sin(a)*d+(k?0:push[1]),dx:Math.cos(b)*drag,dy:Math.sin(b)*drag}})
  for(let s=0;s<steps+relax;s++){
    const which=Math.min(pokes-1,Math.floor(s/each)),u=s/each-which,go=path[which],smear=step(.35,.95,u)
    const down=step(0,.4,u)*(1-step(.93,1,u)),tip=s<steps?dome+.3-(dome+.3-.015)*down:9
    const tx=go.x+go.dx*smear,ty=go.y+go.dy*smear,mx=u>.35&&u<.95?go.dx/(each*.6)*1.2:0,my=u>.35&&u<.95?go.dy/(each*.6)*1.2:0
    for(let k=0;k<N;k++){if(!W[k]){O[k*3]=X[k*3];O[k*3+1]=X[k*3+1];O[k*3+2]=X[k*3+2];continue}
      V[k*3+2]-=(s<steps?2.6:.5)*dt
      for(let c=0;c<3;c++){O[k*3+c]=X[k*3+c];V[k*3+c]*=.94;X[k*3+c]+=V[k*3+c]*dt}}
    for(let it=0;it<11;it++){
      const flip=it&1
      for(let q=0;q<C.length;q++){const [a,b,l,k]=C[flip?C.length-1-q:q],w=W[a]+W[b];if(!w)continue
        const dx=X[a*3]-X[b*3],dy=X[a*3+1]-X[b*3+1],dz=X[a*3+2]-X[b*3+2],d=Math.hypot(dx,dy,dz)||1e-9,f=(d-l)/d*k/w
        if(W[a]){X[a*3]-=dx*f;X[a*3+1]-=dy*f;X[a*3+2]-=dz*f}
        if(W[b]){X[b*3]+=dx*f;X[b*3+1]+=dy*f;X[b*3+2]+=dz*f}}
      for(let k=0;k<N;k++){if(!W[k])continue
        const x=X[k*3]-tx,y=X[k*3+1]-ty,d2=x*x+y*y,R=1.1
        // Rounded fingertip.
        if(d2<finger*finger){const top=tip+(R-Math.sqrt(R*R-d2));if(X[k*3+2]>top){X[k*3+2]=top;if(!it){X[k*3]+=mx;X[k*3+1]+=my}}}
        if(X[k*3+2]<floor)X[k*3+2]=floor
        const r=Math.hypot(X[k*3],X[k*3+1]);if(r>1){X[k*3]/=r;X[k*3+1]/=r}}
    }
    for(let k=0;k<N*3;k++)V[k]=(X[k]-O[k])/dt*.97
  }
  return {X,T,N}
}
// Render the film as overlapping reflective sheets under window light. Returns premultiplied float layers.
function render({X,T,N},{size=256,ss=2,sharp=.2,haze=0,gloss=1,shade=.3,ringSeed=1,radius=.9,tint=null}={}){
  const S=size*ss,add=new Float32Array(S*S),dark=new Float32Array(S*S),veil=new Float32Array(S*S)
  const vn=new Float64Array(N*3),fn=[]
  for(const [a,b,c] of T){const ux=X[b*3]-X[a*3],uy=X[b*3+1]-X[a*3+1],uz=X[b*3+2]-X[a*3+2],vx=X[c*3]-X[a*3],vy=X[c*3+1]-X[a*3+1],vz=X[c*3+2]-X[a*3+2]
    let nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx;fn.push([nx,ny,nz]);for(const k of [a,b,c]){vn[k*3]+=nx;vn[k*3+1]+=ny;vn[k*3+2]+=nz}}
  for(let k=0;k<N;k++){const l=Math.hypot(vn[k*3],vn[k*3+1],vn[k*3+2])||1;for(let c=0;c<3;c++)vn[k*3+c]/=l}
  const box=(x,a,b,s)=>step(a-s,a+s,x)*(1-step(b-s,b+s,x))
  const env=(rx,ry,rz)=>{ // direction of reflected view ray; y down
    if(rz<-.2)return .05
    const u=rx/(1+rz),v=ry/(1+rz)
    return 1.35*box(u,-.62,-.2,.05)*box(v,-.72,-.24,.05)*(1-.55*box(u,-.42,-.395,.012)) // window
      +.5*box(u,.22,.5,.08)*box(v,.12,.75,.08) // fill
      +.16*step(.5,-.8,v)+.05}
  // Flat film is perfectly clear: only light beyond what a level sheet reflects counts.
  const level=env(0,0,1)
  const px=x=>(x*radius+1)/2*S
  T.forEach(([a,b,c],t)=>{const ax=px(X[a*3]),ay=px(X[a*3+1]),bx=px(X[b*3]),by=px(X[b*3+1]),cx=px(X[c*3]),cy=px(X[c*3+1])
    const area=(bx-ax)*(cy-ay)-(by-ay)*(cx-ax);if(Math.abs(area)<1e-6)return
    const f=fn[t],fl=Math.hypot(...f)||1
    const x0=Math.max(0,Math.floor(Math.min(ax,bx,cx))),x1=Math.min(S-1,Math.ceil(Math.max(ax,bx,cx))),y0=Math.max(0,Math.floor(Math.min(ay,by,cy))),y1=Math.min(S-1,Math.ceil(Math.max(ay,by,cy)))
    for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){const qx=x+.5,qy=y+.5
      const w1=((qx-ax)*(cy-ay)-(qy-ay)*(cx-ax))/area,w2=((bx-ax)*(qy-ay)-(by-ay)*(qx-ax))/area,w0=1-w1-w2
      if(w0<0||w1<0||w2<0)continue
      let nx=(vn[a*3]*w0+vn[b*3]*w1+vn[c*3]*w2)*(1-sharp)+f[0]/fl*sharp,ny=(vn[a*3+1]*w0+vn[b*3+1]*w1+vn[c*3+1]*w2)*(1-sharp)+f[1]/fl*sharp,nz=(vn[a*3+2]*w0+vn[b*3+2]*w1+vn[c*3+2]*w2)*(1-sharp)+f[2]/fl*sharp
      const l=Math.hypot(nx,ny,nz)||1;nx/=l;ny/=l;nz/=l;if(nz<0){nx=-nx;ny=-ny;nz=-nz}
      const e=Math.max(0,env(2*nz*nx,2*nz*ny,2*nz*nz-1)-level),fr=.42+.58*(1-nz)**2.2,k=y*S+x
      add[k]+=e*fr*gloss;veil[k]=1-(1-veil[k])*(1-haze-.16*step(.25,.9,1-nz));dark[k]=1-(1-dark[k])*(1-shade*(1-nz)**.9*step(-.6,.9,nx*.6+ny*.8+.1))}
  })
  // Welded ring: a flat double seam with a slightly irregular outline.
  const rand=rng(ringSeed*77),wob=Array.from({length:7},()=>[rand()*6.28,(rand()-.5)*.012]),lit=Array.from({length:5},()=>[rand()*6.28,rand()])
  for(let y=0;y<S;y++)for(let x=0;x<S;x++){const u=(x+.5)/S*2-1,v=(y+.5)/S*2-1,r=Math.hypot(u,v),th=Math.atan2(v,u);if(r>1||r<radius-.08)continue
    let R=radius+.025;wob.forEach(([p,a],k)=>R+=a*Math.sin(th*(k+2)+p));let l=.35;lit.forEach(([p,a],k)=>l+=.32*a*Math.cos(th*(k+1)+p))
    l=clamp(l+.25*Math.cos(th+2.3),.1,1.1)
    const k=y*S+x,g=(c,w)=>Math.exp(-(((r-c)/w)**2))
    add[k]=add[k]*(r>R?0:1)+.62*l*g(R-.022,.011)+.42*(1.15-l)*g(R+.022,.009);dark[k]=Math.max(dark[k]*(r>R?0:1),.2*g(R,.014)+.13*g(R+.04,.014));if(r>R+.03)veil[k]=0;else if(r>R-.03)veil[k]=Math.max(veil[k],.03)}
  const out=new Uint8ClampedArray(size*size*4),base=tint||[232,250,250],low=tint?tint.map(v=>v*.25):[14,58,74]
  for(let y=0;y<size;y++)for(let x=0;x<size;x++){let A=0,D=0,H=0;for(let j=0;j<ss;j++)for(let i=0;i<ss;i++){const k=(y*ss+j)*S+x*ss+i;A+=1-Math.exp(-1.25*add[k]);D+=dark[k];H+=veil[k]}
    const q=ss*ss,w=clamp(A/q),d=D/q*(1-w),h=H/q*(1-w)*(1-D/q),al=w+d+h,k=(y*size+x)*4
    for(let c=0;c<3;c++)out[k+c]=(255*w+low[c]*d+base[c]*h)/(al||1);out[k+3]=255*clamp(al)}
  return out
}
function png(data,w,h=w){const crcT=Array.from({length:256},(_,n)=>{for(let k=0;k<8;k++)n=n&1?0xEDB88320^n>>>1:n>>>1;return n>>>0}),crc=b=>{let c=~0;for(const x of b)c=crcT[(c^x)&255]^c>>>8;return ~c>>>0}
  const ch=(t,d)=>{const b=Buffer.concat([Buffer.from(t),d]),l=Buffer.alloc(4),c=Buffer.alloc(4);l.writeUInt32BE(d.length);c.writeUInt32BE(crc(b));return Buffer.concat([l,b,c])}
  const h0=Buffer.alloc(13);h0.writeUInt32BE(w);h0.writeUInt32BE(h,4);h0[8]=8;h0[9]=6;const raw=Buffer.alloc(h*(w*4+1));for(let y=0;y<h;y++)Buffer.from(data.buffer,y*w*4,w*4).copy(raw,y*(w*4+1)+1)
  return Buffer.concat([Buffer.from([137,80,78,71,13,10,26,10]),ch('IHDR',h0),ch('IDAT',deflateSync(raw)),ch('IEND',Buffer.alloc(0))])}
const molds = [
  {seed:22,dome:.52,bend:.9,drag:.55},{seed:23,dome:.5,bend:.7,drag:.6},{seed:24,dome:.55,bend:.85,drag:.5},
  {seed:26,dome:.52,bend:.75,drag:.65},{seed:7,dome:.5,bend:.8,drag:.45},{seed:25,dome:.48,bend:.9,drag:.6},{seed:31,dome:.52,bend:.85,drag:.6},
]
// Large colored domes reuse three molds with shadows in their own ink.
const large = {1:['vi',[190,105,20]],4:['en',[200,50,100]],5:['zh-Hans',[95,45,190]]}
const look = {gloss:3.4,shade:.6}
if (isMainThread) {
  mkdirSync(new URL('../public/assets/film/', import.meta.url), {recursive:true})
  const queue = molds.map((_,i) => i)
  const next = () => {
    const i = queue.shift()
    if (i !== undefined) new Worker(new URL(import.meta.url), {workerData:i}).on('exit', next)
  }
  for (let i=0;i<Math.max(1,Math.min(molds.length,availableParallelism()-1));i++) next()
} else {
  const i = workerData, film = collapse(molds[i])
  const save = (name,size,options) => writeFileSync(new URL('../public/assets/film/'+name+'.png', import.meta.url), png(render(film,{size,ringSeed:i+1,...look,...options}),size))
  save('husk'+i,160)
  if (large[i]) save('husk-'+large[i][0],440,{tint:large[i][1],shade:.75})
}
