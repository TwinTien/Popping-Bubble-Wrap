# Bóc Bóc! — Bóng màu và thùng đồ chơi

Bản triển khai thử dựa trên ghi-chu-gameplay-bong-mau.md ngày 22/12/2026. Các quyết định được đánh dấu đã chốt có ưu tiên cao hơn đề xuất ở đầu ghi chú.

## Hướng dẫn trước khi chơi

- Ngay trên màn chọn ngôn ngữ, bàn tay chỉ bóng đầu tiên. Bóp ba bóng quanh ô ba chấm để dồn hơi. Mỗi lần bóp sáng một chấm. Bóp bóng vàng để nổ lan và nghe vịt kêu. Vịt tập thử không tính vào bộ sưu tập.
- Có thể chọn ngôn ngữ ngay. Nếu bỏ qua, màn Dễ gợi ý nhấn giữ và dồn hơi. Mở dấu hỏi để tập lại trên cụm bóng riêng, không mất lượt. Màn chọn ngôn ngữ tự bơm từ dưới lên khi khoảng 78% bóng thường đã xẹp.

## Lộ trình thử nghiệm · 7 màn, 7 món đồ chơi

### Tem thành tích

Mỗi kiện hoàn tất nhận tem theo số lượt tự bóp, không tính bóng nổ dây chuyền và không trừ lượt được hoàn. Màn 6 và 7 cộng cả hai lớp rồi mới đóng tem. Vô tận và Bí ẩn không tính tem. Bảng chọn kiện hiện tem theo kỷ lục thấp nhất trong phiên, còn tem trên thùng phản ánh lần vừa chơi.

| Màn | 1 | 2 | 3 | 4 | 5 | 6 | 7 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Vàng, tối đa | 5 | 5 | 5 | 10 | 9 | 9 | 16 |
| Bạc, tối đa | 8 | 8 | 7 | 13 | 12 | 12 | 21 |

Hoàn thành với nhiều lượt hơn mốc bạc nhận tem đồng. Các mốc trên đang dùng thử.

| Màn | Độ khó | Lưới | Lượt | Xẹp sẵn | Đồ chơi |
|---|---|---|---|---|---|
| 1 | Dễ | 5 × 6 | 12 | 0 | Vịt cao su |
| 2 | Trung bình | 6 × 7 | 11 | 5 | Trống bỏi |
| 3 | Trung bình | 6 × 7 | 10 | 7 | Ếch lên cót |
| 4 | Khó | 7 × 8 | 16 | 11 | Lật đật và Vịt cao su |
| 5 | Khó | 7 × 8 | 15 | 12 | Thú ảo và Trống bỏi |
| 6 | Khó | 7 × 8 | 9 + 7 | 14 mỗi lớp | Còi chim đất → Máy xếp hình |
| 7 | Siêu khó | 7 × 8 | 24 chung | Mê cung hai lớp | Ếch lên cót → Vịt cao su và Trống bỏi |

Màn 3 có một cặp ô xẹp kề nhau bên cạnh quà. Màn 4 có cầu nối. Màn 5 thêm các ô xẹp ở phía trong mỗi vùng quà để cản đường nổ lan. Màn 6 có 9 lượt ở lớp đầu và 7 lượt riêng ở lớp sau. Khi mở đủ 9/9 ô, lớp đầu cuộn xuống, lộ dần còi chim đất nằm trên tấm thứ hai. Tấm dưới giữ nguyên vị trí từng ô khi còi bay đi. Không để lộ đáy thùng hay trải lại tấm. Khi cuộn xong, bộ đếm hiện 7 lượt, không cộng dồn lượt thừa. Chỉ khi nổ trúng vùng quà mới thấy bóng máy xếp hình. Đủ 9/9 ô lớp hai mới nhận món và ghi kỷ lục tổng. Hết lượt hoặc bơm lại sẽ bắt đầu từ lớp đầu. Mỗi loại chỉ tăng bộ đếm một lần. Ở màn 4 và 5, hai món cất tiếng và bay lên hộp lần lượt, cách nhau 650 ms.

