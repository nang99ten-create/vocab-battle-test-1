# Sống ở Nhật (dạo phố 3D học tiếng Nhật)

Mở bằng `window.moGame('songnhat')`. Khóa lưu: `vbnhat`.

- `song-nhat.js`: vòng chơi, hội thoại, nhiệm vụ, cửa tiệm, sổ tay, ngày và mùa, lưu. `song-nhat.css`: mọi màn, gốc là `#sn`.
- `nhat-loi.js`, `nhat-truyen.js`: dữ liệu lời thoại, 21 nhân vật, món đồ, 14 nhiệm vụ, 20 sự kiện. Chữ Hán viết `{漢字|かな}`, tên người chơi `%t` (ミン, ラン) và `%v` (Minh, Lan). Các bước: `n` nói, `h` chọn câu trả lời (câu đầu là câu đúng), `q` câu hỏi hiểu, `t` thẻ từ, `v` lời dẫn, `lam` việc xảy ra.
- `nhat-viec.js`: việc làm thêm và trò nhỏ (quầy tính tiền, ramen, lớp học, vé tàu, phân loại rác, thể dục, trống).
- `nhat-pho.js` khu phố, `nhat-phong.js` 6 căn phòng, `nhat-nguoi.js` nhân vật và thú, `nhat-am.js` nhạc và giọng đọc.
- `nhat-tra.js`: chạm từ nào trong câu cũng ra cách đọc và nghĩa; ô tìm từ trong Sổ tay. `nhat-tu.js` là từ điển của nó, do máy sinh.

Sửa hay thêm câu tiếng Nhật thì chạy lại, theo thứ tự:

1. `npm i --no-save kuromoji` rồi `node tools/nhat-tu/sinh.cjs`. Từ nào in ra ở dòng "thiếu nghĩa" thì thêm vào `tools/nhat-tu/them.cjs`.
2. `node tools/kiem-loi-nhat.cjs`: kiểm dữ liệu và kiểm mọi chữ đều tra được.
3. `tools/tests/song-nhat-browser-test.cjs`: chơi hết game bằng kịch bản. Cờ cho bài thử: `__sndung` (không tự chạy vòng hình), `__snmuc` (ép mức đồ họa), `__bskhongam` (tắt tiếng), biến `NOI=1` in từng bước.
