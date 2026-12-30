const {chromium}=require('C:/Users/Admins/.agents/venvs/notebooklm/Lib/site-packages/playwright/driver/package')
const path=require('node:path'),fs=require('node:fs')
const assert=require('node:assert/strict')
const dir=path.resolve(__dirname,'../../qa/review-swipe')
fs.mkdirSync(dir,{recursive:true})
;(async()=>{
const b=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true})
try{
for(const name of ['PopPop-50-Quick','PopPop-Clear-5']){
const p=await b.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true})
p.on('pageerror',e=>console.log(e.message))
await p.goto(require('url').pathToFileURL(path.resolve(__dirname,'../../baodevtoolbox/output',name+'.html')).href)
await p.locator('#skipGuide').tap({timeout:12000})
await p.waitForTimeout(600)
const c=await p.context().newCDPSession(p)
const shot=async n=>{await p.screenshot({path:path.join(dir,name+n+'.png')});console.log(name,n,await p.locator('#boardZoom').evaluate(x=>[x.hasAttribute('data-active'),x.ariaLabel]),await p.locator('#board').getAttribute('data-popped'))}
await shot('before')
const swipe=async()=>{
for(let i=0;i<=10;i++)await c.send('Input.dispatchTouchEvent',{type:i?'touchMove':'touchStart',touchPoints:[{x:80+i*23,y:420}]})
await c.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})
await p.waitForTimeout(400)}
const active=()=>p.locator('#boardZoom').evaluate(x=>x.hasAttribute('data-active'))
const count=()=>p.locator('#board').getAttribute('data-popped')
const before=await count()
await swipe();await shot('after')
assert.equal(await active(),false)
assert.equal(await count(),before)
await p.tap('#boardZoom');await p.waitForTimeout(400)
assert(await active())
await swipe();await shot('zoomed')
assert.equal(await count(),before)
await p.tap('#boardZoom');await p.waitForTimeout(400);await shot('reset');assert.equal(await active(),false)
await p.close()
}
}finally{await b.close()}
})()
