/* TRA TỪ NGAY TRONG "SỐNG Ở NHẬT"
 * - Mỗi câu tiếng Nhật được cắt sẵn thành từ (nhat-tu.js). Chạm một từ là hiện cách đọc, nghĩa và nút nghe.
 * - Từ nằm trong nút trả lời: bật "Tra từ" (phím T) rồi chạm, hoặc bấm chuột phải, hoặc nhấn giữ trên điện thoại.
 * - Sổ tay có ô tìm từ: gõ chữ Nhật hoặc tiếng Việt, có dấu hay không dấu đều được.
 * NhatTra(X) trả { chuCau, gan, dong, nutBat, bat, tim }. X: { O(), el, nut, noi, luu(w, r, n), TH } */
window.NhatTra = function (X) {
  'use strict'; const { el, nut, noi } = X, T = window.NhatTu; let bat = 0, hop = null, dang = null; const NUT = new Set(), GAN = [];

  /* dựng một câu {漢字|かな} thành các từ chạm được */
  function chuCau(e, s, ten) {
    const U = []; for (const p of s.split(/(\{[^{}]+\})/)) { const m = /^\{([^|]+)\|([^}]+)\}$/.exec(p); if (m) U.push({ t: m[1], r: m[2], n: [...m[1]].length }); else for (const c of p) U.push({ t: c, n: 1 }); }
    const them = (h, u) => { if (u.r) { const r = el('ruby', '', u.t); r.append(el('rt', '', u.r)); h.append(r); } else if (h.lastChild && h.lastChild.nodeType === 3) h.lastChild.data += u.t; else h.append(u.t); };
    if (!T) { for (const u of U) them(e, u); return e; } const ranh = []; let a = 0; for (const u of U) { ranh[a] = 1; a += u.n; } ranh[a] = 1; let u = 0, q = 0, p = 0; const tron = U.map(x => x.t).join(''), hoi = /^「(.+?)」って、ベトナム語で/.exec(tron), an = hoi ? [...hoi[1]].length + 1 : 0; /* từ đang bị hỏi thì không cho tra, tra là lộ đáp án */
    for (const [n, i, f] of T.cat(tron, ranh, ten)) { p += n; if (q >= p) continue; const h = i < 0 || p <= an ? e : el('span', 'snw'); let mat = ''; while (u < U.length && q < p) { them(h, U[u]); mat += U[u].t; q += U[u].n; u++; } if (h !== e) { h.dataset.i = i; h.dataset.s = mat; if (f >= 0) h.dataset.f = f; e.append(h); } }
    while (u < U.length) them(e, U[u++]); return e;
  }

  const dong = () => { if (hop) { hop.remove(); hop = null; } if (dang) { dang.classList.remove('dang'); dang = null; } };
  const tuNguPhap = d => /^(\(|đánh dấu|nêu chủ đề)/.test(d.n) || (d.w.length < 2 && !/[一-龠々]/.test(d.w));
  function mo(w) {
    const d = T.T[+w.dataset.i]; if (!d) return; dong(); dang = w; w.classList.add('dang'); const O = X.O(); hop = el('div', 'sntra'); const t = el('div', 'sntrat'), b = el('b', '', d.w); b.lang = 'ja'; t.append(b); if (d.r !== d.w) { const r = el('span', '', d.r); r.lang = 'ja'; t.append(r); }
    const ng = nut('♪', () => noi(d.r || d.w, 1), 'snloa'), dg = nut('×', dong, 'snloa'); ng.setAttribute('aria-label', 'Nghe từ này'); dg.setAttribute('aria-label', 'Đóng'); t.append(ng, dg); hop.append(t, el('p', '', d.n)); const f = w.dataset.f, s = w.dataset.s; if (s !== d.w) { const g = el('small'); const j = el('span', '', s); j.lang = 'ja'; g.append('Trong câu: ', j, f != null ? ` (${T.F[+f]})` : ''); hop.append(g); }
    if (!tuNguPhap(d)) { X.luu(d.w, d.r, d.n); GAN.unshift(d); if (GAN.length > 30) GAN.pop(); } O.append(hop); const R = O.getBoundingClientRect(), q = w.getBoundingClientRect(), c = hop.offsetWidth, h = hop.offsetHeight, tren = q.top - R.top - h - 9; hop.style.left = Math.max(8, Math.min(R.width - c - 8, q.left - R.left + q.width / 2 - c / 2)) + 'px'; hop.style.top = (tren > 6 ? tren : Math.min(R.height - h - 8, q.bottom - R.top + 9)) + 'px'; noi(d.r || d.w, 1);
  }

  const veNut = () => { for (const b of [...NUT]) { if (!b.isConnected && b._da) { NUT.delete(b); continue; } if (b.isConnected) b._da = 1; b.textContent = X.phimN(bat ? 'Đang tra từ (T)' : 'Tra từ (T)'); b.setAttribute('aria-pressed', !!bat); } X.O().classList.toggle('sntrabat', !!bat); };
  const doi = v => { bat = v == null ? +!bat : v; if (!bat) dong(); veNut(); };
  function nutBat() { const b = nut('', () => doi(), 'snphu'); NUT.add(b); veNut(); return b; }
  /* nghe chạm trên cả màn game: chặn trước khi nút trả lời nhận được */
  function gan(nghe) {
    const O = X.O(), tim9 = e => (e.target.closest ? e.target.closest('.snw') : null);
    nghe(O, 'click', e => { if (hop && hop.contains(e.target)) return; const w = tim9(e); if (w) { const b = w.closest('button'); if (!b || bat) { e.preventDefault(); e.stopPropagation(); if (w === dang) dong(); else mo(w); return; } } else if (bat && e.target.closest('.snvo4 button, .sntchon button')) { e.preventDefault(); e.stopPropagation(); return; } dong(); }, true);
    nghe(O, 'contextmenu', e => { const w = tim9(e); if (w) { e.preventDefault(); mo(w); } }, true);
  }

  /* ô tìm từ trong Sổ tay: bảng của game trước, rồi tới sổ từ N5 đến N1 của web */
  let KHO = [], tai = null; const daCo = new Set();
  const taiHet = moi => tai || (tai = (async () => { for (const k of ['ja-n5', 'ja-n4', 'ja-n3', 'ja-n2', 'ja-n1']) { try { const K = await X.TH.moKho(k); for (const [m, w] of K.W) if (m[0] === 't' && w.w && w.n && !daCo.has(w.w + w.r)) { daCo.add(w.w + w.r); KHO.push({ w: w.w, r: w.r || w.w, n: w.n, c: k.slice(3).toUpperCase() }); } } catch (e) { tai = null; } moi(); } })());
  function tim(n) {
    const o = el('input', 'sntim'), kq = el('ul', 'sntu'), g = el('p'); o.type = 'search'; o.placeholder = 'Gõ chữ Nhật hoặc tiếng Việt, ví dụ: 駅, ねこ, con mèo'; o.setAttribute('aria-label', 'Tìm từ'); o.autocomplete = 'off'; o.maxLength = 40;
    const hang = d => { const l = el('li'), b = el('b', '', d.w); b.lang = 'ja'; l.append(nut('♪', () => noi(d.r || d.w, 1), 'snloa'), b, d.r && d.r !== d.w ? el('span', '', d.r) : '', d.c ? el('em', '', d.c) : '', el('p', '', d.n)); return l; };
    const ve = () => { if (!kq.isConnected && kq._da) return; kq._da = 1; const q = o.value.trim(), D = q ? T.tim(q, KHO, 60) : GAN.filter((d, i) => GAN.indexOf(d) === i); kq.textContent = ''; for (const d of D) kq.append(hang(d)); g.textContent = q ? (D.length ? `${D.length} từ khớp` : tai ? 'Không thấy từ này. Thử gõ ngắn hơn hoặc gõ bằng chữ hiragana.' : 'Đang tìm…') : D.length ? 'Từ bạn vừa tra:' : 'Trong lúc nói chuyện, chạm vào từ nào trong câu cũng hiện cách đọc và nghĩa. Muốn tìm từ khác thì gõ vào ô trên.'; };
    let h = 0; o.addEventListener('input', () => { clearTimeout(h); h = setTimeout(() => { ve(); taiHet(ve); }, window.__sndung ? 0 : 120); }); o.addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Escape') o.blur(); }); n.append(o, g, kq); ve(); if (!matchMedia('(pointer:coarse)').matches) setTimeout(() => o.isConnected && o.focus(), 30);
  }
  return { chuCau, gan, dong, nutBat, doi, tim, get bat() { return bat; }, get mo() { return !!hop; } };
};
