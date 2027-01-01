# Đêm Săn Quỷ (game bắn súng góc nhìn thứ nhất)

Mở bằng nút có `data-game="bansung"` (trang chủ, trang Thi đấu). `public/ban-sung-mo.js` chỉ tải các tệp còn lại khi bấm.

- `ban-sung-3d.js`: phần của three.js (MIT) đã gói. Đóng gói lại: `npm i three esbuild` rồi `npx esbuild tools/ban-sung/3d.mjs --bundle --minify --format=iife --global-name=T3 --target=es2020 --legal-comments=inline --outfile=public/ban-sung-3d.js`.
- `ban-sung-hinh.js`: sân đền, trời, cây, hoa văn, hạt lửa khói, vết trên sàn, tia sáng. Không tải ảnh nào.
- `ban-sung-mau.js`: 8 khẩu súng có tay cầm, ghép quái, trùm và đồ nhặt từ khối hình.
- `ban-sung-quai.js`: hình 9 loại quái, Quỷ Vương và 11 món đồ nhặt. Thêm loại mới thì thêm một hàm trong `dung` (quái) hoặc `mon` (đồ).
- `ban-sung-am.js`: tiếng súng, tiếng quái, nhạc, tạo bằng Web Audio.
- `ban-sung.js`: luật chơi, phần học, điều khiển, bảng chọn. Chỉ số súng ở `SUNG`, quái ở `QUAI`, đồ nhặt ở `MON`.
- Các tệp thêm ngày 30/12/2026 (xem phần cuối): `ban-sung-sung.js`, `ban-sung-tu.js`, `ban-sung-nc.js`, `ban-sung-quai2.js`, `ban-sung-chieu.js`, `ban-sung-canh.js`, `ban-sung-hieu.js`, `ban-sung-tro.js`. Thêm tệp mới thì ghi tên vào `ban-sung-mo.js` và danh sách `bv` trong `tools/build_cf.js`.

Phần học: hàng từ lấy từ sổ lỗi, từ tới hạn ôn, từ học gần đây, thiếu thì thêm từ sắp học. Bắn đúng/sai và câu nạp đạn ghi bằng `__th.sk` (`on` nếu tới hạn, còn lại `luyen`), ấn của trùm ghi `boss` nên từ ra khỏi sổ lỗi.

Thử không cần chuột: đặt `window.__bsdung = 1` (tắt vòng lặp) và `window.__bsmuc = 0|1|2` trước khi mở, rồi dùng `BanSung._thu.buoc(1/60)` và `._thu.ve()`. Bài thử: `tools/tests/ban-sung-browser-test.cjs`.

Máy yếu: tự giảm độ nét, rồi bỏ lớp sáng loe nếu vẫn chậm.

# Đợt quái mạnh, máu, túi đồ (29/12/2026, theo yêu cầu của người dùng)
- Quái trâu hơn và đánh đau hơn: máu nhân theo đợt trong `sinh` (`hs`), sát thương nhân `hd()`. Đợt 1 nhẹ hơn để làm quen. Từ đợt 3 mỗi đợt có một con to (`toCon`).
- Chiêu mạnh đều phải gồng: `gong(e, tên, giây)` rồi `TUNG[tên](e)`. Lúc gồng hiện dấu chấm than và báo ở mép màn hình nếu ngoài tầm nhìn. Bắn đủ đau lúc gồng thì hỏng chiêu (`phaChieu`). `choGong` giới hạn số con gồng cùng lúc.
- `G.ch`: chưởng (`cau`, bắn nổ giữa đường được), sóng kiếm (`song`, nhảy hoặc lướt để né), vòng dậm (`vong`, nhảy để né). Trùm có thêm tia lửa quét (`buocTia`).
- Máu: `phunMau` (giọt văng, sương đỏ), `banMan` (giọt trên màn hình).
- Đồ rơi: `roiDo`, `datDo`, `nhat`. Túi `G.tui`, 5 ô nhanh `G.nhanh` (phím 4 tới 8), phím E mở `moTui`. Dùng Kính soi chữ thì câu đó không ghi là thuộc và sẽ hỏi lại.
- Đo độ khó: cho máy tự chơi 18 ván, chơi kém tới màn 5 đến 11, chơi giỏi tới màn 6 đến 11 hoặc sống quá 14 phút.

