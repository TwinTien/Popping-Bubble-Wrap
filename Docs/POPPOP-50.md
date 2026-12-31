# Bóc Bóc! · 50 màn
Bóp như ngoài đời, phóng đại cảm giác căng và nổ. Ba bài đầu dùng tấm 3×4, mỗi bài 12 lượt. Sau hai lần chỉ tay, tự bóp sạch cả tấm kể cả khi đã tìm đủ đồ chơi. Bài 1 tập bóp và nghe tín hiệu, bài 2 dồn hơi, bài 3 tạo bóng màu. Sưu tập đủ 7 món của một chương sẽ mở một góc phòng trong Sổ tay. Khi hoàn thành kiện ngày, chạm vào thùng nhỏ để nghe thử món đầu của ngày mai. Từ nửa đêm giờ Việt Nam có thể mở kiện mới. Trong Sổ tay chạm vào món của bộ đã đủ để chơi, trống làm cả kệ nhảy theo. Sau vài lần bóp ngoài hướng dẫn có một tiếng bật giòn và tia sáng, không cộng điểm hay thay đổi số lượt. Mỗi ngày giao kiện thắp một trong 14 sao cửa sổ, không mất khi ngắt chuỗi. Hoàn thành kiện ngày liên tiếp 3 và 7 ngày mở thêm đèn và trăng vĩnh viễn. Người chơi có thể tự chọn ô hoặc làm theo gợi ý bóp dưới bóng màu để thêm hướng dọc rồi nổ 3 bóng trong một lượt. Màn 1 và 3 tiếp tục hiện số ô cần mở sau khi bàn tay rút đi. Người chơi tự chọn ô tiếp theo. Số × trên bóng dự báo tổng số bóng nổ trong một lượt, khác với bộ đếm trên nắp. Bỏ qua chỉ áp dụng cho bài hiện tại. Kiện đầu tự mở. Sau mỗi lần thắng màn 1–49, kiện kế tiếp trượt lên và rung nhẹ chờ người chơi kéo dao sang phải. Sau lớp cuối màn 50, máy Bóc Bóc! Pixel xuất hiện với 16 bóng. Bóp một bóng để dồn hơi cho các ô kề cạnh. Nhận hơi lần thứ ba thì bóng tự nổ. Nổ hết sẽ tự bơm lại. Chọn Tiếp tục để xem bộ sưu tập và hai chế độ phụ. Máy nằm riêng ở kệ Đồ điện tử, không tính vào 35 món. Bơm lại và mở lớp dưới trong cùng kiện không yêu cầu cắt lại. Mỗi chương có bảy món riêng.
Các số lượt thử là khoảng kết quả qua 20 lần mô phỏng biết sẵn vị trí, chưa đo độ khó với người chơi mới. Nhận 1 sao khi tìm đủ đồ chơi, thêm 1 sao nếu số lượt đã dùng không vượt mốc trong bảng và thêm 1 sao khi một lần bóp đạt chuỗi yêu cầu. Màn 1 chưa dồn hơi nên sao thứ ba cần ≤ 12 lượt. Với kiện hai lớp, cộng lượt và lấy chuỗi lớn nhất của cả hai lớp. Bơm lại đặt lại chuỗi. Số × dự báo và bóng tự nổ lúc cuộn không tính. Bảng chọn lưu ván nhiều sao nhất, ưu tiên ít lượt nếu bằng sao. Chạy node tools/check-50-stars.mjs để thử tìm cách đạt 3 sao ở từng màn.

Bóng có vân cần giữ 490 ms. Bóp trực tiếp cạnh bóng màu để truyền hai lần hơi. Cặp tim nổ cùng nhau sau 230 ms. Ô xẹp sẵn cắt đường hơi. Hai lớp dùng chung lượt, bơm lại về lớp đầu.
Màn 41, 44, 46, 48 và 50 có hai lớp. Màn 50 mở Vô tận và Bí ẩn. Kiện phụ và kiện mỗi ngày nằm ngoài 50 màn.

## Gợi ý khi chơi thử
Ghi số lần phải thử lại, lúc người chơi nhận ra cách dồn hơi và số lượt dư. Ưu tiên kiểm tra màn 10, 29, 39, 40 và 49. Nếu hay thua trước khi nghe thấy đồ chơi, thử nới 1–2 lượt.
Chỉnh dữ liệu trong src/public/campaign50.js. Từ src chạy `node tools/check-50.mjs` để cập nhật bảng này, rồi `node tools/build-50.mjs` để xuất hai bản HTML. Lưu nhận xét riêng vì bảng này được tạo lại tự động.

