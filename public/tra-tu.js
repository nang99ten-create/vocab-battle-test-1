/* TRA TỪ dùng chung cho Tự học, Ôn tập và Tiểu Khô Lâu: âm Hán Việt, câu bấm được từng từ. Dữ liệu ở public/hoc/, chỉ tải khi cần. */
(function () {
  'use strict';
  const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; }, nho = {}, co = {};
  const BV = window.__bv || {}, url = p => '/' + p + '.json' + (BV[p] ? '?v=' + BV[p] : ''), tai = f => (nho[f] = nho[f] || fetch(url('hoc/' + f)).then(r => { if (!r.ok) throw new Error(f + ' ' + r.status); return r.json(); }).then(x => (co[f] = x), e => { delete nho[f]; throw e; }));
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
  async function nghiaGoc(t, lang, o) { const V = await nghia(t, lang), g = o.goc && o.goc[t]; if (V || !g) return V; const x = ((await nghia(g, lang)) || []).filter(v => { const k = v[0].replace(/[~〜～]/g, ''); return !(o.tru && (o.tru.includes(k) || k.includes(o.tru))); }); return x.length ? x : null; }   // câu có chỗ trống: phần chữ còn lại của từ thì tra theo từ đầy đủ, bỏ dòng làm lộ đáp án
  function bang(P, t, lang, hoi, o) {                 // khung nghĩa nằm ngay dưới câu
    P.hidden = false; P.textContent = ''; P.append(el('p', 'nho', 'Đang tra…'));
    Promise.all([nghiaGoc(t, lang, o), lang === 'en' ? 0 : tai('han-viet').catch(() => 0)]).then(([V]) => {
      if (P.dataset.t !== t) return; P.textContent = '';
      if (!V) { P.append(el('p', '', 'Từ "' + t + '" chưa có trong bảng nghĩa.')); if (hoi) { const b = el('button', 'nut', 'Hỏi Tiểu Khô Lâu'); b.type = 'button'; b.onclick = () => hoi(t); P.append(b); } return; }
      for (const [g, r, n, c] of V) { const d = el('div', 'tr1'), b = el('b', '', g); b.lang = lang; d.append(b); if (r) d.append(el('span', 'doc', lang === 'en' ? '/' + r + '/' : r)); const h = lang === 'en' ? '' : hanViet(g); if (h) d.append(el('span', 'hv', h)); d.append(nutNghe(g, lang), el('p', '', n + (c ? ' (' + c + ')' : ''))); P.append(d); }
    }).catch(() => { P.textContent = ''; P.append(el('p', '', 'Chưa tải được nghĩa. Kiểm tra mạng rồi bấm lại nhé.')); });
  }
  /* Câu ví dụ: bấm vào từng từ để xem nghĩa. f: câu kèm cách đọc (Nhật, Trung) hoặc câu trơn (Anh) */
  function cau(cha, f, lang, o = {}) {
    const p = el('p', 'cauvd bam'), P = el('div', 'tracau'); p.lang = lang; P.hidden = true; P.setAttribute('aria-live', 'polite');
    const nut1 = (s, t) => { s.setAttribute('role', 'button'); s.tabIndex = 0; s.classList.add('tu1'); if (o.tu && (t === o.tu || (lang !== 'en' ? t.startsWith(o.tu.replace(/[ぁ-ゖ]+$/, '') || o.tu) : t.toLowerCase().startsWith(o.tu.toLowerCase())))) s.classList.add('chinh'); const mo = () => { const m = s.classList.contains('mo'); p.querySelectorAll('.mo').forEach(x => x.classList.remove('mo')); if (m) { P.hidden = true; P.dataset.t = ''; return; } s.classList.add('mo'); P.dataset.t = t; bang(P, t, lang, o.hoi, o); }; s.onclick = mo; s.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.stopPropagation(); mo(); } }; };
    if (lang === 'en') for (const t of f.match(/[A-Za-z][A-Za-z'’-]*|[^A-Za-z]+/g) || []) { if (/[A-Za-z]/.test(t)) { const s = el('span', '', t); nut1(s, t); p.append(s); } else p.append(t); }
    else { veCau(p, f); const T = f.split(' ').filter(Boolean).map(x => x.replace(/\[[^\]]*\]$/, '')).filter(x => !/^[。、，．！？!?,.：；」』”…]+$/.test(x)); [...p.children].forEach((s, i) => { if (T[i] && !/^[\s"'“”「」『』（）()・_＿]+$/.test(T[i])) nut1(s, T[i]); }); }
    cha.append(p, P); return p;
  }
  /* Câu mẫu bỏ trống phần x (có thể chỉ là đuôi của 1 từ: 休みです bỏ です) -> { f: câu kèm cách đọc, goc: {phần còn lại: từ đầy đủ} } */
  function boTrong(f, x) {
    const W = window.TV.catTu(f), a = W.map(w => w[0]).join('').indexOf(x), z = a + x.length, o = [], goc = {}, R = (w, r) => (r && HAN.test(w) ? w + '[' + r + ']' : w); let i = 0, da = 0; if (a < 0) return { f, goc };
    for (const [w, r] of W) {
      const p = w.slice(0, Math.max(0, a - i)), s = w.slice(Math.min(w.length, Math.max(0, z - i))); i += w.length; if (p === w || s === w) { o.push(R(w, r)); continue; }
      const bo1 = w.slice(p.length), bo2 = w.slice(0, w.length - s.length); if (p) { o.push(R(p, r.endsWith(bo1) ? r.slice(0, r.length - bo1.length) : '')); goc[p] = w; } if (!da++) o.push('（　）'); if (s) { o.push(R(s, r.startsWith(bo2) ? r.slice(bo2.length) : '')); goc[s] = w; }
    } return { f: o.join(' '), goc };
  }
  /* Chữ Hán trong tên mẫu ngữ pháp mà bảng nghĩa không có đúng dạng đó */
  const DOC = Object.fromEntries('終わる おわる,対して たいして,関して かんして,関する かんする,比べて くらべて,従って したがって,決まっている きまっている,向き むき,通じて つうじて,通して とおして,加えて くわえて,問わず とわず,伴って ともなって,応じて おうじて,基づいて もとづいて,反して はんして,沿って そって,除いて のぞいて,先立って さきだって,限らない かぎらない,限らず かぎらず,限って かぎって,過ぎない すぎない,越した こした,思ったら おもったら,抜く ぬく,抜き ぬき,済む すむ,禁じ きんじ,至る いたる,至って いたって,相まって あいまって,踏まえて ふまえて,余儀なく よぎなく,極み きわみ,至り いたり,極まる きわまる,当たらない あたらない,難くない かたくない,堪える たえる,堪えない たえない,言わせれば いわせれば,得ない えない,得る える,機に きに,向けて むけて,際して さいして,即して そくして'.split(',').map(x => x.split(' ')));
  /* Ghi cách đọc lên chữ Hán trong 1 mẩu chữ rời (đáp án, tên mẫu): 全然ない -> 全然[ぜんぜん] ない. Không chắc thì để nguyên chữ */
  async function ghepDoc(t, lang) {
    if (lang === 'en' || !HAN.test(t)) return ''; const D = await tai('nghia-' + lang), o = []; let k = '';
    for (let i = 0; i < t.length;) { let n = 0; if (HAN.test(t[i])) for (let j = Math.min(t.length, i + 6); j > i && !n; j--) { const w = t.slice(i, j), v = lang === 'ja' && DOC[w] ? [w, DOC[w]] : D[w] && D[w].split('~')[0].split('|'); if (v && v[0] === w && v[1]) { if (k) o.push(k); k = ''; o.push(w + '[' + v[1] + ']'); n = j - i; } } if (!n) { k += t[i]; n = 1; } i += n; } if (k) o.push(k); return o.join(' ');
  }
  /* Ghi cách đọc lên trên các ô chữ rời khi xếp câu. f: câu gốc kèm cách đọc */
  function docO(b, w, f, lang) { if (lang === 'en' || !HAN.test(w)) return b; const x = window.TV.catTu(f).find(y => y[0] === w), r = (x && x[1]) || docKho(w); if (r) b.dataset.doc = r; return b; }
  const docKho = w => { const H = window.__th && window.__th.H, m = H && H.theoW && H.theoW.get(w); return m ? H.W.get(m[0]).r : ''; };   // ô nhiễu không có trong câu: lấy cách đọc trong kho từ
  window.TraTu = { co: f => co[f], url, docO, boTrong, ghepDoc, tai, hanViet, nghia, cau, nutNghe, HAN };
})();
