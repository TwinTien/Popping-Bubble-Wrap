import { drawPocket, drawMenuPocket } from './pockets.js'

let locale = 'vi'
const translations = {
    'Tìm đồ chơi dưới lớp bóng. Bóp thử nhé!':['Find the toy underneath. Pop here!','找到泡泡下的玩具。捏这里！'],
    'Chỉ nghe tiếng bụp? Thử ô bên cạnh.':['Just a pop? Try the next bubble.','只听到爆泡声？试试旁边。'],
    '♪ Có đồ chơi ở gần! Bóp ô sát bên.':['♪ A toy is close! Try the next one.','♪ 玩具就在附近！捏旁边的泡泡。'],
    'Trúng đồ chơi rồi! Mở {n} ô trong khung quà.':['Toy found! Pop {n} bubbles inside the gift outline.','找到玩具了！捏破礼物框内的{n}个泡泡。'],
    'Nổ lan xong! Bóp {n} ô trong khung quà.':['Finish the toy! Pop the last {n} bubbles inside the gift outline.','连爆后礼物框内还剩{n}个泡泡，捏破它们。'],
    'Bóp ô cuối trong khung để mở quà!':['Pop the last bubble inside the gift outline!','捏破礼物框内最后一个泡泡，拿到玩具！'],
    'Giữ bóng thường cạnh bóng màu để dồn hơi.':['Hold a plain neighbor to pump the color.','长按旁边的普通泡泡，给彩泡充气。'],
    'Đã lên ×{n}! Bóp thêm một bóng bên cạnh.':['Now ×{n}! Pop another neighbor.','升到×{n}！再捏旁边的泡泡。'],
    'Bóp bóng màu để nổ {n} bóng chỉ với 1 lượt!':['Pop the color for {n} bubbles in one move!','捏彩泡，一步爆开{n}个！'],
    'Bóp 3 bóng thường để tạo bóng màu.':['Pop 3 plain bubbles to make a color.','捏破3个普通泡泡，生成彩泡。'],
    'Số trên nắp đếm ngược. Bóp thêm 2 lần.':['The lid counts down. Two more pops.','看盒盖上的倒计时。再捏2个。'],
    'Bóp thêm 1 bóng. Nhìn ô bên cạnh nhé!':['One more pop. Watch the next bubble!','再捏1个。注意旁边的泡泡！'],
  'Bóp ô dưới để bóng màu tự chọn hướng nổ mạnh nhất.':["Pop below. The color picks the biggest burst.","捏下方的泡泡，彩泡会自动选择爆破最多的方向。"],
    'Bóp bóng màu để nổ {n} bóng trong 1 lượt.':['Pop the color for {n} bubbles in one move.','捏彩泡，一步爆开{n}个。'],
    'Giữ đến khi nổ để dồn hơi':['Hold until it pops','按住直到爆开'],
    'Chạm để bóp. Giữ để xem trước, rê ra trước khi nổ để hủy.':['Tap to pop. Hold to preview and slide off before the pop to cancel.','轻触捏破，长按预览，在爆开前滑出取消。'],
    'Vừa':['Normal','普通'],
    '50 màn':['50 levels','50 关'],
    'Kiện phụ':['Extras','附加包裹'],
    'Kéo kính lúp để đưa bóng về gần ngón cái. Chạm để về giữa.':['Drag the magnifier to bring bubbles closer. Tap to center.','拖动放大镜拉近泡泡。轻触回到中心。'],
    'Tìm đủ đồ chơi':['Find all toys','找齐玩具'],
    'ngày trong tuần':['days this week','本周天数'],
  'Bóp ô này để dồn hơi vào bóng màu.':['Pop this to fill the colored bubble.','捏这里给彩色泡泡充气。'],
  'Lên ×{n} rồi! Bóp thêm ô bên trái.':['×{n}! Now pop the one on the left.','×{n}了！再捏左边的。'],
  '×{n} rồi! Dồn thêm một lần nữa.':['×{n}! Pump it up once more.','×{n}了！再充一次气。'],
  'Bóp bóng màu để nổ {n} bóng!':['Pop the colored one to burst {n}!','捏彩色泡泡，一次爆开{n}个！'],
  'Bóp thử để nghe tiếng bóng nổ.':['Pop a bubble to hear its sound.','捏破一个泡泡，听听声音。'],
  'Giờ bóp ô này, nghe kỹ nhé!':['Now pop this one and listen!','再捏这个，仔细听！'],
  'Có nốt nhạc! Thử ô sát bên.':['A music note! Try the next bubble.','出现音符了！试试旁边的泡泡。'],
  ' • Hộp đang tự mở':[' • Opening automatically',' • 正在自动开箱'],
  'Ba màn đầu tự mở hộp. Từ màn 4, kéo dao sang phải để cắt băng keo.':['The first three boxes open automatically. From level 4, drag the cutter right to cut the tape.','前三关自动开箱。从第4关开始，向右拖动小刀划开胶带。'],
  "Bóp bóng này để dồn hơi vào bóng xanh.":["Pop this to pump up the blue bubble.","按爆这颗，给蓝色泡泡充气。"],
  "×{n} nghĩa là bóp một lần, nổ {n} bóng!":["×{n} means one squeeze pops {n} bubbles!","×{n} 表示按一次，爆开 {n} 颗泡泡！"],
  "Bóp bóng cuối để mở quà!":["Pop the last bubble to unwrap!","按爆最后一颗，打开礼物！"],
  "Có hai món đồ chơi. Bóp thử ô này.":["Two toys are hidden. Try this bubble.","藏着两件玩具。试试这颗。"],
  "Chỉ nghe tiếng bóp? Thử ô kế bên.":["Just a pop? Try the next bubble.","只听到爆泡声？试试旁边。"],
  "Bóp ở đây và lắng nghe nhé.":["Pop here and listen closely.","按这里，仔细听。"],
  "Có tiếng đồ chơi! Thử ô chéo này.":["Hear that toy? Try this diagonal.","听见玩具声了吗？试试斜角。"],
  "Trúng rồi! Bóp quanh bóng mờ.":["Found it! Pop around the shadow.","找到了！按压影子周围。"],
  "Còn hai ô nữa. Bóp tiếp nhé!":["Two more bubbles. Keep going!","还剩两颗，继续！"],
  "Bóp ô cuối để mở món đầu!":["One last pop for the first toy!","再按一下，打开第一件玩具！"],
  "Thử nghe xem món thứ hai ở đâu.":["Listen for the second toy.","听听第二件玩具在哪里。"],
  "Nghe thấy rồi! Tự tìm quanh đây nhé.":["Hear it? Search around here.","听到了吗？在附近找找吧。"],
  "Bóp 3 bóng để tạo bóng màu.":["Pop 3 to make a colored bubble.","按爆三颗，生成彩色泡泡。"],
  "Bóp thêm 2 bóng thường.":["Pop 2 more regular bubbles.","再按爆两颗普通泡泡。"],
  "Bóp thêm một quả để tạo bóng màu.":["One more pop makes a colored bubble.","再按一颗，生成彩色泡泡。"],
  "Bóp phía dưới để dồn hơi theo chiều dọc.":["Pop below to add vertical airflow.","按下方泡泡，增加纵向气流。"],
  "Bóp bóng màu để nổ theo mũi tên!":["Pop it to burst along the arrows!","按爆彩色泡泡，沿箭头连爆！"],
  "Lắng nghe đồ chơi":["Listen for toys","听玩具声"],
  "Dồn hơi":["Pump air","充气"],
  "Bóp để nổ lan":["Pop to chain","按压连爆"],
  "Bóp gần đồ chơi sẽ nghe tiếng nhỏ. Bóp trúng để thấy bóng mờ. Số × trên bóng màu tính cả bóng đang bóp.":["Listen for a soft sound near a toy. A hit reveals its shadow. The × count includes the colored bubble itself.","靠近玩具时会听到轻响。命中后出现影子。× 数量包含当前彩色泡泡。"],
  "Bóp gần đồ chơi sẽ nghe tiếng nhỏ. Bóp trúng để thấy bóng mờ.":["Listen for a soft sound near a toy. A hit reveals its shadow.","靠近玩具时会听到轻响。命中后出现影子。"],
  "Nghe tiếng đồ chơi rồi thử các ô xung quanh.":["Listen for the toy and try nearby bubbles.","听玩具的声音，试试周围的泡泡。"],
  '50 màn':['50 levels','50 关'],
  'Kiện phụ':['Bonus boxes','额外包裹'],
  'Học':['Guide','教学'],
  'Chương':['Chapter','章节'],
  'Hai lớp dùng chung lượt':['Two layers share moves','两层共用步数'],
  'Lớp cuối · Giữ lượt còn lại':['Final layer · Save moves','最后一层，节省步数'],
  'Bóp một tim, nổ cả đôi':['Pop one heart for both','按一颗心，爆一对'],
  'Ô xẹp chặn đường hơi':['Flat spots block air','扁泡阻断气流'],
  'Giữ bóng có vân để dồn gấp đôi':['Hold stripes for double air','长按条纹泡泡，双倍充气'],
  'Lớp tiếp theo':['Next layer','下一层'],
  'Giữ bóng có vân gần nửa giây để truyền hai lần hơi cho bóng màu kề bên.':['Hold a striped bubble for half a second to send double air to adjacent colored bubbles.','长按条纹泡泡半秒，向相邻的彩色泡泡传递双倍气量。'],
  'Hai bóng có tim nối với nhau. Bóp một quả, quả kia tự nổ.':['The two hearts are connected. Pop one and the other pops too.','两颗爱心相连，按爆一个，另一个也会爆开。'],
  'Ô xẹp sẵn chặn luồng hơi.':['Pre-flattened bubbles block airflow.','初始的扁泡会阻断气流。'],
  'Hai lớp dùng chung lượt. Bơm lại sẽ về lớp đầu.':['Both layers share the same moves. Refilling restarts the first layer.','两层共用步数。重新充气会回到第一层。'],
  'Đã mở 2 chế độ!':['Two modes unlocked!','已解锁两种模式！'],
  ' ô của hai món':[' squares across two toys',' 格，包含两件玩具'],
  'Tìm 2 món đồ':['Find both toys','找出两件玩具'],
  'Trong hộp có 2 món. Chạm ô này để xem số gợi ý.':['Two toys are hidden here. Tap for a clue!','盒里有两件玩具。点这里查看数字！'],
  'Tìm thấy rồi! Bóp 3 ô trong khung quà để mở món đầu.':['Found it! Pop 3 bubbles inside the gift outline to uncover the first toy.','找到了！捏破礼物框内的 3 个泡泡，打开第一件玩具。'],
  'Còn 2 ô nữa để mở món đầu.':['Two more squares to uncover the first toy.','再开 2 格就能找到第一件玩具。'],
  'Bóp ô cuối để mở món đầu!':['One more pop to uncover the first toy!','再捏一个就能找到第一件玩具！'],
  'Còn một món nữa! Chạm ô này để xem số gợi ý.':['One toy left! Tap here for a clue.','还剩一件玩具！点这里查看数字。'],
  'Số 1! Món thứ hai ở ngay bên cạnh. Tìm thử nhé!':['A 1! The second toy is right next to it. Can you find it?','数字 1！第二件玩具就在旁边。找找看吧！'],
  'Mở đủ 4 ô của mỗi món để nhận cả hai.':['Uncover all 4 squares of each toy to collect both.','打开每件玩具的 4 格，就能同时获得两件玩具。'],
  'Cứ 3 lần bóp, bóng màu mới xuất hiện gần ô thứ 3.':['Every third manual pop creates a color nearby.','每手动捏破3个泡泡，就会在第3个泡泡附近出现彩泡。'],
  'Cứ 4 lần bóp, bóng màu mới xuất hiện gần ô thứ 4.':['Every fourth manual pop creates a color nearby.','每手动捏破4个泡泡，就会在第4个泡泡附近出现彩泡。'],
  'Bóp 3 bóng để tạo 1 bóng màu.':['Pop 3 bubbles to get a colored one.','每捏破 3 个泡泡，就会出现一个彩色泡泡。'],
  'Còn 2 lần bóp. Bóng nổ lan không tính.':['2 pops left. Chain reactions don’t count.','还要捏 2 次。连锁爆破不计数。'],
  'Bóp ô thứ 3 này để tạo bóng màu bên cạnh!':['Pop this third bubble to create a colored one nearby!','捏破第 3 个泡泡，旁边就会出现彩色泡泡！'],
  'Tạo bóng màu':['New color','生成彩泡'],
  'Bóng màu mới':['New color','新彩泡'],
  'Nâng cấp bóng':['Power up','升级泡泡'],
  'Bóng màu vừa xuất hiện! Bóp ô dưới nó để thêm hướng dọc.':['A colored bubble! Pop just below it to add vertical arrows.','彩泡出现啦！捏破它下方的泡泡，增加竖向箭头。'],
  'Giờ bóng màu nổ cả ngang và dọc. Bóp thử nhé!':['Now it pops across and down. Try it!','现在能横竖一起炸了。试试看！'],
  'Chạm ô này để xem số gợi ý.':['Tap this bubble to reveal a number.', '点这个泡泡，看看数字提示。'],
  'Số 3 nghĩa là đồ vật cách đây 3 ô.':['A 3 means the object is 3 steps away.', '数字 3 表示物品离这里有 3 格。'],
  'Còn 2 ô! Số càng nhỏ, bạn càng gần.':['Only 2 steps away! Smaller means closer.', '只差 2 格！数字越小，离物品越近。'],
  'Số 1 là ngay bên cạnh. Thử ô chéo này!':['A 1 means next door. Try this diagonal!', '数字 1 表示就在旁边。试试这个斜角！'],
  'Tìm theo số':['Follow the numbers','跟着数字找'],
  'Bóp ô trong khung quà':['Pop inside the gift outline','捏破礼物框内的泡泡'],
  'Mở quanh bóng mờ':['Tap around the shadow','点开影子周围的泡泡'],
  'Số cho biết khoảng cách đến ô đồ vật chưa mở gần nhất.':['Each number shows the distance to the nearest hidden part of the object.', '数字表示离物品未揭开部分最近的距离。'],
  'Đi ngang, dọc hoặc chéo đều tính là một ô.':['One step can be sideways, up, down or diagonal.', '横、竖、斜走一步都算一格。'],
  'Chạm ô này để tìm đồ vật ẩn giấu trong thùng.':['Tap here to find the hidden object in the box.', '点击这里，找出箱子里藏着的物品。'],
  'Chạm ô này để mở thêm!':['Tap here to reveal more!', '点这里，继续揭开！'],
  'Chạm ô cuối để mở quà!':['Tap the last bubble to open the gift!', '点最后一个泡泡，打开礼物！'],
  'Tìm đồ vật':['Find the object','寻找物品'],
  'Thú cao su':['Squeaky pets','橡胶动物'],
  'Gà cao su':['Rubber hen','尖叫鸡'],
  'Heo hồng':['Piglet','小猪'],
  'Cún đốm':['Puppy','斑点狗'],
  'Mèo con':['Kitten','小猫'],
  'Cá heo':['Dolphin','海豚'],
  'Khủng long':['Dino','恐龙'],
  'Thỏ trắng':['Bunny','白兔'],
  'Tiệc sinh nhật':['Party toys','派对玩具'],
  'Trống tiệc':['Party drum','小鼓'],
  'Hàm răng cót':['Teeth','发条牙齿'],
  'Kèn tiệc':['Party horn','喇叭'],
  'Chú hề lò xo':['Jack-in-a-box','弹簧小丑'],
  'Chuông tay':['Handbell','手铃'],
  'Chũm chọe':['Cymbals','铙钹'],
  'Búa chíp':['Squeaker','响锤'],
  'Xe và tàu':['On the move','交通工具'],
  'Xe cứu hỏa':['Fire truck','消防车'],
  'Tàu hỏa':['Train','火车'],
  'Xe cảnh sát':['Police car','警车'],
  'Ô tô cót':['Race car','赛车'],
  'Máy bay':['Plane','飞机'],
  'Tàu thủy':['Ferry','轮船'],
  'Trực thăng':['Helicopter','直升机'],
  'Đồ điện tử':['Toy gadgets','电子玩具'],
  'Điện thoại':['Phone','电话'],
  'Máy ảnh':['Camera','相机'],
  'Rô-bốt':['Robot','机器人'],
  'Mi-crô':['Mic','麦克风'],
  'Đàn phím':['Keyboard','电子琴'],
  'Máy nghe đĩa':['CD player','唱机'],
  'Con quay đèn':['Light spinner','发光陀螺'],
  'Giữ rồi thả để nghe tiếng kêu':['Hold and release for a squeak','按住再松开听叫声'],
  'Giữ để lên cót, thả cho răng nhảy':['Hold to wind, release to chatter','按住上弦，松开跳动'],
  'Chạm để chơi, giữ để nghe lâu hơn':['Tap to play, hold for a longer sound','轻触试玩，长按延长声音'],
  'Kéo lùi rồi thả để chạy':['Pull back and release','往后拖再松手'],
  'Bộ trước':['Previous set','上一组'],
  'Bộ sau':['Next set','下一组'],

  'Vị trí tấm bóng':['Board position','气泡膜位置'],
  'Phóng to':['Zoom in','放大'],
  'Xem toàn bàn':['Show full board','查看全局'],
  'Kéo thùng để đưa bóng về gần ngón cái. Chạm kính lúp để phóng to hoặc về giữa.':['Drag to move the whole box. Tap the magnifier or slide up/down on it to zoom.','拖动可移动整个纸箱。轻点放大镜或在按钮上上下滑动可缩放。'],
  'Tay trái':['Left','左手'],
  'Tay phải':['Right','右手'],
  'Ở giữa':['Center','居中'],
  '×6 là 6 bóng nổ, kể cả bóng đang bóp.':['×6 means six pops, including the bubble you press.','×6 表示共爆 6 个泡，含按住的泡。'],
  'Dồn 3, 4, 5 hơi để nổ lan tối đa 5, 7, 8 ô. Ô xẹp chặn hơi.':['Charge 3, 4 or 5 to pop up to 5, 7 or 8 more. Flat bubbles block air.','蓄气3、4、5格，最多连爆5、7、8个泡。扁泡阻断气流。'],
  "Bơm lại vẫn giữ vị trí tem và đồ chơi.":["Refill keeps stamps and toys in place.","充气后邮票和玩具位置不变。"],
  "Hết lượt hoặc bơm lại sẽ về lớp 1.":["Refill or run out of moves to restart at layer 1.","充气或用完步数后回到第一层。"],
  "Bơm lại giữ nguyên vị trí đồ chơi.":["Refill keeps toys in place.","充气后玩具位置不变。"],
  'Mở món đầu để cuộn tấm xốp và tìm món thứ hai bên dưới.':['Find the first toy to roll up the wrap and look for the second underneath.','找到第一件玩具后卷起气泡膜，继续寻找下面的第二件。'],
"Bóng vân truyền 2 hơi cả khi nổ lan.":["Stripes send 2 air even in chains.","条纹泡泡连爆也传两格气。"],
"Nổ tim theo cặp. Món đầu tặng 2 lượt.":["Hearts pop in pairs. First toy gives 2 moves.","爱心成对爆开。首件玩具奖励两步。"],
"Hơi đi ngang, dọc. Mũi tên nổ ngang tới ô xẹp.":["Air moves in straight lines. Arrows clear a row until a gap.","气沿横竖传递。箭头横向爆到空格。"],
"Hai lớp chung lượt. Bóp trăng để dành 2 hơi cho lớp sau.":["Shared moves. Pop the moon to bank 2 air for layer two.","两层共用步数。月亮为下层储存两格气。"],
"Tìm hai món và thu 3 tem. Nổ lan trúng tem được thêm 1 lượt.":["Find two toys and 3 stamps. Chain a stamp for an extra move.","收集三张邮票和两件玩具。连爆邮票奖励一步。"],
"Bưu điện mỗi ngày":["Daily post","每日邮局"],
" ngày đã giao":[" delivery days","天已送达"],
"Tem ":["Stamps ","邮票 "],
"Đã lấy tem!":["Stamp collected!","拿到邮票！"],
"Tem nổ lan • +1 lượt":["Stamp chain +1","邮票连爆 +1"],
"Nổ đôi!":["Twin pop!","双爆！"],
"Thông cả hàng!":["Row blast!","横排爆破！"],
"Lớp sau +2 hơi!":["Next layer +2 air","下层 +2 气"],
"Thu nốt tem thư!":["Find all stamps!","集齐邮票！"],
"Thu 3 tem, tìm 2 món":["3 stamps, 2 toys","三张邮票，两件玩具"],
"Nổ lan lấy tem +1 lượt":["Chain stamps +1","连爆邮票 +1"],
"Đủ tem! Tìm đồ chơi":["Find both toys","找齐玩具"],
"Bóp tim để nổ đôi":["Pop twin hearts","按爱心双爆"],
"Mũi tên nổ ngang":["Arrows pop rows","箭头横爆"],
"Bóp trăng để dành hơi":["Moon banks air","按月亮储气"],
"Tiệm đồ chơi":["Toy shop","玩具店"],
"Quà sinh nhật":["Birthday gifts","生日礼物"],
"Kho bí mật":["Secret warehouse","秘密仓库"],
"Giấc mơ tuổi thơ":["Childhood dreams","童年梦境"],
"Giữ bóng có vân lâu hơn để truyền 2 hơi.":["Hold striped bubbles longer to send 2 air.","长按条纹泡泡传递两格气。"],
"Mở đủ món đầu tiên để nhận thêm 2 lượt.":["Reveal one toy for 2 extra moves.","找到第一件玩具可多走两步。"],
"Hơi chỉ truyền ngang và dọc. Giữ lối qua vách.":["Air travels across or down, never diagonally. Keep the gap open.","气只横竖传递。保留通道。"],
"Hai lớp chung lượt. Bóng có vân tiếp 2 hơi cho bóng lớn.":["Both layers share moves. Stripes send 2 air to the giant.","两层共用步数。条纹泡泡为大泡泡充两格气。"],
"Ký ức":["Memories","回忆"],
"Chương mới":["Chapters","新章节"],
"Kiện hôm nay":["Daily parcel","今日包裹"],
"Hôm nay":["Daily","今日"],
"Chương ":["Ch. ","章节 "],
"Kiện tiếp":["Next parcel","下一包"],
"Chương tiếp":["Next chapter","下一章"],
"Trọn bộ!":["Set complete!","全集齐了！"],
"Chép kết quả":["Copy result","复制成绩"],
"Đã chép!":["Copied!","已复制！"],
"Sắp xếp":["Arrange","布置"],
"Kéo đồ chơi đến chỗ mới":["Drag a toy to a new spot","拖动玩具换位置"],
"Xong":["Done","完成"],
"Mở quà! +2 lượt":["Gift! +2 moves","礼物！+2步"],
"Giữ lâu bóng có vân":["Hold striped bubbles","长按条纹泡泡"],
"Tìm đủ hai món":["Find both toys","找到两件玩具"],
"Dồn hơi ngang, dọc":["Charge across or down","横竖充气"],
"Nạp hơi cho bóng lớn":["Charge the giant","给大泡泡充气"],
"Mở đủ rồi!":["All found!","找齐了！"],
  'Bơm lại hoặc hết lượt sẽ quay về lớp 1. Đồ chơi đã nhận vẫn được giữ.':['Refilling or running out of moves restarts layer 1. You keep your toys.','重新充气或用完步数会回到第一层。已收集的玩具会保留。'],
  'Bấm Bơm lại bất cứ lúc nào để làm căng cả tấm.':['Tap Refill anytime to inflate the whole sheet.','随时点重新充气，让整张气泡膜鼓起来。'],
  'Bơm lại để thử lại. Tấm mới tự trải ra khi bạn tìm đủ đồ chơi.':['Tap Refill to retry. Find all the toys to reveal the next sheet.','点重新充气再试一次。找齐玩具后，下一张气泡膜会自动展开。'],
  'Chạm hoặc kéo đồ chơi để chơi':['Tap or drag a toy to play','点击或拖动玩具'],
  "Không giới hạn lượt. Qua màn 7 sẽ về màn 1.":["Unlimited moves. Level 7 loops back to level 1.","不限步数。第7关后回到第1关。"],
  'Bóp quanh bóng lớn để tích ít nhất 3 hơi rồi nhấn giữ cho nổ lan. Cuối lớp 2, giữ bóng lớn lần nữa để mở quà.':['Pop nearby bubbles to charge the giant to 3 or more, then hold it for a chain reaction. Hold it again at the end of layer 2 to reveal the toys.','捏破周围的气泡，蓄气至少3格后长按大气泡引爆连锁。第2层结束时再次长按大气泡打开礼物。'],
  'Góc tuổi thơ':['Childhood corner','童年角落'],
  'Chào buổi sáng!':['Good morning!','早上好！'],
  'Giấc mơ đã qua. Đồ chơi vẫn ở đây.':['The dream is over. Your toys are still here.','梦醒了，玩具还在。'],
  'Bóp tùy thích':['Free pop','自由捏泡泡'],
  'Kiện bí ẩn':['Mystery box','神秘包裹'],
  'Chơi lại từ đầu':['Back to level 1','回到第一关'],
  'Vừa kịp lượt cuối!':['Last move rescue!','最后一步成功！'],
  'Giữ để bóp vịt, thả để nghe quạc':['Hold the duck, release to quack','按住小鸭，松开听叫声'],
  'Vuốt qua lại để gõ trống':['Swipe to beat the drum','来回滑动敲鼓'],
  'Xoay ngón tay để lên cót rồi thả':['Wind in circles, then release','绕圈上发条再松开'],
  'Kéo nghiêng rồi thả tay':['Drag sideways, then release','左右拖动再松开'],
  'Chạm để cho thú ăn':['Tap to feed your pet','点击喂宠物'],
  'Giữ để thổi còi':['Hold to whistle','长按吹哨'],
  'Chạm để xoay và thả khối':['Tap to turn and drop a block','点击旋转落下'],

 "Siêu khó":["Expert","超难"],
 "Siêu khó · 24 lượt":["Expert · 24 moves","超难 · 24 步"],
 "Kiện hàng khổng lồ":["Giant parcel","巨型包裹"],
 "Vô tận":["Free","无限"],
 "Bí ẩn":["Mystery","神秘"],
 "7 · Kiện hàng khổng lồ":["7 · Giant parcel","7 · 巨型包裹"],
 "3 món trong 2 lớp":["3 toys across 2 layers","两层共3件玩具"],
 "Bóp quanh bóng lớn để tích ít nhất 3 hơi rồi giữ để nổ lan. Chuỗi 8 bóng tặng 1 lượt, tối đa 3 lượt. Cú bóp cuối miễn phí.":["Pop around the giant to charge it to 3 or more, then hold it. Chains of 8 earn a move, up to 3 extra. The final pop is free.","捏破周围气泡蓄气至少3格，再按住大泡。连爆8个奖励1步，最多3步。最后一次免费。"],
 "Đang gom hơi…":["Gathering air…","正在聚气…"],
 "Giữ bóng lớn để kết thúc!":["Hold the giant to finish!","按住大泡完成挑战！"],
 "Giữ bóng lớn để mở quà!":["Hold the giant to reveal the toys!","按住大泡打开礼物！"],
 "Giữ bóng lớn!":["Hold the giant!","按住大泡！"],
 "Bóp quanh bóng lớn":["Pop around it","捏破大泡周围的气泡"],
 "Nổ chuỗi! +1 lượt":["Chain! +1 move","连爆！+1步"],
 "Trúng đồ chơi!":["Toy hit!","碰到玩具啦！"],
  'Bóp bóng thường để bơm các bóng màu kề bên. Mỗi bóng tự chọn hướng nổ được nhiều ô nhất, tính cả nổ lan. Giữ bóng màu để xem vùng nổ.':["Pop a plain bubble to pump nearby colors. Each picks the biggest burst, including chain reactions. Hold a colored bubble to preview its blast.","捏破普通泡泡给相邻彩泡充气。每个彩泡会自动选择连爆数量最多的方向。长按彩泡预览爆炸范围。"],
 "Số dưới ô xẹp cho biết còn cách phần đồ chơi chưa mở gần nhất bao nhiêu ô, tính cả đường chéo. Số cạnh bóng màu trên nắp là số lượt còn lại để có bóng màu mới.":["Numbers under popped bubbles show the distance to the nearest covered part of a toy, including diagonals. The lid counts down moves to the next colored bubble.","瘪泡下的数字表示到最近未揭开玩具部分的格数，含对角线。盒盖上的数字表示距离出现新彩泡还有几步。"],
  'Bóp cạnh bóng màu để tăng số ×. Bóp bóng màu để nổ theo mũi tên.':["Pop beside a color to boost its count. Pop the color to fire its arrows.","捏破彩泡旁边的泡泡，增加爆破数量。捏彩泡沿箭头引爆。"],
 "Bóp cạnh bóng màu để nâng cấp":["Pop next to a color to upgrade","捏旁边的泡泡升级彩泡"],
 "Giữ bóng màu để nổ lan":["Hold a color to start a chain","按住彩泡触发连锁"],
 "Bóp bóng đỏ để nổ lớn":["Pop red for a big burst","捏红泡引爆大连锁"],
 "Bóp bóng cam để nổ lan":["Pop orange for a chain","捏橙泡引发连爆"],
 "Bóp quanh bóng mờ":["Pop around the shadow","捏破影子周围的泡泡"],
 "Nhấn giữ một bóng đến khi nổ":["Hold a bubble until it pops","按住气泡直到爆开"],
 "Bóp bóng vàng để nổ lan":["Pop gold for a chain reaction","戳破金色气泡引发连爆"],
 "Pop Pop! • Thùng đồ chơi": ["Pop Pop! • Toy Box", "Pop Pop! • 玩具箱"],
 "Lớp đầu có 9 lượt. Cuộn xong, lớp dưới có 7 lượt mới. Hết lượt ở lớp nào cũng chơi lại từ lớp đầu.":["Use 9 moves on the first layer and 7 fresh moves on the second. Running out restarts both layers.","第一层9步，第二层重新获得7步。步数用尽后从第一层重新开始。"],
 "Đã mở lớp 1!":["Layer 1 cleared!","第一层已打开！"],
 " • Còn một lớp!":[" • One layer left!"," • 还剩一层！"],
 "Lớp ":["Layer ","层 "],
 "Tìm đồ chơi":["Find the toy","寻找玩具"],
 "Trống bỏi": ["Pellet drum","拨浪鼓"],
 "Ếch lên cót": ["Wind-up frog","发条青蛙"],
 "Lật đật": ["Roly-poly","不倒翁"],
 "Thú ảo": ["Virtual pet","电子宠物"],
 "Còi chim đất": ["Clay whistle","陶鸟哨"],
 "Máy xếp hình": ["Brick game","方块机"],
 "Tùng tùng! Xoay cán cho hai hạt gõ trống.": ["Twist the handle to tap the drum!","转动鼓柄，咚咚响！"],
 "Tạch tạch! Lên cót rồi nhảy hai bước.": ["Wind me up for two hops!","上紧发条，跳两下！"],
 "Leng keng! Nghiêng bên nào cũng đứng dậy.": ["I always bounce back!","摇晃几下又站好！"],
 "Bíp bíp! Bé đói rồi, cho ăn nhé!": ["Beep! Time for a snack!","哔哔！我饿啦！"],
 "Huýt! Chim nhỏ vỗ cánh gọi bạn.": ["Tweet! Come fly with me!","啾啾！一起飞吧！"],
 "Tít! Thêm một khối nữa là đầy hàng.": ["One more block to clear the row!","再来一块就满行啦！"],
 "Bóp các ô kề, kể cả ô chéo, để dồn hơi. Vàng nổ lan tối đa 5 ô. Dồn 4 hoặc 5 hơi để tạo Mega Pop, nổ thêm tối đa 7 hoặc 8 ô.": ["Pop adjacent bubbles, including diagonals, to add air. Gold pops up to 5 more. Charge 4 or 5 for a Mega Pop of up to 7 or 8 more.","捏破邻近的泡泡，包括斜角，给目标充气。金色最多连爆5个。充4或5格触发 Mega Pop，最多连爆7或8个。"],
 "Đêm thành phố": ["City at night", "城市之夜"],
 "Chạm Sleep để bắt đầu.": ["Tap Sleep to start.", "轻触入睡开始游戏。"],
 "Kéo dao sang phải để rọc băng keo": ["Slide the cutter right to cut the tape", "向右拖动小刀划开胶带"],
 "Bỏ qua": ["Skip", "跳过"],
 "Cài đặt": ["Settings", "设置"],
 "Tắt tiếng": ["Mute", "静音"],
 "Bật tiếng": ["Unmute", "开启声音"],
 "Quay lại": ["Back", "返回"],
 "Đang tải…": ["Loading…", "加载中…"],
 "Chọn độ khó": ["Choose difficulty", "选择难度"],
 "Chọn kiện hàng": ["Choose a parcel", "选择包裹"],
 "Dễ · 12 lượt":["Easy · 12 moves","简单 · 12 步"],
 "Trung bình · 11 / 10 lượt":["Normal · 11 / 10 moves","普通 · 11 / 10 步"],
 "Khó · 16 / 15 / 9 + 7 lượt":["Hard · 16 / 15 / 9 + 7 moves","困难 · 16 / 15 / 9 + 7 步"],
 "Tìm 2 món • Mê cung hơi":["2 toys • Air maze","寻找两件玩具 • 气流迷宫"],
 "Ô xẹp chặn hơi. Giữ lại bóng nối hai cụm để tạo chuỗi nổ.": ["Flat bubbles block air. Keep a bridge between the groups for chain pops.", "扁泡会阻断气流。保留连接两组的气泡来触发连爆。"],
 "Đổi kiện sẽ bắt đầu ván mới và giữ đồ chơi đã nhận.": ["Changing parcels restarts the board. You keep your toys.", "切换包裹会重新开始，已收集的玩具会保留。"],
 "Tạm dừng": ["Paused", "暂停"],
 "Cách chơi": ["How to play", "玩法说明"],
 "Chơi ngay": ["Play", "开始"],
 "Thùng đồ chơi": ["Toy box", "玩具箱"],
 "Hết lượt!": ["Out of moves!", "步数用完了！"],
 "Bóp 3 bóng quanh cùng một ô để tạo bóng vàng và mở thêm nhiều ô trong một lượt.": ["Pop three neighbors of one bubble to turn it gold and pop several at once.", "戳破同一气泡旁的三个泡泡，生成金色气泡，一次引爆多个气泡。"],
 "Chơi lại": ["Retry", "重试"],
 "Chơi tiếp": ["Keep playing", "继续游戏"],
 "Tiếp tục": ["Resume", "继续"],
 "Ván mới": ["New game", "新游戏"],
 "Bơm lại": ["Refill", "重新充气"],
 "Đã hiểu": ["Got it", "知道了"],
 "Chưa mở": ["Locked", "未解锁"],
 "Đủ bộ rồi!": ["All collected!", "已集齐！"],
 "Chạm đồ chơi để nghe tiếng": ["Tap a toy to hear it", "轻触玩具听声音"],
 "Dòng chảy ký ức": ["Memory stream", "记忆之河"],
 "Kéo dao sang phải để mở hộp": ["Slide right to open", "向右拖动小刀开箱"],
 "Hộp ký ức tiếp theo": ["Next memory box", "下一个回忆盒"],
 "Không tải được trò chơi. Hãy tải lại trang.": ["Game failed to load. Reload the page.", "加载失败，请刷新页面。"],
 "Ngủ": ["Sleep", "入睡"],
 "Tiếp": ["Next", "下一关"],
 "Dễ": ["Easy", "简单"],
 "Trung bình": ["Normal", "普通"],
 "Khó": ["Hard", "困难"],
 "Vịt cao su": ["Rubber duck", "橡皮鸭"],
 "Điện thoại": ["Toy phone", "玩具电话"],
 "Kèn bóp": ["Squeeze horn", "气囊喇叭"],
 "Đàn piano": ["Toy piano", "玩具钢琴"],
 "Máy ảnh": ["Camera", "照相机"],
 "Búp bê": ["Doll", "布娃娃"],
 "Xúc xắc vịt": ["Duck rattle", "小鸭摇铃"],
 "Quạc quạc! Đến giờ tắm rồi!": ["Quack! Bath time!", "嘎嘎！洗澡啦！"],
 "A lô, mẹ nghe đây!": ["Hello, it’s Mom!", "喂，妈妈在听！"],
 "Bóp một cái, cả nhà cùng cười!": ["One honk makes us all laugh!", "捏一下，全家都笑了！"],
 "Con đàn cho mẹ nghe nhé!": ["Let me play for you, Mom!", "妈妈，我弹给你听！"],
 "Cả nhà cười nào!": ["Everyone smile!", "大家笑一个！"],
 "Ôm tớ ngủ nhé!": ["Snuggle up with me!", "抱着我睡吧！"],
 "Đến lượt con chơi rồi!": ["Your turn to play!", "轮到你玩啦！"],
 "Màn ": ["Level ", "关卡 "],
 "1 lượt": ["1 move", "1 步"],
 " lượt": [" moves", " 步"],
 "Kỷ lục ": ["Best ", "最佳 "],
 "Tem đồng":["Bronze stamp","铜章"],
 "Tem bạc":["Silver stamp","银章"],
 "Tem vàng":["Gold stamp","金章"],
 " • Đang trải tấm mới…": [" • Unrolling…", " • 展开中…"],
 " • Xong màn 7! Trở về màn 1": [" • Back to level 1", " • 回到第 1 关"],
 "  •  Đã mở đủ ": [" • Cleared ", " • 已打开 "],
 " ô!": [" bubbles!", " 个气泡！"],
 "Sắp vào màn ": ["Next level ", "下一关 "],
 "Đang nổ lan…": ["Chain reaction…", "连爆中…"],
 "Hết lượt • Đã mở ": ["No moves • ", "步数用完 • "],
 " ô": [" bubbles", " 个气泡"],
 "Tìm 2 món • Giữ đường truyền hơi": ["Find both toys • Keep a bridge", "找两件玩具 • 保持气流畅通"],
 "Ô xẹp chặn đường truyền hơi": ["Flat bubbles block air", "扁泡阻断气流"],
 "Nổ cộng hưởng!": ["Chain pop!", "连爆！"],
 "Trúng rồi! +2 hơi": ["Got it! +2 air", "命中！气量 +2"],
 "Có tiếng gì gần đây…": ["A sound nearby…", "附近有声音…"],
 "Đã mở ": ["Found ", "已打开 "],
 "/9 ô": ["/9", "/9"],
 "Bóp quanh một ô để dồn hơi": ["Pop neighbors to add air", "戳破周围气泡来充气"],
 "Bóp 3 bóng quanh một ô để dồn hơi": ["Pop 3 neighbors to add air", "戳破相邻的 3 个泡泡来充气"],
 "Trúng rồi! +2 hơi   •   ": ["Hit! +2 air • ", "命中！气量 +2 • "],
 "   •   Đã mở ": [" • Found ", " • 已打开 "],
 " và ": [" and ", "和"],
 "Ký ức vừa mở • ": ["Memory • ", "回忆 • "],
 "Đã mở ký ức ": ["Memory unlocked • ", "已解锁回忆 • "],
 " bóng. Nhấn giữ để bóp.": [" bubbles. Hold to pop.", " 个气泡。长按戳破。"],
 " • Kéo dao sang phải để mở hộp": [" • Slide right to open", " • 向右拖动开箱"],
 "18 ô của hai món": ["18 bubbles across both toys", "两件玩具的 18 个气泡"],
 "4 ô": ["4 bubbles","4 个气泡"],
 "9 ô": ["9 bubbles", "9 个气泡"],
 "Vàng, cam, đỏ cam tích 3, 4, 5 hơi và nổ thêm tối đa 5, 7, 8 ô. Bóng đủ hơi kích nổ lẫn nhau. Ô xẹp chặn hơi. Ô xẹp sẵn trong vùng quà được tính khi bạn bóp trúng hoặc nổ lan tới đó.": ["Gold, orange and red bubbles hold 3, 4 and 5 air units. They pop up to 5, 7 and 8 more. Flat bubbles block air and count once you hit the toy area.", "金、橙、红泡可储存 3、4、5 格气，最多连爆 5、7、8 个泡。扁泡会阻断气流，命中玩具区域后才计入其中的扁泡。"],
 "Bạn đã mở ": ["You opened ", "已打开 "],
 " ô trong ": [" bubbles in ", " 个气泡，共用 "],
 " lượt.": [" moves.", " 步。"],
 "Bóp tự do. Còn ": ["Free play. ", "自由模式。剩余 "],
 " bóng phồng.": [" bubbles left.", " 个气泡。"],
 "Chuyển cảnh": ["Transition", "转场"],
 "Chơi": ["Playing", "游戏中"],
 "Nghỉ": ["Idle", "待机"],
 "Tạm dừng để chụp ảnh": ["Pause for screenshot", "暂停截图"]
}
export function tr(text, language = locale) {
  if (language === 'vi') return text
  return translations[text]?.[language === 'en' ? 0 : 1] ?? text
}