### Màn 7 · Kiện hàng khổng lồ

- Mỗi lớp có một bóng lớn chiếm 2 × 2 ô. Bóp bóng thường sát mép hoặc góc để truyền hơi. Năm chấm cho biết lượng hơi. Từ 3 hơi, giữ 420 ms để nổ tối đa 7, 9 hoặc 11 bóng xung quanh tùy mức tích và số ô còn căng. Chạm khi chưa đủ hơi không mất lượt.
- Mỗi chuỗi từ 8 bóng tính cả bóng khởi phát hoàn 1 lượt, tối đa 3 lượt cho cả kiện. Kỷ lục tính số lần bóp có tính lượt trước khi trừ thưởng. Giữ lượt và thưởng khi đổi lớp. Bơm lại hoặc chơi lại sau khi hết lượt sẽ về lớp 1.
- Sau khoảng lặng, vùng có đồ chơi có thể cựa nhẹ và phát tiếng. Bóng đen chỉ hiện sau khi nổ trúng vùng quà. Mỗi món chiếm 9 ô. Lớp một tìm ếch, lớp hai tìm cả vịt và trống. Bộ sưu tập vẫn gồm 7 món.
- Khi mở đủ cả hai vùng ở lớp hai, đợi chuỗi nổ dứt rồi gom hơi vào bóng lớn. Giữ 520 ms để kết thúc miễn phí kể cả khi còn 0 lượt. Pháo giấy bung ra, tấm xốp cuộn xuống, hai món bay về hộp và ảnh kỷ niệm hiện cả ba món.

Nút giữa phía trên cho chọn trực tiếp từng màn. Đổi màn giữ đồ chơi và kỷ lục. Sau màn 7, bấm Tiếp ở ảnh kỷ niệm để xem cảnh thức giấc. Xem xong hoặc bấm Bỏ qua sẽ vào Bóp tùy thích ở màn 1 và giữ bộ sưu tập cùng kỷ lục. Tải lại trang xóa tiến độ. Khi mở bản lưu 8 màn, giữ bộ sưu tập và kỷ lục màn 1, bắt đầu từ màn 1.

### Bóng xẹp sẵn và đường truyền hơi

- Easy nguyên vẹn. Normal rải ô xẹp. Hard dùng cột giữa làm vách có một ô còn căng nối hai bên. Ở màn 4 và 5 mỗi bên có một vùng quà riêng. Giữ hai ô ngay bên trái và phải điểm nối còn căng khi bắt đầu. Màu tấm lần lượt là xanh bạc hà, xanh da trời và tím lavender để phân biệt với bóng vàng.
- Ô xẹp sẵn và ô vừa nổ đều chặn hơi. Miết chỉ nghe sột soạt, không mất lượt. Khi cuộn, ô xẹp không phát tiếng nổ.
- Màn 2 có 1 ô xẹp trong vùng quà. Màn 3–6 có 2 ô xẹp mỗi vùng. Tâm quà và ô phát nốt nhạc luôn còn căng. Mỗi vùng giữ dấu hỏi và tiến độ 0/9 cho tới khi một bóng còn nguyên trong vùng đó nổ. Khi ấy cộng cả ô xẹp sẵn. Màn 4 và 5 cần đủ 9/9 ở cả hai vùng trước khi cuộn.
- Mọi màn tích tối đa 5 hơi. Vàng 3, cam 4, đỏ cam 5, lần lượt nổ thêm tối đa 5, 7, 8 bóng. Cam và đỏ cam chỉ vươn tới vòng thứ hai qua một bóng kề còn nguyên tại thời điểm phát nổ. Ô giữa đã xẹp không dẫn hơi. Ưu tiên bóng gần, rồi bóng tích nhiều hơi. Ở Normal và Hard, bóng đủ hơi bị kích nổ tiếp tục tạo sóng. Các mục tiêu cách nhau 72 ms.
- Để kiểm tra khả năng hoàn thành, nếu biết vị trí quà thì cần mở trực tiếp nhiều nhất 9 ô ở Easy, 8 ở Normal và 14 ở Hard. Nổ lan giúp tiết kiệm lượt thăm dò.

