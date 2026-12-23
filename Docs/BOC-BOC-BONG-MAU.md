# Bóc Bóc! — Bóng màu và thùng đồ chơi

Bản triển khai thử dựa trên ghi-chu-gameplay-bong-mau.md ngày 22/12/2026. Các quyết định được đánh dấu đã chốt có ưu tiên cao hơn đề xuất ở đầu ghi chú.

## Vòng chơi

1. Bấm **Nhận hàng** hoặc chọn **Bỏ qua** trong đoạn mở thùng V8.
2. Nhấn giữ một bóng trong 220 ms. Thả sớm để nó phồng lại. Điện thoại cho thấy biến dạng. Miết ô đã vỡ để nghe nhựa sột soạt.
3. Dồn đủ ba phần hơi vào cùng một ô bằng cách bóp bóng thường xung quanh. Bóp ô vàng vừa tạo để làm nổ thêm tối đa năm bóng.
4. Mỗi tấm bọc một món đồ chơi phát tiếng. Dựa vào bóng đen mờ và nốt nhạc để đoán món đồ. Chỉ khi cả 9 ô che quà đã vỡ, đồ chơi mới hiện đủ màu và phát tiếng riêng.
5. Tấm xốp cuộn từ trên xuống dưới, mặt bóng xẹp hướng ra ngoài, mặt trơn nằm trong. Món đồ nằm yên dưới tấm và lộ dần theo mép cuộn. Cuộn hết, đồ chơi phát tiếng, pháo giấy bung lên rồi đồ chơi bay về hộp quà. Bộ đếm chỉ tăng khi món mới tới hộp.
6. Bấm **Bơm lại** sau khi quà tới hộp để sang tấm mới. Bấm trước khi tìm thấy quà để thử lại cùng cỡ tấm với vị trí quà ngẫu nhiên.

## Đồ chơi phát tiếng dưới lớp xốp

Người chơi có thể đoán món quà trước khi khui. Hình dáng gợi ý món gì đang nằm dưới lớp xốp, còn âm thanh giúp kiểm chứng phỏng đoán. Tiếng bụp thuộc về màng nhựa. Tiếng riêng của đồ chơi là phần thưởng khi mở đủ ô.

| Tiến độ | Trong thùng và trên điện thoại | Âm thanh |
|---|---|---|
| 0/9 | Mỗi tấm có một vùng 3 × 3 ngẫu nhiên. Không vẽ bóng đồ chơi. Điện thoại hiện dấu hỏi từ lúc quét mã. Bóp ngoài vùng quà, thả sớm hay bấm Bơm lại đều không làm lộ hình. | Bóp cách vùng quà một ô, kể cả chéo, sẽ nghe tiếng nhỏ và thấy câu “Có tiếng gì gần đây…” trong 1,3 giây. Xa hơn chỉ nghe tiếng bóng và hơi. |
| 1–8/9 | Bóng đen đậm thêm 3,4 điểm phần trăm mỗi ô. Đến 8/9 vẫn không lộ màu, mắt hay chi tiết bên trong. Giữ vệt sáng trên các vòm còn căng. | Bóp trúng sẽ nghe tiếng rõ hơn. Bóng mờ nhún theo từng cú nổ và phản ứng nhẹ khi bóp gần. Nổ lan cách nhau dưới 230 ms dùng chung tiếng gợi ý. Một ô trong chín ô là điểm nghe lại. Khi vỡ, kể cả do nổ lan, ô này bật nốt ♪ và phát một nốt gợi ý ngắn. Chạm lại ô đó để nghe lại miễn phí. |
| 9/9 | Chốt lượt. Mép cuộn đi qua phần nào thì phần đó lộ màu. Điện thoại vẫn giữ bóng đen đến khi cuộn xong. | Tiếng nhựa sột soạt theo từng hàng. |
| Sau khi nhận | Tấm cuộn xuống trong 1,35 giây. Cuộn hết, điện thoại hiện hình màu, đồ chơi nhún trong 460 ms rồi bay về hộp trong 1 giây. | Mép cuộn ép vỡ từng bóng còn căng từ trên xuống. Các bóng cùng hàng nổ lệch nhau 16 ms. Ô đã xẹp không nổ lại. Không tính lượt, không truyền hơi. Tiếng nhận quà phát một lần khi tấm cuộn hết. |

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
- Khi tấm xốp cuộn hết, tung pháo giấy từ tâm món đồ một lần. Giấy bay phía sau đồ chơi rồi rơi và mờ dần trong 1,45 giây. Không cần bóp hết tấm. Tắt pháo giấy khi người chơi bật giảm chuyển động.

## Bơm lại từ dưới lên

- Lần đầu mở thùng, tấm đã căng để khớp đoạn phim. Khi bấm **Bơm lại**, tấm trở về trạng thái xẹp, hàng sát người chơi căng trước, hàng gần điện thoại căng cuối.
- Các bóng cùng hàng phồng đồng thời trong 320 ms. Hàng kế tiếp bắt đầu sau 80 ms, tạo một làn liên tục. Vòm nhựa nâng lên, vệt sáng nở theo và vòm nảy nhẹ trước khi ổn định.
- Thời gian toàn tấm là 720 ms với 5 × 6, 800 ms với 6 × 7 và 880 ms với 7 × 8. Tiếng bơm đi lên theo làn bóng. Mỗi tấm bắt đầu với toàn bóng thường.
- Bơm không tốn lượt. Nếu người chơi chạm sớm, ô đó nhận thao tác ngay. Khi thiết bị bật giảm chuyển động, hiển thị tấm căng ngay.

