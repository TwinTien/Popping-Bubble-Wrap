function ripple(x,y,s,k){
 at(x,y,0,s,()=>{
  oval(0,10,388,119,rad(0,0,386,'#093b47bb','#15463d80','#19545400'))
  for(let j=0;j<5;j++){
   let h=((t*.68+j*.2+k)%1)
   alpha(.94*(1-h),()=>{
    let p=new Path2D()
    p.ellipse(0,0,262+h*243,65+h*84,0,0,TAU)
    g.setLineDash([93+j*4,21,139,7,309,13]);g.lineDashOffset=-t*67
    paint(p,null,j%2?'#fff1a2':'#ffce78',5-j*.56)
   })
  }
  for(let j=0;j<10;j++){let a=j*38+t*.88; sparkle(cos(a)*376,sin(a)*102,10*(1+sin(t*4+j)),cream)}
 })
}
function parcel(cx,cy,scale,tilt,az,main,roll=0){
 let z=sqrt(max(0,1-tilt*tilt))
 let u=[cos(az),tilt*sin(az)],v=[-sin(az),tilt*cos(az)]
 let proj=(x,y,h=0)=>[u[0]*x+v[0]*y,u[1]*x+v[1]*y-h*z]
 let plane=(pos,U,V,fn)=>save(()=>{if(abs(U[0]*V[1]-U[1]*V[0])>.0005){g.transform(...U,...V,...pos);fn()}})
 at(cx,cy,roll,scale,()=>{
  plane(proj(-250,300),u,[0,z],()=>pic(front))
  plane(proj(250,300),[-v[0],-v[1]],[0,z],()=>pic(side))
  if(main&&t>12.97)plane([0,0],u,v,()=>{
   t-=8;board();t+=8
   alpha(.85*(1-go(13.48,14.22)),()=>rect(-250,-300,500,600,'#87471d'))
  })
  for(let i of [2,3,0,1]){
   if(!main&&i>1)continue
   const flag=i>1, sign=i%2?-1:1
   const start=[13,13.1,13.38,13.47][i],p=main?go(start,start+.69):0
   const angle=p*2.12+(main?.096*sin(max(0,t-start-.57)*13)*exp(-max(0,t-start-.57)*4):0)
   const U=flag?v:u,V=flag?u:v
   let B=[V[0]*sign*cos(angle),V[1]*sign*cos(angle)-z*sin(angle)]
   let pos=flag?proj(-250*sign,-300):proj(-250,-300*sign)
   plane(pos,U,B,()=>{if(cos(angle)>0)pic(flaps[i]);else pic(inner[flag?1:0])})
  }
  plane([0,0],u,v,()=>{
   if(!main){
    let now=t;t=7;knot();t=now
   }else if(t<12.84){knot();pinch(-1);pinch(1)}
  })
 })
}
function dream(){
 pic(river,0,0,720,1280)
 for(let i=0;i<61;i++){
  let y=(i*127.33+t*27)%730+543,x=(i*379+sin(y*.014)*47+768)%720
  alpha(.45+.37*sin(t*2+i*161),()=>oval(x,y,6+i%12,.65,'#ffffc1',null,1,.07*cos(i)))
 }
 for(let i=0;i<46;i++){
  let x=17+i*211%710+12*sin(t*1.3+i),y=1200-(i*391+t*24)%1195
  let k=sin(t*2+i*.31)
  halo(x,y,13+6*k,'#ffd76a',.67+.29*k);dot(x,y,1.72+k,'#fff6b9')
 }
 let close=go(9.91,11.37)
 for(let i=0;i<3;i++){
  let v=sat((t-6.1)/9)
  let x=[461-142*v,242+178*v,399-73*v][i],y=[218+25*v,306+42*v,412+81*v][i]
  let s=[.062,.113,.172][i]*(1+.33*v)
  ripple(x,y,s,i);parcel(x,y-338*s+2*sin(i*7+t*3),s,.35,.37+.1*sin(t+i),false,.055*sin(t*2+i*2))
 }
 let h=go(6.22,10.72)
 let x=360+(sin(h*TAU)*105-34*cos(h*PI))*(1-close)
 let y=582+479*h+10*sin(t*3.1)
 let scale=.235+.558*h+.182*close+.193*go(13.94,15.28)
 let tilt=.315+.113*h+.572*close
 let az=(.36+.125*sin(t*2.27))*(1-close)
 let cy=mix(y-360*scale,646,close)+sin(t*2.3)*3
 alpha(1-close,()=>{ripple(x,y,scale,3);halo(x,y-92*scale,374*scale,'#ffdf70',.49)})
 alpha(close,()=>{rect(0,0,720,1280,'#03233278');oval(360,724,349,384,rad(360,724,390,'#0a2333cf','#13262500'))})
 parcel(x,cy,scale,tilt,az,true,.038*sin(t*2.8)*(1-close))
 if(t>13.21&&t<14.89){
  let a=sat((t-13.21)/1.68)
  halo(x,cy,580,'#ffe897',.77*sin(PI*a)**3)
  for(let i=0;i<38;i++){
   let b=TAU*i/38,d=out(a)*(321+107*sin(i*31))
   let X=x+cos(b)*d,Y=cy+sin(b)*d+152*a*a
   if(i%4) sparkle(X,Y,(12+i%13)*sin(PI*a),cream,b+a);else star(X,Y,19*sin(PI*a),b+3*a)
  }
 }
 if(t>=14.18&&t<16.14){
  const p=go(14.18,14.96)-go(15.13,16.14),p2=go(14.88,15.12)-go(15.12,15.39)
  finger(361+370*(1-p),cy-57+603*(1-p)+8*p2,-.48+.13*p2,1.19-.07*p2)
 }
 if(t<7.95){
  alpha(1-go(6.22,7.51),()=>rect(0,0,720,1280,'#020816'))
  let l=go(6.17,7.62)
  halo(414,428,80+1430*l,'#ffe9a4',sin(PI*l)*.96)
  for(let j=0;j<29;j++){let a=j*2.41,d=l*(570+218*cos(j));sparkle(414+cos(a)*d,428+sin(a)*d,17*sin(l*PI),cream,a)}
 }
}
function frame(time){
 t=time;g=master.getContext('2d')
 save(()=>{g.scale(S,S);g.lineCap=g.lineJoin='round'
  if(t<6.1)night();else dream()
  alpha(.38,()=>pic(grain))
 })
 return master
}