## Vòng chơi

1. Bấm **Sleep** hoặc **Bỏ qua** ở cảnh mở đầu.
2. Nhấn giữ một bóng trong 220 ms. Thả sớm để nó phồng lại. Tem cho thấy biến dạng. Miết ô đã vỡ để nghe nhựa sột soạt.
3. Dồn đủ ba phần hơi vào cùng một ô bằng cách bóp bóng thường xung quanh. Bóp ô vàng vừa tạo để làm nổ thêm tối đa năm bóng.
4. Mỗi tấm bọc một hoặc hai món đồ chơi phát tiếng. Dựa vào bóng đen mờ và nốt nhạc để đoán món đồ. Chỉ khi đã mở đủ mọi vùng quà, đồ chơi mới hiện đủ màu và phát tiếng riêng.
5. Tấm xốp cuộn từ trên xuống dưới, mặt bóng xẹp hướng ra ngoài, mặt trơn nằm trong. Món đồ nằm yên dưới tấm và lộ dần theo mép cuộn. Cuộn hết, đồ chơi phát tiếng, pháo giấy bung lên rồi đồ chơi bay về hộp quà. Bộ đếm chỉ tăng khi món mới tới hộp.
6. Trong demo 3, sau khi giao quà, xem ảnh kỷ niệm rồi bấm Tiếp và rọc băng keo để chuyển màn. Ở chế độ chỉ chơi, giữ kết quả 1,1 giây rồi tự chuyển màn. Tấm bóng mới trải từ dưới lên trong 820 ms. Khi trải xong mới nhận thao tác bóp và cho bơm lại. Chế độ giảm chuyển động hiện ngay tấm mới sau khi giữ kết quả. Tạm dừng cũng dừng thời gian chuyển màn. Bấm trước khi tìm thấy quà để thử lại cùng cỡ tấm với vị trí quà ngẫu nhiên.

## Đồ chơi phát tiếng dưới lớp xốp

Người chơi có thể đoán món quà trước khi khui. Hình dáng gợi ý món gì đang nằm dưới lớp xốp, còn âm thanh giúp kiểm chứng phỏng đoán. Tiếng bụp thuộc về màng nhựa. Tiếng riêng của đồ chơi là phần thưởng khi mở đủ ô.

| Tiến độ | Trong thùng và trên tem | Âm thanh |
|---|---|---|
| 0/9 | Mỗi món có một vùng 3 × 3. Không vẽ bóng đồ chơi. Tem hiện dấu hỏi từ lúc vào màn. Bóp ngoài vùng quà, thả sớm hay bấm Bơm lại đều không làm lộ hình. | Bóp cách vùng quà một ô, kể cả chéo, sẽ nghe tiếng nhỏ và thấy câu “Có tiếng gì gần đây…” trong 1,3 giây. Xa hơn chỉ nghe tiếng bóng và hơi. |
| 1–8/9 | Bóng đen đậm thêm 3,4 điểm phần trăm mỗi ô. Đến 8/9 vẫn không lộ màu, mắt hay chi tiết bên trong. Giữ vệt sáng trên các vòm còn căng. | Bóp trúng sẽ nghe tiếng rõ hơn. Bóng mờ nhún theo từng cú nổ và phản ứng nhẹ khi bóp gần. Nổ lan cách nhau dưới 230 ms dùng chung tiếng gợi ý. Một ô trong chín ô là điểm nghe lại. Khi vỡ, kể cả do nổ lan, ô này bật nốt ♪ và phát một nốt gợi ý ngắn. Chạm lại ô đó để nghe lại miễn phí. |
| 9/9 | Chốt lượt khi mọi vùng đều đủ 9 ô. Mép cuộn đi qua phần nào thì phần đó lộ màu. Tem vẫn giữ bóng đen đến khi cuộn xong. | Tiếng nhựa sột soạt theo từng hàng. |
| Sau khi nhận | Tấm cuộn xuống trong 1,35 giây. Cuộn hết, tem hiện hình màu, đồ chơi nhún trong 460 ms rồi bay về hộp trong 1 giây. | Mép cuộn ép vỡ từng bóng còn căng từ trên xuống. Các bóng cùng hàng nổ lệch nhau 16 ms. Ô đã xẹp không nổ lại. Không tính lượt, không truyền hơi. Tiếng nhận quà phát một lần khi tấm cuộn hết. |

