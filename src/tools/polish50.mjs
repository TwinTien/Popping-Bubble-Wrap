// Applied only to the 50-level bundles. Keep legacy builds and the five-sheet experiment independent.
export function polish50(name,edit){
  if(name==='pockets.js'){
    edit('const spread=pose.depth*pose.depth*(2-pose.depth)',`// The soft pad seats early, resists, then yields in the last part of the hold.
  const spread=pose.depth*(.79+.21*pose.depth)+.045*pose.tension**4*pose.depth*(1-pose.depth)`)
    edit('ctx.scale(.46+.52*footprint,.34+.52*footprint-.06*taut)','ctx.scale(.62+.38*footprint,.50+.39*footprint-.045*taut)')
    edit('ctx.translate(dx*(.69-.22*d),dy*(.69-.22*d))','ctx.translate(dx*(.56-.21*d),dy*(.56-.21*d))')
    edit('shine(8,28,34,10,','shine(8,25+5*taut,36+6*taut,11-4*taut,')
    edit('foldedSurfaces.set(key,tile)',`// Bound retained bitmap memory while moving between chapters.
    if(foldedSurfaces.size>=112)foldedSurfaces.delete(foldedSurfaces.keys().next().value)
    foldedSurfaces.set(key,tile)`)
  }
  if(name==='cascade.js'){
    edit('  get challengeBest(){',`  weekCount(day){
    const date=Date.parse(day)
    const monday=date-((new Date(date).getUTCDay()+6)%7)*86400000
    return Object.keys(this.album.days).filter(d=>{
      const stamp=Date.parse(d)
      return stamp>=monday && stamp<=date && this.album.days[d]>0
    }).length
  }
  get challengeBest(){`)
    edit('this.moveTarget=this.distanceLevel?.silver??silverLimits[level]',`this.moveTarget=this.distanceLevel?.silver??silverLimits[level]
    // Tighten only the optional star on small prizes with spare turns.
    const boardGoal=this.story && boards[level-3]
    if(boardGoal)this.moveTarget=Math.min(this.moveTarget,boardGoal.cost+2)`)
    edit('this.chainTarget=!this.story?0:level<3?[0,6,3][level]:[4,5,6,6,7][Math.floor(level/10)]',`this.chainTarget=!this.story?0:level<3?[0,6,3][level]:[
      4,4,5,4,5,5,6,
      5,5,6,5,6,5,6,6,5,7,
      5,6,6,7,6,7,6,7,6,8,
      6,6,7,6,7,7,8,6,7,8,
      7,7,8,7,7,8,7,8,7,9
    ][level-3]`)
    edit('this.sound(\'filmSnap\',i,power,2*a.col/(this.cols-1)-1,press?1:0)',"this.sound('filmSnap',i,power,2*a.col/(this.cols-1)-1,press?1:0,wave.hits)")
    edit('this.aftershock={i,t,hits:wave.hits}',`if(!this.aftershock || t-this.aftershock.t>200 || wave.hits>=this.aftershock.hits)
        this.aftershock={i,t,hits:wave.hits}`)
    edit('this.starRecords[level]={stars,moves}',`this.starRecords[level]={stars,moves}
    this.result.moveTarget=this.moveTarget
    this.result.chainTarget=this.chainTarget
    this.result.nextGoal=chain<this.chainTarget?this.chainTarget:0
    this.result.nextLimit=moves>this.moveTarget?this.moveTarget:(!this.chainTarget && moves>this.distanceLevel.gold?this.distanceLevel.gold:0)
    this.result.record=chain>=5 && chain>(this.album.longest||0)
    if(this.result.record)this.album.longest=chain`)
    edit('if(a){\n        if(a.mailVersion',`if(a){
        if(Number.isInteger(a.longest)&&a.longest>0&&a.longest<=56)this.album.longest=a.longest
        if(a.mailVersion`)
    edit('if(wave.hits===this.chainTarget)this.save()',`if(wave.hits===this.chainTarget)this.save()
        if(this.result.record)this.recordDirty=true`)
    edit('this.stampPending=false\n      if(t<this.arrival)', 'this.stampPending=false\n      if(this.recordDirty){this.saveAlbum();this.recordDirty=false}\n      if(t<this.arrival)')
    edit('this.result={level:level+1,moves,stars,chain,title:', 'const previousRecord=this.result?.record\n    this.result={level:level+1,moves,stars,chain,title:')
    edit('this.result.record=chain>=5', 'this.result.record=previousRecord || chain>=5')
  }
  if(name==='render.js'){
    edit('const age=clamp((t-game.aftershock.t)/390)',`const strength=clamp((game.aftershock.hits-4)/8)
    const age=clamp((t-game.aftershock.t)/(330+180*strength))
    const side=2*game.cells[game.aftershock.i].col/(game.cols-1)-1
    const recoil=sin(age*Math.PI*2)*(1-age)**2*strength
    m.tilt+=.008*side*recoil
    m.x-=10*side*recoil
    m.top+=.9*recoil
    m.bottom+=.45*recoil`)
    edit('    if(game.mega && t-game.mega.t<670){',`    // A travelling displacement on sealed film, never a second pop.
    const shock=game.aftershock
    if(shock && t-shock.t<490){
      const origin=cells[shock.i], amp=clamp((shock.hits-4)/7)
      for(const c of cells){
        if(game.isFlat(c.i)||game.presses.has(c.i))continue
        const dx=c.col-origin.col,dy=c.row-origin.row,d=Math.hypot(dx,dy)
        const u=(t-shock.t-31*d)/176
        if(!d || u<=0 || u>=1)continue
        const kick=sin(tau*u)*(1-u)*amp
        const m=offsets.get(c.i)??{x:0,y:0,squeeze:0}
        m.x+=dx/d*kick*9
        m.y+=dy/d*kick*9
        m.squeeze+=.55*kick
        offsets.set(c.i,m)
      }
    }
    if(game.mega && t-game.mega.t<670){`)
  }
  if(name==='audio.js'){
    edit('play(event, n, strong, chain = 1, color = null)', 'play(event, n, strong, chain = 1, color = null, hits = 1)')
    edit('let last = source.connect(level)',`if(board && hits>1){
          source.playbackRate.value*=1+Math.min(.22,(hits-1)*.024)
          level.gain.value*=Math.max(.64,1-.045*hits)
        }
        let last = source.connect(level)`)
    edit('n>=8 ? .49:.32,.64','n>=12?.53:n>=8?.46:.32,n>=12?.54:n>=8?.61:.73')
    edit('const levels = new Map()', 'const levels = new Map()\n  let lastRelay=-Infinity')
    edit('else if (event === \'filmSnap\' && !manual && progress>=3) vibrate(5)',`else if(event==='filmSnap' && !manual && progress>=3){
      const now=performance.now()
      if(now-lastRelay>95){vibrate(5);lastRelay=now}
    }`)
    edit('vibrate(cell>=8?[14,24,9]:11)','vibrate(cell>=12?[18,28,12]:cell>=8?[14,24,9]:10)')
  }
  if(name==='rewards.js'){
    edit('  const twirl=game.difficulty===1&&!reduced?Math.sin(Math.PI*2*ramp(230,495)):0',`  // Short, toy-specific movements between the landing and the flight.
  const beat=ramp(305,445), arc=Math.sin(Math.PI*beat)
  const wobble=Math.sin(beat*4*Math.PI)*arc
  let slide=0,hop=0,turn=0
  if(!reduced && age>305 && age<750){
    const id=prize.toy
    if(game.book===3){
      slide=(id===4?135:84)*wobble
      hop=(id===4?95:id===6?65:10)*arc
      turn=(id===5?.15:.06)*wobble
    }else if(game.book===4){
      slide=id===2?Math.round(wobble*3)*12:0
      hop=id===1?22*arc:10*Math.abs(wobble)
      turn=id===6?2*Math.PI*beat*beat*(3-2*beat):.08*wobble
    }else if(game.book===2){
      turn=(id===4?.34:.16)*wobble
      hop=(id===3?90:26)*Math.abs(wobble)
    }else{
      const spring=game.book===0?id===2:id===6
      hop=spring?82*Math.sin(beat*2*Math.PI)**2:(id===0?40:16)*arc
      slide=(id===0?28:spring?36:10)*wobble
      turn=(id===1||id===3?.32:.13)*wobble
    }
  }
`)
    edit('ctx.translate(px+side*86*duet,py-54*duet-34*Math.abs(twirl))','ctx.translate(px+side*86*duet+slide,py-54*duet-hop)')
    edit('ctx.rotate(.18*twirl+.19*side*duet','ctx.rotate(turn+.19*side*duet')
  }
  if(name==='camera.js'){
    edit('        const delta = Math.sign(dy)',`        if(this.game.thumb){
          // Drag away from the bottom corner to bring the far side of the sheet closer.
          const gain=2.35*(1-zoomDragPx/distance)
          const zoom=Math.max(this.startView.scale,1+Math.min(.55,(distance-zoomDragPx)/150))
          const anchor=this.zoomFrom(this.startView,[.5,.5],[.5,.5],zoom/this.startView.scale)
          this.view=this.bounds(anchor.x-dx*gain/w,anchor.y-dy*gain/h,zoom)
          return
        }
        const delta = Math.sign(dy)`)
  }
  if(name==='language.js')edit('const translations = {',`const translations = {
  'Kéo kính lúp lên để đưa hàng trên xuống. Chạm để phóng to hoặc về giữa.':['Drag the lens up to bring the top row down. Tap to zoom or reset.','向上拖动放大镜即可拉低顶行。轻点放大或复位。'],
  'Kỷ lục chuỗi':['Best chain','连爆纪录'],
  'Kỷ lục mới!':['New record!','新纪录！'],
  'Vừa':['Normal','普通'],
  'Tuần này':['This week','本周'],
  'Chạm để bóp. Giữ để xem hơi truyền, rê ra trước khi nổ để hủy.':['Tap to pop. Hold to preview air transfer. Slide away before the pop to cancel.','轻点捏破，长按预览传气，爆破前滑出取消。'],

  'Phóng to bằng kính lúp rồi kéo bàn. Chạm kính lúp lần nữa để về giữa.':['Zoom with the lens, then drag. Tap the lens again to reset.','点放大镜后可拖动画面，再点一次复位。'],
  'Mục tiêu':['Goal','目标'],`)
  if(name==='intro-art.js'){
    edit("tr(r.title||'Bóp sạch!')","tr(r.record?'Kỷ lục mới!':r.title||'Bóp sạch!')")
    edit("caption(r.moves+tr(' lượt')+(r.chain>1?'  •  '+tr('Chuỗi lớn nhất')+' ×'+r.chain:''),360,201,26,'#743b15')",`const chain=r.chain>1?'  •  ×'+r.chain:''
              const goal=r.nextGoal?'×'+r.nextGoal:r.nextLimit?'≤ '+r.nextLimit+tr(' lượt'):''
              caption(r.moves+tr(' lượt')+chain+(goal?'  •  '+tr('Mục tiêu')+' '+goal:''),360,201,goal?23:27,'#743b15')`)
  }
  if(name==='main.js'){
    edit("tr(['Dễ','Trung bình','Khó'][storyDifficulty[i]])","tr(['Dễ','Vừa','Khó'][storyDifficulty[i]])")
    edit("    const score=game.totalMoves+tr(' lượt')", "    const score=(c.day?tr('Tuần này')+' '+game.weekCount(c.day)+'/7 · ':'')+game.totalMoves+tr(' lượt')")
    edit("      stampHelp.hidden=!!game.extraMode",`      pressTip.innerHTML=game.story?tr('Chạm để bóp. Giữ để xem hơi truyền, rê ra trước khi nổ để hủy.'):originalTip
      stampHelp.hidden=!!game.extraMode`)
    edit("  const basicHelp=", "  const pressTip=el('freeHelp').querySelector('p'),originalTip=pressTip.innerHTML\n  const basicHelp=")
    edit('      game.lastTouch=clock()',`      tip.textContent=(game.thumb?tr('Kéo kính lúp lên để đưa hàng trên xuống. Chạm để phóng to hoặc về giữa.'):tr('Phóng to bằng kính lúp rồi kéo bàn. Chạm kính lúp lần nữa để về giữa.'))
      game.lastTouch=clock()`)
    edit("const label=camera.view.scale.toFixed(1)+'×'",`const label=game.thumb&&camera.mode==='handle'?'↕ ↔':camera.view.scale.toFixed(1)+'×'`)
    edit('    chapterPicker.onchange=()=>{',`    function chapterScores(){
      for(const [idx,title] of chapter50.entries()){
        let total=0
        for(let j=idx*10;j<idx*10+10;j++)total+=game.starRecords[j]?.stars||0
        chapterPicker.options[idx].text=(total===30?'♛ ':'')+(idx+1)+' · '+tr(title)+'   ★ '+total+'/30'
      }
    }
    chapterPicker.onchange=()=>{`)
    edit('      chapterPicker.hidden=open','      chapterScores()\n      chapterPicker.hidden=open')
    edit("      daily.title=tr(mailRule)",`      const delivered=game.weekCount(day)
      daily.textContent=(record?'✓ ':'✉ ')+tr('Kiện hôm nay')+' · '+tr('Tuần này')+' '+delivered+'/7'
      daily.title=tr(mailRule)+(record?' · '+tr('Kỷ lục ')+record+tr(' lượt'):'')`)
    edit("      stampHelp.textContent='★ '", "      stampHelp.textContent=(game.album.longest?tr('Kỷ lục chuỗi')+' ×'+game.album.longest+' · ':'')+'★ '")
    edit('        sequence.slice(clock(), progress)',`        sequence.slice(clock(), progress)
        queueFrame()`)
    edit("        fps?.(tr('Chuyển cảnh'))\n        queueFrame()",`        fps?.(tr('Chuyển cảnh'))
        // A waiting parcel rests between nudges. Pointer input wakes it immediately.
        let rest=0
        if(!sequence.automatic && sequence.canCut(t)){
          const beat=(sequence.age(t)-cfg.dream.nextParcelMs+2500)%2400
          if(sequence.reward && !sequence.cut && !motionPref.matches)rest=beat<500?0:Math.min(360,2400-beat)
          else rest=sequence.cut?80:160
        }
        queueFrame(rest)`)
    edit('game.canReuseSheet(t) && el(\'lookout\').hidden ? 125 : 50',`game.canReuseSheet(t) && el('lookout').hidden ? 220 : (game.story && t-game.lastSnap>3200 ? 100 : 55)`)
  }
}
