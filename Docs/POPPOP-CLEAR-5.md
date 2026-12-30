# Bóp sạch · Bản thử 5 màn

Mở `baodevtoolbox/output/PopPop-Clear-5.html`. Bản thử cho chọn cả năm màn, hộp đầu và hộp chọn từ menu tự mở. Sau màn 1–4, kiện tiếp theo trượt lên và khẽ rung chờ người chơi kéo dao sang phải. Màn 5 kết thúc bằng bảng tổng kết. Kỷ lục và đồ chơi thu được chỉ giữ trong phiên chơi. Bản 50 màn vẫn dùng luật cũ.

## Luật

- Bóp hết bóng còn căng trong giới hạn lượt. Ô xẹp sẵn không tính vào mục tiêu.
- Màn 1 chỉ cách dồn hơi từ ×5 lên ×8 và tự bóp bóng đã căng. Màn 2 hướng dẫn bơm hai bóng cùng lúc rồi kích hoạt chuỗi. Có thể bỏ qua từng bài.
- Bóng xanh nổ cùng các bóng sát bên theo hàng và cột. Bóp một bóng thường kề bên (kể cả chéo) làm bóng xanh căng vàng. Bóng vàng nổ thêm các ô chéo trong phạm vi 3×3. Ô xẹp không nổ lại. Bóng vàng giữ nguyên cho đến khi người chơi bóp hoặc bị nổ lan. Không có mũi tên hay tự nổ quá tải.
- Số × dự báo số bóng sẽ nổ khi trực tiếp bóp bóng màu, tính cả chính nó và những bóng bị kích nổ theo. Một chuỗi chỉ tốn một lượt. Sau 4 lượt ở màn dễ hoặc 3 lượt ở các màn sau, một bóng còn căng gần chỗ vừa bóp sẽ thành bóng màu nếu ván vẫn tiếp tục.
- Bóp trúng chỉ hé bóng mờ và phát tiếng kèm nốt nhạc. Đồ chơi đủ màu lộ dần dưới mép cuộn rồi bay lên hộp quà. Mở đủ bốn ô của một đồ chơi được thêm 2 lượt một lần cho món đó. Nếu còn bóng, người chơi vẫn cần bóp hết. Khi còn tối đa ba bóng, chạm hoặc xoay nút Vặn để dọn bóng còn lại bằng một lượt. Chuỗi này chỉ tính các bóng còn căng. Hết bóng thì tấm xốp cuộn lại và đồ chơi bay về hộp.
- Hết lượt sẽ đợi chuỗi nổ kết thúc để xét thưởng trước khi cho thử lại. Bơm lại đặt lại cả lượt thưởng.

| Màn | Bóng cần bóp | Lượt | Đồ chơi | Ô xẹp sẵn |
|---|---:|---:|---:|---:|
| 1 | 30 | 16 | 1 | 0 |
| 2 | 30 | 15 | 1 | 0 |
| 3 | 40 | 20 | 1 | 2 |
| 4 | 38 | 18 | 2 | 4 |
| 5 | 50 | 19 | 2 | 6 |

## Sao mỗi màn

Dấu 🎁 được lưu riêng khi thắng và đã mở một đồ chơi lúc còn ít nhất một nửa số bóng ban đầu. Dấu này không cộng sao.

Bóp sạch được 1 sao. Hai sao còn lại độc lập, một sao cho số lượt đã dùng và một sao cho số bóng thực sự nổ trong một lần bóp, kể cả quả đầu tiên. Từ màn 3, có thể lấy cùng sao chuỗi bằng hai cú riêng biệt trong một ván. Mỗi cú cần ít nhất 7 bóng ở màn 3 và 8 bóng ở màn 4–5. Một lần nổ lan qua nhiều bóng màu vẫn là một cú. Hai cách không cộng dồn sao. Dự báo không được tính. Bơm lại xóa chuỗi của ván hiện tại. Bảng chọn giữ ván nhiều sao nhất mỗi màn trong phiên, nếu bằng sao thì ưu tiên ít lượt hơn.

| Màn | Tối đa bao nhiêu lượt để nhận sao | Chuỗi tối thiểu để nhận sao |
|---|---:|---:|
| 1 | 13 | ×8 |
| 2 | 11 | ×12 |
| 3 | 15 | ×10 |
| 4 | 15 | ×12 |
| 5 | 17 | ×12 |

## Chơi thử

Ghi lại thời điểm người chơi chủ động dồn hơi, số bóng còn sót khi hết lượt và cảm giác khi xử lý các bóng lẻ. So sánh với màn tìm đồ chơi. Cần kiểm tra xem người chơi có thể thắng quá dễ bằng cách chỉ chọn số × lớn nhất.

## Chạy từ thư mục src

- Dữ liệu màn ở `public/clear-five.js`. Luật riêng ở `tools/clear-engine.mjs`.
- `node tools/build-50.mjs --clear` chỉ tạo bản thử.
- `node tools/check-clear.mjs` kiểm tra luật, dự báo và mô phỏng 30 lần mỗi màn.
- `node tools/check-clear-browser.cjs` dùng Chrome và Playwright trên máy phát triển để kiểm tra thao tác chạm, nhận thưởng, chơi lại và đổi màn.
