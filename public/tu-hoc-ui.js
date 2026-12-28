/* TỰ HỌC: màn hình hôm nay, buổi học, sổ từ, sổ lỗi, thống kê. Luật tính bài và lịch ôn nằm ở tu-hoc.js. */
(function () {
  'use strict';
  const N = window.__nha, { el, doc, ghi, nut, NG } = N, T = window.TuHoc, P = $('#thv'), TR = window.TraTu;
  const phut = () => Math.floor((window.__gio ? window.__gio() : Date.now()) / 6e4), ma8 = () => Math.random().toString(36).slice(2, 10) + Math.random().toString(36).slice(2, 6), ai = () => N.tk || '~khach';
  const kS = set => 'th:' + ai() + ':' + set, kQ = set => 'thq:' + ai() + ':' + set, kP = set => 'thp:' + ai() + ':' + set, dangLam = x => { document.body.classList.toggle('danglam', !!x); document.body.classList.remove('dangthi'); };
  let ngu = '';                                         // ngôn ngữ đang mở trong phòng tự học
  let set = '', H = null, view = 'nay', p = null, khoa = false, dangGui = false, tai = 0;     // H: kho của cấp độ đang học, p: buổi đang học
  const nho = {};

  /* ---------- tải kho của 1 cấp độ (từ, ngữ pháp, câu ví dụ) ---------- */
  const js = src => new Promise((ok, loi) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = loi; document.head.append(s); });
  let choTV = null; const luat = () => (choTV = choTV || (window.TV ? Promise.resolve() : js('/tu-vung-web.js' + ((window.__bv || {})['tu-vung-web'] ? '?v=' + window.__bv['tu-vung-web'] : ''))).catch(e => { choTV = null; throw e; }));
  const dangTai = {}, moKho = k => (nho[k] ? Promise.resolve(nho[k]) : (dangTai[k] = dangTai[k] || taiKho(k).finally(() => { delete dangTai[k]; })));
  async function taiKho(k) {
    const cho = TR.tai(k).catch(() => null), [kho] = await Promise.all([fetch(TR.url('kho/' + k)).then(r => { if (!r.ok) throw new Error('kho ' + r.status); return r.json(); }), luat()]), K = window.TV.kho(kho), W = new Map(), G = new Map(), C = new Map(), lang = k.slice(0, 2), vd = new Map();
    for (const b of K.lay(k) || []) for (const w of b.w) { const m = 't' + window.TV.ma(w[0], w[2]); if (!W.has(m)) W.set(m, { m, w: w[0], r: w[1] || '', n: w[2], s: w[3] || (lang === 'ja' && w[1] ? w[1] : w[0]), t: b.t.replace(/ \(\d+\)$/, '') }); }
    for (const g of K.np(k).flat()) { const m = 'g' + window.TV.ma(g.ten, 'np'); if (!G.has(m)) G.set(m, { m, ten: g.ten, c: g.c }); }
    // câu ví dụ có sẵn trong phần ôn tập và ngữ pháp: lấy câu ngắn nhất có chứa từ đó
    const them = (w, f, m) => { const x = vd.get(w); if (!x || x.f.length > f.length) vd.set(w, { f, m }); }; for (const x of [...K.on(k).flat(), ...K.np(k).flat().flatMap(g => g.c)]) { if (lang === 'en') for (const w of x.f.toLowerCase().match(/[a-z'-]+/g) || []) them(w, x.f, x.m); else for (const [w] of window.TV.catTu(x.f)) them(w, x.f, x.m); }
    // thứ tự học theo giáo trình và câu ví dụ riêng của từng từ (public/hoc). Thiếu file thì vẫn học được theo thứ tự cũ
    let w0 = [...W.keys()]; const D = await cho; if (lang !== 'en') TR.tai('han-viet').catch(() => { });
    const B = []; if (D) { const o = [], tach = (s, c) => (s.match(/.{4}/g) || []).map(x => c + x); (D.gt || []).forEach(([t, L], c) => L.forEach(([a, b, d], j) => { const w = tach(a, 't').filter(m => W.has(m)); for (const m of w) { W.get(m).t = t; o.push(m); } B.push({ i: B.length, c, ten: t + (L.length > 1 ? ' (' + (j + 1) + ')' : ''), chuong: t, w, g: tach(b, 'g').filter(m => G.has(m)), s: tach(d, 'c') }); })); w0 = [...new Set([...o, ...w0])];
      for (const [h, chu] of [[D.hinh, 0], [D.hinhc, 1]]) for (const s in h || {}) for (const m of tach(h[s], 't')) { const w = W.get(m); if (w && !w.hinh) { w.hinh = s; w.hinhc = chu; } } for (const [t, f, m] of D.cau || []) { const w = window.TV.cauTron(f, lang), k2 = 'c' + window.TV.ma(w, m); C.set(k2, { m: k2, w, f, n: m, t, r: '', s: w }); } for (const c in D.vd) { const w = W.get('t' + c); if (w) w.vd = { f: D.vd[c][0], m: D.vd[c][1] }; } }
    if (B.length) catB(k, B);
    const g0 = [...new Set([...B.flatMap(b => b.g), ...G.keys()])], c0 = [...C.keys()], cr = Math.min(D.rieng || c0.length, c0.length), theoW = new Map(); for (const x of K.on(k).flat()) { const w = window.TV.cauTron(x.f, lang), m = 'c' + window.TV.ma(w, x.m); if (!C.has(m)) C.set(m, { m, w, f: x.f, n: x.m, t: 'Câu ôn tập', r: '', s: w, on: 1 }); }   // câu trong đề Ôn tập: chỉ để tra khi nằm trong sổ lỗi, không tính vào bài học (c0 đã chốt ở trên)
    for (const [m, w] of W) { const x = lang === 'en' ? w.w.toLowerCase() : w.w; if (!theoW.has(x)) theoW.set(x, []); theoW.get(x).push(m); } return (nho[k] = {   // cr: số câu riêng của cấp này, phần sau là câu mượn của cấp gần nhất để ngày nào cũng có câu
      theoW, B, cr, k, lang, K, W, G, C, vd, w0, g0, c0, L: T.loTrinh(k, w0.length, g0.length, c0.length) });
  }

  /* ---------- lưu và đồng bộ ---------- */
  const lay = (k = set) => { const s = T.chuyen(doc(kS(k), null)) || T.moi(k); if (!N.tk && T.nhanTu(s, q => doc(kS(q), null)) > 0) ghi(kS(k), s); return s; }, hang = (k = set) => doc(kQ(k), []);
  function bao(x) { const e = $('#thdb'); e.textContent = x || (N.tk ? (hang().length ? 'Đang chờ đồng bộ ' + hang().length + ' câu trả lời.' : '') : view === 'nay' && !p ? 'Bạn đang học chế độ khách: tiến độ chỉ lưu trên máy này. Đăng nhập để không bị mất.' : ''); }
  function sk(e, k = set) { const s = lay(k); e.id = ma8(); e.t = phut(); const x = T.ap(s, e); ghi(kS(k), s); if (N.tk) { ghi(kQ(k), [...hang(k), e]); gui(k); } return x; }
  function nhanBan(k, s) { const q = hang(k); s = s || T.moi(k); for (const e of q) T.ap(s, e); ghi(kS(k), s); }
  function gui(k = set) {
    if (!N.tk || dangGui || !k) return; const q = hang(k); if (!q.length) return bao(); if (!S.connected) return bao(); dangGui = true; const u = N.tk, het = setTimeout(() => { dangGui = false; bao(); }, 9000), gui1 = q.slice(0, 150);
    S.emit('th:gui', { set: k, ev: gui1, rev: q.length > 150 ? -1 : lay(k).rev }, x => { clearTimeout(het); dangGui = false; if (N.tk !== u || !x || !x.ok) return bao(); ghi(kQ(k), hang(k).filter(e => !x.nhan.includes(e.id))); if (x.s) { nhanBan(k, x.s); if (!p && !document.body.classList.contains('danglam') && k === set && !$('#th').classList.contains('hidden')) ve(); } bao(); if (hang(k).length) setTimeout(() => gui(k), 50); });
  }
  const dongBo = k => new Promise(ok => { if (!N.tk || !S.connected) return ok(); const h = setTimeout(ok, 4000); S.emit('th:lay', { set: k }, x => { clearTimeout(h); if (x && x.ok) nhanBan(k, x.s); ok(); if (hang(k).length) gui(k); }); });
  S.on('connect', () => setTimeout(() => gui(), 1200)); setInterval(() => gui(), 20000);
  addEventListener('storage', e => { if (e.key === kS(set) && !p && !document.body.classList.contains('danglam') && !$('#th').classList.contains('hidden')) ve(); });

  /* ---------- mở khóa học, chốt bài hôm nay ---------- */
  async function mo(k) {
    const lan = ++tai; set = k; ngu = k.slice(0, 2); ghi('vbcap', k);   // lần sau mở web là tải sẵn bài của cấp này (xem tools/build_cf.js)
    dangLam(0); veNgon(); P.textContent = ''; P.append(el('p', 'nho', 'Đang tải bài…')); $('#thtab').hidden = true;
    const co = doc(kS(k), null), cho = dongBo(k); try { const x = await moKho(k); if (lan !== tai) return; H = x; if (!co) await cho; } catch (e) { if (lan !== tai) return; P.textContent = ''; P.append(el('p', 'loi', 'Chưa tải được dữ liệu của cấp độ này. Kiểm tra mạng rồi thử lại nhé.'), nut('Thử lại', false, () => mo(k), 'nut chinh')); return; }
    if (lan !== tai) return; if (N.hs.cap[ngu] !== k || !N.hs.ngon.includes(ngu)) { N.hs.cap[ngu] = k; if (!N.hs.ngon.includes(ngu)) N.hs.ngon = [...N.hs.ngon, ngu]; N.luu(); veNgon(); } chotBai(); p = null; ve('nay'); const r0 = lay().rev;
    if (co) cho.then(() => { if (lan === tai && set === k && !p && lay().rev !== r0 && view === 'nay' && !document.body.classList.contains('danglam') && !document.querySelector('dialog[open]')) ve(); });   // có tiến độ trên máy rồi: vẽ ngay, đồng bộ xong mà khác thì vẽ lại
    setTimeout(() => san(k), 800);   // bảng nghĩa tải sẵn để bấm vào từ là hiện ngay
  }
  /* Chốt bài hôm nay theo giáo trình. Danh sách kiểu cũ đang học dở thì giữ tới hết ngày */
  function chotBai() {
    let s = lay(); const d = T.ngayVN(phut()), K = s.kh; if (K && K.d >= d && K.v === 4 && !K.tu.length && !K.np.length && T.viTri(s, H.B) >= 0 && T.canThi(s, H.B) < 0) { sk({ k: 'them' }); s = lay(); }
    if (!s.kh || s.kh.d < d) return sk(T.rutBai(s, H.B, phut())); if ((s.kh.v || 1) < 4) { const e = T.rutBai(s, H.B, phut()); if (T.xepLai(s, e)) sk(e); }
  }

  /* ---------- các màn hình ---------- */
  function ve(v) {
    if (v) view = v; if (!H) return; chotBai(); p = null; dangLam(0); veNgon(); $('#thtab').hidden = false; $('#tht').textContent = 'Tự học'; document.querySelectorAll('#thtab button').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === view)); P.textContent = ''; bao(); ({ nay: veNay, kn: () => window.KyNang.ve(), so: veSoTay, tke: veTke })[view]();
  }
  document.querySelectorAll('#thtab button').forEach(b => { b.onclick = () => { ve(b.dataset.v); scrollTo(0, 0); }; });
  const ngayDep = d => d.slice(8) + '/' + d.slice(5, 7) + '/' + d.slice(0, 4), thangDep = x => (Math.round(x * 10) / 10).toString().replace('.', ','), cong = (d, n) => new Date(Date.parse(d + 'T00:00:00Z') + n * 864e5).toISOString().slice(0, 10);
  function chonKhoa() {
    H = null; p = null; $('#thtab').hidden = true; $('#thdb').textContent = ''; P.textContent = ''; const K = N.KHO || []; P.append(el('h2', '', 'Chọn cấp độ t' + NG[ngu].slice(1)));
    for (const n of [ngu]) { const o = el('div', 'caps'); for (const x of K.filter(x => x.k.startsWith(n))) { const tu = x.bai.reduce((a, b) => a + b[1], 0), np = x.np.reduce((a, b) => a + b[2], 0), L = T.loTrinh(x.k, tu, np), b = nut(x.ten, false, () => mo(x.k)), co = doc(kS(x.k), null); b.append(el('small', '', T.SOBAI[x.k] + ' bài, ' + tu.toLocaleString('vi') + ' từ'), el('small', 'tdo', co ? N.so1(T.phanTram(co, x.k, tu + np)) + '%' : thangDep(L.thang) + ' tháng, ' + phutNgay(x.k, 'vua') + ' phút/ngày')); if (x.k === N.hs.cap[ngu]) b.setAttribute('aria-pressed', 'true'); o.append(b); } P.append(o); }
    P.append(el('p', 'nho', 'Bài học xếp theo trình tự giáo trình. Thời gian tính từ mức học trung bình, rút ngắn 30%. Số phút mỗi ngày là để làm hết nhiệm vụ, chưa tính học vượt. Đổi cấp độ thì tiến độ cấp cũ vẫn giữ nguyên.'));
  }
  const dong = (ten, a, b, f, phu) => { const l = el('div', 'thd'), t = el('div', 'tien'), i = el('i'); i.style.width = (b ? a / b : 0) * 100 + '%'; t.append(i); l.append(el('span', '', ten), el('b', '', b ? a + '/' + b : '0'), t); if (phu) l.append(el('small', '', phu)); if (f) l.append(nut(a ? 'Học tiếp' : 'Học riêng', false, f, 'nut')); return l; };
  /* Màn Hôm nay: phần trăm và đếm ngược ở trên, rồi tới các bước của hôm nay */
  function veNay() {
    const s = lay(), B = H.B, t = T.tienDo(s), C = N.cap(set), i0 = T.viTri(s, B), xongBai = i0 < 0 ? B.length : i0, dd = doDang(set), dn = T.demNguoc(s, set, xongBai, phut()), pt = T.phanTram(s, set, H.w0.length + H.g0.length);
    const h = el('div', 'thk'); h.append(el('h2', '', C.ten), nut('Đổi cấp độ', false, chonKhoa, 'chu')); P.append(h);
    const lt = el('div', 'ltr'), tb = el('div', 'tien'), ti = el('i'); ti.style.width = pt + '%'; tb.append(ti); lt.append(el('span', '', 'Đã xong bài ' + xongBai + '/' + B.length), el('b', '', N.so1(pt) + '%'), tb); P.append(lt);
    if (i0 >= 0) P.append(el('p', 'dnguoc' + (dn.cham ? ' cham' : ''), dn.con ? 'Còn ' + dn.con + ' ngày để đạt 100%, hạn ' + ngayDep(dn.han) + '. ' + nhipDo(dn, s) : 'Đã qua hạn, còn ' + (B.length - xongBai) + ' bài. Đổi nhịp học ở dưới để đặt lại hạn mới.')); else P.append(el('p', 'dnguoc', 'Bạn đã học hết ' + B.length + ' bài của ' + C.ten + '.'));
    if (!H.w0.length) P.append(el('p', 'loi', 'Cấp độ này chưa có dữ liệu từ vựng.'));
    veNV(s, dd);
    const xongMoi = !t.con.filter(k => k[0] !== 'c').length && !t.cu.length, da = homNayXong(s), o = el('div', 'hang'), pa = H.lang === 'zh' && window.PhatAm, daPa = (s.pa || []).length;
    if (xongMoi && Object.keys(s.m).length) o.append(nut('Ôn thêm từ cũ', false, () => batDau('luyen'), 'nut')); if (da.length) o.append(nut('Đấu với từ vừa học', false, () => dauTu(da), 'nut')); if (pa && (daPa || set !== 'zh-1')) o.append(nut('Luyện phát âm', false, () => window.LuyenAm.ve(), 'nut')); if (o.children.length) P.append(o);
    if (window.HocVuot && i0 >= 0) P.append(nut('Đã biết phần này? Học vượt', false, () => window.HocVuot.mo(), 'chu'));
    // toàn bộ giáo trình: chương nào, bài nào, đang ở đâu
    const tl = el('details', 'them'); tl.append(el('summary', '', 'Giáo trình ' + C.ten + ': ' + new Set(B.map(b => b.c)).size + ' chương, ' + B.length + ' bài')); const G = el('ol', 'gtr'); let c0 = -1, L9 = null; B.forEach((b, i) => { if (b.c !== c0) { c0 = b.c; const x = B.filter(y => y.c === c0), n = x.filter(y => T.baiXong(s, y)).length, l = el('li', n === x.length ? 'xong' : i0 >= 0 && B[i0].c === c0 ? 'dang' : ''); l.append(el('b', '', b.chuong), el('span', '', n + '/' + x.length + ' bài')); L9 = x.flatMap(y => y.g).map(m => (H.G.get(m) || {}).ten).filter(Boolean).join(', '); if (L9) l.append(el('small', '', L9)); G.append(l); } }); tl.append(G); P.append(tl);
    const nh = el('details', 'them'); nh.append(el('summary', '', 'Nhịp học')); nh.append(el('p', 'nho', 'Mỗi bài có khoảng ' + Math.round(H.w0.length / B.length) + ' từ, kèm ngữ pháp và câu giao tiếp. Đổi nhịp thì áp dụng từ ngày mai và đặt lại hạn.')); const q = el('div', 'kieu'), hien = s.nhm ? s.nhm.v : s.nh; for (const k in T.NHIP) { const b = nut(T.NHIP[k][0], hien === k, () => { sk({ k: 'nhip', v: k }); ve(); const D9 = document.querySelectorAll('#thv details'); D9[D9.length - 1].open = true; }); b.append(el('small', '', { nhe: '1 bài trong 2 ngày', vua: '1 bài mỗi ngày', nhanh: '3 bài trong 2 ngày' }[k] + ', khoảng ' + phutNgay(set, k) + ' phút mỗi ngày, còn ' + T.soNgay(B.length - xongBai, k) + ' ngày')); q.append(b); } nh.append(q); P.append(nh);
    const kl9 = window.KhoLau && window.KhoLau.dangAn(); if (kl9) P.append(nut('Hiện lại Tiểu Khô Lâu (đang ẩn ' + kl9 + ')', false, () => window.KhoLau.hien(), 'chu'));
  }
  /* ---------- NHIỆM VỤ HÔM NAY: danh sách tính ở T.nhiemVu, ở đây chỉ vẽ, bấm vào là làm luôn ---------- */
  const phutNgay = (k, nh) => (T.MOI_NGAY[k] || [0, 0, 0])[Math.max(0, Object.keys(T.NHIP).indexOf(nh))], baiSo = L => (L.length > 1 ? 'bài ' + (L[0] + 1) + ' và ' + (L[L.length - 1] + 1) : 'bài ' + (L[0] + 1)), hoa = x => x[0].toUpperCase() + x.slice(1), nPhut = x => Math.max(1, Math.round(x)) + ' phút';
  const nhipDo = (dn, s) => { const k = T.NHIP[s.nh] ? T.NHIP[s.nh][1] : 1; return dn.cham ? 'Bạn đang chậm ' + dn.cham + ' bài. Mỗi ngày học bù thêm một lượt thì ' + Math.ceil(dn.cham / k) + ' ngày nữa là kịp.' : dn.nhanh ? 'Bạn đang nhanh hơn ' + dn.nhanh + ' bài.' : 'Bạn đang đúng tiến độ.'; };
  /* Giáo trình của từng cấp ở dạng gọn, giữ trên máy để trang chủ tính được nhiệm vụ mà không phải tải cả kho */
  const nhoB = {}, layB = k => { if (nho[k]) return nho[k].B; if (nhoB[k]) return nhoB[k]; const x = doc('thb:' + k, null), t = (a, c) => (a.match(/.{4}/g) || []).map(y => c + y); return Array.isArray(x) && x.length === T.SOBAI[k] ? (nhoB[k] = x.map(([ten, w, g, c]) => ({ ten, w: t(w, 't'), g: t(g, 'g'), s: t(c, 'c') }))) : null; };
  const catB = (k, B) => { const x = JSON.stringify(B.map(b => [b.ten, ...[b.w, b.g, b.s].map(L => L.map(m => m.slice(1)).join(''))])); try { if (localStorage.getItem('thb:' + k) !== x) localStorage.setItem('thb:' + k, x); } catch (_) { /* hết chỗ lưu: trang chủ tự tải kho */ } };
  function tinhNV(k = set) {
    const B = layB(k); if (!B || !B.length) return null; const s = lay(k), l = k.slice(0, 2), C = N.cap(k), hoc = N.hs.hoc, dem = x => Object.keys(hoc[x + '-' + k] || {}).length;
    const pa = s.bo ? 0 : k === 'zh-1' && window.PhatAm ? window.PhatAm.SO - (s.pa || []).length : k === 'ja-n5' ? 9 - Object.values(hoc[l + '-nt'] || {}).filter(x => x >= 60).length : 0;
    return T.nhiemVu(s, B, k, phut(), { pa: Math.max(0, pa), de: C ? C.on.length - dem('on') : 0, thi: window.ThiThu ? window.ThiThu.DE - dem('thi') : 0, toc: doc('vbtoc', 1), vd: window.HocVideo ? window.HocVideo.viec(l) : null });
  }
  function chuNV(v, B, k) {                             // [tên việc, giải thích, chữ trên nút]
    const b = v.b || [], ten = b.length ? b.map(i => (B[i] || {}).ten).filter(Boolean).join(', ') : '', x = v.bai != null ? ' bài ' + (v.bai + 1) : '';
    return ({
      pa: () => [k.startsWith('zh') ? 'Học ' + v.n + ' bài phát âm' : 'Học ' + v.n + ' hàng trong bảng chữ', (v.a ? 'Đã xong ' + v.a + '/' + v.n + '. ' : '') + (k.startsWith('zh') ? 'Nghe đúng thanh trước thì đọc từ mới sẽ đúng ngay.' : 'Đọc được chữ rồi thì nhớ từ mới nhanh hơn nhiều.'), 'Học'],
      on: () => ['Ôn ' + v.n + ' mục sắp quên', (v.a ? 'Đã ôn ' + v.a + '/' + v.n + '. ' : '') + (v.du > v.n - v.a ? 'Đang dồn ' + v.du + ' mục, mỗi ngày ôn ' + v.n + ' là đủ.' : 'Ôn trước rồi mới học bài mới.'), 'Ôn'],
      vd: () => ['Ôn ' + v.n + ' từ từ video', (v.a ? 'Đã ôn ' + v.a + '/' + v.n + '. ' : '') + 'Từ bạn đã lưu khi xem video.', 'Ôn'],
      moi: () => [b.length ? (v.bu ? 'Học bù ' + baiSo(b) : hoa(baiSo(b))) + ': ' + ten : 'Bài hôm nay', v.dem.map((n, j) => (n ? n + [' từ', ' mẫu ngữ pháp', ' câu giao tiếp'][j] : '')).filter(Boolean).join(', ') + (v.a && !v.xong ? '. Đã xong ' + v.a + '/' + v.n : ''), v.a ? 'Học tiếp' : v.bu ? 'Học bù' : 'Học bài mới'],
      bt: () => ['Bài tập ' + baiSo(b), 'Hoàn thành câu, dịch câu bằng từ vừa học.', 'Làm bài tập'],
      kt: () => { const a = v.nhom * T.KHOI, z = Math.min(B.length, a + T.KHOI), c = (lay(k).kt || {})[v.nhom]; return ['Kiểm tra bài ' + (a + 1) + ' đến ' + z, (c != null && !v.xong ? 'Lần trước ' + c + '%. ' : '') + 'Đúng từ ' + T.QUA + '% mới mở bài ' + (z + 1) + '.', 'Làm bài kiểm tra']; },
      ht: () => ['Hội thoại' + x, 'Nghe một đoạn, trả lời 3 câu.', 'Nghe'], tr: () => ['Bài đọc' + x, 'Đọc rồi trả lời câu hỏi.', 'Đọc'], tc: () => ['Trò chuyện' + x, 'Nói vài câu với Tiểu Khô Lâu.', 'Trò chuyện'],
      boss: () => ['Đánh trùm', v.loi ? 'Sổ lỗi đang có ' + v.loi + ' mục, thắng thì xóa được.' : 'Sổ lỗi đã sạch.', 'Đánh trùm'],
      on2: () => ['Ôn lại từ vừa học', v.khoa ? 'Làm sau khi học bài mới 10 phút.' : v.doi > 0 ? 'Đợi ' + v.doi + ' phút nữa, ôn đúng lúc này nhớ lâu nhất.' : v.con2 ? 'Còn ' + v.con2 + ' mục.' : '', 'Ôn'],
      de: () => ['Làm 1 đề ôn tập', 'Bạn đã học hết bài, giờ ôn cả cấp.', 'Chọn đề'], thi: () => ['Thi thử', 'Làm trọn một đề như thi thật.', 'Chọn đề'],
      them: () => ['Học trước ' + baiSo(b) + ': ' + ten, v.nhieu ? 'Hôm nay bạn đã học thêm 2 bài rồi. Học nữa thì vài hôm tới phải ôn nhiều hơn.' : 'Học xong bài này là bạn đi trước lịch.', 'Học thêm'],
    })[v.k]();
  }
  function lamNV(v) {
    const K = window.KyNang, BT = window.BaiTap; if (v.k === 'on' || v.k === 'on2') return batDau('on'); if (v.k === 'vd') return window.HocVideo.on(ngu); if (v.k === 'bt') { const D = lay().bt || {}; return BT.mo(v.b.find(i => D[i] == null)); } if (v.k === 'kt') return BT.thi(v.nhom);
    if (v.k === 'moi' || v.k === 'them') { if (v.cho || v.k === 'them') { sk({ k: 'them' }); chotBai(); } return batDau('moi'); }
    if (v.k === 'ht') return K.hoiThoai(v.bai); if (v.k === 'tr') return K.truyen(v.bai); if (v.k === 'tc') return window.TroChuyen.choi(v.bai); if (v.k === 'de' || v.k === 'thi') return N.di('on');
    if (v.k === 'boss') return void window.DanhTrum.vao(ngu, doc('vbtrumk', 'tron')).then(e => { if (e) bao(e); });
    if (v.k === 'pa') { if (H.lang === 'zh') { const da = lay().pa || [], i = Array.from({ length: window.PhatAm.SO }, (_, j) => j).find(j => !da.includes(j)); return window.PhatAm.hoc(i || 0, n => { sk({ k: 'pa', n }); thuongNV(); }); } const D = N.hs.hoc['ja-nt'] || {}, i = Array.from({ length: 9 }, (_, j) => j).find(j => !(D[j] >= 60)); return K.bai(i || 0); }
  }
  /* Việc tiếp theo, dùng ở màn hình xong bài và trang chủ */
  const tiepNV = (k = set) => { const x = tinhNV(k); return x && x.tiep ? { v: x.tiep, chu: chuNV(x.tiep, layB(k), k), k } : null; };
  /* Buổi học bỏ dở: chỉ mời làm tiếp khi phần còn lại vẫn còn việc thật */
  const doDang = k => { const b = doc(kP(k), null); if (!b || !b.q || !b.i || b.i >= b.q.length) return null; const s = lay(k), con = b.q.slice(b.i); return (b.loai === 'moi' ? con.some(q => !s.m[q.m]) : b.loai === 'on' ? con.some(q => s.m[q.m] && T.toiHan(s.m[q.m], phut())) : true) ? b : null; };
  async function diNV(k, tiepDo) { if (!H || H.k !== k || set !== k) { show('th'); view = 'nay'; await mo(k); } if (!H || H.k !== k) return; view = 'nay'; const d9 = tiepDo && doDang(k); if (d9) { p = d9; return cau(); } chotBai(); const x = tinhNV(k); if (x && x.tiep) lamNV(x.tiep); else ve('nay'); scrollTo(0, 0); }
  /* Cộng điểm: xong hết việc của ngày được 100 điểm mỗi tiếng, mỗi nhiệm vụ thêm 20 điểm. Trả về các dòng thông báo */
  function thuongNV(k = set) {
    const l = k.slice(0, 2), x = tinhNV(k); N.tang({}); const v = N.hs.nv, o = []; if (!x) return o; if (x.xong && !v['th' + l]) o.push(...N.tang({ ['th' + l]: 1 }));
    const m = x.themXong - (v['v' + l] || 0); if (m > 0) { N.hs.diem += m * 20; v['v' + l] = x.themXong; o.push('nhiệm vụ thêm (+' + m * 20 + ' điểm)'); } if (o.length) N.luu(); return o;
  }
  const hangNV = (v, B, k, chinh, goi) => {
    const [a, b, c] = chuNV(v, B, k), l = el('li', v.xong ? 'xong' : chinh ? 'dang' : v.khoa ? 'khoa' : ''), d = el('div'); d.append(el('b', '', a)); if (!v.xong && b) d.append(el('span', '', b)); l.append(d); if (v.xong) l.append(el('i', '', 'Xong')); else { l.append(el('small', 'nvp', nPhut(v.con || v.phut))); if (!v.khoa && !(v.k === 'on2' && v.doi > 0)) l.append(nut(c, false, goi, chinh ? 'nut chinh' : 'nut')); }
    if (v.k === 'pa' && !v.xong) d.append(nut(k.startsWith('zh') ? 'Bỏ qua phát âm' : 'Bỏ qua bảng chữ', false, () => window.HocVuot.boQua(), 'chu')); return l;
  };
  let henNV = 0;
  function veNV(s, dd) {
    const x = tinhNV(), B = H.B; if (!x) return; clearTimeout(henNV); thuongNV(); const d = el('div', 'nvdau'); d.append(el('h3', '', 'Nhiệm vụ hôm nay'), el('span', '', x.xong ? 'Đã xong cả ' + x.viec.length + ' việc' : 'Xong ' + x.xongViec + '/' + x.viec.length + ', còn khoảng ' + x.con + ' phút')); P.append(d);
    if (dd) { const l = el('div', 'nvdo'); l.append(el('span', '', 'Bạn đang làm dở ở bước ' + (dd.i + 1) + ' trên ' + dd.q.length + '.'), nut('Tiếp tục', false, () => { p = dd; cau(); }, 'nut chinh')); P.append(l); }
    const U = el('ol', 'buocs nvu'); for (const v of x.viec) U.append(hangNV(v, B, set, !dd && v === x.tiep, () => lamNV(v))); P.append(U);
    if (!x.viec.length) P.append(el('p', 'vis', 'Hôm nay không có việc nào bắt buộc. Vào Luyện tập hoặc Ôn tập để giữ kiến thức nhé.'));
    const cho = [...x.viec, ...x.them].filter(v => v.k === 'on2' && v.doi > 0); if (cho.length) { const m = set; henNV = setTimeout(() => { if (set === m && view === 'nay' && !p && !document.body.classList.contains('danglam') && !$('#th').classList.contains('hidden')) ve(); }, Math.min(...cho.map(v => v.doi)) * 6e4 + 3e3); }
    if (!x.ranh) { P.append(el('p', 'nho', 'Làm hết thì được 100 điểm và mở thêm nhiệm vụ học vượt.')); return; }
    const e = el('div', 'nvdau'); e.append(el('h3', '', 'Nhiệm vụ thêm'), el('span', '', 'Không bắt buộc, mỗi việc 20 điểm')); if (x.them.length) { P.append(e); const V = el('ol', 'buocs nvu'); const dau = x.them.find(v => !v.xong && !v.khoa && !(v.k === 'on2' && v.doi > 0)); for (const v of x.them) V.append(hangNV(v, B, set, x.xong && v === dau && !v.nhieu, () => lamNV(v))); P.append(V); }
  }
  /* gọi từ hoc-vuot.js: mở hộp thoại dùng chung */
  const khiNao = t => { const d = t - phut(); return d <= 0 ? 'bây giờ' : d < 60 ? 'sau ' + d + ' phút' : d < 1440 ? 'sau ' + Math.round(d / 60) + ' giờ' : 'sau ' + Math.round(d / 1440) + ' ngày'; };
  const homNayXong = s => (s.kh ? s.kh.tu.filter(k => s.m[k]) : []);

  /* ---------- dựng câu hỏi ---------- */
  const xao = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }, KJ = /[\u4e00-\u9fff]/;
  const coGiong = () => { try { const v = speechSynthesis.getVoices(); return !v.length || H.lang === 'en' || v.some(x => new RegExp('^' + (H.lang === 'zh' ? '(zh|cmn)' : 'ja'), 'i').test(x.lang)); } catch (_) { return false; } };
  const manhCau = c => (H.lang === 'en' ? c.w.split(' ') : window.TV.catTu(c.f).map(x => x[0]).filter(x => !/^[。，！？、；：“”…]+$/.test(x))), xepDuoc = c => { const n = manhCau(c).length; return n > 2 && n < 12; };
  const kieuCo = m => { if (m[0] === 'c') return ['n', 'c', ...(coGiong() ? ['l'] : []), ...(xepDuoc(H.C.get(m)) ? ['x'] : [])]; if (m[0] === 'g') return ['m', 'v']; const w = H.W.get(m), o = ['n', 'c']; if (coGiong()) o.push('l'); if (H.lang !== 'en' && w.r && KJ.test(w.w)) o.push('d'); if (H.lang === 'en' || !doc('thbp', 0)) o.push('g'); if (khuyet(w) && !chuaBiet(w.vd.f, new Set([m, ...((lay().kh || {}).tu || [])])).length) o.push('k'); return o; };
  /* Câu ví dụ bỏ trống đúng chỗ của từ. Từ không có ví dụ, hoặc trong câu đã đổi dạng, thì trả null */
  const khuyet = w => (w && w.vd ? window.TV.khuyet(H.lang, w.w, w.vd.f) : null);
  /* Nghĩa đi kèm câu điền: câu dịch chưa nói rõ từ cần điền ("chào" mà đáp án là "chào buổi tối") thì nói thêm */
  const nghiaKhuyet = w => w.vd.m + (window.TV.canGoi(w.n, w.vd.m) ? ' Từ cần điền: ' + w.n + '.' : '');
  const cauTron = f => window.TV.cauTron(f, H.lang);
  /* ---------- từ nào trong câu là từ CHƯA HỌC ---------- */
  const san = (k = set) => { const l = k.slice(0, 2); return Promise.all([TR.tai('nghia-' + l), TR.tai('tim-' + l)]).catch(() => 0); }, BAC = { n5: 1, n4: 2, n3: 3, n2: 4, n1: 5, t1: 1, t2: 2, t3: 3, t4: 4, t5: 5, t6: 6 }, bac = c => BAC[c] || +c || 0;
  const NHO = { ja: /^([ぁ-ゖ]|さん|こと|です|でした|ます|から|まで|とき|よう|もの|って|けど|には|では|など|くん|ちゃん|ある|いる|する|ありません|あります)$/, zh: /^([的了得地着过吗呢吧啊把被就都也很个]|我们|你们|他们|她们|这个|那个)$/, en: /^([a-z]|'s|s|mr|ms|mrs|an|the|am|is|are|was|were|be|been|do|does|did|don't|doesn't|have|has|had|you|he|she|it|we|they|my|your|his|her|its|our|their|me|him|us|them|this|that|these|those|and|or|but|not|no|yes|to|of|in|on|at|for|with|from|by|as|if|so|what|who|how|when|where|why|will|can|there|here|let's)$/ };   // trợ từ và tiếng đệm: không tính là từ mới
  /* f: câu (kèm cách đọc), coi: các mã từ của bài đang làm, cũng tính là đã biết. Trả về [từ gốc, …] chưa học. Bảng nghĩa chưa tải xong thì trả [] */
  function chuaBiet(f, coi) {
    const D = TR.co('nghia-' + H.lang), I = TR.co('tim-' + H.lang); if (!D || !I) return []; const s = lay(), en = H.lang === 'en', c0 = bac(H.k.slice(3)), o = [], biet = m => s.m[m] || (coi && coi.has(m));
    for (const t0 of en ? f.match(/[A-Za-zÀ-ÿ][A-Za-zÀ-ÿ'’-]*/g) || [] : window.TV.catTu(f).map(x => x[0])) {
      const t = en ? t0.toLowerCase().replace(/’/g, "'") : t0; if (/^[\s。，、！？；：“”「」『』…（）()_＿!?,.・ー]+$/.test(t) || /^[0-9０-９]+$/.test(t) || NHO[H.lang].test(t)) continue;
      const E9 = (D[t] || '').split('~').map(x => x.split('|')).filter(x => x[0]), G9 = [...new Set([...(H.theoW.has(t) || I[t] ? [t] : []), ...(E9.length && E9[0][1] ? E9.filter(x => x[1]) : E9).map(x => x[0]).filter(x => !(/^[ァ-ヺー]+$/.test(t) && /[\u4e00-\u9fff]/.test(x)))])]; if (G9.some(x => NHO[H.lang].test(x))) continue; if (!G9.length) continue;
      if (!G9.some(g => (H.theoW.get(g) || []).some(biet) || (!H.theoW.has(g) && !((I[g] || []).length && Math.min(...I[g].map(x => bac(x[2]) || 0)) > c0)))) { const g = G9.find(x => H.theoW.has(x)) || G9[G9.length - 1]; if (!o.includes(g)) o.push(g); }
    } return o;
  }
  /* Dòng báo từ chưa học trong câu vượt cấp: chữ, cách đọc, nghĩa, bấm để nghe */
  function tuMoi(O, L) { if (!L.length) return; const p = el('p', 'tumoi'), D = TR.co('nghia-' + H.lang) || {}, I = TR.co('tim-' + H.lang) || {}; p.append(el('span', '', 'Câu nâng cao, có từ chưa học: ')); L.slice(0, 4).forEach((g, i) => { const w = (H.theoW.get(g) || []).map(m => H.W.get(m))[0], v = w ? [w.r, w.n] : I[g] ? [I[g][0][0], I[g][0][1]] : ((D[g] || '').split('~')[0].split('|')).slice(1), b = el('button', 'chu', g + (H.lang !== 'en' && v[0] && v[0] !== g ? ' (' + v[0] + ')' : '')); b.type = 'button'; b.lang = H.lang; b.onclick = () => nghe(w ? w.s : g, 0, 1); p.append(i ? '; ' : '', b, ' ' + (v[1] || '')); }); O.append(p); }
  /* Đáp án sai lấy từ những từ đã học và từ của bài hôm nay, chọn từ dễ nhầm nhất: cùng chủ đề, chung chữ Hán, đọc na ná, nghĩa gần. Chưa đủ 3 thì lấy trong cả cấp */
  function saiDaHoc(w, m, dich) {
    const s = lay(), i = H.B.findIndex(b => b.w.includes(m)), A = new Set([...Object.keys(s.m), ...(s.kh ? s.kh.tu : []), ...(i < 0 ? [] : H.B.slice(Math.max(0, i - 1), i + 1).flatMap(b => b.w))].filter(x => x[0] === 't' && H.W.has(x)).map(x => x.slice(1))); if (A.size < 6) return null;
    const o = H.K.saiTu(set, { w: w.w, m: w.n }, true, A, dich); return o.length === 3 ? o : null;
  }
  function hoi(m, k, src, sua) {
    const q = { m, k, src }; if (sua) q.sua = 1;
    if (m[0] === 'c') { const c = H.C.get(m); if (k === 'x') { const w = manhCau(c); q.w = xao(w.map((x, i) => [x, i])); if (q.w.every((x, i) => x[1] === i)) q.w.reverse(); return q; } const i = H.c0.indexOf(m), S4 = [], gan9 = c.on ? xao([...H.C.values()].filter(z => z.on)).sort((a, b) => Math.floor(Math.abs(a.n.length - c.n.length) / 6) - Math.floor(Math.abs(b.n.length - c.n.length) / 6)).map(z => z.m) : xao(H.c0.filter((_, j) => Math.abs(j - i) < 14)); for (const y of gan9.concat(xao(H.c0))) { const z = H.C.get(y); if (S4.length < 3 && y !== m && !S4.some(a => a.n === z.n) && !window.TV.cungY(z.n, c.n)) S4.push({ w: z.w, r: '', n: z.n }); } q.o = xao([{ w: c.w, r: '', n: c.n, dung: 1 }, ...S4]); return q; }
    if (k === 'n' || k === 'l' || k === 'c' || k === 'k') { const w = H.W.get(m), d9 = k === 'k' && w.vd ? w.vd.m : '', S3 = (saiDaHoc(w, m, d9) || H.K.saiTu(set, { w: w.w, m: w.n }, true, null, d9)).map(x => ({ w: x.w, r: x.r === x.w ? '' : x.r, n: x.m })); q.o = xao([{ w: w.w, r: w.r, n: w.n, dung: 1 }, ...S3]); }
    else if (k === 'm') { const g = H.G.get(m), u = Math.floor(Math.random() * g.c.length), c = g.c[u]; q.u = u; q.o = xao([{ n: c.d, dung: 1 }, ...H.K.saiNP(set, g, c, null, 1).slice(0, 3).map(x => ({ n: x.d, cua: x.ten }))]); }
    else if (k === 'v') vanDung(q, H.G.get(m)); return q;
  }
  const manh = t => t.replace(/[（(][^)）]*[)）]/g, '').split(/[・/／、,]/).map(x => x.replace(/^[〜～~\s…]+|[〜～~\s…]+$/g, '')).filter(x => x.length > 1 && !/[〜～~\s…]/.test(x));
  /* Bài vận dụng: Anh, Trung thì xếp lại câu; Nhật thì điền phần ngữ pháp còn thiếu; không dựng được thì chọn nghĩa đúng của câu */
  function vanDung(q, g) {
    q.u = Math.floor(Math.random() * g.c.length); const c = g.c[q.u];
    if (H.lang === 'ja') {
      const s = cauTron(c.f), x = manh(g.ten).filter(y => s.split(y).length === 2).sort((a, b) => b.length - a.length)[0];
      if (x) { const s9 = lay(), i9 = H.g0.findIndex(k => H.G.get(k) === g), gan = H.g0.map((k, i) => [s9.m[k] ? 0 : i < i9 ? 1 : 2 + (i - i9) / 100, k]).sort((a, b) => a[0] - b[0]), S2 = (gan.filter(x => x[0] < 2).length > 12 ? xao(gan.filter(x => x[0] < 2)) : gan).map(x => H.G.get(x[1])).filter(h => h !== g && !h.c.some(d => window.TV.cungY(d.d, c.d))).flatMap(h => manh(h.ten).slice(0, 1).map(y => ({ n: y, cua: h.ten }))).filter(y => y.n !== x && !x.includes(y.n) && !y.n.includes(x) && Math.abs(y.n.length - x.length) < 4), o = []; for (const y of S2) if (o.length < 3 && !o.some(z => z.n === y.n)) o.push(y); if (o.length === 3) { q.kv = 'dien'; q.cau = s.replace(x, '（　）'); q.x = x; q.o = xao([{ n: x, dung: 1 }, ...o]); return; } }
    } else { const w = (H.lang === 'en' ? c.f.split(' ') : window.TV.catTu(c.f).map(x => x[0]).filter(x => !/^[。，！？、；：“”]+$/.test(x))); if (w.length > 2 && w.length < 12) { q.kv = 'xep'; q.w = xao(w.map((x, i) => [x, i])); if (q.w.every((x, i) => x[1] === i)) q.w.reverse(); return; } }
    q.kv = 'dich'; q.o = xao([{ n: c.m, dung: 1 }, ...c.sai.map(n => ({ n }))]);
  }
  const nhoLai = m => { const s = lay(), K = kieuCo(m).filter(k => k !== 'n' && k !== 'm' && (H.lang === 'en' || k !== 'g')), st = s.kn && s.kn[m] || {}; return K.sort((a, b) => ((st[a] || [''])[0].length - (st[b] || [''])[0].length) || Math.random() - .5)[0]; };
  function dungMoi(ds) {                              // mỗi nhóm 5 từ: xem thẻ, nhận biết, tự nhớ lại; xen 1 mẫu ngữ pháp giữa các nhóm
    const s = lay(), b = m => { const c = T.trong(s, m); return c ? c[m] || 0 : 0; }, W = ds.filter(m => m[0] === 't' && H.W.has(m)), G = ds.filter(m => m[0] === 'g' && H.G.has(m)), C9 = ds.filter(m => H.C.has(m)), Q = [];
    const np = m => { const g = H.G.get(m); Q.push({ m, k: 'the', src: 'moi' }); if (!(b(m) & 1)) Q.push(hoi(m, 'm', 'moi')); Q.push(hoi(m, 'v', 'moi')); if (g.c.length > 1) Q.push(hoi(m, 'm', 'moi'), hoi(m, 'v', 'moi')); };
    for (let i = 0; i < W.length; i += 5) { const n = W.slice(i, i + 5); for (const m of n) Q.push({ m, k: 'the', src: 'moi' }); for (const m of xao(n)) if (!(b(m) & 1)) Q.push(hoi(m, 'n', 'moi')); for (const m of xao(n)) if (!(b(m) & 2)) Q.push(hoi(m, nhoLai(m), 'moi')); if (G.length) np(G.shift()); }
    G.forEach(np); for (const m of C9) Q.push({ m, k: 'the', src: 'moi' }); for (const m of C9) { if (!(b(m) & 1)) Q.push(hoi(m, 'n', 'moi')); if (!(b(m) & 2)) Q.push(hoi(m, xepDuoc(H.C.get(m)) ? 'x' : 'c', 'moi')); } return Q;   // câu giao tiếp học cuối buổi
  }
  const dungOn = (ds, src) => { const s = lay(); return ds.filter(m => H.W.has(m) || H.G.has(m) || H.C.has(m)).map(m => hoi(m, T.kyNang(s, m, kieuCo(m)), src)); };
  function batDau(loai) {
    const s = lay(), t = T.tienDo(s), han = T.denHan(s, phut()).filter(m => H.W.has(m) || H.G.has(m) || H.C.has(m)).slice(0, 40); let Q = [];
    if (loai === 'on' || loai === 'het') Q = dungOn(han, 'on'); if (loai === 'cu' || loai === 'het' || loai === 'moi') Q.push(...dungMoi(t.cu)); if (loai === 'het' || loai === 'moi') Q.push(...dungMoi(t.con)); if (loai === 't' || loai === 'g' || loai === 'c') Q = dungMoi(t.con.filter(k => k[0] === loai)); if (loai && loai.kn) Q = loai.ds.map(m => hoi(m, loai.kn, 'luyen')); if (loai === 'luyen') Q = dungOn(xao(Object.keys(s.m)).sort((a, b) => s.m[a][0] - s.m[b][0]).slice(0, 15), 'luyen'); if (Array.isArray(loai)) Q = dungOn(loai, 'luyen');
    if (!Q.length) return ve('nay'); p = { q: Q, i: 0, d: 0, n: 0, d0: T.ngayVN(phut()), tu0: Object.keys(s.m).length, t0: Date.now(), loai: typeof loai === 'object' ? 'luyen' : loai }; cau();
  }

  // máy tính: bấm phím 1 đến 4 để chọn đáp án
  addEventListener('keydown', e => { if (!p || khoa || document.querySelector('dialog[open]') || e.ctrlKey || e.metaKey || e.altKey || !/^[1-4]$/.test(e.key) || /INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return; const b = document.querySelectorAll('#thv .opt')[e.key - 1]; if (b && !b.disabled) b.click(); });
  /* ---------- buổi học ---------- */
  const doan = (cha, f, cls) => { const c = el('p', cls || 'cauvd'); c.lang = H.lang; if (H.lang === 'en') c.textContent = f; else veCau(c, f); cha.append(c); return c; };
  const nghe = (s, cham, ep) => { if (muted && !ep) return; docTu({ s, w: s, lang: H.lang, on: 1, khong: t => { const e = $('#thloi'); if (e) e.textContent = 'Máy này chưa có giọng đọc ' + t + '.'; } }, cham); };
  /* bấm vào 1 ô chữ khi xếp câu: đọc từ đó. Tiếng Nhật đọc theo cách đọc trong câu để không nhầm âm Kanji */
  const docO = (w, f) => { const x = H.lang === 'ja' && window.TV.catTu(f).find(y => y[0] === w); const m = (H.theoW.get(w) || [])[0]; nghe((x && x[1]) || (H.lang === 'ja' && m && H.W.get(m).r) || w); };
  const nutNghe = (s, ten) => nut(ten || 'Nghe', false, () => nghe(s, 0, 1), 'nut');
  const hoiKL = t => window.KhoLau && window.KhoLau.mo(t);
  /* câu ví dụ của 1 từ: bấm được từng từ, có nghĩa và nút nghe câu */
  const viDu = (c, w) => { const v = w.vd || H.vd.get(H.lang === 'en' ? w.w.toLowerCase() : w.w), o = el('div', 'vd'); if (!v) { const b = nut('Nhờ Tiểu Khô Lâu đặt câu', false, () => hoiKL('Đặt câu ví dụ với từ ' + w.w), 'chu'); if (window.KhoLau) c.append(b); return; } o.append(el('span', 'nhan', 'Ví dụ')); TR.cau(o, v.f, H.lang, { tu: w.w, hoi: hoiKL }); const m = el('p', 'nho', v.m + ' '); m.append(TR.nutNghe(cauTron(v.f), H.lang)); o.append(m); c.append(o); };
  const ghiDoc = (e, t) => { TR.ghepDoc(t, H.lang).then(f => { if (f && e.isConnected) veCau(e, f); }).catch(() => { }); return e; };   // thêm cách đọc trên chữ Hán của tên mẫu, đáp án
  const hvDong = w => { const h = H.lang === 'en' ? '' : TR.hanViet(w.w); return h ? el('p', 'hv', 'Hán Việt: ' + h) : ''; };
  /* nhãn cho mẫu ngữ pháp vượt cấp (xem NANGCAO trong tu-hoc.js) */
  const nhanNC = m => { const c = T.nangCao(set, m); if (!c) return []; const o = el('p', 'nho ncao'); o.append(el('small', 'nhannc', 'Nâng cao'), ' Mẫu này thuộc ' + c + '. Hiểu nghĩa là đủ, chưa cần dùng thành thạo.'); return [o]; };
  const chuTo = (w, r) => { const b = el('div', 'thchu'), x = el('b', '', w); x.lang = H.lang; b.append(x); if (!r && H.lang === 'ja' && /^[〜～~]|[〜～~]$/.test(w)) setTimeout(() => ghiDoc(x, w)); if (r) b.append(el('span', '', H.lang === 'en' ? '/' + r + '/' : r)); const ro = window.KyNang ? window.KyNang.ro(r || w) : ''; if (ro) b.append(el('span', 'romaji', ro)); return b; };
  function cau() {
    if (!p) return; if (p.i >= p.q.length) return het(); ghi(kP(set), p); khoa = false; const q = p.q[p.i], cg = H.C.get(q.m), w = H.W.get(q.m) || cg, g = H.G.get(q.m); if (!w && !g) { p.i++; return cau(); }
    $('#thtab').hidden = $('#thng').hidden = true; dangLam(1); bao(); P.textContent = ''; $('#tht').textContent = { on: 'Ôn lại', luyen: 'Luyện thêm', moi: 'Học mới' }[q.src]; const dau = el('div', 'meta'); dau.append(el('span', '', 'Bước ' + (p.i + 1) + ' / ' + p.q.length), el('span', '', N.cap(set).ten)); const b = el('div', 'pbar'), bi = el('i'); bi.style.width = p.i / p.q.length * 100 + '%'; b.append(bi); P.append(dau, b); scrollTo(0, 0);
    if (q.k === 'the') return the(q, w, g); const la9 = q.src === 'luyen' && w && (q.k === 'k' || q.k === 'x') ? chuaBiet(cg ? cg.f : w.vd.f, new Set([q.m])) : []; const O = el('div', 'thq'); P.append(O); const h = t => O.append(el('h2', '', t)), hd = t => O.append(el('p', 'nho', t));
    if (cg) {
      if (q.k === 'n') { h('Câu này nghĩa là gì?'); doan(O, cg.f); O.append(nutNghe(cg.s)); luaChon(q, O, x => x.n); setTimeout(() => { if (p && p.q[p.i] === q && !khoa) nghe(cg.s); }, 300); }
      else if (q.k === 'l') { h('Nghe rồi chọn nghĩa'); const a = el('div', 'hang giua'); a.append(nut('Nghe', false, () => nghe(cg.s, 0, 1), 'nut chinh'), nut('Nghe chậm', false, () => nghe(cg.s, .5, 1), 'nut'), nut('Không nghe được', false, () => { p.q[p.i] = hoi(q.m, 'n', q.src, q.sua); cau(); }, 'chu')); O.append(a); luaChon(q, O, x => x.n); setTimeout(() => { if (p && p.q[p.i] === q && !khoa) nghe(cg.s); }, 350); }
      else if (q.k === 'c') { h('Muốn nói câu này thì nói thế nào?'); O.append(chuTo(cg.n)); O.lastChild.firstChild.lang = 'vi'; luaChon(q, O, x => x.w, 1); }
      else { h('Xếp thành câu đúng'); hd(cg.n); xepCau(q, O); }
    }
    else if (q.k === 'n') { h('Từ này nghĩa là gì?'); O.append(chuTo(w.w, H.lang === 'en' ? w.r : q.src === 'moi' && w.r !== w.w ? w.r : ''), nutNghe(w.s)); luaChon(q, O, x => x.n); }
    else if (q.k === 'l') { h('Nghe rồi chọn nghĩa'); const a = el('div', 'hang giua'); a.append(nut('Nghe', false, () => nghe(w.s, 0, 1), 'nut chinh'), nut('Nghe chậm', false, () => nghe(w.s, .5, 1), 'nut'), nut('Không nghe được', false, () => { p.q[p.i] = hoi(q.m, 'n', q.src, q.sua); cau(); }, 'chu')); O.append(a); luaChon(q, O, x => x.n); setTimeout(() => { if (p && p.q[p.i] === q && !khoa) nghe(w.s); }, 350); }
    else if (q.k === 'c') { h('Từ nào có nghĩa này?'); O.append(chuTo(w.n)); O.lastChild.firstChild.lang = 'vi'; luaChon(q, O, x => x.w, 1); }
    else if (q.k === 'k') { const c = khuyet(w); if (!c) { p.q[p.i] = hoi(q.m, 'n', q.src, q.sua); return cau(); } h('Chọn từ điền vào chỗ trống'); TR.cau(O, c, H.lang, { hoi: hoiKL }); hd(nghiaKhuyet(w) + ' (Bấm vào từ để tra nghĩa)'); luaChon(q, O, x => x.w + (H.lang !== 'en' && x.r && x.r !== x.w ? '　' + x.r : ''), 1); }
    else if (q.k === 'd') { h('Từ này đọc thế nào?'); O.append(chuTo(w.w)); hd(H.lang === 'ja' ? 'Nhập romaji hoặc Hiragana rồi nhấn Enter.' : 'Nhập pinyin, không cần dấu, rồi nhấn Enter.'); oGo(q, O, t => window.TV.dungDoc({ w: w.w, r: w.r, lang: H.lang }, t) || window.TV.dung({ w: w.w, lang: H.lang }, t), w.r); }
    else if (q.k === 'g') { h(H.lang === 'en' ? 'Gõ từ tiếng Anh có nghĩa này' : 'Gõ từ có nghĩa này'); O.append(chuTo(w.n)); O.lastChild.firstChild.lang = 'vi'; hd(H.lang === 'en' ? 'Từ có ' + w.w.length + ' chữ cái, bắt đầu bằng "' + w.w[0] + '". Gõ xong nhấn Enter.' : 'Cách đọc: ' + (w.r || w.w) + '. ' + (H.lang === 'ja' ? 'Bật bàn phím tiếng Nhật, nhập romaji để ra ' + (KJ.test(w.w) ? 'Kanji' : 'chữ') : 'Bật bàn phím tiếng Trung, nhập pinyin để ra chữ Hán') + ' rồi nhấn Enter.'); oGo(q, O, t => window.TV.dung({ w: w.w, r: w.r, lang: H.lang }, t), w.w); if (H.lang !== 'en') O.append(nut('Máy tôi không có bàn phím này', false, () => { ghi('thbp', 1); p.q = p.q.map((x, i) => (i >= p.i && x.k === 'g' ? hoi(x.m, H.W.get(x.m).r && KJ.test(H.W.get(x.m).w) ? 'd' : 'c', x.src, x.sua) : x)); cau(); }, 'chu')); }
    else if (q.k === 'm') { h('Mẫu này dùng khi nào?'); O.append(chuTo(g.ten)); luaChon(q, O, x => x.n); }
    else { const c = g.c[q.u]; if (q.kv === 'dien') { h('Điền phần còn thiếu'); const x9 = q.x || (q.o.find(y => y.dung) || {}).n, t9 = TR.boTrong(c.f, x9); TR.cau(O, t9.f, 'ja', { hoi: hoiKL, goc: t9.goc, tru: x9 }); hd(c.m + ' (Bấm vào từ để tra nghĩa)'); O.append(el('p', 'btgoi', 'Dùng khi: ' + c.d)); luaChon(q, O, x => x.n, 1); [...O.querySelectorAll('.opt span')].forEach((s, i) => ghiDoc(s, q.o[i].n)); } else if (q.kv === 'xep') { h('Xếp thành câu đúng'); hd(c.m); xepCau(q, O); } else { h('Câu này nghĩa là gì?'); doan(O, c.f); O.append(nutNghe(cauTron(c.f))); luaChon(q, O, x => x.n); } }
    tuMoi(O, la9); O.append(el('p', 'loi', '')); O.lastChild.id = 'thloi'; const c = el('div', 'hang thduoi'); if (!q.sua && q.k !== 'v' && q.k !== 'x' || q.kv === 'dien') c.append(nut('Gợi ý', false, e => { q.g = 1; e.currentTarget.disabled = true; goiY(q, w); }, 'chu')); c.append(nut('Bỏ qua', false, () => { p.i++; cau(); }, 'chu')); O.append(c);
  }
  function the(q, w, g) {
    sk({ k: 'xem', m: q.m }); const c = el('div', 'thethe'), cg = H.C.get(q.m); P.append(c);
    if (cg) { c.append(el('small', '', 'Câu giao tiếp: ' + cg.t)); TR.cau(c, cg.f, H.lang, { hoi: hoiKL }); c.lastChild.previousSibling.classList.add('caugt'); const h9 = el('div', 'hang giua'); h9.append(nutNghe(cg.s), nut('Nghe chậm', false, () => nghe(cg.s, .5, 1), 'nut')); c.append(el('p', 'nghia', cg.n), h9, el('p', 'nho', 'Nghe rồi đọc to theo 3 lần. Bấm vào từng từ để xem nghĩa.')); setTimeout(() => { if (p && p.q[p.i] === q) nghe(cg.s); }, 300); }
    else if (w) { const b = chuTo(w.w, w.r !== w.w ? w.r : ''); b.firstChild.after(TR.nutNghe(w.s, H.lang)); b.classList.add('coloa'); c.append(el('small', '', w.t)); if (w.hinh) { const im = el('img', 'hinhtu' + (w.hinhc ? ' chu' : '')); im.src = '/hinh/' + w.hinh + '.svg'; im.alt = ''; im.width = im.height = w.hinhc ? 56 : 104; im.onerror = () => im.remove(); c.append(im); } c.append(b, hvDong(w), el('p', 'nghia', w.n)); viDu(c, w); setTimeout(() => { if (p && p.q[p.i] === q) nghe(w.s); }, 300); }
    else { c.append(chuTo(g.ten), ...nhanNC(q.m)); for (const x of g.c) { const d = el('div', 'cdung'); d.append(el('p', 'nghia', x.d)); TR.cau(d, x.f, H.lang, { hoi: hoiKL }); d.append(el('p', 'nho', x.m), nutNghe(cauTron(x.f), 'Nghe câu')); c.append(d); } }
    const h = el('div', 'hang'), t = nut('Tiếp', false, () => { p.i++; cau(); }, 'nut chinh'); h.append(t); if (w) h.append(nut(cg ? 'Tôi biết câu này rồi' : 'Tôi biết từ này rồi', false, () => { sk({ k: 'biet', m: q.m }); p.q = p.q.filter((x, i) => i <= p.i || x.m !== q.m); p.i++; cau(); }, 'nut')); P.append(h); if (w && !cg && window.KyNang) window.KyNang.nutRo(P, cau); t.focus({ preventScroll: true });
  }
  function luaChon(q, O, chu, ngoai) { const o = el('div', 'opts'); q.o.forEach((x, i) => { const b = el('button', 'opt'); b.type = 'button'; const s = el('span', '', chu(x)); if (ngoai) s.lang = H.lang; b.append(el('b', '', i + 1), s); b.onclick = () => tra(q, x.dung, { ch: chu(x), x, b, l: 'chon' }); o.append(b); }); O.append(o); }
  function oGo(q, O, dung, dap) { const f = el('form', 'thgo'), i = el('input'), b = el('button', 'nut chinh', 'Kiểm tra'); i.autocomplete = 'off'; i.autocapitalize = 'off'; i.spellcheck = false; i.enterKeyHint = 'done'; i.setAttribute('aria-label', 'Câu trả lời'); i.id = 'thgo'; f.append(i, b); f.onsubmit = e => { e.preventDefault(); const t = i.value.trim(); if (t) { i.disabled = b.disabled = true; tra(q, dung(t), { ch: t, l: 'go' }); } }; i.onkeydown = e => { if (e.key === 'Enter' && (e.isComposing || e.keyCode === 229)) e.stopPropagation(); }; O.append(f); i.dataset.dap = dap; setTimeout(() => i.focus({ preventScroll: true }), 60); }
  function xepCau(q, O) {
    const fc = H.C.has(q.m) ? H.C.get(q.m).f : H.G.get(q.m).c[q.u].f;
    const a = el('div', 'xep tren'), b = el('div', 'xep'), ch = [], k = nut('Kiểm tra', false, () => { if (ch.length < q.w.length) return; const t = ch.map(i => q.w[i][0]); tra(q, t.join('\u0001') === [...q.w].sort((x, y) => x[1] - y[1]).map(x => x[0]).join('\u0001'), { ch: t.join(H.lang === 'en' ? ' ' : ''), l: 'chon' }); }, 'nut chinh');
    const v = () => { a.textContent = b.textContent = ''; ch.forEach((i, j) => { const n = nut(q.w[i][0], false, () => { if (!khoa) { ch.splice(j, 1); v(); docO(q.w[i][0], fc); } }, 'manh'); n.lang = H.lang; TR.docO(n, q.w[i][0], fc, H.lang); a.append(n); }); q.w.forEach((x, i) => { if (!ch.includes(i)) { const n = nut(x[0], false, () => { if (!khoa) { ch.push(i); v(); docO(x[0], fc); } }, 'manh'); n.lang = H.lang; TR.docO(n, x[0], fc, H.lang); b.append(n); } }); k.disabled = ch.length < q.w.length; }; v(); O.append(a, b, k);
  }
  function goiY(q, w) { const o = [...document.querySelectorAll('#thv .opt')]; if (o.length) { let n = 0; q.o.forEach((x, i) => { if (!x.dung && n < 2) { n++; o[i].disabled = true; } }); } else { const i = $('#thgo'), d = i.dataset.dap; $('#thloi').textContent = 'Gợi ý: ' + d.slice(0, Math.max(1, Math.ceil(d.length / 2))) + '…'; i.focus(); } }
  function tra(q, dung, x) {
    if (khoa || !p) return; khoa = true; const cg = H.C.get(q.m), w = H.W.get(q.m), g = H.G.get(q.m); dung = !!dung; sk({ k: 'tl', m: q.m, s: q.k, src: q.src, d: dung ? 1 : 0, g: q.g, sua: q.sua, ch: dung ? '' : x.ch, l: x.l }); if (!q.sua) { p.n++; if (dung && !q.g) p.d++; } (dung ? SFX.ok : SFX.bad)();
    const s = lay(); if (w && s.m[q.m] && s.m[q.m][0] >= 3) N.ghiTu(set, q.m.slice(1), true) || N.ghiTu(set, q.m.slice(1), true);
    // sai, hoặc nhờ gợi ý mới đúng khi đang học mới: hỏi lại sau 3 câu khác
    if (!dung || (q.g && q.src === 'moi')) p.q.splice(Math.min(p.q.length, p.i + 4), 0, hoi(q.m, q.k, q.src, 1));
    document.querySelectorAll('#thv .opt').forEach((b, i) => { if (q.o[i].dung) b.classList.add('ok'); else if (b === x.b) b.classList.add('no'); b.disabled = true; });
    const r = el('div', 'thkq ' + (dung ? 'dung' : 'sai')); r.append(el('b', '', dung ? (q.g ? 'Đúng, nhưng có gợi ý nên sẽ hỏi lại' : 'Đúng rồi') : x.l === 'go' ? 'Chưa đúng' : 'Chọn chưa đúng'));
    if (cg) { TR.cau(r, cg.f, H.lang, { hoi: hoiKL }); r.append(el('p', '', cg.n)); if (!dung && x.x && x.x.w) r.append(el('p', 'nho', '"' + x.x.n + '" là ' + x.x.w)); }
    else if (w) { r.append(chuTo(w.w, w.r !== w.w ? w.r : ''), hvDong(w), el('p', '', w.n)); if (!dung && x.x && x.x.w) r.append(el('p', 'nho', '"' + x.x.n + '" là ' + x.x.w + (x.x.r && H.lang !== 'en' ? ' (' + x.x.r + ')' : '') + '.')); if (!dung && x.l === 'go') r.append(el('p', 'nho', 'Bạn gõ: ' + x.ch)); if (q.k === 'k') TR.cau(r, w.vd.f, H.lang, { tu: w.w, hoi: hoiKL }); }
    else { const c = g.c[q.u]; r.append(el('p', '', g.ten + ': ' + c.d)); TR.cau(r, c.f, H.lang, { hoi: hoiKL }); r.append(el('p', 'nho', c.m)); if (!dung && x.x && x.x.cua) r.append(el('p', 'nho', q.k === 'm' ? 'Ý bạn chọn là cách dùng của ' + x.x.cua + '.' : '"' + x.x.n + '" thuộc mẫu ' + x.x.cua + '.')); }
    const a = el('div', 'hang'), t = nut('Tiếp', false, () => { p.i++; cau(); }, 'nut chinh'); const noi = (q.k === 'k' && cauTron(w.vd.f)) || (cg || w || { s: '' }).s || cauTron(g.c[q.u].f); a.append(t, nutNghe(noi)); r.append(a); const D = document.querySelector('#thv .thduoi'); if (D) D.remove(); P.append(r); p.i++; ghi(kP(set), p); p.i--; t.focus({ preventScroll: true }); r.scrollIntoView({ block: 'nearest' }); if (q.k !== 'l') nghe(noi);
  }
  function het() {
    const b = p, s = lay(), t = T.tienDo(s), hs = N.hs, moi = Object.keys(s.m).length - b.tu0; ghi(kP(set), null); p = null; hs.cau += b.n; hs.dung += b.d; if (b.loai === 'on' || b.loai === 'luyen') hs.lon = (hs.lon || 0) + 1; if (b.loai === 'on' && b.t0 && b.q.length > 4) { const g = (Date.now() - b.t0) / 1000 / b.q.length; if (g > 2 && g < 40) ghi('vbtoc', Math.round(Math.max(.6, Math.min(2.2, doc('vbtoc', 1) * .7 + g / 8 * .3)) * 100) / 100); }   // người học nhanh hay chậm thì số phút ước lượng tự đổi theo
    const nx = [...N.tang({ dung: b.d }), ...thuongNV()]; dangLam(0); N.luu(); N.diemDanh(true);
    P.textContent = ''; $('#tht').textContent = 'Xong buổi học'; const o = el('div', 'thuong'); o.append(el('div', 'big2', b.d + ' / ' + b.n), el('p', '', 'câu trả lời đúng ngay lần đầu')); if (moi > 0) o.append(el('p', '', 'Học xong ' + moi + ' mục mới. Ôn lần đầu sau 10 phút nữa.')); for (const x of nx) o.append(el('p', 'vang', 'Nhiệm vụ xong: ' + x)); if (t.con.length && b.loai === 'moi') o.append(el('p', '', 'Còn ' + t.con.length + ' mục mới chưa xong hôm nay.')); P.append(o);
    const h = el('div', 'hang giua'), da = homNayXong(s), tn = view === 'kn' ? null : tiepNV(); if (tn) h.append(nut('Tiếp: ' + tn.chu[0], false, () => diNV(set), 'nut chinh')); h.append(view === 'kn' ? nut('Về Luyện tập', false, () => ve('kn'), 'nut chinh') : nut('Về Hôm nay', false, () => ve('nay'), tn ? 'nut' : 'nut chinh')); if (da.length) h.append(nut('Đấu với từ vừa học', false, () => dauTu(da), 'nut')); P.append(h); bao(); scrollTo(0, 0);
  }

  /* ---------- đem từ vừa học sang trận đấu ---------- */
  const hop = f => { const d = $('#dThn'); d.textContent = ''; f(d); $('#dTh').showModal(); };
  function dauTu(da) {
    const s = lay(), them = Object.keys(s.m).filter(k => k[0] === 't' && !da.includes(k) && H.W.has(k)); hop(d => {
      d.append(el('h2', '', 'Đấu với từ vừa học')); let ds = da; const v = () => { d.querySelectorAll('.x2').forEach(x => x.remove()); const o = el('div', 'x2'); if (ds.length < 4) { o.append(el('p', '', 'Bạn mới học xong ' + ds.length + ' từ, trận đấu cần ít nhất 4 từ. Còn thiếu ' + (4 - ds.length) + ' từ.')); const a = el('div', 'hang'); if (ds.length + them.length >= 4) a.append(nut('Thêm từ đã học trước đó', false, () => { ds = [...ds, ...them.slice(0, 20)]; v(); }, 'nut chinh')); a.append(nut('Học thêm đã', false, () => { $('#dTh').close(); ve('nay'); }, 'nut')); o.append(a); } else { o.append(el('p', '', 'Trận này chỉ hỏi ' + ds.length + ' từ: ' + ds.slice(0, 8).map(k => H.W.get(k).w).join(', ') + (ds.length > 8 ? '…' : '') + '.')); const x = { set, loai: 'tv', les: [], ds: ds.slice(0, 80).map(k => k.slice(1)).join(''), n: Math.min(20, Math.max(3, ds.length)) }, a = el('div', 'hang'); for (const [t, ban] of [['Đấu với máy', 0], ['Đấu với bạn', 1]]) a.append(nut(t, false, () => { $('#dTh').close(); $('#fn').value = x.n; N.dauVoi(x, ban); }, ban ? 'nut' : 'nut chinh')); o.append(a); } d.append(o); }; v(); });
  }
  /* Trận đấu gửi câu sai về sổ lỗi, không đụng tới lịch ôn */
  function saiDau(k, r, toi) { const m = r.mm || (r.h ? 't' + r.h : ''); if (!doc(kS(k), null) || !m) return; const kq = (r.kq || [])[toi], go = kq === 'saigo' || kq === 'chuago'; sk({ k: 'tl', m, s: r.ks || (go ? 'g' : 'n'), src: 'dau', d: 0, l: kq === 'saigo' ? 'go' : kq === 'saichon' ? 'chon' : 'het' }, k); }

  /* ---------- sổ từ, sổ lỗi, thống kê ---------- */
  const bo = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/gi, 'd').toLowerCase(), ten = m => (H.W.get(m) || H.C.get(m) || {}).w || (H.G.get(m) || {}).ten || '', ngh = m => (H.W.get(m) || H.C.get(m) || {}).n || (H.G.get(m) ? H.G.get(m).c[0].d : '');
  const chon = new Set();                              // các từ đã tích để ôn, giữ tới khi đổi cấp độ
  const LOC = [['gap', 'Đã học'], ['han', 'Đến hạn ôn'], ['yeu', 'Chưa chắc'], ['vung', 'Đã vững'], ['chua', 'Chưa học']];
  let loc = 'gap', chuDe = '';
  function veSo() {
    const s = lay(), f = el('div', 'baidau'), i = el('input'), c = el('select'), z = el('select'); i.type = 'search'; i.placeholder = 'Tìm từ, nghĩa, mẫu'; i.setAttribute('aria-label', 'Tìm trong sổ'); c.setAttribute('aria-label', 'Trạng thái'); z.setAttribute('aria-label', 'Chủ đề'); for (const [k, t] of LOC) c.append(new Option(t, k)); c.value = loc; z.append(new Option('Mọi chủ đề', ''), new Option('Ngữ pháp', '~np'), new Option('Câu giao tiếp', '~cau')); for (const t of new Set([...H.W.values()].map(w => w.t))) z.append(new Option(t, t)); z.value = chuDe; f.append(c, z); P.append(i, f); const L = el('div', 'thso'); P.append(L); for (const m of [...chon]) if (!H.W.has(m)) chon.delete(m);
    const D9 = el('div', 'ontay'), dem = el('span'), bo9 = nut('Bỏ chọn', false, () => { chon.clear(); v(); }, 'nut'), on9 = nut('Ôn tập', false, () => window.OnTay.batDau([...chon].map(m => H.W.get(m)), H, set, () => ve('so')), 'nut chinh'); D9.append(dem, bo9, on9); P.append(D9); const ve9 = () => { D9.hidden = !chon.size; dem.textContent = 'Đã chọn ' + chon.size + ' từ'; };
    const v = () => { const t = phut(), q = bo(i.value.trim()), D = [...H.w0, ...H.g0, ...H.c0].filter(m => { const x = s.m[m]; if (loc === 'chua' ? x : !x) return false; if (loc === 'han' && x[1] > t) return false; if (loc === 'yeu' && x[0] > 3) return false; if (loc === 'vung' && x[0] < 5) return false; if (chuDe && (chuDe === '~np' ? m[0] !== 'g' : chuDe === '~cau' ? m[0] !== 'c' : (H.W.get(m) || {}).t !== chuDe)) return false; return !q || bo(ten(m) + ' ' + ngh(m) + ' ' + ((H.W.get(m) || {}).r || '')).includes(q); }); L.textContent = ''; L.append(el('p', 'nho', D.length ? D.length.toLocaleString('vi') + ' mục' + (D.length > 100 ? ', hiện 100 mục đầu. Gõ vào ô tìm để thu hẹp.' : '') : loc === 'gap' && !Object.keys(s.m).length ? 'Chưa có mục nào. Học xong bài đầu tiên, từ sẽ nằm ở đây.' : 'Không có mục nào khớp.')); const T9 = D.slice(0, 100).filter(m => m[0] === 't'); if (T9.length) { const het9 = T9.every(m => chon.has(m)); L.append(el('p', 'nho', 'Tích các từ muốn ôn rồi bấm Ôn tập: chọn chữ đúng, gõ nghĩa, rồi vẽ lại chữ.'), nut(het9 ? 'Bỏ tích cả danh sách' : 'Tích cả ' + T9.length + ' từ', false, () => { for (const m of T9) het9 ? chon.delete(m) : chon.add(m); v(); }, 'chu')); } for (const m of D.slice(0, 100)) { const x = s.m[m], b = nut('', false, () => chiTiet(m), 'dg'), n = el('b', '', ten(m)), g = el('div', 'dgo'); b.removeAttribute('aria-pressed'); n.lang = H.lang; b.append(n, el('span', '', ngh(m)), el('i', '', x ? 'Cấp ' + x[0] + '/7' : '')); if (T.nangCao(set, m)) { const z = el('small', 'nhannc', 'Nâng cao'); b.children[1].prepend(z); } if (m[0] === 't') { const l = el('label', 'tich'), c9 = el('input'); c9.type = 'checkbox'; c9.checked = chon.has(m); c9.setAttribute('aria-label', 'Chọn ' + ten(m) + ' để ôn'); c9.onchange = () => { c9.checked ? chon.add(m) : chon.delete(m); ve9(); }; l.append(c9); g.append(l); } g.append(b); L.append(g); } ve9(); };
    i.oninput = v; c.onchange = () => { loc = c.value; v(); }; z.onchange = () => { chuDe = z.value; v(); }; v();
  }
  const bangKN = (K, co) => { const o = el('div', 'thkn'); for (const k of co) { const a = T.tiLe(K[k]), l = el('div'), t = el('div', 'tien'), i = el('i'); i.style.width = (a.du ? a.d / a.n : 0) * 100 + '%'; t.append(i); l.append(el('span', '', T.KN[k]), el('b', '', a.du ? a.d + '/' + a.n : 'Chưa đủ dữ liệu'), t); o.append(l); } return o; };
  const LOI = { go: 'gõ sai', chon: 'chọn sai', het: 'chưa trả lời kịp' };
  function chiTiet(m) {
    const s = lay(), x = s.m[m], w = H.W.get(m), g = H.G.get(m), cg = H.C.get(m), e = s.loi[m]; hop(d => {
      if (cg) { d.append(el('small', '', cg.t)); TR.cau(d, cg.f, H.lang, { hoi: hoiKL }); d.append(el('p', 'nghia', cg.n), nutNghe(cg.s)); } else d.append(chuTo(w ? w.w : g.ten, w && w.r !== w.w ? w.r : '')); if (cg) ; else if (w) { d.append(hvDong(w), el('p', 'nghia', w.n), el('small', '', w.t), nutNghe(w.s)); viDu(d, w); } else { d.append(...nhanNC(m)); for (const c of g.c) { d.append(el('p', 'nghia', c.d)); TR.cau(d, c.f, H.lang, { hoi: hoiKL }); d.append(el('p', 'nho', c.m)); } }
      if (x) d.append(el('p', '', 'Cấp ôn ' + x[0] + '/7, ôn tiếp ' + khiNao(x[1]) + '.'), bangKN(x[3] || {}, cg ? ['n', 'c', 'l', 'x'] : w ? ['n', 'c', 'l', ...(H.lang !== 'en' && w.r ? ['d'] : []), 'g', ...(khuyet(H.W.get(m)) ? ['k'] : [])] : ['m', 'v'])); else d.append(el('p', 'nho', 'Bạn chưa học mục này.')); if (e) d.append(el('p', 'loi', 'Lần sai gần nhất: ' + LOI[e[5]] + ', ' + T.KN[e[2]].toLowerCase() + (e[3] ? ', bạn trả lời "' + e[3] + '"' : '') + '.')); });
  }
  /* Sổ tay: từ đã học và lỗi hay sai nằm chung một chỗ */
  let trang = 'so';
  function veSoTay() { const n = Object.keys(lay().loi).filter(m => ten(m)).length, c = el('div', 'chia sotay'); for (const [k, t] of [['so', 'Từ và mẫu'], ['loi', 'Lỗi hay sai' + (n ? ' (' + n + ')' : '')], ['vd', 'Từ video']]) c.append(nut(t, trang === k, () => { trang = k; ve('so'); })); P.append(c); if (trang === 'vd') window.HocVideo.veSo(P, H.lang); else (trang === 'so' ? veSo : veLoi)(); }
  function veLoi() {
    const s = lay(), D = Object.keys(s.loi).filter(m => ten(m)).sort((a, b) => s.loi[b][1] - s.loi[a][1]); if (!D.length) return P.append(el('p', 'nho', 'Chưa có lỗi nào. Câu sai khi tự học và khi đấu sẽ được gom ở đây.'));
    P.append(el('p', 'nho', D.length + ' mục cần khắc phục. Trả lời đúng ở 2 lượt ôn khác nhau, hoặc đánh trùm thắng câu đó, thì mục đó ra khỏi sổ.')); const hg = el('div', 'hang'); hg.append(nut('Luyện lại ' + Math.min(15, D.length) + ' mục', false, () => batDau(D.slice(0, 15)), 'nut chinh'), nut('Đánh trùm', false, () => window.DanhTrum.toi(), 'nut')); P.append(hg); const u = el('div', 'thso'); P.append(u);
    for (const m of D.slice(0, 100)) { const e = s.loi[m], b = nut('', false, () => chiTiet(m), 'dg loi2' + (m[0] === 'c' ? ' cau9' : '')), n = el('b', '', ten(m)); b.removeAttribute('aria-pressed'); n.lang = H.lang; b.append(n, el('span', '', ngh(m)), el('i', '', 'sai ' + e[0] + ' lần'), el('small', '', e[5] === 'het' ? 'Chưa trả lời kịp, nên ôn ' + (e[2] === 'g' ? 'gõ chữ' : 'nghĩa') : (e[5] === 'go' ? 'Gõ sai' : 'Chọn sai') + (e[3] ? ': ' + e[3] : '') + (e[4] ? '. Đã đúng lại 1 lần' : ''))); u.append(b); }
  }
  let soNgay = 7;
  function veTke() {
    P.append(el('h3', '', 'Từ đầu tới giờ'), window.TongKet()); P.append(el('h3', '', 'Gần đây'));
    const s = lay(), d0 = T.ngayVN(phut()), D = Array.from({ length: soNgay }, (_, i) => cong(d0, i - soNgay + 1)), t = [0, 0, 0], K = {}; let cauM = 0; for (const d of D) { const x = s.tk[d]; if (!x) continue; cauM += x[4] || 0; t[0] += x[0]; t[1] += x[1]; t[2] += x[2]; for (const k in x[3]) { K[k] = K[k] || [0, 0]; K[k][0] += x[3][k][0]; K[k][1] += x[3][k][1]; } }
    const c = el('div', 'chia'); for (const n of [7, 30]) c.append(nut(n + ' ngày', soNgay === n, () => { soNgay = n; ve('tke'); })); P.append(c); if (!t[0] && !t[1] && !t[2] && !cauM && !Object.keys(K).length) return P.append(el('p', 'nho', 'Chưa học trong ' + soNgay + ' ngày qua.'));
    const o = el('dl', 'so3'); [['Từ mới', t[0]], ['Mẫu mới', t[1]], ...(cauM ? [['Câu mới', cauM]] : []), ['Lượt ôn', t[2]]].forEach(([a, b]) => { const x = el('div'); x.append(el('dt', '', a), el('dd', '', b)); o.append(x); }); P.append(o);
    const mx = Math.max(1, ...D.map(d => (s.tk[d] ? s.tk[d][0] + s.tk[d][1] + s.tk[d][2] : 0))), g = el('div', 'cot'); for (const d of D) { const x = s.tk[d], n = x ? x[0] + x[1] + x[2] : 0, b = el('div'), i = el('i'); i.style.height = n / mx * 100 + '%'; b.title = ngayDep(d) + ': ' + (x ? x[0] + ' từ mới, ' + x[1] + ' mẫu mới, ' + x[2] + ' lượt ôn' : 'chưa học'); b.append(i, el('small', '', soNgay === 7 || +d.slice(8) % 5 === 0 ? +d.slice(8) : '')); g.append(b); } P.append(el('h3', '', 'Số mục đã học và ôn mỗi ngày'), g);
    P.append(el('h3', '', 'Đúng ngay lần đầu theo kỹ năng')); const u = el('div', 'thkn'); for (const k in T.KN) if (K[k]) { const l = el('div'), b = el('div', 'tien'), i = el('i'); i.style.width = K[k][0] / K[k][1] * 100 + '%'; b.append(i); l.append(el('span', '', T.KN[k]), el('b', '', K[k][0] + '/' + K[k][1]), b); u.append(l); } P.append(u);
  }

  /* ---------- chia theo ngôn ngữ, trang chủ ---------- */
  const ranh = f => (window.requestIdleCallback ? requestIdleCallback(f, { timeout: 4000 }) : setTimeout(f, 600));
  function veNgon() { const L = N.ngonHoc(), o = $('#thng'); o.hidden = L.length < 2; o.textContent = ''; for (const l of L) { const s = doc(kS(N.hs.cap[l]), null), b = nut(NG[l], l === ngu, () => { if (l !== ngu) { view = 'nay'; mo(N.hs.cap[l]); } }), n = s ? T.denHan(s, phut()).length : 0; if (n) { const x = el('em', 'dem', n > 99 ? '99+' : n); x.setAttribute('aria-label', n + ' mục cần ôn'); b.append(x); } o.append(b); } }
  function tomTat(l) {                                // tình hình hôm nay của 1 ngôn ngữ, dùng cho trang chủ
    const k = N.hs.cap[l], C = N.cap(k); if (!C) return null; const L = T.loTrinh(k, C.bai.reduce((a, b) => a + b[1], 0), C.np.reduce((a, b) => a + b[2], 0)), s = doc(kS(k), null) || T.moi(k), nay = s.kh && s.kh.d === T.ngayVN(phut()), ct = T.chiTieu(L, s.nh), t = nay ? T.tienDo(s) : { tu: 0, soTu: ct.tu, np: 0, soNp: ct.np, con: [1], cu: [] }, on = T.denHan(s, phut()).length, tongMuc = C.bai.reduce((a, b) => a + b[1], 0) + C.np.reduce((a, b) => a + b[2], 0);
    return { l, k, C, t, on, pt: T.phanTram(s, k, tongMuc), do: !!doDang(k), xong: !t.con.length, tong: t.soTu + t.soNp + (t.soCau || 0), da: t.tu + t.np + (t.cau || 0) };
  }
  function veNha() {
    const D = $('#hnds'), L = N.ngonHoc().map(tomTat).filter(Boolean); D.textContent = ''; $('#ngdoi').textContent = L.length ? 'Đổi ngôn ngữ' : ''; if (!L.length) { D.append(el('p', '', 'Mỗi ngày một ít từ và ngữ pháp, máy nhắc ôn đúng lúc sắp quên. Chọn tiếng bạn muốn học để nhận bài.'), nut('Chọn ngôn ngữ để học', false, N.chonNgon, 'nut chinh to')); return; }
    const mot = L.length === 1; for (const x of L) {
      const n = tinhNV(x.k), o = el('div', 'hn' + (n && n.xong ? ' xong' : '')), a = el('div'); if (!n) { thieuB.add(x.k); a.append(el('b', '', NG[x.l] + ' ' + x.C.ten + ', ' + N.so1(x.pt) + '%'), el('span', '', 'Mỗi ngày khoảng ' + phutNgay(x.k, lay(x.k).nh) + ' phút')); o.append(a, nut('Học', false, () => { show('th'); scrollTo(0, 0); view = 'nay'; mo(x.k); }, 'nut chinh')); D.append(o); continue; }
      const B = layB(x.k), dn = n.dn, b = el('div', 'tien'), i = el('i'); i.style.width = (n.viec.length ? n.xongViec / n.viec.length : 1) * 100 + '%'; b.append(i);
      a.append(el('b', '', NG[x.l] + ' ' + x.C.ten + ', ' + N.so1(x.pt) + '%'), el('span', '', (n.xong || !n.viec.length ? 'Hôm nay đã xong' : 'Xong ' + n.xongViec + '/' + n.viec.length + ' việc, còn khoảng ' + n.con + ' phút') + (n.i >= B.length ? '' : dn.cham ? '. Đang chậm ' + dn.cham + ' bài' : dn.nhanh ? '. Đang nhanh hơn ' + dn.nhanh + ' bài' : '')), b);
      const v = n.tiep; o.append(a, nut(x.do ? 'Tiếp tục' : v ? (n.xongViec ? 'Làm tiếp' : 'Bắt đầu') : n.ranh && !n.xong ? 'Xem' : 'Học thêm', false, () => { if (v || x.do) return diNV(x.k, 1); show('th'); scrollTo(0, 0); view = 'nay'; mo(x.k); }, v || x.do ? 'nut chinh' : 'nut')); D.append(o);
      const U = el('ol', 'nvng'); for (const y of n.viec) { const c = el('li', y.xong ? 'xong' : y === v ? 'dang' : ''); c.append(el('span', '', chuNV(y, B, x.k)[0]), el('i', '', y.xong ? 'Xong' : nPhut(y.con || y.phut))); U.append(c); } if (mot) D.append(U); else { const z = el('details', 'nvmo'); z.open = moNV === x.k; z.append(el('summary', '', 'Xem ' + n.viec.length + ' việc')); z.append(U); z.ontoggle = () => { if (z.open) moNV = x.k; else if (moNV === x.k) moNV = ''; }; if (n.viec.length) D.append(z); }
    }
    if (thieuB.size) ranh(taiThieu);
  }
  /* Tiếng nào chưa có giáo trình trên máy thì tải lúc rảnh, lần lượt từng tiếng, rồi vẽ lại */
  const thieuB = new Set(), daThu = new Set(); let moNV = '', dangTaiB = 0;
  async function taiThieu() { if (dangTaiB || (navigator.connection && navigator.connection.saveData)) return; dangTaiB = 1; let co = 0; for (const k of [...thieuB]) { thieuB.delete(k); if (daThu.has(k)) continue; daThu.add(k); try { await moKho(k); co++; } catch (_) { daThu.delete(k); } } dangTaiB = 0; if (co) veNha(); }
  N.DI.th = () => { show('th'); $('#tht').textContent = 'Tự học'; const L = N.ngonHoc(); if (!L.length) { $('#thtab').hidden = $('#thng').hidden = true; $('#thdb').textContent = ''; P.textContent = ''; P.append(el('p', '', 'Chọn tiếng bạn muốn học trước, rồi máy chia bài mỗi ngày cho từng tiếng.'), nut('Chọn ngôn ngữ để học', false, N.chonNgon, 'nut chinh to')); return; } if (!L.includes(ngu)) ngu = L[0]; view = 'nay'; mo(N.hs.cap[ngu]); };
  $('#thve').onclick = () => { try { speechSynthesis.cancel(); } catch (_) { /* máy không có giọng đọc */ } ve(view === 'kn' ? 'kn' : 'nay'); scrollTo(0, 0); };
  N.doiNgon.push(() => { veNha(); if (!$('#th').classList.contains('hidden')) N.DI.th(); if (!$('#on').classList.contains('hidden')) N.DI.on(); if (!$('#tien').classList.contains('hidden')) N.DI.tien(); keo(); });
  // người đã tự học từ bản trước: tự nhận ngôn ngữ và cấp độ cũ
  const nhanCu = () => { if (N.hs.ngon.length || !N.KHO) return; const k = doc('thc:' + ai(), ''), C = N.KHO.filter(x => { const s = doc(kS(x.k), null); return s && Object.keys(s.m).length; }).map(x => x.k); if (k && !C.includes(k)) C.unshift(k); if (!C.length) return; for (const x of C) { const l = x.slice(0, 2); if (!N.hs.cap[l] || x === k) N.hs.cap[l] = x; } N.hs.ngon = [...new Set(C.map(x => x.slice(0, 2)))]; N.luu(); };
  let daKeo = ''; function keo() { const K = N.ngonHoc().map(l => N.hs.cap[l]).filter(Boolean), x = ai() + K; if (!N.tk || !S.connected || daKeo === x) return; daKeo = x; Promise.all(K.filter(k => k !== set || !p).map(dongBo)).then(veNha); }   // đăng nhập máy khác: kéo tiến độ về để trang chủ hiện đúng
  const lamMoi = () => { nhanCu(); keo(); veNha(); }; N.sauVe = lamMoi; setInterval(() => { if (!$('#home').classList.contains('hidden')) veNha(); }, 20000); S.on('connect', () => { daKeo = ''; setTimeout(lamMoi, 900); }); lamMoi();
  // vừa đăng nhập mà trên máy có tiến độ khách: hỏi trước khi nhập, không tự ghi đè
  function hoiGop() {
    const D = (N.KHO || []).map(x => x.k).filter(k => { const s = doc('th:~khach:' + k, null); return s && Object.keys(s.m).length; }); if (!D.length || !N.tk) return; hop(d => { d.append(el('h2', '', 'Nhập tiến độ tự học trên máy này?'), el('p', '', 'Lúc chơi chế độ khách bạn đã học: ' + D.map(k => N.cap(k).ten + ' (' + Object.keys(doc('th:~khach:' + k).m).length + ' mục)').join(', ') + '. Nhập vào tài khoản ' + N.tk + ' thì mục nào tài khoản đã có sẽ giữ nguyên, chỉ thêm mục còn thiếu.')); const a = el('div', 'hang'), l = el('p', 'loi', ''), khachCap = (doc('vbhs', null) || {}).cap || {}; a.append(nut('Nhập vào tài khoản', false, async e => { e.currentTarget.disabled = true; let ok = true; for (const k of D) await new Promise(r => { const h = setTimeout(() => { ok = false; r(); }, 8000); S.emit('th:gop', { set: k, s: doc('th:~khach:' + k) }, x => { clearTimeout(h); if (x && x.ok) { ghi(kS(k), x.s); { const l = k.slice(0, 2); if (!N.hs.ngon.includes(l)) { N.hs.ngon = [...N.hs.ngon, l]; N.hs.cap[l] = khachCap[l] || k; } } for (const y of ['th:', 'thq:', 'thp:']) ghi(y + '~khach:' + k, null); } else ok = false; r(); }); }); if (ok) { ghi('thc:~khach', null); N.luu(); $('#dTh').close(); N.ve(); } else { l.textContent = 'Chưa nhập xong vì mạng chậm. Đăng nhập lại để thử tiếp, tiến độ trên máy vẫn còn.'; } }, 'nut chinh'), nut('Để sau', false, () => $('#dTh').close(), 'nut')); d.append(a, l); });
  }
  const v0 = N.ve; N.saiTuHoc = veNha; setInterval(() => { if (document.body.classList.contains('onha') && !$('#home').classList.contains('hidden')) veNha(); }, 15000); S.on('connect', () => setTimeout(veNha, 900)); setTimeout(veNha, 400);
  new MutationObserver(() => { if (!$('#home').classList.contains('hidden')) veNha(); }).observe($('#home'), { attributes: true, attributeFilter: ['class'] }); new MutationObserver(veNha).observe($('#tkbtn'), { childList: true });
  const demHoc = l => Object.keys(T.THANG).filter(k => k.startsWith(l)).reduce((a, k) => { const s = doc(kS(k), null); return a + (s ? Object.keys(s.m).length : 0); }, 0);
  /* sau khi máy chủ đã xóa (hoặc ở chế độ khách): xóa bản lưu trên máy này */
  function xoaHoc(L) { for (const k of Object.keys(T.THANG)) if (L.includes(k.slice(0, 2))) for (const f of [kS, kQ, kP]) ghi(f(k), null); p = null; H = null; dangLam(0); daKeo = ''; veNha(); if (!$('#th').classList.contains('hidden')) N.DI.th(); }
  /* Phần trăm từng tiếng và tổng số mục đã học, cho hồ sơ và trang Tiến độ */
  const hoSo = () => { let tu = 0, on = 0, bai = 0; for (const k of Object.keys(T.THANG)) { const s = doc(kS(k), null); if (!s) continue; tu += Object.keys(s.m).filter(x => x[0] === 't').length; for (const d in s.tk) on += s.tk[d][2]; bai += Object.keys(s.bt || {}).length; } return { tu, on, bt: bai, ngon: N.ngonHoc().map(tomTat).filter(Boolean).map(x => ({ l: x.l, ten: x.C.ten, pt: x.pt })) }; };
  /* Số bài mới đã học xong: tính theo tỉ lệ từ và mẫu đã học của từng cấp */
  const soBaiXong = () => Object.keys(T.THANG).reduce((a, k) => { const s = doc(kS(k), null), C = N.cap(k); if (!s || !C) return a; const tong = C.bai.reduce((x, b) => x + b[1], 0) + C.np.reduce((x, b) => x + b[2], 0); return a + (H && H.k === k ? H.B.filter(b => T.baiXong(s, b)).length : Math.floor(Object.keys(s.m).filter(x => x[0] !== 'c').length / tong * T.SOBAI[k])); }, 0);
  /* Đang ở trang chủ rảnh rỗi: tải sẵn bài của cấp độ đang học, bấm Tự học là có ngay */
  const taiSan = () => { if (navigator.connection && navigator.connection.saveData) return; const k = N.ngonHoc().map(l => N.hs.cap[l]).find(x => T.SOBAI[x]); if (k) moKho(k).catch(() => { }); };
  if (document.readyState === 'complete') ranh(taiSan); else addEventListener('load', () => ranh(taiSan));
  /* đấu trùm: đổi kho đang dùng mà không vẽ lại màn hình (kho phải tải xong bằng moKho) */
  const dung = k => { if (nho[k]) { set = k; H = nho[k]; p = null; } return !!nho[k]; };
  window.__th = { tinhNV, tiepNV, diNV, thuongNV, phutNgay, dung, hoSo, soBaiXong, demHoc, xoaHoc, hoiGop, saiDau, mo, lay, sk, ve, get p() { return p; }, get H() { return H; }, get set() { return set; }, moKho, batDau, khuyet, nghiaKhuyet, san, chuaBiet, tuMoi, docO, veLai: () => { if (view === 'nay' && H && !p && !document.body.classList.contains('danglam') && document.body.dataset.man === 'th') ve(); }, dangLam, chotBai, hop: f => hop(f), hoi: (m, k, K9) => { if (!K9 || K9 === H) return hoi(m, k, 'luyen'); const cu = H, cs = set; H = K9; set = K9.k; try { return hoi(m, k, 'luyen'); } finally { H = cu; set = cs; } }, kieuCo, cauTron, xao, hoiKL };
})();
