/* ÔN TẬP: chọn tiếng, cấp độ và đề trên cùng một màn. Đề ôn 45 câu nghe, máy tự trộn 2 dạng (gõ lại câu, chọn nghĩa). Đề thi thử nằm ở thi-thu.js. */
(function () {
  'use strict';
  const { el, doc, ghi, nut, NG } = window.__nha, N = window.__nha;
  let ng = '', C = null, B = null, noi = null, khoa = false;                       // B: bài đang làm { set, de, q, i, d, sai }
  const luuDo = () => ghi('vbon', B), kho = () => N.KHO || [], phan = x => { for (const k of ['onchon', 'onlam', 'onhet', 'onthi']) $('#' + k).hidden = k !== x; };
  const ten = b => { const c = kho().find(x => x.k === b.set); return c ? c.ten + ', đề ' + (b.de + 1) : ''; };
  const dsNg = () => (N.ngonHoc().length ? N.ngonHoc() : ['ja', 'zh', 'en']), dangLam = x => document.body.classList.toggle('danglam', !!x);
  /* Một màn duy nhất: tiếng và cấp độ ở trên, đề thi thử và đề ôn tập ở dưới. Mặc định là cấp độ đang học */
  function chon(m) {
    dangLam(0); phan('onchon'); $('#ont').textContent = 'Ôn tập'; const D = dsNg(), K = () => kho().filter(x => x.k.startsWith(ng) && x.on.length), nho = k => N.cap(N.hs.cap[k]) || kho().find(x => x.k.startsWith(k));
    if (m === 'ng' || !C) { if (!D.includes(ng)) ng = D[0]; C = nho(ng); } if (!C) return;
    const P = $('#onng'); P.textContent = ''; P.hidden = D.length < 2; for (const k of D) P.append(nut(NG[k], k === ng, () => { ng = k; C = nho(k); chon(); }));
    $('#ont').textContent = 'Ôn tập ' + C.ten; const Q = $('#oncap'); Q.hidden = true; Q.textContent = ''; for (const x of K().filter(x => x === C)) { const b = nut(x.ten.replace(/^(TOEIC|HSK|JLPT) /, ''), x === C, () => { C = x; chon(); }); b.setAttribute('aria-label', x.ten); Q.append(b); }
    const d = doc('vbon', null), o = $('#ondo'), E9 = window.DeThi.dangDo(), T = E9 ? window.DeThi : window.ThiThu, t = E9 || T.dangDo(), ok = d && Array.isArray(d.q) && d.q.length && ten(d); o.hidden = !ok && !t; if (t) { o.textContent = 'Làm tiếp ' + T.ten(t); o.onclick = T.tiep; } else if (ok) { o.textContent = 'Làm tiếp ' + ten(d) + (d.i < d.q.length ? ', câu ' + (d.i + 1) : ', xem kết quả'); o.onclick = () => { B = d; ng = d.set.slice(0, 2); C = kho().find(x => x.k === d.set); if (B.i < B.q.length) cau(); else het(); }; }
    const ds = (O, n, H, chua, f) => { O.textContent = ''; for (let i = 0; i < n; i++) { const b = nut('Đề ' + (i + 1), false, () => f(i)); b.removeAttribute('aria-pressed'); b.append(el('small', '', H[i] != null ? H[i] + '%' : chua)); if (H[i] != null) b.classList.add(H[i] >= 60 ? 'dat' : 'do'); O.append(b); } };
    const Z = window.ThiThu, ln = C.k.slice(0, 2), so9 = window.DeThi.SO[ln] || 0; $('#dtsec').hidden = !so9; $('#dtten').textContent = { ja: 'Thi JLPT như thật', zh: 'Thi HSK như thật', en: /t[12]$/.test(C.k) ? 'Thi thử TOEIC rút gọn' : 'Thi TOEIC như thật' }[ln]; $('#dtmo').textContent = { ja: 'Đủ 3 phần từ vựng, ngữ pháp và đọc, nghe. ', zh: 'Đủ phần nghe và phần đọc theo HSK 3.0, không có phần viết. ', en: { 'en-t1': 'Đề ngắn cho người mới: 60 câu trong 40 phút, có nghe và đọc. ', 'en-t2': 'Đề rút gọn: 100 câu trong 65 phút, có nghe và đọc. ' }[C.k] || '200 câu trong 2 giờ, đủ 7 phần nghe và đọc. ' }[ln] + 'Có bấm giờ, làm xong xem lời giải từng câu.'; { const H = N.hs.hoc['de-' + C.k] || {}, O = $('#dtds'); ds(O, so9, Object.fromEntries(Object.keys(H).map(i => [i - 1, H[i]])), 'chưa thi', i => window.DeThi.mo(C.k, i + 1)); }
    ds($('#onthids'), Z.DE, N.hs.hoc['thi-' + C.k] || {}, 'chưa thi', i => Z.mo(C.k, i)); ds($('#onde'), C.on.length, N.hs.hoc['on-' + C.k] || {}, 'chưa làm', lam);
  }
  function lam(de) { S.emit('on:de', { set: C.k, de }, x => { if (!x || !x.q) return; B = { set: C.k, de, q: x.q, i: 0, d: 0, sai: [] }; cau(); }); }
  const nghe = cham => { if (noi) docTu(noi, cham); };
  function cau() {
    const q = B.q[B.i], go = q.kieu === 'go', ja = q.lang === 'ja'; khoa = false; dangLam(1); luuDo(); phan('onlam'); $('#ont').textContent = ten(B);
    $('#onso').textContent = 'Câu ' + (B.i + 1) + ' / ' + B.q.length; $('#ondiem').textContent = 'Đúng ' + B.d; $('#onpb').style.width = B.i / B.q.length * 100 + '%';
    $('#onhd').textContent = !go ? '' : q.lang === 'zh' ? 'Bật bàn phím tiếng Trung, nhập pinyin để ra chữ Hán rồi nhấn Enter.' : ja ? 'Bật bàn phím tiếng Nhật, nhập romaji để ra chữ rồi nhấn Enter. Kanji hay Kana đều được.' : 'Gõ xong nhấn Enter.'; $('#onhoi').textContent = go ? 'Nghe rồi gõ lại đúng cả câu' : 'Nghe rồi chọn nghĩa của câu'; $('#onloi').textContent = ''; $('#onkq').hidden = true; $('#onf').hidden = !go; $('#onop').hidden = go; $('#onop').textContent = '';
    const g = $('#ongo'); g.value = ''; g.disabled = false; g.placeholder = 'Gõ câu bạn nghe được'; $('#onf button').hidden = false;
    if (!go) q.o.forEach((m, k) => { const b = el('button', 'opt'); b.type = 'button'; b.append(el('b', '', k + 1), el('span', '', m)); b.onclick = () => cham({ m }, b); $('#onop').append(b); });
    noi = { s: q.s, w: q.s, lang: q.lang, on: 1, khong: t => { $('#onloi').textContent = 'Máy này chưa có giọng đọc ' + t + '. Cài thêm giọng trong phần Chuyển văn bản thành giọng nói của máy nhé. Tạm thời xem chữ: ' + q.s; } };
    scrollTo(0, 0); setTimeout(() => { if (B && B.q[B.i] === q && !khoa) { nghe(); if (go) g.focus({ preventScroll: true }); } }, 350);
  }
  function cham(d, nutBam) {
    if (khoa) return; khoa = true; const b = B, q = b.q[b.i], go = q.kieu === 'go'; if (nutBam) nutBam.classList.add('sel');
    const cho = setTimeout(() => { khoa = false; $('#onloi').textContent = 'Mạng chậm quá, thử bấm lại nhé.'; if (nutBam) nutBam.classList.remove('sel'); }, 9000);
    S.emit('on:cham', { set: b.set, de: b.de, i: q.i, ...d }, x => {
      clearTimeout(cho); if (x && x.bp && B === b && b.q[b.i] === q) { khoa = false; $('#onloi').textContent = 'Đổi sang bàn phím tiếng ' + (q.lang === 'ja' ? 'Nhật' : 'Trung') + ' rồi gõ lại nhé. Chưa tính là sai.'; $('#ongo').select(); return; } if (!x || x.loi || B !== b || b.q[b.i] !== q || !$('#onkq').hidden) return; khoa = true; $('#onloi').textContent = '';
      if (x.ok) b.d++; else { b.sai.push({ w: x.w, f: x.f, m: x.m, lang: q.lang }); if (x.ma && window.__th) window.__th.sk({ k: 'tl', m: 'c' + x.ma, s: 'n', src: 'dau', d: 0, l: go ? 'go' : 'chon', ch: String(d.t || d.m || '').slice(0, 80) }, b.set); }   // cả câu vào sổ lỗi, trùm sẽ hỏi lại
      (x.ok ? SFX.ok : SFX.bad)();
      $('#onkq').hidden = false; $('#onkq').className = x.ok ? 'dung' : 'sai'; $('#onkt').textContent = x.ok ? 'Đúng rồi' : q.kieu === 'go' ? 'Chưa đúng, xem chỗ tô đỏ' : 'Chưa đúng'; $('#ondiem').textContent = 'Đúng ' + b.d;
      const c = $('#oncau'); c.lang = q.lang; c.className = q.lang === 'en' ? 'anh' : ''; if (x.tu) veCau(c, x.tu, x.tu.map(t => t[2])); else if (x.f) veCau(c, x.f); else c.textContent = x.w;
      $('#onnghia').textContent = x.m; $('#onf button').hidden = true; $('#ongo').disabled = true;
      if (nutBam) [...$('#onop').children].forEach(k => { const t = k.lastChild.textContent; k.classList.remove('sel'); if (t === x.m) k.classList.add('ok'); else if (k === nutBam) k.classList.add('no'); });
      const s = $('#onsau'); s.textContent = b.i + 1 < b.q.length ? 'Câu tiếp' : 'Xem kết quả'; s.focus({ preventScroll: true }); $('#onkq').scrollIntoView({ block: 'nearest' });
      b.i++; luuDo(); b.i--;                                          // thoát ngang thì lần sau vào thẳng câu kế tiếp
    });
  }
  function het() {
    const b = B, n = b.q.length, pt = Math.round(b.d / n * 100), hs = N.hs, k = 'on-' + b.set, h = hs.hoc[k] = hs.hoc[k] || {}, cu = h[b.de]; h[b.de] = Math.max(cu || 0, pt); hs.cau += n; hs.dung += b.d; if (window.TuHoc.SOBAI[b.set]) window.__th.sk({ k: 'lam', w: 'on' }, b.set); const nx = [...N.tang({ dung: b.d, on: 1 }), ...window.__th.thuongNV(b.set)]; N.luu(); N.diemDanh(true); ghi('vbon', null);
    dangLam(0); phan('onhet'); $('#onpt').textContent = b.d + ' / ' + n; $('#onhg').textContent = pt >= 90 ? 'Rất chắc rồi, sang đề khác được.' : pt >= 70 ? 'Khá ổn. Xem lại các câu sai bên dưới nhé.' : 'Nên xem lại các câu sai rồi làm lại đề này.'; if (b.sai.length) { const t = nut('Đánh trùm để xóa lỗi', false, () => window.DanhTrum.toi(), 'nut'); $('#onhg').append(el('br'), b.sai.length + ' câu sai đã vào sổ lỗi, trùm sẽ hỏi lại. ', el('br'), t); } for (const x of nx) $('#onhg').append(el('br'), 'Nhiệm vụ xong: ' + x);
    const o = $('#onsai'); o.textContent = ''; if (b.sai.length) { o.append(el('h2', '', 'Câu cần ôn lại')); const u = el('ul'); for (const x of b.sai) { const l = el('li'), d = el('div'), t = el('b'), g = el('button', 'nut', 'Nghe'); t.lang = x.lang; if (x.f) veCau(t, x.f); else t.textContent = x.w; d.append(t, el('i', '', x.m)); g.type = 'button'; g.onclick = () => docTu({ s: x.w, w: x.w, lang: x.lang, on: 1 }); l.append(d, g); u.append(l); } o.append(u); }
    scrollTo(0, 0); $('#onlam2').onclick = () => lam(b.de); $('#onkhac').onclick = () => { B = null; chon(); }; noi = null;
  }
  $('#onf').onsubmit = e => { e.preventDefault(); const t = $('#ongo').value.trim(); if (t) cham({ t }); };
  $('#ongo').onkeydown = e => { if (e.key === 'Enter' && !e.isComposing && e.keyCode !== 229) { e.preventDefault(); $('#onf').requestSubmit(); } };
  $('#ongo').oninput = () => { $('#onloi').textContent = ''; };
  addEventListener('keydown', e => { if (!/^[1-4]$/.test(e.key) || khoa || !B || $('#onlam').hidden || /INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return; const b = $('#onop').children[e.key - 1]; if (b && !$('#on').classList.contains('hidden')) b.click(); });
  $('#onnghe').onclick = () => nghe(); $('#oncham').onclick = () => nghe(.5);
  $('#onsau').onclick = () => { if (!B || $('#onkq').hidden) return; if (++B.i < B.q.length) cau(); else het(); };
  N.DI.on = () => { B = null; window.ThiThu.thoat(); window.DeThi.thoat(); show('on'); chon('ng'); scrollTo(0, 0); };
  $('#onve').onclick = () => { try { speechSynthesis.cancel(); } catch (_) { /* máy không có giọng đọc */ } noi = null; B = null; window.ThiThu.thoat(); window.DeThi.thoat(); chon(); scrollTo(0, 0); };
})();
