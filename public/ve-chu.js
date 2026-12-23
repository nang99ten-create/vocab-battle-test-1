/* NHẬN DẠNG CHỮ VẼ TAY (Kanji, chữ Hán). Chạy trên máy người chơi, không gửi đi đâu.
 * So hình vẽ với nét mẫu của mọi chữ trong kho (hoc/net-*.json) rồi xếp hạng, nên vẽ lệch, sai thứ tự nét hay nối nét vẫn nhận ra. */
(function (goc, tao) { if (typeof module === 'object' && module.exports) module.exports = tao(); else goc.VeChu = tao(); })(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  const A = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz-_', N = 72, so = {}; for (let i = 0; i < 64; i++) so[A[i]] = i / 63;
  const giai = s => s.split(' ').map(t => { const o = []; for (let i = 0; i < t.length; i += 2) o.push([so[t[i]], so[t[i + 1]]]); return o; });   // nét mẫu, toạ độ 0 đến 1
  const dai = t => { let d = 0; for (let i = 1; i < t.length; i++) d += Math.hypot(t[i][0] - t[i - 1][0], t[i][1] - t[i - 1][1]); return d; };
  /* Rải N điểm đều trên các nét, đưa về khung chuẩn. Mỗi điểm: x, y, hướng nét (không phân biệt chiều), số thứ tự nét */
  function may(nets) {
    const T = nets.filter(t => t.length), L = T.map(dai), tong = L.reduce((a, b) => a + b, 0) || 1, P = [];
    T.forEach((t, k) => { const n = Math.max(2, Math.round(L[k] / tong * N)), b = L[k] / (n - 1); let i = 1, con = 0, [x, y] = t[0]; const g = a => { P.push([x, y, a, k]); }; if (t.length === 1 || !L[k]) { g(0); return; } g(Math.atan2(t[1][1] - t[0][1], t[1][0] - t[0][0])); for (let j = 1; j < n; j++) { con = b; while (i < t.length) { const dx = t[i][0] - x, dy = t[i][1] - y, d = Math.hypot(dx, dy); if (d >= con - 1e-9) { const p = d ? con / d : 0; x += dx * p; y += dy * p; g(Math.atan2(dy, dx)); break; } con -= d; x = t[i][0]; y = t[i][1]; i++; } if (i >= t.length) { const e = t.length - 1; g(Math.atan2(t[e][1] - t[e - 1][1], t[e][0] - t[e - 1][0])); break; } } });
    let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (const p of P) { x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); } const w = x1 - x0, h = y1 - y0, m = Math.max(w, h) || 1, sx = Math.max(w, m * .45), sy = Math.max(h, m * .45), cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;   // cho phép vẽ hơi dẹt hoặc hơi cao, nhưng 一 vẫn là nét ngang
    const n = P.length, F = new Float32Array(n * 4); P.forEach((p, i) => { F[i * 4] = (p[0] - cx) / sx; F[i * 4 + 1] = (p[1] - cy) / sy; F[i * 4 + 2] = Math.cos(2 * p[2]) * .13; F[i * 4 + 3] = Math.sin(2 * p[2]) * .13; }); return { F, n, k: T.length, nt: P.map(p => p[3]) };
  }
  function mot(a, b, xa, tran) {                      // trung bình khoảng cách từ mỗi điểm của a tới điểm gần nhất của b
    const F = a.F, G = b.F, n = a.n * 4, m = b.n * 4; let s = 0; for (let i = 0; i < n; i += 4) { let d = 9; const x = F[i], y = F[i + 1], u = F[i + 2], v = F[i + 3]; for (let j = 0; j < m; j += 4) { const p = x - G[j], q = y - G[j + 1], r = u - G[j + 2], t = v - G[j + 3], e = p * p + q * q + r * r + t * t; if (e < d) d = e; } d = Math.sqrt(d); if (xa) xa[i / 4] = d; s += Math.min(d, .4); if (s > tran) return s / a.n + 1; } return s / a.n;
  }
  const lech = (a, b, tran = 1e9) => { const p = mot(a, b, null, tran * a.n * 2); if (p > 1) return p; const q = mot(b, a); return (p + q) / 2 + Math.max(p, q) * .35 + Math.min(.05, Math.abs(a.k - b.k) / Math.max(a.k, b.k) * .06); };
  /* net: bảng nét mẫu {chữ: nét}. Trả về danh sách chữ giống nhất [[chữ, độ lệch]] */
  const kho = new WeakMap(), mau = (net, c) => { let K = kho.get(net); if (!K) kho.set(net, K = {}); return (K[c] = K[c] || may(giai(net[c]))); };
  function doan(net, ve, n = 6) { const a = may(ve), O = []; let tran = 9; for (const c in net) { const b = mau(net, c); if (Math.abs(b.k - a.k) > 4 + b.k * .6) continue; const d = lech(a, b, tran); if (d < 1) { O.push([c, d]); if (O.length > n) { O.sort((x, y) => x[1] - y[1]); O.length = n; tran = O[n - 1][1]; } } } return O.sort((x, y) => x[1] - y[1]); }
  /* Chấm hình vẽ cho chữ c: muc 2 = đúng, 1 = gần đúng (vẫn tính đúng), 0 = chưa giống. thieu: các nét mẫu chưa thấy trong hình vẽ */
  function cham(net, c, ve) {
    if (!net[c] || !ve.length) return null; const a = may(ve), b = mau(net, c), d = lech(a, b), D = doan(net, ve), hang = D.findIndex(x => x[0] === c), nhat = D[0] ? D[0][1] : d; const X = new Float32Array(b.n); mot(b, a, X); const T = {}; b.nt.forEach((k, i) => { const t = T[k] = T[k] || [0, 0]; t[0] += X[i] > .15 ? 1 : 0; t[1]++; });
    const thieu = Object.keys(T).filter(k => T[k][0] / T[k][1] > .55).map(Number), muc = d < .105 && hang === 0 ? 2 : (hang >= 0 && hang < 4 && d < .2 && d - nhat < .022) || (hang === 0 && d < .2) ? 1 : 0;
    return { muc, d, hang, giong: D[0] && D[0][0] !== c ? D[0][0] : '', thieu, soNet: b.k, daVe: a.k };
  }
  /* Vẽ một nét: chỗ gập giữ góc nhọn, chỗ cong thì uốn mềm */
  function duong(g, s) {
    g.beginPath(); g.moveTo(s[0][0], s[0][1]); const n = s.length; if (n < 2) { g.lineTo(s[0][0] + .1, s[0][1]); return; }
    for (let i = 1; i < n - 1; i++) { const [a, b, c] = [s[i - 1], s[i], s[i + 1]], u = Math.atan2(b[1] - a[1], b[0] - a[0]), v = Math.atan2(c[1] - b[1], c[0] - b[0]); let q = Math.abs(v - u); if (q > Math.PI) q = 2 * Math.PI - q; if (q > .85) g.lineTo(b[0], b[1]); else { g.quadraticCurveTo(b[0], b[1], (b[0] + c[0]) / 2, (b[1] + c[1]) / 2); } }
    g.lineTo(s[n - 1][0], s[n - 1][1]);
  }
  return { giai, may, doan, cham, duong };
});
