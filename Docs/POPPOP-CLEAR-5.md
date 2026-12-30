# Bóp sạch · Bản thử 5 màn

Mở `baodevtoolbox/output/PopPop-Clear-5.html`. Bản thử cho chọn cả năm màn, các hộp tự mở. Kỷ lục và đồ chơi thu được chỉ giữ trong phiên chơi. Bản 50 màn vẫn dùng luật cũ.

## Luật

- Bóp hết bóng còn căng trong giới hạn lượt. Ô xẹp sẵn không tính vào mục tiêu.
- Màn 1 chỉ cách dồn hơi từ ×5 lên ×8 và tự bóp bóng đã căng. Màn 2 hướng dẫn bơm hai bóng cùng lúc rồi kích hoạt chuỗi. Có thể bỏ qua từng bài.
- Bóng xanh nổ cùng các bóng sát bên theo hàng và cột. Bóp một bóng thường kề bên (kể cả chéo) làm bóng xanh căng vàng. Bóng vàng nổ thêm các ô chéo trong phạm vi 3×3. Ô xẹp không nổ lại. Bóng vàng giữ nguyên cho đến khi người chơi bóp hoặc bị nổ lan. Không có mũi tên hay tự nổ quá tải.
- Số × dự báo số bóng sẽ nổ khi trực tiếp bóp bóng màu, tính cả chính nó và những bóng bị kích nổ theo. Một chuỗi chỉ tốn một lượt. Sau 4 lượt ở màn dễ hoặc 3 lượt ở các màn sau, một bóng còn căng gần chỗ vừa bóp sẽ thành bóng màu nếu ván vẫn tiếp tục.
- Bóp trúng chỉ hé bóng mờ và phát tiếng kèm nốt nhạc. Đồ chơi đủ màu lộ dần dưới mép cuộn rồi bay lên hộp quà. Mở đủ bốn ô của một đồ chơi được thêm 2 lượt một lần cho món đó. Nếu còn bóng, người chơi vẫn cần bóp hết. Khi còn tối đa ba bóng, thanh dưới nhắc số bóng cuối. Hết bóng thì tấm xốp cuộn lại và đồ chơi bay về hộp.
- Hết lượt sẽ đợi chuỗi nổ kết thúc để xét thưởng trước khi cho thử lại. Bơm lại đặt lại cả lượt thưởng.

| Màn | Bóng cần bóp | Lượt | Đồ chơi | Ô xẹp sẵn |
|---|---:|---:|---:|---:|
| 1 | 30 | 21 | 1 | 0 |
| 2 | 30 | 18 | 1 | 0 |
| 3 | 40 | 23 | 1 | 2 |
| 4 | 38 | 20 | 2 | 4 |
| 5 | 50 | 24 | 2 | 6 |

## Chơi thử

Ghi lại thời điểm người chơi chủ động dồn hơi, số bóng còn sót khi hết lượt và cảm giác khi xử lý các bóng lẻ. So sánh với màn tìm đồ chơi. Cần kiểm tra xem người chơi có thể thắng quá dễ bằng cách chỉ chọn số × lớn nhất.

## Chạy từ thư mục src

- Dữ liệu màn ở `public/clear-five.js`. Luật riêng ở `tools/clear-engine.mjs`.
- `node tools/build-50.mjs --clear` chỉ tạo bản thử.
- `node tools/check-clear.mjs` kiểm tra luật, dự báo và mô phỏng 30 lần mỗi màn.
- `node tools/check-clear-browser.cjs` dùng Chrome và Playwright trên máy phát triển để kiểm tra thao tác chạm, nhận thưởng, chơi lại và đổi màn.
