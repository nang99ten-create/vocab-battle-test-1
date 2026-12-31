# Sống ở Nhật (dạo phố 3D học tiếng Nhật)

Mở bằng `window.moGame('songnhat')`. Khóa lưu: `vbnhat`.

- `song-nhat.js`: vòng chơi, hội thoại, nhiệm vụ, cửa tiệm, sổ tay, ngày và mùa, lưu. `song-nhat.css`: mọi màn, gốc là `#sn`.
- `nhat-loi.js`, `nhat-truyen.js`: dữ liệu lời thoại, 21 nhân vật đầu tiên, món đồ, 14 nhiệm vụ đầu, 20 sự kiện. Chữ Hán viết `{漢字|かな}`, tên người chơi `%t` (フン) và `%v` (Hùng). Chỉ còn một nhân vật chính là Hùng, bản lưu cũ tự đổi sang Hùng. Các bước: `n` nói, `h` chọn câu trả lời (câu đầu là câu đúng), `q` câu hỏi hiểu, `t` thẻ từ, `v` lời dẫn, `lam` việc xảy ra.
- `nhat-loi2.js` (do máy sinh) và `nhat-doi.js`: đời thường. Chuyện chọn theo chủ đề, câu chào theo giờ và mùa, bắt chuyện với người qua đường, nghe lỏm hai người nói chuyện, 16 việc nhờ nhiều bước. Thêm bước `r`: trả lời tự do, câu nào cũng được, mỗi câu dẫn tới một lời đáp khác. Muốn sửa thì sửa các tệp chữ trong `tools/nhat-loi/`, cách viết ghi ở đầu `tools/nhat-loi/sinh.cjs`.
- Lời thoại không giới hạn cấp độ, thẻ từ ngoài phố và câu đố thì luôn đúng cấp người chơi chọn.
- `nhat-viec.js`: việc làm thêm và trò nhỏ (quầy tính tiền, ramen, lớp học, vé tàu, phân loại rác, thể dục, trống).
- `nhat-ct.js`: hàng hóa có nhãn, biển hiệu, cờ, lòng tiệm có chiều sâu, đồ trên phố và trong phòng. `nhat-pho.js` khu phố, `nhat-phong.js` 6 căn phòng, `nhat-nguoi.js` nhân vật và thú, `nhat-am.js` nhạc và giọng đọc.
- `nhat-tra.js`: chạm từ nào trong câu cũng ra cách đọc và nghĩa; ô tìm từ trong Sổ tay. `nhat-tu.js` là từ điển của nó, do máy sinh.

- `nhat-nam.js` (do máy sinh từ `tools/nhat-nam/*.txt`): 55 nhiệm vụ từ tháng 5 tới tháng 3 nối sau 14 nhiệm vụ đầu, giấy tờ, tin nhắn của Linh, chuyện trong ngày, ca làm. Một tháng trong truyện là 7 ngày chơi. Cách viết ghi ở đầu `tools/nhat-nam/sinh.cjs`, chỗ đọc sai thêm vào `sua.txt`.
- `nhat-them.js`: người, đồ, cửa, nghĩa biển hiệu của phần mở rộng. `nhat-pho2.js` khu Shinmachi, `nhat-phong2.js` 15 phòng mới.
- `nhat-nha.js`: 6 kiểu nhà dân, hàng rào, 8 loài cây đổi màu theo mùa. `nhat-pho3.js`: khu Kawaminami bên kia sông (13 mảng, chỉ dựng khi lại gần), `noi(x, z)` cho biết đang ở khu nào.
- `nhat-phong3.js`: 73 phòng của các cửa hàng còn lại. Thêm phòng: thêm một dòng trong `R` (mã cửa, chữ trên nút, cỡ phòng, người trông tiệm, hàm `ve`), rồi viết lời trong `tools/nhat-nam/trong1.txt` hoặc `trong2.txt` (`@mã` là lời, `@mã:xem Tên` là thứ để xem). `NGOAI`: người đứng ở sân, bến, chùa.
- Người đi đường: `tools/nhat-loi/duong.txt`, `qua.txt`, `nghe.txt`; điều kiện sau `@kiểu` có thể là buổi, trời, mùa hoặc khu (bien ho chua san truong doc phoco trungtam danchi).
- `nhat-vl.js`: va chạm người, xe, đồ vật. `nhat-quet.js`: giữ nút Quét hoặc phím Q để giơ điện thoại đọc biển. `nhat-giay.js`: giấy tờ và hóa đơn, chạm từng dòng ra nghĩa. `nhat-dan.js`: Linh nhắn tin, mũi tên trên đường, bảng Đi đâu (phím G). `nhat-lam.js`: xe buýt, ATM, giặt đồ, karaoke, suối nóng, ca ở công ty.
- Tệp mới phải có trong `ban-sung-mo.js` và `tools/build_cf.js`.

Sửa hay thêm câu tiếng Nhật thì chạy lại, theo thứ tự:

1. `npm i --no-save kuromoji`. Sửa trong `tools/nhat-loi/` thì chạy `node tools/nhat-loi/sinh.cjs` trước (thêm chữ `soat` để in cách đọc ra soát, chỗ đọc sai thêm vào `sua.cjs`). Sửa trong `tools/nhat-nam/` thì chạy `node tools/nhat-nam/sinh.cjs`. Rồi `node tools/nhat-tu/sinh.cjs` (nghĩa mới thêm vào `tools/nhat-tu/nam.txt`). Từ nào in ra ở dòng "thiếu nghĩa" thì thêm vào `tools/nhat-tu/them.cjs`.
2. `node tools/kiem-loi-nhat.cjs`: kiểm dữ liệu và kiểm mọi chữ đều tra được.
3. `tools/tests/song-nhat-browser-test.cjs`: chơi hết game bằng kịch bản. Cờ cho bài thử: `__sndung` (không tự chạy vòng hình), `__snmuc` (ép mức đồ họa), `__bskhongam` (tắt tiếng), biến `NOI=1` in từng bước.
