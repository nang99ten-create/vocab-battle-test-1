/* Tài khoản, điểm danh, lưu tiến độ. Dùng chung cho server.js và worker/index.js.
 * Mật khẩu KHÔNG bao giờ được gửi lên hay lưu lại: trình duyệt băm trước (PBKDF2 210.000 vòng, xem public/nha.js),
 * máy chủ băm thêm lần nữa với muối ngẫu nhiên rồi mới lưu. Phiên đăng nhập là mã ngẫu nhiên, máy chủ chỉ giữ bản băm.
 * kho: { lay(u), luu(u, dòng), phien(h), themPhien(h, u, hết hạn), xoaPhien(h) } -> xem khoFile() dưới đây và khoSql() trong worker. */
'use strict';
const TH = require('./public/tu-hoc');
const C = globalThis.crypto || require('node:crypto').webcrypto, NGAY = 864e5, HAN = 90 * NGAY;
const hex = b => [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('');
const ngau = n => hex(C.getRandomValues(new Uint8Array(n)));
const bam = async s => hex(await C.subtle.digest('SHA-256', new TextEncoder().encode(s)));
const bang = (a, b) => { if (a.length !== b.length) return false; let d = 0; for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i); return !d; };
const homNay = (t = Date.now()) => new Date(t + 7 * 36e5).toISOString().slice(0, 10);          // ngày theo giờ Việt Nam
const lui = (d, n) => new Date(Date.parse(d + 'T00:00:00Z') - n * NGAY).toISOString().slice(0, 10);
function chuoi(days, nay = homNay()) {               // số ngày liên tiếp tính tới hôm nay (chưa điểm danh hôm nay thì tính tới hôm qua)
  const S = new Set(days); let d = S.has(nay) ? nay : lui(nay, 1), n = 0; while (S.has(d)) { n++; d = lui(d, 1); } return n;
}
const so = (v, m = 1e7) => Math.max(0, Math.min(m, Math.floor(+v) || 0));
/* Chỉ giữ đúng những mục cho phép, đúng kiểu, có giới hạn, để không ai nhét dữ liệu lạ vào máy chủ */
function loc(d, days) {
  d = d && typeof d === 'object' ? d : {}; const o = { ten: String(d.ten || '').slice(0, 14), dung: so(d.dung), cau: so(d.cau), tran: so(d.tran), thang: so(d.thang), dkt: so(d.dkt), dkw: so(d.dkw), ky: so(d.ky, 9999), hoc: {} };
  if (d.hoc && typeof d.hoc === 'object') for (const k of Object.keys(d.hoc).slice(0, 160)) {
    if (!/^(np-|on-|b2-|np2-|thi-)?(en|zh|ja)-[a-z0-9]{1,3}$/.test(k) || !d.hoc[k] || typeof d.hoc[k] !== 'object') continue; const b = {}; let n = 0;
    for (const i of Object.keys(d.hoc[k])) if (/^\d{1,3}$/.test(i) && n++ < 260) b[i] = so(d.hoc[k][i], 100); o.hoc[k] = b;
  }
  // từ đã học của mỗi cấp độ: a = đúng 1 lần, b = đã thuộc (đúng 2 lần). Mỗi từ là 1 mã 4 ký tự (xem hàm ma trong tu-vung.js)
  o.tu = {}; const S = v => (typeof v === 'string' && v.length <= 16000 && v.length % 4 === 0 && /^[\w-]*$/.test(v) ? v : '');
  if (d.tu && typeof d.tu === 'object') for (const k of Object.keys(d.tu).slice(0, 24)) if (/^(en|zh|ja)-[a-z0-9]{1,3}$/.test(k) && d.tu[k]) o.tu[k] = { a: S(d.tu[k].a), b: S(d.tu[k].b) };
  o.ngon = ['en', 'zh', 'ja'].filter(x => Array.isArray(d.ngon) && d.ngon.includes(x)); o.cap = {}; if (d.cap && typeof d.cap === 'object') for (const x of ['en', 'zh', 'ja']) if (typeof d.cap[x] === 'string' && d.cap[x].slice(0, 3) === x + '-' && TH.THANG[d.cap[x]]) o.cap[x] = d.cap[x];   // ngôn ngữ muốn học, cấp độ đang học của mỗi tiếng
  o.av = so(d.av, 99); o.diem = so(d.diem);                      // ảnh đại diện, điểm thưởng nhiệm vụ
  o.nv = {}; if (d.nv && /^\d{4}-\d\d-\d\d$/.test(d.nv.d)) { o.nv.d = d.nv.d; for (const k of ['dung', 'tran', 'thang', 'bai', 'np', 'on', 'thuoc', 'then', 'thzh', 'thja', 'xong']) o.nv[k] = so(d.nv[k], 9999); }
  const nay = homNay(); o.ngay = [...new Set((Array.isArray(days) ? days : []).filter(x => typeof x === 'string' && /^\d{4}-\d\d-\d\d$/.test(x) && x <= nay))].sort().slice(-400);
  return o;
}
function makeTaiKhoan(kho) {
  const thu = new Map();                             // chống dò mật khẩu: đếm số lần thử trong 10 phút
  const chan = (k, max) => { const n = Date.now(), v = (thu.get(k) || []).filter(t => n - t < 6e5); if (thu.size > 5000) thu.clear(); v.push(n); thu.set(k, v); return v.length > max; };
  const ra = (u, d, r) => ({ ok: 1, u, dp: (r || kho.lay(u) || {}).h2 ? 1 : 0, d: { ...d, chuoi: chuoi(d.ngay), nay: homNay(), diemDanh: d.ngay.includes(homNay()) } });
  async function phien(u) { const t = ngau(32); kho.themPhien(await bam(t), u, Date.now() + HAN); return t; }
  function onConnection(s) {
    const on = (e, f) => s.on(e, async (d, cb) => { if (typeof cb !== 'function') return; try { cb(await f(d && typeof d === 'object' ? d : {})); } catch (err) { console.log('tài khoản', e, err && err.message); cb({ loi: 'Máy chủ đang bận, thử lại sau ít phút nhé.' }); } });
    const ten = d => String(d.u || '').trim().toLowerCase(), kOk = d => /^[0-9a-f]{64}$/.test(d.k || ''), k2Ok = d => /^[0-9a-f]{64}$/.test(d.k2 || '');
    on('tk:dangky', async d => {
      const u = ten(d); if (!/^[a-z0-9_]{3,16}$/.test(u)) return { loi: 'Tên tài khoản gồm 3 đến 16 ký tự: chữ không dấu, số hoặc dấu gạch dưới.' };
      if (!kOk(d)) return { loi: 'Mật khẩu chưa hợp lệ.' }; if (!k2Ok(d)) return { loi: 'Cần có mật khẩu dự phòng.' }; if (d.k2 === d.k) return { loi: 'Mật khẩu dự phòng phải khác mật khẩu chính.' }; if (chan('dk' + (s.ip || s.id), 6)) return { loi: 'Bạn tạo quá nhiều tài khoản, đợi 10 phút nhé.' };
      if (kho.lay(u)) return { loi: 'Tên này đã có người dùng, chọn tên khác nhé.' };
      const m = ngau(16), h = await bam(m + d.k), m2 = ngau(16), h2 = await bam(m2 + d.k2); if (kho.lay(u)) return { loi: 'Tên này đã có người dùng, chọn tên khác nhé.' };
      const x = loc(d.khach, d.khach && d.khach.ngay); kho.luu(u, { m, h, m2, h2, d: x, tao: Date.now() }); s.tk = u; return { ...ra(u, x), tok: await phien(u) };
    });
    on('tk:vao', async d => {
      const u = ten(d), S = 'Sai tên tài khoản hoặc mật khẩu.'; if (chan('u' + u, 10) || chan('s' + (s.ip || s.id), 25)) return { loi: 'Thử quá nhiều lần, đợi 10 phút rồi đăng nhập lại nhé.' };
      const r = kho.lay(u), h = await bam((r ? r.m : 'x') + (d.k || '')); if (!r || !kOk(d) || !bang(h, r.h)) return { loi: S };
      thu.delete('u' + u); s.tk = u; const x = loc(r.d, r.d.ngay); return { ...ra(u, x), tok: await phien(u) };
    });
    // Quên hoặc đổi mật khẩu: đúng mật khẩu dự phòng thì đặt mật khẩu mới, mọi máy khác bị đăng xuất. Không tiết lộ tên tài khoản có tồn tại hay không
    on('tk:quen', async d => {
      const u = ten(d), S = 'Tên tài khoản hoặc mật khẩu dự phòng chưa đúng. Tài khoản tạo trước ngày 23/12/2026 có thể chưa đặt mật khẩu dự phòng.'; if (chan('q' + u, 5) || chan('qs' + (s.ip || s.id), 15)) return { loi: 'Thử quá nhiều lần, đợi 10 phút rồi thử lại nhé.' };
      const r = kho.lay(u), h = await bam((r && r.m2 ? r.m2 : 'x') + (d.k2 || '')); if (!r || !r.h2 || !k2Ok(d) || !bang(h, r.h2)) return { loi: S };
      if (!kOk(d)) return { loi: 'Mật khẩu mới chưa hợp lệ.' }; if (d.k === d.k2) return { loi: 'Mật khẩu mới phải khác mật khẩu dự phòng.' };
      const m = ngau(16), hm = await bam(m + d.k), r2 = kho.lay(u); if (!r2) return { loi: S }; r2.m = m; r2.h = hm; kho.luu(u, r2); kho.xoaPhienCua(u); thu.delete('u' + u); thu.delete('q' + u); s.tk = u; return { ...ra(u, loc(r2.d, r2.d.ngay), r2), tok: await phien(u) };
    });
    // đặt hoặc thay mật khẩu dự phòng: phải nhập đúng mật khẩu đang dùng
    on('tk:duphong', async d => {
      const r = s.tk && kho.lay(s.tk); if (!r) return { het: 1 }; if (chan('u' + s.tk, 10)) return { loi: 'Thử quá nhiều lần, đợi 10 phút nhé.' };
      if (!kOk(d) || !bang(await bam(r.m + d.k), r.h)) return { loi: 'Mật khẩu đang dùng chưa đúng.' }; if (!k2Ok(d) || d.k2 === d.k) return { loi: 'Mật khẩu dự phòng phải khác mật khẩu chính.' };
      const m2 = ngau(16), h2 = await bam(m2 + d.k2), r2 = kho.lay(s.tk); r2.m2 = m2; r2.h2 = h2; kho.luu(s.tk, r2); thu.delete('u' + s.tk); return ra(s.tk, loc(r2.d, r2.d.ngay), r2);
    });
    on('tk:tiep', async d => { if (!/^[0-9a-f]{64}$/.test(d.tok || '')) return { het: 1 }; const p = kho.phien(await bam(d.tok)); if (!p || p.han < Date.now()) return { het: 1 }; const r = kho.lay(p.u); if (!r) return { het: 1 }; s.tk = p.u; return ra(p.u, loc(r.d, r.d.ngay)); });
    on('tk:ra', async d => { if (d.tok) kho.xoaPhien(await bam(String(d.tok))); s.tk = null; return { ok: 1 }; });
    // lưu tiến độ. Ngày điểm danh do máy chủ giữ, máy người chơi không tự sửa được
    on('tk:luu', async d => { const r = s.tk && kho.lay(s.tk); if (!r) return { het: 1 }; r.d = loc(d.d, r.d.ngay); kho.luu(s.tk, r); return ra(s.tk, r.d); });
    on('tk:diemdanh', async () => { const r = s.tk && kho.lay(s.tk); if (!r) return { het: 1 }; const x = loc(r.d, [...r.d.ngay, homNay()]); x.ky = Math.max(x.ky, chuoi(x.ngay)); r.d = x; kho.luu(s.tk, r); return ra(s.tk, x); });
    // tự học: mỗi tài khoản, mỗi cấp độ một bản tiến độ. Người chơi chỉ gửi sự kiện, máy chủ tự tính lịch ôn; sự kiện gửi trùng chỉ tính một lần
    const bo = d => (/^(en|zh|ja)-[a-z0-9]{1,3}$/.test(d.set) && TH.THANG[d.set] ? d.set : null), phut = () => Math.floor(Date.now() / 6e4);
    on('th:lay', async d => { const k = bo(d); if (!s.tk || !kho.lay(s.tk) || !k) return { het: 1 }; return { ok: 1, s: kho.hoc(s.tk, k) }; });
    on('th:gui', async d => { const k = bo(d); if (!s.tk || !kho.lay(s.tk) || !k) return { het: 1 }; const T = kho.hoc(s.tk, k) || TH.moi(k), n = phut(), nhan = []; for (const e of (Array.isArray(d.ev) ? d.ev : []).slice(0, 200)) { const x = TH.sach(e, n); if (e && typeof e.id === 'string') nhan.push(e.id); if (x) TH.ap(T, x); } kho.luuHoc(s.tk, k, T); return { ok: 1, nhan, rev: T.rev, s: d.rev === T.rev ? undefined : T }; });
    on('th:gop', async d => { const k = bo(d); if (!s.tk || !kho.lay(s.tk) || !k) return { het: 1 }; const T = TH.gop(kho.hoc(s.tk, k) || TH.moi(k), d.s, phut()); kho.luuHoc(s.tk, k, T); return { ok: 1, s: T }; });
    // học lại từ đầu: xóa tiến độ của những tiếng được chọn, giữ tài khoản, trận đấu, điểm thưởng, chuỗi ngày
    on('th:xoa', async d => {
      const r = s.tk && kho.lay(s.tk), L = ['en', 'zh', 'ja'].filter(x => Array.isArray(d.l) && d.l.includes(x)); if (!r) return { het: 1 }; if (!L.length) return { loi: 'Chưa chọn tiếng nào.' };
      for (const k of Object.keys(TH.THANG)) if (L.includes(k.slice(0, 2)) && kho.hoc(s.tk, k)) kho.luuHoc(s.tk, k, TH.moi(k));
      const x = loc(r.d, r.d.ngay); for (const k of Object.keys(x.hoc)) if (L.includes(k.replace(/^(b2|np2|np|on)-/, '').slice(0, 2))) delete x.hoc[k]; for (const k of Object.keys(x.tu)) if (L.includes(k.slice(0, 2))) delete x.tu[k];
      r.d = x; kho.luu(s.tk, r); return ra(s.tk, x);
    });
    on('tk:xoa', async d => { const r = s.tk && kho.lay(s.tk); if (!r) return { het: 1 }; if (chan('u' + s.tk, 10)) return { loi: 'Thử quá nhiều lần, đợi 10 phút nhé.' }; if (!kOk(d) || !bang(await bam(r.m + d.k), r.h)) return { loi: 'Mật khẩu chưa đúng.' }; kho.xoa(s.tk); s.tk = null; return { ok: 1 }; });
  }
  return { onConnection };
}
/* Kho lưu bằng 1 file (chạy trên máy hoặc Render) */
function khoFile(fs, file) {
  let D = { tk: {}, ph: {} }, hen = null; try { D = JSON.parse(fs.readFileSync(file, 'utf8')); } catch (e) { if (e.code !== 'ENOENT') { try { fs.copyFileSync(file, file + '.hong'); } catch (_) { /* bỏ qua */ } } }
  const ghi = () => { hen = null; try { fs.writeFileSync(file + '.tam', JSON.stringify(D), { mode: 0o600 }); fs.renameSync(file + '.tam', file); } catch (e) { console.log('không ghi được tài khoản:', e.message); } }, g = () => { hen = hen || setTimeout(ghi, 300); };
  const co = (o, k) => (Object.prototype.hasOwnProperty.call(o, k) ? o[k] : null);
  return { lay: u => { const r = co(D.tk, u); return r && JSON.parse(JSON.stringify(r)); }, luu: (u, r) => { D.tk[u] = r; g(); }, phien: h => co(D.ph, h), themPhien: (h, u, han) => { const n = Date.now(); for (const k in D.ph) if (D.ph[k].han < n) delete D.ph[k]; D.ph[h] = { u, han }; g(); }, xoaPhien: h => { delete D.ph[h]; g(); }, xoaPhienCua: u => { for (const k in D.ph) if (D.ph[k].u === u) delete D.ph[k]; g(); }, hoc: (u, k) => { const r = co(D.th || {}, u), x = r && co(r, k); return x && JSON.parse(JSON.stringify(x)); }, luuHoc: (u, k, x) => { D.th = D.th || {}; (D.th[u] = D.th[u] || {})[k] = x; g(); }, xoa: u => { delete D.tk[u]; if (D.th) delete D.th[u]; for (const k in D.ph) if (D.ph[k].u === u) delete D.ph[k]; g(); } };
}
module.exports = { makeTaiKhoan, khoFile, loc, chuoi, homNay };
