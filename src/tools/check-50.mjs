import {source50} from './campaign50-engine.mjs'
import {boards50,chapter50,lessons50} from '../public/campaign50.js'
import {registerHooks} from 'node:module'
import {writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
registerHooks({load(url,ctx,next){if(url.endsWith('/public/cascade.js'))return {format:'module',source:source50('cascade.js'),shortCircuit:true};return next(url,ctx)}})
const {Cascade,storyParcels,goldLimits,silverLimits,toySets}=await import('../public/cascade.js')
const cfg=JSON.parse(source50('tuning.json'))
assert.equal(storyParcels.length,50)
// Reload restarts the run, but the bonus console must stay on the shelf.
{
 const map=new Map()
 const db={getItem:k=>map.get(k),setItem:(k,v)=>map.set(k,v),removeItem:k=>map.delete(k)}
 const old=new Cascade(cfg,()=>{},db)
 assert.equal(old.awake,false)
 old.awake=true
 old.album.pieces[2]=25;old.album.foils[2]=9;old.saveAlbum()
 const restored=new Cascade(cfg,()=>{},db,true)
 assert.equal(restored.album.pieces[2],25);assert.equal(restored.album.foils[2],9)
 old.save()
 for(let i=0;i<3;i++)assert.equal(new Cascade(cfg,()=>{},db,true).awake,true)
}
let seed=23
Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
let rows=['# Bóc Bóc! · 50 màn','Bóp như ngoài đời, phóng đại cảm giác căng và nổ. Ba bài đầu dùng tấm 3×4, mỗi bài 12 lượt. Sau hai lần chỉ tay, tự bóp sạch cả tấm kể cả khi đã tìm đủ đồ chơi. Bài 1 tập bóp và nghe tín hiệu, bài 2 dồn hơi, bài 3 tạo bóng màu. Sưu tập đủ 7 món của một chương sẽ mở một góc phòng trong Sổ tay. Khi hoàn thành kiện ngày, chạm vào thùng nhỏ để nghe thử món đầu của ngày mai. Từ nửa đêm giờ Việt Nam có thể mở kiện mới. Trong Sổ tay chạm vào món của bộ đã đủ để chơi, trống làm cả kệ nhảy theo. Sau vài lần bóp ngoài hướng dẫn có một tiếng bật giòn và tia sáng, không cộng điểm hay thay đổi số lượt. Mỗi ngày giao kiện thắp một trong 14 sao cửa sổ, không mất khi ngắt chuỗi. Hoàn thành kiện ngày liên tiếp 3 và 7 ngày mở thêm đèn và trăng vĩnh viễn. Người chơi có thể tự chọn ô hoặc làm theo gợi ý bóp dưới bóng màu để thêm hướng dọc rồi nổ 3 bóng trong một lượt. Màn 1 và 3 tiếp tục hiện số ô cần mở sau khi bàn tay rút đi. Người chơi tự chọn ô tiếp theo. Số × trên bóng dự báo tổng số bóng nổ trong một lượt, khác với bộ đếm trên nắp. Bỏ qua chỉ áp dụng cho bài hiện tại. Kiện đầu tự mở. Sau mỗi lần thắng màn 1–49, kiện kế tiếp trượt lên và rung nhẹ chờ người chơi kéo dao sang phải. Sau lớp cuối màn 50, máy Bóc Bóc! Pixel xuất hiện với 16 bóng. Bóp một bóng để dồn hơi cho các ô kề cạnh. Nhận hơi lần thứ ba thì bóng tự nổ. Nổ hết sẽ tự bơm lại. Chọn Tiếp tục để xem bộ sưu tập và hai chế độ phụ. Máy nằm riêng ở kệ Đồ điện tử, không tính vào 35 món. Bơm lại và mở lớp dưới trong cùng kiện không yêu cầu cắt lại. Mỗi chương có bảy món riêng.','Các số lượt thử là khoảng kết quả qua 20 lần mô phỏng biết sẵn vị trí, chưa đo độ khó với người chơi mới. Nhận 1 sao khi tìm đủ đồ chơi, thêm 1 sao nếu số lượt đã dùng không vượt mốc trong bảng và thêm 1 sao khi một lần bóp đạt chuỗi yêu cầu. Màn 1 chưa dồn hơi nên sao thứ ba cần ≤ 12 lượt. Với kiện hai lớp, cộng lượt và lấy chuỗi lớn nhất của cả hai lớp. Bơm lại đặt lại chuỗi. Số × dự báo và bóng tự nổ lúc cuộn không tính. Bảng chọn lưu ván nhiều sao nhất, ưu tiên ít lượt nếu bằng sao. Chạy node tools/check-50-stars.mjs để thử tìm cách đạt 3 sao ở từng màn.']
rows.push('','Bóng có vân cần giữ 490 ms. Bóp trực tiếp cạnh bóng màu để truyền hai lần hơi. Cặp tim nổ cùng nhau sau 230 ms. Ô xẹp sẵn cắt đường hơi. Hai lớp dùng chung lượt, bơm lại về lớp đầu.','Màn 41, 44, 46, 48 và 50 có hai lớp. Màn 50 mở Vô tận và Bí ẩn. Kiện phụ và kiện mỗi ngày nằm ngoài 50 màn.','','## Gợi ý khi chơi thử','Ghi số lần phải thử lại, lúc người chơi nhận ra cách dồn hơi và số lượt dư. Ưu tiên kiểm tra màn 10, 29, 39, 40 và 49. Nếu hay thua trước khi nghe thấy đồ chơi, thử nới 1–2 lượt.','Chỉnh dữ liệu trong src/public/campaign50.js. Từ src chạy `node tools/check-50.mjs` để cập nhật bảng này, rồi `node tools/build-50.mjs` để xuất hai bản HTML. Lưu nhận xét riêng vì bảng này được tạo lại tự động.')
rows.push('', '## Bản hoàn thiện 50 màn', '',
 'Chạm nhanh để bóp bóng thường. Giữ cạnh bóng màu để xem trước luồng hơi, kéo ngón ra trước khi nổ để hủy. Với ô có vân cần giữ đủ lâu. Khi sắp sinh bóng màu ngẫu nhiên hoặc kích hoạt tim đôi, tạm ẩn dự báo chưa chắc chắn.',
 'Chuỗi từ 5 bóng tạo sóng trên tấm xốp. Nắp thùng, âm trầm và nhịp rung phản ứng theo độ lớn chuỗi. Chế độ giảm chuyển động bỏ rung hình. Đồ chơi phản ứng theo nhóm khi lộ ra trước khi bay vào hộp.',
 'Ở mức 1×, vuốt trên bàn hủy cú bóp chưa nổ và giữ thùng đứng yên. Phóng to để kéo bàn. Mở Tạm dừng để chọn tay trái hoặc phải. Kéo kính lúp lên để đưa hàng trên xuống, kéo ngang để đưa cột xa về gần. Chạm nút để về giữa. Chế độ giữa vẫn kéo kính lúp để thu phóng.',
 'Chương 2 chỉ viền một ô sát phần đồ chơi đã lộ. Chương 3 thường chỉ viền khi còn hai ô hoặc khi còn tối đa bốn lượt. Màn 26, 28 và 29 cho gợi ý sớm hơn. Các màn 36, 37, 41 và 48 giảm một bóng cho mốc chuỗi và nới tối đa một lượt cho mốc sao.',
 'Mở Sổ tay trong Góc tuổi thơ để xem số bóng nổ trong chiến dịch từ bản cập nhật này, chuỗi kỷ lục, số kiện ba sao và số lượt ít nhất trong các ván đã ghi nhận. Hai đồ chơi cùng hàng cạnh nhau sẽ đáp lại nhau. Món đã nhận từ kiện ba sao có ánh sao. Trên máy hỗ trợ, bật hoặc tắt rung trong Tạm dừng, độc lập với âm thanh.',
 'Mỗi chương tối đa 30 sao. Đủ 30 sao sẽ hiện vương miện ở danh sách chương. Từ chương 2, viền vàng hiện sau khi bóp trúng 2, 3, 4, 4 ô tương ứng từng chương, luôn chừa ít nhất một ô để chỉ. Kiện hai lớp và màn 38 cần tối đa 3 ô. Kỷ lục chuỗi tính khi thắng với chuỗi từ 5 bóng. Kiện mỗi ngày đếm các ngày hoàn thành trong tuần từ thứ Hai theo giờ Việt Nam. Chơi lại trong ngày chỉ cải thiện kỷ lục. Bản Quick không lưu tiến trình sau tải lại.',
 'Tranh ký ức gồm 10 mảnh mỗi chương. Mỗi màn chính nhận một mảnh khi thắng lớp cuối. Vào Chọn kiện hàng để xem tranh. Đủ 10 mảnh có thể bóp bóng lớn rồi vuốt bóng nhỏ. Kiện thứ 4 và 9 mỗi chương cho chọn chất liệu trước khi rọc, thắng nhận tem theo lựa chọn. Chất liệu chỉ thay đổi độ lún và âm thanh. Nổ đôi là hai tiếng bật trong cùng một lượt.',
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
   const free=k>=2
   if(free)assert(!lesson.guiding)
   const delta=[[0],[1-lesson.cols,0],[-1,lesson.cols,0]][level][k-2]
   const i=free?lesson.center+delta:lesson.guideTarget,c=lesson.cells[i],t=2000+k*2300
   const before=lesson.count,blast=lesson.forecast(i)
   const air=lesson.forecast(lesson.center)
   events.length=0
   lesson.down(t,c.x,c.y,1)
   lesson.up(t+600,1)
   for(let n=1;n<=18;n++)lesson.update(t+600+n*80)
   if(level===1&&k<3 || level===2&&k===3){
     assert(events.includes('airTransfer'))
     assert(lesson.forecast(lesson.center)>air)
     if(level===1)assert.equal(lesson.forecast(lesson.center),4+k)
   }
   if(level===1&&k===3 || level===2&&k===4){
     assert.equal(blast,level===1?6:3)
     assert.equal(lesson.count-before,blast)
   }
   if(level===0){
     assert.equal(lesson.prizes.length,1)
     assert.equal(events.includes('toyNear'),k===1)
     if(k===1)assert.equal(lesson.noteCell,i)
     assert.equal(lesson.openedCover,k===2?1:0)
     assert.equal(lesson.guiding,k<1)
   }
 }
 assert.equal(lesson.guiding,false)
 assert.equal(lesson.secondHint,true)
 if(level===1){assert.equal(lesson.bubblesLeft,3);assert.equal(lesson.result,null);assert.equal(lesson.claimAt,-Infinity)}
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
assert(!source50('rewards.js').includes('clueShadow'))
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
  assert.equal(g.collectible,l%5===3)
  if(g.collectible)g.film=attempt%2?'cloud':'snap'
  assert.equal(g.limit,entry?.limit??[cfg.distanceTutorial.limit,12,12][l])
  limit=g.limit
  gold=g.distanceLevel?.gold??goldLimits[l]
  chainTarget=g.chainTarget
  silver=g.moveTarget
  assert.equal(silver,entry?Math.min(entry.limit,Math.min(entry.cost+2,silverLimits[l])+Number([35,36,40,47].includes(l))):g.distanceLevel?.silver??silverLimits[l])
  names=g.names
  size=g.cols+'×'+g.rows
  if(l===0)assert.equal(gold,limit)
  else assert(gold<silver && silver<limit)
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
    const opts=(g.tutorialBoard?g.cells.map(c=>c.i):targets).filter(i=>!g.isFlat(i))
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
  assert.equal(g.album.pieces[book],1<<(l%10))
  if(g.collectible && attempt>0)assert.equal(g.album.foils[book],l%10===8?12:3)
  results.push(g.moves)
  if(l===49)assert(g.lastStorySheet && g.awake)
  else{
   assert(g.advanceIfReady(g.arrival+2200))
   assert.equal(g.level,l+1)
   assert.equal(g.book,Math.floor((l+1)/10))
   assert.equal(g.moves,0);assert.equal(g.bestChain,0);assert.equal(g.result,null)
  }
 }
 assert.equal(limit,entry?.limit??[cfg.distanceTutorial.limit,12,12][l])
 assert.deepEqual(names,toySets[book].slice(1))
 const toys=b=>b.items.map(([i])=>names[i]).join(' + ')
 const counts=b=>[b.firm.length,b.pair.length/2,b.flat.length].join('/')
 const parts=entry?.lower?[entry,entry.lower]:[entry]
 rows.push('| '+[l+1,entry?.title||lessons50[l],entry?['Dễ','Vừa','Khó'][entry.difficulty]:'Hướng dẫn',size,entry?parts.map(toys).join(' → '):storyParcels[l].map(i=>names[i]).join(' + '),entry?parts.map(counts).join(' → '):'—',limit,silver+'/'+(chainTarget?'×'+chainTarget:'≤ 12 lượt'),Math.min(...results)+'–'+Math.max(...results)].join(' | ')+' |')
}
console.log('failed',failures.length,[...new Set(failures)])
assert.equal(failures.length,0)
assert.deepEqual(books.map(s=>s.size),[7,7,7,7,7])
writeFileSync(new URL('../../Docs/POPPOP-50.md',import.meta.url),rows.join('\n')+'\n')