Chỉ khi một ô trong vùng quà thực sự vỡ, do bóp trực tiếp hoặc nổ lan, bóng mờ mới xuất hiện trên tấm và trên tem. Khi bơm lại, xóa bóng cũ trước khi hàng đầu tiên phồng lên.

### Bảy món và âm thanh trong bản chơi

Bộ sưu tập gợi tuổi thơ ở Việt Nam khoảng 1999–2004. Lấy vịt cao su làm chuẩn cho màu sáng, viền nâu và vệt phản chiếu.

| Món | Phản ứng khi nhận và khi chạm trên kệ | Âm thanh |
|---|---|---|
| Vịt cao su | Tự tin. Nhún nhảy và lắc lư trên mặt nước | Gợi ý “quẹ…” ngắn. Khi lộ màu, quác một lần |
| Trống bỏi | Lắc cán, hai hạt gõ thay phiên | Cộc cộc |
| Ếch lên cót | Xoay chìa, bật nhảy hai lượt | Tiếng cót và chân sắt |
| Lật đật | Nghiêng qua lại, tự đứng thẳng | Lục cục ngắn |
| Thú ảo | Nhân vật nhảy trong màn LCD | Ba tiếng bíp |
| Còi chim đất | Vỗ cánh, ngẩng mỏ | Huýt líu lo |
| Máy xếp hình | Khối chữ T rơi xuống | Tít điện tử |

Khi nhận quà, tem diễn cùng động tác với đồ chơi trong thùng. Ở màn 4 và 5, món thứ hai bắt đầu sau 650 ms dù nằm bên trái hay bên phải.

Khi chạm món đã mở trên kệ, dòng dưới tiêu đề hiện câu nói riêng của món đó bên cạnh số món đã nhận. Câu nói chỉ hiển thị bằng chữ. Khi bật giảm chuyển động vẫn giữ câu nói và âm thanh. Ô chưa mở giữ dấu hỏi, không phát lời gợi ý.

Vịt giữ tiếng cũ. Sáu đồ chơi mới và Mega Pop có bảy mẫu âm riêng từ Sound. Khi bóp gần, phát 160 ms nhỏ tiếng. Khi trúng, phát 240 ms rõ hơn. Lúc nhận và nghe lại trên kệ, phát mẫu đầy đủ.

## Hình bóng và pháo giấy

- Tấm xốp có màng nối hơi nhăn, vệt sáng lệch nhẹ giữa các ô và màu ấm của bìa giấy ở giữa vòm. Mép cuộn đi đến đâu lộ màu đến đó.
- Khi nhấn, bóng lún nhanh theo điểm chạm rồi chậm dần. Màng kéo nhẹ những ô bên cạnh. Nhấc tay trước ngưỡng nổ thì bóng hồi trong 145 ms và không mất lượt.
- Khi bụp, vòm mất khoảng 85% chiều cao còn lại sau 25 ms, nhún nhẹ một lần rồi nằm phẳng sau 135 ms. Nếp gấp giữ nguyên khi miết. Vệt sáng ngắn chỉ hướng truyền hơi, hai vệt nếu truyền hai phần.
- Ô bên phải tem cho thấy vòm nhìn nghiêng, dùng cùng độ nén và thời điểm xẹp với tấm xốp. Khi bơm lại, vòm nâng lên theo hàng tương ứng. Chế độ giảm chuyển động bỏ rung hình, kéo ô lân cận và nhịp nảy.
- Khi tấm xốp cuộn hết, tung pháo giấy từ tâm món đồ một lần. Giấy bay phía sau đồ chơi rồi rơi và mờ dần trong 1,45 giây. Không cần bóp hết tấm. Tắt pháo giấy khi người chơi bật giảm chuyển động.

