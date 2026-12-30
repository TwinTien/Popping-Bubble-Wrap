export function parcelArt(name,edit){
  if(name==='intro-art.js'){
    edit('reel = null, automatic = false) {','reel = null, automatic = false, nudge = 0) {')
    edit('alpha(opacity, () => at(x, y, tilt, s, () => {','alpha(opacity, () => at(x + 6*nudge, y, tilt + .012*nudge, s, () => {')
    edit('else dream(sequence.cut, overhead, true, null, sequence.automatic)',`else if(sequence.reward && !opening){
            const elapsed=age-cfg.nextParcelMs
            const u=quiet?1:smooth((elapsed+650)/650)
            const beat=(elapsed+2500)%2400
            const nudge=quiet || sequence.cut || elapsed<0 || beat>480 ? 0 : sin(beat*PI/120)*sin(beat*PI/480)
            save(()=>{
              g.translate(0,760*(1-u))
              dream(sequence.cut,overhead,true,null,false,nudge)
            })
            const r=sequence.reward
            save(()=>{
              rect(103,40,514,213,'#42260e4a',null,0,46)
              rect(103,32,514,209,'#ffeac0','#814317',6,46)
              rect(115,44,490,185,'#fff1cc','#e6ae59',3,36)
              caption(tr('Màn ')+r.level+'  •  '+tr(r.title||'Bóp sạch!'),360,80,32,'#71340e')
              for(let k=0;k<3;k++){
                const x=270+k*90, lit=k<r.stars
                const q=quiet?1:sat((elapsed+790-100*k)/260)
                at(x,141,0,1+.2*sin(q*PI),()=>{
                  paint('M0 -36L11 -13L37 -10L18 8L23 34L0 22L-23 34L-18 8L-37 -10L-11 -13Z',lit?lin(0,-34,0,34,'#fff6ae','#ffca24','#f88a12'):'#ebd3a8',lit?'#ac560d':'#c09864',4)
                })
              }
              caption(r.moves+tr(' lượt')+(r.chain>1?'  •  '+tr('Chuỗi lớn nhất')+' ×'+r.chain:''),360,201,26,'#743b15')
            })
          }else dream(sequence.cut, overhead, true, null, sequence.automatic)`)
  }
}


