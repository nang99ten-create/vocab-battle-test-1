/* TỪ TỪ VIDEO: những từ người học bấm vào khi xem video. Mỗi tiếng một sổ riêng, lịch ôn 7 cấp giống Tự học.
 * Dùng chung cho trình duyệt và máy chủ (tai-khoan.js), nên cùng sự kiện thì ra cùng kết quả.
 * s.w[từ] = [cấp, hạn ôn, lần cuối, cách đọc, nghĩa, câu gốc, nghĩa câu, mã video, giây bắt đầu]; thời gian tính bằng phút. s.tk[ngày] = số từ cũ đã ôn hôm đó. */
(function (goc, tao) { if (typeof module === 'object' && module.exports) module.exports = tao(require('./tu-hoc')); else goc.TuVideo = tao(goc.TuHoc); })(typeof self !== 'undefined' ? self : this, function (T) {
  'use strict';
  const TOI_DA = 600, moi = () => ({ rev: 0, w: {}, tk: {}, ev: [] }), chu = (v, n) => (typeof v === 'string' ? v.replace(/[\u0000-\u001f]/g, ' ').trim().slice(0, n) : '');
  /* Chỉ nhận đúng kiểu, đúng độ dài. Máy chủ gọi hàm này trước khi áp */
  function sach(e, nay) {
    if (!e || typeof e !== 'object' || !/^[a-z0-9]{6,20}$/.test(e.id || '')) return null; const t = Math.floor(+e.t); if (!(t > nay - 60 * 1440 && t <= nay + 10)) return null; const o = { id: e.id, t, k: e.k, w: chu(e.w, 40) }; if (!o.w || o.w === '__proto__') return null;
    if (e.k === 'them') { o.r = chu(e.r, 60); o.n = chu(e.n, 160); o.f = chu(e.f, 300); o.v = chu(e.v, 400); o.vd = /^[\w-]{11}$/.test(e.vd || '') ? e.vd : ''; o.s = Math.max(0, Math.min(1e5, +e.s || 0)); return o.n ? o : null; }
    if (e.k === 'on') { o.d = e.d ? 1 : 0; return o; } return e.k === 'xoa' ? o : null;
  }
  const co = (s, w) => (Object.prototype.hasOwnProperty.call(s.w, w) ? s.w[w] : null);
  function ap(s, e) {
    if (s.ev.includes(e.id)) return false; s.ev.push(e.id); if (s.ev.length > 300) s.ev.splice(0, 100); const x = co(s, e.w), d = T.ngayVN(e.t); let doi = false;
    if (e.k === 'them' && !x && Object.keys(s.w).length < TOI_DA) { s.w[e.w] = [1, e.t + T.HEN[1], e.t, e.r, e.n, e.f, e.v, e.vd, e.s]; doi = true; }
    if (e.k === 'xoa' && x) { delete s.w[e.w]; doi = true; }
    if (e.k === 'on' && x && T.toiHan(x, e.t)) { if (T.ngayVN(x[2]) < d) { for (const k of Object.keys(s.tk)) if (k < d) delete s.tk[k]; s.tk[d] = (s.tk[d] || 0) + 1; } x[0] = e.d ? Math.min(T.HEN.length - 1, x[0] + 1) : Math.max(1, x[0] - 2); x[1] = e.t + T.HEN[x[0]]; x[2] = e.t; doi = true; }
    if (doi) s.rev++; return doi;
  }
  const denHan = (s, phut) => Object.keys(s.w).filter(w => T.toiHan(s.w[w], phut)).sort((a, b) => s.w[a][1] - s.w[b][1]);
  const viec = (s, phut) => { const d = T.ngayVN(phut); return { con: denHan(s, phut).filter(w => T.ngayVN(s.w[w][2]) < d).length, da: s.tk[d] || 0 }; };   // việc ôn hôm nay: chỉ tính từ đã lưu từ hôm trước
  return { TOI_DA, moi, sach, ap, co, denHan, viec };
});