## Bơm lại từ dưới lên

- Lần đầu mở thùng, tấm đã căng để khớp đoạn phim. Khi bấm **Bơm lại**, tấm trở về trạng thái xẹp, hàng sát người chơi căng trước, hàng gần tem căng cuối.
- Các bóng cùng hàng phồng đồng thời trong 320 ms. Hàng kế tiếp bắt đầu sau 80 ms, tạo một làn liên tục. Vòm nhựa nâng lên, vệt sáng nở theo và vòm nảy nhẹ trước khi ổn định.
- Thời gian toàn tấm là 720 ms với 5 × 6, 800 ms với 6 × 7 và 880 ms với 7 × 8. Tiếng bơm đi lên theo làn bóng. Ô xẹp sẵn giữ nguyên trong khi các ô còn lại căng lên.
- Bơm không tốn lượt. Nếu người chơi chạm sớm, ô đó nhận thao tác ngay. Khi thiết bị bật giảm chuyển động, hiển thị tấm căng ngay.

## Thử thách ít lượt nhất

Giới hạn lượt theo bảng 7 màn. Ba lượt cuối có cảnh báo màu đỏ. Bóp bóng vàng tốn một lượt. Riêng màn 7 có thưởng lượt cho chuỗi dài.

Khi hết lượt, khóa thao tác và đợi sóng nổ cuối cùng kết thúc. Mở đủ các vùng quà vẫn thắng. Nếu chưa đủ, hiện số ô đã mở và nút **Chơi lại**. Người chơi nhận lại đủ lượt với cùng cỡ tấm, cùng món đồ ở vị trí ngẫu nhiên. Kỷ lục và các món đã nhận vẫn được giữ.

Mỗi bóng tự tay bóp vỡ tính một lượt. Sóng nổ, thả sớm và miết ô đã vỡ đều miễn phí. Chốt điểm và khóa thao tác trên tấm khi mở đủ mọi vùng quà. Lưu số lượt thấp nhất riêng cho từng màn.

## Bóng tích áp

- Mỗi bóng thường do người chơi bóp vỡ truyền một phần khí tới từng bóng còn nguyên ở tám ô kề, gồm cả đường chéo. Luồng khí chạy trong 260 ms, bóng đón khí nảy nhẹ, lớn dần và ấm màu. Tiếng khí lên cao dần. Thả sớm và miết ô vỡ không tích khí.
- Nếu ô đầu tiên hé lộ đồ chơi là bóng thường được bóp trực tiếp, mỗi bóng kề hợp lệ nhận hai phần hơi thay cho một, tối đa năm ở mọi độ khó. Hai luồng hơi báo hiệu thưởng. Nếu bóng vàng hoặc nổ lan mở trúng trước, thưởng không chuyển sang lần sau. Trước lần trúng đầu tiên, tem hiện dấu hỏi và dòng trạng thái ẩn tiến độ 0/9.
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
| Tấm tiếp theo | Theo bảng 7 màn. |

## Những lựa chọn để chơi thử

- Hiệu ứng gồm bảy mảnh sáng, vòng sáng theo chuỗi 700 ms, nảy lân cận, ánh sáng ấm khi kết thúc. Giữ bóng thường 350 ms, bóng thường cuối cùng còn căng trên tấm 550 ms. Bóng lớn cần 420 ms và lần giữ miễn phí để kết thúc màn 7 cần 520 ms. Giảm chuyển động theo thiết lập thiết bị.
- Máy xếp hình là ô bí mật trên kệ, hiện khi có sáu món hoặc đã tìm được chính nó.
- Không có đồng hồ đếm ngược. Cần chơi thử để cân bằng giới hạn lượt.

