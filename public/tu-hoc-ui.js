/* TỰ HỌC: màn hình hôm nay, buổi học, sổ từ, sổ lỗi, thống kê. Luật tính bài và lịch ôn nằm ở tu-hoc.js. */
(function () {
  'use strict';
  const N = window.__nha, { el, doc, ghi, nut, NG } = N, T = window.TuHoc, P = $('#thv'), TR = window.TraTu;
  const phut = () => Math.floor((window.__gio ? window.__gio() : Date.now()) / 6e4), ma8 = () => Math.random().toString(36).slice(2, 10) + Math.random().toString(36).slice(2, 6), ai = () => N.tk || '~khach';
  const kS = set => 'th:' + ai() + ':' + set, kQ = set => 'thq:' + ai() + ':' + set, kP = set => 'thp:' + ai() + ':' + set, dangLam = x => document.body.classList.toggle('danglam', !!x);
  let ngu = '';                                         // ngôn ngữ đang mở trong phòng tự học
  let set = '', H = null, view = 'nay', p = null, khoa = false, dangGui = false, tai = 0;     // H: kho của cấp độ đang học, p: buổi đang học
  const nho = {};

  /* ---------- tải kho của 1 cấp độ (từ, ngữ pháp, câu ví dụ) ---------- */
  const js = src => new Promise((ok, loi) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = loi; document.head.append(s); });
  let choTV = null; const luat = () => (choTV = choTV || (window.TV ? Promise.resolve() : js('/tu-vung-web.js')).catch(e => { choTV = null; throw e; }));
  async function moKho(k) {
    if (nho[k]) return nho[k]; await luat(); const r = await fetch('/kho/' + k + '.json'); if (!r.ok) throw new Error('kho ' + r.status); const K = window.TV.kho(await r.json()), W = new Map(), G = new Map(), C = new Map(), lang = k.slice(0, 2), vd = new Map();
    for (const b of K.lay(k) || []) for (const w of b.w) { const m = 't' + window.TV.ma(w[0], w[2]); if (!W.has(m)) W.set(m, { m, w: w[0], r: w[1] || '', n: w[2], s: w[3] || (lang === 'ja' && w[1] ? w[1] : w[0]), t: b.t.replace(/ \(\d+\)$/, '') }); }
    for (const g of K.np(k).flat()) { const m = 'g' + window.TV.ma(g.ten, 'np'); if (!G.has(m)) G.set(m, { m, ten: g.ten, c: g.c }); }
    // câu ví dụ có sẵn trong phần ôn tập và ngữ pháp: lấy câu ngắn nhất có chứa từ đó
    const them = (w, f, m) => { const x = vd.get(w); if (!x || x.f.length > f.length) vd.set(w, { f, m }); }; for (const x of [...K.on(k).flat(), ...K.np(k).flat().flatMap(g => g.c)]) { if (lang === 'en') for (const w of x.f.toLowerCase().match(/[a-z'-]+/g) || []) them(w, x.f, x.m); else for (const [w] of window.TV.catTu(x.f)) them(w, x.f, x.m); }
    // thứ tự học theo giáo trình và câu ví dụ riêng của từng từ (public/hoc). Thiếu file thì vẫn học được theo thứ tự cũ
    let w0 = [...W.keys()]; const D = await TR.tai(k).catch(() => null); if (lang !== 'en') TR.tai('han-viet').catch(() => { });
    if (D) { const o = []; for (const [t, s] of D.tt) for (let i = 0; i < s.length; i += 4) { const m = 't' + s.slice(i, i + 4), w = W.get(m); if (w) { w.t = t; o.push(m); } } w0 = [...new Set([...o, ...w0])]; for (const [t, f, m] of D.cau || []) { const w = window.TV.cauTron(f, lang), k2 = 'c' + window.TV.ma(w, m); C.set(k2, { m: k2, w, f, n: m, t, r: '', s: w }); } for (const c in D.vd) { const w = W.get('t' + c); if (w) w.vd = { f: D.vd[c][0], m: D.vd[c][1] }; } }
    const g0 = [...G.keys()], c0 = [...C.keys()], cr = Math.min(D.rieng || c0.length, c0.length); return (nho[k] = {   // cr: số câu riêng của cấp này, phần sau là câu mượn của cấp gần nhất để ngày nào cũng có câu
      cr, k, lang, K, W, G, C, vd, w0, g0, c0, L: T.loTrinh(k, w0.length, g0.length, c0.length) });
  }

  /* ---------- lưu và đồng bộ ---------- */
  const lay = (k = set) => doc(kS(k), null) || T.moi(k), hang = (k = set) => doc(kQ(k), []);
  function bao(x) { const e = $('#thdb'); e.textContent = x || (N.tk ? (hang().length ? 'Đang chờ đồng bộ ' + hang().length + ' câu trả lời.' : '') : view === 'nay' && !p ? 'Bạn đang học chế độ khách: tiến độ chỉ lưu trên máy này. Đăng nhập để không bị mất.' : ''); }
  function sk(e, k = set) { const s = lay(k); e.id = ma8(); e.t = phut(); const x = T.ap(s, e); ghi(kS(k), s); if (N.tk) { ghi(kQ(k), [...hang(k), e]); gui(k); } return x; }
  function nhanBan(k, s) { const q = hang(k); s = s || T.moi(k); for (const e of q) T.ap(s, e); ghi(kS(k), s); }
  function gui(k = set) {
    if (!N.tk || dangGui || !k) return; const q = hang(k); if (!q.length) return bao(); if (!S.connected) return bao(); dangGui = true; const u = N.tk, het = setTimeout(() => { dangGui = false; bao(); }, 9000), gui1 = q.slice(0, 150);
    S.emit('th:gui', { set: k, ev: gui1, rev: q.length > 150 ? -1 : lay(k).rev }, x => { clearTimeout(het); dangGui = false; if (N.tk !== u || !x || !x.ok) return bao(); ghi(kQ(k), hang(k).filter(e => !x.nhan.includes(e.id))); if (x.s) { nhanBan(k, x.s); if (!p && !document.body.classList.contains('danglam') && k === set && !$('#th').classList.contains('hidden')) ve(); } bao(); if (hang(k).length) setTimeout(() => gui(k), 50); });
  }
  const dongBo = k => new Promise(ok => { if (!N.tk || !S.connected) return ok(); const h = setTimeout(ok, 6000); S.emit('th:lay', { set: k }, x => { clearTimeout(h); if (x && x.ok) nhanBan(k, x.s); ok(); if (hang(k).length) gui(k); }); });
  S.on('connect', () => setTimeout(() => gui(), 1200)); setInterval(() => gui(), 20000);
  addEventListener('storage', e => { if (e.key === kS(set) && !p && !document.body.classList.contains('danglam') && !$('#th').classList.contains('hidden')) ve(); });

  /* ---------- mở khóa học, chốt bài hôm nay ---------- */
  async function mo(k) {
    const lan = ++tai; set = k; ngu = k.slice(0, 2); dangLam(0); veNgon(); P.textContent = ''; P.append(el('p', 'nho', 'Đang tải bài…')); $('#thtab').hidden = true;
    try { H = await moKho(k); await dongBo(k); } catch (e) { if (lan !== tai) return; P.textContent = ''; P.append(el('p', 'loi', 'Chưa tải được dữ liệu của cấp độ này. Kiểm tra mạng rồi thử lại nhé.'), nut('Thử lại', false, () => mo(k), 'nut chinh')); return; }
    if (lan !== tai) return; if (N.hs.cap[ngu] !== k || !N.hs.ngon.includes(ngu)) { N.hs.cap[ngu] = k; if (!N.hs.ngon.includes(ngu)) N.hs.ngon = [...N.hs.ngon, ngu]; N.luu(); veNgon(); } chotBai(); p = null; ve('nay');
  }
  function chotBai() { const s = lay(), d = T.ngayVN(phut()); if (!s.kh || s.kh.d < d || (s.kh.v || 1) < 3) sk(T.rut(s, H.w0, H.g0, H.L, phut(), [...H.w0, ...H.g0].every(k => s.m[k]) ? H.c0.slice(0, H.cr) : H.c0)); }

  /* ---------- các màn hình ---------- */
  function ve(v) {
    if (v) view = v; if (!H) return; chotBai(); p = null; dangLam(0); veNgon(); $('#thtab').hidden = false; $('#tht').textContent = 'Tự học'; document.querySelectorAll('#thtab button').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === view)); P.textContent = ''; bao(); ({ nay: veNay, kn: () => window.KyNang.ve(), so: veSoTay, tke: veTke })[view]();
  }
  document.querySelectorAll('#thtab button').forEach(b => { b.onclick = () => { ve(b.dataset.v); scrollTo(0, 0); }; });
  const ngayDep = d => d.slice(8) + '/' + d.slice(5, 7) + '/' + d.slice(0, 4), thangDep = x => (Math.round(x * 10) / 10).toString().replace('.', ','), cong = (d, n) => new Date(Date.parse(d + 'T00:00:00Z') + n * 864e5).toISOString().slice(0, 10);
  function chonKhoa() {
    H = null; p = null; $('#thtab').hidden = true; $('#thdb').textContent = ''; P.textContent = ''; const K = N.KHO || []; P.append(el('h2', '', 'Chọn cấp độ t' + NG[ngu].slice(1)));
    for (const n of [ngu]) { const o = el('div', 'caps'); for (const x of K.filter(x => x.k.startsWith(n))) { const tu = x.bai.reduce((a, b) => a + b[1], 0), np = x.np.reduce((a, b) => a + b[2], 0), L = T.loTrinh(x.k, tu, np), b = nut(x.ten, false, () => mo(x.k)), co = doc(kS(x.k), null); b.append(el('small', '', L.tu + ' từ, ' + L.np + ' mẫu mỗi ngày'), el('small', 'tdo', co ? 'đang học' : thangDep(L.thang) + ' tháng')); if (x.k === N.hs.cap[ngu]) b.setAttribute('aria-pressed', 'true'); o.append(b); } P.append(o); }
    P.append(el('p', 'nho', 'Số từ và mẫu mỗi ngày được tính từ khối lượng của từng cấp độ và thời gian học trung bình, rút ngắn 30%. Đổi cấp độ thì tiến độ cấp cũ vẫn giữ nguyên.'));
  }
  const dong = (ten, a, b, f, phu) => { const l = el('div', 'thd'), t = el('div', 'tien'), i = el('i'); i.style.width = (b ? a / b : 0) * 100 + '%'; t.append(i); l.append(el('span', '', ten), el('b', '', b ? a + '/' + b : '0'), t); if (phu) l.append(el('small', '', phu)); if (f) l.append(nut(a ? 'Học tiếp' : 'Học riêng', false, f, 'nut')); return l; };
  function veNay() {
    const s = lay(), t = T.tienDo(s), han = T.denHan(s, phut()), C = N.cap(set), L = H.L, ct = T.chiTieu(L, s.nh), conT = H.w0.filter(k => !s.m[k]).length, conG = H.g0.filter(k => !s.m[k]).length, do1 = doc(kP(set), null), dd = do1 && do1.i < do1.q.length;
    const h = el('div', 'thk'); h.append(el('h2', '', C.ten), nut('Đổi cấp độ', false, chonKhoa, 'nut')); P.append(h);
    const tg = H.w0.length + H.g0.length + H.cr, daH = Math.min(tg, [...H.w0, ...H.g0, ...H.c0.slice(0, H.cr)].filter(k => s.m[k]).length), lt = el('div', 'ltr'), tb = el('div', 'tien'), ti = el('i'); ti.style.width = daH / tg * 100 + '%'; tb.append(ti); if (window.KyNang) window.KyNang.nhac(P); lt.append(el('span', '', 'Đã học ' + daH.toLocaleString('vi') + '/' + tg.toLocaleString('vi') + ' mục'), el('b', '', N.phan(daH, tg)), tb); P.append(lt);
    const xongHet = !t.con.length && !t.cu.length, nd = Math.max(ct.tu ? Math.ceil(conT / ct.tu) : 0, ct.np ? Math.ceil(conG / ct.np) : 0);
    const pa = H.lang === 'zh' && window.PhatAm, daPa = (s.pa || []).filter(i => i < (pa ? pa.SO : 0)), tiepPa = pa ? Array.from({ length: pa.SO }, (_, i) => i).find(i => !daPa.includes(i)) : undefined, moPa = i => pa.hoc(i, n => sk({ k: 'pa', n })), paTruoc = set === 'zh-1' && tiepPa !== undefined && !s.bo;   // tiếng Trung cấp 1: học phát âm trước
    if (paTruoc) { const o = el('div', 'patruoc'); o.append(el('b', '', daPa.length ? 'Phát âm: đã xong ' + daPa.length + ' trên ' + pa.SO + ' bài' : 'Học phát âm trước đã'), el('p', '', daPa.length ? 'Bài tiếp theo: ' + pa.ten(tiepPa) + '.' : 'Tiếng Trung có 4 thanh và vài âm tiếng Việt không có. Học ' + pa.SO + ' bài ngắn này trước thì đọc từ mới sẽ đúng ngay.'), nut('Học phát âm, bài ' + (tiepPa + 1), false, () => moPa(tiepPa), 'nut chinh to'), nut('Bỏ qua phát âm', false, () => window.HocVuot.boQua(), 'chu')); P.append(o); }
    const bd = el('div', 'knbd'); P.append(bd, el('h3', 'knct', 'Bài hôm nay gồm'));   // nút học nằm trên cùng, chi tiết ở dưới
    if (!H.w0.length) P.append(el('p', 'loi', 'Cấp độ này chưa có dữ liệu từ vựng.')); if (!H.g0.length) P.append(el('p', 'nho', 'Cấp độ này chưa có ngữ pháp, bạn vẫn học từ vựng bình thường.'));
    P.append(dong('Từ mới', t.tu, t.soTu, t.con.some(k => k[0] === 't') ? () => batDau('t') : null, t.soTu < t.ct[0] ? (conT ? 'Kho chỉ còn ' + t.soTu + ' từ chưa học.' : 'Bạn đã học hết từ của cấp độ này.') : [...new Set(s.kh.tu.map(m => (H.W.get(m) || {}).t).filter(Boolean))].slice(0, 2).join(', ')));
    P.append(dong('Mẫu ngữ pháp mới', t.np, t.soNp, t.con.some(k => k[0] === 'g') ? () => batDau('g') : null, t.soNp < t.ct[1] ? (H.g0.length ? 'Bạn đã học hết ngữ pháp của cấp độ này.' : '') : ''));
    if (t.soCau) P.append(dong('Câu giao tiếp', t.cau, t.soCau, t.con.some(k => k[0] === 'c') ? () => batDau('c') : null, (H.C.get(s.kh.cau[0]) || {}).t || ''));
    const l3 = el('div', 'thd'); l3.append(el('span', '', 'Cần ôn lại'), el('b', '', han.length)); if (han.length) l3.append(nut('Ôn riêng', false, () => batDau('on'), 'nut')); else { const kt = Object.values(s.m).map(x => x[1]).sort((a, b) => a - b)[0]; l3.append(el('small', '', kt ? 'Lần ôn tới: ' + khiNao(kt) : 'Học xong từ đầu tiên sẽ có lịch ôn.')); } P.append(l3);
    if (t.cu.length) { const l = el('div', 'thd'); l.append(el('span', '', 'Còn dở từ hôm trước'), el('b', '', t.cu.length), nut('Học tiếp', false, () => batDau('cu'), 'nut')); P.append(l); }
    const g = el('p', 'vis', dd ? 'Bạn đang dở ở câu ' + (do1.i + 1) + ' trên ' + do1.q.length + '.' : han.length ? (xongHet ? 'Phần mới đã xong. Có ' + han.length + ' mục tới giờ ôn, ôn ngay là nhớ lâu nhất.' : 'Ôn ' + han.length + ' mục sắp quên trước, rồi mới học phần mới.') : xongHet ? 'Hôm nay xong rồi. Quay lại khi tới giờ ôn, hoặc luyện thêm nếu còn sức.' : 'Khoảng ' + Math.max(3, Math.round((t.con.filter(k => k[0] === 't').length * 40 + t.con.filter(k => k[0] === 'g').length * 110 + t.con.filter(k => k[0] === 'c').length * 60) / 60)) + ' phút là xong phần mới hôm nay.'); bd.append(g);
    if (dd) bd.append(nut('Tiếp tục', false, () => { p = do1; cau(); }, 'nut chinh to')); else if (han.length || !xongHet) bd.append(nut(paTruoc && !Object.keys(s.m).length ? 'Học từ mới luôn' : 'Bắt đầu học', false, () => batDau('het'), paTruoc ? 'nut to' : 'nut chinh to'));
    if (window.HocVuot && (conT || conG)) bd.append(nut('Đã biết phần này? Học vượt', false, () => window.HocVuot.mo(), 'chu'));
    const da = homNayXong(s), o = el('div', 'hang'); if (xongHet && window.KyNang) window.KyNang.goiY(bd); if (xongHet && Object.keys(s.m).length) o.append(nut('Ôn thêm từ cũ', false, () => batDau('luyen'), 'nut')); if (da.length) o.append(nut('Đấu với từ vừa học', false, () => dauTu(da), 'nut')); if (pa && !paTruoc) o.append(nut('Ôn phát âm', false, () => hop(d => { d.append(el('h2', '', 'Phát âm tiếng Trung')); const u = el('div', 'thso'); for (let i = 0; i < pa.SO; i++) u.append(nut('Bài ' + (i + 1) + ': ' + pa.ten(i), false, () => { $('#dTh').close(); moPa(i); }, 'nut')); d.append(u); }), 'nut')); if (o.children.length) P.append(o);
    const tl = el('details', 'them'); tl.append(el('summary', '', 'Lộ trình ' + C.ten + (nd ? ', còn khoảng ' + nd + ' ngày' : ', đã học hết phần mới')));
    tl.append(el('p', '', 'Cấp độ này có ' + H.w0.length.toLocaleString('vi') + ' từ và ' + H.g0.length + ' mẫu ngữ pháp' + (H.cr ? ', ' + H.cr + ' câu giao tiếp' : '') + '. Người học trung bình mất ' + thangDep(L.tb) + ' tháng, lộ trình của bạn là ' + thangDep(L.thang) + ' tháng nên mỗi ngày học ' + L.tu + ' từ, ' + L.np + ' mẫu' + (L.cau ? ' và 1 câu giao tiếp' : '') + '.' + (nd ? ' Học đều thì xong khoảng ' + ngayDep(cong(T.ngayVN(phut()), nd)) + '.' : '')), el('p', 'nho', 'Đổi nhịp học thì áp dụng từ ngày mai, bài hôm nay giữ nguyên.'));
    const q = el('div', 'kieu'), hien = s.nhm ? s.nhm.v : s.nh; for (const k in T.NHIP) { const c = T.chiTieu(L, k), b = nut(T.NHIP[k][0], hien === k, () => { sk({ k: 'nhip', v: k }); ve(); document.querySelector('#thv details').open = true; }); b.append(el('small', '', c.tu + ' từ, ' + c.np + ' mẫu' + (c.cau ? ', ' + c.cau + ' câu' : '') + ' mỗi ngày')); q.append(b); } tl.append(q); P.append(tl);
  }
  /* gọi từ hoc-vuot.js: mở hộp thoại dùng chung */
  const khiNao = t => { const d = t - phut(); return d <= 0 ? 'bây giờ' : d < 60 ? 'sau ' + d + ' phút' : d < 1440 ? 'sau ' + Math.round(d / 60) + ' giờ' : 'sau ' + Math.round(d / 1440) + ' ngày'; };
  const homNayXong = s => (s.kh ? s.kh.tu.filter(k => s.m[k]) : []);

  /* ---------- dựng câu hỏi ---------- */
  const xao = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }, KJ = /[\u4e00-\u9fff]/;
  const coGiong = () => { try { const v = speechSynthesis.getVoices(); return !v.length || H.lang === 'en' || v.some(x => new RegExp('^' + (H.lang === 'zh' ? '(zh|cmn)' : 'ja'), 'i').test(x.lang)); } catch (_) { return false; } };
  const manhCau = c => (H.lang === 'en' ? c.w.split(' ') : window.TV.catTu(c.f).map(x => x[0]).filter(x => !/^[。，！？、；：“”…]+$/.test(x))), xepDuoc = c => { const n = manhCau(c).length; return n > 2 && n < 12; };
  const kieuCo = m => { if (m[0] === 'c') return ['n', 'c', ...(coGiong() ? ['l'] : []), ...(xepDuoc(H.C.get(m)) ? ['x'] : [])]; if (m[0] === 'g') return ['m', 'v']; const w = H.W.get(m), o = ['n', 'c']; if (coGiong()) o.push('l'); if (H.lang !== 'en' && w.r && KJ.test(w.w)) o.push('d'); if (H.lang === 'en' || !doc('thbp', 0)) o.push('g'); if (khuyet(w)) o.push('k'); return o; };
  /* Câu ví dụ bỏ trống đúng chỗ của từ. Từ không có ví dụ, hoặc trong câu đã đổi dạng, thì trả null */
  function khuyet(w) {
    if (!w || !w.vd) return null; const f = w.vd.f;
    if (H.lang === 'en') { const r = new RegExp('(^|[^\\w-])' + w.w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '(?![\\w-])', 'gi'); return (f.match(r) || []).length === 1 ? f.replace(r, '$1_____') : null; }
    const T9 = f.split(' ').filter(Boolean), co = T9.map((x, i) => (x.replace(/\[[^\]]*\]$/, '') === w.w ? i : -1)).filter(i => i >= 0); if (co.length !== 1 || T9.length < 3) return null; T9[co[0]] = '＿＿＿'; return T9.join(' ');
  }
  const cauTron = f => window.TV.cauTron(f, H.lang);
  function hoi(m, k, src, sua) {
    const q = { m, k, src }; if (sua) q.sua = 1;
    if (m[0] === 'c') { const c = H.C.get(m); if (k === 'x') { const w = manhCau(c); q.w = xao(w.map((x, i) => [x, i])); if (q.w.every((x, i) => x[1] === i)) q.w.reverse(); return q; } const i = H.c0.indexOf(m), S4 = []; for (const y of xao(H.c0.filter((_, j) => Math.abs(j - i) < 14)).concat(xao(H.c0))) { const z = H.C.get(y); if (S4.length < 3 && y !== m && !S4.some(a => a.n === z.n) && !window.TV.cungY(z.n, c.n)) S4.push({ w: z.w, r: '', n: z.n }); } q.o = xao([{ w: c.w, r: '', n: c.n, dung: 1 }, ...S4]); return q; }
    if (k === 'n' || k === 'l' || k === 'c' || k === 'k') { const w = H.W.get(m), S3 = H.K.saiTu(set, { w: w.w, m: w.n }, true).map(x => ({ w: x.w, r: x.r === x.w ? '' : x.r, n: x.m })); q.o = xao([{ w: w.w, r: w.r, n: w.n, dung: 1 }, ...S3]); }
    else if (k === 'm') { const g = H.G.get(m), u = Math.floor(Math.random() * g.c.length), c = g.c[u]; q.u = u; q.o = xao([{ n: c.d, dung: 1 }, ...H.K.saiNP(set, g, c).slice(0, 3).map(x => ({ n: x.d, cua: x.ten }))]); }
    else if (k === 'v') vanDung(q, H.G.get(m)); return q;
  }
  const manh = t => t.replace(/[（(][^)）]*[)）]/g, '').split(/[・/／、,]/).map(x => x.replace(/[〜～~\s…]/g, '')).filter(x => x.length > 1);
  /* Bài vận dụng: Anh, Trung thì xếp lại câu; Nhật thì điền phần ngữ pháp còn thiếu; không dựng được thì chọn nghĩa đúng của câu */
  function vanDung(q, g) {
    q.u = Math.floor(Math.random() * g.c.length); const c = g.c[q.u];
    if (H.lang === 'ja') {
      const s = cauTron(c.f), x = manh(g.ten).filter(y => s.split(y).length === 2).sort((a, b) => b.length - a.length)[0];
      if (x) { const S2 = xao(H.g0.map(k => H.G.get(k)).filter(h => h !== g && !h.c.some(d => window.TV.cungY(d.d, c.d))).flatMap(h => manh(h.ten).slice(0, 1).map(y => ({ n: y, cua: h.ten })))).filter(y => y.n !== x && !x.includes(y.n) && !y.n.includes(x) && Math.abs(y.n.length - x.length) < 4), o = []; for (const y of S2) if (o.length < 3 && !o.some(z => z.n === y.n)) o.push(y); if (o.length === 3) { q.kv = 'dien'; q.cau = s.replace(x, '（　）'); q.o = xao([{ n: x, dung: 1 }, ...o]); return; } }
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
    const s = lay(), t = T.tienDo(s), han = T.denHan(s, phut()).slice(0, 40); let Q = [];
    if (loai === 'on' || loai === 'het') Q = dungOn(han, 'on'); if (loai === 'cu' || loai === 'het') Q.push(...dungMoi(t.cu)); if (loai === 'het') Q.push(...dungMoi(t.con)); if (loai === 't' || loai === 'g' || loai === 'c') Q = dungMoi(t.con.filter(k => k[0] === loai)); if (loai && loai.kn) Q = loai.ds.map(m => hoi(m, loai.kn, 'luyen')); if (loai === 'luyen') Q = dungOn(xao(Object.keys(s.m)).sort((a, b) => s.m[a][0] - s.m[b][0]).slice(0, 15), 'luyen'); if (Array.isArray(loai)) Q = dungOn(loai, 'luyen');
    if (!Q.length) return ve('nay'); p = { q: Q, i: 0, d: 0, n: 0, d0: T.ngayVN(phut()), tu0: Object.keys(s.m).length, loai: typeof loai === 'object' ? 'luyen' : loai }; cau();
  }

  // máy tính: bấm phím 1 đến 4 để chọn đáp án
  addEventListener('keydown', e => { if (!p || khoa || e.ctrlKey || e.metaKey || e.altKey || !/^[1-4]$/.test(e.key) || /INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return; const b = document.querySelectorAll('#thv .opt')[e.key - 1]; if (b && !b.disabled) b.click(); });
  /* ---------- buổi học ---------- */
  const doan = (cha, f, cls) => { const c = el('p', cls || 'cauvd'); c.lang = H.lang; if (H.lang === 'en') c.textContent = f; else veCau(c, f); cha.append(c); return c; };
  const nghe = (s, cham, ep) => { if (muted && !ep) return; docTu({ s, w: s, lang: H.lang, on: 1, khong: t => { const e = $('#thloi'); if (e) e.textContent = 'Máy này chưa có giọng đọc ' + t + '.'; } }, cham); };
  const nutNghe = (s, ten) => nut(ten || 'Nghe', false, () => nghe(s, 0, 1), 'nut');
  const hoiKL = t => window.KhoLau && window.KhoLau.mo(t);
  /* câu ví dụ của 1 từ: bấm được từng từ, có nghĩa và nút nghe câu */
  const viDu = (c, w) => { const v = w.vd || H.vd.get(H.lang === 'en' ? w.w.toLowerCase() : w.w), o = el('div', 'vd'); if (!v) { const b = nut('Nhờ Tiểu Khô Lâu đặt câu', false, () => hoiKL('Đặt câu ví dụ với từ ' + w.w), 'chu'); if (window.KhoLau) c.append(b); return; } o.append(el('span', 'nhan', 'Ví dụ')); TR.cau(o, v.f, H.lang, { tu: w.w, hoi: hoiKL }); const m = el('p', 'nho', v.m + ' '); m.append(TR.nutNghe(cauTron(v.f), H.lang)); o.append(m); c.append(o); };
  const hvDong = w => { const h = H.lang === 'en' ? '' : TR.hanViet(w.w); return h ? el('p', 'hv', 'Hán Việt: ' + h) : ''; };
  const chuTo = (w, r) => { const b = el('div', 'thchu'), x = el('b', '', w); x.lang = H.lang; b.append(x); if (r) b.append(el('span', '', H.lang === 'en' ? '/' + r + '/' : r)); const ro = window.KyNang ? window.KyNang.ro(r || w) : ''; if (ro) b.append(el('span', 'romaji', ro)); return b; };
  function cau() {
    if (!p) return; if (p.i >= p.q.length) return het(); ghi(kP(set), p); khoa = false; const q = p.q[p.i], cg = H.C.get(q.m), w = H.W.get(q.m) || cg, g = H.G.get(q.m); if (!w && !g) { p.i++; return cau(); }
    $('#thtab').hidden = $('#thng').hidden = true; dangLam(1); bao(); P.textContent = ''; $('#tht').textContent = { on: 'Ôn lại', luyen: 'Luyện thêm', moi: 'Học mới' }[q.src]; const dau = el('div', 'meta'); dau.append(el('span', '', 'Bước ' + (p.i + 1) + ' / ' + p.q.length), el('span', '', N.cap(set).ten)); const b = el('div', 'pbar'), bi = el('i'); bi.style.width = p.i / p.q.length * 100 + '%'; b.append(bi); P.append(dau, b); scrollTo(0, 0);
    if (q.k === 'the') return the(q, w, g); const O = el('div', 'thq'); P.append(O); const h = t => O.append(el('h2', '', t)), hd = t => O.append(el('p', 'nho', t));
    if (cg) {
      if (q.k === 'n') { h('Câu này nghĩa là gì?'); doan(O, cg.f); O.append(nutNghe(cg.s)); luaChon(q, O, x => x.n); setTimeout(() => { if (p && p.q[p.i] === q && !khoa) nghe(cg.s); }, 300); }
      else if (q.k === 'l') { h('Nghe rồi chọn nghĩa'); const a = el('div', 'hang giua'); a.append(nut('Nghe', false, () => nghe(cg.s, 0, 1), 'nut chinh'), nut('Nghe chậm', false, () => nghe(cg.s, .5, 1), 'nut'), nut('Không nghe được', false, () => { p.q[p.i] = hoi(q.m, 'n', q.src, q.sua); cau(); }, 'chu')); O.append(a); luaChon(q, O, x => x.n); setTimeout(() => { if (p && p.q[p.i] === q && !khoa) nghe(cg.s); }, 350); }
      else if (q.k === 'c') { h('Muốn nói câu này thì nói thế nào?'); O.append(chuTo(cg.n)); O.lastChild.firstChild.lang = 'vi'; luaChon(q, O, x => x.w, 1); }
      else { h('Xếp thành câu đúng'); hd(cg.n); xepCau(q, O); }
    }
    else if (q.k === 'n') { h('Từ này nghĩa là gì?'); O.append(chuTo(w.w, H.lang === 'en' ? w.r : q.src === 'moi' && w.r !== w.w ? w.r : ''), nutNghe(w.s)); luaChon(q, O, x => x.n); }
    else if (q.k === 'l') { h('Nghe rồi chọn nghĩa'); const a = el('div', 'hang giua'); a.append(nut('Nghe', false, () => nghe(w.s, 0, 1), 'nut chinh'), nut('Nghe chậm', false, () => nghe(w.s, .5, 1), 'nut'), nut('Không nghe được', false, () => { p.q[p.i] = hoi(q.m, 'n', q.src, q.sua); cau(); }, 'chu')); O.append(a); luaChon(q, O, x => x.n); setTimeout(() => { if (p && p.q[p.i] === q && !khoa) nghe(w.s); }, 350); }
    else if (q.k === 'c') { h('Từ nào có nghĩa này?'); O.append(chuTo(w.n)); O.lastChild.firstChild.lang = 'vi'; luaChon(q, O, x => x.w, 1); }
    else if (q.k === 'k') { const c = khuyet(w); if (!c) { p.q[p.i] = hoi(q.m, 'n', q.src, q.sua); return cau(); } h('Chọn từ điền vào chỗ trống'); doan(O, c); hd(w.vd.m); luaChon(q, O, x => x.w + (H.lang !== 'en' && x.r && x.r !== x.w ? '　' + x.r : ''), 1); }
    else if (q.k === 'd') { h('Từ này đọc thế nào?'); O.append(chuTo(w.w)); hd(H.lang === 'ja' ? 'Nhập romaji hoặc Hiragana rồi nhấn Enter.' : 'Nhập pinyin, không cần dấu, rồi nhấn Enter.'); oGo(q, O, t => window.TV.dungDoc({ w: w.w, r: w.r, lang: H.lang }, t) || window.TV.dung({ w: w.w, lang: H.lang }, t), w.r); }
    else if (q.k === 'g') { h(H.lang === 'en' ? 'Gõ từ tiếng Anh có nghĩa này' : 'Gõ từ có nghĩa này'); O.append(chuTo(w.n)); O.lastChild.firstChild.lang = 'vi'; hd(H.lang === 'en' ? 'Từ có ' + w.w.length + ' chữ cái, bắt đầu bằng "' + w.w[0] + '". Gõ xong nhấn Enter.' : 'Cách đọc: ' + (w.r || w.w) + '. ' + (H.lang === 'ja' ? 'Bật bàn phím tiếng Nhật, nhập romaji để ra ' + (KJ.test(w.w) ? 'Kanji' : 'chữ') : 'Bật bàn phím tiếng Trung, nhập pinyin để ra chữ Hán') + ' rồi nhấn Enter.'); oGo(q, O, t => window.TV.dung({ w: w.w, r: w.r, lang: H.lang }, t), w.w); if (H.lang !== 'en') O.append(nut('Máy tôi không có bàn phím này', false, () => { ghi('thbp', 1); p.q = p.q.map((x, i) => (i >= p.i && x.k === 'g' ? hoi(x.m, H.W.get(x.m).r && KJ.test(H.W.get(x.m).w) ? 'd' : 'c', x.src, x.sua) : x)); cau(); }, 'chu')); }
    else if (q.k === 'm') { h('Mẫu này dùng khi nào?'); O.append(chuTo(g.ten)); luaChon(q, O, x => x.n); }
    else { const c = g.c[q.u]; if (q.kv === 'dien') { h('Điền phần còn thiếu'); const e = el('p', 'cauvd', q.cau); e.lang = 'ja'; O.append(e); hd(c.m); luaChon(q, O, x => x.n, 1); } else if (q.kv === 'xep') { h('Xếp thành câu đúng'); hd(c.m); xepCau(q, O); } else { h('Câu này nghĩa là gì?'); doan(O, c.f); O.append(nutNghe(cauTron(c.f))); luaChon(q, O, x => x.n); } }
    O.append(el('p', 'loi', '')); O.lastChild.id = 'thloi'; const c = el('div', 'hang thduoi'); if (!q.sua && q.k !== 'v' && q.k !== 'x' || q.kv === 'dien') c.append(nut('Gợi ý', false, e => { q.g = 1; e.currentTarget.disabled = true; goiY(q, w); }, 'chu')); c.append(nut('Bỏ qua', false, () => { p.i++; cau(); }, 'chu')); O.append(c);
  }
  function the(q, w, g) {
    sk({ k: 'xem', m: q.m }); const c = el('div', 'thethe'), cg = H.C.get(q.m); P.append(c);
    if (cg) { c.append(el('small', '', 'Câu giao tiếp: ' + cg.t)); TR.cau(c, cg.f, H.lang, { hoi: hoiKL }); c.lastChild.previousSibling.classList.add('caugt'); const h9 = el('div', 'hang giua'); h9.append(nutNghe(cg.s), nut('Nghe chậm', false, () => nghe(cg.s, .5, 1), 'nut')); c.append(el('p', 'nghia', cg.n), h9, el('p', 'nho', 'Nghe rồi đọc to theo 3 lần. Bấm vào từng từ để xem nghĩa.')); setTimeout(() => { if (p && p.q[p.i] === q) nghe(cg.s); }, 300); }
    else if (w) { const b = chuTo(w.w, w.r !== w.w ? w.r : ''); b.firstChild.after(TR.nutNghe(w.s, H.lang)); b.classList.add('coloa'); c.append(el('small', '', w.t), b, hvDong(w), el('p', 'nghia', w.n)); viDu(c, w); setTimeout(() => { if (p && p.q[p.i] === q) nghe(w.s); }, 300); }
    else { c.append(chuTo(g.ten)); for (const x of g.c) { const d = el('div', 'cdung'); d.append(el('p', 'nghia', x.d)); TR.cau(d, x.f, H.lang, { hoi: hoiKL }); d.append(el('p', 'nho', x.m), nutNghe(cauTron(x.f), 'Nghe câu')); c.append(d); } }
    const h = el('div', 'hang'), t = nut('Tiếp', false, () => { p.i++; cau(); }, 'nut chinh'); h.append(t); if (w) h.append(nut(cg ? 'Tôi biết câu này rồi' : 'Tôi biết từ này rồi', false, () => { sk({ k: 'biet', m: q.m }); p.q = p.q.filter((x, i) => i <= p.i || x.m !== q.m); p.i++; cau(); }, 'nut')); P.append(h); if (w && !cg && window.KyNang) window.KyNang.nutRo(P, cau); t.focus({ preventScroll: true });
  }
  function luaChon(q, O, chu, ngoai) { const o = el('div', 'opts'); q.o.forEach((x, i) => { const b = el('button', 'opt'); b.type = 'button'; const s = el('span', '', chu(x)); if (ngoai) s.lang = H.lang; b.append(el('b', '', i + 1), s); b.onclick = () => tra(q, x.dung, { ch: chu(x), x, b, l: 'chon' }); o.append(b); }); O.append(o); }
  function oGo(q, O, dung, dap) { const f = el('form', 'thgo'), i = el('input'), b = el('button', 'nut chinh', 'Kiểm tra'); i.autocomplete = 'off'; i.autocapitalize = 'off'; i.spellcheck = false; i.enterKeyHint = 'done'; i.setAttribute('aria-label', 'Câu trả lời'); i.id = 'thgo'; f.append(i, b); f.onsubmit = e => { e.preventDefault(); const t = i.value.trim(); if (t) { i.disabled = b.disabled = true; tra(q, dung(t), { ch: t, l: 'go' }); } }; i.onkeydown = e => { if (e.key === 'Enter' && (e.isComposing || e.keyCode === 229)) e.stopPropagation(); }; O.append(f); i.dataset.dap = dap; setTimeout(() => i.focus({ preventScroll: true }), 60); }
  function xepCau(q, O) {
    const a = el('div', 'xep tren'), b = el('div', 'xep'), ch = [], k = nut('Kiểm tra', false, () => { if (ch.length < q.w.length) return; const t = ch.map(i => q.w[i][0]); tra(q, t.join('\u0001') === [...q.w].sort((x, y) => x[1] - y[1]).map(x => x[0]).join('\u0001'), { ch: t.join(H.lang === 'en' ? ' ' : ''), l: 'chon' }); }, 'nut chinh');
    const v = () => { a.textContent = b.textContent = ''; ch.forEach((i, j) => { const n = nut(q.w[i][0], false, () => { if (!khoa) { ch.splice(j, 1); v(); } }, 'manh'); n.lang = H.lang; a.append(n); }); q.w.forEach((x, i) => { if (!ch.includes(i)) { const n = nut(x[0], false, () => { if (!khoa) { ch.push(i); v(); } }, 'manh'); n.lang = H.lang; b.append(n); } }); k.disabled = ch.length < q.w.length; }; v(); O.append(a, b, k);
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
    const b = p, s = lay(), t = T.tienDo(s), hs = N.hs, moi = Object.keys(s.m).length - b.tu0; ghi(kP(set), null); p = null; hs.cau += b.n; hs.dung += b.d; const xong = !t.con.length && s.kh.d === b.d0, v = hs.nv || {}, nx = N.tang({ dung: b.d, ['th' + ngu]: xong && !(v.d === s.kh.d && v['th' + ngu]) ? 1 : 0 }); dangLam(0); N.luu(); N.diemDanh(true);
    P.textContent = ''; $('#tht').textContent = 'Xong buổi học'; const o = el('div', 'thuong'); o.append(el('div', 'big2', b.d + ' / ' + b.n), el('p', '', 'câu trả lời đúng ngay lần đầu')); if (moi > 0) o.append(el('p', '', 'Học xong ' + moi + ' mục mới. Ôn lần đầu sau 10 phút nữa.')); for (const x of nx) o.append(el('p', 'vang', 'Nhiệm vụ xong: ' + x)); if (t.con.length && view !== 'kn') o.append(el('p', '', 'Còn ' + t.con.length + ' mục mới chưa xong hôm nay.')); P.append(o);
    const h = el('div', 'hang giua'), da = homNayXong(s); h.append(view === 'kn' ? nut('Về Luyện tập', false, () => ve('kn'), 'nut chinh') : nut(t.con.length ? 'Học tiếp' : 'Về màn hình Hôm nay', false, () => (t.con.length ? batDau('het') : ve('nay')), 'nut chinh')); if (da.length) h.append(nut('Đấu với từ vừa học', false, () => dauTu(da), 'nut')); P.append(h); bao(); scrollTo(0, 0);
  }

  /* ---------- đem từ vừa học sang trận đấu ---------- */
  const hop = f => { const d = $('#dThn'); d.textContent = ''; f(d); $('#dTh').showModal(); };
  function dauTu(da) {
    const s = lay(), them = Object.keys(s.m).filter(k => k[0] === 't' && !da.includes(k) && H.W.has(k)); hop(d => {
      d.append(el('h2', '', 'Đấu với từ vừa học')); let ds = da; const v = () => { d.querySelectorAll('.x2').forEach(x => x.remove()); const o = el('div', 'x2'); if (ds.length < 4) { o.append(el('p', '', 'Bạn mới học xong ' + ds.length + ' từ, trận đấu cần ít nhất 4 từ. Còn thiếu ' + (4 - ds.length) + ' từ.')); const a = el('div', 'hang'); if (ds.length + them.length >= 4) a.append(nut('Thêm từ đã học trước đó', false, () => { ds = [...ds, ...them.slice(0, 20)]; v(); }, 'nut chinh')); a.append(nut('Học thêm đã', false, () => { $('#dTh').close(); ve('nay'); }, 'nut')); o.append(a); } else { o.append(el('p', '', 'Trận này chỉ hỏi ' + ds.length + ' từ: ' + ds.slice(0, 8).map(k => H.W.get(k).w).join(', ') + (ds.length > 8 ? '…' : '') + '.')); const x = { set, loai: 'tv', les: [], ds: ds.slice(0, 80).map(k => k.slice(1)).join(''), n: Math.min(20, Math.max(3, ds.length)) }, a = el('div', 'hang'); for (const [t, ban] of [['Đấu với máy', 0], ['Đấu với bạn', 1]]) a.append(nut(t, false, () => { $('#dTh').close(); $('#fn').value = x.n; N.dauVoi(x, ban); }, ban ? 'nut' : 'nut chinh')); o.append(a); } d.append(o); }; v(); });
  }
  /* Trận đấu gửi câu sai về sổ lỗi, không đụng tới lịch ôn */
  function saiDau(k, r, toi) { if (!doc(kS(k), null) || !r.h) return; const kq = (r.kq || [])[toi], go = kq === 'saigo' || kq === 'chuago'; sk({ k: 'tl', m: 't' + r.h, s: go ? 'g' : 'n', src: 'dau', d: 0, l: kq === 'saigo' ? 'go' : kq === 'saichon' ? 'chon' : 'het' }, k); }

  /* ---------- sổ từ, sổ lỗi, thống kê ---------- */
  const bo = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/gi, 'd').toLowerCase(), ten = m => (H.W.get(m) || H.C.get(m) || {}).w || (H.G.get(m) || {}).ten || '', ngh = m => (H.W.get(m) || H.C.get(m) || {}).n || (H.G.get(m) ? H.G.get(m).c[0].d : '');
  const chon = new Set();                              // các từ đã tích để ôn, giữ tới khi đổi cấp độ
  const LOC = [['gap', 'Đã học'], ['han', 'Đến hạn ôn'], ['yeu', 'Chưa chắc'], ['vung', 'Đã vững'], ['chua', 'Chưa học']];
  let loc = 'gap', chuDe = '';
  function veSo() {
    const s = lay(), f = el('div', 'baidau'), i = el('input'), c = el('select'), z = el('select'); i.type = 'search'; i.placeholder = 'Tìm từ, nghĩa, mẫu'; i.setAttribute('aria-label', 'Tìm trong sổ'); c.setAttribute('aria-label', 'Trạng thái'); z.setAttribute('aria-label', 'Chủ đề'); for (const [k, t] of LOC) c.append(new Option(t, k)); c.value = loc; z.append(new Option('Mọi chủ đề', ''), new Option('Ngữ pháp', '~np'), new Option('Câu giao tiếp', '~cau')); for (const t of new Set([...H.W.values()].map(w => w.t))) z.append(new Option(t, t)); z.value = chuDe; f.append(c, z); P.append(i, f); const L = el('div', 'thso'); P.append(L); for (const m of [...chon]) if (!H.W.has(m)) chon.delete(m);
    const D9 = el('div', 'ontay'), dem = el('span'), bo9 = nut('Bỏ chọn', false, () => { chon.clear(); v(); }, 'nut'), on9 = nut('Ôn tập', false, () => window.OnTay.batDau([...chon].map(m => H.W.get(m)), H, set, () => ve('so')), 'nut chinh'); D9.append(dem, bo9, on9); P.append(D9); const ve9 = () => { D9.hidden = !chon.size; dem.textContent = 'Đã chọn ' + chon.size + ' từ'; };
    const v = () => { const t = phut(), q = bo(i.value.trim()), D = [...H.w0, ...H.g0, ...H.c0].filter(m => { const x = s.m[m]; if (loc === 'chua' ? x : !x) return false; if (loc === 'han' && x[1] > t) return false; if (loc === 'yeu' && x[0] > 3) return false; if (loc === 'vung' && x[0] < 5) return false; if (chuDe && (chuDe === '~np' ? m[0] !== 'g' : chuDe === '~cau' ? m[0] !== 'c' : (H.W.get(m) || {}).t !== chuDe)) return false; return !q || bo(ten(m) + ' ' + ngh(m) + ' ' + ((H.W.get(m) || {}).r || '')).includes(q); }); L.textContent = ''; L.append(el('p', 'nho', D.length ? D.length.toLocaleString('vi') + ' mục' + (D.length > 100 ? ', hiện 100 mục đầu. Gõ vào ô tìm để thu hẹp.' : '') : loc === 'gap' && !Object.keys(s.m).length ? 'Chưa có mục nào. Học xong bài đầu tiên, từ sẽ nằm ở đây.' : 'Không có mục nào khớp.')); const T9 = D.slice(0, 100).filter(m => m[0] === 't'); if (T9.length) { const het9 = T9.every(m => chon.has(m)); L.append(el('p', 'nho', 'Tích các từ muốn ôn rồi bấm Ôn tập: chọn chữ đúng, gõ nghĩa, rồi vẽ lại chữ.'), nut(het9 ? 'Bỏ tích cả danh sách' : 'Tích cả ' + T9.length + ' từ', false, () => { for (const m of T9) het9 ? chon.delete(m) : chon.add(m); v(); }, 'chu')); } for (const m of D.slice(0, 100)) { const x = s.m[m], b = nut('', false, () => chiTiet(m), 'dg'), n = el('b', '', ten(m)), g = el('div', 'dgo'); b.removeAttribute('aria-pressed'); n.lang = H.lang; b.append(n, el('span', '', ngh(m)), el('i', '', x ? 'Cấp ' + x[0] + '/7' : '')); if (m[0] === 't') { const l = el('label', 'tich'), c9 = el('input'); c9.type = 'checkbox'; c9.checked = chon.has(m); c9.setAttribute('aria-label', 'Chọn ' + ten(m) + ' để ôn'); c9.onchange = () => { c9.checked ? chon.add(m) : chon.delete(m); ve9(); }; l.append(c9); g.append(l); } g.append(b); L.append(g); } ve9(); };
    i.oninput = v; c.onchange = () => { loc = c.value; v(); }; z.onchange = () => { chuDe = z.value; v(); }; v();
  }
  const bangKN = (K, co) => { const o = el('div', 'thkn'); for (const k of co) { const a = T.tiLe(K[k]), l = el('div'), t = el('div', 'tien'), i = el('i'); i.style.width = (a.du ? a.d / a.n : 0) * 100 + '%'; t.append(i); l.append(el('span', '', T.KN[k]), el('b', '', a.du ? a.d + '/' + a.n : 'Chưa đủ dữ liệu'), t); o.append(l); } return o; };
  const LOI = { go: 'gõ sai', chon: 'chọn sai', het: 'chưa trả lời kịp' };
  function chiTiet(m) {
    const s = lay(), x = s.m[m], w = H.W.get(m), g = H.G.get(m), cg = H.C.get(m), e = s.loi[m]; hop(d => {
      if (cg) { d.append(el('small', '', cg.t)); TR.cau(d, cg.f, H.lang, { hoi: hoiKL }); d.append(el('p', 'nghia', cg.n), nutNghe(cg.s)); } else d.append(chuTo(w ? w.w : g.ten, w && w.r !== w.w ? w.r : '')); if (cg) ; else if (w) { d.append(hvDong(w), el('p', 'nghia', w.n), el('small', '', w.t), nutNghe(w.s)); viDu(d, w); } else for (const c of g.c) { d.append(el('p', 'nghia', c.d)); TR.cau(d, c.f, H.lang, { hoi: hoiKL }); d.append(el('p', 'nho', c.m)); }
      if (x) d.append(el('p', '', 'Cấp ôn ' + x[0] + '/7, ôn tiếp ' + khiNao(x[1]) + '.'), bangKN(x[3] || {}, cg ? ['n', 'c', 'l', 'x'] : w ? ['n', 'c', 'l', ...(H.lang !== 'en' && w.r ? ['d'] : []), 'g', ...(khuyet(H.W.get(m)) ? ['k'] : [])] : ['m', 'v'])); else d.append(el('p', 'nho', 'Bạn chưa học mục này.')); if (e) d.append(el('p', 'loi', 'Lần sai gần nhất: ' + LOI[e[5]] + ', ' + T.KN[e[2]].toLowerCase() + (e[3] ? ', bạn trả lời "' + e[3] + '"' : '') + '.')); });
  }
  /* Sổ tay: từ đã học và lỗi hay sai nằm chung một chỗ */
  let trang = 'so';
  function veSoTay() { const n = Object.keys(lay().loi).filter(m => ten(m)).length, c = el('div', 'chia sotay'); for (const [k, t] of [['so', 'Từ và mẫu'], ['loi', 'Lỗi hay sai' + (n ? ' (' + n + ')' : '')]]) c.append(nut(t, trang === k, () => { trang = k; ve('so'); })); P.append(c); (trang === 'so' ? veSo : veLoi)(); }
  function veLoi() {
    const s = lay(), D = Object.keys(s.loi).filter(m => ten(m)).sort((a, b) => s.loi[b][1] - s.loi[a][1]); if (!D.length) return P.append(el('p', 'nho', 'Chưa có lỗi nào. Câu sai khi tự học và khi đấu sẽ được gom ở đây.'));
    P.append(el('p', 'nho', D.length + ' mục cần khắc phục. Trả lời đúng ở 2 lượt ôn khác nhau thì mục đó tự ra khỏi sổ.'), nut('Luyện lại ' + Math.min(15, D.length) + ' mục', false, () => batDau(D.slice(0, 15)), 'nut chinh to')); const u = el('div', 'thso'); P.append(u);
    for (const m of D.slice(0, 100)) { const e = s.loi[m], b = nut('', false, () => chiTiet(m), 'dg loi2'), n = el('b', '', ten(m)); b.removeAttribute('aria-pressed'); n.lang = H.lang; b.append(n, el('span', '', ngh(m)), el('i', '', 'sai ' + e[0] + ' lần'), el('small', '', e[5] === 'het' ? 'Chưa trả lời kịp, nên ôn ' + (e[2] === 'g' ? 'gõ chữ' : 'nghĩa') : (e[5] === 'go' ? 'Gõ sai' : 'Chọn sai') + (e[3] ? ': ' + e[3] : '') + (e[4] ? '. Đã đúng lại 1 lần' : ''))); u.append(b); }
  }
  let soNgay = 7;
  function veTke() {
    const s = lay(), d0 = T.ngayVN(phut()), D = Array.from({ length: soNgay }, (_, i) => cong(d0, i - soNgay + 1)), t = [0, 0, 0], K = {}; let cauM = 0; for (const d of D) { const x = s.tk[d]; if (!x) continue; cauM += x[4] || 0; t[0] += x[0]; t[1] += x[1]; t[2] += x[2]; for (const k in x[3]) { K[k] = K[k] || [0, 0]; K[k][0] += x[3][k][0]; K[k][1] += x[3][k][1]; } }
    const c = el('div', 'chia'); for (const n of [7, 30]) c.append(nut(n + ' ngày', soNgay === n, () => { soNgay = n; ve('tke'); })); P.append(c); if (!t[0] && !t[1] && !t[2] && !cauM && !Object.keys(K).length) return P.append(el('p', 'nho', 'Chưa học trong ' + soNgay + ' ngày qua.'));
    const o = el('dl', 'so3'); [['Từ mới', t[0]], ['Mẫu mới', t[1]], ...(cauM ? [['Câu mới', cauM]] : []), ['Lượt ôn', t[2]]].forEach(([a, b]) => { const x = el('div'); x.append(el('dt', '', a), el('dd', '', b)); o.append(x); }); P.append(o);
    const mx = Math.max(1, ...D.map(d => (s.tk[d] ? s.tk[d][0] + s.tk[d][1] + s.tk[d][2] : 0))), g = el('div', 'cot'); for (const d of D) { const x = s.tk[d], n = x ? x[0] + x[1] + x[2] : 0, b = el('div'), i = el('i'); i.style.height = n / mx * 100 + '%'; b.title = ngayDep(d) + ': ' + (x ? x[0] + ' từ mới, ' + x[1] + ' mẫu mới, ' + x[2] + ' lượt ôn' : 'chưa học'); b.append(i, el('small', '', soNgay === 7 || +d.slice(8) % 5 === 0 ? +d.slice(8) : '')); g.append(b); } P.append(el('h3', '', 'Số mục đã học và ôn mỗi ngày'), g);
    P.append(el('h3', '', 'Đúng ngay lần đầu theo kỹ năng')); const u = el('div', 'thkn'); for (const k in T.KN) if (K[k]) { const l = el('div'), b = el('div', 'tien'), i = el('i'); i.style.width = K[k][0] / K[k][1] * 100 + '%'; b.append(i); l.append(el('span', '', T.KN[k]), el('b', '', K[k][0] + '/' + K[k][1]), b); u.append(l); } P.append(u);
  }

  /* ---------- chia theo ngôn ngữ, trang chủ ---------- */
  function veNgon() { const L = N.ngonHoc(), o = $('#thng'); o.hidden = L.length < 2; o.textContent = ''; for (const l of L) { const s = doc(kS(N.hs.cap[l]), null), b = nut(NG[l], l === ngu, () => { if (l !== ngu) { view = 'nay'; mo(N.hs.cap[l]); } }), n = s ? T.denHan(s, phut()).length : 0; if (n) { const x = el('em', 'dem', n > 99 ? '99+' : n); x.setAttribute('aria-label', n + ' mục cần ôn'); b.append(x); } o.append(b); } }
  function tomTat(l) {                                // tình hình hôm nay của 1 ngôn ngữ, dùng cho trang chủ
    const k = N.hs.cap[l], C = N.cap(k); if (!C) return null; const L = T.loTrinh(k, C.bai.reduce((a, b) => a + b[1], 0), C.np.reduce((a, b) => a + b[2], 0)), s = doc(kS(k), null) || T.moi(k), nay = s.kh && s.kh.d === T.ngayVN(phut()), ct = T.chiTieu(L, s.nh), t = nay ? T.tienDo(s) : { tu: 0, soTu: ct.tu, np: 0, soNp: ct.np, con: [1], cu: [] }, on = T.denHan(s, phut()).length, b = doc(kP(k), null);
    return { l, k, C, t, on, do: b && b.i < b.q.length, xong: !t.con.length, tong: t.soTu + t.soNp + (t.soCau || 0), da: t.tu + t.np + (t.cau || 0) };
  }
  function veNha() {
    const D = $('#hnds'), L = N.ngonHoc().map(tomTat).filter(Boolean); D.textContent = ''; $('#ngdoi').textContent = L.length ? 'Đổi ngôn ngữ' : ''; if (!L.length) { D.append(el('p', '', 'Mỗi ngày một ít từ và ngữ pháp, máy nhắc ôn đúng lúc sắp quên. Chọn tiếng bạn muốn học để nhận bài.'), nut('Chọn ngôn ngữ để học', false, N.chonNgon, 'nut chinh to')); return; }
    for (const x of L) { const o = el('div', 'hn' + (x.xong && !x.on ? ' xong' : '')), a = el('div'), b = el('div', 'tien'), i = el('i'); i.style.width = (x.tong ? x.da / x.tong : 0) * 100 + '%'; b.append(i); a.append(el('b', '', NG[x.l] + ' ' + x.C.ten), el('span', '', x.xong ? (x.on ? 'Phần mới đã xong, còn ' + x.on + ' mục cần ôn' : 'Hôm nay đã học xong') : 'Từ mới ' + x.t.tu + '/' + x.t.soTu + ', ngữ pháp ' + x.t.np + '/' + x.t.soNp + (x.t.soCau ? ', câu giao tiếp ' + x.t.cau + '/' + x.t.soCau : '') + (x.on ? ', cần ôn ' + x.on : '')), b); o.append(a, nut(x.do ? 'Tiếp tục' : x.xong ? (x.on ? 'Ôn' : 'Xem') : 'Học', false, () => { show('th'); scrollTo(0, 0); view = 'nay'; mo(x.k); }, x.xong && !x.on ? 'nut' : 'nut chinh')); D.append(o); }
  }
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
  window.__th = { demHoc, xoaHoc, hoiGop, saiDau, mo, lay, sk, ve, get p() { return p; }, get H() { return H; }, get set() { return set; }, moKho, batDau, khuyet, dangLam, chotBai, hop: f => hop(f), hoi: (m, k) => hoi(m, k, 'luyen'), kieuCo, cauTron, xao, hoiKL };
})();
