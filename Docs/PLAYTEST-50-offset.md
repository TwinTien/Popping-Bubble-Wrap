# Bóc Bóc! · Kiểm tra 50 màn · đối chứng

Chỉ trong mô phỏng, dời bóng màu ngoài cặp tim ra ngoài món đồ nếu có ô trống thẳng hướng nổ cách vị trí gốc tối đa hai bước. Không đổi bản chơi.
34/98 bóng màu nằm trên đồ chơi. 34/87 vùng đồ chơi có ít nhất một bóng màu ban đầu.

Mỗi ô là % qua màn / % đạt 3 sao trên 100 ván, tính cả ván thua. Các bot theo tay hướng dẫn trước khi tự chọn. Mỗi lượt đều giữ đủ lâu. Cùng hạt giống cho bàn chơi, tách ngẫu nhiên khi chọn ô. Không mô phỏng bấm trượt, nghe nhầm hoặc học thuộc khi chơi lại.

1. Ngẫu nhiên chọn đều trong các ô còn nguyên.
2. Max chọn × lớn nhất, hết bóng màu thì bóp ngẫu nhiên.
3. Viền chọn ô viền vàng trước rồi mới chọn × lớn nhất.
4. Dồn ưu tiên chuỗi đủ mốc, viền vàng, tiếng gần ở lượt trước rồi thử bơm cạnh bóng mạnh. Đây chỉ là một chiến thuật.
5. Biết vị trí chỉ bóp ô thuộc đồ chơi và ưu tiên × trên các ô đó. Dùng để đối chiếu, không phải lời giải tối ưu.

## Điểm cần xem lại (bỏ qua ba bài học)

• Ngẫu nhiên thắng ít nhất 10% — không có
• Max thắng ít nhất 50% — không có
• Cả Viền và Dồn đều thắng dưới 25% — không có

