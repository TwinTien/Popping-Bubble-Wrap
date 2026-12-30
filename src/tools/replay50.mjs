// Offer a concrete rematch based on the best completed run in the selected chapter.
export function replay50(name,edit){
  if(name==='cascade.js'){
    // Scores earned before shortening levels 31 and 32 are still valid.
    edit('r.moves<=parcelLimits[i]', 'r.moves<=(i===30?14:i===31?15:parcelLimits[i])')
    edit('this.starRecords[level]={stars,moves}',`this.starRecords[level]={stars,moves,
        needChain:chain<this.chainTarget?this.chainTarget:0,
        needMoves:moves>this.moveTarget?this.moveTarget:(!this.chainTarget && moves>this.distanceLevel.gold?this.distanceLevel.gold:0)}`)
    edit('  scoreParcel(){',`  rematch(chapter){
    const start=chapter*10
    let pick=null
    for(let i=start;i<start+10;i++){
      const r=this.starRecords[i]
      if(!r || r.stars>=3 || (pick && pick.stars>=r.stars))continue
      pick={...r,level:i}
    }
    return pick
  }
  scoreParcel(){`)
  }
  if(name==='language.js'){
    edit('const translations = {',`const translations = {
    'Săn sao':['Star hunt','追星'],
    'Thử lại':['Retry','再试一次'],`)
  }
  if(name==='main.js'){
    edit('    chapterPicker.onchange=()=>{',`    const replay=document.createElement('button')
    replay.id='starReplay'
    replay.hidden=true
    el('packGrid').after(replay)
    stitch(replay,600,42)
    chapterPicker.onchange=()=>{
      const target=game.rematch(Number(chapterPicker.value))
      replay.hidden=el('packGrid').hidden || !target
      if(target){
        const goals=[]
        if(Number.isInteger(target.needChain)&&target.needChain>0)goals.push('×'+target.needChain)
        if(Number.isInteger(target.needMoves)&&target.needMoves>0)goals.push('≤ '+target.needMoves+tr(' lượt'))
        replay.textContent='★ '+tr('Săn sao')+' · '+tr('Màn ')+(target.level+1)+(goals.length?' · '+goals.join(' + '):'')
        replay.onclick=()=>chooseMode('',target.level)
      }`)
    // No animation between nudges. bindTape, resize and resume wake the loop.
    edit('rest=beat<500?0:Math.min(360,2400-beat)','rest=beat<500?0:2400-beat')
    edit('else rest=sequence.cut?80:160','else return')
    edit("game.canReuseSheet(t) && el('lookout').hidden ? 220", "game.canReuseSheet(t) && el('lookout').hidden ? (game.guiding && !missedUntil ? 450 : 220)")
  }
  if(name==='game.css')return `
#packages #starReplay{width:auto;max-width:98%;padding:0 5cqw;min-height:clamp(36px,10.8cqw,52px);margin:1cqw auto;font-size:clamp(12px,3.55cqw,19px);color:#fff9df;background:linear-gradient(#208988,#05545c);border:2px solid #713811;border-radius:50px;box-shadow:inset 0 0 0 2px #ffd67c,0 3px 0 #7d3a13;position:relative}
#packages.modeChoice #starReplay,#packages #starReplay[hidden]{display:none}
#packages #starReplay::after{content:"";position:absolute;inset:3px;background:var(--thread) center/100% 100% no-repeat;pointer-events:none}
`
}

