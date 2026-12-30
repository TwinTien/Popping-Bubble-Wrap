// Final presentation and tuning for the 50-parcel campaign only.
export function finish50(name,edit){
  if(name==='cascade.js'){
    edit('if(revealed<Math.max(1,needed))continue',`if(revealed<Math.max(1,needed))continue
      // Only the local edge of a discovery glows. Leave a final clue on small prizes.
      if(this.story && this.level>=10 && this.level<30){
        const left=prize.cover.filter(i=>!this.isFlat(i))
        if(this.level>=20 && left.length>2 && ![25,27,28].includes(this.level) && this.moves+4<this.limit)continue
        if(this.level===28){cells.push(...left);continue}
        for(const i of left){
          if(this.neighbors(i).some(j=>prize.cover.includes(j)&&this.isFlat(j))){
            cells.push(i)
            break
          }
        }
        continue
      }`)
    edit('][level-3]',`][level-3]
    if(this.story && [35,36,40,47].includes(level)){
      this.chainTarget--
      this.moveTarget=Math.min(parcelLimits[level],this.moveTarget+1)
    }`)
    edit('this.best = {}; this.starRecords=[]','this.best = {}; this.starRecords=[];this.poppedTotal=0')
    edit('if(Number.isInteger(a.longest)',`if(Number.isSafeInteger(a.poppedTotal)&&a.poppedTotal>0)this.poppedTotal=a.poppedTotal
        if(Number.isInteger(a.longest)`)
    edit('  saveAlbum(){','  saveAlbum(){\n    this.album.poppedTotal=this.poppedTotal')
    edit('super.pop(i,t,press,Math.min(9,wave.hits))',`super.pop(i,t,press,Math.min(9,wave.hits))
    if(this.story)this.poppedTotal++`)
  }
  if(name==='intro.js'){
    edit("return (now-this.start)*(this.phase==='opening' && this.compact ? 1.8 : 1)",`if(this.automatic){
      const elapsed=now-this.start
      if(this.phase==='opening')return elapsed*2.85
      const arrival=this.cfg.nextParcelMs
      return elapsed<620?arrival*elapsed/620:arrival+(elapsed-620)*1.8
    }
    return (now-this.start)*(this.phase==='opening' && this.compact ? 1.8 : 1)`)
  }
  if(name==='audio.js'){
    // Cell IDs are integers. Cycle through the recorded clips without consuming board RNG.
    edit("this.out.gain.value = this.cfg.volume","this.out.gain.value = this.muted?0:this.cfg.volume")
    edit("let slot = color === 'large' ? 0 : Math.floor(n * popSlots) % popSlots",`let slot
        if(board){
          this.popCursor=((this.popCursor??this.lastPop??-3)+3)%popSlots
          slot=this.popCursor
        }else slot=color==='large'?0:Math.floor(n*popSlots)%popSlots`)
    edit("if(board && !this.wrapPops) break","if(board && !this.wrapPops){ this.sample(this.buffers[n%5],.28,1.12);break }")
    edit("if (event === 'snap') vibrate(cfg.popMs)", "if(event==='snap')vibrate(cfg.popMs);else if(!levels.size)vibrate(0)")
    edit("0.12 + .95 * p ** 1.5","0.09 + .98 * p ** 1.65 + .07*p*Math.sin(18*p)")
    edit("Math.max(.64,1-.045*hits)","Math.max(.57,1-.052*hits)")
  }
  if(name==='rewards.js'){
    edit('    ctx.globalAlpha=.85*Math.sin(Math.PI*u)',`    const flex=Math.sin(Math.PI*u)
    // Edge shadow and a travelling ridge where the plastic bridges the two domes.
    ctx.globalAlpha=.62*flex
    ctx.fillStyle='#12484b66'
    ctx.beginPath();ctx.ellipse(x,5,29,7+flex*7,0,0,Math.PI*2);ctx.fill()
    ctx.fillStyle='#d9fff7'
    ctx.beginPath();ctx.ellipse(x,-1,27,5+flex*6,0,0,Math.PI*2);ctx.fill()
    ctx.globalAlpha=.85*flex`)
  }
  if(name==='render.js'){
    edit('m.top+=.9*recoil',`m.y-=strength*strength*16*sin(Math.PI*age)**2
    m.top+=1.35*recoil`)
    edit('const reach=reduced?0:pressure*pressure*7','const reach=reduced?0:pressure*pressure*(7+2*Math.sin(Math.PI*pressure))')
  }
  if(name==='language.js')edit('const translations = {',`const translations = {
    'Rung':['Vibration','振动'],
    'Bật':['On','开'],
    'Tắt':['Off','关'],
    'Sổ tay':['Records','记录'],
    'Bóng đã bóp':['Bubbles popped','已捏泡泡'],
    'Kiện 3 sao':['3-star parcels','三星包裹'],
    'Chuỗi dài nhất':['Longest chain','最长连爆'],
    'Mở ít lượt nhất':['Fewest moves','最少步数'],
    'Đạt 3 sao để đánh bóng đồ chơi của kiện đó.':['Earn 3 stars to polish the toys in that parcel.','获得三星，擦亮该包裹中的玩具。'],
    'Đặt hai bạn cùng hàng cạnh nhau rồi chạm thử!':['Put two toys side by side, then tap one!','把两个玩具并排放好，点一下试试！'],
    'Tìm đồ chơi. Bóp thử!':['Pop to find a toy!','捏一捏，找玩具！'],
    '♪ Thử ngay bên cạnh!':['♪ Try next door!','♪ 试试旁边！'],
    'Giữ ô cạnh bóng màu.':['Hold next to the color.','按住彩泡旁边！'],
    'Bóp 3 ô để tạo bóng màu.':['Pop 3 to make a color.','捏3个，生成彩泡。'],`)
  if(name==='main.js'){
    edit("    el('chest').hidden = false",`    // Flush personal totals on backgrounding, never write once per bubble.
    document.addEventListener('visibilitychange',()=>{if(document.hidden && game.story)game.saveAlbum()})
    el('chest').hidden = false`)
    edit("if(sequence.compact)sequence.start-=", "if(sequence.compact && !sequence.automatic)sequence.start-=")
    edit("const pulse = (pattern) => {",`let touchOn=true
  try{touchOn=localStorage.getItem('pop.feedback')!=='off'}catch{}
  const pulse = (pattern) => {
    if(pattern && !touchOn)return`)
    edit('if (!sound.muted) pulse(pattern)','pulse(pattern)')
    edit('if (sound.muted) pulse(0)',"try{localStorage.setItem('pop.audio',sound.muted?'off':'on')}catch{}")
    edit('const audioReady=sound.prepare(asset)',`try{if(localStorage.getItem('pop.audio')==='off'&&!sound.muted)sound.mute()}catch{}
    const audioReady=sound.prepare(asset)`)
    edit("  el('sound').onclick = () => {",`  if(navigator.maxTouchPoints && navigator.vibrate){
    const toggle=document.createElement('button')
    toggle.id='touchFeedback'
    const sync=()=>{
      toggle.textContent=tr('Rung')+' · '+tr(touchOn?'Bật':'Tắt')
      toggle.setAttribute('aria-pressed',String(touchOn))
    }
    sync()
    toggle.onclick=()=>{
      touchOn=!touchOn
      pulse(touchOn?[6,30,14]:0)
      try{localStorage.setItem('pop.feedback',touchOn?'on':'off')}catch{}
      sync()
    }
    el('reset').after(toggle)
  }
  el('sound').onclick = () => {`)
    edit("    el('chest').onclick = () => {",`    const diary=(${installDiary.toString()})({game,el,tr,sound,motionPref,storyParcels,boards50})
    el('chest').onclick = () => {`)
    edit("        if(!found.size)el('roomCount')",`        diary(list,page)
        if(!found.size)el('roomCount')`)
    edit("const distanceSteps=['Tìm đồ chơi dưới lớp bóng. Bóp thử nhé!','Chỉ nghe tiếng bụp? Thử ô bên cạnh.','♪ Có đồ chơi ở gần! Bóp ô sát bên.']", "const distanceSteps=['Tìm đồ chơi. Bóp thử!','Giờ bóp ô này, nghe kỹ nhé!','♪ Thử ngay bên cạnh!']")
    edit("const airSteps=['Giữ bóng thường cạnh bóng màu để dồn hơi.'","const airSteps=['Giữ ô cạnh bóng màu.'")
    edit("const upgradeSteps=['Bóp 3 bóng thường để tạo bóng màu.'","const upgradeSteps=['Bóp 3 ô để tạo bóng màu.'")
  }
  if(name==='game.css')return diaryCss
}

