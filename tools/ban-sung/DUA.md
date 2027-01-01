# Đua Phố Đêm (đua moto 3D học từ)

Mở bằng `window.moGame('duamoto')`, link mời `/?choi=dx-<mã phòng>`. Khóa lưu: `vbdua`.

**3 bản đồ có ngã rẽ** (`saigon`, `que`, `nui`): đường phố, đường quê, đường đèo thật, mỗi cuộc khoảng 4 phút, 7 tới 8 ngã rẽ, chạy chừng 80 tới 100 km/h. Trước ngã rẽ khoảng 7 giây một từ hiện ra và được đọc lên, mỗi làn trên biển xanh là một nghĩa. Người chơi tự lái vào làn đúng nghĩa rồi tự bẻ lái qua khúc quanh (không có nút tự rẽ; thả tay ở khúc quanh thì văng ra mép ngoài, xe ì lại), không phải dừng. Đoạn trước ngã rẽ không có chướng ngại vật. Đúng: vọt lên 1,9 giây và nạp nitro. Sai: vào nhánh có đoạn chậm (kẹt xe, ngập nước, đào đường, đàn trâu, bùn, sạt lở, sương mù), mất chừng 6 giây, từ đó hỏi lại ở ngã rẽ sau.

Tốc độ đã hạ (`VMAX` 58 xuống 42), bớt chói (đường bớt ướt, đèn bớt lóe), bỏ vệt đỏ, lan can đỏ, nón đỏ bay và mũi tên sáng.

Xe đạp (`dap` trong `moto-3d.js`, cờ `dap: 1`, chọn bằng nút Mô tô / Xe đạp ở nhà xe): không nằm trong `IDM` (6 xe máy). Chậm hơn mô tô khoảng 12%, bù lại qua đoạn chậm nhanh gấp rưỡi, vấp đỡ mất đà hơn, rẽ đúng thì vọt 3,4 giây. Đua với máy thì máy cũng đi xe đạp; đấu với bạn đi mô tô thì xe đạp được chấp thêm 7% tốc độ. Kỷ lục lưu riêng (`kl2['<đường>_dap']`), tốc độ trên màn hình hiện bằng nửa mô tô cho giống xe đạp. Tiếng líp thay tiếng máy, có chuông lúc xuất phát, nitro là hai chai nước ngọt phụt gas.

