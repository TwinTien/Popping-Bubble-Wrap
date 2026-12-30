import {boards50} from '../public/clear-five.js'
import {sourceClear} from './clear-engine.mjs'
import {registerHooks} from 'node:module'
import assert from 'node:assert/strict'
registerHooks({load(url,ctx,next){if(url.endsWith('/public/cascade.js'))return {format:'module',source:sourceClear('cascade.js'),shortCircuit:true};return next(url,ctx)}})
const {Cascade,parcelLimits}=await import('../public/cascade.js')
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
const tuned=boards50.map(b=>b.limit)
for(const [version,limits] of [['before',[16,12,17,16,19]],['after',tuned],['twist',tuned]]){
 parcelLimits.splice(0,limits.length,...limits)
 for(const guided of [true,false])for(let l=0;l<5;l++){
 let wins=0
 for(let k=0;k<1000;k++){
  seed=73+1000*l+k
  const g=play(l)
  assert.equal(g.limit,limits[l])
  if(guided){g.enableTutorial();g.playMode('',0,l)}
  while(!g.exhausted && g.bubblesLeft){
   if(version==='twist' && g.twist(120000)){
    for(let t=120000;t<=120500;t+=40)g.update(t)
    assert.equal(g.bubblesLeft,0)
    break
   }
   const a=g.cells.map(c=>c.i).filter(i=>!g.isFlat(i))
   tap(g,g.guideTarget??a[Math.floor(Math.random()*a.length)])
  }
  if(!g.bubblesLeft)wins++
 }
 console.log(version,guided,l+1,wins)
 }
}
