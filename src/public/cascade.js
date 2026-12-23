import { Game } from './game.js'

export const toyNames = ['Vịt phi công','Mèo mun','Cún đốm','Chuông vàng','Hộp nhạc','Tàu hỏa','Tên lửa']
export const materials = ['Bạc','Ngọc','Mật ong','Pha lê']
// The film, pointer projection and reward effects share this 1530 × 2720 frame.
export const filmArea = { x:340, y:886, w:850, h:948 }
const choose = arr => arr[Math.floor(Math.random()*arr.length)]
const progressKey = 'boc-boc.collection.v1'

export class Cascade extends Game {
  constructor(cfg, sound, storage, reload = false) {
    super(cfg, sound)
    this.storage = storage
    this.level = 0
    this.found = new Set()
    this.best = {}
    try {
      if (reload) {
        storage?.removeItem(progressKey)
        return
      }
      const data = JSON.parse(storage.getItem(progressKey))
      for (const n of [30,42,56]) {
        const score=data?.rules===2 ? data.best?.[n] : undefined
        if (Number.isInteger(score) && score>0 && score<=n) this.best[n]=score
      }
      if (Number.isSafeInteger(data?.level) && data.level >= 0) this.level = data.level
      if (Array.isArray(data?.found)) this.found = new Set(data.found.filter(i => Boolean(toyNames[i])))
    } catch { /* Storage is optional in private browsing. */ }
  }
  save() {
    try { this.storage.setItem(progressKey, JSON.stringify({rules:2,level:this.level,found:[...this.found],best:this.best})) }
    catch { /* Keep the collection in memory. */ }
  }
  sheet(t, first = false) {
    if (!first && Number.isFinite(this.claimAt)) this.level++
    this.moves=0
    this.lastPocket=null
    this.arrival=Infinity
    this.rollAt=this.revealAt=this.liftAt=Infinity
    this.prizePending=false
    this.rollRow=-1
    this.crushedAt=new Map()
    this.delivered=this.found.size
    this.streams=[]
    this.reactAt=this.hintAt=this.bonusAt=this.nearAt=-Infinity
    this.cols = 5 + this.level % 3
    this.limit=[12,16,20][this.level%3]
    this.retryAt=Infinity
    this.rows = this.cols + 1
    this.material = Math.floor(this.level/3) % materials.length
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
    this.waveAt = first ? -Infinity : t
    this.claimAt = this.noteAt = this.finishAt = -Infinity
    this.rings = []
    this.toy = toyNames.findIndex((_,i)=>!this.found.has(i))
    if (this.toy < 0) this.toy = this.level % toyNames.length
    const col = Math.floor(Math.random()*(this.cols-2))
    const row = Math.floor(Math.random()*(this.rows-2))
    this.center = (row+1)*this.cols+col+1
    this.cover = [this.center,...this.neighbors(this.center)]
    this.spot = choose(this.cover)
    this.save()
    if (!first) this.sound('inflate',this.refillDelay(0)+this.cfg.motion.inflateMs)
  }
  get openedCover() {
    return this.cover.filter(i=>this.isFlat(i)).length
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
    if(this.exhausted || Number.isFinite(this.claimAt)) return
    // A queued pocket already belongs to the free wave.
    if(this.cells.some(c=>this.pending.has(c.i) && Math.hypot(x-c.x,y-c.y)<=78)) return
    super.down(t,x,y,id)
    if(this.exhausted || Number.isFinite(this.claimAt)) {
      this.cancelHolds(t)
      return
    }
    for (const press of this.presses.values()) if (press.id===id && this.count===this.cells.length-1) press.duration=this.cfg.pressMs+200
    if (this.rubs.get(this.spot)?.id===id) this.note(t)
  }
  note(t) {
    this.noteAt=t
    this.sound('toy',this.toy)
  }
  available(i) {
    return !this.isFlat(i) && !this.pending.has(i) && this.presses.get(i)?.id == null
  }
  isGold(i) {
    return this.charge[i]===3 && !this.isFlat(i)
  }
  transfer(i,t,amount=1) {
    let highest=0
    for(const j of this.neighbors(i)){
      if(this.isFlat(j) || this.pending.has(j) || this.isGold(j)) continue
      // An isolated pocket has nothing left to detonate.
      if(!this.neighbors(j).some(k=>!this.isFlat(k) && !this.pending.has(k))) continue
      const added=Math.min(amount,3-this.charge[j])
      this.charge[j]+=added
      this.chargedAt[j]=t
      this.streams.push({from:i,to:j,t,added})
      highest=Math.max(highest,this.charge[j])
    }
    if(highest) this.sound('airTransfer',highest)
  }
  pop(i,t,press=null) {
    if (this.isFlat(i) || (press && this.exhausted)) return
    const gold=this.isGold(i)
    const hit=this.cover.includes(i)
    const bonus=press && !gold && hit && !this.openedCover
    const a=this.cells[i], b=this.cells[this.center]
    const near=press && Math.max(Math.abs(a.col-b.col),Math.abs(a.row-b.row))===2
    this.charge[i]=0
    this.pending.delete(i)
    this.lastPocket=i
    if (press && !Number.isFinite(this.claimAt)) this.moves++
    super.pop(i,t,press)
    const left=this.cells.length-this.count
    this.rings.push({i,t,chain:press?.chain || 1})
    if (press && gold) {
      const targets=this.neighbors(i).filter(j=>this.available(j))
      targets.slice(0,5).forEach((j,k)=>this.pending.set(j,t+95*(k+1)))
      if(targets.length) this.sound('cascade')
    } else if (press) {
      this.transfer(i,t,bonus?2:1)
      if(bonus && this.streams.some(s=>s.from===i && s.added===2)) this.bonusAt=t
    }
    for(const j of this.neighbors(i)){
      if(this.isGold(j) && !this.neighbors(j).some(k=>!this.isFlat(k) && !this.pending.has(k))) this.charge[j]=0
    }
    if (this.claimAt===-Infinity && this.openedCover===this.cover.length) {
      this.claimAt=t
      this.noteAt=-Infinity
      this.cancelHolds(t)
      this.rollAt=Math.max(t+310,...this.pending.values())
      this.revealAt=this.rollAt+1350
      this.liftAt=this.revealAt+460
      this.arrival=this.liftAt+1000
      const size=this.cells.length
      if (this.moves>0) this.best[size]=Math.min(this.best[size]??Infinity,this.moves)
      const fresh=!this.found.has(this.toy)
      this.found.add(this.toy)
      this.save()
      this.prizePending=true
      this.setComplete=fresh && (this.toy===2 || this.toy===5)
    } else if (this.claimAt===-Infinity && (hit || near)) {
      if(hit || this.openedCover){
        this.reactAt=t
        this.reactStrength=hit ? (press?1:.75) : .38
      }
      if(near) this.nearAt=t
      // Rapid free pops share one audible response. Keep the replayable note.
      if(i===this.spot) this.noteAt=t
      if(press || t-this.hintAt>=230){
        this.hintAt=t
        if(i===this.spot) this.note(t)
        else this.sound(near?'toyNear':'toyHit',this.toy)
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
  rollEdge(p) { return filmArea.y-32+p*1140 }
  rollRadius(p) { return (48+52*Math.sqrt(p))*Math.min(1,p*22,(1-p)*9) }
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
    return count && this.found.has(0) ? count+'/'+toyNames.length : ''
  }
  update(t) {
    super.update(t)
    if (!this.pending) return
    if(this.prizePending && t>=this.revealAt){
      this.prizePending=false
      this.sound('prize',this.toy,this.setComplete,this.arrival-this.revealAt)
    }
    const roll=this.rollProgress(t)
    for (const [i,due] of this.pending) if (due<=t) {
      if (this.presses.get(i)?.id!=null) {
        this.sound('release',i,0)
        this.presses.delete(i)
      }
      this.pop(i,t)
    }
    if(roll>0) this.crushRow(t,roll)
    this.rings=this.rings.filter(r=>t-r.t<450)
    this.streams=this.streams.filter(s=>t-s.t<270)
  }
}
