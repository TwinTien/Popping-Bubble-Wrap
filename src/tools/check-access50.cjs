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
 const url=require('node:url').pathToFileURL(path.resolve(__dirname,'../../baodevtoolbox/output/PopPop-50-Quick.html')).href
 await p.goto(url)
 await p.waitForSelector('#guideTarget')

 const marker=p.locator('#guideTarget')
 const box=await marker.boundingBox(), msg=await p.locator('#guideText').boundingBox()
 assert(msg.y+msg.height<box.y||msg.y>box.y+box.height)
 await shot('guide320')
 await p.touchscreen.tap(159,291)
 await p.waitForTimeout(230)
 console.log(await p.locator('#guideText').innerText(),box)
 assert.equal(await p.locator('#board').getAttribute('data-popped'),'0')
 assert.match(await p.locator('#guideText').innerText(),/tiếp tục/)
 for(const [key,count] of [['Enter',1],['Space',2]]){
   await marker.press(key)
   await p.waitForTimeout(550)
   assert.equal(await p.locator('#board').getAttribute('data-popped'),String(count))
 }
 assert.deepEqual(errors,[])
 console.log('OK',await marker.getAttribute('aria-label'))
 }finally{await b.close()}
})()