## Cần kiểm chứng tiếp

Thử với người chơi mới để xem họ có tự tạo được bóng vàng, có hiểu vị trí bóng vàng do chính họ quyết định và có muốn tiếp tục bóp sau khi nhận quà hay không.

## Bố cục màn chơi dọc

Thùng và tấm xốp được phóng đều 37% quanh tâm so với kích thước gốc. Hai mép nắp bên nằm ngoài khung để tăng diện tích bóp bóng. Vùng chạm, mép cuộn và vị trí đồ chơi dùng chung kích thước tấm. Nút chọn màn nằm giữa nút tạm dừng và hộp quà. Số lượt nằm ở đầu thanh hướng dẫn, chuyển màu khi còn tối đa 3 lượt và ẩn lúc nhận quà. Màn hình dài giữ nguyên tỉ lệ bóng, dùng phần chiều cao dư để giãn khoảng cách cụm nút dưới.

## Mega Pop và phản hồi của đồ chơi

- Mọi màn đều cho tích đến 5 hơi. Bóp bóng cam hoặc đỏ để tạo Mega Pop. Độ nén đạt đỉnh sớm 60 ms, giữ đến khi nổ. Thả sớm vẫn hồi như cũ. Mỗi lần tự bóp chỉ tốn một lượt.
- Vòm phồng, ép ô bên cạnh và rung. Khi nổ, vệt phản chiếu chạy ra ngoài, thùng nảy và tem rung. Mọi sóng vẫn tuân theo đường dẫn khí. Trong chuỗi tự nổ, các cú lớn cách nhau dưới 420 ms dùng chung hiệu ứng.
- Tem chiếu nghiêng theo điểm chạm. Riêng Mega Pop kéo dài cảnh xẹp từ 135 lên 405 ms. Bóp ô khác sẽ chuyển ngay sang ô mới. Khi bật giảm chuyển động, bỏ sóng hình, rung và chiếu chậm.
- Chỉ sau khi trúng vùng đồ chơi, bóng mờ mới nhúc nhích định kỳ. Trước đó người chơi có thể nghe gợi ý khi bóp gần. Khi nhận quà, tem và món đồ cùng diễn một động tác.

## Tem kiện hàng và bộ sticker tuổi thơ

- Bắt đầu với nắp trống. Tem giữa nắp có một dấu hỏi cho mỗi món. Bóp gần làm tem rung, trúng vùng mới in bóng đen. Ô bên phải phóng đại vòm nhựa theo tay.
- Khi tấm xốp cuộn hết, tem hiện đồ chơi màu. Khi món mới về hộp, dấu kiểm hiện và sticker bay từ tem tới vị trí cố định trên nắp trong 520 ms. Hai sticker mới xuất phát lệch 145 ms. Hộp quà sáng khi nhận món mới.
- Bốn vị trí ở nắp trên và ba ở nắp dưới. Chơi lại không nhân đôi sticker. Đổi màn và bơm lại giữ bộ sưu tập. Tải lại trang xóa tiến độ như trước. Giảm chuyển động sẽ dán trực tiếp.
- Tem có viền răng cưa và dấu bưu điện. Dấu xác nhận màu xanh đóng xuống trong 240 ms khi nhận món mới.
- Độ căng, vệt sáng và nếp gấp thay đổi cố định theo từng ô, không báo vị trí quà. Nền có tia sáng, sao và bóng bay nhẹ. Chế độ giảm chuyển động giữ nền đứng yên và hiện ngay dấu xác nhận.
- Phiếu giấy màu kem hiển thị hướng dẫn và số lượt. Khi sắp hết lượt, ô đếm chuyển đỏ.

