export function retention50(name,edit){
  if(name==='cascade.js'){
    edit('this.album={sets:', 'this.album={pieces:Array(5).fill(0),foils:Array(5).fill(0),sets:')
    edit('if(Number.isInteger(a.longest)',`for(const key of ['pieces','foils'])for(let i=0;i<5;i++){
          const mask=a[key]?.[i]
          if(Number.isInteger(mask)&&mask>=0&&mask<(key==='pieces'?1024:16))this.album[key][i]=mask
        }
        if(Number.isInteger(a.longest)`)
    edit('this.starRecords[i]=r','{this.starRecords[i]=r;this.album.pieces[Math.floor(i/10)]|=1<<(i%10)}')
    edit('this.crisp=null;this.aftershock=null',`this.crisp=null;this.aftershock=null
    if(this.filmLevel!==this.level || !this.story){
      this.filmLevel=this.story?this.level:-1
      this.film=this.story && this.level>=3 ? ['snap','cloud','echo'][this.level%3] : ''
    }`)
    edit('  saveAlbum(){',`  get collectible(){return this.story && this.level%5===3}
  collectPiece(){
    if(!this.story || this.moreLayers || !this.totalMoves)return
    this.album.pieces[this.book]|=1<<(this.level%10)
    if(this.collectible)this.album.foils[this.book]|=1<<((this.level%10===8?2:0)+(this.film==='cloud'?1:0))
  }
  saveAlbum(){`)
    edit('if(this.challenge || this.story)this.saveAlbum()', 'this.collectPiece();if(this.challenge || this.story)this.saveAlbum()')
    edit('return super.deformation(press,t)',`const pose=super.deformation(press,t)
    if(this.film==='cloud')pose.depth+=.65*pose.depth*(1-pose.depth)
    if(this.film==='snap')pose.depth-=.6*pose.depth*(1-pose.depth)
    return pose`)
    edit("if(press || wave.hits>1) this.sound('filmSnap'",`if(press && this.film)this.sound('filmAccent',this.film)
    if(press || wave.hits>1) this.sound('filmSnap'`)
  }
  if(name==='audio.js')edit("case 'crispFilm':",`case 'filmAccent':
        if(n==='cloud')this.sample(this.buffers[0],.2,.68,0,.015)
        else if(n==='snap')this.sample(this.buffers[5],.23,1.75)
        else this.sample(this.buffers[0],.29,1.22,0,.095)
        break
      case 'crispFilm':`)
  if(name==='intro-art.js'){
    edit('let parcelShadow','let parcelShadow,wrapStamp')
    edit('interlude(ms, sequence, thumb) {','interlude(ms, sequence, thumb, film) {\n        wrapStamp=sequence.phase==="incoming"?film:null')
    edit('else if (t < openAt) sealedLid(boardCorners)',`else if (t < openAt) {
          sealedLid(boardCorners)
          if(wrapStamp){
            const ink=wrapStamp==='cloud'?'#147684':wrapStamp==='echo'?'#773991':'#b94718'
            rect(92,537,382,74,ink)
            for(let j=0;j<6;j++){
              at(122+j*64,555,-.16,1,()=>caption(wrapStamp==='cloud'?'☁':wrapStamp==='echo'?'♫':'☀',0,0,24,'#fff3bc'))
              line(103+j*64,600,137+j*64,600,'#ffe7ae',3)
            }
            line(92,574,474,574,'#46261b',4)
          }
        }`)
    edit('false,nudge)','false,wrapStamp?1.7*nudge:nudge)')
  }
  if(name==='main.js'){
    edit('prepared.interlude(now,sequence,game.thumb)','prepared.interlude(now,sequence,game.thumb,game.collectible?game.film:null)')
    edit('function incomingParcel(now,compact=false,reward=null){',`const memories=(${installMemories.toString()})({el,stage,game,art,chapterArt,sound,tr,motionPref,queueFrame})
  function incomingParcel(now,compact=false,reward=null){
    memories.prepare(reward)`)
    edit('blade.hidden = false','blade.hidden = false;memories.land()')
    edit('function betweenFrames(now) {','function betweenFrames(now) {\n    if(sequence.cut || sequence.done(now))memories.hide()')
    edit('chapterPicker.onchange=()=>{','chapterPicker.onchange=()=>{\n      memories.page(Number(chapterPicker.value))')
  }
  if(name==='language.js')edit('const translations = {',`const translations = {
  'Tranh ký ức':['Memory album','回忆拼图'],'Sân nhà':['Backyard','小院'],'Quầy đồ chơi':['Toy stall','玩具摊'],'Tiệc sinh nhật':['Birthday party','生日会'],'Đường đua gạch':['Tile racetrack','地砖赛道'],'Đêm trước giờ ngủ':['Bedtime','睡前时光'],
  'Căng giòn':['Crisp','清脆'],'Mềm êm':['Soft','柔软'],'Nổ đôi':['Double pop','双响'],'Chọn lớp bóng':['Pick a wrap','选择气泡膜'],'Tem hiếm':['Rare stamps','稀有邮票'],'Bóp bóng lớn rồi vuốt bóng nhỏ':['Pop big, then swipe the minis','捏破大泡泡再滑过小泡泡'],'Mở màn còn thiếu để ghép tranh':['Clear missing levels to finish','完成缺少的关卡拼图'],'Chạm để chơi lại':['Tap to replay','点击重玩'],'Đóng tranh':['Close album','关闭拼图'],`)
  if(name==='game.css')return styles
}

