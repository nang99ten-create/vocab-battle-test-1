/* TRA TỪ dùng chung cho Tự học, Ôn tập và Tiểu Khô Lâu: âm Hán Việt, câu bấm được từng từ. Dữ liệu ở public/hoc/, chỉ tải khi cần. */
(function () {
  'use strict';
  const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; }, nho = {}, co = {};
  const tai = f => (nho[f] = nho[f] || fetch('/hoc/' + f + '.json').then(r => { if (!r.ok) throw new Error(f + ' ' + r.status); return r.json(); }).then(x => (co[f] = x), e => { delete nho[f]; throw e; }));
  const HAN = /[\u4e00-\u9fff]/;
  /* Âm Hán Việt của cả từ: ưu tiên từ có âm riêng (銀行 ngân hàng), còn lại ghép từng chữ. Chưa tải xong hoặc không có chữ Hán thì trả '' */
  function hanViet(w) {
    const D = co['han-viet']; if (!D || !HAN.test(w)) return ''; const o = [];
    for (let i = 0; i < w.length;) { let n = 0; for (let j = Math.min(w.length, i + 4); j > i + 1; j--) if (D.tu[w.slice(i, j)]) { o.push(D.tu[w.slice(i, j)]); n = j - i; break; } if (!n) { n = 1; const c = w[i], a = (w.length === 1 && D.tu[w]) || D.chu[c]; if (a) o.push(a); else if (c === '々' && o.length) o.push(o[o.length - 1]); } i += n; }
    return o.join(' ');
  }
  const nghe = (s, lang) => docTu({ s, w: s, lang, on: 1, ep: 1 });
  const nutNghe = (s, lang) => { const b = el('button', 'loa'); b.type = 'button'; b.setAttribute('aria-label', 'Nghe ' + s); b.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.500v5h3.500L12 18.500v-13L7.500 9.500zM15.500 9a4.200 4.200 0 0 1 0 6M18 6.500a8 8 0 0 1 0 11"/></svg>'; b.onclick = () => nghe(s, lang); return b; };
  /* Nghĩa của 1 từ trong câu -> [[gốc, cách đọc, nghĩa, ghi chú]] */
  async function nghia(t, lang) { const D = await tai('nghia-' + lang), k = lang === 'en' ? t.toLowerCase().replace(/’/g, "'") : t, v = D[k]; if (v) return v.split('~').map(x => x.split('|')); const T = await tai('tim-' + lang), x = T[k]; return x ? [[t, x[0][0], x[0][1], '']] : null; }
  function bang(P, t, lang, hoi) {                    // khung nghĩa nằm ngay dưới câu
    P.hidden = false; P.textContent = ''; P.append(el('p', 'nho', 'Đang tra…'));
    Promise.all([nghia(t, lang), lang === 'en' ? 0 : tai('han-viet').catch(() => 0)]).then(([V]) => {
      if (P.dataset.t !== t) return; P.textContent = '';
      if (!V) { P.append(el('p', '', 'Từ "' + t + '" chưa có trong bảng nghĩa.')); if (hoi) { const b = el('button', 'nut', 'Hỏi Tiểu Khô Lâu'); b.type = 'button'; b.onclick = () => hoi(t); P.append(b); } return; }
      for (const [g, r, n, c] of V) { const d = el('div', 'tr1'), b = el('b', '', g); b.lang = lang; d.append(b); if (r) d.append(el('span', 'doc', lang === 'en' ? '/' + r + '/' : r)); const h = lang === 'en' ? '' : hanViet(g); if (h) d.append(el('span', 'hv', h)); d.append(nutNghe(g, lang), el('p', '', n + (c ? ' (' + c + ')' : ''))); P.append(d); }
    }).catch(() => { P.textContent = ''; P.append(el('p', '', 'Chưa tải được nghĩa. Kiểm tra mạng rồi bấm lại nhé.')); });
  }
  /* Câu ví dụ: bấm vào từng từ để xem nghĩa. f: câu kèm cách đọc (Nhật, Trung) hoặc câu trơn (Anh) */
  function cau(cha, f, lang, o = {}) {
    const p = el('p', 'cauvd bam'), P = el('div', 'tracau'); p.lang = lang; P.hidden = true; P.setAttribute('aria-live', 'polite');
    const nut1 = (s, t) => { s.setAttribute('role', 'button'); s.tabIndex = 0; s.classList.add('tu1'); if (o.tu && (t === o.tu || (lang !== 'en' ? t.startsWith(o.tu.replace(/[ぁ-ゖ]+$/, '') || o.tu) : t.toLowerCase().startsWith(o.tu.toLowerCase())))) s.classList.add('chinh'); const mo = () => { const m = s.classList.contains('mo'); p.querySelectorAll('.mo').forEach(x => x.classList.remove('mo')); if (m) { P.hidden = true; P.dataset.t = ''; return; } s.classList.add('mo'); P.dataset.t = t; bang(P, t, lang, o.hoi); }; s.onclick = mo; s.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.stopPropagation(); mo(); } }; };
    if (lang === 'en') for (const t of f.match(/[A-Za-z][A-Za-z'’-]*|[^A-Za-z]+/g) || []) { if (/[A-Za-z]/.test(t)) { const s = el('span', '', t); nut1(s, t); p.append(s); } else p.append(t); }
    else { veCau(p, f); const T = f.split(' ').filter(Boolean).map(x => x.replace(/\[[^\]]*\]$/, '')).filter(x => !/^[。、，．！？!?,.：；」』”…]+$/.test(x)); [...p.children].forEach((s, i) => { if (T[i] && !/^[\s"'“”「」『』（）()・]+$/.test(T[i])) nut1(s, T[i]); }); }
    cha.append(p, P); return p;
  }
  window.TraTu = { tai, hanViet, nghia, cau, nutNghe, HAN };
})();
