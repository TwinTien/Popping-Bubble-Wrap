import {source50} from './campaign50-engine.mjs'
import {registerHooks} from 'node:module'
import assert from 'node:assert/strict'
registerHooks({load(url,ctx,next){if(url.endsWith('/public/cascade.js'))return {format:'module',source:source50('cascade.js'),shortCircuit:true};return next(url,ctx)}})
const {Cascade,storyParcels}=await import('../public/cascade.js')
const cfg=JSON.parse(source50('tuning.json'))
assert.equal(storyParcels.length,50)
let seed=23
Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
// While held, the forecast must match the committed transfer without charging a move.
let previews=0
for(let l=1;l<50;l++){
 const g=new Cascade(cfg,()=>{})
 g.playMode('',0,l)
 for(const c of g.cells){
  if(g.isFlat(c.i)||g.arrows[c.i]||!g.neighbors(c.i).some(i=>g.arrows[i]))continue
  const t=3000
  const state=()=>JSON.stringify([g.moves,g.poppedTotal,g.bestChain,g.count,g.arrows,g.popAt,g.streams,g.result])
  const before=state()
  g.down(t,c.x,c.y,1)
  const hold=g.presses.get(c.i)
  const plan=g.airPreview(hold,t+210)
  if(!plan){g.up(t+220,1,true);continue}
  previews++
  assert.equal(plan,g.airPreview(hold,t+230))
  assert.equal(state(),before)
  g.up(t+240,1,true)
  assert.equal(state(),before)
  assert.equal(g.airPreview(hold,t+241),null)
  g.down(t+600,c.x,c.y,1)
  g.up(t+1200,1)
  g.update(t+1700)
  for(const [j,p] of plan){
   assert.deepEqual(g.arrows[j],p.ranks)
   if(p.hits)assert.equal(g.forecast(j),p.hits)
  }
  break
 }
}
console.log('Preview checks:',previews)
assert(previews>=45)
const failed=[]
for(let l=0;l<50;l++){
 let top=0,won=false
 for(let a=0;a<120&&!won;a++){
  const g=new Cascade(cfg,()=>{})
  g.enableTutorial()
  g.playMode('',0,l)
  let t=1800
  for(let k=0;k<35;k++){
   if(Number.isFinite(g.claimAt)){
    if(!g.moreLayers)break
    t=g.arrival+2300
    const prev=g.bestChain
    g.advanceIfReady(t)
    assert.equal(g.bestChain,prev)
    t+=1800
   }
   if(g.moves>=g.moveTarget)break
   const targets=(g.tutorialBoard?g.cells.map(c=>c.i):g.prizes.flatMap(p=>p.cover)).filter(i=>!g.isFlat(i))
   const before=g.bestChain
   const need=before<g.chainTarget
   const colors=g.cells.filter(c=>g.arrows[c.i]&&!g.isFlat(c.i)).map(c=>c.i)
   let i=g.guiding?g.guideTarget:null
   if(i==null){
    const good=colors.filter(j=>g.forecast(j)>=g.chainTarget)
    const near=colors.flatMap(j=>g.neighbors(j)).filter(j=>!g.isFlat(j)&&!g.arrows[j])
    const pool=need&&good.length?good:need&&near.length&&a%4!==0&&Math.random()<.72?near:targets
    const max=pool.map(j=>Math.random()+(targets.includes(j)?(a%5)*.23:0)+(g.cells[j].firm ? .4 : 0))
    i=pool[max.indexOf(Math.max(...max))]
   }
   assert.equal(g.bestChain,before)
   const c=g.cells[i]
   g.down(t,c.x,c.y,1);g.up(t+600,1)
   for(let z=0;z<20;z++)g.update(t+=110)
  }
  if(g.result){
   assert.equal(g.result.chain,g.bestChain)
   top=Math.max(top,g.bestChain)
   won=g.result.stars===3
  }
 }
 if(!won)failed.push([l+1,top])
}
console.log('Missing 3-star solutions:',failed)
assert.equal(failed.length,0)