## Thử thách ít lượt nhất

Tấm 30 bóng có 12 lượt, tấm 42 bóng có 16 lượt và tấm 56 bóng có 20 lượt. Ba lượt cuối có cảnh báo màu cam. Bóng vàng tốn một lượt và không hoàn lượt.

Khi hết lượt, khóa thao tác và đợi sóng nổ cuối cùng kết thúc. Mở đủ 9 ô vẫn thắng. Nếu chưa đủ, hiện số ô đã mở và nút **Chơi lại**. Người chơi nhận lại đủ lượt với cùng cỡ tấm, cùng món đồ ở vị trí ngẫu nhiên. Kỷ lục và các món đã nhận vẫn được giữ.

Mỗi bóng tự tay bóp vỡ tính một lượt. Sóng nổ, thả sớm và miết ô đã vỡ đều miễn phí. Chốt điểm và khóa thao tác trên tấm khi lộ đủ 9 ô. Lưu số lượt thấp nhất riêng cho từng cỡ tấm.

## Bóng tích áp

- Mỗi bóng thường do người chơi bóp vỡ truyền một phần khí tới từng bóng còn nguyên ở tám ô kề, gồm cả đường chéo. Luồng khí chạy trong 260 ms, bóng đón khí nảy nhẹ, lớn dần và ấm màu. Tiếng khí lên cao dần. Thả sớm và miết ô vỡ không tích khí.
- Nếu ô đầu tiên hé lộ đồ chơi là bóng thường được bóp trực tiếp, mỗi bóng kề hợp lệ nhận hai phần hơi thay cho một, tối đa ba. Hai luồng hơi báo hiệu thưởng. Nếu bóng vàng hoặc nổ lan mở trúng trước, thưởng không chuyển sang lần sau. Trước lần trúng đầu tiên, điện thoại hiện dấu hỏi và dòng trạng thái ẩn tiến độ 0/9.
- Khi đủ ba phần hơi, ô nhận khí chuyển vàng cam, rung nhẹ và giữ nguyên vị trí. Có thể tích nhiều bóng cùng lúc. Vị trí bóng vàng tùy vào nơi người chơi dồn hơi.
- Tự bóp bóng vàng tốn một lượt và làm nổ tối đa năm ô kề còn nguyên, cách nhau 95 ms. Gần mép hoặc khu vực đã xẹp có thể nổ ít hơn. Bóng được giữ hoặc đã chờ nổ không tham gia. Bóng tự nổ không truyền thêm khí. Nếu không còn hàng xóm để kích hoạt, bóng vàng trở lại bình thường.
- Ví dụ, bóp ba ô đầu hàng trên cùng rồi bóp ô vàng ngay dưới ô giữa để mở khối 3 × 3 trong bốn lượt. Bóp rải rác giúp tìm vùng quà trước khi chọn nơi tích khí.
- Bỏ ô bí mật nổ sạch tấm. Kỷ lục cũ được tách khỏi luật mới. Bơm lại xóa toàn bộ khí và sóng chờ. Tải lại trang xóa cả tiến độ bộ sưu tập.

## Đối chiếu quyết định và cách triển khai

| Nội dung ghi chú | Bản thử |
|---|---|
| Bóng vàng | Người chơi tạo bằng ba lần truyền khí. Không tự xuất hiện hoặc di chuyển. |
| Quà dưới tấm và điểm phát tiếng | Tiếng nhỏ khi bóp gần, rõ hơn khi trúng, một ô ♪ để nghe lại. Mở đủ 9 ô để bắt đầu cuộn. |
| Thùng đồ chơi | Ô chưa nhận chỉ hiện dấu hỏi. Chạm món đã có để nghe lại tiếng riêng. Lưu mã món và cấp tấm bằng localStorage theo trình duyệt, không lưu từng bóng đang bóp dở. |
| Tấm tiếp theo | 5 × 6, 6 × 7, 7 × 8 rồi trở lại 5 × 6. Sau mỗi ba tấm, màu nền lớp xốp chuyển qua bạc, ngọc, mật ong và pha lê. Giữ tranh nền V8. |

## Những lựa chọn để chơi thử

- Hiệu ứng gồm bảy mảnh sáng, vòng sáng theo chuỗi 700 ms, nảy lân cận, ánh sáng ấm khi kết thúc. Quả cuối do người chơi giữ cần 420 ms. Giảm chuyển động theo thiết lập thiết bị.
- Để khớp video, món đầu là vịt phi công, tiếp theo là mèo và cún. Bộ thứ hai gồm chuông, hộp nhạc và còi. Đủ mỗi bộ phát một đoạn nhạc. Sau sáu món, mở thêm ô tên lửa bí mật. Đủ bảy món vẫn chơi tiếp được.
- Âm thanh đồ chơi hiện là giai điệu Web Audio tạm. Giữ tiếng bóp bóng và rung cũ. Chưa có bản thu riêng cho từng món. Màu chất liệu hiện thay đổi hình ảnh, chưa thay đổi lực bóp.
- Không có đồng hồ đếm ngược. Cần chơi thử để cân bằng giới hạn lượt.

## Cần kiểm chứng tiếp

Thử với người chơi mới để xem họ có tự tạo được bóng vàng, có hiểu vị trí bóng vàng do chính họ quyết định và có muốn tiếp tục bóp sau khi nhận quà hay không.
