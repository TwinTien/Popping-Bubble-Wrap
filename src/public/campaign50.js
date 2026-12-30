// Each two-digit position is row then column, both zero based on the current grid.
// Prize = local toy ID + position + shape. Vent = position + axis (0 horizontal, 1 vertical, 2/3 diagonals).
export const chapter50=['Ký ức','Tiệm đồ chơi','Quà sinh nhật','Kho bí mật','Giấc mơ tuổi thơ']
const masks={s:['##','##'],t:['##','##','##'],w:['###','###'],b:['.#.','###','###'],x:['.#.','###','.#.'],r:['##.','###','.##'],l:['###','###','###']}
function positions(s,cols){
  if(!s)return []
  return s.split(' ').map(p=>{
    if(!/^\d\d$/.test(p)||Number(p[0])>cols||Number(p[1])>=cols)throw Error('Invalid bubble '+p)
    return cols*Number(p[0])+Number(p[1])
  })
}
function pack(title,difficulty,limit,prizes,vents,firm='',pair='',flat='',lower=null){
  const cols=difficulty===0?6:7
  const items=prizes.split(' ').map(([id,y,x,m])=>[+id,+y,+x,masks[m]])
  const colors=vents.split(' ').map(s=>[...s].map(Number))
  const cost=items.reduce((n,i)=>n+i[3].join('').split('#').length-1,0)+(lower?.cost||0)
  const gold=Math.max(2,Math.min(limit-2,cost-Math.ceil(cost/3)))
  return {title,difficulty,limit,items,colors,cols,firm:positions(firm,cols),pair:positions(pair,cols),flat:positions(flat,cols),lower,cost,gold,silver:Math.ceil((gold+limit)/2)}
}
export const lessons50=['Bóp và tìm đồ chơi','Dồn hơi và giải phóng','Tạo bóng màu và dồn hơi']
export const boards50=[
  pack('Lật đật nghiêng',0,16,'322t','321'),
  pack('Hai góc bàn',0,16,'421s 154s','210 541'),
  pack('Tiếng còi xa',1,18,'511s 643l','110 541'),
  pack('Ếch nhảy chéo',1,17,'213l 051s','242 510'),
  pack('Chuông lệch nhịp',2,15,'341b 114x','321 243'),
  pack('Thở một hơi dài',0,17,'410t 553w','210 541 443'),
  pack('Hộp ký ức',2,18,'243r 601l','532 120 321'),
  // Tiệm đồ chơi
  pack('Lớp nhựa dày',0,15,'022w','230','22 24 33'),
  pack('Má heo căng',0,14,'143r','542','43 45 64'),
  pack('Đôi tai dựng',1,16,'211t 344s','211 440','11 12 44 55'),
  pack('Lưng khủng long',2,14,'504b 440w','141 510','14 16 25 50 52'),
  pack('Bật tung kệ thấp',0,18,'641w 013w','420 220 140','41 43 13'),
  pack('Giữ rồi nhả',0,14,'331l','321','31 32 33 51 53'),
  pack('Cún đốm trốn',0,16,'223x 150s','331 500','24 33 35 61'),
  pack('Thỏ và cá heo',1,15,'610b 435t','211 451','11 21 30 35 56'),
  pack('Kệ cao nhất',2,14,'500l 344r','110 552','10 12 20 44 54 65'),
  pack('Cả tiệm thức dậy',2,15,'113r 241l','242 520 331','13 24 35 41 52 63'),
  // Quà sinh nhật
  pack('Cặp bóng chung hơi',0,14,'022w','220','','22 34'),
  pack('Hàm răng tí tách',0,14,'131b','421','','32 53'),
  pack('Kèn gọi trống',1,15,'211w 045t','120 551','','12 55'),
  pack('Chú hề bật nắp',2,14,'344l 410x','541 210','44 46','21 55'),
  pack('Chũm chọe vang',0,18,'520w 613w','210 140 331','','21 14'),
  pack('Chuyền qua ruy băng',0,15,'452w 304s','530 041','52 54','53 04'),
  pack('Búa chíp đôi',0,16,'611r 254s','222 540','','11 65'),
  pack('Đôi chuông xa',1,15,'404t 150l','141 610','05 51','14 61'),
  pack('Quà trong góc',2,16,'300r 544l','112 553','00 20 44 66','11 55'),
  pack('Tiệc pháo giấy',2,15,'242l 013l','530 240 331','13 15 62 64','53 24'),
  // Kho bí mật
  pack('Vách xẹp',0,14,'021t','311','','','03 13 23 43 53 63'),
  pack('Đường ray',0,15,'143w','440','','','30 31 32 34 35'),
  pack('Đèn ưu tiên',1,16,'204t 340r','141 512','','','02 12 22 42 53 63'),
  pack('Bến tàu kín',2,14,'510l 444b','210 551','10 30 45','','03 13 33 43 63 73'),
  pack('Thông đường',0,18,'650w 003w','510 140 333','','14 51','21 22 44 45'),
  pack('Cửa hẹp',0,15,'343t 111s','531 110','','','30 31 33 34 35 42 62'),
  pack('Cất cánh',0,16,'420x 603w','310 040','','','02 12 23 43 53 63'),
  pack('Kho chia đôi',1,15,'514r 250l','252 610','14 16 50','25 61','03 13 23 43 53 63 73'),
  pack('Hai ngõ cụt',2,17,'100l 644l','110 551','01 21 54 56','','03 13 23 30 31 35 36 43 53 63'),
  pack('Mở cửa kho',2,17,'041l 314l','521 250 333','41 43 14','52 25','02 12 22 44 54 64'),
  // Giấc mơ tuổi thơ. The two layers share a single budget.
  pack('Dưới lớp đầu',0,18,'022s','220','','','',pack('Tiếng màn trập',0,18,'143s','431')),
  pack('Rô-bốt bước đi',0,16,'211b','211','11 21 31','','04 14 24'),
  pack('Song ca',1,17,'354w 410t','550 201','','55 20','03 13 33 53 63'),
  pack('Đĩa quay',2,17,'522r','332','22 33','','03 13 53',pack('Đèn xoay',2,17,'644r','552','','44 66')),
  pack('Dàn nhạc',0,18,'442l 303w','530 140 333','','53 14'),
  pack('Hai tầng âm thanh',0,18,'121w','220','','','30 34',pack('Chuông reo',0,18,'044t','541','44 64')),
  pack('Đèn đêm',1,17,'610r 244l','212 550','10 32 45','21 55','03 13 33 43 53 63'),
  pack('Đổi mặt đĩa',2,16,'504l','150','04 06','','03 13 33',pack('Chạm phím',2,16,'440r','512','','40 62','33 43 53 63')),
  pack('Trước bình minh',2,18,'200l 344l','110 551','00 02 44 46','','03 13 23 31 35 43 53 63'),
  pack('Thức giấc',2,24,'010w 154w','110 550 332','10 12','11 55','03 13 53 63',pack('Vòng quay cuối',2,24,'632l 505s','430 051 332','32 34','43 05','20 21 25 26'))
]



// Gold stays reachable by a tested path even without a lucky randomly spawned arrow.
const benchmarks=[4,6,10,10,11,9,13,4,5,7,10,8,8,8,9,11,12,4,4,7,9,7,6,7,10,11,12,4,4,9,12,7,7,7,10,12,12,6,6,7,10,10,8,11,12,13,16]
boards50.forEach((board,k)=>{
  board.gold=benchmarks[k]
  board.silver=Math.ceil((board.gold+board.limit)/2)
})

// One threshold per level, including the three lessons. The first uses moves only.
export const campaignChains=[
  0,6,3,4,4,5,4,5,5,6,
  5,5,6,5,6,5,6,6,5,7,
  5,6,6,7,6,7,6,7,6,8,
  6,6,7,6,7,7,8,6,7,8,
  7,7,8,7,7,8,7,8,7,9
]
