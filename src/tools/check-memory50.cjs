const {chromium}=require('C:/Users/Admins/.agents/venvs/notebooklm/Lib/site-packages/playwright/driver/package')
const path=require('node:path'),fs=require('node:fs'),assert=require('node:assert/strict')
const dir=path.resolve(__dirname,'../../qa/compact50')
fs.mkdirSync(dir,{recursive:true})
const copy=path.join(dir,'test-memory-'+process.pid+'.html')
;(async()=>{
 const b=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true})
 try{
 const html=fs.readFileSync(path.resolve(__dirname,'../../baodevtoolbox/output/PopPop-50.html'),'utf8')
 fs.writeFileSync(copy,html.replace('function taskWin(){','window.qa={game,get memories(){return memories},chooseMode};function taskWin(){'))
 const p=await b.newPage({viewport:{width:320,height:568},isMobile:true,hasTouch:true})
 const errors=[]
 p.on('pageerror',e=>{errors.push(e.message);console.log(e.message)})
 p.setDefaultTimeout(9000)
 await p.goto(require('node:url').pathToFileURL(copy).href)
 await p.click('#language button[lang=vi]');await p.waitForFunction(()=>!!window.qa);await p.waitForTimeout(3650);await p.screenshot({path:path.join(dir,'memory-initial.png')})
 const shot=n=>p.screenshot({path:path.join(dir,'memory-'+n+'.png')})
 await p.evaluate(()=>document.querySelector('#parcelMode').click())
 await p.waitForSelector('#memoryKey')
 await shot('menu')
 await p.tap('#memoryKey')
 await shot('empty')
 await p.tap('#closeMemory')
 await p.evaluate(()=>qa.chooseMode('',8))
 await p.waitForSelector('#wrapOptions')
 await p.waitForTimeout(550)
 await shot('choice')
 await p.tap('[data-film=cloud]')
 assert.equal(await p.evaluate(()=>qa.game.film),'cloud')
 await p.waitForTimeout(220);await shot('cloud')
 for(let i=0;i<5;i++){
   await p.evaluate(i=>{
     qa.game.album.pieces[i]=1023
     qa.memories.page(i)
     document.getElementById('memoryKey').click()
   },i)
   await p.waitForTimeout(520)
   await shot(i)
   await p.tap('#jumboPop')
   for(const j of [0,5]){
     const a=await p.locator('#miniWrap button').nth(j).boundingBox(),z=await p.locator('#miniWrap button').nth(j+4).boundingBox()
     await p.mouse.move(a.x+a.width/2,a.y+a.height/2)
     await p.mouse.down()
     await p.mouse.move(z.x+z.width/2,z.y+z.height/2,{steps:16})
     await p.mouse.up()
   }
   assert(await p.isVisible('#replayPop'))
   await p.tap('#closeMemory')
 }
 assert.deepEqual(errors,[])
 console.log('Five scenes and bonus pops OK')
 }finally{await b.close();fs.rmSync(copy,{force:true})}
})()
