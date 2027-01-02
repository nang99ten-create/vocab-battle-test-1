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


## Người, tiệm và cây không trùng nhau (31/12)

- `nhat-qua.js` (`NhatQua`): 34 kiểu người đi đường (`KIEU`), 20 việc đứng làm (`VIEC`), đồ mang theo (`DO`). `ngay(r, mua, n)` và `viec(r, mua, n)` bốc theo hạt `hat('dan' + ngày)`, nên mỗi ngày trong game là một nhóm khác, chơi lại cùng ngày thì vẫn vậy. Thêm kiểu mới: viết một hàm vào `KIEU` hoặc `VIEC`.
- `nhat-nguoi.js`: thêm tóc (troc, caongan, vuot, nam, xoan, lech, chom, bui2, thang, song), mũ (beret, len, xo, phot, hoc, baoho, che, khan9), áo (phao, mangto, phanquang), `ngang` bề ngang, `gu` lưng còng, `bung`, `dauTo` cho trẻ em, `cap9` cặp học sinh. Dáng tay cầm đồ nằm ở `CAM9`, gọi qua `st.cam`. `m.xa(d)` đổi sang lưới thưa khi đứng xa.
- `song-nhat.js`: `dungQua()` dựng lại người mỗi sáng (gọi từ `batNgay`), `doiCho(q)` đưa người ở phố khuất về phố đang đứng, `datViec(q)` tìm chỗ cho người đứng làm việc, `q.hien` là có mặt ngoài phố (còn `m.g.visible` chỉ là có vẽ hay không).
- `nhat-quan.js` (`NhatQuan`): dáng nhà và kiểu biển của từng tiệm, bảng `DANG`. Tiệm mới không ghi vào bảng thì được chia lần lượt nên hai tiệm cạnh nhau không trùng. Hàng bày trong tiệm giữ nguyên, không đổi theo ngày.
- `nhat-nha.js`: kiểu nhà 6 tới 9 (đầu hồi cao, chữ L, hai khối lệch, mái đỏ dài), loài cây mới keyaki, tron, bongbong, long, hoa, cocchau, rudao. Cây dọc phố (y = .13) tự bốc loài khác hai gốc trước.
- Nhẹ máy: các khối gỗ, sơn, gốm, kim loại trong một ô gộp chung một lưới (`gop9` trong nhat-pho.js), món đồ nhỏ xa quá thì khỏi vẽ, người ngoài khung nhìn khỏi vẽ.

## Đi lại cho nhanh (1/1/2027)

- `nhat-dilai.js` (`NhatDiLai`): trạm thuê xe đạp (50 yên, dùng hết ngày, `S.thue` là ngày thuê, `S.thueGui` là đã gửi lại vì lên xe buýt hay tàu), xe buýt 220 yên 6 bến, tàu điện 180 yên 5 ga, cảnh ngồi trên xe, gợi ý trong bảng Đi đâu, dấu X, B, T trên bản đồ. Xe riêng (`S.xe`) vẫn là phần thưởng của nhiệm vụ n7.
- Chỗ đặt trạm xe và lối xuống ga: `TRAM`, `GATAU` trong `nhat-pho3.js`. Thêm chỗ mới thì thêm tên vào `TRAM` hoặc `TUYEN` trong `nhat-dilai.js`, nút bấm trong `L.CUA2` (nhat-them.js) và mã trong `nhat-lam.js`.
- Lời lúc thuê xe và đi tàu: `@thuexe`, `@densha` trong `tools/nhat-nam/lam.txt`, mỗi ngày chỉ hiện ở lượt đi đầu tiên.

## Hùng là kỹ sư điện (1/1/2027)
Hùng từng làm kỹ sư điện hai năm ở Hải Phòng. Sáng học tiếng Nhật, chiều làm ở công ty điện ひなた電設 (Hinata Densetsu, Shinmachi), tháng 2 thành nhân viên chính thức. Chưa có bằng 電気工事士 thì chỉ thiết kế, phụ đo, làm tủ điều khiển, ghi chép; thi lý thuyết tháng 10, thực hành tháng 12, đậu tháng 1.
- Có hai đường nhiệm vụ chạy song song: `L.NHIEM` (truyện phố Hinata) và `L.DIEN` (nghề điện, k1 tới k38). Trong save: `S.nv` và `S.dien`, `S.tuyen` là đường đang theo. Người chơi đổi bằng nút trên thẻ nhiệm vụ hoặc trong Sổ tay; nói chuyện đúng người thì tự chuyển. Save cũ không có `dien` thì bắt đầu từ k1.
- Viết thêm: `tools/nhat-nam/dien1.txt` tới `dien3.txt` (`@mã phần ngày Tên | thưởng | người nhắn tin | sau mã_phải_xong_trước`), chuyện trong ngày ở `ngay2.txt`, chuyện của người quen ở `chuyen2.txt`, giấy tờ ở `giay2.txt`. Đặt tên tệp có số thì `sinh.cjs` tự gom.
- `kieu dt|bd|chat|mail|hop|loa|giay|video|thuong` trong lời thoại đổi cách giao tiếp: điện thoại, bộ đàm, nhóm chat, email, họp, loa, giấy nhắn, gọi video, nói thường (`KIEUNOI` trong `song-nhat.js`).
- `nhat-dien.js` (`NhatDien`): năm trò `khoa` (trình tự cắt điện), `mach` (dò lỗi mạch), `do` (đo kiểm), `kyhieu` (ký hiệu và đồ điện), `tai` (tính tải). Mở sau nhiệm vụ ghi trong `MODIEN`.
- Người mới: Kuroki và Hoshino (trong công ty), Matsuo (quầy vật tư cạnh siêu thị điện máy), Ogawa (kho lạnh gần chợ cá), Mizuno (trạm điện ở bãi xe siêu thị).
- Nội dung an toàn điện theo quy định của Nhật (cắt điện, khóa và treo thẻ, xả điện tích, thử điện, nối đất ngắn mạch; cách điện tối thiểu 0,1 / 0,2 / 0,4 MΩ). Câu sai phải nói rõ vì sao nguy hiểm, không bao giờ để việc làm ẩu thành câu đúng.

