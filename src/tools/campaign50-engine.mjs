import {readFileSync} from 'node:fs'
const root=new URL('../public/',import.meta.url)
export function source50(name){
  let s=readFileSync(new URL(name,root),'utf8').replaceAll('\r','')
  function edit(a,b){
    if(!s.includes(a))throw Error('Missing '+a)
    s=s.replace(a,()=>b)
  }
  if(name==='cascade.js'){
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
  return s
}

