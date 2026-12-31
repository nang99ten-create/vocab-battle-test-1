/* NHỮNG CHỖ LÀM ĐƯỢC VIỆC GÌ ĐÓ (Sống ở Nhật): xe buýt, giặt đồ, máy rút tiền, karaoke, suối nóng, ca làm ở công ty, đền Inari...
 * Lời ở NhatLoi.LAM[mã] = [bài 1, bài 2...], mỗi lần ghé thì sang bài kế. Sinh từ tools/nhat-nam/lam.txt. */
window.NhatLam = function (X) {
  'use strict'; const L = window.NhatLoi, bai = id => { const S = X.S, B = L.LAM[id] || [], k = ((S.lam = S.lam || {})[id] || 0); S.lam[id] = k + 1; return B[k % B.length] || []; }, mot = (id, k) => { const S = X.S; S.hom.lam = S.hom.lam || {}; if (S.hom.lam[id] >= (k || 1)) return 0; S.hom.lam[id] = (S.hom.lam[id] || 0) + 1; return 1; }, du = n => { if (X.S.yen >= n) return 1; X.toast(`Không đủ ${X.tien(n)}.`, 2.4); return 0; }, noi = (id, n) => X.thoai(bai(id), n || null);
  const BEN = [['bus', 'Trước ga và phố cũ'], ['bus3', 'Phố cũ phía nam, gần trường và công viên'], ['bus2', 'Khu mới Shinmachi'], ['bus4', 'Trung tâm mua sắm Kawaminami, bên kia sông'], ['bus5', 'Bờ biển Kawaminami'], ['bus6', 'Phố dốc, chân đồi']], cho = id => X.W.DIEM[id];
  async function bus(id) { const V = BEN.filter(b => b[0] !== id && cho(b[0])).map(([k, t]) => [k, t, '220 yên']); const k = await X.chonViec(null, [...V, ['', 'Thôi, đi bộ']], null, 'Xe buýt này đi đâu? Chọn bến muốn tới.'); if (!k || !du(220)) return; await noi('bus'); X.cong({ yen: -220 }); await X.moMan(() => { const c = cho(k); if (c.z > 96) X.W.dungKhu(c.x, c.z, 1); const [x, z] = X.W.di(c.x, c.z, .3); X.P.x = x; X.P.z = z; X.P.y = X.W.cao(x, z); X.P.goc = c.ry || 0; X.CAM.y = X.P.goc + Math.PI; X.CAM.bat = 1; X.S.gio = Math.min(23.8, X.S.gio + .3); }); X.toast(`Đã tới bến: ${BEN.find(b => b[0] === k)[1]}`, 3); }
  const DAT = {
    bus: () => bus('bus'), bus2: () => bus('bus2'), bus3: () => bus('bus3'), bus4: () => bus('bus4'), bus5: () => bus('bus5'), bus6: () => bus('bus6'),
    async giat() { if (!du(300)) return; await noi('giat'); X.cong({ yen: -300, quen: mot('giat') ? 5 : 0 }); X.S.gio += .5; },
    async atm() { await noi('atm'); if (mot('atm')) X.cong({ quen: 5 }); },
    async hat() { if (!du(400)) return; await noi('hat'); X.cong({ yen: -400 }); const r = await X.choi('trong', { n: 16 }); if (r && !r.bo) { X.hopMung('Karaoke', `${Math.min(100, 62 + r.dung * 2)} điểm`, [`Bắt nhịp đúng ${r.dung}, sai ${r.sai}`], r.sao); X.cong({ khoe: 18, quen: 3 + r.sao }); } X.S.gio = Math.min(23.8, X.S.gio + 1); },
    async onsen() { if (!du(600)) return; await noi('onsen'); X.cong({ yen: -600, khoe: 100, quen: mot('onsen') ? 6 : 0 }); X.S.gio = Math.min(23.8, X.S.gio + 1); },
    async kaisha() { if (!X.daQua('c11_2')) return X.thoai([['v', 'Đây là bàn làm việc của nhân viên công ty. Khi nào được nhận vào làm thì bạn sẽ ngồi ở đây.']], null); return X.lamViec('kaisha', X.NG.nishi); },
    async inari() { if (!mot('inari')) return X.thoai([['v', 'Hôm nay bạn đã khấn ở đây rồi.']], null); await noi('inari'); X.cong({ quen: 6, khoe: 8 }); }
  }; for (const id of ['gasu', 'hoikuen', 'manshon', 'juku']) DAT[id] = async () => { await noi(id); if (mot(id)) X.cong({ quen: 5 }); };
  /* một ca ở công ty: bốn tình huống nối nhau, tính sao theo số câu nói đúng ngay lần đầu */
  async function ca(n) { let d = 0, t = 0; for (let i = 0; i < 4; i++) { const b = bai('kaisha'); t += b.filter(s => s[0] === 'h' || s[0] === 'q').length; d += await X.thoai(b, n, { quen: 0 }); } const k = t ? d / t : 1; return { sao: k > .88 ? 3 : k > .6 ? 2 : k > .3 ? 1 : 0, dung: d, sai: Math.max(0, t - d) }; }
  return { lam: id => (DAT[id] ? DAT[id]() : null), ca };
};
