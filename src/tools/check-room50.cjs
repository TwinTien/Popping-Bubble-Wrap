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
  const all=[0,1,2,3,4,5,6]
  const days=Object.fromEntries(all.map(i=>['2025-05-0'+(i+1),12]))
  localStorage.setItem('pop.extra.v1.campaign50',JSON.stringify({sets:[all,all,all,all],days,mailVersion:1}))
  localStorage.setItem('boc-boc.collection.v1.campaign50',JSON.stringify({rules:5,level:0,found:all,best:{}}))
 })
 await p.goto(url)
 await p.click('#language button[lang=vi]')
 await p.waitForSelector('#stage:not([inert]):not(.between) #guideTarget')
 await p.tap('#chest')
 await p.tap('#diaryKey')
 await p.waitForSelector('#toyDiary')
 assert(await p.locator('#toyDiary .roomShelf > canvas').evaluate(c=>c.getContext('2d').getImageData(305,65,1,1).data[0]>200))
 await shot('unlocked')
 assert.equal(await p.locator('.roomFriend').count(),5)
 for(const toy of await p.locator('.roomFriend').all())await toy.tap()
 assert.deepEqual(errors,[])
 console.log('OK')
 }finally{await b.close()}
})()