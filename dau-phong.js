/* Phòng đối kháng online. Máy chủ chỉ ghép cặp và chuyển nút bấm giữa hai máy; trận đấu do hai trình duyệt tự tính
 * (public/dau-sim.js cho kết quả giống nhau). Dùng chung cho server.js và worker/index.js. */
'use strict';
function makeDau(io, getName) {
  const R = {}, CH = ['levi', 'vexor'];
  const ten = (s, n) => (getName && getName(s)) || String(n || 'Chiến binh').slice(0, 14);
  const bc = r => r.p.forEach((p, i) => io.to(p.id).emit('fk:room', { code: r.code, me: i, p: r.p.map(x => ({ name: x.name, ch: x.ch, rd: x.rd })) }));
  function leave(s) {
    const r = R[s.dk]; s.dk = null; if (!r) return;
    r.p = r.p.filter(x => x.id !== s.id); r.p.forEach(x => { x.rd = false; io.to(x.id).emit('fk:bye', 1); if (x.s) x.s.dk = null; }); delete R[r.code];
  }
  const add = (s, r, d) => { s.dk = r.code; r.p.push({ id: s.id, s, name: ten(s, d.name), ch: CH.includes(d.ch) ? d.ch : 'levi', rd: false }); bc(r); };
  function onConnection(s) {
    s.on('fk:create', (d = {}) => { leave(s); let code; do code = Math.random().toString(36).slice(2, 7); while (R[code] || code.length < 5); add(s, R[code] = { code, p: [] }, d); });
    s.on('fk:join', (d = {}) => { const r = R[String(d.code || '').toLowerCase()]; if (!r) return s.emit('fk:err', 'Không tìm thấy phòng này. Kiểm tra lại mã nhé.'); if (r.p.some(x => x.id === s.id)) return; if (r.p.length > 1) return s.emit('fk:err', 'Phòng đã đủ 2 người.'); leave(s); add(s, r, d); });
    s.on('fk:pick', (d = {}) => { const r = R[s.dk], p = r && r.p.find(x => x.id === s.id); if (p && !p.rd && CH.includes(d.ch)) { p.ch = d.ch; bc(r); } });
    s.on('fk:ready', () => {
      const r = R[s.dk], p = r && r.p.find(x => x.id === s.id); if (!p) return; p.rd = true; bc(r);
      if (r.p.length === 2 && r.p.every(x => x.rd)) { r.p.forEach((x, i) => io.to(x.id).emit('fk:go', { me: i, ch: r.p.map(y => y.ch), names: r.p.map(y => y.name) })); r.p.forEach(x => { x.rd = false; }); }
    });
    s.on('fk:i', m => { const r = R[s.dk]; if (!r || !m) return; const o = r.p.find(x => x.id !== s.id); if (o) io.to(o.id).emit('fk:i', { f: m.f | 0, b: m.b & 511, c: m.c | 0, a: m.a | 0 }); });
    s.on('fk:ping', (d, cb) => { if (typeof cb === 'function') cb(1); });
    s.on('fk:leave', () => leave(s)); s.on('disconnect', () => leave(s));
  }
  return { onConnection, rooms: R };
}
module.exports = { makeDau };
