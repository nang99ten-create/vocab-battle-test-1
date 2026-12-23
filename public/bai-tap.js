/* BÀI TẬP SAU MỖI BÀI và BÀI KIỂM TRA sau mỗi 3 bài (Tự học).
 * - Bài tập: hoàn thành câu dựa vào từ gợi ý, dịch câu tiếng Việt sang tiếng đang học. Không bắt buộc, bỏ qua thì hôm sau vẫn học bài mới, làm lại lúc nào cũng được.
 * - Kiểm tra: 20 câu trên đúng 3 bài vừa học, không báo đúng sai từng câu, đúng từ 70% mới mở bài tiếp.
 * Câu sai vào sổ lỗi, trùm trong Thi đấu sẽ hỏi lại đúng những câu đó. */
window.BaiTap = (function () {
  'use strict';
  const N = window.__nha, { el, nut } = N, TH = window.__th, T = window.TuHoc, K = window.KyNang, TR = window.TraTu, P = K.P, xao = TH.xao;
  const V = () => window.TV, L = () => TH.H.lang, tron = f => V().cauTron(f, L()), DAU = /^[。，！？、；：“”…「」『』（）()\s]+$/;
  const manh = f => (L() === 'en' ? f.split(' ').filter(Boolean) : V().catTu(f).map(x => x[0]).filter(x => !DAU.test(x)));
  const gon = s => s.normalize('NFKC').toLowerCase().replace(/’/g, "'").replace(/[\s。，！？、；：“”…「」『』（）().,!?;:"]/g, ''), ngan = f => { const n = manh(f).length; return n > 2 && n < 12; };
  const ten = i => { const b = TH.H.B[i]; return 'Bài ' + (i + 1) + ': ' + b.ten; }, bt = () => TH.lay().bt || {};

  /* ---------- soạn câu ---------- */
  const cauMau = m => { const c = TH.H.C.get(m); return c && ngan(c.f) ? { m, k: 'y', f: c.f, n: c.n } : null; };
  const nguPhap = m => { const g = TH.H.G.get(m); return xao(g.c).filter(c => ngan(c.f)).map(c => ({ m, k: 'y', f: c.f, n: c.m, mau: g.ten })); };
  function soan(i) {
    const H = TH.H, b = H.B[i], W = b.w.filter(m => H.W.has(m)), h = xao(W.filter(m => TH.khuyet(H.W.get(m)))), Q = h.slice(0, 5).map(m => ({ m, k: 'h' })), con = W.filter(m => !Q.some(q => q.m === m));
    for (const m of xao(con)) { const w = H.W.get(m); if (Q.length < 7) Q.push(w.vd && ngan(w.vd.f) ? { m, k: 'y', f: w.vd.f, n: w.vd.m } : { m, k: L() === 'en' ? 'g' : 'c' }); }
    for (const m of b.g) Q.push(...nguPhap(m).slice(0, b.g.length > 1 ? 1 : 2)); for (const m of b.s.slice(0, 2)) { const c = cauMau(m); if (c && TH.lay().m[m]) Q.push(c); }
    const A = Q.filter(q => q.k !== 'y'), B = Q.filter(q => q.k === 'y'); return [...A, ...B].slice(0, 12);
  }
  /* ---------- các kiểu hỏi. xong(đúng, bạn trả lời gì) ---------- */
  function hoanThanh(O, q, xong) {
    const H = TH.H, w = H.W.get(q.m), l = L(), c = TH.khuyet(w); O.append(el('h2', '', 'Hoàn thành câu')); const p = el('p', 'cauvd'); p.lang = l; if (l === 'en') p.textContent = c; else veCau(p, c); O.append(p, el('p', 'nho', w.vd.m));
    const g = el('p', 'btgoi'); g.append('Từ gợi ý: ', el('b', '', w.n)); if (l === 'en') g.append(', ' + w.w.length + ' chữ cái, bắt đầu bằng "' + w.w[0] + '"'); else if (w.r && w.r !== w.w) { g.append(', đọc là '); g.append(K.chu(w.r)); } O.append(g);
    const f = el('form', 'thgo'), i = el('input'), b = el('button', 'nut chinh', 'Kiểm tra'), loi = el('p', 'loi', ''); i.autocomplete = 'off'; i.autocapitalize = 'off'; i.spellcheck = false; i.lang = l; i.enterKeyHint = 'done'; i.setAttribute('aria-label', 'Từ còn thiếu'); if (l !== 'en') i.placeholder = l === 'ja' ? 'Gõ chữ, Hiragana hoặc romaji' : 'Gõ chữ Hán hoặc pinyin';
    f.onsubmit = e => { e.preventDefault(); const t = i.value.trim(); if (!t) return; const x = { w: w.w, r: w.r, lang: l }, ok = V().dung(x, t) || (l !== 'en' && V().dungDoc(x, t)); i.disabled = b.disabled = true; chon.remove(); xong(!!ok, t); }; i.onkeydown = e => { if (e.key === 'Enter' && (e.isComposing || e.keyCode === 229)) e.stopPropagation(); };
    const chon = nut('Cho tôi chọn từ', false, () => { f.remove(); chon.remove(); const D = TH.hoi(q.m, 'k').o; K.dapAn(O, D.map(x => ({ t: x.w, dung: x.dung })), l, (ok, x) => xong(ok, x.t)); }, 'chu'); f.append(i, b); O.append(f, loi, chon); setTimeout(() => i.focus({ preventScroll: true }), 60);
  }
  function dich(O, q, xong, kin) {
    const l = L(), M = manh(q.f), nhieu = xao([...new Set(xao(TH.H.w0).slice(0, 40).map(m => TH.H.W.get(m).w).filter(x => l !== 'en' ? x.length < 4 : !/ /.test(x)))].filter(x => !M.some(y => gon(y) === gon(x)))).slice(0, 2), W = xao([...M, ...nhieu].map((x, i) => [x, i])), chon = []; let khoa = 0;
    O.append(el('h2', '', 'Dịch câu này'), el('p', 'btviet', q.n)); if (q.mau && !kin) { const g = el('p', 'btgoi', 'Dùng mẫu: '); g.append(K.chu(q.mau)); O.append(g); }
    const tren = el('div', 'xep tren'), duoi = el('div', 'xep'), h = el('div', 'hang giua'), nopBai = nut('Kiểm tra', false, () => { if (khoa) return; khoa = 1; const t = chon.map(i => W[i][0]); h.remove(); xong(gon(t.join('')) === gon(M.join('')), t.join(l === 'en' ? ' ' : '')); }, 'nut chinh');
    const ve = () => { tren.textContent = duoi.textContent = ''; chon.forEach((i, c) => { const b = nut(W[i][0], false, () => { if (!khoa) { chon.splice(c, 1); ve(); } }, 'manh'); b.lang = l; tren.append(b); }); W.forEach((x, i) => { if (chon.includes(i)) return; const b = nut(x[0], false, () => { if (!khoa) { chon.push(i); ve(); } }, 'manh'); b.lang = l; duoi.append(b); }); nopBai.disabled = !chon.length; }; ve();
    const go = nut('Tự gõ cả câu', false, () => { tren.remove(); duoi.remove(); h.remove(); const f = el('form', 'thgo'), i = el('input'), b = el('button', 'nut chinh', 'Kiểm tra'); i.lang = l; i.autocomplete = 'off'; i.autocapitalize = 'off'; i.spellcheck = false; i.setAttribute('aria-label', 'Câu dịch'); f.append(i, b); i.onkeydown = e => { if (e.key === 'Enter' && (e.isComposing || e.keyCode === 229)) e.stopPropagation(); }; f.onsubmit = e => { e.preventDefault(); const t = i.value.trim(); if (!t) return; const x = V().chamCau(l, q.f, t); if (x.bp) { K.bao('Đổi sang bàn phím tiếng ' + (l === 'ja' ? 'Nhật' : 'Trung') + ' rồi gõ lại nhé.'); return; } i.disabled = b.disabled = true; xong(!!x.ok, t); }; O.append(f); i.focus({ preventScroll: true }); }, 'nut');
    h.append(nopBai, ...(kin ? [] : [go])); O.append(tren, duoi, h);
  }
  function chonDap(O, q, xong) { const H = TH.H, m = q.m, l = L(), x = TH.hoi(m, q.k), w = H.W.get(m) || H.C.get(m), g = H.G.get(m), nghia = q.k === 'n' || q.k === 'm'; O.append(el('h2', '', { n: m[0] === 'c' ? 'Câu này nghĩa là gì?' : 'Từ này nghĩa là gì?', c: m[0] === 'c' ? 'Muốn nói câu này thì nói thế nào?' : 'Từ nào có nghĩa này?', k: 'Chọn từ điền vào chỗ trống', m: 'Mẫu này dùng khi nào?' }[q.k])); if (q.k === 'k') { const c = el('p', 'cauvd'); c.lang = l; if (l === 'en') c.textContent = TH.khuyet(w); else veCau(c, TH.khuyet(w)); O.append(c, el('p', 'nho', w.vd.m)); } else { const b = el('div', 'thchu' + (m[0] === 'c' ? ' thicau' : '')); b.append(K.chu(g ? g.ten : q.k === 'n' ? w.w : w.n, '', q.k === 'c' ? 'vi' : l)); O.append(b); } K.dapAn(O, x.o.map(y => ({ t: nghia ? y.n : y.w, dung: y.dung })), nghia ? 'vi' : l, (ok, y) => xong(ok, y.t)); }
  function goChu(O, q, xong) { const w = TH.H.W.get(q.m); O.append(el('h2', '', 'Gõ từ có nghĩa này'), el('p', 'btviet', w.n), el('p', 'btgoi', w.w.length + ' chữ cái, bắt đầu bằng "' + w.w[0] + '"')); const f = el('form', 'thgo'), i = el('input'), b = el('button', 'nut chinh', 'Kiểm tra'); i.autocomplete = 'off'; i.autocapitalize = 'off'; i.spellcheck = false; i.setAttribute('aria-label', 'Câu trả lời'); f.append(i, b); f.onsubmit = e => { e.preventDefault(); const t = i.value.trim(); if (!t) return; i.disabled = b.disabled = true; xong(!!V().dung({ w: w.w, r: w.r, lang: L() }, t), t); }; O.append(f); setTimeout(() => i.focus({ preventScroll: true }), 60); }
  const ra = (O, q, xong, kin) => (q.k === 'h' ? hoanThanh : q.k === 'y' ? dich : q.k === 'g' ? goChu : chonDap)(O, q, xong, kin);
  function dapDung(r, q) { const H = TH.H, w = H.W.get(q.m), g = H.G.get(q.m), c = H.C.get(q.m), f = q.f || (c && c.f) || (q.k === 'h' || q.k === 'k' ? w.vd.f : ''); if (f) { TR.cau(r, f, L(), { tu: w ? w.w : '', hoi: TH.hoiKL }); r.append(el('p', 'nho', q.n || (c && c.n) || w.vd.m)); } if (w) { const d = el('p', ''); const b = el('b', '', w.w); b.lang = L(); d.append(b, (w.r && w.r !== w.w ? ' (' + w.r + ')' : '') + ': ' + w.n); r.append(d); } else if (g) r.append(el('p', '', g.ten + ': ' + (g.c.find(x => x.f === q.f) || g.c[0]).d)); return f ? tron(f) : w ? w.s : ''; }

  /* ---------- bài tập của 1 bài ---------- */
  function mo(i) {
    const Q = soan(i); if (!Q.length) return TH.ve('kn'); let j = 0, d = 0; const n = Q.length;
    const cau = () => {
      K.man('Bài tập', ['Để sau', () => TH.ve('nay')]); if (j >= Q.length) return het(); const q = Q[j]; K.thanh(j, Q.length, ten(i)); const O = el('div', 'thq'); P.append(O); const e = el('p', 'loi', ''); e.id = 'knbao';
      ra(O, q, (ok, t) => {
        if (!q.lai) { if (ok) d++; TH.sk({ k: 'tl', m: q.m, s: q.k, src: 'bt', d: ok ? 1 : 0, ch: ok ? '' : t, l: 'go' }); } if (!ok && !q.lai) Q.push({ ...q, lai: 1 }); (ok ? SFX.ok : SFX.bad)();
        const r = el('div', 'thkq ' + (ok ? 'dung' : 'sai')); r.append(el('b', '', ok ? 'Đúng rồi' : 'Chưa đúng')); if (!ok && t) r.append(el('p', 'nho', 'Bạn trả lời: ' + t)); const s = dapDung(r, q), a = el('div', 'hang'), tt = nut('Tiếp', false, () => { j++; cau(); }, 'nut chinh'); a.append(tt, nut('Nghe', false, () => K.noi(s), 'nut')); r.append(a); P.append(r); tt.focus({ preventScroll: true }); r.scrollIntoView({ block: 'nearest' }); K.noi(s);
      }); O.append(e, nut('Bỏ qua câu này', false, () => { j++; cau(); }, 'chu'));
    };
    const het = () => { TH.sk({ k: 'bt', n: i, d: Math.round(d / n * 100) }); const nv = K.luuDiem('', 0, d, n), th = T.canThi(TH.lay(), TH.H.B); K.ketQua(d, n, ['Xong bài tập bài ' + (i + 1) + '.', ...(d < n ? ['Câu sai đã vào sổ lỗi. Đánh trùm để xóa chúng.'] : [])], nv, [...(th >= 0 ? [['Làm bài kiểm tra', () => thi(th)]] : []), ['Về Hôm nay', () => TH.ve('nay')], ['Làm lại', () => mo(i)]]); }; cau();
  }

  /* ---------- bài kiểm tra bắt buộc ---------- */
  function deThi(n) {
    const H = TH.H, B = H.B.slice(n * T.KHOI, n * T.KHOI + T.KHOI), W = xao(B.flatMap(b => b.w).filter(m => H.W.has(m))), G = xao(B.flatMap(b => b.g)), C = xao(B.flatMap(b => b.s).filter(m => TH.lay().m[m])), Q = []; let v = 0;
    for (const m of G.slice(0, 4)) { Q.push({ m, k: 'm' }); const y = nguPhap(m)[0]; if (y) Q.push(y); } for (const m of C.slice(0, 2)) Q.push(cauMau(m) || { m, k: 'n' });
    for (const m of W.slice(0, Math.max(8, 20 - Q.length))) { const co = TH.khuyet(H.W.get(m)); Q.push({ m, k: ['n', 'c', co ? 'k' : 'n', co ? 'h' : 'c'][v++ % 4] }); } return xao(Q);
  }
  function thi(n) {
    const B = TH.H.B, dau = n * T.KHOI, cuoi = Math.min(B.length, dau + T.KHOI), Q = deThi(n), kq = []; let j = 0;
    K.man('Bài kiểm tra', ['Để sau', () => TH.ve('nay')]); P.append(el('h2', '', 'Kiểm tra bài ' + (dau + 1) + ' đến ' + cuoi), el('p', 'knghi', Q.length + ' câu. Đúng từ ' + T.QUA + '% thì mở bài ' + (cuoi + 1) + '. Làm xong mới biết câu nào sai.')); const u = el('ul', 'btds'); for (let i = dau; i < cuoi; i++) u.append(el('li', '', ten(i))); P.append(u, nut('Bắt đầu kiểm tra', false, () => cau(), 'nut chinh to'));
    const cau = () => { K.man('Bài kiểm tra'); if (j >= Q.length) return het(); const q = Q[j], x = K.lan(); K.thanh(j, Q.length, 'Bài ' + (dau + 1) + ' đến ' + cuoi); const O = el('div', 'thq kin'); P.append(O); ra(O, q, (ok, t) => { kq.push({ q, ok, t }); setTimeout(() => { if (K.lan() === x) { j++; cau(); } }, 250); }, 1); const e = el('p', 'loi', ''); e.id = 'knbao'; O.append(e, nut('Không biết', false, () => { kq.push({ q, ok: false, t: '' }); j++; cau(); }, 'chu')); };
    const het = () => {
      const d = kq.filter(x => x.ok).length, pt = Math.round(d / Q.length * 100), dat = pt >= T.QUA, sai = kq.filter(x => !x.ok); for (const x of kq) TH.sk({ k: 'tl', m: x.q.m, s: x.q.k, src: 'kt', d: x.ok ? 1 : 0, ch: x.t, l: 'chon' }); TH.sk({ k: 'kt', n, d: pt }); TH.chotBai(); const nv = K.luuDiem('', 0, d, Q.length); (dat ? SFX.ok : SFX.bad)();
      K.ketQua(d, Q.length, [dat ? 'Đạt ' + pt + '%. Bài ' + (cuoi + 1) + ' đã mở.' : pt + '%, cần ' + T.QUA + '% để học tiếp. Xem lại câu sai ở dưới rồi làm lại nhé.', ...(sai.length ? [sai.length + ' câu sai đã vào sổ lỗi, đánh trùm để xóa chúng.'] : [])], nv, dat ? [['Học tiếp', () => TH.ve('nay')], ['Đánh trùm', () => N.di('tdau')]] : [['Làm lại', () => thi(n)], ['Ôn lại câu sai', () => TH.batDau([...new Set(sai.map(x => x.q.m))])], ['Về Hôm nay', () => TH.ve('nay')]]); if (P.querySelector('.thuong')) P.querySelectorAll('.thuong p')[0].textContent = 'câu đúng';
      if (sai.length) { P.append(el('h3', '', 'Câu sai')); for (const x of sai) { const r = el('div', 'thkq sai'); if (x.t) r.append(el('p', 'nho', 'Bạn trả lời: ' + x.t)); dapDung(r, x.q); P.append(r); } }
    };
  }
  /* ---------- danh sách trong Luyện tập ---------- */
  function ds() {
    K.man('Bài tập theo bài', ['Về Luyện tập', () => TH.ve('kn')]); const H = TH.H, s = TH.lay(), D = bt(), o = el('div', 'knds'), A = H.B.map((b, i) => i).filter(i => T.baiXong(s, H.B[i])).reverse(); P.append(el('p', 'nho', A.length ? 'Các bài bạn đã học. Làm lại bao nhiêu lần cũng được, điểm cao nhất được giữ.' : 'Học xong bài đầu tiên thì bài tập của bài đó sẽ hiện ở đây.')); for (const i of A) { const x = nut('', false, () => mo(i), 'knbai' + (D[i] == null ? ' tiep1' : '')); x.removeAttribute('aria-pressed'); x.append(el('span', '', ten(i)), el('i', '', D[i] == null ? 'Chưa làm' : D[i] + '%')); o.append(x); } P.append(o);
  }
  const chuaLam = () => { const H = TH.H, s = TH.lay(), D = bt(); return H.B.map((b, i) => i).filter(i => T.baiXong(s, H.B[i]) && D[i] == null); };
  return { mo, thi, ds, ten, chuaLam, soan, deThi };
})();
