/* TIỂU KHÔ LÂU: dán từ vào là có nghĩa. Tra kho của game trước (có ngay, không tốn lượt), rồi mới hỏi AI (/hoi-ai, chạy trên Cloudflare Workers AI). */
window.KhoLau = (function () {
  'use strict';
  const { el, nut, doc, ghi } = window.__nha, TR = window.TraTu, HAN = /[\u4e00-\u9fff々]/, KANA = /[ぁ-ゖァ-ヺー]/, A = '/sprites/chung/tieu-kho-lau.webp?v=2', A2 = '/sprites/chung/tieu-kho-lau-nho.webp?v=2', TENC = { ja: '', zh: 'HSK ', en: 'TOEIC ' }, ten = (l, c) => (l === 'ja' ? c.toUpperCase() : TENC[l] + c.replace('t', ''));
  let hoi = [], ban = false;                             // hoi: vài lượt gần nhất gửi kèm để AI hiểu câu hỏi nối tiếp
  const B = el('button', 'klnut'), D = el('dialog', 'klhop'); B.type = 'button'; B.setAttribute('aria-label', 'Hỏi Tiểu Khô Lâu về từ vựng'); { const i = el('img'); i.src = A2; i.alt = ''; i.width = i.height = 64; B.append(i, el('span', '', 'Hỏi từ')); }
  const dau = el('div', 'kldau'), L = el('div', 'klds'), F = el('form', 'klgo'), O = el('textarea'), G = el('button', 'nut chinh', 'Gửi'), hinh = el('img'); hinh.alt = ''; hinh.width = 88; hinh.height = 78; { const t = el('div'), x = nut('Đóng', false, () => D.close(), 'nut'); t.append(el('h2', '', 'Tiểu Khô Lâu'), el('p', '', 'Dán từ tiếng Nhật, Trung hoặc Anh vào đây')); dau.append(hinh, t, x); }
  O.rows = 1; O.maxLength = 400; O.placeholder = 'Ví dụ: 文章, 水, 银行, delay'; O.setAttribute('aria-label', 'Từ hoặc câu muốn hỏi'); O.enterKeyHint = 'send'; F.append(O, G); L.setAttribute('role', 'log'); L.setAttribute('aria-live', 'polite'); D.setAttribute('aria-label', 'Tiểu Khô Lâu'); D.append(dau, L, F); document.body.append(B, D);
  /* ---------- tắt tạm nút khi vướng màn hình: dấu × trên nút, chọn tắt bao lâu. vbkl = giờ hiện lại (ms), -1 là tắt tới khi bật lại ---------- */
  const X = el('button', 'klx', '×'), M9 = el('div', 'klan'); X.type = 'button'; X.setAttribute('aria-label', 'Tạm ẩn Tiểu Khô Lâu'); X.setAttribute('aria-expanded', 'false'); M9.hidden = true; M9.setAttribute('role', 'group'); M9.setAttribute('aria-label', 'Ẩn Tiểu Khô Lâu trong bao lâu'); document.body.append(X, M9);
  let hen = 0; const dongM = () => { M9.hidden = true; X.setAttribute('aria-expanded', 'false'); };
  const xetAn = () => { clearTimeout(hen); const t = doc('vbkl', 0), con = t < 0 ? 1 : t - Date.now(); document.body.classList.toggle('ankl', con > 0); if (t > 0 && con > 0) hen = setTimeout(xetAn, Math.min(con + 50, 2e9)); };
  const an = t => { ghi('vbkl', t); dongM(); xetAn(); if (window.__th && window.__th.veLai) window.__th.veLai(); }, hetNgay = () => { const d = new Date(); d.setHours(24, 0, 0, 0); return d.getTime(); };
  M9.append(el('p', '', 'Ẩn Tiểu Khô Lâu')); for (const [t, f] of [['15 phút', () => Date.now() + 9e5], ['1 giờ', () => Date.now() + 36e5], ['Hết hôm nay', hetNgay], ['Tới khi tôi bật lại', () => -1]]) M9.append(nut(t, false, () => an(f()), 'nut'));
  X.onclick = e => { e.stopPropagation(); M9.hidden = !M9.hidden; X.setAttribute('aria-expanded', String(!M9.hidden)); if (!M9.hidden) M9.querySelector('button').focus({ preventScroll: true }); };
  document.addEventListener('click', e => { if (!M9.hidden && !M9.contains(e.target)) dongM(); }); addEventListener('keydown', e => { if (e.key === 'Escape' && !M9.hidden) { dongM(); X.focus(); } }); addEventListener('storage', e => { if (e.key === 'vbkl') xetAn(); }); xetAn();
  const cuon = () => { L.scrollTop = L.scrollHeight; }, tin = (ai, x) => { const d = el('div', 'kl1 ' + (ai ? 'kl' : 'toi')); if (typeof x === 'string') d.textContent = x; else if (x) d.append(x); L.append(d); cuon(); return d; };
  const lauNay = () => { if (window.__nha.hs && document.body.dataset.man === 'th') return (document.querySelector('#thng [aria-pressed=true]') || {}).textContent || ''; return ''; };

  /* ---------- đoán ngôn ngữ và tách từ ---------- */
  const ngu = t => (KANA.test(t) ? 'ja' : HAN.test(t) ? '' : /^[a-z' -]+$/i.test(t) ? 'en' : null);   // '' = chữ Hán, chưa rõ Nhật hay Trung; null = tiếng Việt hoặc chữ khác
  const uuTien = () => { const s = lauNay(), n = (window.__nha.hs || {}).ngon || []; return /Nhật/.test(s) ? 'ja' : /Trung/.test(s) ? 'zh' : n.includes('ja') && !n.includes('zh') ? 'ja' : n.includes('zh') && !n.includes('ja') ? 'zh' : 'ja'; };
  async function tim(t) {                              // -> {lang, w, x: [[đọc, nghĩa, cấp]]} hoặc null
    const g = ngu(t); if (g === null) return null; const thu = g ? [g] : uuTien() === 'zh' ? ['zh', 'ja'] : ['ja', 'zh'], ra = []; for (const l of thu) { const K = await TR.tai('tim-' + l), k = l === 'en' ? t.toLowerCase() : t; let x = K[k], w = t; if (!x) { const N = await TR.nghia(t, l).catch(() => null); if (N && N.length === 1) { w = N[0][0]; x = K[l === 'en' ? w.toLowerCase() : w] || [[N[0][1], N[0][2], '']]; } } if (x) ra.push({ lang: l, w, x }); }
    return ra.length ? ra : null;
  }
  async function catCau(t) {                           // câu dài chữ Hán, Kana không có dấu cách: tách theo từ dài nhất có trong kho
    const l = KANA.test(t) ? 'ja' : uuTien() === 'ja' && !/[们这说个吗么]/.test(t) ? 'ja' : 'zh', K = await TR.tai('tim-' + l), N = await TR.tai('nghia-' + l), o = []; for (let i = 0; i < t.length;) { let n = 0; for (let j = Math.min(t.length, i + 8); j > i; j--) { const s = t.slice(i, j); if (HAN.test(s) || s.length > 2 ? K[s] || N[s] : 0) { o.push(s); n = j - i; break; } } i += n || 1; } return [...new Set(o)].slice(0, 12);
  }
  /* ---------- thẻ nghĩa lấy từ kho ---------- */
  let tv = null; const luat = () => (tv = tv || (window.TV ? Promise.resolve() : new Promise((ok, loi) => { const s = document.createElement('script'); s.src = '/tu-vung-web.js' + ((window.__bv || {})['tu-vung-web'] ? '?v=' + window.__bv['tu-vung-web'] : ''); s.onload = ok; s.onerror = loi; document.head.append(s); })));
  async function the({ lang, w, x }) {
    const d = el('div', 'klthe'), h = el('div', 'kltu'), b = el('b', '', w); b.lang = lang; if (lang !== 'en') await TR.tai('han-viet').catch(() => 0); h.append(b); if (x[0][0] && x[0][0] !== w) h.append(el('span', 'doc', lang === 'en' ? '/' + x[0][0] + '/' : x[0][0])); h.append(TR.nutNghe(w, lang)); d.append(h); const v = lang === 'en' ? '' : TR.hanViet(w); if (v) d.append(el('p', 'hv', 'Hán Việt: ' + v));
    for (const y of x) { const p = el('p', 'nghia', y[1]); if (x.length > 1 && y[0] !== x[0][0]) p.prepend(y[0] + ': '); d.append(p); } const c = x.map(y => y[2]).find(Boolean); d.append(el('small', '', { ja: 'Tiếng Nhật', zh: 'Tiếng Trung', en: 'Tiếng Anh' }[lang] + (c ? ', cấp ' + ten(lang, c) : '')));
    if (c) try { await luat(); const V = await TR.tai(lang + '-' + c), y = x.map(y => V.vd[window.TV.ma(w, y[1])] || V.vd[window.TV.ma(w[0].toUpperCase() + w.slice(1), y[1])]).find(Boolean); if (y) { const o = el('div', 'vd'); TR.cau(o, y[0], lang, { tu: w, hoi: t => gui(t) }); o.append(el('p', 'nho', y[1])); d.append(o); } } catch (_) { /* thiếu ví dụ cũng không sao */ }
    return d;
  }
  /* ---------- hỏi AI ---------- */
  async function hoiAI(t, bam, kho) {
    const d = tin(1, ''); d.classList.add('cho'); d.append(el('span', '', 'Đang nghĩ…')); cuon();
    try {
      const r = await fetch('/hoi-ai', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ q: t, truoc: hoi.slice(-4), hoc: lauNay(), kho: kho || '' }) }), x = await r.json().catch(() => ({})); d.classList.remove('cho'); d.textContent = '';
      if (!r.ok || !x.a) { d.append(el('p', '', { nhanh: 'Từ từ thôi, đợi nửa phút rồi hỏi tiếp nhé.', het: 'Hôm nay hết lượt hỏi AI rồi, 7 giờ sáng mai có lại. Tra nghĩa từ vựng thì vẫn dùng được.', dai: 'Câu này dài quá, chia nhỏ ra giúp tớ nhé.' }[x.loi] || 'Phần giải thích bằng AI đang nghỉ. Dán từng từ vào thì tớ vẫn tra nghĩa được.')); return cuon(); }
      for (const s of x.a.replace(/\*\*|__|^#+\s*/gm, '').split(/\n+/)) if (s.trim()) d.append(el('p', '', s.trim().replace(/^[-*•]\s+/, '• '))); d.append(el('small', '', 'AI trả lời, đôi khi có thể sai')); hoi.push([t.slice(0, 200), x.a.slice(0, 500)]); hoi = hoi.slice(-4);
    } catch (_) { d.classList.remove('cho'); d.textContent = 'Mất mạng rồi, thử lại sau nhé.'; } finally { if (bam) bam.disabled = false; cuon(); }
  }
  /* ---------- nhận câu hỏi ---------- */
  async function gui(t) {
    t = String(t || '').trim().slice(0, 400); if (!t || ban) return; if (!D.open) mo(); ban = G.disabled = true; tin(0, t); O.value = ''; cao(); const d = tin(1, ''); d.classList.add('cho'); d.append(el('span', '', 'Đang tra…'));
    try {
      let M = t.split(/[\n,，、;；/|\t]+/).map(x => x.trim().replace(/^[\d.)\-•*\s]+(?=\D)|[。.!！?？"“”「」]+$/g, '')).filter(Boolean), tuDo = 0;
      if (M.length === 1 && ngu(M[0]) !== null) { const x = await tim(M[0]); if (!x) { if (HAN.test(M[0]) || KANA.test(M[0])) { tuDo = 1; M = await catCau(M[0].replace(/\s/g, '')); } else if (/\s/.test(M[0])) { tuDo = 1; M = [...new Set(M[0].split(/\s+/))].filter(w => w.length > 2); } } }
      const K = []; for (const m of [...new Set(M)].slice(0, 15)) { const x = m.length < 40 ? await tim(m) : null; if (x) K.push(...(x.length > 1 && M.length > 2 ? x.slice(0, 1) : x)); }
      d.remove(); const viet = ngu(t) === null && !K.length;
      if (K.length) { if (tuDo) tin(1, 'Trong câu này có những từ sau:'); for (const k of K) tin(1, await the(k)); }
      const con = M.filter(m => !K.some(k => k.w.toLowerCase() === m.toLowerCase())); ban = false; G.disabled = false;
      const kho = K.map(k => k.w + ' ' + (k.lang === 'en' ? (k.x[0][0] ? '/' + k.x[0][0] + '/' : '') : '(' + (k.x[0][0] || k.w) + ')') + ': ' + k.x.map(y => y[1]).join('; ')).join('\n').slice(0, 700); if (viet || !K.length || tuDo) return hoiAI(tuDo && K.length ? 'Dịch và giải thích ngắn câu này: ' + t : t, null, kho); const b = nut(K.length > 1 ? 'Giải thích thêm các từ này' : 'Giải thích thêm và đặt câu', false, e => { e.currentTarget.disabled = true; hoiAI('Giải thích thêm cách dùng và đặt câu ví dụ với: ' + t, e.currentTarget, kho); }, 'nut'); const o = tin(1, b); o.classList.add('trong'); if (con.length && M.length > 1 && K.length < M.length) { const c = con.filter(m => !K.some(k => k.w === m)); if (c.length) tin(1, 'Chưa có trong kho: ' + c.join(', ') + '. Bấm Giải thích thêm để hỏi AI.'); }
    } catch (_) { d.remove(); tin(1, 'Chưa tải được dữ liệu. Kiểm tra mạng rồi thử lại nhé.'); } finally { ban = false; G.disabled = false; cuon(); }
  }
  const cao = () => { O.style.height = 'auto'; O.style.height = Math.min(120, O.scrollHeight + 2) + 'px'; };
  function mo(t) { if (!D.open) { hinh.src = A; D.showModal(); if (!L.children.length) { tin(1, 'Chào bạn, tớ là Tiểu Khô Lâu. Dán từ vựng vào, mỗi từ một dòng hoặc cách nhau bằng dấu phẩy, tớ cho nghĩa, cách đọc, âm Hán Việt và câu ví dụ.'); const o = tin(1, el('div', 'hang')); o.classList.add('trong'); for (const x of ['文章', '银行', 'delay']) o.firstChild.append(nut(x, false, () => gui(x), 'nut')); } if (!t && matchMedia('(pointer:fine)').matches) O.focus(); } if (t) gui(t); }
  B.onclick = () => mo(); F.onsubmit = e => { e.preventDefault(); gui(O.value); }; O.oninput = cao; O.onkeydown = e => { if (e.key === 'Enter' && !e.shiftKey && !e.isComposing && e.keyCode !== 229) { e.preventDefault(); gui(O.value); } }; D.onclick = e => { if (e.target === D) D.close(); };
  return { mo, gui, hien: () => an(0), dangAn: () => { const t = doc('vbkl', 0); return t < 0 ? 'tới khi bạn bật lại' : t > Date.now() ? 'tới ' + new Date(t).toLocaleTimeString('vi', { hour: '2-digit', minute: '2-digit' }) : ''; } };
})();