## Bản hoàn thiện 50 màn

Chạm nhanh để bóp bóng thường. Giữ cạnh bóng màu để xem trước luồng hơi, kéo ngón ra trước khi nổ để hủy. Với ô có vân cần giữ đủ lâu. Khi sắp sinh bóng màu ngẫu nhiên hoặc kích hoạt tim đôi, tạm ẩn dự báo chưa chắc chắn.
Chuỗi từ 5 bóng tạo sóng trên tấm xốp. Nắp thùng, âm trầm và nhịp rung phản ứng theo độ lớn chuỗi. Chế độ giảm chuyển động bỏ rung hình. Đồ chơi phản ứng theo nhóm khi lộ ra trước khi bay vào hộp.
Ở mức 1×, vuốt trên bàn hủy cú bóp chưa nổ và giữ thùng đứng yên. Phóng to để kéo bàn. Mở Tạm dừng để chọn tay trái hoặc phải. Kéo kính lúp lên để đưa hàng trên xuống, kéo ngang để đưa cột xa về gần. Chạm nút để về giữa. Chế độ giữa vẫn kéo kính lúp để thu phóng.
Chương 2 chỉ viền một ô sát phần đồ chơi đã lộ. Chương 3 thường chỉ viền khi còn hai ô hoặc khi còn tối đa bốn lượt. Màn 26, 28 và 29 cho gợi ý sớm hơn. Các màn 36, 37, 41 và 48 giảm một bóng cho mốc chuỗi và nới tối đa một lượt cho mốc sao.
Mở Sổ tay trong Góc tuổi thơ để xem số bóng nổ trong chiến dịch từ bản cập nhật này, chuỗi kỷ lục, số kiện ba sao và số lượt ít nhất trong các ván đã ghi nhận. Hai đồ chơi cùng hàng cạnh nhau sẽ đáp lại nhau. Món đã nhận từ kiện ba sao có ánh sao. Trên máy hỗ trợ, bật hoặc tắt rung trong Tạm dừng, độc lập với âm thanh.
Mỗi chương tối đa 30 sao. Đủ 30 sao sẽ hiện vương miện ở danh sách chương. Từ chương 2, viền vàng hiện sau khi bóp trúng 2, 3, 4, 4 ô tương ứng từng chương, luôn chừa ít nhất một ô để chỉ. Kiện hai lớp và màn 38 cần tối đa 3 ô. Kỷ lục chuỗi tính khi thắng với chuỗi từ 5 bóng. Kiện mỗi ngày đếm các ngày hoàn thành trong tuần từ thứ Hai theo giờ Việt Nam. Chơi lại trong ngày chỉ cải thiện kỷ lục. Bản Quick không lưu tiến trình sau tải lại.
Tranh ký ức gồm 10 mảnh mỗi chương. Mỗi màn chính nhận một mảnh khi thắng lớp cuối. Vào Chọn kiện hàng để xem tranh. Đủ 10 mảnh có thể bóp bóng lớn rồi vuốt bóng nhỏ. Kiện thứ 4 và 9 mỗi chương cho chọn chất liệu trước khi rọc, thắng nhận tem theo lựa chọn. Chất liệu chỉ thay đổi độ lún và âm thanh. Nổ đôi là hai tiếng bật trong cùng một lượt.
Giảm số lần vẽ lúc chờ rọc, giảm tần suất cập nhật lúc nghỉ và giới hạn bộ nhớ đệm của bóng xẹp. Cần đo nhiệt độ và pin trên điện thoại thật.

## 1 · Ký ức

