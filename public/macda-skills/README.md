# Nữ Triệu Hồi Bóng Tối – bộ chiêu thức (đánh thường · liên kích · kết liễu)

Mở `index.html` bằng trình duyệt (hoặc chạy `python3 -m http.server` trong thư mục này) để xem thử cả 3 chiêu.

## Cấu trúc
- `index.html` – trang xem thử: chọn chiêu, phát lại, chậm 0.5×/0.25×, thanh tua từng khung.
- `engine.js` – toàn bộ timeline + hiệu ứng (canvas 2D, không phụ thuộc thư viện).
  Mỗi chiêu là **hàm của thời gian** `skill.draw({c, t, enemy})`, nên tua / chậm / pause đều đúng.
  Hằng số đầu file: `GY` (mặt đất), `HOME` (vị trí nữ chính), `EX0` (vị trí địch), `CS` (tỉ lệ nhân vật).
- `assets/char/*.png` – 76 khung nhân vật (nền trong suốt, đã căn cùng một chân/pivot, 310×372). `assets/manifest.json` có `pivot` và `hand` (đầu bàn tay) cho từng khung.
- `assets/fx/*.png` – 76 sprite hiệu ứng/thú triệu hồi (nền trong suốt, phóng 2×, chừa viền 48px để không bị cắt aura). Tên: `n_` = đánh thường, `c_` = liên kích, `f_` = kết liễu.

## Chuỗi đòn
**Đánh thường (4.1s)** – bước tới 1 bước → mèo nhảy khỏi vai, lao xuyên địch → biến thành khói, hiện ra sau lưng địch và cào ngược lên → mèo về vai, búng tay, móng vuốt khổng lồ trồi lên hất địch. Lùi 1–2 bước về chỗ cũ.

**Liên kích (7.6s)** – 1 đất dưới chân địch hóa bóng tối · 2 hai sói cắn, hất địch lên không · 3 quạ khổng lồ quật địch bay ngược · 4 mèo nhảy lên hóa báo đen vồ xuống · 5 khép tay, thú tan thành gai bóng tối đâm xuyên. Nhân vật tiến/lùi 1–2 bước giữa các bước.

**Kết liễu (12.4s)** – màn hình tối chỉ còn mắt mèo → tháo bịt mắt, tóc bay ngược trong ma lực → đưa tay, chiến trường rung chuyển → bầy thú (sói, báo, quạ, rắn, quái thú) lao thành sóng bóng tối → rồng đen nuốt địch → lóe tím → im lặng, cô buộc lại bịt mắt.

## Đã xử lý trên ảnh gốc
- Xóa logo AI (ngôi sao 4 cánh) ở góc dưới phải mọi sheet.
- Xóa các con mèo nhỏ ngồi làm mốc căn khung ở các sheet hiệu ứng.
- Khung bị cắt thẳng (sát mép ô / mép khối trắng): làm mờ dần cạnh cắt cho tan vào khói. Khung rồng số 1 trắng trơn nên bỏ.
- Nền đen → alpha, tách viền đen quanh tóc, bỏ mảng đen kẹt trong lọn tóc.
- Ảnh nhân vật mặc đồ lệch (vai trần) trong bộ kết liễu không dùng, vì nhân vật không có dạng tiến hóa.

## Lưu ý khi ghép vào game
- Địch trong bản xem thử là hình mẫu vẽ bằng code (`drawEnemy`); thay bằng sprite địch thật. Hiệu ứng neo theo `EX0`/`GY` (chân địch).
- Nhân vật chỉ có các tư thế tĩnh nên "bước chân" là trượt + nhún + bụi chân (`stepX`, `footDust`). Nếu có khung đi bộ thật, thay vào `pickFrame`.
- Sát thương/HP trong `hits[]` chỉ là số mẫu.
