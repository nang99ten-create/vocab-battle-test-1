/* GỘP HỒ SƠ GIỮA NHIỀU MÁY (chạy giống hệt nhau ở trình duyệt và máy chủ).
 * Máy người học không gửi cả hồ sơ lên nữa mà chỉ gửi phần vừa thay đổi so với bản máy chủ đưa về lần cuối: lech(bản cũ, bản mới).
 * Máy chủ cộng phần đó vào bản đang giữ: ap(hồ sơ, phần thay đổi). Hai máy cùng học thì cả hai phần đều được giữ. */
(function (goc, tao) { if (typeof module === 'object' && module.exports) module.exports = tao(); else goc.GopHs = tao(); })(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  const CONG = ['dung', 'cau', 'tran', 'thang', 'dkt', 'dkw', 'lon', 'nboss', 'hboss', 'diem'], DAT = ['ten', 'av', 'an', 'trum', 'ngon'];      // CONG: số đếm thì cộng dồn. DAT: lựa chọn thì lấy cái chọn sau
  const co = (o, k) => Object.prototype.hasOwnProperty.call(o, k), vat = o => (o && typeof o === 'object' && !Array.isArray(o) ? o : {}), so = v => Math.floor(+v) || 0, giong = (a, b) => JSON.stringify(a) === JSON.stringify(b), chep = o => JSON.parse(JSON.stringify(o));
  const MA = /^[\w-]{4}$/, KHOA = /^[a-z][a-z0-9-]{1,14}$/, trong = (o, k) => (co(o, k) && o[k] && typeof o[k] === 'object' ? o[k] : (o[k] = {}));
  /* từ đã học của một cấp: Map mã -> 1 (đúng 1 lần) hoặc 2 (đã thuộc) */
  const mo = t => { const m = new Map(); for (const [k, v] of [['a', 1], ['b', 2]]) for (const c of String(vat(t)[k] || '').match(/.{4}/g) || []) m.set(c, v); return m; }, dong = m => { const o = { a: '', b: '' }; for (const [c, v] of m) o[v === 2 ? 'b' : 'a'] += c; return o; };
  function lech(a, b) {
    a = vat(a); b = vat(b); const l = {};
    for (const k of CONG) { const d = so(b[k]) - so(a[k]); if (d) (l.n = l.n || {})[k] = d; }
    for (const k of DAT) if (b[k] !== undefined && !giong(a[k], b[k])) (l.d = l.d || {})[k] = b[k];
    if (so(b.ky) > so(a.ky)) l.ky = so(b.ky);
    for (const k of Object.keys(vat(b.cap))) if (b.cap[k] !== vat(a.cap)[k]) (l.cap = l.cap || {})[k] = b.cap[k];
    for (const k of Object.keys(vat(b.hoc))) { const x = vat(vat(a.hoc)[k]), y = vat(b.hoc[k]); for (const i of Object.keys(y)) if (!co(x, i) || so(y[i]) > so(x[i])) { l.hoc = l.hoc || {}; trong(l.hoc, k)[i] = so(y[i]); } }
    for (const k of Object.keys(vat(b.tu))) { if (giong(vat(a.tu)[k], b.tu[k])) continue; const x = mo(vat(a.tu)[k]), y = mo(b.tu[k]), o = {}; for (const [c, v] of y) { const c0 = x.get(c) || 0; if (v !== c0) { const q = v > c0 ? 'l' + v : 'x' + v; o[q] = (o[q] || '') + c; } } for (const c of x.keys()) if (!y.has(c)) o.x0 = (o.x0 || '') + c; if (Object.keys(o).length) (l.tu = l.tu || {})[k] = o; }      // l1, l2: lên mức. x1, x0: trả lời sai nên xuống mức
    const p = vat(a.nv), q = vat(b.nv); if (q.d && !giong(p, q)) { const cung = p.d === q.d, o = { d: q.d, n: {}, xong: so(q.xong) & ~(cung ? so(p.xong) : 0) }; for (const k of Object.keys(q)) if (k !== 'd' && k !== 'xong') { const d = so(q[k]) - (cung ? so(p[k]) : 0); if (d > 0) o.n[k] = d; } if (o.xong || Object.keys(o.n).length || !cung) l.nv = o; }
    return Object.keys(l).length ? l : null;
  }
  function ap(s, l) {
    s = chep(vat(s)); l = vat(l);
    for (const k of CONG) if (co(vat(l.n), k)) s[k] = Math.max(0, so(s[k]) + so(l.n[k]));
    for (const k of DAT) if (co(vat(l.d), k)) s[k] = chep(l.d[k]);
    if (l.ky) s.ky = Math.max(so(s.ky), so(l.ky));
    for (const k of Object.keys(vat(l.cap))) if (/^(en|zh|ja)$/.test(k)) trong(s, 'cap')[k] = l.cap[k];
    for (const k of Object.keys(vat(l.hoc)).slice(0, 300)) if (KHOA.test(k)) { const o = trong(trong(s, 'hoc'), k); for (const i of Object.keys(vat(l.hoc[k])).slice(0, 420)) if (/^\d{1,3}$/.test(i)) o[i] = Math.max(so(o[i]), so(l.hoc[k][i])); }
    for (const k of Object.keys(vat(l.tu)).slice(0, 24)) if (KHOA.test(k)) { const T = trong(s, 'tu'), m = mo(co(T, k) ? T[k] : null), o = vat(l.tu[k]), ds = q => (typeof o[q] === 'string' && o[q].length <= 32000 ? (o[q].match(/.{4}/g) || []).filter(c => MA.test(c)) : []); for (const v of [1, 2]) for (const c of ds('l' + v)) if ((m.get(c) || 0) < v) { m.delete(c); m.set(c, v); } for (const c of ds('x1')) { m.delete(c); m.set(c, 1); } for (const c of ds('x0')) m.delete(c); T[k] = dong(m); }
    const n = vat(l.nv); if (typeof n.d === 'string') { const v = trong(s, 'nv'), cu = typeof v.d === 'string' ? v.d : ''; if (n.d >= cu) { const o = n.d === cu ? v : (s.nv = { d: n.d, xong: 0 }); for (const k of Object.keys(vat(n.n)).slice(0, 20)) if (/^[a-z]{2,6}$/.test(k) && k !== 'xong') o[k] = (co(o, k) ? so(o[k]) : 0) + Math.max(0, so(n.n[k])); o.xong = so(o.xong) | so(n.xong); } }
    return s;
  }
  /* Trang mở từ trước lần cập nhật vẫn gửi cả hồ sơ: lấy số lớn hơn của từng mục, không chép đè */
  function lon(s, d) {
    s = vat(s); d = vat(d); const l = lech(s, d); if (!l) return s; if (l.n) for (const k of Object.keys(l.n)) if (l.n[k] < 0) delete l.n[k];
    if (l.tu) for (const k of Object.keys(l.tu)) { delete l.tu[k].x0; delete l.tu[k].x1; }
    if (l.nv && l.nv.d === vat(s.nv).d) for (const k of Object.keys(l.nv.n)) if (l.nv.n[k] < 0) delete l.nv.n[k];
    return ap(s, l);
  }
  return { lech, ap, lon };
});