export function applyLanguage(language) {
  locale = language
  document.documentElement.lang = language
  document.title = tr(document.title)
  const stage = document.querySelector('#stage')
  for(const node of [stage,...stage.querySelectorAll('[aria-label]')])
    node.setAttribute('aria-label',tr(node.getAttribute('aria-label')))
  const walker = document.createTreeWalker(stage, NodeFilter.SHOW_TEXT)
  while(walker.nextNode()) {
    const node = walker.currentNode
    const label = node.data.trim()
    if(label) node.data = node.data.replace(label,tr(label))
  }
  document.querySelector('#intro canvas').setAttribute('aria-label',tr('Ngủ'))
  document.querySelector('#sleep').setAttribute('aria-label',tr('Ngủ'))
  document.querySelector('#nextParcel').firstChild.data = tr('Tiếp')+' '
  const help = document.querySelectorAll('#freeHelp p')
  if(language === 'vi') {
    help[3].textContent = 'Gần quà sẽ có âm thanh. Bóp trúng để thấy bóng mờ. Chạm ô xẹp trên bóng mờ để nghe đồ chơi.'
    help[4].textContent = 'Bơm lại để thử lại. Khi bưu thiếp hiện rõ, bấm Tiếp rồi kéo dao sang phải để mở hộp mới.'
    return
  }
  const lines = language === 'en' ? [
    'Hold a bubble until it pops. Release early to let it spring back.',
    'Pop three neighbors, even diagonally, to turn a bubble gold. Pop it to burst up to five more.',
    'Uncover <span id="goalText"></span> in <b id="limitText"></b>. Each manual pop costs one move. Chain pops are free.',
    'Listen for nearby toys. A hit reveals a shadow. A first hit with a regular bubble sends 2 air units. Tap a flat bubble on the shadow to hear the toy.',
    'Refill to retry. When the postcard appears, tap Next and slide the cutter right.'
  ] : [
    '长按直到气泡破裂。提前松开，气泡就会回弹。',
    '戳破相邻的三个气泡（包括斜角），让中间的气泡变成金色。戳破金色气泡最多可再引爆五个。',
    '目标为 <span id="goalText"></span>，限 <b id="limitText"></b>。手动戳破消耗一步，连爆免费。',
    '靠近玩具时会听到提示音，命中后会看到剪影。首次手动用普通气泡命中可传递两格气。轻触剪影上已破的气泡可以听到玩具声。',
    '点重新充气再试一次。明信片出现后，点下一关，向右拖动小刀开箱。'
  ]
  help.forEach((node,i)=>{node.innerHTML=lines[i]})
}