function installMemories({el,stage,game,art,chapterArt,sound,tr,motionPref,queueFrame}){
  const titles=['Sân nhà','Quầy đồ chơi','Tiệc sinh nhật','Đường đua gạch','Đêm trước giờ ngủ']
  const count=i=>game.album.pieces[i].toString(2).split('1').length-1
  const node=(tag,id,parent)=>{
    const e=document.createElement(tag)
    if(id)e.id=id
    parent.append(e)
    return e
  }
  const strip=node('section','wrapChoice',stage)
  const progress=node('button','pieceProgress',strip)
  const options=node('section','wrapOptions',strip)
  options.setAttribute('aria-label',tr('Chọn lớp bóng'))
  const key=document.createElement('button')
  key.id='memoryKey'
  el('packGrid').after(key)
  const panel=node('dialog','memoryAlbum',stage)
  panel.setAttribute('aria-labelledby','memoryTitle')
  const heading=node('h2','memoryTitle',panel)
  const picture=node('canvas','memoryScene',panel)
  picture.width=800;picture.height=440
  const ctx=picture.getContext('2d')
  const stamps=node('p','foilCount',panel)
  const hint=node('p','pieceHint',panel)
  const bonus=node('section','miniWrap',panel)
  const back=node('button','closeMemory',panel)
  back.textContent=tr('Đóng tranh')
  back.onclick=()=>panel.close()
  const label=i=>tr('Tranh ký ức')+' · '+count(i)+'/10'
  const beat=()=>{
    if(!motionPref.matches)picture.animate([{transform:'scale(.98)'},{transform:'scale(1.02) rotate(-1deg)'},{transform:'none'}],{duration:490})
  }
  function play(i){
    bonus.replaceChildren()
    hint.textContent=tr('Bóp bóng lớn rồi vuốt bóng nhỏ')
    const big=node('button','jumboPop',bonus)
    big.textContent='POP!'
    big.onclick=()=>{
      sound.play('filmSnap',0,1,0,1,1)
      sound.play('crispFilm')
      beat()
      bonus.replaceChildren()
      let left=10
      for(let j=0;j<10;j++){
        const b=node('button','',bonus)
        b.setAttribute('aria-label','Pop '+(j+1))
        b.onclick=()=>{
          if(b.disabled)return
          b.disabled=true
          sound.play('filmSnap',j,.55,j/5-1,1,1)
          if(!--left){
            beat()
            sound.play('listen',i*7)
            bonus.replaceChildren()
            const again=node('button','replayPop',bonus)
            again.textContent=tr('Chạm để chơi lại')
            again.onclick=()=>play(i)
            hint.textContent='★ ★ ★'
          }
        }
      }
    }
  }
  bonus.onpointerdown=e=>{
    if(e.target.id==='jumboPop'||e.target.id==='replayPop')return
    bonus.setPointerCapture(e.pointerId)
    if(e.target.tagName==='BUTTON')e.target.click()
  }
  bonus.onpointermove=e=>{
    if(!bonus.hasPointerCapture(e.pointerId))return
    const b=document.elementFromPoint(e.clientX,e.clientY)
    if(b?.parentElement===bonus && !b.id)b.click()
  }
  function open(i){
    sound.unlock()
    heading.textContent=tr(titles[i])+' · '+count(i)+'/10'
    panel.showModal()
    bonus.replaceChildren()
    drawScene(i)
    const mask=game.album.foils[i]
    stamps.textContent=tr('Tem hiếm')+'   '+[0,1,2,3].map((n)=>mask&(1<<n)?['☀','☁','♫','☁'][n]:'◇').join('  ')
    hint.textContent=tr('Mở màn còn thiếu để ghép tranh')
    if(count(i)===10){
      sound.play('listen',i*7)
      beat();play(i)
    }
  }
  strip.hidden=true
  let waiting=false
  function prepare(reward){
    strip.hidden=true
    options.replaceChildren()
    options.hidden=!game.collectible
    progress.hidden=!reward
    if(reward){
      const i=Math.floor((reward.level-1)/10)
      progress.textContent=(count(i)===10?'★ ':'▧ ')+label(i)
      progress.onclick=()=>open(i)
    }
    if(game.collectible){
      const pair=[game.level%10===3?'snap':'echo','cloud']
      if(!pair.includes(game.film))game.film=pair[0]
      const select=film=>{
        game.film=film
        for(const b of options.children)b.setAttribute('aria-pressed',String(b.dataset.film===film))
      }
      for(const [index,film] of pair.entries()){
        const b=node('button','',options)
        b.dataset.film=film
        const mark=film==='snap'?'☀':film==='echo'?'♫':'☁'
        const earned=game.album.foils[game.book]&(1<<(index+(game.level%10===8?2:0)))
        b.textContent=mark+' '+tr(film==='snap'?'Căng giòn':film==='echo'?'Nổ đôi':'Mềm êm')+(earned?' ✓':'')
        b.onclick=()=>{select(film);queueFrame();sound.unlock();sound.play('filmSnap',0,.7,0,1,1);sound.play('filmAccent',film)}
      }
      select(game.film)
    }
    waiting=!!reward || game.collectible
  }
  return {prepare,land(){
    if(!waiting)return
    strip.hidden=false
    if(!options.hidden){
      sound.play('carton',.45)
      if(!motionPref.matches)options.animate(['rotate(-2deg)','rotate(2deg)','rotate(-1deg)','none'].map(transform=>({transform})),{duration:380})
    }
  },hide(){if(waiting){strip.hidden=true;waiting=false}},page(i){
    key.textContent='▧ '+label(i)
    key.onclick=()=>open(i)
  }}

  function drawScene(i){
    const g=ctx
    const box=(x,y,w,h,color,r=0)=>{
      g.fillStyle=color;g.beginPath();g.roundRect(x,y,w,h,r);g.fill()
    }
    const circle=(x,y,r,c)=>box(x-r,y-r,r*2,r*2,c,r)
    const sky=g.createLinearGradient(0,0,0,330)
    sky.addColorStop(0,['#45bccc','#f99757','#bd75bc','#499aab','#24275d'][i])
    sky.addColorStop(1,['#fff7bf','#ffe6a6','#ffe7cf','#addfda','#7b6da7'][i])
    box(0,0,800,440,sky)
    const cream='#fff1bf',red='#c74438',brown='#7c3921',mint='#269787'
    if(i===0){
      circle(610,85,55,'#ffe995')
      for(let x=0;x<900;x+=93)circle(x,290,79,x%2?mint:'#5bab74')
      box(73,154,231,171,cream);box(165,205,65,115,brown,6)
      g.beginPath();g.moveTo(40,167);g.lineTo(187,58);g.lineTo(335,167);g.fillStyle=red;g.fill()
    }else if(i===1){
      box(80,88,640,220,brown,10)
      for(let y of [162,263])box(80,y,640,17,'#ffc562')
      for(let x=0;x<10;x++)box(x*80,-24,80,111,x%2?red:cream,31)
    }else if(i===2){
      for(let x=40;x<800;x+=90){
        const y=50+60*Math.sin(x/250)
        box(x,y,3,265,cream)
        circle(x,y,39,[red,mint,'#ffce56'][(x-40)/90%3])
        circle(x-12,y-14,9,cream)
      }
    }else if(i===3){
      for(let x=0;x<800;x+=100){
        box(x,35+x%81,72,265,brown,6)
        for(let y=124;y<262;y+=51)box(x+12,y,42,27,cream,4)
      }
    }else{
      circle(626,94,61,cream);circle(650,70,52,'#423b76')
      for(let j=0;j<27;j++)circle((j*187)%800,(j*47)%235,3+j%3,cream)
      box(108,158,11,158,brown);box(52,114,122,77,'#ffbc61',20)
    }
    box(0,295,800,145,['#8fc55b','#e7a757','#fcbe8b','#cf825a','#68649b'][i])
    if(i===3){
      for(let x=0;x<=800;x+=100)box(x,295,3,145,cream)
      box(0,372,800,3,cream)
    }
    const sprites=chapterArt(art,i)
    for(const [x,y,d,k] of [[115,230,148,1],[537,235,143,2],[266,120,270,0]]){
      box(x+10,y+d-28,d-20,27,'#35173140',14)
      g.drawImage(sprites[k],x,y,d,d)
    }
    for(let j=0;j<10;j++){
      if(game.album.pieces[i]&(1<<j))continue
      const x=j%5*160,y=Math.floor(j/5)*220
      box(x,y,160,220,'#995123')
      box(x+2,y+2,156,216,j%2?'#eece91':'#f8dcaa',11)
      g.fillStyle='#85441d';g.font='bold 43px sans-serif';g.textAlign='center'
      g.fillText(i*10+j+1,x+80,y+124)
    }
  }
}

