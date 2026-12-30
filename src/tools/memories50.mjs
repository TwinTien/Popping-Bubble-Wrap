import {pocketSource,pocketCSS} from './pocket50.mjs'
// Keep the campaign's original boards and prize masks. Only presentation and relay cadence change.
export function memories50(name,edit){
  if(name==='cascade.js'){
    edit("this.awake=data?.rules===5 && data.awake===true","this.awake=data?.rules===5 && data.awake===true\n        if(this.awake)this.save()")
    edit('t+this.cfg.directional.waveMs','t+Math.max(58,this.cfg.directional.waveMs-5*Math.max(0,wave.hits-2))')
    edit('    this.claimAt=t\n    this.clutch=',`    this.claimAt=t
    if(this.story)this.sound('lastPocket',this.bestChain)
    this.clutch=`)
  }
  if(name==='audio.js'){
    edit("      case 'waveEnd':",`      case 'lastPocket':
        this.sample(this.buffers[5],.24,.84,0,.08)
        this.sample(this.buffers[0],.22,.74,0,.145)
        break
      case 'waveEnd':`)
    edit("    else if (event === 'waveEnd')",`    else if(event==='lastPocket' && cell<5)vibrate([10,36,12])
    else if (event === 'waveEnd')`)
  }
  if(name==='render.js'){
    edit('  if(game.clutch && t>=game.revealAt){',`  if(game.story && Number.isFinite(game.claimAt)){
    const p=clamp((t-game.claimAt)/310)
    const lift=sin(p*Math.PI)**2
    m.left+=.65*lift
    m.right+=.65*lift
    m.top+=.48*lift
    m.y-=11*lift
  }
  if(game.clutch && t>=game.revealAt){`)
    edit('    if(game.cols){\n    // A taut pocket'.trimStart(),`if(game.cols){
    // During a hold, pull the soft film towards the contact. Leave other fingers alone.
    const load=game.preview(t)
    if(game.story && load?.id!=null && !load.flat && !game.isFlat(load.cell)){
      const pressure=game.pressure(load,t)
      const origin=cells[load.cell]
      for(const i of game.neighbors(load.cell)){
        const m=offsets.get(i)
        if(!m||game.isFlat(i)||game.presses.has(i))continue
        const reach=reduced?0:pressure*pressure*7
        m.x+=(origin.col-cells[i].col)*reach
        m.y+=(origin.row-cells[i].row)*reach
      }
    }
    // A taut pocket`)
  }
  if(name==='language.js')edit('const translations = {',`const translations = {
    'Bóp thử nhé!':['Try popping!','试着捏捏！'],
    'Một thời để nhớ':['A childhood to remember','童年的回忆'],
    'Bạn đã mở kiện cuối cùng!':['You opened the final parcel!','最后一个包裹打开了！'],
    'đồ chơi':['toys','玩具'],
    'Chạm để nghe lại':['Tap to listen','点按听声音'],
    'Trọn bộ!':['Set complete!','整套收齐！'],`)
  if(name==='main.js'){
    edit("    el('chest').onclick = () => {",`    ${pocketSource}
    function memoryTile(sprite,locked=false){
      const tile=document.createElement('canvas')
      tile.width=tile.height=160
      const ctx=tile.getContext('2d')
      ctx.drawImage(sprite,8,8,144,144)
      if(locked){
        ctx.globalCompositeOperation='source-in'
        ctx.fillStyle='#101832'
        ctx.fillRect(0,0,160,160)
      }
      return tile
    }
    const gallery=document.createElement('section')
    gallery.id='memories50'
    gallery.hidden=true
    gallery.setAttribute('role','dialog')
    gallery.setAttribute('aria-modal','true')
    gallery.addEventListener('keydown',e=>{
      if(e.key!=='Tab')return
      const first=wall.querySelector('button:enabled')||proceed
      if(e.shiftKey && e.target===first){e.preventDefault();proceed.focus()}
      else if(!e.shiftKey && e.target===proceed){e.preventDefault();first.focus()}
    })
    gallery.setAttribute('aria-labelledby','memoryHeading')
    gallery.innerHTML='<article><h1 id="memoryHeading"></h1><p></p><div id="memoryWall"></div><p aria-live="polite"></p><button></button></article>'
    el('packages').after(gallery)
    const wall=gallery.querySelector('#memoryWall'), proceed=gallery.querySelector('button')
    stitch(proceed,330,44)
    const finishWall=()=>{
      if(gallery.hidden)return
      gallery.hidden=true
      wall.replaceChildren()
      openPackages(true)
    }
    proceed.onclick=finishWall
    document.addEventListener('keydown',e=>{
      if(gallery.hidden)return
      if(e.key==='Escape'){e.stopImmediatePropagation();finishWall()}
    },true)
    showFinale=()=>{
      pause()
      el('overlay').hidden=true
      pocket.open(openWall)
    }
    function openWall(){
      pause()
      el('overlay').hidden=true
      gallery.hidden=false
      gallery.querySelector('h1').textContent=tr('Một thời để nhớ')
      gallery.querySelector('p').textContent=tr('Bạn đã mở kiện cuối cùng!')
      const summary=gallery.querySelector('p:last-of-type')
      wall.replaceChildren()
      let unlocked=0
      for(const [book,set] of toySets.entries()){
        const sprites=chapterArt(art,book)
        for(const [i,key] of set.slice(1).entries()){
          const locked=!game.collections[book].has(i)
          const button=document.createElement('button')
          button.disabled=locked
          if(!locked)unlocked++
          button.setAttribute('aria-label',tr(locked?'Chưa mở':key))
          button.style.setProperty('--delay',(book*245+i*35)+'ms')
          const tile=memoryTile(sprites[i],locked)
          button.append(tile)
          button.onclick=()=>{
            sound.unlock()
            sound.play('listen',book*7+i)
            summary.textContent=tr(key)
            if(!motionPref.matches)tile.animate([{transform:'scale(1)'},{transform:'translateY(-14%) rotate(-10deg) scale(1.2)'},{transform:'scale(1)'}],{duration:420})
          }
          wall.append(button)
        }
      }
      summary.textContent=unlocked+'/35 '+tr('đồ chơi')+' · '+tr('Chạm để nghe lại')
      proceed.textContent=tr('Tiếp tục')
      proceed.focus({preventScroll:true})
    }
    el('chest').onclick = () => {`)
    edit('  let openPackages','  let openPackages,showFinale')
    edit('          openPackages(true)\n          return','          showFinale()\n          return')
    edit("        el('shelf').classList.toggle('full',complete)",`        el('shelf').classList.toggle('full',complete)
        if(page===4 && game.awake)pocket.shelf(list)
        el('shelf').dataset.room=String(page)
        el('shelf').querySelector('h1').textContent=complete?'★ '+tr('Trọn bộ!')+' ★':tr('Góc tuổi thơ')`)
    edit("            button.textContent='?'",`            button.append(memoryTile(sprites[i],true))
            const tag=document.createElement('span')
            tag.textContent='?'
            button.append(tag)`)
  }
}
export const roomCSS=pocketCSS+`
#shelf{--room:#276076;--wall:#173c54}
#shelf[data-room="1"]{--room:#26897e;--wall:#124950}
#shelf[data-room="2"]{--room:#973d61;--wall:#4c2549}
#shelf[data-room="3"]{--room:#436383;--wall:#202e52}
#shelf[data-room="4"]{--room:#61448a;--wall:#312556}
#shelf article{
 background:radial-gradient(ellipse at 50% 0%,#fff1a528,transparent 55%),repeating-linear-gradient(90deg,#ffffff06 0 3cqw,transparent 3cqw 6cqw),linear-gradient(var(--room),var(--wall))
}
#shelf.full article{box-shadow:inset 0 0 0 1cqw #ffcf68,0 2cqw #562715,0 0 6cqw #ffc25491}
#shelf.full #toys{background-color:#ffd44d12}
#shelf.full #toys:before,#shelf.full #toys:after{filter:drop-shadow(0 0 2cqw gold)}
#shelf.full #setName:after{content:'  ✦';color:#ffda64}
#shelf #toys button:disabled{position:relative;justify-content:flex-start;opacity:1}
#shelf #toys button:disabled canvas{opacity:.53;filter:drop-shadow(0 .45cqw 0 #ffefbe80)}
#shelf #toys button:disabled span{position:absolute;top:5.1cqw;font-size:6.4cqw;color:#ffdf9b;text-shadow:0 .6cqw #543527}
#memories50{position:fixed;inset:0;z-index:18;display:grid;place-items:center;background:radial-gradient(ellipse,#207980ed,#111936f7);text-align:center}
#memories50 article{width:94cqw;max-height:95dvh;overflow:auto;touch-action:pan-y;padding:5cqw 3cqw;border:1cqw solid #794526;border-radius:7cqw;box-shadow:inset 0 0 0 .9cqw #ffcc73,0 1.7cqw #4a291e;background:radial-gradient(ellipse at 50% 0,#387f87,#223658 72%);color:#fff4d6}
#memories50 h1{color:#ffdb76;text-shadow:0 .8cqw #6b3315;font-size:7.3cqw;margin:0}
#memories50 p{font-size:3.65cqw;margin:2cqw auto 3cqw}
#memoryWall{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:1cqw 0;padding:0 1cqw;background:repeating-linear-gradient(transparent 0 12.4cqw,#ffd699 12.4cqw 13cqw,#ac5a2a 13cqw 13.7cqw,#452219 13.7cqw 14cqw,#151f39 14cqw 15cqw);border-radius:1cqw}
#memoryWall button{position:static;display:grid;place-items:center;width:100%;height:14cqw;padding:0;margin:0;min-width:0;min-height:0;background:none;box-shadow:none;border:0;touch-action:manipulation}
#memoryWall canvas{width:100%;filter:drop-shadow(0 .7cqw .4cqw #102637)}
#memoryWall button:disabled{opacity:.45}
#memories50 article>button{margin:0 auto;width:44cqw;height:12cqw;font-size:4.6cqw;border-radius:5cqw;background:var(--thread) center/100% 100% no-repeat,linear-gradient(#ffcd5c,#d86519)}
@media(prefers-reduced-motion:no-preference){
 #memoryWall button{animation:unpackMemory .42s var(--delay) backwards}
 @keyframes unpackMemory{0%{opacity:0;transform:translateY(-55%) scale(.3)}70%{opacity:1;transform:translateY(4%) scale(1.09)}}
}
`