- `dua-mang.js`: dữ liệu 3 bản đồ (trục chính, các nhánh, ngã rẽ, vùng cảnh) và phép tính đường. Xe nào đang ở nhánh nào nằm ở `b.R`; `R9.tienDo(b)` là quãng đã đi để so hơn thua.
- `dua-canh.js` (đồ dùng chung để dựng cảnh), `dua-do.js` (cầu, hầm, lan can, biển chỉ đường, mặt đất), `dua-dat.js` (đất theo đường, nước, núi xa, con vật, đồ vật). `C.truocBien` chừa cây trước biển chỉ đường.
- `dua-sg.js`, `dua-sg2.js`: Sài Gòn. `dua-que.js`: đồng quê. `dua-nui.js`: đèo núi.
- `dua-khu.js`: 35 khu phố (`DC.KHU`: vỉa hè, kiểu nhà, cây, đèn, đồ vỉa hè), biển hiệu, tiệm, mặt tiền. `dua-nha.js`: 12 kiểu nhà (`DC.nhaPho`). `dua-via.js`: đồ vỉa hè (ghế đá, xe bánh, lồng đèn, kệ sách...).
- `dua-ct.js`, `dua-ct2.js`: 70 kiểu công trình (bệnh viện, ủy ban, đại học, chợ quê, đình, nhà rông...). Thêm công trình: viết hàm dựng trong `CT2`, thêm tên vào `DC.TENCT`, rồi khai vị trí ở `cong` trong `dua-mang.js` (Sài Gòn: `[loại, đông, bắc, hướng mặt]`; đồng quê và núi: `[loại, đông, bắc]`, tự tìm chỗ sát đường và san nền).
- `dua-lang.js`: chọn chỗ, san nền, dựng thị tứ, làng mới, xóm chài cho đồng quê và núi.
- `dua-den.js`: đèn đỏ (xanh 9 giây, vàng 2, đỏ 8, tính theo giờ cuộc đua nên hai máy giống nhau), chỗ tàu hỏa chạy qua, rào chắn miệng đường không lái vào được. Vị trí đèn: `den` trong `dua-mang.js`.
- `dua-ban.js`: bản đồ chỉ đường ở góc.
- Trong `dua-mang.js`: `phu` là đường phụ có rào (Sài Gòn), `phuTu` tự rải đường làng có rào (đồng quê, núi), `dia` hoặc `go` là đất cao thấp. Mọi nhánh rẽ đều nhập lại đường chính.
- `dua-re.js`: câu hỏi ở ngã rẽ, chướng ngại vật và xe cộ của 3 bản đồ, các đoạn chậm.
- `dua-moto.js`: nhà xe, vòng chơi, máy đua, đấu với bạn (phòng loại `dx`, tối đa 2 người), kết quả.
- **Đấu hai người** (`CH` trong `dua-moto.js`): chủ phòng soạn sẵn mọi câu hỏi của cuộc đua (`soanCau`: từ, kiểu hỏi, chỗ của nghĩa đúng, nghĩa sai) và gửi trong tin `bd`, nên hai máy có cùng một đường đúng. Giờ cuộc đua là giờ chung (`CH.gio`, khách hỏi giờ chủ phòng bằng tin `ph`/`pl`), xe cộ chạy theo giờ đó (tin `x`), đèn đỏ và tàu hỏa mở lượt khi có xe tới gần (tin `den`, luật ở `DuaDen.chung/toiGan/themLuot`), chỗ kẹt đường khi rẽ sai hiện ở cả hai máy (tin `cg`), vật bị húc văng (tin `vv`). `PB` là số bản luật: đổi tin nhắn thì tăng lên, máy mở bản cũ sẽ được mời tải lại trang. Đừng dùng `Math.random` cho thứ gì cả hai cùng thấy.
- `dua-nha2.js`: cho nhà đỡ lặp. 14 dáng tháp (`THAP`), 12 kiểu mái (`MAI`), nhà ống `K.ong`, tòa `K.toa`, dãy nhà lùi phía sau `DC.nhaSau`, 10 kiểu nhà thấp. Thêm kiểu nhà: viết `K.<tên>`, khai cỡ ở `DC.coMoi` và tỉ lệ từng khu ở `DC.XEN9`. Chọn kiểu, màu, tiệm bằng `gan(nhóm, danh sách)` (tiệm thì `ganQ`) để hai nhà gần nhau không trùng. Chỉ dùng `C.r`, không dùng `Math.random`, vì hai máy phải dựng giống nhau.
- `dua-dia.js`: địa hình lạ. Ngã 6, ngã 8 (`matTron`, `ngaTam` cho phố; `phangTron`, `ngaLang` cho làng và núi), cầu chồng cầu (`chongCau`; `cauTauQue` cầu tàu hỏa qua sông; `cauNui` cầu đá trên đèo), đường trên nóc nhà (`tangThuong`), mái che đá lở (`maiChe`), 13 vật mốc ngoài đồng (`vatDong`).
- Mỗi cuộc đua Sài Gòn có ít nhất một ngã 8, một cầu chồng cầu (`chongCau` trong `dua-tao.js`, vùng `chongcau`) và một đoạn trên nóc nhà (`tangThuong`, vùng `noc`, cao 9,8 m). Đồng quê và núi có một ngã 8, một ngã 6. Tâm các ngã lớn nằm ở `M.tron`, các tầng cầu ở `M.chong`.
- `dua-tao.js`: sinh đường ngẫu nhiên. `DuaTao.tao(map, hạt giống, bản vẽ tay)`; mỗi cuộc đua một hạt giống mới, hai người đua nhận cùng hạt giống qua tin `bd` nên chung một đường. Hạt 0 là bản vẽ tay trong `dua-mang.js`.
- `dua-gop.js`: gộp cây, quán, người thành từng ô 56 m (`C.gop.them`), xa vẽ đơn giản, gần vẽ đủ, dựng dần trong lúc chạy để không khựng.
- `dua-cay.js`: khoảng 40 loài cây (`DC.LOAI`). `dua-nguoi.js`: 22 kiểu người (`DC.VAI`). `dua-quan.js`: 22 kiểu quán vỉa hè (`DC.QUAN`), biển quán, đồ bày trước nhà.
- `C.bo` gọi `DC.donNhom` để trả hết bộ nhớ hình khi xong một cuộc đua.
- `dua-lai.js`: cách xe chạy (bẻ lái, trượt, nitro, bay, máy lái). `dua-cong.js`: xu, lửa nitro, chướng ngại vật. `dua-am.js`: tiếng máy, gió, lốp, nhạc. `viet-3d.js`: nhà ống, biển hiệu, dây điện, quán cóc.
- `pho-3d.js`: đồ dùng chung để dựng phố (nhà, biển đèn, đường ướt, trời, mưa, tuyết). `moto-3d.js`: 6 xe và người lái. `xe-3d.js`: ô tô đỗ ven đường.
- Đồ họa 3 mức `muc` 0, 1, 2. Độ nét do `giuNet` trong `ban-sung-hinh.js` giữ: máy chậm thì bỏ hiệu ứng trước, hạ nét sau, khỏe lại thì nâng lên. Người chơi chọn được Tự động, Nét nhất, Nhẹ máy (khóa `vbnet`, dùng chung cho mọi game 3D).
- `dua-pixel.js`: đồ họa pixel (mặc định bật, nút Đồ họa: Pixel / Thường ở nhà xe và lúc tạm dừng, lưu ở `vbdua.pix`). Vẫn là cảnh 3D đó, vẽ ở lưới khoảng 270 ô cạnh ngắn (`NGAN`), mỗi ô lấy 4 điểm con, kẻ viền theo khoảng cách, trộn với khung trước đã dời theo máy quay (`tron` cho phần xa, `gan` cho phần sát máy quay: tăng thì bớt nhấp nháy nhưng mềm hơn), làm rõ, bớt màu thành bậc, rồi phóng lên đúng số nguyên lần. Gu màu từng bản đồ ở `GU`. Nhẹ hơn hình thường vì chỉ phải vẽ một phần nhỏ số điểm. Khi bật pixel thì không dùng `M.comp`, bộ nhớ của nó được trả lại. Khung và chữ kiểu pixel nằm cuối `dua.css` (lớp `dxpix`); từ vựng và nghĩa giữ chữ thường cho dễ đọc.
- Thử: `tools/tests/dua-moto-browser-test.cjs`. Cờ cho bài thử: `__dxdung` (không tự chạy vòng hình), `__dxmuc` (ép mức đồ họa), `__bskhongam` (tắt tiếng).
