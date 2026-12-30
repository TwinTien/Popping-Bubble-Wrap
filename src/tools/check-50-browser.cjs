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
 await p.goto(require('url').pathToFileURL(path.join(out,'PopPop-50-Quick.html')).href)
 const shot=name=>p.screenshot({path:path.join(out,'review50-'+name+'.png')})
 await p.waitForSelector('#guideTarget',{state:'visible'})
 await shot(1)
 await p.tap('#skipGuide')
 for(const n of [11,21,31,41,50,39,10]){
  await p.tap('#parcelMode')
  await p.selectOption('#chapterPicker',String(Math.floor((n-1)/10)))
  if(n===50)await shot('menu')
  await p.tap('[data-pack="'+(n-1)+'"]')
  await p.waitForSelector('#nextTape',{state:'visible'})
  for(let k=0;k<8;k++)await p.keyboard.press('ArrowRight')
  await p.waitForSelector('#stage:not(.between)')
  await p.waitForTimeout(650)
  assert.equal(await p.locator('canvas[data-level]').first().getAttribute('data-level'),String(n-1))
  await shot(n)
 }
 assert.deepEqual(errors,[])
 console.log('OK')
 }finally{await b.close()}
})()