# Chơi chung (29/12/2026)
- `public/ban-sung-chung.js`, đường truyền `public/chung-mang.js`, máy chủ `choi-chung.js`. Phòng tới 4 người, link mời `/?choi=bs-<mã>`.
- Chủ phòng tính quái, câu hỏi, đợt. Trong `ban-sung.js`, `G.ban9` là các bạn trong ván (null khi chơi một mình), `G.khach` là máy khách, `ev(tên, ...)` gửi một việc cho cả phòng. Luật mới chỉ chủ phòng được chạy thì chặn bằng `G.khach`; phần ai cũng thấy thì tách ra hàm riêng rồi thêm một nhánh trong `viec` (ví dụ `khiDung`, `khiSai`, `khiXong`).
- Máu của mỗi người do máy người đó tính. Quái nhắm người gần nhất còn đứng. Máu quái nhân thêm 0,6 cho mỗi bạn.
- Gục thì đồng đội đứng cạnh khoảng 2,4 giây là cứu được; cả đội gục mới hết ván. Từ chỉ ghi vào sổ của người bắn.
- Bài thử: `tools/tests/ban-sung-chung-browser-test.cjs`.

# Trùm, dao, nước sơn (29/12/2026, theo yêu cầu của người dùng)
- `G.dot` đếm cả trận trùm: cứ 6 lượt thì 5 màn thường và 1 trận trùm. `soMan(d)` là số màn người chơi nhìn thấy, `laTrum(d)`, `soTrum(d)`. Chữ trên màn hình luôn là "Màn", không dùng "Đợt".
- Độ khó: màn 1 đến 5 rất nhẹ (`hs`, `hd()`, `mucCon`, `soGiu`), sau đó tăng nhanh. Máy tự chơi (`z2.cjs`): chơi kém tới màn 8 đến 10, chơi khá tới 11 đến 16. Người dùng đã nói màn 3 của bản cũ quá khó, đừng tăng lại 5 màn đầu.
- Trùm nằm ở `ban-sung-trum.js`: 6 con thay nhau (`THU`), máu `15000 * (1 + (lần - 1) * .7)`. Vệt đỏ dưới đất (`dau`) phải có trước mọi đòn. `hdT()` chặn sát thương để không đòn nào giết ngay. `MOC` là mốc máu: `bia` (bắn tấm bia đúng nghĩa) và `noi` (đọc to từ, trùm hồi máu). Quỷ Vương vẫn dùng luật cũ ở `ban-sung.js`.
- Trong `sau(...)` của một chiêu, giữ `B.d9` vào biến riêng trước: lúc chạy thì `B.d9` có thể đã là null.
- Đọc to: dùng SpeechRecognition của trình duyệt, chấm bằng `TV.soNoi`. Không có mic, bị chặn mic hoặc bấm phím 0 thì chuyển sang nghe rồi chọn nghĩa. Không gửi âm thanh lên máy chủ của mình.
- Thân rồng là InstancedMesh (30 đốt): đừng đổi lại thành mesh riêng, tốn hơn 800 lệnh vẽ.
- `ban-sung-dao.js`: 20 con dao `DAO`, 18 nước sơn `SON` (vẽ bằng công thức, không dùng ảnh của game khác). Dao là vũ khí ở chỉ số `G.sung.length`, `ID()` trả về 'dao'. Phím V rút dao, Y múa. Kho lưu ở khoá `vbbsdo`: ngọc, dao, nước sơn. Ngọc chỉ kiếm bằng cách chơi; không có mua bằng tiền thật, không có hòm quay ngẫu nhiên.
- Cẳng tay tách khỏi bàn tay (`BSMau.banTay`, `khuyu`): khuỷu luôn quay về góc dưới màn hình, nên dao và súng xoay kiểu gì cánh tay cũng không che mắt.

