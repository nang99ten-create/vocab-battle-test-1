'use strict';
// Thử bộ nhận dạng chữ vẽ tay: vẽ rung tay, lệch, sai thứ tự nét, nối nét phải nhận ra; vẽ chữ khác phải từ chối
const fs = require('fs'), path = require('path'), V = require('../../public/ve-chu.js'); let sd = 7; const r = () => { sd = Math.imul(sd ^ sd >>> 15, 0x2c1b3c6d) + 0x9e3779b9 | 0; return ((sd ^ sd >>> 13) >>> 0) / 4294967296; }, g = () => (r() + r() + r() - 1.5) / 1.5;
function rung(nets, m) {                              // m: mức xấu của nét vẽ
  const sx = 1 + g() * .22 * m, sy = 1 + g() * .22 * m, ngh = g() * .1 * m; let o = nets.map(t => { const dx = g() * .055 * m, dy = g() * .055 * m, k = 1 + g() * .16 * m, c = t[Math.floor(t.length / 2)]; return t.map(([x, y]) => { const X = c[0] + (x - c[0]) * k + dx + g() * .018 * m, Y = c[1] + (y - c[1]) * k + dy + g() * .018 * m; return [(X + ngh * Y) * sx * 260 + 180, Y * sy * 260 + 150]; }); });
  if (r() < .5) o = o.map(t => (r() < .15 * m ? [...t].reverse() : t)); if (r() < .4) o.sort(() => r() - .5); else if (o.length > 3 && r() < .4 * m) { const i = Math.floor(r() * (o.length - 1)); o.splice(i, 2, [...o[i], ...o[i + 1]]); } return o;
}
for (const l of ['ja', 'zh']) {
  const net = JSON.parse(fs.readFileSync(path.join(__dirname, '../../public/hoc/net-' + l + '.json'))), C = Object.keys(net), t0 = Date.now(); const kq = {}; let n = 0;
  for (const m of [.6, 1, 1.5]) { let ok = 0, chac = 0, T = 60; for (let i = 0; i < T; i++) { const c = C[Math.floor(r() * C.length)], x = V.cham(net, c, rung(V.giai(net[c]), m)); if (x.muc) ok++; if (x.muc === 2) chac++; n++; } kq['nét xấu ' + m] = (ok / T * 100).toFixed(0) + '% nhận (' + (chac / T * 100).toFixed(0) + '% chắc chắn)'; }
  let sai = 0, gan = 0; const T = 60; for (let i = 0; i < T; i++) { const c = C[Math.floor(r() * C.length)], D = V.doan(net, V.giai(net[c]), 8), e = D[1 + Math.floor(r() * 6)][0], x = V.cham(net, c, rung(V.giai(net[e]), .8)), k = C[Math.floor(r() * C.length)]; if (x.muc) gan++; if (k !== c && V.cham(net, c, rung(V.giai(net[k]), .8)).muc) sai++; n += 2; } kq['vẽ chữ khác hẳn mà nhận nhầm'] = (sai / T * 100).toFixed(0) + '%'; kq['vẽ chữ rất giống mà nhận nhầm'] = (gan / T * 100).toFixed(0) + '%';
  console.log(l, kq, ((Date.now() - t0) / n).toFixed(0) + ' ms một lần chấm');
}
