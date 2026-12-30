const path=require('node:path'),assert=require('node:assert/strict')
const out=path.resolve(__dirname,'../../baodevtoolbox/output')
const {chromium}=require(require.resolve('playwright-core',{paths:[__dirname,path.join(out,'unboxing-web-tools')]}))
;(async()=>{
 const b=await chromium.launch({channel:'chrome',headless:true})
 try{
 const p=await b.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true})
 p.setDefaultTimeout(12000)
 const errors=[]
 p.on('pageerror',e=>{console.log(e.message);errors.push(e.message)})
 await p.goto(require('url').pathToFileURL(path.join(out,'Bup-Bup-Quick.html')).href)
 const shot=name=>p.screenshot({path:path.join(out,'review50-'+name+'.png')})
 await p.waitForSelector('#guideTarget',{state:'visible'})
 const step=async()=>{
  await p.waitForSelector('#guideTarget',{state:'visible'})
  const r=await p.locator('#guideTarget').boundingBox()
  console.log(await p.innerText('#guideText'))
  await p.touchscreen.tap(r.x+r.width/2,r.y+r.height/2)
  await p.waitForTimeout(680)
 }
 await step()
 await shot('first-pop')
 await step()
 await shot('first-note')
 await p.tap('#skipGuide')
 for(const j of [1,2]){
  await p.tap('#parcelMode')
  await p.tap('[data-pack="'+j+'"]')
  await p.waitForSelector('#nextTape',{state:'visible'})
  for(let k=0;k<8;k++)await p.keyboard.press('ArrowRight')
  await p.waitForSelector('#stage:not(.between)')
  for(let k=0;k<(j===1?3:5);k++){
   await step()
   if(j===1)await shot('pump-'+[5,7,9][k])
   if(j===2&&k===3)await shot('guide3')
  }
  if(j===1){
   assert((await p.innerText('#guideText')).includes('9'))
   await p.tap('#skipGuide')
  }
 }
 assert.deepEqual(errors,[])
 console.log('OK')
 }finally{await b.close()}
})()