# Sáu cảnh, quái mới, nâng cấp, trò xen kẽ (30/12/2026, theo yêu cầu của người dùng)
Người dùng nói: đổi bản đồ sau mỗi 5 màn, bắn phê hơn, nhiều nâng cấp mạnh hơn vì người chơi đang yếu, mở hết súng và dao, quái đa dạng và có kỹ năng, súng tinh xảo hơn, từ bị lặp, thêm trò xen kẽ.
- `ban-sung-tu.js` (`BSTu`): chọn từ. Trộn sổ lỗi, từ tới hạn, từ đang học, từ mới rải cả cấp độ; nhớ từ gặp ở các ván trước (khóa `vbbstu`) để đẩy xuống cuối hàng. `lay(n)` câu hỏi, `nap()` câu nạp đạn (túi riêng), `trum(n)` từ cho trùm, `nhieu()` đáp án sai ít hiện nhất.
- `ban-sung-nc.js` (`BSNc`): 36 nâng cấp, bốn bậc, bảng chọn, luyện công (`vbbsdo.lc`, mua bằng ngọc). Mọi phát bắn của người chơi phải đi qua `NCM.trung` để có chí mạng, độc, băng, nổ, sét. Sát thương nhân bằng `satM`. Đồ tự đánh dùng `lan()`: luôn chừa con đang mang từ, vì tự hạ hộ thì người chơi không phải nhớ từ nữa.
- Dao, nước sơn, súng mở hết, mang tối đa 3 khẩu, đổi được trước mỗi màn (`hangSung`). Ngọc từng dùng mua dao và sơn được trả lại một lần (`K.tra`).
- `ban-sung-quai2.js` (`BSQuai2`): 12 loại quái mới, chỉ số `CHI`, cách nghĩ `NGHI`, chiêu `TUNG`, tính của quái tinh nhuệ `TINH`. Quái theo cảnh ở `BAY` trong `ban-sung.js`. Hình có hàm `dang(q, t, k, v, e)` thì tự cử động (rồng con của người chơi cũng dùng hàm này). Thứ tự `TUNG` và `LOAI` là mã gửi cho máy khách, chỉ thêm vào cuối.
- `ban-sung-chieu.js` (`BSChieu`): vũng trên đất, gai băng, tia, ném, kéo và đẩy người chơi. Mỗi việc gửi khách bằng `ev`, khách dựng lại ở `nhan(a)`.
- `ban-sung-canh.js` (`BSCanh`): bảng sáu cảnh `CANH` (màu trời, đèn, sương), hình dựng ở `ban-sung-canh-1.js`, `-2.js` (xem phần cuối). `doiCanh(i)` đổi trời, đèn, sương, phản chiếu, vật cản; giữ hai cảnh gần nhất, cảnh cũ thì `bo()`. `canhCua(dot)` cho biết màn nào ở cảnh nào. Cảnh mới dựng lúc đang mở bảng trước màn. Cảnh sáng (sa mạc, băng) có `loa` để giảm loé lúc bắn.
- `ban-sung-sung.js` (`BSSung`): hình 8 khẩu. Tên các phần cử động (`bang`, `khoa`, `o`, `nong`, `bom`, `bua`) phải giữ. Chất `thep` và `mo` là phần được sơn. Tay là `vai` và `vai2`, ẩn tay thì ẩn cả hai.
- `ban-sung-hieu.js` (`BSHieu`): chớp nòng, vệt đạn, tia lửa, sóng nổ, chuỗi hạ quái. Kiểu từng khẩu ở `KIEU`.
- `ban-sung-tro.js` (`BSTro`): năm trò, chen sau màn 2 và màn 4 của mỗi cảnh. Lúc chơi trò thì `G.tro` khác null, `G.nghiDot = 2`. Mục tiêu là thực thể `an: 1, tro: 1`. Chơi chung thì cả phòng chơi cùng một trò (xem phần cuối), vào màn thì `huy()`. Thử máy: `window.__bskhongtro = 1` để bỏ qua.
- Độ khó đo bằng máy tự chơi 20 phút: chơi rất kém tới màn 13, chơi kém tới màn 16 đến 20, chơi giỏi tới màn 19 trở lên. Máu quái nhân 1,15 mỗi màn từ màn 6, sát thương nhân 1,095. Máu trùm `20000 * 2,05^(lần - 1)`. Năm màn đầu vẫn giữ nhẹ.

