// Site-specific presentation for the 50-parcel campaign.
export function playthings50(name,edit){
  if(name==='cascade.js'){
    edit('export function dailyIndex(day){',`export function nextMail(day){
  const date=new Date(Date.parse(day)+86400000).toISOString().slice(0,10)
  return {date,toy:(dailyIndex(date)%7+4)%7}
}
export function dailyIndex(day){`)
    edit('this.aftershock=null','this.crisp=null;this.aftershock=null')
    edit('if(this.story)this.poppedTotal++',`if(this.story)this.poppedTotal++
    // Cosmetic cadence only. A simulated wave never spends a real press.
    if(press && !this.tutorialBoard && !this.pending.size){
      this.untilCrisp=(this.untilCrisp??9)-1
      if(this.untilCrisp<=0){
        this.untilCrisp=13+(i*7+this.moves)%9
        this.crisp={t,i}
        this.sound('crispFilm')
      }
    }`)
  }
  if(name==='audio.js')edit("case 'frameSlide':",`case 'crispFilm':
        this.sample(this.buffers[5],.18,1.55,0,.012)
        this.sample(this.buffers[0],.26,.77,0,.042)
        break
      case 'frameSlide':`)
  if(name==='render.js')edit('      for(const r of game.rings){',`      if(!reduced && game.crisp && t>=game.crisp.t && t-game.crisp.t<400)scope(()=>{
        const u=(t-game.crisp.t)/400,c=cells[game.crisp.i]
        g.translate(c.x,c.y)
        g.lineCap='round'
        for(let j=0;j<10;j++){
          g.rotate(Math.PI/5)
          const r=38+(j%2?85:132)*(1-(1-u)**3)
          g.globalAlpha=(1-u)**1.6
          g.strokeStyle=j%2?'#c5ffff':'#fffcec'
          g.lineWidth=7-5*u
          g.beginPath();g.moveTo(r,0);g.lineTo(r+24*(1-u),0);g.stroke()
        }
      })
      for(const r of game.rings){`)
  if(name==='main.js'){
    edit('  function taskWin(){',`  const mailPreview=(${installPreview.toString()})({el,tr,art,sound,motionPref,chooseTask})
  function taskWin(){`)
    edit("    const seal=el('winSeal')", "    mailPreview(c.day)\n    const seal=el('winSeal')")
    edit("    for(let i=0;i<5;i++){\n      const n=game.collections",`    const shelf=document.createElement('section')
    shelf.className='roomShelf'
    shelf.append(room)
    const play=(${roomPlayer.toString()})({shelf,sound,motionPref,art,tr})
    for(let i=0;i<5;i++){
      const n=game.collections`)
    edit('if(n===7)c.drawImage(chapterArt(art,i)[0],x-49,85,98,98)','if(n===7)play(i)')
    edit('panel.append(room,description)',"panel.append(shelf,description)")
  }
  if(name==='language.js')edit('const translations = {',`const translations = {
    'Nghe thử kiện ngày mai':['Listen to tomorrow’s parcel','试听明日包裹'],
    'Mở kiện hôm nay':['Open today’s parcel','打开今日包裹'],`)
  if(name==='game.css')return styles
}

function installPreview({el,tr,art,sound,motionPref,chooseTask}){
  const b=document.createElement('button')
  b.id='listenMail'
  b.innerHTML='<i><canvas width="96" height="96"></canvas></i><span></span>'
  el('winText').after(b)
  const box=b.firstChild,ctx=box.firstChild.getContext('2d')
  let busy=0,midnight
  return day=>{
    clearTimeout(midnight)
    b.hidden=!day
    if(!day)return
    const {date,toy}=nextMail(day)
    const ready=()=>parcelDay()>=date
    const label=()=>b.lastChild.textContent=tr(ready()?'Mở kiện hôm nay':'Nghe thử kiện ngày mai')
    label()
    if(!ready())midnight=setTimeout(label,Math.max(1,Date.parse(date)-7*3600000-Date.now()+30))
    ctx.clearRect(0,0,96,96)
    ctx.save()
    ctx.drawImage(art[toy],5,18,86,86)
    ctx.globalCompositeOperation='source-in'
    ctx.fillStyle='#723b23';ctx.fillRect(0,0,96,96)
    ctx.restore()
    b.onclick=()=>{
      if(ready()){const today=parcelDay();chooseTask(dailyIndex(today),today);return}
      if(performance.now()<busy)return
      busy=performance.now()+750
      sound.unlock()
      sound.play('toyNear',toy)
      label()
      if(!motionPref.matches)box.animate([0,-10,9,-5,3,0].map(a=>({transform:'rotate('+a+'deg)'})),{duration:480})
    }
  }
}

function roomPlayer({shelf,sound,motionPref,art,tr}){
  const poses=[
    ['scale(1.18,.73)','translateY(-18%) rotate(-14deg)','rotate(13deg)','rotate(-9deg)'],
    ['scale(.86,1.15)','scale(1.2,.7)','translateY(-22%)'],
    ['scale(1.1,.8)','scale(.95,1.12)','scale(1.1,.85)'],
    ['translateX(-18%)','translateX(42%) rotate(-7deg)','translateX(22%)'],
    ['rotate(-14deg)','rotate(14deg)','rotate(-8deg)']
  ]
  return i=>{
    const b=document.createElement('button')
    b.className='roomFriend'
    b.style.left=(1+i*20)+'%'
    b.setAttribute('aria-label',tr(toySets[i][1]))
    const icon=document.createElement('canvas')
    icon.width=icon.height=160
    icon.getContext('2d').drawImage(chapterArt(art,i)[0],0,0,160,160)
    b.append(icon);shelf.append(b)
    let last=-Infinity
    b.onclick=()=>{
      if(performance.now()-last<550)return
      last=performance.now()
      sound.unlock();sound.play('listen',i*7)
      if(motionPref.matches)return
      icon.animate(['none',...poses[i],'none'].map(transform=>({transform})),{duration:550})
      if(i===2)for(const other of shelf.querySelectorAll('button canvas')){
        if(other!==icon)other.animate([{translate:'0 0'},{translate:'0 -25%'},{translate:'0 0'}],{duration:265,iterations:2})
      }
    }
  }
}

const styles=`
#challengeWon article{max-height:94%;overflow:auto;touch-action:pan-y}
#challengeWon #listenMail:not([hidden]){display:flex;align-items:center;justify-content:center;gap:2cqw;background:linear-gradient(#fff3bd,#ffbd50);color:#5b2b13;text-shadow:none;border:.6cqw solid #944516;width:100%;max-width:72cqw;box-sizing:border-box;margin-inline:auto;height:auto;min-height:14cqw;border-radius:4cqw;font-size:3.9cqw}
#listenMail i{display:block;position:relative;width:11cqw;height:10cqw;background:#e39b54;border:.55cqw solid #834323;border-radius:1cqw;box-shadow:inset 0 1.5cqw #fbc77c;overflow:hidden}
#listenMail canvas{width:100%;height:100%}
#listenMail i:after{content:'';position:absolute;inset:0 42%;background:#ffdb91b3}
#toyDiary .roomShelf{position:relative;line-height:0}
#toyDiary .roomShelf .roomFriend{position:absolute;top:33%;width:18%;height:50%;border:none;padding:0;margin:0;min-height:0;background:none;box-shadow:none;touch-action:manipulation}
#toyDiary .roomFriend:before{display:none}
#toyDiary .roomFriend canvas{width:100%;height:auto;transform-origin:50% 85%}
`

