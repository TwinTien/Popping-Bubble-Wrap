const {chromium}=require('C:/Users/Admins/.agents/venvs/notebooklm/Lib/site-packages/playwright/driver/package')
const path=require('node:path'),assert=require('node:assert/strict')
const out=path.resolve(__dirname,'../../baodevtoolbox/output')
;(async()=>{
 const b=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true})
 const fs=require('fs'),dir=path.resolve(__dirname,'../../qa/star-review')
 fs.mkdirSync(dir,{recursive:true})
 const errors=[],frames=[],results=[]
 try{
 const p=await b.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true})
 p.setDefaultTimeout(12000)
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
 p.on('requestfailed',r=>errors.push(r.url().slice(0,100)))
 await p.addInitScript(()=>{window.deltas=[];let last;requestAnimationFrame(function sample(t){if(last)window.deltas.push(t-last);last=t;requestAnimationFrame(sample)})})
 p.on('pageerror',e=>{console.log(e.message);errors.push(e.message)})
 await p.goto(require('url').pathToFileURL(path.join(out,'PopPop-Clear-5.html')).href)
 const shot=name=>p.screenshot({path:path.join(dir,name+'.png')})
 const wait=ms=>p.waitForTimeout(ms)
 const enter=async l=>{
  await p.waitForSelector('#board[data-level="'+l+'"]',{state:'attached'})
  if(l){
   await p.waitForSelector('#nextTape',{state:'visible'})
   await wait(240)
   await shot('parcel-'+l)
   await wait(620)
   assert(await p.isVisible('#nextTape'))
   const r=await p.locator('#nextTape').boundingBox()
   await p.mouse.move(r.x+r.width*.13,r.y+r.height*.3)
   await p.mouse.down()
   await p.mouse.move(r.x+r.width*.94,r.y+r.height*.3,{steps:12})
   await p.mouse.up()
  }else await wait(3200)
  await p.waitForSelector('#stage:not(.between)')
  await wait(500)
  console.log(await p.innerText('#hint'))
  await shot(l+1)
 }
 const tap=async(i,n=5)=>{
  const r=await p.locator('#board').boundingBox()
  await p.touchscreen.tap(r.x+r.width*(.5+((i%n+.5)/n-.5)*850*1.37/1530),r.y+r.height*(.5+((Math.floor(i/n)+.5)/(n+1)-.5)*948*1.37/2720))
  await wait(370)
 }
 await enter(0)

 for(const i of [2,7,23,21,15,25,9,29,19,5,17,4,0]){
   await tap(i)
   await wait(230)
   if(await p.isVisible('#hint.wind'))break
 }
 await p.waitForSelector('#hint.wind')
 assert.match(await p.innerText('#hint'),/Vặn ×[1-3]/)
 await shot('twist')
 await p.tap('#hint.wind')
 await wait(520)
 console.log(await p.innerText('#hint'))
 await p.waitForSelector('#nextTape')
 assert.deepEqual(errors,[])
 }finally{await b.close()}
})()
