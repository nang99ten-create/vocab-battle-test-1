/* BẢNG XẾP HẠNG TUẦN (trang Tiến độ) và ĐẤU TRÙM (trang Thi đấu).
 * Xếp hạng: số từ mới học trong tuần, máy chủ tự tính từ phần Tự học (tai-khoan.js, sự kiện xh:*). Nhóm bạn vào bằng mã 6 ký tự.
 * Đấu trùm: hỏi đúng những từ bạn hay sai ở cấp đang học. Thắng được 100 điểm, mỗi ngày một lần.
 * MOI_NGAY = true: ngày nào cũng mở. Đổi thành false thì chỉ mở Thứ Bảy, Chủ Nhật, thưởng mỗi cuối tuần một lần. */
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

  /* ---------- đấu trùm ---------- */
  const MOI_NGAY = true, TRUM = 'Volhaad', T7 = () => { const d = N.homNay(); if (MOI_NGAY) return d; const t = new Date(d + 'T00:00:00Z').getUTCDay(); return t === 6 ? d : t === 0 ? N.lui(d, 1) : ''; };
  /* Từ yếu nhất trước: hay sai, rồi tới từ mới nhớ được ít lần */
  function tuYeu(k) { const s = window.__th.lay(k), sai = m => { const x = (s.m[m] || [])[3] || {}; return Object.values(x).reduce((a, v) => a + [...(v[0] || '')].filter(c => c === '0').length, 0); }; return Object.keys(s.m).filter(m => m[0] === 't').map(m => [sai(m), s.m[m][0], m.slice(1)]).sort((a, b) => b[0] - a[0] || a[1] - b[1]).slice(0, 20).map(x => x[2]); }
  function veTrum() {
    const O = document.querySelector('#trum'); if (!O) return; O.textContent = ''; const l = N.ngonHoc()[0], C = l && N.cap(N.hs.cap[l]), mo = T7(), xong = mo && N.hs.trum === mo, a = el('div'), i = el('img'); i.src = '/sprites/nha/mat/21.webp'; i.alt = ''; i.width = i.height = 72; i.loading = 'lazy';
    a.append(el('h2', '', MOI_NGAY ? 'Đấu trùm' : 'Đấu trùm cuối tuần'), el('p', '', !mo ? 'Trùm ' + TRUM + ' xuất hiện vào Thứ Bảy và Chủ Nhật, hỏi lại những từ bạn hay sai.' : xong ? 'Bạn đã hạ trùm ' + (MOI_NGAY ? 'hôm nay' : 'tuần này') + '. Vẫn đấu lại được để luyện từ hay sai.' : 'Trùm ' + TRUM + ' đang chờ, hỏi lại những từ bạn hay sai. Thắng được 100 điểm.')); O.append(i, a);
    const b = nut(!mo ? 'Thứ Bảy mở' : xong ? 'Đấu lại' : 'Đấu trùm', false, () => { if (!C) return N.chonNgon(); const ds = tuYeu(C.k), so = ds.length >= 4 ? ds.length : 15; N.dauTrum({ set: C.k, les: [], loai: 'tv', kieu: 'read', n: Math.max(8, Math.min(15, so)), secs: 15, dmg: 2, hp: 100, ds: ds.length >= 4 ? ds.join('') : '' }, CHS.findIndex(c => c.n === TRUM)); }, mo && !xong ? 'nut chinh' : 'nut'); b.disabled = !mo; O.append(b);
  }
  S.on('end', r => { if (!room || !room.trum) return; const mo = T7(), thang = r.w >= 0 && r.wid === S.id, O = document.querySelector('#onlai'); if (!thang) return O.prepend(el('p', '', 'Trùm thắng lượt này. Xem lại các từ bên dưới rồi thử lại nhé.')); if (mo && N.hs.trum !== mo) { N.hs.trum = mo; N.hs.diem += 100; N.luu(); O.prepend(el('p', 'vang', 'Hạ trùm, thêm 100 điểm.')); } });
  const cu = N.DI.tdau; N.DI.tdau = () => { cu(); veTrum(); }; window.Trum = { tuYeu, ve: veTrum };
})();
