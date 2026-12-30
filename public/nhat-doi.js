/* ĐỜI THƯỜNG Ở HINATA (Sống ở Nhật): chọn chuyện để nói, câu chào theo giờ và theo mùa, bắt chuyện với người qua đường, nghe lỏm hai người nói chuyện, việc nhờ của hàng xóm.
 * NhatDoi(X) nhận các hàm của song-nhat.js. Lời thoại nằm ở nhat-loi2.js. S.phu = { mã việc: đang ở bước mấy }, S.phuXong = [mã], S.duong = người đường nào vừa gặp. */
window.NhatDoi = function (X) {
  'use strict'; const L = window.NhatLoi, { el, nut, ruby, boc, xao, toast, hopMung, cong, luu, noi, thoai, chonViec, bong, hat, mua9, AM } = X, { hypot, min, max, atan2, random, floor, abs, sin, cos } = Math;
  const NHOM = { linh: 'than', kenta: 'than', sakura: 'than', haruto: 'than', rina: 'than', pokke: 'than', tanaka: 'gia', gen: 'gia', watanabe: 'gia', maruyama: 'gia', uo: 'gia', hotaru: 'gia' }, buoi = () => { const g = X.S.gio; return g < 11 ? 'sang' : g < 18 ? 'ngay' : 'toi'; }, luc = k => !k || (k === 'mua' ? X.W.mua === 1 : k === 'nang' ? !X.W.mua && X.S.gio < 18 : k === buoi() || k === mua9(X.S.ngay));
  const S9 = () => { const S = X.S; S.phu = S.phu || {}; S.phuXong = S.phuXong || []; S.duong = S.duong || []; if (S.hom) { S.hom.nghe = S.hom.nghe || []; S.hom.duong = S.hom.duong || 0; } return S; };

  /* ---------- câu chào ---------- */
  function cauChao(id) { const C = L.CHAO[NHOM[id] || 'lich'], D = [...C[buoi()]], m = X.W.mua === 1 ? C.mua : C[mua9(X.S.ngay)]; if (m && random() < .4) return boc(m); return boc(D); }
  const cauVe = id => boc(L.CHAO[NHOM[id] || 'lich'].ve);
  function chiaTay(n) { if (!n || !n.m || X.K) return; const c = cauVe(n.id); bong(n, c[0], c[1]); }

  /* ---------- chọn chuyện để nói: chuyện chưa kể thì đưa ra trước, thân hơn mới có chuyện riêng ---------- */
  async function chuDe(n, t) {
    const S = X.S, B = L.CHUYEN[n.id], TD = L.TD[n.id] || [], da = S.ch[n.id] || (S.ch[n.id] = []), hop = i => B[i][0] <= t; let co = B.map((_, i) => i).filter(i => hop(i) && !da.includes(i)); if (!co.length) { S.ch[n.id] = da.slice(-3); co = B.map((_, i) => i).filter(i => hop(i) && !S.ch[n.id].includes(i)); if (!co.length) co = [0]; }
    const cu = co.filter(i => !TD[i]), moi = co.filter(i => TD[i]), D = [...(cu.length ? [cu[0]] : []), ...xao(moi)].slice(0, 3); let i = D[0]; if (D.length > 1) { const k = await chonViec(n, [...D.map(i => ['c' + i, TD[i] || 'Hỏi thăm']), ['', 'Để lúc khác']], null, 'Nói chuyện gì đây?'); if (!k) return -1; i = +k.slice(1); } S.ch[n.id].push(i); return i;
  }

  /* ---------- người qua đường ---------- */
  async function noiDuong(q) {
    const S = S9(); if (q.ng9 === S.ngay) return 0; const D = L.DUONG.map((d, i) => i).filter(i => { const d = L.DUONG[i]; return (d.loai === 'ai' ? q.loai !== 'be' : d.loai === q.loai) && luc(d.khi) && !S.duong.includes(i); }); if (!D.length || random() < .15) return 0;
    const i = boc(D), d = L.DUONG[i]; q.ng9 = S.ngay; S.duong = [...S.duong, i].slice(-14); q.tc = 1; q.noi = 0; const st = q.st; q.st = { dang: 'dung', v: 0 }; const ai = { get x() { return q.x; }, get z() { return q.z; }, m: q.m, st: q.st, d: { ten: d.ten, vn: d.vn, giong: q.giong } };
    try { await thoai(d.loi, ai); } finally { q.tc = 0; q.st = st; } cong({ quen: 3 }); const k = 'd' + i; if (!S.hom.noi.includes(k)) S.hom.noi.push(k); S.hom.duong++; X.xetNgay(); luu(); return 1;
  }
  /* người đi đường tự lẩm bẩm khi mình đi ngang */
  let cho = 6; function tuNoi(dt) { cho -= dt; if (cho > 0) return; cho = 6 + random() * 8; const D = X.QD.filter(q => q.m.g.visible && !q.bong9 && !q.tc && !q.noi && (d => d > 2.4 && d < 13)(hypot(X.P.x - q.x, X.P.z - q.z))); if (!D.length) return; const q = boc(D), c = boc(L.QUA.filter(c => luc(c[2]))); bong(q, c[0], c[1]); }

  /* ---------- hai người đứng nói chuyện: lại gần thì thấy bong bóng, bấm E để nghe kỹ ---------- */
  const CHO2 = [[-9.6, -67.5, .4], [11.4, -56, 1.2], [-39.5, 71.4, 0], [-53, 68.7, .3], [6.1, 21.8, 1.57], [-21.2, 6.1, 0], [23.4, -6, 0], [48.6, 6.1, 0], [55, 48.6, .5], [-31, 45.4, 0], [43.6, -6, 0], [-6.1, 52, 1.57], [30, 58, .8], [-79.5, -46, .2]]; let CAP2 = [], NG2 = [], bu9 = '';
  function datCap() {
    const S = S9(), k = S.ngay + buoi() + X.W.mua; if (!S.hom || bu9 === k) return; bu9 = k; const n = [1, 2, 3][X.muc], r = hat('cap' + k); while (NG2.length < n * 2) { const o = X.taoNguoi(() => random(), NG2.length % 2 ? 1 : 0), m = X.NN.dung(o); X.M.canh.add(m.g); NG2.push({ m, o, x: 0, z: 0, ry: 0, st: { dang: 'dung' }, giong: [o.gia ? .85 : o.nu ? 1.15 : .88, 1, o.nu ? 1 : 0], phase: random() * 6 }); }
    const tron = D => D.map(v => [r(), v]).sort((a, b) => a[0] - b[0]).map(v => v[1]), T = tron(L.NGHE.map((_, i) => i).filter(i => luc(L.NGHE[i].khi) && !S.hom.nghe.includes(i))), C = tron(CHO2); CAP2 = []; for (let i = 0; i < n && i < T.length; i++) { const [x, z, a] = C[i], A = NG2[i * 2], B = NG2[i * 2 + 1], c = cos(a) * .62, s = sin(a) * .62; for (const [q, e] of [[A, 1], [B, -1]]) { const [X9, Z9] = X.W.di(x + c * e, z - s * e, .3); q.x = X9; q.z = Z9; } A.ry = atan2(B.x - A.x, B.z - A.z); B.ry = atan2(A.x - B.x, A.z - B.z); CAP2.push({ i: T[i], A, B, x: (A.x + B.x) / 2, z: (A.z + B.z) / 2, c: 0, t: 1, D: L.NGHE[T[i]].loi.filter(s => s[0] === 'n') }); }
    NG2.forEach((q, i) => { q.dung9 = i < CAP2.length * 2; });
  }
  function buocCap(dt) {
    for (const q of NG2) { const d = hypot(X.P.x - q.x, X.P.z - q.z), v = q.dung9 && !X.K && d < 60; q.m.g.visible = v; if (!v) continue; q.m.g.position.set(q.x, X.W.cao(q.x, q.z), q.z); q.m.g.rotation.y = q.ry; q.m.bong(d < 20); const mua = X.W.mua === 1; if (mua && !q.o9) { q.o9 = X.oDu(boc(['#e8e8f0', '#3a6ab8', '#e87a9a', '#2a2a32', '#f0c84a'])); q.m.g.add(q.o9); } if (q.o9) q.o9.visible = mua; if (!q.st9) q.st.dang = mua ? 'o' : 'dung'; if (!q.st9) { q.st.noi = q.bong && q.bong.t > .8 ? 1 : 0; } if (d < 34) q.m.dat(q.st, dt); }
    for (const c of CAP2) { if (X.K || X.TH9) continue; const d = hypot(X.P.x - c.x, X.P.z - c.z); if (d > 10) { c.c = 0; c.t = .6; continue; } c.t -= dt; if (c.t > 0) continue; if (c.c >= c.D.length) { c.c = 0; c.t = 5; continue; } const s = c.D[c.c++], q = s[4] ? c.B : c.A; bong(q, s[1], s[2]); q.st.net = s[3] || null; c.t = 2.4 + s[1].replace(/\{[^|]+\|([^}]+)\}/g, '$1').length * .14; }
  }
  async function nghe(c) { const S = S9(), d = L.NGHE[c.i], g = q => ({ get x() { return c.x; }, get z() { return c.z; }, m: q.m, st: q.st, d: { ten: q === c.A ? 'A' : 'B', vn: q === c.A ? (q.o.nu ? 'Người thứ nhất' : 'Người thứ nhất') : 'Người thứ hai', giong: q.giong } }), a = g(c.A), b = g(c.B); c.A.st9 = c.B.st9 = 1; let r = 0; try { r = await thoai([['v', `Bạn đứng gần, nghe được câu chuyện: ${d.ten.toLowerCase()}.`], ...d.loi], a, { hai: [a, b] }); } finally { c.A.st9 = c.B.st9 = 0; } if (!S.hom.nghe.includes(c.i)) { S.hom.nghe.push(c.i); cong({ quen: 4, ...(r ? { yen: 100 } : {}) }); } luu(); }

  /* ---------- việc nhờ: nhiều bước, giữ được ba việc cùng lúc ---------- */
  const viec = id => L.PHU.find(q => q.id === id), dang = () => Object.keys(S9().phu).map(id => ({ q: viec(id), b: viec(id) && viec(id).buoc[X.S.phu[id]] })).filter(v => v.b), coViec = id => { const S = S9(); if (Object.keys(S.phu).length >= 3 || (S.nv.i === 0 && S.ngay < 2)) return null; return L.PHU.find((q, i) => q.ai === id && !S.phu[q.id] && S.phu[q.id] !== 0 && !S.phuXong.includes(q.id) && X.soTim(id) >= q.tim && S.ngay >= 1 + floor(i / 2)) || null; };
  function xong(q) { const S = S9(); S.phu[q.id]++; const b = q.buoc[S.phu[q.id]]; if (!b) { delete S.phu[q.id]; S.phuXong.push(q.id); const t = q.thuong; AM.xong(); hopMung('Xong việc nhờ', q.ten, [t.yen && '+' + X.tien(t.yen), t.quen && `+${t.quen} điểm quen phố`].filter(Boolean)); cong(t); } else { AM.dung(3); toast(b.ta, 3.6); } X.veViec(); luu(); xetMua(); }
  /* đủ đồ thì qua bước */ function xetMua() { for (const { q, b } of dang()) if (b.k === 'mua' && b.ds.every(d => X.S.do[d])) { toast('Mua đủ rồi!', 2.4, 'len'); xong(q); return; } }
  /* gặp một người: có bước nào của việc nhờ dành cho người này không */
  async function gap(n) { for (const { q, b } of dang()) { if (b.ai !== n.id) continue; if (b.k === 'noi') { await thoai(b.loi, n); xong(q); return 1; } if (b.k === 'dua' && b.ds.every(d => X.S.do[d])) { b.ds.forEach(d => { if (!--X.S.do[d]) delete X.S.do[d]; }); await thoai(b.loi, n); xong(q); return 1; } } return 0; }
  async function nhan(n) { const q = coViec(n.id); if (!q) return; await thoai(q.buoc[0].loi, n); X.S.phu[q.id] = 0; toast(`Việc nhờ: ${q.ten}`, 3.4, 'len'); xong(q); }
  const choB = b => { if (b.k === 'noi' || b.k === 'dua') return X.choNguoi(b.ai); if (b.k === 'mua') { const d = b.ds.find(d => !X.S.do[d]), c = X.W.DIEM[d ? L.DO[d][4] : b.o]; return c && { x: c.x, z: c.z }; } const c = X.W.DIEM[b.d]; return c && { x: c.x, z: c.z }; }, dich = () => dang().map(({ q, b }) => ({ q, b, c: choB(b) })).filter(v => v.c), giu = () => dang().flatMap(({ b }) => b.ds || []);
  /* chỗ cần tới: đứng gần thì bấm E */ const gan = xet => { for (const { q, b, c } of dich()) if (b.k === 'toi') { const d = hypot(X.P.x - c.x, X.P.z - c.z); if (d < 3.4) xet(d, { ten: `Việc nhờ: ${q.ten}`, f: async () => { await thoai(b.loi, null); xong(q); } }, 1.6); } for (const c of CAP2) { const d = hypot(X.P.x - c.x, X.P.z - c.z); if (d < 2.9) xet(d, { ten: X.S.hom.nghe.includes(c.i) ? 'Nghe lại họ nói chuyện' : 'Nghe họ nói chuyện', f: () => nghe(c) }, .2); } };
  function ve(v) { const D = dang(); if (!D.length) return; const u = el('div', 'snnv phu viec2'); u.append(el('small', '', 'Việc nhờ')); for (const { b } of D) { const p = el('p', '', b.ta); if (b.k === 'mua') for (const d of b.ds) { const s = el('span', 'sndo9' + (X.S.do[d] ? ' xong' : '')); s.append(ruby(L.DO[d][0])); p.append(' ', s); } u.append(p); } v.append(u); }
  function soTay(n) { const S = S9(), D = dang(); n.append(el('h3', '', 'Việc nhờ')); if (!D.length) n.append(el('p', '', S.phuXong.length >= L.PHU.length ? 'Bạn đã giúp hết mọi người trong phố.' : 'Người quen có việc nhờ thì trên đầu họ hiện chữ "Có việc nhờ". Lại nói chuyện để nhận.')); for (const { q, b } of D) { const h = el('div', 'snthe'), o = el('button', 'snphu', 'Bỏ việc này'); o.type = 'button'; o.onclick = () => { delete S.phu[q.id]; luu(); X.veViec(); X.moSo('viec'); }; h.append(el('b', '', q.ten), el('p', '', b.ta), el('small', '', `Bước ${S.phu[q.id] + 1} trên ${q.buoc.length}`), o); n.append(h); } if (S.phuXong.length) n.append(el('p', '', `Đã giúp xong ${S.phuXong.length} trên ${L.PHU.length} việc.`)); }
  function buoc(dt) { buocCap(dt); if (X.K || X.TH9 || !X.chay) return; tuNoi(dt); }
  return { cauChao, chiaTay, chuDe, noiDuong, datCap, buoc, gap, coViec, nhan, xetMua, dich, giu, gan, ve, soTay, dang, get CAP2() { return CAP2; }, get NG2() { return NG2; }, bo() { NG2.forEach(q => X.M && X.M.canh.remove(q.m.g)); NG2 = []; CAP2 = []; bu9 = ''; } };
};
