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
 await p.waitForSelector('#guideTarget',{state:'visible'})
 const step=async()=>{
  await p.waitForSelector('#guideTarget',{state:'visible'})
  const r=await p.locator('#guideTarget').boundingBox()
  console.log(await p.innerText('#guideText'))
  await p.touchscreen.tap(r.x+r.width/2,r.y+r.height/2)
  await p.waitForTimeout(680)
 }
 await p.evaluate(()=>{
   const board=document.querySelector('#board'),guide=document.querySelector('#levelGuide')
   window.timings=[]
   new MutationObserver(()=>window.timings.push({level:board.dataset.level,start:performance.now()}))
     .observe(board,{attributes:true,attributeFilter:['data-level']})
   new MutationObserver(()=>{
     if(!guide.hidden&&window.timings.length){
       const row=window.timings.at(-1)
       row.elapsed??=performance.now()-row.start
     }
   }).observe(guide,{attributes:true,attributeFilter:['hidden']})
 })
 await p.tap('#pause')
 await p.tap('#reset')
 await p.waitForSelector('#guideTarget',{state:'visible'})
 await step()
 await step()
 await step()
 const box=await p.locator('#board').boundingBox()
 for(const [row,col] of [[2,3],[3,2],[3,3]]){
   await p.touchscreen.tap(box.x+box.width*(.5+((col+.5)/5-.5)*850*1.37/1530),box.y+box.height*(.5+((row+.5)/6-.5)*948*1.37/2720))
   await p.waitForTimeout(450)
 }
 await p.waitForSelector('#nextTape',{state:'visible'})
 assert(!await p.isVisible('#levelGuide'))
 for(let k=0;k<8;k++)await p.keyboard.press('ArrowRight')
 await p.waitForFunction(()=>document.querySelector('#board').dataset.level==='1'&&!document.querySelector('#levelGuide').hidden,null,{timeout:12000})
 const rows=await p.evaluate(()=>window.timings)
 console.log(rows)
 assert(rows[0].elapsed>=710)
 assert(rows[1].elapsed>=2400) // parcel arrival and unfolding after the swipe
 assert.deepEqual(errors,[])
 }finally{await b.close()}
})()