# Tuyệt kỹ dao (30/12/2026, theo yêu cầu của người dùng: đòn chuột phải phải ngầu hơn)
- `ban-sung-chem.js` (`BSChem`): bảy chiêu trong `CHIEU`, chọn theo `DAO[id].mua` (`chieuCua`). `moc` là việc xảy ra ở từng giây, `vung` là nhịp tay cho `dang`. `G.d9.k === 2` là đang ra chiêu. Muốn thêm chiêu thì thêm một mục vào `CHIEU`, đừng viết riêng trong `ban-sung.js`.
- Vệt chém vẽ bằng `ShaderMaterial` riêng (`CUNG`, `CAT`), kho dùng lại: `VT` trước mặt, `VS` trong sân.
- Luật học từ giữ nguyên: con ở tâm ngắm tính như một lần chọn; con mang từ sai bị trúng lần đầu thì chỉ nhắc, các nhát sau của cùng chiêu không tính. Đòn lan đi qua `NCM.lan` nên chừa con mang từ.
- Lúc lao tới thì `G.batTu` bật một chút. Trong trò xen kẽ và khi nhắm tấm bảng thì không lao.
- Chơi chung: `ev('dk', ...)` gửi chiêu, máy bạn dựng lại phần nhìn ở `banRa`.
- Kho vũ khí có nút "Thử tuyệt kỹ" (`thuKho`, `buocKho`), chỉ chạy phần tay và vệt.

# Chơi chung một trò xen kẽ (1/1/2027, theo yêu cầu của người dùng)
Người dùng nói: hai người phải chơi cùng một mini game, không được mỗi người một trò. Bản cũ để mỗi máy tự bốc trò và tự ra đề.
- Xong màn thì chủ phòng bốc trò (`TROC.chonTro`) và gửi kèm tin `xong` (`hen`). Hai bên chọn nâng cấp xong thì gặp nhau ở bảng giới thiệu, đủ người bấm "Chơi cùng nhau" thì đếm ngược cùng lúc. Chỉ khi cả phòng xin bỏ qua mới bỏ. Chờ quá 40 giây thì vào luôn, ai còn dở bảng nâng cấp được chọn hộ (`chonHo`).
- Máy chủ phòng cầm luật (`S.luat`): ra đề, tính trúng, đồng hồ, điểm chung. Khách bắn trúng thì báo `trt` (vòng, ô). Chủ phòng gửi cả tình trạng trò trong `o.tr` (`chup`), khách dựng lại bằng `nhan`. Không gửi từng thay đổi lẻ, nên rớt tin, vào trễ, mất mạng đều tự khớp lại.
- Đĩa bay và cửa tính vị trí thẳng từ đồng hồ của vòng `S.g`, có bù độ trễ mạng (`P.tre`). Đừng cộng dồn từng khung, máy chậm sẽ lệch.
- Mốc sao khi chơi chung ở `can9`, giờ ở `T9`. Quà mỗi người một phần.
- Bài thử hai máy chạy bằng Node, không cần trình duyệt: `tools/ban-sung/thu/` (xem `DOC.md` trong đó).

