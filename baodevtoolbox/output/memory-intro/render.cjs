function finale(){
 if(t>5.54){
  let h=sat((t-5.54)/1.7)
  for(let k=0;k<29;k++){
   let a=TAU*k/29,r=out(h)*(318+83*sin(k*745)),x=360+r*cos(a),y=728+r*sin(a)+235*h*h
   if(k%4==0)star(x,y,26*sin(PI*h),h*4+k);else sparkle(x,y,(10+10*cos(k))*sin(PI*h),cream,k+h)
  }
 }
 if(t>7.89){
   let p=out((t-7.89)/.29)+.15*sin(max(0,t-7.89)*15)*exp(-max(0,t-7.89)*4)
   at(494,482-4*sin(t*5),-.11,p,()=>{
    save(()=>{shadow('#733a2455',4,7)
     paint('M-64 38 C-161 -3 -80 -80 15 -61 C139 -64 141 53 7 55 L-32 53 Q-45 73 -94 76 Q-65 56 -64 38Z','#fff8df',ink,5)})
    text('Meo!',0,-3,51,ink)
    heart(89,-47,21,.3)
   })
   for(let k=0;k<8;k++){let a=k*TAU/8+.23+t*.29; sparkle(360+183*cos(a),693+178*sin(a),p*(12+6*sin(t*6+k)),cream,a)}
 }
}
function frame(time){
 t=time-.5*smooth((time-2.18)/2.45);g=master.getContext('2d')
 save(()=>{g.scale(S,S);g.lineCap=g.lineJoin='round';atmosphere();carton();heading();finale();pic(grain)})
 return master
}
const args=process.argv.slice(2)
if(args[0]==='movie'){
 const ff=spawn('../popspell-animatic/node_modules/@ffmpeg-installer/win32-x64/ffmpeg.exe',['-loglevel','error','-n','-f','rawvideo','-pix_fmt','rgba','-s',W+'x'+H,'-r',fps,'-i','-','-f','s16le','-ar','48000','-ac','2','-i','music.pcm','-c:v','libx264','-preset','veryfast','-crf','16','-threads','5','-pix_fmt','yuv420p','-c:a','aac','-b:a','192k','-movflags','+faststart','../'+args[1]+'.mp4'],{stdio:['pipe','inherit','inherit']})
 ff.on('exit',c=>process.exitCode=c)
 ;(async()=>{for(let n=0;n<duration*fps;n++){
  const data=frame(n/fps).data()
  if(!ff.stdin.write(data))await new Promise(r=>ff.stdin.once('drain',r))
  if(n%60===0)console.log(n)
 }ff.stdin.end()})()
}else{
 let times=args.length?args.map(Number):[.92,2.9,5.1,5.83,6.86,7.52,8.27,9.35]
 let w=times.length==1?720:360,h=w*16/9,columns=min(4,times.length)
 let sheet=createCanvas(w*columns,h*Math.ceil(times.length/columns)),q=sheet.getContext('2d')
 times.forEach((time,i)=>q.drawImage(frame(time),i%columns*w,floor(i/columns)*h,w,h))
 fs.writeFileSync('review.jpg',sheet.toBuffer('image/jpeg',93))
}
