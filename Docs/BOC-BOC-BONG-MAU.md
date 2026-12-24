# Bóc Bóc! — Bóng màu và thùng đồ chơi

Bản triển khai thử dựa trên ghi-chu-gameplay-bong-mau.md ngày 22/12/2026. Các quyết định được đánh dấu đã chốt có ưu tiên cao hơn đề xuất ở đầu ghi chú.

## Lộ trình đã chốt · 8 màn, 7 món đồ chơi

| Màn | Độ khó | Lưới | Lượt | Xẹp sẵn | Đồ chơi |
|---|---|---|---|---|---|
| 1 | Easy | 5 × 6 | 12 | 0 | Vịt phi công |
| 2 | Easy | 5 × 6 | 12 | 0 | Mèo mun |
| 3 | Normal | 6 × 7 | 11 | 5 | Cún đốm |
| 4 | Normal | 6 × 7 | 11 | 6 | Chuông vàng |
| 5 | Normal | 6 × 7 | 11 | 7 | Hộp nhạc |
| 6 | Hard | 7 × 8 | 16 | 11 | Tàu hỏa và Vịt phi công |
| 7 | Hard | 7 × 8 | 16 | 12 | Tên lửa và Mèo mun |
| 8 | Hard | 7 × 8 | 16 | 14 | Tàu hỏa và Tên lửa |

Easy giới thiệu 2 món, Normal 3 món, Hard 2 món. Hard ghép một món mới và một món quen ở màn 6 và 7. Màn 8 ghép hai món thuộc nhóm Hard. Mỗi loại chỉ tăng bộ đếm một lần. Hai món cất tiếng và bay lên hộp lần lượt, cách nhau 650 ms.

Nút góc trái cho chọn trực tiếp từng màn. Đổi màn giữ đồ chơi và kỷ lục. Sau màn 8, trò chơi tự trở về màn 1 và giữ bộ sưu tập cùng kỷ lục. Tải lại trang xóa tiến độ. Bản lưu thử của luật cũ được bỏ qua.

### Bóng xẹp sẵn và đường truyền hơi

- Easy nguyên vẹn. Normal rải ô xẹp. Hard dùng cột giữa làm vách có một ô còn căng nối hai bên. Mỗi bên có một vùng quà riêng. Giữ hai ô ngay bên trái và phải điểm nối còn căng khi bắt đầu. Tạm bỏ bóng hai lớp. Màu tấm lần lượt là bạc, ngọc và pha lê để phân biệt với bóng vàng.
- Ô xẹp sẵn và ô vừa nổ đều chặn hơi. Miết chỉ nghe sột soạt, không mất lượt. Khi cuộn, ô xẹp không phát tiếng nổ.
- Màn 3 có 1 ô xẹp trong vùng quà. Màn 4–8 có 2 ô xẹp mỗi vùng. Tâm quà và ô phát nốt nhạc luôn còn căng. Mỗi vùng giữ dấu hỏi và tiến độ 0/9 cho tới khi một bóng còn nguyên trong vùng đó nổ. Khi ấy cộng cả ô xẹp sẵn. Hard cần đủ 9/9 ở cả hai vùng trước khi cuộn.
- Normal và Hard tích tối đa 5 hơi. Vàng 3, cam 4, đỏ cam 5, lần lượt nổ thêm tối đa 5, 7, 8 bóng. Cam và đỏ cam chỉ vươn tới vòng thứ hai qua một bóng kề còn nguyên tại thời điểm phát nổ. Ô giữa đã xẹp không dẫn hơi. Ưu tiên bóng gần, rồi bóng tích nhiều hơi. Bóng đủ hơi bị kích nổ tiếp tục tạo sóng. Các mục tiêu cách nhau 72 ms.
- Để kiểm tra khả năng hoàn thành, nếu biết vị trí quà thì cần mở trực tiếp nhiều nhất 9 ô ở Easy, 8 ở Normal và 14 ở Hard. Nổ lan giúp tiết kiệm lượt thăm dò.

## Vòng chơi

