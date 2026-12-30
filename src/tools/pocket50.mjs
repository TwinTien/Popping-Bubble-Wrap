// Injected into the campaign build only. Keep the bonus independent of the board clock.
function installPocket({sound,tr,motionPref}){
  const d=document.createElement('dialog')
  d.id='pocket50'
  d.setAttribute('aria-labelledby','pixelTitle')
  d.innerHTML='<article><header><i></i><strong id="pixelTitle">Bóc Bóc!</strong> <b>PIXEL</b></header><main><output></output><div id="pGrid"></div></main><footer><span>✚</span><button id="pNext"></button><i>● ●</i></footer></article>'
  document.body.append(d)
  const grid=d.querySelector('#pGrid'),label=d.querySelector('output'),next=d.querySelector('button')
  let done,boot,reset,ready=false,total=0
  const buttons=[],heat=new Uint8Array(16)
  function beep(start,end,delay=0){
    if(sound.ctx&&!sound.muted)sound.chime(start,.18,.125,delay,end)
  }
  function paint(i){
    const b=buttons[i],c=b.firstChild.getContext('2d'),v=heat[i]
    c.clearRect(0,0,16,16)
    function row(x,y,w,h,color){c.fillStyle=color;c.fillRect(x,y,w,h)}
    if(v===3){
      row(4,6,8,5,'#67a880')
      row(5,7,6,3,'#9aca8d')
      row(3,10,3,1,'#478870');row(10,6,3,1,'#478870')
      return
    }
    const pad=v===0?2:v===1?1:0
    for(let y=pad;y<16-pad;y++){
      const off=[4,2,1,1][Math.min(y-pad,15-pad-y)]??0
      const x=pad+off
      row(x,y,16-2*x,1,'#163d43')
      if(y>pad&&y<15-pad)row(x+1,y,14-2*x,1,y>10-pad?'#359983':v===2?'#ffcf51':v?'#73edba':'#56ceaa')
    }
    row(pad+2,pad+3,2,2,'#ffffcf');row(pad+3,pad+2,3,1,'#ffffcf')
    row(10-pad,12-pad,3,1,'#abffcd')
  }
  function refill(){
    heat.fill(0)
    buttons.forEach((b,i)=>{b.disabled=false;paint(i)})
    label.textContent=tr('Bóp thử nhé!')+'  ·  '+total
    ready=true
  }
  function pop(i){
    if(!ready||heat[i]===3)return
    sound.unlock()
    const queue=[i]
    for(const id of queue){
      if(heat[id]===3)continue
      heat[id]=3
      buttons[id].disabled=true
      paint(id)
      total++
      for(const n of [id-4,id+4,id-1,id+1]){
        if(n<0||n>=16||heat[n]===3||Math.abs(n%4-id%4)>1)continue
        if(heat[n]===2)queue.push(n)
        else {heat[n]++;paint(n)}
      }
    }
    beep(990,145)
    if(queue.length>1)beep(1500,370,.065)
    label.textContent='POP × '+total
    if(heat.every(v=>v===3)){
      ready=false
      beep(680,1700,.11)
      reset=setTimeout(refill,550)
    }
  }
  for(let i=0;i<16;i++){
    const b=document.createElement('button'),c=document.createElement('canvas')
    c.width=c.height=16
    b.setAttribute('aria-label','Pop '+(i+1))
    b.append(c)
    b.onclick=()=>pop(i)
    buttons.push(b);grid.append(b)
  }
  function close(){
    if(!d.open)return
    clearTimeout(boot);clearTimeout(reset)
    ready=false
    d.close()
    done?.()
  }
  next.onclick=close
  d.oncancel=e=>{e.preventDefault();close()}
  // Disabled popped buttons can move keyboard focus back to the document.
  document.addEventListener('keydown',e=>{
    if(!d.open)return
    if(e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();close()}
    else if(!d.contains(e.target)&&e.key!=='Tab')e.stopImmediatePropagation()
  },true)
  d.onkeydown=e=>e.stopPropagation()
  function open(callback){
    if(d.open)return
    done=callback
    total=0
    next.textContent=tr(done?'Tiếp tục':'Quay lại')
    label.textContent='• • •'
    grid.style.visibility='hidden'
    d.showModal()
    sound.ctx?.resume().catch(()=>{})
    if(!motionPref.matches)d.firstChild.animate([{transform:'translateY(-55%) rotate(-9deg) scale(.38)'},{transform:'translateY(3%) rotate(2deg)',offset:.77},{transform:'none'}],{duration:540,easing:'ease-out'})
    boot=setTimeout(()=>{
      if(!d.open)return
      grid.style.visibility=''
      refill()
      beep(290,1250);beep(1540,1120,.11)
    },motionPref.matches?0:520)
  }
  function shelf(list){
    const b=document.createElement('button')
    b.id='pToy';b.style.order=7
    b.innerHTML='<span><i>•••<br>•••</i>✚  ••</span> Bóc Bóc!'
    b.onclick=()=>{sound.unlock();open()}
    list.append(b)
  }
  return {open,shelf}
}
export const pocketSource='const pocket=('+installPocket.toString()+')({sound,tr,motionPref})'
export const pocketCSS=`
#pocket50{margin:auto;padding:0;background:none;border:none;overflow:visible;max-width:none;max-height:none;width:min(83vw,66dvh,374px);container-type:inline-size;color:#341e39}
#pocket50::backdrop{background:#100f2ba8}
#pocket50 article,#toys #pToy span{background:linear-gradient(115deg,#ffec8b,#ffbc38 61%,#ff9136);border:1.3cqw solid #542b2a;border-radius:10cqw 10cqw 23cqw 10cqw;box-shadow:inset 0 1.3cqw #fff7af,inset 0 -2cqw #ed8025,0 2cqw #9e4424,0 6cqw 6cqw #120d3255}
#pocket50 article{padding:6cqw 6cqw 8cqw;width:100%;box-sizing:border-box}
#pocket50 header,#pocket50 footer{display:flex;align-items:center;justify-content:space-between}
#pocket50 header{font-size:8cqw;padding:0 2cqw 3cqw}
#pocket50 header i{width:3cqw;height:3cqw;background:#e54939;box-shadow:0 0 0 .7cqw #732e28;border-radius:50%}
#pocket50 b{font:bold 4cqw monospace;letter-spacing:.5cqw}
#pocket50 main{background:#b9e6a7;border:4cqw solid #283450;box-shadow:inset 0 1cqw 2cqw #214c40a1,0 .8cqw #fff4a2;border-radius:6cqw;padding:2.2cqw;color:#183946;text-align:center}
#pocket50 output{font:bold 5cqw/1.6 monospace}
#pGrid{display:grid;grid-template-columns:repeat(4,1fr)}
#pGrid button{display:block;padding:0;margin:0;width:100%;height:auto;aspect-ratio:1;background:none;border:none;box-shadow:none;opacity:1;touch-action:manipulation}
#pGrid canvas{width:100%;height:100%;display:block;image-rendering:pixelated}
#pGrid button:active{transform:scale(.86)}
#pocket50 footer{margin:4cqw 1cqw 0;font-size:12cqw;line-height:1;color:#293451;text-shadow:0 1cqw #9a552e}
#pocket50 footer i{font: bold 7cqw sans-serif;color:#ce3751;transform:rotate(-23deg)}
#pNext{margin:0;background:#263750;color:#fff8da;font-size:5cqw;padding:2cqw 4cqw;min-height:44px;width:auto;height:auto;border:.7cqw solid #182137;border-radius:9cqw;box-shadow:0 1cqw #15203a}
#toys:has(#pToy):after{display:none}
#toys #pToy{grid-column:3;align-items:center;gap:2cqw}
#toys #pToy span{display:block;width:15cqw;color:#312345;font:bold 3cqw/1.3 monospace;white-space:pre;text-shadow:none;margin-top:1cqw;border-width:.7cqw;border-radius:2cqw 2cqw 4cqw 2cqw;box-shadow:inset 0 .7cqw #ffef97,0 1cqw #a74c25}
#pToy i{display:block;margin:1.4cqw 1cqw .4cqw;background:#aceba9;letter-spacing:.5cqw;border:1cqw solid #25384b;font-style:normal}
#toys.arranging #pToy{visibility:hidden}
`
