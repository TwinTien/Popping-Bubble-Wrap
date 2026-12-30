import {boards50,chapter50} from './campaign50.js'
import {clearMode,clearCaption,clearGuide} from './clear-five.js'
import { chapterArt, playMini } from './miniatures.js'
import { makeLookout, shelfPlay, shelfPose, shelfDetail } from './playroom.js'
import { tr, applyLanguage, airLesson, pointingHand } from './language.js'
import { tapSticker, lidTurns } from './toy-phone.js'
import { Game } from './game.js'
import { CartonCamera } from './camera.js'
import { createHaptics } from './audio.js'
import { asset, opening } from './opening.js'
import { createRenderer } from './render.js'
import { toySets, chapters, mailRule, parcelDay, dailyIndex, filmArea, Cascade, toyNames, storyParcels, storyDifficulty, parcelLimits } from './cascade.js'
import { toyArt, drawToy } from './toys.js'
import { sheetCaption, drawSeal } from './rewards.js'
import { prepareParcels, framePauseKey, bindTape, ParcelSequence } from './intro.js'

const el = (id) => document.getElementById(id)
const canvas = el('board')
function createFpsMeter() {
  const panel = document.createElement('div')
  panel.id = 'debugPanel'
  panel.hidden = true
  const hud = document.createElement('span')
  hud.id = 'fps'
  const version = document.createElement('small')
  version.textContent = window.packed?.version || 'DEV'
  const button = document.createElement('button')
  button.type = 'button'
  button.id = 'debugPause'
  panel.append(hud, version, button)
  document.body.append(panel)
  let stopped = false
  let phase, start, previous, frames, peak
  function sample(next) {
    if (stopped) return
    const now = performance.now()
    if (phase !== next) {
      phase = next
      start = previous = now
      frames = peak = 0
      panel.hidden = !phase
      hud.textContent = phase ? phase + ' · … FPS' : ''
      return
    }
    if (!phase) return
    peak = Math.max(peak, now - previous)
    previous = now
    frames++
    const duration = now - start
    if (duration < 500) return
    hud.textContent = phase + ' · ' + Math.round(frames * 1000 / duration) +
      ' FPS · max ' + Math.round(peak) + ' ms'
    start = now
    frames = peak = 0
  }
  sample.setPaused = (value) => {
    stopped = value
    button.textContent = value ? '▶' : 'Ⅱ'
    button.setAttribute('aria-label', value ? tr('Tiếp tục') : tr('Tạm dừng để chụp ảnh'))
    button.setAttribute('aria-pressed', String(value))
    if (!value) {
      start = previous = performance.now()
      frames = peak = 0
    }
  }
  sample.setPaused(false)
  button.onclick = () => sample.toggle?.()
  document.addEventListener('visibilitychange', () => sample(null))
  return sample
}
const fps = new URLSearchParams(location.search).get('debug') === 'fps' ? createFpsMeter() : null
async function loadImage(name) {
  const img = new Image()
  img.src = asset(name)
  await img.decode()
  return img
}
// Load and draw the first board behind the language sheet. Each step yields, so squeezes stay smooth.
async function boot() {
  const opened = await opening
  const {cfg, sound} = opened
  // Rounded, embossed stitches scale with the face of each control.
  function stitch(control,w,r){
      const inset=9
      const rect='<rect x="'+inset+'" y="'+inset+'" width="'+(w-2*inset)+'" height="'+(100-2*inset)+'" rx="'+r+'"'
      const svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 '+w+' 100" preserveAspectRatio="none" fill="none" stroke-linecap="round" stroke-dasharray="10 11">'+rect+' stroke="#ac571c" stroke-opacity=".7" stroke-width="6"/>'+rect+' stroke="#fff2bc" stroke-width="3.5"/></svg>'
      control.style.setProperty('--thread','url("data:image/svg+xml,'+encodeURIComponent(svg)+'")')
  }
  if (cfg.freePlay) {
    el('stage').classList.add('boc')
    for(const [id,w,r] of [['pause',100,42],['sound',100,42],['help',100,42],['action',345,28],['nextParcel',322,42],['parcelMode',285,42],['back',400,38],['resume',670,38],['reset',670,38],['retrySheet',540,38]]){
      stitch(el(id),w,r)
    }
    const dock = document.createElement('div')
    dock.id = 'playDock'
    el('parcelMode').before(dock)
    dock.append(el('boardZoom'),el('sound'), el('caption'), el('parcelMode'))
    el('freeHelp').hidden = false
    el('memoryHelp').hidden = true
  } else {
    document.title = 'Pop Pop! • Mở hộp cùng Vịt'
    el('stage').setAttribute('aria-label', document.title)
    canvas.setAttribute('aria-label', 'Bảng 5 cột, 6 hàng. Nhấn giữ 5 ô màu theo thứ tự Vịt vừa chỉ.')
  }
  const selection = !!opened.picked
  const breathe = () => selection && new Promise(done => setTimeout(done, 0))
  const pulse = (pattern) => {
    if (navigator.maxTouchPoints > 0 && navigator.vibrate) {
      try { navigator.vibrate(pattern) } catch { /* Optional device feedback. */ }
    }
  }
  // A language selected during preload is already resolved when preparation finishes.
  const {scene, prepared, game, art, render} = await prepareGame()
  const sheet = await opened.picked
  if (sheet || cfg.quickStart) applyLanguage(sheet?.language || 'vi')
  async function prepareGame() {
    // A suspended audio decoder must not gate the language screen.
    const audioReady=sound.prepare(asset).catch(err => console.warn('Audio unavailable',err))
    if(!cfg.freePlay) await audioReady
    const [parcel, duck, domes, wrap, scene, art, prepared] = await Promise.all([
      cfg.freePlay ? null : loadImage('parcel.png'),
      cfg.freePlay ? null : loadImage('duck.png'),
      cfg.freePlay ? null : loadImage('domes.webp'),
      cfg.freePlay ? null : loadImage('wrap.png'),
      cfg.freePlay ? loadImage('board.webp') : null,
      cfg.freePlay ? loadImage('memory-toys.png').then(toyArt) : [],
      (selection || cfg.tutorialParcels) ? prepareParcels(canvas, cfg.dream, loadImage).catch(err => {
        console.warn('Parcel artwork unavailable, continuing to the board', err)
        return null
      }) : null,
    ])
    const haptics = createHaptics(cfg.haptics, (pattern) => {
      if (!sound.muted) pulse(pattern)
    })
    let storage
    try { storage = window.localStorage } catch { /* private browsing */ }
    const reload = cfg.quickStart
    const Engine = scene ? Cascade : Game
    let warming = true
    const game = new Engine(cfg, (event, ...args) => {
      if (warming) return
      if(game.book && ['toy','toyHit','toyNear','prize','listen'].includes(event))sound.play(event,game.book*7+args[0],...args.slice(1))
      else sound.play(event, ...args)
      haptics(event, ...args)
    }, cfg.quickStart ? null : storage, reload)
    await breathe()
    const render = createRenderer(canvas, game, { parcel, duck, domes, wrap, scene, art })
    if (scene) {
      game.enableTutorial()
      game.sheet(0, true)
    }
    warming = false
    opened.boardReady()
    return {scene, prepared, game, art, render}
  }
  if (cfg.freePlay) el('reset').textContent = tr('Bơm lại')
  const controls = ['parcelMode', 'pause', 'sound', 'help', 'action', 'chest', 'caption']
  let paused = false,
    frozen = 0,
    offset = 0,
    lastStatus = ''
  const clock = () => (paused ? frozen : performance.now() - offset)
  const stage = el('stage'), next = el('nextParcel'), blade = el('nextTape')
  const camera = scene ? new CartonCamera(game) : null
  const zoomButton = el('boardZoom')
  const zoomBadge = zoomButton.querySelector('span')
  if (camera) {
    game.camera = camera
    stitch(zoomButton,100,44)
    controls.push('boardZoom')
  }
  let sequence, tape, autoPaused = false
  const peek=scene?makeLookout(stage,art,game):null
  const motionPref=matchMedia('(prefers-reduced-motion: reduce)')
  // Only one board callback may be pending. Input bypasses the ambient timer.
  let raf=0, ambientTimer=0, lastPaint=-Infinity
  function stopFrames(){
    cancelAnimationFrame(raf)
    clearTimeout(ambientTimer)
    raf=ambientTimer=0
    lastPaint=-Infinity
    fps?.(null)
  }
  function queueFrame(delay=0){
    if(paused || document.hidden || !el('outOfMoves').hidden || raf) return
    if(ambientTimer) clearTimeout(ambientTimer)
    ambientTimer=0
    if(delay) ambientTimer=setTimeout(()=>queueFrame(),delay)
    else raf=requestAnimationFrame(frame)
  }
  let tutorialReady=false
  const guide = el('levelGuide'), skipGuide = el('skipGuide')
  if(scene){
    el('playDock').append(skipGuide)
    skipGuide.textContent=tr('Bỏ qua')
    stitch(skipGuide,250,42)
    el('guideTarget').append(pointingHand())
    skipGuide.onclick=()=>{
      if(paused || sequence || !(game.guiding || game.secondHint))return
      game.dismissTutorial(clock())
      updateTutorial()
      queueFrame()
    }
  }
  const distanceSteps=['Tìm đồ chơi dưới lớp bóng. Bóp thử nhé!','Chỉ nghe tiếng bụp? Thử ô bên cạnh.','♪ Có đồ chơi ở gần! Bóp ô sát bên.']
  const airSteps=['Giữ bóng thường cạnh bóng màu để dồn hơi.','Đã lên ×{n}! Bóp thêm một bóng bên cạnh.','×{n} rồi! Dồn thêm một lần nữa.','Bóp bóng màu để nổ {n} bóng chỉ với 1 lượt!']
  const upgradeSteps=['Bóp 3 bóng thường để tạo bóng màu.','Số trên nắp đếm ngược. Bóp thêm 2 lần.','Bóp thêm 1 bóng. Nhìn ô bên cạnh nhé!','Bóp dưới bóng màu để nổ thêm chiều dọc.','Bóp bóng màu để nổ {n} bóng trong 1 lượt.']
  let lastGuideCell
  function positionGuideText(v){
    guide.toggleAttribute('data-camera',camera.changed)
    if(!camera.changed)return
    const scale=game.thumb?.scale??1
    const [u,top]=camera.project(.5,0)
    const center=(game.thumb?.x??0)+scale*(filmArea.x+filmArea.w*u)/1530
    const height=scale*filmArea.h/2720
    const upper=Math.max(.2,.5+(top-.5)*height+.055)
    const lower=Math.min(.78,.5+(top+camera.view.scale-.5)*height-.055)
    const target=.5+(v-.5)*height
    const below=target-upper < .06 + height*camera.view.scale/(2*game.rows)
    const text=el('guideText')
    text.style.setProperty('--guide-x',Math.max(.45,Math.min(.55,center))*100+'%')
    text.style.setProperty('--guide-y',(below?lower:upper)*100+'%')
  }
  function updateTutorial(){
    const active=tutorialReady && (game.guiding || game.secondHint) && !sequence && !paused
    skipGuide.hidden=!active
    const i=game.guideTarget
    guide.hidden=!active || (i==null && !game.secondHint)
    if(guide.hidden)return
    const marker=el('guideTarget')
    marker.hidden=!!game.secondHint
    guide.classList.toggle('upgrade',!!game.upgradeLevel || !!game.distanceLevel)
    if(game.secondHint){
      positionGuideText(.5)
      const left=game.total-game.progressCount
      const text=left===1?tr('Bóp ô viền vàng cuối để mở quà!'):
        tr(game.distanceLevel?'Trúng đồ chơi rồi! Mở {n} ô viền vàng.':'Nổ lan xong, tự mở {n} ô viền vàng còn lại.').replace('{n}',left)
      if(el('guideText').textContent!==text)el('guideText').textContent=text
      return
    }
    const {col,row}=game.cells[i]
    const projectTarget=()=>camera.project((col+.5)/game.cols,(row+.5)/game.rows)
    let [u,v]=projectTarget()
    const outside=()=>!camera.visible(u,v)
    if(i!==lastGuideCell && (!outside() || !camera.contacts.size)){
      if(outside()){
        camera.reset()
        ;[u,v]=projectTarget()
      }
      lastGuideCell=i
    }
    positionGuideText(v)
    marker.hidden=outside()
    const x=(filmArea.x+filmArea.w*u)/1530
    const y=(filmArea.y+filmArea.h*v)/2720
    const scale=game.thumb?.scale??1
    marker.style.left=((game.thumb?.x??0)+scale*x)*100+'%'
    marker.style.top=(.5+scale*(y-.5))*100+'%'
    marker.style.width=filmArea.w/1530/game.cols*scale*camera.view.scale*100+'%'
    const steps=game.upgradeLevel?upgradeSteps:game.distanceLevel?distanceSteps:airSteps
    const burst=game.arrows?.[i]?game.forecast(i):0
    const count=game.isAirLesson(game.level)?game.forecast(game.center):burst
    marker.classList.toggle('showCount',burst>1)
    const hold=game.presses.get(i)
    const plan=hold?.id!=null && game.pressure(hold,clock())>.45 ? game.airPreview(hold,clock()) : null
    const projected=plan?.get(game.center)?.hits
    const label=clearMode?clearGuide(game.level,burst):projected?tr('Giữ đến khi nổ để dồn hơi').concat('  ×',game.forecast(game.center),' → ×',projected):
      tr(steps[game.moves]??steps.at(-1)).replaceAll('{n}',count)
    if(el('guideText').textContent!==label)el('guideText').textContent=label
  }
  let openPackages
  function chooseTask(index,day=''){
    resume()
    game.startChallenge(index,clock(),day)
    refreshSheet()
    enterBoard()
  }
  function weekCount(day){
    const today=Date.parse(day)
    const monday=today-(new Date(today).getUTCDay()+6)%7*86400000
    return Object.keys(game.album.days).filter(key=>Date.parse(key)>=monday && key<=day).length
  }
  function taskWin(){
    const c=game.challenge
    pause()
    el('overlay').hidden=true
    el('challengeWon').hidden=false
    const seal=el('winSeal').getContext('2d')
    seal.clearRect(0,0,168,168)
    drawSeal(seal,game.stamp,84,84,78)
    const title=tr(c.day?'Bưu điện mỗi ngày':chapters[c.chapter][0])
    const total=c.day?weekCount(c.day):chapters[c.chapter][3].filter((_,i)=>game.album.scores[c.chapter*7+i]).length
    el('winTitle').textContent=c.day?title:total===7?tr('Trọn bộ!'):title
    const score=game.totalMoves+tr(' lượt')+' · '+tr('Kỷ lục ')+game.challengeBest
    el('winText').textContent=(c.day?c.day+' · '+total+'/7 '+tr('ngày trong tuần'):tr('Chương ')+(c.chapter+2)+' · '+total+'/7')+'\n'+score
    const copy=el('copyTask')
    copy.hidden=!c.day
    copy.textContent=tr('Chép kết quả')
    copy.onclick=async()=>{
      const text='PopPop! · '+c.day+' · '+title+' · '+score
      try{await navigator.clipboard.writeText(text);copy.textContent=tr('Đã chép!')}
      catch{el('winText').textContent=text}
    }
    const next=el('advanceTask')
    next.hidden=!!c.day||c.index===27
    next.textContent=tr(c.stage===6?'Chương tiếp':'Kiện tiếp')
    next.onclick=()=>chooseTask(c.index+1)
    el('againTask').onclick=()=>chooseTask(c.index,c.day)
    el('taskMenu').onclick=()=>{resume();openPackages()}
    ;(next.hidden?el('againTask'):next).focus({preventScroll:true})
  }
  function chooseMode(key,level=0){
    const won=el('packages').classList.contains('modeChoice')
    resume()
    game.playMode(key,clock(),level)
    refreshSheet()
    if(prepared && (won || (cfg.tutorialParcels && game.story)))incomingParcel(clock(),true)
    else enterBoard()
  }
  function incomingParcel(now,compact=false,reward=null){
    sequence = new ParcelSequence(cfg.dream, now, 'incoming')
    sequence.reward=reward
    sequence.automatic=!reward && (clearMode || (cfg.tutorialParcels && game.story && game.level===0))
    sequence.compact=!!cfg.tutorialParcels && (compact || cfg.quickStart || motionPref.matches)
    if(sequence.compact)sequence.start-=Math.max(0,cfg.dream.nextParcelMs-850)
    blade.hidden=next.hidden=true
    guide.hidden=skipGuide.hidden=true
    tutorialReady=false
    controls.forEach(id => { el(id).inert = true })
    stage.classList.remove('entering')
    stage.classList.add('between')
    tape.reset()
    render(now)
    prepared.prepareParcel()
    const label = game.endless ? tr('Vô tận') : tr('Màn ') + (game.level + 1)
    canvas.setAttribute('aria-label', label)
    el('status').textContent = label + (sequence.automatic ? tr(' • Hộp đang tự mở') : tr(' • Kéo dao sang phải để mở hộp'))
  }
  function enterBoard() {
    if (!scene || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    stage.classList.add('entering')
    // Move the dock as one piece so its caption and buttons stay inside the rim.
    const dock=el('playDock')
    dock.onanimationend=dock.onanimationcancel=e=>{
      if(e.target!==dock || e.animationName!=='enter-board')return
      stage.classList.remove('entering')
      dock.onanimationend=dock.onanimationcancel=null
    }
  }
  function leavingBoard() {
    return (game.challenge && Number.isFinite(game.claimAt)) || !!sequence || game.exhausted || (Number.isFinite(game.claimAt) && (!!prepared || clock() < game.arrival))
  }
  function beginMemory(now) {
    el('lookout').hidden=true
    sequence = new ParcelSequence(cfg.dream, now)
    controls.forEach(id => { el(id).inert = true })
    stage.classList.remove('entering')
    stage.classList.add('between')
    el('action').classList.remove('next')
    el('chest').classList.remove('earned')
    const ids = game.prizes.map(p=>p.toy)
    const names = ids.map(id => tr(game.names[id])).join(game.giant?' · ':tr(' và '))
    canvas.setAttribute('aria-label', tr('Ký ức vừa mở • ') + names)
    el('status').textContent = tr('Đã mở ký ức ') + names
    // Render just the transparent carton, without the backdrop.
    render(now)
    sound.play('postcard')
    prepared.remember(ids, chapterArt(art,game.book), names, game.level + 1)
  }
  function betweenFrames(now) {
    if (sequence.done(now)) {
      sequence = null
      game.readyAt=now
      canvas.setAttribute('aria-label', (game.cells.length-(game.giant?3:0)) + tr(' bóng. Nhấn giữ để bóp.'))
      controls.forEach(id => { el(id).inert = false })
      stage.classList.remove('between','unboxed')
      enterBoard()
      return false
    }
    if(sequence.automatic && sequence.canCut(now)){
      if(!sequence.landed){sound.play('parcelLand');sequence.landed=true}
      const before=sequence.cut
      sequence.autoSlice(now)
      if(sequence.cut===1)sound.play('inflate',900)
      else if(sound.ctx && !sound.muted && Math.floor(sequence.cut*16)>Math.floor(before*16))
        sound.sample(sound.buffers[5],.21,1.3+.4*sequence.cut,.08)
    }
    // Bring the scenery and title in during the still frame, ahead of the controls.
    stage.classList.toggle('unboxed',prepared.interlude(now,sequence,game.thumb))
    if (sequence.ready(now) && next.hidden) {
      next.hidden = false
      next.focus({preventScroll:true})
      sound.play('turn')
    }
    if (!sequence.automatic && sequence.canCut(now) && blade.hidden) {
      sound.play('parcelLand')
      blade.hidden = false
      if(!matchMedia('(pointer: coarse)').matches)blade.focus({preventScroll:true})
    }
    return true
  }
  function updateSoundButton() {
    el('sound').classList.toggle('muted', sound.muted)
    el('sound').setAttribute('aria-label', sound.muted ? tr('Bật tiếng') : tr('Tắt tiếng'))
  }
  if(scene){
    const picker=document.createElement('div')
    picker.id='handMode'
    picker.setAttribute('role','group')
    picker.setAttribute('aria-label',tr('Vị trí tấm bóng'))
    const tip=document.createElement('p')
    tip.id='handTip'
    tip.textContent=tr('×6 là 6 bóng nổ, kể cả bóng đang bóp.')+' '+tr('Kéo kính lúp để đưa bóng về gần ngón cái. Chạm để về giữa.')
    el('resume').before(tip,picker)
    const select=side=>{
      if(stage.dataset.hand!==side)camera.reset()
      stage.dataset.hand=side
      game.thumb=side==='center'?null:{scale:.88,x:side==='right'?.12:0}
      game.lastTouch=clock()
      for(const b of picker.children)b.setAttribute('aria-pressed',String(b.dataset.side===side))
    }
    for(const [side,label] of [['left','Tay trái'],['center','Ở giữa'],['right','Tay phải']]){
      const b=document.createElement('button')
      b.dataset.side=side
      b.textContent=tr(label)
      stitch(b,230,40)
      b.onclick=()=>{
        select(side)
        try{localStorage.setItem('pop.hand',side)}catch{}
      }
      picker.append(b)
    }
    let saved
    try{saved=localStorage.getItem('pop.hand')}catch{}
    select(['left','right'].includes(saved)?saved:'center')
  }
  const basicHelp=el('airHelp').textContent
  const toyTip=el('toyHelp').textContent
  const retryTip=el('retryScore').nextElementSibling
  const retryText=retryTip.textContent
  const storyHelp=el('parcelHelp').textContent
  const stampHelp=document.createElement('p')
  el('parcelHelp').after(stampHelp)
  function newSheet(first) {
    game.sheet(clock(), first)
    refreshSheet()
  }
  function refreshSheet() {
    camera.reset()
    lastGuideCell=null
    tutorialReady=false
    guide.hidden=skipGuide.hidden=true
    stage.dataset.theme=game.challenge?'ch'+game.challenge.chapter:game.story && game.book?'ch'+(game.book-1):game.extraMode
    el('lookout').hidden=true
    el('chest').classList.remove('earned')
    el('parcelMode').classList.toggle('long',game.difficulty===1 || !!game.giant)
    el('parcelMode').textContent=(game.giant?tr('Siêu khó'):[tr('Dễ'),tr('Trung bình'),tr('Khó')][game.difficulty])+' '+(game.level+1)+'/'+storyParcels.length+' ▾'
    el('goalText').textContent=game.giant?tr('3 món trong 2 lớp'):game.story && !game.second?game.total+tr(' ô'):game.story && game.second?game.total+tr(' ô của hai món'):game.second?tr('18 ô của hai món'):tr('9 ô')
    el('airHelp').textContent=!game.story && game.level===5?tr('Lớp đầu có 9 lượt. Cuộn xong, lớp dưới có 7 lượt mới. Hết lượt ở lớp nào cũng chơi lại từ lớp đầu.'):game.giant?tr('Bóp quanh bóng lớn để tích ít nhất 3 hơi rồi giữ để nổ lan. Chuỗi 8 bóng tặng 1 lượt, tối đa 3 lượt. Cú bóp cuối miễn phí.'):game.difficulty?tr('Vàng, cam, đỏ cam tích 3, 4, 5 hơi và nổ thêm tối đa 5, 7, 8 ô. Bóng đủ hơi kích nổ lẫn nhau. Ô xẹp chặn hơi. Ô xẹp sẵn trong vùng quà được tính khi bạn bóp trúng hoặc nổ lan tới đó.'):basicHelp
    if(game.arrows){
      const extra=game.giant || (!game.story && game.level===5)?' '+el('airHelp').textContent:''
      el('airHelp').textContent=tr('Bóp bóng thường kề bóng màu để thêm hướng. Lặp cùng hướng để vươn 2 ô rồi xuyên cả hàng, cột hoặc đường chéo. Bóng màu kích nổ nhau theo mũi tên.')+' '+tr(game.spawnEvery===3?'Cứ 3 lần bóp, bóng màu mới xuất hiện gần ô thứ 3.':'Cứ 4 lần bóp, bóng màu mới xuất hiện gần ô thứ 4.')+extra
    }
    if(!clearMode && game.story && game.level>=3){
      const entry=boards50[game.level-3]
      const b=game.layer===2?entry.lower:entry
      const tips=[]
      if(b.firm.length)tips.push(tr('Giữ bóng có vân gần nửa giây để truyền hai lần hơi cho bóng màu kề bên.'))
      if(b.pair.length)tips.push(tr('Hai bóng có tim nối với nhau. Bóp một quả, quả kia tự nổ.'))
      if(b.flat.length)tips.push(tr('Ô xẹp sẵn chặn luồng hơi.'))
      if(entry.lower)tips.push(tr('Hai lớp dùng chung lượt. Bơm lại sẽ về lớp đầu.'))
      el('airHelp').textContent=tips.join(' ')+' '+el('airHelp').textContent
    }
    el('toyHelp').textContent=game.arrows?tr('Bóp gần đồ chơi sẽ nghe tiếng nhỏ. Bóp trúng để thấy bóng mờ. Số × trên bóng màu tính cả bóng đang bóp.'):toyTip
    retryTip.textContent=game.arrows?tr('Bóp bóng thường cạnh bóng màu để thêm hướng. Giữ bóng màu để nổ theo mũi tên.'):retryText
    el('goalText').parentElement.hidden=game.endless
    el('toyHelp').hidden=!game.prizes.length
    if(clearMode){
      el('goalText').textContent=(game.cells.length-game.preFlat.size)+' bóng'
      el('airHelp').textContent='Bóng xanh làm nổ các ô sát bên theo hàng và cột. Bóp bóng thường bên cạnh để bóng xanh căng vàng, nổ cả ô chéo. × tính cả chuỗi nổ.'
      el('toyHelp').textContent='Bóng vàng giữ hơi đến khi bóp hoặc bị nổ lan. Mở đủ ô của mỗi món được thêm 2 lượt. Khi cuộn xốp mới thấy đồ chơi.'
      retryTip.textContent='Nối các bóng màu trước khi bóp. Mỗi món đồ chơi tặng 2 lượt.'
    }
    if(game.distanceLevel){
      el('airHelp').textContent=tr('Bóp gần đồ chơi sẽ nghe tiếng nhỏ. Bóp trúng để thấy bóng mờ.')
      el('toyHelp').textContent=tr('Nghe tiếng đồ chơi rồi thử các ô xung quanh.')
      retryTip.textContent=tr('Nghe tiếng đồ chơi rồi thử các ô xung quanh.')
    }
    if(game.extraMode){
      el('parcelMode').textContent=tr(game.endless?'Vô tận':'Bí ẩn')+' ▾'
      el('parcelMode').classList.add('long')
      if(game.challenge){
        const c=game.challenge
        el('parcelMode').textContent=(c.day?tr('Hôm nay'):tr('Chương ')+(c.chapter+2)+' · '+(c.stage+1)+'/7')+' ▾'
        el('airHelp').textContent=tr(c.rule)+' '+(game.giant?el('airHelp').textContent:tr('Dồn 3, 4, 5 hơi để nổ lan tối đa 5, 7, 8 ô. Ô xẹp chặn hơi.'))
      }
      if(game.endless && game.level===5) el('airHelp').textContent=tr('Mở món đầu để cuộn tấm xốp và tìm món thứ hai bên dưới.')
      if(game.endless && game.giant) el('airHelp').textContent=tr('Bóp quanh bóng lớn để tích ít nhất 3 hơi rồi nhấn giữ cho nổ lan. Cuối lớp 2, giữ bóng lớn lần nữa để mở quà.')
    }
    el('limitText').textContent=game.endless?'∞':(game.limit+game.extraTurns)+tr(' lượt')
    canvas.dataset.level = game.level
    canvas.setAttribute('aria-label', (game.cells.length-(game.giant?3:0)) + tr(' bóng. Nhấn giữ để bóp.'))
    el('giftCount').textContent = game.chestLabel(clock())
    lastStatus = ''
  }
  if (scene) {
    refreshSheet()
    sheet?.drop(true)
    offset = performance.now()
    paused = false
    canvas.hidden = false
    updateSoundButton()
    if (prepared) {
      tape = bindTape(blade, stage, sound, () => paused || !sequence, progress => {
        sequence.slice(clock(), progress)
        queueFrame()
        if (progress === 1) sound.play('inflate', 900)
      })
      next.onclick = () => {
        const now = clock()
        if (paused || !sequence?.next(now)) return
        next.hidden = true
        sound.unlock()
        sound.play('turn')
        newSheet(false)
        incomingParcel(now)
        betweenFrames(now)
      }
    }
    if(clearMode){
      stage.classList.add('clearFive')
      el('packages').querySelector('small').textContent='Bóp hết bóng để qua màn. Mỗi món đồ chơi tặng 2 lượt.'
      el('goalText').parentElement.firstChild.textContent='Bóp hết '
    }
    const chapterPicker=document.createElement('select')
    chapterPicker.id='chapterPicker'
    chapterPicker.setAttribute('aria-label',tr('Chương'))
    chapter50.forEach((name,i)=>chapterPicker.add(new Option((i+1)+' · '+tr(name),i)))
    el('packGrid').before(chapterPicker)
    chapterPicker.onchange=()=>{
      for(const btn of el('packGrid').querySelectorAll('[data-pack]'))
        btn.parentElement.hidden=Math.floor(Number(btn.dataset.pack)/10)!==Number(chapterPicker.value)
    }
    parcelLimits.forEach((limit,i)=>{
      const tile=document.createElement('div')
      const button=document.createElement('button')
      const difficulty=document.createElement('strong')
      const turns=document.createElement('span')
      tile.dataset.difficulty=storyDifficulty[i]
      difficulty.textContent=!clearMode && i<3?tr('Học'):tr(['Dễ','Vừa','Khó'][storyDifficulty[i]])
      turns.textContent=(game.distanceLesson(i)?.limit??limit)+tr(' lượt')
      button.dataset.pack=i
      button.textContent=i+1
      const title=tr('Màn ')+(i+1)
      button.dataset.title=[title,difficulty.textContent,turns.textContent].join(', ')
      const record=document.createElement('div')
      record.className='packRecord'
      tile.append(difficulty,button,turns,record)
      el('packGrid').append(tile)
    })
    const extras=document.createElement('div')
    extras.className='extras'
    for(const [key,title] of [['relax','Bóp tùy thích'],['mystery','Kiện bí ẩn']]){
      const btn=document.createElement('button')
      btn.dataset.mode=key
      btn.textContent=tr(key==='relax'?'Vô tận':'Bí ẩn')
      btn.setAttribute('aria-label',tr(title))
      btn.onclick=()=>chooseMode(key)
      extras.append(btn)
    }
    el('closePacks').before(extras)
    const list=el('chapterList')
    function catalog(open){
      el('storyTab').setAttribute('aria-current',String(!open))
      el('albumTab').setAttribute('aria-current',String(open))
      list.hidden=!open
      el('packGrid').hidden=open
      chapterPicker.hidden=open
      chapter50.forEach((title,i)=>{
        const stars=game.starRecords.slice(10*i,10*i+10).reduce((n,r)=>n+(r?.stars||0),0)
        chapterPicker.options[i].text=(i+1)+' · '+tr(title)+' · ★ '+stars+'/30'
      })
      chapterPicker.value=String(Math.floor((game.extraMode?game.storyLevel||0:game.level)/10))
      chapterPicker.onchange()
      extras.hidden=open||!game.awake
      el('packages').querySelector('small').hidden=open||game.awake
      if(!open)return
      list.replaceChildren()
      chapters.forEach(([name,rule,,limits],ch)=>{
        const row=document.createElement('section')
        row.className='route'+ch
        const h=document.createElement('strong')
        h.textContent=['⫽  ','♥  ','↔  ','☾  '][ch]+(ch+2)+' · '+tr(name)
        const desc=document.createElement('p')
        desc.textContent=tr(toySets[ch+1][0])+' · '+game.collections[ch+1].size+'/7 — '+tr(rule)
        row.append(h,desc)
        limits.forEach((limit,k)=>{
          const b=document.createElement('button'), index=7*ch+k
          const record=game.album.scores[index]
          b.textContent=k+1
          b.dataset.task=index
          b.setAttribute('aria-label',h.textContent+' · '+(k+1)+' · '+limit+tr(' lượt')+(record?' · '+tr('Kỷ lục ')+record:''))
          b.classList.toggle('earned',!!record)
          b.setAttribute('aria-current',String(game.challenge?.index===index && !game.challenge?.day))
          b.onclick=()=>chooseTask(index)
          stitch(b,127,41)
          row.append(b)
        })
        list.append(row)
      })
      const current=list.querySelector('[aria-current=true]')
      list.scrollTop=current?current.parentElement.offsetTop-list.firstElementChild.offsetTop:0
    }
    el('storyTab').onclick=()=>catalog(false)
    el('albumTab').onclick=()=>catalog(true)
    for(const id of ['advanceTask','againTask','taskMenu','copyTask','arrange'])stitch(el(id),330,42)
    for(const button of el('packages').querySelectorAll('button')) stitch(button,257,41)
    stitch(el('todayPack'),600,42)
    el('parcelMode').hidden=false
    el('parcelMode').onclick=()=>{if(!paused&&!leavingBoard())openPackages()}
    openPackages=(won=false)=>{
      el('packages').classList.toggle('modeChoice',won && !clearMode)
      el('packages').querySelector('h1').textContent=(won && game.result?'★'.repeat(game.result.stars)+'☆'.repeat(3-game.result.stars)+' · ':'')+tr(won?'Đã mở 2 chế độ!':'Chọn kiện hàng')
      if(clearMode){
        el('packages').querySelector('h1').textContent=won?(storyParcels.every((_,i)=>game.best[i])?'Bóp sạch 5 màn!':'Bóp sạch màn 5!'):'Bóp sạch · Chọn màn'
        el('closePacks').textContent=won?'Chơi lại':'Quay lại'
      }
      pause()
      el('overlay').hidden=true
      extras.hidden=!game.awake
      for(const btn of extras.children) btn.setAttribute('aria-current',String(game.extraMode===btn.dataset.mode))
      const day=parcelDay(), record=game.album.days[day]
      const daily=el('todayPack')
      daily.textContent=(record?'✓ ':'✉ ')+tr('Kiện hôm nay')+' · '+(record?tr('Kỷ lục ')+record:day.slice(8)+'/'+day.slice(5,7))
      daily.textContent+=' · '+weekCount(day)+'/7'
      daily.title=tr(mailRule)
      daily.onclick=()=>{const today=parcelDay();chooseTask(dailyIndex(today),today)}
      el('packages').hidden=false
      catalog(!!game.challenge)
      el('packages').querySelector('article').scrollTop=0
      for(const button of document.querySelectorAll('[data-pack]')){
        const d=Number(button.dataset.pack)
        const result=game.starRecords[d],rank=result?.stars
        const record=button.parentNode.querySelector('.packRecord')
        record.replaceChildren()
        let label=button.dataset.title
        if(rank){
          const stars=document.createElement('strong')
          stars.textContent='★'.repeat(rank)+'☆'.repeat(3-rank)
          record.append(stars,document.createTextNode(result.moves+tr(' lượt')))
          label+=', '+stars.textContent+', '+result.moves+tr(' lượt')
        }
        button.setAttribute('aria-label',label)
        button.setAttribute('aria-current',String(!game.extraMode && d===game.level))
        button.onclick=()=>{
          if(!game.extraMode && d===game.level && !won) return resume()
          chooseMode('',d)
        }
      }
      const focus=won && !clearMode?extras.firstElementChild:el('closePacks')
      focus.focus({preventScroll:true})
    }
    el('closePacks').onclick=()=>{
      if(clearMode && game.lastStorySheet && Number.isFinite(game.claimAt))return chooseMode('',0)
      if(game.challenge && !game.moreLayers && Number.isFinite(game.claimAt)){resume();taskWin()}
      else resume()
    }
    el('chest').hidden = false
    el('caption').hidden = false
    for(const [id,label] of [['prevSet','Bộ trước'],['nextSet','Bộ sau']]){
      el(id).setAttribute('aria-label',tr(label))
      stitch(el(id),100,42)
    }
    el('chest').onclick = () => {
      if (paused || leavingBoard()) return
      pause()
      el('overlay').hidden = true
      el('shelf').hidden = false
      sound.unlock()
      sound.play('shelfOpen')
      const reduced=motionPref.matches
      const showSet=page=>{
        const found=game.collections[page]
        const order=page?game.album.orders[page-1]:game.album.order
        const sprites=chapterArt(art,page)
        el('setName').textContent=(page+1)+' · '+tr(toySets[page][0])
        el('prevSet').onclick=()=>showSet((page+toySets.length-1)%toySets.length)
        el('nextSet').onclick=()=>showSet((page+1)%toySets.length)
        const list = el('toys')
        list.replaceChildren()
        const complete=found.size===toyNames.length
        el('roomCount').textContent=found.size+'/7  •  '+tr('Chạm hoặc kéo đồ chơi để chơi')
        el('shelf').classList.toggle('full',complete)


        const arrange=el('arrange')
        let moving=false
        arrange.hidden=!found.size
        arrange.textContent=tr('Sắp xếp')
        list.classList.remove('arranging')
        arrange.onclick=()=>{
          moving=!moving
          list.classList.toggle('arranging',moving)
          arrange.textContent=tr(moving?'Xong':'Sắp xếp')
          el('roomCount').textContent=moving?tr('Kéo đồ chơi đến chỗ mới'):found.size+'/7 • '+tr('Chạm hoặc kéo đồ chơi để chơi')
        }
        function swap(a,b){
          if(!a||!b||a===b)return
          const from=order.indexOf(+a.dataset.toy),to=order.indexOf(+b.dataset.toy)
          ;[order[from],order[to]]=[order[to],order[from]]
          a.style.order=to
          b.style.order=from
          a.classList.toggle('lastSlot',to===6)
          b.classList.toggle('lastSlot',from===6)
          game.saveAlbum()
          sound.play('turn')
        }
        let drag=null
        list.onpointerdown=e=>{
          if(!moving)return
          const toy=e.target.closest('[data-toy]')
          if(!toy||toy.disabled||drag)return
          drag={toy,x:e.clientX,y:e.clientY,id:e.pointerId}
          list.setPointerCapture(e.pointerId)
          toy.classList.add('placing')
        }
        list.onpointermove=e=>{
          if(drag?.id===e.pointerId)drag.toy.style.translate=(e.clientX-drag.x)+'px '+(e.clientY-drag.y)+'px'
        }
        list.onpointercancel=list.onpointerup=e=>{
          if(drag?.id!==e.pointerId)return
          const {toy}=drag
          toy.classList.remove('placing')
          toy.style.translate=''
          drag=null
          if(e.type==='pointercancel')return
          const dest=document.elementFromPoint(e.clientX,e.clientY)?.closest('#toys [data-toy]')
          swap(toy,dest)
        }
        toySets[page].slice(1).forEach((key,i) => {
          const name = tr(key)

          const button = document.createElement('button')
          button.dataset.toy=i
          button.style.order=order.indexOf(i)
          button.classList.toggle('lastSlot',order.indexOf(i)===6)
          button.disabled = !found.has(i)
          if(button.disabled){
            button.textContent='?'
            button.setAttribute('aria-label',tr('Chưa mở'))
            list.append(button)
            return
          }
          if(page){
            const icon=document.createElement('canvas')
            icon.width=icon.height=280
            icon.getContext('2d').drawImage(sprites[i],20,20,240,240)
            button.append(icon,name)
            button.setAttribute('aria-label',name)
            playMini(button,page,i,sound,hint=>{el('roomCount').textContent=found.size+'/7  •  '+tr(hint)},reduced)
            list.append(button)
            return
          }
          const picture=document.createElement('canvas')
          picture.width=picture.height=280
          const ctx=picture.getContext('2d')

          function paint(ms,grip,age,action){
            ctx.setTransform(1,0,0,1,0,0)
            ctx.clearRect(0,0,280,280)
            ctx.translate(140,140)
            ctx.scale(2,2)
            ctx.save()
            const pose=reduced?ms:shelfPose(ctx,i,ms,grip,age,action)
            drawToy(ctx,art[i],i,pose,reduced)
            shelfDetail(ctx,i,ms,action)
            ctx.restore()
          }
          paint(-1)
          button.append(picture,name)
          button.setAttribute('aria-label',name)
          shelfPlay(button,i,sound,paint,hint=>{
            el('roomCount').textContent=found.size+'/7  •  '+tr(hint)
          },reduced)
          list.append(button)
        })
        if(!found.size)el('roomCount').textContent='0/7  •  '+tr(page?chapters[page-1][0]:'Chọn kiện hàng')
      }
      showSet(game.book)
      el('back').focus({preventScroll:true})
    }
    el('back').onclick = resume
  }
  const practice=document.createElement('div')
  practice.id='airPractice'
  practice.className='bubbleField'
  practice.hidden=true
  el('freeHelp').prepend(practice)
  function replayLesson(){
    const cells=Array.from({length:7},(_,k)=>{
      const c=document.createElement('i')
      c.className='dome'
      const a=(k-1)*Math.PI/3
      c.style.setProperty('--dx',(k?11*Math.cos(a):0)+'cqw')
      c.style.setProperty('--dy',(k?11*Math.sin(a):0)+'cqw')
      return c
    })
    practice.replaceChildren(...cells)
    const burst=c=>c.classList.add('flat')
    const lesson=airLesson(cells,burst,c=>c.classList.remove('flat'),hub=>{
      if(practice.hidden) return
      if(game.prizes.length){
        const prize=document.createElement('b')
        prize.className='airDuck'
        prize.append(art[0])
        hub.append(prize)
      }
      setTimeout(()=>{if(hub.isConnected && !practice.hidden) replayLesson()},1750)
    },matchMedia('(prefers-reduced-motion: reduce)').matches)
    for(const c of cells){
      let timer
      c.onpointerdown=e=>{
        if(c.classList.contains('flat') || c.classList.contains('pinch')) return
        c.setPointerCapture(e.pointerId)
        lesson.touch()
        c.classList.add('pinch')
        timer=setTimeout(()=>{
          c.classList.remove('pinch')
          if(!c.isConnected || practice.hidden || c.classList.contains('flat')) return
          burst(c)
          lesson.hit(c)
        },cfg.pressMs)
      }
      c.onlostpointercapture=()=>{clearTimeout(timer);c.classList.remove('pinch')}
    }
  }
  function pause(help = false, capture = false) {
    if (paused || !el('outOfMoves').hidden) return
    camera?.cancel()
    zoomButton.hidden=true
    tape?.cancel()
    frozen = clock()
    if(scene){
      game.lastTouch=frozen
      el('lookout').hidden=true
    }
    game.cancelHolds(frozen)
    pulse(0)
    if (game.drag) game.up(frozen, game.drag.id, true)
    paused = true
    stopFrames()
    sound.ctx?.suspend().catch(() => {})
    if (capture || sequence) {
      el('stage').inert = true
      if (capture && !autoPaused) fps?.setPaused(true)
      return
    }
    controls.forEach(id=>{el(id).inert=true})
    if(scene){
      updateTutorial()
      const pressHelp=el('freeHelp').querySelector('p')
      pressHelp.textContent=game.story
        ? tr('Chạm để bóp. Giữ để xem trước, rê ra trước khi nổ để hủy.')
        : tr('Nhấn giữ một bóng đến khi nổ')
      let instructions=cfg.tutorialParcels && game.story && prepared ? tr('Kéo dao sang phải để mở hộp') : storyHelp
      if(game.endless){
        instructions=tr('Không giới hạn lượt. Qua màn 7 sẽ về màn 1.')
      }else if(game.challenge){
        instructions=game.challenge.day?tr('Bơm lại vẫn giữ vị trí tem và đồ chơi.'):
          tr(game.giant?'Hết lượt hoặc bơm lại sẽ về lớp 1.':'Bơm lại giữ nguyên vị trí đồ chơi.')
      }else if(!game.story && game.level>=5){
        instructions=tr('Bơm lại hoặc hết lượt sẽ quay về lớp 1. Đồ chơi đã nhận vẫn được giữ.')
      }else if(!prepared || game.extraMode){
        instructions=tr('Bơm lại để thử lại. Tấm mới tự trải ra khi bạn tìm đủ đồ chơi.')
      }
      if(!game.endless)el('limitText').textContent=(game.limit+game.extraTurns)+tr(' lượt')
      el('parcelHelp').textContent=clearMode?'Bóp hết tấm mới qua màn. Bơm lại để chơi lại từ đầu màn.':instructions
      stampHelp.hidden=!!game.extraMode
      const third=game.distanceLevel?'≤ '+game.distanceLevel.gold+tr(' lượt'):'×'+game.chainTarget
      stampHelp.textContent=clearMode?'★ Bóp sạch · ★ Tối đa '+game.moveTarget+' lượt · ★ Nổ ít nhất '+game.chainTarget+' bóng trong một cú. Chuỗi tốt nhất ván này: '+game.bestChain+'.':'★ '+tr('Tìm đủ đồ chơi')+' · ★ ≤ '+game.moveTarget+tr(' lượt')+' · ★ '+third+
        (game.chainRecord?' · '+tr('Kỷ lục ')+'×'+game.chainRecord:'')
    }
    practice.hidden=!help || !scene || !!game.arrows
    if(!practice.hidden) replayLesson()
    el('overlay').hidden = false
    el('overlay').querySelector('h1').textContent = help ? tr('Cách chơi') : tr('Tạm dừng')
    el('resume').textContent = game.mode === 'ready' ? tr('Đã hiểu') : tr('Tiếp tục')
    el('reset').hidden = game.mode === 'ready' || (scene && (help || !game.canRefill(frozen)))
    el('resume').focus({preventScroll:true})
    el('overlay').querySelector('article').scrollTop=0
  }
  function resume() {
    fps?.setPaused(false)
    if(!sequence) controls.forEach(id=>{el(id).inert=false})
    el('stage').inert = false
    el('challengeWon').hidden=true
    el('packages').hidden=true
    el('packages').classList.remove('modeChoice')
    el('shelf').hidden = true
    offset = performance.now() - frozen
    paused = false
    queueFrame()
    el('overlay').hidden = true
    practice.hidden=true
    sound.unlock()
  }
  function start() {
    if (paused || sequence || (scene && !game.canRefill(clock()))) return
    sound.unlock()
    if (scene) newSheet(false)
    else game.start(clock())
    queueFrame()
    el('action').hidden = true
  }
  function toggleCapture() {
    if (!paused) pause(false, true)
    else if (stage.inert) resume()
  }
  if (fps) fps.toggle = toggleCapture
  el('pause').onclick = () => pause()
  el('retrySheet').onclick = () => {
    if (!scene || el('outOfMoves').hidden || !game.canRetry(clock())) return
    sound.unlock()
    newSheet(false)
    el('outOfMoves').hidden=true
    queueFrame()
    controls.forEach(id=>{el(id).inert=false})
  }
  el('help').onclick = () => pause(true)
  el('resume').onclick = resume
  for(const id of ['overlay','shelf']){
    const popup=el(id)
    let start
    // Dismiss only a tap that started on the backdrop, never a scroll or toy drag.
    popup.onpointerdown=e=>{
      start=e.isPrimary && e.button===0 && e.target===popup ? e : null
    }
    popup.onpointercancel=()=>{ start=null }
    popup.onclick=e=>{
      const tap=start
      start=null
      if(!tap || e.target!==popup || Math.hypot(e.clientX-tap.clientX,e.clientY-tap.clientY)>=10)return
      resume()
    }
  }
  el('reset').onclick = () => {
    if (!paused || el('reset').hidden) return
    resume()
    start()
  }
  el('action').onclick = () => {
    if (game.mode === 'play') game.review(clock())
    else start()
  }
  el('sound').onclick = () => {
    sound.mute()
    if (!sound.muted) sound.unlock()
    if (sound.muted) pulse(0)
    updateSoundButton()
    if (!sound.muted) sound.play('turn')
  }
  document.addEventListener('visibilitychange', () => {
    if(document.hidden) stopFrames()
    else queueFrame()
    if (sequence) {
      if (document.hidden && !paused) {
        autoPaused = true
        pause(false, true)
      } else if (!document.hidden && autoPaused) {
        autoPaused = false
        resume()
      }
      return
    }
    if (document.hidden) {
      if (game.mode === 'ready') game.cancelHolds(clock())
      else if (game.mode !== 'won') pause()
    }
  })
  document.addEventListener('keydown', (e) => {
    if(!el('packages').hidden && el('packages').classList.contains('modeChoice'))return
    if(!el('challengeWon').hidden){
      if(e.key==='Escape')el('taskMenu').click()
      return
    }
    if (!el('outOfMoves').hidden) return
    if(e.key==='Escape' && sequence && !paused)return
    if(e.key==='Escape' && !el('packages').hidden){el('closePacks').click();return}
    if ((!paused || el('stage').inert) && framePauseKey(e)) {
      toggleCapture()
    } else if (e.key === 'Escape') paused ? resume() : pause()
  })
  document.addEventListener('contextmenu', (e) => e.preventDefault())
  function point(e) {
    const box = canvas.getBoundingClientRect()
    return [((e.clientX - box.left) * 941) / box.width, ((e.clientY - box.top) * 1672) / box.height]
  }
  const screenPoint = e => ({x:e.clientX,y:e.clientY})
  function cameraReady(t){
    return !paused && !sequence && !game.exhausted && !Number.isFinite(game.claimAt) &&
      game.spreadProgress(t)===1 && el('outOfMoves').hidden
  }
  function updateCamera(t){
    const ready=cameraReady(t)
    zoomButton.hidden=!ready || game.finishing
    if(game.finishing && camera.changed)camera.reset()
    if(!ready){
      if(camera.changed || camera.contacts.size || camera.animation)camera.reset()
      canvas.classList.remove('panning')
      return
    }
    camera.tick(t)
    const moving=camera.mode==='pan' || camera.mode==='pinch'
    canvas.classList.toggle('panning',moving)
    zoomBadge.hidden=!(camera.mode==='handle' || camera.mode==='pinch' || camera.animation)
    if(!zoomBadge.hidden){
      const label=camera.view.scale.toFixed(1)+'×'
      if(zoomBadge.textContent!==label)zoomBadge.textContent=label
    }
    if(zoomButton.hasAttribute('data-active')!==camera.changed){
      zoomButton.toggleAttribute('data-active',camera.changed)
      zoomButton.setAttribute('aria-label',tr(camera.changed?'Xem toàn bàn':'Phóng to'))
    }
  }
  function pointerDown(e) {
    if (paused || sequence || e.button !== 0) return
    queueFrame()
    e.preventDefault()
    if (sound.ctx?.state === 'suspended') sound.unlock()
    const t=clock()
    if(camera){
      game.lastTouch=t
      if(!cameraReady(t)) return
      if(!camera.contacts.size)camera.measure(canvas.getBoundingClientRect())
      if(camera.down(t,e.pointerId,screenPoint(e),e.currentTarget===zoomButton))
        e.currentTarget.setPointerCapture(e.pointerId)
      return
    }
    canvas.setPointerCapture(e.pointerId)
    game.down(t, ...point(e), e.pointerId)
  }
  function pointerMove(e) {
    if(paused || sequence)return
    if(!camera)return game.move(clock(), ...point(e), e.pointerId)
    if(!camera.contacts.has(e.pointerId))return
    const t=clock()
    for(const sample of e.getCoalescedEvents?.() ?? [])camera.move(t,e.pointerId,screenPoint(sample))
    camera.move(t,e.pointerId,screenPoint(e))
    queueFrame()
  }
  function pointerUp(e) {
    if (paused || sequence) return
    const t = clock()
    if(camera){
      if(camera.up(t,e.pointerId,screenPoint(e),motionPref.matches)){
        tapSticker(game,t,...camera.cartonPoint(screenPoint(e)))
      }
      queueFrame()
      return
    }
    game.move(t, ...point(e), e.pointerId)
    game.up(t, e.pointerId)
  }
  function cancelPointer(e) {
    if(camera){
      if(camera.contacts.has(e.pointerId))camera.cancel()
    }else if (!paused && !sequence) game.up(clock(), e.pointerId, true)
  }
  for(const surface of camera?[canvas,zoomButton]:[canvas]){
    surface.onpointerdown=pointerDown
    surface.onpointermove=pointerMove
    surface.onpointerup=pointerUp
    surface.onpointercancel=surface.onlostpointercapture=cancelPointer
  }
  if(camera){
    zoomButton.setAttribute('aria-label',tr('Phóng to'))
    zoomButton.onclick=e=>{
      if(e.detail!==0 || !cameraReady(clock()))return
      camera.measure(canvas.getBoundingClientRect())
      camera.toggle(clock(),motionPref.matches)
      queueFrame()
    }
    window.addEventListener('blur',()=>camera.cancel())
    window.addEventListener('resize',()=>{
      camera.cancel()
      queueFrame()
    })
  }
  function frame(now=performance.now()) {
    raf=0
    if(document.hidden) return
    if(scene && now-lastPaint<15) return queueFrame()
    lastPaint=now
    if (!paused && el('outOfMoves').hidden) {
      const t = clock()
      if (!sequence) {
        game.update(t)
        if (game.lastStorySheet && t>=game.arrival+(clearMode?1800:1100) && !game.pending.size) {
          sound.quietTurn(false)
          openPackages(true)
          return
        } else if (prepared && !game.extraMode && !game.moreLayers && !game.lastStorySheet &&
          t >= game.arrival + (clearMode ? 560 : game.newStickers.length ? 960 : 180)){
          if(cfg.tutorialParcels && game.story){
            const reward=game.result
            newSheet(false)
            incomingParcel(t,true,reward)
          }else beginMemory(t)
        }
      }
      if (sequence && betweenFrames(t)) {
        fps?.(tr('Chuyển cảnh'))
        queueFrame(sequence.canCut(t) && !sequence.automatic && !sequence.cut ? 50 : 0)
        return
      }
      if (scene) {
        if(game.challenge && !game.moreLayers && t>=game.arrival+950 && !game.pending.size){
          taskWin()
          return
        }
        if((!prepared || game.extraMode || game.moreLayers) && game.advanceIfReady(t,motionPref.matches)) refreshSheet()
        updateCamera(t)
        updateTutorial()
        if(game.guiding)el('lookout').hidden=true
        else peek(t,motionPref.matches)
        sound.quietTurn(t>=game.claimAt && t<game.claimAt+150 ? 'reveal' :
          game.remaining===1 && !Number.isFinite(game.claimAt))
        el('action').disabled=!game.canRefill(t)
        const caption = clearMode ? clearCaption(game,t)
          : game.secondHint ? tr('Đã mở ')+game.progressCount+'/'+game.total+tr(' ô')
          : game.result ? '★'.repeat(game.result.stars)+'☆'.repeat(3-game.result.stars)+' · '+game.result.moves+tr(' lượt')
          : !game.guiding ? sheetCaption(game,t)
          : game.distanceLevel ? tr('Đã mở ')+game.progressCount+'/'+game.total+tr(' ô')
          : game.upgradeLevel && game.moves<3 ? tr('Tạo bóng màu')+' · '+game.untilColor
          : game.arrows?.[game.guideTarget] ? tr('Một cú')+' · ×'+game.forecast(game.guideTarget)
          : tr('Dồn hơi')
        const count=lidTurns(game,t)
        const turns=count===Infinity?'∞':count===null?'':count===1?tr('1 lượt'):count+tr(' lượt')
        if (el('turns').textContent!==turns) el('turns').textContent=turns
        const hint=el('hint')
        hint.classList.toggle('hit',t-game.hitNoticeAt<1300 && !Number.isFinite(game.claimAt) && !game.exhausted)
        if (hint.textContent!==caption) {
          hint.textContent=caption
          hint.classList.toggle('long',caption.length>15)
        }
        if(game.canRetry(t)) {
          el('retryScore').textContent=(game.challenge?.day?tr('Tem ')+game.mailCount+'/3 · ':'')+(clearMode?'Còn '+game.bubblesLeft+' bóng sau ':tr('Bạn đã mở ')+game.progressCount+'/'+game.total+tr(' ô trong '))+(game.limit+game.extraTurns)+tr(' lượt.')
          controls.forEach(id=>{el(id).inert=true})
          sound.play('emptySheet')
          el('outOfMoves').hidden=false
          el('retrySheet').focus({preventScroll:true})
        }
        el('chest').classList.toggle('earned',t>=game.arrival && t-game.arrival<420)
        const label=game.chestLabel(t)
        if (el('giftCount').textContent!==label) el('giftCount').textContent=label
      }
      const active =
        (game.mode !== 'ready' && game.mode !== 'won' && game.mode !== 'free') ||
        (scene && (camera.animation || game.spreadProgress(t)<1 || game.hasSheetMotion(t))) ||
        (game.mode === 'ready' && game.preview(t))
      render(t, !active)
      // Show the guide from the next frame, once the entire sheet has been painted.
      if(scene && !tutorialReady && !sequence && game.spreadProgress(t)===1 &&
          (motionPref.matches || t>=game.waveAt+game.refillDelay(0)+cfg.motion.inflateMs)){
        tutorialReady=true
      }
      fps?.(active ? tr('Chơi') : tr('Nghỉ'))
      const status = game.mode + '-' + game.next + '-' + game.guide + '-' + game.count
      if (status !== lastStatus) {
        lastStatus = status
        canvas.dataset.mode = game.mode
        canvas.dataset.hits = game.next
        canvas.dataset.popped = game.count
        el('action').hidden = cfg.freePlay ||
          !['free', 'ready', 'play', 'won'].includes(game.mode) ||
          (game.next === game.seq.length && game.mode === 'play')
        el('action').classList.toggle('review', game.mode === 'play' || game.mode === 'free')
        el('action').textContent =
          cfg.freePlay ? tr('Bơm lại') : game.mode === 'play' ? 'Xem lại' : game.mode === 'won' ? tr('Ván mới') : tr('Chơi ngay')
        el('status').textContent = {
          free: tr('Bóp tự do. Còn ') + (game.popAt.length - game.count) + tr(' bóng phồng.'),
          ready: 'Pop Pop!',
          guide: 'Ghi nhớ thứ tự 5 ô',
          play: 'Đã làm vỡ đúng ' + game.next + ' trên 5 ô',
          wrong: 'Chưa đúng. Xem lại từ đầu.',
          clear: 'Vuốt lên để mở hộp',
          won: 'Bạn đã nhận được Vịt!',
        }[game.mode]
      }
      if(!el('outOfMoves').hidden) return stopFrames()
      const resting=scene && !active && !sequence
      queueFrame(resting ? (game.canReuseSheet(t) && el('lookout').hidden ? 125 : 50) : 0)
    } else fps?.(null)
  }
  for (const id of ['pause', 'sound']) el(id).hidden = false
  el('help').hidden = cfg.freePlay
  el('intro')?.remove()
  el('loading').hidden = true
  if (prepared) incomingParcel(clock())
  frame()
  if(scene && cfg.quickStart && cfg.previewShelves){
    for(const collection of game.collections)for(const i of toyNames.keys())collection.add(i)
    el('chest').click()
  }else if(!sequence) enterBoard()
}
boot().catch((err) => {
  console.error(err)
  el('language')?.remove()
  el('stage').inert = false
  el('intro')?.remove()
  el('loading').hidden=false
  el('loading').textContent = tr('Không tải được trò chơi. Hãy tải lại trang.')
})