// Real wrap staggers its rows, so each pocket nests between two in the next row.
// A large dome replaces one pocket and its six neighbors. Positions are pixels from the center.
// Seven colored pockets in one row above the choices spell PopPop!.
// Every window keeps the phone's upright layout. A wide one only gets more clear pockets at the sides.
export function languageGrid(width, height) {
  const size = Math.min(110, width/7, height/13.2)
  const line = size*Math.sqrt(3)/2
  const radius = size*.4, large = size*1.1
  // One row of clear pockets above the word, one below it, and one between choices.
  // The word is three rows above a choice yet centered like it, so the stagger restarts there.
  // That row sits straight above the next one and needs a full pocket of height.
  const shift = size*-.53, wordRow = -5
  const choices = [-4,0,4].map(step => ({x:0, y:(step+2)*line+shift}))
  // Covered pockets fill the sheet until a choice takes their place.
  const cells = [], covered = []
  const rows = Math.ceil((height/2+radius)/line)+1, cols = Math.ceil((width/2+radius)/size)
  for(let row=-rows;row<=rows;row++) for(let col=-cols-1;col<=cols;col++) {
    const above = row <= wordRow
    const x = (col+((row&1) !== Number(above) ? .5 : 0))*size, y = row*line-(above ? size-line : 0)+shift
    if (Math.abs(x) >= width/2+radius || Math.abs(y) >= height/2+radius) continue
    const choice = choices.findIndex(c => Math.hypot(x-c.x,y-c.y) < size*1.1)
    if (choice >= 0) covered.push({x,y,col,row,choice})
    else cells.push({x,y,col,row,slot:row === wordRow && Math.abs(col) <= 3 ? col+3 : -1})
  }
  return {size,radius,large,choices,cells,covered}
}

