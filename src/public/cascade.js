import { Game } from './game.js'

export const toyNames = ['Vịt cao su','Trống bỏi','Ếch lên cót','Lật đật','Thú ảo','Còi chim đất','Máy xếp hình']
export const materials = ['Bạc','Ngọc','Mật ong','Pha lê','Ánh trăng','Biển xanh']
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
export const parcelLimits=[12,11,10,16,15,9,24]
// Total paid presses, including both layers, before any chain refunds.
export const goldLimits=[5,5,5,10,9,9,16]
export const silverLimits=[8,8,7,13,12,12,21]
export function stampRank(level,moves){
  if(!Number.isInteger(level) || !goldLimits[level] || !Number.isInteger(moves) || moves<=0) return 0
  return moves<=goldLimits[level]?3:moves<=silverLimits[level]?2:1
}
const choose = arr => arr[Math.floor(Math.random()*arr.length)]
const progressKey = 'boc-boc.collection.v1'

export class Cascade extends Game {
  constructor(cfg, sound, storage, reload = false) {
    super(cfg, sound)
    this.storage = storage
    this.level = 0
    this.difficulty=0
    this.found = new Set()
    this.best = {}
    this.extraMode=''
    this.awake=false
    try {
      if (reload) {
        storage?.removeItem(progressKey)
        return
      }
      const data = JSON.parse(storage.getItem(progressKey))
      if(data?.rules===3){
        // The old eight-level route shares collectibles, but only the first score is comparable.
        data.level=0
        data.best={0:data.best?.[0]}
      }else if(data?.rules!==4) return
      this.awake=data.awake===true
      for(let i=0;i<parcels.length;i++){
        const score=data.best?.[i]
        if(Number.isInteger(score) && score>0 && score<=(i===6?27:16)) this.best[i]=score
      }
      if(Number.isInteger(data.level) && parcels[data.level]) this.level=data.level
      if(Array.isArray(data.found)) this.found=new Set(data.found.filter(i=>Number.isInteger(i)&&toyNames[i]))
    } catch { /* Storage is optional in private browsing. */ }
  }
  save() {
    try { this.storage.setItem(progressKey, JSON.stringify({rules:4,awake:this.awake,level:this.extraMode?this.storyLevel:this.level,found:[...this.found],best:this.best})) }
    catch { /* Keep the collection in memory. */ }
  }
  // The pausable game clock also drives delivery and the next sheet.
  playMode(mode,t,level=this.level){
    if(mode && (!this.awake || !['relax','mystery'].includes(mode))) return
    if(!this.extraMode) this.storyLevel=this.level
    this.extraMode=mode
    this.level=mode==='relax'?0:mode==='mystery'?choose([1,2,3,4]):level
    this.sheet(t,true)
  }
  get endless(){ return this.extraMode==='relax' }
  get nextLevel(){ return this.moreLayers ? this.level : (this.level+1)%parcels.length }
  get lowerLimit(){return 7}
  get moreLayers(){ return this.level>=5 && this.layer===1 }
  get lastStorySheet(){ return !this.extraMode && this.level===parcels.length-1 && !this.moreLayers }
  advanceIfReady(t,reduced=false) {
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
  sheet(t, first = false, fresh = false) {
    this.readyAt=-Infinity
    this.spreadMs=0
    const advancing = !first && Number.isFinite(this.claimAt)
    const uncover=advancing && this.moreLayers
    const level=!advancing ? this.level : this.extraMode==='mystery'
      ? choose([1,2,3,4].filter(n=>n!==this.level)) : this.nextLevel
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
    this.limit=uncover && this.level===5 ? this.lowerLimit : parcelLimits[this.level]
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
    this.total=this.prizes.length*9
    this.scoreKey=this.level
    this.preFlat=layout.flat
    for(const i of this.preFlat) this.popAt[i]=-1000000
    this.save()
    if (!first && !fresh && !advancing) this.sound('inflate',this.refillDelay(0)+this.cfg.motion.inflateMs)
  }
  // Preparing another level must not mutate the active board during the toy flight.
  makeLayout(level,uncover){
    const difficulty=level===0?0:level<3?1:2
    const cols=5+difficulty, rows=cols+1
    const cells=Array.from({length:cols*rows}, (_,i)=>({
      i, col:i%cols, row:Math.floor(i/cols),
      x:157+(i%cols)*156.55, y:554+Math.floor(i/cols)*156.55
    }))
    const material=this.endless ? 5 : this.extraMode==='mystery' ? 4 : [0,1,3][difficulty]
    const grid={level,difficulty,cols,rows,cells,material,giant:null}
    const hard=difficulty===2
    const left=Math.random()<.5
    const place=(toy,side)=>{
      const row=level===6 ? choose(side?[2,5]:[1,6]) : 1+Math.floor(Math.random()*(rows-2))
      const col=hard ? (side?1:5) : 1+Math.floor(Math.random()*(cols-2))
      const center=row*cols+col
      return {toy,center,cover:[center,...this.neighbors(center,cells)],reactAt:-Infinity,noteAt:-Infinity}
    }
    let [firstToy,other]=parcels[level]
    if(this.extraMode==='mystery'){
      const pool=toyNames.map((_,i)=>i)
      firstToy=choose(pool.filter(i=>i!==this.toy))
      other=choose(pool.filter(i=>i!==firstToy))
    }
    const primary=place(uncover?other:firstToy,left)
    const second=level===6 ? (uncover?place(parcels[6][2],!left):null)
      : hard && level!==5?place(other,!left):null
    const prizes=second?[primary,second]:[primary]
    const flat=new Set()
    const flatten=i=>flat.add(i)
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
      const bridge=maze?choose([24,31]):hard?(1+Math.floor(Math.random()*6))*7+3:-1
      const protectedPath=hard?[bridge-1,bridge,bridge+1]:[]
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
    for(const p of prizes) p.spot=choose(p.cover.filter(i=>!flat.has(i)))
    return {grid,primary,second,left,flat}
  }
  get totalMoves(){return this.firstMoves+this.moves}
  get openedCover() {
    return this.opened(this)
  }
  opened(p){
    if(!p.cover.some(i=>this.isFlat(i) && !this.preFlat.has(i))) return 0
    return p.cover.filter(i=>this.isFlat(i)).length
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
  down(t,x,y,id) {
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
  available(i) {
    return !this.giant?.tiles.includes(i) && !this.isFlat(i) && !this.pending.has(i) && this.presses.get(i)?.id == null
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
    for(const j of this.neighbors(i)){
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
    if(this.giant?.tiles.includes(i)) return this.burstGiant(t,press)
    const wave=this.waves.get(i) || {hits:0}
    wave.hits++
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
      const b=this.cells[p.center]
      return Math.max(Math.abs(a.col-b.col),Math.abs(a.row-b.row))===2
    })
    const near=!hit && !!nearToy
    const prize=target || nearToy
    const bonus=press && !gold && hit && !this.opened(target)
    this.charge[i]=0
    this.lastPocket=i
    this.pending.delete(i)
    if (press && !this.endless && !Number.isFinite(this.claimAt)) this.moves++
    super.pop(i,t,press,Math.min(9,wave.hits))
    if(press || wave.hits>1) this.sound('filmSnap',i,power,2*a.col/(this.cols-1)-1,press?1:0)
    if(gold || t-this.lastFold>190){
      this.lastFold=t
      this.sound('carton',gold?1:press?.silver ? .46 : .28)
    }
    const left=this.cells.length-this.count
    this.rings.push({i,t,power,manual:!!press,chain:press?.chain || wave.hits})
    if(hit && this.claimAt===-Infinity){
      target.reactAt=t
      // A cascade is one discovery, not a new message for every bubble.
      if(t-this.hitNoticeAt>=3000) this.hitNoticeAt=t
    }
    if (gold && (press || this.difficulty)) {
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
    } else if (press) {
      this.transfer(i,t,bonus?2:1)
      if(bonus && this.streams.some(s=>s.from===i && s.added===2)) this.bonusAt=t
    }
    // Resolve the last hit of this wave only, even with simultaneous fingers.
    if(!press && wave.hits>=5 && ![...this.waves.values()].includes(wave)){
      this.aftershock={i,t,hits:wave.hits}
      this.sound('waveEnd',wave.hits)
    }
    for(const j of this.neighbors(i)){
      if(!this.difficulty && this.isGold(j) && !this.neighbors(j).some(k=>!this.isFlat(k) && !this.pending.has(k))) this.charge[j]=0
    }
    if (this.total && this.claimAt===-Infinity && this.progressCount===this.total) {
      if(this.giant && !this.moreLayers){
        if(!this.finishing){
          this.cancelHolds(t)
          this.finalAt=Math.max(t,...this.pending.values())
          this.retryAt=Infinity
        }
      }else this.claim(t)
    } else if (this.claimAt===-Infinity && (hit || near)) {
      if(near) this.nearAt=t
      // Keep the visible note and sound on the same pocket during a wave.
      if(press || t-this.hintAt>=230){
        this.hintAt=t
        if(hit) this.note(t,prize,i,i===prize.spot?'toy':'toyHit')
        else this.sound('toyNear',prize.toy)
      }
    }
    if(this.exhausted) {
      this.cancelHolds(t)
      if(!this.pending.size) this.retryAt=t+430
    }
    if (!left) {
      this.complete=true
      this.finishAt=t
      if (t>=this.arrival) this.sound('win')
    }
  }
  claim(t){
    if(this.endless || (this.level===5 && this.moreLayers)) this.underlay=this.makeLayout(this.nextLevel,this.moreLayers)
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
      this.stamp=stampRank(size,this.totalMoves)
      this.stampPending=true
    }
    const fresh=!this.found.has(this.toy)
    this.newStickers=this.prizes.filter(p=>!this.found.has(p.toy)).map(p=>p.toy)
    for(const p of this.prizes) this.found.add(p.toy)
    this.save()
    this.prizePending=true
    this.setComplete=fresh && (this.toy===2 || this.toy===3)
  }
  burstGiant(t,press){
    const a=this.giant
    if(!press || a.air<3) return
    if(!this.endless && !this.finishing) this.moves++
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
      const p=choose(this.prizes.filter(p=>this.opened(p)<9))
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
