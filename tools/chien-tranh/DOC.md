# Chiến Trường (chiến tranh hiện đại 3D)
Mở bằng `moChienTranh()` (nút `data-game="chientranh"`). Chỉ tải khi bấm vào. Mọi thứ dựng bằng code, không có mô hình hay tiếng tải từ ngoài.

| Tệp trong `public/` | Việc |
|---|---|
| chien-tranh.js, ct.css | bảng đầu, chọn vai, điều khiển, máy quay, khung ngắm, vòng lặp, thắng thua |
| ct-noi.js | câu bộ đàm 3 thứ tiếng, nghe và chấm. Thêm câu ở `LENH`, `BAO`; viết `chữ[cách đọc]`, mỗi từ cách nhau một dấu cách |
| ct-quan.js, ct-trum.js | trí khôn lính, xe, máy bay, chỉ huy phe; 5 trùm |
| ct-dong.js | đám đông: vài trăm lính mỗi bên (`u.dong`, nằm trong `G.dong.ds`, không nằm trong `G.quan`), vẽ bằng hoạt ảnh nướng sẵn, làn tiến quân, chỗ nấp, leo nhà |
| ct-tran.js | `CT.taoPha` nhà ghép mảng vỡ được (`W.pha`), `CT.nhaPha` nhà có cầu thang, `CT.chienDia` hào, lô cốt, răng rồng quanh mỗi điểm |
| ct-tap.js | phòng tập: tiêm kích, trực thăng, drone, pháo |
| ct-dan.js | đường đạn, tên lửa, nổ, sát thương, pháo kích |
| ct-linh.js, ct-xe.js, ct-bay.js | súng (`SUNG`), xe và pháo (`XE`), máy bay và UAV (`BAY`). Thông số nằm ngay trong bảng |
| ct-tac.js, ct-sung.js | nặn hình mềm (`CT.tac`) và khối cứng vát cạnh (`CT.Gom`); 14 khẩu súng chi tiết `CT.DUNG`, tay người chơi |
| ct-chi.js | đồ gắn lên xe và máy bay (`CT.MON`, `CT.DAP`, `CT.DAPB`), buồng lái xe tải, kính trực thăng, phi công, số hiệu |
| ct-map.js, ct-hp.js, ct-nha.js, ct-them.js, ct-dat.js | hai bản đồ, công trình Hải Phòng, nhà cửa, địa hình, cây cỏ, trời |
| ct-goc.js, ct-anh.js, ct-hat.js, ct-am.js | dựng khối và sơn, xử lý ảnh, khói lửa, âm thanh |

- Cân bằng: lính chia tiểu đội 7 người (`G.dong.td[phe]`), `tt` là 'tien' hoặc 'giu'; gần địch thì nửa tổ nấp bắn che, nửa tổ nhảy tới chỗ nấp kế. Mỗi bên 2 tăng, 1 bọc thép, 1 phòng không, 2 pháo, mỗi lúc 1 máy bay (`khoiQuan`, `luotBay`). Pháo và phòng không tự dời theo mặt trận (`doiTranDia`). Tiếng có vị trí mà không có cờ `minh` là tiếng NPC: nhỏ lại và có hạn mức (`HM` trong ct-am.js).
- Luật: mỗi lúc chỉ tranh một điểm `G.kt`; `G.diem[k].tl` từ -1 (ta) tới 1 (địch). `G.che`: 'chiem', 'diet' (đánh tới hết quân, 300, 600 hoặc 1.000 mỗi bên), 'khong', 'tap'. Mất xe thì chờ `CT.hoiXe(id)` giây.
- Phím: E lên xuống xe, U thả UAV rồi về, Y "đánh vào đây", T bộ đàm, Tab bản đồ lớn. Máy bay: R đổi mục tiêu, F tự bám, 1 tới 5 vũ khí, C tắt máy rơi, Z lộn né, X mồi bẫy. Pháo: A D hướng, W S góc, giữ chuột trái lấy lực.
- Rời trận thì `boTran` dọn sạch; texture hay khung xương tạo riêng phải bỏ vào `CT.rac`.
- Đồ họa 3 mức `CT.muc` 0, 1, 2 tự chọn theo máy; nét tự hạ theo tốc độ khung (BSHinh.giuNet).
- Lưu ở khóa `vbct`. Thêm tệp mới thì khai ở `ban-sung-mo.js` và danh sách trong `tools/build_cf.js`.
- Thử: `tools/tests/chien-tranh-browser-test.cjs`. Xem mô hình: `tools/chien-tranh/thu/xem.cjs`. Cờ thử: `__ctdung` (tắt vòng lặp), `__ctmuc`, `__ctcham`, `__cttrum`; tay cầm thử `ChienTranh._thu`.

## Mặt đất ướt và soi bóng

- `ct-dat.js`: `uot` (0 tới 1, truyền vào `CT.taoDat`) là độ ẩm sau mưa. Đất và nước ghi độ ướt vào kênh a của khung hình: 1 là khô, càng nhỏ càng ướt.
- `ct-anh.js`: `pSoi` đọc kênh a đó rồi dò bóng ngay trên khung hình, không vẽ cảnh lần hai. Chỉ chạy ở `muc` 2, máy chậm (`hieu` từ 1) thì tắt.
- `A.dong`, `A.tuLuc`: nhòe phần xa khi bay nhanh, máy bay của mình giữ nét. Đi bộ và lái xe không nhòe.

## Bot khôn hơn (3/1/2027)

- `ct-dong.js`: chỗ nấp chỉ che được hướng có vật cản, bị bắn từ sườn thì phải đổi chỗ. Khói chặn tầm nhìn. Tổ biết tung khói, ném lựu đạn, vòng sườn (`B.vg`, `datVong`), rút khi mất nửa quân (`B.luiT`), rời chỗ bị pháo (`B.neT`), đi săn người chơi nếu bắn hoài từ một chỗ (`S.lo9`, `sanNguoi`). Đếm ở `S.dem9`.
- `ct-quan.js`: tổ quay về phía bị bắn rồi tìm chỗ nấp lại, chạy khỏi lựu đạn, xạ thủ súng máy bắn ghìm chỗ vừa thấy địch (`banChan`), xe tăng chờ bộ binh (`u.choBB`).
- Sửa xong thì đo lại: số chết hai bên phải gần nhau và mỗi bước dưới 1 ms.