## Cuộc sống: xe, nhà, tiệm, nghề (1/2027)

- `public/nhat-song.js` (`NhatSong`): đường nhiệm vụ thứ ba `S.song`, 23 chặng s1..s23. Hệ thống nào cũng khóa bằng `mo('sN')`, tới chặng mới mở và chỉ hiện đúng một thẻ mẹo. Trạng thái: `S.bung` no đói, `S.bang` bằng lái, `S.nghe` nghề chính, `S.ngh` điểm từng nghề, `S.nha` tro|thue|mua, `S.dodac`, `S.tiem` (cap 0..3), `S.hdon` hóa đơn (khác `S.hd` là biên lai), `S.vay`, `S.xang`. Giá tiền nằm đầu tệp.
- `public/nhat-sdung.js` (`NhatSDung`): dựng Hello Work, trung tâm bằng lái, bãi xe cũ, quầy chợ sáng, tiệm (4 dáng theo cấp), nhà cũ (cũ, đã mua, đã sửa) và các phòng trong. Biển chữ ở đây dùng bảng `BN` riêng, đừng thêm vào `NhatPho2.BN`.
- `public/nhat-bep.js` (`NhatBep`): trò thi lý thuyết, rửa bát, cắt thái, nhận món, canh chảo, bán bánh mì, pha cà phê. Câu hỏi ở `tools/nhat-nam/bo1.txt`.
- Lời: `song1.txt` (chặng), `lam2.txt`, `lam3.txt` (cảnh làm việc, mua bán), `trong3.txt`, `giay3.txt`, `dien4.txt` (k39..k52, mở sau k38).
- Thêm chữ mới: chạy theo thứ tự `nhat-nam/sinh.cjs`, `nhat-tu/sinh.cjs`, `kiem-loi-nhat.cjs`. Từ thiếu nghĩa thì thêm vào `tools/nhat-tu/nam.txt`, chữ đọc sai thì viết `{漢字|かな}`.

## Nhịp sống (3/1/2027)

- `public/nhat-va.js`: hộp va chạm của tường và đồ đạc. Bước đi chia nhỏ 0,12 m nên chạy nhanh không lọt tường; bị kẹt thì tự đẩy ra chỗ trống gần nhất. Quét lại toàn bản đồ: `node tools/nhat-va/quet.cjs`.
- `public/nhat-nhip.js` (`NhatNhip(Y)`): mọi thứ làm phố và các tòa nhà giống thật.
  - `KHP`: mỗi phòng có khách nào, làm gì (ngồi, xếp hàng, được gọi lên quầy, xem hàng, ra về). Ghế lấy ở `K.ghe9` = `[x, z, ry, cao]`, phòng mới muốn có người ngồi thì ghi ghế vào đó.
  - `QT`: thủ tục phải làm trước khi nói chuyện nhiệm vụ (lấy số, điền tờ khai, chờ gọi...), các bước hiện trong thẻ nhiệm vụ (`veQT`). Bài thử cũ bỏ qua bước này, bật bằng `__snqt`.
  - `VS`: 30 việc lặt vặt trong đời (`S.vs`). `GT`: chỗ chơi và làm thêm. `HOP`: 6 cuộc họp ở công ty điện. `banViec`: bàn việc với Nishikawa, Yamamoto, Kuroki, Hoshino.
  - `S.nc` là Vui và Sạch, `S.tk` sổ tiết kiệm, `S.om` bị ốm, `S.hen` lịch hẹn, `S.dau` 12 con dấu.
- `nhat-tro.js` (12 trò làm thủ tục) và `nhat-choi.js` (15 trò vui). Gọi bằng `X.choi('tên', o)`. Trò mới phải có `K.lam` (tự giải) để bài thử chơi được.
- `nhat-giong.js`: chia giọng máy, độ cao, tốc độ cho từng người để không ai trùng ai.
- Tình huống một câu: `tools/nhat-nam/gap*.txt`. Mẫu: dòng `@mã`, rồi `câu = nghĩa || + đúng = nghĩa || - sai = nghĩa = vì sao || đáp = nghĩa || t từ kana nghĩa`. Đầu dòng `v lời dẫn` nếu cần. Cụm từ thiếu nghĩa thêm vào mục CUM trong `nhat-tu/nam.txt`, từ đơn thêm vào THEM.
- Vũng nước: mỗi khu chỉ vài vũng nhỏ. Đừng tăng lại, chủ game không thích.
- Thử: `tools/tests/song-nhat-nhip-browser-test.cjs` (cổng 3111). Bài cũ: `NHAY=66` nhảy tới nhiệm vụ 66 cho nhanh.
