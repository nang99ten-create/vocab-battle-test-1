/* Phòng đối kháng online. Máy chủ chỉ ghép cặp và chuyển nút bấm giữa hai máy; trận đấu do hai trình duyệt tự tính
 * (public/dau-sim.js cho kết quả giống nhau). Dùng chung cho server.js và worker/index.js. */
'use strict';
function makeDau(io, getName) {
  const R = {}, CH = ['levi', 'vexor', 'macda', 'selina', 'yeti', 'nyxaria', 'richter', 'ariael', 'amanzo', 'zhalech', 'hurri', 'caelor', 'cinder', 'volhaad'], MAP = ['thien', 'dem'];
  const ten = (s, n) => (getName && getName(s)) || String(n || 'Chiến binh').slice(0, 14);
  const so = (v, a, b, d) => { v = Math.round(+v); return v >= a && v <= b ? v : d; };
  const bc = r => r.p.forEach((p, i) => io.to(p.id).emit('fk:room', { code: r.code, me: i, cfg: r.cfg, p: r.p.map(x => ({ name: x.name, ch: x.ch, rd: x.rd })) }));
  // một người rời đi: người còn lại vẫn ở trong phòng (thành chủ phòng), chờ bạn vào lại bằng mã cũ
  function leave(s) {
    const r = R[s.dk]; s.dk = null; if (!r) return;
    r.p = r.p.filter(x => x.id !== s.id); if (!r.p.length) { delete R[r.code]; return; }
    r.p.forEach(x => { x.rd = false; io.to(x.id).emit('fk:bye', 1); }); bc(r);
  }
  // đội của một người: luôn giữ đủ 3 nhân vật khác nhau, trận chỉ dùng cfg.sl người đầu
  const doi = v => { const L = [...new Set([].concat(v).filter(c => CH.includes(c)))].slice(0, 3); for (const c of CH) if (L.length < 3 && !L.includes(c)) L.push(c); return L; };
  const add = (s, r, d) => { s.dk = r.code; r.p.push({ id: s.id, name: ten(s, d.name), ch: doi(d.ch), rd: false }); bc(r); };
  const sua = (d, o) => { o = o || { hp: 1000, dm: 100, map: 'thien', sl: 2 }; d = d || {}; return { hp: so(d.hp, 300, 3000, o.hp), dm: so(d.dm, 25, 300, o.dm), map: MAP.includes(d.map) ? d.map : o.map, sl: so(d.sl, 1, 3, o.sl) }; };
  function onConnection(s) {
    s.on('fk:create', (d = {}) => { leave(s); let code; do code = Math.random().toString(36).slice(2, 7); while (R[code] || code.length < 5); add(s, R[code] = { code, p: [], cfg: sua(d.cfg) }, d); });
    // chủ phòng chỉnh máu, sát thương, sàn đấu; đổi thì cả hai phải bấm sẵn sàng lại
    s.on('fk:cfg', (d = {}) => { const r = R[s.dk]; if (!r || r.p[0].id !== s.id) return; r.cfg = sua(d, r.cfg); r.p.forEach(x => { x.rd = false; }); bc(r); });
    // hết trận, một người bấm về phòng thì cả hai cùng về phòng
    s.on('fk:phong', () => { const r = R[s.dk]; if (!r) return; r.p.forEach(x => { x.rd = false; }); bc(r); r.p.forEach(x => io.to(x.id).emit('fk:phong', 1)); });
    s.on('fk:join', (d = {}) => { const r = R[String(d.code || '').toLowerCase()]; if (!r) return s.emit('fk:err', 'Không tìm thấy phòng này. Kiểm tra lại mã nhé.'); if (r.p.some(x => x.id === s.id)) return; if (r.p.length > 1) return s.emit('fk:err', 'Phòng đã đủ 2 người.'); leave(s); add(s, r, d); });
    s.on('fk:pick', (d = {}) => { const r = R[s.dk], p = r && r.p.find(x => x.id === s.id); if (p && !p.rd) { p.ch = doi(d.ch); bc(r); } });
    s.on('fk:ready', () => {
      const r = R[s.dk], p = r && r.p.find(x => x.id === s.id); if (!p) return; p.rd = true; bc(r);
      if (r.p.length === 2 && r.p.every(x => x.rd)) { r.p.forEach((x, i) => io.to(x.id).emit('fk:go', { me: i, cfg: r.cfg, ch: r.p.map(y => y.ch.slice(0, r.cfg.sl)), names: r.p.map(y => y.name) })); r.p.forEach(x => { x.rd = false; }); }
    });
    s.on('fk:i', m => { const r = R[s.dk]; if (!r || !m) return; const o = r.p.find(x => x.id !== s.id); if (o) io.to(o.id).emit('fk:i', { f: m.f | 0, b: m.b & 1023, c: m.c | 0, a: m.a | 0 }); });
    s.on('fk:ping', (d, cb) => { if (typeof cb === 'function') cb(1); });
    s.on('fk:leave', () => leave(s)); s.on('disconnect', () => leave(s));
  }
  return { onConnection, rooms: R };
}
module.exports = { makeDau };