1. Bấm **Sleep** hoặc **Bỏ qua** ở cảnh mở đầu.
2. Nhấn giữ một bóng trong 220 ms. Thả sớm để nó phồng lại. Điện thoại cho thấy biến dạng. Miết ô đã vỡ để nghe nhựa sột soạt.
3. Dồn đủ ba phần hơi vào cùng một ô bằng cách bóp bóng thường xung quanh. Bóp ô vàng vừa tạo để làm nổ thêm tối đa năm bóng.
4. Mỗi tấm bọc một hoặc hai món đồ chơi phát tiếng. Dựa vào bóng đen mờ và nốt nhạc để đoán món đồ. Chỉ khi đã mở đủ mọi vùng quà, đồ chơi mới hiện đủ màu và phát tiếng riêng.
5. Tấm xốp cuộn từ trên xuống dưới, mặt bóng xẹp hướng ra ngoài, mặt trơn nằm trong. Món đồ nằm yên dưới tấm và lộ dần theo mép cuộn. Cuộn hết, đồ chơi phát tiếng, pháo giấy bung lên rồi đồ chơi bay về hộp quà. Bộ đếm chỉ tăng khi món mới tới hộp.
6. Sau khi món cuối cùng về hộp, giữ kết quả 1,1 giây rồi tự chuyển màn. Tấm bóng mới trải từ dưới lên trong 820 ms. Khi trải xong mới nhận thao tác bóp và cho bơm lại. Chế độ giảm chuyển động hiện ngay tấm mới sau khi giữ kết quả. Tạm dừng cũng dừng thời gian chuyển màn. Bấm trước khi tìm thấy quà để thử lại cùng cỡ tấm với vị trí quà ngẫu nhiên.

## Đồ chơi phát tiếng dưới lớp xốp

Người chơi có thể đoán món quà trước khi khui. Hình dáng gợi ý món gì đang nằm dưới lớp xốp, còn âm thanh giúp kiểm chứng phỏng đoán. Tiếng bụp thuộc về màng nhựa. Tiếng riêng của đồ chơi là phần thưởng khi mở đủ ô.

| Tiến độ | Trong thùng và trên điện thoại | Âm thanh |
|---|---|---|
| 0/9 | Mỗi món có một vùng 3 × 3. Không vẽ bóng đồ chơi. Điện thoại hiện dấu hỏi từ lúc quét mã. Bóp ngoài vùng quà, thả sớm hay bấm Bơm lại đều không làm lộ hình. | Bóp cách vùng quà một ô, kể cả chéo, sẽ nghe tiếng nhỏ và thấy câu “Có tiếng gì gần đây…” trong 1,3 giây. Xa hơn chỉ nghe tiếng bóng và hơi. |
| 1–8/9 | Bóng đen đậm thêm 3,4 điểm phần trăm mỗi ô. Đến 8/9 vẫn không lộ màu, mắt hay chi tiết bên trong. Giữ vệt sáng trên các vòm còn căng. | Bóp trúng sẽ nghe tiếng rõ hơn. Bóng mờ nhún theo từng cú nổ và phản ứng nhẹ khi bóp gần. Nổ lan cách nhau dưới 230 ms dùng chung tiếng gợi ý. Một ô trong chín ô là điểm nghe lại. Khi vỡ, kể cả do nổ lan, ô này bật nốt ♪ và phát một nốt gợi ý ngắn. Chạm lại ô đó để nghe lại miễn phí. |
| 9/9 | Chốt lượt khi mọi vùng đều đủ 9 ô. Mép cuộn đi qua phần nào thì phần đó lộ màu. Điện thoại vẫn giữ bóng đen đến khi cuộn xong. | Tiếng nhựa sột soạt theo từng hàng. |
| Sau khi nhận | Tấm cuộn xuống trong 1,35 giây. Cuộn hết, điện thoại hiện hình màu, đồ chơi nhún trong 460 ms rồi bay về hộp trong 1 giây. | Mép cuộn ép vỡ từng bóng còn căng từ trên xuống. Các bóng cùng hàng nổ lệch nhau 16 ms. Ô đã xẹp không nổ lại. Không tính lượt, không truyền hơi. Tiếng nhận quà phát một lần khi tấm cuộn hết. |

Chỉ khi một ô trong vùng quà thực sự vỡ, do bóp trực tiếp hoặc nổ lan, bóng mờ mới xuất hiện trên tấm và trên điện thoại. Khi bơm lại, xóa bóng cũ trước khi hàng đầu tiên phồng lên.

### Bảy món và âm thanh trong bản chơi

Lấy vịt phi công làm chuẩn cho bộ đồ chơi nhựa bóng, viền nâu, màu sáng và vệt phản chiếu. Mèo mun và cún đốm ngồi đủ thân, chuông có nơ, hộp nhạc có chân đế, đầu tàu có bánh và tên lửa có cửa sổ tròn.

| Món | Phản ứng khi nhận và khi chạm trên kệ | Âm thanh |
|---|---|---|
| Vịt phi công | Tự tin. Nghiêng mình lấy đà, vỗ cánh rồi lượn lên | Gợi ý “quẹ…” ngắn. Khi lộ màu, quác một lần |
| Mèo mun | Ngái ngủ. Giật tai, lim dim rồi vươn vai | Tiếng meo vuốt cao rồi hạ dài |
| Cún đốm | Quấn người. Nhảy hai lần, vẫy đuôi, thè lưỡi rồi nghiêng đầu | Hai tiếng gâu ngắn theo nhịp nhảy |
| Chuông vàng | Lễ phép. Cúi chào và lắc nhẹ dần | Hai tiếng ngân chồng lên nhau |
| Hộp nhạc | Mơ mộng. Hé nắp, thả bốn nốt nhạc màu | Bốn nốt đi lên cách nhau 155 ms |
| Tàu hỏa | Tận tụy. Lùi lấy đà, chạy tới và hãm lại, nhả ba cụm khói | Còi ngắn rồi còi dài |
| Tên lửa | Nóng lòng. Rung hai nhịp rồi phóng chéo lên | Hai nhịp đếm và tiếng vút lên cao |