// Clear bubbles give way quickly, resist, then strain until the film tears.
// Select only fully visible clear pockets. Never use a title letter or a language button.
export function practiceCluster(grid,width,height){
  const cells=grid.cells.filter(c=>c.slot<0 && Math.abs(c.x)+grid.radius<width/2 && Math.abs(c.y)+grid.radius<height/2)
  let best=[],score=-Infinity
  for(const c of cells){
    const near=cells.filter(q=>c!==q && Math.hypot(q.x-c.x,q.y-c.y)<grid.size*1.04)
    // Keep the same upright hub when browser chrome changes the visible height.
    const rank=near.length*3-Math.hypot(c.x/grid.size+2,c.y/grid.size+.53)*.7
    if(near.length>=3 && rank>score){
      best=[c,...near.sort((a,b)=>a.y-b.y||a.x-b.x)]
      score=rank
    }
  }
  return best
}

export function pointingHand(){
  const hand=document.createElement('b')
  hand.className='airHand'
  hand.innerHTML='<svg viewBox="0 0 64 74"><g stroke="#713719" stroke-width="3.5" stroke-linejoin="round"><path fill="#ffcf93" d="M23 60 Q13 56 5 42 Q1 34 9 34 L18 39 V10 C18 1 30 1 30 10 V28 Q36 21 42 29 Q50 26 53 34 Q63 33 60 46 L55 61Z"/><path fill="#2fb9ad" d="M21 58 H56 V71 H21Z"/></g><path fill="#fff2d7" d="M21 11 Q24 3 27 11 V16 H21Z"/></svg>'
  hand.setAttribute('aria-hidden','true')
  return hand
}

