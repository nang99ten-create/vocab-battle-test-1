/* KỸ SƯ ĐIỆN: gom các nhánh mới vào danh sách việc và sắp thứ tự học. Mỗi tệp nội dung tự để sẵn danh sách của mình (KD.GD.L, ...), tệp này xếp nhánh và chèn việc. */
(function () {
  'use strict';
  const KD = window.KD, v = KD.v2, N = KD.NHANH, V = KD.VIEC, chen = (n, sau) => { const i = N.findIndex(q => q.id === sau); N.splice(i + 1, 0, n); };
  chen({ id: 'gd', ten: v('Điện trong nhà mình', '自宅の電気'), ta: v('Những việc nhà nào cũng gặp: thay bóng, thay ổ cắm, sửa quạt, máy lạnh, bình nóng lạnh. Lần đầu chọn "Dẫn từng bước", lần sau chọn "Tự làm".', 'どの家にもある作業:電球、コンセント、扇風機、エアコン、給湯器。初回は「手順ガイド」、次は「自力」で。') }, 'hv');
  N.push({ id: 'cad', ten: v('CAD điện', '電気CAD'), ta: v('Học vẽ bằng lệnh giống AutoCAD từ con số 0: nét, chép, cắt, lớp, ký hiệu, rồi vẽ mạch, mặt bằng, bố trí tủ. Máy đọc nét vẽ để chấm. Cuối nhánh là bài tìm lỗi bản vẽ người khác. Vẽ xong tải được file DXF.', 'AutoCADと同じコマンドで基礎から。回路図、平面図、盤配置を描き、図面の誤り探しも。DXF保存可。') });
  N.push({ id: 'sn', nhom: 'sc', ten: v('Sự cố nhà dân, tòa nhà', '事故:住宅・ビル'), ta: v('Mỗi vụ là một cuộc gọi. Tự chọn đo cái gì, kết luận nguyên nhân rồi chọn cách xử lý. Đo đúng chỗ thì nhanh, đo mò thì mất điểm.', '電話を受け、何を測るか自分で選び、原因と対処を決めます。無駄な測定は減点。') });
  const SC9 = (id, a, b, c, d) => N.push({ id, nhom: 'sc', ten: v(a, b), ta: v(c, d) });
  SC9('sx', 'Sự cố nhà máy', '事故:工場', 'Động cơ, tủ điện, biến tần, sóng hài, an toàn máy.', 'モーター、盤、インバータ、高調波、機械安全。');
  SC9('sl', 'Sự cố trạm và lưới điện', '事故:変電所・系統', 'Đường dây, cáp ngầm, máy biến áp, rơ le bảo vệ, khôi phục lưới.', '送配電線、ケーブル、変圧器、保護継電器、復旧。');
  SC9('sg', 'Sự cố tự động hóa', '事故:自動化', 'PLC, cảm biến, mạng công nghiệp, PID, an toàn máy.', 'PLC、センサ、産業ネットワーク、PID、安全回路。');
  SC9('sm', 'Sự cố máy điện, nguồn dự phòng', '事故:電気機械・電源', 'Động cơ, máy phát, UPS, điện mặt trời, cầu trục, phòng mổ.', 'モーター、発電機、UPS、太陽光、クレーン、手術室。');
  for (const k of ['GD', 'CAD', 'KH', 'SC', 'TM']) if (KD[k]) V.push(...KD[k].L);
  /* nhóm của từng nhánh, để bảng chọn chia mục */
  const NH = { hv: 'hoc', nm: 'hoc', at: 'hoc', gd: 'nha', tn: 'nha', vt: 'may', cn: 'may', pl: 'may', dc: 'may', td: 'may', dtu: 'may', dt: 'may', tk: 'kysu', cad: 'kysu', kh: 'kysu', tba: 'luoi', nl: 'luoi' }; for (const n of N) n.nhom = n.nhom || NH[n.id] || 'may';
  KD.NHOM = [['hoc', v('Học từ đầu', '基礎から')], ['nha', v('Điện trong nhà', '住宅')], ['may', v('Tủ điện, máy, tự động hóa', '制御盤・機械・自動化')], ['kysu', v('Thiết kế, tính toán', '設計・計算')], ['luoi', v('Trạm, lưới, năng lượng', '変電所・系統・エネルギー')], ['sc', v('Hồ sơ sự cố: tự chẩn đoán', '事故ファイル:自分で診断')]];
  const tn9 = KD.NHOM.map(x => x[0]); N.sort((a, b) => tn9.indexOf(a.nhom) - tn9.indexOf(b.nhom));
  const thu = N.map(n => n.id); V.sort((a, b) => thu.indexOf(a.nh) - thu.indexOf(b.nh));
})();