Khi nhận quà, ô REC diễn cùng động tác với đồ chơi trong thùng. Ở màn Hard, món thứ hai bắt đầu sau 650 ms dù nằm bên trái hay bên phải.\n\nKhi chạm món đã mở trên kệ, dòng dưới tiêu đề hiện câu nói riêng của món đó bên cạnh số món đã nhận. Câu nói chỉ hiển thị bằng chữ. Khi bật giảm chuyển động vẫn giữ câu nói và âm thanh. Ô chưa mở giữ dấu hỏi, không phát lời gợi ý.

Các tiếng trên được tổng hợp bằng Web Audio. Mèo và cún dùng giai điệu gợi âm, chưa có bản thu tiếng kêu. Lần đầu hoàn thành bộ ba, đoạn nhạc của cả bộ bắt đầu khi quà về hộp.

## Hình bóng và pháo giấy

- Tấm xốp có màng nối hơi nhăn, vệt sáng lệch nhẹ giữa các ô và màu ấm của bìa giấy ở giữa vòm. Màu đồ chơi chỉ xuất hiện sau khi cuộn hết tấm.
- Khi nhấn, bóng lún nhanh theo điểm chạm rồi chậm dần. Màng kéo nhẹ những ô bên cạnh. Nhấc tay trước ngưỡng nổ thì bóng hồi trong 145 ms và không mất lượt.
- Khi bụp, vòm mất khoảng 85% chiều cao còn lại sau 25 ms, nhún nhẹ một lần rồi nằm phẳng sau 135 ms. Nếp gấp giữ nguyên khi miết. Vệt sáng ngắn chỉ hướng truyền hơi, hai vệt nếu truyền hai phần.
- Ô bên phải điện thoại REC cho thấy vòm nhìn nghiêng, dùng cùng độ nén và thời điểm xẹp với tấm xốp. Khi bơm lại, vòm nâng lên theo hàng tương ứng. Chế độ giảm chuyển động bỏ rung hình, kéo ô lân cận và nhịp nảy.
- Khi tấm xốp cuộn hết, tung pháo giấy từ tâm món đồ một lần. Giấy bay phía sau đồ chơi rồi rơi và mờ dần trong 1,45 giây. Không cần bóp hết tấm. Tắt pháo giấy khi người chơi bật giảm chuyển động.

## Bơm lại từ dưới lên

- Lần đầu mở thùng, tấm đã căng để khớp đoạn phim. Khi bấm **Bơm lại**, tấm trở về trạng thái xẹp, hàng sát người chơi căng trước, hàng gần điện thoại căng cuối.
- Các bóng cùng hàng phồng đồng thời trong 320 ms. Hàng kế tiếp bắt đầu sau 80 ms, tạo một làn liên tục. Vòm nhựa nâng lên, vệt sáng nở theo và vòm nảy nhẹ trước khi ổn định.
- Thời gian toàn tấm là 720 ms với 5 × 6, 800 ms với 6 × 7 và 880 ms với 7 × 8. Tiếng bơm đi lên theo làn bóng. Ô xẹp sẵn giữ nguyên trong khi các ô còn lại căng lên.
- Bơm không tốn lượt. Nếu người chơi chạm sớm, ô đó nhận thao tác ngay. Khi thiết bị bật giảm chuyển động, hiển thị tấm căng ngay.

## Thử thách ít lượt nhất

Giới hạn lượt theo bảng 8 màn. Ba lượt cuối có cảnh báo màu cam. Bóng vàng tốn một lượt và không hoàn lượt.

Khi hết lượt, khóa thao tác và đợi sóng nổ cuối cùng kết thúc. Mở đủ các vùng quà vẫn thắng. Nếu chưa đủ, hiện số ô đã mở và nút **Chơi lại**. Người chơi nhận lại đủ lượt với cùng cỡ tấm, cùng món đồ ở vị trí ngẫu nhiên. Kỷ lục và các món đã nhận vẫn được giữ.

Mỗi bóng tự tay bóp vỡ tính một lượt. Sóng nổ, thả sớm và miết ô đã vỡ đều miễn phí. Chốt điểm và khóa thao tác trên tấm khi mở đủ mọi vùng quà. Lưu số lượt thấp nhất riêng cho từng màn.

## Bóng tích áp

