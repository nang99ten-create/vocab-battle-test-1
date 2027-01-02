# Chiến Trường (chiến tranh hiện đại 3D)
Mở bằng `moChienTranh()` (nút `data-game="chientranh"`). Chỉ tải khi bấm vào. Mọi thứ dựng bằng code, không có mô hình hay tiếng tải từ ngoài.

| Tệp trong `public/` | Việc |
|---|---|
| chien-tranh.js, ct.css | bảng đầu, chọn vai, điều khiển, máy quay, khung ngắm, vòng lặp, thắng thua |
| ct-noi.js | câu bộ đàm 3 thứ tiếng, nghe và chấm. Thêm câu ở `LENH`, `BAO`; viết `chữ[cách đọc]`, mỗi từ cách nhau một dấu cách |
| ct-quan.js, ct-trum.js | trí khôn lính, xe, máy bay, chỉ huy phe; 5 trùm |
| ct-dan.js | đường đạn, tên lửa, nổ, sát thương, pháo kích |
| ct-linh.js, ct-xe.js, ct-bay.js | súng (`SUNG`), xe và pháo (`XE`), máy bay và UAV (`BAY`). Thông số nằm ngay trong bảng |
| ct-tac.js, ct-sung.js | nặn hình mềm (`CT.tac`) và khối cứng vát cạnh (`CT.Gom`); 14 khẩu súng chi tiết `CT.DUNG`, tay người chơi |
| ct-chi.js | đồ gắn lên xe và máy bay (`CT.MON`, `CT.DAP`, `CT.DAPB`), buồng lái xe tải, kính trực thăng, phi công, số hiệu |
| ct-map.js, ct-hp.js, ct-nha.js, ct-them.js, ct-dat.js | hai bản đồ, công trình Hải Phòng, nhà cửa, địa hình, cây cỏ, trời |
| ct-goc.js, ct-anh.js, ct-hat.js, ct-am.js | dựng khối và sơn, xử lý ảnh, khói lửa, âm thanh |

- Đồ họa 3 mức `CT.muc` 0, 1, 2 tự chọn theo máy; nét tự hạ theo tốc độ khung (BSHinh.giuNet).
- Lưu ở khóa `vbct`. Thêm tệp mới thì khai ở `ban-sung-mo.js` và danh sách trong `tools/build_cf.js`.
- Thử: `tools/tests/chien-tranh-browser-test.cjs`. Xem mô hình: `tools/chien-tranh/thu/xem.cjs`. Cờ thử: `__ctdung` (tắt vòng lặp), `__ctmuc`, `__ctcham`, `__cttrum`; tay cầm thử `ChienTranh._thu`.
