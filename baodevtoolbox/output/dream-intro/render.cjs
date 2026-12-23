const args=process.argv.slice(2)
if(args[0]==='movie'){
 const ff=spawn('../popspell-animatic/node_modules/@ffmpeg-installer/win32-x64/ffmpeg.exe',['-loglevel','error','-n','-f','rawvideo','-pix_fmt','rgba','-s',W+'x'+H,'-r',fps,'-i','-','-f','s16le','-ar','48000','-ac','2','-i','music.pcm','-c:v','libx264','-preset','veryfast','-crf','19','-threads','5','-pix_fmt','yuv420p','-c:a','aac','-b:a','192k','-movflags','+faststart','../'+args[1]+'.mp4'],{stdio:['pipe','inherit','inherit']})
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