| Màn | Ngẫu nhiên | Max | Viền | Dồn | Biết vị trí |
|---|---|---|---|---|---|
| 1 · Bóp và tìm đồ chơi | 3/0 | 3/0 | 100/100 | 100/100 | 100/100 |
| 2 · Dồn hơi và giải phóng | 100/100 | 100/100 | 100/100 | 100/100 | 100/100 |
| 3 · Tạo bóng màu và dồn hơi | 2/1 | 2/1 | 100/100 | 100/100 | 100/100 |
| 4 · Lật đật nghiêng | 1/0 | 10/0 | 100/5 | 100/99 | 100/2 |
| 5 · Hai góc bàn | 1/0 | 5/0 | 100/3 | 100/94 | 100/14 |
| 6 · Tiếng còi xa | 0/0 | 0/0 | 100/5 | 95/47 | 100/7 |
| 7 · Ếch nhảy chéo | 0/0 | 0/0 | 100/18 | 90/32 | 100/24 |
| 8 · Chuông lệch nhịp | 0/0 | 0/0 | 100/2 | 97/62 | 100/2 |
| 9 · Thở một hơi dài | 1/0 | 1/0 | 100/0 | 100/76 | 100/22 |
| 10 · Hộp ký ức | 0/0 | 0/0 | 100/1 | 100/100 | 100/13 |
| 11 · Lớp nhựa dày | 5/0 | 2/0 | 100/0 | 100/61 | 100/0 |
| 12 · Má heo căng | 2/0 | 5/0 | 100/0 | 100/80 | 100/0 |
| 13 · Đôi tai dựng | 0/0 | 0/0 | 100/0 | 97/61 | 100/1 |
| 14 · Lưng khủng long | 0/0 | 0/0 | 88/7 | 66/28 | 100/6 |
| 15 · Bật tung kệ thấp | 1/0 | 1/0 | 100/1 | 100/71 | 100/2 |
| 16 · Giữ rồi nhả | 0/0 | 1/0 | 100/0 | 100/71 | 100/0 |
| 17 · Cún đốm trốn | 0/0 | 5/0 | 100/6 | 100/53 | 100/9 |
| 18 · Thỏ và cá heo | 0/0 | 0/0 | 98/0 | 84/15 | 100/2 |
| 19 · Kệ cao nhất | 0/0 | 0/0 | 91/2 | 55/29 | 47/0 |
| 20 · Cả tiệm thức dậy | 0/0 | 0/0 | 100/0 | 78/46 | 64/10 |
| 21 · Cặp bóng chung hơi | 2/0 | 14/0 | 100/0 | 100/100 | 100/0 |
| 22 · Hàm răng tí tách | 3/0 | 7/0 | 100/0 | 100/17 | 100/7 |
| 23 · Kèn gọi trống | 0/0 | 2/1 | 100/100 | 100/100 | 100/100 |
| 24 · Chú hề bật nắp | 0/0 | 0/0 | 100/3 | 100/55 | 100/2 |
| 25 · Chũm chọe vang | 4/0 | 7/3 | 100/100 | 100/100 | 100/100 |
| 26 · Chuyền qua ruy băng | 1/0 | 4/0 | 100/0 | 100/28 | 100/0 |
| 27 · Búa chíp đôi | 0/0 | 0/0 | 100/5 | 100/24 | 100/5 |
| 28 · Đôi chuông xa | 0/0 | 0/0 | 100/0 | 100/69 | 100/0 |
| 29 · Quà trong góc | 0/0 | 0/0 | 100/100 | 100/100 | 100/100 |
| 30 · Tiệc pháo giấy | 0/0 | 0/0 | 100/0 | 100/18 | 100/0 |
| 31 · Vách xẹp | 4/0 | 16/0 | 100/0 | 100/14 | 100/3 |
| 32 · Đường ray | 0/0 | 10/0 | 100/0 | 100/14 | 100/0 |
| 33 · Đèn ưu tiên | 0/0 | 0/0 | 100/0 | 74/9 | 100/0 |
| 34 · Bến tàu kín | 0/0 | 0/0 | 45/0 | 30/6 | 39/2 |
| 35 · Thông đường | 9/1 | 20/0 | 100/0 | 100/71 | 100/0 |
| 36 · Cửa hẹp | 1/0 | 3/0 | 100/0 | 98/0 | 100/0 |
| 37 · Cất cánh | 0/0 | 10/0 | 100/0 | 100/0 | 100/0 |
| 38 · Kho chia đôi | 1/0 | 0/0 | 100/100 | 100/100 | 100/100 |
| 39 · Hai ngõ cụt | 0/0 | 0/0 | 100/0 | 91/2 | 100/0 |
| 40 · Mở cửa kho | 2/1 | 0/0 | 100/0 | 100/19 | 100/0 |
| 41 · Dưới lớp đầu | 0/0 | 1/0 | 100/0 | 100/17 | 100/0 |
| 42 · Rô-bốt bước đi | 3/0 | 4/0 | 100/0 | 100/3 | 100/0 |
| 43 · Song ca | 1/0 | 4/0 | 100/0 | 100/0 | 100/0 |
| 44 · Đĩa quay | 0/0 | 0/0 | 100/1 | 90/30 | 100/1 |
| 45 · Dàn nhạc | 4/0 | 4/0 | 100/0 | 100/100 | 100/1 |
| 46 · Hai tầng âm thanh | 0/0 | 0/0 | 100/0 | 100/8 | 100/0 |
| 47 · Đèn đêm | 0/0 | 0/0 | 100/0 | 100/79 | 100/0 |
| 48 · Đổi mặt đĩa | 0/0 | 0/0 | 100/0 | 93/4 | 100/0 |
| 49 · Trước bình minh | 0/0 | 0/0 | 100/0 | 99/36 | 100/3 |
| 50 · Thức giấc | 0/0 | 0/0 | 100/0 | 100/19 | 100/0 |
| Trung bình màn 4–50 | 1.0/0.0 | 2.9/0.1 | 98.3/9.8 | 94.4/46.1 | 96.8/11.4 |
