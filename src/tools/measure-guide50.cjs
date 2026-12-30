const {chromium}=require('C:/Users/Admins/.agents/venvs/notebooklm/Lib/site-packages/playwright/driver/package')
const path=require('node:path'),assert=require('node:assert/strict')
;(async()=>{
 const b=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true})
 try{
 const p=await b.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 p.setDefaultTimeout(15000)
 await p.addInitScript(()=>{
   window.popOffsets=[];window.framesMs=[];let last;requestAnimationFrame(function tick(t){if(last)window.framesMs.push(t-last);last=t;requestAnimationFrame(tick)})
   const orig=AudioBufferSourceNode.prototype.start
   AudioBufferSourceNode.prototype.start=function(...args){
    if(args[2]===.13)window.popOffsets.push(Math.round(args[1]/.13))
    return orig.apply(this,args)
   }
 })
 await p.goto(require('node:url').pathToFileURL(path.resolve(__dirname,'../../baodevtoolbox/output/PopPop-50.html')).href)
 await p.tap('#language button[lang=vi]')
 const start=Date.now()
 const measure=async phase=>console.log(phase,await p.evaluate(()=>{const a=window.framesMs.splice(0).sort((x,y)=>x-y);return [a.length,Math.round(a[a.length*.95|0]),Math.round(a.at(-1)),a.filter(x=>x>50).length]}))
 await p.waitForSelector('#guideTarget')
 console.log('After language tap, ms',Date.now()-start)
 await measure('opening')
 await p.screenshot({path:path.resolve(__dirname,'../../qa/guide-'+(process.argv[2]||'after')+'.png')})
 await p.evaluate(()=>window.popOffsets.length=0)
 const r=await p.locator('#board').boundingBox()
 for(const i of [10,11,12,13,17,18]){
   await p.touchscreen.tap(r.x+r.width*(.5+((i%5+.5)/5-.5)*850*1.37/1530),r.y+r.height*(.5+((Math.floor(i/5)+.5)/6-.5)*948*1.37/2720))
   await p.waitForTimeout(520)
 }
 await measure('bubbles')
 const slots=await p.evaluate(()=>window.popOffsets)
 console.log('Audio offsets',slots,errors)
 assert(new Set(slots).size>=6)
 await p.waitForSelector('#nextTape')
 assert.deepEqual(errors,[])
 }finally{await b.close()}
})()


