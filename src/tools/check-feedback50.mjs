import assert from 'node:assert/strict'
import {registerHooks} from 'node:module'
import {source50} from './campaign50-engine.mjs'
registerHooks({load(url,ctx,next){
 if(url.endsWith('/public/audio.js'))return {format:'module',source:source50('audio.js'),shortCircuit:true}
 return next(url,ctx)
}})
const {Sound,createHaptics,popSlot,popSlots}=await import('../public/audio.js')
const cfg=JSON.parse(source50('tuning.json'))
const fx=new Sound(cfg),clips=[],pulses=[]
fx.wrapPops={}
fx.ctx={
 createBufferSource(){return {playbackRate:{},connect:n=>n,start(t,offset){clips.push(Math.round(offset/popSlot))}}},
 createGain:()=>({gain:{},connect:n=>n})
}
for(let i=0;i<21;i++)fx.play('filmSnap',i,2,0,i===0?1:0,i+1)
for(let i=0;i<21;i+=popSlots)assert.equal(new Set(clips.slice(i,i+popSlots)).size,popSlots)
assert(!clips.some((id,i)=>id===clips[i-1]))
fx.mute()
fx.play('filmSnap',3,2,0,1)
assert.equal(clips.length,21)
const feedback=createHaptics(cfg.haptics,v=>pulses.push(v))
feedback('press',2)
for(const p of [.1,.38,.44,.76,.93])feedback('stretch',2,p)
feedback('snap',2)
feedback('press',3)
feedback('release',3)
feedback('stretch',3,.9)
assert.deepEqual(pulses,[4,6,9,14,4,0])
console.log('Pop samples',clips.slice(0,7),'haptic pulses',pulses)