## Phản hồi của thùng

- Mỗi bóng nổ tạo một nhịp rung tắt dần trong 450 ms. Nắp gần điểm nổ lắc mạnh hơn. Tem và sticker đi cùng nắp.
- Bóng tích từ 3 hơi trở lên tạo lực lớn hơn. Các nhịp nổ lan cộng dồn có giới hạn. Khi cuộn tấm, hai nắp bên rung nhẹ theo từng hàng.
- Chỉ di chuyển hình vẽ thùng và tấm xốp. Giữ nguyên tọa độ nhận chạm, phông nền và cụm nút. Tắt chuyển động thùng khi thiết bị bật giảm chuyển động.

## Đồ chơi cựa dưới tấm xốp

- Bóp trúng vùng quà làm bóng mờ nhúc nhích theo hướng lực đẩy rồi trở về vị trí trong 450 ms. Bóng nổ lan đẩy nhẹ hơn. Lực cộng dồn có giới hạn.
- Vịt nhún mềm, trống bỏi xoay nhanh, ếch bật lên, lật đật nghiêng qua lại, thú ảo rung, còi chim lắc và máy xếp hình nảy nhẹ. Giữ nguyên vùng tìm quà 3 × 3.
- Bóp gần chỉ có gợi ý. Mỗi món phản ứng riêng, không lộ màu trước khi cuộn tấm. Tắt hiệu ứng khi bật giảm chuyển động.

## Cảm giác bóp và tương tác trên nắp

- Khi nhấn giữ, tấm nhựa kéo các bóng kề về phía ngón tay. Vệt sáng dẫn hơi tới bóng nhận. Bóng đủ 5 hơi rung nhanh và hút nhẹ các bóng bên cạnh.
- Mega Pop ở mức 4 và 5 hơi làm chậm hình ảnh tại điểm nổ trong 120 ms đầu, sau đó sóng lan ra xa. Giữ nguyên thời gian nhận chạm, thứ tự nổ và số lượt. Chế độ giảm chuyển động bỏ qua sóng và hiệu ứng chậm.
- Mỗi chuỗi tăng cao độ tiếng nổ theo thứ tự, tối đa theo cấu hình âm thanh. Tiếng nắp carton sột soạt có nhịp bật lại, cách nhau ít nhất 190 ms với bóng thường.
- Chạm sticker đã sưu tập trên nắp để nghe tiếng món đó. Sticker nhún, xoay và sáng trong 700 ms. Chế độ giảm chuyển động chỉ giữ ánh sáng và âm thanh. Không tính lượt, không truyền hơi, không làm lộ món ẩn.

## Cảm giác chạm và nổ dây chuyền

- Vừa chạm, màng hơi lún. Vùng tiếp xúc rộng dần, đi theo đầu ngón tay, kéo cả các ô lân cận. Thả sớm thì bóng bật lại và không mất lượt.
- Bóng tích hơi vỡ thì kính phóng đại thu ngay trong 100 ms. Từng bóng sắp nổ phồng trước nhịp vỡ, kèm vài vệt sáng ngắn. Chế độ giảm chuyển động bỏ phần nhún và tia sáng.
- Tiếng màng vỡ dùng lại bản thu có sẵn. Bóng nhiều hơi nghe trầm hơn, hướng âm thanh theo vị trí trái/phải. Chuỗi từ 5 bóng có một nhịp trầm kết thúc và nắp thùng nảy lại. Rung tùy hỗ trợ của thiết bị.
- Không đổi thời gian giữ, số lượt hay phạm vi nổ. Chế độ thư giãn vô tận để sau intro thức giấc.

### Cảm giác bóp màng bóng
- Vết lõm rộng theo đầu ngón tay. Khi bóp lệch, màng phồng rõ hơn ở phía đối diện. Nếp nhăn xuất hiện lúc ép rồi mờ dần khi màng căng sát ngưỡng nổ.
- Sau khi vỡ, màng co và bật nhẹ một lần trong 135 ms. Viền hàn nằm yên. Chế độ giảm chuyển động chuyển thẳng sang bóng xẹp.

