# Nông trại Tiểu Khô Lâu: thiết kế đã được người dùng duyệt (29/12/2026)

Kiểu vẽ: pixel 16×16, nhìn từ trên xuống, tự vẽ bằng code (`co.js` bộ cọ, `vat.js` các vật, `canh.js` cảnh mẫu đã duyệt). Không chép hình game khác.

## Từ và ngữ pháp
- Mua hạt ở cửa hàng, trồng xuống thì mục học mới hiện ra. Mỗi mục chỉ gắn với MỘT cây trong cả game.
- Lấy từ mọi tiếng đang học, trộn ngẫu nhiên, đúng cấp của từng tiếng. Gồm từ, NGỮ PHÁP và bài luyện tập (nhiều kiểu câu hỏi).
- Thứ tự: (1) đang trong sổ lỗi, sai nhiều lên trước; (2) từng trong sổ lỗi rồi bỏ ra; (3) chưa học ở cấp đó, rồi cấp trên, ưu tiên khó, bỏ qua dễ. Hết mục thì cây để trống (không hỏi). Học nhiều tiếng thì mục sai của MỌI tiếng ra hết trước, rồi mới tới từ chưa học. Câu luyện tập (mã `c…`) chỉ lấy từ sổ lỗi.
- Hòm thư: mỗi NGÀY TRONG GAME (khoảng 12 phút) gom câu hỏi của mọi cây thành một lượt. Mỗi mục hỏi 1 lần/ngày, đúng 3 lần liên tiếp thì qua và vào sổ từ (lịch ôn của web lo tiếp), sai thì đếm lại từ 0.
- Trỏ/chạm vào cây: hiện từ/ngữ pháp, cách đọc, nghĩa, ví dụ, số lần đúng. Chỉ để nhớ lại, không tính điểm.
- Đúng thì cây lớn nhanh hơn, dễ đột biến hơn. Bỏ thư cây vẫn lớn.

## Nội dung
- 200 nông sản (5 giai đoạn), 30 loài vật, 50 cây khác (ăn quả, gỗ, nhựa, cảnh), 150 đồ trang trí.
- Cây không bao giờ chết, cả 4 mùa; đúng mùa thì nhanh và đắt hơn.
- Máy tưới tự động 3 cỡ. Bản đồ rộng, vườn mở rộng được. Nhà 8 nấc. Câu cá. Cấp trồng trọt. Cây đột biến.
- Khoảng 30 nhân vật nữ và vài nam, đều là người lớn (20 tuổi trở lên). Tặng nông sản, hẹn hò, kết hôn. Lời lẽ lịch sự.
- Nhiệm vụ, thành tựu. Chạy mượt trên điện thoại.

# Đã làm (29/12/2026)
- `public/nt-co.js` bộ cọ pixel; `nt-cay.js` 200 nông sản; `nt-vat.js` nhà, cây, hàng rào, nhân vật chính, đồ dùng; `nt-dat.js` bản đồ 128×96 ô và nền theo mùa; `nt-them.js` 30 loài vật, 24 loài cá, 50 cây to, 150 đồ trang trí, 8 nấc nhà; `nt-nguoi.js` 38 dân làng; `nong-trai.js` luật chơi, màn hình, lưu. Mở bằng nút `data-game="nongtrai"` (`ban-sung-mo.js`).
- Bản lưu `S` nằm ở `vbnt:<tài khoản>` trên máy và khóa `nt` trong bảng `hoc` trên máy chủ (sự kiện `nt:lay`, `nt:luu`, có số bản để máy cũ không chép đè máy mới).
- Thêm loại mới: thêm một dòng vào bảng (`BANG`, `VAT`, `CA`, `TO`, `KIEU`, `NG`). Mã món = vị trí trong bảng, nên chỉ được THÊM VÀO CUỐI, không chèn giữa, nếu không túi đồ của người chơi bị đổi món.
- Bài thử: `tools/tests/nong-trai-test.cjs`, `tools/tests/nong-trai-browser-test.cjs`.
- Chưa làm: vào trong nhà, nhạc riêng từng khu, lễ hội theo mùa.
