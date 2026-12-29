/* BA HÒN ĐẢO đi thuyền tới: đảo cát, đảo rừng mưa, đảo băng. Mỗi đảo là một khoảng ô ở vùng hàng 150 trở xuống, coi như một phòng ngoài trời:
 * có cây riêng để rung và chặt, đồ lượm riêng, quầy bán hạt và cây giống của xứ đó. Hình tự vẽ. */
(function (goc, tao) { if (typeof module === 'object' && module.exports) module.exports = tao(require('./nt-co.js'), require('./nt-dat.js'), require('./nt-nha.js')); else goc.NTDao = tao(goc.NTCo, goc.NTDat, goc.NTNha); })(typeof self !== 'undefined' ? self : this, function (CO, DA, NH) {
  'use strict'; const { P, R, H, rnd, tron, nhieu } = CO, { W, O } = DA, w = 46, h = 32, PI = Math.PI, n1 = nhieu(31, 22), n2 = nhieu(37, 7), n3 = nhieu(41, 3);
  const CAT = H('b98a56 d6ab72 ecc98d f6dda6 fcecc4 ffffff'), TU = H('8a93ad a9b3c8 c4cddd dbe2ee ebf0f7 ffffff'), RUNG = H('14463a 1f5f3e 2f7d42 459a48 74bd54 b2dd6a');
  /* cay: mã cây to mọc hoang trên đảo và tỉ lệ; noi: mã đồ lượm; nhom: nhóm hạt bán ở quầy */
  const DAO = [
    { ma: 'd0', ten: 'Đảo cát', x: 2, dat: CAT, noi: 'x', nhom: 'sm', cay: [50, 50, 51, 52, 53, 54, 50], gia: [50, 51, 52, 53, 54], nuoc: 0, bat: R.cam },
    { ma: 'd1', ten: 'Đảo rừng mưa', x: 52, dat: RUNG, noi: 'y', nhom: 'nd', cay: [55, 56, 57, 58, 14, 14, 15, 56], gia: [55, 56, 57, 58, 59, 14, 15], nuoc: 0, bat: R.la },
    { ma: 'd2', ten: 'Đảo băng', x: 102, dat: TU, noi: 'z', nhom: 'bt', cay: [60, 60, 61, 62, 63, 60], gia: [60, 61, 62, 63, 64], nuoc: 1, bat: R.xanh }
  ], Y0 = 152, ra = [120, 87.4];
  /* 0 đất, 2 nước, 5 cầu gỗ, 3 mép */
  function loai(i, X, Y) { const x = X / O, y = Y / O, j = ((n2(X + i * 700, Y) - .5) * 5 + (n3(X, Y + i * 90) - .5) * 2.4) / O; if (Math.abs(x - w / 2) < 1.5 && y > h - 7) return 5; const a = (x - w / 2) / (w / 2 - 3.2), b = (y - 14.4) / 12.4, d = Math.hypot(a, b) + Math.sin(Math.atan2(b, a) * 5 + i * 2) * .06 + j * .1; if (d > 1) return 2; if (d > .93) return 3; const ho = [[13, 10, 3.6, 2.2], [34, 19, 4, 2.4], [15, 20, 4.4, 2.6]][i]; if (Math.hypot((x - ho[0]) / ho[2], (y - ho[1]) / ho[3]) + j * .3 < 1) return 2; return 0; }
  /* nền đảo: loại đất cho mangMin của nt-net.js. Mép cát của đảo rừng dùng loại 3 */
  const loaiNen = i => (X, Y) => { const k = loai(i, X, Y); return k === 3 ? (i === 2 ? 0 : 3) : k; }, dai = i => ({ co: DAO[i].dat, kieu: [1, 0, 2][i], bang: i === 2 });
  function lap() {
    return DAO.map((D, i) => {
      const q = { ...D, i, y: Y0, w, h, ra, vao: [D.x + w / 2, Y0 + h - 3], ngoai: 1, D: [], nguoi: [], V: [], L9: [], nen: () => 0, mua: [1, 0, 3][i] }, r = rnd(700 + i), T = (x, y) => loai(i, x * O + 8, y * O + 8), chan = new Uint8Array(w * h), ghi = (x, y) => { chan[y * w + x] = 1; };
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (T(x, y) === 2) ghi(x, y); q.quay = [D.x + 23, Y0 + 19.6]; for (let x = 21; x < 26; x++) for (const y of [18, 19]) ghi(x, y); const giu = (x, y) => Math.abs(x - 23) < 4 && y > 15;
      for (let y = 2; y < h - 6; y++) for (let x = 2; x < w - 2; x++) { if (T(x, y) !== 0 || giu(x, y) || chan[y * w + x]) continue; const day = [.05, .15, .075][i]; let gan = 0; for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) if (chan[(y + b) * w + x + a]) gan = 1; if (gan || r() > day) continue; const n = r(), X = D.x + x, Y = Y0 + y; if (n < .72) { const t = D.cay[r() * D.cay.length | 0]; q.V.push({ k: 'cay', v: 't', t, s: r() * 9 | 0, o: Y * W + X, x: (X + .5) * O, y: (Y + 1) * O - 2, mua: q.mua }); ghi(x, y); } else { q.V.push({ k: ['daocat', 'daorung', 'daobang'][i], s: r() * 4 | 0, x: (X + .5) * O, y: (Y + 1) * O - 2 }); ghi(x, y); } }
      const di = new Uint8Array(w * h), Q = [(h - 3) * w + (w >> 1)]; di[Q[0]] = 1; while (Q.length) { const k = Q.pop(); for (const d of [1, -1, w, -w]) { const z = k + d; if (z >= 0 && z < w * h && !di[z] && !chan[z]) { di[z] = 1; Q.push(z); } } } for (let y = 1; y < h - 6; y++) for (let x = 1; x < w - 1; x++) if (di[y * w + x] && T(x, y) !== 5 && !giu(x, y)) q.L9.push((Y0 + y) * W + D.x + x);
      q.chan = chan; q.T = T; q.V.sort((a, b) => a.y - b.y); return q;
    });
  }
  function mo(L, T, C) { for (const q of L) { for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = (q.y + y) * W + q.x + x; T[i] = q.T(x, y); C[i] = q.chan[y * w + x]; } for (const x of [w / 2, w / 2 - 1]) for (const y of [h - 1, h]) { const i = (q.y + y) * W + q.x + x; T[i] = 5; C[i] = 0; } } }
  /* vật trang điểm: xương rồng con và đá trên cát, dương xỉ, khối băng */
  const V = {}; const O9 = (a, b, cx, cy, f, bg) => { const p = new P(a, b); f(p); p.vien(.7); return { p, cx, cy, bong: bg }; };
  V.daocat = s => (s % 2 ? O9(26, 20, 13, 17, p => p.khoi(11, 12, 9, 6, R.bo, { tu: 1 }).khoi(18, 13.6, 6, 4.6, R.bo, { tu: 1, den: 4 }).r(6, 9, 6, 1, R.bo[5]), [11, 3]) : O9(20, 22, 10, 20, p => { p.khoi(10, 14, 6, 6, R.co, { tu: 1, den: 4 }); for (const [x, y] of [[7, 11], [11, 10], [9, 15], [13, 14], [10, 18]]) p.s(x, y, R.kem[5]); p.khoi(10, 7, 2.6, 2.2, R.hog, { tu: 2 }); }, [6, 2]));
  V.daorung = s => O9(34, 28, 17, 26, p => { const D = s % 2 ? R.thong : R.la; for (const [a, b] of [[-15, 10], [15, 10], [-11, 19], [11, 19], [-4, 24], [5, 24]]) p.la(17, 26, 17 + a, 26 - b, 3, D, { cong: 6 }); if (s > 1) p.khoi(17, 13, 3, 3, R.do, { tu: 2 }).khoi(12, 17, 2.4, 2.4, R.do, { tu: 2 }); }, [12, 3]);
  V.daobang = s => O9(28, 32, 14, 29, p => { for (const [x, g, a] of s % 2 ? [[8, 14, 4], [16, 24, 5], [22, 12, 3]] : [[12, 20, 6], [21, 13, 4]]) for (let j = 0; j < g; j++) { const v = Math.min(a, j * .7 + .5); for (let q = -v; q <= v; q++) p.s(x + q, 29 - g + j, R.bang9[q < -v * .3 ? 5 : q < v * .2 ? 4 : 3]); } }, [11, 3]);
  return { DAO, lap, mo, loaiNen, dai, V, w, h };
});