# Quái nhỏ máu giấy, nâng cấp thêm, tiến hóa súng và dao (1/1/2027, theo yêu cầu của người dùng)
- Quái nhỏ là `NHO` trong `ban-sung.js` (muc, doi, nhen, bom) và mảnh thạch tách đôi (`e.co`): máu cố định 20 (nhện và mảnh thạch 34), không nhân theo màn, số người hay tính tinh nhuệ. Súng yếu nhất (Ong Vàng) gây khoảng 20 mỗi viên nên 1 tới 2 viên là chết ở mọi màn. Giảm sức súng thì phải giảm theo. Số con bớt khoảng một phần ba (`mucCon`, `mucT`). Người dùng thấy chúng khó chịu, đừng tăng lại.
- `ban-sung-nc2.js` (`BSNc2`): 28 nâng cấp nữa, trộn vào `NC`. `ban: 1` là chỉ hiện khi chơi chung. Móc vào: `satM`, `danM`, `trung`, `truot` (đạn trượt), `khiNap`, `khiDung`, `neDon`, `chua`, `biDau`, `buoc`.
- `ban-sung-tien.js` (`BSTien`): hạ quái bằng món nào thì món đó được hồn (`khiHa`), đủ `CAN` thì lên bậc 2, bậc 3 ngay giữa trận. Tên, lời tả, màu ở `SUNG9` và `DAO9` (dao theo kiểu múa). Chiêu ở `khiBan`, `khiTrung`, `khiChem`, `khiNo`. Dáng ở `mac`, dùng chung cho súng trên tay bạn. Hết ván thì về bậc 1, không lưu gì thêm.
- Chơi chung: đạn phụ do máy người bắn tính trúng rồi báo chủ phòng như đạn thường. Hút và đóng băng quái chỉ chủ phòng làm (`kq`, `dq`). Hình gửi bằng `hn`, máy bạn chỉ vẽ. Bậc của món đang cầm là số thứ 13 trong `o.v`. Tin `chet` mang số ghế người hạ và phải xử lý trước ảnh chụp `s`, nếu không máy khách mất cảnh chết và mất hồn.
- Cân lại: máu quái thường nhân 1,165 mỗi màn từ màn 6 (cũ 1,15). Máy tự chơi 12 phút: kém tới màn 11, khá 11 tới 13, giỏi 15; bản trước chơi 16 phút tới 9, 12, 17. Không máy nào gục ở cả hai bản.
- Thử: `thu/tien.cjs` (sát thương từng bậc), `thu/nc.cjs` (từng nâng cấp và số viên để hạ quái nhỏ), `thu/doi.cjs` (hai người), `thu/hinh.cjs` (chụp hình từng bậc), `thu/choi.cjs` (độ khó).

# Mười sáu loại quái nữa và trùm hoành tráng (1/1/2027, theo yêu cầu của người dùng)
Người dùng nói: "thêm cho tao nhiều loại quái lên", "mấy con boss thì mày cho nó nhiều skill sáng tạo lên", "mấy con boss thiết kế phải hoành tráng vào".
- `ban-sung-quai3.js`: nạp sau `quai2`, trước `mau`. Dáng thêm vào `BSQuai.dung`, chỉ số vào `BSQuai2.CHI`, tên, lời dặn, rồi bọc `BSQuai2.lap` để nối `TUNG` và `NGHI`. Đền: cao, chuongma. Rừng tre: khi, ran. Sa mạc: bohung, giun. Băng: soi, cu. Núi lửa: rua, chim. Neon: robot, tivi. Nhỏ: hinh, chuot (chuột vàng chỉ chạy trốn, hạ được rơi hai món). To: nhanma, voi.
- Chia cảnh ở `BAY` trong `ban-sung.js`. Số con ra cùng lúc giữ nguyên, chỉ thêm loại. Quái nhỏ mới phải có tên trong `NHO`.
- `vong(c, e, a, b)` cho con quái đi vòng ở khoảng `b`, nên tầm ra đòn trong `ra(...)` phải lớn hơn `b`, nếu không nó không bao giờ đánh.
- Cờ riêng: `e.thu` (rùa rụt đầu, trúng đạn còn 15%) gửi ở bit 256 của ảnh chụp; `e.chon` (sâu cát chui xuống) chỉ là độ cao, khách nhận qua `y`.
- `ban-sung-trum2.js` bọc ngoài `BSTrum`. `TR.dat([...])` là máy đặt bẫy: danh sách việc gửi cho khách một lần bằng `ev('dat')`, máy nào tự chạy và tự xét người chơi của máy đó. Loại: `vung`, `chay`, `quay`, `khep`, `hut`, `toi`, `ten`. Mọi bẫy đều báo trước bằng vệt đỏ. Chỗ an toàn vẽ xanh: khe hở của vòng khép, quanh trục của cánh quay (`TRUC`).
- Chiêu mới viết bằng `moi(khóa, tên, { tu: dáng, cho: hồi, nghi: nghỉ thêm }, f)` rồi thêm khóa vào `BO`. Quỷ Vương có bảng riêng `CV`, gọi qua `chieuVuong` trong `buocTrum`. Dáng người mới (`gio`, `dan`, `xoay`, `chi`) thêm ở cuối `DANG`, đừng chen giữa vì gửi bằng số thứ tự.
- Dáng mặc thêm ở `KHOAC[trùm](q)`: `gan9` gắn cụm hình vào khớp, `dan9` là nhiều bản bay quanh, `q.dong(B, dt, k)` chạy mỗi khung. Cỡ ở `CO9`. Đầu lâu thường (`xuongSo`) nặng 3.300 mặt, thứ có nhiều bản thì dùng `soNhe`.
- Thử trong `thu/`: `don9.cjs` (từng con quái ra đòn, trúng, chết), `ne.cjs` (từng chiêu trùm: đứng yên trúng mấy, biết né trúng mấy), `doitrum.cjs` (hai máy có cùng bẫy, cùng dáng), `nang.cjs`, `dem.cjs` (lệnh vẽ, số mặt), `quai.cjs` (chụp hình quái và trùm).

