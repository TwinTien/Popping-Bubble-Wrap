import {readFileSync,writeFileSync} from 'node:fs'
import {boards50,chapter50,lessons50} from '../public/campaign50.js'
import assert from 'node:assert/strict'
import {Cascade,storyParcels,goldLimits,silverLimits,toySets} from '../public/cascade.js'
const read=name=>readFileSync(new URL('../public/'+name,import.meta.url),'utf8')
const cfg=JSON.parse(read('tuning.json'))
assert.equal(storyParcels.length,50)
let seed=23
Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
let rows=['# Bóc Bóc! · 50 màn','Bóp như ngoài đời, phóng đại cảm giác căng và nổ. Ba bài hướng dẫn nằm trong chương đầu. Màn 1 có một món. Ba lần chỉ tay giúp phân biệt tiếng bóng nổ, nốt nhạc khi ở gần và bóng mờ khi trúng. Người chơi tự bóp ba ô còn lại. Màn 2 dồn hơi ba lần từ ×3 lên ×5, ×7, ×9 rồi bóp bóng màu để nổ chín ô và mở quà. Màn 3 đếm ngược 3, 2, 1 trên nắp và thanh dưới để tạo bóng màu. Bóp dưới bóng màu để mở rộng tầm ngang, sau đó nổ 5 bóng với 1 lượt. Màn 1 và 3 tiếp tục hiện số ô cần mở sau khi bàn tay rút đi. Người chơi tự chọn ô tiếp theo. Số × trên bóng dự báo tổng số bóng nổ trong một lượt, khác với bộ đếm trên nắp. Bỏ qua chỉ áp dụng cho bài hiện tại. Kiện đầu tự mở. Sau mỗi lần thắng màn 1–49, kiện kế tiếp trượt lên và rung nhẹ chờ người chơi kéo dao sang phải. Màn 50 hiện sao và mở hai chế độ phụ. Bơm lại và mở lớp dưới trong cùng kiện không yêu cầu cắt lại. Mỗi chương có bảy món riêng.','Các số lượt thử là khoảng kết quả qua 20 lần mô phỏng biết sẵn vị trí, chưa đo độ khó với người chơi mới. Nhận 1 sao khi tìm đủ đồ chơi, thêm 1 sao nếu số lượt đã dùng không vượt mốc trong bảng và thêm 1 sao khi một lần bóp đạt chuỗi yêu cầu. Màn 1 chưa dồn hơi nên sao thứ ba cần ≤ 7 lượt. Với kiện hai lớp, cộng lượt và lấy chuỗi lớn nhất của cả hai lớp. Bơm lại đặt lại chuỗi. Số × dự báo và bóng tự nổ lúc cuộn không tính. Bảng chọn lưu ván nhiều sao nhất, ưu tiên ít lượt nếu bằng sao. Mục tiêu chuỗi của từng màn nằm trong campaignChains ở src/public/campaign50.js.']
rows.push('','Khi bơm, mỗi bóng màu thử cả bốn trục và chọn hướng phá được nhiều ô nhất, tính cả nổ lan. Nếu bằng nhau, ưu tiên trục nối với bóng vừa bóp. Khi không tăng thêm được số ô, bản xem trước hiện MAX.','', 'Bóng có vân cần giữ 490 ms. Bóp trực tiếp cạnh bóng màu để truyền hai lần hơi. Cặp tim nổ cùng nhau sau 230 ms. Ô xẹp sẵn cắt đường hơi. Hai lớp dùng chung lượt, bơm lại về lớp đầu.','Màn 41, 44, 46, 48 và 50 có hai lớp. Màn 50 mở Vô tận và Bí ẩn. Kiện phụ và kiện mỗi ngày nằm ngoài 50 màn.','','## Gợi ý khi chơi thử','Ghi số lần phải thử lại, lúc người chơi nhận ra cách dồn hơi và số lượt dư. Ưu tiên kiểm tra màn 10, 29, 39, 40 và 49. Nếu hay thua trước khi nghe thấy đồ chơi, thử nới 1–2 lượt.','Chỉnh dữ liệu trong src/public/campaign50.js. Từ src chạy `node tools/check-50.mjs` để cập nhật bảng này, rồi `npm run build` để xuất HTML. Dùng `npm run dev` để chơi trực tiếp từ src/public. Lưu nhận xét riêng vì bảng này được tạo lại tự động.')
rows.push('', '## Bản hoàn thiện 50 màn', '',
 'Chạm nhanh để bóp bóng thường. Giữ cạnh bóng màu để xem trước luồng hơi, kéo ngón ra trước khi nổ để hủy. Với ô có vân cần giữ đủ lâu. Khi sắp sinh bóng màu ngẫu nhiên hoặc kích hoạt tim đôi, tạm ẩn dự báo chưa chắc chắn.',
 'Chuỗi từ 5 bóng tạo sóng trên tấm xốp. Nắp thùng, âm trầm và nhịp rung phản ứng theo độ lớn chuỗi. Chế độ giảm chuyển động bỏ rung hình. Đồ chơi phản ứng theo nhóm khi lộ ra trước khi bay vào hộp.',
 'Mở Tạm dừng để chọn tay trái hoặc phải. Kéo kính lúp lên để đưa hàng trên xuống, kéo ngang để đưa cột xa về gần. Chạm nút để về giữa. Chế độ giữa vẫn kéo kính lúp để thu phóng.',
 'Mỗi chương tối đa 30 sao. Kỷ lục chuỗi tính khi thắng với chuỗi từ 5 bóng. Kiện mỗi ngày đếm các ngày hoàn thành trong tuần từ thứ Hai theo giờ Việt Nam. Chơi lại trong ngày chỉ cải thiện kỷ lục. Bản Quick không lưu tiến trình sau tải lại.',
 'Giảm số lần vẽ lúc chờ rọc, giảm tần suất cập nhật lúc nghỉ và giới hạn bộ nhớ đệm của bóng xẹp. Cần đo nhiệt độ và pin trên điện thoại thật.')
