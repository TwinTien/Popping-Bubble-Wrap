import { Game } from './game.js'

export const toyNames = ['Vịt cao su','Trống bỏi','Ếch lên cót','Lật đật','Thú ảo','Còi chim đất','Máy xếp hình']
export const materials = ['Bạc','Ngọc','Mật ong','Pha lê']
// The film, pointer projection and reward effects share this 1530 × 2720 frame.
export const parcelScale = 1.37
export const filmArea = {
  x:765-425*parcelScale, y:1360-474*parcelScale,
  w:850*parcelScale, h:948*parcelScale
}
export const parcels=[
  [0],[1],[2],[3],[4],[5,0],[6,1],[5,6]
]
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
    try {
      if (reload) {
        storage?.removeItem(progressKey)
        return
      }
      const data = JSON.parse(storage.getItem(progressKey))
      if(data?.rules!==3) return
      for(let i=0;i<parcels.length;i++){
        const score=data.best?.[i]
        if(Number.isInteger(score) && score>0 && score<=16) this.best[i]=score
      }
      if(Number.isInteger(data.level) && parcels[data.level]) this.level=data.level
      if(Array.isArray(data.found)) this.found=new Set(data.found.filter(i=>Number.isInteger(i)&&toyNames[i]))
    } catch { /* Storage is optional in private browsing. */ }
  }
  save() {
    try { this.storage.setItem(progressKey, JSON.stringify({rules:3,level:this.level,found:[...this.found],best:this.best})) }
    catch { /* Keep the collection in memory. */ }
  }
  // The pausable game clock also drives delivery and the next sheet.
  get moreLayers(){ return this.level===7 && this.layer===1 }
  advanceIfReady(t,reduced=false) {
    if(!Number.isFinite(this.arrival) || t<this.arrival+1100 || this.pending.size) return false
    this.sheet(t,false,true)
    this.spreadMs=reduced ? 0 : 820
    this.sound('inflate',820)
    if(this.exhausted) this.retryAt=t+this.spreadMs+430
    return true
  }
  spreadProgress(t) {
    if(!this.spreadMs) return 1
    const u=Math.max(0,Math.min(1,(t-this.startAt)/this.spreadMs))
    return u*u*(3-2*u)
  }
  sheet(t, first = false, fresh = false) {
    this.spreadMs=0
    const advancing = !first && Number.isFinite(this.claimAt)
    const uncover=advancing && this.moreLayers
    this.layer=uncover?2:1
    if (advancing && !uncover) this.level=(this.level+1)%parcels.length
    this.difficulty=this.level<2?0:this.level<5?1:2
    if(!uncover) this.moves=0
    this.arrival=Infinity
    this.rollAt=this.revealAt=this.liftAt=Infinity
    this.prizePending=false
    this.rollRow=-1
    this.crushedAt=new Map()
    this.delivered=this.found.size
    this.newStickers=[]
    this.streams=[]
    this.secondPending=false
    this.reactAt=this.hintAt=this.bonusAt=this.nearAt=-Infinity
    this.relayAt=-Infinity
    this.maxAir=5
    this.mega=this.highlights=null
    this.lastPocket=0
    this.cols=5+this.difficulty
    this.limit=[12,11,16][this.difficulty]
    this.retryAt=Infinity
    this.rows = this.cols + 1
    this.material = [0,1,3][this.difficulty]
    const n = this.cols * this.rows
    this.cells = Array.from({length:n}, (_,i)=>({
      i, col:i%this.cols, row:Math.floor(i/this.cols),
      x:157+(i%this.cols)*156.55, y:554+Math.floor(i/this.cols)*156.55
    }))
    this.reset(t)
    this.pending = new Map()
    this.complete = false
    this.charge = new Uint8Array(n)
    this.chargedAt = new Float64Array(n).fill(-Infinity)
    this.startAt = t
    this.waveAt = (first || fresh || advancing) ? -Infinity : t
    this.claimAt = this.noteAt = this.finishAt = -Infinity
    this.rings = []
    const hard=this.difficulty===2
    const left=Math.random()<.5
    const place=(toy,side)=>{
      const row=1+Math.floor(Math.random()*(this.rows-2))
      const col=hard ? (side?1:5) : 1+Math.floor(Math.random()*(this.cols-2))
      const center=row*this.cols+col
      return {toy,center,cover:[center,...this.neighbors(center)],reactAt:-Infinity,reactStrength:0,noteAt:-Infinity}
    }
    const [firstToy,other]=parcels[this.level]
    Object.assign(this,place(uncover?other:firstToy,left))
    this.second=hard && this.level!==7?place(other,!left):null
    this.prizes=this.second?[this,this.second]:[this]
    // Match the counters to the board without changing the reward sequence.
    this.prizeSlots=this.second && !left ? [this.second,this] : this.prizes
    this.total=this.prizes.length*9
    this.scoreKey=this.level
    this.preFlat=new Set()
    const flatten=i=>{
      this.preFlat.add(i)
      this.popAt[i]=-1000000
    }
    if(this.difficulty){
      const pick=list=>choose(list.filter(i=>!this.isFlat(i)))
      // Leave one intact bridge between the two halves of the Hard sheet.
      const bridge=hard?(1+Math.floor(Math.random()*6))*7+3:-1
      const protectedPath=hard?[bridge-1,bridge,bridge+1]:[]
      if(hard) for(const c of this.cells) if(c.col===3 && c.i!==bridge) flatten(c.i)
      for(const p of this.prizes){
        const edge=p.cover.slice(1).filter(i=>!protectedPath.includes(i))
        flatten(pick(edge))
        if(this.level>=3) flatten(pick(edge))
      }
      const outside=this.cells.map(c=>c.i).filter(i=>!protectedPath.includes(i) && !this.prizes.some(p=>p.cover.includes(i)))
      const goal=[0,0,5,6,7,11,12,14][this.level]
      while(this.preFlat.size<goal) flatten(pick(outside))
    }
    for(const p of this.prizes) p.spot=choose(p.cover.filter(i=>!this.isFlat(i)))
    this.save()
    if (!first && !fresh && !advancing) this.sound('inflate',this.refillDelay(0)+this.cfg.motion.inflateMs)
  }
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
    return this.limit-this.moves
  }
  get exhausted() {
    return this.remaining===0 && !Number.isFinite(this.claimAt)
  }
  refillDelay(row) {
    return (this.rows-1-row)*this.cfg.motion.refillRowMs
  }
  neighbors(i) {
    const a = this.cells[i]
    return this.cells.filter(b=>b.i!==i && Math.max(Math.abs(b.col-a.col),Math.abs(b.row-a.row))===1).map(b=>b.i)
  }
  point(x,y) {
    const u = (1530*x-filmArea.x)*this.cols/filmArea.w
    const v = (2720*y-filmArea.y)*this.rows/filmArea.h
    return [157+(u-.5)*156.55,554+(v-.5)*156.55]
  }
  down(t,x,y,id) {
    if(this.spreadProgress(t)<1 || this.exhausted || Number.isFinite(this.claimAt)) return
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
  note(t,p=this,cell=p.spot) {
    p.noteCell=cell
    p.noteAt=t
    this.sound('toy',p.toy)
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
    return !this.isFlat(i) && !this.pending.has(i) && this.presses.get(i)?.id == null
  }
  isGold(i) {
    return this.charge[i]>=3 && !this.isFlat(i)
  }
  hasSheetMotion(t) {
    // A popped press remains as a record of the tear after its preview expires.
    return !!this.preview(t) || this.rubs.size > 0 || t-this.waveAt < 1200 ||
      t-this.lastSnap < 1600 || this.pending.size > 0 || this.rings.length > 0 ||
      this.streams.length > 0 || (Number.isFinite(this.claimAt) && t<this.arrival+60)
  }
  canReuseSheet(t) {
    return !Number.isFinite(this.claimAt) && !this.charge.some(n=>n>=3) &&
      this.prizes.every(p=>t-p.noteAt>=650 && t-p.reactAt>=390 &&
        !(t-p.reactAt>=600 && (t-p.reactAt-600)%3200<580))
  }
  transfer(i,t,amount=1) {
    let highest=0
    for(const j of this.neighbors(i)){
      if(this.isFlat(j) || this.pending.has(j) || this.charge[j]>=this.maxAir) continue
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
    if (press && !Number.isFinite(this.claimAt)) this.moves++
    super.pop(i,t,press)
    const left=this.cells.length-this.count
    this.rings.push({i,t,power,chain:press?.chain || 1})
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
        this.pending.set(j,t+(this.difficulty?72:95)*(k+1))
      })
      if(targets.length) this.sound('cascade')
    } else if (press) {
      this.transfer(i,t,bonus?2:1)
      if(bonus && this.streams.some(s=>s.from===i && s.added===2)) this.bonusAt=t
    }
    for(const j of this.neighbors(i)){
      if(!this.difficulty && this.isGold(j) && !this.neighbors(j).some(k=>!this.isFlat(k) && !this.pending.has(k))) this.charge[j]=0
    }
    if (this.claimAt===-Infinity && this.progressCount===this.total) {
      this.claimAt=t
      this.noteAt=-Infinity
      this.cancelHolds(t)
      this.rollAt=Math.max(t+310,...this.pending.values())
      this.revealAt=this.rollAt+1350
      this.liftAt=this.revealAt+460
      this.arrival=this.liftAt+1000+(this.second?650:0)
      this.secondPending=!!this.second
      const size=this.scoreKey
      if (!this.moreLayers && this.moves>0) this.best[size]=Math.min(this.best[size]??Infinity,this.moves)
      const fresh=!this.found.has(this.toy)
      this.newStickers=this.prizes.filter(p=>!this.found.has(p.toy)).map(p=>p.toy)
      for(const p of this.prizes) this.found.add(p.toy)
      this.save()
      this.prizePending=true
      this.setComplete=fresh && (this.toy===2 || this.toy===5)
    } else if (this.claimAt===-Infinity && (hit || near)) {
      if(hit || this.opened(prize)){
        prize.reactAt=t
        prize.reactStrength=hit ? (press?1:.75) : .38
      }
      if(near) this.nearAt=t
      // Rapid free pops share one audible response. Keep the replayable note.
      if(i===prize.spot){
        prize.noteCell=i
        prize.noteAt=t
      }
      if(press || t-this.hintAt>=230){
        this.hintAt=t
        if(i===prize.spot) this.note(t,prize)
        else this.sound(near?'toyNear':'toyHit',prize.toy)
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
    if(this.prizePending && t>=this.revealAt){
      this.prizePending=false
      this.sound('prize',this.toy,this.setComplete,this.arrival-this.revealAt)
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
    if(roll>0 && !this.pending.size) this.crushRow(t,this.rollProgress(t))
    this.rings=this.rings.filter(r=>t-r.t<450)
    this.streams=this.streams.filter(s=>t-s.t<270)
  }
}