// Only replay completed, imperfect parcels in the selected chapter.
const replay=new Cascade(cfg,()=>{})
replay.playMode('',0,8)
assert.equal(replay.rematch(0),null)
replay.moves=replay.moveTarget+1
replay.bestChain=0
replay.scoreParcel()
const missing=replay.rematch(0)
assert.equal(missing.needMoves,replay.moveTarget)
assert.equal(missing.needChain,replay.chainTarget)
assert.equal(replay.rematch(1),null)
replay.moves=replay.moveTarget
replay.scoreParcel()
assert.equal(replay.rematch(0).needMoves,0)
replay.bestChain=replay.chainTarget
replay.scoreParcel()
assert.equal(replay.rematch(0),null)
// Weekly marks derive from unique days and ignore dates outside the current week.
const saved=new Map()
const storage={getItem:k=>saved.get(k),setItem:(k,v)=>saved.set(k,v),removeItem:k=>saved.delete(k)}
const run=new Cascade(cfg,()=>{},storage)
run.album.days={'2026-12-27':12,'2026-12-28':15,'2026-12-30':16,'2027-01-03':11}
assert.deepEqual(run.dailyRun('2026-12-29'),{best:2,current:2,total:2})
assert.deepEqual(run.dailyRun('2027-01-02'),{best:2,current:0,total:3})
const week=new Cascade(cfg,()=>{})
for(let i=25;i<=31;i++)week.album.days['2026-12-'+i]=10
assert.deepEqual(week.dailyRun('2027-01-01'),{best:7,current:7,total:7})
assert.deepEqual(week.dailyRun('2027-01-02'),{best:7,current:0,total:7})
assert.equal(run.weekCount('2026-12-28'),1)
assert.equal(run.weekCount('2026-12-30'),2)
assert.equal(run.weekCount('2027-01-03'),3)
assert.equal(run.weekCount('2027-01-04'),0)
run.playMode('',0,1)
run.enableTutorial()
for(const [k,i] of [1,0,2,4,9,10,11].entries()){
 const t=2000+k*2200,c=run.cells[i]
 run.down(t,c.x,c.y,1)
 run.up(t+600,1)
 for(let z=1;z<=15;z++)run.update(t+600+z*100)
}
run.update(run.arrival+100)
assert.equal(run.result.stars,3)
assert.equal(run.result.record,true)
const loaded=new Cascade(cfg,()=>{},storage)
assert.equal(loaded.album.longest,6)
assert.equal(run.poppedTotal,12)
assert.equal(loaded.poppedTotal,run.poppedTotal)
assert.equal(loaded.starRecords[1].stars,3)
assert.equal(loaded.weekCount('2026-12-30'),2)
const reset=new Cascade(cfg,()=>{},storage,true)
assert.equal(reset.level,0)
assert.equal(reset.album.longest,6)
assert.equal(reset.starRecords.length,0)
const {nextMail,dailyIndex}=await import('../public/cascade.js')
for(let i=0;i<31;i++){
 const day=new Date(Date.UTC(2026,11,1+i)).toISOString().slice(0,10)
 const next=nextMail(day)
 run.startChallenge(dailyIndex(next.date),0,next.date)
 assert.equal(run.toy,next.toy)
}
run.playMode('',0,4)
run.untilCrisp=1
const color=run.cells.find(c=>run.arrows[c.i])
const preview=run.forecast(color.i)
assert.equal(run.untilCrisp,1)
const prevCount=run.count
run.down(2000,color.x,color.y,9)
run.up(2600,9)
for(let t=2600;t<5000;t+=50)run.update(t)
assert.equal(run.count-prevCount,preview)
assert.equal(run.moves,1)
assert.equal(run.crisp.i,color.i)
console.log('Weekly progress, record, preview, crisp pop and restart OK')