# Vẽ lại sáu cảnh (1/1/2027, theo yêu cầu của người dùng)
Người dùng nói: map trông lỗi, "có thể nhìn xuyên tường được", không đẹp mắt, "thêm nhiều đồ vật trang trí lên", "nhiều cái kiểu bối cảnh lên". Và: tiếng rừng tre ồn, bỏ "cái tiếng xì xì ấy".
- Vì sao nhìn xuyên được: đá, ụ tuyết, tượng phình ra ngoài vật cản của chính nó, nên mắt người chơi chui vào trong khối. Khối chỉ vẽ mặt ngoài nên đứng trong thì thấy xuyên qua. Cách chữa: vật cản phải trùm hết phần phình từ 0 tới khoảng 2,6 m.
- `ban-sung-do.js` (`BSDo`): đồ nghề chung, `moC()` trả về `C`. Khối thường `C.them` (gom theo chất liệu, mỗi chất liệu một lệnh vẽ), cả món theo gốc riêng `C.mon`, thứ lặp nhiều `C.rai`, `C.la`, `C.co`. Ánh đèn giả: `C.sang` (vũng sáng dưới đất), `C.quang` (quầng), `C.bong` (bóng dưới chân), rẻ hơn đèn thật rất nhiều. `C.khiDong(f)` chạy mỗi khung.
- `ban-sung-canh-1.js`: Đền Trăng, Rừng Tre, Sa Mạc. `ban-sung-canh-2.js`: Đỉnh Băng, Núi Lửa, Phố Neon. Mỗi cảnh một hàm nhận `C`.
- Luật vật cản: không được phụ thuộc mức đồ họa (dùng `C.r`; đồ có số lượng theo mức thì dùng `C.r2`), nếu không hai máy chơi chung sẽ khác sân. `do6.cjs` in mã vật cản của ba mức, phải bằng nhau.
- Để trống: |x| < 9 với z từ 5 tới 11 (trò cửa chạy), quanh (0, 9) và quanh (0, -12,5) ít nhất 3 m. Chỗ nấp giữa sân thấp hơn 1,3 m. Vải, biển, cành, đèn treo trong sân phải cao hơn 3 m. `cho.cjs` kiểm việc này.
- Máy chỉ thắp 4 tới 6 đèn thật. `C.xong()` tự xếp `den` cho các đèn đầu cách xa nhau.
- Phố Neon: mọi biển chữ chung một tờ (`DS`), cửa hàng và cửa sổ chung một tờ (`O`). Thêm biển thì thêm vào `DS`, đừng tạo tờ mới.
- Lệnh vẽ trước và sau (mức vừa): 15, 20, 13, 9, 22, 44 thành 28, 28, 24, 22, 19, 30. Tam giác 45 tới 97 nghìn thành 63 tới 129 nghìn. Chưa đo trên điện thoại thật.
- Nền tiếng rừng tre giờ là gió trầm (`lowpass` 320) thay cho tiếng xì (`highpass` 5200) trong `ban-sung-am.js`.
- Thử trong `thu/`: `xuyen.cjs` (dò nhìn xuyên), `canh6.cjs` (chụp cảnh), `do6.cjs` (nặng nhẹ, mã vật cản), `ket.cjs` (quái có mắc vào đồ không), `cho.cjs`, `quaicanh.cjs` (chụp lúc đang đánh).