export function airLesson(cells,burst,refill,win,reduced,previous=[],sound=()=>{},complete=()=>{}){
  if(cells.length<4) return
  const [hub,...ring]=cells
  const used=new Set()
  // A landscape cluster can have fewer neighbours. Preserve the charge even
  // when a previously pressed neighbour no longer fits in the visible area.
  for(const i of previous){
    const cell=ring[i] || ring.find(c=>!used.has(c))
    if(cell) used.add(cell)
  }
  for(const cell of used) cell.classList.add('flat')
  let closed=false,reminder
  // Reuse the easy sheet's painted caps. Only repaint a tile when its state changes.
  const tiles=cells.map((c,i)=>{
    c.classList.add('airCell')
    const shared=c.classList.contains('filmPocket')
    if(shared && i!==0) return ()=>{}
    const tile=document.createElement('canvas')
    tile.width=tile.height=196
    tile.className='airCap'
    c.prepend(tile)
    const ctx=tile.getContext('2d'),spot={i,x:98,y:98}
    let last
    return charge=>{
      if(charge===last) return
      last=charge
      ctx.clearRect(0,0,196,196)
      if(shared){
        c.classList.toggle('airLoaded',charge>0)
        if(charge<=0) return
      }
      drawPocket(ctx,spot,0,charge<0,null,Math.max(0,charge))
    }
  })
  const hand=pointingHand()
  const dots=document.createElement('b')
  dots.className='airDots'
  hub.append(dots)
  hub.classList.add('airHub')
  function show(){
    clearTimeout(reminder)
    tiles.forEach((paint,i)=>paint(i ? (used.has(cells[i])?-1:0) : Math.min(5,used.size)))
    for(const c of cells) c.classList.remove('airNext')
    const next=used.size>=3?hub:ring.find(c=>!used.has(c))
    next.classList.add('airNext')
    dots.textContent='●'.repeat(Math.min(3,used.size))+'○'.repeat(Math.max(0,3-used.size))
    hub.classList.toggle('airGold',used.size>=3)
    next.append(hand)
    hand.hidden=false
  }
  show()
  function stop(keepFilm=false){
    closed=true
    clearTimeout(reminder)
    for(const c of cells){
      c.classList.remove('airHub','airGold','airNext')
      if(keepFilm) continue
      c.classList.remove('airCell','airLoaded')
      c.querySelector('.airCap')?.remove()
    }
    dots.remove()
    hand.remove()
  }
  return {stop, progress:()=>[...used].map(c=>ring.indexOf(c)).sort((a,b)=>a-b),
    touch:()=>{
      if(closed) return
      hand.hidden=true
      clearTimeout(reminder)
      reminder=setTimeout(()=>{hand.hidden=false},750)
    }, holds:c=>used.has(c)&&!closed,
    hit(c){
      if(closed || !cells.includes(c)) return
      if(c!==hub){
        if(used.has(c)) return
        used.add(c)
        sound('airTransfer',Math.min(used.size,5))
        show()
        if(!reduced){
          const from=c.getBoundingClientRect(),to=hub.getBoundingClientRect()
          for(const delay of [0,65,130]){
            const puff=document.createElement('b')
            puff.style.cssText='position:absolute;left:40%;top:40%;width:20%;height:20%;border-radius:50%;background:#fffcde;box-shadow:0 0 6px #ffd557;pointer-events:none'
            hub.append(puff)
            puff.animate([{translate:(from.x-to.x)+'px '+(from.y-to.y)+'px',scale:.45},{scale:1.1,offset:.6},{translate:'0 0',scale:0}],{duration:250,delay,fill:'both'}).onfinish=()=>puff.remove()
          }
          hub.animate([{scale:1},{scale:1.12},{scale:1}],{duration:310,delay:90})
        }
      }else if(used.size<3){
        used.clear()
        cells.forEach(refill)
        show()
      }else{
        if(used.size>=4) sound('mega',Math.min(5,used.size))
        if(used.size<ring.length) sound('cascade')
        stop(true)
        tiles[0](-1)
        const rest=ring.filter(n=>!used.has(n))
        rest.forEach((n,k)=>setTimeout(()=>{
          if(!n.isConnected || !n.classList.contains('airCell')) return
          tiles[cells.indexOf(n)](-1)
          if(!n.classList.contains('flat')) burst(n)
        },reduced?0:80*(k+1)))
        // Reveal the reward after the wave, not on top of the first burst.
        complete()
        setTimeout(()=>{
          if(!hub.isConnected || !hub.classList.contains('airCell')) return
          win(hub)
          setTimeout(()=>{stop();cells.forEach(refill)},1800)
        },reduced?0:80*rest.length+60)
      }
    }}
}

export function squeezeDepth(u) {
  if (u <= 0) return 0
  if (u >= 1) return 1
  return u < .35 ? .62*(1-(1-u/.35)**2) : .62+.38*((u-.35)/.65)**1.6
}

// A hanging sheet of film as a small cloth. The top edge unzips from one side, then it all falls.
// Units are pixels from the center of the screen, z points at the viewer.
export class FallingSheet {
  constructor(width, height, from, cfg) {
    this.cfg = cfg
    this.from = from
    this.time = 0
    this.width = width*1.05
    this.height = height*1.04
    this.nx = 8
    this.ny = Math.max(5,Math.min(18,Math.round(this.nx*height/width)))
    this.gravity = cfg.gravity*height
    const {nx,ny} = this, count = (nx+1)*(ny+1)
    this.now = new Float64Array(count*3)
    this.held = new Uint8Array(count)
    this.links = []
    for(let j=0;j<=ny;j++) for(let i=0;i<=nx;i++) {
      const k = this.at(i,j)
      this.now[k*3] = (i/nx-.5)*this.width
      this.now[k*3+1] = (j/ny-.5)*this.height
      this.held[k] = j === 0 ? 1 : 0
      for(const [di,dj,stiff] of [[1,0,1],[0,1,1],[1,1,.35],[-1,1,.35],[2,0,.06],[0,2,.06]]) {
        const a = i+di, b = j+dj
        if (a < 0 || a > nx || b > ny) continue
        const length = Math.hypot(di*this.width/nx,dj*this.height/ny)
        this.links.push([k,this.at(a,b),length,stiff])
      }
    }
    this.before = this.now.slice()
  }
  at(i, j) { return j*(this.nx+1)+i }
  // The burst shoves the film around it toward the viewer.
  kick(x, y, force) {
    const {now,before} = this
    for(let k=0;k<this.held.length;k++) {
      if (this.held[k]) continue
      const dx = now[k*3]-x, dy = now[k*3+1]-y, near = Math.exp(-(dx*dx+dy*dy)/(2*(this.width*.3)**2))
      before[k*3+2] -= force*near
      before[k*3] -= Math.sign(dx)*force*.18*near
    }
  }
  step(dt) {
    const {now,before,held,links,nx} = this
    this.time += dt
    for(let i=0;i<=nx;i++) {
      const u = this.from > 0 ? 1-i/nx : i/nx
      if (this.time > this.cfg.unzipMs/1000*u) held[i] = 0
    }
    const pull = this.gravity*dt*dt, air = this.gravity*.3*dt*dt
    for(let k=0;k<held.length;k++) {
      if (held[k]) continue
      const x = now[k*3], y = now[k*3+1], z = now[k*3+2]
      now[k*3] += (x-before[k*3])*.995
      now[k*3+1] += (y-before[k*3+1])*.998+pull
      // Air rolls under the film in slow waves and gives it folds.
      now[k*3+2] += (z-before[k*3+2])*.985+
        air*Math.sin(x/this.width*7+y/this.height*9-this.time*7)
      before[k*3] = x
      before[k*3+1] = y
      before[k*3+2] = z
    }
    for(let pass=0;pass<7;pass++) for(const [a,b,length,stiff] of links) {
      const share = 2-held[a]-held[b]
      if (!share) continue
      const dx = now[a*3]-now[b*3], dy = now[a*3+1]-now[b*3+1], dz = now[a*3+2]-now[b*3+2]
      const d = Math.hypot(dx,dy,dz) || 1e-6
      // Film folds easily but does not stretch.
      const f = (d-length)/d*stiff*(d < length ? .35 : 1)/share
      if (!held[a]) { now[a*3] -= dx*f; now[a*3+1] -= dy*f; now[a*3+2] -= dz*f }
      if (!held[b]) { now[b*3] += dx*f; now[b*3+1] += dy*f; now[b*3+2] += dz*f }
    }
  }
  // Screen position of a grid point, with a little perspective.
  point(k) {
    const near = 1500/(1500-Math.max(-700,Math.min(700,this.now[k*3+2])))
    return [this.now[k*3]*near,this.now[k*3+1]*near]
  }
  // Where a spot of the flat sheet is now: a CSS matrix without its translation reference.
  place(x, y) {
    const {nx,ny} = this
    const u = (x/this.width+.5)*nx, v = (y/this.height+.5)*ny
    const i = Math.max(0,Math.min(nx-1,Math.floor(u))), j = Math.max(0,Math.min(ny-1,Math.floor(v)))
    const s = u-i, t = v-j
    const a = this.point(this.at(i,j)), b = this.point(this.at(i+1,j)), c = this.point(this.at(i,j+1)), e = this.point(this.at(i+1,j+1))
    const w = this.width/nx, h = this.height/ny
    const mix = q => (a[q]*(1-s)+b[q]*s)*(1-t)+(c[q]*(1-s)+e[q]*s)*t
    const across = q => ((b[q]-a[q])*(1-t)+(e[q]-c[q])*t)/w, down = q => ((c[q]-a[q])*(1-s)+(e[q]-b[q])*s)/h
    return [across(0),across(1),down(0),down(1),mix(0)-x,mix(1)-y]
  }
  gone(height) {
    for(let k=0;k<this.held.length;k++) if (this.now[k*3+1] < height/2+80) return false
    return true
  }
}

// Air escapes away from the finger. A centered touch falls back to the lit lower right.
export function bulgeDirection(px, py) {
  const x = (50-px)/20+.2, y = (50-py)/20+.23, length = Math.hypot(x,y) || 1
  return [x/length,y/length]
}

// One damped spring step for a pocket tugged or kicked by its neighbor.
export function springStep(body, tx, ty, dt, {stiffness,damping}) {
  body.vx += ((tx-body.x)*stiffness-body.vx*damping)*dt
  body.vy += ((ty-body.y)*stiffness-body.vy*damping)*dt
  body.x += body.vx*dt
  body.y += body.vy*dt
  return Math.abs(body.x-tx)+Math.abs(body.y-ty) > .05 || Math.abs(body.vx)+Math.abs(body.vy) > 2
}

const filmClamp = v => Math.max(0,Math.min(1,v))
const filmStep = (a,b,v) => { const k = filmClamp((v-a)/(b-a)); return k*k*(3-2*k) }
function filmNoise(seed) {
  const grid = (x,y) => {
    let n = Math.imul(x,374761393)+Math.imul(y,668265263)+Math.imul(seed,1442695041)|0
    n = Math.imul(n^n>>>13,1274126177)
    return ((n^n>>>16)>>>0)/4294967296
  }
  return (x,y) => {
    const ix = Math.floor(x), iy = Math.floor(y), fx = x-ix, fy = y-iy
    const u = fx*fx*(3-2*fx), v = fy*fy*(3-2*fy)
    const top = grid(ix,iy)*(1-u)+grid(ix+1,iy)*u, low = grid(ix,iy+1)*(1-u)+grid(ix+1,iy+1)*u
    return top*(1-v)+low*v
  }
}

// Burst domes come from a film simulation. Rebuild them with: node tools/bake-film.mjs
export const huskCount = 7
export const huskImages = [
  ...Array.from({length:huskCount},(_,i) => 'film/husk'+i+'.png'),
  ...['vi','en','zh-Hans'].map(lang => 'film/husk-'+lang+'.png'),
]

// Escaping air: torn, soft streaks that thin out from the middle. No outline anywhere.
export function airPixels(size, seed, tint = [255,255,255]) {
  const noise = filmNoise(seed), data = new Uint8ClampedArray(size*size*4)
  for(let j=0;j<size;j++) for(let i=0;i<size;i++) {
    const x = (i+.5)/size*2-1, y = (j+.5)/size*2-1, r = Math.hypot(x,y) || .001
    if (r >= 1) continue
    const ux = x/r, uy = y/r, twist = .5*(noise(x*2.5+11,y*2.5)-.5)
    const jets = noise((ux+uy*twist)*4.4+30,(uy-ux*twist)*4.4+r*.9)
    const cloud = .6*noise(x*3.4+5,y*3.4+17)+.28*noise(x*7.2,y*7.2+3)+.12*noise(x*15,y*15)
    // Each jet reaches its own distance, which keeps the front ragged.
    const reach = .62+.36*jets
    const body = filmStep(.02,.3,r)*(1-filmStep(reach*.4,reach,r))
    const k = (j*size+i)*4
    data[k] = tint[0]; data[k+1] = tint[1]; data[k+2] = tint[2]
    data[k+3] = 255*filmClamp(body*filmStep(.24,.72,cloud*.65+jets*.35)*1.15)
  }
  return data
}

