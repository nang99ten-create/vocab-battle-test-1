/* ĐỀ THI THỬ (nằm trong trang Ôn tập): 5 đề cho mỗi cấp độ, 40 câu, 25 phút, 4 phần Từ vựng, Ngữ pháp, Đọc, Nghe.
 * Làm như thi thật: không báo đúng sai từng câu, đi tới đi lui được, nộp bài mới chấm. Đạt khi đúng từ 60%.
 * Câu lấy từ kho của cấp độ đó, 5 đề không trùng câu nhau (trộn theo một mã cố định rồi cắt phần). Điểm lưu ở hs.hoc['thi-<cấp>'][đề]. */
window.ThiThu = (function () {
  'use strict';
  const N = window.__nha, { el, nut, doc, ghi } = N, TH = window.__th, P = document.querySelector('#onthi'), DE = 5, PHUT = 25, DAT = 60, KHOA = 'vbthi';
  const PHAN = [['tu', 'Từ vựng', 14], ['np', 'Ngữ pháp', 10], ['doc', 'Đọc', 8], ['nghe', 'Nghe', 8]], TONG = PHAN.reduce((a, x) => a + x[2], 0);
  let B = null, hen = 0, H = null;                       // B: bài đang làm { k, de, q, tl: đáp án đã chọn, i, het: giờ nộp }
  const xao = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  /* Trộn theo mã cố định: đề 1 của bạn cũng là đề 1 của người khác */
  function tron(a, ma) { let h = 2166136261; for (const c of ma) h = Math.imul(h ^ c.charCodeAt(0), 16777619); const r = () => { h = Math.imul(h ^ h >>> 15, 2246822507) + 0x6d2b79f5 | 0; return ((h ^ h >>> 13) >>> 0) / 4294967296; }; a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
  const cat = (a, de, n) => Array.from({ length: Math.min(n, a.length) }, (_, i) => a[(de * n + i) % a.length]);
  function dung(k, de) {
    const l = H.lang, V = window.TV, W = H.w0.map(m => H.W.get(m)), Q = [], them = (p, h, d) => Q.push({ p, h, ...d });
    const o = (dung, sai) => { const a = xao([dung, ...sai]); return { o: a, c: a.indexOf(dung) }; }, che = w => { const s = w.vd && V.cauTron(w.vd.f, l); if (!s) return ''; if (l !== 'en') return s.split(w.w).length === 2 ? s.replace(w.w, '（　）') : ''; const r = new RegExp('(^|[^a-z])' + w.w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '(?![a-z])', 'i'); return r.test(s) ? s.replace(r, '$1_____') : ''; };
    cat(tron(W, k + 'tu'), de, 14).forEach((w, i) => {
      const dien = i % 2 && che(w), s = H.K.saiTu(k, { w: w.w, m: w.n }, true, null, dien ? w.vd.m : ''), rieng = new Set([w.w, ...s.map(x => x.w)]).size === 4, c = rieng ? dien : ''; if (c) them('tu', 'Chọn từ điền vào chỗ trống', { d: c, dl: l, y: TH.nghiaKhuyet(w), l, ...o(w.w, s.map(x => x.w)), g: w.w + ': ' + w.n }); else if (i % 4 === 3 && rieng) them('tu', 'Từ nào có nghĩa này?', { d: w.n, dl: 'vi', l, ...o(w.w, s.map(x => x.w)), g: w.w + ': ' + w.n }); else them('tu', 'Từ này nghĩa là gì?', { d: w.w, dl: l, l: 'vi', ...o(w.n, s.map(x => x.m)), g: w.w + (w.r && w.r !== w.w ? ' (' + w.r + ')' : '') + ': ' + w.n });
    });
    const G = tron(H.g0.map(m => H.G.get(m)), k + 'np'), cd = G.flatMap(g => g.c.map(c => ({ g, c })));
    cat(cd, de, 10).forEach(({ g, c }, i) => { if (i % 2 && c.sai && c.sai.length === 3) them('np', 'Câu này nghĩa là gì?', { d: V.cauTron(c.f, l), dl: l, l: 'vi', ...o(c.m, c.sai), g: g.ten + ': ' + c.d }); else them('np', 'Mẫu này dùng khi nào?', { d: g.ten, dl: l, l: 'vi', ...o(c.d, H.K.saiNP(k, g, c).slice(0, 3).map(x => x.d)), g: V.cauTron(c.f, l) + ' ' + c.m }); });
    // đọc và nghe: câu ví dụ của từ; đáp án sai là nghĩa của câu khác dài gần bằng, không cùng ý
    const da = new Set(), C = W.filter(w => w.vd && w.vd.m.length > 8).map(w => ({ s: V.cauTron(w.vd.f, l), m: w.vd.m })).filter(x => !da.has(x.s) && da.add(x.s)), T = tron(C, k + 'cau'), dai = x => x.s.length, giua = [...T].sort((a, b) => dai(a) - dai(b))[T.length >> 1], D = T.filter(x => dai(x) >= dai(giua)), E = T.filter(x => dai(x) < dai(giua));
    const sai = x => { const r = []; for (const y of xao(T).sort((a, b) => Math.floor(Math.abs(a.m.length - x.m.length) / 5) - Math.floor(Math.abs(b.m.length - x.m.length) / 5))) { if (y !== x && y.m !== x.m && !r.includes(y.m) && !V.cungY(y.m, x.m)) r.push(y.m); if (r.length === 3) break; } return r; };
    for (const x of cat(D, de, 8)) them('doc', 'Đọc câu rồi chọn nghĩa đúng', { d: x.s, dl: l, l: 'vi', ...o(x.m, sai(x)), g: x.s + ' ' + x.m });
    for (const x of cat(E, de, 8)) them('nghe', 'Nghe câu rồi chọn nghĩa đúng', { n: x.s, l: 'vi', ...o(x.m, sai(x)), g: x.s + ' ' + x.m });
    return Q;
  }
  const ten = b => { const c = N.cap(b.k); return (c ? c.ten : '') + ', đề thi ' + (b.de + 1); }, luuDo = () => ghi(KHOA, B), dangDo = k => { const b = doc(KHOA, null); return b && b.q && (!k || b.k === k) ? b : null; };
  const hien = x => { for (const k of ['onchon', 'onlam', 'onhet', 'onthi']) document.getElementById(k).hidden = k !== x; document.body.classList.toggle('danglam', x === 'onthi' && !!B); };
  const doi = (P0, t) => { P0.textContent = ''; P0.append(el('p', 'nho', t)); };
  async function mo(k, de) {
    hien('onthi'); document.querySelector('#ont').textContent = 'Thi thử'; doi(P, 'Đang soạn đề…'); scrollTo(0, 0);
    try { H = await TH.moKho(k); } catch (_) { P.textContent = ''; P.append(el('p', 'loi', 'Chưa tải được đề. Kiểm tra mạng rồi thử lại nhé.'), nut('Thử lại', false, () => mo(k, de), 'nut chinh')); return; }
    if (P.hidden) return; B = { k, de, q: dung(k, de), tl: [], i: 0, het: Date.now() + PHUT * 6e4 }; luuDo(); cau();
  }
  function tiep() { B = dangDo(); if (!B) return; hien('onthi'); if (Date.now() >= B.het) return nop(1); cau(); }
  const nghe = (s, cham) => docTu({ s, w: s, lang: B.k.slice(0, 2), on: 1, khong: t => { const e = P.querySelector('.loi'); if (e) e.textContent = 'Máy này chưa có giọng đọc ' + t + '. Bạn đọc câu thay cho nghe nhé: ' + s; } }, cham);
  function dongHo() { clearInterval(hen); const v = () => { if (!B || P.hidden) return clearInterval(hen); const c = Math.max(0, B.het - Date.now()), e = P.querySelector('.thigio'); if (e) { e.textContent = Math.floor(c / 6e4) + ':' + String(Math.floor(c / 1000) % 60).padStart(2, '0'); e.classList.toggle('gap', c < 12e4); } if (!c) nop(1); }; hen = setInterval(v, 1000); v(); }
  function cau() {
    const b = B, q = b.q[b.i], n = b.q.length, xong = b.tl.filter(x => x != null).length; document.querySelector('#ont').textContent = ten(b); P.textContent = ''; try { speechSynthesis.cancel(); } catch (_) { /* máy không có giọng đọc */ }
    const m = el('div', 'thidau'), g = el('b', 'thigio'); m.append(el('span', '', PHAN.find(x => x[0] === q.p)[1] + ', câu ' + (b.i + 1) + '/' + n), g, nut('Nộp bài', false, () => hoiNop(), 'nut')); P.append(m);
    const O = el('div', 'thq'); O.append(el('h2', '', q.h)); if (q.d) { const d = el('div', 'thchu' + (q.d.length > 14 ? ' thicau' : '')), t = el('b', '', q.d); t.lang = q.dl; d.append(t); O.append(d); if (q.y) O.append(el('p', 'nho', q.y)); }
    if (q.n) { const a = el('div', 'hang giua'); a.append(nut('Nghe', false, () => nghe(q.n), 'nut chinh'), nut('Nghe chậm', false, () => nghe(q.n, .5), 'nut')); O.append(a, el('p', 'loi')); setTimeout(() => { if (B === b && b.q[b.i] === q && !P.hidden) nghe(q.n); }, 350); }
    const o = el('div', 'opts'); q.o.forEach((t, j) => { const x = el('button', 'opt' + (b.tl[b.i] === j ? ' sel' : '')), s = el('span', '', t); x.type = 'button'; s.lang = q.l; x.setAttribute('aria-pressed', b.tl[b.i] === j); x.append(el('b', '', j + 1), s); x.onclick = () => { b.tl[b.i] = j; luuDo(); [...o.children].forEach((c, z) => { c.classList.toggle('sel', z === j); c.setAttribute('aria-pressed', z === j); }); const i = b.i; setTimeout(() => { if (B === b && b.i === i && !P.hidden) { if (i + 1 < n) { b.i++; luuDo(); cau(); } else cau(); } }, 220); }; o.append(x); }); O.append(o); P.append(O);
    const h = el('div', 'hang thiduoi'), T = nut('Câu trước', false, () => { b.i--; luuDo(); cau(); }, 'nut'), S = b.i + 1 < n ? nut('Câu sau', false, () => { b.i++; luuDo(); cau(); }, 'nut') : nut('Nộp bài', false, () => hoiNop(), 'nut chinh'); T.disabled = !b.i; h.append(T, S); P.append(h);
    const L = el('details', 'thids'), s = el('summary', '', 'Đã trả lời ' + xong + '/' + n + ', xem danh sách câu'), D = el('div', 'thiso'); b.q.forEach((_, i) => { const x = nut(i + 1, false, () => { b.i = i; luuDo(); cau(); scrollTo(0, 0); }, (b.tl[i] != null ? 'co' : '') + (i === b.i ? ' day' : '')); x.setAttribute('aria-label', 'Câu ' + (i + 1) + (b.tl[i] != null ? ', đã trả lời' : ', chưa trả lời')); D.append(x); }); L.append(s, D); P.append(L); dongHo();
  }
  function hoiNop() { const c = B.q.length - B.tl.filter(x => x != null).length; if (!c) return nop(); TH.hop(d => { const h = el('div', 'hang'); d.append(el('h2', '', 'Nộp bài luôn?'), el('p', '', 'Còn ' + c + ' câu chưa trả lời, những câu đó tính là sai.')); const dong = () => document.querySelector('#dTh').close(); h.append(nut('Nộp bài', false, () => { dong(); nop(); }, 'nut chinh'), nut('Làm tiếp', false, () => { dong(); B.i = Math.max(0, B.q.findIndex((_, i) => B.tl[i] == null)); cau(); }, 'nut')); d.append(h); }); }
  function nop(hetGio) {
    clearInterval(hen); const b = B; if (!b) return; B = null; ghi(KHOA, null); const n = b.q.length, dg = b.q.map((q, i) => b.tl[i] === q.c), d = dg.filter(Boolean).length, pt = Math.round(d / n * 100), hs = N.hs, k = 'thi-' + b.k, h = hs.hoc[k] = hs.hoc[k] || {}; h[b.de] = Math.max(h[b.de] || 0, pt); hs.cau += n; hs.dung += d; const nv = N.tang({ dung: d, on: 1 }); N.luu(); N.diemDanh(true);
    hien('onthi'); document.querySelector('#ont').textContent = 'Kết quả'; P.textContent = ''; const dat = pt >= DAT; (dat ? SFX.ok : SFX.bad)(); const L = b.k.slice(0, 2);
    const ph = PHAN.map(([p, t]) => { const I = b.q.map((q, i) => i).filter(i => b.q[i].p === p), x = I.filter(i => dg[i]).length; return { t, x, n: I.length, pt: I.length ? x / I.length : 1 }; }), yeu = [...ph].sort((a, c) => a.pt - c.pt)[0], o = el('div', 'thuong'); o.append(el('div', 'big2', d + ' / ' + n), el('p', 'vang', dat ? 'Đạt, ' + pt + '%' : pt + '%, cần ' + DAT + '% để đạt'), el('p', '', (hetGio ? 'Hết giờ nên bài tự nộp. ' : '') + (yeu.pt < .9 ? 'Phần nên luyện thêm: ' + yeu.t + '.' : 'Cả 4 phần đều chắc.'))); for (const x of nv) o.append(el('p', 'vang', 'Nhiệm vụ xong: ' + x)); P.append(o);
    for (const x of ph) { const r = el('div', 'thd'), t = el('div', 'tien'), i = el('i'); i.style.width = x.pt * 100 + '%'; t.append(i); r.append(el('span', '', x.t), el('b', '', x.x + '/' + x.n), t); P.append(r); }
    const a = el('div', 'hang giua'); a.append(...(b.de + 1 < DE ? [nut('Đề tiếp theo', false, () => mo(b.k, b.de + 1), 'nut chinh')] : []), nut('Làm lại đề này', false, () => mo(b.k, b.de), 'nut'), nut('Về Ôn tập', false, () => N.DI.on(), 'nut')); P.append(a);
    const S = dg.map((x, i) => i).filter(i => !dg[i]); if (S.length) { P.append(el('h2', '', 'Câu sai')); const u = el('div', 'dsach'), ul = el('ul'); for (const i of S) { const q = b.q[i], l = el('li'), x = el('div'), t = el('b', '', q.d || q.n); t.lang = q.d ? q.dl : L; x.append(t, el('i', '', 'Đáp án đúng: ' + q.o[q.c]), el('i', '', b.tl[i] != null ? 'Bạn chọn: ' + q.o[b.tl[i]] : 'Bạn chưa trả lời')); l.append(x); ul.append(l); } u.append(ul); P.append(u); } scrollTo(0, 0);
  }
  addEventListener('keydown', e => { if (!B || P.hidden || e.ctrlKey || e.metaKey || e.altKey || document.querySelector('dialog[open]')) return; if (/^[1-4]$/.test(e.key)) { const x = P.querySelectorAll('.opt')[e.key - 1]; if (x) x.click(); } });
  const thoat = () => { clearInterval(hen); B = null; };  // rời trang: bài vẫn lưu, giờ vẫn chạy
  return { DE, PHUT, TONG, DAT, mo, tiep, dangDo, ten, thoat, dung: async (k, de) => { H = await TH.moKho(k); return dung(k, de); } };
})();
