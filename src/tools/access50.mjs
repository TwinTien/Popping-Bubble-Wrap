// Campaign tutorial and display optimizations. Loaded after the campaign rules.
export function access50(name,edit){
  if(name==='render.js'){
    // Match the composite to the physical display. Retain the sheet's full resolution for zoom.
    edit('Math.max(80, Math.min(maxUnits, Math.ceil(pixels/9)))','Math.max(64, Math.min(maxUnits, Math.ceil(pixels/9)))')
  }
  if(name==='intro.js')edit('this.age(now) >= this.cfg.durationMs - this.cfg.openAtMs','this.age(now) >= (this.automatic ? Math.min(14700,this.cfg.durationMs) : this.cfg.durationMs) - this.cfg.openAtMs')
  if(name==='intro-art.js'){
    edit('let print, lastSettle','let print, lastSettle, landedSequence, landedWidth')
    edit('const landed=opening && settle===1',`const landed=opening && settle===1
        // The captured sheet is static once it has landed. Resizing invalidates the canvas.
        if(landed && sequence===landedSequence && board.width===landedWidth)return true
        landedSequence=landed?sequence:null
        landedWidth=board.width`)
  }
  if(name==='cascade.js'){
    edit('t-this.lastSnap < 1600','t-this.lastSnap < (this.charge.includes(5)?1600:820)')
  }
  if(name==='language.js'){
    edit('const translations = {',`const translations = {
    'Tìm quà':['Find','找玩具'],
    'Tạo màu':['Color','造彩泡'],
    'Chạm bóng khoanh vàng.':['Tap the circled bubble.','点金圈里的泡泡。'],
    'Nghe tiếng bụp? Thử ô bên.':['Just a pop? Try next door.','只听到啪？试试旁边。'],
    '♪ Đồ chơi ở gần! Bóp ô kế bên.':['♪ A toy is near! Pop next door.','♪ 玩具在附近！捏旁边的泡泡。'],
    'Giữ ô này để bóng màu căng lên.':['Hold here to inflate the colored bubble.','按住这里给彩泡充气。'],
    'Chạm để nổ {n} bóng cùng lúc!':['Tap to pop {n} at once!','点一下连爆{n}个！'],
    'Chạm ô khoanh vàng để tiếp tục.':['Tap the circled bubble to continue.','点击金圈里的泡泡继续。'],
    'Chạm kính lúp để về giữa.':['Tap the lens to reset.','点放大镜复位。'],`)
  }
  if(name==='main.js'){
    edit('        tutorialReady=true',`        tutorialReady=true
        updateTutorial()`)
    edit('if (prepared) incomingParcel(clock())','if (prepared && !(motionPref.matches && game.story && game.tutorialBoard)) incomingParcel(clock())')
    edit('  let lastGuideCell',`  let missedUntil=0,missedCell=-1,lastGeometry=''
  const targetButton=el('guideTarget')
  targetButton.setAttribute('role','button')
  targetButton.tabIndex=0
  targetButton.setAttribute('aria-describedby','guideText')
  el('guideText').setAttribute('aria-atomic','true')
  // Assistive activation uses the same press/release logic as a tap.
  targetButton.onclick=e=>{
    if(e.detail || paused || sequence || !tutorialReady || !game.guiding || camera.contacts.size)return
    const i=game.guideTarget, c=game.cells[i], t=clock()
    if(!c||game.presses.has(i)||!cameraReady(t))return
    sound.unlock()
    game.down(t,c.x,c.y,-8)
    game.up(t,-8)
    queueFrame()
  }
  targetButton.onkeydown=e=>{
    if(e.key==='Enter'||e.key===' '){
      e.preventDefault()
      e.stopPropagation()
      if(!e.repeat)targetButton.click()
    }
  }
  let lastGuideCell`)
    edit("    marker.hidden=outside()",`    const clipped=outside()
    marker.hidden=clipped
    const geometry=[i,game.cols,game.rows,u,v,camera.view.scale,game.thumb?.x,game.thumb?.scale].join('|')
    if(geometry!==lastGeometry){
    lastGeometry=geometry`)
    edit('    const steps=game.upgradeLevel?upgradeSteps:',`    }
    const steps=game.upgradeLevel?upgradeSteps:`)
    edit("    const label=projected?",`    const lesson=game.distanceLevel?'Tìm quà':game.upgradeLevel?'Tạo màu':'Dồn hơi'
    const step=tr(lesson)+' '+(game.moves+1)+'/'+(game.isAirLesson(game.level)?4:3)
    if(marker.getAttribute('aria-label')!==step)marker.setAttribute('aria-label',step)
    marker.classList.toggle('pressing',hold?.id!=null)
    const label=clipped?tr('Chạm kính lúp để về giữa.'):
      !hold && missedCell===i && clock()<missedUntil?tr('Chạm ô khoanh vàng để tiếp tục.'):
      projected?`)
    edit("const caption = game.secondHint ?",`const caption = game.guiding && game.distanceLevel && game.moves<3 ? tr('Tìm quà')+' · '+(game.moves+1)+'/3'
          : game.guiding && game.isAirLesson(game.level) && game.moves<3 ? tr('Dồn hơi')+' · '+(game.moves+1)+'/4'
          : game.secondHint ?`)
    edit("      if(camera.up(t,e.pointerId,screenPoint(e),motionPref.matches)){",`      const miss=game.guiding && game.guideTarget!=null && camera.mode==='press' &&
        camera.primary===e.pointerId && !camera.press && !targetButton.hidden &&
        Math.hypot(e.clientX-camera.origin.x,e.clientY-camera.origin.y)<game.cfg.camera.dragPx
      if(miss){
        missedUntil=t+1250
        missedCell=game.guideTarget
        if(!motionPref.matches)targetButton.animate([{scale:'1'},{scale:'1.12'},{scale:'1'}],{duration:330})
      }
      if(camera.up(t,e.pointerId,screenPoint(e),motionPref.matches)){`)
    edit("const distanceSteps=['Tìm đồ chơi. Bóp thử!','Giờ bóp ô này, nghe kỹ nhé!','♪ Thử ngay bên cạnh!']", "const distanceSteps=['Chạm bóng khoanh vàng.','Nghe tiếng bụp? Thử ô bên.','♪ Đồ chơi ở gần! Bóp ô kế bên.']")
    edit("const airSteps=['Giữ ô cạnh bóng màu.'","const airSteps=['Giữ ô này để bóng màu căng lên.'")
    edit("'Bóp bóng màu để nổ {n} bóng chỉ với 1 lượt!']","'Chạm để nổ {n} bóng cùng lúc!']")
  }
  if(name==='game.css')return `
.boc.entering #levelGuide{animation:none}
#levelGuide #guideText,#levelGuide.upgrade #guideText{font-size:clamp(14px,4.13cqw,24px);line-height:1.16;max-width:60%;padding:1.2cqw 1.4cqw}
#guideTarget.pressing .airHand{visibility:hidden}
#guideTarget.pressing{box-shadow:none}
#guideTarget:focus-visible{outline:3px solid #072f49;outline-offset:5px}
#playDock #hint,#playDock #hint.long{font-size:clamp(13px,3.75cqw,22px)}
@media(prefers-reduced-motion:reduce){#guideTarget .airHand{animation:none}}
`
}

