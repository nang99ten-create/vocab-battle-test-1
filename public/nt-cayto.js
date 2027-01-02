/* CÂY TO KIỂU PIXEL THẬT (02/01/2027, người dùng muốn đẹp như Stardew Valley và không cây nào giống cây nào).
 * Tán ghép từ nhiều cụm lá, mỗi cụm có mặt sáng ở trên bên trái, mặt tối ở dưới, mép là những chiếc lá nhỏ. Màu đi từng nấc, không chuyển mềm.
 * ve(id, { D, seed, qua, ... }) trả { p, cx, cy, bong, neo: chỗ treo quả }. Dáng cây ghi ở DANG, mỗi loài chọn dáng ở LOAI (mã loài = mã trong nt-them.js). Chạy trong trang, Worker và Node. */
(function (goc, tao) { const x = tao(typeof module === 'object' && module.exports ? require('./nt-co.js') : goc.NTCo); if (typeof module === 'object' && module.exports) module.exports = x; else goc.NTCayTo = x; })(typeof self !== 'undefined' ? self : this, function (CO) {
  'use strict'; const { P, R, H, rnd, tron, hs, N1, N2, N3, kep } = CO, PI = Math.PI;
  /* mẫu lá: mỗi mẫu là danh sách điểm [x, y, lệch nấc] */
  const LA = {
    tron: [[[0, 0, 1], [1, 0, 1], [0, 1, 0], [1, 1, 0], [2, 1, -1]], [[0, 0, 1], [1, 0, 0], [-1, 1, 0], [0, 1, 0]], [[0, 0, 1], [1, 0, 1], [2, 0, 0], [1, 1, -1]]],
    nhon: [[[0, 0, 1], [1, 1, 0], [2, 2, -1]], [[0, 0, 1], [-1, 1, 0], [-2, 2, -1]], [[0, 0, 1], [0, 1, 0], [0, 2, -1]]],
    hoa: [[[0, 0, 2], [1, 0, 1], [0, 1, 1], [1, 1, 0]], [[0, 0, 1], [1, 0, 2], [1, 1, 0]], [[0, 0, 1]]],
    xoe: [[[0, 0, 1], [1, 0, 1], [2, 0, 1], [1, 1, 0], [1, -1, 1]], [[0, 0, 0], [-1, 1, 1], [1, 1, 1], [0, 1, 0]], [[0, 0, 1], [1, 1, 0]]],
    dai: [[[0, 0, 1], [1, 0, 1], [2, 1, 0], [3, 1, 0]], [[0, 0, 1], [-1, 0, 1], [-2, 1, 0], [-3, 1, 0]], [[0, 0, 0], [0, 1, 0]]]
  };
  /* dáng tán: [[x, y, bán kính ngang, bán kính dọc], …] tính từ gốc cây, y âm là lên trên. than: [cao, dày trên, dày dưới], nhanh: cành lộ ra */
  const DANG = {
    tron: { V: [[0, -46, 26, 20], [-20, -44, 16, 14], [20, -44, 16, 14], [-12, -62, 17, 14], [12, -64, 17, 14], [0, -74, 13, 10], [-9, -34, 15, 10], [11, -33, 15, 10]], than: [36, 4, 6] },
    vom: { V: [[0, -52, 32, 18], [-32, -46, 17, 13], [32, -46, 17, 13], [-20, -62, 19, 14], [20, -62, 19, 14], [0, -72, 20, 13], [-14, -40, 17, 9], [16, -40, 17, 9]], than: [42, 5.5, 8], nhanh: [[-20, -44], [20, -45]] },
    tang: { V: [[-4, -38, 29, 12], [8, -54, 25, 12], [-5, -69, 20, 11], [3, -82, 13, 9]], than: [36, 4, 6.5], ho: 1 },
    giot: { V: [[0, -36, 22, 13], [-12, -46, 14, 12], [12, -46, 14, 12], [0, -58, 17, 14], [0, -73, 12, 12], [0, -86, 7, 9]], than: [28, 3.6, 5.5] },
    nghieng: { V: [[8, -50, 24, 16], [-12, -42, 15, 11], [28, -54, 16, 13], [4, -66, 19, 13], [22, -69, 15, 11], [14, -78, 11, 7]], than: [42, 4, 6.5], lech: 9, nhanh: [[-10, -40]] },
    may: { V: [[-22, -40, 16, 9], [22, -46, 17, 9], [-16, -62, 17, 9], [14, -70, 18, 10], [-2, -82, 14, 8]], than: [72, 3, 7], uon: 6, nhanh: [[-20, -38], [20, -43], [-14, -58], [13, -66]], ho: 1 },
    trung: { V: [[0, -40, 19, 13], [-9, -50, 15, 13], [9, -52, 15, 13], [0, -64, 19, 15], [-7, -78, 13, 12], [7, -80, 13, 12], [0, -90, 9, 8]], than: [32, 3.4, 5] },
    doi: { V: [[-16, -48, 18, 15], [18, -54, 20, 16], [-20, -62, 14, 11], [14, -70, 15, 12], [26, -64, 12, 10], [-2, -58, 14, 12]], than: [22, 5, 7.5], nhanh: [[-15, -46], [17, -50]], chac: 1 },
    bui: { V: [[0, -32, 24, 14], [-18, -28, 14, 12], [18, -28, 14, 12], [-10, -44, 16, 12], [11, -45, 16, 12], [0, -54, 12, 8]], than: [24, 2.6, 3.4], nhieu: 1 },
    non: { V: [[0, -30, 25, 11], [-8, -42, 16, 11], [9, -43, 16, 11], [0, -54, 16, 11], [0, -66, 11, 10], [0, -77, 7, 9]], than: [26, 3.6, 5.4] },
    du: { V: [[-24, -60, 19, 8], [24, -62, 19, 8], [0, -66, 26, 9], [-9, -73, 18, 7], [12, -74, 17, 7]], than: [44, 3.4, 5.5], nhanh: [[-22, -56], [22, -58], [-4, -62]], ho: 1 },
    cot: { V: [[0, -34, 11, 9], [-2, -46, 13, 11], [2, -60, 13, 12], [-1, -75, 11, 12], [0, -89, 8, 10]], than: [28, 2.6, 3.6] },
    dai: { V: [[0, -46, 20, 13], [-17, -56, 14, 12], [17, -50, 15, 12], [-5, -68, 18, 13], [13, -66, 13, 11], [2, -80, 12, 9]], than: [48, 3.2, 5], nhanh: [[16, -44]] }
  };
  /* [dáng, mẫu lá, cỡ] theo mã loài. Không ghi thì tính từ dáng chung */
  const LOAI = { 0: ['tron', 'tron', .94], 1: ['tron', 'tron', .86], 2: ['bui', 'tron', 1], 3: ['nghieng', 'dai', .9], 4: ['doi', 'tron', .86], 5: ['giot', 'tron', .92], 6: ['dai', 'xoe', .92], 7: ['vom', 'dai', 1.04], 8: ['tron', 'xoe', 1], 9: ['tang', 'tron', 1.02], 10: ['vom', 'tron', .98], 11: ['bui', 'tron', 1.1], 12: ['trung', 'xoe', 1.06], 13: ['non', 'dai', 1.18], 16: ['dai', 'dai', 1], 17: ['bui', 'nhon', .95], 18: ['doi', 'tron', 1], 19: ['nghieng', 'xoe', 1.02],
    20: ['vom', 'xoe', 1.12], 22: ['tang', 'dai', 1.16], 23: ['trung', 'dai', 1.02], 24: ['cot', 'tron', 1], 25: ['dai', 'xoe', 1.14], 26: ['tron', 'nhon', 1.02], 27: ['giot', 'tron', 1.1], 29: ['doi', 'xoe', 1.1], 30: ['trung', 'tron', .96], 32: ['tang', 'nhon', 1.08], 33: ['nghieng', 'nhon', 1.06], 34: ['tron', 'xoe', 1.12], 35: ['cot', 'dai', 1.06], 36: ['vom', 'nhon', 1.16], 38: ['vom', 'hoa', 1], 39: ['du', 'hoa', 1.1], 40: ['tang', 'hoa', 1], 41: ['trung', 'xoe', 1.08], 43: ['may', 'xoe', 1.04], 44: ['giot', 'hoa', 1.02],
    47: ['cot', 'nhon', 1.1], 49: ['may', 'hoa', 1.06], 52: ['nghieng', 'dai', 1], 57: ['dai', 'dai', .96], 61: ['tron', 'hoa', .9], 65: ['bui', 'hoa', 1.06], 66: ['cot', 'hoa', 1.08], 67: ['non', 'hoa', 1.1] };
  const CHUNG = ['tron', 'nghieng', 'giot', 'doi', 'trung', 'tang', 'bui', 'dai', 'non', 'vom', 'may'], MAUL = ['tron', 'xoe', 'dai', 'nhon'];

  function than(p, X, Y, t, D, lech = 0, uon = 0) {
    const [cao, w0, w1] = t; for (let j = 0; j <= cao; j++) { const k = j / cao, loe = k < .16 ? Math.pow(1 - k / .16, 1.6) * 3.4 : 0, w = w1 + (w0 - w1) * Math.min(1, k * 1.1) + loe, x0 = X + lech * k * k + Math.sin(k * PI * 1.6) * uon; for (let i = -Math.round(w); i <= Math.round(w); i++) { const u = i / (w + .5), vo = Math.sin(i * 2.1 + Math.sin(j * .22 + i) * 1.3) > .55, v = 3.2 - u * 1.9 - (vo ? 1 : 0) + (hs(i + 9, j >> 2) > .86 ? .8 : 0) - (k > .72 ? (k - .72) * 4 : 0); if (j < 2 && hs(i, 3) < .3 && Math.abs(u) > .5) continue; p.X9(Math.round(x0) + i, Y - j, D[kep(Math.round(v), 0, 5)]); } }
    return k => [X + lech * k * k + Math.sin(k * PI * 1.6) * uon, Y - cao * k];
  }
  const canh = (p, x0, y0, x1, y1, D, w = 2.4) => { const n = Math.ceil(Math.hypot(x1 - x0, y1 - y0)); for (let i = 0; i <= n; i++) { const t = i / n, x = x0 + (x1 - x0) * (1 - Math.pow(1 - t, 1.5)), y = y0 + (y1 - y0) * t, r = Math.max(1, Math.round(w * (1 - t * .55))); for (let a = 0; a < r; a++) p.X9(Math.round(x - r / 2 + a), Math.round(y), D[a === 0 ? 4 : a === r - 1 ? 1 : 3]); } };

  /* tán lá: V các cụm, D dải màu, mau mẫu lá */
  function tan(p, V, D, seed, mau = 'tron', o = {}) {
    const r = rnd(seed * 7919 + 13), M = LA[mau] || LA.tron, L = V.slice().sort((a, b) => b[1] - a[1]), W = p.W, Hh = p.H; let y0 = 1e9, y1 = -1e9, xa = 1e9, xb = -1e9; for (const [x, y, a, b] of V) { y0 = Math.min(y0, y - b); y1 = Math.max(y1, y + b); xa = Math.min(xa, x - a); xb = Math.max(xb, x + a); }
    const cx = (xa + xb) / 2, rx = (xb - xa) / 2 || 1, nen = D[0], cham = (x, y, v) => { x |= 0; y |= 0; if (x < 0 || y < 0 || x >= W || y >= Hh) return; p.d[y * W + x] = D[v < 0 ? 0 : v > 5 ? 5 : v]; };
    /* cụm dưới vẽ trước, cụm trên đè lên */
    L.forEach(([x, y, a, b], n) => {
      const sau = (y - y0) / (y1 - y0);
      for (let j = -Math.ceil(b); j <= b; j++) for (let i = -Math.ceil(a); i <= a; i++) { const u = i / a, v = j / b, d = u * u + v * v, mep = .94 + Math.sin(Math.atan2(v, u) * 7 + n * 2 + seed) * .06 + (hs(x + i, y + j) - .5) * .1; if (d > mep) continue; const X = x + i, Y = y + j, z = Math.sqrt(Math.max(0, 1 - d)), ngoai = -((X - cx) / rx) * .5 - ((Y - y0) / (y1 - y0) - .45) * 1.25, trong = -u * .5 - v * .95 + z * .3; let t = 2.55 + trong * 1.15 + ngoai * .85; if (d > .78 * mep && v > -.1) t = Math.min(t, v > .35 ? .4 : 1.2); cham(X, Y, Math.round(t - .25)); }
      /* từng chiếc lá */
      const dem = a * b * .34; for (let q = 0; q < dem; q++) { const g = r() * 2 * PI, e = Math.sqrt(r()) * 1.03, u = Math.cos(g) * e, v = Math.sin(g) * e, X = x + u * a, Y = y + v * b, ngoai = -((X - cx) / rx) * .5 - ((Y - y0) / (y1 - y0) - .45) * 1.25, t = 2.6 + (-u * .5 - v * .95 + Math.sqrt(Math.max(0, 1 - e * e)) * .3) * 1.15 + ngoai * .85 + (r() - .5) * .9; if (v > .55 && r() < .5) continue; const m = M[r() * M.length | 0]; for (const [i, j, k] of m) cham(Math.round(X) + i, Math.round(Y) + j, Math.round(t + k * .75)); }
      /* vài kẽ tối giữa các cụm */
      for (let q = 0; q < a * .5; q++) { const u = (r() - .5) * 1.5, v = .25 + r() * .6, X = Math.round(x + u * a), Y = Math.round(y + v * b); if (u * u + v * v > .9) continue; cham(X, Y, 1); cham(X + 1, Y, 1); if (r() < .5) cham(X + 1, Y + 1, 0); } void sau;
    }); void nen; void o;
  }
  /* viền: đậm theo màu chỗ đó, phía trên bên trái viền nhạt hơn để hình không bị cứng */
  function vien(p) { const W = p.W, Hh = p.H, o = p.d.slice(); for (let y = 0; y < Hh; y++) for (let x = 0; x < W; x++) { if (o[y * W + x] >= 0) continue; let c = -1, duoi = 0; if (x < W - 1 && o[y * W + x + 1] >= 0) c = o[y * W + x + 1]; if (y < Hh - 1 && o[(y + 1) * W + x] >= 0) c = o[(y + 1) * W + x]; if (x > 0 && o[y * W + x - 1] >= 0) { c = o[y * W + x - 1]; duoi = 1; } if (y > 0 && o[(y - 1) * W + x] >= 0) { c = o[(y - 1) * W + x]; duoi = 1; } if (c >= 0) p.d[y * W + x] = tron(c, 0x15132e, duoi ? .8 : .66); } p.m.fill(0); return p; }

  function dangCua(id, dang) { return LOAI[id] || (dang === 'cot' ? ['cot', MAUL[id % 4], 1 + id % 3 * .05] : [CHUNG[(id * 5 + (dang === 'to' ? 3 : 0)) % CHUNG.length], MAUL[(id * 3 + 1) % 4], (dang === 'to' ? 1.04 : .9) + id % 5 * .035]); }
  /* dang: dáng ghi trong bảng cây; D: dải màu lá; G: dải màu thân */
  function ve(id, dang, D, G = R.go, seed = 0, z = 1) {
    const [ten, mau, co0] = dangCua(id, dang), co = co0 * z, K = DANG[ten], W = 104, Hh = 116, p = new P(W, Hh), X = 50, Y = 111, r = rnd(id * 31 + seed + 5), lat = (id + seed) % 2 ? -1 : 1, s = co * (1 + (seed % 3 - 1) * .035); const V = K.V.map(([x, y, a, b]) => [Math.round(X + x * s * lat + (r() - .5) * 3), Math.round(Y + y * s + (r() - .5) * 3), a * s, b * s]), t = [K.than[0] * s, K.than[1] * s, K.than[2] * s], lech = (K.lech || 0) * s * lat;
    if (K.nhieu) { for (const [a, b] of [[-5, -9], [5, 8], [0, 1]]) { than(p, X + a, Y, [t[0], t[1], t[2]], G, b * s * .6); } } else { const q = than(p, X, Y, t, G, lech, (K.uon || 0) * lat), [nx, ny] = q(.72); for (const [a, b] of K.nhanh || []) canh(p, K.chac ? X : nx, K.chac ? Y - t[0] * .6 : Math.max(ny, Y + b * s + 7), X + a * s * lat, Y + b * s, G, K.chac ? 6 : 3.6); }
    if (G === R.tra || G === G.bach) for (let i = 0; i < 9; i++) { const y = Y - 3 - i * 3, x = X - 2 + (i * 5 % 4); p.X9(x, y, R.den[2]); p.X9(x + 1, y, R.den[3]); }
    /* tán rời từng tầng thì vẽ bóng của tầng trên lên thân */
    tan(p, V, D, id * 17 + seed, mau); vien(p); return { p, cx: X, cy: Y, bong: [Math.round((20 + 8 * co) * .8), 6], V, s };
  }
  /* thông, linh sam: các tầng lá kim rủ xuống. kieu 0 nón rộng, 1 gầy cao, 2 thưa tầng lộ thân */
  function thong(seed, D = R.thong, kieu = seed % 3, z = 1) {
    const C = [[9, 30, 10], [11, 21, 9], [6, 27, 14]][kieu].map((v, i) => (i ? Math.round(v * (i > 1 ? Math.sqrt(z) : z)) : Math.max(4, Math.round(v * Math.sqrt(z))))), p = new P(72, 116), X = 36, Y = 111, r = rnd(seed * 97 + 3), [n, w0, buoc] = C, cao = 18 + n * buoc + 6; than(p, X, Y, [cao - 8, 1.6, 4.4], R.go);
    for (let t = 0; t < n; t++) { const k = t / (n - 1), w = w0 * (1 - Math.pow(k, 1.15) * .88) * (1 + (r() - .5) * .1), yb = Y - 14 - t * buoc, h = buoc + (kieu === 2 ? 1 : 7); for (let i = -Math.round(w); i <= w; i++) { const u = i / w, rang = ((i + 40) % 4 < 2 ? 2 : 0) + (r() < .3 ? 1 : 0), d = Math.round(yb - Math.pow(Math.abs(u), 1.8) * 5 * (kieu === 2 ? -.6 : 1) + rang - Math.abs(u) * 2), tr = Math.round(yb - h * (1 - Math.abs(u)) - 2); for (let y = tr; y <= d; y++) { const f = (y - tr) / (d - tr + 1), soc = ((i * 2 + y) % 5 + 5) % 5; let v = 3.5 - u * 1.1 - f * 1.7 + (soc === 0 ? .9 : soc === 3 ? -.6 : 0); if (y === d) v = .6; else if (y === d - 1) v = Math.min(v, 1.6); p.X9(X + i, y, D[kep(Math.round(v), 0, 5)]); } } }
    for (let j = 0; j < 6; j++) { p.X9(X, Y - cao - j + 4, D[3]); if (j < 4) p.X9(X - 1, Y - cao - j + 6, D[4]); } vien(p); return { p, cx: X, cy: Y, bong: [16, 5] };
  }
  /* bụi cây: thấp, ba kiểu, có thể có hoa hoặc quả */
  function bui(seed, D = R.la, hoa) { const s = seed % 4, p = new P(40, 32), X = 20, Y = 29, V = [[[20, 17, 15, 10], [11, 21, 9, 8], [29, 21, 9, 8], [20, 12, 10, 7]], [[14, 19, 11, 9], [27, 17, 10, 11], [20, 22, 13, 6]], [[20, 20, 11, 9], [20, 11, 8, 7]], [[9, 22, 7, 6], [20, 20, 10, 8], [31, 22, 7, 6], [15, 15, 8, 6], [26, 15, 8, 6]]][s]; tan(p, V, D, seed + 50, ['tron', 'xoe', 'dai', 'nhon'][s]); if (hoa) { const r = rnd(seed + 8); for (let i = 0; i < 7; i++) { const v = V[i % V.length], x = Math.round(v[0] + (r() - .5) * v[2] * 1.3), y = Math.round(v[1] - v[3] * .25 + (r() - .5) * v[3]); for (const [a, b, c] of [[0, -1, 5], [-1, 0, 4], [1, 0, 3], [0, 1, 2]]) p.X9(x + a, y + b, hoa[c]); p.X9(x, y, R.vang[4]); } } vien(p); return { p, cx: X, cy: Y, bong: [14, 4] }; }
  /* treo quả lên tán: quả nằm ở nửa dưới các cụm, có bóng dưới quả */
  function treo(o, veQua, Q, id, n = 9) { const r = rnd(id * 53 + 7), V = o.V, L = []; for (let t = 0; t < 400 && L.length < n; t++) { const v = V[r() * V.length | 0], x = Math.round(v[0] + (r() - .5) * v[2] * 1.5), y = Math.round(v[1] + (r() - .35) * v[3] * 1.3); if (o.p.d[y * o.p.W + x] < 0 || o.p.d[(y + 4) * o.p.W + x] < 0 || L.some(([a, b]) => Math.hypot(a - x, (b - y) * 1.2) < 11)) continue; L.push([x, y]); } L.sort((a, b) => a[1] - b[1]); for (const [x, y] of L) { for (let i = -2; i < 3; i++) { const k = (y + 4) * o.p.W + x + i; if (o.p.d[k] >= 0) o.p.d[k] = tron(o.p.d[k], 0x15132e, .45); } veQua(o.p, x, y, Q); } o.p.m.fill(0); return o; }
  return { ve, treo, thong, bui, tan, than, vien, DANG, LOAI, dangCua };
});
