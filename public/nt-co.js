/* BỘ CỌ PIXEL của nông trại: đệm điểm ảnh, dải màu, khối tròn, lá, tán cây, viền tự động. Chạy trong trang (window.NTCo) và trong Node (require) */
(function (goc, tao) { const x = tao(); if (typeof module === 'object' && module.exports) module.exports = x; else goc.NTCo = x; })(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
const rnd = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const H = s => s.split(' ').map(x => parseInt(x, 16));
const R = {
  co: H('1f5f48 2e7f4a 47a04c 6dbb4c 9ad457 cdeb7c'), la: H('14403f 1c5f49 2f834b 57a94a 90cd52 cdec7e'), thong: H('102f42 164a50 226a5c 3a8b66 64b070 a4d886'),
  dao: H('5e2252 9a386f d15f8f ef8fb0 ffbccd ffe6e6'), hong: H('5b2030 95352f d15f30 f0913c ffc658 ffeb98'), go: H('341a2c 5b2c2f 8a4633 b86b3e dd9651 f7c87c'),
  dat: H('8f5636 b57840 d29a57 e6b76e f3d08c fbe4b0'), luong: H('3d2029 5c342f 7d4c37 9a6544 b88158 d3a074'), uot: H('281829 3f2530 58343a 704843 8a5d50 a77a66'),
  ngoi: H('211848 372868 523f92 7159b8 987fda c9b9f5'), vang: H('5e2e24 95552c cc8931 f0bb42 ffe072 fff7c4'), da: H('302b46 4b4866 6d6b8a 9391aa bbbaca e5e3e8'),
  nuoc: H('17427a 2264a0 338fc2 56b8d8 92dfec e2faf6'), xuong: H('4c4768 7e7b9e abaaca d2d2e6 eeeef8 ffffff'), ao: H('17122a 272039 3c3253 554a70 776a93 a396b8'), khan: H('46302f 6e5143 957259 b99673 d8ba95 f0dcbd'),
  do: H('4e1530 8c1f36 c93440 ee5a4c ff8e6b ffd0a8'), cam: H('6b2a22 a8481f df7422 f79a35 ffc35f ffeab0'), tim: H('2d1650 4a2580 7440b4 a066dc c998f4 efd6ff'), kem: H('8d6a63 b8958a dcc0a4 f0dcc0 faf0dc ffffff'), long: H('6d4a56 a0808a cbb3b4 e6d6d0 f7efe8 ffffff'), bo: H('4a2630 71403a 9c6146 c4875c e2b283 f7dbb4'), heo: H('8a3a58 bd5d78 e58b9a f7b1b3 ffd3cd ffeee8'), xanh: H('1b2a6b 2b479c 3f73cf 67a3ee a2cffb e3f3ff'), den: H('17122a 221c36 332b4a 4a4164 6b6086 968cac')
};
Object.assign(R, { lam: H('1c2a5e 2f4a8f 4b76c9 7fa6ea b4cffb eaf3ff'), den9: H('140f20 251c36 3b2f52 5a4c74 8579a0 c0b6d6'), hon: H('0f3a4a 1b6a78 35a6a6 74dccb b9f7e2 f3fffa'), nau: H('3a1c1c 5e3028 874a35 b06c48 d59a68 f3cd9c'), hog: H('6a1f4c a8336a dd5a8c f58cb0 ffbfd2 ffeaf0'), vag: H('6b4310 a97418 dfa326 f8cc4a ffe88a fffbd8'), tra: H('7c7f96 a9adc0 cfd3df e8ebf1 f8f9fc ffffff'), do9: H('3a0c1e 6b1429 a02033 cf3a40 ef6a5c ffb59a'), chan: H('3d5214 64801c 93ad2c bfd24a e2ec85 fbffd0'), bang9: H('2a5a8a 4a8fc0 7cc2e4 b0e4f6 dcf7ff ffffff') });
const tron = (a, b, t) => { const f = s => Math.round((a >> s & 255) * (1 - t) + (b >> s & 255) * t) << s; return f(16) | f(8) | f(0); };
class P {
  constructor(w, h) { this.w = w; this.h = h; this.d = new Int32Array(w * h).fill(-1); }
  g(x, y) { return x < 0 || y < 0 || x >= this.w || y >= this.h ? -1 : this.d[y * this.w + x]; }
  s(x, y, c) { x = Math.round(x); y = Math.round(y); if (x >= 0 && y >= 0 && x < this.w && y < this.h) this.d[y * this.w + x] = c; return this; }
  r(x, y, w, h, c) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) this.s(x + i, y + j, c); return this; }
  tron(cx, cy, rx, ry, c) { for (let y = Math.floor(cy - ry); y <= cy + ry; y++) for (let x = Math.floor(cx - rx); x <= cx + rx; x++) { const a = (x + .5 - cx) / rx, b = (y + .5 - cy) / ry; if (a * a + b * b <= 1) this.s(x, y, typeof c === 'function' ? c(a, b, x, y) : c); } return this; }
  /* khối tròn có sáng tối: nguồn sáng trên trái */
  khoi(cx, cy, rx, ry, D, o = {}) { const a0 = o.tu ?? 1, a1 = o.den ?? D.length - 1; return this.tron(cx, cy, rx, ry, (a, b, x, y) => { const z = Math.sqrt(Math.max(0, 1 - a * a - b * b)), l = -a * .42 - b * .62 + z * .62; let t = (l + .42) / 1.36; if (o.nhieu) t += (o.nhieu(x, y) - .5) * .18; return D[Math.max(a0, Math.min(a1, Math.floor(a0 + t * (a1 - a0 + 1))))]; }); }
  duong(x0, y0, x1, y1, c, w = 1) { const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))) || 1; for (let i = 0; i <= n; i++) this.r(Math.round(x0 + (x1 - x0) * i / n - (w - 1) / 2), Math.round(y0 + (y1 - y0) * i / n), w, 1, c); return this; }
  /* một chiếc lá cong từ cuống tới ngọn */
  la(x0, y0, x1, y1, w, D, o = {}) { const L = Math.hypot(x1 - x0, y1 - y0), n = Math.ceil(L * 2), mx = (x0 + x1) / 2, my = Math.min(y0, y1) - (o.cong ?? L * .28), nx = -(y1 - y0) / L, ny = (x1 - x0) / L; for (let k = 0; k <= n; k++) { const t = k / n, u = 1 - t, x = u * u * x0 + 2 * u * t * mx + t * t * x1, y = u * u * y0 + 2 * u * t * my + t * t * y1, W = w * Math.sin(Math.PI * Math.pow(t * .94 + .05, .8)); for (let q = -W; q <= W; q += .5) { const px = x + nx * q, py = y + ny * q, tr = (ny > 0 ? -q : q) * (nx * 0 + 1) / (W || 1), up = q * ny < 0 || (Math.abs(ny) < .25 && q * nx < 0); this.s(px, py, Math.abs(q) < .5 && w > 1.2 ? D[o.gan ?? 2] : up ? D[(o.s ?? 3) + (t > .35 && t < .75 && Math.abs(q) > W * .3 ? 1 : 0)] : D[o.t ?? 2]); } } return this; }
  /* tán lá: vòng tròn phủ các nét lá nhỏ, tối dưới, sáng trên */
  tan(V, D, seed, o = {}) { const r = rnd(seed), M = o.net || [[0, 0], [1, 0], [2, 0], [-1, 1], [0, 1], [1, 1], [2, 1], [0, 2], [1, 2]]; for (const [cx, cy, R0, ry0] of V) { const ry = ry0 || R0 * .86; this.tron(cx, cy, R0, ry, D[1]); const S = []; const n = R0 * ry * (o.day || .62); for (let i = 0; i < n; i++) { const a = r() * 6.283, d = Math.sqrt(r()) * 1.02, x = Math.cos(a) * d, y = Math.sin(a) * d, z = Math.sqrt(Math.max(0, 1 - d * d)); S.push([x, y, -x * .4 - y * .72 + z * .42 + (r() - .5) * .34]); } S.sort((a, b) => a[2] - b[2]); for (const [x, y, l] of S) { const t = Math.max(1, Math.min(4, Math.floor(1 + (l + .55) / 1.4 * 4))), X = Math.round(cx + x * R0), Y = Math.round(cy + y * ry), f = r() < .5 ? 1 : -1; for (const [a, b] of M) this.s(X + a * f, Y + b, D[b === 0 ? Math.min(5, t + (l > .5 ? 1 : 0)) : b === 2 ? Math.max(0, t - 1) : t]); } } return this; }
  chep(q, x, y, lat) { x = Math.round(x); y = Math.round(y); for (let j = 0; j < q.h; j++) for (let i = 0; i < q.w; i++) { const c = q.d[j * q.w + i]; if (c >= 0) this.s(x + (lat ? q.w - 1 - i : i), y + j, c); } return this; }
  /* viền: màu tối của điểm kề bên, ngả tím */
  vien(k = .72, c) { const o = this.d.slice(), g = (x, y) => x < 0 || y < 0 || x >= this.w || y >= this.h ? -1 : o[y * this.w + x]; for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++) if (g(x, y) < 0) { const n = [g(x, y + 1), g(x + 1, y), g(x - 1, y), g(x, y - 1)].find(v => v >= 0); if (n >= 0) this.s(x, y, c ?? tron(n, 0x1a1030, k)); } return this; }
  /* tranh chữ: mỗi ký tự một màu trong bảng B, dấu chấm là trong suốt */
  chu(x, y, A, B) { A.forEach((d, j) => [...d].forEach((k, i) => { if (k !== '.' && k !== ' ' && B[k] !== undefined) this.s(x + i, y + j, B[k]); })); return this; }
}
const bang = (...D) => { const o = {}; D.forEach((d, k) => d.forEach((c, i) => o[String.fromCharCode((k ? 97 + (k - 1) * 6 : 48) + i)] = c)); return o; };
function nhieu(seed, o) { const r = rnd(seed), n = 64, g = Array.from({ length: n * n }, r), S = t => t * t * (3 - 2 * t); return (x, y) => { x /= o; y /= o; const a = Math.floor(x), b = Math.floor(y), u = S(x - a), v = S(y - b), q = (i, j) => g[((j % n + n) % n) * n + (i % n + n) % n]; return (q(a, b) * (1 - u) + q(a + 1, b) * u) * (1 - v) + (q(a, b + 1) * (1 - u) + q(a + 1, b + 1) * u) * v; }; }

  /* đổ đệm điểm ảnh ra canvas */
  function anh(p) { const c = document.createElement('canvas'); c.width = p.w; c.height = p.h; const x = c.getContext('2d'), d = x.createImageData(p.w, p.h), u = new Uint32Array(d.data.buffer); for (let i = 0; i < u.length; i++) { const v = p.d[i]; if (v >= 0) u[i] = 0xff000000 | (v & 255) << 16 | v & 0xff00 | v >> 16; } x.putImageData(d, 0, 0); return c; }
  return { P, R, H, rnd, tron, bang, nhieu, anh };
});
