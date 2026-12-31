import {readFileSync} from 'node:fs'
const root=new URL('../public/',import.meta.url)
import {replay50} from './replay50.mjs'
import {retention50} from './retention50.mjs'
import {playthings50} from './playthings50.mjs'
import {discovery50} from './discovery50.mjs'
import {access50} from './access50.mjs'
import {finish50} from './finish50.mjs'
import {memories50,roomCSS} from './memories50.mjs'
import {polish50} from './polish50.mjs'
import {parcelArt,campaignStars} from './parcel-stars.mjs'
export function source50(name,clear=false){
  let s=readFileSync(new URL(name,root),'utf8').replaceAll('\r','')
  function edit(a,b){
    if(!s.includes(a))throw Error('Missing '+a)
    s=s.replace(a,()=>b)
  }
  if(name==='tuning.json'){
    const cfg=JSON.parse(s)
    cfg.distanceTutorial={row:2,col:1,limit:12,gold:12,silver:12}
    cfg.duckTutorial={row:1,col:1}
    cfg.upgradeTutorial={row:1,col:1}
    return JSON.stringify(cfg)
  }
  if(name==='cascade.js'){
    edit('return level===0 && !this.extraMode && !!this.cfg.directional','return level===1 && !this.extraMode && !!this.cfg.directional')
    edit('return level===1 && !this.extraMode && this.cfg.directional','return level===0 && !this.extraMode && this.cfg.directional')
    edit('storyParcels=[[0],[1,4],[2]', 'storyParcels=[[0],[1],[2]')
    edit('const second=distance ? prize(distance.second,storyParcels[level][1]) : null','const second=null')
    s=s.slice(0,s.indexOf('const boards=['))+"const boards=boards50\n"+s.slice(s.indexOf('export const storyParcels'))
    s="import {boards50,chapter50} from './campaign50.js'\n"+s
    for(const k of ['pop.extra.v1','boc-boc.collection.v1','pop.tutorial.duck.v1'])edit(k,k+'.campaign50')
    edit('this.found=new Set(data.found','this.collections[0]=new Set(data.found')
    edit('this.available(c.i) && !this.arrows[c.i]', 'this.available(c.i) && !this.arrows[c.i] && !c.firm && !c.mark')
    edit('if(this.endless || (this.level===5 && this.moreLayers))', 'if(this.endless || ((this.story || this.level===5) && this.moreLayers))')
    edit('get book(){return','get book(){return this.story?Math.floor(this.level/10):')
    edit('if(this.challenge)this.saveAlbum()', 'if(this.challenge || this.story)this.saveAlbum()')
    edit('return !this.story && this.level>=5 && this.layer===1','return this.layer===1 && (this.story ? !!boards[this.level-3]?.lower : this.level>=5)')
    edit('const board=this.story && boards[level-3]', 'const entry=this.story && boards[level-3]\n    const board=uncover?entry?.lower:entry')
    edit('grid.material=[1,3,4][board.difficulty]',`grid.material=[1,2,5,6,4][Math.floor(level/10)]
      for(const i of board.firm)cells[i].firm=true
      for(const i of board.pair){
        cells[i].mark='heart'
        cells[i].partner=board.pair.find(j=>j!==i)
      }`)
    edit('flat:new Set(),colors:board.colors','flat:new Set(board.flat),colors:board.colors')
    edit('if(hold.id===id)hold.duration','if(hold.id===id && !this.cells[hold.cell].firm)hold.duration')
    edit('this.pumpArrows(i,t))','this.pumpArrows(i,t))\n      if(this.story && this.cells[i].firm)highest=Math.max(highest,this.pumpArrows(i,t))')
    edit('this.waves.set(c.i,wave)',`if(this.story && this.preFlat.size){
        const distance=Math.max(dx,dy)
        const step=(c.i-i)/distance
        let blocked=false
        for(let n=1;n<distance;n++)if(this.preFlat.has(i+n*step)){blocked=true;break}
        if(blocked)continue
      }
      this.waves.set(c.i,wave)`)
    edit('get lastStorySheet()',`get campaignHint(){
    if(!this.story || this.level<3)return ''
    const entry=boards[this.level-3], b=this.layer===2?entry.lower:entry
    if(entry.lower)return this.layer===1?'Hai lớp dùng chung lượt':'Lớp cuối · Giữ lượt còn lại'
    if(b.pair.length)return 'Bóp một tim, nổ cả đôi'
    if(b.flat.length)return 'Ô xẹp chặn đường hơi'
    if(b.firm.length)return 'Giữ bóng có vân để dồn gấp đôi'
    return ''
  }
  get lastStorySheet()`)
  }
  if(name==='render.js'){
    edit('glint,game.forecast(c.i))',`glint,game.forecast(c.i))
      if(c.mark==='heart')drawToken(g,'heart',c.x+44,c.y-44,.79)`)
    s=s.replaceAll('if(game.challenge) for(const c of cells)','if(game.challenge || game.story) for(const c of cells)')
    edit("game.challenge.chapter:game.extraMode","game.challenge.chapter:game.story && game.book?'ch'+(game.book-1):game.extraMode")
  }
  if(name==='rewards.js'){
    edit('if(game.story && game.level>=3){','if(game.story && game.level>=3){\n    if(!game.moves && game.campaignHint)return tr(game.campaignHint)')
    edit('if(game.level===5 && game.moreLayers','if(game.story && game.moreLayers && Number.isFinite(game.claimAt))return tr("Lớp tiếp theo")\n  if(game.level===5 && game.moreLayers')
  }
  if(name==='main.js'){
    edit("el('toyHelp').textContent=game.arrows?",`if(game.story && game.level>=3){
      const entry=boards50[game.level-3]
      const b=game.layer===2?entry.lower:entry
      const tips=[]
      if(b.firm.length)tips.push(tr('Giữ bóng có vân gần nửa giây để truyền hai lần hơi cho bóng màu kề bên.'))
      if(b.pair.length)tips.push(tr('Hai bóng có tim nối với nhau. Bóp một quả, quả kia tự nổ.'))
      if(b.flat.length)tips.push(tr('Ô xẹp sẵn chặn luồng hơi.'))
      if(entry.lower)tips.push(tr('Hai lớp dùng chung lượt. Bơm lại sẽ về lớp đầu.'))
      el('airHelp').textContent=tips.join(' ')+' '+el('airHelp').textContent
    }
    el('toyHelp').textContent=game.arrows?`)
    edit('if(selection) game.enableTutorial()', 'game.enableTutorial()')
    edit('tr(toyNames[id])','tr(game.names[id])')
    edit('prepared.remember(ids, art,','prepared.remember(ids, chapterArt(art,game.book),')
    edit("game.challenge.chapter:game.extraMode","game.challenge.chapter:game.story && game.book?'ch'+(game.book-1):game.extraMode")
    edit("parcelLimits.forEach((limit,i)=>{",`const chapterPicker=document.createElement('select')
    chapterPicker.id='chapterPicker'
    chapterPicker.setAttribute('aria-label',tr('Chương'))
    chapter50.forEach((name,i)=>chapterPicker.add(new Option((i+1)+' · '+tr(name),i)))
    el('packGrid').before(chapterPicker)
    chapterPicker.onchange=()=>{
      for(const btn of el('packGrid').querySelectorAll('[data-pack]'))
        btn.parentElement.hidden=Math.floor(Number(btn.dataset.pack)/10)!==Number(chapterPicker.value)
    }
    parcelLimits.forEach((limit,i)=>{`)
    edit("el('packGrid').hidden=open",`el('packGrid').hidden=open
      chapterPicker.hidden=open
      chapterPicker.value=String(Math.floor((game.extraMode?game.storyLevel||0:game.level)/10))
      chapterPicker.onchange()`)
    edit("difficulty.textContent=tr(['Dễ'", "difficulty.textContent=i<3?tr('Học'):tr(['Dễ'")
  }
  if(name==='index.html')s=s.replace('Dễ 1/12','Dễ 1/50').replace('>Ký ức</button>','>50 màn</button>').replace('>Chương mới</button>','>Kiện phụ</button>')
  if(name==='game.css')s+=`
#packGrid{grid-template-columns:repeat(5,minmax(0,1fr));column-gap:1cqw}
#packGrid>div[hidden],#packages.modeChoice #chapterPicker{display:none}
#packages #packGrid button{width:100%;min-width:0;padding:0}
#packGrid strong,#packGrid span{font-size:2.95cqw;white-space:nowrap}
#chapterPicker{font:inherit;font-size:4.1cqw;font-weight:800;color:#683610;background:#ffe1a1;border:.5cqw solid #c98035;border-radius:4cqw;padding:1.5cqw 3cqw;width:94%;margin-top:2cqw}
`
  if(name==='intro-art.js')edit('const S = 1.5','const S = Math.min(1.5,Math.max(1,Math.min(innerWidth,innerHeight*9/16)*devicePixelRatio/650))')
  if(name==='cascade.js')edit('const cols=5+difficulty, rows=cols+1','const cols=(this.story && boards[level-3]?.cols) || 5+difficulty, rows=cols+1')
  if(name==='game.css')s+=`
#guideTarget.showCount .airHand{left:42%;top:26%}
.boc:has(#levelGuide:not([hidden])) #playTitle{visibility:hidden}
#levelGuide #guideText,#levelGuide.upgrade #guideText{
 top:calc(88.889cqw + var(--header-axis) - var(--axis,50%));
 width:61%;max-width:61%;font-size:3.85cqw;line-height:1.1;
 padding:1.1cqw 1.5cqw;border-width:.45cqw;text-wrap:balance
}
#playDock #hint.long,#playDock:has(#parcelMode.long) #hint.long{font-size:3.8cqw;line-height:1.06}
`
  if(name==='render.js'){
    edit('g.translate(c.x,c.y+23)',`g.translate(c.x,c.y)
        g.beginPath()
        g.arc(0,0,65,0,tau)
        g.strokeStyle='#633408';g.lineWidth=6;g.stroke()
        g.beginPath()
        g.arc(0,0,59,0,tau)
        g.strokeStyle='#fff2b8';g.lineWidth=4;g.stroke()
        g.translate(0,9)`)
    edit('for(const offset of [-14,0,14])','for(const offset of [-21,0,21])')
    edit('g.moveTo(offset-5,7);g.lineTo(offset+5,-7)','g.moveTo(offset-9,14);g.lineTo(offset+9,-14)')
    edit("g.strokeStyle='#43326188';g.lineWidth=9","g.strokeStyle='#753b0d';g.lineWidth=16")
    edit("g.strokeStyle='#fffbce';g.lineWidth=5","g.strokeStyle='#fff9df';g.lineWidth=8")
  }

  if(name==='render.js'){
    edit("canvas.getContext('2d', { alpha: false, ...raster })","canvas.getContext('2d', { alpha: false, ...raster,willReadFrequently:!!scene })")
    edit("board.getContext('2d',raster)","board.getContext('2d',{...raster,willReadFrequently:!!scene})")
    edit("lensContext = layer.getContext('2d',raster)","lensContext = layer.getContext('2d',{willReadFrequently:true})")
  }
  if(name==='pockets.js')s=s.replaceAll("getContext('2d',filmRaster)","getContext('2d',{willReadFrequently:true})").replace("bed.getContext('2d',{willReadFrequently:true})","bed.getContext('2d',filmRaster)")
  // Campaign tutorials use pressure, sound and silhouettes. Only live bubbles show a count.
  function section(start,end,replacement){
    const from=s.indexOf(start),to=s.indexOf(end,from+start.length)
    if(from<0 || to<0)throw Error('Cannot locate '+start+' to '+end)
    s=s.slice(0,from)+replacement+s.slice(to)
  }
  if(name==='cascade.js'){
    section('  enableTutorial(){','  get secondHint()',`  enableTutorial(){
    this.guideEnabled=true
    this.skippedLessons=new Set()
  }
  dismissTutorial(t){
    if(!this.guiding && !this.secondHint)return
    this.cancelHolds(t)
    this.guiding=false
    this.skippedLessons?.add(this.level)
  }
`)
    section('  get secondHint(){','  get guideTarget(){','  get secondHint(){return false}\n')
    section('    if(this.distanceLevel && this.moves<3)', '    return this.cover.find', '    if(this.distanceLevel)return [this.center-2,this.center-1,this.center][this.moves] ?? null\n')
    edit('this.guiding && this.distanceLevel && !hit && this.openedCover===this.cover.length','this.guiding && this.distanceLevel && hit')
    edit("else this.sound('toyNear',prize.toy)", "else if(this.distanceLevel)this.note(t,prize,i,'toyNear')\n        else this.sound('toyNear',prize.toy)")
    edit('!!this.guideEnabled && this.tutorialBoard','!!this.guideEnabled && this.tutorialBoard && !this.skippedLessons?.has(level)')
    edit('if(this.upgradeLevel){',`if(this.isDuckLevel(this.level)){
      const i=this.center, above=i-this.cols
      return [above,above-1,above+1,i][this.moves] ?? null
    }
    if(this.upgradeLevel){`)
    edit("if(highest)this.sound('airTransfer',highest)", "if(highest)this.sound('airTransfer',this.guiding && this.isDuckLevel(this.level)?Math.min(5,2+this.moves):highest)")
    edit('if(this.upgradeLevel && i===this.center)', 'if((this.upgradeLevel || this.isDuckLevel(this.level)) && i===this.center)')
    s=s.replaceAll('isDuckLevel','isAirLesson')
    edit('this.extraMode=mode\n    this.level=', 'this.extraMode=mode\n    if(!mode)this.skippedLessons?.delete(level)\n    this.level=')
    edit('this.clues=this.arrows ? new Array(n) : null','this.clues=null')
    section('    // Keep each printed clue','    const nearToy=','')
  }
  if(name==='rewards.js'){
    section('// Bake the soft ink','  for(const prize of game.prizes) drawShadow',`export function drawRewards(ctx,game,art,t,reduced) {
`)
    edit('    const toy = underFilm(game,art[game.toy])',`    if(board.story && game.openedCover<game.cover.length){
      ctx.beginPath()
      for(const index of game.cover){
        if(!game.isFlat(index) || game.preFlat.has(index))continue
        const c=game.cells[index]
        ctx.moveTo(c.x+87,c.y)
        ctx.arc(c.x,c.y,87,0,Math.PI*2)
      }
      ctx.clip()
    }
    const toy = underFilm(game,art[game.toy])`)
    edit("game.moves?'Tìm theo số':","game.moves?'Lắng nghe đồ chơi':")
    edit("if(game.distanceLevel)return tr(game.goldRims.length?'Mở quanh bóng mờ':'Tìm theo số')", "if(game.distanceLevel)return tr(game.goldRims.length?'Mở quanh bóng mờ':t-game.nearAt<1100?'Có tiếng gì gần đây…':'Lắng nghe đồ chơi')")
  }
  if(name==='render.js'){
    edit('drawArrowBubble(g,c,ranks,pose.depth,1+pulse+swell,glint,game.forecast(c.i))',`const hits=game.forecast(c.i)
      const pumped=game.guiding && game.isAirLesson(game.level) && c.i===game.center
      const size=pumped ? .88+.18*clamp((hits-3)/3) : 1
      drawArrowBubble(g,c,ranks,pose.depth,size+pulse+swell,glint,hits)`)
    section(' const size=hits>20',' film.scale(size,size)',` const size=hits ? .65 : .76
 film.translate(0,hits?-17:0)
`)
    edit('if(hits)drawBlastPearls(film,hits,dark)','if(hits>1)drawBlastCount(film,hits,dark)')
    section('// Each pearl stands','const tokenArt=',`function drawBlastCount(ctx,hits,dark){
  ctx.save()
  ctx.textAlign='center'
  ctx.textBaseline='middle'
  ctx.font='900 40px system-ui,sans-serif'
  ctx.lineJoin='round'
  ctx.lineWidth=9
  ctx.strokeStyle=dark
  ctx.fillStyle='#fff9da'
  ctx.strokeText('×'+hits,0,32)
  ctx.fillText('×'+hits,0,32)
  ctx.restore()
}

`)
  }
  if(name==='main.js'){
    edit('d===1?cfg.distanceTutorial:null','d===0?cfg.distanceTutorial:null')
    section('  const distanceSteps=', '  let lastGuideCell',`  const airSteps=["Bóp ô này để dồn hơi vào bóng màu.","Lên ×{n} rồi! Bóp thêm ô bên trái.","×{n} rồi! Dồn thêm một lần nữa.","Bóp bóng màu để nổ {n} bóng!"]
  const distanceSteps=["Bóp thử để nghe tiếng bóng nổ.","Giờ bóp ô này, nghe kỹ nhé!","Có nốt nhạc! Thử ô sát bên."]
  const upgradeSteps=["Bóp 3 bóng để tạo bóng màu.","Bóp thêm 2 bóng thường.","Bóp thêm một quả để tạo bóng màu.","Bóp phía dưới để dồn hơi theo chiều dọc.","Bóp bóng màu để nổ theo mũi tên!"]
`)
    edit('Số 1! Món thứ hai ở ngay bên cạnh. Tìm thử nhé!','Nghe thấy rồi! Tự tìm quanh đây nhé.')
    section('    const steps=game.upgradeLevel','    if(el(\'guideText\').textContent!==label)',`    const steps=game.upgradeLevel?upgradeSteps:game.distanceLevel?distanceSteps:airSteps
    const burst=game.arrows?.[i]?game.forecast(i):0
    const count=game.isAirLesson(game.level)?game.forecast(game.center):burst
    marker.classList.toggle('showCount',burst>1)
    const label=tr(steps[game.moves]??steps.at(-1)).replaceAll('{n}',count)
`)
    section("    el('toyHelp').textContent=game.arrows?", "    retryTip.textContent=game.arrows?", "    el('toyHelp').textContent=game.arrows?tr('Bóp gần đồ chơi sẽ nghe tiếng nhỏ. Bóp trúng để thấy bóng mờ. Số × trên bóng màu tính cả bóng đang bóp.'):toyTip\n")
    section("    if(game.distanceLevel){","    if(game.extraMode){",`    if(game.distanceLevel){
      el('airHelp').textContent=tr('Bóp gần đồ chơi sẽ nghe tiếng nhỏ. Bóp trúng để thấy bóng mờ.')
      el('toyHelp').textContent=tr('Nghe tiếng đồ chơi rồi thử các ô xung quanh.')
      retryTip.textContent=tr('Nghe tiếng đồ chơi rồi thử các ô xung quanh.')
    }
`)
    section('        const caption = game.guiding','        const count=lidTurns',`        const caption = !game.guiding ? sheetCaption(game,t)
          : game.distanceLevel ? tr('Lắng nghe đồ chơi')+' · '+game.progressCount+'/'+game.total
          : game.upgradeLevel && game.moves<3 ? tr('Tạo bóng màu')+' · '+game.moves+'/3'
          : game.arrows?.[game.guideTarget] ? tr('Bóp để nổ lan')
          : tr('Dồn hơi')
`)
  }
  // The color spawn countdown belongs to lesson 3, separate from blast size.
  if(name==='toy-phone.js')s=s.replaceAll('game.hasColors','(game.hasColors && !(game.guiding && game.isAirLesson(game.level)))')
  if(!clear && name==='cascade.js'){
    // Project the same transfer as a paid pop. Never draw randomness or touch live scores.
    const start=s.indexOf('    const sim=Object.assign(Object.create(this)')
    const end=s.indexOf('    sim.pop(i,0,{silver:true})',start)
    if(start<0 || end<start)throw Error('Missing forecast snapshot')
    const snapshot=s.slice(start,end)
    edit(snapshot,'    const sim=this.forecastSnapshot()\n')
    edit('  forecast(i) {',`  forecastSnapshot(){
${snapshot}    return sim
  }
  airPreview(press,t){
    if(!this.story || !this.hasColors || press?.id==null || press.flat || this.pending.size ||
       this.isFlat(press.cell) || this.arrows[press.cell] || this.exhausted || Number.isFinite(this.claimAt))return null
    const i=press.cell
    if(press.airCount===this.count)return press.airPlan
    press.airCount=this.count
    press.airPlan=null
    if(!this.neighbors(i).some(j=>this.arrows[j]))return null
    const sim=this.forecastSnapshot()
    sim.popAt[i]=t
    sim.transfer(i,t)
    if(!sim.streams.length)return null
    const targets=new Map()
    // A random new color or a delayed twin can still change the eventual count.
    const uncertain=(this.moves+1)%this.spawnEvery===0 || this.cells[i].mark==='heart'
    for(const {to} of sim.streams)if(!targets.has(to)){
      targets.set(to,{ranks:sim.arrows[to],hits:uncertain?0:sim.forecast(to)})
    }
    return press.airPlan=targets
  }
  forecast(i) {`)
  }
  if(!clear && name==='render.js'){
    edit('    if(scene && game.arrows)for(const c of cells){',`    const plan=scene && game.arrows && game.airPreview(preview,t)
    const fill=plan?clamp((game.pressure(preview,t)-.08)/.78):0
    const filling=fill*fill*(3-2*fill)
    if(scene && game.arrows)for(const c of cells){`)
    edit('      const hits=game.forecast(c.i)',`      const nextAir=plan?.get(c.i)
      const predicted=nextAir && filling>.42
      const hits=predicted ? nextAir.hits : game.forecast(c.i)`)
    edit('      drawArrowBubble(g,c,ranks,pose.depth,size+pulse+swell,glint,hits)',`      const expansion=nextAir&&!reduced ? .105*filling+.023*Math.sin(Math.PI*filling) : 0
      drawArrowBubble(g,c,predicted?nextAir.ranks:ranks,pose.depth,size+pulse+swell+expansion,
        nextAir&&!reduced?Math.max(glint,filling):glint,hits)`)
  }
  parcelArt(name,edit)
  if(!clear){const css=campaignStars(name,edit,section); if(css)s+=css}
  if(!clear)polish50(name,edit)
  if(!clear)memories50(name,edit)
  if(!clear && name==='game.css')s+=roomCSS
  if(!clear && name==='cascade.js'){
    edit('if(!this.opened(prize))continue',`const revealed=this.opened(prize)
      const needed=this.story ? Math.min(prize.cover.length-1,boards[this.level-3]?.lower?3:Math.min(this.level===37?3:4,1+Math.floor(this.level/10))) : 1
      if(revealed<Math.max(1,needed))continue`)
    edit('this.moves++','this.moves++\n    if(this.upgradeLevel && this.moves>=3)this.guiding=false')
    // Free practice follows the guided moves. Keep the goal visible, allow every bubble.
    edit('get secondHint(){return false}',`get secondHint(){
    return !!(this.story && this.guideEnabled && !this.guiding && !this.skippedLessons?.has(this.level)
      && (this.distanceLevel || this.upgradeLevel) && this.progressCount>0 && this.progressCount<this.total
      && !this.pending.size && !this.exhausted && !Number.isFinite(this.claimAt))
  }`)
  }
  if(!clear && name==='main.js'){
    section('  const airSteps=', '  let lastGuideCell',`  const distanceSteps=['Tìm đồ chơi dưới lớp bóng. Bóp thử nhé!','Chỉ nghe tiếng bụp? Thử ô bên cạnh.','♪ Có đồ chơi ở gần! Bóp ô sát bên.']
  const airSteps=['Giữ bóng thường cạnh bóng màu để dồn hơi.','Đã lên ×{n}! Bóp thêm một bóng bên cạnh.','×{n} rồi! Dồn thêm một lần nữa.','Bóp bóng màu để nổ {n} bóng chỉ với 1 lượt!']
  const upgradeSteps=['Bóp 3 bóng thường để tạo bóng màu.','Số trên nắp đếm ngược. Bóp thêm 2 lần.','Bóp thêm 1 bóng. Nhìn ô bên cạnh nhé!','Bóp dưới bóng màu để nổ thêm chiều dọc.','Bóp bóng màu để nổ {n} bóng trong 1 lượt.']
`)
    edit("el('guideText').textContent=tr('Nghe thấy rồi! Tự tìm quanh đây nhé.')",`const left=game.total-game.progressCount
      const text=game.upgradeLevel && game.arrows[game.center] && !game.isFlat(game.center)
        ?tr(game.moves===3?'Bóp dưới bóng màu để thêm chiều dọc.':'Bóp bóng màu để nổ {n} bóng trong 1 lượt.').replace('{n}',game.forecast(game.center))
        :!game.goldRims.length?tr('Mở quanh bóng mờ'):left===1?tr('Bóp ô viền vàng cuối để mở quà!'):
        tr(game.distanceLevel?'Trúng đồ chơi rồi! Mở {n} ô viền vàng.':'Nổ lan xong, tự mở {n} ô viền vàng còn lại.').replace('{n}',left)
      if(el('guideText').textContent!==text)el('guideText').textContent=text`)
    edit('const label=tr(steps[game.moves]??steps.at(-1)).replaceAll(\'{n}\',count)',`const hold=game.presses.get(i)
    const plan=hold?.id!=null && game.pressure(hold,clock())>.45 ? game.airPreview(hold,clock()) : null
    const projected=plan?.get(game.center)?.hits
    const label=projected?tr('Giữ đến khi nổ để dồn hơi').concat('  ×',game.forecast(game.center),' → ×',projected):
      tr(steps[game.moves]??steps.at(-1)).replaceAll('{n}',count)`)
    edit('const caption = game.result ?',`const caption = game.secondHint ? tr('Đã mở ')+game.progressCount+'/'+game.total+tr(' ô')
          : game.result ?`)
    edit("tr('Tạo bóng màu')+' · '+game.moves+'/3'", "tr('Tạo bóng màu')+' · '+game.untilColor")
    edit("tr('Bóp để nổ lan')","tr('Một cú')+' · ×'+game.forecast(game.guideTarget)")
    edit("tr('Lắng nghe đồ chơi')+' · '+game.progressCount+'/'+game.total","tr('Đã mở ')+game.progressCount+'/'+game.total+tr(' ô')")
  }
  if(!clear && name==='language.js'){
    edit('const translations = {',`const translations = {
    'Tìm đồ chơi dưới lớp bóng. Bóp thử nhé!':['Find the toy underneath. Pop here!','找到泡泡下的玩具。捏这里！'],
    'Chỉ nghe tiếng bụp? Thử ô bên cạnh.':['Just a pop? Try the next bubble.','只听到爆泡声？试试旁边。'],
    '♪ Có đồ chơi ở gần! Bóp ô sát bên.':['♪ A toy is close! Try the next one.','♪ 玩具就在附近！捏旁边的泡泡。'],
    'Trúng đồ chơi rồi! Mở {n} ô viền vàng.':['Toy found! Pop the {n} gold rims.','找到玩具了！捏破{n}个金边泡泡。'],
    'Nổ lan xong, tự mở {n} ô viền vàng còn lại.':['Finish the toy! Pop the last {n} gold rims.','连爆后还剩{n}个金边泡泡，捏破它们。'],
    'Bóp ô viền vàng cuối để mở quà!':['Pop the last gold rim for your toy!','捏破最后一个金边泡泡，拿到玩具！'],
    'Giữ bóng thường cạnh bóng màu để dồn hơi.':['Hold a plain neighbor to pump the color.','长按旁边的普通泡泡，给彩泡充气。'],
    'Đã lên ×{n}! Bóp thêm một bóng bên cạnh.':['Now ×{n}! Pop another neighbor.','升到×{n}！再捏旁边的泡泡。'],
    'Bóp bóng màu để nổ {n} bóng chỉ với 1 lượt!':['Pop the color for {n} bubbles in one move!','捏彩泡，一步爆开{n}个！'],
    'Bóp 3 bóng thường để tạo bóng màu.':['Pop 3 plain bubbles to make a color.','捏破3个普通泡泡，生成彩泡。'],
    'Số trên nắp đếm ngược. Bóp thêm 2 lần.':['The lid counts down. Two more pops.','看盒盖上的倒计时。再捏2个。'],
    'Bóp thêm 1 bóng. Nhìn ô bên cạnh nhé!':['One more pop. Watch the next bubble!','再捏1个。注意旁边的泡泡！'],
    'Bóp dưới bóng màu để nổ thêm chiều dọc.':['Color ready! Pop below to add a vertical burst.','彩泡出现了！捏下方增加竖向爆破。'],
    'Bóp bóng màu để nổ {n} bóng trong 1 lượt.':['Pop the color for {n} bubbles in one move.','捏彩泡，一步爆开{n}个。'],
    'Giữ đến khi nổ để dồn hơi':['Hold until it pops','按住直到爆开'],`)
  }
  if(!clear){
    for(const apply of [finish50,access50,replay50,discovery50,playthings50,retention50]){
      const extra=apply(name,edit)
      if(extra)s+=extra
    }
  }
  // Both rule sets use the same squeeze and recoil. Only the first relay
  // pauses, and only when the live preview already shows a large burst.
  if(name==='cascade.js'){
    edit('const wave=this.waves.get(i) || {hits:0}', 'const wave=this.waves.get(i) || {hits:0,windup:!!press && bigPop}')
    edit('    this.forecasts.fill(0)\n    if(this.giant?.tiles.includes(i))','    const bigPop=this.forecasts[i]>=6\n    this.forecasts.fill(0)\n    if(this.giant?.tiles.includes(i))')
    if(!clear)edit('this.pending.set(c.i,t+Math.max(58','this.pending.set(c.i,t+(wave.windup && wave.hits===1?64:0)+Math.max(58')
  }
  if(name==='render.js'){
    edit('size+pulse+swell','size+pulse+swell+compression')
    edit(clear?'drawArrowBubble(g,c,ranks,pose.depth,size':'const expansion=nextAir',`const held=game.presses.get(c.i)
        const compression=!reduced && hits>=6 && held?.id!=null
          ? .115*clamp(game.pressure(held,t)*1.45):0
        ${clear?'drawArrowBubble(g,c,ranks,pose.depth,size':'const expansion=nextAir'}`)
    edit('    const flex=sin(age*Math.PI*3)',`    if(game.aftershock.hits>=6){
      const bounce=Math.sin(age*Math.PI*4)*(1-age)**2
      m.y-=bounce*17
      m.tilt+=bounce*.009
    }
    const flex=sin(age*Math.PI*3)`)
  }
  return s
}
