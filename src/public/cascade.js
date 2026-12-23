import { Game } from './game.js'

export const toyNames = ['Vịt phi công','Mèo mun','Cún đốm','Chuông vàng','Hộp nhạc','Tàu hỏa','Tên lửa']
export const materials = ['Bạc','Ngọc','Mật ong','Pha lê']
export const filmArea = { x:339, y:1158, w:850, h:948 }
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
        const score=data?.best?.[n]
        if (Number.isInteger(score) && score>0 && score<=n) this.best[n]=score
      }
      if (Number.isSafeInteger(data?.level) && data.level >= 0) this.level = data.level
      if (Array.isArray(data?.found)) this.found = new Set(data.found.filter(i => Boolean(toyNames[i])))
    } catch { /* Storage is optional in private browsing. */ }
  }
  save() {
    try { this.storage.setItem(progressKey, JSON.stringify({level:this.level,found:[...this.found],best:this.best})) }
    catch { /* Keep the collection in memory. */ }
  }
  sheet(t, first = false) {
    if (!first && Number.isFinite(this.claimAt)) this.level++
    this.moves=0
    this.lastPocket=null
    this.arrival=Infinity
    this.delivered=this.found.size
    this.firstGold=true
    this.cols = 5 + this.level % 3
    this.rows = this.cols + 1
    this.material = Math.floor(this.level/3) % materials.length
    const n = this.cols * this.rows
    this.cells = Array.from({length:n}, (_,i)=>({
      i, col:i%this.cols, row:Math.floor(i/this.cols),
      x:157+(i%this.cols)*156.55, y:554+Math.floor(i/this.cols)*156.55
    }))
    this.reset(t)
    this.pending = new Map()
    this.complete = this.sweeping = false
    this.star = this.secret = -1
    this.moveAt = t + (first ? 400 : this.refillDelay(0)+this.cfg.motion.inflateMs)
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
    if (!first) this.sound('inflate',this.moveAt-t)
  }
  get openedCover() {
    return this.cover.filter(i=>this.isFlat(i)).length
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
    super.down(t,x,y,id)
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
  relocate(t) {
    if ([this.star,this.secret].some(i=>this.presses.get(i)?.id!=null)) return
    const candidates=this.cells.map(c=>c.i).filter(i=>this.available(i) && i!==this.star &&
      this.neighbors(i).some(j=>this.available(j)))
    if (!candidates.length) {
      if (this.star !== -1 && !this.neighbors(this.star).some(i=>!this.isFlat(i))) {
        this.star=this.secret=-1
      }
      this.moveAt=t+400
      return
    }
    const hints=this.firstGold ? candidates.filter(i=>this.cover.includes(i)) : []
    this.star=choose(hints.length ? hints : candidates)
    this.firstGold=false
    this.secret=this.cells.length-this.count>this.cells.length*.2 ?
      choose(this.neighbors(this.star).filter(i=>this.available(i))) : -1
    this.movedAt=t
    this.moveAt=t+3000+Math.random()*1000
  }
  pop(i,t,press=null) {
    if (this.isFlat(i)) return
    this.pending.delete(i)
    this.lastPocket=i
    if (press && !Number.isFinite(this.claimAt)) this.moves++
    super.pop(i,t,press)
    const left=this.cells.length-this.count
    this.rings.push({i,t,chain:press?.chain || 1})
    if (press && i===this.secret) {
      this.sweeping=true
      this.star=this.secret=-1
      this.pending.clear()
      this.cancelHolds(t)
      const a=this.cells[i]
      for (const c of this.cells) if (!this.isFlat(c.i))
        this.pending.set(c.i,t+85*Math.hypot(c.col-a.col,c.row-a.row))
      this.sound('clear')
    } else if (i===this.star) {
      const around=this.neighbors(i).filter(j=>j!==this.secret && this.available(j))
      const total=Math.min(around.length,2+Math.floor(Math.random()*2))
      for(let k=0;k<total;k++) {
        const useful=around.filter(j=>this.cover.includes(j))
        const j=choose(useful.length ? useful : around)
        around.splice(around.indexOf(j),1)
        this.pending.set(j,t+105*(k+1))
      }
      this.star=-1
      this.moveAt=t+1100
    }
    if (left<=this.cells.length*.2) this.secret=-1
    if (this.claimAt===-Infinity && this.openedCover===this.cover.length) {
      this.claimAt=t
      this.noteAt=-Infinity
      this.arrival=t+1460
      const size=this.cells.length
      if (this.moves>0) this.best[size]=Math.min(this.best[size]??Infinity,this.moves)
      const fresh=!this.found.has(this.toy)
      this.found.add(this.toy)
      this.save()
      this.sound('prize',this.toy,fresh && (this.toy===2 || this.toy===5))
    } else if (i===this.spot) this.note(t)
    if (!left) {
      this.complete=true
      this.finishAt=t
      this.star=this.secret=-1
      if (t>=this.arrival) this.sound('win')
    }
  }
  chestLabel(t) {
    const count=t<this.arrival ? this.delivered : this.found.size
    return count && this.found.has(0) ? count+'/'+toyNames.length : ''
  }
  update(t) {
    super.update(t)
    if (!this.pending) return
    for (const [i,due] of this.pending) if (due<=t) {
      if (this.presses.get(i)?.id!=null) {
        this.sound('release',i,0)
        this.presses.delete(i)
      }
      this.pop(i,t)
    }
    this.rings=this.rings.filter(r=>t-r.t<450)
    if (!this.sweeping && !this.complete && t>=this.moveAt) this.relocate(t)
  }
}
