# Đêm Săn Quỷ (game bắn súng góc nhìn thứ nhất)

Mở bằng nút có `data-game="bansung"` (trang chủ, trang Thi đấu). `public/ban-sung-mo.js` chỉ tải các tệp còn lại khi bấm.

- `ban-sung-3d.js`: phần của three.js (MIT) đã gói. Đóng gói lại: `npm i three esbuild` rồi `npx esbuild tools/ban-sung/3d.mjs --bundle --minify --format=iife --global-name=T3 --target=es2020 --legal-comments=inline --outfile=public/ban-sung-3d.js`.
- `ban-sung-hinh.js`: sân đền, trời, cây, hoa văn, hạt lửa khói, vết trên sàn, tia sáng. Không tải ảnh nào.
- `ban-sung-mau.js`: 8 khẩu súng có tay cầm, 5 loại quái, trùm.
- `ban-sung-am.js`: tiếng súng, tiếng quái, nhạc, tạo bằng Web Audio.
- `ban-sung.js`: luật chơi, phần học, điều khiển, bảng chọn. Chỉ số súng ở `SUNG`, quái ở `QUAI`, nâng cấp ở `NC`.

Phần học: hàng từ lấy từ sổ lỗi, từ tới hạn ôn, từ học gần đây, thiếu thì thêm từ sắp học. Bắn đúng/sai và câu nạp đạn ghi bằng `__th.sk` (`on` nếu tới hạn, còn lại `luyen`), ấn của trùm ghi `boss` nên từ ra khỏi sổ lỗi.

Thử không cần chuột: đặt `window.__bsdung = 1` (tắt vòng lặp) và `window.__bsmuc = 0|1|2` trước khi mở, rồi dùng `BanSung._thu.buoc(1/60)` và `._thu.ve()`. Bài thử: `tools/tests/ban-sung-browser-test.cjs`.

Máy yếu: tự giảm độ nét, rồi bỏ lớp sáng loe nếu vẫn chậm.
