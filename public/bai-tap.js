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
    const H = TH.H, s = TH.lay(), b = H.B[i], W = xao(b.w.filter(m => H.W.has(m))), coi = new Set([...H.B.slice(0, i + 1).flatMap(x => x.w)]), la = f => TH.chuaBiet(f, coi), du = f => !la(f).length, Q = [], daF = { S: new Set(), has: f => daF.S.has(gon(tron(f))), add: f => daF.S.add(gon(tron(f))) };
    const them = q => { if (daF.has(q.f)) return 0; daF.add(q.f); Q.push(q); return 1; };
    // 1. hoàn thành câu: chỉ câu mà mọi từ đều đã học
    for (const m of W) { const w = H.W.get(m); if (Q.length < 6 && TH.khuyet(w) && du(w.vd.f)) { daF.add(w.vd.f); Q.push({ m, k: 'h' }); } }
    // 2. nối từ, rồi mỗi từ của bài được hỏi thêm một kiểu khác: nghe, gõ cách đọc hoặc gõ từ, chọn từ, chọn nghĩa
    const en = L() === 'en', nt = W.filter((m, j) => !W.slice(0, j).some(x => H.W.get(x).w === H.W.get(m).w || V().cungY(H.W.get(x).n, H.W.get(m).n))).slice(0, 5), le = []; if (nt.length > 3) le.push({ m: nt[0], ms: nt, k: 'noi' });
    xao(W).slice(0, 9).forEach((m, j) => { const w = H.W.get(m), k = en ? ['l', 'g', 'c'][j % 3] : ['l', 'd', 'c', 'n'][j % 4]; le.push({ m, k: k === 'd' && !(w.r && w.r !== w.w) ? 'c' : k }); }); Q.unshift(...le);
    // 3. dịch câu: mẫu ngữ pháp, câu giao tiếp của bài, rồi câu của các bài trước, câu nào cũng chỉ có từ đã học
    let y = 0; for (const m of b.g) for (const q of nguPhap(m).filter(q => du(q.f)).slice(0, 2)) y += them(q); for (const m of b.s.slice(0, 2)) { const c = cauMau(m); if (c && s.m[m] && du(c.f)) y += them(c); }
    for (const m of [...W, ...xao(H.B.slice(0, i).flatMap(x => [...x.w, ...x.g, ...x.s]))]) { if (y >= 6) break; const w = H.W.get(m); if (w) { if (w.vd && ngan(w.vd.f) && !daF.has(w.vd.f) && du(w.vd.f)) y += them({ m, k: 'y', f: w.vd.f, n: w.vd.m }); } else if (H.G.has(m)) { const q = nguPhap(m).find(q => du(q.f)); if (q) y += them(q); } else { const c = cauMau(m); if (c && du(c.f)) y += them(c); } }
    // 4. thêm tối đa 2 câu vượt cấp, chọn câu ít từ lạ nhất, có ghi nghĩa từ lạ
    const cao = [...b.g.flatMap(nguPhap), ...W.map(m => [m, H.W.get(m)]).filter(([, w]) => w.vd && ngan(w.vd.f)).map(([m, w]) => ({ m, k: 'y', f: w.vd.f, n: w.vd.m }))].filter(q => !daF.has(q.f)).map(q => ({ ...q, la: la(q.f) })).filter(q => q.la.length && q.la.length < 4).sort((a, b) => a.la.length - b.la.length).filter((q, j, A) => A.findIndex(x => gon(tron(x.f)) === gon(tron(q.f))) === j).slice(0, 2);
    const A = Q.filter(q => q.k !== 'y'), B = Q.filter(q => q.k === 'y'); return [...A, ...B, ...cao].slice(0, 26);
  }
  /* ---------- các kiểu hỏi. xong(đúng, bạn trả lời gì) ---------- */
  /* câu có chỗ trống: có cách đọc trên chữ Hán, bấm từng từ để tra (bài kiểm tra thì không cho tra) */
  function cauTrong(O, c, kin) { const l = L(); if (!kin) return TR.cau(O, c, l, { hoi: TH.hoiKL }); const p = el('p', 'cauvd'); p.lang = l; if (l === 'en') p.textContent = c; else veCau(p, c); O.append(p); return p; }
  function hoanThanh(O, q, xong, kin) {
    const H = TH.H, w = H.W.get(q.m), l = L(), c = TH.khuyet(w); O.append(el('h2', '', 'Hoàn thành câu')); cauTrong(O, c, kin); O.append(el('p', 'nho', w.vd.m));
    const g = el('p', 'btgoi'); g.append('Từ gợi ý: ', el('b', '', w.n)); if (l === 'en') g.append(', ' + w.w.length + ' chữ cái, bắt đầu bằng "' + w.w[0] + '"'); else if (w.r && w.r !== w.w) { g.append(', đọc là '); g.append(K.chu(w.r)); } O.append(g);
    const f = el('form', 'thgo'), i = el('input'), b = el('button', 'nut chinh', 'Kiểm tra'), loi = el('p', 'loi', ''); i.autocomplete = 'off'; i.autocapitalize = 'off'; i.spellcheck = false; i.lang = l; i.enterKeyHint = 'done'; i.setAttribute('aria-label', 'Từ còn thiếu'); if (l !== 'en') i.placeholder = l === 'ja' ? 'Gõ chữ, Hiragana hoặc romaji' : 'Gõ chữ Hán hoặc pinyin';
    f.onsubmit = e => { e.preventDefault(); const t = i.value.trim(); if (!t) return; const x = { w: w.w, r: w.r, lang: l }, ok = V().dung(x, t) || (l !== 'en' && V().dungDoc(x, t)); i.disabled = b.disabled = true; chon.remove(); xong(!!ok, t); }; i.onkeydown = e => { if (e.key === 'Enter' && (e.isComposing || e.keyCode === 229)) e.stopPropagation(); };
    const chon = nut('Cho tôi chọn từ', false, () => { f.remove(); chon.remove(); const D = TH.hoi(q.m, 'k').o; K.dapAn(O, D.map(x => ({ t: x.w, dung: x.dung })), l, (ok, x) => xong(ok, x.t)); }, 'chu'); f.append(i, b); O.append(f, loi, chon); setTimeout(() => i.focus({ preventScroll: true }), 60);
  }
  /* các từ đã học, để làm ô nhiễu: không đưa từ lạ vào */
  const biet = m => { const H = TH.H, s = TH.lay(), i = H.B.findIndex(b => [...b.w, ...b.g, ...b.s].includes(m)); return [...new Set([...Object.keys(s.m), ...H.B.slice(0, i + 1).flatMap(b => b.w)])].filter(x => H.W.has(x)); };
  const TU9 = { ja: ['を', 'で', 'と', 'から', 'まで', 'か'], zh: ['的', '吗', '也', '都', '没', '在'], en: ['is', 'are', 'does', 'was', 'to', 'of', 'with'] };   // trợ từ gây nhiễu, đã bỏ những cặp thay nhau được (は với が, a với the)
  function dich(O, q, xong, kin) {
    const l = L(), M = manh(q.f), nhieu = xao([...new Set(xao(biet(q.m)).slice(0, 40).map(m => TH.H.W.get(m).w).filter(x => l !== 'en' ? x.length < 4 : !/ /.test(x)))].filter(x => !M.some(y => gon(y) === gon(x)))).slice(0, 2).concat(xao(TU9[l].filter(x => !M.some(y => gon(y) === x))).slice(0, 2)), W = xao([...M, ...nhieu].map((x, i) => [x, i])), chon = []; let khoa = 0;
    O.append(el('h2', '', 'Dịch câu này'), el('p', 'btviet', q.n)); if (q.mau && !kin) { const g = el('p', 'btgoi', 'Dùng mẫu: '); g.append(K.chu(q.mau)); O.append(g); } if (q.la) TH.tuMoi(O, q.la);
    const tren = el('div', 'xep tren'), duoi = el('div', 'xep'), h = el('div', 'hang giua'), nopBai = nut('Kiểm tra', false, () => { if (khoa) return; khoa = 1; const t = chon.map(i => W[i][0]); h.remove(); xong(gon(t.join('')) === gon(M.join('')), t.join(l === 'en' ? ' ' : '')); }, 'nut chinh');
    const ve = () => { tren.textContent = duoi.textContent = ''; chon.forEach((i, c) => { const b = nut(W[i][0], false, () => { if (!khoa) { chon.splice(c, 1); ve(); TH.docO(W[i][0], q.f); } }, 'manh'); b.lang = l; TR.docO(b, W[i][0], q.f, l); tren.append(b); }); W.forEach((x, i) => { if (chon.includes(i)) return; const b = nut(x[0], false, () => { if (!khoa) { chon.push(i); ve(); TH.docO(x[0], q.f); } }, 'manh'); b.lang = l; TR.docO(b, x[0], q.f, l); duoi.append(b); }); nopBai.disabled = !chon.length; }; ve();
    const go = nut('Tự gõ cả câu', false, () => { tren.remove(); duoi.remove(); h.remove(); const f = el('form', 'thgo'), i = el('input'), b = el('button', 'nut chinh', 'Kiểm tra'); i.lang = l; i.autocomplete = 'off'; i.autocapitalize = 'off'; i.spellcheck = false; i.setAttribute('aria-label', 'Câu dịch'); f.append(i, b); i.onkeydown = e => { if (e.key === 'Enter' && (e.isComposing || e.keyCode === 229)) e.stopPropagation(); }; f.onsubmit = e => { e.preventDefault(); const t = i.value.trim(); if (!t) return; const x = V().chamCau(l, q.f, t); if (x.bp) { K.bao('Đổi sang bàn phím tiếng ' + (l === 'ja' ? 'Nhật' : 'Trung') + ' rồi gõ lại nhé.'); return; } i.disabled = b.disabled = true; xong(!!x.ok, t); }; O.append(f); i.focus({ preventScroll: true }); }, 'nut');
    h.append(nopBai, ...(kin ? [] : [go])); O.append(tren, duoi, h);
  }
  function chonDap(O, q, xong, kin) { const H = TH.H, m = q.m, l = L(), x = TH.hoi(m, q.k), w = H.W.get(m) || H.C.get(m), g = H.G.get(m), nghia = q.k === 'n' || q.k === 'm'; O.append(el('h2', '', { n: m[0] === 'c' ? 'Câu này nghĩa là gì?' : 'Từ này nghĩa là gì?', c: m[0] === 'c' ? 'Muốn nói câu này thì nói thế nào?' : 'Từ nào có nghĩa này?', k: 'Chọn từ điền vào chỗ trống', m: 'Mẫu này dùng khi nào?' }[q.k])); if (q.k === 'k') { cauTrong(O, TH.khuyet(w), kin); O.append(el('p', 'nho', TH.nghiaKhuyet(w))); } else { const b = el('div', 'thchu' + (m[0] === 'c' ? ' thicau' : '')); b.append(K.chu(g ? g.ten : q.k === 'n' ? w.w : w.n, '', q.k === 'c' ? 'vi' : l)); O.append(b); } K.dapAn(O, x.o.map(y => ({ t: nghia ? y.n : y.w, dung: y.dung })), nghia ? 'vi' : l, (ok, y) => xong(ok, y.t)); }
  /* nghe rồi chọn nghĩa */
  function ngheChon(O, q, xong) { const H = TH.H, w = H.W.get(q.m), x = TH.hoi(q.m, 'l'), lan = K.lan(), a = el('div', 'hang giua'); O.append(el('h2', '', 'Nghe rồi chọn nghĩa')); a.append(nut('Nghe', false, () => K.noi(w.s), 'nut chinh'), nut('Nghe chậm', false, () => K.noi(w.s, { cham: .5 }), 'nut'), nut('Không nghe được', false, e => { e.currentTarget.remove(); O.insertBefore(K.chu(w.w), a.nextSibling); }, 'chu')); O.append(a); K.dapAn(O, x.o.map(y => ({ t: y.n, dung: y.dung })), 'vi', (ok, y) => xong(ok, y.t)); setTimeout(() => { if (K.lan() === lan) K.noi(w.s); }, 250); }
  /* gõ cách đọc của từ (Nhật, Trung) */
  function goDoc(O, q, xong) { const w = TH.H.W.get(q.m), l = L(); O.append(el('h2', '', 'Từ này đọc thế nào?')); const c = el('div', 'thchu'); c.append(K.chu(w.w)); O.append(c, el('p', 'nho', l === 'ja' ? 'Gõ romaji hoặc Hiragana.' : 'Gõ pinyin, không cần dấu.')); const f = el('form', 'thgo'), i = el('input'), b = el('button', 'nut chinh', 'Kiểm tra'); i.autocomplete = 'off'; i.autocapitalize = 'off'; i.spellcheck = false; i.setAttribute('aria-label', 'Cách đọc'); f.append(i, b); f.onsubmit = e => { e.preventDefault(); const t = i.value.trim(); if (!t) return; i.disabled = b.disabled = true; const x = { w: w.w, r: w.r, lang: l }; xong(!!(V().dungDoc(x, t) || V().dung(x, t)), t); }; i.onkeydown = e => { if (e.key === 'Enter' && (e.isComposing || e.keyCode === 229)) e.stopPropagation(); }; O.append(f); setTimeout(() => i.focus({ preventScroll: true }), 60); }
  /* nối từ với nghĩa: bấm 1 từ rồi bấm nghĩa của nó. Từ nào nối sai lần đầu thì tính là sai */
  function noiTu(O, q, xong) {
    const H = TH.H, W = q.ms.map(m => H.W.get(m)), l = L(), sai = new Set(); let chon = null, con = W.length; O.append(el('h2', '', 'Nối từ với nghĩa'), el('p', 'nho', 'Bấm một từ rồi bấm nghĩa của nó.')); const g = el('div', 'noitu'), A = el('div'), B = el('div'); g.append(A, B); O.append(g);
    const bam = (b, w, trai) => { if (trai) K.noi(w.s); if (!chon || chon.trai === trai) { if (chon) chon.b.classList.remove('chon'); chon = { b, w, trai }; b.classList.add('chon'); return; } const c = chon; chon = null; c.b.classList.remove('chon'); if (c.w === w) { for (const x of [b, c.b]) { x.classList.add('ok'); x.disabled = true; } SFX.ok(); if (!--con) setTimeout(() => xong(!sai.size, sai.size ? 'nối nhầm ' + sai.size + ' từ' : '', [...sai]), 300); } else { SFX.bad(); sai.add(q.ms[W.indexOf(trai ? w : c.w)]); for (const x of [b, c.b]) { x.classList.add('no'); setTimeout(() => x.classList.remove('no'), 500); } } };
    for (const w of xao(W)) { const b = nut('', false, () => bam(b, w, 1), 'nut'); b.append(K.chu(w.w)); if (l !== 'en' && w.r && w.r !== w.w) b.append(el('small', '', w.r)); A.append(b); } for (const w of xao(W)) { const b = nut(w.n, false, () => bam(b, w, 0), 'nut'); B.append(b); }
  }
  function goChu(O, q, xong) { const w = TH.H.W.get(q.m); O.append(el('h2', '', 'Gõ từ có nghĩa này'), el('p', 'btviet', w.n), el('p', 'btgoi', w.w.length + ' chữ cái, bắt đầu bằng "' + w.w[0] + '"')); const f = el('form', 'thgo'), i = el('input'), b = el('button', 'nut chinh', 'Kiểm tra'); i.autocomplete = 'off'; i.autocapitalize = 'off'; i.spellcheck = false; i.setAttribute('aria-label', 'Câu trả lời'); f.append(i, b); f.onsubmit = e => { e.preventDefault(); const t = i.value.trim(); if (!t) return; i.disabled = b.disabled = true; xong(!!V().dung({ w: w.w, r: w.r, lang: L() }, t), t); }; O.append(f); setTimeout(() => i.focus({ preventScroll: true }), 60); }
  const ra = (O, q, xong, kin) => (q.k === 'h' ? hoanThanh : q.k === 'l' ? ngheChon : q.k === 'd' ? goDoc : q.k === 'noi' ? noiTu : q.k === 'y' ? dich : q.k === 'g' ? goChu : chonDap)(O, q, xong, kin);
  function dapDung(r, q) { const H = TH.H, w = H.W.get(q.m), g = H.G.get(q.m), c = H.C.get(q.m), f = q.f || (c && c.f) || (q.k === 'h' || q.k === 'k' ? w.vd.f : ''); if (f) { TR.cau(r, f, L(), { tu: w ? w.w : '', hoi: TH.hoiKL }); r.append(el('p', 'nho', q.n || (c && c.n) || w.vd.m)); } if (w) { const d = el('p', ''); const b = el('b', '', w.w); b.lang = L(); d.append(b, (w.r && w.r !== w.w ? ' (' + w.r + ')' : '') + ': ' + w.n); r.append(d); } else if (g) r.append(el('p', '', g.ten + ': ' + (g.c.find(x => x.f === q.f) || g.c[0]).d)); return f ? tron(f) : w ? w.s : ''; }

  /* ---------- bài tập của 1 bài ---------- */
  async function mo(i) {
    const x9 = K.man('Bài tập', ['Để sau', () => TH.ve('nay')]); P.append(el('p', 'nho', 'Đang soạn bài…')); await TH.san(); if (K.lan() !== x9) return;
    const Q = soan(i); if (!Q.length) return TH.ve('kn'); let j = 0, d = 0; const n = Q.length;
    const cau = () => {
      K.man('Bài tập', ['Để sau', () => TH.ve('nay')]); if (j >= Q.length) return het(); const q = Q[j]; K.thanh(j, Q.length, ten(i)); const O = el('div', 'thq'); P.append(O); const e = el('p', 'loi', ''); e.id = 'knbao';
      ra(O, q, (ok, t, saiM) => {
        if (q.k === 'noi') { if (ok) d++; for (const m of q.ms) TH.sk({ k: 'tl', m, s: 'n', src: 'bt', d: saiM.includes(m) ? 0 : 1, ch: saiM.includes(m) ? 'nối nhầm' : '', l: 'chon' }); (ok ? SFX.ok : SFX.bad)(); j++; const x = K.lan(); return setTimeout(() => { if (K.lan() === x) cau(); }, 450); }
        if (!q.lai) { if (ok) d++; TH.sk({ k: 'tl', m: q.m, s: q.k, src: 'bt', d: ok ? 1 : 0, ch: ok ? '' : t, l: 'go' }); } if (!ok && !q.lai) Q.push({ ...q, lai: 1 }); (ok ? SFX.ok : SFX.bad)();
        const r = el('div', 'thkq ' + (ok ? 'dung' : 'sai')); r.append(el('b', '', ok ? 'Đúng rồi' : 'Chưa đúng')); if (!ok && t) r.append(el('p', 'nho', 'Bạn trả lời: ' + t)); const s = dapDung(r, q), a = el('div', 'hang'), tt = nut('Tiếp', false, () => { j++; cau(); }, 'nut chinh'); a.append(tt, nut('Nghe', false, () => K.noi(s), 'nut')); r.append(a); P.append(r); tt.focus({ preventScroll: true }); r.scrollIntoView({ block: 'nearest' }); K.noi(s);
      }); O.append(e, nut('Bỏ qua câu này', false, () => { j++; cau(); }, 'chu'));
    };
    const het = () => { TH.sk({ k: 'bt', n: i, d: Math.round(d / n * 100) }); const nv = K.luuDiem('', 0, d, n), th = T.canThi(TH.lay(), TH.H.B); K.ketQua(d, n, ['Xong bài tập bài ' + (i + 1) + '.', ...(d < n ? ['Câu sai đã vào sổ lỗi. Đánh trùm để xóa chúng.'] : [])], nv, [...(th >= 0 ? [['Làm bài kiểm tra', () => thi(th)]] : []), ['Về Hôm nay', () => TH.ve('nay')], ...(d < n ? [['Đánh trùm', () => window.DanhTrum.toi()]] : []), ['Làm lại', () => mo(i)]]); }; cau();
  }

  /* ---------- bài kiểm tra bắt buộc ---------- */
  function deThi(n) {
    const H = TH.H, B = H.B.slice(n * T.KHOI, n * T.KHOI + T.KHOI), W = xao(B.flatMap(b => b.w).filter(m => H.W.has(m))), G = xao(B.flatMap(b => b.g)), C = xao(B.flatMap(b => b.s).filter(m => TH.lay().m[m])), Q = []; let v = 0;
    const du = f => !TH.chuaBiet(f).length;
    for (const m of G.slice(0, 4)) { Q.push({ m, k: 'm' }); const y = nguPhap(m).find(q => du(q.f)); if (y) Q.push(y); } for (const m of C.slice(0, 2)) { const c = cauMau(m); Q.push(c && du(c.f) ? c : { m, k: 'n' }); }
    for (const m of W.slice(0, Math.max(8, 20 - Q.length))) { const w = H.W.get(m), co = TH.khuyet(w) && du(w.vd.f); Q.push({ m, k: ['n', 'c', co ? 'k' : 'n', co ? 'h' : 'c'][v++ % 4] }); } return xao(Q);
  }
  async function thi(n) {
    const x9 = K.man('Bài kiểm tra', ['Để sau', () => TH.ve('nay')]); P.append(el('p', 'nho', 'Đang soạn đề…')); await TH.san(); if (K.lan() !== x9) return;
    const B = TH.H.B, dau = n * T.KHOI, cuoi = Math.min(B.length, dau + T.KHOI), Q = deThi(n), kq = []; let j = 0;
    K.man('Bài kiểm tra', ['Để sau', () => TH.ve('nay')]); P.append(el('h2', '', 'Kiểm tra bài ' + (dau + 1) + ' đến ' + cuoi), el('p', 'knghi', Q.length + ' câu. Đúng từ ' + T.QUA + '% thì mở bài ' + (cuoi + 1) + '. Làm xong mới biết câu nào sai.')); const u = el('ul', 'btds'); for (let i = dau; i < cuoi; i++) u.append(el('li', '', ten(i))); P.append(u, nut('Bắt đầu kiểm tra', false, () => cau(), 'nut chinh to'));
    const cau = () => { K.man('Bài kiểm tra'); document.body.classList.add('dangthi'); if (j >= Q.length) return het(); const q = Q[j], x = K.lan(); K.thanh(j, Q.length, 'Bài ' + (dau + 1) + ' đến ' + cuoi); const O = el('div', 'thq kin'); P.append(O); ra(O, q, (ok, t) => { kq.push({ q, ok, t }); setTimeout(() => { if (K.lan() === x) { j++; cau(); } }, 250); }, 1); const e = el('p', 'loi', ''); e.id = 'knbao'; O.append(e, nut('Không biết', false, () => { kq.push({ q, ok: false, t: '' }); j++; cau(); }, 'chu')); };
    const het = () => {
      document.body.classList.remove('dangthi'); const d = kq.filter(x => x.ok).length, pt = Math.round(d / Q.length * 100), dat = pt >= T.QUA, sai = kq.filter(x => !x.ok); for (const x of kq) TH.sk({ k: 'tl', m: x.q.m, s: x.q.k, src: 'kt', d: x.ok ? 1 : 0, ch: x.t, l: 'chon' }); TH.sk({ k: 'kt', n, d: pt }); TH.chotBai(); const nv = K.luuDiem('', 0, d, Q.length); (dat ? SFX.ok : SFX.bad)();
      K.ketQua(d, Q.length, [dat ? 'Đạt ' + pt + '%. Bài ' + (cuoi + 1) + ' đã mở.' : pt + '%, cần ' + T.QUA + '% để học tiếp. Xem lại câu sai ở dưới rồi làm lại nhé.', ...(sai.length ? [sai.length + ' câu sai đã vào sổ lỗi, đánh trùm để xóa chúng.'] : [])], nv, dat ? [['Học tiếp', () => TH.ve('nay')], ['Đánh trùm', () => window.DanhTrum.toi()]] : [['Làm lại', () => thi(n)], ['Ôn lại câu sai', () => TH.batDau([...new Set(sai.map(x => x.q.m))])], ['Về Hôm nay', () => TH.ve('nay')]]); if (P.querySelector('.thuong')) P.querySelectorAll('.thuong p')[0].textContent = 'câu đúng';
      if (sai.length) { P.append(el('h3', '', 'Câu sai')); for (const x of sai) { const r = el('div', 'thkq sai'); if (x.t) r.append(el('p', 'nho', 'Bạn trả lời: ' + x.t)); dapDung(r, x.q); P.append(r); } }
    };
  }
  /* ---------- danh sách trong Luyện tập ---------- */
  function ds() {
    K.man('Bài tập theo bài', ['Về Luyện tập', () => TH.ve('kn')]); const H = TH.H, s = TH.lay(), D = bt(), o = el('div', 'knds'), A = H.B.map((b, i) => i).filter(i => T.baiXong(s, H.B[i])).reverse(); P.append(el('p', 'nho', A.length ? 'Các bài bạn đã học. Làm lại bao nhiêu lần cũng được, điểm cao nhất được giữ.' : 'Học xong bài đầu tiên thì bài tập của bài đó sẽ hiện ở đây.')); for (const i of A) { const x = nut('', false, () => mo(i), 'knbai' + (D[i] == null ? ' tiep1' : '')); x.removeAttribute('aria-pressed'); x.append(el('span', '', ten(i)), el('i', '', D[i] == null ? 'Chưa làm' : D[i] + '%')); o.append(x); } P.append(o);
  }
  const chuaLam = () => { const H = TH.H, s = TH.lay(), D = bt(); return H.B.map((b, i) => i).filter(i => T.baiXong(s, H.B[i]) && D[i] == null); };
  return { ra, dapDung, ngan, tron, mo, thi, ds, ten, chuaLam, soan, deThi };
})();
