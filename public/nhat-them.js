/* PHẦN MỞ RỘNG CỦA SỐNG Ở NHẬT, chỉ có dữ liệu: người mới, món hàng mới, cửa nào vào đâu, nghĩa của biển hiệu ngoài phố.
 * Cốt truyện dài nằm ở nhat-nam.js (máy sinh từ tools/nhat-nam). Nạp sau nhat-loi.js và nhat-truyen.js. */
(() => {
  'use strict'; const L = window.NhatLoi, PI = Math.PI, ph = (p, d = 'dung') => [[6, 24, 0, 0, 0, d, p]];
  /* ================= NGƯỜI MỚI ================= tu: mã nhiệm vụ, tới đó mới xuất hiện */
  Object.assign(L.NGUOI, {
    okada: { ten: '{岡田|おかだ}さん', vn: 'Chị Okada', ta: 'Nhân viên quầy cư trú ở tòa thị chính, nói rõ và chậm', hinh: { nu: 1, toc: 'bob', mauToc: '#2a2020', mat: '#5a4030', ao: 'vest', mauAo: '#3a4a6a', mauAo2: '#ffffff', vay: 'vua', mauVay: '#2a344a', giay: '#1c1c24', cao: 1 }, giong: [1.1, .95, 1], thich: 'cha', cho: ph('yakusho') },
    nagai: { ten: '{永井|ながい}さん', vn: 'Y tá Nagai', ta: 'Y tá quầy tiếp nhận, nhớ mặt mọi bệnh nhân', hinh: { nu: 1, toc: 'bui', mauToc: '#4a3024', mat: '#4a6a5a', ao: 'somi', mauAo: '#f4c8d4', mauQuan: '#f0f0f0', giay: '#ffffff', cao: .99 }, giong: [1.2, .98, 1], thich: 'okashi', cho: ph('byoin') },
    mori: { ten: '{森|もり}{先生|せんせい}', vn: 'Bác sĩ Mori', ta: 'Bác sĩ nội khoa, hỏi kỹ, chữ rất xấu', hinh: { toc: 're', mauToc: '#5a5a5e', mat: '#3a3a44', kinh: '#2a2a30', ao: 'khoac', mauAo: '#ffffff', mauAo2: '#a8c8e0', mauQuan: '#3a4450', cao: 1.03 }, giong: [.78, .92, 0], thich: 'kohi', cho: ph('byoin') },
    ono: { ten: '{小野|おの}さん', vn: 'Chị Ono', ta: 'Giao dịch viên ngân hàng, cẩn thận từng con dấu', hinh: { nu: 1, toc: 'duoi', mauToc: '#1c1618', mat: '#3a4a6a', ao: 'vest', mauAo: '#1f5a66', mauAo2: '#ffffff', vay: 'vua', mauVay: '#1a3a44', no: '#e8c050', giay: '#1c1c24', cao: 1 }, giong: [1.12, .96, 1], thich: 'keki', cho: ph('ginko') },
    aoki: { ten: '{青木|あおき}さん', vn: 'Dược sĩ Aoki', ta: 'Dược sĩ ở nhà thuốc lớn, dặn thuốc rất kỹ', hinh: { toc: 'ngan', mauToc: '#2a2420', mat: '#4a4a3a', kinh: '#5a5a60', ao: 'khoac', mauAo: '#ffffff', mauAo2: '#c8e8d0', mauQuan: '#4a5058', cao: 1.02 }, giong: [.92, .98, 0], thich: 'ocha', cho: ph('kusuri') },
    nana: { ten: 'ななさん', vn: 'Nana', ta: 'Nhân viên nhà hàng gia đình, sinh viên năm hai', hinh: { nu: 1, toc: 'bim', mauToc: '#7a4a2a', mat: '#6a4a2a', ao: 'phong', mauAo: '#f4e8d0', vay: 'vua', mauVay: '#5a2a1a', tap: '#c8301e', no: '#c8301e', giay: '#2a1a14', cao: .97 }, giong: [1.3, 1.05, 1], thich: 'meronpan', cho: ph('famiresu') },
    kondo: { ten: '{近藤|こんどう}さん', vn: 'Anh Kondo', ta: 'Chủ quán nhậu Torimasa, nướng gà bằng than', hinh: { toc: 'trum', mauToc: '#3a3a3a', ao: 'phong', mauAo: '#1c2030', mauQuan: '#2a2a34', tap: '#22304a', bangdau: '#ffffff', rau: '#2a2a2a', cao: 1.05 }, giong: [.7, 1.08, 0], thich: 'sake', cho: ph('izakaya', 'nau') },
    yamamoto: { ten: '{山本|やまもと}{課長|かちょう}', vn: 'Trưởng phòng Yamamoto', ta: 'Sếp ở công ty điện Hinata Densetsu, nghiêm mà công bằng', hinh: { toc: 're', mauToc: '#3a3a40', mat: '#2a2a30', ao: 'vest', mauAo: '#2a3040', mauAo2: '#ffffff', cavat: '#7a2a34', mauQuan: '#2a3040', nghiem: 1, giay: '#16161a', cao: 1.05 }, giong: [.7, .95, 0], thich: 'kohi', cho: ph('kaisha') },
    nishi: { ten: '{西川|にしかわ}さん', vn: 'Anh Nishikawa', ta: 'Đàn anh hơn hai tuổi ở công ty điện, chuyên cứu người mới', hinh: { toc: 'ngan', mauToc: '#4a3424', mat: '#5a4a2a', ao: 'somi', mauAo: '#c8dcf0', cavat: '#2a5a8a', mauQuan: '#3a4050', giay: '#2a1c14', cao: 1.02 }, giong: [.95, 1.08, 0], thich: 'karaage', cho: ph('kaisha') },
    fujita: { ten: '{藤田|ふじた}さん', vn: 'Anh Fujita', ta: 'Nhân viên tiệm điện thoại, nói nhanh như gió', hinh: { toc: 'dung', mauToc: '#8a5a2a', mat: '#4a5a7a', ao: 'somi', mauAo: '#ffffff', cavat: '#1a4ac8', mauQuan: '#22304a', giay: '#1c1c24', cao: 1.01 }, giong: [1, 1.15, 0], thich: 'drink', cho: ph('keitai') },
    minami: { ten: '{南|みなみ}さん', vn: 'Chị Minami', ta: 'Nhân viên nhà đất, thuộc từng căn phòng trong phố', hinh: { nu: 1, toc: 'dai', mauToc: '#5a3a28', mat: '#3a6a4a', ao: 'vest', mauAo: '#2a6a44', mauAo2: '#ffffff', vay: 'vua', mauVay: '#22443a', giay: '#1c1c24', cao: 1.01 }, giong: [1.12, 1.02, 1], thich: 'hanataba', cho: ph('fudosan') },
    hara: { ten: '{原|はら}{先生|せんせい}', vn: 'Nha sĩ Hara', ta: 'Nha sĩ tay nhẹ, thích kể chuyện cho bệnh nhân quên đau', hinh: { nu: 1, toc: 'bui', mauToc: '#2a2430', mat: '#4a5a8a', ao: 'khoac', mauAo: '#dff0f4', mauAo2: '#ffffff', mauQuan: '#8ab0c0', giay: '#ffffff', cao: 1 }, giong: [1.05, .95, 1], thich: 'ringo', cho: ph('shika') },
    sugi: { ten: '{杉|すぎ}さん', vn: 'Cô Sugi', ta: 'Thủ thư, nói khẽ, tìm sách trong mười giây', hinh: { nu: 1, gia: 1, toc: 'bob', mauToc: '#8a8480', mat: '#4a4030', kinh: '#7a3a2a', ao: 'khoac', mauAo: '#8a9a7a', mauAo2: '#f4ecd8', vay: 'dai', mauVay: '#5a5040', cao: .97 }, giong: [1, .86, 1], thich: 'shousetsu', cho: ph('toshokan') },
    ueda: { ten: '{上田|うえだ}さん', vn: 'Cô Ueda', ta: 'Thu ngân siêu thị, biết hôm nào giảm giá', hinh: { nu: 1, toc: 'bim', mauToc: '#3a2a24', mat: '#5a3a2a', ao: 'phong', mauAo: '#ffffff', mauQuan: '#2a2c38', tap: '#e8281e', no: '#e8281e', cao: .97 }, giong: [1.15, 1.05, 1], thich: 'mochi', cho: ph('supa') },
    ren: { ten: 'レンさん', vn: 'Ren', ta: 'Nhân viên quán karaoke, tối viết nhạc', hinh: { toc: 'dung', mauToc: '#c8c0e8', mat: '#7a5ac0', ao: 'hoodie', mauAo: '#2a1a3a', mauAo2: '#ffe83a', mauQuan: '#1c1c24', giay: '#f4f4f4', cao: 1.02 }, giong: [1.02, 1.02, 0], thich: 'drink', cho: ph('karaoke') },
    okami: { ten: '{女将|おかみ}さん', vn: 'Bà chủ nhà trọ Yukemuri', ta: 'Bà chủ nhà trọ suối nóng, đời thứ tư của nhà trọ', hinh: { nu: 1, gia: 1, toc: 'bui', mauToc: '#4a4448', mat: '#3a2a2a', ao: 'yukata', mauAo: '#5a3a6a', mauAo2: '#ffffff', hoaVan: '#e8c8d8', obi: '#d8b060', tram: '#c8a040', giay: '#8a3a2a', cao: .97 }, giong: [.98, .86, 1], thich: 'cha', cho: ph('ryokan') },
    sae: { ten: 'さえさん', vn: 'Chị Sae', ta: 'Thợ cắt tóc, nhìn mặt là đoán được kiểu tóc hợp', hinh: { nu: 1, toc: 'dai', mauToc: '#c8a070', mat: '#4a6a5a', ao: 'phong', mauAo: '#2a2c34', mauQuan: '#1c1c24', tap: '#3a5a3a', giay: '#e8e4da', cao: 1 }, giong: [1.18, 1.05, 1], thich: 'bara', cho: ph('biyou') },
    /* nghề điện (Hinata Densetsu và quanh phố) */
    kuroki: { ten: '{黒木|くろき}さん', vn: 'Thợ cả Kuroki', ta: 'Thợ điện ba mươi năm, giọng Hakata, nói cộc mà thương người', hinh: { gia: 1, toc: 'ngan', mauToc: '#8a8884', mat: '#3a2a20', ao: 'khoac', mauAo: '#3a5a7a', mauAo2: '#e8e4da', mauQuan: '#2e4258', rau: '#8a8884', bangdau: '#ffffff', nghiem: 1, giay: '#2a2420', cao: 1.03 }, giong: [.66, 1.02, 0], thich: 'kohi', cho: ph('kaisha') },
    hoshino: { ten: '{星野|ほしの}さん', vn: 'Chị Hoshino', ta: 'Kỹ sư điều khiển, viết chương trình cho máy, hay đùa', hinh: { nu: 1, toc: 'bob', mauToc: '#3a2a4a', mat: '#5a4a8a', kinh: '#3a3a5a', ao: 'khoac', mauAo: '#5a7a98', mauAo2: '#f4f0e8', mauQuan: '#2e4258', giay: '#3a3430', cao: .99 }, giong: [1.14, 1.06, 1], thich: 'keki', cho: ph('kaisha') },
    matsuo: { ten: '{松尾|まつお}さん', vn: 'Ông chủ Matsuo đồ điện', ta: 'Bán đồ điện từ một con ốc, giọng Osaka, nhớ hết sổ nợ của phố', hinh: { toc: 'hoi', mauToc: '#4a4440', mat: '#3a2a20', kinh: '#8a6a3a', ao: 'somi', mauAo: '#d8b070', mauQuan: '#4a4a44', tap: '#2a6a4a', beo: 1, cao: 1 }, giong: [.84, 1.12, 0], thich: 'takoyaki', cho: [[6, 24, 184.2, 199, -PI / 2]] },
    ogawa: { ten: '{小川|おがわ}さん', vn: 'Anh Ogawa kho lạnh', ta: 'Giữ máy lạnh ở kho cá Kawaminami, sáng nào cũng nghe tiếng máy', hinh: { toc: 'trum', mauToc: '#2a2624', mat: '#2a2a30', rau: '#2a2624', ao: 'khoac', mauAo: '#c86a2a', mauAo2: '#e8e8e8', mauQuan: '#2a3444', giay: '#f4f4f4', cao: 1.05 }, giong: [.74, 1, 0], thich: 'nikuman', cho: [[6, 24, 210.6, 277.3, 0]] },
    mizuno: { ten: '{水野|みずの}さん', vn: 'Cô Mizuno', ta: 'Kỹ sư điện trưởng của tòa nhà, chưa ai thấy cười', hinh: { nu: 1, gia: 1, toc: 'bui', mauToc: '#5a5458', mat: '#3a3a44', kinh: '#22222a', ao: 'khoac', mauAo: '#6a7480', mauAo2: '#ffffff', mauQuan: '#3a424c', nghiem: 1, giay: '#1c1c24', cao: 1 }, giong: [.96, .9, 1], thich: 'sencha', cho: [[6, 24, 144.6, 49.2, 0]] },
    /* ngoài phố */
    umeda: { ten: '{梅田|うめだ}さん', vn: 'Bà Umeda', ta: 'Tổ trưởng tổ dân phố, canh chỗ đổ rác từ sáng sớm', hinh: { nu: 1, gia: 1, toc: 'bui', mauToc: '#c8c4c0', mat: '#4a3a30', ao: 'somi', mauAo: '#d8a878', mauQuan: '#6a5a6a', tap: '#e8e4f0', beo: 1, giay: '#6a4a3a', cao: .92 }, giong: [.92, .98, 1], thich: 'mikan', cho: [[6, 11, 57.4, 17.4, PI / 2], [11, 24, 57.4, 25.4, PI / 2]] },
    bibek: { ten: 'ビベックさん', vn: 'Bibek', ta: 'Du học sinh Nepal, bạn cùng lớp, làm ở cửa hàng tiện lợi Shinmachi', hinh: { da: '#c8966e', toc: 'dung', mauToc: '#1a1416', mat: '#3a2418', mayMau: '#1a1416', ao: 'phong', mauAo: '#6a3ab8', mauQuan: '#2a3a5a', giay: '#f4f4f4', cao: 1.03 }, giong: [.9, 1.05, 0], thich: 'karepan', cho: [[6, 24, 269.4, -5.7, 0]] },
    tuan: { ten: 'トゥアンさん', vn: 'Tuấn', ta: 'Đàn em người Việt mới sang, cái gì cũng sợ', tu: 'c7_1', hinh: { toc: 'ngan', mauToc: '#1c1614', mat: '#4a3020', ao: 'khoac', mauAo: '#3a7a5a', mauAo2: '#ffffff', mauQuan: '#3a3c48', balo: '#3a4a6a', giay: '#c8301e', cao: .98 }, giong: [1.08, 1, 0], thich: 'nikuman', cho: [[6, 24, 6.0, -13.4, PI / 2]] },
    ishikawa: { ten: '{石川|いしかわ}さん', vn: 'Ông Ishikawa', ta: 'Nông dân trồng lúa, bán rau không cần người trông', hinh: { toc: 'hoi', mauToc: '#d0ccc8', gia: 1, mat: '#3a3028', ao: 'somi', mauAo: '#6a8a5a', mauQuan: '#5a5a4a', mu: 'rom', khan: '#ffffff', co: .24, giay: '#2a4a3a', cao: .96 }, giong: [.7, .86, 0], thich: 'onigiri', cho: [[6, 24, 272.6, -42.4, 0]] },
    mari: { ten: '{真理|まり}さん', vn: 'Chị Mari', ta: 'Mẹ của một bé ba tuổi, lúc nào cũng đi xe đạp có ghế trẻ em', hinh: { nu: 1, toc: 'duoi', mauToc: '#5a3a28', mat: '#5a4030', ao: 'phong', mauAo: '#f0c8a0', soc: '#ffffff', mauQuan: '#4a6a9a', giay: '#f4f4f4', no: '#5a8ad0', cao: 1 }, giong: [1.15, 1.02, 1], thich: 'ichigo', cho: [[6, 24, 219.4, 43.2, PI]] },
    niku: { ten: '{肉屋|にくや}の{岡|おか}さん', vn: 'Chú Oka tiệm thịt', ta: 'Bán thịt ở phố có mái, rán khoai croquette lúc bốn giờ', phu: 'niku', hinh: { toc: 'ngan', mauToc: '#2a2220', ao: 'phong', mauAo: '#ffffff', mauQuan: '#2a3040', tap: '#b81e24', beo: 1, mayMau: '#2a2220', cao: 1.03 }, giong: [.68, 1.05, 0], thich: 'ocha', cho: [[7, 24, 147.6, -45.6, PI / 2]] },
    dai: { ten: '{大|だい}ちゃん', vn: 'Daichan bán takoyaki', ta: 'Người Osaka, lật bánh bạch tuộc nhanh như chớp', phu: 'takoyaki', hinh: { toc: 'dung', mauToc: '#e8b84a', mat: '#5a3a20', ao: 'phong', mauAo: '#d8281e', mauQuan: '#1c1c24', tap: '#ffffff', bangdau: '#ffffff', cao: 1.02 }, giong: [.92, 1.15, 0], thich: 'kyabetsu', cho: [[7, 24, 152.4, -53.2, -PI / 2]] },
    kiku: { ten: '{菊|きく}さん', vn: 'Bà Kiku bánh Nhật', ta: 'Làm bánh Nhật sáu mươi năm, mỗi tháng một loại bánh', phu: 'wagashi', hinh: { nu: 1, gia: 1, toc: 'bui', mauToc: '#e0dcd8', mat: '#3a3030', ao: 'yukata', mauAo: '#7a8a6a', mauAo2: '#ffffff', obi: '#5a3a4a', tap: '#f4f0e8', cao: .92 }, giong: [.9, .82, 1], thich: 'cha', cho: [[7, 24, 147.6, -60.4, PI / 2]] },
    furu: { ten: '{古川|ふるかわ}さん', vn: 'Chú Furukawa sách cũ', ta: 'Chủ tiệm sách cũ Neko no te, có con mèo ngủ trên quầy', phu: 'furuhon', hinh: { toc: 're', mauToc: '#6a6058', mat: '#4a4a3a', kinh: '#3a2a20', rau: '#6a6058', ao: 'khoac', mauAo: '#7a5a3a', mauAo2: '#e8dcc4', mauQuan: '#3a3a34', cao: 1 }, giong: [.8, .9, 0], thich: 'kohi', cho: [[7, 24, 147.6, -67.6, PI / 2]] }
  });
  /* ================= MÓN HÀNG MỚI ================= */
  Object.assign(L.DO, {
    kome: ['お{米|こめ}', 'gạo', 900, 0, 'supa', '🍚', 'qua'], butaniku: ['{豚肉|ぶたにく}', 'thịt lợn', 380, 6, 'supa', '🥓'], toriniku: ['{鶏肉|とりにく}', 'thịt gà', 320, 6, 'supa', '🍗'], shoyu: ['{醤油|しょうゆ}', 'xì dầu', 260, 0, 'supa', '🍶', 'qua'], negi: ['ねぎ', 'hành lá', 120, 1, 'supa', '🌿'], senzai: ['{洗剤|せんざい}', 'nước giặt', 350, 0, 'supa', '🧴', 'qua'], gomibukuro: ['ゴミ{袋|ぶくろ}', 'túi rác quy định', 300, 0, 'supa', '🛍️', 'qua'], nabe: ['{鍋|なべ}セット', 'bộ nguyên liệu lẩu', 980, 20, 'supa', '🍲'], toufu: ['{豆腐|とうふ}', 'đậu phụ', 90, 5, 'tofu', '⬜'], aburaage: ['{油揚|あぶらあ}げ', 'đậu rán', 110, 6, 'tofu', '🟨'],
    korokke: ['コロッケ', 'khoai tây chiên bột', 100, 12, 'niku', '🟤'], menchi: ['メンチカツ', 'thịt băm chiên bột', 180, 18, 'niku', '🥩'], gyuniku: ['{牛肉|ぎゅうにく}', 'thịt bò', 780, 8, 'niku', '🥩'], takoyaki: ['たこ{焼|や}き', 'bánh bạch tuộc', 450, 28, 'takoyaki', '🐙', 'an'], negitako: ['ねぎマヨたこ{焼|や}き', 'bánh bạch tuộc hành sốt mayonnaise', 550, 32, 'takoyaki', '🐙', 'an'],
    dango: ['お{団子|だんご}', 'bánh dango', 150, 12, 'wagashi', '🍡'], daifuku: ['いちご{大福|だいふく}', 'bánh daifuku dâu', 220, 14, 'wagashi', '🍓'], manju: ['{饅頭|まんじゅう}', 'bánh manju', 130, 11, 'wagashi', '🥮'], tehon: ['{日本語|にほんご}の{参考書|さんこうしょ}', 'sách luyện tiếng Nhật cũ', 400, 0, 'furuhon', '📗', 'qua'], ehon: ['{絵本|えほん}', 'truyện tranh thiếu nhi', 300, 0, 'furuhon', '📔', 'qua'], sencha: ['{煎茶|せんちゃ}', 'trà xanh sencha', 700, 0, 'ocha', '🍵', 'qua'], matcha: ['{抹茶|まっちゃ}', 'bột matcha', 1200, 0, 'ocha', '🍵', 'qua'],
    osozai: ['{肉|にく}じゃが', 'thịt hầm khoai tây', 380, 24, 'souzai', '🥘'], tonkatsu: ['とんかつ', 'thịt lợn chiên xù', 420, 28, 'souzai', '🍖'], sarada: ['ポテトサラダ', 'salad khoai tây', 250, 14, 'souzai', '🥗'], hanko: ['{印鑑|いんかん}', 'con dấu tên', 1000, 0, 'hanko', '🔖', 'qua'], aikagi: ['{合鍵|あいかぎ}', 'chìa khóa đánh thêm', 600, 0, 'hanko', '🔑', 'qua'], futon: ['{毛布|もうふ}', 'cái chăn', 1800, 0, 'futon', '🛏️', 'qua'], kutsu: ['{革靴|かわぐつ}', 'giày da', 2500, 0, 'kutsu', '👞', 'qua'], megane: ['{眼鏡|めがね}ケース', 'hộp đựng kính', 500, 0, 'megane', '👓', 'qua'], omocha: ['{折|お}り{紙|がみ}', 'giấy gấp origami', 200, 0, 'omocha', '🟥', 'qua'],
    gyudon: ['{牛丼|ぎゅうどん}{並|なみ}', 'cơm bò cỡ thường', 430, 40, 'gyudon', '🍚', 'an'], gyudonL: ['{牛丼|ぎゅうどん}{大盛|おおも}り', 'cơm bò cỡ lớn', 580, 52, 'gyudon', '🍚', 'an'], misoshiru: ['{味噌汁|みそしる}', 'canh miso', 120, 8, 'gyudon', '🥣', 'an'], bagaset: ['チーズバーガーセット', 'phần bánh kẹp phô mai', 690, 44, 'baga', '🍔', 'an'], poteto: ['フライドポテト', 'khoai tây chiên', 280, 18, 'baga', '🍟', 'an'], sheiku: ['シェイク', 'sữa lắc', 240, 12, 'baga', '🥤', 'an'], jitenshaken: ['{自転車|じてんしゃ}のライト', 'đèn xe đạp', 800, 0, 'jitensha', '🔦', 'qua'], kuriningu: ['クリーニング{代|だい}', 'giặt ủi bộ vest', 650, 0, 'kuriningu', '👔', 'qua'], nekokan: ['{猫|ねこ}の{缶詰|かんづめ}', 'đồ hộp cho mèo', 180, 0, 'petto', '🐱', 'qua'], shinsen: ['{朝採|あさど}れトマト', 'cà chua hái sáng nay', 100, 8, 'yasai', '🍅'], nasu: ['なす', 'cà tím', 100, 4, 'yasai', '🍆'], kago: ['{果物|くだもの}かご', 'giỏ trái cây', 1500, 0, 'supa', '🧺', 'qua'], choko: ['チョコレート', 'sô cô la', 350, 8, 'supa', '🍫'], mochigome: ['{切|き}り{餅|もち}', 'bánh dày khô', 400, 16, 'supa', '⬜']
  });
  /* ================= CỬA MỚI ================= phong: vào phòng nào; tiem: mở bảng mua hàng của tiệm nào */
  L.CUA2 = {
    yakusho: { ten: 'Vào tòa thị chính', phong: 'yakusho' }, byoin: { ten: 'Vào bệnh viện', phong: 'byoin' }, nganhang: { ten: 'Vào ngân hàng', phong: 'ginko' }, doraggu: { ten: 'Vào nhà thuốc lớn', phong: 'kusuri' }, chozai: { ten: 'Vào nhà thuốc theo đơn', phong: 'kusuri' }, famiresu: { ten: 'Vào nhà hàng gia đình', phong: 'famiresu' }, kissa2: { ten: 'Vào quán nhậu Torimasa', phong: 'izakaya' }, kaisha: { ten: 'Vào công ty', phong: 'kaisha' }, keitai: { ten: 'Vào tiệm điện thoại', phong: 'keitai' }, fudosan: { ten: 'Vào văn phòng nhà đất', phong: 'fudosan' }, shika: { ten: 'Vào nha khoa', phong: 'shika' }, toshokan: { ten: 'Vào thư viện', phong: 'toshokan' }, supa: { ten: 'Vào siêu thị', phong: 'supa' }, karaoke: { ten: 'Vào quán karaoke', phong: 'karaoke' }, ryokan: { ten: 'Vào nhà trọ suối nóng', phong: 'ryokan' }, biyou: { ten: 'Vào tiệm làm tóc', phong: 'biyou' },
    kombini2: { ten: 'Vào cửa hàng tiện lợi', tiem: 'mart' }, gyudon: { ten: 'Ăn cơm bò', tiem: 'gyudon' }, baga: { ten: 'Ăn bánh kẹp', tiem: 'baga' }, sushi2: { ten: 'Ăn sushi băng chuyền', tiem: 'sushi' }, niku: { ten: 'Mua thịt, đồ chiên', tiem: 'niku' }, tofu: { ten: 'Mua đậu phụ', tiem: 'tofu' }, wagashi: { ten: 'Mua bánh Nhật', tiem: 'wagashi' }, furuhon: { ten: 'Xem sách cũ', tiem: 'furuhon' }, megane: { ten: 'Vào tiệm kính', tiem: 'megane' }, kutsu: { ten: 'Vào tiệm giày', tiem: 'kutsu' }, souzai: { ten: 'Mua đồ ăn nấu sẵn', tiem: 'souzai' }, takoyaki: { ten: 'Ăn bánh bạch tuộc', tiem: 'takoyaki' }, ocha: { ten: 'Mua trà', tiem: 'ocha' }, omocha: { ten: 'Vào tiệm đồ chơi', tiem: 'omocha' }, futon: { ten: 'Vào tiệm chăn nệm', tiem: 'futon' }, hanko: { ten: 'Làm con dấu, đánh chìa khóa', tiem: 'hanko' }, jitensha: { ten: 'Vào tiệm xe đạp', tiem: 'jitensha' }, kuriningu: { ten: 'Gửi đồ giặt ủi', tiem: 'kuriningu' }, petto: { ten: 'Vào tiệm thú cưng', tiem: 'petto' }, yasai: { ten: 'Mua rau không người bán', tiem: 'yasai' }, randori: { ten: 'Giặt đồ (300 yên)', lam: 'giat' }, thue1: { ten: 'Thuê xe đạp (50 yên một ngày)', lam: 'thue1' }, thue2: { ten: 'Thuê xe đạp (50 yên một ngày)', lam: 'thue2' }, thue3: { ten: 'Thuê xe đạp (50 yên một ngày)', lam: 'thue3' }, thue4: { ten: 'Thuê xe đạp (50 yên một ngày)', lam: 'thue4' }, thue5: { ten: 'Thuê xe đạp (50 yên một ngày)', lam: 'thue5' }, thue6: { ten: 'Thuê xe đạp (50 yên một ngày)', lam: 'thue6' }, thue7: { ten: 'Thuê xe đạp (50 yên một ngày)', lam: 'thue7' }, thue8: { ten: 'Thuê xe đạp (50 yên một ngày)', lam: 'thue8' }, thue9: { ten: 'Thuê xe đạp (50 yên một ngày)', lam: 'thue9' }, tau2: { ten: 'Đi tàu điện (180 yên)', lam: 'tau2' }, tau4: { ten: 'Đi tàu điện (180 yên)', lam: 'tau4' }, tau5: { ten: 'Đi tàu điện (180 yên)', lam: 'tau5' }, bus4: { ten: 'Đi xe buýt (220 yên)', lam: 'bus4' }, bus5: { ten: 'Đi xe buýt (220 yên)', lam: 'bus5' }, bus6: { ten: 'Đi xe buýt (220 yên)', lam: 'bus6' }, bus: { ten: 'Đi xe buýt (220 yên)', lam: 'bus' }, bus2: { ten: 'Đi xe buýt (220 yên)', lam: 'bus2' }, bus3: { ten: 'Đi xe buýt (220 yên)', lam: 'bus3' }, inari: { ten: 'Khấn ở đền Inari', lam: 'inari' }, gasu: { ten: 'Hỏi ở trạm xăng', lam: 'gasu' }, hoikuen: { ten: 'Nhìn vào nhà trẻ', lam: 'hoikuen' }, manshon: { ten: 'Xem bảng tin chung cư', lam: 'manshon' }, juku: { ten: 'Xem lớp học thêm', lam: 'juku' }
  };
  L.TENTIEM2 = { supa: 'Siêu thị Marutoku', niku: 'Tiệm thịt Okada', tofu: 'Tiệm đậu phụ Shirota', wagashi: 'Bánh Nhật Tsukino', furuhon: 'Sách cũ Neko no te', megane: 'Tiệm kính Mieru', kutsu: 'Tiệm giày Hanamaru', souzai: 'Đồ ăn nấu sẵn Manpuku', takoyaki: 'Takoyaki Daichan', ocha: 'Tiệm trà Hayashi', omocha: 'Tiệm đồ chơi Kuni', futon: 'Tiệm chăn nệm Nemuriya', hanko: 'Con dấu và chìa khóa', gyudon: 'Cơm bò Takeya', baga: 'Burger Kitchen', jitensha: 'Xe đạp Yamamoto', kuriningu: 'Giặt ủi Shiroya', petto: 'Tiệm thú cưng Wan', yasai: 'Rau không người bán' };
  /* tên Nhật của tiệm, để in hóa đơn */
  L.TENHD = { mart: 'ひなたマート', rau: '八百屋 まるやま', ca: '鮮魚 まるはち', banh: 'パン工房 こむぎ', hoa: '花屋 すみれ', sach: 'さくら書店', ao: '洋服 アオイ', tram: '百円ショップ ぽっけ', thuoc: 'みどり薬局', nhau: '居酒屋 ほたる', sushi: 'すし処 なみ', toc: '理容 ヤマト' };

  /* ================= NGHĨA CỦA BIỂN HIỆU ================= chữ trên biển -> [cách đọc, nghĩa] */
  const B = L.BIEN = {}, them = s => { for (const d of s.trim().split('\n')) { const [a, k, v] = d.split('|').map(x => x.trim()); B[a.replace(/\\n/g, '\n')] = [k, v]; } }; them(`
ひなたマート|ひなたマート|Cửa hàng tiện lợi Hinata
らーめん 源|らーめん げん|Mì ramen Gen
さくら書店|さくらしょてん|Hiệu sách Sakura
理容 ヤマト|りよう ヤマト|Tiệm cắt tóc nam Yamato
喫茶 こもれび|きっさ こもれび|Quán cà phê Komorebi (nắng xuyên kẽ lá)
ひなた郵便局|ひなたゆうびんきょく|Bưu điện Hinata
みどり薬局|みどりやっきょく|Hiệu thuốc Midori
花屋 すみれ|はなや すみれ|Tiệm hoa Sumire
ゲームセンター ポポ|ゲームセンター ポポ|Khu trò chơi điện tử Popo
八百屋 まるやま|やおや まるやま|Tiệm rau quả Maruyama
鮮魚 まるはち|せんぎょ まるはち|Cá tươi Maruhachi
パン工房 こむぎ|パンこうぼう こむぎ|Xưởng bánh mì Komugi
居酒屋 ほたる|いざかや ほたる|Quán nhậu Hotaru
ひなた湯|ひなたゆ|Nhà tắm công cộng Hinata
交番 KOBAN|こうばん|Bốt cảnh sát
洋服 アオイ|ようふく アオイ|Tiệm quần áo Aoi
百円ショップ ぽっけ|ひゃくえんショップ ぽっけ|Tiệm đồng giá 100 yên Pokke
すし処 なみ|すしどころ なみ|Quán sushi Nami
ひなた銀行|ひなたぎんこう|Ngân hàng Hinata
コンビニ|コンビニ|Cửa hàng tiện lợi
ラーメン|ラーメン|Mì ramen
本・雑誌|ほん・ざっし|Sách, tạp chí
理容|りよう|Cắt tóc nam
珈琲|コーヒー|Cà phê
郵便|ゆうびん|Bưu điện
くすり|くすり|Thuốc
生花|せいか|Hoa tươi
ゲーム|ゲーム|Trò chơi
八百屋|やおや|Tiệm rau quả
鮮魚|せんぎょ|Cá tươi
手作パン|てづくりパン|Bánh mì làm tay
居酒屋|いざかや|Quán nhậu
ゆ|ゆ|Nhà tắm nước nóng
交番|こうばん|Bốt cảnh sát
洋服|ようふく|Quần áo
百円|ひゃくえん|100 yên
すし|すし|Sushi
銀行|ぎんこう|Ngân hàng
大売出し|おおうりだし|Đợt bán giảm giá lớn
新鮮野菜|しんせんやさい|Rau tươi
営業中|えいぎょうちゅう|Đang mở cửa
焼きたて|やきたて|Vừa mới nướng
冷えてます|ひえてます|Đã ướp lạnh
春まつり|はるまつり|Lễ hội mùa xuân
産地直送|さんちちょくそう|Chở thẳng từ nơi trồng
本日特売|ほんじつとくばい|Hôm nay bán giá đặc biệt
生ビール|なまビール|Bia tươi
お弁当|おべんとう|Cơm hộp
名物|めいぶつ|Đặc sản
半額|はんがく|Giảm nửa giá
本日のランチ|ほんじつのランチ|Bữa trưa hôm nay: suất thay đổi theo ngày 800 yên, gà rán 850 yên, cơm cà ri 700 yên, thêm cơm miễn phí
ケーキセット|ケーキセット|Phần bánh ngọt: bánh dâu, bánh phô mai, kèm cà phê, 750 yên
本日の魚|ほんじつのさかな|Cá hôm nay: cá ngừ 980 yên, cá thu 380 yên, cá sòng 280 yên, cá tráp 1200 yên
営業時間|えいぎょうじかん|Giờ mở cửa: 10 giờ sáng đến 8 giờ tối, thứ tư nghỉ
今月の本|こんげつのほん|Sách tháng này: chủ tiệm giới thiệu
花火大会|はなびたいかい|Hội bắn pháo hoa, ngày 2 tháng 8
英会話教室|えいかいわきょうしつ|Lớp học nói tiếng Anh, nhận cả người mới
火の用心|ひのようじん|Cẩn thận củi lửa (đội cứu hỏa)
ねこを探しています|ねこをさがしています|Đang tìm mèo lạc, tên là Tama
音楽会|おんがくかい|Buổi hòa nhạc, vào cửa miễn phí
町をきれいに|まちをきれいに|Giữ phố sạch đẹp, chủ nhật đầu mỗi tháng
電車で行こう|でんしゃでいこう|Đi chơi bằng tàu nào: chuyến đi núi và biển
アルバイト募集|アルバイトぼしゅう|Tuyển người làm thêm, 1100 yên một giờ
図書館だより|としょかんだより|Tin từ thư viện: hãy đọc sách
夏まつり|なつまつり|Lễ hội mùa hè, múa Bon
ごみの日|ごみのひ|Ngày đổ rác: thứ hai, thứ năm rác cháy được
防犯カメラ|ぼうはんカメラ|Camera an ninh đang hoạt động
ひなた温泉|ひなたおんせん|Suối nước nóng Hinata, đi tàu 15 phút
さくら日本語学校|さくらにほんごがっこう|Trường tiếng Nhật Sakura đang tuyển học viên
ひなたサイダー|ひなたサイダー|Nước ngọt có ga Hinata
まるやま米店|まるやまこめてん|Tiệm gạo Maruyama, có gạo mới
ひなた動物病院|ひなたどうぶつびょういん|Bệnh viện thú y Hinata, góc tới rẽ phải
ひなた引越便|ひなたひっこしびん|Dịch vụ chuyển nhà Hinata
ひなた駅|ひなたえき|Ga Hinata
ひなた\\nHINATA|ひなた|Ga Hinata (biển tên trên sân ga)
ひなた日本語学校|ひなたにほんごがっこう|Trường tiếng Nhật Hinata
ひなた荘|ひなたそう|Nhà trọ Hinata
ひなた神社|ひなたじんじゃ|Đền Hinata
ひなた公園|ひなたこうえん|Công viên Hinata
止まれ|とまれ|Dừng lại
タクシー|タクシー|Bến taxi
バスのりば|バスのりば|Bến xe buýt
つめた〜い|つめたい|Đồ uống lạnh
あったか〜い|あったかい|Đồ uống nóng
おみくじ|おみくじ|Rút quẻ bói
お知らせ|おしらせ|Thông báo
貸家|かしや|Nhà cho thuê
祭|まつり|Lễ hội
P|パーキング|Chỗ đỗ xe
とこや|とこや|Tiệm cắt tóc
らーめん|らーめん|Mì ramen
一方通行|いっぽうつうこう|Đường một chiều
通学路|つうがくろ|Đường học sinh đi học
30|さんじゅう|Tốc độ tối đa 30 km một giờ
駐車禁止|ちゅうしゃきんし|Cấm đỗ xe
横断歩道|おうだんほどう|Lối qua đường cho người đi bộ
学校あり|がっこうあり|Gần trường học, coi chừng trẻ em
自動ドア|じどうドア|Cửa tự động
男湯女湯|おとこゆ おんなゆ|Phòng tắm nam, phòng tắm nữ
すし処|すしどころ|Quán sushi
鮮魚直送|せんぎょちょくそう|Cá tươi chở thẳng từ cảng
ようこそ|ようこそ|Chào mừng quý khách
ひなたドリンク|ひなたドリンク|Máy bán nước: hàng nút xanh là lạnh, nút đỏ là nóng
地図|ちず|Bản đồ khu phố, chấm đỏ là chỗ đang đứng
一期一会|いちごいちえ|Mỗi lần gặp là một lần duy nhất trong đời
冷奴 300円|ひややっこ さんびゃくえん|Đậu phụ lạnh 300 yên
枝豆 250円|えだまめ にひゃくごじゅうえん|Đậu nành luộc 250 yên
焼き鳥 120円|やきとり ひゃくにじゅうえん|Gà xiên nướng 120 yên
刺身 900円|さしみ きゅうひゃくえん|Cá sống thái lát 900 yên
餃子 300円|ぎょうざ さんびゃくえん|Há cảo rán 300 yên
ライス 150円|ライス ひゃくごじゅうえん|Cơm trắng 150 yên
味玉 100円|あじたま ひゃくえん|Trứng ngâm xì dầu 100 yên
生ビール 500円|なまビール ごひゃくえん|Bia tươi 500 yên
1こ 100円|いっこ ひゃくえん|Một cái 100 yên
3こ 250円|さんこ にひゃくごじゅうえん|Ba cái 250 yên
一山 300円|ひとやま さんびゃくえん|Một đống 300 yên
本日 198円|ほんじつ ひゃくきゅうじゅうはちえん|Hôm nay 198 yên
特価 480円|とっか よんひゃくはちじゅうえん|Giá đặc biệt 480 yên
1本 80円|いっぽん はちじゅうえん|Một cây 80 yên
新入荷！|しんにゅうか|Hàng mới về
100g 298円|ひゃくグラム にひゃくきゅうじゅうはちえん|100 gam 298 yên
レジ|レジ|Quầy tính tiền
コピー|コピー|Máy photocopy
¥ 0|ゼロえん|Màn hình máy tính tiền
こもれび|こもれび|Nắng xuyên kẽ lá (tên quán)
荷物|にもつ|Bưu kiện
貯金|ちょきん|Gửi tiết kiệm
〒|ゆうびん|Ký hiệu bưu điện
醤\\n油\\nラ\\nー\\nメ\\nン|しょうゆラーメン|Ramen nước tương
味\\n噌\\nラ\\nー\\nメ\\nン|みそラーメン|Ramen miso
塩\\nラ\\nー\\nメ\\nン|しおラーメン|Ramen muối
豚\\n骨\\nラ\\nー\\nメ\\nン|とんこつラーメン|Ramen xương heo
ぎ\\nょ\\nう\\nざ|ぎょうざ|Há cảo rán
チ\\nャ\\nー\\nハ\\nン|チャーハン|Cơm rang
あいうえお\\nかきくけこ\\nさしすせそ|あいうえお|Bảng chữ hiragana
1 転入・転出|てんにゅう・てんしゅつ|Quầy 1: khai chuyển đến, chuyển đi
2 国民健康保険|こくみんけんこうほけん|Quầy 2: bảo hiểm y tế quốc dân
3 マイナンバー|マイナンバー|Quầy 3: mã số cá nhân
4 税金・証明書|ぜいきん・しょうめいしょ|Quầy 4: thuế, giấy chứng nhận
ひなた市役所 市民課|ひなたしやくしょ しみんか|Tòa thị chính Hinata, phòng dân cư
番号札|ばんごうふだ|Máy lấy số thứ tự
総合受付|そうごううけつけ|Quầy tiếp nhận chung
会計|かいけい|Quầy trả tiền
内科 診察室|ないか しんさつしつ|Phòng khám nội khoa
お静かに|おしずかに|Xin giữ yên lặng
面会時間 14:00〜19:00|めんかいじかん|Giờ thăm bệnh: 14 giờ đến 19 giờ
預金・口座開設|よきん・こうざかいせつ|Gửi tiền, mở tài khoản
振込・両替|ふりこみ・りょうがえ|Chuyển khoản, đổi tiền
ローン相談|ローンそうだん|Tư vấn vay tiền
ATM お引き出し・お預け入れ|エーティーエム おひきだし・おあずけいれ|Máy ATM: rút tiền, gửi tiền
処方せん受付|しょほうせん うけつけ|Quầy nhận đơn thuốc
かぜ薬・胃腸薬|かぜぐすり・いちょうやく|Thuốc cảm, thuốc dạ dày
化粧品|けしょうひん|Mỹ phẩm
お会計|おかいけい|Quầy tính tiền
ドリンクバー|ドリンクバー|Quầy nước uống thoải mái
本日のランチ 780円|ほんじつのランチ|Bữa trưa hôm nay 780 yên
焼\\nき\\n鳥|やきとり|Gà xiên nướng
枝\\n豆|えだまめ|Đậu nành luộc
刺\\n身|さしみ|Cá sống thái lát
唐\\n揚\\nげ|からあげ|Gà rán
冷\\n奴|ひややっこ|Đậu phụ lạnh
生\\nビ\\nー\\nル|なまビール|Bia tươi
日\\n本\\n酒|にほんしゅ|Rượu sake
本日のおすすめ|ほんじつのおすすめ|Món gợi ý hôm nay
課長|かちょう|Trưởng phòng
コピー機|コピーき|Máy photocopy
今月の目標\\n報告・連絡・相談|こんげつのもくひょう ほうこく・れんらく・そうだん|Mục tiêu tháng này: báo cáo, liên lạc, bàn bạc
新規契約・機種変更|しんきけいやく・きしゅへんこう|Hợp đồng mới, đổi máy
格安SIM 月々 990円〜|かくやすシム つきづき きゅうひゃくきゅうじゅうえん から|Sim giá rẻ, mỗi tháng từ 990 yên
学割|がくわり|Giảm giá cho học sinh, sinh viên
お部屋探し|おへやさがし|Tìm phòng thuê
敷金・礼金なし|しききん・れいきん なし|Không cần tiền cọc, tiền lễ
受付|うけつけ|Quầy tiếp nhận
歯みがき 一日三回|はみがき いちにち さんかい|Đánh răng một ngày ba lần
文学|ぶんがく|Văn học
日本語・外国語|にほんご・がいこくご|Tiếng Nhật, ngoại ngữ
児童書|じどうしょ|Sách thiếu nhi
貸出・返却|かしだし・へんきゃく|Mượn sách, trả sách
館内では静かに|かんないでは しずかに|Trong thư viện hãy giữ yên lặng
野菜・果物|やさい・くだもの|Rau, trái cây
肉・魚|にく・さかな|Thịt, cá
牛乳・卵|ぎゅうにゅう・たまご|Sữa, trứng
お菓子|おかし|Bánh kẹo
調味料|ちょうみりょう|Gia vị
飲み物|のみもの|Đồ uống
レジ 1|レジ いち|Quầy tính tiền số 1
レジ 2|レジ に|Quầy tính tiền số 2
本日のお買い得|ほんじつの おかいどく|Hàng giá hời hôm nay
30分 280円|さんじゅっぷん にひゃくはちじゅうえん|30 phút 280 yên
帳場|ちょうば|Quầy lễ tân nhà trọ kiểu cũ
一\\n期\\n一\\n会|いちごいちえ|Mỗi lần gặp là một lần duy nhất trong đời
男湯 女湯 →|おとこゆ おんなゆ|Phòng tắm nam, nữ ở phía này
朝食 7:00〜9:00|ちょうしょく|Bữa sáng từ 7 giờ đến 9 giờ
カット 3,300円|カット さんぜんさんびゃくえん|Cắt tóc 3300 yên
薬・化粧品|くすり・けしょうひん|Thuốc, mỹ phẩm
牛丼|ぎゅうどん|Cơm thịt bò
不動産|ふどうさん|Nhà đất
歯科|しか|Nha khoa
カラオケ|カラオケ|Karaoke
お食事|おしょくじ|Ăn uống
携帯電話|けいたいでんわ|Điện thoại di động
バーガー|バーガー|Bánh kẹp hamburger
学習塾|がくしゅうじゅく|Lớp học thêm
美容室|びようしつ|Tiệm làm tóc
24時間|にじゅうよじかん|Mở 24 giờ
クリーニング|クリーニング|Giặt ủi
自転車|じてんしゃ|Xe đạp
ペット|ペット|Thú cưng
精肉|せいにく|Thịt tươi
豆腐|とうふ|Đậu phụ
和菓子|わがし|Bánh kẹo kiểu Nhật
古本|ふるほん|Sách cũ
メガネ|メガネ|Kính mắt
くつ|くつ|Giày
お茶|おちゃ|Trà
おもちゃ|おもちゃ|Đồ chơi
ふとん|ふとん|Chăn nệm
たこ焼き|たこやき|Bánh bạch tuộc nướng
合鍵|あいかぎ|Đánh thêm chìa khóa
処方せん|しょほうせん|Đơn thuốc
焼き鳥|やきとり|Gà xiên nướng`);
  /* khóa trong tấm hình biển nhỏ -> chữ. Tấm hình không giữ chữ nên phải ghi ở đây */
  L.KHOABIEN = { r_ramen: 'らーめん', r_nhau: '居酒屋', r_sushi: 'すし処', r_tam: '男湯女湯', r_ho: 'ようこそ', r_ca: '鮮魚直送', bando: '地図', m_0: 'ひなたドリンク', m_1: 'ひなたドリンク', m_2: 'ひなたドリンク', s_30: '30', s_do: '駐車禁止', s_hoc: '学校あり', s_qua: '横断歩道', s_mot: '一方通行', d_dung: '止まれ', d_hoc: '通学路', d_30: '30', k_mo: '営業中', k_cua: '自動ドア', q_cuon: '一期一会', ...Object.fromEntries(['冷奴 300円', '枝豆 250円', '焼き鳥 120円', '刺身 900円', '餃子 300円', 'ライス 150円', '味玉 100円', '生ビール 500円'].map((t, i) => ['w_' + i, t])), ...Object.fromEntries(['1こ 100円', '3こ 250円', '一山 300円', '本日 198円', '特価 480円', '1本 80円', '新入荷！', '100g 298円'].map((t, i) => ['p_' + i, t])) };
})();
(() => {
  'use strict'; const L = window.NhatLoi;
  Object.assign(L.DO, { tsukemono: ['{漬物|つけもの}', 'dưa muối của bà Tanaka', 0, 0, '-', '🥒', 'do'], yakiimo: ['{焼|や}き{芋|いも}', 'khoai lang nướng', 0, 30, '-', '🍠'], omiyage: ['{八|や}つ{橋|はし}', 'bánh yatsuhashi Kyoto', 0, 14, '-', '🍘'] });
  /* người lạ mới của các tình huống trong ngày */
  Object.assign(L.LA, {
    ongLao: { gia: 1, toc: 'hoi', mauToc: '#d0ccc8', ao: 'khoac', mauAo: '#6a5a4a', mauAo2: '#e8e0d0', mauQuan: '#4a4a44', mu: 'len', mauMu: '#3a4a5a', cao: .95 },
    tho: { toc: 'ngan', mauToc: '#2a2220', ao: 'somi', mauAo: '#4a7a9a', mauQuan: '#3a4a5a', mu: 'luoitrai', mauMu: '#2a5a8a', giay: '#2a2420', cao: 1.03 },
    nuSinh: { nu: 1, toc: 'duoi', mauToc: '#3a241c', mat: '#5a4030', ao: 'phong', mauAo: '#8ac8b8', mauQuan: '#4a5a8a', balo: '#f0c8a0', giay: '#f4f4f4', cao: .97 },
    phongvien: { nu: 1, toc: 'bob', mauToc: '#2a1c1a', mat: '#3a4a6a', ao: 'vest', mauAo: '#c83a5a', mauAo2: '#ffffff', vay: 'vua', mauVay: '#2a2a34', giay: '#1c1c24', cao: 1 }
  });
  L.TENLA = { ongLao: ['おじいさん', .75, 0], tho: ['{修理|しゅうり}の{人|ひと}', .85, 0], nuSinh: ['{森田|もりた}さん', 1.2, 1], phongvien: ['{記者|きしゃ}', 1.12, 1], khach: ['{旅行者|りょこうしゃ}', .95, 0], baLao: ['おばあさん', .95, 1], chi: ['{女|おんな}の{人|ひと}', 1.12, 1], anhVP: ['{会社員|かいしゃいん}', .85, 0], giaoHang: ['{店員|てんいん}', 1, 0], be: ['{子供|こども}', 1.4, 1], nhacsi: ['{歌手|かしゅ}', .95, 0] };
  /* người chỉ nghe tiếng hoặc chỉ nói vài câu, không đứng trong phố */
  L.PHUVAI = { hello: { ten: '{相談員|そうだんいん}さん', vn: 'Nhân viên Hello Work', giong: [1.08, 1, 1] }, menkyo: { ten: '{係員|かかりいん}さん', vn: 'Cô phụ trách thi bằng lái', giong: [1.02, 1, 1] }, chuko: { ten: '{安田|やすだ}さん', vn: 'Chủ bãi xe cũ', giong: [.72, 1, 0] }, jitensha: { ten: '{山本|やまもと}さん', vn: 'Bác sửa xe đạp', giong: [.8, .96, 0] }, hokensho: { ten: '{検査員|けんさいん}さん', vn: 'Người kiểm tra của trung tâm y tế', giong: [.95, 1, 1] }, mise2: { ten: '{山田|やまだ}{食材|しょくざい}', vn: 'Người bán nguyên liệu, qua điện thoại', giong: [1, 1.05, 0] }, uoichiba: { ten: '{市場|いちば}の{人|ひと}', vn: 'Người bán ở chợ đầu mối', giong: [.7, 1.1, 0] }, hang: { ten: '{技術|ぎじゅつ}{相談|そうだん}{窓口|まどぐち}', vn: 'Kỹ thuật viên của hãng', giong: [1.1, 1, 1] }, tongdai: { ten: '{電話|でんわ}の{声|こえ}', vn: 'Tiếng trong điện thoại', giong: [1.05, 1, 1] }, khachgoi: { ten: '{電話|でんわ}の{客|きゃく}', vn: 'Khách gọi điện', giong: [.85, 1, 0] }, khachdt: { ten: '{田村|たむら}さん', vn: 'Khách gọi điện', giong: [.85, 1, 0] }, nam: { ten: 'ナムくん', vn: 'Nam, người làm thêm mới', giong: [1.1, 1, 0] }, ha: { ten: 'ハーさん', vn: 'Chị Hà ở nhà máy Hải Phòng', giong: [1.06, .96, 1] }, obaa: { ten: 'おばあさん', vn: 'Bà cụ trong đám đông', giong: [.95, .8, 1] }, emgai: { ten: 'マイ', vn: 'Mai, em gái đang học tiếng Nhật', giong: [1.25, 1.04, 1] }, khach1: { ten: 'お{客|きゃく}さん', vn: 'Khách', giong: [1.02, 1, 1] }, khach2: { ten: 'お{客|きゃく}さん', vn: 'Khách', giong: [.84, 1, 0] }, betre: { ten: '{子|こ}ども', vn: 'Đứa bé', giong: [1.4, 1.05, 1] }, ba: { ten: 'ホアさん', vn: 'Bà ngoại', giong: [.95, .8, 1] }, loatau: { ten: '{駅|えき}の{放送|ほうそう}', vn: 'Loa nhà ga', giong: [1.14, .95, 1] }, khachtau: { ten: '{乗客|じょうきゃく}', vn: 'Hành khách', giong: [.95, 1, 0] }, taixe: { ten: '{運転手|うんてんしゅ}さん', vn: 'Tài xế xe buýt', giong: [.75, .95, 0] }, chigiat: { ten: '{女|おんな}の{人|ひと}', vn: 'Người chờ giặt đồ', giong: [1.12, 1, 1] }, ongtam: { ten: 'おじさん', vn: 'Ông khách trong bồn tắm', giong: [.7, .9, 0] }, nvxang: { ten: 'スタンドの{人|ひと}', vn: 'Nhân viên trạm xăng', giong: [1, 1.08, 0] }, cogiao: { ten: '{保育士|ほいくし}さん', vn: 'Cô giáo nhà trẻ', giong: [1.25, 1, 1] }, hocsinh: { ten: '{中学生|ちゅうがくせい}', vn: 'Học sinh cấp hai', giong: [1.2, 1.05, 0] } };
})();
