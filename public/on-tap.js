/* ÔN TẬP: làm đề một mình. Chọn ngôn ngữ → cấp độ → đề, rồi 45 câu nghe, máy tự trộn 2 dạng (gõ lại câu, chọn nghĩa). */
(function () {
  'use strict';
  const { el, doc, ghi, nut, NG } = window.__nha, N = window.__nha, BC = [...document.querySelectorAll('#onchon .bc')];
  let ng = '', C = null, mo = 'ng', B = null, noi = null, khoa = false;                       // B: bài đang làm { set, de, q, i, d, sai }
  const luuDo = () => ghi('vbon', B), kho = () => N.KHO || [], phan = x => { for (const k of ['onchon', 'onlam', 'onhet']) $('#' + k).hidden = k !== x; };
  const ten = b => { const c = kho().find(x => x.k === b.set); return c ? c.ten + ', đề ' + (b.de + 1) : ''; };
  const dsNg = () => (N.ngonHoc().length ? N.ngonHoc() : ['ja', 'zh', 'en']), dangLam = x => document.body.classList.toggle('danglam', !!x);
  function chon(m) {
    dangLam(0); const d1 = doc('vbon', null); if (m === 'ng' && dsNg().length === 1 && !(d1 && Array.isArray(d1.q) && d1.q.length)) { ng = dsNg()[0]; m = 'cap'; }
    mo = m; phan('onchon'); $('#ont').textContent = 'Ôn tập'; const L = ['ng', 'cap', 'de'], vt = L.indexOf(mo), G = { ng: ['Ngôn ngữ', NG[ng]], cap: ['Cấp độ', C && C.ten] };
    BC.forEach((b, i) => { const g = b.firstElementChild, k = b.dataset.b; b.hidden = i > vt; b.classList.toggle('dang', i === vt); if (i < vt) { g.textContent = ''; g.setAttribute('aria-label', 'Đổi ' + G[k][0].toLowerCase() + ', đang chọn ' + G[k][1]); g.append(el('b', '', G[k][1])); g.onclick = () => chon(k); } });
    if (mo === 'ng') {
      const P = $('#onng'); P.textContent = ''; for (const k of dsNg()) if (kho().some(x => x.k.startsWith(k) && x.on.length)) { const b = nut(NG[k], false, () => { ng = k; chon('cap'); }); b.append(el('small', '', { en: 'TOEIC 1 đến 6', zh: 'HSK 1 đến 6', ja: 'JLPT N5 đến N1' }[k])); P.append(b); }
      const d = doc('vbon', null), o = $('#ondo'), ok = d && Array.isArray(d.q) && d.q.length && ten(d); o.hidden = !ok; if (ok) { o.textContent = 'Làm tiếp đề đang dở: ' + ten(d) + (d.i < d.q.length ? ', câu ' + (d.i + 1) : ', xem kết quả'); o.onclick = () => { B = d; ng = d.set.slice(0, 2); C = kho().find(x => x.k === d.set); if (B.i < B.q.length) cau(); else het(); }; }
    }
    if (mo === 'cap') { const P = $('#oncap'); P.textContent = ''; for (const x of kho().filter(x => x.k.startsWith(ng) && x.on.length)) { const D = N.hs.hoc['on-' + x.k] || {}, b = nut(x.ten, false, () => { C = x; chon('de'); }); b.append(el('small', '', 'xong ' + Object.keys(D).length + '/' + x.on.length + ' đề')); P.append(b); } }
    if (mo === 'de') { const P = $('#onde'), D = N.hs.hoc['on-' + C.k] || {}; P.textContent = ''; C.on.forEach((n, i) => { const b = nut('Đề ' + (i + 1), false, () => lam(i)); b.append(el('small', '', D[i] != null ? 'Điểm cao nhất ' + D[i] + '%' : n + ' câu, chưa làm')); if (D[i] != null) b.append(N.saoChu(N.sao(D[i]))); P.append(b); }); }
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
    if (khoa) return; khoa = true; const b = B, q = b.q[b.i]; if (nutBam) nutBam.classList.add('sel');
    const cho = setTimeout(() => { khoa = false; $('#onloi').textContent = 'Mạng chậm quá, thử bấm lại nhé.'; if (nutBam) nutBam.classList.remove('sel'); }, 9000);
    S.emit('on:cham', { set: b.set, de: b.de, i: q.i, ...d }, x => {
      clearTimeout(cho); if (x && x.bp && B === b && b.q[b.i] === q) { khoa = false; $('#onloi').textContent = 'Đổi sang bàn phím tiếng ' + (q.lang === 'ja' ? 'Nhật' : 'Trung') + ' rồi gõ lại nhé. Chưa tính là sai.'; $('#ongo').select(); return; } if (!x || x.loi || B !== b || b.q[b.i] !== q || !$('#onkq').hidden) return; khoa = true; $('#onloi').textContent = '';
      if (x.ok) b.d++; else b.sai.push({ w: x.w, f: x.f, m: x.m, lang: q.lang }); (x.ok ? SFX.ok : SFX.bad)();
      $('#onkq').hidden = false; $('#onkq').className = x.ok ? 'dung' : 'sai'; $('#onkt').textContent = x.ok ? 'Đúng rồi' : q.kieu === 'go' ? 'Chưa đúng, xem chỗ tô đỏ' : 'Chưa đúng'; $('#ondiem').textContent = 'Đúng ' + b.d;
      const c = $('#oncau'); c.lang = q.lang; c.className = q.lang === 'en' ? 'anh' : ''; if (x.tu) veCau(c, x.tu, x.tu.map(t => t[2])); else if (x.f) veCau(c, x.f); else c.textContent = x.w;
      $('#onnghia').textContent = x.m; $('#onf button').hidden = true; $('#ongo').disabled = true;
      if (nutBam) [...$('#onop').children].forEach(k => { const t = k.lastChild.textContent; k.classList.remove('sel'); if (t === x.m) k.classList.add('ok'); else if (k === nutBam) k.classList.add('no'); });
      const s = $('#onsau'); s.textContent = b.i + 1 < b.q.length ? 'Câu tiếp' : 'Xem kết quả'; s.focus({ preventScroll: true }); $('#onkq').scrollIntoView({ block: 'nearest' });
      b.i++; luuDo(); b.i--;                                          // thoát ngang thì lần sau vào thẳng câu kế tiếp
    });
  }
  function het() {
    const b = B, n = b.q.length, pt = Math.round(b.d / n * 100), hs = N.hs, k = 'on-' + b.set, h = hs.hoc[k] = hs.hoc[k] || {}, cu = h[b.de]; h[b.de] = Math.max(cu || 0, pt); hs.cau += n; hs.dung += b.d; const nx = N.tang({ dung: b.d, on: 1 }); N.luu(); N.diemDanh(true); ghi('vbon', null);
    dangLam(0); phan('onhet'); $('#onpt').textContent = b.d + ' / ' + n; $('#onhg').textContent = pt >= 90 ? 'Rất chắc rồi, sang đề khác được.' : pt >= 70 ? 'Khá ổn. Xem lại các câu sai bên dưới nhé.' : 'Nên xem lại các câu sai rồi làm lại đề này.'; for (const x of nx) $('#onhg').append(el('br'), 'Nhiệm vụ xong: ' + x);
    const o = $('#onsai'); o.textContent = ''; if (b.sai.length) { o.append(el('h2', '', 'Câu cần ôn lại')); const u = el('ul'); for (const x of b.sai) { const l = el('li'), d = el('div'), t = el('b'), g = el('button', 'nut', 'Nghe'); t.lang = x.lang; if (x.f) veCau(t, x.f); else t.textContent = x.w; d.append(t, el('i', '', x.m)); g.type = 'button'; g.onclick = () => docTu({ s: x.w, w: x.w, lang: x.lang, on: 1 }); l.append(d, g); u.append(l); } o.append(u); }
    scrollTo(0, 0); $('#onlam2').onclick = () => lam(b.de); $('#onkhac').onclick = () => { B = null; chon('de'); }; noi = null;
  }
  $('#onf').onsubmit = e => { e.preventDefault(); const t = $('#ongo').value.trim(); if (t) cham({ t }); };
  $('#ongo').onkeydown = e => { if (e.key === 'Enter' && !e.isComposing && e.keyCode !== 229) { e.preventDefault(); $('#onf').requestSubmit(); } };
  $('#ongo').oninput = () => { $('#onloi').textContent = ''; };
  addEventListener('keydown', e => { if (!/^[1-4]$/.test(e.key) || khoa || !B || $('#onlam').hidden || /INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return; const b = $('#onop').children[e.key - 1]; if (b && !$('#on').classList.contains('hidden')) b.click(); });
  $('#onnghe').onclick = () => nghe(); $('#oncham').onclick = () => nghe(.5);
  $('#onsau').onclick = () => { if (!B || $('#onkq').hidden) return; if (++B.i < B.q.length) cau(); else het(); };
  N.DI.on = () => { B = null; show('on'); chon('ng'); };
  $('#onve').onclick = () => { try { speechSynthesis.cancel(); } catch (_) { /* máy không có giọng đọc */ } noi = null; B = null; chon('ng'); scrollTo(0, 0); };
})();