const styles=`
#wrapChoice{position:absolute;top:calc(50% - 50cqw);width:100%;z-index:9;text-align:center;pointer-events:none}
#wrapChoice button,#packages #memoryKey,#memoryAlbum button{position:relative;pointer-events:auto;color:#fffceb;background:linear-gradient(#167d87,#10475b);border:2px solid #ffd681;border-radius:8cqw;box-shadow:0 2px 0 #713812;min-height:clamp(36px,10cqw,60px);width:auto;height:auto;font-size:clamp(13px,3.8cqw,23px);padding:0 3cqw;margin:auto;white-space:nowrap}
#wrapChoice #pieceProgress{background:#80401c}
#packages #memoryKey{display:block;margin:1.4cqw auto}
#packages.modeChoice #memoryKey,#wrapChoice[hidden],#wrapOptions[hidden],#stage:not(.between) #wrapChoice{display:none}
#wrapOptions{display:flex;justify-content:center;gap:2cqw;margin-top:2cqw}
#wrapOptions button{margin:0;min-width:34cqw}
#wrapOptions button[aria-pressed=true]{background:linear-gradient(#ffe783,#ffa226);color:#572509;text-shadow:none;outline:2px dashed #88410e;outline-offset:-5px}
#memoryAlbum{margin:auto;padding:4cqw;width:92cqw;max-height:90dvh;overflow:auto;border:3px solid #88431d;border-radius:6cqw;background:#fff0c5;color:#6c331a;text-align:center;box-shadow:inset 0 0 0 4px #ffc864;touch-action:pan-y}
#memoryAlbum::backdrop{background:#082531ba}
#memoryAlbum h2{margin:0 0 2cqw;font-size:5.1cqw}
#memoryAlbum p{font-weight:bold;margin:2cqw 0;font-size:clamp(14px,3.9cqw,24px)}
#memoryAlbum #memoryScene{display:block;position:static;width:100%;height:auto;aspect-ratio:800/440;border-radius:3cqw;border:2px solid #964423;transform-origin:center;pointer-events:none}
#miniWrap{display:grid;grid-template-columns:repeat(5,1fr);touch-action:none;gap:1cqw;margin:2cqw auto}
#miniWrap button:not(#replayPop){background:radial-gradient(ellipse at 25% 25%,white 0 6%,transparent 10%),radial-gradient(circle at 55% 30%,#b8ffdc 20%,#67e0cf 55%,#278388 80%);border:2px solid #225861;box-shadow:inset 0 0 0 3px #ccffef,0 2px 0 #5a3919;width:14cqw;height:14cqw;border-radius:50%;padding:0}
#miniWrap button:disabled{opacity:.4;transform:scale(.78,.62);box-shadow:inset 0 5px 5px #285254}
#miniWrap #jumboPop,#miniWrap #replayPop{grid-column:1/-1}
#memoryAlbum #miniWrap #jumboPop{width:28cqw;height:28cqw;font-size:6cqw;color:#134659;text-shadow:0 1px white}
`
