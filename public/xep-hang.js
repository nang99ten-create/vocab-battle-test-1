/* BẢNG XẾP HẠNG TUẦN (trang Tiến độ). Đánh trùm nằm ở danh-trum.js.
 * Xếp hạng: số từ mới học trong tuần, máy chủ tự tính từ phần Tự học (tai-khoan.js, sự kiện xh:*). Nhóm bạn vào bằng mã 6 ký tự. */
(function () {
  'use strict';
  const N = window.__nha, { el, nut } = N;
  /* ---------- xếp hạng ---------- */
  let D = null, xem = 'tuan', lan = 0;
  const gui = (e, d) => new Promise(ok => { const h = setTimeout(() => ok({ loi: 'Mạng chậm quá, thử lại nhé.' }), 8000); S.emit(e, d || {}, x => { clearTimeout(h); ok(x || {}); }); });
  function ve(O, loi) {
    O.textContent = ''; const t = el('div', 'thk'); t.append(el('h2', '', 'Bảng xếp hạng tuần')); O.append(t);
    if (!N.tk) { O.append(el('p', '', 'Đăng nhập để thi xem tuần này ai học được nhiều từ mới hơn.'), nut('Đăng nhập', false, () => { N.di('home'); document.querySelector('#dTk').showModal(); }, 'nut')); return; }
    if (!D) { O.append(el('p', 'nho', loi || 'Đang tải…')); if (loi) O.append(nut('Thử lại', false, () => tai(O), 'nut')); return; }
    const z = el('div', 'chia'); for (const [k, a] of [['tuan', 'Tất cả'], ['nhom', 'Nhóm bạn']]) z.append(nut(a, xem === k, () => { xem = k; ve(O); })); O.append(z);
    const bang = L => { const o = el('ol', 'xhds'); for (const x of L) { const l = el('li', x.toi ? 'toi' : ''); l.append(el('b', '', x.h), el('span', '', x.ten + (x.toi ? ' (bạn)' : '')), el('i', '', x.n + ' từ')); o.append(l); } return o; };
    if (loi) O.append(el('p', 'loi', loi));
    if (xem === 'tuan') {
      if (!D.ds.length) O.append(el('p', '', 'Tuần này chưa ai học từ mới. Học một từ trong Tự học là bạn đứng đầu.')); else O.append(bang(D.ds)); if (D.toi && !D.ds.some(x => x.toi)) O.append(bang([D.toi])); if (!D.toi && D.ds.length) O.append(el('p', 'nho', 'Bạn chưa có từ mới nào tuần này.'));
      O.append(nut(D.an ? 'Hiện tên của tôi' : 'Ẩn tên của tôi', false, async () => { N.hs.an = D.an ? 0 : 1; N.luu(); setTimeout(() => tai(O), 400); }, 'chu'));
    } else if (D.nhom) {
      const h = el('div', 'hang'), c = nut('Chép mã', false, async () => { try { await navigator.clipboard.writeText(D.nhom.ma); c.textContent = 'Đã chép'; } catch (_) { prompt('Mã nhóm', D.nhom.ma); } }, 'nut'); h.append(el('span', '', 'Mã nhóm '), el('b', 'xhma', D.nhom.ma), c); O.append(h, bang(D.nhom.ds)); if (D.nhom.ds.length < 2) O.append(el('p', 'nho', 'Gửi mã này cho bạn bè để họ vào nhóm.')); O.append(nut('Rời nhóm', false, () => goi(O, 'xh:roi'), 'chu'));
    } else {
      const F = el('form', 'xhvao'), i = el('input'); i.maxLength = 6; i.placeholder = 'Mã nhóm, 6 ký tự'; i.setAttribute('aria-label', 'Mã nhóm'); i.autocapitalize = 'off'; i.autocomplete = 'off'; F.append(i, el('button', 'nut', 'Vào nhóm')); F.onsubmit = e => { e.preventDefault(); goi(O, 'xh:vao', { ma: i.value }); }; O.append(el('p', '', 'Chưa có nhóm. Tạo nhóm rồi gửi mã cho bạn, hoặc nhập mã bạn gửi.'), nut('Tạo nhóm', false, () => goi(O, 'xh:tao'), 'nut chinh'), F);
    }
    O.append(el('p', 'nho', 'Tính số từ mới học trong Tự học, bắt đầu lại vào Thứ Hai.'));
  }
  async function goi(O, e, d) { const x = await gui(e, d); if (x.ok) D = x; ve(O, x.loi); }
  async function tai(O) { const l = ++lan; if (!N.tk) { D = null; return ve(O); } const x = await gui('xh:xem'); if (l !== lan) return; if (x.ok) D = x; ve(O, x.ok ? '' : x.loi || 'Chưa tải được bảng xếp hạng.'); }
  window.XepHang = { gan: P => { const O = el('section', 'the xh'); P.append(O); ve(O); tai(O); } };

})();
