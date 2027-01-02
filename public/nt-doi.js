/* ĐỜI SỐNG TRONG LÀNG: chỗ đi lại theo giờ, theo mùa; chuyện của từng người qua các năm; lời nói theo mùa; ngày sinh; lịch lễ hội. Chỉ có dữ liệu và hàm tính, không vẽ. */
(function (goc, tao) { if (typeof module === 'object' && module.exports) module.exports = tao(require('./nt-dat.js'), require('./nt-nguoi.js')); else goc.NTDoi = tao(goc.NTDat, goc.NTNguoi); })(typeof self !== 'undefined' ? self : this, function (DA, NGU) {
  'use strict'; const { NHA, TIEM } = DA, { NG } = NGU, NGAYMUA = 14;
  /* chuyện từng người: năm 1, năm 2, từ năm 3 */
  const DOI = `Đang dành tiền mở tiệm hoa cưới.|Vừa mở thêm góc hoa cưới, bận mà vui.|Dạy cắm hoa cho cả làng mỗi cuối tuần.
Đàn cừu mới có ba con, đang tập huýt sáo gọi chúng.|Cừu đẻ lứa đầu, thức trắng mấy đêm.|Len của Daisy được mang đi bán tận thành phố.
Viết bài hát đầu tay, hát thử mỗi tối.|Được mời hát ở ba lễ hội liền.|Mở lớp hát cho người lớn, ai cũng được thử.
Đang chép lại sổ thuốc cũ của bà ngoại.|Tìm ra bài thuốc trị ho mà ai cũng khen.|Phòng thuốc nhỏ của Shiori lúc nào cũng có người ghé.
Mài viên ngọc đầu tiên, làm hỏng hai viên.|Làm chiếc vương miện cho lễ hội hoa.|Nhận đặt nhẫn cưới từ khắp vùng.
Mới về làng dạy học, còn nhầm đường.|Lớp đọc sách buổi tối đông gấp đôi.|Viết xong cuốn sách kể chuyện về làng.
Tập làm bánh sừng bò, mẻ nào cũng méo.|Bánh dâu của Lucy bán hết trước trưa.|Dự thi bánh ở thành phố và được giải.
Đang thử pha một loại trà mới mỗi mùa.|Trà bạc hà của Chiyo thành món quen của làng.|Quán trà có thêm mái hiên ngắm hoa.
Ghi sổ sao băng, mới được mười hai trang.|Nhìn thấy một ngôi sao chưa có tên.|Ngôi sao đó giờ mang tên làng mình.
Tập một điệu múa rất khó, đau cả chân.|Diễn chính ở đêm pháo hoa.|Lập nhóm múa của làng, tập ở quảng trường.
Sắp lại toàn bộ sách trong thư viện.|Dám đọc to một bài thơ trước mọi người.|Mở góc sách cho người mới học chữ.
Vẽ ruộng nhà bạn, đang tìm đúng màu xanh.|Treo tranh ở quán trà, bán được bức đầu tiên.|Vẽ xong bức tranh dài cả bức tường chợ.
Mới có một tổ ong, bị đốt sáu lần.|Mật oải hương năm nay thơm lạ.|Vườn ong có hai mươi tổ, ngày nào cũng rộn.
Tập lại bản nhạc của thầy cũ.|Đàn trong đêm trăng, cả làng ngồi im nghe.|Bắt đầu nhận học trò đầu tiên.
Về làng tìm hàng lạ, tính toán cả ngày.|Mở đường chở hạt giống từ bốn phương.|Tiệm của Victoria có hạt mà không đâu có.
May áo khoác cho mùa đông, kim đâm đầy tay.|Bộ áo lễ hội của làng do Rose may.|Mở tiệm áo nhỏ ngay trong nhà.
Tìm mùi hương của sáng sớm.|Làm ra lọ nước hoa đầu tiên ưng ý.|Mùi hương Aoi pha được tặng trong mọi đám cưới.
Sửa lại hàng rào cho nửa làng.|Đóng chiếc cầu gỗ mới bên hồ.|Dựng cả căn nhà bằng tay mình.
Chiếc thuyền cũ rò nước, ngày nào cũng vá.|Đóng được thuyền mới, đặt tên là Sóng Nhỏ.|Kéo được con cá to nhất mười năm.
Chờ hồ đóng băng từ giữa mùa thu.|Tập được cú xoay ba vòng.|Dạy cả làng trượt băng mỗi mùa đông.
Viết một bài thơ mỗi ngày, giấu trong ngăn kéo.|Có bài thơ được đọc ở lễ sao đêm.|Tập thơ đầu tiên nằm trong thư viện.
Quét lá ở đền từ lúc trời chưa sáng.|Sơn lại cổng đền, tay dính màu cả tháng.|Đền sáng đèn mỗi đêm, ai cũng lên thăm.
Lặn tìm xác thuyền cũ ngoài khơi.|Tìm thấy chai thư trăm năm tuổi.|Vẽ xong bản đồ đáy biển quanh làng.
Nung vỡ chín cái bình, cái thứ mười thì đẹp.|Bát đĩa ở quán trà đều do Olivia nặn.|Xây lò nung lớn sau nhà.
Phép đầu tiên biến khoai thành... khoai.|Pha được thuốc làm hoa nở sớm một ngày.|Được công nhận là phù thủy thật sự.
Nói ít, nhìn trời nhiều.|Đoán đúng ba trận mưa liền.|Người ta đi xa cũng về hỏi Kaguya xem sao.
Trồng lại cánh rừng phía đông sau bão.|Cây non đã cao quá đầu.|Rừng có thêm một đàn hươu về ở.
Nấu thử món của từng nhà trong làng.|Mở bếp ăn chung mỗi tối thứ bảy.|Sách nấu ăn của Momo có đủ món bốn mùa.
Chụp mọi người lúc họ không để ý.|Có bức ảnh đẹp nhất: cả làng cười.|Treo ảnh từng năm lên tường quảng trường.
Luyện kiếm một mình lúc sáng sớm.|Nhận dạy kiếm, chỉ nhận người dậy sớm.|Mở võ đường nhỏ sau đền.
Rèn chiếc cuốc đầu tiên cho người lạ.|Lò rèn đỏ lửa cả mùa đông.|Rèn được chiếc chuông cho đền.
Một mình một cung, ở rìa rừng.|Thắng hội thi bắn cung vùng.|Dạy bắn cung, vẫn ít nói.
Ủ mẻ rượu nho đầu, hơi chua.|Rượu nho tím được rót trong hội mùa gặt.|Hầm rượu có thùng ủ ba năm.
Đi từng nhà hỏi ai đau lưng.|Trồng cả vườn thuốc sau nhà.|Viết xong cuốn sổ thuốc của làng.
Ngựa non chưa chịu nghe lời.|Về nhất cuộc đua ven sông.|Mở trường đua nhỏ cạnh cối xay gió.
Thổi sáo sau nhà, sợ người ta nghe.|Thổi sáo trước cả làng, tay run mà đúng nhịp.|Cùng Kotone lập nhóm nhạc.
Cắt tỉa cây trong làng theo ý mình.|Khu vườn ở quảng trường do Bảo Khang làm.|Có người từ xa tới chỉ để ngắm vườn.
Đêm nào cũng đếm thuyền về.|Sửa lại chiếc đèn cũ của hải đăng.|Đèn hải đăng sáng hơn xưa hai lần.`.split('\n').map(d => d.split('|'));
  /* lời theo mùa cho từng tính */
  const MUANOI = {
    diu: [['Hoa anh đào nở rồi, bạn đi ngắm với mình nhé?', 'Xuân này mình trồng thêm ít hoa trước cửa.'], ['Nóng quá, bạn nhớ đội mũ khi ra ruộng.', 'Chiều nay mình ra biển hóng gió.'], ['Lá đổi màu đẹp ghê, đi chậm thôi cho kịp ngắm.', 'Mình nấu canh bí, bạn ghé ăn nhé.'], ['Lạnh rồi, bạn quàng khăn vào kìa.', 'Ngồi cạnh lò sưởi nghe tuyết rơi, thích lắm.']],
    nghich: [['Gió xuân mà thả diều thì hết ý!', 'Mình vừa giấu cánh hoa trong mũ của ai đó.'], ['Đi té nước không? Mình không chờ đâu nha!', 'Kem! Ai có kem không?'], ['Nhảy vào đống lá đi, êm lắm!', 'Mình nhặt được hạt dẻ to nhất làng.'], ['Coi chừng sau lưng, có quả cầu tuyết đấy!', 'Người tuyết ngoài kia giống bạn ghê.']],
    lanh: [['Hoa nở. Cũng được.', 'Mùa này đỡ ồn.'], ['Nóng. Đừng đứng gần.', 'Bóng cây kia của mình.'], ['Mùa thu yên. Mình thích.', 'Lá rơi, khỏi phải nói gì.'], ['Tuyết hợp với mình.', 'Vào trong đi. Bạn run rồi.']],
    nhat: [['Mình... mình ép được cánh hoa đầu mùa...', 'Mùa xuân đông người ra đường quá...'], ['Biển rộng thật... đứng cạnh nó mình thấy mình bé tí.', 'Mình ngồi trong thư viện, mát hơn...'], ['Mùi sách và mùi lá khô giống nhau lắm...', 'Trời se lạnh, mình dễ nói chuyện hơn.'], ['Mình đan khăn... hơi dài... cho bạn một nửa nhé?', 'Tuyết rơi thì không ai để ý mình đỏ mặt.']],
    khoe: [['Đất ẩm rồi, cuốc thôi!', 'Xuân tới là tay mình ngứa việc.'], ['Bơi ra cọc gỗ kia rồi về, thi không?', 'Nắng này phơi gì cũng khô.'], ['Mùa gặt! Đưa liềm đây.', 'Chẻ củi sẵn cho mùa đông đi là vừa.'], ['Xúc tuyết trước cửa cho mấy nhà rồi đấy.', 'Lạnh thì làm việc cho ấm!']],
    mo: [['Cánh hoa bay lên trời thì thành sao đấy.', 'Mình nghe mùa xuân gõ cửa lúc nửa đêm.'], ['Đêm hè, sao rơi xuống biển hết rồi.', 'Đom đóm là những từ chưa ai đọc.'], ['Cây trút lá để viết thư cho mùa đông.', 'Trăng thu tròn như một câu nói trọn vẹn.'], ['Mỗi bông tuyết là một giấc mơ ngủ quên.', 'Cả làng im như đang nín thở.']],
    cham: [['Mình lập lịch trồng cây cho cả mùa rồi.', 'Dọn nhà đầu xuân xong là nhẹ cả người.'], ['Làm sớm nghỉ trưa, mùa hè phải thế.', 'Mình phơi xong hai mẻ cá khô.'], ['Vào mùa bận nhất đây, mà vui.', 'Mình ghi lại xem năm nay thu được bao nhiêu.'], ['Mùa đông để sửa đồ và học thêm.', 'Củi đủ dùng tới tháng sau.']],
    kieu: [['Hoa nở là để đón mình đấy.', 'Áo xuân này đẹp không? Khỏi trả lời, mình biết.'], ['Nắng làm da mình sạm mất. Che ô giúp đi.', 'Ngoài biển ai cũng nhìn mình, mệt ghê.'], ['Màu lá đỏ hợp với mình nhất.', 'Mùa này mình cho phép bạn đi cạnh.'], ['Áo lông này đặt riêng đấy nhé.', 'Lạnh thế này, ai đó nên mời mình tách trà nóng.']]
  };
  const MUANOI9 = ['Hôm nay hội vui quá, bạn chơi thử chưa?', 'Cả làng ra đây hết rồi!', 'Nhớ thử hết các quầy nhé.'], MUA9 = ['Mưa thế này, ở trong nhà là nhất.', 'Mưa rồi, ruộng nhà bạn khỏi tưới nhé.', 'Nghe tiếng mưa trên mái, dễ ngủ ghê.'], SN9 = ['Bạn nhớ ngày sinh của mình à? Mình vui muốn khóc.', 'Hôm nay sinh nhật mình đấy.', 'Thêm một tuổi rồi. Cảm ơn bạn đã ghé.'];
  /* sinh nhật: rải đều trong năm 56 ngày, tránh ngày hội */
  const SINH = NG.map((n, i) => { let d = (i * 23 + 5) % 56; while (d % 7 === 6) d = (d + 1) % 56; return d; });
  const ngaySinh = i => ({ mua: SINH[i] / NGAYMUA | 0, ngay: SINH[i] % NGAYMUA + 1 });

  /* ---------- lễ hội: mỗi tuần một lần, ngày 7 và 14 của mỗi mùa ---------- */
  /* choi: tim (nhặt đồ rải trên quảng trường), do (đố chữ), thi (nộp nông sản), nhip (bấm đúng nhịp) */
  const HOI = [
    { ten: 'Hội hoa anh đào', choi: 'nhip', ta: 'Nhảy dưới tán hoa. Bấm đúng lúc cánh hoa rơi vào vòng.', qua: 150, mau: 'dao', nhat: 'cánh hoa' },
    { ten: 'Hội săn trứng màu', choi: 'tim', ta: 'Trứng màu giấu khắp quảng trường. Nhặt đủ 14 quả trước khi hết giờ.', qua: 151, mau: 'vag', nhat: 'trứng màu' },
    { ten: 'Hội câu cá', choi: 'thi', ta: 'Mang con cá quý nhất trong túi tới bàn chấm.', qua: 152, mau: 'xanh', nhat: 'cá', loai: 'ca' },
    { ten: 'Đêm pháo hoa', choi: 'do', ta: 'Mỗi câu trả lời đúng bắn lên một quả pháo hoa.', qua: 153, mau: 'do', nhat: 'pháo hoa' },
    { ten: 'Hội mùa gặt', choi: 'thi', ta: 'Mang nông sản đẹp nhất trong túi tới bàn chấm.', qua: 154, mau: 'cam', nhat: 'nông sản', loai: 'q' },
    { ten: 'Đêm đầu lâu', choi: 'tim', ta: 'Kẹo rơi khắp quảng trường trong đêm. Nhặt đủ 14 viên trước khi hết giờ.', qua: 155, mau: 'tim', nhat: 'kẹo' },
    { ten: 'Hội trượt băng', choi: 'nhip', ta: 'Trượt theo tiếng nhạc. Bấm đúng lúc bông tuyết rơi vào vòng.', qua: 156, mau: 'bang9', nhat: 'bông tuyết' },
    { ten: 'Lễ sao đêm', choi: 'do', ta: 'Mỗi câu trả lời đúng thắp sáng một ngôi sao trên trời.', qua: 157, mau: 'lam', nhat: 'ngôi sao' }
  ];
  const hoiNgay = ngay => (ngay % 7 === 0 ? ((ngay / 7 | 0) - 1) % 8 : -1);

  /* ---------- lịch đi lại ---------- */
  /* các nhóm chỗ ngoài trời, tọa độ ô */
  const KHU = {
    chotrua: [[112, 35], [115, 31], [118, 38.5], [123, 38.6], [126, 34], [128, 31], [110.6, 39.4], [130, 40], [122.5, 30], [117, 29], [114.5, 38.6], [127, 40], [108.6, 32.6], [131.6, 36.4], [110.4, 28.4], [116.4, 36.6], [124.6, 36], [121, 39.6], [118.4, 41.2], [128.6, 34.6], [112.6, 31.6], [130.6, 32], [123.6, 32.4], [115.4, 34.2]],
    bien: [[96, 80.5], [102, 80.4], [112, 80.6], [116, 81.4], [125.5, 82.6], [132, 80], [139, 80], [146, 81], [152, 81], [163, 81], [174, 79.6], [120, 86], [120, 89]],
    hoadao: [[176, 11.6], [174.6, 16], [179.5, 15.6], [91, 21], [97, 19.6], [118, 14], [134.5, 25.6], [146, 18.4], [163, 18.4], [153, 26]],
    coi: [[177.6, 41.4], [183, 41], [186, 40.6], [176, 39], [180, 43.6], [186, 45]],
    rung: [[155, 61], [166, 69.6], [172, 68], [177, 62], [175.5, 57.6], [172.6, 52.6], [154, 72], [169, 75]],
    suoi: [[182.4, 23.8], [188.6, 23.8], [183, 25], [187.4, 25], [181.6, 21.6]],
    song: [[76, 25], [76, 38], [76, 52], [76.4, 58], [75.4, 20], [150, 40], [149.5, 25.6]],
    ho: [[19, 69], [24, 64.4], [12, 64.6], [30, 67], [166.5, 66.6]],
    pho: [[84, 33], [91, 33.4], [100, 32.6], [139, 34.6], [147, 35], [157, 32.8], [166, 32.4], [173, 34.6], [86, 51], [98, 52.4], [133, 54.6], [158, 48.8], [170, 49], [88, 65], [101, 68], [126, 68.4], [142, 68]],
    den: [[176, 10.4]],
    haidang: [[179, 81.8]],
    thayban: [[30, 20], [40.5, 19.6], [26, 20.4]]
  };
  const CHUTIEM = {}; TIEM.forEach((t, i) => { CHUTIEM[t[4]] = i; }); const VIEC = { 'trông đền': 'den', 'giữ hải đăng': 'haidang', 'đánh cá': 'bien', 'lặn biển': 'bien', 'chăn cừu': 'coi', 'đua ngựa': 'coi', 'kiểm lâm': 'rung', 'cung thủ': 'rung', 'nuôi ong': 'hoadao', 'họa sĩ': 'song', 'chụp ảnh': 'hoadao', 'múa kiếm': 'hoadao', 'ca sĩ': 'chotrua', 'vũ công': 'chotrua', 'buôn chuyến': 'pho' };
  const CHIEU = [['hoadao', 'chotrua', 'song', 'pho'], ['bien', 'bien', 'song', 'ho'], ['coi', 'rung', 'pho', 'ho'], ['suoi', 'nha', 'thuvien', 'chotrua']];
  /* trả { p: mã phòng hoặc '', x, y (ô, tính trong phòng nếu có p), ngu } cho người i lúc h giờ của ngày d */
  function o9(i, d, h, mua, mura, vc, hoi) {
    const s = i * 7 + d, k = i % 2, nhaM = vc === i ? 'nha' : 'n' + (i >> 1), nha = v => (vc === i ? { p: 'nha', x: [4.6, 3.6, 5.4][v % 3], y: [6.6, 7, 7.4][v % 3] } : { p: nhaM, x: k ? [9.6, 8.4, 10.6, 9.4][v % 4] : [3.4, 4.8, 2.4, 3.6][v % 4], y: [5.4, 5.2, 8.9, 9.6][v % 4] }), ra = (n, v) => { const L = KHU[n], q = L[(i * 13 + d * 5 + v * 7) % L.length]; return { p: '', x: q[0] + ((i * 5) % 7 - 3) * .22, y: q[1] }; }, tiem = CHUTIEM[i];
    if (h < 6.4 || h >= 22.4) return { p: nhaM, ngu: 1, x: vc === i ? 5.6 : k ? 11.1 : 1.9, y: vc === i ? 6.6 : 6.6 };
    if (hoi >= 0 && h >= 9.5 && h < 21) return ra('chotrua', h / 3 | 0);
    if (h < 8.4) return nha(s); if (tiem != null && h < 17) return { p: 't' + tiem, x: 7.5, y: 4.7 };
    if (mura) return h < 17 && i % 3 === 0 ? { p: 't' + [6, 3, 7][(i / 3 | 0) % 3], x: 5.4 + (i * 3 % 5), y: 8.4 } : nha(s + (h / 4 | 0));
    if (h < 11.8) { const v = VIEC[NG[i].nghe]; return v ? ra(v, 0) : ['cô giáo', 'nhà thơ'].includes(NG[i].nghe) ? { p: 't6', x: k ? 6 : 9.4, y: 9 } : i % 3 ? ra('pho', 1) : nha(1); }
    if (h < 13.6) return ra('chotrua', 1); if (h < 17.4) { const v = CHIEU[mua][(i + d) % 4]; return v === 'nha' ? nha(s) : v === 'thuvien' ? { p: 't6', x: 5.4 + (i * 3 % 5), y: 8.4 + (i % 2) } : (d + i) % 11 === 0 ? ra('thayban', 0) : ra(v, 2); }
    if (h < 20.4) return i % 3 === 2 ? ra('pho', 3) : i % 7 === 3 ? ra('song', 1) : ra('chotrua', 4); return nha(s + 1);
  }
  return { DOI, MUANOI, MUANOI9, MUA9, SN9, SINH, ngaySinh, HOI, hoiNgay, KHU, CHUTIEM, o9, NGAYMUA };
});
