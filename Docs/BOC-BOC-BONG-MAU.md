# Bóc Bóc! — Bóng màu và thùng đồ chơi

Bản triển khai thử dựa trên ghi-chu-gameplay-bong-mau.md ngày 22/12/2026. Các quyết định được đánh dấu đã chốt có ưu tiên cao hơn đề xuất ở đầu ghi chú.

## Vòng chơi

1. Bấm **Nhận hàng** hoặc chọn **Bỏ qua** trong đoạn mở thùng V8.
2. Nhấn giữ một bóng trong 220 ms. Thả sớm để nó phồng lại. Điện thoại cho thấy biến dạng. Miết ô đã vỡ để nghe nhựa sột soạt.
3. Bóng vàng làm nổ tối đa 2–3 hàng xóm. Hoặc thử một ô quanh bóng vàng để tìm bóng bí mật.
4. Mỗi tấm bọc một món đồ chơi phát tiếng. Dựa vào bóng đen mờ và nốt nhạc để đoán món đồ. Chỉ khi cả 9 ô che quà đã vỡ, đồ chơi mới hiện đủ màu và phát tiếng riêng.
5. Khi lộ đủ 9 ô, vịt kêu quác một lần rồi bay về hộp quà. Bộ đếm chỉ hiện khi vịt tới hộp. Quà tiếp theo cũng bay về hộp và chỉ tăng số khi nhận món mới.
6. Bấm **Bơm lại** sau khi quà tới hộp để sang tấm mới. Bấm trước khi tìm thấy quà để thử lại cùng cỡ tấm với vị trí quà ngẫu nhiên.

## Đồ chơi phát tiếng dưới lớp xốp

Người chơi có thể đoán món quà trước khi khui. Hình dáng gợi ý món gì đang nằm dưới lớp xốp, còn âm thanh giúp kiểm chứng phỏng đoán. Tiếng bụp thuộc về màng nhựa. Tiếng riêng của đồ chơi là phần thưởng khi mở đủ ô.

| Tiến độ | Trong thùng và trên điện thoại | Âm thanh |
|---|---|---|
| 0/9 | Mỗi tấm có một vùng 3 × 3 ngẫu nhiên. Không vẽ bóng đồ chơi. Điện thoại hiện dấu hỏi từ lúc quét mã. Bóp ngoài vùng quà, thả sớm hay bấm Bơm lại đều không làm lộ hình. | Chưa phát tiếng đồ chơi. |
| 1–8/9 | Bóng đen đậm thêm 3,4 điểm phần trăm mỗi ô. Đến 8/9 vẫn không lộ màu, mắt hay chi tiết bên trong. Giữ vệt sáng trên các vòm còn căng. | Một ô trong chín ô là điểm phát tiếng. Khi vỡ, kể cả do nổ lan, ô này bật nốt ♪ và phát một nốt gợi ý ngắn. Chạm lại ô đó để nghe lại miễn phí. |
| 9/9 | Đồ chơi hiện nguyên hình và có màu trên cả tấm xốp lẫn điện thoại. Chốt lượt ngay cả khi ngoài vùng quà vẫn còn bóng. | Phát tiếng nhận quà đúng một lần. Nếu ô ♪ vỡ cuối, nốt gợi ý không được lấn tiếng nhận quà. |
| Sau khi nhận | Đồ chơi nhún lên trong 460 ms rồi bay về hộp trong 1 giây. Điện thoại giữ hình màu đến tấm tiếp theo. | Mở hộp quà và chạm món đã sưu tập để nghe lại tiếng riêng. Tắt tiếng vẫn thấy nốt ♪ và hình ảnh mở quà. |

Chỉ khi một ô trong vùng quà thực sự vỡ, do bóp trực tiếp hoặc nổ lan, bóng mờ mới xuất hiện trên tấm và trên điện thoại. Khi bơm lại, xóa bóng cũ trước khi hàng đầu tiên phồng lên.

### Bảy món và âm thanh trong bản chơi