### Màng xẹp, kính và khoảnh khắc nhận đồ chơi
- Bóng xẹp có nếp cong ngắn, lệch hướng theo ô. Mỗi ô giữ nguyên hình nếp khi vẽ lại.
- Kính có bán kính 178 thay cho 210, mở trong 118 ms. Giảm chuyển động giữ kính ở kích thước cố định.
- Sau khi cuộn hết, hiệu ứng quanh đồ chơi kéo dài 620 ms và tắt khi bật giảm chuyển động. Vịt có giọt nước, trống có tia chớp, ếch có tim xanh, lật đật có sao, thú ảo có tim pixel, chim có nốt nhạc, máy xếp hình có khối chữ T. Không cộng thời gian chờ trước lượt tiếp theo.
- Nhịp nhận đồ chơi mới thay cho nhịp cũ. Khi cuộn hết, món đồ nhún, bật vào vùng sáng, diễn động tác riêng rồi mới bay về hộp. Phần biểu diễn dài 760 ms, phần bay 700 ms. Món thứ hai lệch 650 ms, có pháo giấy riêng. Tổng thời gian sau khi cuộn vẫn là 1460 ms hoặc 2110 ms với hai món.
- Thêm âm trầm ngắn lúc bật và rung hai nhịp trên thiết bị hỗ trợ. Giữ tiếng riêng của từng món.

## Góc tuổi thơ và các chế độ sau màn 7

- Thắng lớp cuối màn 7 mở cảnh thức giấc. Bản đầy đủ giữ bưu thiếp ký ức cuối, bấm tiếp để mở mắt. Bản nhẹ vào thẳng cảnh này. Các món đã tìm được lần lượt nhảy lên bệ cửa sổ. Chơi lại từ màn đầu vẫn giữ bộ sưu tập. Việc tải lại trang vẫn đặt lại tiến trình theo quy tắc cũ.
- Bóp tùy thích không giới hạn lượt. Vẫn có đồ chơi ẩn, dồn hơi, nổ lan và Mega Pop. Tìm đủ quà thì tấm cũ cuộn lên để lộ lớp kế tiếp. Sau khi đồ chơi bay về hộp 220 ms, người chơi có thể bóp tấm bên dưới. Chơi hết màn 7 sẽ quay về màn 1. Nút Bơm lại tạm khóa trong lúc chuyển tấm hoặc gom hơi cho cú bóp cuối.
- Kiện bí ẩn chọn ngẫu nhiên một cấu hình màn 2–5, đổi bố cục và món chính sau mỗi lần mở. Giữ số lượt và quy tắc chặn hơi của cấu hình đó. Không ghi đè kỷ lục các màn chính. Chọn lại hai chế độ từ menu chọn kiện sau khi mở khóa.
- Hộp quà hé sau 6 giây nghỉ nếu đã có đồ chơi, thu lại khi bóp nổ, hé đón món tiếp theo. Ba lượt cuối nhãn nhún, lượt cuối giảm nhạc nền. Thắng sát lượt có thêm pháo giấy hai bên và rung nắp. Giảm chuyển động tắt các hiệu ứng trang trí này.
- Màn trung bình đồ chơi xoay nhún thêm. Hai món ở màn khó bật lệch nhịp, chạm nhau trước khi bay đi. Ở màn cuối, các món đã thu thập cùng xuất hiện trong cảnh buổi sáng.
- Trong hộp quà, giữ vịt lâu hơn cho tiếng kêu lớn hơn, vuốt trống qua lại, xoay ngón tay lên cót ếch, kéo nghiêng lật đật rồi thả, chạm cho thú ảo ăn, giữ còi chim để huýt liên tiếp, chạm máy xếp hình để đổi hướng và thả khối. Đây là tương tác ngắn, không tính lượt hay điểm.