// Campaign only. The five-sheet prototype shares the parcel animation above.
export function campaignStars(name,edit,section){
  if(name==='cascade.js'){
    edit('this.best = {}', 'this.best = {}; this.starRecords=[]')
    edit('best:this.best}', 'best:this.best,stars:this.starRecords}')
    edit('const score=data.best?.[i]',`const score=data.best?.[i]
        const r=data.stars?.[i]
        if(r && Number.isInteger(r.stars) && r.stars>=1 && r.stars<=3 &&
           Number.isInteger(r.moves) && r.moves>0 && r.moves<=parcelLimits[i])this.starRecords[i]=r`)
    edit('this.stamp=0',`this.stamp=0
    if(!uncover)this.bestChain=0
    this.chainStarAt=-Infinity
    this.result=null
    this.moveTarget=this.distanceLevel?.silver??silverLimits[level]
    this.chainTarget=!this.story?0:level<3?[0,6,3][level]:[4,5,6,6,7][Math.floor(level/10)]`)
    edit('wave.hits++',`wave.hits++
    if(this.story && wave.hits>this.bestChain){
      this.bestChain=wave.hits
      if(wave.hits===this.chainTarget){
        this.chainStarAt=t
        this.sound('stamp')
      }
      // The toy can be found before the last bubbles in the same wave burst.
      if(this.result){
        this.scoreParcel()
        if(wave.hits===this.chainTarget)this.save()
      }
    }`)
    edit('  claim(t){',`  scoreParcel(){
    const level=this.level, moves=this.totalMoves, chain=this.bestChain
    const stars=1+Number(moves<=this.moveTarget)+Number(this.chainTarget?chain>=this.chainTarget:moves<=this.distanceLevel.gold)
    this.stamp=stars
    this.result={level:level+1,moves,stars,chain,title:'Mở kiện thành công!'}
    const prev=this.starRecords[level]
    if(!prev || stars>prev.stars || (stars===prev.stars && moves<prev.moves))
      this.starRecords[level]={stars,moves}
  }
  claim(t){`)
    edit('this.stamp=stampRank(size,this.totalMoves,this.distanceLevel)', 'if(this.story)this.scoreParcel(); else this.stamp=stampRank(size,this.totalMoves,this.distanceLevel)')
  }
  if(name==='language.js'){
    edit('const translations = {',`const translations = {
    'Mở kiện thành công!':['Parcel opened!','开箱成功！'],
    'Chuỗi lớn nhất':['Best chain','最大连爆'],
    'Tìm đủ đồ chơi':['Find all toys','找齐玩具'],
    'Một cú':['One pop','一次连爆'],
    'Kéo dao sang phải để mở kiện tiếp theo.':['Drag the cutter right to open the next parcel.','向右拖动小刀打开下一个包裹。'],`)
  }
  if(name==='main.js'){
    edit('function incomingParcel(now,compact=false)', 'function incomingParcel(now,compact=false,reward=null)')
    edit('sequence.automatic=!!cfg.tutorialParcels && game.story && game.tutorialBoard',`sequence.reward=reward
    sequence.automatic=!reward && !!cfg.tutorialParcels && game.story && game.tutorialBoard`)
    edit('if(cfg.tutorialParcels && (game.tutorialBoard || cfg.quickStart)){', 'if(cfg.tutorialParcels && game.story){')
    edit('newSheet(false)\n            incomingParcel(t,true)',`const reward=game.result
            newSheet(false)
            incomingParcel(t,true,reward)`)
    edit('Ba màn đầu tự mở hộp. Từ màn 4, kéo dao sang phải để cắt băng keo.', 'Kéo dao sang phải để mở kiện tiếp theo.')
    edit('const score=game.best[d],rank=stampRank(d,score,d===0?cfg.distanceTutorial:null)',`const saved=game.starRecords[d],score=saved?.moves??game.best[d]
        const rank=saved?.stars??(score?1+Number(score<=(d?silverLimits[d]:cfg.distanceTutorial.silver))+Number(!d&&score<=cfg.distanceTutorial.gold):0)`)
    section('          const seal=document.createElement','        }\n        button.setAttribute',`          const stars=document.createElement('strong')
          stars.textContent='★'.repeat(rank)+'☆'.repeat(3-rank)
          record.append(stars,document.createTextNode(score+tr(' lượt')))
          label+=', '+stars.textContent+', '+score+tr(' lượt')
`)
    section('      stampHelp.textContent=', '\n    }',`      stampHelp.textContent='★ '+tr('Tìm đủ đồ chơi')+' · ★ ≤ '+game.moveTarget+tr(' lượt')+
        (game.chainTarget?' · ★ '+tr('Một cú')+' ≥ ×'+game.chainTarget+' · '+tr('Chuỗi lớn nhất')+' ×'+game.bestChain:' · ★ ≤ '+cfg.distanceTutorial.gold+tr(' lượt'))`)
    edit('const caption = !game.guiding ? sheetCaption(game,t)',`const caption = game.result ? '★'.repeat(game.result.stars)+'☆'.repeat(3-game.result.stars)+' · '+game.result.moves+tr(' lượt')
          : t-game.chainStarAt<1250 ? '★ '+tr('Chuỗi lớn nhất')+' ×'+game.bestChain
          : !game.guiding ? sheetCaption(game,t)`)
    edit("tr(won?'Đã mở 2 chế độ!':'Chọn kiện hàng')", "tr(won?'Đã mở 2 chế độ!':'Chọn kiện hàng')+(won && game.result?' · '+'★'.repeat(game.result.stars)+'☆'.repeat(3-game.result.stars):'')")
  }
  if(name==='game.css')return '\n#packGrid .packRecord{flex-direction:column;gap:.3cqw}#packGrid .packRecord strong{font-size:3.55cqw;color:#ac5008;line-height:1.15}'
}