// Exercise real pointer events, skipping only the current lesson.
const events=[]
const lesson=new Cascade(cfg,name=>events.push(name))
lesson.enableTutorial()
for(const level of [0,1,2]){
 lesson.playMode('',0,level)
 assert(lesson.guiding)
 assert.equal(lesson.clues,null)
 for(let k=0;k<[3,4,5][level];k++){
   const i=lesson.guideTarget,c=lesson.cells[i],t=2000+k*2300
   const before=lesson.count,blast=lesson.forecast(i)
   const air=lesson.forecast(lesson.center)
   events.length=0
   lesson.down(t,c.x,c.y,1)
   lesson.up(t+600,1)
   for(let n=1;n<=18;n++)lesson.update(t+600+n*80)
   if(level===1&&k<3 || level===2&&k===3){
     assert(events.includes('airTransfer'))
     assert(lesson.forecast(lesson.center)>air)
     if(level===1)assert.equal(lesson.forecast(lesson.center),[5,7,9][k])
   }
   if(level===1&&k===3 || level===2&&k===4){
     assert.equal(blast,level===1?9:5)
     assert.equal(lesson.count-before,blast)
   }
   if(level===0){
     assert.equal(lesson.prizes.length,1)
     assert.equal(events.includes('toyNear'),k===1)
     if(k===1)assert.equal(lesson.noteCell,i)
     assert.equal(lesson.openedCover,k===2?1:0)
     assert.equal(lesson.guiding,k<2)
   }
 }
 assert.equal(lesson.guiding,false)
 assert.equal(lesson.secondHint,level!==1)
 assert.equal(lesson.total-lesson.progressCount,[3,0,2][level])
 assert.equal(lesson.guideTarget,null)
 lesson.dismissTutorial(15000)
 assert.equal(lesson.secondHint,false)
 if(level!==1){
   const i=lesson.goldRims.at(-1),c=lesson.cells[i]
   lesson.down(15500,c.x,c.y,1)
   lesson.up(16100,1)
   lesson.update(16700)
   assert(lesson.isFlat(i))
 }
}
assert(!read('rewards.js').includes('clueShadow'))
const failures=[]
const books=chapter50.map(()=>new Set())
for(let l=0;l<50;l++){
 const entry=boards50[l-3],book=Math.floor(l/10),results=[],g=new Cascade(cfg,()=>{})
 if(l%10===0)rows.push('','## '+(book+1)+' · '+chapter50[book],'','| Màn | Tên | Độ khó | Lưới | Món theo lớp | Vân / Cặp / Xẹp | Lượt | Lượt tối đa / Chuỗi tối thiểu | Lượt thử |','|---|---|---|---|---|---|---|---|---|')
 let limit,gold,silver,names,size,chainTarget
 for(let attempt=0;attempt<20;attempt++){
  g.enableTutorial()
  g.playMode('',0,l)
  assert.equal(g.level,l)
  assert.equal(g.limit,entry?.limit??[cfg.distanceTutorial.limit,11,10][l])
  limit=g.limit
  gold=g.distanceLevel?.gold??goldLimits[l]
  chainTarget=g.chainTarget
  silver=g.moveTarget
  assert.equal(silver,entry?Math.min(entry.cost+2,silverLimits[l]):g.distanceLevel?.silver??silverLimits[l])
  names=g.names
  size=g.cols+'×'+g.rows
  assert(gold<silver && silver<limit)
  let t=1500
  assert.equal(g.book,book)
  for(const b of entry?.lower?[entry,entry.lower]:[entry]){
   for(const p of g.prizes) books[book].add(p.toy)
   const targets=g.prizes.flatMap(p=>p.cover)
   assert.equal(new Set(targets).size,targets.length,'overlap '+(l+1))
   if(b){
    assert.equal(g.cols,b.cols)
    for(const [y,x,axis] of b.colors)assert(y<g.rows && x<g.cols && axis>=0 && axis<=3,'vent '+(l+1))
    for(const [,row,col,mask] of b.items)assert(row+mask.length<=g.rows && col+mask[0].length<=g.cols,'bounds '+(l+1))
    for(const i of [...targets,...b.firm,...b.pair,...b.colors.map(([y,x])=>g.cols*y+x)])assert(g.cells[i]&&!g.preFlat.has(i),'flat conflict '+(l+1)+' at '+i)
   }
   for(let k=0;k<35&&!Number.isFinite(g.claimAt)&&!g.exhausted;k++){
    const opts=targets.filter(i=>!g.isFlat(i))
    const i=g.guideTarget!=null&&g.guiding?g.guideTarget:opts.find(i=>g.arrows[i])??opts[0]
    const c=g.cells[i]
    if(!c)break
    g.down(t,c.x,c.y,1);g.up(t+600,1)
    for(let z=0;z<20;z++)g.update(t+=110)
   }
   if(!Number.isFinite(g.claimAt)){failures.push(l+1);break}
   if(g.moreLayers){t=g.arrival+2200;const used=g.moves;assert(g.advanceIfReady(t));assert.equal(g.moves,used);assert.equal(g.layer,2);t+=1600}
  }
  assert.equal(g.result.stars,1+Number(g.totalMoves<=silver)+Number(l===0?g.totalMoves<=gold:g.bestChain>=g.chainTarget))
  assert.equal(g.result.chain,g.bestChain)
  results.push(g.moves)
  if(l===49)assert(g.lastStorySheet && g.awake)
  else{
   assert(g.advanceIfReady(g.arrival+2200))
   assert.equal(g.level,l+1)
   assert.equal(g.book,Math.floor((l+1)/10))
   assert.equal(g.moves,0);assert.equal(g.bestChain,0);assert.equal(g.result,null)
  }
 }
 assert.equal(limit,entry?.limit??[cfg.distanceTutorial.limit,11,10][l])
 assert.deepEqual(names,toySets[book].slice(1))
 const toys=b=>b.items.map(([i])=>names[i]).join(' + ')
 const counts=b=>[b.firm.length,b.pair.length/2,b.flat.length].join('/')
 const parts=entry?.lower?[entry,entry.lower]:[entry]
 rows.push('| '+[l+1,entry?.title||lessons50[l],entry?['Dễ','Vừa','Khó'][entry.difficulty]:'Hướng dẫn',size,entry?parts.map(toys).join(' → '):storyParcels[l].map(i=>names[i]).join(' + '),entry?parts.map(counts).join(' → '):'—',limit,silver+'/'+(chainTarget?'×'+chainTarget:'≤ 7 lượt'),Math.min(...results)+'–'+Math.max(...results)].join(' | ')+' |')
}
console.log('failed',failures.length,[...new Set(failures)])
assert.equal(failures.length,0)
assert.deepEqual(books.map(s=>s.size),[7,7,7,7,7])
if(!process.argv.includes('--test'))writeFileSync(new URL('../../Docs/POPPOP-50.md',import.meta.url),rows.join('\n')+'\n')
