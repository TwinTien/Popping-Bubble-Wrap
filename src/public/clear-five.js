// Zero-based row and column. Colored pockets have no direction.
const clearSquare=['##','##']
function clearSheet(title,cols,difficulty,limit,gold,prizes,colors,holes=[],guide=[]){
  return {title,cols,difficulty,limit,gold,silver:Math.ceil((gold+limit)/2),
    items:prizes.map(([toy,y,x])=>[toy,y,x,clearSquare]),guide,
    colors,flat:holes.map(([r,c])=>r*cols+c),pair:[],firm:[]}
}
// Only the standalone Clear-5 preview opts into these rules.
export const clearMode=globalThis.packed?.config?.clearFive===true
export const clearChains=[8,12,10,12,12]
export const clearBoards=[
  clearSheet('Bụp một hơi',5,0,21,15,[[0,2,1]],[[1,2],[4,1],[4,3]],[],[2,7]),
  clearSheet('Nổ nối tiếp',5,0,18,13,[[1,1,2]],[[1,1],[2,2],[4,1],[4,3]],[],[7,6]),
  clearSheet('Chừa đường hơi',6,1,23,17,[[2,4,2]],[[1,1],[1,4],[3,2],[5,1],[5,4]],[[2,4],[4,1]]),
  clearSheet('Hai món quà',6,1,20,15,[[3,0,3],[4,4,1]],[[1,1],[2,2],[3,3],[4,2],[5,4]],[[0,0],[2,1],[4,4],[6,5]]),
  clearSheet('Cú bóp cuối',7,2,24,19,[[5,1,1],[6,5,4]],[[1,1],[1,5],[2,3],[3,4],[4,1],[5,5],[6,2]],[[0,4],[2,5],[3,0],[4,2],[5,1],[7,3]])
]

export const clearRules={
  spawnArrow(t,exclude,origin){
    const a=this.cells[origin]
    const candidates=this.cells.filter(c=>this.available(c.i) && !this.arrows[c.i])
    const distance=c=>(c.row-a.row)**2+(c.col-a.col)**2
    candidates.sort((x,y)=>distance(x)-distance(y))
    const pick=candidates.find(c=>this.neighbors(c.i).some(j=>this.available(j)))
    if(pick)this.setArrow(pick.i,[1],t)
  },
  pumpArrows(i,t){
    let pumped=false
    for(const j of this.neighbors(i)){
      if(this.arrows[j]?.[0]!==1 || this.pending.has(j) || this.isFlat(j))continue
      this.setArrow(j,[2],t)
      this.streams.push({from:i,to:j,t,added:1})
      pumped=true
    }
    return pumped?4:0
  },
  fireArrows(i,ranks,t,wave){
    const a=this.cells[i]
    let fired=false
    for(const j of this.neighbors(i)){
      const b=this.cells[j]
      if(ranks[0]===1 && b.col!==a.col && b.row!==a.row)continue
      if(!this.available(j))continue
      this.waves.set(j,wave)
      this.pending.set(j,t+this.cfg.directional.waveMs)
      fired=true
    }
    if(fired)this.sound('cascade')
  }
}

export function clearCaption(game,t){
  const left=game.bubblesLeft
  if(!left && game.result)return '★'.repeat(game.result.stars)+'☆'.repeat(3-game.result.stars)+' · ×'+game.bestChain
  if(t-game.chainStarAt<1250)return '★ Chuỗi '+game.bestChain+' bóng!'
  if(game.exhausted)return 'Còn '+left+' bóng'
  if(game.guiding || !game.moves)return 'Bóp hết '+left+' bóng'
  if(t-game.bonusAt<1500)return 'Thêm 2 lượt!'
  if(left<=3)return 'Còn '+left+' bóng cuối!'
  return game.pending.size?'Nổ lan! · Còn '+left:'Còn '+left+' bóng'
}

export function clearGuide(level,burst){
  if(level===0)return burst?'Bóp bóng vàng để nổ '+burst+' bóng!':'Bóp ô này để dồn hơi vào bóng xanh.'
  return burst?'Bóp một lần, nổ '+burst+' bóng!':'Bóp ở giữa để làm căng cả hai bóng.'
}
