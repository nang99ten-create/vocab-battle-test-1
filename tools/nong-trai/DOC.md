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

# Đợt mở rộng lớn (29/12/2026, theo yêu cầu 20:47 của người dùng)
- Lưới chung nay cao 392 hàng. Vùng mới (`nt-vung.js`, số 3, 4, 5 nối sau ba đảo): `tl` Thung lũng (đi bộ từ đường nhỏ x = 33 lên phía bắc), `bk` Biển khơi (tự lái thuyền), `hd` Đảo hoang. Phòng mới: 5 tiệm (`bep`, `ao`, `kiem`, `pet`, `thuoc`), nhà kính `nk`, chuồng 4 tới 7, tầng mỏ `mo<n>` (một phòng dùng lại, `P9` trong `nt-mo.js`).
- Tệp mới: `nt-canh.js` (hình: đồ bày, cây nhiều ô, thú cưng, quái, vũ khí, khoáng sản, thuốc, món ăn, mũ áo), `nt-mon.js` (104 món), `nt-cau.js` (câu cá giữ dây, 16 cá vua, ao, thuyền, kho báu), `nt-song.js` (cấp kỹ năng, tác dụng món ăn, thời tiết, sâu và quạ, thú cưng, vợ chồng, em bé, 24 sự kiện, lò nung, tiệm mới, đồ cầm trên tay), `nt-mo.js` (mỏ 40 tầng, quái, 4 trùm), `nt-truyen.js` (10 chương truyện, cảnh thoại, kịch lễ hội, biển hiệu trên bản đồ, hướng dẫn). Các tệp này nhận `G` từ `nong-trai.js`.
- Cây nhiều ô: `CAY[id].r = [rộng, sâu]`. Ô gốc giữ `{u, c, t, h}`, các ô còn lại giữ `{u, g: ô gốc}`. Dùng `oG(i)`, `iG(i)` để về ô gốc. `lai` là số ngày ra lứa mới.
- Đất mới trong `DA.VUNG`: cờ `tl` (thung lũng), `qua` (vườn cây ăn quả, cây ra quả nhanh hơn), `kinh` (nhà kính, `trongKinh(i)`).
- Khoá mới trong bản lưu: `kn, an, mau, cup, vk, vkd, tp, mac, pet, petdi, con, vcv, ao, thuyen, vuan, troi, troim, tang, hatrum, ct, ...`. `troi`: 0 nắng, 1 mưa, 2 bão, 3 gió, 4 sương, 5 tuyết, 6 nắng gắt, 7 cầu vồng; `mua` vẫn là cờ có mưa hoặc tuyết.
- Mã món mới: `mn` món ăn, `qg` khoáng sản và quà quái, `th` thuốc và mồi, `vk` vũ khí, `bn` bù nhìn, `ln` lò nung, `cup` cuốc chim.
- Hỏi từ trong trò mới: `G.boDe(n)` lấy mục đang học hoặc đã học, `G.hoiNhanh(tên, L, xong)`.
- Bài thử: `tools/tests/nong-trai-moi-browser-test.cjs`.

# Bớt lặp từ (02/01/2027, người dùng thấy từ lặp lại nhiều)
- Thay cho thứ tự cũ ở mục "Từ và ngữ pháp": cứ 3 cây thì 1 cây mang mục sai, 2 cây mang mục chưa học. Từ chưa học xáo ngẫu nhiên mỗi lần mở, tránh từ vừa gặp ở săn đêm, đua xe (`vbbstu`).
- Thư: đúng lần 1 thì 2 ngày sau hỏi lại, đúng lần 2 thì 3 ngày sau, đủ 3 lần liền thì vào sổ từ. Mỗi sáng tối đa 12 câu (`HOITD`).
- Trò nhỏ (`G.boDe`): mục vừa hỏi nghỉ 60 lượt.

## Kiểu vẽ pixel thật và bản đồ bày tay (02/01/2027, THAY cho phần "vẽ mịn" ở trên)
Người dùng muốn đẹp như Stardew Valley (học cách vẽ, không chép hình), chê nhà, cây, đồ lặp lại và đồ rải lung tung chắn đường.
- Mọi hình và nền vẽ đúng 1 điểm ảnh một đơn vị, `co()` phóng số nguyên lần, không làm mượt. Không dùng bản K = 4 nữa; luồng riêng `nt-net.js` chỉ vẽ nền (K = 1, màu đi từng nấc).
- `nt-cayto.js`: cây to, 13 dáng tán ở `DANG`, mỗi loài chọn dáng ở `LOAI`. `nt-caydang.js`: dáng lá, thân, giàn của từng cây trồng. `nt-nhamoi.js`: 19 nhà và 13 tiệm, mỗi căn một hàm ghép riêng. `nt-canhmoi.js`: đồ bày mới (`k: 'cm', m: tên`). Đầu dân làng cỡ nhỏ: `lamPixel` trong `nt-ve-nguoi.js`.
- `nt-dat.js`: làng (x từ 74) bày lại từ đầu, đường uốn (`PHO`), thác, suối, hồ (`THAC`, `SUOI`, `HO`), vách đá loại đất 8. Nông trại (x dưới 64) giữ nguyên chỗ. Luật bày đồ ghi ngay trên hàm `lap()`, bộ kiểm thử `nong-trai-test.cjs` giữ luật đó: không ô nào chui vào rồi kẹt, không cây cùng loài đứng gần nhau, không đồ giữa đường, 32 nhà 32 dáng.
- Đồ soạn tay vướng chỗ thì tự dời sang ô gần nhất; `lap().HONG` liệt kê món không đặt được.
- Thứ tự nạp tệp: `ban-sung-mo.js` nạp theo nhóm, trong một nhóm không đảm bảo thứ tự, nên tệp nào cần tệp khác thì phải ở nhóm sau.

# Cây quê nhà và góc trò chơi (03/01/2027)
- 50 nông sản thêm ở cuối `nt-cay.js` (bảng `VIET`, có `ve: 'vn'`), nay đủ 411 loại. Vẽ ở `nt-cayviet.js`: mỗi kiểu một hàm `V[kiểu]`, khung cắt hình túi ở `O[kiểu]`. Thêm cây: một dòng trong `VIET` và một hàm vẽ.
- `nt-tro.js` (`NTTro(G)`, `G.TROG`): 14 trò, mở bằng nút tay cầm hoặc phím G. Khung vẽ 320×180, phóng 3 lần nên hình vẫn là pixel còn chữ thì nét. Thưởng đủ ở lượt đầu mỗi ngày, 3 trò của ngày gấp đôi, từ 2 sao tặng hạt `VIET`. Lưu ở `S.tr9`.
- Trò mới: thêm vào `T` với `tu` (bộ tự chơi). Bài thử `tools/tests/nong-trai-tro-browser-test.cjs` bắt buộc tự chơi được 3 sao và để yên thì 0 sao.
- Hai trò ôn từ (`cho`, `domdom`) lấy từ bằng `G.boDe` và ghi kết quả vào sổ từ như hòm thư.