- Mỗi bóng thường do người chơi bóp vỡ truyền một phần khí tới từng bóng còn nguyên ở tám ô kề, gồm cả đường chéo. Luồng khí chạy trong 260 ms, bóng đón khí nảy nhẹ, lớn dần và ấm màu. Tiếng khí lên cao dần. Thả sớm và miết ô vỡ không tích khí.
- Nếu ô đầu tiên hé lộ đồ chơi là bóng thường được bóp trực tiếp, mỗi bóng kề hợp lệ nhận hai phần hơi thay cho một, tối đa ba ở Easy và năm ở Normal, Hard. Hai luồng hơi báo hiệu thưởng. Nếu bóng vàng hoặc nổ lan mở trúng trước, thưởng không chuyển sang lần sau. Trước lần trúng đầu tiên, điện thoại hiện dấu hỏi và dòng trạng thái ẩn tiến độ 0/9.
- Khi đủ ba phần hơi, ô nhận khí chuyển vàng cam, rung nhẹ và giữ nguyên vị trí. Có thể tích nhiều bóng cùng lúc. Vị trí bóng vàng tùy vào nơi người chơi dồn hơi.
- Ở Easy, tự bóp bóng vàng tốn một lượt và làm nổ tối đa năm ô kề còn nguyên, cách nhau 95 ms. Gần mép hoặc khu vực đã xẹp có thể nổ ít hơn. Bóng được giữ hoặc đã chờ nổ không tham gia. Bóng tự nổ không truyền thêm khí. Nếu không còn hàng xóm để kích hoạt, bóng vàng trở lại bình thường.
- Ví dụ, bóp ba ô đầu hàng trên cùng rồi bóp ô vàng ngay dưới ô giữa để mở khối 3 × 3 trong bốn lượt. Bóp rải rác giúp tìm vùng quà trước khi chọn nơi tích khí.
- Bỏ ô bí mật nổ sạch tấm. Kỷ lục cũ được tách khỏi luật mới. Bơm lại xóa toàn bộ khí và sóng chờ. Tải lại trang xóa cả tiến độ bộ sưu tập.

## Đối chiếu quyết định và cách triển khai

| Nội dung ghi chú | Bản thử |
|---|---|
| Bóng vàng | Người chơi tạo bằng ba lần truyền khí. Không tự xuất hiện hoặc di chuyển. |
| Quà dưới tấm và điểm phát tiếng | Tiếng nhỏ khi bóp gần, rõ hơn khi trúng, một ô ♪ để nghe lại. Mở đủ 9 ô mỗi món để bắt đầu cuộn. |
| Thùng đồ chơi | Ô chưa nhận chỉ hiện dấu hỏi. Chạm món đã có để nghe lại tiếng riêng. Lưu mã món và cấp tấm bằng localStorage theo trình duyệt, không lưu từng bóng đang bóp dở. |
| Tấm tiếp theo | Theo bảng 8 màn. |

## Những lựa chọn để chơi thử

- Hiệu ứng gồm bảy mảnh sáng, vòng sáng theo chuỗi 700 ms, nảy lân cận, ánh sáng ấm khi kết thúc. Quả cuối do người chơi giữ cần 420 ms. Giảm chuyển động theo thiết lập thiết bị.
- Để khớp video, món đầu là vịt phi công, tiếp theo là mèo và cún. Bộ thứ hai gồm chuông, hộp nhạc và tàu hỏa. Đủ mỗi bộ phát một đoạn nhạc. Sau sáu món, mở thêm ô tên lửa bí mật. Đủ bảy món vẫn chơi tiếp được.
- Âm thanh đồ chơi hiện là giai điệu Web Audio tạm. Giữ tiếng bóp bóng và rung cũ. Chưa có bản thu riêng cho từng món. Màu chất liệu hiện thay đổi hình ảnh, chưa thay đổi lực bóp.
- Không có đồng hồ đếm ngược. Cần chơi thử để cân bằng giới hạn lượt.

## Cần kiểm chứng tiếp

Thử với người chơi mới để xem họ có tự tạo được bóng vàng, có hiểu vị trí bóng vàng do chính họ quyết định và có muốn tiếp tục bóp sau khi nhận quà hay không.

## Bố cục màn chơi dọc

Thùng và tấm xốp được phóng đều 22% quanh tâm so với kích thước gốc. Hai mép nắp bên nằm ngoài khung để tăng diện tích bóp bóng. Vùng chạm, mép cuộn và vị trí đồ chơi dùng chung kích thước tấm. REC nằm giữa nút tạm dừng và hộp quà. Số lượt nằm ở đầu thanh hướng dẫn, chuyển màu khi còn tối đa 3 lượt và ẩn lúc nhận quà. Điện thoại dài giữ nguyên tỉ lệ bóng, dùng phần chiều cao dư để giãn khoảng cách cụm nút dưới.
