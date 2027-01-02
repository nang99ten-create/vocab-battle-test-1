/* NHỮNG CHỖ LÀM ĐƯỢC VIỆC GÌ ĐÓ (Sống ở Nhật): xe buýt, giặt đồ, máy rút tiền, karaoke, suối nóng, ca làm ở công ty, đền Inari...
 * Lời ở NhatLoi.LAM[mã] = [bài 1, bài 2...], mỗi lần ghé thì sang bài kế. Sinh từ tools/nhat-nam/lam.txt. */
window.NhatLam = function (X) {
  'use strict'; const L = window.NhatLoi, bai = id => { const S = X.S, B = L.LAM[id] || [], k = ((S.lam = S.lam || {})[id] || 0); S.lam[id] = k + 1; return B[k % B.length] || []; }, mot = (id, k) => { const S = X.S; S.hom.lam = S.hom.lam || {}; if (S.hom.lam[id] >= (k || 1)) return 0; S.hom.lam[id] = (S.hom.lam[id] || 0) + 1; return 1; }, du = n => { if (X.S.yen >= n) return 1; X.toast(`Không đủ ${X.tien(n)}.`, 2.4); return 0; }, noi = (id, n) => X.thoai(bai(id), n || null);
  const DAT = {
    async giat() { if (!du(300)) return; await noi('giat'); X.cong({ yen: -300, quen: mot('giat') ? 5 : 0 }); X.S.gio += .5; },
    async atm() { await noi('atm'); if (mot('atm')) X.cong({ quen: 5 }); },
    async hat() { if (!du(400)) return; await noi('hat'); X.cong({ yen: -400 }); const r = await X.choi('trong', { n: 16 }); if (r && !r.bo) { X.hopMung('Karaoke', `${Math.min(100, 62 + r.dung * 2)} điểm`, [`Bắt nhịp đúng ${r.dung}, sai ${r.sai}`], r.sao); X.cong({ khoe: 18, quen: 3 + r.sao }); } X.S.gio = Math.min(23.8, X.S.gio + 1); },
    async onsen() { if (!du(600)) return; await noi('onsen'); X.NHIP.tamRua(); X.cong({ yen: -600, khoe: 100, quen: mot('onsen') ? 6 : 0 }); X.S.gio = Math.min(23.8, X.S.gio + 1); },
    async kaisha() { if (!X.daQua('k1')) return X.thoai([['v', 'Đây là bàn làm việc ở công ty điện Hinata Densetsu. Chào anh Nishikawa trước rồi bạn sẽ ngồi ở đây.']], null); return X.lamViec('kaisha', X.NG.nishi); },
    async inari() { if (!mot('inari')) return X.thoai([['v', 'Hôm nay bạn đã khấn ở đây rồi.']], null); await noi('inari'); X.cong({ quen: 6, khoe: 8 }); }
  }; for (const id of ['gasu', 'hoikuen', 'manshon', 'juku']) DAT[id] = async () => { await noi(id); if (mot(id)) X.cong({ quen: 5 }); };
  /* xe buýt, tàu điện, thuê xe đạp: nhat-dilai.js */ for (const id of ['bus', 'bus2', 'bus3', 'bus4', 'bus5', 'bus6']) DAT[id] = () => X.DILAI.di('bus', id); for (const id of ['tau2', 'tau4', 'tau5']) DAT[id] = () => X.DILAI.di('tau', id); for (let i = 1; i < 10; i++) DAT['thue' + i] = () => X.DILAI.thue();
  /* một ca ở công ty: bốn tình huống nối nhau, tính sao theo số câu nói đúng ngay lần đầu */
  async function ca(n) { let d = 0, t = 0; for (let i = 0; i < 4; i++) { const b = bai('kaisha'); t += b.filter(s => s[0] === 'h' || s[0] === 'q').length; d += await X.thoai(b, n, { quen: 0 }); } const k = t ? d / t : 1; return { sao: k > .88 ? 3 : k > .6 ? 2 : k > .3 ? 1 : 0, dung: d, sai: Math.max(0, t - d) }; }
  /* một bài bất kỳ, trả [số câu đúng ngay, tổng số câu] */ async function dien9(id, n) { const b = bai(id), t = b.filter(s => s[0] === 'h' || s[0] === 'q').length; return [await X.thoai(b, n, { quen: 0 }), t]; }
  return { dien9, lam: id => (DAT[id] ? DAT[id]() : null), ca, bai: noi };
};
