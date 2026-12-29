# Đêm Săn Quỷ (game bắn súng góc nhìn thứ nhất)

Mở bằng nút có `data-game="bansung"` (trang chủ, trang Thi đấu). `public/ban-sung-mo.js` chỉ tải các tệp còn lại khi bấm.

- `ban-sung-3d.js`: phần của three.js (MIT) đã gói. Đóng gói lại: `npm i three esbuild` rồi `npx esbuild tools/ban-sung/3d.mjs --bundle --minify --format=iife --global-name=T3 --target=es2020 --legal-comments=inline --outfile=public/ban-sung-3d.js`.
- `ban-sung-hinh.js`: sân đền, trời, cây, hoa văn, hạt lửa khói, vết trên sàn, tia sáng. Không tải ảnh nào.
- `ban-sung-mau.js`: 8 khẩu súng có tay cầm, ghép quái, trùm và đồ nhặt từ khối hình.
- `ban-sung-quai.js`: hình 9 loại quái, Quỷ Vương và 11 món đồ nhặt. Thêm loại mới thì thêm một hàm trong `dung` (quái) hoặc `mon` (đồ).
- `ban-sung-am.js`: tiếng súng, tiếng quái, nhạc, tạo bằng Web Audio.
- `ban-sung.js`: luật chơi, phần học, điều khiển, bảng chọn. Chỉ số súng ở `SUNG`, quái ở `QUAI`, nâng cấp ở `NC`, đồ nhặt ở `MON`.

Phần học: hàng từ lấy từ sổ lỗi, từ tới hạn ôn, từ học gần đây, thiếu thì thêm từ sắp học. Bắn đúng/sai và câu nạp đạn ghi bằng `__th.sk` (`on` nếu tới hạn, còn lại `luyen`), ấn của trùm ghi `boss` nên từ ra khỏi sổ lỗi.

Thử không cần chuột: đặt `window.__bsdung = 1` (tắt vòng lặp) và `window.__bsmuc = 0|1|2` trước khi mở, rồi dùng `BanSung._thu.buoc(1/60)` và `._thu.ve()`. Bài thử: `tools/tests/ban-sung-browser-test.cjs`.

Máy yếu: tự giảm độ nét, rồi bỏ lớp sáng loe nếu vẫn chậm.

# Đợt quái mạnh, máu, túi đồ (29/12/2026, theo yêu cầu của người dùng)
- Quái trâu hơn và đánh đau hơn: máu nhân theo đợt trong `sinh` (`hs`), sát thương nhân `hd()`. Đợt 1 nhẹ hơn để làm quen. Từ đợt 3 mỗi đợt có một con to (`toCon`).
- Chiêu mạnh đều phải gồng: `gong(e, tên, giây)` rồi `TUNG[tên](e)`. Lúc gồng hiện dấu chấm than và báo ở mép màn hình nếu ngoài tầm nhìn. Bắn đủ đau lúc gồng thì hỏng chiêu (`phaChieu`). `choGong` giới hạn số con gồng cùng lúc.
- `G.ch`: chưởng (`cau`, bắn nổ giữa đường được), sóng kiếm (`song`, nhảy hoặc lướt để né), vòng dậm (`vong`, nhảy để né). Trùm có thêm tia lửa quét (`buocTia`).
- Máu: `phunMau` (giọt văng, sương đỏ), `banMan` (giọt trên màn hình).
- Đồ rơi: `roiDo`, `datDo`, `nhat`. Túi `G.tui`, 5 ô nhanh `G.nhanh` (phím 4 tới 8), phím E mở `moTui`. Dùng Kính soi chữ thì câu đó không ghi là thuộc và sẽ hỏi lại.
- Đo độ khó: cho máy tự chơi 18 ván, chơi kém tới đợt 5 đến 11, chơi giỏi tới đợt 6 đến 11 hoặc sống quá 14 phút.

# Chơi chung (29/12/2026)
- `public/ban-sung-chung.js`, đường truyền `public/chung-mang.js`, máy chủ `choi-chung.js`. Phòng tới 4 người, link mời `/?choi=bs-<mã>`.
- Chủ phòng tính quái, câu hỏi, đợt. Trong `ban-sung.js`, `G.ban9` là các bạn trong ván (null khi chơi một mình), `G.khach` là máy khách, `ev(tên, ...)` gửi một việc cho cả phòng. Luật mới chỉ chủ phòng được chạy thì chặn bằng `G.khach`; phần ai cũng thấy thì tách ra hàm riêng rồi thêm một nhánh trong `viec` (ví dụ `khiDung`, `khiSai`, `khiXong`).
- Máu của mỗi người do máy người đó tính. Quái nhắm người gần nhất còn đứng. Máu quái nhân thêm 0,6 cho mỗi bạn.
- Gục thì đồng đội đứng cạnh khoảng 2,4 giây là cứu được; cả đội gục mới hết ván. Từ chỉ ghi vào sổ của người bắn.
- Bài thử: `tools/tests/ban-sung-chung-browser-test.cjs`.
