import {boards50} from '../public/clear-five.js'
import {readFileSync} from 'node:fs'
import {sourceClear} from './clear-engine.mjs'
import {registerHooks} from 'node:module'
import assert from 'node:assert/strict'
registerHooks({load(url,ctx,next){if(url.endsWith('/public/cascade.js'))return {format:'module',source:sourceClear('cascade.js'),shortCircuit:true};return next(url,ctx)}})
const {Cascade}=await import('../public/cascade.js')
const cfg=JSON.parse(sourceClear('tuning.json'))
let seed=73
Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/2**32)
const play=l=>{const g=new Cascade(cfg,()=>{});g.playMode('',0,l);return g}
function tap(g,i){
 const c=g.cells[i],before=g.count,expected=g.forecast(i),moves=g.moves
 let t=2000+g.moves*2500
 g.down(t,c.x,c.y,1);g.up(t+600,1)
 for(let z=0;z<20;z++)g.update(t+=110)
 assert.equal(g.moves,moves+1)
 if(expected)assert.equal(g.count-before,expected)
 assert.equal(Number.isFinite(g.claimAt),g.bubblesLeft===0)
 assert.equal(g.extraTurns,g.prizes.filter(p=>g.opened(p)===p.cover.length).length*2)
}
// Keep the published move budgets and both star thresholds aligned with gameplay.
const rows=readFileSync(new URL('../../Docs/POPPOP-CLEAR-5.md',import.meta.url),'utf8')
  .split(/\r?\n/).filter(row=>/^\| \d/.test(row)).map(row=>row.split('|').slice(1,-1).map(cell=>cell.trim()))
assert.equal(rows.length,10)
for(let i=0;i<5;i++){
  const g=play(i)
  assert.deepEqual(rows[i],[i+1,g.bubblesLeft,g.limit,g.prizes.length,g.preFlat.size].map(String))
  assert.deepEqual(rows[i+5],[String(i+1),String(boards50[i].gold),'×'+g.chainTarget])
}
const trial=play(0)
for(const i of trial.cover)if(!trial.isFlat(i))tap(trial,i)
assert(trial.bubblesLeft>0 && trial.extraTurns===2)
trial.sheet(22000)
assert.equal(trial.extraTurns,0)
assert.equal(trial.bubblesLeft,30)
const charged=play(0)
assert.equal(charged.forecast(7),5)
tap(charged,2)
assert.equal(charged.forecast(7),8)
tap(charged,1)
assert(!charged.isFlat(7)&&charged.arrows[7][0]===2)
tap(charged,7)
const guided=play(0)
guided.enableTutorial()
for(let l=0;l<2;l++){
 guided.playMode('',0,l)
 for(let j=0;j<2;j++){
  assert(guided.guiding)
  tap(guided,guided.guideTarget)
 }
 assert(!guided.guiding)
}
for(let l=0;l<5;l++){
 let won=0,min=100,max=0
 for(let k=0;k<30;k++){
  const g=play(l),path=[];g.enableTutorial();g.playMode("",0,l)
  while(!g.exhausted&&g.bubblesLeft){
   const options=g.cells.map(c=>c.i).filter(i=>!g.isFlat(i))
   const scores=options.map(i=>g.forecast(i)+Math.random())
   const i=g.guideTarget??options[scores.indexOf(Math.max(...scores))]
   path.push(i)
   tap(g,i)
  }
  if(!g.bubblesLeft){won++;min=Math.min(g.moves,min);max=Math.max(g.moves,max)}
  if(!k)console.log(l+1,path.join(','),g.bubblesLeft)
 }
 assert(won>0)
 console.log('greedy',won,min,max)
}
const solutions=[
 [2,7,27,21,23,5,10,9,4,0,14],
 [7,6,27,21,28,4,14,3,9],
 [14,7,32,31,39,34,17,10,22,18],
 [20,14,35,34,5,36,37,30,11,17,10,38,12,18,2],
 [18,25,37,46,44,14,7,12,40,29,53,54,42,49,3,27]
]
for(const [l,path] of solutions.entries()){
 const g=play(l)
 g.enableTutorial()
 g.playMode('',0,l)
 for(const i of path){
  const before=g.bestChain
  g.forecast(i)
  assert.equal(g.bestChain,before)
  tap(g,i)
 }
 assert.equal(g.result.stars,3)
 assert.equal(g.result.chain,[8,13,12,17,12][l])
 g.sheet(100000,true)
 assert.equal(g.bestChain,0)
}
// Three stars via two independent relays, without the single-burst target.
for(const [k,path] of [
 [1,7,4,10,34,31,20,24,27,22,41,36,38,29],
 [27,12,7,26,34,9,4,17,38,37,24,11,30,23,18],
 [7,8,18,33,40,12,26,44,29,35,50,54,53,38,3,49,55]
].entries()){
 const g=play(k+2)
 for(const i of path){
   const before=g.splitCount
   g.forecast(i)
   assert.equal(g.splitCount,before)
   tap(g,i)
   assert(g.splitCount-before<=1)
 }
 assert.equal(g.result.stars,3)
 assert(g.bestChain<g.chainTarget)
 assert.equal(g.splitCount,2)
 g.sheet(100000,true)
 assert.equal(g.splitCount,0)
}
const winding=play(0)
assert(!winding.twist(300))
for(const i of solutions[0]){
 if(winding.bubblesLeft<=3)break
 tap(winding,i)
}
assert(winding.bubblesLeft>0 && winding.bubblesLeft<=3)
winding.limit=winding.moves+1-winding.extraTurns
const before=winding.moves
assert(winding.twist(50000))
assert(!winding.twist(50001))
assert(!winding.canRetry(50002))
for(let t=50000;t<50500;t+=40)winding.update(t)
assert.equal(winding.bubblesLeft,0)
assert.equal(winding.moves,before+1)
assert(winding.result)
const single=play(2)
for(const i of [7,20,34,10,31,27,22,17,0,2,36,15,12,41,38,29,39,5,24])tap(single,i)
assert.equal(single.result.stars,1)
console.log('Star scoring and reset OK')