Lấy vịt phi công làm chuẩn cho bộ đồ chơi nhựa bóng, viền nâu, màu sáng và vệt phản chiếu. Mèo mun và cún đốm ngồi đủ thân, chuông có nơ, hộp nhạc có chân đế, đầu tàu có bánh và tên lửa có cửa sổ tròn.

| Món | Âm thanh khi nhận hoặc nghe lại |
|---|---|
| Vịt phi công | Một tiếng quác ngắn, lên nhanh rồi hạ giọng trước khi bay. |
| Mèo mun | Ba nốt lên rồi xuống, gợi tiếng meo. |
| Cún đốm | Hai nốt trầm, nốt sau cao hơn. |
| Chuông vàng | Hai tiếng trong, ngân dài. |
| Hộp nhạc | Bốn nốt nhạc đi lên. |
| Tàu hỏa | Còi tàu phát hai nốt cao nối nhau. |
| Tên lửa | Ba nốt tăng nhanh, gợi lúc phóng. |

Các tiếng trên được tổng hợp bằng Web Audio. Mèo và cún dùng giai điệu gợi âm, chưa có bản thu tiếng kêu. Lần đầu hoàn thành bộ ba, đoạn nhạc của cả bộ bắt đầu khi quà về hộp.

## Hình bóng và pháo giấy

- Cả ba cỡ tấm dùng bóng hoạt hình viền màu, hai vệt sáng và một cung phản chiếu. Bóng đã vỡ có nếp gấp ngắn, màu dịu và vết rách ở giữa. Bóng vàng giữ màu riêng để dễ tìm.
- Ô bên phải điện thoại phóng to trực tiếp ô đang bấm hoặc miết, kể cả khi vòm lõm xuống và xẹp. Khi không có thao tác, điện thoại theo ô vừa nổ gần nhất. Khi chưa nổ ô nào, điện thoại lấy ô đầu tiên.
- Mở đủ 9 ô sẽ tung pháo giấy từ tâm món đồ một lần. Giấy bay phía sau đồ chơi rồi rơi và mờ dần trong 1,45 giây. Không cần bóp hết tấm. Tắt pháo giấy khi người chơi bật giảm chuyển động.

## Bơm lại từ dưới lên

- Lần đầu mở thùng, tấm đã căng để khớp đoạn phim. Khi bấm **Bơm lại**, tấm trở về trạng thái xẹp, hàng sát người chơi căng trước, hàng gần điện thoại căng cuối.
- Các bóng cùng hàng phồng đồng thời trong 320 ms. Hàng kế tiếp bắt đầu sau 80 ms, tạo một làn liên tục. Vòm nhựa nâng lên, vệt sáng nở theo và vòm nảy nhẹ trước khi ổn định.
- Thời gian toàn tấm là 720 ms với 5 × 6, 800 ms với 6 × 7 và 880 ms với 7 × 8. Tiếng bơm đi lên theo làn bóng. Bóng vàng xuất hiện khi hàng trên cùng căng xong.
- Bơm không tốn lượt. Nếu người chơi chạm sớm, ô đó nhận thao tác ngay. Khi thiết bị bật giảm chuyển động, hiển thị tấm căng ngay.

## Thử thách ít lượt nhất

Mỗi bóng tự tay bóp vỡ tính một lượt. Sóng nổ, thả sớm và miết ô đã vỡ đều miễn phí. Chốt điểm khi lộ đủ 9 ô và lưu số lượt thấp nhất riêng cho từng cỡ tấm. Người chơi có thể bóp tiếp cho vui.

Bóng vàng đầu tiên ưu tiên vùng che quà. Sóng vàng ưu tiên ô che quà còn nguyên trong các ô hợp lệ. Trúng bóng bí mật ngay lần đầu có thể đạt kỷ lục 1 lượt.

## Đối chiếu quyết định và cách triển khai

