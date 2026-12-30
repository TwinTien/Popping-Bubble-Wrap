// Zero-based row and column. Colored pockets have no direction.
const clearSquare=['##','##']
function clearSheet(title,cols,difficulty,limit,gold,prizes,colors,holes=[],guide=[]){
  return {title,cols,difficulty,limit,gold,silver:Math.ceil((gold+limit)/2),
    items:prizes.map(([toy,y,x])=>[toy,y,x,clearSquare]),guide,
    colors,flat:holes.map(([r,c])=>r*cols+c),pair:[],firm:[]}
}
export const chapter50=['Bóp sạch']
export const boards50=[
  clearSheet('Bụp một hơi',5,0,16,13,[[0,2,1]],[[1,2],[4,1],[4,3]],[],[2,7]),
  clearSheet('Nổ nối tiếp',5,0,12,11,[[1,1,2]],[[1,1],[2,2],[4,1],[4,3]],[],[7,6]),
  clearSheet('Chừa đường hơi',6,1,17,15,[[2,4,2]],[[1,1],[1,4],[3,2],[5,1],[5,4]],[[2,4],[4,1]]),
  clearSheet('Hai món quà',6,1,16,15,[[3,0,3],[4,4,1]],[[1,1],[2,2],[3,3],[4,2],[5,4]],[[0,0],[2,1],[4,4],[6,5]]),
  clearSheet('Cú bóp cuối',7,2,19,17,[[5,1,1],[6,5,4]],[[1,1],[1,5],[2,3],[3,4],[4,1],[5,5],[6,2]],[[0,4],[2,5],[3,0],[4,2],[5,1],[7,3]])
]
