const {chromium}=require('C:/Users/Admins/.agents/venvs/notebooklm/Lib/site-packages/playwright/driver/package')
const path=require('node:path'),fs=require('node:fs'),assert=require('node:assert/strict')
const dir=path.resolve(__dirname,'../../qa/compact50')
fs.mkdirSync(dir,{recursive:true})
const copy=path.join(dir,'test-mail-'+process.pid+'.html')
;(async()=>{
 const b=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true})
 try{
 const html=fs.readFileSync(path.resolve(__dirname,'../../baodevtoolbox/output/PopPop-50-Quick.html'),'utf8')
 fs.writeFileSync(copy,html.replace('function taskWin(){','window.testMail={game,sound,chooseTask,taskWin};function taskWin(){'))
 const p=await b.newPage({viewport:{width:320,height:568},isMobile:true,hasTouch:true})
 const errors=[]
 p.on('pageerror',e=>{errors.push(e.message);console.log(e.message)})
 p.setDefaultTimeout(9000)
 await p.goto(require('node:url').pathToFileURL(copy).href)
 await p.waitForSelector('#guideTarget')
 await p.evaluate(()=>{
   const {game,sound,chooseTask,taskWin}=testMail
   Date.now=()=>Date.parse('2026-12-31T16:59:59Z')
   const day=parcelDay()
   chooseTask(dailyIndex(day),day)
   game.album.days[day]=10
   game.stamp=2
   taskWin()
   window.voices=[]
   const old=sound.playToy.bind(sound)
   sound.playToy=(...args)=>{voices.push(args);return old(...args)}
   sound.muted=true
 })
 await p.screenshot({path:path.join(dir,'tomorrow.png')})
 await p.tap('#listenMail')
 assert.equal(await p.evaluate(()=>voices.length),0)
 await p.evaluate(()=>testMail.sound.muted=false)
 await p.waitForTimeout(820)
 await p.tap('#listenMail')
 const toy=await p.evaluate(()=>voices.find(x=>x[0]==='toyNear')[1])
 await p.evaluate(()=>Date.now=()=>Date.parse('2026-12-31T17:00:00Z'))
 await p.tap('#listenMail')
 assert.deepEqual(await p.evaluate(()=>[testMail.game.challenge.day,testMail.game.toy]),['2027-01-01',toy])
 assert.deepEqual(errors,[])
 console.log('Daily rollover and sound OK')
 }finally{await b.close();fs.rmSync(copy,{force:true})}
})()