// Show the final sheet immediately. The background and reward art can finish loading underneath.
export function chooseLanguage(sound, cfg, boardReady, asset = name => 'assets/'+name) {
  const root = document.querySelector('#language')
  const wrap = root.querySelector('.bubbleField')
  const stage = document.querySelector('#stage')
  const keys = [...wrap.querySelectorAll('button')]
  const abort = new AbortController()
  const on = (node, event, fn) => node.addEventListener(event, fn, {signal:abort.signal})
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
  const {tapMs,waveMs,clear,idle} = cfg.language
  const holdMs=cfg.pressMs
  const printed=new WeakMap()
  function printCap(cell,index){
    if(printed.has(cell)) return
    const tile=document.createElement('canvas')
    tile.className='printedCap'
    tile.setAttribute('aria-hidden','true')
    const large=cell.tagName==='BUTTON'
    const displaySize=(grid?.size||110)*(large?2.76:1.28)
    tile.width=tile.height=Math.min(large?392:196,Math.ceil(displaySize*window.devicePixelRatio))
    const ctx=tile.getContext('2d')
    const update=(pressure=0,dx=0,dy=0)=>drawMenuPocket(ctx,index,cell.classList.contains('flat'),pressure,dx,dy)
    printed.set(cell,update)
    update()
    cell.append(tile)
    cell.classList.add('printed')
  }
  root.style.setProperty('--wave',waveMs+'ms')
  stage.inert = true
  // Bake the pocket and burst textures once. Afterwards the GPU only moves and fades them.
  const textures = [], pictures = []
  async function useTexture(name, url) {
    const image = new Image()
    // Keep the picture loaded, so a pocket never blinks when it first changes to this texture.
    pictures.push(image)
    image.src = url
    // Decode before the first pop needs it.
    await image.decode().catch(()=>{})
    root.style.setProperty(name,'url("'+url+'")')
  }
  // Never put a data URL in these properties. The browser reads the whole text again for every pocket
  // on every frame of a squeeze, which drops phones to single digits. Blob URLs are short.
  function useData(name, url) {
    const bytes = Uint8Array.from(atob(url.slice(url.indexOf(',')+1)),c => c.charCodeAt(0))
    const link = URL.createObjectURL(new Blob([bytes],{type:url.slice(5,url.indexOf(';'))}))
    textures.push(link)
    return useTexture(name,link)
  }
  function loadHusk(name, file) {
    const url = asset(file)
    return url.startsWith('data:') ? useData(name,url) : useTexture(name,new URL(url,document.baseURI).href)
  }
  function useCanvas(name, sheet) {
    sheet.toBlob(blob => {
      if (!blob) return
      const url = URL.createObjectURL(blob)
      textures.push(url)
      useTexture(name,url)
    })
  }
  function bake(name, size, pixels) {
    const sheet = document.createElement('canvas')
    sheet.width = sheet.height = size
    sheet.getContext('2d').putImageData(new ImageData(pixels,size,size),0,0)
    useCanvas(name,sheet)
  }
  for(let i=0;i<huskCount;i++) loadHusk('--husk'+i,huskImages[i])
  for(let i=0;i<2;i++) bake('--air'+i,144,airPixels(144,3+i*5))
  keys.forEach((key,i) => {
    const {light} = cfg.language.film[key.lang]
    loadHusk('--husk-'+key.lang,huskImages[huskCount+i])
    for(let k=0;k<2;k++) bake('--air'+k+'-'+key.lang,144,airPixels(144,3+k*5,light))
    key.style.setProperty('--husk','var(--husk-'+key.lang+')')
  })
  const bg = root.querySelector('canvas').getContext('2d', {alpha:false})
  const started = performance.now()
  let ready = false
  const water = bg.createRadialGradient(90,150,10,90,160,190)
  water.addColorStop(0,'#8fd3b6')
  water.addColorStop(.5,'#58b3b2')
  water.addColorStop(1,'#2f86a3')
  bg.fillStyle = water
  bg.fillRect(0,0,bg.canvas.width,bg.canvas.height)
  // Install all styles before exposing the sheet, even when the intro is slow.
  const tile=document.createElement('canvas')
  tile.width=tile.height=196
  const ink=tile.getContext('2d')
  function drawSkin(i, flat, air) {
    ink.clearRect(0,0,196,196)
    drawPocket(ink,{x:98,y:98,i},0,flat,null,air)
    return tile
  }
  // The full pockets are on the first frame. The rest can be encoded behind it.
  for(let i=0;i<4;i++) useData('--cap'+i,drawSkin(i,false).toDataURL())
  for(let i=0;i<4;i++) useCanvas('--fold'+i,drawSkin(i,true))
  // Each pocket owns its pressure. Share five still images instead of animating a canvas per cell.
  for(let n=1;n<=5;n++) useCanvas('--pressure'+n,drawSkin(0,false,n))
  wrap.classList.add('painted')
  boardReady.then(() => {
    if(dropped) return
    ready=true
    if(!chosen){
      keys.forEach((key,i)=>shine(key,350+i*120,800))
    }
  })
  root.hidden = false
  let active, chosen = false, dropped = false, touched = -Infinity, grid
  // Pocket centers, squeezes in progress, and pockets moving on their springs.
  let spots = new Map(), squeezeFrame = 0, squeezeTime = 0, crinkled = 0, popped = 0
  const squeezes = new Map(), bodies = new Map()
  const effects = document.createElement('div')
  effects.className = 'bubbleFx'
  effects.setAttribute('aria-hidden','true')
  wrap.after(effects)
  // Every dome sits in a bare holder at its center. The falling sheet moves only the holders: restyling
  // the domes themselves, with their variables and gradients, takes longer on every frame.
  const holders = new WeakMap()
  function place(node,x,y,r,seed) {
    let holder = holders.get(node)
    if (!holder) {
      holders.set(node, holder = document.createElement('div'))
      holder.append(node)
    }
    holder.style.left = 'calc(50% + '+x+'px)'
    holder.style.top = 'calc(50% + '+y+'px)'
    node.style.left = node.style.top = -r+'px'
    node.classList.add('dome')
    node.style.removeProperty('transform')
    spots.set(node,{x,y,r,seed})
  }
  let bounds
  function fill() {
    const rect=root.getBoundingClientRect()
    if(!rect.width || !rect.height) return
    if(chosen){
      // The cloth uses the coordinates at release. Scale its two layers together
      // if the address bar moves or the phone rotates mid-fall.
      const scale=Math.max(rect.width/bounds.width,rect.height/bounds.height)
      for(const layer of [wrap,effects,root.querySelector('.plate')]){
        if(!layer) continue
        layer.style.width=bounds.width+'px'
        layer.style.height=bounds.height+'px'
        layer.style.transform='translate('+(rect.width-bounds.width)/2+'px,'+(rect.height-bounds.height)/2+'px) scale('+scale+')'
      }
      return
    }
    if(bounds && bounds.width===rect.width && bounds.height===rect.height){
      bounds=rect
      return
    }
    cancel()
    if(active) return
    bounds=rect
    const saved=new Map()
    for(const [cell,p] of spots){
      if(p.key && !root.classList.contains('refilling'))
        saved.set(p.key,cell.classList.contains('flat')?-1:p.air)
    }
    strokes.clear()
    for(const [cell,squeeze] of squeezes) if(squeeze.voiced) voice('release',cell,0)
    squeezes.clear()
    bodies.clear()
    spots = new Map()
    grid = languageGrid(bounds.width, bounds.height)
    wrap.style.setProperty('--cell',grid.size+'px')
    grid.choices.forEach(({x,y},i)=>{
      printCap(keys[i],i)
      place(keys[i],x,y,grid.large,.15+.3*i)
    })
    for(const {x,y,col,row,slot} of grid.cells) {
      const cell = document.createElement('i')
      cell.setAttribute('aria-hidden','true')
      const mix = Math.abs(Math.sin(col*12.99+row*78.23)*437.5)%1
      cell.style.setProperty('--husk','var(--husk'+Math.floor(mix*huskCount)+')')
      if (slot >= 0) {
        cell.className = 'letter tint'+slot%4
        cell.append(document.createElement('span'))
        print(cell,slot)
        printCap(cell,slot)
      }else{
        const style=Math.floor(mix*4)
        cell.className='filmPocket'
        cell.style.setProperty('--cap','var(--cap'+style+')')
        cell.style.setProperty('--fold','var(--fold'+style+')')
      }
      place(cell,x,y,slot>=0 ? grid.size*.47 : grid.radius,mix)
      if(slot<0){
        const spot=spots.get(cell)
        spot.key=row+','+col
        const old=saved.get(spot.key)
        if(old===-1) cell.classList.add('flat')
        else if(old) setAir(cell,old)
      }
    }
    wrap.replaceChildren(...[...spots.keys()].map(cell => holders.get(cell)))
  }
  // The sheet keeps itself company while nobody touches it. Only transforms move, as during a squeeze.
  const later = (fn, ms) => setTimeout(()=>{ if (!dropped) fn() },ms)
  function hop(node, delay = 0, [wide,tall] = [1.1,1.1], duration = 520) {
    if (reduced || node.classList.contains('flat') || bodies.has(node) || active?.button === node) return
    const motion = node.animate([{transform:'scale(1)'},{transform:'scale('+wide+','+tall+')',offset:.32},
      {transform:'scale('+(2-wide)+','+(2-tall)+')',offset:.62},{transform:'scale(1)'}],{duration,delay,easing:'ease-in-out'})
    motion.id = 'idle'
  }
  function settle(node) {
    for(const motion of node.getAnimations()) if (motion.id === 'idle') motion.cancel()
  }
  // Air runs outward from a dome and lifts the pockets it passes.
  function swell(from, delay, reach) {
    const c = spots.get(from)
    if (!c) return
    for(const [cell,spot] of spots) {
      if (cell === from || cell.tagName === 'BUTTON') continue
      const d = Math.hypot(spot.x-c.x,spot.y-c.y)/grid.size
      if (d > reach) continue
      const lift = 1+.17*(1-d/(reach+1))
      hop(cell,delay+(d-1)*85,[lift,lift],460)
    }
  }
  function inflate(cell) {
    if (chosen || !spots.has(cell) || !cell.classList.contains('flat')) return
    cell.classList.remove('flat')
    printed.get(cell)?.()
    if (reduced) return
    cell.animate([{transform:'scale(.7,.62)'},{transform:'scale(1.15)',offset:.45},
      {transform:'scale(.95)',offset:.72},{transform:'scale(1)'}],{duration:460,easing:'ease-out'}).id = 'idle'
  }
  const shows = [
    function name() {
      word().forEach((cell,i)=>hop(cell,i*85,[1.2,1.24],560))
    },
    function invite() {
      keys.forEach((key,i)=>{ hop(key,i*300,[1.075,.95],640); shine(key,i*300+200,800); swell(key,i*300+120,2.7) })
    },
  ]
  let turn = 0
  function play() {
    if (dropped) return
    if (ready && !document.hidden && !chosen && !active && !squeezes.size && performance.now()-touched > idle.quietMs)
      shows[turn++%shows.length]()
    setTimeout(play,idle.everyMs)
  }
  function print(cell, slot) {
    const letter = 'PopPop!'[slot], span = cell.firstElementChild
    span.textContent = letter
    span.className = 'pg'.includes(letter) ? 'low' : ''
  }
  const word = () => [...spots.keys()].filter(cell => cell.classList.contains('letter'))
  // A glossy streak slides across one dome and stays inside its round edge.
  function shine(node, delay, ms) {
    if (reduced || !spots.has(node) || node.classList.contains('flat')) return
    const clip = document.createElement('b'), streak = document.createElement('u')
    clip.className = 'shine'
    clip.append(streak)
    node.append(clip)
    streak.animate([{transform:'translateX(-130%) skewX(-20deg)'},{transform:'translateX(230%) skewX(-20deg)'}],
      {duration:ms,delay,easing:'ease-in-out',fill:'both'}).finished.catch(()=>{}).then(()=>clip.remove())
  }
  // Pockets fill from the middle outward on arrival. They can be pressed from the first frame.
  function arrive() {
    if (reduced) return
    for(const [cell,{x,y}] of spots) {
      const delay = cell.tagName === 'BUTTON' ? 0 : 60+Math.hypot(x,y)/grid.size*55
      cell.animate([{transform:'scale(.2)',opacity:0},{transform:'scale(1.13)',opacity:1,offset:.55},
        {transform:'scale(.96)',offset:.78},{transform:'scale(1)',opacity:1}],
        {duration:480,delay,easing:'ease-out',fill:'backwards'}).id = 'idle'
    }
    setTimeout(play,1500)
  }
  // iPhone starts audio only when a finger lifts, never when it lands. Sounds sent to a sleeping
  // context would all fire at once later, so keep just the latest pop and drop the rest.
  let missed
  function wake() {
    const ctx = sound.ctx
    if (!ctx || ctx.state === 'running') return
    ctx.resume().then(() => {
      if (missed && performance.now()-missed.time < 260) sound.play(...missed.args)
      missed = null
    }).catch(()=>{})
  }
  function voice(...args) {
    if (!sound.ctx || sound.ctx.state === 'running') sound.play(...args)
    else if (args[0] === 'wrapPop') missed = {args,time:performance.now()}
  }
  const wakeEvents = ['touchend','pointerup','click','keydown']
  for(const event of wakeEvents) window.addEventListener(event,wake,true)
  const strokes = new Map()
  function buzz(ms) {
    if (!(navigator.maxTouchPoints > 0) || !navigator.vibrate) return
    try { navigator.vibrate(ms) } catch { /* Optional device feedback. */ }
  }
  // The nearest dome edge wins, which also catches touches in the gaps.
  function pick(x,y) {
    let best, nearest = Infinity
    for(const [cell,spot] of spots) {
      const gap = Math.hypot(x-bounds.left-bounds.width/2-spot.x,y-bounds.top-bounds.height/2-spot.y)-spot.r
      if (gap < nearest) { nearest = gap; best = cell }
    }
    return best
  }
  // The film joins every pocket, so each squeeze reaches the pockets around it.
  function around(cell, visit, reach = 2.1) {
    const c = spots.get(cell)
    for(const [other,o] of spots) {
      if (other===cell) continue
      const dx = o.x-c.x, dy = o.y-c.y, px = Math.hypot(dx,dy), d = px/grid.size
      if (d > reach) continue
      const loose = other.tagName==='BUTTON' ? .45 : other.classList.contains('flat') ? .6 : 1
      visit(other, dx/px, dy/px, loose/(d*d))
    }
  }
  function bodyOf(cell) {
    let body = bodies.get(cell)
    if (!body) bodies.set(cell, body = {x:0,y:0,vx:0,vy:0,tx:0,ty:0,p:0})
    return body
  }
  function setAir(cell,n){
    spots.get(cell).air=n
    if(!n){
      cell.removeAttribute('data-air')
      cell.style.removeProperty('--charged')
      return
    }
    cell.dataset.air=n
    cell.style.setProperty('--charged','var(--pressure'+n+',var(--cap))')
  }
  function neighborsOf(cell){
    const ring=[]
    around(cell,n=>{
      const p=spots.get(n)
      if(p.key && !p.pending && !n.classList.contains('flat') && !n.classList.contains('airHub')) ring.push(n)
    },1.04)
    return ring
  }
  function spreadAir(cell,power,relay){
    const ring=neighborsOf(cell)
    if(power<3){
      if(relay) return
      let highest=0
      const from=spots.get(cell)
      for(const n of ring){
        const p=spots.get(n)
        if(p.air>=5) continue
        const next=(p.air||0)+1
        setAir(n,next)
        highest=Math.max(highest,next)
        if(reduced) continue
        const puff=document.createElement('b')
        puff.className='airStream'
        n.append(puff)
        puff.animate([{transform:'translate('+(from.x-p.x)+'px,'+(from.y-p.y)+'px) scale(.5)'},
          {transform:'translate(0,0) scale(1.1)',offset:.72},{opacity:0}],{duration:190}).onfinish=()=>puff.remove()
        n.animate([{scale:1},{scale:1.12},{scale:1}],{delay:100,duration:240})
      }
      if(highest && !cell.classList.contains('airCell')) voice('airTransfer',highest)
      return
    }
    const strongest=(a,b)=>(spots.get(b).air||0)-(spots.get(a).air||0)
    const targets=ring.sort(strongest)
    if(power>=4){
      voice('mega',power)
      // Reach the outer ring only through an intact pocket.
      const outer=new Set(ring.flatMap(neighborsOf))
      targets.push(...[...outer].filter(n=>!ring.includes(n)).sort(strongest))
    }
    if(targets.length) voice('cascade')
    targets.slice(0,[0,0,0,5,7,8][power]).forEach((n,k)=>{
      const p=spots.get(n)
      p.pending=true
      later(()=>{
        p.pending=false
        if(chosen || !spots.has(n) || n.classList.contains('flat') || n.classList.contains('airHub')) return
        pop(n,squeezes.get(n)||{seed:p.seed,start:0},true)
      },72*(k+1))
    })
  }
  function pop(cell, squeeze, relay=false) {
    if(cell.classList.contains('flat')) return
    const spot=spots.get(cell)
    const power=spot.air||0
    if(power) setAir(cell,0)
    squeezes.delete(cell)
    cell.classList.remove('pinch')
    // A longer squeeze stores more air, so it bursts harder.
    const force = Math.min(1, (performance.now()-squeeze.start)/(squeeze.duration??clear.holdMs))
    if (squeeze.voiced) voice('snap',cell)
    voice('wrapPop', squeeze.seed, force, Math.max(-1,Math.min(1,spots.get(cell).x*2/bounds.width)))
    buzz(cfg.haptics.popMs)
    burst(cell, squeeze.seed, force, !squeeze.voiced)
    if(spot.key && !cell.classList.contains('airHub')) spreadAir(cell,power,relay)
    if(!chosen && !cell.classList.contains('letter')){
      const plain=[...spots.keys()].filter(n=>n.tagName==='I' && !n.classList.contains('letter'))
      const flat=plain.filter(n=>n.classList.contains('flat'))
      if(flat.length>=plain.length*.78 && !root.classList.contains('refilling')){
        root.classList.add('refilling')
        for(const n of plain) if(spots.get(n).air) setAir(n,0)
        flat.forEach(n=>later(()=>inflate(n),reduced?0:700*(.5-spots.get(n).y/bounds.height)))
        later(()=>root.classList.remove('refilling'),900)
      }
    }
    if(cell.classList.contains('letter')) later(()=>inflate(cell),900)
  }
  function burst(cell, seed, force, light) {
    settle(cell)
    cell.classList.add('flat')
    printed.get(cell)?.()
    if (reduced) return
    around(cell,(other,dx,dy,near)=>{
      const body = bodyOf(other), speed = clear.kick*grid.size*near*(.75+.45*force)
      body.vx += dx*speed
      body.vy += dy*speed
    })
    wakeFilm()
    burstFx(cell, seed, force, light)
  }
  function burstFx(cell, seed, force, light) {
    const c = spots.get(cell), large = cell.tagName==='BUTTON'
    const width = large ? c.r*2 : grid.size
    const blast = document.createElement('b')
    blast.style.cssText += 'left:'+(bounds.width/2+c.x)+'px;top:'+
      (bounds.height/2+c.y)+'px;width:'+width+'px;font-size:'+width+'px;--turn:'+
      Math.round(seed*360)+'deg;--reach:'+(2.1+.6*force).toFixed(2)
    if (large) for(const k of [0,1]) blast.style.setProperty('--air'+k,'var(--air'+k+'-'+cell.lang+')')
    // Swipes stack many bursts, so each one gets a layer less.
    if (!light) blast.append(document.createElement('i'))
    effects.append(blast)
    setTimeout(()=>blast.remove(),680)
  }
  function runSqueezes(now) {
    squeezeFrame = 0
    if (chosen) return
    const dt = Math.min(.032, Math.max(.001,(now-squeezeTime)/1000))
    squeezeTime = now
    for(const body of bodies.values()) body.tx = body.ty = body.p = 0
    for(const [cell,squeeze] of [...squeezes]) {
      const time = performance.now()
      let depth = squeezeDepth((time-squeeze.start)/squeeze.duration)
      if (squeeze.released) {
        const left = Math.max(clear.minMs, clear.tapMs-(squeeze.released-squeeze.start))
        depth = Math.max(depth, squeeze.depth+(1-squeeze.depth)*(time-squeeze.released)/left)
      }
      // A fast swipe rattles off one pop after another instead of a single merged bang.
      if (depth >= 1 && (squeeze.voiced || time-popped >= clear.rattleMs)) {
        popped = time
        pop(cell,squeeze)
        continue
      }
      depth = Math.min(1,depth)
      printed.get(cell)?.(depth)
      cell.style.setProperty('--p',depth.toFixed(3))
      // Overfilled film trembles just before it gives way.
      const shake = Math.max(0,depth-.72)*.055*grid.size
      const body = bodyOf(cell)
      body.p = depth
      body.x = Math.sin(time*.19)*shake
      body.y = Math.cos(time*.23)*shake
      if (squeeze.voiced) voice('stretch',cell,depth)
      around(cell,(other,dx,dy,near)=>{
        const pulled = bodyOf(other)
        pulled.tx -= dx*depth*near*clear.pull*grid.size
        pulled.ty -= dy*depth*near*clear.pull*grid.size
      })
    }
    if (active) {
      // A large dome holds four pockets of air, so it drags a wider patch of film.
      const {button,pressure} = active, shake = Math.max(0,pressure-.72)*.075*grid.size
      const body = bodyOf(button)
      body.p = pressure
      body.x = Math.sin(now*.17)*shake
      body.y = Math.cos(now*.21)*shake
      around(button,(other,dx,dy,near)=>{
        const pulled = bodyOf(other)
        pulled.tx -= dx*pressure*near*3*clear.pull*grid.size
        pulled.ty -= dy*pressure*near*3*clear.pull*grid.size
      },3.2)
    }
    for(const [cell,body] of bodies) {
      let moving = true
      if (!squeezes.has(cell) && active?.button!==cell) {
        // Two short steps keep the spring stable after a dropped frame.
        springStep(body,body.tx,body.ty,dt/2,clear)
        moving = springStep(body,body.tx,body.ty,dt/2,clear) || body.tx || body.ty
      }
      const swell = cell.tagName==='BUTTON' ? clear.swellLarge : clear.swell
      if (moving) cell.style.transform = 'translate3d('+body.x.toFixed(2)+'px,'+body.y.toFixed(2)+'px,0) scale('+
        (1+swell[0]*body.p).toFixed(4)+','+(1+swell[1]*body.p).toFixed(4)+')'
      else { cell.style.removeProperty('transform'); bodies.delete(cell) }
    }
    // A pop above may already have asked for the next frame.
    if (!squeezeFrame && (squeezes.size || bodies.size || active)) squeezeFrame = requestAnimationFrame(runSqueezes)
  }
  function wakeFilm() {
    if (squeezeFrame || reduced) return
    squeezeTime = performance.now()
    squeezeFrame = requestAnimationFrame(runSqueezes)
  }
  // The dent starts under the fingertip and keeps clear of the welded rim.
  function placeDent(cell, x, y) {
    const c = spots.get(cell)
    const spot = off => Math.round(50+100*Math.max(-.2,Math.min(.2,off/(c.r*2))))
    const px = spot(x-bounds.left-bounds.width/2-c.x), py = spot(y-bounds.top-bounds.height/2-c.y)
    cell.style.setProperty('--px',px+'%')
    cell.style.setProperty('--py',py+'%')
    const [ux,uy] = bulgeDirection(px,py)
    cell.style.setProperty('--ux',ux.toFixed(3))
    cell.style.setProperty('--uy',uy.toFixed(3))
  }
  function crinkle(cell) {
    const now = performance.now()
    if (now-crinkled < 70) return
    crinkled = now
    voice('crumple')
    buzz(cfg.haptics.crumpleMs)
    if (!reduced) cell.animate([{transform:'scale(1)'},{transform:'scale(.86,.9)',offset:.3},
      {transform:'scale(1.03)',offset:.7},{transform:'scale(1)'}],{duration:190,easing:'ease-out'})
  }
  function pinch(cell, x, y, swipe) {
    if (chosen || cell?.tagName !== 'I' || squeezes.has(cell) || spots.get(cell)?.pending) return
    touched = performance.now()
    if (cell.classList.contains('flat')) return crinkle(cell)
    const guided=cell.classList.contains('filmPocket')
    const squeeze = {start:performance.now(),released:0,depth:0,voiced:!swipe,seed:spots.get(cell).seed,
      duration:guided?cfg.pressMs:clear.holdMs}
    if (reduced && !guided) { pop(cell,squeeze); return }
    settle(cell)
    placeDent(cell,x,y)
    cell.style.setProperty('--p',0)
    cell.classList.add('pinch')
    if (squeeze.voiced) voice('press',cell)
    buzz(cfg.haptics.touchMs)
    squeezes.set(cell,squeeze)
    if(reduced){
      const finish=()=>{
        if(!chosen && squeezes.get(cell)===squeeze) pop(cell,squeeze)
      }
      const timeout=setTimeout(finish,squeeze.duration)
      return ()=>{
        clearTimeout(timeout)
        if(squeezes.get(cell)!==squeeze) return
        if(performance.now()-squeeze.start>=squeeze.duration) return finish()
        squeezes.delete(cell)
        cell.classList.remove('pinch')
        if(squeeze.voiced) voice('release',cell,.4)
      }
    }
    wakeFilm()
    return () => {
      if (squeeze.released) return
      if(guided && squeezes.has(cell) && performance.now()-squeeze.start<squeeze.duration){
        squeezes.delete(cell)
        cell.classList.remove('pinch')
        if(squeeze.voiced) voice('release',cell,.4)
        hop(cell)
        return
      }
      squeeze.released = performance.now()
      squeeze.depth = squeezeDepth((squeeze.released-squeeze.start)/clear.holdMs)
    }
  }
  function cancel() {
    if (!active || active.released) return
    cancelAnimationFrame(active.frame)
    active.button.style.removeProperty('--depth')
    active.button.classList.remove('pressing')
    printed.get(active.button)?.()
    voice('release',-1,Math.max(.2,active.pressure))
    // Trapped air pushes the dome back up when the finger slides away.
    if (!reduced) active.button.animate([{transform:'scale('+(1+clear.swellLarge[0]*active.pressure)+')'},{transform:'scale(.95)',offset:.35},
      {transform:'scale(1.03)',offset:.68},{transform:'scale(1)'}],{duration:260,easing:'ease-out'})
    active = null
  }
  function ripple(button) {
    const center = spots.get(button)
    for(const [cell,spot] of spots) {
      if(cell===button || cell.classList.contains('flat')) continue
      const dx = (spot.x-center.x)/grid.size
      const dy = (spot.y-center.y)/grid.size
      const d = Math.hypot(dx,dy)
      if(d>4.5) continue
      const shift = grid.size*.22/d
      cell.style.setProperty('--dx',dx/d*shift+'px')
      cell.style.setProperty('--dy',dy/d*shift+'px')
      cell.style.animationDelay = ((d-1.3)*waveMs*.13)+'ms'
      cell.classList.add('wave')
    }
  }
  // The film loses its upper edge, sags, folds over itself and drops off the screen.
  function fallAway(button) {
    if (reduced) return root.animate([{opacity:1},{opacity:0}],{duration:200,fill:'forwards'}).finished
    const from = spots.get(button).x > 0 ? -1 : 1, W = bounds.width, H = bounds.height
    const film = new FallingSheet(W,H,from,cfg.dream.sheet), {nx,ny} = film
    const at = spots.get(button)
    film.kick(at.x,at.y,3.2)
    root.classList.add('falling')
    // Ask for all animations at once. Each separate question would make the browser restyle the sheet.
    for(const motion of wrap.getAnimations({subtree:true})) if (motion.id === 'idle') motion.cancel()
    const carried = [...spots].map(([cell,spot]) => {
      cell.classList.remove('wave')
      return [holders.get(cell),spot]
    })
    const sharp = Math.min(1.5,devicePixelRatio || 1)
    const plate = document.createElement('canvas'), shade = document.createElement('canvas')
    plate.className = 'plate'
    plate.width = Math.round(W*sharp)
    plate.height = Math.round(H*sharp)
    // Fold shading is painted small and scaled up, which also hides the seams between patches.
    shade.width = Math.ceil(W/20)
    shade.height = Math.ceil(H/20)
    const ctx = plate.getContext('2d'), tone = shade.getContext('2d')
    ctx.imageSmoothingQuality = 'high'
    root.prepend(plate)
    fill()
    const rim = []
    for(let i=0;i<=nx;i++) rim.push(film.at(i,0))
    for(let j=1;j<=ny;j++) rim.push(film.at(nx,j))
    for(let i=nx-1;i>=0;i--) rim.push(film.at(i,ny))
    for(let j=ny-1;j>0;j--) rim.push(film.at(0,j))
    function outline() {
      const points = rim.map(k => film.point(k)), path = new Path2D(), last = points.at(-1)
      path.moveTo((last[0]+points[0][0])/2,(last[1]+points[0][1])/2)
      points.forEach((q,i) => {
        const next = points[(i+1)%points.length]
        path.quadraticCurveTo(q[0],q[1],(q[0]+next[0])/2,(q[1]+next[1])/2)
      })
      path.closePath()
      return path
    }
    function paint() {
      tone.setTransform(1,0,0,1,0,0)
      tone.clearRect(0,0,shade.width,shade.height)
      tone.setTransform(.05,0,0,.05,shade.width/2,shade.height/2)
      const {now} = film
      for(let j=0;j<ny;j++) for(let i=0;i<nx;i++) {
        const a = film.at(i,j), b = film.at(i+1,j), c = film.at(i,j+1), e = film.at(i+1,j+1)
        const ux = now[e*3]-now[a*3], uy = now[e*3+1]-now[a*3+1], uz = now[e*3+2]-now[a*3+2]
        const vx = now[c*3]-now[b*3], vy = now[c*3+1]-now[b*3+1], vz = now[c*3+2]-now[b*3+2]
        const x = uy*vz-uz*vy, y = uz*vx-ux*vz, z = ux*vy-uy*vx, side = z < 0 ? -1 : 1
        const light = (-.42*x-.6*y)*side/(Math.hypot(x,y,z) || 1)
        tone.fillStyle = light > 0 ? 'rgba(240,254,254,'+Math.min(.62,light*1.15)+')' : 'rgba(6,56,74,'+Math.min(.5,-light*.9)+')'
        const [p,q,r,s] = [a,b,e,c].map(k => film.point(k))
        tone.beginPath()
        tone.moveTo(...p); tone.lineTo(...q); tone.lineTo(...r); tone.lineTo(...s)
        tone.fill()
      }
      const path = outline()
      ctx.setTransform(1,0,0,1,0,0)
      ctx.clearRect(0,0,plate.width,plate.height)
      ctx.setTransform(sharp,0,0,sharp,plate.width/2,plate.height/2)
      // Wide faint strokes stand in for a blurred shadow, which phones cannot redraw every frame.
      ctx.strokeStyle = '#04263a17'
      for(const width of [22,14,7]) {
        ctx.lineWidth = width
        ctx.stroke(path)
      }
      ctx.save()
      ctx.clip(path)
      // Frosted film keeps blurring whatever is behind it, so this picture stays with the screen.
      ctx.save()
      ctx.globalAlpha = .82
      if (W > H) ctx.rotate(-Math.PI/2)
      const wide = 1.14*(W > H ? H : W), tall = 1.14*(W > H ? W : H)
      ctx.drawImage(bg.canvas,-wide/2,-tall/2,wide,tall)
      ctx.restore()
      ctx.drawImage(shade,-shade.width*10,-shade.height*10,shade.width*20,shade.height*20)
      ctx.restore()
      ctx.strokeStyle = '#f4ffffb8'
      ctx.lineWidth = 1.4
      ctx.stroke(path)
      for(const [holder,spot] of carried) {
        const m = film.place(spot.x,spot.y)
        holder.style.transform = 'matrix('+m.map((v,i) => v.toFixed(i < 4 ? 4 : 1)).join(',')+')'
      }
    }
    paint()
    bg.canvas.hidden = true
    return new Promise(done => {
      let last = performance.now(), owed = 0
      const began = last
      function tick(now) {
        // A slow frame drops time instead of exploding the cloth.
        if (!root.isConnected) return done()
        owed = Math.min(.05,owed+(now-last)/1000)
        last = now
        while (owed >= 1/120) {
          film.step(1/120)
          owed -= 1/120
        }
        paint()
        if (film.gone(H) || now-began > 3500) done()
        else requestAnimationFrame(tick)
      }
      requestAnimationFrame(tick)
    })
  }
  fill()
  arrive()
  const layoutObserver=new ResizeObserver(fill)
  layoutObserver.observe(root)
  on(window,'blur',cancel)
  on(document,'visibilitychange',cancel)
  on(root,'contextmenu',e=>e.preventDefault())
  on(wrap,'pointerdown',e=>{
    if(e.button!==0 || e.target.closest('button')) return
    wake()
    wrap.setPointerCapture(e.pointerId)
    const cell = pick(e.clientX,e.clientY)
    strokes.set(e.pointerId,{x:e.clientX,y:e.clientY,cell,release:pinch(cell,e.clientX,e.clientY)})
  })
  function trace(e) {
    const stroke = strokes.get(e.pointerId)
    if (!stroke || chosen) return
    const dx=e.clientX-stroke.x, dy=e.clientY-stroke.y
    // Sample across gaps between pointer events during fast swipes.
    const steps=Math.ceil(Math.hypot(dx,dy)/(grid.size*.35))
    for(let i=1;i<=steps;i++) {
      const x=stroke.x+dx*i/steps, y=stroke.y+dy*i/steps
      const cell=pick(x,y)
      if (stroke.cell===cell) continue
      stroke.release?.()
      stroke.cell=cell
      stroke.release=pinch(cell,x,y,true)
    }
    stroke.x=e.clientX
    stroke.y=e.clientY
  }
  on(wrap,'pointermove',trace)
  on(wrap,'pointerup',trace)
  for(const event of ['pointerup','pointercancel','lostpointercapture'])
    on(wrap,event,e=>{
      strokes.get(e.pointerId)?.release?.()
      strokes.delete(e.pointerId)
    })
  return new Promise(resolve=>{
    function choose(button) {
      const force = Math.min(1,(performance.now()-active.start)/holdMs)
      chosen = true
      abort.abort()
      cancelAnimationFrame(squeezeFrame)
      for(const [cell,squeeze] of squeezes) if(squeeze.voiced) voice('snap',cell)
      for(const cell of bodies.keys()) cell.style.removeProperty('transform')
      voice('snap',-1)
      voice('wrapPop',.3,force,0,'large')
      buzz(cfg.haptics.clearMs)
      button.classList.remove('pressing')
      button.classList.add('flat')
      printed.get(button)?.()
      if(!reduced) {
        burstFx(button,spots.get(button).seed,force)
        ripple(button)
      }
      // The sheet stays up while the game prepares the scene behind it.
      root.classList.add('spent')
      const burstAt = performance.now()
      function removeSheet(){
        if (!root.isConnected) return
        layoutObserver.disconnect()
        root.remove()
        for(const event of wakeEvents) window.removeEventListener(event,wake,true)
        textures.forEach(url => URL.revokeObjectURL(url))
      }
      resolve({
        language:button.lang,
        age:() => performance.now()-burstAt,
        seconds:() => (performance.now()-started)/1000,
        drop(immediate=false) {
          if (immediate) removeSheet()
          if (dropped) return
          dropped = true
          stage.inert = false
          if (!immediate) fallAway(button).then(removeSheet,removeSheet)
        },
      })
    }
    function begin(button,id,x,y) {
      if(active || chosen) return
      wake()
      touched = performance.now()
      settle(button)
      voice('press',-1)
      button.classList.add('pressing')
      buzz(cfg.haptics.touchMs)
      if (x===undefined) for(const name of ['--px','--py','--ux','--uy']) button.style.removeProperty(name)
      else placeDent(button,x,y)
      active = {button,id,start:performance.now(),depth:0,pressure:0}
      const offset=axis=>((parseFloat(button.style.getPropertyValue(axis))||50)-50)*1.5
      const dx=offset('--px'),dy=offset('--py')
      wakeFilm()
      function press(now) {
        const held = squeezeDepth((now-active.start)/holdMs)
        const fast = active.released ? active.depth+(1-active.depth)*(now-active.released)/tapMs : 0
        const depth = Math.min(1,Math.max(held,fast))
        active.pressure = depth
        if(!reduced) printed.get(button)?.(Math.max(0,Math.min(1,Math.max((now-active.start)/holdMs,fast))),dx,dy)
        button.style.setProperty('--depth',depth.toFixed(3))
        voice('stretch',-1,depth)
        if(depth>=1) choose(button)
        else active.frame=requestAnimationFrame(press)
      }
      active.frame=requestAnimationFrame(press)
    }
    function release(id) {
      if(active?.id!==id || active.released) return
      active.released = performance.now()
      active.depth = squeezeDepth((active.released-active.start)/holdMs)
    }
    for(const button of keys) {
      on(button,'pointerdown',e=>{
        if(e.button!==0 || active) return
        button.setPointerCapture(e.pointerId)
        begin(button,e.pointerId,e.clientX,e.clientY)
      })
      on(button,'pointermove',e=>{
        if(active?.id!==e.pointerId) return
        const r=button.getBoundingClientRect()
        if(Math.hypot(e.clientX-r.left-r.width/2,e.clientY-r.top-r.height/2)>r.width/2) cancel()
      })
      on(button,'pointerup',e=>release(e.pointerId))
      for(const event of ['pointercancel','lostpointercapture'])
        on(button,event,e=>{if(active?.id===e.pointerId) cancel()})
      on(button,'keydown',e=>{
        if(e.key!==' ' && e.key!=='Enter') return
        e.preventDefault()
        if(!e.repeat) begin(button,e.key)
      })
      on(button,'keyup',e=>release(e.key))
      on(button,'blur',()=>{if(active?.button===button) cancel()})
      on(button,'click',e=>{
        if(e.detail===0 && !active){begin(button,'assist');release('assist')}
      })
    }
  })
}
