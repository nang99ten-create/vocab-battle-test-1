/* KỸ SƯ ĐIỆN: gom các nhánh mới vào danh sách việc và sắp thứ tự học. Mỗi tệp nội dung tự để sẵn danh sách của mình (KD.GD.L, ...), tệp này xếp nhánh và chèn việc. */
(function () {
  'use strict';
  const KD = window.KD, v = KD.v2, N = KD.NHANH, V = KD.VIEC, chen = (n, sau) => { const i = N.findIndex(q => q.id === sau); N.splice(i + 1, 0, n); };
  chen({ id: 'gd', ten: v('Điện trong nhà mình', '自宅の電気'), ta: v('Những việc nhà nào cũng gặp: thay bóng, thay ổ cắm, sửa quạt, máy lạnh, bình nóng lạnh. Lần đầu chọn "Dẫn từng bước", lần sau chọn "Tự làm".', 'どの家にもある作業:電球、コンセント、扇風機、エアコン、給湯器。初回は「手順ガイド」、次は「自力」で。') }, 'hv');
  for (const k of ['GD', 'CAD', 'KH', 'SC', 'TM']) if (KD[k]) V.push(...KD[k].L);
  const thu = N.map(n => n.id); V.sort((a, b) => thu.indexOf(a.nh) - thu.indexOf(b.nh));
})();