function installDiary({game,el,tr,sound,motionPref,storyParcels,boards50}){
  const book=document.createElement('dialog')
  book.id='toyDiary'
  book.setAttribute('aria-labelledby','diaryTitle')
  book.innerHTML='<h2 id="diaryTitle"></h2><div></div><p></p><p></p><button></button>'
  document.body.append(book)
  book.querySelector('h2').textContent=tr('Sổ tay')
  const back=book.querySelector('button')
  back.textContent=tr('Quay lại')
  back.onclick=()=>book.close()
  book.onkeydown=e=>e.stopPropagation()
  const tips=book.querySelectorAll('p')
  tips[0].textContent=tr('Đạt 3 sao để đánh bóng đồ chơi của kiện đó.')
  tips[1].textContent=tr('Đặt hai bạn cùng hàng cạnh nhau rồi chạm thử!')
  function show(){
    const rows=book.querySelector('div')
    rows.replaceChildren()
    const records=game.starRecords.filter(Boolean)
    const fewest=records.length?Math.min(...records.map(r=>r.moves)):'—'
    for(const [name,value] of [['Bóng đã bóp',game.poppedTotal],['Chuỗi dài nhất',game.album.longest||0],['Kiện 3 sao',records.filter(r=>r.stars===3).length+'/50'],['Mở ít lượt nhất',fewest]]){
      const row=document.createElement('div'),tag=document.createElement('strong')
      tag.textContent=value
      row.append(tr(name),tag)
      rows.append(row)
    }
    book.showModal()
    book.scrollTop=0
  }
  let reply
  return (list,page)=>{
    clearTimeout(reply)
    const log=document.createElement('button')
    log.id='diaryKey'
    log.innerHTML='<i>★</i>'
    log.append(tr('Sổ tay'))
    log.onclick=show
    list.append(log)
    const restored=new Set()
    for(let l=page*10;l<page*10+10;l++){
      if(game.starRecords[l]?.stars!==3)continue
      for(const id of storyParcels[l])restored.add(id)
      for(const [id] of boards50[l-3]?.lower?.items||[])restored.add(id)
    }
    const toys=[...list.querySelectorAll('[data-toy]:enabled')]
    for(const toy of toys){
      const id=Number(toy.dataset.toy)
      if(restored.has(id))toy.classList.add('polished')
      else toy.classList.add('vintage')
      toy.addEventListener('click',()=>{
        clearTimeout(reply)
        if(list.classList.contains('arranging'))return
        const slot=Number(toy.style.order)
        const other=toys.find(b=>Math.abs(Number(b.style.order)-slot)===1&&Math.floor(Number(b.style.order)/3)===Math.floor(slot/3))
        if(!other)return
        reply=setTimeout(()=>{
          if(!other.isConnected||el('shelf').hidden||book.open||list.classList.contains('arranging'))return
          sound.play('listen',page*7+Number(other.dataset.toy))
          if(!motionPref.matches)other.querySelector('canvas').animate([
            {transform:'none'},{transform:'translateY(-15%) rotate(-8deg)'},{transform:'rotate(7deg)'},{transform:'none'}
          ],{duration:460})
        },650)
      })
    }
  }
}
const diaryCss=`
#overlay #touchFeedback{min-height:42px;font-size:4cqw;background:#195869;color:#fff4cf;border-radius:9cqw;padding:1.7cqw 5cqw;border:.55cqw solid #ffc360;box-shadow:0 1cqw #542b2a;width:auto}
#overlay #touchFeedback[aria-pressed=false]{background:#604858}
#toys:before{display:none}
#toys #diaryKey{grid-row:3;grid-column:1;order:7;align-items:center;gap:2cqw}
#toys #diaryKey i{font:normal 8cqw/16cqw sans-serif;color:#ffe68b;display:block;margin-top:2cqw;width:13cqw;border:.7cqw solid #542d20;border-radius:1cqw 3cqw 3cqw 1cqw;box-shadow:inset 1.6cqw 0 #7e3e28,inset 2cqw 0 #ffc888,0 1cqw #ffd88c,0 1.6cqw #542d20;background:linear-gradient(135deg,#f89542,#a6392c);transform:rotate(-8deg)}
#toys.arranging #diaryKey{visibility:hidden}
#toys .polished{position:relative}
#toys .polished:after{content:'✦';position:absolute;right:8%;top:2%;color:#fff5ab;font-size:5cqw;text-shadow:0 0 2cqw #ffb026}
#toys .vintage canvas{opacity:.91}
#toyDiary{margin:auto;width:min(76vw,340px);border:4px solid #803916;border-radius:24px;background:#fff0c7;color:#612909;text-align:center;box-shadow:inset 0 0 0 4px #ffbc4f,0 6px #562b22;padding:18px;max-height:82dvh;overflow:auto;touch-action:pan-y;font-size:clamp(14px,3.9vw,18px)}
#toyDiary::backdrop{background:#0d1432b0}
#toyDiary h2{margin:4px auto 14px}
#toyDiary div div{display:flex;justify-content:space-between;padding:8px 0;border-bottom:1px dashed #c18846}
#toyDiary p{font-size:.9em;line-height:1.28}
#toyDiary *{touch-action:pan-y}
#toyDiary button,#overlay #touchFeedback{position:relative;margin:12px auto 3px}
#toyDiary button:before,#overlay #touchFeedback:before{content:'';position:absolute;inset:3px;border-radius:inherit;border:1.5px dashed #ffecad;pointer-events:none}
#toyDiary button{border-radius:30px;font-size:16px;width:auto;min-height:44px;padding:6px 22px}
`

