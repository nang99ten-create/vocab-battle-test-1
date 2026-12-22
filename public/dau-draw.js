/* ĐỐI KHÁNG: hình ảnh. Chỉ đặt, xoay, phóng các ẢNH VẼ SẴN (sprites/dau/), không tự vẽ hình.
 * Nhân vật là ảnh NGUYÊN NGƯỜI, mỗi dáng một ảnh (như Street Fighter 2): mỗi đòn 3 tới 6 dáng, dáng trúng đòn giữ lâu hơn.
 * Không trộn hai dáng với nhau; vị trí, độ nghiêng, độ nhún vẫn tính 60 lần mỗi giây nên chuyển động không giật.
 * Mọi dáng tính thẳng từ trạng thái trận nên tua lại được khi chơi online.
 *
 * Tên dáng: levi dt1xx, dt2xx, lkxx, klxx (ảnh ở chế độ từ vựng); vexor v1-xx ... v4-xx; còn lại là ảnh riêng của đối kháng:
 * do (đỡ), mat, bung (trúng đòn), choang, bay, roi, nam, da (đá), di1..di4 (đi), day (đứng dậy), nhay.
 */
(function () {
  'use strict';
  const SC = { levi: .7, vexor: .69 };              // đơn vị sân trên mỗi px ảnh
  const DANG = {                                    // dáng dùng chung theo trạng thái
    levi: { guard: 'dt117', up: 'lk16', top: 'lk18', fall: 'lk20', crouch: 'dt216', dash: 'lk03', back: 'dt215', rise: ['lk13', 'lk15'], win: ['kl41', 'kl40', 'kl39'], walk: ['di1', 'di2', 'di3', 'di4'] },
    vexor: { guard: 'v4-69', up: 'nhay', top: 'nhay', fall: 'nhay', crouch: 'v4-19', dash: 'v4-30', back: 'v3-17', rise: ['day', 'v4-19'], win: ['v4-08', 'v4-09', 'v4-10'], walk: ['v4-20', 'v4-22', 'v4-24', 'v4-22'] }
  };
  /* chuỗi dáng: [nhịp, dáng] */
  const ATK = {
    levi: {
      a1: [[0, 'dt108'], [5, 'dt109'], [7, 'dt110'], [14, 'dt115']],
      a2: [[0, 'dt105'], [4, 'dt106'], [6, 'dt112'], [13, 'dt114'], [17, 'dt115']],
      a3: [[0, 'dt116'], [4, 'lk08'], [9, 'da'], [20, 'lk08'], [26, 'dt116']],
      l1: [[0, 'dt216'], [4, 'dt113'], [8, 'lk06'], [18, 'lk08'], [25, 'dt117']],
      da: [[0, 'lk03'], [5, 'lk09'], [15, 'dt114'], [23, 'dt115']],
      ja: [[0, 'lk21'], [5, 'lk22'], [18, 'lk20']],
      n1: [[0, 'dt102'], [4, 'dt103'], [8, 'dt104'], [12, 'dt105'], [16, 'dt107'], [18, 'dt108'], [20, 'dt109'], [22, 'dt110'], [32, 'dt111'], [38, 'dt112'], [43, 'dt113'], [48, 'dt115'], [53, 'dt117']],
      n2: [[0, 'dt203'], [4, 'dt204'], [8, 'dt206'], [12, 'dt207'], [16, 'dt208'], [21, 'dt209'], [25, 'dt210'], [27, 'dt211'], [38, 'dt212'], [44, 'dt215'], [50, 'dt216'], [55, 'dt217']],
      c: [[0, 'dt105'], [5, 'lk02'], [6, 'lk03'], [27, 'lk04'], [36, 'dt115']],
      u: [[0, 'kl02'], [5, 'kl03'], [10, 'kl04'], [16, 'kl06'], [20, 'kl10'], [44, 'kl11'], [60, 'kl12']]
    },
    vexor: {
      a1: [[0, 'v4-31'], [6, 'v4-30'], [14, 'v4-31']],
      a2: [[0, 'v4-54'], [7, 'v4-55'], [14, 'v4-51']],
      a3: [[0, 'v4-31'], [5, 'v4-19'], [10, 'v4-35'], [21, 'v4-19'], [27, 'v4-69']],
      l1: [[0, 'v4-19'], [4, 'v4-47'], [9, 'v4-48'], [12, 'v4-49'], [20, 'v4-50'], [27, 'v4-69']],
      da: [[0, 'v4-30'], [6, 'v4-55'], [16, 'v4-50'], [24, 'v4-31']],
      ja: [[0, 'nhay'], [5, 'v4-35'], [18, 'nhay']],
      n1: [[0, 'v1-01'], [4, 'v1-02'], [8, 'v1-03'], [12, 'v1-04'], [18, 'v1-05'], [21, 'v1-06'], [24, 'v1-07'], [27, 'v1-08'], [36, 'v1-09'], [43, 'v1-10'], [50, 'v1-11']],
      n2: [[0, 'v2-01'], [4, 'v2-02'], [8, 'v2-03'], [12, 'v2-04'], [17, 'v2-05'], [22, 'v2-06'], [27, 'v2-07'], [38, 'v2-08'], [44, 'v2-09'], [50, 'v2-10'], [56, 'v2-12']],
      c: [[0, 'v4-31'], [6, 'v4-30'], [28, 'v4-32'], [38, 'v4-31']],
      u: [[0, 'v4-12'], [6, 'v4-15'], [12, 'v4-26'], [20, 'v2-10'], [50, 'v2-04'], [64, 'v2-08']]
    }
  };
  /* Đoạn diễn. a = dáng người đánh, v = dáng người bị đánh; ap, vp: [nhịp, x, y] so với chỗ bắt đầu; vr: [nhịp, góc nghiêng người bị đánh] */
  const CIN = {
    levi: {
      c: {
        a: [[0, 'lk04'], [4, 'lk05'], [8, 'lk06'], [17, 'lk07'], [22, 'lk08'], [26, 'lk09'], [36, 'lk10'], [42, 'dt112'], [45, 'lk06'], [55, 'lk11'], [61, 'lk12'], [66, 'lk13'], [78, 'lk14'], [86, 'lk15'], [91, 'lk16'], [97, 'lk18'], [103, 'lk26'], [108, 'lk27'], [112, 'lk29'], [120, 'lk30'], [125, 'lk33'], [140, 'lk34'], [150, 'lk36']],
        ap: [[0, 0, 0], [30, 20, 0], [44, 40, 0], [88, 40, 0], [98, 96, 270], [106, 110, 290], [112, 120, 170], [124, 60, 0], [158, 0, 0]],
        v: [[0, 'guard'], [8, 'mat'], [26, 'bung'], [45, 'bay'], [70, 'roi'], [84, 'choang'], [112, 'bay'], [118, 'roi'], [126, 'nam']],
        vp: [[0, 150, 0], [8, 156, 0], [26, 172, 0], [45, 196, 30], [62, 214, 60], [70, 216, 100], [84, 216, 300], [108, 216, 330], [118, 226, 0], [126, 236, 24], [134, 246, 0], [158, 250, 0]]
      },
      u: {
        a: [[0, 'kl12'], [22, 'kl13'], [34, 'kl14'], [46, 'kl15'], [54, 'kl16'], [66, 'kl17'], [76, 'kl18'], [84, 'kl26'], [92, 'kl27'], [97, 'kl28'], [118, 'kl24'], [138, 'kl23'], [152, 'kl19'], [164, 'kl20'], [178, 'kl21'], [192, 'kl22'], [212, 'kl29'], [222, 'kl31'], [231, 'kl32'], [235, 'kl33'], [250, 'kl34'], [260, 'kl38'], [276, 'kl39'], [288, 'kl41'], [302, 'kl43'], [310, 'kl48']], ap: [[0, 0, 0], [96, -24, 0], [318, 0, 0]],
        v: [[0, 'guard'], [56, 'do'], [100, 'mat'], [110, 'bay'], [134, 'roi'], [158, 'bay'], [186, 'roi'], [206, 'choang'], [228, 'roi'], [246, 'nam']],
        vp: [[0, 300, 0], [100, 300, 0], [110, 316, 40], [130, 322, 150], [172, 322, 210], [200, 322, 330], [226, 322, 350], [240, 326, 0], [250, 330, 40], [262, 330, 0], [318, 330, 0]]
      }
    },
    vexor: {
      c: {
        a: [[0, 'v4-30'], [5, 'v4-54'], [10, 'v4-55'], [22, 'v4-50'], [28, 'v1-06'], [34, 'v1-07'], [42, 'v1-08'], [52, 'v2-04'], [62, 'v2-10'], [80, 'v2-11'], [88, 'v2-04'], [96, 'v2-08'], [104, 'v3-16'], [110, 'v3-17'], [118, 'v4-28'], [121, 'v2-07'], [136, 'v2-03'], [148, 'v4-69']], ap: [[0, 0, 0], [30, -20, 0], [120, -10, 0], [164, 0, 0]],
        v: [[0, 'guard'], [10, 'bung'], [34, 'mat'], [48, 'choang'], [112, 'mat'], [121, 'bay'], [126, 'roi'], [134, 'nam']],
        vp: [[0, 150, 0], [10, 160, 0], [34, 176, 0], [56, 178, 0], [70, 184, 170], [86, 186, 210], [112, 188, 220], [122, 200, 0], [131, 226, 30], [140, 238, 0], [164, 240, 0]]
      },
      u: {
        a: [[0, 'v4-14'], [14, 'v4-15'], [30, 'v4-24'], [40, 'v4-26'], [52, 'v2-04'], [66, 'v2-10'], [92, 'v2-05'], [108, 'v2-08'], [117, 'v2-04'], [126, 'v2-12'], [136, 'v2-10'], [146, 'v2-03'], [157, 'v2-04'], [168, 'v2-08'], [178, 'v2-11'], [188, 'v2-07'], [200, 'v4-43'], [212, 'v4-44'], [222, 'v4-48'], [238, 'v4-49'], [250, 'v4-54'], [256, 'v4-55'], [274, 'v4-46'], [288, 'v4-08'], [298, 'v4-09'], [306, 'v4-10']], ap: [[0, 0, 0], [70, -70, 0], [330, -20, 0]],
        v: [[0, 'guard'], [72, 'choang'], [112, 'mat'], [122, 'choang'], [128, 'bung'], [138, 'choang'], [146, 'mat'], [157, 'choang'], [168, 'bung'], [179, 'choang'], [188, 'mat'], [202, 'choang'], [256, 'roi'], [264, 'nam']],
        vp: [[0, 300, 0], [74, 300, 0], [100, 300, 120], [186, 300, 130], [230, 300, 190], [254, 300, 200], [264, 300, 0], [272, 300, 30], [282, 300, 0], [330, 300, 0]]
      }
    }
  };
  const ease = p => p < .5 ? 2 * p * p : 1 - (2 - 2 * p) ** 2 / 2, out = p => 1 - (1 - p) ** 3, cl = (v, a, b) => v < a ? a : v > b ? b : v;
  const seq = (list, t) => { let i = 0; while (i < list.length - 1 && t >= list[i + 1][0]) i++; return [list[i][1], t - list[i][0]]; };
  const path = (l, t) => { let i = 0; while (i < l.length - 1 && t >= l[i + 1][0]) i++; const a = l[i], b = l[i + 1]; if (!b) return [a[1], a[2]]; const p = ease(cl((t - a[0]) / (b[0] - a[0]), 0, 1)); return [a[1] + (b[1] - a[1]) * p, a[2] + (b[2] - a[2]) * p]; };
  /* Dáng đang chiếu: n = tên dáng, r = nghiêng (độ, dương = chồm tới), y = nhún (1 = bình thường), x = dịch theo hướng nhìn */
  const D3 = (n, r, y, x) => ({ n, r: r || 0, y: y || 1, x: x || 0 });
  const nay = u => 1 + .045 * Math.exp(-u / 2.4) * Math.cos(u * 1.1);        // vừa đổi dáng thì nhún nhẹ một cái cho có lực
  function poseOf(f, now) {
    const t = f.t, Q = DANG[f.ch];
    if (f.st === 'atk') { const [n, u] = seq(ATK[f.ch][f.mv], t); return D3(n, 0, nay(u)); }
    if (f.st === 'walk') { const fw = f.vx * f.d > 0, k = Math.floor(t / 8) % 4, i = fw ? k : (4 - k) % 4, u = t % 8 / 8; return D3(Q.walk[i], fw ? 2 : -2, 1 + .012 * Math.sin(u * Math.PI)); }
    if (f.st === 'jump') return f.vy > 15 ? D3(Q.crouch, 0, .94) : f.vy > 5 ? D3(Q.up, 4) : f.vy > -7 ? D3(Q.top) : D3(Q.fall, f.ch === 'vexor' ? -8 : 0);
    if (f.st === 'dash') return f.kd ? D3(Q.back, -5) : t < 12 ? D3(Q.dash) : D3(Q.guard);
    if (f.st === 'block') return D3('do', f.stun > 0 ? -5 : 0, 1, f.stun > 0 ? -6 : 0);
    if (f.st === 'hit') { if (f.y > 0) return f.vy > -3 ? D3('bay', 0, 1) : D3('roi', 0, 1); return t > Math.max(12, f.stun - 6) ? D3('do', -3) : D3(f.cn % 2 ? 'mat' : 'bung', 0, nay(t)); }
    if (f.st === 'down') return t < 4 ? D3('roi') : t < 28 ? D3('nam') : t < 38 ? D3(Q.rise[0]) : D3(Q.rise[1]);
    if (f.st === 'dead') return t < 4 ? D3('roi') : D3('nam');
    if (f.st === 'win') return D3(t < 20 ? Q.guard : Q.win[Math.min(Q.win.length - 1, Math.floor((t - 20) / 14))], 0, 1 + .005 * Math.sin(now * .003));
    const br = Math.sin(now * .0045 + (f.d > 0 ? 0 : 2)); return D3(Q.guard, br * .5, 1 + br * .009);
  }
  function cinePose(C, who, ch, t) { const [n, u] = seq(C[who], t); return D3(n === 'guard' || n === 'dung' ? DANG[ch].guard : n, 0, who === 'v' && (n === 'roi' || n === 'nam') ? 1 : nay(u)); }

  /* ---------- vẽ một dáng, gốc = mặt đất giữa hai chân ---------- */
  let NG = null, IM = {}, KC = {};
  function body(g, ch, p, alpha) {
    const im = IM[ch + '-' + p.n], q = NG[ch][p.n]; if (!im || !q) return;
    const k = SC[ch]; g.save(); g.globalAlpha = alpha; g.translate(p.x, 0); if (p.r) g.rotate(p.r * Math.PI / 180); g.scale(k * (2 - p.y), k * p.y); g.drawImage(im, -q[2], -q[3], q[0], q[1]); g.restore();
  }
  function frames() {                               // mọi dáng cần tải, để tools/build_dau.py gom ảnh
    const o = {}; for (const c in DANG) { const s = new Set(['do', 'mat', 'bung', 'choang', 'bay', 'roi', 'nam']); for (const v of Object.values(DANG[c])) [v].flat().forEach(n => s.add(n)); for (const l of Object.values(ATK[c])) l.forEach(e => s.add(e[1])); for (const m of Object.values(CIN[c])) m.a.forEach(e => s.add(e[1])); o[c] = [...s]; } return o;
  }

  /* ---------- hiệu ứng: mỗi dòng là một chuỗi ảnh vẽ sẵn, đặt theo nhịp của đòn ----------
   * a, b: bắt đầu, độ dài (nhịp). im: các ảnh. x, y: chỗ đặt so với người đánh (y lên trên). x1, y1: điểm cuối.
   * w: bề rộng. s0, s1: phóng từ, tới. r, r1: xoay. an: điểm neo trong ảnh. bk: vẽ sau lưng. to: 'v' = theo đối thủ. o: độ đậm */
  const n3 = (p, a, b) => Array.from({ length: b - a + 1 }, (_, i) => p + String(a + i).padStart(3, '0')), n2 = (p, a, b) => Array.from({ length: b - a + 1 }, (_, i) => p + String(a + i).padStart(2, '0'));
  const FX = {
    levi: {
      a1: [{ a: 5, b: 13, im: n3('net_but_', 1, 3), x: 110, y: 205, x1: 170, w: 250, s0: .6, s1: 1 }],
      a2: [{ a: 5, b: 15, im: ['roi_cheo_001', 'roi_cheo_002'], x: 120, y: 195, x1: 170, w: 330, s0: .7, s1: 1, r: 24, r1: 4 }],
      a3: [{ a: 9, b: 18, im: ['roi_nuoc_001', 'roi_nuoc_004', 'roi_nuoc_006'], x: 130, y: 190, x1: 185, w: 360, s0: .7, s1: 1.05, r: -14, r1: 0 }],
      l1: [{ a: 7, b: 17, im: ['roi_cheo_002', 'roi_nuoc_004', 'roi_nuoc_006'], x: 120, y: 150, x1: 150, y1: 300, w: 380, s0: .7, s1: 1.1, r: -30, r1: -70 }],
      da: [{ a: 0, b: 12, im: n3('luot_', 1, 3), x: -60, y: 90, w: 300, s0: .8, s1: 1.05, bk: 1 }, { a: 5, b: 16, im: ['roi_cheo_003', 'roi_nuoc_006'], x: 130, y: 165, x1: 190, w: 360, s0: .7, s1: 1.05 }],
      ja: [{ a: 4, b: 18, im: ['roi_cheo_003'], x: 90, y: 110, x1: 130, y1: 60, w: 300, s0: .7, s1: 1 }],
n1: [
        { a: 0, b: 9, im: n3('tu_nuoc_', 1, 3), x: -70, y: 175, w: 250, s0: .6, s1: 1.1 }, { a: 8, b: 11, im: n3('mo_giay_', 1, 3), x: -130, y: 205, w: 400, s0: .7, s1: 1, an: [.95, .3], bk: 1 },
        { a: 17, b: 7, im: n3('roi_nuoc_', 1, 3), x: 60, y: 205, w: 560, s0: .7, s1: 1, an: [.06, .56] }, { a: 22, b: 14, im: ['roi_nuoc_004'], x: 90, y: 205, w: 560, s0: .92, s1: 1.04, an: [.04, .5] }, { a: 34, b: 13, im: n3('roi_nuoc_', 5, 6), x: 90, y: 180, w: 520, s0: 1, s1: .9, an: [.08, .56] },
        { a: 23, b: 20, im: n3('va_cham_', 1, 3), to: 'v', x: 0, y: 190, w: 380, s0: .6, s1: 1.15, hit: 1 }],
      n2: [{ a: 3, b: 15, im: n3('ve_an_', 2, 3), x: 90, y: 235, w: 230, s0: .3, s1: 1.1, r: 0, r1: 120 }, { a: 15, b: 12, im: n3('nen_nuoc_', 1, 3), x: 130, y: 225, w: 330, s0: .6, s1: 1.05, an: [.2, .5] }, { a: 26, b: 9, im: ['ca_chep_002'], x: 130, y: 210, w: 470, s0: .7, s1: 1, an: [.12, .48] }],
      c: [{ a: 4, b: 28, im: n3('luot_', 1, 3), x: -60, y: 90, w: 330, s0: .8, s1: 1.1 }],
      u: [{ a: 4, b: 66, im: n3('tran_an_', 1, 3), x: 0, y: 34, w: 430, s0: .3, s1: 1.1, bk: 1 }, { a: 10, b: 60, im: n3('ve_an_', 2, 3), x: 0, y: 200, w: 420, s0: .2, s1: 1.1, r: 0, r1: 160, bk: 1 }],
      cc: [
        { a: 5, b: 16, im: ['roi_cheo_001', 'roi_cheo_002'], x: 130, y: 190, w: 400, s0: .7, s1: 1.1, r: 14, r1: -4 }, { a: 22, b: 17, im: ['roi_cheo_003'], x: 140, y: 190, w: 420, s0: .7, s1: 1.1 },
        { a: 41, b: 20, im: ['roi_cheo_004', 'roi_nuoc_006'], x: 180, y: 200, w: 460, s0: .6, s1: 1.15 },
        { a: 62, b: 46, im: n3('cot_sen_', 1, 5), to: 'x', x: 216, y: 0, w: 330, s0: .8, s1: 1.12, an: [.5, .98], bk: 1 },
        { a: 92, b: 22, im: n3('thuy_quyen_', 2, 4), x: 90, y: 330, x1: 150, y1: 190, w: 400, s0: .5, s1: 1, bk: 1 },
        { a: 112, b: 40, im: n3('thuy_quyen_', 5, 6), x: 226, y: 0, w: 560, s0: .8, s1: 1.15, an: [.5, .93] }, { a: 113, b: 36, im: n3('song_chan_', 1, 2), x: 226, y: 40, w: 640, s0: .5, s1: 1.2, o: .8, bk: 1 }
      ],
      uc: [
        { a: 0, b: 96, im: n3('ve_an_', 2, 3), x: -20, y: 200, w: 470, s0: 1, s1: 1.15, r: 0, r1: 200, bk: 1 }, { a: 0, b: 120, im: n3('trieu_dang_', 1, 3), x: 0, y: 0, w: 640, s0: .7, s1: 1.1, an: [.5, .92], bk: 1, o: .85 },
        { a: 56, b: 60, im: n3('cong_', 1, 3), x: -170, y: 330, w: 420, s0: .2, s1: 1, bk: 1 },
        { a: 84, b: 30, im: ['hai_long_001', 'hai_long_002', 'hai_long_003'], x: -150, y: 320, x1: 330, y1: 190, w: 720, s0: .45, s1: 1.05 },
        { a: 112, b: 22, im: ['hai_long_005', 'hai_long_006'], x: 340, y: 210, x1: 330, y1: 260, w: 700, s0: 1, s1: 1 },
        { a: 132, b: 50, im: ['hai_long_007', 'hai_long_008', 'hai_long_007'], to: 'v', x: 0, y: 165, w: 600, s0: .95, s1: 1.05, r: 0, r1: -70 },
        { a: 180, b: 46, im: ['hai_long_011', 'hai_long_012'], x: 322, y: 0, y1: 60, w: 420, s0: .9, s1: 1.15, an: [.5, .97], bk: 1 },
        { a: 222, b: 16, im: ['hai_long_013'], x: 324, y: 420, y1: 40, w: 480, s0: 1, s1: 1.1, an: [.5, .85] },
        { a: 234, b: 40, im: ['hai_long_014', 'no_nuoc_002'], x: 326, y: 0, w: 620, s0: .85, s1: 1.25, an: [.5, .95] }, { a: 236, b: 50, im: n3('song_chan_', 1, 3), x: 326, y: 60, w: 900, s0: .4, s1: 1.2, bk: 1 },
        { a: 258, b: 56, im: n3('phong_an_', 1, 3), x: 328, y: 150, w: 400, s0: 1.6, s1: .9, r: -60, r1: 0 }
      ]
    },
    vexor: {
      a1: [{ a: 5, b: 13, im: ['bk_01', 'bk_04'], x: 120, y: 205, x1: 180, w: 260, s0: .6, s1: 1 }],
      a2: [{ a: 6, b: 15, im: ['bk_02', 'bk_04'], x: 120, y: 200, x1: 190, w: 310, s0: .7, s1: 1, r: 14, r1: -6 }],
      a3: [{ a: 10, b: 18, im: ['bk_03', 'bk_02', 'bk_04'], x: 140, y: 195, x1: 200, w: 360, s0: .7, s1: 1.05 }],
      l1: [{ a: 8, b: 18, im: ['bk_01', 'bk_02', 'bk_04'], x: 130, y: 160, x1: 160, y1: 310, w: 380, s0: .7, s1: 1.1, r: -35, r1: -75 }],
      da: [{ a: 0, b: 14, im: n2('ab_', 1, 4), x: -40, y: 18, w: 280, s0: .7, s1: 1.1, bk: 1 }, { a: 6, b: 15, im: ['bk_01', 'bk_04'], x: 150, y: 190, x1: 220, w: 330, s0: .7, s1: 1.05 }],
      ja: [{ a: 4, b: 18, im: ['bk_03'], x: 90, y: 110, x1: 130, y1: 70, w: 300, s0: .7, s1: 1, r: 34 }],
n1: [
        { a: 11, b: 6, im: ['an_02'], ln: [110, 280], fly: 1, w: 210 }, { a: 17, b: 11, im: ['ct_04'], ln: [70, 250], w: 24, hit: 1 }, { a: 28, b: 8, im: ['ct_04'], ln: [62, 240], w: 24, hit: 1 },
        ...['s', 't'].flatMap(l => [[17, 3, 1], [20, 3, 2], [23, 4, 3], [27, 8, 4], [35, 9, 5], [44, 7, 6]].map(e => ({ a: e[0], b: e[1], im: ['ast_0' + e[2] + l], to: 'v', x: 0, y: 33, kc: 1, k: .32, bk: l === 's' ? 1 : 0, hit: 1, hold: 1 }))),
        { a: 26, b: 24, im: n2('ab_', 1, 4), to: 'v', x: 0, y: -4, w: 430, s0: .7, s1: 1.1, an: [.5, .9], hit: 1 }],
      n2: [
        ...[[0, 5, 1, 6, 258, 0.3357, 0.2867], [5, 5, 2, 37, 233, 0.3508, 0.2998], [10, 5, 3, 37, 197, 0.376, 0.3039], [15, 5, 4, 37, 285, 0.41, 0.4384], [20, 4, 5, 3, 313, 0.5194, 0.4826], [24, 3, 6, 22, 264, 0.483, 0.41], [27, 11, 7, -14, 282, 0.5553, 0.4189], [38, 7, 8, 48, 285, 0.4672, 0.424], [45, 6, 9, 20, 240, 0.5198, 0.3568], [51, 5, 11, 29, 254, 0.3551, 0.3024], [56, 6, 12, 27, 284, 0.3173, 0.3221]].map(e => ({ a: e[0], b: e[1], im: ['br_' + String(e[2]).padStart(2, '0')], x: e[3], y: e[4], kc: 1, k: e[5], ky: e[6], hold: 1 })),   // [từ, dài, ảnh, x, y, tỉ lệ ngang, dọc]
        { a: 27, b: 18, im: n2('bk_', 1, 4), x: 250, y: 150, x1: 310, w: 430, s0: .7, s1: 1.1 }],
      c: [{ a: 6, b: 26, im: n2('ab_', 1, 4), x: -40, y: 18, w: 300, s0: .7, s1: 1.1, bk: 1 }],
      u: [{ a: 4, b: 66, im: n2('flat_', 1, 3), x: 0, y: 6, w: 520, s0: .3, s1: 1.1, bk: 1 }, { a: 14, b: 56, im: n2('cb_', 1, 4), x: 0, y: 20, w: 420, s0: .4, s1: 1, an: [.5, .9], bk: 1, o: .8 }],
      cc: [
        { a: 7, b: 16, im: ['bk_02', 'bk_04'], x: 140, y: 200, w: 380, s0: .7, s1: 1.1 },
        { a: 26, b: 26, im: ['cp_01'], x: 60, y: 420, x1: 170, y1: 60, w: 210, s0: 1, s1: 1, an: [.95, .95] }, { a: 34, b: 34, im: ['cp_02', 'cp_03'], x: 172, y: 14, w: 230, s0: 1, s1: 1, an: [.78, .86] }, { a: 40, b: 28, im: ['cp_05', 'cp_06'], x: 184, y: 14, w: 230, s0: 1, s1: 1, an: [.22, .86] },
        { a: 58, b: 60, im: n2('grip_', 1, 3), to: 'v', x: 0, y: 470, w: 520, s0: 1, s1: 1, an: [.5, .3] }, { a: 58, b: 60, im: ['rope'], to: 'v', x: -30, y: 300, w: 12, s0: 1, s1: 1, an: [.5, 0], rope: 170 }, { a: 58, b: 60, im: ['rope'], to: 'v', x: 34, y: 300, w: 12, s0: 1, s1: 1, an: [.5, 0], rope: 170 },
        { a: 84, b: 20, im: ['cf_01', 'cf_03'], x: 135, y: 325, w: 300, s0: .7, s1: 1 }, { a: 103, b: 18, im: ['cf_04', 'cf_05'], x: 140, y: 325, w: 330, s0: 1, s1: 1.1 },
        { a: 112, b: 34, im: n2('cd_', 4, 6), x: 206, y: 0, w: 280, s0: 1, s1: 1.15, an: [.5, .97], bk: 1 }, { a: 119, b: 40, im: n2('cb_', 3, 7), x: 214, y: 8, w: 640, s0: .7, s1: 1.15, an: [.5, .88] }
      ],
      uc: [
        { a: 66, b: 192, im: n2('grip_', 1, 3), to: 'v', x: 0, y: 500, y1: 480, w: 620, s0: 1, s1: 1, an: [.5, .3], hold: 1 },
        { a: 72, b: 182, im: ['rope'], to: 'v', x: -34, y: 308, w: 13, an: [.5, 0], rope: 200, hold: 1 }, { a: 72, b: 182, im: ['rope'], to: 'v', x: 38, y: 308, w: 13, an: [.5, 0], rope: 200, hold: 1 },
        { a: 78, b: 28, im: n2('double_', 1, 5), x: 560, y: 0, w: 210, s0: 1, s1: 1, an: [.5, .98], fit: 340, hold: 1 }, { a: 106, b: 8, im: ['double_08', 'double_09'], x: 510, y: 0, fit: 345, an: [.5, .98], hold: 1 }, { a: 114, b: 10, im: ['double_10'], x: 510, y: 0, fit: 345, an: [.5, .98], hold: 1 }, { a: 124, b: 8, im: ['double_11'], x: 500, y: 0, fit: 345, an: [.5, .98], hold: 1 }, { a: 132, b: 10, im: ['double_13', 'double_14'], x: 480, y: 0, fit: 350, an: [.5, .98], hold: 1 }, { a: 142, b: 14, im: ['double_15', 'double_16'], x: 470, y: 0, fit: 352, an: [.6, .98], hold: 1 }, { a: 156, b: 10, im: ['double_20', 'double_21'], x: 480, y: 0, fit: 320, an: [.5, .98], hold: 1 }, { a: 166, b: 14, im: ['double_08', 'double_09'], x: 500, y: 0, fit: 345, an: [.5, .98], hold: 1 }, { a: 180, b: 20, im: ['double_16'], x: 470, y: 0, fit: 352, an: [.6, .98], hold: 1 }, { a: 200, b: 34, im: ['double_23', 'double_24', 'double_25', 'double_26', 'double_27'], x: 540, y: 0, fit: 330, an: [.5, .98], hold: 1 },
        ...[108, 126, 146, 168, 188].map((a, i) => ({ a, b: 14, im: [i % 2 ? 'bk_02' : 'bk_01', 'bk_04'], x: 330, y: 330, w: 330, s0: .7, s1: 1.1, fl: 1 })),
        { a: 252, b: 40, im: n2('cd_', 4, 6), x: 300, y: 0, w: 340, s0: 1, s1: 1.2, an: [.5, .97], bk: 1 }, { a: 256, b: 60, im: n2('cb_', 1, 8), x: 300, y: 8, w: 860, s0: .7, s1: 1.15, an: [.5, .88] }
      ]
    }
  };
  const SHOT = { levi: { im: ['ca_chep_003', 'ca_chep_004'], w: 480, r: 0 } };
  const BURST_TO = { levi: { im: n3('no_nuoc_', 1, 3), w: 420 } };          // cá chép nước vỡ
  const BURST = { levi: { im: n3('va_cham_', 1, 3), w: 270 }, vexor: { im: ['cb_05', 'cb_07'], w: 300 } };
  /* Màn che cả khung (ảnh đầy màn hình) trong kết liễu: [từ, dài, ảnh] và ảnh cận mặt trượt vào */
  const FULL = { vexor: { u: [[0, 24, ['mo_06', 'mo_05', 'mo_04', 'mo_03', 'mo_02', 'mo_01']], [24, 22, ['mo_01']], [46, 24, ['mo_01', 'mo_02', 'mo_03', 'mo_04', 'mo_05', 'mo_06']], [292, 20, ['mo_06', 'mo_05', 'mo_04', 'mo_03', 'mo_02', 'mo_01']], [312, 18, ['mo_01', 'mo_02', 'mo_04', 'mo_06']]] }, levi: {} };
  const CUT = { levi: { u: [6, 56, 'can_mat', 0] }, vexor: { u: [8, 44, 'face_01', 0], u2: [214, 36, 'face_02', 1] } };

  function names(chi) {                              // chi: chỉ một nhân vật
    const FX = chi ? { [chi]: FX0[chi] } : FX0, loc = o => chi ? (o[chi] ? { [chi]: o[chi] } : {}) : o, s = new Set(); for (const c in FX) for (const m in FX[c]) for (const e of FX[c][m]) e.im.forEach(i => s.add(i));
    for (const o of [SHOT, BURST, BURST_TO].map(loc)) for (const c in o) o[c].im.forEach(i => s.add(i));
    for (const c in loc(FULL)) for (const m in FULL[c]) for (const e of FULL[c][m]) e[2].forEach(i => s.add(i)); for (const c in loc(CUT)) for (const m in CUT[c]) s.add(CUT[c][m][2]);
    if (!chi) s.add('bg_01'); return [...s];
  }
  /* ---------- 12 nhân vật khai trong dau-nv.js: đổi bảng chiêu thành các bảng ở trên ---------- */
  const FX0 = FX, RONG = {}, NEN = {}, DAUNV = window.DAUNV || {}, FXD = window.DAU_FX_ || (typeof DAU_FX !== 'undefined' ? DAU_FX : null);
  if (FXD) for (const c in DAUNV) {
    const n = DAUNV[c], im = t => FXD[c][t].map(e => { RONG[e[0]] = e[1]; return e[0]; }), fx = l => (l || []).map(e => ({ ...e, im: im(e.im) }));
    SC[c] = 1 / 1.15; DANG[c] = n.dang; ATK[c] = {}; FX[c] = {}; CIN[c] = n.cine; NEN[c] = n.nen; FULL[c] = {};
    for (const m in n.mv) {
      const q = n.mv[m], k = q.tu.length, ve = q.sau || q.tu[0], giu = Math.round(q.e + (q.d - q.e) * .45);
      ATK[c][m] = [...q.tu.map((p, i) => [Math.round(i * (q.s - 1) / k), p]), [q.s - 1, q.tr], [giu, ve], [q.d - 5, m === 'ja' ? n.dang.fall : 'dung']];
      FX[c][m] = fx(q.fx); if (q.shot) SHOT[c + m] = { im: im(q.shot.im), w: q.shot.iw, day: q.shot.day };
    }
    FX[c].cc = fx(n.cine.c.fx); FX[c].uc = fx(n.cine.u.fx); BURST[c] = { im: im(n.no.im), w: n.no.w }; CUT[c] = n.cut ? { u: [n.cut[0], n.cut[1], im(n.cut[2])[0]] } : {};
  }
  const shotOf = p => SHOT[p.ch + p.mv] || SHOT[p.ch];
  function fxList(g, list, t, x, d, vx, vy, back, hit) {
    if (list) for (const e of list) {
      if (!!e.bk !== back || t < e.a || t >= e.a + e.b || (e.hit && !hit)) continue;
      const p = (t - e.a) / e.b, im = IM[e.im[Math.min(e.im.length - 1, Math.floor(p * e.im.length))]]; if (!im) continue;
      if (e.ln) {                                    // dây hoặc kim nối từ tay người đánh tới cổ chân đối thủ
        const X = x + e.ln[0] * d, Y = e.ln[1], X1 = vx, Y1 = vy + 34, L = Math.hypot(X1 - X, Y1 - Y), A = Math.atan2(-(Y1 - Y), X1 - X); g.save(); g.translate(X, -Y); g.rotate(A);
        if (e.fly) { const h = e.w * im.height / im.width; g.drawImage(im, (L - e.w) * p * p, -h / 2, e.w, h); } else { const h = Math.max(e.w, L * .05); g.globalAlpha = Math.min(1, (1 - p) * 4); g.drawImage(im, 0, -h * .5, L, h); } g.restore(); continue;
      }
      if (e.kc) {                                    // ảnh nhiều lớp dùng chung một khung
        const K = KC[e.im[0].slice(0, e.im[0].indexOf('_'))]; if (!K) continue; g.save(); g.translate(e.to === 'v' ? vx + e.x * d : x + e.x * d, -((e.to === 'v' ? vy : 0) + e.y)); g.scale(d * e.k, e.ky || e.k); g.drawImage(im, K[0], K[1], K[2], K[3]); g.restore(); continue;
      }
      const q = out(p), s = (e.s0 == null ? 1 : e.s0 + ((e.s1 == null ? 1 : e.s1) - e.s0) * q), an = e.an || [.5, .5];
      let w = e.w * (RONG[e.im[Math.min(e.im.length - 1, Math.floor(p * e.im.length))]] || 1), h; if (e.rope) { h = e.rope; } else if (e.fit) { h = e.fit * im.height / (660 * .52); w = h * im.width / im.height; } else h = w * im.height / im.width;
      const px = e.to === 'v' ? vx + e.x * d : x + (e.x + ((e.x1 == null ? e.x : e.x1) - e.x) * q) * d, py = (e.to === 'v' ? vy : 0) + e.y + ((e.y1 == null ? e.y : e.y1) - e.y) * q;
      g.save(); g.globalAlpha = (e.o || 1) * (e.hold ? Math.min(1, p * e.b / 3) : Math.min(1, p * e.b / 2.5, (1 - p) * 3.4)); g.translate(px, -py); g.scale((e.fl ? -d : d) * s, s); const r = (e.r || 0) + ((e.r1 == null ? e.r || 0 : e.r1) - (e.r || 0)) * q; if (r) g.rotate(r * Math.PI / 180);
      g.drawImage(im, -w * an[0], -h * an[1], w, h); g.restore();
    }
  }
  window.DAUDRAW = { SC, DANG, ATK, FX, SHOT, shotOf, RONG, NEN, BURST, BURST_TO, FULL, CUT, CIN, body, seq, poseOf, cinePose, path, fxList, names, frames, out, ease, cl, set(r, i, k) { NG = r; IM = i; KC = k; } };
})();