| Màn | Tên | Độ khó | Lưới | Món theo lớp | Vân / Cặp / Xẹp | Lượt | Lượt tối đa / Chuỗi tối thiểu | Lượt thử |
|---|---|---|---|---|---|---|---|---|
| 1 | Bóp và tìm đồ chơi | Hướng dẫn | 3×4 | Vịt cao su | — | 12 | 12/≤ 12 lượt | 12–12 |
| 2 | Dồn hơi và giải phóng | Hướng dẫn | 3×4 | Trống bỏi | — | 12 | 8/×6 | 7–7 |
| 3 | Tạo bóng màu và dồn hơi | Hướng dẫn | 3×4 | Ếch lên cót | — | 12 | 10/×3 | 9–9 |
| 4 | Lật đật nghiêng | Dễ | 6×7 | Lật đật | 0/0/0 | 16 | 8/×4 | 4–4 |
| 5 | Hai góc bàn | Dễ | 6×7 | Thú ảo + Trống bỏi | 0/0/0 | 16 | 10/×4 | 6–6 |
| 6 | Tiếng còi xa | Vừa | 7×8 | Còi chim đất + Máy xếp hình | 0/0/0 | 18 | 14/×5 | 9–10 |
| 7 | Ếch nhảy chéo | Vừa | 7×8 | Ếch lên cót + Vịt cao su | 0/0/0 | 17 | 14/×4 | 9–10 |
| 8 | Chuông lệch nhịp | Khó | 7×8 | Lật đật + Trống bỏi | 0/0/0 | 15 | 13/×5 | 10–11 |
| 9 | Thở một hơi dài | Dễ | 6×7 | Thú ảo + Còi chim đất | 0/0/0 | 17 | 13/×5 | 9–9 |
| 10 | Hộp ký ức | Khó | 7×8 | Ếch lên cót + Máy xếp hình | 0/0/0 | 18 | 16/×6 | 12–13 |

## 2 · Tiệm đồ chơi

| Màn | Tên | Độ khó | Lưới | Món theo lớp | Vân / Cặp / Xẹp | Lượt | Lượt tối đa / Chuỗi tối thiểu | Lượt thử |
|---|---|---|---|---|---|---|---|---|
| 11 | Lớp nhựa dày | Dễ | 6×7 | Gà cao su | 3/0/0 | 15 | 8/×5 | 4–4 |
| 12 | Má heo căng | Dễ | 6×7 | Heo hồng | 3/0/0 | 14 | 9/×5 | 5–5 |
| 13 | Đôi tai dựng | Vừa | 7×8 | Cún đốm + Mèo con | 4/0/0 | 16 | 12/×6 | 6–7 |
| 14 | Lưng khủng long | Khó | 7×8 | Khủng long + Cá heo | 5/0/0 | 14 | 12/×5 | 7–10 |
| 15 | Bật tung kệ thấp | Dễ | 6×7 | Thỏ trắng + Gà cao su | 3/0/0 | 18 | 13/×6 | 7–8 |
| 16 | Giữ rồi nhả | Dễ | 6×7 | Mèo con | 5/0/0 | 14 | 11/×5 | 7–8 |
| 17 | Cún đốm trốn | Dễ | 6×7 | Cún đốm + Heo hồng | 4/0/0 | 16 | 11/×6 | 6–8 |
| 18 | Thỏ và cá heo | Vừa | 7×8 | Thỏ trắng + Cá heo | 5/0/0 | 15 | 12/×6 | 9–9 |
| 19 | Kệ cao nhất | Khó | 7×8 | Khủng long + Mèo con | 6/0/0 | 14 | 13/×5 | 11–11 |
| 20 | Cả tiệm thức dậy | Khó | 7×8 | Heo hồng + Cún đốm | 6/0/0 | 15 | 14/×7 | 12–12 |

## 3 · Quà sinh nhật

| Màn | Tên | Độ khó | Lưới | Món theo lớp | Vân / Cặp / Xẹp | Lượt | Lượt tối đa / Chuỗi tối thiểu | Lượt thử |
|---|---|---|---|---|---|---|---|---|
| 21 | Cặp bóng chung hơi | Dễ | 6×7 | Trống tiệc | 0/1/0 | 14 | 8/×5 | 4–4 |
| 22 | Hàm răng tí tách | Dễ | 6×7 | Hàm răng cót | 0/1/0 | 14 | 9/×6 | 4–4 |
| 23 | Kèn gọi trống | Vừa | 7×8 | Kèn tiệc + Trống tiệc | 0/1/0 | 15 | 11/×6 | 7–7 |
| 24 | Chú hề bật nắp | Khó | 7×8 | Chú hề lò xo + Chuông tay | 2/1/0 | 14 | 12/×7 | 9–9 |
| 25 | Chũm chọe vang | Dễ | 6×7 | Chũm chọe + Búa chíp | 0/1/0 | 18 | 13/×6 | 6–7 |
| 26 | Chuyền qua ruy băng | Dễ | 6×7 | Chuông tay + Chú hề lò xo | 2/1/0 | 17 | 12/×7 | 6–7 |
| 27 | Búa chíp đôi | Dễ | 6×7 | Búa chíp + Kèn tiệc | 0/1/0 | 16 | 12/×6 | 7–7 |
| 28 | Đôi chuông xa | Vừa | 7×8 | Chuông tay + Hàm răng cót | 2/1/0 | 15 | 13/×7 | 10–10 |
| 29 | Quà trong góc | Khó | 7×8 | Chú hề lò xo + Chũm chọe | 4/1/0 | 16 | 14/×6 | 10–12 |
| 30 | Tiệc pháo giấy | Khó | 7×8 | Kèn tiệc + Trống tiệc | 4/1/0 | 16 | 14/×8 | 12–12 |

