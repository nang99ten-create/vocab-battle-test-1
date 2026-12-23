/* ĐÁNH TRÙM: chạy ngay trên máy, không qua máy chủ nên trả lời xong là tính sát thương liền.
 * - Chọn ngôn ngữ (hoặc trộn các tiếng đang học), chọn kiểu câu. Câu hỏi lấy từ SỔ LỖI của mọi cấp trong tiếng đó: mỗi lỗi hỏi 2 kiểu khác nhau (từ 11 lỗi trở lên thì 1 kiểu), tối đa 20 câu.
 * - Trùm 1000 máu, chia đều cho số câu: đúng hết là hạ. Bạn 1000 máu, sai mất máu, câu sai quay lại hỏi tiếp. Đúng liền 3 câu thì hồi một ít máu.
 * - Trả lời đúng hết các câu của một lỗi thì lỗi đó ra khỏi sổ. Sổ lỗi trống thì luyện 8 từ còn yếu. */
window.DanhTrum = (function () {
  'use strict';
  const N = window.__nha, { el, nut, doc, ghi, NG } = N, K = window.KyNang, TH = window.__th, T = window.TuHoc, BT = window.BaiTap, P = K.P, xao = TH.xao, TRUM = 'Volhaad', MAU = 1000, TOI = 20;
  const KIEU = { tron: 'Trộn', chon: 'Trắc nghiệm', nghe: 'Nghe', go: 'Gõ và ghép câu' }; let R = null;

  /* ---------- sổ lỗi ---------- */
  const capCua = l => Object.keys(T.THANG).filter(k => k.startsWith(l)), loiCua = l => capCua(l).flatMap(k => Object.entries(TH.lay(k).loi).map(([m, x]) => ({ k, m, n: x[0], t: x[1] })));
  function yeu(l) { const k = N.hs.cap[l]; if (!T.SOBAI[k]) return []; const s = TH.lay(k), sai = m => Object.values((s.m[m] || [])[3] || {}).reduce((a, v) => a + [...(v[0] || '')].filter(c => c === '0').length, 0); return Object.keys(s.m).filter(m => m[0] !== 'c').map(m => ({ k, m, n: sai(m), t: -s.m[m][0], y: 1 })).sort((a, b) => b.n - a.n || b.t - a.t).slice(0, 16); }
  /* các kiểu câu hỏi hợp với 1 mục, theo lựa chọn của người chơi. Phải gọi TH.dung(k) trước */
  function kieuCua(m, chon) {
    const H = TH.H, w = H.W.get(m), g = H.G.get(m), c = H.C.get(m), en = H.lang === 'en', o = []; let A;
    if (w) { const kh = TH.khuyet(w), y = w.vd && BT.ngan(w.vd.f) ? { m, k: 'y', f: w.vd.f, n: w.vd.m } : null; A = { chon: [{ m, k: 'n' }, { m, k: 'c' }, ...(kh ? [{ m, k: 'k' }] : [])], nghe: [{ m, k: 'l' }], go: [en ? { m, k: 'g' } : w.r && w.r !== w.w ? { m, k: 'd' } : null, kh ? { m, k: 'h' } : null, y].filter(Boolean) }; if (chon === 'nghe') A.nghe.push(...(y ? [{ ...y, nghe: 1 }] : [{ m, k: 'n' }])); }
    else if (g) { const y = g.c.filter(x => BT.ngan(x.f)).map(x => ({ m, k: 'y', f: x.f, n: x.m, mau: g.ten })); A = { chon: [{ m, k: 'm' }, { m, k: 'm' }], nghe: [{ m, k: 'm' }], go: xao(y).slice(0, 2) }; }
    else if (c) { const y = BT.ngan(c.f) ? [{ m, k: 'y', f: c.f, n: c.n }] : []; A = { chon: [{ m, k: 'n' }, { m, k: 'c' }], nghe: [{ m, k: 'n' }], go: y }; } else return [];
    if (chon !== 'tron') return [...xao(A[chon]), ...(A[chon].length < 2 ? xao(A.chon) : [])];
    const a = xao(A.chon), n = xao(A.nghe), G = xao(A.go); return [...[a[0], G[0] || n[0]].filter(Boolean), ...n, ...G.slice(1), ...a.slice(1)];     // trộn: 1 câu nhận biết, 1 câu tự nhớ ra
  }
  /* ds: [{k, m}] -> danh sách câu, mỗi câu kèm kho của nó. Hai câu của cùng một lỗi đứng xa nhau */
  function soan(ds, chon) {
    const moi = ds.length > 10 ? 1 : 2, L = [[], []]; for (const x of ds) { if (!TH.dung(x.k)) continue; const Q = kieuCua(x.m, chon), da = []; for (const q of Q) { if (da.length >= moi) break; const ma = q.k + (q.f || ''); if (da.includes(ma) && q.k !== 'm') continue; da.push(ma); L[da.length - 1].push({ ...q, kho: x.k, loi: x.y ? 0 : 1 }); } }
    return [...xao(L[0]), ...xao(L[1])].slice(0, TOI);
  }

  /* ---------- màn chọn, nằm trong trang Thi đấu ---------- */
  let ngon = '', kieu = doc('vbtrumk', 'tron');
  function veChon() {
    const O = document.querySelector('#trum'); if (!O) return; O.textContent = ''; const L = N.ngonHoc(), dem = Object.fromEntries(L.map(l => [l, loiCua(l).length])), tong = L.reduce((a, l) => a + dem[l], 0), i = el('img'), a = el('div'), xong = N.hs.trum === N.homNay(); if (!ngon || (ngon !== '*' && !L.includes(ngon))) ngon = L.slice().sort((x, y) => dem[y] - dem[x])[0] || '';
    i.src = '/sprites/nha/mat/21.webp'; i.alt = ''; i.width = i.height = 72; i.loading = 'lazy'; a.append(el('h2', '', 'Đánh trùm ' + TRUM)); O.append(i, a); if (!L.length) { a.append(el('p', '', 'Chọn tiếng bạn muốn học trước đã.')); O.append(nut('Chọn ngôn ngữ', false, () => N.chonNgon(), 'nut')); return; }
    a.append(el('p', '', tong ? 'Trùm giữ các câu bạn từng làm sai. Trả lời đúng để trừ máu trùm và xóa câu đó khỏi sổ lỗi.' : 'Sổ lỗi đang trống. Vẫn đánh được, trùm sẽ hỏi những từ bạn còn yếu.'), el('p', 'nho', xong ? 'Hôm nay bạn đã hạ trùm rồi, đánh lại để luyện.' : 'Hạ trùm lần đầu trong ngày được 100 điểm.'));
    const o = el('div', 'trchon'), g = el('div', 'chia'); for (const l of L) { const b = nut('T' + NG[l].slice(1), ngon === l, () => { ngon = l; veChon(); }); b.append(el('small', '', dem[l] ? dem[l] + ' lỗi' : 'không có lỗi')); g.append(b); } if (L.length > 1) { const b = nut('Trộn', ngon === '*', () => { ngon = '*'; veChon(); }); b.append(el('small', '', tong + ' lỗi')); g.append(b); }
    const h = el('div', 'chia'); for (const k in KIEU) h.append(nut(KIEU[k], kieu === k, () => { kieu = k; ghi('vbtrumk', k); veChon(); })); o.append(el('b', '', 'Ngôn ngữ'), g, el('b', '', 'Kiểu câu hỏi'), h); const loi = el('p', 'loi', ''), b = nut(xong ? 'Đánh lại' : 'Đánh trùm', false, async () => { b.disabled = true; b.textContent = 'Trùm đang tới…'; const e = await vao(ngon, kieu); if (e) { b.disabled = false; b.textContent = 'Đánh trùm'; loi.textContent = e; } }, 'nut chinh to'); o.append(b, loi); O.append(o);
  }

  /* ---------- vào trận ---------- */
  async function vao(l, chon) {
    const L = l === '*' ? N.ngonHoc() : [l]; let ds = L.flatMap(loiCua).sort((a, b) => b.n - a.n || b.t - a.t).slice(0, TOI), thieu = 0; if (!ds.length) ds = xao(L.flatMap(yeu)).slice(0, 8);
    if (!ds.length) return 'Chưa có từ nào để hỏi. Học một bài trong Tự học trước nhé.'; const giu = TH.set;
    try { for (const k of new Set(ds.map(x => x.k))) { await TH.moKho(k); TH.san(k); /* bảng tra nghĩa tải ngầm, không bắt chờ */ } } catch (_) { return 'Chưa tải được câu hỏi. Kiểm tra mạng rồi thử lại nhé.'; }
    const Q = soan(ds, chon); if (!Q.length) { if (giu) TH.dung(giu); return 'Các câu trong sổ lỗi không còn trong bài học nữa. Học bài mới rồi quay lại nhé.'; } void thieu;
    const n = Q.length, sat = Math.ceil(MAU / n), hoi9 = { }; for (const q of Q) { const x = q.kho + q.m; hoi9[x] = (hoi9[x] || 0) + 1; }
    R = { l, chon, Q, n, i: 0, trum: MAU, ta: MAU, sat, dau: Math.ceil(MAU / Math.max(3, Math.min(8, Math.round(n * .45)))), con: hoi9, chuoi: 0, dai: 0, d: 0, sai: new Map(), hetLoi: 0, t0: Date.now(), giu }; N.hs.nboss = (N.hs.nboss || 0) + 1; N.luu(); show('th'); cau(); return '';
  }
  const anh = ten => { const c = CHS.findIndex(x => x.n === ten), g = document.querySelector('#picks .pk[data-i="' + c + '"] img'); return (g && g.getAttribute('src')) || '/sprites/nha/mat/21.webp'; };
  const mau = (a, ten, c) => { const o = el('div', 'trmau ' + c), t = el('div', 'tien'), i = el('i'); i.style.width = a / MAU * 100 + '%'; t.append(i); o.append(el('span', '', ten), el('b', '', a), t); return o; };
  let SAN = null;                                       // sân đấu giữ nguyên giữa các câu, chỉ đổi phần câu hỏi: không nháy hình
  function dungSan() { const s = el('div', 'trsan'), a = el('div', 'trnv ta'), b = el('div', 'trnv trum'), x = el('img'), y = el('img'); x.src = document.querySelector('#nvimg') && document.querySelector('#nvimg').getAttribute('src') || anh('Levi Hydrosmind'); y.src = anh(TRUM); x.alt = 'Nhân vật của bạn'; y.alt = 'Trùm ' + TRUM; a.append(mau(R.ta, 'Bạn', 'xanh'), x); b.append(mau(R.trum, TRUM, 'do'), y); s.append(a, b); SAN = s; }
  function capMau() { for (const [c, v] of [['ta', R.ta], ['trum', R.trum]]) { const o = SAN.querySelector('.' + c + ' .trmau'); o.querySelector('b').textContent = v; o.querySelector('i').style.width = v / MAU * 100 + '%'; } }
  function trung(ai, so, hoi) {                         // số bay lên và giật nhẹ, chạy song song nên không phải chờ
    const o = SAN.querySelector('.' + ai), s = el('span', 'trso' + (hoi ? ' hoi' : ''), (hoi ? '+' : '-') + so); o.append(s); setTimeout(() => s.remove(), 900); if (matchMedia('(prefers-reduced-motion:reduce)').matches) return; const d = ai === 'trum' ? 1 : -1; if (hoi) return;
    o.querySelector('img').animate([{ translate: '0 0', filter: 'brightness(2.4)' }, { translate: 14 * d + 'px 0' }, { translate: -6 * d + 'px 0' }, { translate: '0 0', filter: 'none' }], { duration: 320 }); SAN.querySelector('.' + (ai === 'trum' ? 'ta' : 'trum') + ' img').animate([{ translate: '0 0' }, { translate: 26 * d + 'px 0' }, { translate: '0 0' }], { duration: 260 });
  }
  function cau() {
    if (!R) return; if (R.trum <= 0 || R.i >= R.Q.length) return het(true); if (R.ta <= 0) return het(false); const q = R.Q[R.i]; TH.dung(q.kho); const x = K.man('Đánh trùm'); document.body.classList.add('dangthi'); if (!SAN) dungSan(); P.append(SAN); const O = el('div', 'thq trcau'), D = el('p', 'trtt', 'Đúng ' + R.d + '/' + R.n + (R.chuoi > 1 ? ', liền ' + R.chuoi + ' câu' : '') + (R.l === '*' ? ', ' + N.cap(q.kho).ten : '') + (q.lai ? '. Hỏi lại câu sai' : '')); P.append(D, O); let xong = 0; const e = el('p', 'loi', ''); e.id = 'knbao';
    const kq = (ok, t) => {
      if (xong || !R) return; xong = 1; const s = q.kho + q.m; TH.sk({ k: 'tl', m: q.m, s: q.k, src: 'bt', d: ok ? 1 : 0, ch: ok ? '' : t || '', l: ['h', 'g', 'd'].includes(q.k) ? 'go' : 'chon' }, q.kho); bo.remove(); (ok ? SFX.ok : SFX.bad)();
      if (ok) { if (!q.lai) R.d++; R.chuoi++; R.dai = Math.max(R.dai, R.chuoi); const c = Math.min(R.trum, R.sat); R.trum -= c; trung('trum', c); if (R.chuoi % 3 === 0 && R.ta < MAU) { const h = Math.min(MAU - R.ta, 60); R.ta += h; trung('ta', h, 1); } if (!--R.con[s] && q.loi) { TH.sk({ k: 'tl', m: q.m, s: q.k, src: 'boss', d: 1, l: 'chon', ...((TH.H.C.get(q.m) || {}).on ? { o: 1 } : {}) }, q.kho); R.hetLoi++; } }
      else { R.chuoi = 0; const c = Math.min(R.ta, R.dau); R.ta -= c; trung('ta', c); R.sai.set(s, q); R.Q.splice(Math.min(R.Q.length, R.i + 4), 0, { ...q, lai: 1 }); }
      capMau(); D.textContent = ok ? 'Trúng đòn! Trùm mất ' + R.sat + ' máu.' : 'Trùm phản đòn, bạn mất ' + R.dau + ' máu.'; D.className = 'trtt ' + (ok ? 'dung' : 'sai'); R.i++; if (R.trum <= 0 || R.ta <= 0) return setTimeout(() => { if (K.lan() === x) cau(); }, 750); if (ok) return setTimeout(() => { if (K.lan() === x) cau(); }, 520);
      const r = el('div', 'thkq sai'), h = el('div', 'hang'); r.append(el('b', '', 'Chưa đúng')); if (t) r.append(el('p', 'nho', 'Bạn trả lời: ' + t)); const noi = BT.dapDung(r, q), n = nut('Tiếp', false, () => cau(), 'nut chinh'); h.append(n, nut('Nghe', false, () => K.noi(noi), 'nut')); r.append(h); P.append(r); n.focus({ preventScroll: true }); r.scrollIntoView({ block: 'nearest' });
    }, bo = nut('Không biết', false, () => kq(false, ''), 'chu'); BT.ra(O, q, kq, 1); O.append(e, bo);
  }
  function het(thang) {
    const r = R; R = null; SAN = null; const hs = N.hs, moi = N.homNay(); let diem = 0; if (thang) { hs.hboss = (hs.hboss || 0) + 1; if (hs.trum !== moi) { hs.trum = moi; hs.diem += 100; diem = 100; } } for (const l of r.l === '*' ? N.ngonHoc() : [r.l]) if (T.SOBAI[hs.cap[l]]) { TH.sk({ k: 'lam', w: 'boss' }, hs.cap[l]); if (hs.cap[l] !== TH.set) TH.thuongNV(hs.cap[l]); } const nv = [...K.luuDiem('', 0, r.d, r.n)], con = r.l === '*' ? N.ngonHoc().reduce((a, l) => a + loiCua(l).length, 0) : loiCua(r.l).length; K.man('Đánh trùm'); (thang ? SFX.ok : SFX.bad)();
    K.ketQua(r.d, r.n, [thang ? 'Bạn đã hạ ' + TRUM + ', còn ' + r.ta + ' máu.' : TRUM + ' còn ' + r.trum + ' máu. Xem lại câu sai rồi đánh tiếp nhé.', ...(r.hetLoi ? ['Xóa được ' + r.hetLoi + ' lỗi khỏi sổ' + (con ? ', còn ' + con + ' lỗi.' : '. Sổ lỗi đã sạch.')] : []), ...(r.dai > 2 ? ['Liền mạch dài nhất: ' + r.dai + ' câu.'] : []), ...(diem ? ['Thêm 100 điểm vì hạ trùm lần đầu hôm nay.'] : [])], nv, [[thang && !con ? 'Đánh lại' : 'Đánh tiếp', async () => { const e = await vao(r.l, r.chon); if (e) K.P.append(el('p', 'loi', e)); }], ['Về Thi đấu', thoat], ['Vào Tự học', () => N.di('th')]]);
    $('#tht').textContent = 'Đánh trùm'; if (r.sai.size) { P.append(el('h3', '', 'Câu sai trong trận')); for (const q of r.sai.values()) { TH.dung(q.kho); const o = el('div', 'thkq sai'); BT.dapDung(o, q); P.append(o); } }
  }
  function thoat() { R = null; SAN = null; TH.dangLam(0); N.di('tdau'); }
  $('#thve').addEventListener('click', e => { if ($('#tht').textContent !== 'Đánh trùm' && !R) return; e.stopImmediatePropagation(); K.im(); thoat(); }, true);
  const cu = N.DI.tdau; N.DI.tdau = () => { cu(); veChon(); };
  const toi = () => { N.di('tdau'); const o = $('#trum'); if (o) o.scrollIntoView({ block: 'start' }); };          // các trang khác mời đánh trùm: tới thẳng khung trùm
  return { ve: veChon, toi, vao, soan, loiCua, thoat, get R() { return R; } };
})();
