/* TRÒ XEN KẼ của Đêm Săn Quỷ: sau màn 2 và màn 4 của mỗi cảnh có một trò ngắn 30 tới 45 giây, không mất máu, không tốn đạn, muốn bỏ qua cũng được.
 * dia: bắn đĩa bay mang đúng từ. cap: bắn hai tấm bảng là một cặp từ và nghĩa. ghep: bắn từng chữ để ghép thành từ. nghe: nghe đọc rồi bắn đúng từ. cua: chạy qua cánh cửa có nghĩa đúng.
 * Được 1 tới 3 sao: 1 sao có đồ và ngọc, 2 sao thêm đồ hiếm và đầy máu, 3 sao thêm một lượt chọn nâng cấp hiếm. Chơi chung thì cả phòng chơi cùng một trò, cùng đề, điểm gộp lại (xem phần CHƠI CHUNG MỘT TRÒ). */
window.BSTro = function (K) {
  'use strict'; const { T, HI, AM, DAO, R, chon, kep, el, nut, xao, sau } = K, { Mesh, Group, Color, Vector3: V3 } = T, PI = Math.PI, { sin, cos, min, max, hypot, ceil } = Math, g9 = () => K.G;
  const TRO = {
    dia: { ten: 'Bắn đĩa bay', ta: 'Trên cao hiện nghĩa. Đĩa bay ngang trời, mỗi đĩa một từ. Bắn trúng đĩa mang đúng từ trước khi nó rơi.', T: 40, can: [3, 6, 9], can9: () => [4, 7, 10], ta9: 'Ai bắn trúng trước cũng được điểm cho cả đội.' }, cap: { ten: 'Tìm cặp', ta: 'Bắn một tấm bảng có từ, rồi bắn tấm có nghĩa của từ đó. Ghép hết sáu cặp trước khi hết giờ.', T: 50, T9: 38, can: [3, 5, 6], can9: () => [3, 5, 6], ta9: 'Bạn chọn từ, mình bắn nghĩa của nó cũng thành một cặp.' },
    ghep: { ten: 'Ghép chữ', ta: 'Nhìn nghĩa trên cao rồi bắn từng ô chữ theo đúng thứ tự để ghép thành từ.', T: 50, can: [1, 3, 5], can9: () => [2, 4, 6], ta9: 'Chia nhau bắn từng chữ cho nhanh, nhớ đúng thứ tự.' }, nghe: { ten: 'Nghe rồi bắn', ta: 'Nghe đọc một từ rồi bắn tấm bảng viết từ đó. Bật loa lên nhé.', T: 42, can: [3, 6, 8], can9: () => [4, 7, 9], ta9: 'Ai nghe ra trước thì bắn.' }, cua: { ten: 'Chạy qua cửa', ta: 'Ba cánh cửa lao về phía bạn. Chạy ngang để đứng trước cánh cửa có nghĩa đúng của từ trên cao.', T: 60, can: [3, 5, 7], can9: n => [3, 5, 7].map(c => ceil(c * n * .9)), ta9: 'Mỗi người qua đúng cửa là thêm một điểm cho đội.' }
  }, IDT = Object.keys(TRO);
  let S = null, hang = [], NHOM = null, xongViec = null, DO9 = [];
  const chu = w => K.chuHoc(w), nhom = () => { if (!NHOM) { NHOM = new Group(); K.canh9.add(NHOM); } return NHOM; };
  /* lấy n từ đã biết hoặc đã gặp trong ván, không trùng nhau */
  const layTu = (n, ok = () => true) => { const L = [], w9 = new Set(); let q = 0; while (L.length < n && q++ < n * 9 + 20) { const m = K.TUM.nap(null, []), w = K.doi(m); if (!w || w9.has(w.w) || w9.has(w.n) || !ok(w)) continue; w9.add(w.w); w9.add(w.n); L.push(m); } return L; };
  const them = (o, q) => { const G = g9(), e = { an: 1, tro: 1, i: 0, id: 't' + (++G.dem), cau: [[0, 0, 0, .95]], x: 0, y: 3, z: -5, goc: 0, mau: 1, mauTD: 1, hien: 0, t: R(0, 9), flash: 0, D: { mu: '#e0a63a' }, vx: 0, vz: 0, nhap: 0, q, ...o }; G.Q.push(e); return e; };
  const boE = e => { if (e.chet) return; e.chet = 1; const G = g9(), i = G ? G.Q.indexOf(e) : -1; if (i >= 0) G.Q.splice(i, 1); traE(e); }, traE = e => { if (e.q.bang9) { e.q.g.scale.setScalar(1); e.q.VL.than.emissive.set('#000000'); K.traAn(e); } else { e.q.g.visible = false; (e.q.kho || []).push(e.q); } };
  const HAI = [[-.62, 0, 0, .8], [.62, 0, 0, .8]], bang = s => { const q = K.anGiay(); q.bang9 = 1; q.g.scale.setScalar(s); return q; };
  /* hình đĩa, ô chữ, cửa: dựng một lần rồi dùng lại */
  const KDIA = [], KO = [], VL = {}; const vl = () => { if (!VL.than) { VL.than = new T.MeshStandardMaterial({ vertexColors: true, roughness: .5, metalness: .1 }); VL.kim = new T.MeshStandardMaterial({ vertexColors: true, roughness: .3, metalness: .85 }); VL.sang = new T.MeshBasicMaterial({ vertexColors: true, toneMapped: false }); } return VL; };
  function hinhDia() { let q = KDIA.pop(); if (!q) { const H = HI.Gom(), g = new Group(), P = [[.001, .13], [.3, .12], [.52, .04], [.6, -.03], [.56, -.07], [.4, -.03], [.001, -.02]].map(p => new T.Vector2(...p)); H.them('than', new T.LatheGeometry(P, 32), { mau: '#e8622a' }); H.them('kim', new T.TorusGeometry(.59, .03, 8, 36), { rx: PI / 2, y: -.03, mau: '#ffd27a' }); H.them('than', new T.CylinderGeometry(.24, .28, .05, 24), { y: .12, mau: '#fff2d8' }); for (let i = 0; i < 6; i++) H.them('sang', new T.SphereGeometry(.045, 8, 6), { x: cos(i * 1.047) * .42, y: .085, z: sin(i * 1.047) * .42, mau: '#ffe27a' }); H.ra(vl(), g); q = { g, cao: .4, kho: KDIA }; nhom().add(g); } q.g.visible = true; return q; }
  function hinhO() { let q = KO.pop(); if (!q) { const H = HI.Gom(), g = new Group(); H.them('than', new T.RoundedBoxGeometry(1.02, 1.02, 1.02, 3, .1), { mau: '#4a2a63' }); for (const a of [-1, 1]) for (const b of [-1, 1]) { H.them('kim', new T.BoxGeometry(1.06, .06, .06), { y: a * .5, z: b * .5, mau: '#e2ab45' }); H.them('kim', new T.BoxGeometry(.06, 1.06, .06), { x: a * .5, z: b * .5, mau: '#e2ab45' }); H.them('kim', new T.BoxGeometry(.06, .06, 1.06), { x: a * .5, y: b * .5, mau: '#e2ab45' }); for (const c of [-1, 1]) H.them('sang', new T.SphereGeometry(.07, 10, 8), { x: a * .5, y: b * .5, z: c * .5, mau: '#ffe27a' }); } H.ra(vl(), g); q = { g, cao: 1, kho: KO }; nhom().add(g); } q.g.visible = true; return q; }
  let CUA = null; function hinhCua() { if (!CUA) { const H = HI.Gom(), g = new Group(), man = []; for (let i = 0; i < 4; i++) { const x = -9.6 + i * 6.4; H.them('than', new T.CylinderGeometry(.26, .32, 5, 16), { x, y: 2.5, mau: '#b3242e' }); H.them('kim', new T.CylinderGeometry(.36, .4, .4, 16), { x, y: .2, mau: '#3a3040' }); H.them('sang', new T.SphereGeometry(.3, 14, 10), { x, y: 5.25, mau: '#ffcf5a' }); } H.them('than', new T.BoxGeometry(21, .5, .6), { y: 4.7, mau: '#b3242e' }); H.them('kim', new T.BoxGeometry(22, .2, .8), { y: 5.02, mau: '#2b2436' }); H.ra(vl(), g); for (let i = 0; i < 3; i++) { const m = new Mesh(new T.PlaneGeometry(5.8, 4.4), new T.MeshBasicMaterial({ color: '#8a6aff', transparent: true, opacity: .26, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide, toneMapped: false })); m.position.set(-6.4 + i * 6.4, 2.25, 0); g.add(m); man.push(m); } nhom().add(g); CUA = { g, man }; } CUA.g.visible = true; return CUA; }

  /* ---------- câu hỏi trên cao, đồng hồ, sao ---------- */
  function hoi(nho, to) { const h = K.U.hoi; h.classList.remove('an', 'moi', 'lo'); h.querySelector('small').textContent = nho; h.querySelector('b').textContent = to; h.querySelector('b').dataset.w = ''; void h.offsetWidth; h.classList.add('moi'); }
  const soSao = (diem, can) => can.filter(c => diem >= c).length, saoCo = () => soSao(S.diem, S.can);
  function veSao() { const d = K.U.tro, can = S.can, n = saoCo(); d.classList.remove('an'); d.textContent = ''; for (let i = 0; i < 3; i++) d.append(el('i', i < n ? 'co' : '', '★')); d.append(el('span', '', (chung() ? 'Cả đội ' : '') + S.diem + ' / ' + (can[n] || can[2]))); if (n > (S.sao || 0)) { S.sao = n; AM.nhat(1); K.HU.songTron(g9().p.x, .1, g9().p.z, .4, 5, '#ffd76a', .5); } }

  /* ================= CHƠI CHUNG MỘT TRÒ =================
   * Cả phòng luôn chơi cùng một trò, cùng đề, cùng lúc, điểm tính chung. Máy chủ phòng cầm luật (S.luat = 1): ra đề, tính trúng, giữ đồng hồ.
   * Mỗi 0,24 giây chủ phòng gửi TOÀN BỘ tình trạng trò (chup), máy bạn dựng lại theo đó (nhan): rớt vài tin, vào trễ hay mất mạng một lúc vẫn khớp lại được.
   * Vật bay tính thẳng từ đồng hồ của vòng (S.g), nên máy nhanh máy chậm đều thấy cùng một chỗ. Chơi một mình thì chạy đúng các hàm này, chỉ là không gửi gì.
   * P: cuộc hẹn chơi trò sau màn P.phien. pha: gioi (bảng giới thiệu, chờ đủ người), dem, choi, ket, bo (cả phòng bỏ qua). Phiếu: 0 đang chọn nâng cấp, 1 đang xem, 2 chơi, 3 xin bỏ qua. */
  let P = null, maS = 0, doi9 = 0; const CC = () => K.CC, chung = () => !!(g9() && g9().ban9), khach = () => !!(g9() && g9().khach), toi9 = () => K.toi(), r2 = K.r2, CHU9 = ['đang chọn nâng cấp', 'đang xem', 'chơi', 'xin bỏ qua'];
  const HAN = /[\u3040-\u30ff\u3400-\u9fff]/, hopGhep = w => { const n = [...w.w].length; return HAN.test(w.w) ? n > 1 && n < 6 : /^[a-z]{3,8}$/.test(w.w); };
  /* trò tiếp theo: lần lượt từng trò rồi mới lặp lại. Ghép chữ cần từ ghép được */
  function chonTro() { const G = g9(); if (!hang.length) hang = xao(IDT); if (G.lanTro == null && hang[0] === 'cua') hang.push(hang.shift()); if (hang[0] === 'ghep' && !K.TUM.HANG.some(m => hopGhep(K.doi(m)))) { hang.shift(); if (!hang.length) hang = xao(IDT.filter(k => k !== 'ghep')); } G.lanTro = (G.lanTro || 0) + 1; return hang.shift(); }
  const canCua = (k, n) => (n < 2 ? TRO[k].can : TRO[k].can9(n)), giay = (k, n) => (n < 2 ? TRO[k].T : TRO[k].T9 || TRO[k].T), soNguoi = () => (chung() ? max(1, CC().coMat().length) : 1);

  /* việc vừa xảy ra, máy nào cũng chạy qua đây: [số, loại, ô, ai, mã từ, thêm]. cua: việc này của mình thì ghi vào sổ của mình */
  function viec(l, i, ai, m, x) { const f = [++maS, l, i, ai, m || 0, x ?? 0]; S.f.push(f); if (S.f.length > 10) S.f.shift(); doi9 = 1; dien(f); }
  const tuM = m => K.doi(m) || (S.D || []).find(x => x.dung) || { w: '', n: '' }, oE = i => S.L.find(e => e.i9 === i), mau9 = ai => (chung() ? CC().MAUN[ai % 4] : '#ffd76a');
  function dien([, l, i, ai, m, x]) {
    const G = g9(), cua = !chung() || ai === toi9(), ten = chung() && !cua ? CC().ten(ai) : '', e = oE(i), p = e && { x: e.x, y: e.y, z: e.z };
    if (l === 'd') { if (cua && m) K.ghi(m, 1, 'c'); AM.dung(); G.diem += 60; if (S.k === 'cua') { if (cua) { K.the(tuM(m), 0); K.no(G.p.x, G.p.y + 2.6, G.p.z - 1, .9, '#ffd76a'); } else K.nhac(ten + ' qua đúng cửa', null); } else { K.the(tuM(m), 0, ten); if (S.k !== 'cap') K.doc(tuM(m)); for (const j of [i, x]) { const q = j === i ? e : S.k === 'cap' ? oE(j) : null; if (q) { K.no(q.x, q.y, q.z, .9, mau9(ai)); K.HU.songTron(q.x, q.y, q.z, .2, 2.2, mau9(ai), .35, K.truoc); } } } }
    else if (l === 'x') { if (cua) { const k = m || 0; if (k && !S.daSai.has(k)) { S.daSai.add(k); K.ghi(k, 0, 'c', '', x || ''); } G.rung = min(1, G.rung + (S.k === 'cua' ? 1 : .35)); } if (cua || S.k !== 'cua') AM.sai(); if (S.k === 'cua') { if (cua) K.the(tuM(m), 1); else K.nhac(ten + ' chạy nhầm cửa', null); } else { if (p) K.HU.trungSan('nanh', p, [0, 1, 0], 0); if (S.k === 'nghe') K.the(tuM(m), 1, ten); else if (ten) K.nhac(ten + ' bắn nhầm', null); for (const j of [i, x]) { const q = typeof j === 'number' ? oE(j) : null; if (q) q.lac = .4; } } }
    else if (l === 'l') { if (!S.daSai.has(m)) { S.daSai.add(m); K.ghi(m, 0, 'c'); } AM.sai(); K.the(tuM(m), 1); }
    else if (l === 'c') { AM.chon(); if (e) { K.keng(e); if (!e.tu.hien && cua) K.doc(tuM(e.m)); } }
    else if (l === 'h') { AM.trung(0); AM.chon(); if (p) K.no(p.x, p.y, p.z, .6, mau9(ai)); }
    else if (l === 'g') K.nhac('Chữ tiếp theo là ' + x, null);
  }
  const dung9 = (i, ai, m, x) => { S.diem++; S.dd[ai] = (S.dd[ai] || 0) + 1; viec('d', i, ai, m, x); veSao(); }, nham9 = (i, ai, m, x) => { S.sai++; viec('x', i, ai, m, x); };
  /* ô thứ i biến mất (luật), rồi dọn hình cho khớp */
  const tat = (...L) => { for (const i of L) S.o.delete(i); khop(); }, khop = () => { for (const e of S.L.slice()) if (!S.o.has(e.i9)) { S.L.splice(S.L.indexOf(e), 1); if (S.k === 'dia' && e.y > .3) K.keng(e); boE(e); } };
  /* vòng mới: ra đề (luật) rồi dựng hình */
  function vong() { doi9 = 1; S.v++; S.g = 0; S.sau9 = 0; S.i = 0; S.cs = {}; S.xong9 = 0; S.m = 0; S.D = []; CHOI[S.k].tao(); S.o = new Set(S.D.map((x, i) => i)); dungHinh(); }
  function dungHinh() { for (const e of S.L) boE(e); S.L = []; S.qua = 0; S.lai = 3.4; S.D.forEach((x, i) => { if (!S.o.has(i)) return; const e = CHOI[S.k].o(x, i, S.D.length); e.i9 = i; if (x.m) e.m = x.m; S.L.push(e); }); CHOI[S.k].de(); CHOI[S.k].buoc(0); }
  const tu9 = x => ({ w: x.w, n: x.n, r: x.r || '', dung: x.dung ? 1 : 0 });

  /* ================= TỪNG TRÒ =================
   * tao: ra đề vào S.D (chỉ máy cầm luật). o: dựng hình một ô. de: chữ trên cao. buoc: đặt hình theo S.g. luat: việc tự xảy ra. trung: ô i bị ai bắn trúng. */
  const CHOI = {
    dia: {
      tao() { const m = layTu(1)[0], w = K.doi(m), d = Math.random() < .5 ? -1 : 1, nhanh = 1 + min(.45, S.diem * .045); S.m = m; S.D = xao([{ ...w, dung: 1 }, ...K.nhieuTu(m, S.diem > 5 ? 3 : 2)]).map((x, i) => ({ ...tu9(x), s: i % 2 ? -d : d, y: 1.6 + i * .5, z: -5 - i * 3.2, v: r2(R(7.2, 8.6) * nhanh), u: r2(R(8.2, 9.4)), a: r2(5.2 * nhanh), c: r2(i * .55 / nhanh) })); },
      de() { hoi('Bắn đĩa mang từ có nghĩa', tuM(S.m).n); }, o(x) { const e = them({ tu: tu9(x), x: 60, y: x.y, z: x.z, cau: [[0, 0, 0, 1.05]], nang9: .42 }, hinhDia()); e.q.g.visible = false; return e; },
      roi: x => x.c + (x.u + Math.sqrt(x.u * x.u + 2 * x.a * (x.y - .2))) / x.a,
      buoc(dt) { for (const e of S.L) { const x = S.D[e.i9], t = S.g - x.c; e.t += dt; if (t < 0 || e.roi9) { e.x = 60; continue; } if (!e.ra) { e.ra = 1; e.q.g.visible = true; AM.luot(); } e.x = x.s * (19 - x.v * t); e.y = x.y + x.u * t - x.a * t * t / 2; if (e.y < .2) { K.keng(e); e.roi9 = 1; e.x = 60; e.q.g.visible = false; continue; } e.q.g.position.set(e.x, e.y, e.z); e.q.g.rotation.set(.5, e.t * 9, x.s * x.v * .02); } },
      /* chơi chung thì chờ thêm một chút: bạn có thể đã bắn trúng ngay trước lúc đĩa chạm đất */
      luat(dt) { if (S.o.size) { const cho = chung() ? .35 : 0; for (const i of [...S.o]) if (S.g > this.roi(S.D[i]) + cho) { const d = S.D[i].dung; if (d && !S.xong9) { S.xong9 = 1; viec('l', i, 0, S.m); S.sai++; } tat(i); } } else if ((S.sau9 += dt) > .45) vong(); },
      trung(i, ai) { const x = S.D[i]; if (x.dung) { S.xong9 = 1; dung9(i, ai, S.m); tat(...S.o); } else { nham9(i, ai, S.m, x.w); tat(i); } }
    },
    cap: {
      tao() { const L = layTu(6), o = []; L.forEach(m => { const w = K.doi(m); o.push({ m, w: w.w, n: w.n }, { m, w: w.w, n: w.n, h: 1 }); }); S.D = xao(o); }, con: () => S.o.size / 2, de() { const n = this.con(); hoi('Bắn từ, rồi bắn nghĩa của nó', n ? 'Còn ' + n + ' cặp' : 'Xong hết rồi'); },
      o(x, k) { const X = (k % 4 - 1.5) * 3.1, Y = 4.75 - (k / 4 | 0) * 1.57; return them({ tu: { w: x.w, n: x.n, hien: x.h ? 1 : 0 }, x: X, y: Y, z: .6, y0: Y, cau: HAI, rong: 2.95 }, bang(1.85)); },
      buoc(dt) { const A = Object.keys(S.cs); for (const e of S.L) { e.t += dt; const ai = A.find(a => S.cs[a] === e.i9), c = ai != null; e.z += ((c ? 1.7 : .6) - e.z) * min(1, dt * 9); e.y = e.y0 + sin(e.t * 1.6) * .06; e.q.g.position.set(e.x + (e.lac > 0 ? sin(e.lac * 60) * .12 : 0), e.y, e.z); if (e.lac > 0) e.lac -= dt; e.q.g.rotation.set(0, sin(e.t) * .05, 0); e.q.VL.than.emissive.set(c ? (+ai === toi9() ? '#5a4208' : '#0c4a5e') : '#000000'); } },
      luat() { if (!S.o.size) S.t = min(S.t, .8); },
      /* mỗi người giữ một tấm đang chọn. Bạn chọn từ, mình bắn nghĩa của nó cũng thành cặp */
      trung(i, ai) { const x = S.D[i]; if (S.lac[i] > S.g) return; const c = S.cs[ai]; if (c === i) return; const ban = Object.values(S.cs).find(j => j !== i && S.D[j].m === x.m); if (ban != null) { for (const a in S.cs) if (S.cs[a] === ban || S.cs[a] === i) delete S.cs[a]; delete S.cs[ai]; dung9(i, ai, x.m, ban); tat(i, ban); this.de(); return; } if (c == null || !S.D[c].h === !x.h) { S.cs[ai] = i; return viec('c', i, ai, x.m); } delete S.cs[ai]; S.lac[c] = S.lac[i] = S.g + .4; nham9(i, ai, 0, c); }
    },
    ghep: {
      tao() { const m = layTu(1, hopGhep)[0]; if (!m) { S.t = 0; return; } const w = K.doi(m), C = [...w.w]; S.m = m; const kho9 = HAN.test(w.w) ? [...new Set(K.nhieuTu(m, 3).flatMap(x => [...x.w]).filter(c => HAN.test(c) && !C.includes(c)))] : 'aeiourstlnmcdp'.split('').filter(c => !C.includes(c)); S.D = xao([...C, ...xao(kho9).slice(0, C.length > 6 ? 2 : 3)]).map(c => ({ w: c, n: c })); },
      C: () => [...tuM(S.m).w], de() { const C = this.C(); hoi('Ghép từ có nghĩa: ' + tuM(S.m).n, C.map((c, i) => (i < S.i ? c : '＿')).join(' ')); S.i9 = S.i; },
      o(x, k, n) { const cot = ceil(n / 2), h = k >= cot ? 1 : 0, sl = h ? n - cot : cot, X = ((k - h * cot) - (sl - 1) / 2) * 1.75; return them({ tu: { w: x.w, n: x.n }, x: X, y: 4 - h * 1.7, y0: 4 - h * 1.7, z: 2.6, to9: 1.5, rong: 1.5, cau: [[0, 0, 0, .78]] }, hinhO()); },
      buoc(dt) { if (S.i9 !== S.i) this.de(); for (const e of S.L) { e.t += dt; e.y = e.y0 + sin(e.t * 1.7) * .12; e.q.g.position.set(e.x + (e.lac > 0 ? sin(e.lac * 60) * .12 : 0), e.y, e.z); if (e.lac > 0) e.lac -= dt; e.q.g.rotation.set(sin(e.t * .7) * .12, sin(e.t * .9) * .25, 0); } },
      luat(dt) { if (S.sau9 > 0 && (S.sau9 -= dt) <= 0) vong(); },
      trung(i, ai) { if (S.sau9 > 0 || S.lac[i] > S.g) return; const C = this.C(); if (S.D[i].w === C[S.i]) { viec('h', i, ai); S.i++; if (S.i >= C.length) { dung9(i, ai, S.m); tat(...S.o); S.sau9 = .8; } else tat(i); this.de(); } else { S.lac[i] = S.g + .4; nham9(i, ai, 0); if (++S.nham > 3) { S.nham = 0; viec('g', i, ai, 0, C[S.i]); } } }
    },
    nghe: {
      tao() { const m = layTu(1)[0], w = K.doi(m); S.m = m; S.D = xao([{ ...w, dung: 1 }, ...K.nhieuTu(m, 3)]).map(tu9); }, de() { hoi('Nghe rồi bắn đúng từ', '♪'); K.doc(tuM(S.m)); },
      o(x, i) { const a = (i - 1.5) * .42, y = 2.7 + (i % 2) * 1.25; return them({ tu: tu9(x), x: sin(a * 1.15) * 8, y, y0: y, z: 8 - cos(a * 1.15) * 8, cau: HAI, rong: 3.4 }, bang(1.7)); },
      buoc(dt) { for (const e of S.L) { e.t += dt; e.y = e.y0 + sin(e.t * 1.8) * .16; e.q.g.position.set(e.x, e.y, e.z); e.q.g.rotation.set(0, Math.atan2(g9().p.x - e.x, g9().p.z - e.z), 0); } if (S.L.length && (S.lai -= dt) < 0) { S.lai = 4.2; K.doc(tuM(S.m)); } }, luat(dt) { if (S.sau9 > 0 && (S.sau9 -= dt) <= 0) vong(); },
      trung(i, ai) { if (S.sau9 > 0) return; if (S.D[i].dung) { dung9(i, ai, S.m); tat(...S.o); S.sau9 = .9; } else { nham9(i, ai, S.m, S.D[i].w); tat(i); } }
    },
    /* mỗi người tự chạy, ai qua đúng cửa cũng được một điểm cho đội. Máy nào tự xem chân của máy đó rồi báo về */
    cua: {
      tao() { const m = layTu(1)[0], w = K.doi(m); S.m = m; S.tv = r2(8 + S.v * .55); S.D = xao([{ ...w, dung: 1 }, ...K.nhieuTu(m, 2)]).map(tu9); S.cu = { ...S.cu, [S.v]: { m, d: S.D.findIndex(x => x.dung), da: new Set() } }; delete S.cu[S.v - 2]; },
      de() { const w = tuM(S.m), c9 = chu(w); hinhCua().man.forEach(x => x.material.color.set('#8a6aff')); hoi('Chạy qua cửa có nghĩa của từ', w.w + (c9.r ? '  ' + c9.r : '')); K.doc(w); }, o(x, i) { return them({ tu: { ...tu9(x), hien: 1 }, x: -6.4 + i * 6.4, y: 3.1, z: -25, rong: 6, cau: [[0, -60, 0, .1]] }, { g: new Group(), cao: 0, kho: [] }); },
      buoc() { if (!S.D.length) return; const P9 = g9().p, c = hinhCua(), z = -25 + S.tv * S.g; c.g.position.set(0, 0, z); c.g.visible = z < 24; for (const e of S.L) { e.z = z; if (z > 24) e.x = 60; } c.man.forEach((x, i) => { x.material.opacity = .22 + sin(g9().t * 5 + i) * .06; }); if (!S.qua && z >= P9.z - .2) { S.qua = 1; const i = P9.x < -3.2 ? 0 : P9.x > 3.2 ? 2 : 1; S.D.forEach((x, k) => c.man[k].material.color.set(x.dung ? '#5aff9a' : k === i ? '#ff3a3a' : '#40304a')); if (z < P9.z + 6 && !P9.guc) baoTrung(i); } },
      luat() { const z = -25 + S.tv * S.g, het = chung() ? 24 : min(24, g9().p.z + 9); if (z > het) { if (S.v < 9) vong(); else S.t = min(S.t, chung() ? .8 : .3); } }, trung(i, ai, v) { const q = S.cu && S.cu[v]; if (!q || q.da.has(ai) || !(i >= 0 && i < 3)) return; q.da.add(ai); if (i === q.d) dung9(i, ai, q.m); else nham9(i, ai, q.m); }
    }
  };
  /* mình vừa bắn trúng ô i: máy cầm luật thì tính luôn, máy khách thì báo chủ phòng */
  function baoTrung(i) { if (S.luat) CHOI[S.k].trung(i, toi9(), S.v); else CC().gapTro(S.v, i); }
  const nhanTrung = (ai, v, i) => { if (!S || !S.luat || S.ket || S.dem > 0) return; if (S.k === 'cua') CHOI.cua.trung(i, ai, v); else if (v === S.v && S.o.has(i)) CHOI[S.k].trung(i, ai, v); };
  function trung(e, p) { if (!S || S.ket || S.dem > 0 || e.chet || S.k === 'cua') return; const G = g9(); G.trungD = 1; G.trungT = .16; if (!S.luat) { if (e.gui9 > G.t) return; e.gui9 = G.t + .25; K.keng(p); AM.trung(0); } baoTrung(e.i9); }

  /* ================= MỞ, CHẠY, KẾT THÚC ================= */
  const toiLuot = () => { const m = (K.MN() - 1) % 5 + 1; return !window.__bskhongtro && (m === 2 || m === 4); };
  /* chủ phòng hẹn trò ngay khi xong màn, gửi kèm tin 'xong' để máy nào cũng biết sẽ chơi trò gì */
  const hen = k => { P = k && TRO[k] ? { phien: g9().dot, k, pha: 'gioi', toi: 0, phieu: new Map(), vong: {}, tre: 0 } : null; return k; };
  function bangGioi(k, n) { const D = TRO[k], m = K.man(), h = el('div', 'hop bsgtro'), g = el('div', 'hg'); h.append(el('small', '', (n > 1 ? 'Trò chơi chung, ' : 'Trò xen kẽ, ') + giay(k, n) + ' giây, không mất máu, không tốn đạn'), el('h1', '', D.ten), el('p', '', D.ta + (n > 1 ? ' ' + D.ta9 : ''))); const t = el('div', 'bsthuong'); for (const [s, x] of [['★', 'đồ và 60 ngọc'], ['★★', 'thêm đồ hiếm, đầy máu'], ['★★★', 'thêm một nâng cấp hiếm']]) { const d = el('div'); d.append(el('b', '', s), el('span', '', x)); t.append(d); } h.append(t, g); m.append(h); return g; }
  function moGioi(xong, ep) {
    if (chung()) { if (!P || P.phien !== g9().dot || P.pha === 'bo') return xong(); xongViec = xong; P.toi = max(P.toi, 1); if (P.pha === 'ket') return bangKet(); if (P.pha !== 'gioi') return vao(P.k); veGioi(); return; }
    const k = ep || chonTro(), g = bangGioi(k, 1); xongViec = xong; g.append(nut('Chơi', () => { K.dong(); batDau(k); }, 'bschinh'), nut('Bỏ qua', () => { K.dong(); xongViec = null; xong(); }, 'phu9'));
  }
  let oPhieu = null; function veGioi() { const g = bangGioi(P.k, 2), bau = v => { P.toi = v; for (const b of g.querySelectorAll('button')) b.setAttribute('aria-pressed', b === a ? v === 2 : v === 3); AM.chon(); vePhieu(); if (!khach()) xet(); }, a = nut('Chơi cùng nhau', () => bau(2), 'bschinh'), c = nut('Xin bỏ qua', () => bau(3), 'phu9'); oPhieu = el('p', 'phu9n bsphieu'); g.append(a, c); g.after(oPhieu); vePhieu(); }
  const phieuCua = s => (s === toi9() ? P.toi : P.phieu.get(s) || 0); function vePhieu() { if (!oPhieu || !oPhieu.isConnected || !P) return; oPhieu.textContent = ''; for (const s of CC().coMat()) { const v = phieuCua(s), d = el('span', v === 2 ? 'co' : '', CC().ten(s) + ': ' + CHU9[v]); d.style.borderColor = CC().MAUN[s % 4]; oPhieu.append(d); } oPhieu.append(el('i', '', P.toi === 3 ? 'Cả phòng cùng xin bỏ qua thì mới bỏ.' : P.toi === 2 ? 'Đủ người là vào cùng lúc.' : 'Bấm để vào cùng bạn.')); }
  /* chủ phòng đếm phiếu: đủ người thì vào, cả phòng xin bỏ thì bỏ. Có người bấm rồi mà chờ quá 40 giây thì vào luôn */
  function xet() { const G = g9(); if (!P || khach() || P.pha !== 'gioi' || !G || G.het || P.phien !== G.dot) return; const V = CC().coMat().map(phieuCua), t = performance.now(); if (!V.some(v => v > 1)) { P.luc = 0; return; } P.luc = P.luc || t; if (!V.every(v => v > 1) && t - P.luc < 40000) return; if (V.every(v => v !== 2)) { P.pha = 'bo'; tiep(); } else { P.pha = 'dem'; vao(P.k); } doi9 = 1; }
  /* máy khách tính lại phiếu của bạn từ ảnh chụp; chủ phòng nhận phiếu theo từng nhịp tin */
  const nhanPhieu = (t, a) => { if (P && a[0] === P.phien) { P.vong[t] = [a[2], performance.now()]; const v = a[1] | 0; if (P.phieu.get(t) !== v) { P.phieu.set(t, v); vePhieu(); } } };
  const tiep = () => { const x = xongViec; xongViec = null; if (x) { K.dong(); x(); } };
  /* đang dở bảng nâng cấp mà cả phòng vào trò (chờ quá lâu): chọn hộ, không để mất lượt */
  function vao(k) { const G = g9(); if (!G || G.het || S) return; K.chonHo(); P.toi = 2; if (!xongViec) xongViec = K.moTu; K.dong(); batDau(k); }
  function batDau(k) { const G = g9(); if (!G || G.het) return; const n = soNguoi(); K.boNap(); K.dayDan(); G.nghiDot = 2; G.p.x = chung() ? [-1.4, 1.4, -4, 4][toi9() % 4] : 0; G.p.z = K.O.clientWidth < K.O.clientHeight ? 18 : 9; G.v.x = G.v.z = 0; G.yaw = 0; G.pit = .12; if (G.i >= G.sung.length) K.doiSung(0); S = G.tro = { k, luat: khach() ? 0 : 1, n, can: canCua(k, n), t: giay(k, n), T: giay(k, n), diem: 0, sai: 0, dd: {}, nham: 0, v: 0, g: 0, i: 0, D: [], o: new Set(), cs: {}, lac: {}, L: [], f: [], f9: null, daSai: new Set(), dem: 3.2, im: 0 }; K.chayTiep(); veSao(); K.bao(TRO[k].ten, chung() ? 'Chơi cùng nhau' : ''); AM.nhac(2); hoi(TRO[k].ten, 'Sẵn sàng'); }
  function buoc(dt) {
    const G = g9(); if (!S || G.tro !== S) return; G.voT = Math.max(G.voT, 1); const i = K.U.hoi.querySelector('i');
    if (S.dem > 0) { const a = ceil(S.dem - .2); S.dem -= dt; const b = ceil(S.dem - .2); if (b !== a) { if (b > 0) { K.bao(String(b), ''); AM.chon(); } else { K.bao('Bắt đầu', ''); AM.chuong(); } } if (S.dem <= 0 && S.luat) { if (P) P.pha = 'choi'; vong(); } return; }
    if (S.ket) return; /* khách lâu không nghe tin từ chủ phòng thì đứng chờ, không tự chạy tiếp một mình */ if (!S.luat) { S.im += dt; if (S.im > 1.5) { if (!(S.im9 > G.t)) { S.im9 = G.t + 1.2; K.nhac('Mạng đang chậm, chờ chủ phòng một chút', null); } return; } if (!S.v) return; }
    S.t = max(0, S.t - dt); S.g += dt; i.style.transform = 'scaleX(' + kep(S.t / S.T, 0, 1) + ')'; if (S.t < 5.2 && ceil(S.t) !== S.tic) { S.tic = ceil(S.t); AM.het(); } if (S.luat) { if (S.t <= 0) return ket(); CHOI[S.k].luat(dt); if (!S || S.ket) return; } CHOI[S.k].buoc(dt);
  }
  function donS() { if (!S) return; for (const e of S.L.slice()) boE(e); S.L = []; const G = g9(); if (G) for (const e of G.Q.slice()) if (e.tro) boE(e); if (CUA) CUA.g.visible = false; K.U.tro.classList.add('an'); K.U.hoi.classList.add('an'); }
  const tomTat = () => ({ k: S.k, diem: S.diem, sai: S.sai, dd: { ...S.dd }, can: S.can, n: S.n });
  /* hết giờ ở máy cầm luật */
  function ket() { doi9 = 1; const kq = tomTat(); if (P) { P.pha = 'ket'; P.kq = kq; } ketMay(kq); }
  function ketMay(kq) { const G = g9(), s9 = S; S.ket = 1; donS(); G.voT = 0; AM.nhac(1); AM.dung(); sau(.5, () => { if (g9() !== G || G.het || G.tro !== s9) return; G.tro = null; S = null; G.nghiDot = 1; K.dungLai(); bangKet(kq); }); }
  /* bảng kết quả và quà: mỗi người nhận một phần như nhau, mỗi trò chỉ một lần */
  function bangKet(kq = P && P.kq) {
    const G = g9(), x = xongViec || K.moTu; xongViec = null; if (!kq || (P && P.nhan)) return x(); if (P) P.nhan = 1; const D = TRO[kq.k], n = soSao(kq.diem, kq.can), L = []; if (n) { const a = K.chonMon(); K.nhat(a); L.push(K.MON[a].ten); DAO.kho().ngoc += 60 * n; DAO.luu(); L.push(60 * n + ' ngọc'); } if (n > 1) { const a = chon(['khien', 'cuong', 'set', 'dan', 'binhto', 'cat']); K.nhat(a); L.push(K.MON[a].ten, 'đầy máu'); G.mau = G.mauTD; } G.diem += n * 200;
    const m = K.man(), h = el('div', 'hop bsgtro'), g = el('div', 'hg'), sao = el('div', 'bssao'); for (let i = 0; i < 3; i++) { const q = el('i', i < n ? 'co' : '', '★'); q.style.animationDelay = i * .22 + 's'; sao.append(q); } h.append(el('small', '', D.ten), sao, el('h1', '', ['Lần sau nhé', 'Khá đấy', 'Giỏi lắm', 'Xuất sắc'][n])); if (chung()) { const o = el('p', 'phu9n bsphieu'); for (const s of CC().coMat()) { const d = el('span', '', CC().ten(s) + ': ' + (kq.dd[s] || 0) + ' đúng'); d.style.borderColor = CC().MAUN[s % 4]; o.append(d); } h.append(o); }
    h.append(el('p', '', (chung() ? 'Cả đội đúng ' : 'Đúng ') + kq.diem + ', nhầm ' + kq.sai + '.' + (L.length ? ' Phần thưởng' + (chung() ? ' của bạn' : '') + ': ' + L.join(', ') + '.' : ''))); g.append(nut(n > 2 ? 'Nhận nâng cấp hiếm' : 'Đi tiếp', () => { K.dong(); if (n > 2) K.NCM.moChon(2, x); else x(); }, 'bschinh')); h.append(g); m.append(h); if (n) AM.nhat(1);
  }
  /* ---------- ảnh chụp cả trò: chủ phòng gửi, khách dựng lại ---------- */
  /* có gì đổi thì gửi ngay nhịp tới, không thì cứ ba nhịp gửi một lần */
  const canGui = n => !!P && !khach() && (doi9 || n % 3 === 0);
  function chup() { if (!P) return null; doi9 = 0; const s = { p: P.phien, k: P.k, h: P.pha, u: CC().coMat().map(q => [q, phieuCua(q)]), y: Object.entries(P.vong).map(([q, [a, b]]) => [+q, a, Math.round(performance.now() - b)]) }; if (P.kq) s.kq = P.kq; if (S && !S.ket) Object.assign(s, { n: S.n, c: S.can, T: S.T, d: S.diem, s: S.sai, dd: S.dd, t: r2(S.t), e: r2(max(0, S.dem)), v: S.v, g: r2(S.g), m: S.m, D: S.D, o: [...S.o], i: S.i, cs: S.cs, tv: S.tv, f: S.f }); return s; }
  function nhan(s) {
    const G = g9(); if (!G || !G.khach || G.het || !s || s.p !== G.dot || !TRO[s.k]) return; if (!P || P.phien !== s.p) { hen(s.k); } P.k = s.k; for (const [q, v] of s.u || []) if (q !== toi9()) P.phieu.set(q, v); if (s.kq) P.kq = s.kq; P.pha = s.h; const ban = K.dangChonNC(); /* đo tin đi về mất bao lâu để bù vào đồng hồ của vòng: hai máy thấy vật bay ở cùng một chỗ */ for (const [q, a, b] of s.y || []) if (q === toi9() && Number.isFinite(a)) { const x = kep((performance.now() - a - b) / 2000, 0, .6); P.tre = P.tre ? P.tre + (x - P.tre) * (x < P.tre ? .5 : .15) : x; }
    if (s.h === 'gioi') { if (!P.toi && !ban) { K.dungLai(); moGioi(K.moTu); } else vePhieu(); return; }
    if (s.h === 'bo') { if (P.toi && !ban) tiep(); return; }
    if (s.h === 'ket') { if (S) { if (!S.ket) { if (s.kq) { S.diem = s.kq.diem; S.sai = s.kq.sai; } ketMay(s.kq); } } else if (P.toi && !ban && !P.nhan && xongViec) bangKet(); return; }
    if (!S) { if (P.nhan) return; vao(s.k); if (!S) return; S.f9 = s.f && s.f.length ? s.f[s.f.length - 1][0] : 0; } if (S.ket) return; S.im = 0; if (S.k !== s.k) return;
    if (s.c) { S.can = s.c; S.n = s.n; S.T = s.T; } if (s.e > 0) { S.dem = Math.abs(S.dem - s.e) > .5 ? s.e : S.dem + (s.e - S.dem) * .4; return; } if (!s.v) return; if (S.dem > 0) S.dem = 0; S.t = s.t;
    /* việc đã xảy ra: chạy trước khi đổi vòng, để hiệu ứng nổ đúng chỗ ô cũ. Mỗi việc chỉ chạy một lần */
    if (s.v === S.v || s.v === S.v + 1) for (const f of s.f || []) if (f[0] > (S.f9 || 0)) { S.f9 = f[0]; dien(f); if (S !== G.tro) return; } if (s.f && s.f.length) S.f9 = max(S.f9 || 0, s.f[s.f.length - 1][0]);
    const sao = S.diem !== s.d; S.diem = s.d; S.sai = s.s; S.dd = s.dd; S.i = s.i; S.cs = s.cs || {}; S.tv = s.tv; if (sao) veSao(); if (s.v !== S.v) { S.v = s.v; S.m = s.m; S.D = s.D; S.o = new Set(s.o); S.g = s.g + P.tre; dungHinh(); } else { S.o = new Set(s.o); khop(); /* tin tới trễ thì giờ trong đó cũng cũ: theo nhanh khi mình chậm hơn, lùi từ từ khi mình nhanh hơn */ const dh = s.g + P.tre; S.g = Math.abs(S.g - dh) > .6 ? dh : S.g + (dh - S.g) * (dh > S.g ? .6 : .12); if (S.k === 'cap') { if (S.con9 !== s.o.length) { S.con9 = s.o.length; CHOI.cap.de(); } } }
  }
  /* bỏ dở giữa chừng (hết ván, cả phòng đã vào màn) */
  function huy() { P = null; xongViec = null; if (!S) return; donS(); const G = g9(); if (G) { G.tro = null; G.voT = 0; if (G.nghiDot === 2) G.nghiDot = 1; } S = null; }
  return { TRO, IDT, CHOI, toiLuot, chonTro, hen, moGioi, batDau, buoc, trung, nhanTrung, nhanPhieu, xet, canGui, chup, nhan, huy, traE, baoTrung, get P() { return P; }, get S() { return S; } };
};
