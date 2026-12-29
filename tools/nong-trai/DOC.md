# Nông trại Tiểu Khô Lâu: thiết kế đã được người dùng duyệt (29/12/2026)

Kiểu vẽ ban đầu: pixel 16×16, nhìn từ trên xuống, nay là kiểu mịn (xem cuối tài liệu), tự vẽ bằng code (`co.js` bộ cọ, `vat.js` các vật, `canh.js` cảnh mẫu đã duyệt). Không chép hình game khác.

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

# Đợt làng lớn (29/12/2026, theo yêu cầu của người dùng)
- Bản đồ ngoài trời 192×96 ô, lưới chung 192×186: hàng 96 trở xuống là các phòng trong nhà (`nt-phong.js`) và ba đảo (`nt-dao.js`). `nt-dat.js` có bảng `NHA` (19 nhà dân, mỗi nhà 2 người), `TIEM` (8 tiệm), `CHO` (chỗ có tên trên bản đồ), `CHUONG` (chỗ xây chuồng).
- Bản lưu `v: 2`. `doiMap()` đổi bản cũ (rộng 128 ô) sang bản mới. Mã món vẫn là vị trí trong bảng: chỉ thêm vào CUỐI.
- Tệp mới: `nt-ve-nguoi.js` (chân dung, người đi bộ, 4 bộ đồ theo mùa), `nt-ca.js` (204 cá, 59 đồ lượm), `nt-nha.js` (nhà làng, tiệm, đồ ngoài phố), `nt-doi.js` (chuyện đời theo năm, lời theo mùa, sinh nhật, 8 lễ hội, giờ giấc), `nt-hoi.js` (sân hội, 4 trò chơi, pháo hoa, lịch), `nt-bando.js` (bản đồ nhỏ và to), `nt-net.js` (nền đất và luồng vẽ riêng).
- Độ nét: xem mục "Kiểu vẽ mịn" ở dưới.
- Bóng đổ theo giờ (`bongDo`), cây đung đưa (`veDua`), nắng sớm và viền tối (`nangVien`).
- Điều khiển: chuột phải để thu hoạch, rung cây, nhặt đồ, vào cửa, nói chuyện. Chuột trái để đi và dùng đồ đang cầm. Chạm thì làm được cả hai. E túi, M bản đồ, N nhiệm vụ, L lịch, T thư, F dùng, Shift chạy.
- Mua bán phải tới đúng tiệm: hạt (`hat`), lò rèn (`ren`), trang trí (`tri`), hoa và quà (`hoa`), cây giống (`cay`), con giống (`thu`), thư viện (`sach`), cá (`ca`).

# Kiểu vẽ mịn (29/12/2026, người dùng chọn mẫu A, cây to hơn, có nút phóng to thu nhỏ)
- Hình vẽ bằng toạ độ gốc (16 đơn vị một ô) nhưng có hệ số `Z` của `nt-co.js`: `CO.datZ(8)` thì mỗi đơn vị có 8 điểm. Trang chính vẽ nháp ở Z = 1 (biểu tượng, chân dung Z = 2), luồng riêng vẽ ở Z = 8 rồi làm mượt mép còn K = 4 điểm mỗi đơn vị (máy ít bộ nhớ K = 3) và thay vào.
- `nt-hinh.js`: mỗi hình có một công thức `H[tên](...số)`. Trong game gọi `hinh(khoá, tên, ...số)`. Thêm hình mới thì thêm công thức ở đây, đừng vẽ thẳng trong `nong-trai.js`.
- `nt-net.js`: `mangMin` vẽ nền theo mảng 256×256 đơn vị; cũng là tệp chạy trong Worker (danh sách tệp Worker cần nạp là `TEPVE` trong `nong-trai.js`). Trên web thật, hình vẽ xong cất ở IndexedDB `nt-hinh-<bản>` nên lần sau mở là có ngay.
- Bộ cọ: `mem` pha giữa hai nấc màu, `gach`, `go`, `thanCay`, `bong`, `laN`, `phongTo` (vẽ to hơn mà lá vẫn mịn), `doiMau` (đổi dải màu, dùng cho con vật cùng dáng khác màu).
- Cây dại ngoài làng: `nt-dat.js` gán `l` (mã cây to) theo toạ độ, không đụng thứ tự số ngẫu nhiên nên bản lưu cũ không lệch.
- Tầm nhìn: `MUCZ`, `mucZ`, lưu ở `ntzoom`. Máy chậm thì `doMay` tự hạ độ nét.
- `nt-loi.js`: 558 câu thoại (riêng từng người, theo giờ, theo mức thân, khen, chuyện hàng xóm, lễ hội) và câu hỏi có 3 cách trả lời.

# Chơi chung (29/12/2026)
- Máy chủ: `choi-chung.js` (dùng chung cho `server.js` và `worker/index.js`): phòng tới 4 người, mã 5 ký tự, chỉ chuyển tin. Rớt mạng giữ ghế 60 giây. Đường truyền phía trang: `public/chung-mang.js`. Link mời `/?choi=nt-<mã>` do `ban-sung-mo.js` xử lý.
- `public/nt-chung.js`: nông trại của chủ phòng là thế giới chung. Mỗi 0,3 giây so với bản nhớ rồi gửi chỗ đã đổi: ô ruộng, đồ đặt gửi giá trị mới; tiền, kinh nghiệm, túi đồ gửi phần cộng thêm nên hai người cùng kiếm không mất. Khoá mới trong `S` muốn dùng chung thì thêm vào `KHOAO`, `DEM`, `CO` hoặc `LE`; của riêng thì thêm vào `RIENG`.
- Khách: nông trại của khách giữ nguyên (`S0`), từ học và độ thân của khách nằm trong `S.khach[mã]` của chủ phòng. Đủ mọi người ngủ mới sang ngày.
- Bài thử: `tools/tests/nong-trai-chung-browser-test.cjs`.
