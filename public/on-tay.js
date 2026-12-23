/* ÔN TỪ TỰ CHỌN trong Sổ từ, 3 bước: nhìn nghĩa chọn chữ, nhìn chữ gõ nghĩa tiếng Việt, nhìn nghĩa vẽ lại chữ (từ không có chữ Hán thì gõ lại). */
window.OnTay = (function () {
  'use strict';
  const N = window.__nha, { el, nut } = N, T = window.TuHoc, TR = window.TraTu, P = $('#thv'), HAN = /[\u4e00-\u9fff]/;
  let R = null, H = null, net = null;
  const xao = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const BUOC = () => ['Chọn chữ', 'Gõ nghĩa', H.lang === 'en' ? 'Gõ lại từ' : 'Vẽ lại chữ'];
  function batDau(ds, kho, set, xong) {
    H = kho; R = { ds, set, xong, b: 0, q: xao(ds).map(w => ({ w })), i: 0, dung: 0, tong: 0, sai: new Map() }; document.body.classList.add('danglam'); $('#thtab').hidden = $('#thng').hidden = true; $('#thdb').textContent = '';
    if (H.lang !== 'en' && ds.some(w => HAN.test(w.w))) TR.tai('net-' + H.lang).then(x => { net = x; }).catch(() => { }); cau();
  }
  const thoat = () => { const f = R && R.xong; R = null; document.body.classList.remove('danglam'); if (f) f(); };
  const noi = w => docTu({ s: w.s, w: w.s, lang: H.lang, on: 1 });
  const nghia = t => { const b = el('div', 'thchu'), x = el('b', '', t); x.lang = 'vi'; b.append(x); return b; };
  function khung(h, phu) {
    P.textContent = ''; $('#tht').textContent = 'Ôn từ đã chọn'; const m = el('div', 'meta'), b = el('div', 'pbar'), i = el('i'), S = el('ol', 'buoc3'); BUOC().forEach((t, k) => { const l = el('li', k < R.b ? 'xong' : k === R.b ? 'dang' : '', t); if (k === R.b) l.setAttribute('aria-current', 'step'); S.append(l); });
    m.append(el('span', '', 'Từ ' + Math.min(R.i + 1, R.q.length) + ' / ' + R.q.length)); i.style.width = R.i / R.q.length * 100 + '%'; b.append(i); const O = el('div', 'thq'); O.append(el('h2', '', h)); if (phu) O.append(el('p', 'nho', phu)); P.append(S, m, b, O); scrollTo(0, 0); return O;
  }
  function cau() { if (!R) return; if (R.i >= R.q.length) { if (++R.b > 2) return ket(); R.q = xao(R.ds).map(w => ({ w })); R.i = 0; } [chonChu, goNghia, vietChu][R.b](R.q[R.i].w); }
  /* chấm xong: hiện đủ chữ, cách đọc, âm Hán Việt, nghĩa, ví dụ. Sai thì hỏi lại ở cuối bước */
  function kq(w, muc, loi, them) {
    const q = R.q[R.i], dau = !q.lai; if (dau) { R.tong++; if (muc) R.dung++; else R.sai.set(w.m, w); } if (!muc && (q.lai || 0) < 2) R.q.push({ w, lai: (q.lai || 0) + 1 }); (muc ? SFX.ok : SFX.bad)();
    const r = el('div', 'thkq ' + (muc ? 'dung' : 'sai')), c = el('div', 'thchu'), x = el('b', '', w.w), h = H.lang === 'en' ? '' : TR.hanViet(w.w); x.lang = H.lang; c.append(x); if (w.r && w.r !== w.w) c.append(el('span', '', H.lang === 'en' ? '/' + w.r + '/' : w.r)); r.append(el('b', '', loi), c); if (h) r.append(el('p', 'hv', 'Hán Việt: ' + h)); r.append(el('p', 'nghia', w.n)); const v = w.vd; if (v) { TR.cau(r, v.f, H.lang, { tu: w.w, hoi: t => window.KhoLau && window.KhoLau.mo(t) }); r.append(el('p', 'nho', v.m)); }
    const a = el('div', 'hang'), t = nut('Tiếp', false, () => { R.i++; cau(); }, 'nut chinh'); a.append(t, nut('Nghe', false, () => noi(w), 'nut')); if (them) a.append(them); r.append(a); P.append(r); t.focus({ preventScroll: true }); r.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); noi(w);
  }

  /* ---------- bước 1: nhìn nghĩa, chọn chữ ---------- */
  function chonChu(w) {
    const O = khung(H.lang === 'en' ? 'Từ nào có nghĩa này?' : 'Chữ nào có nghĩa này?'); O.append(nghia(w.n)); let S3 = H.K.saiTu(R.set, { w: w.w, m: w.n }, true).map(x => x.w); if (HAN.test(w.w)) { const h = S3.filter(x => HAN.test(x)); if (h.length < 3) for (const y of xao([...H.W.values()])) { if (h.length > 2) break; if (HAN.test(y.w) && y.w !== w.w && !h.includes(y.w) && !T.dungNghia(y.n, w.n)) h.push(y.w); } S3 = h; }
    const o = el('div', 'opts chuto'); xao([w.w, ...S3.slice(0, 3)]).forEach((x, i) => { const b = el('button', 'opt'), s = el('span', '', x); b.type = 'button'; s.lang = H.lang; b.append(el('b', '', i + 1), s); b.onclick = () => { const d = x === w.w; o.querySelectorAll('button').forEach(y => { y.disabled = true; if (y.lastChild.textContent === w.w) y.classList.add('ok'); }); if (!d) b.classList.add('no'); kq(w, d ? 2 : 0, d ? 'Đúng rồi' : 'Chưa đúng, bạn chọn ' + x); }; o.append(b); }); O.append(o);
  }

  /* ---------- bước 2: nhìn chữ, gõ nghĩa tiếng Việt ---------- */
  function goNghia(w) {
    const O = khung('Từ này nghĩa là gì?', 'Gõ nghĩa tiếng Việt rồi nhấn Enter. Quên dấu vẫn được tính.'), c = el('div', 'thchu'), x = el('b', '', w.w); x.lang = H.lang; c.append(x); O.append(c);
    form(O, t => { const m = T.dungNghia(w.n, t); if (m) return kq(w, m, m > 1 ? 'Đúng rồi' : 'Gần đúng, nghĩa đầy đủ ở dưới'); const y = nut('Ý tôi cũng đúng', false, () => { if (!R.q[R.i].lai) { R.dung++; R.sai.delete(w.m); } R.q.pop(); R.i++; cau(); }, 'nut'); kq(w, 0, 'Chưa đúng, bạn gõ "' + t + '"', y); }, 'vi');
    O.append(nut('Chưa nhớ, xem nghĩa', false, () => kq(w, 0, 'Xem lại rồi lát nữa thử tiếp nhé'), 'chu'));
  }
  function form(O, xong, lang) { const f = el('form', 'thgo'), i = el('input'), b = el('button', 'nut chinh', 'Kiểm tra'); i.autocomplete = 'off'; i.autocapitalize = 'off'; i.spellcheck = false; i.enterKeyHint = 'done'; i.lang = lang; i.setAttribute('aria-label', 'Câu trả lời'); f.append(i, b); f.onsubmit = e => { e.preventDefault(); const t = i.value.trim(); if (!t) return; i.disabled = b.disabled = true; i.blur(); const c = f.nextElementSibling; if (c && c.classList.contains('chu')) c.remove(); xong(t, () => { i.disabled = b.disabled = false; i.select(); }); }; i.onkeydown = e => { if (e.key === 'Enter' && (e.isComposing || e.keyCode === 229)) e.stopPropagation(); }; O.append(f); setTimeout(() => i.focus({ preventScroll: true }), 60); return i; }

  /* ---------- bước 3: nhìn nghĩa, vẽ lại chữ ---------- */
  function vietChu(w) {
    const chu = H.lang === 'en' ? [] : [...w.w].filter(c => HAN.test(c));
    if (!chu.length || !net || chu.some(c => !net[c])) {      // từ tiếng Anh, từ chỉ có Kana, hoặc chưa tải được nét mẫu: gõ lại
      const O = khung(H.lang === 'en' ? 'Gõ từ tiếng Anh có nghĩa này' : 'Gõ cách đọc của từ có nghĩa này', H.lang === 'en' ? '' : H.lang === 'ja' ? 'Từ này viết bằng Kana. Nhập romaji hoặc Kana rồi nhấn Enter.' : 'Nhập pinyin hoặc chữ Hán rồi nhấn Enter.'); O.append(nghia(w.n));
      form(O, t => { const q = { w: w.w, r: w.r, lang: H.lang }, d = window.TV.dung(q, t) || (H.lang !== 'en' && window.TV.dungDoc(q, t)); kq(w, d ? 2 : 0, d ? 'Đúng rồi' : 'Chưa đúng, bạn gõ "' + t + '"'); }, H.lang); O.append(nut('Chưa nhớ, xem đáp án', false, () => kq(w, 0, 'Xem lại rồi lát nữa thử tiếp nhé'), 'chu')); return;
    }
    const O = khung('Vẽ chữ có nghĩa này', w.r && w.r !== w.w ? 'Cách đọc: ' + w.r : ''); O.append(nghia(w.n)); let k = 0, sai = 0, muc = 2, nhin = false;
    const O2 = el('div', 'chodien'), oC = []; for (const c of w.w) { const h = HAN.test(c), s = el('span', h ? 'o' : '', h ? '' : c); s.lang = H.lang; if (h) oC.push(s); O2.append(s); } O.append(O2);
    const B = bang(O), tb = el('p', 'tbve'), hang = el('div', 'cucu'); tb.setAttribute('role', 'status'); O.append(tb);
    const xem = nut('Nét mẫu', false, () => { nhin = true; muc = 1; B.mau(net[chu[k]]); tb.textContent = 'Vẽ đè lên nét mờ. Chữ này có ' + net[chu[k]].split(' ').length + ' nét. Chữ in: '; const ci = el('b', 'chuin', chu[k]); ci.lang = H.lang; tb.append(ci); }, 'nut'), kt = nut('Kiểm tra', false, () => { if (!B.net().length) { tb.textContent = 'Vẽ chữ vào ô ở trên đã nhé.'; return; } kt.disabled = true; tb.textContent = 'Đang nhận dạng…'; setTimeout(xet, 30); }, 'nut chinh');
    function xet() {
      if (!R) return; const c = chu[k], x = window.VeChu.cham(net, c, B.net()); kt.disabled = false; if (x && x.muc) {
        oC[k].textContent = c; oC[k].classList.add('co'); SFX.ok(); B.mau(net[c], 'dung'); tb.textContent = x.muc > 1 ? 'Đúng chữ ' + c + '.' : 'Gần đúng, máy nhận ra chữ ' + c + '.'; if (x.muc < 2 && muc > 1) muc = 1; if (++k < chu.length) { kt.disabled = xem.disabled = true; setTimeout(() => { if (!R) return; kt.disabled = xem.disabled = false; B.xoa(); nho(); tb.textContent = 'Chữ thứ ' + (k + 1) + ' trên ' + chu.length + '.'; }, 900); return; }
        hang.remove(); boqua.remove(); setTimeout(() => { if (R) kq(w, sai > 2 ? 0 : muc, sai > 2 ? 'Vẽ được rồi, lát nữa vẽ lại cho nhớ' : nhin ? 'Đúng, có xem nét mẫu' : 'Đúng rồi'); }, 500); return;
      }
      sai++; SFX.bad(); const thieu = x && x.thieu.length && x.thieu.length < x.soNet; B.mau(net[c], 'thieu', thieu ? x.thieu : []); tb.textContent = 'Chưa giống. ' + (x && x.giong ? 'Máy thấy giống chữ ' + x.giong + '. ' : '') + (thieu ? 'Nét đỏ là nét còn thiếu hoặc lệch nhiều.' : 'Bấm Nét mẫu để vẽ theo.');
    }
    const nho = () => oC.forEach((s, i) => s.classList.toggle('dang', i === k)); nho(); hang.append(nut('Xóa nét', false, () => B.lui(), 'nut'), nut('Xóa hết', false, () => { B.xoa(); tb.textContent = ''; }, 'nut'), xem, kt); const boqua = nut('Chưa nhớ, xem đáp án', false, () => { hang.remove(); boqua.remove(); kq(w, 0, 'Xem lại rồi lát nữa thử tiếp nhé'); }, 'chu'); O.append(hang, boqua);
    if (chu.length > 1) tb.textContent = 'Từ này có ' + chu.length + ' chữ Hán, vẽ lần lượt từng chữ.';
  }
  /* Bảng vẽ: ngón tay, bút hoặc chuột */
  function bang(O) {
    const c = el('canvas', 'bangve'), g = c.getContext('2d'); c.setAttribute('aria-label', 'Bảng vẽ chữ'); c.width = c.height = 640; O.append(c); let N1 = [], t = null, M = null, kieu = '', D = [];
    const K2 = (L, mau, day) => { g.strokeStyle = mau; g.lineWidth = day; g.lineCap = g.lineJoin = 'round'; for (const s of L) { window.VeChu.duong(g, s); g.stroke(); } };   // nét mẫu: thẳng, góc nhọn
    const nets = (L, mau, day) => { g.strokeStyle = mau; g.lineWidth = day; g.lineCap = g.lineJoin = 'round'; for (const s of L) { g.beginPath(); g.moveTo(s[0][0], s[0][1]); if (s.length < 2) g.lineTo(s[0][0] + .1, s[0][1]); for (let i = 1; i < s.length - 1; i++) g.quadraticCurveTo(s[i][0], s[i][1], (s[i][0] + s[i + 1][0]) / 2, (s[i][1] + s[i + 1][1]) / 2); if (s.length > 1) g.lineTo(s[s.length - 1][0], s[s.length - 1][1]); g.stroke(); } };
    function ve() {
      g.clearRect(0, 0, 640, 640); g.strokeStyle = '#4b3b62'; g.lineWidth = 2; g.setLineDash([10, 12]); g.beginPath(); g.moveTo(320, 0); g.lineTo(320, 640); g.moveTo(0, 320); g.lineTo(640, 320); g.stroke(); g.setLineDash([]);
      if (M) { const K = M.map(s => s.map(p => [40 + p[0] * 560, 40 + p[1] * 560])); if (kieu === 'thieu') K2(K.filter((_, i) => D.includes(i)), '#ff7d6b', 16); else if (kieu !== 'dung') K2(K, '#e4b95e73', 20); } nets(N1, kieu === 'dung' ? '#8fe8b6' : '#fff7e4', 18); if (M && kieu !== 'dung' && kieu !== 'thieu') M.forEach((s, i) => { g.fillStyle = '#ffd98a'; g.font = '700 24px sans-serif'; g.fillText(i + 1, 40 + s[0][0] * 560 - 22, 40 + s[0][1] * 560 - 6); });
    }
    const cho = e => { const r = c.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * 640, (e.clientY - r.top) / r.height * 640]; };
    c.onpointerdown = e => { if (e.button) return; e.preventDefault(); try { c.setPointerCapture(e.pointerId); } catch (_) { /* con trỏ đã rời */ } if (kieu === 'thieu' || kieu === 'dung') { M = null; kieu = ''; } t = [cho(e)]; N1.push(t); ve(); }; c.onpointermove = e => { if (!t) return; for (const x of e.getCoalescedEvents ? e.getCoalescedEvents() : [e]) { const p = cho(x), q = t[t.length - 1]; if (Math.hypot(p[0] - q[0], p[1] - q[1]) > 5) t.push(p); } ve(); }; c.onpointerup = c.onpointercancel = () => { t = null; }; ve();
    return { net: () => N1.filter(s => s.length > 1 || N1.length > 1), xoa: () => { N1 = []; M = null; kieu = ''; ve(); }, lui: () => { N1.pop(); if (kieu === 'thieu') { M = null; kieu = ''; } ve(); }, mau: (s, k, d) => { M = window.VeChu.giai(s); kieu = k || ''; D = d || []; if (!k) N1 = []; ve(); } };
  }

  function ket() {
    const b = R, S2 = [...b.sai.values()]; N.hs.cau += b.tong; N.hs.dung += b.dung; const nx = N.tang({ dung: b.dung }); N.luu(); P.textContent = ''; $('#tht').textContent = 'Ôn xong'; const o = el('div', 'thuong'); o.append(el('div', 'big2', b.dung + ' / ' + b.tong), el('p', '', 'đúng ngay lần đầu, qua cả 3 bước')); for (const x of nx) o.append(el('p', 'vang', 'Nhiệm vụ xong: ' + x)); P.append(o);
    if (S2.length) { P.append(el('h3', '', 'Từ nên ôn thêm')); const u = el('div', 'thso'); for (const w of S2) { const d = el('div', 'dg'), n = el('b', '', w.w); n.lang = H.lang; d.append(n, el('span', '', w.n), el('i', '', H.lang === 'en' ? '' : w.r)); u.append(d); } P.append(u); }
    const h = el('div', 'hang giua'); if (S2.length) h.append(nut('Ôn lại ' + S2.length + ' từ này', false, () => batDau(S2, H, b.set, b.xong), 'nut chinh')); h.append(nut('Về Sổ tay', false, thoat, S2.length ? 'nut' : 'nut chinh')); P.append(h); scrollTo(0, 0);
  }
  $('#thve').addEventListener('click', () => { if (R) { R = null; document.body.classList.remove('danglam'); } }, true);
  return { batDau, bang };
})();
