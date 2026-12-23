/* LUẬT TỰ HỌC (chạy giống hệt nhau ở trình duyệt và máy chủ): lộ trình, chọn bài mỗi ngày, lịch ôn, chọn kỹ năng yếu.
 * Mọi thay đổi đều là một "sự kiện" có mã riêng, gửi trùng thì chỉ tính một lần. Giờ tính bằng phút UTC, ngày học theo giờ Việt Nam. */
(function (goc, tao) { if (typeof module === 'object' && module.exports) module.exports = tao(); else goc.TuHoc = tao(); })(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  /* Số tháng một người học trung bình cần cho RIÊNG cấp độ đó (đã xong cấp trước). Sửa số ở đây là số từ mỗi ngày tự đổi theo. Nguồn: xem data/LO-TRINH.md */
  const THANG = { 'ja-n5': 5, 'ja-n4': 5, 'ja-n3': 9, 'ja-n2': 10, 'ja-n1': 19, 'zh-1': 3, 'zh-2': 2.5, 'zh-3': 4, 'zh-4': 8.5, 'zh-5': 12, 'zh-6': 18, 'en-t1': 4.5, 'en-t2': 5, 'en-t3': 5, 'en-t4': 5, 'en-t5': 5, 'en-t6': 6.5 };
  const NHANH = .7;                                   // học nhanh hơn trung bình 30%
  const RIENG = {};                                   // muốn tự đặt cho cấp nào thì ghi, ví dụ 'ja-n5': { tu: 10, np: 1 }
  /* Số bài của từng cấp, mỗi bài học trong 1 ngày ở nhịp Chuẩn. Do tools/xay-hoc/giao-trinh.cjs chia, bộ kiểm thử so lại với public/hoc */
  const SOBAI = {'ja-n5': 105, 'ja-n4': 106, 'ja-n3': 192, 'ja-n2': 213, 'ja-n1': 403, 'zh-1': 64, 'zh-2': 50, 'zh-3': 81, 'zh-4': 181, 'zh-5': 255, 'zh-6': 383, 'en-t1': 95, 'en-t2': 106, 'en-t3': 106, 'en-t4': 106, 'en-t5': 106, 'en-t6': 134};
  const NHIP = { nhe: ['Nhẹ', .5], vua: ['Chuẩn', 1], nhanh: ['Nhanh', 1.5] }, KHOI = 3, QUA = 70;      // cứ 3 bài có 1 bài kiểm tra, đúng từ 70% mới học tiếp
  const HEN = [0, 10, 1440, 4320, 10080, 20160, 43200, 129600];   // cấp 1: 10 phút, rồi 1, 3, 7, 14, 30, 90 ngày
  const MIN3 = 3, KN = { n: 'Nhìn chữ, chọn nghĩa', c: 'Nhìn nghĩa, chọn chữ', x: 'Xếp thành câu', l: 'Nghe hiểu', d: 'Gõ cách đọc', g: 'Gõ đúng chữ', m: 'Nhận diện mẫu', v: 'Vận dụng mẫu', k: 'Điền từ vào câu', e: 'Nghe rồi xếp câu', p: 'Nói theo', h: 'Hoàn thành câu', y: 'Dịch sang tiếng đang học' };
  const CAU = { e: 1, p: 1 };                         // luyện cả câu: chỉ ghi thống kê, không đưa vào sổ lỗi
  function loTrinh(set, soTu, soNp, soCau) {                 // tính từ số từ, số mẫu có thật trong kho
    const tb = THANG[set] || 5, ngay = Math.max(1, Math.round(tb * NHANH * 30.4)), r = RIENG[set] || {}, tu = soTu ? r.tu || Math.max(1, Math.ceil(soTu / ngay - 1e-9)) : 0, np = soNp ? r.np || Math.max(1, Math.ceil(soNp / ngay - 1e-9)) : 0;
    const can = Math.max(tu ? Math.ceil(soTu / tu) : 0, np ? Math.ceil(soNp / np) : 0);
    return { tb, thang: tb * NHANH, ngay, tu, np, cau: soCau ? 1 : 0, can, phut: Math.round((tu * 40 + np * 110 + (tu + np) * 7 * 8) / 60) };   // khoảng 40 giây 1 từ mới, 110 giây 1 mẫu, ngày đều có chừng 7 lượt ôn cho mỗi mục mới, 8 giây 1 lượt
  }
  /* ---------- lộ trình theo giáo trình: B = [{ c: chương, w: [mã từ], g: [mã mẫu], s: [mã câu] }], mỗi phần tử là 1 bài ---------- */
  const baiXong = (s, b) => [...b.w, ...b.g].every(k => s.m[k]), viTri = (s, B) => B.findIndex(b => !baiXong(s, b));
  const quaKT = (s, n) => (s.kt || {})[n] >= QUA;
  /* Bài kiểm tra đang chặn đường: 3 bài vừa xong mà chưa kiểm tra đạt. Trả về số thứ tự nhóm 3 bài, hoặc -1 */
  function canThi(s, B) { const i = viTri(s, B), n = i < 0 ? Math.ceil(B.length / KHOI) - 1 : Math.floor(i / KHOI) - 1; return n >= 0 && !quaKT(s, n) ? n : -1; }
  /* Bài cho hôm nay. Chuẩn: 1 bài. Nhanh: 3 bài trong 2 ngày. Nhẹ: 1 bài trong 2 ngày. Không bao giờ vượt qua mốc kiểm tra chưa đạt */
  function rutBai(s, B, phut) {
    const d = ngayVN(phut), nh = nhipNgay(s, d), i = viTri(s, B), e = { k: 'kh', d, v: 4, b: [], tu: [], np: [], cau: [], ct: [0, 0, 0] }, con = a => a.filter(k => !s.m[k]);
    if (i < 0 || canThi(s, B) >= 0) return e;
    const het = Math.min(B.length, (Math.floor(i / KHOI) + 1) * KHOI), L = [i]; if (nh === 'nhanh' && i % KHOI < KHOI - 1 && i + 1 < het) L.push(i + 1);
    while (nh !== 'nhe' && L.flatMap(j => con(B[j].w)).length < L.flatMap(j => B[j].w).length * .4 && L[L.length - 1] + 1 < het) L.push(L[L.length - 1] + 1);        // phần lớn từ của bài đã biết rồi: ghép luôn bài sau
    let tu = L.flatMap(j => con(B[j].w)), np = L.flatMap(j => con(B[j].g)), cau = L.flatMap(j => con(B[j].s).slice(0, 1));
    if (nh === 'nhe' && tu.length > 2 && tu.length > B[i].w.length / 2) tu = tu.slice(0, Math.ceil(B[i].w.length / 2)); if (nh === 'nhanh' && cau.length < 2) cau = con(B[i].s).slice(0, 2);
    return { ...e, b: L, tu, np, cau: cau.slice(0, 2), ct: [tu.length, np.length, cau.slice(0, 2).length] };
  }
  /* Phần trăm hoàn thành cấp độ: 80% từ việc học bài mới, 20% từ bài tập. Học vượt được tính đủ cả hai */
  function phanTram(s, set, tong) { const n = SOBAI[set] || 1, da = Math.min(1, Object.keys(s.m).filter(k => k[0] !== 'c').length / Math.max(1, tong)), bt = Math.min(1, Object.keys(s.bt || {}).length / n + (s.vu || 0) / Math.max(1, tong)); return Math.min(100, da * 80 + bt * 20); }
  const soNgay = (n, nh) => Math.ceil(n / NHIP[NHIP[nh] ? nh : 'vua'][1]);
  /* Đếm ngược: từ ngày bắt đầu tới hạn, đang nhanh hay chậm bao nhiêu bài. i: số bài đã xong */
  function demNguoc(s, set, i, phut) {
    const N = SOBAI[set], x = s.lt || { d: ngayVN(phut), b: i, nh: s.nh }, ngay = soNgay(N - x.b, x.nh), qua = Math.round((Date.parse(ngayVN(phut)) - Date.parse(x.d)) / 864e5), nen = Math.min(N, x.b + Math.floor(qua * NHIP[x.nh][1]));   // nen: đáng lẽ hết hôm qua phải xong tới bài này
    return { ngay, thu: Math.min(ngay, qua + 1), con: Math.max(0, ngay - qua), han: new Date(Date.parse(x.d) + ngay * 864e5).toISOString().slice(0, 10), cham: Math.max(0, nen - i), nhanh: Math.max(0, i - nen - 1) };
  }
  const chiTieu = (L, nhip) => { const k = (NHIP[nhip] || NHIP.vua)[1]; return { tu: L.tu ? Math.max(1, Math.round(L.tu * k)) : 0, np: L.np ? Math.max(1, Math.round(L.np * k)) : 0, cau: L.cau ? (nhip === 'nhanh' ? 2 : 1) : 0 }; };   // câu giao tiếp: mỗi ngày 1 câu, nhịp Nhanh thì 2 câu
  const ngayVN = phut => new Date(phut * 6e4 + 7 * 36e5).toISOString().slice(0, 10);
  const moi = set => ({ v: 1, set, rev: 0, ev: [], kh: null, cu: {}, m: {}, loi: {}, tk: {}, nh: 'vua', nhm: null });
  /* Từ trùng đã gộp hoặc bỏ khỏi kho (mã cũ -> mã mới, 0 = bỏ hẳn): chuyển tiến độ sang từ còn lại để không kẹt bài hôm nay, không đếm mục ma */
  const DOI = { 'ja-n5': { tRrfx: 'tM2vL', tuDEq: 'tDCx9', tCq99: 't-UOo', t06YY: 'tix7w' }, 'ja-n4': { tjN1F: 0 }, 'ja-n2': { t74xl: 'tUmUI' }, 'ja-n1': { twV9H: 0, tUNKD: 0, tMG91: 0, thER1: 0 } };
  function chuyen(s) {
    const D = s && DOI[s.set]; if (!D) return s;
    for (const k in D) { const n = D[k]; for (const o of [s.m, s.loi, s.cu, s.kn]) if (o && k in o) { if (n && !(n in o) && !(o !== s.m && s.m[n])) o[n] = o[k]; delete o[k]; } if (n && s.m[n]) { delete s.cu[n]; if (s.kn) delete s.kn[n]; } const K = s.kh; if (K && K.tu.includes(k)) { K.tu = K.tu.includes(n) || !n ? K.tu.filter(x => x !== k) : K.tu.map(x => (x === k ? n : x)); if (k in K.x) { if (n) K.x[n] = K.x[k]; delete K.x[k]; } } }
    return s;
  }
  const DS = K => [...K.tu, ...K.np, ...(K.cau || [])];   // mọi mục mới của một ngày: t = từ, g = ngữ pháp, c = câu giao tiếp
  const so2 = (s, k) => { const x = s.m[k]; return x ? x[3] || {} : {}; };
  const nhipNgay = (s, d) => (s.nhm && s.nhm.tu <= d ? s.nhm.v : s.nh);

  /* Rút bài cho 1 ngày: từ và ngữ pháp đều lấy lần lượt theo thứ tự giáo trình (từ dễ, gần gũi trước). Trả về sự kiện, chưa lưu */
  function rut(s, dsTu, dsNp, L, phut, dsCau = []) {
    const d = ngayVN(phut), c = chiTieu(L, nhipNgay(s, d)), ban = k => !s.m[k] && !s.cu[k] && !(s.kh && s.kh.x[k]), T = [...new Set(dsTu)].filter(ban), G = [...new Set(dsNp)].filter(ban), C = [...new Set(dsCau)].filter(ban);
    return { k: 'kh', d, v: 3, tu: T.slice(0, c.tu), np: G.slice(0, c.np), cau: C.slice(0, c.cau || 0), ct: [c.tu, c.np, c.cau || 0] };
  }
  const NHAN = { n: 1, m: 1 };                        // nhận biết: 1, tự nhớ hoặc vận dụng: 2
  const tkNgay = (s, d) => (s.tk[d] = s.tk[d] || [0, 0, 0, {}]);

  /* Áp 1 sự kiện vào tiến độ. Trả về true nếu có thay đổi, false nếu trùng hoặc không hợp lệ */
  /* đã làm bài tập của mọi bài trong ngày chưa (ngày không có gì để học thì coi như xong) */
  const duBt = s => !s.kh || !(s.kh.tu.length + s.kh.np.length) || (s.kh.b || []).every(i => (s.bt || {})[i] != null);
  function ap(s, e) {
    if (!e || s.ev.includes(e.id)) return false; chuyen(s); const t = e.t, d = ngayVN(t); let doi = true;
    if (e.k === 'kh') {
      if (s.kh && s.kh.d === e.d && e.v === 3 && (s.kh.v || 1) < 3 && !xepLai(s, e)) { s.kh.cau = (e.cau || []).filter(k => !s.m[k] && !s.cu[k]); s.kh.v = 3; s.kh.ct[2] = s.kh.cau.length; }   // đang học dở danh sách kiểu cũ: chỉ thêm câu giao tiếp
      else if (s.kh && s.kh.d >= e.d && !xepLai(s, e)) doi = false;          // mỗi ngày chỉ có một danh sách, không bốc lại
      else { if (s.kh) for (const k of DS(s.kh)) if (s.kh.x[k] && !s.m[k]) s.cu[k] = s.kh.x[k] & 3; if (s.nhm && s.nhm.tu <= e.d) { s.nh = s.nhm.v; s.nhm = null; } const cu4 = e.v === 4 ? s.cu : null, ok = k => !s.m[k] && (cu4 || !s.cu[k]); s.kh = { d: e.d, tu: e.tu.filter(ok), np: e.np.filter(ok), cau: (e.cau || []).filter(ok), ct: e.ct, x: {}, ...(e.v ? { v: e.v } : {}), ...(e.b ? { b: e.b } : {}) }; if (cu4) for (const k of DS(s.kh)) if (k in cu4) { s.kh.x[k] = cu4[k]; delete cu4[k]; } if (e.v === 4 && e.b.length && (!s.lt || s.lt.nh !== s.nh)) s.lt = { d: e.d, b: e.b[0], nh: s.nh }; }
    } else if (e.k === 'xem') { if (s.kh && !s.m[e.m] && DS(s.kh).includes(e.m)) s.kh.x[e.m] = (s.kh.x[e.m] || 0) | 4; else doi = false; }
    else if (e.k === 'biet') { const c = trong(s, e.m); if (c && !s.m[e.m]) xong(s, e.m, t, d); else doi = false; }
    else if (e.k === 'nhip') s.nhm = { v: e.v, tu: ngayVN(t + 1440) };
    else if (e.k === 'pa') { s.pa = [...new Set([...(s.pa || []), e.n])]; }   // học xong một bài phát âm
    else if (e.k === 'kt') { s.kt = s.kt || {}; s.kt[e.n] = Math.max(s.kt[e.n] || 0, e.d); if (e.d >= QUA && s.kh && !s.kh.tu.length && !s.kh.np.length) s.kh = null; }      // bài kiểm tra 3 bài. Đạt thì mở bài mới ngay
    else if (e.k === 'bt') { s.bt = s.bt || {}; s.bt[e.n] = Math.max(s.bt[e.n] || 0, e.d); }                       // làm xong bài tập của bài n
    else if (e.k === 'them') { if (s.kh && [...s.kh.tu, ...s.kh.np].every(k => s.m[k]) && duBt(s)) s.kh = null; else doi = false; }   // học thêm 1 bài trong ngày: phải làm xong bài tập của hôm nay
    else if (e.k === 'bo') s.bo = e.b ? 1 : 0;           // bỏ qua phần học đọc (bảng chữ, phát âm)
    else if (e.k === 'vuot') doi = vuot(s, e, t);
    else if (e.k === 'kp') { if (s.loi[e.m]) delete s.loi[e.m]; else doi = false; }
    else if (e.k === 'tl') tl(s, e, t, d); else doi = false;
    s.ev.push(e.id); if (s.ev.length > 400) s.ev = s.ev.slice(-300); s.rev++; return doi;
  }
  /* Danh sách hôm nay bốc theo cách cũ (xáo trộn) mà chưa đụng tới mục nào: cho xếp lại theo thứ tự mới */
  const xepLai = (s, e) => !!(e.v && s.kh && (s.kh.v || 1) < e.v && s.kh.d === e.d && !Object.keys(s.kh.x).length && !DS(s.kh).some(k => s.m[k]));
  const trong = (s, k) => (k in s.cu ? s.cu : s.kh && DS(s.kh).includes(k) ? s.kh.x : null);
  function xong(s, k, t, d) { s.m[k] = [1, t + HEN[1], t, (s.kn && s.kn[k]) || {}]; if (s.kn) delete s.kn[k]; if (s.kh && k in s.kh.x) s.kh.x[k] |= 3; delete s.cu[k]; const q = tkNgay(s, d); if (k[0] === 'c') q[4] = (q[4] || 0) + 1; else q[k[0] === 'g' ? 1 : 0]++; }
  /* Học vượt: đã làm đúng từ 90% bài kiểm tra thì cả phần đó coi như đã học, vào lịch ôn từ cấp 4. Ngày ôn rải đều 30 ngày để không dồn một lúc */
  const DAT = .9;
  function vuot(s, e, t) {
    const L = e.ds.filter(k => !s.m[k]); if (!L.length) return false; s.vu = (s.vu || 0) + L.length; L.forEach((k, i) => { s.m[k] = [4, t + 4320 + ((e.i || 0) + i) % 27 * 1440, t, (s.kn && s.kn[k]) || {}]; if (s.kn) delete s.kn[k]; delete s.cu[k]; });
    const W = s.kh ? DS(s.kh).filter(k => k[0] === 't') : [], V = new Set(L); if (W.some(k => V.has(k)) && W.every(k => s.m[k])) s.kh = null; return true;           // từ của hôm nay nằm trong phần vừa vượt: bốc bài mới
  }
  function tl(s, e, t, d) {
    const k = e.m, dung = e.d && !e.g, X = s.m[k];
    if (e.src !== 'dau' && e.src !== 'boss' && !e.sua && e.d !== null) {  // thống kê kỹ năng: chỉ lần đầu của câu độc lập, giữ 10 lần gần nhất
      const K = X ? (X[3] = X[3] || {}) : ((s.kn = s.kn || {})[k] = s.kn[k] || {}), a = K[e.s] || ['', 0]; K[e.s] = [(a[0] + (dung ? 1 : 0)).slice(-10), t];
      const g = tkNgay(s, d)[3], b = g[e.s] || [0, 0]; g[e.s] = [b[0] + (dung ? 1 : 0), b[1] + 1];
    }
    if (e.src === 'moi') { const c = trong(s, k); if (c && !X && dung) { c[k] = (c[k] || 0) | (NHAN[e.s] || 2); if ((c[k] & 3) === 3) xong(s, k, t, d); } }
    if (e.src === 'on' && X && !e.sua && t >= X[1] && e.d !== null) {   // đúng 1 lượt cho mỗi hạn ôn
      const c0 = X[0]; X[0] = dung ? Math.min(7, c0 + 1) : e.d ? c0 : Math.max(1, c0 - 2); X[1] = t + (dung ? HEN[X[0]] : HEN[1]); X[2] = t; tkNgay(s, d)[2]++;
      const L = s.loi[k]; if (L && dung && ++L[4] >= 2) delete s.loi[k];                              // khắc phục sau 2 lần đúng ở 2 lượt ôn khác nhau
    }
    if (e.src === 'luyen' && dung && !X && !e.sua && s.loi[k] && ++s.loi[k][4] >= 2) delete s.loi[k];   // mục chưa vào lịch ôn: luyện lại đúng 2 lần là xong
    if (e.src === 'boss' && e.d) { delete s.loi[k]; if (!s.m[k] && !e.o) { s.m[k] = [1, t + HEN[1], t, {}]; delete s.cu[k]; if (k[0] !== 'c') tkNgay(s, d)[k[0] === 't' ? 0 : 1]++; } }   // hạ được câu sai: ra khỏi sổ lỗi, vào sổ từ
    if (!e.d && !e.sua && !CAU[e.s]) { const L = s.loi[k] || [0]; s.loi[k] = [L[0] + 1, t, e.s, e.ch || '', 0, e.l || 'chon']; }
  }
  const denHan = (s, phut) => Object.keys(s.m).filter(k => s.m[k][1] <= phut).sort((a, b) => s.m[a][1] - s.m[b][1]);
  const tiLe = a => { const n = a ? a[0].length : 0; return { d: a ? [...a[0]].filter(x => x === '1').length : 0, n, du: n >= MIN3 }; };
  /* Chọn kỹ năng để ôn: kỹ năng đủ dữ liệu có tỉ lệ đúng thấp nhất. Chưa đủ dữ liệu, hoặc kỹ năng đã đo đều tốt, thì thăm dò kỹ năng ít làm nhất */
  function kyNang(s, k, co) {
    const K = so2(s, k), A = co.map(x => ({ x, ...tiLe(K[x]), t: K[x] ? K[x][1] : 0 })), du = A.filter(a => a.du).sort((a, b) => a.d / a.n - b.d / b.n || a.t - b.t), it = A.filter(a => !a.du).sort((a, b) => a.n - b.n || a.t - b.t);
    if (it.length && (!du.length || du[0].d / du[0].n >= .8)) return it[0].x; return du.length ? du[0].x : co[0];
  }
  const tienDo = s => { const K = s.kh, x = A => A.filter(k => s.m[k]).length; return K ? { tu: x(K.tu), soTu: K.tu.length, np: x(K.np), soNp: K.np.length, cau: x(K.cau || []), soCau: (K.cau || []).length, ct: K.ct, con: DS(K).filter(k => !s.m[k]), cu: Object.keys(s.cu) } : null; };

  /* Chấm nghĩa tiếng Việt người học tự gõ. Trả về 2 = đúng, 1 = gần đúng (thiếu dấu, sai 1 chữ), 0 = sai. Chỉ cần đúng một nghĩa của từ */
  const boDau = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd'), DAU1 = /^(cái|con|chiếc|quả|trái|cây|người|sự|việc|cuộc|nỗi|niềm|món|bị|được|thì|là|một|những|các|cô|ông|bà|anh|chị)\s+(?=\S)/;
  const gonNghia = s => { let x = String(s || '').normalize('NFC').toLowerCase().replace(/[^\p{L}\p{N}\s]/gu, ' ').replace(/\s+/g, ' ').trim(); for (let i = 0; i < 2; i++) x = x.replace(DAU1, ''); return x; };
  function khac(a, b) { const m = a.length, n = b.length; if (Math.abs(m - n) > 3) return 9; let t = Array.from({ length: n + 1 }, (_, i) => i); for (let i = 1; i <= m; i++) { const u = [i]; for (let j = 1; j <= n; j++) u[j] = Math.min(t[j] + 1, u[j - 1] + 1, t[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); t = u; } return t[n]; }
  function dungNghia(nghia, go) {
    const g = gonNghia(go); if (!g) return 0; const N = []; const ngoac = String(nghia).replace(/[(（][^)）]*[)）]/g, ' '); for (const s of ngoac.split(/[,;/]|\bhoặc\b/)) { const x = gonNghia(s); if (x) N.push(x); } const ca = gonNghia(ngoac); if (ca) N.push(ca); const B = go.split(/[,;/]/).map(gonNghia).filter(Boolean); let tot = 0;
    for (const a of [...B, g]) for (const n of N) {
      if (a === n) return 2; const x = boDau(a), y = boDau(n), khongDau = x === a; if (x === y) { tot = Math.max(tot, 1); continue; }
      if (y.length > 4 && khac(khongDau ? x : a, khongDau ? y : n) <= (y.length > 9 ? 2 : 1)) { tot = Math.max(tot, 1); continue; }
      const p = (khongDau ? x : a).split(' '), q = (khongDau ? y : n).split(' '), c = q.filter(w => p.includes(w)).length; if (c / q.length >= .6 && c / p.length >= .5 && c > 1) tot = Math.max(tot, 1); else if (q.length === 1 && p.length <= 3 && p.includes(q[0]) && q[0].length > 2) tot = Math.max(tot, 1);
    } return tot;
  }

  /* ---------- lọc dữ liệu lạ (máy chủ dùng) ---------- */
  const ID = /^[tgc][\w-]{4}$/, nguyen = (v, a, b) => Math.max(a, Math.min(b, Math.floor(+v) || 0));
  function sach(e, nay) {
    if (!e || typeof e !== 'object' || !/^[\w-]{6,24}$/.test(e.id)) return null; const o = { id: e.id, t: nguyen(e.t, nay - 43200, nay), k: e.k }, ds = a => (Array.isArray(a) ? [...new Set(a.filter(x => typeof x === 'string' && ID.test(x)))].slice(0, 80) : []);
    if (e.k === 'kh') { o.d = ngayVN(o.t); o.tu = ds(e.tu).filter(x => x[0] === 't'); o.np = ds(e.np).filter(x => x[0] === 'g'); o.cau = ds(e.cau).filter(x => x[0] === 'c').slice(0, 4); o.ct = [0, 1, 2].map(i => nguyen(e.ct && e.ct[i], 0, 80)); if (e.v === 2 || e.v === 3) o.v = e.v; if (e.v === 4) { o.v = 4; o.b = (Array.isArray(e.b) ? e.b : []).slice(0, 6).map(x => nguyen(x, 0, 999)); } return o; }
    if (e.k === 'kt' || e.k === 'bt') { o.n = nguyen(e.n, 0, 999); o.d = nguyen(e.d, 0, 100); return o; } if (e.k === 'them') return o;
    if (e.k === 'pa') { o.n = nguyen(e.n, 0, 30); return o; }
    if (e.k === 'nhip') { o.v = NHIP[e.v] ? e.v : 'vua'; return o; }
    if (e.k === 'bo') { o.b = e.b ? 1 : 0; return o; } if (e.k === 'vuot') { o.ds = (Array.isArray(e.ds) ? [...new Set(e.ds.filter(x => typeof x === 'string' && ID.test(x)))] : []).slice(0, 120); o.i = nguyen(e.i, 0, 9999); return o.ds.length ? o : null; }
    if (!ID.test(e.m)) return null; o.m = e.m; if (['biet', 'xem', 'kp'].includes(e.k)) return o; if (e.k !== 'tl' || !KN[e.s] || !['moi', 'on', 'luyen', 'dau', 'bt', 'kt', 'boss'].includes(e.src)) return null;
    o.s = e.s; o.src = e.src; o.d = e.d === null ? null : e.d ? 1 : 0; if (e.g) o.g = 1; if (e.sua) o.sua = 1; if (e.o) o.o = 1; if (e.ch) o.ch = String(e.ch).slice(0, 80); if (['go', 'chon', 'het'].includes(e.l)) o.l = e.l; return o;
  }
  /* Nhập tiến độ khách vào tài khoản: giữ nguyên mọi thứ tài khoản đã có, chỉ thêm mục còn thiếu */
  function gop(s, g, nay) {
    if (!g || typeof g !== 'object') return s; const O = o => (o && typeof o === 'object' ? o : {}), KNs = K => { const r = {}; for (const x in KN) if (O(K)[x] && /^[01]{1,10}$/.test(K[x][0])) r[x] = [K[x][0], nguyen(K[x][1], 0, nay)]; return r; }; let n = 0;
    for (const k of Object.keys(O(g.m)).slice(0, 6000)) { const x = g.m[k]; if (ID.test(k) && Array.isArray(x) && !s.m[k]) { s.m[k] = [nguyen(x[0], 1, 7), nguyen(x[1], 0, nay + 129600), nguyen(x[2], 0, nay), KNs(x[3])]; delete s.cu[k]; n++; } }
    for (const k of Object.keys(O(g.loi)).slice(0, 3000)) { const x = g.loi[k]; if (ID.test(k) && Array.isArray(x) && !s.loi[k] && KN[x[2]]) s.loi[k] = [nguyen(x[0], 1, 999), nguyen(x[1], 0, nay), x[2], String(x[3] || '').slice(0, 80), nguyen(x[4], 0, 1), ['go', 'chon', 'het'].includes(x[5]) ? x[5] : 'chon']; }
    for (const d of Object.keys(O(g.tk)).slice(-400)) { const x = g.tk[d]; if (/^\d{4}-\d\d-\d\d$/.test(d) && Array.isArray(x) && !s.tk[d]) { const q = {}; for (const y in KN) if (O(x[3])[y]) q[y] = [nguyen(x[3][y][0], 0, 9999), nguyen(x[3][y][1], 0, 9999)]; s.tk[d] = [nguyen(x[0], 0, 999), nguyen(x[1], 0, 999), nguyen(x[2], 0, 9999), q]; if (x[4]) s.tk[d][4] = nguyen(x[4], 0, 999); } }
    for (const a of ['kt', 'bt']) for (const n of Object.keys(O(g[a])).slice(0, 999)) if (/^\d{1,3}$/.test(n)) { s[a] = s[a] || {}; s[a][n] = Math.max(s[a][n] || 0, nguyen(g[a][n], 0, 100)); } if (g.vu && !s.vu) s.vu = nguyen(g.vu, 0, 9999); if (!s.lt && g.lt && /^\d{4}-\d\d-\d\d$/.test(g.lt.d) && NHIP[g.lt.nh]) s.lt = { d: g.lt.d, b: nguyen(g.lt.b, 0, 999), nh: g.lt.nh };
    if (g.bo) s.bo = 1; if (Array.isArray(g.pa)) s.pa = [...new Set([...(s.pa || []), ...g.pa.slice(0, 40).map(x => nguyen(x, 0, 30))])];
    const H = O(g.kh); if (!s.kh && /^\d{4}-\d\d-\d\d$/.test(H.d)) { const e = sach({ id: 'gopgop', t: nay, k: 'kh', tu: H.tu, np: H.np, cau: H.cau, ct: H.ct, v: H.v, b: H.b }, nay); s.kh = { d: H.d, tu: e.tu, np: e.np, cau: e.cau, ct: e.ct, x: {}, ...(e.v ? { v: e.v } : {}), ...(e.b ? { b: e.b } : {}) }; for (const k of DS(e)) if (O(H.x)[k]) s.kh.x[k] = nguyen(H.x[k], 0, 7); }
    for (const k of Object.keys(O(g.cu)).slice(0, 500)) if (ID.test(k) && !s.m[k] && !(k in s.cu)) s.cu[k] = nguyen(g.cu[k], 0, 3);
    s.rev++; s.gop = n; return s;
  }
  return { SOBAI, KHOI, QUA, baiXong, viTri, canThi, duBt, quaKT, rutBai, phanTram, demNguoc, soNgay, DAT, THANG, NHANH, NHIP, HEN, KN, loTrinh, chiTieu, ngayVN, moi, rut, ap, denHan, tiLe, kyNang, tienDo, sach, gop, trong, xepLai, dungNghia, chuyen };
});
