/* HỌC QUA VIDEO: dán link YouTube, xem với phụ đề song ngữ. Bấm từ nào là từ đó vào sổ từ và có lịch ôn, bài tập lấy từ chính video.
 * Máy chủ: hoc-video.js ở thư mục gốc. Luật lịch ôn: tu-video.js. Video phát bằng trình phát của YouTube, web không giữ video. */
window.HocVideo = (function () {
  'use strict';
  const N = window.__nha, { el, nut, doc, ghi, NG } = N, TR = window.TraTu, T = window.TuHoc, V = window.TuVideo, P = document.querySelector('#vd'), O = document.querySelector('#vdnha');
  const phut = () => Math.floor((window.__gio ? window.__gio() : Date.now()) / 6e4), ma = () => Math.random().toString(36).slice(2, 10) + Math.random().toString(36).slice(2, 6), xao = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const hoi = (e, d, ms = 20000) => new Promise(ok => { const h = setTimeout(() => ok({ loi: 'Mạng chậm quá, thử lại nhé.' }), ms); S.emit(e, d, x => { clearTimeout(h); ok(x || { loi: 'Chưa được, thử lại nhé.' }); }); });
  const mmss = t => Math.floor(t / 60) + ':' + String(Math.floor(t % 60)).padStart(2, '0'), chuHoa = l => 't' + NG[l].slice(1);
  /* youtu.be, watch, shorts, embed, live, hoặc mã 11 ký tự */
  const layMa = s => { s = String(s || '').trim(); const m = /(?:youtu\.be\/|youtube(?:-nocookie)?\.com\/(?:watch\?(?:[^#]*&)?v=|shorts\/|embed\/|live\/))([\w-]{11})(?![\w-])/.exec(s); return m ? m[1] : /^[\w-]{11}$/.test(s) ? s : ''; };
  const tieng = () => { const L = N.ngonHoc(), l = doc('vbvdl', ''); return L.includes(l) ? l : L[0] || l || 'en'; };

  /* ---------- sổ từ của video: khách giữ trên máy, có tài khoản thì gửi sự kiện lên máy chủ ---------- */
  const ai = () => N.tk || '~khach', kS = l => 'vdt:' + ai() + ':' + l, kQ = l => 'vdq:' + ai() + ':' + l, so = l => doc(kS(l), null) || V.moi();
  function ev(l, e) { const s = so(l); e.id = ma(); e.t = phut(); const x = V.sach(e, e.t); if (!x) return false; const k = V.ap(s, x); ghi(kS(l), s); if (N.tk) { ghi(kQ(l), [...doc(kQ(l), []), x]); gui(l); } return k; }
  const dangGui = {}; async function gui(l) { if (!N.tk || !S.connected || dangGui[l]) return; const q = doc(kQ(l), []); if (!q.length) return; const u = N.tk; dangGui[l] = 1; const x = await hoi('vd:gui', { l, ev: q.slice(0, 100) }); dangGui[l] = 0; if (!x.ok || N.tk !== u) return; const con = doc(kQ(l), []).filter(e => !x.nhan.includes(e.id)); ghi(kQ(l), con); const s = x.s; for (const e of con) V.ap(s, e); ghi(kS(l), s); if (con.length) gui(l); }
  async function keo() {                                 // vừa đăng nhập: mang từ lưu lúc làm khách lên tài khoản, rồi lấy sổ trên máy chủ về
    if (!N.tk || !S.connected) return; const u = N.tk; for (const l of ['ja', 'zh', 'en']) { const k = 'vdt:~khach:' + l, g = doc(k, null); if (g && Object.keys(g.w).length) { ghi(k, null); for (const w in g.w) { const x = g.w[w]; ev(l, { k: 'them', w, r: x[3], n: x[4], f: x[5], v: x[6], vd: x[7], s: x[8] }); } } if (doc(kQ(l), []).length) { await gui(l); continue; } const x = await hoi('vd:lay', { l }); if (N.tk !== u) return; if (x.ok) ghi(kS(l), x.s); } veNha();
  }
  const viec = l => V.viec(so(l), phut());

  /* ---------- tách câu thành từ bấm được, kèm cách đọc ---------- */
  const TD = {}; async function san(l) { if (!TD[l]) { const [a, b] = await Promise.all([TR.tai('nghia-' + l), TR.tai('tim-' + l).catch(() => ({})), l === 'en' ? 0 : TR.tai('han-viet').catch(() => 0)]); TD[l] = [a, b]; } return TD[l]; }
  function tra(w, l) {                                    // -> { g: gốc, r: cách đọc, n: nghĩa } hoặc null
    const D = TD[l]; if (!D) return null; const k = l === 'en' ? w.toLowerCase().replace(/’/g, "'") : w, v = Object.hasOwn(D[0], k) && D[0][k]; if (v) { const x = v.split('~')[0].split('|'); return x[2] ? { g: x[0], r: x[1], n: x[2] } : null; } const t = Object.hasOwn(D[1], k) && D[1][k]; return t ? { g: w, r: t[0][0], n: t[0][1] } : null;
  }
  const HAN = /[\u4e00-\u9fff々]/, CHU = { ja: /[ぁ-ゖァ-ヺー々\u4e00-\u9fff]/, zh: /[\u4e00-\u9fff]/, en: /[A-Za-z]/ }; let SEG = {};
  function tach(s, l) {
    if (l === 'en') return s.match(/[A-Za-z][A-Za-z'’-]*|[^A-Za-z]+/g) || []; const D = TD[l] || [{}, {}], co = w => Object.hasOwn(D[0], w) || Object.hasOwn(D[1], w); let M;
    try { SEG[l] = SEG[l] || new Intl.Segmenter(l, { granularity: 'word' }); M = [...SEG[l].segment(s)].map(x => x.segment); } catch (_) { M = [...s]; }
    const o = []; for (let i = 0; i < M.length;) { let j = Math.min(M.length, i + 6); for (; j > i + 1; j--) if (co(M.slice(i, j).join(''))) break; const w = M.slice(i, j).join(''); i = j; if (co(w) || w.length < 3 || !HAN.test(w)) { o.push(w); continue; } for (let a = 0; a < w.length;) { let b = w.length; for (; b > a + 1; b--) if (co(w.slice(a, b))) break; o.push(w.slice(a, b)); a = b; } } return o;
  }
  /* Chữ Hán có cách đọc ở trên. 守ってください tra ra 守る (まもる) thì chỉ ghi まも trên 守 */
  function ruby(w, l, x) {
    const s = el('span', 'vt'); if (l === 'en' || !HAN.test(w) || !x || !x.r) { s.textContent = w; return s; } let a = w, r = x.r; if (x.g !== w) { let n = 0; while (n < w.length && w[n] === x.g[n]) n++; const d = x.g.slice(n); a = w.slice(0, n); if (!n || !HAN.test(a) || (l === 'ja' && !r.endsWith(d))) { s.textContent = w; return s; } r = l === 'ja' ? r.slice(0, r.length - d.length) : r; if (l === 'zh') a = w; }
    if (l === 'ja') while (a.length > 1 && !HAN.test(a[a.length - 1]) && r.endsWith(a[a.length - 1])) { a = a.slice(0, -1); r = r.slice(0, -1); } const b = el('ruby', '', a); b.append(el('rt', '', r)); s.append(b, w.slice(a.length)); return s;
  }
  function veCau(p, s, l, i) { p.lang = l; p.textContent = ''; for (const w of tach(s, l)) { if (!CHU[l].test(w)) { p.append(w); continue; } const x = tra(w, l), e = ruby(w, l, x); e.dataset.w = w; e.dataset.i = i; e.setAttribute('role', 'button'); e.tabIndex = 0; if (co9(l, w, x)) e.classList.add('luu'); p.append(e); } }
  const goc = (w, x, l) => (x ? x.g : l === 'en' ? w.toLowerCase() : w).slice(0, 40), co9 = (l, w, x) => Object.hasOwn(R.so || {}, goc(w, x, l));

  /* ---------- trang chủ ---------- */
  let ds = {}, tin = '';
  async function veNha(tai) {
    if (!O) return; const l = tieng(), L = N.ngonHoc().length ? N.ngonHoc() : ['en', 'zh', 'ja'], cu = O.querySelector('input'), giu = cu ? cu.value : '', f = el('form', 'vdf'), i = el('input'); if (cu && document.activeElement === cu) return; O.textContent = '';
    O.append(el('h2', '', 'Học qua video'), el('p', 'vdmo', 'Dán link YouTube để xem với phụ đề song ngữ. Bấm từ nào là từ đó vào sổ và tự có lịch ôn.'));
    if (L.length > 1) { const c = el('div', 'chia vdng'); c.setAttribute('role', 'group'); c.setAttribute('aria-label', 'Video nói tiếng gì'); for (const x of L) c.append(nut(NG[x].replace('Tiếng ', ''), x === l, () => { ghi('vbvdl', x); veNha(1); })); O.append(c); }
    i.type = 'text'; i.inputMode = 'url'; i.placeholder = 'Link video YouTube ' + chuHoa(l); i.setAttribute('aria-label', 'Link video YouTube'); i.autocomplete = 'off'; i.value = giu; const b = el('button', 'nut chinh', 'Xem'), e = el('p', 'loi', tin); e.setAttribute('role', 'alert'); tin = ''; f.append(i, b); f.onsubmit = v => { v.preventDefault(); const id = layMa(i.value); if (!id) { e.textContent = 'Link này không phải video YouTube. Mở video, bấm Chia sẻ rồi chép link nhé.'; return; } i.value = ''; i.blur(); mo(id, tieng()); }; O.append(f, e);
    for (const y of L) { const n = V.denHan(so(y), phut()).length; if (!n) continue; const d = el('div', 'vdon'); d.append(el('span', '', n + ' từ ' + chuHoa(y) + ' từ video đang chờ ôn.'), nut('Ôn', false, () => on(y), 'nut')); O.append(d); }
    const x = ds[l]; if (x) { if (x.ok) { O.querySelector('.vdmo').append(' ' + (x.dn ? 'Đăng nhập để mở video mới, mỗi ngày 1 video.' : x.con ? 'Hôm nay còn ' + x.con + ' video mới.' : 'Hôm nay đã dùng lượt video mới, xem lại thì không giới hạn.')); if (x.ds.length) O.append(luoi(x.ds.slice(0, 4), l)); if (x.ds.length > 4) O.append(nut('Xem cả ' + x.ds.length + ' video', false, () => dsVideo(l), 'chu')); } } else tai = 1;
    if (tai && S.connected) { const y = await hoi('vd:ds', { l }); if (y.ok && JSON.stringify(y) !== JSON.stringify(ds[l])) { ds[l] = y; if (tieng() === l) veNha(); } }
  }
  const luoi = (L, l) => { const o = el('ul', 'vdds'); for (const v of L) { const li = el('li'), b = el('button'), i = el('img'); b.type = 'button'; i.src = 'https://i.ytimg.com/vi/' + v.id + '/mqdefault.jpg'; i.alt = ''; i.loading = 'lazy'; i.width = 320; i.height = 180; b.append(i, el('b', '', v.ten), el('span', '', v.phut + ' phút' + (v.kenh ? ', ' + v.kenh : ''))); b.onclick = () => mo(v.id, l); li.append(b); o.append(li); } return o; };
  const dau = (t, ve) => { const d = el('div', 'dautrang'); d.append(el('h1', '', t), nut('Quay về', false, ve || (() => N.di('home')), 'nut')); return d; };
  function dsVideo(l) { dong(); show('vd'); P.textContent = ''; P.append(dau('Video ' + chuHoa(l)), luoi((ds[l] || { ds: [] }).ds, l)); scrollTo(0, 0); }

  /* ---------- trình phát YouTube ---------- */
  let R = {}, yt = null, lan = 0; const apiYT = () => (yt = yt || new Promise((ok, loi) => { if (window.YT && window.YT.Player) return ok(); const h = setTimeout(() => { yt = null; loi(); }, 15000), cu = window.onYouTubeIframeAPIReady; window.onYouTubeIframeAPIReady = () => { clearTimeout(h); if (cu) cu(); ok(); }; const s = document.createElement('script'); s.src = 'https://www.youtube.com/iframe_api'; s.onerror = () => { clearTimeout(h); yt = null; loi(); }; document.head.append(s); }));
  const LOI = { 2: 'Link video chưa đúng.', 100: 'Video này đã bị xóa hoặc để riêng tư.', 101: 'Chủ kênh không cho phát video này ở trang khác. Bạn chọn video khác nhé.', 150: 'Chủ kênh không cho phát video này ở trang khác. Bạn chọn video khác nhé.' };
  function taoPhat(khung, id) { return new Promise(ok => { let xong = 0; const kq = x => { if (!xong) { xong = 1; ok(x); } }; apiYT().then(() => { const d = el('div'); khung.append(d); const p = new window.YT.Player(d, { host: 'https://www.youtube-nocookie.com', videoId: id, playerVars: { playsinline: 1, rel: 0, cc_load_policy: 0, iv_load_policy: 3 }, events: { onReady: () => { let n = 0; const h = setInterval(() => { const t = p.getDuration ? p.getDuration() : 0; if (t || ++n > 12) { clearInterval(h); kq({ p, dai: t }); } }, 250); }, onError: e => { const t = LOI[e.data] || 'Video này chưa phát được ở đây (mã ' + e.data + ').'; if (xong && R.bao) R.bao(t); kq({ loi: t }); } } }); setTimeout(() => kq({ loi: 'YouTube tải lâu quá. Kiểm tra mạng rồi thử lại nhé.' }), 20000); }, () => kq({ loi: 'Chưa tải được trình phát YouTube. Kiểm tra mạng rồi thử lại nhé.' })); }); }
  function dong() { lan++; clearInterval(R.h); try { if (R.p) R.p.destroy(); } catch (_) { /* trình phát chưa sẵn sàng */ } R = {}; }

  /* ---------- mở một video ---------- */
  async function mo(id, l, tu) {
    ghi('vbvdl', l); dong(); const m = lan; R = { id, l, so: so(l).w, i: -1, an: doc('vban', 0), ph: 'pd' }; show('vd'); P.textContent = ''; P.classList.remove('lambt'); scrollTo(0, 0); const K = el('div', 'vdkh'), tr = el('div', 'vdtrai'), ph = el('div', 'vdphai'), g = el('p', 'vdtt', 'Đang mở video…'); g.setAttribute('role', 'status'); R.tt = g; R.phai = ph; R.bao = t => { g.textContent = t; }; const lop = el('div', 'vdlop'); tr.append(K, g); lop.append(tr, ph); P.append(dau('Học qua video'), lop); R.trai = tr;
    const [x, y] = await Promise.all([taoPhat(K, id), hoi('vd:mo', { id, l }), san(l).catch(() => 0)]); if (m !== lan) return; if (x.loi) { K.remove(); g.textContent = x.loi; g.classList.add('loi'); return; } R.p = x.p; R.dai = x.dai; if (!y.ok) { g.textContent = y.loi; return; }
    if (y.v) return nhanVideo(y.v, tu); if (y.dn) { g.textContent = 'Video này chưa có phụ đề. Đăng nhập để mở video mới, mỗi ngày 1 video.'; ph.append(nut('Đăng nhập', false, () => document.querySelector('#tkbtn').click(), 'nut chinh')); return; } if (!y.con) { g.textContent = 'Hôm nay bạn đã mở 1 video mới rồi. Mai có lượt mới, còn video đã có phụ đề thì xem lại bao nhiêu cũng được.'; return; }
    xin('');
  }
  async function xin(vb) {
    const m = lan, { id, l } = R; R.phai.textContent = ''; R.tt.classList.remove('loi'); R.tt.textContent = 'Đang lấy phụ đề' + (R.dai > 900 ? '. Video dài nên chỉ lấy 15 phút đầu' : '') + '… Có thể mất tới 2 phút.'; const x = await hoi('vd:moi', { id, l, dai: Math.floor(R.dai || 0), vb }, 400000); if (m !== lan) return;
    if (x.v) { ds = {}; return nhanVideo(x.v); } R.tt.textContent = x.loi; R.tt.classList.add('loi'); if (x.doi) { const h = el('div', 'hang'); for (const y of ['ja', 'zh', 'en']) if (y !== l) h.append(nut('Video nói ' + chuHoa(y), false, () => { ghi('vbvdl', y); mo(id, y); }, 'nut')); R.phai.append(h); } if (x.dan || vb) oDan(vb); else if (!x.het) R.phai.append(nut('Thử lại', false, () => xin(''), 'nut'));
  }
  function oDan(cu) {
    const f = el('form', 'vddan'), t = el('textarea'), h = el('div', 'hang'); f.append(el('h2', '', 'Dán bản chép lời'), el('p', 'nho', 'Trên máy tính, mở video ở YouTube, bấm "...thêm" dưới tên video, chọn "Hiện bản chép lời", rồi bôi đen hết phần chữ có mốc giờ và chép vào đây. Dán được cả nội dung file phụ đề .srt, .vtt.')); t.rows = 8; t.value = cu || ''; t.placeholder = '0:00\n…\n0:04\n…'; t.setAttribute('aria-label', 'Bản chép lời có mốc giờ'); h.append(el('button', 'nut chinh', 'Làm phụ đề')); f.append(t, h); f.onsubmit = e => { e.preventDefault(); if (t.value.trim()) xin(t.value); }; R.phai.append(f);
  }

  function nhanVideo(v, tu) { R.v = v; veKhung(); R.tt.classList.remove('loi'); tienDo(); if (!v.xong) dichTiep(); clearInterval(R.h); R.h = setInterval(theo, 200); if (tu != null && R.p) tua(tu); }
  const tienDo = () => { const v = R.v, n = v.c.filter(c => c[3]).length; R.tt.textContent = v.xong ? v.ten : 'Đang dịch ' + n + '/' + v.c.length + ' câu. Bạn xem trước được rồi.'; };
  async function dichTiep() {
    const m = lan, { id, l } = R; if (R.nutTiep) R.nutTiep.remove(); for (let loi = 0; R.v && !R.v.xong;) { const x = await hoi('vd:tiep', { id, l }, 400000); if (m !== lan) return; if (!x.ok) { if (!x.het && !x.dung && ++loi < 3) { await new Promise(r => setTimeout(r, 2500)); if (m !== lan) return; continue; } R.tt.textContent = x.loi; if (!x.dung) { R.nutTiep = nut('Dịch tiếp', false, dichTiep, 'nut'); R.tt.after(R.nutTiep); } return; } loi = 0; if (x.v) { const cu = R.v.c.length; R.v = x.v; if (x.v.c.length !== cu) veDs(); else x.v.c.forEach((c, i) => datNghia(i, c[3])); } else for (const [i, n] of x.sua || []) if (R.v.c[i]) { R.v.c[i][3] = n; datNghia(i, n); } tienDo(); }
  }
  const datNghia = (i, n) => { const e = R.ds && R.ds.children[i]; if (e) e.querySelector('.vn').textContent = n; if (i === R.i) R.nghia.textContent = n; };

  /* ---------- khung học ---------- */
  function veKhung() {
    const tr = R.trai, c = el('div', 'vdnay'), h = el('div', 'hang vddk'); tr.querySelectorAll('.vdnay,.vddk').forEach(x => x.remove()); R.cau = el('p', 'vdcau'); R.nghia = el('p', 'vdnghia'); c.append(R.cau, R.nghia); const anNghia = nut('', false, () => { R.an = R.an ? 0 : 1; ghi('vban', R.an); datAn(); }, 'nut'), datAn = () => { P.classList.toggle('annghia', !!R.an); anNghia.textContent = R.an ? 'Hiện nghĩa' : 'Ẩn nghĩa'; anNghia.setAttribute('aria-pressed', !!R.an); }; datAn();
    const lap = nut('Lặp câu', false, () => { R.lap = !R.lap; lap.setAttribute('aria-pressed', R.lap); }, 'nut'), cham = nut('Chậm', false, () => { R.cham = !R.cham; cham.setAttribute('aria-pressed', R.cham); if (R.p.setPlaybackRate) R.p.setPlaybackRate(R.cham ? .75 : 1); }, 'nut'); h.append(nut('Câu trước', false, () => sang(-1), 'nut'), nut('Nghe lại', false, () => sang(0), 'nut chinh'), nut('Câu sau', false, () => sang(1), 'nut'), lap, cham, anNghia); tr.append(c, h);
    const F = R.phai; F.textContent = ''; const t = el('div', 'chia vdtab'); for (const [k, x] of [['pd', 'Phụ đề'], ['bt', 'Bài tập'], ['tu', 'Từ đã lưu']]) { const b = nut(x, R.ph === k, () => { R.ph = k; vePhan(); }); b.dataset.k = k; t.append(b); } R.than = el('div', 'vdthan'); R.the = el('div', 'vdthe'); R.the.hidden = true; R.the.setAttribute('aria-live', 'polite'); F.append(t, R.than); P.append(R.the); vePhan();
    P.onclick = e => { const x = e.target.closest('.vt[data-w]'); if (x) return bamTu(x); }; P.onkeydown = e => { if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('.vt[data-w]')) { e.preventDefault(); bamTu(e.target); } };
  }
  function vePhan() { dongThe(); P.classList.toggle('lambt', R.ph === 'bt'); R.phai.querySelectorAll('.vdtab button').forEach(b => b.setAttribute('aria-pressed', b.dataset.k === R.ph)); R.ds = null; R.than.textContent = ''; if (R.ph === 'pd') veDs(); else if (R.ph === 'bt') moBT(); else veTuVideo(); }
  function veDs() {
    if (R.ph !== 'pd') return; const o = el('ol', 'vdpd'); R.v.c.forEach((c, i) => { const x = el('li'), b = nut(mmss(c[0]), false, () => { tua(c[0]); }, 'vdgio'), p = el('p', 'goc'); b.setAttribute('aria-label', 'Nghe từ ' + mmss(c[0])); veCau(p, c[2], R.l, i); const s = nut('Dịch sai?', false, () => dichLai(i, s), 'chu vdsai'), d = el('div'); d.append(p, el('p', 'vn', c[3]), s); x.append(b, d); o.append(x); }); R.than.textContent = ''; R.than.append(o); R.ds = o; const i = R.i; R.i = -1; if (i >= 0) datCau(i);
  }
  async function dichLai(i, b) { b.disabled = true; b.textContent = 'Đang dịch lại…'; const x = await hoi('vd:sai', { id: R.id, l: R.l, i }, 60000); if (!R.v) return; b.textContent = x.ok ? (x.cu ? 'Câu này đã dịch lại rồi' : 'Đã dịch lại') : x.loi; if (x.ok) { R.v.c[i][3] = x.vi; datNghia(i, x.vi); } }
  const luc = () => { try { return R.p.getCurrentTime() || 0; } catch (_) { return 0; } }, dangPhat = () => { try { return R.p.getPlayerState() === 1; } catch (_) { return false; } };
  const tua = (t, dung) => { R.dung = dung || 0; try { R.p.seekTo(Math.max(0, t - .1), true); R.p.playVideo(); } catch (_) { /* chưa sẵn sàng */ } }, dungLai = () => { try { R.p.pauseVideo(); } catch (_) { /* chưa sẵn sàng */ } };
  const sang = n => { const C = R.v.c; let i = R.i < 0 ? 0 : R.i + n; i = Math.max(0, Math.min(C.length - 1, i)); datCau(i); tua(C[i][0]); };
  function theo() {
    if (!R.v || !R.p) return; const t = luc(), C = R.v.c; if (R.dung && t >= R.dung) { R.dung = 0; dungLai(); return; } if (!dangPhat()) return; if (R.lap && R.i >= 0 && !R.dung && t >= C[R.i][1]) return tua(C[R.i][0]);
    let a = 0, b = C.length - 1, i = -1; while (a <= b) { const m = (a + b) >> 1; if (C[m][0] <= t + .1) { i = m; a = m + 1; } else b = m - 1; } if (i >= 0 && i !== R.i) datCau(i);
  }
  function datCau(i) { R.i = i; const c = R.v.c[i]; veCau(R.cau, c[2], R.l, i); R.nghia.textContent = c[3]; if (R.ds) { const cu = R.ds.querySelector('.nay'), x = R.ds.children[i]; if (cu) cu.classList.remove('nay'); if (x) { x.classList.add('nay'); const h = R.than, a = x.offsetTop - h.offsetTop; if (h.scrollHeight > h.clientHeight + 4) h.scrollTop = a - h.clientHeight / 3; } } }

  /* ---------- bấm từ: vào sổ từ ngay, có nút bỏ ra ---------- */
  function dongThe() { if (R.the) { R.the.hidden = true; R.the.textContent = ''; } P.querySelectorAll('.vt.dangtra').forEach(x => x.classList.remove('dangtra')); }
  async function bamTu(e) {
    const w = e.dataset.w, i = +e.dataset.i, l = R.l, m = lan, c = i >= 0 && R.v ? R.v.c[i] : null, B = R.the; if (e.classList.contains('dangtra')) return dongThe(); dungLai(); dongThe(); e.classList.add('dangtra'); B.hidden = false; B.append(el('p', 'nho', 'Đang tra…')); let x = tra(w, l), tuAI = 0;
    if (!x) { const y = await hoi('vd:tu', { l, w, f: c ? c[2] : '' }, 40000); if (m !== lan || !e.classList.contains('dangtra')) return; if (y.ok) { x = { g: y.g || w, r: y.r, n: y.n }; tuAI = 1; } else { B.textContent = ''; B.append(el('b', '', w), el('p', '', y.loi || 'Chưa tra được từ này.'), nut('Đóng', false, dongThe, 'nut')); return; } }
    const g = goc(w, x, l), them = () => { ev(l, { k: 'them', w: g, r: x.r, n: x.n, f: c ? c[2] : w, v: c ? c[3] : '', vd: R.id, s: c ? c[0] : 0 }); danhDau(g, w, 1); }, co = Object.hasOwn(so(l).w, g); if (!co) them(); veThe(!co);
    function veThe(moi) {
      B.textContent = ''; const d = el('div', 'vdtu'), b = el('b', '', g); b.lang = l; d.append(b); if (x.r) d.append(el('span', 'doc', l === 'en' ? '/' + x.r + '/' : x.r)); const hv = l === 'en' ? '' : TR.hanViet(g); if (hv) d.append(el('span', 'hv', hv)); d.append(TR.nutNghe(g, l)); const trong = Object.hasOwn(so(l).w, g); B.append(d, el('p', '', x.n + (tuAI ? ' (AI tra, có thể sai)' : '')), el('p', 'nho', trong ? (moi ? 'Đã vào sổ từ. Ôn lần đầu sau 10 phút.' : 'Từ này có trong sổ rồi.') : Object.keys(so(l).w).length >= V.TOI_DA ? 'Sổ từ video đã đầy ' + V.TOI_DA + ' từ. Bỏ bớt từ đã thuộc nhé.' : 'Đã bỏ khỏi sổ từ.'));
      const h = el('div', 'hang'); h.append(nut('Xem tiếp', false, () => { dongThe(); try { R.p.playVideo(); } catch (_) { /* bỏ qua */ } }, 'nut chinh'), trong ? nut('Bỏ khỏi sổ', false, () => { ev(l, { k: 'xoa', w: g }); danhDau(g, w, 0); veThe(); }, 'nut') : nut('Lưu lại', false, () => { them(); veThe(1); }, 'nut')); B.append(h);
    }
  }
  function danhDau(g, w, co) { R.so = so(R.l).w; P.querySelectorAll('.vt[data-w]').forEach(e => { if (e.dataset.w === w || goc(e.dataset.w, tra(e.dataset.w, R.l), R.l) === g) e.classList.toggle('luu', !!co); }); }
  const tuCuaVideo = () => { const s = so(R.l); return Object.keys(s.w).filter(w => s.w[w][7] === R.id); };
  function veTuVideo() { const L = tuCuaVideo(), o = R.than; if (!L.length) { o.append(el('p', '', 'Chưa có từ nào. Bấm vào từ trong phụ đề, từ đó sẽ vào sổ và tự có lịch ôn.')); return; } o.append(el('p', 'nho', L.length + ' từ lấy từ video này.')); bangTu(o, L, R.l, vePhan, w => { const x = so(R.l).w[w]; tua(x[8], x[8] + 6); }); const n = V.denHan(so(R.l), phut()).length; if (n) o.append(nut('Ôn ' + n + ' từ tới hạn', false, () => on(R.l), 'nut chinh')); }
  const han = x => { const d = x[1] - phut(); return d <= 0 ? 'Ôn được rồi' : d < 60 ? 'Ôn sau ' + d + ' phút' : d < 1440 ? 'Ôn sau ' + Math.round(d / 60) + ' giờ' : 'Ôn sau ' + Math.round(d / 1440) + ' ngày'; };
  function bangTu(o, L, l, lai, nghe) { const s = so(l), U = el('ul', 'vdbang'); for (const w of L) { const x = s.w[w], li = el('li'), a = el('div'), b = el('b', '', w); b.lang = l; const t = el('div'); t.append(b); if (x[3]) t.append(el('span', 'doc', l === 'en' ? '/' + x[3] + '/' : x[3])); t.append(TR.nutNghe(w, l)); a.append(t, el('p', '', x[4])); if (x[5]) { const c = el('p', 'nho', x[5]); c.lang = l; a.append(c); } a.append(el('small', '', han(x) + ', mức ' + x[0] + '/7')); const h = el('div', 'vdnut'); if (nghe) h.append(nut('Nghe câu', false, () => nghe(w), 'chu')); else if (x[7]) h.append(nut('Mở video', false, () => mo(x[7], l, x[8]), 'chu')); h.append(nut('Bỏ', false, () => { ev(l, { k: 'xoa', w }); if (R.l) R.so = so(l).w; lai(); }, 'chu')); li.append(a, h); U.append(li); } o.append(U); }
  /* Sổ tay trong Tự học, mục Từ video */
  function veSo(o, l) { const d = el('div'); o.append(d); const ve = () => { d.textContent = ''; const s = so(l), L2 = Object.keys(s.w).sort((a, b) => s.w[a][1] - s.w[b][1]), n = V.denHan(s, phut()).length; if (!L2.length) { d.append(el('p', '', 'Chưa có từ nào. Ở trang chủ, mở một video rồi bấm vào từ muốn nhớ.')); return; } if (n) d.append(nut('Ôn ' + n + ' từ tới hạn', false, () => on(l), 'nut chinh')); bangTu(d, L2, l, ve); }; ve(); }

  /* ---------- câu hỏi: dùng chung cho bài tập của video và buổi ôn ---------- */
  const loc = (A, dung, n = 3) => { const o = []; for (const x of xao(A)) { if (o.length === n) break; if (x && x !== dung && !o.includes(x)) o.push(x); } return o; };
  const nghiaKhac = (n, l, them) => loc([...them, ...xao(Object.keys(TD[l] ? TD[l][1] : {})).slice(0, 30).map(k => TD[l][1][k][0][1])].filter(x => x && !(window.TV && window.TV.ganTrung(x, n))), n);
  /* Bài tập từ video: nghe chọn câu, điền từ, chọn nghĩa câu, chọn nghĩa từ. Ưu tiên câu có từ người học đã lưu */
  function soanBT() {
    const C = R.v.c.map((c, i) => ({ i, c })).filter(x => x.c[3] && x.c[3] !== '…' && x.c[2].length >= (R.l === 'en' ? 12 : 5)), S9 = so(R.l).w, Q = []; if (C.length < 4) return []; const tu = []; for (const x of C) for (const w of new Set(tach(x.c[2], R.l))) { if (!CHU[R.l].test(w) || w.length < (R.l === 'en' ? 4 : 2)) continue; const y = tra(w, R.l); if (y) tu.push({ w, y, x, luu: Object.hasOwn(S9, goc(w, y, R.l)) }); }
    const T9 = [...xao(tu.filter(t => t.luu)), ...xao(tu.filter(t => !t.luu))], daT = new Set(), daC = new Set(), layT = () => T9.find(t => !daT.has(t.y.g) && !daC.has(t.x.i)) || T9.find(t => !daT.has(t.y.g)), layC = () => { const x = xao(C).find(x => !daC.has(x.i)) || xao(C)[0]; daC.add(x.i); return x; };
    for (const k of ['dien', 'cau', 'nghe', 'tu', 'dien', 'cau', 'dien', 'nghe', 'tu', 'cau']) {
      if (k === 'dien' || k === 'tu') { const t = layT(); if (!t) continue; daT.add(t.y.g); if (k === 'dien') { daC.add(t.x.i); const s = loc(tu.map(z => z.w), t.w); if (s.length < 3) continue; Q.push({ k, x: t.x, t, h: 'Nghe rồi chọn từ còn thiếu', de: t.x.c[2].replace(t.w, R.l === 'en' ? '____' : '（　）'), ds: xao([t.w, ...s]), d: t.w, nghe: 1 }); } else { const s = nghiaKhac(t.y.n, R.l, tu.map(z => z.y.n)); if (s.length < 3) continue; Q.push({ k, x: t.x, t, h: 'Từ này nghĩa là gì?', de: t.w, ds: xao([t.y.n, ...s]), d: t.y.n, vi: 1 }); } continue; }
      const x = layC(); if (k === 'cau') Q.push({ k, x, h: 'Câu này nghĩa là gì?', de: x.c[2], ds: xao([x.c[3], ...loc(C.map(z => z.c[3]), x.c[3])]), d: x.c[3], vi: 1 }); else Q.push({ k, x, h: 'Nghe rồi chọn câu đúng', de: '', ds: xao([x.c[2], ...loc(C.map(z => z.c[2]), x.c[2], 2)]), d: x.c[2], nghe: 1 });
    } return Q;
  }
  function moBT() {
    const o = R.than, Q = soanBT(); if (Q.length < 4) { o.append(el('p', '', R.v.xong ? 'Video này ít lời quá, chưa đủ câu để ra bài tập.' : 'Đợi dịch thêm vài câu nữa rồi mở lại phần này nhé.')); return; } dungLai();
    chayCau(o, Q, R.l, { nghe: q => tua(q.x.c[0], q.x.c[1] + .3), sau: (q, ok) => { if (!ok && q.t) { const y = q.t.y, g = goc(q.t.w, y, R.l); if (!Object.hasOwn(so(R.l).w, g)) { ev(R.l, { k: 'them', w: g, r: y.r, n: y.n, f: q.x.c[2], v: q.x.c[3], vd: R.id, s: q.x.c[0] }); danhDau(g, q.t.w, 1); return 'Từ này đã vào sổ để ôn lại.'; } } return ''; }, giai: q => [q.x.c[2], q.x.c[3]], het: (d, n) => { const nx = N.tang({ dung: d }); N.luu(); N.diemDanh(true); o.textContent = ''; const k = el('div', 'thuong'); k.append(el('div', 'big2', d + ' / ' + n), el('p', '', d === n ? 'Bạn nắm trọn video này rồi.' : 'Từ trả lời sai đã vào sổ, máy sẽ nhắc bạn ôn.')); for (const x of nx) k.append(el('p', '', 'Nhiệm vụ xong: ' + x)); const h = el('div', 'hang giua'); h.append(nut('Làm bài khác', false, vePhan, 'nut chinh'), nut('Về phụ đề', false, () => { R.ph = 'pd'; vePhan(); }, 'nut')); o.append(k, h); } });
  }
  /* Chạy một loạt câu hỏi trắc nghiệm trong khung o */
  function chayCau(o, Q, l, c) {
    let i = 0, d = 0; const m = lan, cau = () => {
      if (m !== lan) return; if (i >= Q.length) return c.het(d, Q.length); const q = Q[i]; o.textContent = ''; const M = el('div', 'meta'); M.append(el('span', '', 'Câu ' + (i + 1) + ' / ' + Q.length)); const b = el('div', 'pbar'), z = el('i'); z.style.width = i / Q.length * 100 + '%'; b.append(z); o.append(M, b, el('h2', 'vdhoi', q.h)); if (q.de) { const p = el('p', 'vdde', q.de); p.lang = l; o.append(p); } if (q.nghe) { o.append(nut('Nghe lại', false, () => c.nghe(q), 'nut')); c.nghe(q); }
      const A = el('div', 'opts'), nutA = q.ds.map(t => { const x = nut(t, false, () => chon(x, t), 'opt'); if (!q.vi) x.lang = l; A.append(x); return x; }); o.append(A);
      function chon(x, t) { const ok = t === q.d; if (ok) d++; nutA.forEach((y, j) => { y.disabled = true; if (q.ds[j] === q.d) y.classList.add('ok'); }); if (!ok) x.classList.add('no'); const g = c.sau(q, ok), r = el('div', 'vdkq'), G = c.giai(q); r.setAttribute('role', 'status'); r.append(el('b', ok ? 'dung' : 'sai', ok ? 'Đúng rồi' : 'Chưa đúng')); const p = el('p', '', G[0]); p.lang = l; r.append(p, el('p', 'nho', G[1])); if (g) r.append(el('p', 'nho', g)); const n = nut('Tiếp', false, () => { i++; cau(); }, 'nut chinh'); r.append(n); o.append(r); n.focus({ preventScroll: true }); r.scrollIntoView({ block: 'nearest' }); }
    }; cau();
  }

  /* ---------- buổi ôn từ video ---------- */
  async function on(l) {
    dong(); const m = lan; R = { l, so: so(l).w }; show('vd'); P.textContent = ''; const xong9 = () => N.di(document.body.dataset.vetu || 'home'), o = el('div', 'vdonq'); P.append(dau('Ôn từ video'), o); scrollTo(0, 0); o.append(el('p', 'nho', 'Đang mở…')); await san(l).catch(() => 0); if (m !== lan) return; const s = so(l), L = V.denHan(s, phut()).slice(0, 30); if (!L.length) { o.textContent = ''; const x = Object.values(s.w).sort((a, b) => a[1] - b[1])[0]; o.append(el('p', '', x ? 'Chưa có từ nào tới hạn. ' + han(x) + '.' : 'Sổ từ video đang trống.')); return; }
    const N9 = Object.values(s.w).map(x => x[4]), W9 = Object.keys(s.w), Q = L.map((w, j) => { const x = s.w[w], coCau = l === 'en' ? new RegExp('\\b' + w.replace(/[^\w' -]/g, '') + '\\b', 'i').test(x[5]) : x[5].includes(w), kh = loc([...W9, ...xao(Object.keys(TD[l] ? TD[l][1] : {})).slice(0, 20)], w); if (j % 2 && coCau && kh.length === 3) return { w, x, h: 'Chọn từ còn thiếu', de: (l === 'en' ? x[5].replace(new RegExp('\\b' + w.replace(/[^\w' -]/g, '') + '\\b', 'i'), '____') : x[5].replace(w, '（　）')) + (x[6] ? '\n' + x[6] : ''), ds: xao([w, ...kh]), d: w }; return { w, x, h: 'Từ này nghĩa là gì?', de: w, ds: xao([x[4], ...nghiaKhac(x[4], l, N9)]), d: x[4], vi: 1, noi: 1 }; });
    for (const q of Q) if (q.noi) q.nghe = 1; chayCau(o, Q, l, { nghe: q => docTu({ s: q.w, w: q.w, lang: l, on: 1 }), sau: (q, ok) => { ev(l, { k: 'on', w: q.w, d: ok ? 1 : 0 }); const x = so(l).w[q.w]; return x ? han(x) + '.' : ''; }, giai: q => [q.w + (q.x[3] ? '  ' + (l === 'en' ? '/' + q.x[3] + '/' : q.x[3]) : '') + (q.x[5] ? '\n' + q.x[5] : ''), q.x[4]], het: (d, n) => { const k0 = N.hs.cap[l], nx = [...N.tang({ dung: d }), ...(window.__th && k0 && T.SOBAI[k0] ? window.__th.thuongNV(k0) : [])]; N.luu(); N.diemDanh(true); o.textContent = ''; const k = el('div', 'thuong'); k.append(el('div', 'big2', d + ' / ' + n), el('p', '', 'Từ đúng sẽ quay lại thưa dần, từ sai quay lại sớm.')); for (const x of nx) k.append(el('p', '', 'Nhiệm vụ xong: ' + x)); const h = el('div', 'hang giua'); const tn = window.__th && k0 && window.__th.tiepNV(k0); if (tn) h.append(nut('Tiếp: ' + tn.chu[0], false, () => window.__th.diNV(k0), 'nut chinh')); h.append(nut('Về trang chủ', false, xong9, tn ? 'nut' : 'nut chinh')); o.append(k, h); } });
  }

  /* rời trang video thì tắt hẳn trình phát */
  new MutationObserver(() => { if (document.body.dataset.man !== 'vd' && (R.p || R.h)) dong(); if (document.body.dataset.man === 'home') veNha(1); }).observe(document.body, { attributes: true, attributeFilter: ['data-man'] });
  S.on('connect', () => setTimeout(() => { keo(); veNha(1); }, 1500)); setInterval(() => { for (const l of ['ja', 'zh', 'en']) gui(l); }, 20000); N.doiNgon.push(() => veNha(1)); let tkCu = N.tk; setInterval(() => { if (N.tk !== tkCu) { tkCu = N.tk; ds = {}; keo(); veNha(1); if (tkCu && R.id && !R.v && document.body.dataset.man === 'vd') mo(R.id, R.l); } }, 1000); veNha(1);
  return { mo, on, viec, veSo, veNha, layMa, tach, tra, san, soanBT, get R() { return R; } };
})();
