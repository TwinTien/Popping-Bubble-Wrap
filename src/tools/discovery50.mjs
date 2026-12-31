// Only the first two presses in each lesson constrain the player.
export function discovery50(name,edit){
  if(name==='cascade.js'){
    // Practice on a complete 3x4 sheet. The toy is a discovery, not the finish line.
    edit('const cols=(this.story && boards[level-3]?.cols)', 'const cols=(this.story && level<3 ? 3 : this.story && boards[level-3]?.cols)')
    edit('parcelLimits=[12,11,10,','parcelLimits=[12,12,12,')
    edit('silverLimits=[8,8,9,','silverLimits=[12,8,10,')
    edit('[this.center-2,this.center-1,this.center]', '[this.center-2*this.cols,this.center-this.cols,this.center]')
    edit('this.progressCount===this.total && (!this.challenge?.day', '(this.tutorialBoard ? left===0 : this.progressCount===this.total) && (!this.challenge?.day')
    edit('  get secondHint(){', '  get bubblesLeft(){return this.cells.length-this.count}\n  get secondHint(){')
    edit('if(this.upgradeLevel && this.moves>=3)this.guiding=false','if(this.guiding && this.moves>=2)this.guiding=false')
    edit('&& (this.distanceLevel || this.upgradeLevel) && this.progressCount>0', '&& this.tutorialBoard && this.moves>=2')
    edit('this.moves>=2 && this.progressCount<this.total','this.moves>=2 && this.bubblesLeft>0')
    edit('  weekCount(day){',`  dailyRun(day){
    const today=Date.parse(day), unit=86400000
    let last=-Infinity, run=0, best=0, total=0
    for(const key of Object.keys(this.album.days).sort()){
      const stamp=Date.parse(key)
      if(!/^\\d{4}-\\d{2}-\\d{2}$/.test(key) || !(this.album.days[key]>0 && stamp<=today))continue
      total++
      run=stamp===last+unit?run+1:1
      best=Math.max(best,run)
      last=stamp
    }
    return {best,current:last>=today-unit?run:0,total}
  }
  weekCount(day){`)
  }
  if(name==='main.js'){
    edit("const caption = game.guiding && game.distanceLevel",`const caption = game.tutorialBoard && !game.result
          ? tr('Bóp sạch')+' · '+game.bubblesLeft
          : game.guiding && game.distanceLevel`)
    edit("const distanceSteps=['Chạm bóng khoanh vàng.'","const distanceSteps=['Bóp sạch tấm xốp. Chạm ô này!'")
    edit("el('goalText').textContent=game.giant?", "el('goalText').textContent=game.tutorialBoard?game.cells.length+tr(' ô'):game.giant?")
    edit("stampHelp.textContent=(game.album.longest?", "stampHelp.textContent=game.distanceLevel?'★★★ '+tr('Bóp sạch')+' · 12/12':(game.album.longest?")
    edit("+'★ '+tr('Tìm đủ đồ chơi')", "+'★ '+tr(game.tutorialBoard?'Bóp sạch':'Tìm đủ đồ chơi')")
    edit("tr('Bóp ô viền vàng cuối để mở quà!')","tr('Bóp sạch cả tấm để nhận quà!')")
    edit("const text=game.upgradeLevel && game.arrows[game.center]",`const text=left===0?tr('Thấy quà rồi! Bóp nốt {n} bóng.').replace('{n}',game.bubblesLeft):game.isAirLesson(game.level)
        ?tr(game.isFlat(game.center)?'Tìm quà dưới các bóng còn lại.':'Tự dồn thêm hoặc bóp bóng màu ×{n}.').replace('{n}',game.forecast(game.center))
        :game.upgradeLevel && game.moves===2 ? tr('Bóp thêm 1 bóng. Nhìn ô bên cạnh nhé!')
        :game.distanceLevel && !game.progressCount ? tr('♪ Đồ chơi ở gần! Bóp ô kế bên.')
        :game.upgradeLevel && game.arrows[game.center]`)
    edit("+'/'+(game.isAirLesson(game.level)?4:3)","+'/2'")
    for(const d of [3,4])edit("+(game.moves+1)+'/"+d+"'","+(game.moves+1)+'/2'")
    edit("const delivered=game.weekCount(day)",`const dailyProgress=game.dailyRun(day)
      const delivered=dailyProgress.current`)
    edit("    const copy=el('copyTask')",`    if(c.day){
      const run=game.dailyRun(c.day)
      const light=run.current===3?'💡 ✓ · ':run.current===7?'🌙 ✓ · ':''
      el('winText').textContent+='\\n'+light+dailyGoal(run)
    }
    const copy=el('copyTask')`)
    edit("  function taskWin(){",`  function dailyGoal({best,current,total}){
      if(best<3)return tr('Bật đèn')+' '+current+'/3'
      if(best<7)return tr('Trăng lên')+' '+current+'/7'
      return tr('Sao cửa sổ')+' '+Math.min(total,14)+'/14'
    }
  function taskWin(){`)
    edit("tr('Tuần này')+' '+delivered+'/7'","dailyGoal(dailyProgress)")
    edit("daily.title=tr(mailRule)", "daily.title=tr('Ngày liên tiếp')+' · '+delivered+' · '+tr(mailRule)")
    edit("    rows.replaceChildren()",`    rows.replaceChildren()
    const run=game.dailyRun(parcelDay())
    const panel=document.createElement('section')
    const room=document.createElement('canvas')
    room.width=600;room.height=225
    room.style.cssText='width:100%;border:3px solid #9a572b;border-radius:14px;box-sizing:border-box'
    const c=room.getContext('2d'),lit=run.best>=3
    const wall=c.createLinearGradient(0,0,0,225)
    wall.addColorStop(0,'#282554');wall.addColorStop(1,lit?'#f4ae61':'#547aa2')
    c.fillStyle=wall;c.fillRect(0,0,600,225)
    c.fillStyle='#142946';c.fillRect(222,5,156,92)
    c.fillStyle='#fff4bc'
    // One light per distinct delivery. Keep the center free for the moon.
    for(let i=0;i<14;i++){
      const x=235+(i%2)*108+Math.floor(i/2)%2*14
      const y=15+Math.floor(i/2)*12
      c.fillStyle=i<run.total?'#fff19a':'#406780'
      c.beginPath()
      for(let j=0;j<8;j++){
        const r=i>=run.total?2:j%2?2:6
        c.lineTo(x+r*Math.cos(j*Math.PI/4),y+r*Math.sin(j*Math.PI/4))
      }
      c.fill()
    }
    c.fillStyle='#fff4bc'
    if(run.best>=7){
      c.beginPath();c.arc(305,48,29,0,7);c.fill()
      c.fillStyle='#142946';c.beginPath();c.arc(317,39,25,0,7);c.fill()
    }
    c.fillStyle='#ce844d';c.fillRect(0,182,600,43)
    c.fillStyle='#ffd79a';c.fillRect(0,182,600,7)
    for(const x of [86,514]){
      c.fillRect(x-2,0,4,36)
      c.fillStyle=lit?'#ffe592':'#948399'
      c.beginPath();c.moveTo(x-17,32);c.lineTo(x+17,32);c.lineTo(x+34,67);c.lineTo(x-34,67);c.fill()
    }
    c.textAlign='center';c.font='bold 25px sans-serif'
    for(let i=0;i<5;i++){
      const n=game.collections[i].size,x=60+i*120
      c.fillStyle='#382248';c.beginPath();c.ellipse(x,181,49,9,0,0,7);c.fill()
      if(n===7)c.drawImage(chapterArt(art,i)[0],x-49,85,98,98)
      else {c.fillStyle='#ffd596';c.fillText('?',x,153)}
      c.fillStyle='#412333';c.fillText(n+'/7',x,217)
    }
    const description=document.createElement('p')
    description.textContent=tr('Sao cửa sổ')+' '+Math.min(run.total,14)+'/14 · '+tr('Mỗi ngày giao kiện thêm một sao.')+' '+tr('Đủ 7 món mở một góc phòng.')+' '+tr('3 ngày bật đèn · 7 ngày trăng lên')
    panel.append(room,description)
    rows.append(panel)`)
    edit("[['Bóng đã bóp',game.poppedTotal]", "[['Ngày liên tiếp',run.current],['Bóng đã bóp',game.poppedTotal]")
    edit(": game.secondHint ? tr('Đã mở ')",": game.secondHint && game.upgradeLevel && game.moves===2 ? tr('Tạo bóng màu')+' · '+game.untilColor : game.secondHint ? tr('Đã mở ')")
  }
  if(name==='game.css')return '@media(max-height:670px){#toyDiary{padding:12px 15px}#toyDiary h2{margin:2px auto 6px}#toyDiary>button{position:relative;margin:3px auto}#toyDiary div div{padding:3px 0}#toyDiary p{margin:5px 0}}'
  if(name==='language.js')edit("const translations = {",`const translations = {
    'Thấy quà rồi! Bóp nốt {n} bóng.':['Toy found! Pop the last {n}.','找到玩具了！再捏破{n}个。'],
    'Bóp sạch cả tấm để nhận quà!':['Clear the sheet for your toy!','捏破全部泡泡领取玩具！'],
    'Bóp sạch':['Clear all','全部捏破'],
    'Bóp sạch tấm xốp. Chạm ô này!':['Clear the sheet. Tap here!','捏破全部泡泡。点这里！'],
    'Tự dồn thêm hoặc bóp bóng màu ×{n}.':['Charge more or pop the ×{n} bubble.','继续充气，或捏破 ×{n} 彩泡。'],
    'Tìm quà dưới các bóng còn lại.':['Find the toy under the other bubbles.','在剩余的泡泡下找玩具。'],
    'Bật đèn':['Lamp','亮灯'],
    'Trăng lên':['Moon','月亮'],
    'Sao cửa sổ':['Window stars','窗边星星'],
    'Mỗi ngày giao kiện thêm một sao.':['One star per delivery day.','每天完成包裹点亮一颗星。'],
    'Ngày liên tiếp':['Daily streak','连续天数'],
    'Góc tuổi thơ':['Childhood corner','童年角落'],
    'Đủ 7 món mở một góc phòng.':['Collect 7 toys to decorate a corner.','集齐7件玩具布置房间。'],
    '3 ngày bật đèn · 7 ngày trăng lên':['3 days light the lamp · 7 bring the moon','连续3天亮灯 · 7天升月亮'],`)
}
