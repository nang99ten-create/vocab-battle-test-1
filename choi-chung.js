/* Phòng chơi chung (2 tới 4 người) cho Đêm Săn Quỷ và Nông trại. Máy chủ chỉ giữ danh sách người trong phòng và chuyển tin;
 * máy của chủ phòng tính quái, nông trại rồi gửi cho các bạn. Dùng chung cho server.js và worker/index.js.
 * Người rớt mạng giữ chỗ 60 giây: vào lại bằng mã phòng và khóa riêng thì về đúng số ghế cũ. */
'use strict';
const GAME = { bs: 4, nt: 4, dx: 2 }, TENG = { bs: 'Đêm Săn Quỷ', nt: 'Nông trại', dx: 'Đua Việt Nam' }, CHU = '23456789abcdefghjkmnpqrstuvwxyz', GIU = 60000, TO = 90000, NHIP = 60;
function makeChung(io, getName, gio = Date.now) {
  const R = {}, ngau = n => { let s = ''; while (s.length < n) s += CHU[Math.floor(Math.random() * CHU.length)]; return s; };
  const ten = (s, n) => (getName && getName(s)) || String(n || '').replace(/[<>]/g, '').trim().slice(0, 14) || 'Bạn chơi';
  const ds = r => r.p.map(x => ({ so: x.so, ten: x.ten, on: !!x.id })), bao = r => { for (const x of r.p) if (x.id) io.to(x.id).emit('cc:phong', { ma: r.ma, g: r.g, me: x.so, p: ds(r) }); };
  const don = () => { const t = gio(); for (const k in R) { const r = R[k]; r.p = r.p.filter(x => x.id || t - x.roi < GIU); if (!r.p.length || !r.p.some(x => x.id) && r.p.every(x => t - x.roi > GIU)) delete R[k]; } };
  /* chủ phòng (ghế 0) bỏ đi hẳn thì phòng đóng, vì máy chủ phòng giữ mọi thứ */
  function roi(s, han) {
    const r = R[s.cc]; s.cc = null; if (!r) return; const x = r.p.find(q => q.id === s.id); if (!x) return;
    if (han) { r.p = r.p.filter(q => q !== x); if (x.so === 0 || !r.p.length) { for (const q of r.p) if (q.id) io.to(q.id).emit('cc:het', 'Chủ phòng đã đóng phòng.'); delete R[r.ma]; return; } } else { x.id = null; x.roi = gio(); }
    bao(r);
  }
  const vao = (s, r, x) => { s.cc = r.ma; x.id = s.id; x.roi = 0; s.emit('cc:vaoroi', { ma: r.ma, g: r.g, me: x.so, khoa: x.khoa, p: ds(r) }); bao(r); };
  function onConnection(s) {
    let xo = NHIP, luc = gio();
    s.on('cc:tao', (d = {}) => { if (!GAME[d.g]) return; don(); roi(s, 1); if (Object.keys(R).length > 400) return s.emit('cc:loi', 'Đang có quá nhiều phòng, bạn thử lại sau nhé.'); let ma; do ma = ngau(5); while (R[ma]); const r = R[ma] = { ma, g: d.g, p: [] }, x = { so: 0, ten: ten(s, d.ten), khoa: ngau(16) }; r.p.push(x); vao(s, r, x); });
    s.on('cc:vao', (d = {}) => {
      don(); const r = R[String(d.ma || '').toLowerCase().trim()]; if (!r) return s.emit('cc:loi', 'Không tìm thấy phòng này. Kiểm tra lại mã nhé.'); if (d.g && d.g !== r.g) return s.emit('cc:loi', 'Mã này là phòng ' + TENG[r.g] + '.');
      const cu = d.khoa && r.p.find(x => x.khoa === d.khoa); if (cu) { if (cu.id && cu.id !== s.id) io.to(cu.id).emit('cc:het', 'Bạn vừa vào phòng này ở chỗ khác.'); return vao(s, r, cu); } if (s.cc === r.ma) return; if (r.p.length >= GAME[r.g]) return s.emit('cc:loi', 'Phòng đã đủ ' + GAME[r.g] + ' người.');
      roi(s, 1); let so = 1; while (r.p.some(x => x.so === so)) so++; const x = { so, ten: ten(s, d.ten), khoa: ngau(16) }; r.p.push(x); vao(s, r, x);
    });
    /* chuyển tin: d là nội dung, den là số ghế nhận (không có thì gửi mọi người còn lại). Chặn tin quá to hoặc gửi quá dày */
    s.on('cc:g', m => {
      const r = R[s.cc]; if (!r || !m) return; const x = r.p.find(q => q.id === s.id); if (!x) return; const t = gio(); xo = Math.min(NHIP, xo + (t - luc) / 1000 * NHIP); luc = t; if (xo < 1) return; xo--;
      let to; try { to = JSON.stringify(m.d); } catch (e) { return; } if (to === undefined || to.length > (x.so === 0 ? TO * 5 : TO)) return; for (const q of r.p) if (q !== x && q.id && (m.den == null || q.so === m.den)) io.to(q.id).emit('cc:g', { t: x.so, d: m.d });
    });
    s.on('cc:duoi', (d = {}) => { const r = R[s.cc], x = r && r.p.find(q => q.id === s.id), q = r && r.p.find(z => z.so === d.so); if (!x || x.so !== 0 || !q || q === x) return; if (q.id) io.to(q.id).emit('cc:het', 'Chủ phòng đã mời bạn ra.'); r.p = r.p.filter(z => z !== q); bao(r); });
    s.on('cc:roi', () => roi(s, 1)); s.on('disconnect', () => roi(s, 0));
  }
  return { onConnection, rooms: R, don };
}
module.exports = { makeChung };
