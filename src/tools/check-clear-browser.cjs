const {chromium}=require('C:/Users/Admins/.agents/venvs/notebooklm/Lib/site-packages/playwright/driver/package')
const path=require('node:path'),assert=require('node:assert/strict')
const out=path.resolve(__dirname,'../../baodevtoolbox/output')
;(async()=>{
 const b=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true})
 try{
 const p=await b.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true})
 p.setDefaultTimeout(12000)
 const errors=[]
 p.on('pageerror',e=>{console.log(e.message);errors.push(e.message)})
 await p.goto(require('url').pathToFileURL(path.join(out,'PopPop-Clear-5.html')).href)
 const shot=name=>p.screenshot({path:path.join(out,'review50-clear-'+name+'.png')})
 const wait=ms=>p.waitForTimeout(ms)
 const enter=async l=>{
  await p.waitForSelector('#board[data-level="'+l+'"]',{state:'attached'})
  await wait(3200)
  await p.waitForSelector('#stage:not(.between)')
  await wait(500)
  console.log(await p.innerText('#hint'))
  await shot(l+1)
 }
 const tap=async(i,n=5)=>{
  const r=await p.locator('#board').boundingBox()
  await p.touchscreen.tap(r.x+r.width*(.5+((i%n+.5)/n-.5)*850*1.37/1530),r.y+r.height*(.5+((Math.floor(i/n)+.5)/(n+1)-.5)*948*1.37/2720))
  await wait(470)
 }
 await enter(0)
 await p.tap('#pause');await shot('pause');await p.tap('#resume')
 await p.waitForSelector('#skipGuide',{state:'visible'})
 await tap(2)
 await shot('pump')
 await tap(7)
 await tap(16);await tap(17)
 await shot('bonus')
 console.log(await p.innerText('#hint'))
 assert((await p.innerText('#hint')).includes('2 lượt'))
 await p.tap('#pause');await p.tap('#reset');await wait(1800)
 const solve=async(n,path)=>{
  for(const i of path){
   await tap(i,n)
   if(i===6||i===21||n===7&&[25,39,9].includes(i))await wait(580)
  }
  console.log('end',await p.innerText('#hint'))
 }
 await solve(5,[2,7,23,21,15,25,9,29,19,5,17,4,0,27])
  await shot('end')
 await wait(460);await shot('rolling')
 await wait(680);await shot('reveal')
 await wait(650);await shot('flight')
 await enter(1)
 await tap(7);await shot('chain')
 await tap(6);await wait(500)
 await p.tap('#parcelMode');await shot('menu');await p.tap('#closePacks')
 for(const n of [2,3,4]){
   await p.tap('#parcelMode')
   await p.tap('[data-pack="'+n+'"]')
   await enter(n)
 }
 await solve(7,[44,25,40,8,12,17,29,34,23,31,2,35,42,50,3,46,14,0,48,20,6,54])
  await shot('last')
 await p.waitForSelector('#packages',{state:'visible'})
 assert.equal(await p.innerText('#packages h1'),'Bóp sạch màn 5!')
 await shot('finish')
 await p.tap('#closePacks')
 await p.waitForSelector('#board[data-level="0"]',{state:'attached'})
 assert.deepEqual(errors,[])
 }finally{await b.close()}
})()
