/* TIẾN ĐỘ: tổng kết, lịch điểm danh, từng cấp độ của những tiếng đang học. */
(function () {
  'use strict';
  const N = window.__nha, { el, nut, doc, NG } = N, P = $('#tien'); let thang = 0, ngu = '';
  const vach = (ten, a, b, chu) => { const o = el('div', 'vach'), t = el('div', 'tien'), i = el('i'); i.style.width = (b ? Math.min(1, a / b) : 0) * 100 + '%'; t.append(i); o.append(el('span', '', ten), el('b', '', chu || a.toLocaleString('vi') + '/' + b.toLocaleString('vi')), t); return o; };
  function lich() {
    const o = el('section', 'the lich'), n0 = N.homNay(), d = new Date(Date.UTC(+n0.slice(0, 4), +n0.slice(5, 7) - 1 + thang, 1)), y = d.getUTCFullYear(), m = d.getUTCMonth(), dau = el('div', 'thk'), co = new Set(N.hs.ngay), so = new Date(Date.UTC(y, m + 1, 0)).getUTCDate(), L = el('ol', 'luoi'); let hoc = 0;
    const g = el('div', 'hang'), tr = nut('‹', false, () => { thang--; ve(); }, 'nut'), sa = nut('›', false, () => { thang++; ve(); }, 'nut'); tr.setAttribute('aria-label', 'Tháng trước'); sa.setAttribute('aria-label', 'Tháng sau'); sa.disabled = thang >= 0; g.append(tr, sa); dau.append(el('h2', '', 'Tháng ' + (m + 1) + ', ' + y), g);
    for (const t of ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN']) L.append(el('li', 'thu', t)); for (let i = 0; i < (d.getUTCDay() + 6) % 7; i++) L.append(el('li')); for (let i = 1; i <= so; i++) { const k = y + '-' + String(m + 1).padStart(2, '0') + '-' + String(i).padStart(2, '0'), l = el('li', (co.has(k) ? 'co' : '') + (k === n0 ? ' nay' : ''), i); if (co.has(k)) { hoc++; l.setAttribute('aria-label', 'Ngày ' + i + ', có học'); } L.append(l); }
    o.append(dau, L, el('p', 'nho', 'Học ' + hoc + ' ngày trong tháng. Chuỗi hiện tại ' + N.chuoi() + ' ngày, dài nhất ' + Math.max(N.hs.ky, N.chuoi()) + ' ngày.')); return o;
  }
  function cap(x) {
    const hs = N.hs, tu = x.bai.reduce((a, b) => a + b[1], 0), s = window.__th ? window.__th.lay(x.k) : null, da = s ? Object.keys(s.m).filter(k => k[0] !== 'c').length : 0, np = x.np.reduce((a, b) => a + b[2], 0), xg = Object.values(hs.hoc['np3-' + x.k] || {}).filter(p => p >= 60).length, on = Object.values(hs.hoc['on-' + x.k] || {}), dang = hs.cap[x.k.slice(0, 2)] === x.k, sao = N.tongSao(x.k), han = s ? window.TuHoc.denHan(s, Math.floor(Date.now() / 6e4)).length : 0;
    const co = da || N.thuoc(x.k) || xg || on.length || sao, o = el('details', 'cdo' + (dang ? ' dang' : '')), t = el('summary'), p = s ? N.so1(window.TuHoc.phanTram(s, x.k, tu + np)) + '%' : '0%'; o.open = dang; const b = el('div', 'tien'), i = el('i'); i.style.width = da / (tu + np) * 100 + '%'; b.append(i); t.append(el('b', '', x.ten), el('span', '', dang ? 'Đang học, ' + p : co ? 'Đã học ' + p : 'Chưa học'), b); o.append(t);
    o.append(vach('Tự học: từ và mẫu đã học', da, tu + np), vach('Từ đã thuộc', N.thuoc(x.k), tu), vach('Bài ngữ pháp đạt từ 60%', xg, x.np.length), vach('Đề ôn tập đã làm', on.length, x.on.length, on.length ? on.length + '/' + x.on.length + ', cao nhất ' + Math.max(...on) + '%' : '0/' + x.on.length)); const h = el('div', 'hang'); h.append(nut(han ? 'Ôn ' + han + ' mục' : dang ? 'Học tiếp' : 'Học cấp độ này', false, () => { show('th'); scrollTo(0, 0); window.__th.mo(x.k); }, dang ? 'nut chinh' : 'nut'), el('span', 'nho', sao + ' sao')); o.append(h); return o;
  }
  function ve() {
    P.textContent = ''; const hs = N.hs, L = N.ngonHoc(), o = el('dl', 'so3 bon'); for (const [a, b] of [['Từ đã học', window.__th.hoSo().tu.toLocaleString('vi')], ['Sao', N.tongSao()], ['Ngày đã học', hs.ngay.length], ['Trận thắng', (hs.thang + hs.dkw) + '/' + (hs.tran + hs.dkt)], ['Tỉ lệ thắng', hs.tran + hs.dkt ? Math.round((hs.thang + hs.dkw) / (hs.tran + hs.dkt) * 100) + '%' : '0%']]) { const x = el('div'); x.append(el('dt', '', a), el('dd', '', b)); o.append(x); } P.append(o, el('h2', '', 'Từ đầu tới giờ'), window.TongKet());
    if (window.XepHang) window.XepHang.gan(P);
    const g = el('div', 'hai deu'), c = el('section', 'the'), d = el('div', 'thk'); d.append(el('h2', '', 'Từng cấp độ'), nut('Đổi ngôn ngữ', false, N.chonNgon, 'chu')); c.append(d); if (!L.length) c.append(el('p', '', 'Chọn tiếng bạn muốn học để theo dõi tiến độ.')); else { if (!L.includes(ngu)) ngu = L[0]; if (L.length > 1) { const z = el('div', 'chia'); for (const l of L) z.append(nut(NG[l], l === ngu, () => { ngu = l; ve(); })); c.append(z); } for (const x of (N.KHO || []).filter(x => x.k === hs.cap[ngu])) c.append(cap(x)); } g.append(c, lich()); P.append(g);
  }
  N.DI.tien = () => { show('tien'); thang = 0; ve(); };
})();
