import {source50} from './campaign50-engine.mjs'
export function sourceClear(name){
  let s=source50(name==='campaign50.js'?'clear-five.js':name,true)
  function edit(a,b){
    if(!s.includes(a))throw Error('Missing '+a)
    s=s.replace(a,()=>b)
  }
  function section(a,b,replacement){
    const i=s.indexOf(a), j=s.indexOf(b,i)
    if(i<0||j<0)throw Error(a+' -> '+b)
    s=s.slice(0,i)+replacement+s.slice(j)
  }
  if(name==='cascade.js'){
    edit('./campaign50.js','./clear-five.js')
    s=s.replaceAll('level-3','level').replaceAll('.campaign50','.clear5')
    section('export const storyParcels','export function stampRank',`export const storyParcels=boards.map(b=>b.items.map(item=>item[0]))
export const storyDifficulty=boards.map(b=>b.difficulty)
export const parcelLimits=boards.map(b=>b.limit)
export const goldLimits=boards.map(b=>b.gold)
export const silverLimits=boards.map(b=>b.silver)
`)
    section('  isAirLesson(level){','  get hasColors()',`  isAirLesson(){return false}
  distanceLesson(){return null}
  upgradeLesson(){return null}
  get bubblesLeft(){return this.cells.length-this.count}
  canTwist(t){
    return this.bubblesLeft>0 && this.bubblesLeft<=3 && this.canRefill(t)
      && !this.pending.size && !this.guiding && ![...this.presses.values()].some(p=>p.id!=null)
  }
  twist(t){
    if(!this.canTwist(t))return false
    const live=this.cells.filter(c=>!this.isFlat(c.i))
    const wave={hits:0}
    this.moves+=1
    this.sound('carton',1)
    live.forEach(({i},k)=>{
      this.waves.set(i,wave)
      this.pending.set(i,t+90+k*82)
    })
    return true
  }
`)
    edit('const difficulty=level===0?0:level<3?1:2','const difficulty=boards[level].difficulty')

    edit('this.tutorialBoard=this.isAirLesson(level) || !!this.distanceLevel || !!this.upgradeLevel','this.tutorialBoard=!!boards[level].guide.length')
    section('  get guideTarget(){','  sheet(t,',`  get guideTarget(){
    return this.guiding && !this.pending.size ? boards[this.level].guide[this.moves] ?? null : null
  }
`)
    edit('this.moves++','this.moves++\n    if(this.guiding && this.moves>=boards[this.level].guide.length)this.guiding=false')
    edit('for(const [row,col,axis] of layout.colors)this.setArrow(row*this.cols+col,[0,1,2,3].map(i=>Number(i===axis)),-Infinity)','for(const [row,col] of layout.colors)this.setArrow(row*this.cols+col,[1],-Infinity)')
    section('  axisBetween(', '  countSqueeze(i){', `  spawnArrow(t,exclude,origin){
    const a=this.cells[origin]
    const candidates=this.cells.filter(c=>this.available(c.i) && !this.arrows[c.i])
    const distance=c=>(c.row-a.row)**2+(c.col-a.col)**2
    candidates.sort((x,y)=>distance(x)-distance(y))
    const pick=candidates.find(c=>this.neighbors(c.i).some(j=>this.available(j)))
    if(pick)this.setArrow(pick.i,[1],t)
  }
  pumpArrows(i,t){
    let pumped=false
    for(const j of this.neighbors(i)){
      if(this.arrows[j]?.[0]!==1 || this.pending.has(j) || this.isFlat(j))continue
      this.setArrow(j,[2],t)
      this.streams.push({from:i,to:j,t,added:1})
      pumped=true
    }
    return pumped?4:0
  }
  fireArrows(i,ranks,t,wave){
    const a=this.cells[i]
    let fired=false
    for(const j of this.neighbors(i)){
      const b=this.cells[j]
      if(ranks[0]===1 && b.col!==a.col && b.row!==a.row)continue
      if(!this.available(j))continue
      this.waves.set(j,wave)
      this.pending.set(j,t+this.cfg.directional.waveMs+(wave.windup && wave.hits===1?64:0))
      fired=true
    }
    if(fired)this.sound('cascade')
  }
`)
    edit('if(this.challenge?.chapter===1 && !this.partyGift && hit && this.opened(target)===9)', 'if(hit && this.opened(target)===target.cover.length)')
    edit('this.partyAt=t','this.partyAt=this.bonusAt=t; if(this.count*2<=this.cells.length+this.preFlat.size)this.earlyGift=true')
    edit('this.progressCount===this.total','left===0')
    edit('}else this.claim(t)','}else {this.sound("waveEnd",Math.max(6,wave.hits));this.claim(t)}')
    edit('if(this.exhausted) {\n      this.cancelHolds(t)', 'if(left>0 && left<=3 && !this.pending.size)this.sound("airTransfer",6-left)\n    if(this.exhausted) {\n      this.cancelHolds(t)')
    edit('this.stamp=0',`this.stamp=0
    this.earlyGift=false
    this.bestChain=0
    this.chainStarAt=-Infinity
    this.chainTarget=[8,12,10,12,12][level]
    this.splitTarget=[0,0,7,8,8][level]
    this.splitCount=0
    this.starRecords??=[]
    this.result=null`)
    edit('wave.hits++',`wave.hits++
    // A shared relay crosses the threshold once, even when several colors fire.
    if(wave.hits===this.splitTarget){
      this.splitCount++
      if(this.splitCount===2 && this.bestChain<this.chainTarget){
        this.chainStarAt=t
        this.sound('stamp')
      }
    }
    if(wave.hits>this.bestChain){
      this.bestChain=wave.hits
      if(wave.hits===this.chainTarget && this.splitCount<2){
        this.chainStarAt=t
        this.sound('stamp')
      }
    }`)
    edit('this.stamp=stampRank(size,this.totalMoves,this.distanceLevel)',`const efficient=this.totalMoves<=goldLimits[size], chain=this.bestChain>=this.chainTarget || this.splitCount>=2
      const stars=1+Number(efficient)+Number(chain)
      this.stamp=stars
      this.result={level:size+1,stars,earlyGift:this.earlyGift,moves:this.totalMoves,chain:this.bestChain,efficient,chainStar:chain,splitCount:this.splitCount}
      const prev=this.starRecords[size]
      if(!prev || stars>prev.stars || (stars===prev.stars && this.totalMoves<prev.moves))
        this.starRecords[size]={...this.result,earlyGift:!!prev?.earlyGift || this.earlyGift}
      else if(this.earlyGift)prev.earlyGift=true`)
    edit('if(this.lastStorySheet)this.awake=true','this.awake=false')
  }
  if(name==='render.js'){
    section('function arrowPalette(ranks){','function drawArrowBubble',`function arrowPalette(ranks){
  return ranks[0]===2 ? ['#fff7ad','#ffb41b','#9c420a'] : ['#affff9','#16b9aa','#09546b']
}
`)
    edit('const full=ranks.includes(3)','const full=ranks[0]===2')
    edit('const ranks=game.arrows[c.i], full=ranks.includes(3)','const ranks=game.arrows[c.i], full=ranks[0]===2')
    edit('const size=pumped ? .88+.18*clamp((hits-3)/3) : 1','const size=full?1:.94')
    section(' const icon=new Path2D()', ' if(glint>.03)', ' if(hits)drawBlastCount(film,hits,dark)\\n'.replace('\\n','\n'))
    edit('900 40px','900 48px')
    s=s.replaceAll('hits,0,32','hits,0,3')
    // Only the uncovered part of the stationary prize is painted in color.
    edit('if(!incoming && rolled>0) drawFlight(output,game,art,t,reduced)',`if(!incoming && rolled>0){
          output.save()
          output.beginPath()
          output.rect(0,0,1530,game.rollEdge(rolled))
          output.clip()
          drawFlight(output,game,art,t,reduced)
          output.restore()
        }`)
    edit('if(reduced) output.globalAlpha=1-rolled','if(reduced) {output.beginPath();output.rect(0,edge,1530,2720);output.clip()}')
  }
  if(name==='toy-phone.js'){
    edit("g.stroke(new Path2D('M-30 3H30M-14 -12L-30 3L-14 18M14 -12L30 3L14 18'))","g.beginPath();g.arc(-26,-11,6,0,Math.PI*2);g.fill()")
    edit('}else if(game.opened(p) && age>=0){','}else if(game.opened(p) && age>=0 && t>=game.arrival){')
  }
  if(name==='main.js'){
    edit("tr('Kéo thùng để đưa bóng về gần ngón cái. Chạm kính lúp để phóng to hoặc về giữa.')","'Chạm kính lúp để phóng to rồi kéo bàn. Chạm lần nữa để về giữa.'")
    section('    const steps=game.upgradeLevel?', "    if(el('guideText').textContent!==label)",`    const burst=game.arrows[i]?game.forecast(i):0
    marker.classList.toggle('showCount',burst>1)
    const label=game.level===0
      ? (burst?'Bóp bóng vàng để nổ '+burst+' bóng!':'Bóp ô này để dồn hơi vào bóng xanh.')
      : (burst?'Bóp một lần, nổ '+burst+' bóng!':'Bóp ở giữa để làm căng cả hai bóng.')
`)
    edit('function incomingParcel(now,compact=false)', 'function incomingParcel(now,compact=false,reward=null)')
    edit('sequence.automatic=!!cfg.tutorialParcels && game.story && game.tutorialBoard',`sequence.automatic=!reward
    sequence.reward=reward`)
    edit('game.arrival + (game.newStickers.length ? 960 : 180)', 'game.arrival + 560')
    edit('newSheet(false)\n            incomingParcel(t,true)',`const reward=game.result
            newSheet(false)
            incomingParcel(t,true,reward)`)
    edit('const score=game.best[d],rank=stampRank(d,score,d===0?cfg.distanceTutorial:null)', 'const result=game.starRecords[d], rank=result?.stars')
    section('          const seal=document.createElement', '        }\n        button.setAttribute',`          const stars=document.createElement('strong')
          stars.textContent='★'.repeat(rank)+'☆'.repeat(3-rank)
          record.append(stars,document.createTextNode((result.earlyGift?'🎁 ':'')+result.moves+' lượt'))
          label+=', '+rank+' sao, '+result.moves+' lượt'
`)
    section('      stampHelp.textContent=', '\n    }',`      stampHelp.textContent='★ Bóp sạch · ★ Tối đa '+goldLimits[game.level]+' lượt · ★ Nổ ít nhất '+game.chainTarget+' bóng trong một cú'+(game.splitTarget?' hoặc 2 cú từ ×'+game.splitTarget+' ('+Math.min(2,game.splitCount)+'/2)':'')+'. Chuỗi tốt nhất ván này: '+game.bestChain+'.'`)
    edit("if (game.lastStorySheet && t>=game.arrival+1100", "if (game.lastStorySheet && t>=game.arrival+1800")
    edit("i<3?tr('Học'):tr(['Dễ','Trung bình','Khó']", "tr(['Dễ','Vừa','Khó']")
    edit('game.level-3','game.level')

    section("    el('goalText').textContent=", "    if(game.extraMode){",`    el('goalText').textContent=(game.cells.length-game.preFlat.size)+' bóng'
    el('airHelp').textContent='Bóng xanh làm nổ các ô sát bên theo hàng và cột. Bóp bóng thường bên cạnh để bóng xanh căng vàng, nổ cả ô chéo. × tính cả chuỗi nổ.'
    el('toyHelp').textContent='Bóng vàng giữ hơi đến khi bóp hoặc bị nổ lan. Mở đủ ô của mỗi món được thêm 2 lượt. Khi cuộn xốp mới thấy đồ chơi.'
    retryTip.textContent='Nối các bóng màu trước khi bóp. Mỗi món đồ chơi tặng 2 lượt.'
`)
    edit("el('parcelHelp').textContent=instructions","el('parcelHelp').textContent='🎁 Mở món đầu khi còn ít nhất nửa tấm. Còn 1–3 bóng, chạm hoặc xoay nút Vặn để dọn trong 1 lượt.'")
    section("        const caption = !game.guiding", "        const count=lidTurns",`        const left=game.bubblesLeft
        const caption=left===0 && game.result?'★'.repeat(game.result.stars)+'☆'.repeat(3-game.result.stars)+' · ×'+game.bestChain:
          game.canTwist(t)?'↻ Vặn ×'+left:
          t-game.chainStarAt<1250?game.bestChain>=game.chainTarget?'★ Chuỗi '+game.bestChain+' bóng!':'★ 2 cú ×'+game.splitTarget+'!':game.exhausted?'Còn '+left+' bóng':
          game.guiding?'Bóp hết '+left+' bóng':t-game.bonusAt<1500?game.earlyGift?'🎁 +2 lượt!':'Thêm 2 lượt!':
          game.pending.size?'Nổ lan! · Còn '+left:
          !game.moves?'★ ×'+game.chainTarget+(game.splitTarget?' hoặc 2 cú ×'+game.splitTarget:''):
          'Còn '+left+(game.bestChain>=game.chainTarget || game.splitCount>=2?' · ★':game.splitCount===1?' · 1 cú ×'+game.splitTarget:' · ★ ×'+game.chainTarget)
`)
    edit('  function pointerDown(e) {',`  const knob=el('hint')
  const wind=()=>{
    const now=clock()
    if(paused || sequence || !cameraReady(now) || camera.contacts.size || !game.twist(now))return
    if(!motionPref.matches)canvas.animate([{rotate:'0deg'},{rotate:'-2deg',scale:'.965',offset:.34},{rotate:'1deg'},{rotate:'0deg'}],{duration:350})
    queueFrame()
  }
  let grip=null
  knob.onpointerdown=e=>{
    if(!game.canTwist(clock()) || e.button!==0 || !e.isPrimary)return
    const r=knob.getBoundingClientRect()
    grip={id:e.pointerId,x:r.left+r.width/2,y:r.top+r.height/2,angle:0}
    knob.setPointerCapture(e.pointerId)
  }
  knob.onpointermove=e=>{
    if(grip?.id!==e.pointerId)return
    const x=e.clientX-grip.x,y=e.clientY-grip.y
    if(Math.hypot(x,y)<8)return
    const a=Math.atan2(y,x),d=a-(grip.last??a)
    grip.last=a
    grip.angle+=Math.atan2(Math.sin(d),Math.cos(d))
    if(Math.abs(grip.angle)>1.45){grip=null;wind()}
  }
  knob.onlostpointercapture=()=>{grip=null}
  knob.onclick=wind
  knob.onkeydown=e=>{
    if(e.key==='Enter'||e.key===' '){e.preventDefault();wind()}
  }
  function pointerDown(e) {`)
    edit("const hint=el('hint')",`const hint=el('hint')
          const ready=game.canTwist(t)
          if(ready!==hint.classList.contains('wind')){
            hint.classList.toggle('wind',ready)
            if(ready){hint.setAttribute('role','button');hint.tabIndex=0}
            else {hint.removeAttribute('role');hint.removeAttribute('tabindex')}
          }`)
    edit("tr('Bạn đã mở ')+game.progressCount+'/'+game.total+tr(' ô trong ')", "'Còn '+game.bubblesLeft+' bóng sau '")
    edit("el('packages').classList.toggle('modeChoice',won)", "el('packages').classList.remove('modeChoice')")
    edit("tr(won?'Đã mở 2 chế độ!':'Chọn kiện hàng')","won?(storyParcels.every((_,i)=>game.best[i])?'Bóp sạch 5 màn!':'Bóp sạch màn 5!'):'Bóp sạch · Chọn màn'")
    edit('const focus=won?extras.firstElementChild:',"el('closePacks').textContent=won?'Chơi lại':'Quay lại'\n      const focus=")
    edit('d===game.level) return resume()', 'd===game.level && !won) return resume()')
    edit("el('closePacks').onclick=()=>{","el('closePacks').onclick=()=>{\n      if(game.lastStorySheet && Number.isFinite(game.claimAt))return chooseMode('',0)")
  }
  if(name==='game.css')s+='\n#packGrid .packRecord{flex-direction:column;gap:0.6cqw}#packGrid .packRecord strong{font-size:4cqw;color:#ac5008;line-height:1.2}'
  if(name==='game.css')s+='\n#packages #chapterPicker,#packages #routes,#packages #todayPack,#packages .extras{display:none!important}'
  if(name==='index.html')s=s.replace('Dễ 1/50','Dễ 1/5').replace('Mở đủ <span id="goalText">','Bóp hết <span id="goalText">').replace('Đổi kiện sẽ bắt đầu ván mới và giữ đồ chơi đã nhận.','Bóp hết bóng để qua màn. Mỗi món đồ chơi tặng 2 lượt.')
  if(name==='game.css')s+='\n#stage #playDock #hint.wind{display:inline-grid;place-items:center;cursor:pointer;touch-action:none;pointer-events:auto;border-radius:30px;background:linear-gradient(#ffe97d,#ffab25);color:#603319;text-shadow:none;box-shadow:0 3px #9a4616;outline:1px dashed #b67425;outline-offset:-4px;min-height:40px;padding:0 12px;font-size:15px}'
  return s
}
