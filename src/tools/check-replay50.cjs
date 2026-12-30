const {chromium}=require('C:/Users/Admins/.agents/venvs/notebooklm/Lib/site-packages/playwright/driver/package')
const path=require('node:path'),fs=require('node:fs'),assert=require('node:assert/strict')
const dir=path.resolve(__dirname,'../../qa/compact50')
fs.mkdirSync(dir,{recursive:true})
;(async()=>{
 const b=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true})
 try{
 const p=await b.newPage({viewport:{width:320,height:568},isMobile:true,hasTouch:true,reducedMotion:'reduce'})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 p.setDefaultTimeout(10000)
 const shot=name=>p.screenshot({path:path.join(dir,name+'.png')})
 const url=require('node:url').pathToFileURL(path.resolve(__dirname,'../../baodevtoolbox/output/PopPop-50.html')).href

 await p.addInitScript(()=>{
   localStorage.setItem('boc-boc.collection.v1.campaign50',JSON.stringify({rules:5,level:0,found:[],best:{8:10},stars:{8:{stars:2,moves:10,needChain:5}}}))
   window.clears=0
   const old=CanvasRenderingContext2D.prototype.clearRect
   CanvasRenderingContext2D.prototype.clearRect=function(...args){if(this.canvas.id==='board')window.clears++;return old.apply(this,args)}
 })
 await p.goto(url)
 await p.tap('#language button[lang=vi]')
 await p.waitForSelector('#guideTarget')
 await p.tap('#skipGuide')
 await p.tap('#parcelMode')
 await p.waitForSelector('#starReplay')
 await shot('rematch')
 assert.match(await p.innerText('#starReplay'),/9.*×5/)
 await p.selectOption('#chapterPicker','1')
 assert(!await p.isVisible('#starReplay'))
 await p.selectOption('#chapterPicker','0')
 await p.tap('#starReplay')
 await p.waitForSelector('#nextTape')
 await p.waitForTimeout(350)
 const before=await p.evaluate(()=>window.clears)
 await p.waitForTimeout(1250)
 assert.equal(await p.evaluate(()=>window.clears),before)
 for(let i=0;i<8;i++)await p.keyboard.press('ArrowRight')
 await p.waitForSelector('#stage:not(.between)')
 assert.equal(await p.getAttribute('#board','data-level'),'8')
 assert.deepEqual(errors,[])
 console.log('Star replay and idle OK')
 }finally{await b.close()}
})()