| Nội dung ghi chú | Bản thử |
|---|---|
| Màu giữ 3–4 giây rồi chuyển chỗ | Một bóng hổ phách, nháy hai lần rồi thở nhẹ. Chuyển sang ô còn nguyên có hàng xóm. Không di chuyển khi đang giữ bóng đặc biệt hoặc bóng bí mật. |
| Bóng nổ sạch ẩn hoàn toàn | Không có dấu hiệu riêng. Chọn một trong tám ô kề, kể cả chéo, khi bóng vàng đổi vị trí. Chỉ nhấn giữ trực tiếp mới kích hoạt. |
| Ngừng ở mốc 20% | Tắt khi số còn lại không vượt 20% tổng số. Một sóng nổ sạch đã kích hoạt tiếp tục chạy hết tấm. |
| Thông báo nhắc chú ý | Gợi ý bóng vàng đến lượt đầu tiên. Sau đó hiện số lượt, kỷ lục và tiến độ mở 9 ô. |
| Quà dưới tấm và điểm phát tiếng | Một ô ♪ cho gợi ý. Chỉ hiện màu và phát tiếng đầy đủ ở 9/9, kể cả khi nổ sạch. |
| Thùng đồ chơi | Ô chưa nhận chỉ hiện dấu hỏi. Chạm món đã có để nghe lại tiếng riêng. Lưu mã món và cấp tấm bằng localStorage theo trình duyệt, không lưu từng bóng đang bóp dở. |
| Tấm tiếp theo | 5 × 6, 6 × 7, 7 × 8 rồi trở lại 5 × 6. Sau mỗi ba tấm, màu nền lớp xốp chuyển qua bạc, ngọc, mật ong và pha lê. Giữ tranh nền V8. |

| Tấm trong chu kỳ | Số quả | Bóng bí mật tắt khi còn | Số quả cần bóp để đến ngưỡng |
|---|---:|---:|---:|
| 1 | 30 | 6 | 24 |
| 2 | 42 | 8 | 34 |
| 3 | 56 | 11 | 45 |

## Những lựa chọn để chơi thử

- Một bóng vàng và một bóng bí mật mỗi tấm khi đủ ô. Không dùng đề xuất cũ ba bóng vàng hoặc xác suất một phần ba. Sóng tránh ô bí mật và ô đang được giữ. Nếu chỉ còn một hàng xóm hợp lệ thì chỉ nổ một quả. Sóng thường cách nhau 105 ms, bóng vàng mới xuất hiện sau khoảng 1,1 giây nếu còn ô phù hợp.
- Hiệu ứng gồm bảy mảnh sáng, vòng sáng theo chuỗi 700 ms, nảy lân cận, ánh sáng ấm khi kết thúc. Quả cuối do người chơi giữ cần 420 ms. Giảm chuyển động theo thiết lập thiết bị.
- Để khớp video, món đầu là vịt phi công, tiếp theo là mèo và cún. Bộ thứ hai gồm chuông, hộp nhạc và còi. Đủ mỗi bộ phát một đoạn nhạc. Sau sáu món, mở thêm ô tên lửa bí mật. Đủ bảy món vẫn chơi tiếp được.
- Âm thanh đồ chơi hiện là giai điệu Web Audio tạm. Giữ tiếng bóp bóng và rung cũ. Chưa có bản thu riêng cho từng món. Màu chất liệu hiện thay đổi hình ảnh, chưa thay đổi lực bóp.
- Không có đồng hồ đếm ngược hay màn thua. Cần chơi thử thật để đánh giá mục tiêu 5 phút.

## Cần kiểm chứng tiếp

Cho 5–10 người thử trên điện thoại. Ghi thời gian tới lần đầu nhận quà, số lần phát hiện bóng bí mật, có tự tìm ra hộp quà treo hay không, độ dễ bấm ở tấm 56 và lúc ngừng chơi. Nếu nhiều người vô tình nổ sạch trước khi thấy món quà dần lộ ra, thử giảm tần suất bóng bí mật hoặc chỉ cho nó xuất hiện sau lần nổ bóng vàng đầu tiên.

Bản HTML đã được kiểm tra với 7 tấm liên tiếp trong Chrome bằng vị trí định sẵn. Đây là kiểm tra chức năng, chưa đo thời gian chơi thực tế.
