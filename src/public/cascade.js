import {boards50,campaignChains} from './campaign50.js'
import {clearMode,clearBoards,clearChains,clearRules} from './clear-five.js'
import { Game } from './game.js'

export const toyNames = ['Vịt cao su','Trống bỏi','Ếch lên cót','Lật đật','Thú ảo','Còi chim đất','Máy xếp hình']
export const toySets=[
  ['Ký ức',...toyNames],
  ["Thú cao su","Gà cao su","Heo hồng","Cún đốm","Mèo con","Cá heo","Khủng long","Thỏ trắng"],
  ["Tiệc sinh nhật","Trống tiệc","Hàm răng cót","Kèn tiệc","Chú hề lò xo","Chuông tay","Chũm chọe","Búa chíp"],
  ["Xe và tàu","Xe cứu hỏa","Tàu hỏa","Xe cảnh sát","Ô tô cót","Máy bay","Tàu thủy","Trực thăng"],
  ["Đồ điện tử","Điện thoại","Máy ảnh","Rô-bốt","Mi-crô","Đàn phím","Máy nghe đĩa","Con quay đèn"]
]
export const materials = ['Bạc','Ngọc','Mật ong','Pha lê','Ánh trăng','Biển xanh','Ngọc lục bảo','Bọt sóng']
// The film, pointer projection and reward effects share this 1530 × 2720 frame.
export const parcelScale = 1.37
export const filmArea = {
  x:765-425*parcelScale, y:1360-474*parcelScale,
  w:850*parcelScale, h:948*parcelScale
}
const neighborLists = new WeakMap()
export const parcels=[
  [0],[1],[2],[3,0],[4,1],[5,6],[2,0,1]
]
// The three guided lessons have custom layouts. Every other sheet is data-driven.
const lessons=clearMode?[]:[
  {toys:[0],difficulty:0,limit:12,gold:5,silver:8},
  {toys:[1],difficulty:1,limit:11,gold:5,silver:8},
  {toys:[2],difficulty:1,limit:10,gold:7,silver:9}
]
const boards=clearMode?clearBoards:boards50
const storySheets=[...lessons,...boards]
export const storyParcels=storySheets.map(b=>b.toys??b.items.map(item=>item[0]))
export const storyDifficulty=storySheets.map(b=>b.difficulty)
export const parcelLimits=storySheets.map(b=>b.limit)
export const goldLimits=storySheets.map(b=>b.gold)
export const silverLimits=storySheets.map(b=>b.silver)
export function stampRank(level,moves,lesson=null){
  if(!Number.isInteger(level) || !goldLimits[level] || !Number.isInteger(moves) || moves<=0) return 0
  return moves<=(lesson?.gold??goldLimits[level])?3:moves<=(lesson?.silver??silverLimits[level])?2:1
}
const choose = arr => arr[Math.floor(Math.random()*arr.length)]
// Optional chapters reuse the same grid, hit detection and toy art as the story.
export const chapters=[
  ['Tiệm đồ chơi','Bóng vân truyền 2 hơi cả khi nổ lan.',[1,1,1,2,2,2,2],[13,12,11,12,11,10,9],1],
  ['Quà sinh nhật','Nổ tim theo cặp. Món đầu tặng 2 lượt.',[3,3,3,3,4,4,4],[18,17,16,15,16,15,14],5],
  ['Kho bí mật','Hơi đi ngang, dọc. Mũi tên nổ ngang tới ô xẹp.',[3,3,4,4,4,4,4],[22,21,21,20,19,18,17],0],
  ['Giấc mơ tuổi thơ','Hai lớp chung lượt. Bóp trăng để dành 2 hơi cho lớp sau.',[6,6,6,6,6,6,6],[30,29,28,27,26,25,24],4]
]
export function chapterPrizes(chapter,stage){
  const start=[0,1,2,4][chapter],stride=[1,2,2,3][chapter]
  return Array.from({length:[1,2,2,3][chapter]},(_,i)=>(start+stride*stage+(chapter===2?3:1)*i)%7)
}
export const mailRule='Tìm hai món và thu 3 tem. Nổ lan trúng tem được thêm 1 lượt.'
export function parcelDay(now=Date.now()){
  return new Date(now+7*3600000).toISOString().slice(0,10)
}
export function dailyIndex(day){
  return (Math.floor(Date.parse(day)/86400000)*9+5)%28
}
function parcelRandom(key){
  let state=37
  for(const ch of key) state=(Math.imul(state,31)+ch.charCodeAt(0))>>>0
  return ()=>{state=(Math.imul(state,1664525)+1013904223)>>>0;return state/4294967296}
}
export class Cascade extends Game {
  constructor(cfg, sound, storage, reload = false) {
    super(cfg, sound)
    this.storage = storage
    const suffix=clearMode?'.clear5':cfg.directional?.enabled?'.campaign50':''
    this.progressKey='boc-boc.collection.v1'+suffix
    this.bonusKey='pop.extra.v1'+suffix
    this.level = 0
    this.difficulty=0
    this.collections=toySets.map(()=>new Set())
    this.best = {}
    this.starRecords=[]
    this.chainRecord=0
    this.extraMode=''
    this.awake=false
    this.challenge=null
    this.album={sets:toySets.slice(1).map(()=>[]),orders:toySets.slice(1).map(()=>toyNames.map((_,i)=>i)),mailVersion:1,scores:{},days:{},order:toyNames.map((_,i)=>i)}
    try{
      const a=JSON.parse(storage?.getItem(this.bonusKey)||'null')
      if(a){
        if(a.mailVersion!==1 || a.previousDays)this.album.previousDays=a.previousDays||a.days||{}
        for(const k of (a.mailVersion===1?['scores','days']:['scores'])) for(const [id,n] of Object.entries(a[k]||{})){
          if(/^(?:\d{1,2}|\d{4}-\d{2}-\d{2})$/.test(id)&&Number.isInteger(n)&&n>0&&n<=33) this.album[k][id]=n
        }
        this.album.orders.forEach((order,k)=>{
          const saved=a.orders?.[k]
          if(Array.isArray(saved)&&saved.length===7&&order.every(i=>saved.includes(i)))this.album.orders[k]=saved
          const ids=a.sets?.[k]
          if(Array.isArray(ids))this.collections[k+1]=new Set(ids.filter(i=>Number.isInteger(i)&&i>=0&&i<7))
        })
        if(Array.isArray(a.order)&&a.order.length===7&&this.album.order.every(i=>a.order.includes(i))) this.album.order=a.order
      }
    }catch{}

    // Restore chapter prizes from completed parcels on pre-collection saves.
    for(let index=0;index<28;index++)if(this.album.scores[index]){
      const chapter=Math.floor(index/7),stage=index%7
      for(const id of chapterPrizes(chapter,stage))this.collections[chapter+1].add(id)
    }
    this.album.sets=this.collections.slice(1).map(ids=>[...ids])
    try {
      const raw=storage?.getItem(this.progressKey)
      if(reload)storage?.removeItem(this.progressKey)
      const data=JSON.parse(raw || 'null')
      // Reload restarts the run but keeps the modes earned in the campaign.
      if(reload){
        this.awake=data?.rules===5 && data.awake===true
        return
      }
      if(data?.rules===3){
        // The old eight-level route shares collectibles, but only the first score is comparable.
        data.level=0
        data.best={0:data.best?.[0]}
      }else if(data?.rules!==4 && data?.rules!==5) return
      if(Array.isArray(data.starRecords)){
        for(const [i,r] of data.starRecords.slice(0,storyParcels.length).entries()){
          if(r && Number.isInteger(r.moves) && r.moves>0 && r.moves<=parcelLimits[i] && [1,2,3].includes(r.stars))
            this.starRecords[i]=r
        }
      }
      if(Number.isInteger(data.chainRecord) && data.chainRecord>=5)this.chainRecord=data.chainRecord
      const legacy=this.story && data.rules!==5
      this.awake=!legacy && data.awake===true
      for(let i=0;i<(legacy?5:this.route.length);i++){
        const score=data.best?.[i]
        if(Number.isInteger(score) && score>0 && score<=(this.story?Math.max(16,parcelLimits[i]):i===6?27:16)) this.best[i]=score
      }
      if(Number.isInteger(data.level) && this.route[data.level]) this.level=legacy?Math.min(5,data.level):data.level
      if(Array.isArray(data.found)) this.collections[0]=new Set(data.found.filter(i=>Number.isInteger(i)&&toyNames[i]))
    } catch { /* Storage is optional in private browsing. */ }
  }
  get book(){return this.story?Math.floor(this.level/10): this.challenge && !this.challenge.day?this.challenge.chapter+1:0}
  get found(){return this.collections[this.book]}
  set found(ids){this.collections[this.book]=ids}
  get names(){return toySets[this.book].slice(1)}
  save() {
    try { this.storage.setItem(this.progressKey, JSON.stringify({rules:this.cfg.directional?.enabled?5:4,awake:this.awake,level:this.extraMode?this.storyLevel:this.level,found:[...this.collections[0]],best:this.best,starRecords:this.starRecords,chainRecord:this.chainRecord})) }
    catch { /* Keep the collection in memory. */ }
  }
  saveAlbum(){
    this.album.sets=this.collections.slice(1).map(ids=>[...ids])
    try{this.storage?.setItem(this.bonusKey,JSON.stringify(this.album))}catch{}
  }
  startChallenge(index,t,day=''){
    if(!Number.isInteger(index)||index<0||index>=28)return
    if(!this.extraMode)this.storyLevel=this.level
    const chapter=day?4:Math.floor(index/7), stage=index%7
    this.challenge={index,chapter,stage,day,rule:day?mailRule:chapters[chapter][1]}
    this.extraMode=day?'daily':'chapter'
    this.level=day?3:chapters[chapter][2][stage]
    this.sheet(t,true)
  }
  get challengeBest(){
    const c=this.challenge
    return c.day?this.album.days[c.day]:this.album.scores[c.index]
  }
  // The pausable game clock also drives delivery and the next sheet.
  playMode(mode,t,level=this.level){
    if(mode && (!this.awake || !['relax','mystery'].includes(mode))) return
    if(!this.extraMode) this.storyLevel=this.level
    this.challenge=null
    this.extraMode=mode
    if(!mode)this.skippedLessons?.delete(level)
    this.level=mode==='relax'?0:mode==='mystery'?choose([1,2,3,4]):level
    this.sheet(t,true)
  }
  get endless(){ return this.extraMode==='relax' }
  get story(){return !this.extraMode && !!this.cfg.directional?.enabled}
  get route(){return this.story ? storyParcels : parcels}
  get nextLevel(){ return this.moreLayers ? this.level : (this.level+1)%this.route.length }
  get lowerLimit(){return 7}
  get moreLayers(){ return this.layer===1 && (this.story ? !!boards[this.level-lessons.length]?.lower : this.level>=5) }
  get campaignHint(){
    if(clearMode || !this.story || this.level<lessons.length)return ''
    const entry=boards[this.level-lessons.length], b=this.layer===2?entry.lower:entry
    if(entry.lower)return this.layer===1?'Hai lớp dùng chung lượt':'Lớp cuối · Giữ lượt còn lại'
    if(b.pair.length)return 'Bóp một tim, nổ cả đôi'
    if(b.flat.length)return 'Ô xẹp chặn đường hơi'
    if(b.firm.length)return 'Giữ bóng có vân để dồn gấp đôi'
    return ''
  }
  get lastStorySheet(){ return !this.extraMode && this.level===this.route.length-1 && !this.moreLayers }
  advanceIfReady(t,reduced=false) {
    if(this.challenge && !this.moreLayers)return false
    if(!Number.isFinite(this.arrival) || t<this.arrival+(this.endless?220:1100) || this.pending.size) return false
    const alreadyVisible=!!this.underlay
    this.sheet(t,false,true)
    if(!alreadyVisible){
      this.spreadMs=reduced ? 0 : 820
      this.sound('inflate',820)
    }
    this.readyAt=t+this.spreadMs
    if(this.exhausted) this.retryAt=t+this.spreadMs+430
    return true
  }
  // The cue follows input availability and never delays a press.
  readyShine(t) {
    const age=t-this.readyAt, ms=this.cfg.motion.readyShineMs
    if(age<0 || age>=ms || this.exhausted || Number.isFinite(this.claimAt)) return null
    return age/ms
  }
  spreadProgress(t) {
    if(!this.spreadMs) return 1
    const u=Math.max(0,Math.min(1,(t-this.startAt)/this.spreadMs))
    return u*u*(3-2*u)
  }
  isAirLesson(level){
    return !clearMode && level===1 && !this.extraMode && !!this.cfg.directional?.enabled && !!this.cfg.duckTutorial
  }
  distanceLesson(level){
    return !clearMode && level===0 && !this.extraMode && this.cfg.directional?.enabled ? this.cfg.distanceTutorial : null
  }
  upgradeLesson(level){
    return !clearMode && level===2 && !this.extraMode && this.cfg.directional?.enabled ? this.cfg.upgradeTutorial : null
  }
  get bubblesLeft(){return this.cells.length-this.count}
  get hasColors(){return !!this.arrows && !this.distanceLevel}
  enableTutorial(){
    this.guideEnabled=true
    this.skippedLessons=new Set()
  }
  dismissTutorial(t){
    if(!this.guiding && !this.secondHint)return
    this.cancelHolds(t)
    this.guiding=false
    this.skippedLessons?.add(this.level)
  }
  get secondHint(){
    return !!(this.story && this.guideEnabled && !this.guiding && !this.skippedLessons?.has(this.level)
      && (this.distanceLevel || this.upgradeLevel) && this.progressCount>0 && this.progressCount<this.total
      && !this.pending.size && !this.exhausted && !Number.isFinite(this.claimAt))
  }
  get guideTarget(){
    if(!this.guiding || this.pending.size) return null
    if(clearMode)return boards[this.level].guide[this.moves]??null
    if(this.isAirLesson(this.level)){
      const i=this.center, above=i-this.cols
      return [above,above+1,i+this.cols,i][this.moves] ?? null
    }
    if(this.upgradeLevel){
      const i=this.center, w=this.cols
      // Leave the center for the color, then demonstrate automatic horizontal reach.
      return [i-w-1,i-w+1,i-w,i+w,i][this.moves] ?? null
    }
    if(this.distanceLevel)return [this.center-2,this.center-1,this.center][this.moves] ?? null
    return this.cover.find(i=>!this.isFlat(i)) ?? null
  }
  sheet(t, first = false, fresh = false) {
    this.readyAt=-Infinity
    this.spreadMs=0
    const advancing = !first && Number.isFinite(this.claimAt)
    const uncover=advancing && this.moreLayers
    const level=!advancing ? this.level : this.extraMode==='mystery'
      ? choose([1,2,3,4].filter(n=>n!==this.level)) : this.nextLevel
    this.distanceLevel=this.distanceLesson(level)
    this.upgradeLevel=this.upgradeLesson(level)
    this.tutorialBoard=clearMode?!!boards[level].guide.length:this.isAirLesson(level) || !!this.distanceLevel || !!this.upgradeLevel
    this.guiding=!!this.guideEnabled && this.tutorialBoard && !this.skippedLessons?.has(level)
    // Activate the exact sheet seen underneath the roll, including its prize locations.
    const layout=(advancing && this.underlay) || this.makeLayout(level,uncover)
    this.underlay=null
    Object.assign(this,layout.grid)
    this.layer=uncover?2:1
    this.stirAt=t+3400
    this.firstMoves=uncover && this.level===5 ? this.moves : 0
    if(!uncover || this.level===5) this.moves=0
    this.arrival=Infinity
    this.rollAt=this.revealAt=this.liftAt=Infinity
    this.clutch=false
    this.prizePending=false
    this.stamp=0
    this.result=null
    if(!uncover)this.bestChain=0
    this.chainStarAt=-Infinity
    this.chainTarget=(clearMode?clearChains:campaignChains)[level]
    const board=boards[level-lessons.length]
    this.moveTarget=clearMode?board.gold:board?Math.min(board.cost+2,board.silver):this.distanceLevel?.silver??silverLimits[level]
    this.stampPending=false
    this.rollRow=-1
    this.crushedAt=new Map()
    this.delivered=this.found.size
    this.newStickers=[]
    this.streams=[]
    this.secondPending=false
    this.reactAt=this.hintAt=this.bonusAt=this.nearAt=-Infinity
    this.hitNoticeAt=-Infinity
    this.relayAt=-Infinity
    this.maxAir=5
    this.mega=this.highlights=null
    this.lastPocket=0
    if(this.story)this.limit=this.distanceLevel?.limit ?? parcelLimits[level]
    else if(level===5)this.limit=uncover?this.lowerLimit:9
    else this.limit=[12,11,10,16,15,9,24][level]
    if(this.challenge)this.limit=this.challenge.day?18:chapters[this.challenge.chapter][3][this.challenge.stage]
    this.specialAt=-Infinity
    this.specialText=''
    if(!uncover)this.moonAir=0
    else if(this.challenge?.chapter===3)this.giant.air=this.moonAir
    this.partyGift=false
    this.partyAt=-Infinity
    if(this.endless) this.limit=Infinity
    this.retryAt=Infinity
    const n=this.cells.length
    this.finalAt=Infinity
    if(!uncover) this.extraTurns=0
    this.waves=new Map()
    this.refundAt=-Infinity
    this.reset(t)
    this.pending = new Map()
    this.complete = false
    this.forecasts = new Uint8Array(n)
    this.blastTraces = []
    this.charge = new Uint8Array(n)
    this.chargedAt = new Float64Array(n).fill(-Infinity)
    this.startAt = t
    this.waveAt = (first || fresh || advancing) ? -Infinity : t
    this.claimAt = this.noteAt = this.finishAt = -Infinity
    this.stir=-Infinity
    this.sticker=null
    this.lastFold=-Infinity
    this.aftershock=null
    this.rings = []
    Object.assign(this,layout.primary)
    this.second=layout.second
    this.prizes=this.second?[this,this.second]:[this]
    this.prizeSlots=this.second && !layout.left ? [this.second,this] : this.prizes
    this.total=this.prizes.reduce((sum,p)=>sum+p.cover.length,0)
    this.scoreKey=this.level
    this.preFlat=layout.flat
    for(const i of this.preFlat) this.popAt[i]=-1000000
    this.arrows=!this.extraMode && this.cfg.directional?.enabled ? Array(n).fill(null) : null
    this.clues=null
    this.arrowOrigins=[]
    this.pendingPumps=[]
    if(this.isAirLesson(level)){
      // One horizontal wave opens the top half of the duck.
      this.setArrow(this.cover[0],[1,0,0,0],-Infinity)
    }else if(layout.colors){
      for(const [row,col,axis] of layout.colors)this.setArrow(row*this.cols+col,clearMode?[1]:[0,1,2,3].map(i=>Number(i===axis)),-Infinity)
    }else if(this.hasColors && !this.tutorialBoard){
      const firstMask=this.spawnArrow(-Infinity)
      this.spawnArrow(-Infinity,firstMask)
    }
    this.save()
    if (!first && !fresh && !advancing) this.sound('inflate',this.refillDelay(0)+this.cfg.motion.inflateMs)
  }
  // Preparing another level must not mutate the active board during the toy flight.
  makeLayout(level,uncover){
    const task=this.challenge
    const random=task?parcelRandom((task.day||'story')+'/'+task.index+'/'+Number(uncover)):Math.random
    const choose=list=>list[Math.floor(random()*list.length)]
    const difficulty=clearMode?boards[level].difficulty:level===0?0:level<3?1:2
    const cols=(this.story && boards[level-lessons.length]?.cols) || 5+difficulty, rows=cols+1
    const cells=Array.from({length:cols*rows}, (_,i)=>({
      i, col:i%cols, row:Math.floor(i/cols),
      x:157+(i%cols)*156.55, y:554+Math.floor(i/cols)*156.55
    }))
    const material=task?.day?0:task?chapters[task.chapter][4]:this.endless ? 7 : this.extraMode==='mystery' ? 6 : [0,1,3][difficulty]
    const grid={level,difficulty,cols,rows,cells,material,giant:null}
    const hard=difficulty===2
    // Story tutorials use authored layouts even on replay or after Skip.
    const distance=this.distanceLesson(level)
    const lesson=this.isAirLesson(level) ? this.cfg.duckTutorial : distance || this.upgradeLesson(level)
    if(lesson){
      const prize=({row,col},toy)=>{
        const center=row*cols+col
        const cover=!this.upgradeLesson(level) ? [center,center+1,center+cols,center+cols+1]
          : [center,...this.neighbors(center,cells)]
        return {toy,center,cover,spot:center,reactAt:-Infinity,noteAt:-Infinity}
      }
      const primary=prize(lesson,storyParcels[level][0])
      return {grid,primary,second:null,left:true,flat:new Set(lesson.flat)}
    }
    const entry=this.story && boards[level-lessons.length]
    const board=uncover?entry?.lower:entry
    if(board){
      const [primary,second]=board.items.map(([toy,row,col,mask])=>{
        const cover=mask.flatMap((line,y)=>Array.from(line,(ch,x)=>ch==='#'?(row+y)*cols+col+x:null).filter(i=>i!==null))
        const center=cover.length===4?cover[0]:cover[Math.floor(cover.length/2)]
        return {toy,cover,center,spot:center,reactAt:-Infinity,noteAt:-Infinity}
      })
      grid.difficulty=board.difficulty
      grid.material=[1,2,5,6,4][Math.floor(level/10)]
      for(const i of board.firm)cells[i].firm=true
      for(const i of board.pair){
        cells[i].mark='heart'
        cells[i].partner=board.pair.find(j=>j!==i)
      }
      return {grid,primary,second,left:!second || primary.center%cols<second.center%cols,flat:new Set(board.flat),colors:board.colors}
    }
    const left=random()<.5
    const place=(toy,side)=>{
      const row=level===6 ? choose(side?[2,5]:[1,6]) : 1+Math.floor(random()*(rows-2))
      const col=hard ? (side?1:5) : 1+Math.floor(random()*(cols-2))
      const center=row*cols+col
      return {toy,center,cover:[center,...this.neighbors(center,cells)],reactAt:-Infinity,noteAt:-Infinity}
    }
    let [firstToy,other]=parcels[level]
    if(this.extraMode==='mystery'){
      const pool=toyNames.map((_,i)=>i)
      firstToy=choose(pool.filter(i=>i!==this.toy))
      other=choose(pool.filter(i=>i!==firstToy))
    }
    const pool=task?toyNames.map((_,i)=>(i+task.stage+task.chapter)%7):parcels[level]
    // Rotate the seven toys without sharing a prize with the preceding parcel.
    // Keep the daily seed, cover coordinates and collection IDs unchanged.
    if(task && !task.day){
      Object.assign(pool,chapterPrizes(task.chapter,task.stage))
    }
    if(task) [firstToy,other]=pool
    const primary=place(uncover?other:firstToy,left)
    const second=level===6 ? (uncover?place(pool[2],!left):null)
      : hard && level!==5?place(other,!left):null
    const prizes=second?[primary,second]:[primary]
    const flat=new Set()
    const flatten=i=>flat.add(i)
    let protectedPath=[]
    if(level===6){
      // The four central squares share one membrane and one pressure reservoir.
      const tiles=[24,25,31,32]
      const rim=[16,17,18,19,23,26,30,33,37,38,39,40]
      grid.giant={i:24,tiles,rim,x:cells[24].x+78.275,y:cells[24].y+78.275,air:0,at:-Infinity}
      for(const i of [3,10,45,52,uncover?17:38,uncover?37:18]) flatten(i)
      // Stagger the two approaches. Keep every rim reachable from an edge.
      for(const i of [2,9,46,53,uncover?28:21,uncover?27:34]){
        if(!prizes.some(p=>p.cover.includes(i))) flatten(i)
      }
      for(const p of prizes){
        const side=p.center%7===1?1:-1
        flatten(p.center+side)
        flatten(p.center-side+choose([-7,7]))
      }
    }else if(difficulty){
      const pick=list=>choose(list.filter(i=>!flat.has(i)))
      // Leave one intact bridge between the two halves of the Hard sheet.
      const maze=level===4
      const bridge=maze?choose([24,31]):hard?(1+Math.floor(random()*6))*7+3:-1
      protectedPath=hard?[bridge-1,bridge,bridge+1]:[]
      if(hard) for(const c of cells) if(c.col===3 && c.i!==bridge) flatten(c.i)
      for(const p of prizes){
        const edge=p.cover.slice(1).filter(i=>!protectedPath.includes(i))
        if(maze){
          // A two-cell wall beside each toy bends the path into the crossing.
          const inside=p.center+(p.center%7===1?1:-1)
          const pair=[inside-7,inside,inside+7].filter(i=>!protectedPath.includes(i))
          if(pair.length===3) pair.splice(choose([0,2]),1)
          pair.forEach(flatten)
          continue
        }
        if(level===2){
          const col=choose([-1,1])
          flatten(p.center+col)
          flatten(p.center+col+choose([-6,6]))
        }else{
          flatten(pick(edge))
          if(hard) flatten(pick(edge))
        }
      }
      const outside=cells.map(c=>c.i).filter(i=>!protectedPath.includes(i) && !prizes.some(p=>p.cover.includes(i)))
      const goal=[0,5,7,11,12,14][level]
      while(flat.size<goal) flatten(pick(outside))
    }
    if(task?.chapter===0 || task?.chapter===3){
      for(const cell of cells){
        if(!flat.has(cell.i)&&!grid.giant?.tiles.includes(cell.i))
          cell.firm=grid.giant ? grid.giant.rim.includes(cell.i) && (cell.i+task.stage)%2===0 : random()<.32
      }
    }
    if(task){
      // Pick marks from intact cells without revealing the toy positions.
      const intact=cells.filter(c=>!flat.has(c.i)&&!grid.giant?.tiles.includes(c.i))
      const at=col=>choose(intact.filter(c=>c.col===col))
      if(task.day){
        for(const col of [1,3,5])at(col).mark='stamp'
      }else if(task.chapter===1){
        const a=at(1),b=at(5)
        a.mark=b.mark='heart'
        a.partner=b.i
        b.partner=a.i
      }else if(task.chapter===2){
        at(3).mark='cross'
      }else if(task.chapter===3&&!uncover){
        const rim=intact.filter(c=>c.firm)
        choose(rim).mark='moon'
      }
    }
    // Select an intact 2x2 quadrant inside the duck's original reserved area.
    if(!this.extraMode && this.cfg.directional?.enabled)for(const p of prizes){
      if(p.toy!==0)continue
      const blocks=[0,-1,-cols,-cols-1].map(offset=>{
        const i=p.center+offset
        return [i,i+1,i+cols,i+cols+1]
      })
      const clear=blocks.filter(block=>block.every(i=>!flat.has(i)))
      const block=choose(clear.length?clear:blocks)
      // Relocate any overlapping pre-flats without blocking the bridge.
      for(const i of block)if(flat.delete(i)){
        flatten(choose(p.cover.filter(j=>!flat.has(j) && !block.includes(j) && !protectedPath.includes(j))))
      }
      p.cover=block
      p.center=p.cover[0]
    }
    for(const p of prizes) p.spot=choose(p.cover.filter(i=>!flat.has(i)))
    return {grid,primary,second,left,flat}
  }
  get spawnEvery(){
    const {earlySpawnEvery,spawnEvery}=this.cfg.directional
    return this.level<2 ? earlySpawnEvery : spawnEvery
  }
  get untilColor(){
    const every=this.spawnEvery
    return every-this.moves%every
  }
  distanceToPrize(i,prize=null){
    const a=this.cells[i]
    let distance=Infinity
    for(const p of this.prizes){
      if(prize && p!==prize)continue
      for(const j of p.cover){
        if(this.isFlat(j))continue
        const b=this.cells[j]
        distance=Math.min(distance,Math.max(Math.abs(a.col-b.col),Math.abs(a.row-b.row)))
      }
    }
    return distance
  }
  get totalMoves(){return this.firstMoves+this.moves}
  get openedCover() {
    return this.opened(this)
  }
  opened(p){
    if(!p.cover.some(i=>this.isFlat(i) && !this.preFlat.has(i))) return 0
    return p.cover.filter(i=>this.isFlat(i)).length
  }
  get goldRims(){
    const cells=[]
    if(Number.isFinite(this.claimAt))return cells
    for(const prize of this.prizes){
      // Each toy needs a real discovery, even if some pockets started flat.
      if(!this.opened(prize))continue
      for(const i of prize.cover)if(!this.isFlat(i))cells.push(i)
    }
    return cells
  }
  get mailCount(){
    return this.cells.filter(c=>c.mark==='stamp' && this.isFlat(c.i)).length
  }
  get progressCount(){
    return this.prizes.reduce((sum,p)=>sum+this.opened(p),0)
  }
  get remaining() {
    return this.limit+this.extraTurns-this.moves
  }
  get exhausted() {
    return !this.finishing && this.remaining===0 && !Number.isFinite(this.claimAt)
  }
  // The last paid pop may still trigger a free win or refund.
  canRefill(t) {
    return !this.exhausted && !this.finishing && !Number.isFinite(this.claimAt) && this.spreadProgress(t)===1
  }
  canRetry(t) {
    return this.exhausted && !this.pending.size && t>=this.retryAt
  }
  refillDelay(row) {
    return (this.rows-1-row)*this.cfg.motion.refillRowMs
  }
  neighbors(i,cells=this.cells) {
    // Asked for many times per frame. The layout of a sheet is fixed, so callers share one list.
    let lists = neighborLists.get(cells)
    if(!lists) neighborLists.set(cells,lists=[])
    const a = cells[i]
    return lists[i] ??= cells.filter(b=>b.i!==i && Math.max(Math.abs(b.col-a.col),Math.abs(b.row-a.row))===1).map(b=>b.i)
  }
  point(x,y) {
    const u = (1530*x-filmArea.x)*this.cols/filmArea.w
    const v = (2720*y-filmArea.y)*this.rows/filmArea.h
    return [157+(u-.5)*156.55,554+(v-.5)*156.55]
  }
  get finishing(){ return Number.isFinite(this.finalAt) && !Number.isFinite(this.claimAt) }
  move(t,x,y,id){
    const a=this.giant
    if(a && this.presses.get(24)?.id===id){
      x=this.cells[24].x+(x-a.x)/(this.finishing?2.5:2)
      y=this.cells[24].y+(y-a.y)/(this.finishing?2.5:2)
    }
    super.move(t,x,y,id)
  }
  up(t,id,cancelled=false){
    // Keep taps working when the player starts exploring without the hand.
    if(this.story && !cancelled){
      for(const hold of this.presses.values())if(hold.id===id && !this.cells[hold.cell].firm)hold.duration=t-hold.start
    }
    super.up(t,id,cancelled)
  }
  down(t,x,y,id) {
    if(this.story && !clearMode && this.pending.size && this.progressCount===this.total)return
    if(this.guiding){
      const target=this.cells[this.guideTarget]
      if(!target || Math.hypot(x-target.x,y-target.y)>78)return
    }
    if(this.spreadProgress(t)<1 || this.exhausted || Number.isFinite(this.claimAt)) return
    const a=this.giant
    if(a){
      this.update(t)
      if(this.exhausted || Number.isFinite(this.claimAt)) return
      const dx=x-a.x,dy=y-a.y
      if(this.finishing || (Math.abs(dx)<156.55 && Math.abs(dy)<156.55)){
        if(this.isFlat(24) || Math.hypot(dx,dy)>(this.finishing?194:154) || this.finishing && (!a.final || t<this.finalAt+600)) return
        if(a.air<3){ a.nudge=t; this.sound('airTransfer',1); return }
        super.down(t,this.cells[24].x+dx/(this.finishing?2.5:2),this.cells[24].y+dy/(this.finishing?2.5:2),id)
        const hold=this.presses.get(24)
        if(hold?.id===id) hold.duration=this.finishing?520:420
        return
      }
    }
    // A queued pocket already belongs to the free wave.
    if(this.cells.some(c=>this.pending.has(c.i) && Math.hypot(x-c.x,y-c.y)<=78)) return
    super.down(t,x,y,id)
    if(this.exhausted || Number.isFinite(this.claimAt)) {
      this.cancelHolds(t)
      return
    }
    for (const press of this.presses.values()) if (press.id===id && this.count===this.cells.length-1) press.duration=this.cfg.pressMs+200
    for(const press of this.presses.values()) if(press.id===id && this.cells[press.cell].firm)press.duration=490
    // Pre-flattened pockets must not give away an unrevealed prize.
    for(const rub of this.rubs.values()){
      if(rub.id!==id) continue
      const prize=this.prizes.find(p=>p.cover.includes(rub.cell))
      if(prize && this.opened(prize)) this.note(t,prize,rub.cell)
      break
    }
  }
  note(t,p=this,cell=p.spot,event='toy') {
    p.noteCell=cell
    p.noteAt=t
    this.sound(event,p.toy)
  }
  deformation(press,t) {
    // Reach peak compression 60 ms before the normal snap threshold.
    if(this.charge?.[press.cell]>=4 && press.released==null){
      const duration=press.duration??this.cfg.pressMs
      return super.deformation({...press,duration:Math.max(1,duration-60)},t)
    }
    return super.deformation(press,t)
  }
  setArrow(i,ranks,t){
    this.arrows[i]=ranks
    this.charge[i]=2+Math.max(...ranks)
    this.chargedAt[i]=t
    this.forecasts.fill(0)
    if(this.blastTraces)this.blastTraces.length=0
  }
  axisBetween(i,j){
    const a=this.cells[i], b=this.cells[j]
    return a.row===b.row?0:a.col===b.col?1:(b.col-a.col)*(b.row-a.row)>0?2:3
  }
  spawnArrow(t,exclude=0,origin=null){
    if(clearMode)return clearRules.spawnArrow.call(this,t,exclude,origin)
    let options=this.cells.filter(c=>this.available(c.i) && !this.arrows[c.i] && !c.firm && !c.mark)
    if(!options.length)return
    if(origin!==null){
      // Use the paid pop, even if a relay finishes elsewhere. Never wrap across rows.
      const from=this.cells[origin]
      const distance=c=>(c.row-from.row)**2+(c.col-from.col)**2
      const nearest=Math.min(...options.map(distance))
      options=options.filter(c=>distance(c)===nearest)
    }
    const axes=i=>this.neighbors(i).filter(j=>this.available(j)).map(j=>1<<this.axisBetween(i,j))
    const useful=options.filter(c=>axes(c.i).length)
    const candidates=useful.length?useful:options
    // Break a nearest-cell tie in favor of the lesson's central pocket.
    const focus=this.upgradeLevel && this.moves===3 ? this.center : null
    const preferred=focus===null ? null : options.find(c=>c.i===focus)
    const {i}=preferred || (this.tutorialBoard ? candidates[0] : choose(candidates))
    const pool=[1,2,4,8,3].filter(m=>m!==exclude)
    const adjacent=axes(i)
    const viable=pool.filter(m=>adjacent.some(a=>a&m))
    const masks=viable.length?viable:pool
    const mask=this.tutorialBoard ? masks[0] : choose(masks)
    this.setArrow(i,[1,2,4,8].map(bit=>Number(!!(mask&bit))),t)
    return mask
  }
  pumpTargets(i){
    // Compare with the printed count before the donor disappears. Only existing
    // colors receive air, even if the move creates another color next to them.
    return this.neighbors(i)
      .filter(j=>this.arrows[j] && !this.isFlat(j) && !this.pending.has(j))
      .map(j=>({j,before:this.forecast(j)}))
  }
  bestPump(i,j,before,probe){
    const base=this.arrows[j]
    const preferred=this.axisBetween(i,j)
    const axes=[preferred,...[0,1,2,3].filter(k=>k!==preferred)]
    const steps=this.cells[i].firm?2:1
    const ranks=base.slice()
    let best=null, hits=probe.forecast(j)
    // Evaluate complete chains, not ray lengths. Enumerate combinations once,
    // visiting the donor axis first so it wins ties. Never mutate the live sheet.
    function tryRanks(left,start=0){
      if(!left){
        probe.setArrow(j,ranks,0)
        const score=probe.forecast(j)
        if(score>hits){
          hits=score
          best=ranks.slice()
        }
        return
      }
      for(let n=start;n<axes.length;n++){
        const axis=axes[n]
        if(ranks[axis]>=3)continue
        ranks[axis]++
        tryRanks(left-1,n)
        ranks[axis]--
      }
    }
    const room=base.reduce((sum,n)=>sum+3-n,0)
    if(!room)return null
    tryRanks(Math.min(steps,room))
    // Compensate for a spent donor or gaps. The full four-axis blast is an
    // upper bound, so never search for an increase the board cannot deliver.
    if(hits<=before && room>steps){
      probe.setArrow(j,[3,3,3,3],0)
      const ceiling=probe.forecast(j)
      for(let n=steps+1;hits<=before && hits<ceiling && n<=room;n++)tryRanks(n)
    }
    return best ? {ranks:best,hits} : null
  }
  pumpPlan(i,targets){
    const plan=new Map()
    const active=targets.filter(({j})=>!this.isFlat(j) && this.arrows[j])
    const probe=this.forecastSnapshot()
    // First score everyone against the same layout. Then recheck the choices
    // with all neighboring upgrades present, since their relays can overlap.
    for(const {j,before} of active){
      const best=this.bestPump(i,j,before,probe)
      probe.setArrow(j,this.arrows[j],0)
      if(best)plan.set(j,best.ranks)
    }
    for(const [j,ranks] of plan)probe.setArrow(j,ranks,0)
    if(active.length>1){
      for(const {j,before} of active){
        const current=probe.forecast(j)
        probe.setArrow(j,this.arrows[j],0)
        const best=this.bestPump(i,j,before,probe)
        if(best && best.hits>current)plan.set(j,best.ranks)
        probe.setArrow(j,plan.get(j)??this.arrows[j],0)
      }
    }
    return plan
  }
  settlePumps(t){
    if(this.pending.size)return
    for(const {i,targets} of this.pendingPumps){
      const plan=this.pumpPlan(i,targets)
      let highest=0
      // A capped line can replace a lost hit without earning an upgrade pulse.
      for(const [j,ranks] of plan)this.setArrow(j,ranks,this.chargedAt[j])
      for(const {j,before} of targets){
        if(!plan.has(j) || this.forecast(j)<=before)continue
        this.chargedAt[j]=t
        this.streams.push({from:i,to:j,t,added:this.cells[i].firm?2:1})
        highest=Math.max(highest,this.charge[j])
      }
      if(highest)this.sound('airTransfer',this.guiding && this.isAirLesson(this.level)?Math.min(5,2+this.moves):highest)
    }
    this.pendingPumps.length=0
  }
  fireArrows(i,ranks,t,wave){
    if(clearMode)return clearRules.fireArrows.call(this,i,ranks,t,wave)
    const a=this.cells[i]
    let fired=false
    for(const c of this.cells){
      const dx=Math.abs(c.col-a.col),dy=Math.abs(c.row-a.row)
      if(dx && dy && dx!==dy)continue
      const rank=ranks[this.axisBetween(i,c.i)]
      if(!rank || (rank<3 && Math.max(dx,dy)>rank) || !this.available(c.i))continue
      if(this.story && this.preFlat.size){
        const distance=Math.max(dx,dy)
        const step=(c.i-i)/distance
        let blocked=false
        for(let n=1;n<distance;n++)if(this.preFlat.has(i+n*step)){blocked=true;break}
        if(blocked)continue
      }
      this.waves.set(c.i,wave)
      this.pending.set(c.i,t+this.cfg.directional.waveMs)
      fired=true
    }
    if(fired)this.sound('cascade')
  }
  countSqueeze(i){
    this.moves++
    if(clearMode && this.moves>=boards[this.level].guide.length)this.guiding=false
    if(this.hasColors && this.moves%this.spawnEvery===0)this.arrowOrigins.push(i)
  }
  settleArrows(t){
    if(this.pending.size || this.exhausted || this.finishing || Number.isFinite(this.claimAt))return
    while(this.arrowOrigins.length)this.spawnArrow(t,0,this.arrowOrigins.shift())
  }
  available(i) {
    return !this.giant?.tiles.includes(i) && !this.isFlat(i) && !this.pending.has(i) && this.presses.get(i)?.id == null
  }
  // Resolve the same queue as play on a private snapshot. Never award, save or
  // reveal a prize, advance the random layout, play audio, or mutate live holds.
  forecastSnapshot(){
    const sim=Object.assign(Object.create(this),{
      arrowOrigins:[],pendingPumps:[],clues:null,arrows:this.arrows?.slice(),spawnArrow(){},blastTraces:null,forecasts:new Uint8Array(this.cells.length),charge:this.charge.slice(), chargedAt:this.chargedAt.slice(), popAt:this.popAt.slice(),
      second:this.second && {...this.second}, giant:this.giant && {...this.giant},
      pending:new Map(),waves:new Map(),presses:new Map(),rings:[],streams:[],
      note(){},sound(){},cancelHolds(){},claim(t){this.claimAt=t}
    })
    sim.prizes=sim.second?[sim,sim.second]:[sim]
    return sim
  }
  airPreview(press,t){
    if(!this.story || !this.hasColors || press?.id==null || press.flat || this.pending.size ||
       this.isFlat(press.cell) || this.arrows[press.cell] || this.exhausted || Number.isFinite(this.claimAt))return null
    const i=press.cell
    if(press.airCount===this.count)return press.airPlan
    press.airCount=this.count
    press.airPlan=null
    const neighbors=this.pumpTargets(i)
    if(!neighbors.length)return null
    const targets=new Map()
    // Never consume randomness while holding. A new color or the second heart
    // can change which axis wins, so wait for the final layout in those cases.
    if((this.moves+1)%this.spawnEvery===0 || this.cells[i].mark==='heart'){
      for(const {j} of neighbors)targets.set(j,{ranks:this.arrows[j],hits:0})
      return press.airPlan=targets
    }
    const sim=this.forecastSnapshot()
    sim.popAt[i]=t
    const plan=sim.pumpPlan(i,neighbors)
    for(const [j,ranks] of plan)sim.setArrow(j,ranks,t)
    for(const {j,before} of neighbors){
      const trace=[]
      const hits=sim.forecast(j,trace)
      targets.set(j,{ranks:sim.arrows[j],hits,maxed:hits<=before,trace})
    }
    return press.airPlan=targets
  }
  blastTrace(i){
    if(clearMode || !this.story || !this.arrows?.[i] || !this.forecast(i))return null
    return this.blastTraces[i]
  }
  blastPreview(press){
    if(press?.id==null)return null
    return press.blast=this.blastTrace(press.cell)
  }
  forecast(i,trace=null) {
    const big=this.giant && i===24
    if(this.pending.size || this.isFlat(i) || this.finishing || this.exhausted ||
        Number.isFinite(this.claimAt) || !(big?this.giant.air>=3:this.isGold(i))) return 0
    if(!trace && this.forecasts[i])return this.forecasts[i]
    // Retain the actual hit list alongside the count only on the live campaign
    // board. Pump simulations compare many alternatives and only need counts.
    if(this.blastTraces && this.arrows?.[i] && !clearMode)trace??=[]
    const sim=this.forecastSnapshot()
    sim.pop(i,0,{silver:true})
    trace?.push({i,at:0})
    let hits=1
    while(sim.pending.size){
      const due=Math.min(...sim.pending.values())
      for(const [j,at] of sim.pending) if(at===due){
        sim.pop(j,due)
        trace?.push({i:j,at:due})
        hits++
      }
    }
    if(trace && this.blastTraces)this.blastTraces[i]=trace
    return this.forecasts[i]=hits
  }
  isGold(i) {
    return this.charge[i]>=3 && !this.isFlat(i)
  }
  hasSheetMotion(t) {
    // A popped press remains as a record of the tear after its preview expires.
    return this.readyShine(t)!==null || (this.sticker && t-this.sticker.t<700) || !!this.preview(t) || this.rubs.size > 0 || t-this.waveAt < 1200 ||
      (this.mega && t-this.mega.t<670) || t-this.lastSnap < 1600 || this.pending.size > 0 || this.rings.length > 0 ||
      this.streams.length > 0 || (Number.isFinite(this.claimAt) && t<this.arrival+60)
  }
  canReuseSheet(t) {
    return !this.giant && !Number.isFinite(this.claimAt) && !this.charge.some(n=>n>=3) &&
      this.prizes.every(p=>t-p.noteAt>=650 && t-p.reactAt>=450 &&
        !(t-p.reactAt>=600 && (t-p.reactAt-600)%3200<580))
  }
  transfer(i,t,amount=1) {
    let highest=0
    const a=this.giant
    if(a && a.rim.includes(i) && !this.isFlat(24) && a.air<5){
      a.air=Math.min(5,a.air+amount)
      a.at=t
      highest=a.air
      this.streams.push({from:i,to:24,t,added:amount})
    }
    if(this.arrows){
      if(clearMode){
        highest=clearRules.pumpArrows.call(this,i,t)
        if(highest)this.sound('airTransfer',highest)
      }
      return
    }
    for(const j of this.neighbors(i)){
      if(this.challenge?.chapter===2 && this.cells[i].row!==this.cells[j].row && this.cells[i].col!==this.cells[j].col)continue
      if(this.giant?.tiles.includes(j) || this.isFlat(j) || this.pending.has(j) || this.charge[j]>=this.maxAir) continue
      // An isolated pocket has nothing left to detonate.
      if(!this.difficulty && !this.neighbors(j).some(k=>!this.isFlat(k) && !this.pending.has(k))) continue
      const added=Math.min(amount,this.maxAir-this.charge[j])
      this.charge[j]+=added
      this.chargedAt[j]=t
      if(this.charge[j]===5) this.highlights={i:j,t}
      this.streams.push({from:i,to:j,t,added})
      highest=Math.max(highest,this.charge[j])
    }
    if(highest) this.sound('airTransfer',highest)
  }
  pop(i,t,press=null) {
    if (this.isFlat(i) || (press && this.exhausted)) return
    if(press && this.hasColors && !clearMode && !this.arrows[i]){
      const targets=this.pumpTargets(i)
      if(targets.length)this.pendingPumps.push({i,targets})
    }
    this.forecasts.fill(0)
    if(this.blastTraces)this.blastTraces.length=0
    if(this.giant?.tiles.includes(i)) return this.burstGiant(t,press)
    const wave=this.waves.get(i) || {hits:0}
    wave.hits++
    if(this.story && wave.hits>this.bestChain){
      this.bestChain=wave.hits
      if(this.bestChain===this.chainTarget){
        this.chainStarAt=t
        this.sound('stamp')
      }
    }
    this.waves.delete(i)
    if(!this.endless && this.giant && wave.hits===8 && this.extraTurns<3 && !this.finishing && !Number.isFinite(this.claimAt)){
      this.extraTurns++
      this.refundAt=t
    }
    const power=this.charge[i]
    const gold=this.isGold(i)
    const a=this.cells[i]
    const target=this.prizes.find(p=>p.cover.includes(i))
    const hit=!!target
    const nearToy=press && this.prizes.find(p=>{
      if(this.arrows)return this.distanceToPrize(i,p)===1
      const b=this.cells[p.center]
      return Math.max(Math.abs(a.col-b.col),Math.abs(a.row-b.row))===2
    })
    const near=!hit && !!nearToy
    const prize=target || nearToy
    const bonus=press && !gold && hit && !this.opened(target)
    const ranks=this.arrows?.[i]
    if(this.arrows)this.arrows[i]=null
    this.charge[i]=0
    this.lastPocket=i
    this.pending.delete(i)
    if (press && !this.endless && !Number.isFinite(this.claimAt)) this.countSqueeze(i)
    super.pop(i,t,press,Math.min(9,wave.hits))
    if(press || wave.hits>1) this.sound('filmSnap',i,power,2*a.col/(this.cols-1)-1,press?1:0)
    if(gold || t-this.lastFold>190){
      this.lastFold=t
      this.sound('carton',gold?1:press?.silver ? .46 : .28)
    }
    const left=this.cells.length-this.count
    this.rings.push({i,t,power,ranks,manual:!!press,chain:press?.chain || wave.hits})
    if(this.guiding && this.distanceLevel && hit)this.guiding=false
    if(hit && this.claimAt===-Infinity){
      target.reactAt=t
      // A cascade is one discovery, not a new message for every bubble.
      if(t-this.hitNoticeAt>=3000) this.hitNoticeAt=t
    }
    if(ranks){
      if((this.upgradeLevel || this.isAirLesson(this.level)) && i===this.center)this.guiding=false
      if(!press)this.relayAt=t
      this.fireArrows(i,ranks,t,wave)
    } else if (gold && (press || this.difficulty)) {
      if(power>=4 && (press || !this.mega || t-this.mega.t>420)){
        this.mega={i,t,power}
        this.sound('mega',power)
      }
      if(!press) this.relayAt=t
      const targets=this.neighbors(i).filter(j=>this.available(j))
      if(this.difficulty) targets.sort((x,y)=>this.charge[y]-this.charge[x])
      if(power>=4){
        const outer=this.cells.filter(b=>{
          if(!this.available(b.i) || Math.max(Math.abs(a.col-b.col),Math.abs(a.row-b.row))!==2) return false
          // The second ring needs an intact intermediate pocket at launch.
          return targets.some(j=>Math.max(Math.abs(this.cells[j].col-b.col),Math.abs(this.cells[j].row-b.row))===1)
        })
        outer.sort((x,y)=>this.charge[y.i]-this.charge[x.i] || Math.hypot(a.x-x.x,a.y-x.y)-Math.hypot(a.x-y.x,a.y-y.y))
        targets.push(...outer.map(b=>b.i))
      }
      targets.slice(0,[0,0,0,5,7,8][power]).forEach((j,k)=>{
        this.waves.set(j,wave)
        this.pending.set(j,t+(this.difficulty?72:95)*(k+1))
      })
      if(targets.length) this.sound('cascade')
    } else if (press || (!this.arrows && ((a.firm && !this.giant) || a.mark==='stamp'))) {
      this.transfer(i,t,bonus || a.firm || a.mark==='stamp'?2:1)
      if(!this.arrows && bonus && this.streams.some(s=>s.from===i && s.added===2)) this.bonusAt=t
    }
    if(!Number.isFinite(this.claimAt)){
      const notice=text=>{this.specialText=text;this.specialAt=t;this.sound('turn')}
      if(a.mark==='stamp'){
        if(!press)this.extraTurns++
        notice(press?'Đã lấy tem!':'Tem nổ lan • +1 lượt')
      }
      if(a.mark==='heart' && this.available(a.partner)){
        this.waves.set(a.partner,wave)
        this.pending.set(a.partner,t+230)
        notice('Nổ đôi!')
      }
      if(a.mark==='cross'){
        for(const delta of [-1,1]){
          for(let col=a.col+delta;col>=0 && col<this.cols;col+=delta){
            const j=i+col-a.col
            if(this.isFlat(j))break
            if(!this.available(j))continue
            this.waves.set(j,wave)
            this.pending.set(j,t+85*Math.abs(col-a.col))
          }
        }
        notice('Thông cả hàng!')
      }
      if(a.mark==='moon'){
        this.moonAir=2
        notice('Lớp sau +2 hơi!')
      }
    }
    // Resolve the last hit of this wave only, even with simultaneous fingers.
    if(!press && wave.hits>=5 && ![...this.waves.values()].includes(wave)){
      this.aftershock={i,t,hits:wave.hits}
      this.sound('waveEnd',wave.hits)
    }
    if(!this.arrows)for(const j of this.neighbors(i)){
      if(!this.difficulty && this.isGold(j) && !this.neighbors(j).some(k=>!this.isFlat(k) && !this.pending.has(k))) this.charge[j]=0
    }
    if(hit && (clearMode ? this.opened(target)===target.cover.length : this.challenge?.chapter===1 && !this.partyGift && this.opened(target)===9)){
      this.extraTurns+=2
      this.partyGift=true
      this.partyAt=t
      if(clearMode)this.bonusAt=t
      this.sound('turn')
    }
    if (this.total && this.claimAt===-Infinity && (clearMode ? left===0 : this.progressCount===this.total) && (!this.challenge?.day || this.mailCount===3)) {
      if(this.giant && !this.moreLayers){
        if(!this.finishing){
          this.cancelHolds(t)
          this.finalAt=Math.max(t,...this.pending.values())
          this.retryAt=Infinity
        }
      }else if(this.story && this.pending.size)this.cancelHolds(t)
      else {
        if(clearMode)this.sound("waveEnd",Math.max(6,wave.hits))
        this.claim(t)
      }
    } else if (this.claimAt===-Infinity && (hit || near)) {
      if(near) this.nearAt=t
      // Keep the visible note and sound on the same pocket during a wave.
      if(press || t-this.hintAt>=230){
        this.hintAt=t
        if(hit) this.note(t,prize,i,i===prize.spot?'toy':'toyHit')
        else if(this.distanceLevel)this.note(t,prize,i,'toyNear')
        else this.sound('toyNear',prize.toy)
      }
    }
    if(clearMode && left>0 && left<=3 && !this.pending.size)this.sound("airTransfer",6-left)
    if(this.exhausted) {
      this.cancelHolds(t)
      if(!this.pending.size) this.retryAt=t+430
    }
    if(this.arrowOrigins.length)this.settleArrows(t)
    if(this.pendingPumps.length)this.settlePumps(t)
    if (!left) {
      this.complete=true
      this.finishAt=t
      if (t>=this.arrival) this.sound('win')
    }
  }
  scoreCampaign(size){
    const efficient=this.totalMoves<=this.moveTarget
    const chainStar=this.distanceLevel ? this.totalMoves<=this.distanceLevel.gold : this.bestChain>=this.chainTarget
    this.stamp=1+Number(efficient)+Number(chainStar)
    this.result={level:size+1,stars:this.stamp,moves:this.totalMoves,chain:this.bestChain,efficient,chainStar}
    const prev=this.starRecords[size]
    if(!prev || this.stamp>prev.stars || (this.stamp===prev.stars && this.totalMoves<prev.moves))
      this.starRecords[size]=this.result
    if(this.bestChain>=5)this.chainRecord=Math.max(this.chainRecord,this.bestChain)
  }
  claim(t){
    this.guiding=false
    if(this.endless || ((this.story || this.level===5) && this.moreLayers)) this.underlay=this.makeLayout(this.nextLevel,this.moreLayers)
    this.claimAt=t
    this.clutch=this.remaining===0
    this.noteAt=-Infinity
    this.cancelHolds(t)
    this.rollAt=Math.max(t+310,...this.pending.values())
    this.revealAt=this.rollAt+1350
    this.liftAt=this.revealAt+760
    this.arrival=this.revealAt+1460+(this.second?650:0)
    this.secondPending=!!this.second
    const size=this.scoreKey
    if (!this.extraMode && !this.moreLayers && this.totalMoves>0){
      this.best[size]=Math.min(this.best[size]??Infinity,this.totalMoves)
      if(!this.story)this.stamp=stampRank(size,this.totalMoves)
      else this.scoreCampaign(size)
      this.stampPending=true
    }
    if(this.challenge && !this.moreLayers){
      const {index,day}=this.challenge
      const scores=day?this.album.days:this.album.scores
      scores[day||index]=Math.min(this.challengeBest??Infinity,this.totalMoves)
      this.stamp=stampRank(this.level,this.totalMoves)
      this.stampPending=true
    }
    const fresh=!this.found.has(this.toy)
    this.newStickers=this.prizes.filter(p=>!this.found.has(p.toy)).map(p=>p.toy)
    for(const p of this.prizes) this.found.add(p.toy)
    if(this.lastStorySheet && !clearMode)this.awake=true
    if(this.challenge || this.story)this.saveAlbum()
    this.save()
    this.prizePending=true
    this.setComplete=this.book ? this.newStickers.length>0 && this.found.size===7 : fresh && (this.toy===2 || this.toy===3)
  }
  burstGiant(t,press){
    const a=this.giant
    if(!press || a.air<3) return
    if(!this.endless && !this.finishing) this.countSqueeze(a.i)
    if(this.exhausted) this.cancelHolds(t)
    for(const i of a.tiles) this.popAt[i]=t
    this.lastSnap=t
    this.mega={i:24,t,power:a.air}
    this.rings.push({i:24,t,power:a.air,manual:true,chain:1})
    this.sound('mega',5)
    this.sound('carton',1)
    if(this.finishing){
      this.claim(t)
      return
    }
    const wave={hits:1}
    const targets=a.rim.filter(i=>this.available(i)).sort((x,y)=>this.charge[y]-this.charge[x])
    targets.slice(0,a.air*2+1).forEach((j,k)=>{
      this.pending.set(j,t+75*(k+1))
      this.waves.set(j,wave)
    })
    if(targets.length) this.sound('cascade')
    else if(this.exhausted) this.retryAt=t+430
    if(this.arrowOrigins.length)this.settleArrows(t)
  }
  rollProgress(t) {
    if(t<=this.rollAt) return 0
    const u=Math.min(1,(t-this.rollAt)/(this.revealAt-this.rollAt))
    return u*u*(3-2*u)
  }
  rollEdge(p) { return filmArea.y+parcelScale*(p*1140-32) }
  rollRadius(p) { return parcelScale*(48+52*Math.sqrt(p))*Math.min(1,p*22,(1-p)*9) }
  crushRow(t,p) {
    // The leading edge reaches each dome before the centre of the roll does.
    const front=this.rollEdge(p)+this.rollRadius(p)
    const h=filmArea.h/this.rows
    while(this.rollRow+1<this.rows && front>=filmArea.y+(this.rollRow+1+.25)*h){
      const row=++this.rollRow
      if(p>=1) continue // Skip stale audio after a suspended frame.
      this.sound('rub',0,.45)
      for(let k=0;k<this.cols;k++){
        const i=row*this.cols+(row%2 ? this.cols-1-k : k)
        if(this.isFlat(i)) continue
        // Keep automatic pops separate from the player's score and toy discovery.
        const delay=k*16
        this.crushedAt.set(i,t+delay)
        this.sound('rollPop',i,delay)
      }
    }
  }
  chestLabel(t) {
    const count=t<this.arrival ? this.delivered : this.found.size
    return count ? count+'/'+toyNames.length : ''
  }
  update(t) {
    super.update(t)
    if (!this.pending) return
    if(this.giant && t>=this.stirAt && !this.finishing && !this.exhausted && !Number.isFinite(this.claimAt)){
      this.stirAt=t+4800
      const p=choose(this.prizes.filter(p=>this.opened(p)<p.cover.length))
      if(p && t-this.lastSnap>750){
        p.stir=t
        this.sound('toyNear',p.toy)
      }
    }
    if(this.prizePending && t>=this.revealAt){
      this.prizePending=false
      this.sound('prize',this.toy,this.setComplete,this.arrival-this.revealAt)
    }
    if(this.stampPending && t>=this.revealAt+540){
      this.stampPending=false
      if(t<this.arrival) this.sound('stamp')
    }
    if(this.secondPending && t>=this.revealAt+650){
      this.secondPending=false
      this.sound('prize',this.second.toy,false,1460)
    }
    const roll=this.rollProgress(t)
    for (const [i,due] of this.pending) if (due<=t) {
      if (this.presses.get(i)?.id!=null) {
        this.sound('release',i,0)
        this.presses.delete(i)
      }
      this.pop(i,t)
      if(Number.isFinite(this.claimAt) && this.pending.size){
        const extra=Math.max(0,...this.pending.values())-this.rollAt
        if(extra>0) for(const key of ['rollAt','revealAt','liftAt','arrival']) this[key]+=extra
      }
    }
    if(this.finishing && !this.giant.final && !this.pending.size){
      this.finalAt=t
      this.giant.final=true
      this.giant.air=5
      this.highlights=null
      this.giant.at=t
      this.presses.delete(24)
      for(const i of this.giant.tiles) this.popAt[i]=Infinity
      for(const c of this.cells) if(!this.isFlat(c.i) && !this.giant.tiles.includes(c.i)){
        this.streams.push({from:c.i,to:24,t,added:1})
        this.charge[c.i]=0
        this.popAt[c.i]=t
      }
      this.sound('inflate',600)
    }
    if(roll>0 && !this.pending.size) this.crushRow(t,this.rollProgress(t))
    this.rings=this.rings.filter(r=>t-r.t<450)
    this.streams=this.streams.filter(s=>t-s.t<270)
  }
}
