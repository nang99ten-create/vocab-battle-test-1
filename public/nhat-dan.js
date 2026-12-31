/* LINH DẪN ĐƯỜNG (Sống ở Nhật): lúc nào người chơi cũng biết phải làm gì tiếp.
 * - Mỗi nhiệm vụ mới Linh nhắn một tin (NHIEM[i].tin). Tin cũ xem lại trong Sổ tay, trang Tin nhắn.
 * - Nút "Đi đâu?" (phím G): việc đang làm, còn bao xa, và những việc khác làm được ngay lúc này. Chọn việc nào thì đường tới đó sáng lên.
 * - Vệt mũi tên sáng trên mặt đường chỉ lối đi. Vài chặng đầu Linh đi trước dẫn đường và giới thiệu phố.
 * NhatDan(X) trả { buoc, moi, bang, nd, dan, dich } */
window.NhatDan = function (X) {
  'use strict'; const T = window.T3, L = window.NhatLoi, { el, nut, ruby } = X, { hypot, min, max, atan2, sin, cos, floor, round, abs } = Math; const N = 30; let IM = null, D = null, tLai = 0, tMoi = 0, tuChon = null, dan = null, noiCuoi = 0; const DAT = new Set(), mt = new T.Matrix4(), q4 = new T.Quaternion(), ep = new T.Vector3(1, 1, 1), vt = new T.Vector3(), tr = new T.Vector3(0, 1, 0);

  /* ---------- đích đang nhắm ---------- */
  const dich = () => { if (tuChon) { const c = tuChon.f(); if (c) return { x: c.x, z: c.z, ten: tuChon.ten }; tuChon = null; } const d = X.dichNV(); if (d) return d; const v = X.DOI.dich()[0]; return v ? v.c : null; };
  function dungIM() { const a = new T.Shape(); a.moveTo(-.3, -.16); a.lineTo(0, .16); a.lineTo(.3, -.16); a.lineTo(.3, .06); a.lineTo(0, .38); a.lineTo(-.3, .06); const g = new T.ShapeGeometry(a); g.rotateX(-Math.PI / 2); g.rotateY(Math.PI); IM = new T.InstancedMesh(g, new T.MeshBasicMaterial({ color: '#ffb224', transparent: true, opacity: .82, depthWrite: false, side: T.DoubleSide, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 }), N); IM.frustumCulled = false; IM.renderOrder = 3; IM.count = 0; X.M.canh.add(IM); }
  /* rải điểm đều trên đường đi */ const rai = L9 => { const R = []; let du = 0; for (let i = 1; i < L9.length; i++) { const [a, b] = L9[i - 1], [c, d] = L9[i], l = hypot(c - a, d - b); if (l < .01) continue; for (let t = du; t < l; t += 1.3) R.push([a + (c - a) * t / l, b + (d - b) * t / l, atan2(c - a, d - b)]); du = (Math.ceil((l - du) / 1.3) * 1.3 + du) - l; } return R; };
  function duong(dt, t9) {
    if (!IM) dungIM(); const S = X.S, P = X.P, c = X.chay && !X.K && !X.TH9 && !X.GV && S.chiduong !== 0 ? dich() : null; if (!c || hypot(P.x - c.x, P.z - c.z) < 3.2) { IM.count = 0; if (c && tuChon) { tuChon = null; } D = null; return; }
    tLai -= dt; const xa = D ? D.R.reduce((m, r) => min(m, hypot(r[0] - P.x, r[1] - P.z)), 99) : 99; if (!D || D.x !== c.x || D.z !== c.z || (xa > 3 && tLai < 0)) { if (tLai > 0 && D && D.x === c.x) return; tLai = 1.1; const L9 = X.VLY.tim(P.x, P.z, c.x, c.z); D = { x: c.x, z: c.z, R: rai(L9 && L9.length > 1 ? [[P.x, P.z], ...L9.slice(1)] : [[P.x, P.z], [c.x, c.z]]) }; }
    let k0 = 0, b = 99; D.R.forEach((r, i) => { const d = hypot(r[0] - P.x, r[1] - P.z); if (d < b) { b = d; k0 = i; } }); let n = 0; for (let i = k0 + 1; i < D.R.length && n < N; i++) { const r = D.R[i], s = max(.25, 1 - n / N * .6) * (1 + .22 * sin(t9 * 5 - n * .7)); vt.set(r[0], X.W.cao(r[0], r[1]) + .19, r[1]); q4.setFromAxisAngle(tr, r[2]); ep.set(s, 1, s); IM.setMatrixAt(n++, mt.compose(vt, q4, ep)); } IM.count = n; IM.instanceMatrix.needsUpdate = true;
  }

  /* ---------- Linh đi trước dẫn đường ---------- */
  function linhDan(dt) {
    const b = X.buocNV(), n = X.NG.linh; if (!n) return; if (!b || !b.dan || X.GV) { if (dan) { dan = null; n.dan = 0; n.st.v = 0; } return; } if (X.K || X.TH9) { n.st.v = 0; return; } const c = X.dichNV(), P = X.P; if (!c) return; if (!dan) { dan = { t: 1 }; n.dan = 1; n.di = null; n.dg = null; } const d = hypot(P.x - n.x, P.z - n.z), e = hypot(c.x - n.x, c.z - n.z), pe = hypot(c.x - P.x, c.z - P.z);
    if (d > 40) { const Q = X.VLY.tim(P.x, P.z, c.x, c.z), q = Q && Q[min(Q.length - 1, 2)]; if (q) { [n.x, n.z] = X.W.di(q[0], q[1], .3); n.dg = null; } } dan.t -= dt; if (e < 2.6 || (d > 8 && pe > e - 2)) { n.st.v = 0; const g = atan2(P.x - n.x, P.z - n.z); n.ry += Math.atan2(sin(g - n.ry), cos(g - n.ry)) * min(1, dt * 5); if (d > 8 && dan.t < 0) { dan.t = 7; loi(n, 'こっちだよ！', 'Lối này nè!'); } return; }
    const h = X.VLY.theo(n, c.x, c.z, dt, 1.6); if (h && (h[0] || h[1])) { const v = X.VLY.di(n, h[0], h[1], pe < e ? 4.6 : d < 4.5 ? 3 : 2.1, dt); n.ry = atan2(h[0], h[1]); n.st.v = v; } else n.st.v = 0;
    if (dan.t < 0 && d < 9) for (const id in L.DANLOI || {}) { if (DAT.has(id)) continue; const q = X.W.DIEM[id]; if (q && hypot(q.x - n.x, q.z - n.z) < 9) { DAT.add(id); dan.t = 5.5; loi(n, ...L.DANLOI[id]); break; } }
  }
  const loi = (n, ja, vi) => { X.bong(n, ja, vi); X.noi(ja, n.d.giong); };

  /* ---------- tin nhắn ---------- */
  const nvId = id => L.NHIEM.find(q => q.id === id);
  function moi() { const S = X.S, q = X.nv(); if (!q || !X.chay || X.TH9 || X.MN || X.khoa || X.K || S.tinDa === q.id) return; S.tinDa = q.id; tuChon = null; if (!q.tin) return; S.tn = [...(S.tn || []).filter(i => i !== q.id), q.id].slice(-80); X.coLuu(); X.AM.the(); baoTin(q); }
  function baoTin(q) { const o = X.O.querySelector('.sntin'); if (o) o.remove(); const e = el('div', 'sntin'), t = q.tin[0], b = nut('', () => { bo9(); bang(); }); b.append(anh(), el('span', 'sntinb')); const c = b.lastChild; c.append(el('b', '', 'Linh nhắn tin'), ruby(t[0]), el('small', '', X.thay(t[1]))); e.append(b); X.U.H.append(e); X.O.classList.add('cotin'); const bo9 = () => { e.remove(); if (!X.O.querySelector('.sntin')) X.O.classList.remove('cotin'); }; setTimeout(bo9, window.__sndung ? 50 : 9000); }
  const anh = () => { const c = el('i', 'snava', 'リ'); c.lang = 'ja'; return c; }, bongTin = t => { const q = el('div', 'snbt9'), b = el('div'); b.append(ruby(t[0]), el('small', '', X.thay(t[1]))); q.append(b, nut('♪', () => X.noi(t[0], L.NGUOI.linh.giong), 'snloa')); return q; };
  function nd(n) { const S = X.S, D9 = (S.tn || []).map(nvId).filter(q => q && q.tin).reverse(); if (!D9.length) return n.append(el('p', '', 'Chưa có tin nhắn nào.')); const u = el('div', 'sntins'); for (const q of D9.slice(0, 30)) { const h = el('div', 'sntn9'); h.append(el('em', '', `${X.thay(q.ten)}`)); const d = el('div', 'sntnd'); d.append(anh()); const c = el('div'); q.tin.forEach(t => c.append(bongTin(t))); d.append(c); h.append(d); u.append(h); } n.append(u); }

  /* ---------- bảng "Đi đâu tiếp?" ---------- */
  function goiY() {
    const S = X.S, R = [], P = X.K ? { x: S.x, z: S.z } : X.P, xa = c => round(hypot(P.x - c.x, P.z - c.z)), them = (ten, phu, f, uu = 0) => { const c = f(); if (c) R.push({ ten, phu, f, c, xa: xa(c), uu }); }; for (const s of X.dsSK()) if (X.skMo(s)) them(s.ten, 'chuyện trong phố hôm nay', () => (s.nguoi || s.ngdon ? s : X.choNguoi(s.ai)), 1); for (const { q, b } of X.DOI.dang()) them(b.ta, 'việc nhờ đang làm', () => { const v = X.DOI.dich().find(v => v.q.id === q.id); return v && v.c; }, 1);
    let k = 0; for (const id in X.NG) if (k < 3 && !X.NG[id].an && X.DOI.coViec(id)) { k++; them(`${L.NGUOI[id].vn} có việc nhờ`, 'nhận việc mới', () => X.choNguoi(id)); } if (S.khoe < 45) them('Ăn gì đó cho lại sức', 'quán cơm bò, ramen, cửa hàng tiện lợi', () => X.W.DIEM.ramen); if (S.gio >= 19) them('Về phòng trọ ngủ', 'sang ngày mới', () => X.W.DIEM.tro, 1); if (!S.hom.ca) them(S.nv.i > 2 ? 'Đi làm thêm một ca' : 'Ghé cửa hàng tiện lợi', 'kiếm tiền và luyện nghe số', () => X.W.DIEM.mart);
    const la = Object.keys(X.NG).filter(id => !X.NG[id].an && !(S.ch && S.ch[id]) && L.CHUYEN[id]).map(id => [id, X.choNguoi(id)]).filter(q => q[1]).sort((a, b) => hypot(P.x - a[1].x, P.z - a[1].z) - hypot(P.x - b[1].x, P.z - b[1].z))[0]; if (la) them(`Làm quen với ${L.NGUOI[la[0]].vn}`, L.NGUOI[la[0]].ta, () => X.choNguoi(la[0])); return R.sort((a, b) => b.uu - a.uu || a.xa - b.xa).slice(0, 6);
  }
  function bang() {
    if (X.TH9 || X.khoa || !X.chay) return; const S = X.S, m = X.man('sndan9'), h = el('div', 'snhop'), q = X.nv(), b = X.buocNV(), d = el('div', 'sndau'); d.append(el('h2', '', 'Đi đâu tiếp?'), nut('Đóng', X.dongMan, 'snphu')); h.append(d); const P = X.K ? { x: S.x, z: S.z } : X.P;
    if (q && b) { const c = X.dichNV(), t = el('div', 'sntnd'), g = el('div'); t.append(anh(), g); (q.tin || []).forEach(x => g.append(bongTin(x))); if (q.tin) h.append(t); const v = el('div', 'snthe'); v.append(el('small', '', `${X.tenChuong(q)}: ${X.thay(q.ten)}`), el('b', '', X.thay(b.ta)), el('p', '', X.K ? 'Ra khỏi phòng rồi đi theo mũi tên vàng trên mặt đường.' : c ? `Còn ${round(hypot(P.x - c.x, P.z - c.z))} m. Đi theo mũi tên vàng trên mặt đường.` : 'Làm ngay tại chỗ.')); v.append(nut('Đi việc này', () => { tuChon = null; S.chiduong = 1; X.dongMan(); }, 'snchinh')); h.append(v); }
    else { const t = el('div', 'sntnd'), g = el('div'); t.append(anh(), g); g.append(bongTin(S.nv.i >= L.NHIEM.length ? ['{好|す}きなように{過|す}ごしてね。', 'Cứ sống theo ý bạn thích nhé.'] : ['{今日|きょう}はゆっくりしてね。{続|つづ}きは{明日|あした}！', 'Hôm nay cứ thong thả nhé. Mai mình đi tiếp!'])); h.append(t); }
    const G = goiY(); if (G.length) { h.append(el('h3', '', q ? 'Hoặc làm việc khác' : 'Hôm nay làm gì?')); const u = el('div', 'sngy9'); for (const g of G) { const n = nut('', () => { tuChon = g; S.chiduong = 1; X.dongMan(); X.toast(`Chỉ đường tới: ${g.ten}`, 2.6); }); n.append(el('b', '', g.ten), el('small', '', `${g.phu}, ${g.xa} m`)); u.append(n); } h.append(u); }
    h.append(nut(S.chiduong === 0 ? 'Bật mũi tên chỉ đường' : 'Tắt mũi tên chỉ đường', () => { S.chiduong = S.chiduong === 0 ? 1 : 0; X.coLuu(); bang(); }, 'snphu')); m.append(h);
  }
  function buoc(dt, t9) { linhDan(dt); duong(dt, t9); tMoi -= dt; if (tMoi < 0) { tMoi = .5; moi(); } void noiCuoi; }
  return { buoc, moi, bang, nd, dich, goiY, chon(q) { tuChon = q; }, get dan() { return dan; }, get IM() { return IM; }, get D() { return D; }, bo() { tuChon = null; D = null; dan = null; } };
};
