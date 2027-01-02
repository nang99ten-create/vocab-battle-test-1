/* KỸ SƯ ĐIỆN: bộ giải mạch điện. Không có hình, chạy được cả trong Node (tools/tests/ky-su-dien-test.cjs). Ghi chú: tools/ky-su-dien/DOC.md
 * Mạch = thiết bị (d) + dây (w). Mỗi cọc đấu là một nút, tên "Q1:2". Mỗi lượt giải phương trình nút (Kirchhoff) hai lần: xoay chiều (số phức) và một chiều.
 * Thiết bị tự cho biết phần tử của nó ở trạng thái hiện tại (pt) và tự đổi trạng thái theo điện áp, dòng điện vừa giải được (sau). */
(function (goc) {
  'use strict';
  const { abs, hypot, min, max, sqrt, cos, sin, PI, acos, exp } = Math, GOC0 = '0', W3 = 2 * PI / 3;
  const pha = (v, g) => [v * cos(g), v * sin(g)], PHA3 = v => [pha(v, 0), pha(v, -W3), pha(v, W3)];
  const z9 = (Z, pf) => [Z * pf, Z * sqrt(1 - pf * pf)], nghich = z => { const m = z[0] * z[0] + z[1] * z[1]; return [z[0] / m, -z[1] / m]; };
  /* dòng cho phép (A) của dây đồng bọc PVC đi trong ống hoặc máng, theo bảng IEC 60364-5-52 cách B1, 3 dây mang tải */
  const IZ = { .75: 8, 1: 12, 1.5: 15.5, 2.5: 21, 4: 28, 6: 36, 10: 50, 16: 68, 25: 89, 35: 110, 50: 134, 70: 171, 95: 207, 120: 239, 150: 262, 185: 296, 240: 346 };
  const CUON = { AC: 230, DC: 24 }, TU = { B: 4, C: 7.5, D: 15 };

  /* giải hệ phức (G + jB) v = i, khử Gauss chọn trụ, n nhỏ */
  function giai(n, A, B, x, y) {
    for (let k = 0; k < n; k++) {
      let p = k, m = -1; for (let i = k; i < n; i++) { const t = A[i * n + k] ** 2 + B[i * n + k] ** 2; if (t > m) { m = t; p = i; } }
      if (p !== k) { for (let j = k; j < n; j++) { let t = A[k * n + j]; A[k * n + j] = A[p * n + j]; A[p * n + j] = t; t = B[k * n + j]; B[k * n + j] = B[p * n + j]; B[p * n + j] = t; } let t = x[k]; x[k] = x[p]; x[p] = t; t = y[k]; y[k] = y[p]; y[p] = t; }
      const a = A[k * n + k], b = B[k * n + k], d = a * a + b * b || 1e-30;
      for (let i = k + 1; i < n; i++) {
        const c = A[i * n + k], e = B[i * n + k]; if (c === 0 && e === 0) continue; const f = (c * a + e * b) / d, g = (e * a - c * b) / d;
        for (let j = k + 1; j < n; j++) { const u = A[k * n + j], v = B[k * n + j]; if (u !== 0 || v !== 0) { A[i * n + j] -= f * u - g * v; B[i * n + j] -= f * v + g * u; } }
        x[i] -= f * x[k] - g * y[k]; y[i] -= f * y[k] + g * x[k];
      }
    }
    for (let i = n - 1; i >= 0; i--) { let p = x[i], q = y[i]; for (let j = i + 1; j < n; j++) { const u = A[i * n + j], v = B[i * n + j]; p -= u * x[j] - v * y[j]; q -= u * y[j] + v * x[j]; } const a = A[i * n + i], b = B[i * n + i], d = a * a + b * b || 1e-30; x[i] = (p * a + q * b) / d; y[i] = (q * a - p * b) / d; }
  }

  /* ================= THIẾT BỊ =================
   * cuc(t): danh sách cọc. pt(d, M): phần tử [a, b, {r | z, rdc | v (nguồn xoay chiều), vdc, ri}, tên]. sau(d, M, dt): đổi trạng thái, trả 1 nếu mạch đổi. */
  const TX = .002, D = {}, tiep = (d, a, b, dong) => { const h = d.hong && d.hong[a + '-' + b]; if (h === 'ho') return []; if (h === 'dinh') return [[a, b, { r: TX }, a + '-' + b]]; return dong ? [[a, b, { r: (h && h.r) || TX }, a + '-' + b]] : []; };
  const cap2 = n => Array.from({ length: n }, (_, i) => [String(i * 2 + 1), String(i * 2 + 2)]);
  const nhietCB = (d, M, dt, I, In, nguong, tau) => { const x = (I / In) ** 2; d.h = (d.h || 0) + (x - (d.h || 0)) * (1 - exp(-dt / tau)); return d.h > nguong; };
  const nhay = (d, M, ly) => { d.on = 0; d.nhay = ly; d.h = 0; M.bao('nhay', d, ly); return 1; };

  D.nguon3 = { cuc: () => ['L1', 'L2', 'L3', 'N', 'PE'], pt: d => d.tat ? [['N', GOC0, { r: .05 }], ['PE', GOC0, { r: .002 }]] : [...PHA3(d.u || 230).map((v, i) => d.mat && d.mat.includes('L' + (i + 1)) ? null : [['L1', 'L2', 'L3'][d.nguoc ? [1, 0, 2][i] : i], GOC0, { v, ri: d.ri || .035 }, 'L' + (i + 1)]).filter(Boolean), ['N', GOC0, { r: d.hongN ? 1e9 : .01 }, 'N'], ['PE', GOC0, { r: .002 }, 'PE']] };
  D.nguon1 = { cuc: () => ['L', 'N', 'PE'], pt: d => d.tat ? [['N', GOC0, { r: .05 }], ['PE', GOC0, { r: .002 }]] : [['L', GOC0, { v: [d.u || 230, 0], ri: .06 }, 'L'], ['N', GOC0, { r: .02 }, 'N'], ['PE', GOC0, { r: .002 }, 'PE']] };
  /* CB: p cực, in dòng định mức, c đường cong B C D */
  D.cb = {
    cuc: d => cap2(d.p).flat(), pt: d => cap2(d.p).flatMap(([a, b]) => tiep(d, a, b, d.on)),
    sau(d, M, dt) { if (!d.on) { d.h = (d.h || 0) * exp(-dt / 20); return 0; } const I = max(...cap2(d.p).map(([a, b]) => M.I(d, a + '-' + b))); d.i = I; if (I > d.in * (TU[d.c] || 8)) return nhay(d, M, 'tu'); if (nhietCB(d, M, dt, I, d.in, 1.9, I > d.in * 3 ? 40 : 14)) return nhay(d, M, 'nhiet'); return 0; }
  };
  D.dao = { cuc: d => cap2(d.p).flat(), pt: d => cap2(d.p).flatMap(([a, b]) => tiep(d, a, b, d.on)) };
  /* chống rò: so tổng dòng các cực */
  const cucR = d => (d.p === 4 ? [['1', '2'], ['3', '4'], ['5', '6'], ['N1', 'N2']] : [['1', '2'], ['N1', 'N2']]);
  D.rcd = {
    cuc: d => cucR(d).flat(), pt: d => [...cucR(d).flatMap(([a, b]) => tiep(d, a, b, d.on)), ...(d.thu && d.on ? [['2', 'N1', { r: 4000 }, 'thu']] : [])],
    sau(d, M, dt) { if (!d.on) return 0; let x = 0, y = 0, I = 0; for (const [a, b] of cucR(d)) { const i = M.Ip(d, a + '-' + b); x += i[0]; y += i[1]; I = max(I, hypot(i[0], i[1])); } d.ro = hypot(x, y); d.i = I; if (d.ro > (d.idn || .03) * .75 && !d.hongRo) return nhay(d, M, 'ro'); if (d.c) { if (I > d.in * (TU[d.c] || 8)) return nhay(d, M, 'tu'); if (nhietCB(d, M, dt, I, d.in, 1.9, 14)) return nhay(d, M, 'nhiet'); } return 0; }
  };
  D.chi = { cuc: d => cap2(d.p || 1).flat(), pt: d => cap2(d.p || 1).flatMap(([a, b], i) => (d.dut || [])[i] ? [] : tiep(d, a, b, d.on !== 0)), sau(d, M) { let k = 0; cap2(d.p || 1).forEach(([a, b], i) => { const I = M.I(d, a + '-' + b); if (I > d.in * 4) { (d.dut = d.dut || [])[i] = 1; M.bao('chay', d, 'chi'); k = 1; } }); return k; } };
  /* công tắc tơ: 3 cực chính, 13-14 thường mở, 21-22 thường đóng, cuộn A1 A2. un: áp cuộn, dc: cuộn một chiều */
  D.ctt = {
    cuc: d => ['1', '2', '3', '4', '5', '6', '13', '14', '21', '22', ...(d.phu2 ? ['43', '44', '31', '32'] : []), 'A1', 'A2'],
    pt: d => [...cap2(3).flatMap(([a, b]) => tiep(d, a, b, d.hut)), ...tiep(d, '13', '14', d.hut), ...tiep(d, '21', '22', !d.hut), ...(d.phu2 ? [...tiep(d, '43', '44', d.hut), ...tiep(d, '31', '32', !d.hut)] : []), ...cuon(d, 'A1', 'A2')],
    sau: (d, M, dt) => hutCuon(d, M, dt, 'A1', 'A2')
  };
  const cuon = (d, a, b) => (d.chay || (d.hong && d.hong.cuon === 'ho') ? [] : d.dc ? [[a, b, { r: 190, z: [190, 400] }, 'cuon']] : [[a, b, { z: [(d.un || 230) * 9, (d.un || 230) * 22], rdc: (d.un || 230) * 2.6 }, 'cuon']]);
  function hutCuon(d, M, dt, a, b) {
    const u = d.dc ? abs(M.Vd(d, a, b)) : M.Va(d, a, b), un = d.un || (d.dc ? 24 : 230), r = u / un; d.uc = u; if (r > 1.35 || (d.dc && M.Va(d, a, b) > 60)) { d.qua = (d.qua || 0) + dt; if (d.qua > .6 && !d.chay) { d.chay = 1; d.hut = 0; M.bao('chay', d, 'cuon'); return 1; } } else d.qua = 0;
    const dut9 = d.chay || d.hong && d.hong.cuon === 'ho', h = !dut9 && (d.hut ? r > .5 : r > .8); if (!!d.hut === h) return 0; d.hut = h ? 1 : 0; d.dem = (d.dem || 0) + 1; M.bao(h ? 'hut' : 'nha', d); return 1;
  }
  D.role = { cuc: () => ['A1', 'A2', '11', '12', '14', '21', '22', '24'], pt: d => [...tiep(d, '11', '12', !d.hut), ...tiep(d, '11', '14', d.hut), ...tiep(d, '21', '22', !d.hut), ...tiep(d, '21', '24', d.hut), ...cuon(d, 'A1', 'A2')], sau: (d, M, dt) => hutCuon(d, M, dt, 'A1', 'A2') };
  /* rơ le thời gian trễ đóng: 15-16 thường đóng, 15-18 thường mở */
  D.tgian = { cuc: () => ['A1', 'A2', '15', '16', '18'], pt: d => [...tiep(d, '15', '16', !d.het), ...tiep(d, '15', '18', d.het), ...cuon(d, 'A1', 'A2')], sau(d, M, dt) { const k = hutCuon(d, M, dt, 'A1', 'A2'); if (!d.hut) { d.dc9 = 0; if (d.het) { d.het = 0; return 1; } return k; } d.dc9 = (d.dc9 || 0) + dt; if (!d.het && d.dc9 >= (d.t || 5)) { d.het = 1; M.bao('hut', d); return 1; } return k; } };
  D.baopha = { cuc: () => ['L1', 'L2', 'L3', '11', '12', '14'], pt: d => [['L1', 'L2', { r: 9e4 }], ['L2', 'L3', { r: 9e4 }], ['L3', 'L1', { r: 9e4 }], ...tiep(d, '11', '14', d.hut), ...tiep(d, '11', '12', !d.hut)], sau(d, M) { const a = M.vp(d, 'L1'), b = M.vp(d, 'L2'), c = M.vp(d, 'L3'), u = [hypot(a[0] - b[0], a[1] - b[1]), hypot(b[0] - c[0], b[1] - c[1]), hypot(c[0] - a[0], c[1] - a[1])], cheo = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]), h = min(...u) > 340 && max(...u) < 440 && cheo < 0; if (!!d.hut === h) return 0; d.hut = h ? 1 : 0; M.bao(h ? 'hut' : 'nha', d); return 1; } };
  /* rơ le nhiệt: dat = dòng chỉnh */
  D.nhiet = {
    cuc: () => ['1', '2', '3', '4', '5', '6', '95', '96', '97', '98'], pt: d => [...cap2(3).flatMap(([a, b]) => tiep(d, a, b, 1)), ...tiep(d, '95', '96', !d.nhay), ...tiep(d, '97', '98', d.nhay)],
    sau(d, M, dt) { const i = cap2(3).map(([a, b]) => M.I(d, a + '-' + b)), I = max(...i), lech = I > .3 * d.dat && min(...i) < .2 * I ? 1.25 : 1; d.i = I; if (d.nhay) return 0; if (nhietCB(d, M, dt, I * lech, d.dat, 1.35, min(190, 25 + max(0, I / d.dat - 1.7) * 60))) { d.nhay = 1; M.bao('nhay', d, 'nhiet'); return 1; } return 0; }
  };
  /* nút nhấn: no -> 13-14, nc -> 11-12, kép có cả hai. khan: nút nấm dừng khẩn tự giữ */
  D.nut = { cuc: d => [...(d.nc ? ['11', '12'] : []), ...(d.no ? ['13', '14'] : [])], pt: d => [...(d.nc ? tiep(d, '11', '12', !d.an) : []), ...(d.no ? tiep(d, '13', '14', d.an) : [])] };
  D.xoay = { cuc: () => ['13', '14', '23', '24'], pt: d => [...tiep(d, '13', '14', d.vt === 1), ...tiep(d, '23', '24', d.vt === 2)] };
  D.den = { cuc: () => ['X1', 'X2'], pt: d => d.chay ? [] : d.dc ? [['X1', 'X2', { r: 1200 }, 'den']] : [['X1', 'X2', { r: 12000 }, 'den']], sau(d, M) { const u = d.dc ? abs(M.Vd(d, 'X1', 'X2')) : M.Va(d, 'X1', 'X2'), un = d.dc ? 24 : 230; if ((u > un * 1.4 || (d.dc && M.Va(d, 'X1', 'X2') > 60)) && !d.chay) { d.chay = 1; d.sang = 0; M.bao('chay', d, 'den'); return 1; } d.sang = d.chay ? 0 : min(1.2, u / un) ** 2; return 0; } };
  /* tải một pha: đèn, ổ cắm, bình nóng lạnh... pw công suất, rcd9: điện trở cách điện L-vỏ */
  D.tai = {
    cuc: d => d.pe === 0 ? ['L', 'N'] : ['L', 'N', 'PE'], pt: d => [...(d.chay || d.ngat ? [] : [['L', 'N', d.pf ? { z: z9(52900 / d.pw, d.pf), rdc: 40 } : { r: 52900 / d.pw }, 'tai']]), ...(d.ngat || d.pe === 0 ? [] : [['L', 'PE', { r: d.cd || 3e8 }, 'ro'], ['N', 'PE', { r: d.cdN || 3e8 }, 'roN']])],
    sau(d, M, dt) { const u = M.Va(d, 'L', 'N'); d.u = u; d.sang = d.chay || d.ngat ? 0 : min(1.6, (u / 230) ** 2); if (!d.chay && !d.ben && u > 285) { d.qua = (d.qua || 0) + dt; if (d.qua > 2.5) { d.chay = 1; d.sang = 0; M.bao('chay', d, 'quaap'); return 1; } } else d.qua = 0; return 0; }
  };
  D.ct1 = { cuc: () => ['L', '1'], pt: d => tiep(d, 'L', '1', d.on) };                       // công tắc 2 cực
  D.ct2 = { cuc: () => ['L', '1', '2'], pt: d => [...tiep(d, 'L', '1', !d.on), ...tiep(d, 'L', '2', d.on)] };   // công tắc 3 cực (đảo chiều)
  D.cau = { cuc: d => Array.from({ length: d.n }, (_, i) => String(i + 1)), pt: d => Array.from({ length: d.n - 1 }, (_, i) => [String(i + 1), String(i + 2), { r: 2e-4 }]), chung: 1 };   // thanh cái N, PE: các lỗ thông nhau
  D.domino = { cuc: d => Array.from({ length: d.n }, (_, i) => [i + 1 + 'a', i + 1 + 'b']).flat(), pt: d => Array.from({ length: d.n }, (_, i) => [i + 1 + 'a', i + 1 + 'b', { r: 1e-3 }, i + 1 + 'a-' + (i + 1) + 'b']) };
  /* động cơ không đồng bộ 3 pha: uw áp một cuộn dây, iw dòng một cuộn, 6 đầu dây trong hộp cực */
  D.motor = {
    cuc: () => ['U1', 'V1', 'W1', 'U2', 'V2', 'W2', 'PE'],
    pt(d) {
      const Z = d.uw / d.iw, s = d.bt ? 1 : min(1, abs(d.n || 0)), k = s > .85 ? 1 : 1 / 6 + (s / .85) ** 3 * .25, z = z9(Z * k * (d.bao || 1) * (d.lech && s > .5 ? .5 : 1) / (s > .85 && d.nang || 1), .35 + .48 * s), c = d.cd || {}, H = d.hong || {};
      return d.chay ? [['U1', 'V1', { r: 2 }], ['V1', 'W1', { r: 3 }], ['U1', 'PE', { r: 40 }]] : [...['U', 'V', 'W'].filter(x => H[x] !== 'ho').map(x => [x + '1', x + '2', { z, rdc: Z * .045 * (H[x] && H[x].r || 1) }, x]), ...['U', 'V', 'W'].map(x => [x + '1', 'PE', { r: c[x] || 9e8 }, 'cd' + x]), ...['UV', 'VW', 'WU'].map(x => [x[0] + '1', x[1] + '1', { r: c[x] || 2e9 }, 'cd' + x])];
    },
    sau(d, M, dt) {
      if (d.chay) return 0; const bt = Object.values(M.d).find(q => q.l === 'bt' && abs(q.f || 0) > .5), kf = bt ? max(.04, min(1.2, abs(bt.f) / 50)) : 1, v = ['U', 'V', 'W'].map(x => { if (d.hong && d.hong[x] === 'ho') return [0, 0]; const a = M.vp(d, x + '1'), b = M.vp(d, x + '2'); return [a[0] - b[0], a[1] - b[1]]; }), q = g => { let x = 0, y = 0; v.forEach((e, i) => { const c = cos(g * i * W3), s = sin(g * i * W3); x += e[0] * c - e[1] * s; y += e[0] * s + e[1] * c; }); return hypot(x, y) / 3 / d.uw / min(1, kf); };
      const p = q(1), m = q(-1), T = p * p - m * m, u = max(...v.map(e => hypot(...e))) / d.uw / min(1, kf), cu = [d.n || 0, d.lech, d.bao]; if (!!d.bt !== !!bt) { d.bt = bt ? 1 : 0; M.ban = 1; } d.i = max(M.I(d, 'U'), M.I(d, 'V'), M.I(d, 'W')); d.ir = d.i / d.iw; d.u = u;
      const bac = n => Math.round(min(1, abs(n)) * 8); let n = d.n || 0; d.lech = p > .15 && min(p, m) > .3 * max(p, m) ? 1 : 0; d.bao = u > 1.25 ? .32 : 1;
      if (abs(T) > .12) { const dich = (T > 0 ? 1 : -1) * kf; n += (dich - n) * (1 - exp(-dt * 3.2 * min(1.2, abs(T)) / (d.qt || 1))); } else if (abs(n) > .3 && max(p, m) > .4) { /* mất pha khi đang chạy: vẫn quay, dòng tăng */ } else n *= exp(-dt * (abs(n) > .02 ? 1.1 : 9)); if (abs(n) < .004 || d.ket) n = 0; d.n = n; /* ket: kẹt cơ, nang: quá tải cơ */ d.u9 = (d.u9 || 0);
      d.h = (d.h || 0) + ((d.i / d.iw) ** 2 - (d.h || 0)) * (1 - exp(-dt / 22)); d.ke = abs(n) < .05 && max(p, m) > .15 ? 1 : 0; if (d.h > 9) { d.chay = 1; d.n = 0; M.bao('chay', d, 'motor'); return 1; }
      return bac(cu[0]) !== bac(n) || cu[1] !== d.lech || cu[2] !== d.bao ? 1 : 0;
    }
  };
  /* nguồn 24 VDC */
  D.psu = { cuc: () => ['L', 'N', 'PE', '+', '-'], pt: d => d.chay ? [] : [['L', 'N', { r: 900, rdc: 4e5 }, 'vao'], ['-', GOC0, { r: 2e7 }], ...(d.ra ? [['+', '-', { vdc: 24, ri: .04, kac: 1 }, 'ra']] : [['+', '-', { r: 3e3 }]])], sau(d, M, dt) { const u = M.Va(d, 'L', 'N'), r = u > 90 ? 1 : 0, I = d.ra ? abs(M.Id(d, 'ra')) : 0; if ((u > 300 || M.Va(d, '+', '-') > 40) && !d.chay) { d.chay = 1; d.ra = 0; M.bao('chay', d, 'psu'); return 1; } if (I > 12) { d.ra = 0; d.nghi = 1.2; M.bao('ngan24', d); return 1; } if (d.nghi > 0) { d.nghi -= dt; return 0; } if (!!d.ra !== !!r) { d.ra = r; return 1; } d.i = I; return 0; } };
  /* bộ điều khiển: vào I (nguồn 24 V), ra Q (rơ le). d.q do chương trình đặt, d.vao là ảnh đầu vào */
  D.plc = {
    cuc: d => ['L+', 'M', '1M', ...Array.from({ length: d.ni || 8 }, (_, i) => 'I' + i), '1L', ...Array.from({ length: d.nq || 6 }, (_, i) => 'Q' + i)],
    pt: d => [['L+', 'M', { r: 260 }, 'nuoi'], ['M', GOC0, { r: 2e7 }], ...Array.from({ length: d.ni || 8 }, (_, i) => ['I' + i, '1M', { r: 6000 }, 'i' + i]), ...Array.from({ length: d.nq || 6 }, (_, i) => d.chayCT && (d.q || [])[i] ? ['1L', 'Q' + i, { r: .03 }, 'q' + i] : null).filter(Boolean)],
    sau(d, M, dt) {
      const u = M.Vd(d, 'L+', 'M'), c = u > 18 ? 1 : 0; if (!d.chay && (M.Va(d, 'L+', 'M') > 60 || u < -15)) { d.chay = 1; d.chayCT = 0; M.bao('chay', d, 'plc'); return 1; } const cu = (d.q || []).join(), c0 = d.chayCT; d.chayCT = c && !d.chay ? 1 : 0;
      d.vao = Array.from({ length: d.ni || 8 }, (_, i) => { const v = M.Vd(d, 'I' + i, '1M'); if (M.Va(d, 'I' + i, '1M') > 60 && !d.chay) { d.chay = 1; M.bao('chay', d, 'plc'); } return d.chayCT && abs(v) > 15 ? 1 : 0; }); if (d.ct && d.chayCT) d.q = d.ct(d.vao, dt, d); else if (!d.chayCT) d.q = []; return cu !== (d.q || []).join() || c0 !== d.chayCT ? 1 : 0;
    }
  };
  /* cảm biến 3 dây: nâu +, xanh -, đen tín hiệu. npn: đen kéo về âm */
  D.cbien = { cuc: () => ['BN', 'BK', 'BU'], pt: d => d.chay ? [] : [['BN', 'BU', { r: 2400 }, 'nuoi'], ...(d.co && d.nuoi ? [d.npn ? ['BK', 'BU', { r: 15 }, 'ra'] : ['BN', 'BK', { r: 15 }, 'ra']] : [])], sau(d, M) { const u = M.Vd(d, 'BN', 'BU'), n = u > 10 ? 1 : 0; if (!d.chay && M.Va(d, 'BN', 'BU') > 60) { d.chay = 1; M.bao('chay', d, 'cbien'); return 1; } if (!!d.nuoi !== !!n) { d.nuoi = n; return 1; } return 0; } };
  /* biến tần: vào 3 pha, ra U V W. chạy khi DI1 nối COM hoặc lệnh từ bàn phím. ts: thông số cài */
  D.bt = {
    cuc: () => ['R', 'S', 'T', 'PE', 'U', 'V', 'W', 'DI1', 'DI2', 'COM', '10V', 'AI', 'GND'],
    pt(d) { const f = abs(d.f || 0) / 50, t = d.ts || {}, u = min(1.15, f * 50 / (t.fdm || 50)) * (t.udm || 400) / 1.732; return d.chay ? [] : [['R', 'S', { r: f > .01 ? 90 : 4000 }], ['S', 'T', { r: f > .01 ? 90 : 4000 }], ['T', 'R', { r: f > .01 ? 90 : 4000 }], ['DI1', 'COM', { r: 1e5 }], ['DI2', 'COM', { r: 1e5 }], ...(f > .01 ? PHA3(u * max(.06, 1)).map((v, i) => ['UVW'[d.f < 0 ? [1, 0, 2][i] : i], GOC0, { v, ri: .05 }, 'r' + i]) : [])]; },
    sau(d, M, dt) { const a = M.Va(d, 'R', 'S'), b = M.Va(d, 'S', 'T'), on = a > 320 && b > 320 ? 1 : 0, c0 = [Math.round((d.f || 0) * 2), d.san]; if (!d.chay && max(M.Va(d, 'U', 'V'), 0) > 300 && !(abs(d.f) > 1)) { d.chay = 1; M.bao('chay', d, 'bt'); return 1; } if (!on) { d.loi = 0; d.t9 = 0; } else if (abs(d.f || 0) > 4) { /* tự bảo vệ: chạm đất, hở pha đầu ra */ const mt = Object.values(M.d).find(q => q.l === 'motor'), I3 = [0, 1, 2].map(i => M.I(d, 'r' + i)); if (mt && Object.values(mt.cd || {}).some(x => x < 60) && !d.loi) { d.loi = 'E.GF'; d.f = 0; M.bao('nhay', d, 'bt'); } d.t9 = max(...I3) > .3 && min(...I3) < .15 * max(...I3) ? (d.t9 || 0) + dt : 0; if (d.t9 > 1.5 && !d.loi) { d.loi = 'E.OPH'; d.f = 0; M.bao('nhay', d, 'bt'); } } d.san = on; const t = d.ts || {}, lenh = on && !d.loi ? (t.nguonlenh === 1 ? (M.thong(d.id + ':DI1', d.id + ':COM') ? 1 : 0) - (M.thong(d.id + ':DI2', d.id + ':COM') ? 1 : 0) : d.chay9 || 0) : 0, dich = lenh * min(t.fmax || 50, d.fdat == null ? 50 : d.fdat), buoc = 50 * dt / max(.1, abs(dich) > abs(d.f || 0) ? t.tang || 5 : t.giam || 5), f = d.f || 0; d.f = f < dich ? min(dich, f + buoc) : max(dich, f - buoc); d.i = max(M.I(d, 'r0'), M.I(d, 'r1'), M.I(d, 'r2')); return c0[0] !== Math.round(d.f * 2) || c0[1] !== d.san ? 1 : 0; }
  };
  /* chuỗi pin mặt trời: nguồn một chiều, sut: tỉ lệ dòng (bị che, hỏng) */
  D.pv = { cuc: () => ['+', '-'], pt: d => d.ho ? [] : [[d.nguoc ? '-' : '+', d.nguoc ? '+' : '-', { vdc: d.voc, ri: d.voc / (d.isc * (d.sut || 1)) * .16 }, 'pv'], ...(d.cd ? [['+', GOC0, { r: d.cd }, 'ro']] : [['-', GOC0, { r: 2e8 }]])] };
  D.tuBu = { cuc: () => ['U', 'V', 'W'], pt: d => ['UV', 'VW', 'WU'].map(x => [x[0], x[1], { z: [.2, -3 * 160000 / (d.kvar * 1000)], rdc: 1e6 }, x]) };
  D.taiDC = { cuc: () => ['+', '-'], pt: d => [['+', '-', { r: d.r || 20 }, 'tai']] };
  D.cocdat = { cuc: () => ['1'], pt: d => [['1', GOC0, { r: d.r || 4 }]] };

  /* ================= MẠCH ================= */
  class Mach {
    constructor(ds, day) { this.d = {}; for (const x of ds) { const d = this.d[x.id] = JSON.parse(JSON.stringify(x, (k, v) => typeof v === 'function' ? undefined : v)); if (x.ct) d.ct = x.ct; } this.w = (day || []).map(w => ({ ...w })); this.sk = []; this.tg = 0; this.ban = 1; this.va = {}; this.vd = {}; this.ia = {}; this.id9 = {}; this.iw = []; }
    bao(k, d, ly) { this.sk.push({ k, d: d && d.id, ly, tg: this.tg }); if (this.nghe) this.nghe(this.sk[this.sk.length - 1]); }
    cuc(id) { const d = this.d[id]; return D[d.l].cuc(d); }
    nhan() { const m = new Mach(Object.values(this.d), this.w); for (const i in this.d) if (this.d[i].ct) m.d[i].ct = this.d[i].tao ? this.d[i].tao() : this.d[i].ct; return m; }
    /* danh sách phần tử dạng [nút a, nút b, {..}, khóa] */
    ptu() { const r = []; for (const i in this.d) { const d = this.d[i]; for (const [a, b, e, k] of D[d.l].pt(d, this)) r.push([a === GOC0 ? GOC0 : i + ':' + a, b === GOC0 ? GOC0 : i + ':' + b, e, k ? i + '/' + k : null]); } this.w.forEach((w, j) => { if (w.dut) return; const r0 = .0178 * (w.dai || .6) / (w.s || 1.5) + .0012 + (w.long || 0); r.push([w.a, w.b, { r: r0 }, 'w' + j]); }); return r; }
    /* kieu: ac | dc | om (bơm 1 mA giữa hai que đo, tắt nguồn) */
    tinh(kieu, bom) {
      const E = this.ptu(), ten = new Map(), cha = [], tim = i => { while (cha[i] !== i) i = cha[i] = cha[cha[i]]; return i; }, so = x => { if (x === GOC0) return -1; let i = ten.get(x); if (i == null) { ten.set(x, i = cha.length); cha.push(i); } return i; };
      const ds = []; for (const [a, b, e, k] of E) { const i = so(a), j = so(b); let g = null, s = null; const nguon = e.v || e.vdc != null; if (kieu === 'ac') { if (e.v) { g = [1 / e.ri, 0]; s = e.v; } else if (e.vdc != null) g = e.kac ? [1 / 2, 0] : [1 / (e.ri + 1), 0]; else g = e.z ? nghich(e.z) : [1 / e.r, 0]; } else if (kieu === 'dc') { if (e.vdc != null) { g = [1 / e.ri, 0]; s = [e.vdc, 0]; } else g = e.v ? [1 / e.ri, 0] : [1 / (e.r != null ? (e.rdc || e.r) : e.rdc || hypot(...e.z)), 0]; } else { if (nguon) g = [1e-9, 0]; else g = [1 / (e.rdc || e.r || hypot(...e.z)), 0]; } ds.push([i, j, g, s, k]); if (i >= 0 && j >= 0) cha[tim(i)] = tim(j); }
      if (bom) { so(bom[0]); so(bom[1]); } const nhom = new Map(); for (let i = 0; i < cha.length; i++) { const r = tim(i); (nhom.get(r) || nhom.set(r, []).get(r)).push(i); }
      const vx = new Float64Array(cha.length), vy = new Float64Array(cha.length), dsN = new Map(); for (const x of ds) { const r = tim(x[0] >= 0 ? x[0] : x[1]); (dsN.get(r) || dsN.set(r, []).get(r)).push(x); }
      const gm = kieu === 'om' ? 1e-11 : 1e-9, p0 = bom ? ten.get(bom[0]) : -1, p1 = bom ? ten.get(bom[1]) : -1;
      /* hai que ở hai cụm rời nhau: gộp hai cụm để dòng đo chạy vòng qua đất */
      let N = [...nhom.values()], DS = r => dsN.get(r) || []; if (bom && tim(p0) !== tim(p1)) { const a = nhom.get(tim(p0)), b = nhom.get(tim(p1)), ra = tim(p0), rb = tim(p1); N = [[...a, ...b]]; DS = () => [...(dsN.get(ra) || []), ...(dsN.get(rb) || [])]; }
      for (const L of N) {
        const E2 = DS(tim(L[0])); if (!bom && !E2.some(x => x[3])) continue; if (bom && !L.includes(p0)) continue; const n = L.length, vt = new Map(L.map((x, i) => [x, i])), A = new Float64Array(n * n), B = new Float64Array(n * n), x = new Float64Array(n), y = new Float64Array(n); for (let i = 0; i < n; i++) A[i * n + i] = gm;
        for (const [a, b, g, s] of E2) { const i = a >= 0 ? vt.get(a) : -1, j = b >= 0 ? vt.get(b) : -1; if (i >= 0) { A[i * n + i] += g[0]; B[i * n + i] += g[1]; } if (j >= 0) { A[j * n + j] += g[0]; B[j * n + j] += g[1]; } if (i >= 0 && j >= 0) { A[i * n + j] -= g[0]; B[i * n + j] -= g[1]; A[j * n + i] -= g[0]; B[j * n + i] -= g[1]; } if (s) { const p = g[0] * s[0], q = g[0] * s[1]; if (i >= 0) { x[i] += p; y[i] += q; } if (j >= 0) { x[j] -= p; y[j] -= q; } } }
        if (bom) { x[vt.get(p0)] += 1e-3; x[vt.get(p1)] -= 1e-3; } giai(n, A, B, x, y); L.forEach((k, i) => { vx[k] = x[i]; vy[k] = y[i]; });
      }
      const V = {}; for (const [k, i] of ten) V[k] = [vx[i], vy[i]]; if (bom) return V; const I = {}; for (const [a, b, g, s, k] of ds) if (k) { const p = (a >= 0 ? vx[a] : 0) - (b >= 0 ? vx[b] : 0) - (s ? s[0] : 0), q = (a >= 0 ? vy[a] : 0) - (b >= 0 ? vy[b] : 0) - (s ? s[1] : 0); I[k] = [p * g[0] - q * g[1], p * g[1] + q * g[0]]; } return [V, I];
    }
    giai() { [this.va, this.ia] = this.tinh('ac'); [this.vd, this.id9] = this.tinh('dc'); this.ban = 0; }
    vp(d, c) { return this.va[d.id + ':' + c] || [0, 0]; }
    Va(d, a, b) { const x = this.vp(d, a), y = this.vp(d, b); return hypot(x[0] - y[0], x[1] - y[1]); }
    Vd(d, a, b) { const g = c => (this.vd[d.id + ':' + c] || [0])[0]; return g(a) - g(b); }
    Ip(d, k) { return this.ia[d.id + '/' + k] || [0, 0]; }
    I(d, k) { return hypot(...this.Ip(d, k)); }
    Id(d, k) { return (this.id9[d.id + '/' + k] || [0])[0]; }
    /* hai cọc có thông nhau qua dây và tiếp điểm đang đóng không (điện trở rất nhỏ) */
    thong(a, b, chiDay) { const E = chiDay ? this.w.filter(w => !w.dut).map(w => [w.a, w.b, { r: 0 }]).concat(Object.entries(this.d).filter(([, d]) => D[d.l].chung).flatMap(([i, d]) => D[d.l].pt(d).map(x => [i + ':' + x[0], i + ':' + x[1], { r: 0 }]))) : this.ptu(), ke = {}; for (const [x, y, e] of E) if (e.r != null && e.r < 1) { (ke[x] = ke[x] || []).push(y); (ke[y] = ke[y] || []).push(x); } const q = [a], t = new Set(q); while (q.length) { const x = q.pop(); if (x === b) return true; if (x === GOC0) continue; for (const y of ke[x] || []) if (!t.has(y)) { t.add(y); q.push(y); } } return false; }
    /* đồng hồ vạn năng */
    doV(a, b, dc) { const V = dc ? this.vd : this.va, x = V[a] || [0, 0], y = V[b] || [0, 0]; return dc ? x[0] - y[0] : hypot(x[0] - y[0], x[1] - y[1]); }
    song(a) { const x = this.va[a], y = this.vd[a]; return max(x ? hypot(...x) : 0, y ? abs(y[0]) : 0); }
    doR(a, b) { if (this.song(a) > 2 || this.song(b) > 2) return { song: 1 }; if (a === b) return { r: 0 }; const V = this.tinh('om', [a, b]), r = (V[a][0] - V[b][0]) / 1e-3; return { r }; }
    kep(j) { return [hypot(...(this.ia['w' + j] || [0, 0])), abs((this.id9['w' + j] || [0])[0])]; }
    /* chạy một nhịp */
    buoc(dt) { this.tg += dt; /* chap: tiếp xúc chập chờn, lúc thông lúc hở */ for (const o of this.chap || (this.chap = [...Object.values(this.d), ...this.w].filter(q => q.chap))) { if (!o.chap) continue; o.tc = (o.tc || 0) - dt; if (o.tc <= 0) { o.cc = o.cc ? 0 : 1; o.tc = o.cc ? .5 + Math.random() * 2.5 : 3 + Math.random() * 7; if (o.a) o.dut = o.cc; else o.hong = o.cc ? { [o.chap]: 'ho' } : null; this.ban = 1; } } if (this.ban) this.giai(); let k = 0; for (const i in this.d) { const d = this.d[i], f = D[d.l].sau; if (f && f(d, this, dt)) k = 1; } this.w.forEach((w, j) => { const I = this.kep(j)[0], z = IZ[w.s] || 16; w.nong = (w.nong || 0) + ((I / z) ** 2 - (w.nong || 0)) * (1 - exp(-dt / 10)); w.dinh = max(w.dinh || 0, w.nong); }); if (k) this.ban = 1; return k; }
    chay(s, dt = .05) { for (let t = 0; t < s; t += dt) this.buoc(dt); return this; }
    dat(id, o) { Object.assign(this.d[id], o); if (o.on) { this.d[id].nhay = 0; } this.ban = 1; return this; }
    nhan9(id, s = .3) { this.dat(id, { an: 1 }).chay(s); return this.dat(id, { an: 0 }).chay(.3); }
    noi(a, b, s = 1.5, mau = 'den') { this.w.push({ a, b, s, mau }); this.ban = 1; return this; }
  }
  Mach.D = D; Mach.IZ = IZ; goc.KDMach = Mach; if (typeof module !== 'undefined' && module.exports) module.exports = Mach;
})(typeof window !== 'undefined' ? window : globalThis);