## 4 · Kho bí mật

| Màn | Tên | Độ khó | Lưới | Món theo lớp | Vân / Cặp / Xẹp | Lượt | Lượt tối đa / Chuỗi tối thiểu | Lượt thử |
|---|---|---|---|---|---|---|---|---|
| 31 | Vách xẹp | Dễ | 6×7 | Xe cứu hỏa | 0/0/6 | 13 | 8/×6 | 4–4 |
| 32 | Đường ray | Dễ | 6×7 | Tàu hỏa | 0/0/5 | 13 | 8/×6 | 4–4 |
| 33 | Đèn ưu tiên | Vừa | 7×8 | Xe cảnh sát + Ô tô cót | 0/0/6 | 16 | 13/×7 | 8–9 |
| 34 | Bến tàu kín | Khó | 7×8 | Tàu thủy + Máy bay | 3/0/6 | 14 | 13/×6 | 11–12 |
| 35 | Thông đường | Dễ | 6×7 | Trực thăng + Xe cứu hỏa | 0/1/4 | 18 | 13/×7 | 7–7 |
| 36 | Cửa hẹp | Dễ | 6×7 | Ô tô cót + Tàu hỏa | 0/0/7 | 15 | 12/×6 | 6–7 |
| 37 | Cất cánh | Dễ | 6×7 | Máy bay + Trực thăng | 0/0/6 | 16 | 13/×7 | 7–7 |
| 38 | Kho chia đôi | Vừa | 7×8 | Tàu thủy + Xe cảnh sát | 3/1/7 | 15 | 13/×6 | 10–11 |
| 39 | Hai ngõ cụt | Khó | 7×8 | Tàu hỏa + Trực thăng | 4/0/10 | 17 | 15/×7 | 12–13 |
| 40 | Mở cửa kho | Khó | 7×8 | Xe cứu hỏa + Ô tô cót | 3/1/6 | 17 | 15/×8 | 12–12 |

## 5 · Giấc mơ tuổi thơ

| Màn | Tên | Độ khó | Lưới | Món theo lớp | Vân / Cặp / Xẹp | Lượt | Lượt tối đa / Chuỗi tối thiểu | Lượt thử |
|---|---|---|---|---|---|---|---|---|
| 41 | Dưới lớp đầu | Dễ | 6×7 | Điện thoại → Máy ảnh | 0/0/0 → 0/0/0 | 18 | 11/×6 | 6–6 |
| 42 | Rô-bốt bước đi | Dễ | 6×7 | Rô-bốt | 3/0/3 | 16 | 9/×7 | 5–6 |
| 43 | Song ca | Vừa | 7×8 | Mi-crô + Đàn phím | 0/1/5 | 17 | 12/×8 | 7–7 |
| 44 | Đĩa quay | Khó | 7×8 | Máy nghe đĩa → Con quay đèn | 2/0/3 → 0/1/0 | 17 | 14/×7 | 9–10 |
| 45 | Dàn nhạc | Dễ | 6×7 | Đàn phím + Mi-crô | 0/1/0 | 18 | 14/×7 | 10–10 |
| 46 | Hai tầng âm thanh | Dễ | 6×7 | Máy ảnh → Điện thoại | 0/0/2 → 2/0/0 | 18 | 13/×8 | 7–8 |
| 47 | Đèn đêm | Vừa | 7×8 | Con quay đèn + Rô-bốt | 3/1/6 | 17 | 14/×7 | 10–11 |
| 48 | Đổi mặt đĩa | Khó | 7×8 | Máy nghe đĩa → Đàn phím | 2/0/3 → 0/1/4 | 16 | 15/×7 | 9–12 |
| 49 | Trước bình minh | Khó | 7×8 | Rô-bốt + Mi-crô | 4/0/8 | 18 | 16/×7 | 12–13 |
| 50 | Thức giấc | Khó | 7×8 | Điện thoại + Máy ảnh → Con quay đèn + Máy nghe đĩa | 2/1/4 → 2/1/4 | 24 | 20/×9 | 14–16 |
