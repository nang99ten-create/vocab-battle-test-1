/* ĐỐI KHÁNG: hình ảnh. Chỉ xoay, dời, phóng các ẢNH VẼ SẴN (sprites/dau/), không tự vẽ hình.
 * Thân người là bộ ảnh rời (đầu, thân, tay, chân, tóc, váy) gắn khớp; mọi dáng tính thẳng từ trạng thái trận
 * nên chạy đủ 60 hình/giây và tua lại được khi chơi online.
 *
 * Góc trong dáng: độ, so với phương thẳng đứng. Tay, chân buông thẳng = 0, đưa ra trước = âm, ra sau = dương.
 * s*, f* (cẳng chân, cẳng tay) tính tiếp từ đùi, bắp tay: gập gối = dương, gập khuỷu = âm.
 * B = tay chân gần người xem, A = phía xa. r = nghiêng thân (dương = chồm tới), h = cúi đầu, w = xoay cả người.
 */
(function () {
  'use strict';
  const SC = { levi: .74, vexor: .525 };
  const P = (r, h, tB, sB, tA, sA, aB, fB, aA, fA, w, y) => ({ r, h, tB, sB, tA, sA, aB, fB, aA, fA, w: w || 0, y: y || 0 });
  const POSE = {
    guard: P(6, 0, -24, 24, 22, 10, -42, -62, -12, -88), block: P(-5, 8, -20, 32, 20, 22, -62, -92, -50, -98),
    j1w: P(-4, 0, -22, 26, 24, 8, 34, -112, -58, -66), j1: P(13, -4, -40, 40, 34, 4, -92, -4, 26, -96),
    j2w: P(8, 0, -36, 38, 28, 10, -60, -70, 40, -104), j2: P(20, -8, -46, 46, 40, 2, 34, -92, -92, -2),
    k3w: P(-8, 4, -78, 98, 6, 10, 18, -80, -46, -70), k3: P(-26, 14, -92, 4, 10, 4, 34, -50, -34, -76),
    air: P(10, 4, -72, 88, -18, 74, -58, -44, 34, -56), fall: P(2, 6, -44, 56, 6, 44, -96, -30, 60, -40), ja: P(16, -6, -84, 14, 30, 78, 44, -56, -70, -40),
    castw: P(-10, 0, -20, 26, 26, 10, 46, -100, 30, -104), cast: P(15, -6, -42, 42, 36, 4, -88, -6, -80, -12),
    up: P(-8, -12, -20, 24, 22, 12, -166, -10, -150, -14), slam: P(26, 4, -56, 62, 34, 26, -46, -6, -34, -12),
    dash: P(30, -14, -62, 70, 40, 34, 48, -30, 62, -28), back: P(-14, 8, -34, 20, 10, 40, -40, -60, -20, -70),
    hit1: P(-17, -18, -14, 24, 18, 16, -34, -30, 22, -44), hit2: P(20, 26, -26, 44, 14, 38, -20, -50, 8, -60),
    fly: P(-10, -20, -46, 30, -18, 40, -70, -20, -40, -30, -58), down: P(0, -6, -8, 12, 4, 10, -30, -14, 16, -18, -88), rise: P(24, 14, -78, 104, -30, 96, -40, -20, -10, -50),
    limp: P(0, 34, -4, 12, 8, 20, -164, -14, -172, -10), sag: P(8, 44, -14, 34, 10, 30, -8, -8, 6, -8), win: P(-5, -8, -8, 6, 14, 6, 10, -20, -122, -58),
    pull: P(-18, 6, -46, 40, 30, 22, 22, -92, 6, -104), snap: P(4, 6, -20, 22, 20, 10, -112, -34, 20, -60), bow: P(38, 30, -14, 16, 14, 10, -30, -70, 48, -10)
  };
  const mix = (a, b, p) => { const o = {}; for (const k in a) o[k] = a[k] + (b[k] - a[k]) * p; return o; };
  const ease = p => p < .5 ? 2 * p * p : 1 - (2 - 2 * p) ** 2 / 2, out = p => 1 - (1 - p) ** 3, cl = (v, a, b) => v < a ? a : v > b ? b : v;
  /* chuỗi dáng: [nhịp, dáng, kiểu], kiểu 'x' = vụt nhanh rồi khựng nhẹ (đòn đánh), mặc định = trôi êm */
  function seq(list, t) {
    let i = 0; while (i < list.length - 1 && t >= list[i + 1][0]) i++;
    const a = list[i], b = list[i + 1]; if (!b) return POSE[a[1]];
    const p = cl((t - a[0]) / (b[0] - a[0]), 0, 1); return mix(POSE[a[1]], POSE[b[1]], b[2] === 'x' ? out(p) : ease(p));
  }
  const ATK = {
    a1: [[0, 'guard'], [4, 'j1w'], [8, 'j1', 'x'], [12, 'j1'], [19, 'guard']],
    a2: [[0, 'j1'], [4, 'j2w'], [8, 'j2', 'x'], [12, 'j2'], [21, 'guard']],
    a3: [[0, 'j2'], [7, 'k3w'], [11, 'k3', 'x'], [17, 'k3'], [31, 'guard']],
    ja: [[0, 'air'], [5, 'ja', 'x'], [18, 'ja'], [26, 'fall']],
    k: { levi: [[0, 'guard'], [11, 'castw'], [16, 'cast', 'x'], [25, 'cast'], [36, 'guard']], vexor: [[0, 'guard'], [9, 'j1w'], [14, 'snap', 'x'], [23, 'j1'], [34, 'guard']] },
    c: [[0, 'guard'], [6, 'back'], [10, 'dash', 'x'], [22, 'dash'], [30, 'slam'], [44, 'guard']],
    u: [[0, 'guard'], [12, 'castw'], [28, 'up', 'x'], [52, 'up'], [60, 'cast', 'x'], [74, 'guard']]
  };
  /* Dáng và đường đi trong đoạn diễn. a = người đánh, v = người bị đánh: dáng theo nhịp; ap, vp: [nhịp, x, y] so với chỗ bắt đầu */
  const CIN = {
    levi: {
      c: {
        a: [[0, 'dash'], [4, 'j1w'], [8, 'j1', 'x'], [16, 'j2w'], [25, 'j2', 'x'], [34, 'k3w'], [44, 'k3', 'x'], [54, 'k3'], [64, 'up', 'x'], [80, 'up'], [88, 'air'], [104, 'castw'], [111, 'slam', 'x'], [130, 'slam'], [158, 'guard']],
        ap: [[0, 0, 0], [30, 20, 0], [44, 40, 0], [80, 40, 0], [98, 96, 270], [106, 110, 290], [112, 120, 170], [124, 60, 0], [158, 0, 0]],
        v: [[0, 'guard'], [8, 'hit1', 'x'], [22, 'hit1'], [26, 'hit2', 'x'], [40, 'hit2'], [45, 'fly', 'x'], [70, 'fly'], [84, 'limp'], [108, 'limp'], [113, 'fly', 'x'], [122, 'down', 'x'], [158, 'down']],
        vp: [[0, 150, 0], [8, 156, 0], [26, 172, 0], [45, 196, 30], [62, 214, 60], [70, 216, 100], [84, 216, 300], [108, 216, 330], [118, 226, 0], [126, 236, 24], [134, 246, 0], [158, 250, 0]]
      },
      u: {
        a: [[0, 'up'], [30, 'castw'], [54, 'up', 'x'], [84, 'up'], [96, 'cast', 'x'], [170, 'cast'], [196, 'up'], [224, 'up'], [232, 'slam', 'x'], [268, 'slam'], [292, 'win'], [318, 'win']], ap: [[0, 0, 0], [96, -24, 0], [318, 0, 0]],
        v: [[0, 'guard'], [60, 'block'], [96, 'block'], [104, 'hit1', 'x'], [116, 'fly'], [150, 'limp'], [172, 'fly'], [200, 'limp'], [226, 'limp'], [234, 'fly', 'x'], [246, 'down', 'x'], [318, 'down']],
        vp: [[0, 300, 0], [100, 300, 0], [110, 316, 40], [130, 322, 150], [172, 322, 210], [200, 322, 330], [226, 322, 350], [240, 326, 0], [250, 330, 40], [262, 330, 0], [318, 330, 0]]
      }
    },
    vexor: {
      c: {
        a: [[0, 'dash'], [5, 'j2w'], [10, 'j2', 'x'], [22, 'j2'], [30, 'pull'], [40, 'pull'], [52, 'castw'], [62, 'up', 'x'], [84, 'up'], [94, 'j1w'], [108, 'snap', 'x'], [118, 'snap'], [122, 'slam', 'x'], [140, 'slam'], [164, 'guard']], ap: [[0, 0, 0], [30, -20, 0], [120, -10, 0], [164, 0, 0]],
        v: [[0, 'guard'], [10, 'hit2', 'x'], [28, 'hit2'], [34, 'sag', 'x'], [56, 'sag'], [64, 'limp', 'x'], [112, 'limp'], [121, 'fly', 'x'], [130, 'down', 'x'], [164, 'down']],
        vp: [[0, 150, 0], [10, 160, 0], [34, 176, 0], [56, 178, 0], [70, 184, 170], [86, 186, 210], [112, 188, 220], [122, 200, 0], [131, 226, 30], [140, 238, 0], [164, 240, 0]]
      },
      u: {
        a: [[0, 'up'], [40, 'castw'], [66, 'up', 'x'], [186, 'up'], [206, 'castw'], [240, 'snap'], [254, 'snap'], [258, 'slam', 'x'], [276, 'slam'], [300, 'bow'], [330, 'bow']], ap: [[0, 0, 0], [70, -70, 0], [330, -20, 0]],
        v: [[0, 'guard'], [70, 'sag'], [92, 'limp'], [110, 'limp'], [113, 'hit1', 'x'], [122, 'limp'], [129, 'hit1', 'x'], [138, 'limp'], [147, 'hit2', 'x'], [158, 'limp'], [170, 'hit1', 'x'], [180, 'limp'], [189, 'hit2', 'x'], [204, 'limp'], [252, 'limp'], [258, 'fly', 'x'], [268, 'down', 'x'], [330, 'down']],
        vp: [[0, 300, 0], [74, 300, 0], [100, 300, 120], [186, 300, 130], [230, 300, 190], [254, 300, 200], [264, 300, 0], [272, 300, 30], [282, 300, 0], [330, 300, 0]]
      }
    }
  };
  const path = (l, t) => { let i = 0; while (i < l.length - 1 && t >= l[i + 1][0]) i++; const a = l[i], b = l[i + 1]; if (!b) return [a[1], a[2]]; const p = ease(cl((t - a[0]) / (b[0] - a[0]), 0, 1)); return [a[1] + (b[1] - a[1]) * p, a[2] + (b[2] - a[2]) * p]; };

  function poseOf(f, now) {
    const t = f.t, br = Math.sin(now * .0042 + (f.ch === 'levi' ? 0 : 2));
    if (f.st === 'atk') { let s = ATK[f.mv]; if (!Array.isArray(s)) s = s[f.ch]; return seq(s, t); }
    if (f.st === 'walk') {
      const fw = f.vx * f.d > 0, ph = t * (fw ? .235 : -.2), s = Math.sin(ph), c = Math.cos(ph), g = POSE.guard, am = fw ? 36 : 24;
      return { ...g, r: fw ? 13 : -3, h: -4, tB: -6 - am * s, sB: 12 + 40 * Math.max(0, c), tA: -6 + am * s, sA: 12 + 40 * Math.max(0, -c), aB: g.aB + 16 * s, aA: g.aA - 18 * s, y: 0 };
    }
    if (f.st === 'jump') return f.vy > 0 ? seq([[0, 'slam'], [6, 'air']], t) : seq([[0, 'air'], [18, 'fall']], cl(-f.vy, 0, 18));
    if (f.st === 'dash') return f.kd ? POSE.back : seq([[0, 'guard'], [3, 'dash', 'x'], [11, 'dash'], [15, 'guard']], t);
    if (f.st === 'block') return mix(POSE.block, POSE.back, f.stun > 0 ? .25 : 0);
    if (f.st === 'hit') return f.y > 0 ? seq([[0, 'hit1'], [6, 'fly', 'x']], t) : seq([[0, 'guard'], [3, f.cn % 2 ? 'hit1' : 'hit2', 'x'], [10, f.cn % 2 ? 'hit1' : 'hit2'], [24, 'guard']], t);
    if (f.st === 'down') return seq([[0, 'fly'], [5, 'down', 'x'], [26, 'down'], [36, 'rise'], [46, 'guard']], t);
    if (f.st === 'dead') return seq([[0, 'fly'], [6, 'down', 'x']], t);
    if (f.st === 'win') return seq([[0, 'guard'], [22, f.ch === 'vexor' ? 'bow' : 'win'], [60, f.ch === 'vexor' ? 'bow' : 'win'], [84, 'win']], t);
    const g = POSE.guard; return { ...g, r: g.r + br * 1.6, h: br * 1.5, aB: g.aB + br * 4, fB: g.fB - br * 3, aA: g.aA - br * 4, sB: g.sB + br * 2.4, sA: g.sA + br * 2.4, tB: g.tB - br * 1.2, tA: g.tA - br * .8 };
  }

  /* ---------- gắn khớp ---------- */
  const mul = (A, B) => [A[0] * B[0] + A[2] * B[1], A[1] * B[0] + A[3] * B[1], A[0] * B[2] + A[2] * B[3], A[1] * B[2] + A[3] * B[3], A[0] * B[4] + A[2] * B[5] + A[4], A[1] * B[4] + A[3] * B[5] + A[5]];
  const T = (x, y) => [1, 0, 0, 1, x, y], Rt = d => { const r = d * Math.PI / 180, c = Math.cos(r), s = Math.sin(r); return [c, s, -s, c, 0, 0]; }, Sc = (x, y) => [x, 0, 0, y == null ? x : y, 0, 0];
  const ap = (M, x, y) => [M[0] * x + M[2] * y + M[4], M[1] * x + M[3] * y + M[5]];
  let RIGD = null, IM = {};
  function limbs(ch, p, sw, sk) {                   // trả về ma trận từng phần, gốc = giữa hai chân, đơn vị = đơn vị sân
    const D = RIGD[ch], k = SC[ch], W = {}, ang = { torso: p.r, head: p.r * .35 + p.h - p.r, thighB: p.tB - p.r, shinB: p.sB, thighA: p.tA - p.r, shinA: p.sA, armB: p.aB - p.r, foreB: p.fB, armA: p.aA - p.r, foreA: p.fA };
    const hang = p.w * .55; for (const n of ['hair', 'braidA', 'braidB']) ang[n] = -(p.r * .35 + p.h) * .7 + sw * 1.5 + (n === 'braidB' ? 7 : 0) - hang * .5; for (const n of ['robe', 'skirt']) ang[n] = -p.r * .7 + sw + (p.tB + p.tA) * .16;
    const wide = 1 + Math.min(.34, Math.abs(p.tB - p.tA) / 260);
    const base = mul(Rt(p.w), Sc(k));
    const go = (n, F) => {
      const q = D.parts[n]; W[n] = mul(F, mul(n === 'robe' || n === 'skirt' ? Sc(q.s * wide, q.s) : Sc(q.s), T(-q.pv[0], -q.pv[1])));
      for (const c in D.parts) { const e = D.parts[c]; if (e.par !== n) continue; go(c, mul(F, mul(T((e.at[0] - q.pv[0]) * q.s, (e.at[1] - q.pv[1]) * q.s + (e.limb === 'head' ? .13 * e.h * e.s : 0)), Rt(ang[c] || 0)))); }
    };
    go('torso', mul(base, Rt(p.r)));
    let low = -1e9;
    for (const n of ['shinA', 'shinB']) { const q = D.parts[n]; for (const c of [[.2, .97], [.95, .97]]) low = Math.max(low, ap(W[n], q.w * c[0], q.h * c[1])[1]); }
    if (Math.abs(p.w) > 40) { const q = D.parts.torso, h = D.parts.head; low = Math.max(low, ap(W.torso, 0, q.h * .5)[1] - 6, ap(W.torso, 0, q.h * .2)[1] - 6, ap(W.head, h.w * .1, h.h * .4)[1] - 6); }
    for (const n in W) W[n][5] -= low;
    return W;
  }
  const hand = (W, ch, s) => { const q = RIGD[ch].parts['fore' + s]; return ap(W['fore' + s], q.w * .5, q.h * .9); };
  function body(g, ch, W, alpha) {
    g.globalAlpha = alpha;
    for (const n of RIGD[ch].order) { const im = IM[ch + '-' + n]; if (!im) continue; const q = RIGD[ch].parts[n], M = W[n]; g.save(); g.transform(M[0], M[1], M[2], M[3], M[4], M[5]); g.drawImage(im, 0, 0, q.w, q.h); g.restore(); }
    g.globalAlpha = 1;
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
      ja: [{ a: 4, b: 18, im: ['roi_cheo_003'], x: 90, y: 110, x1: 130, y1: 60, w: 300, s0: .7, s1: 1 }],
      k: [{ a: 2, b: 20, im: n3('ve_an_', 2, 3), x: 100, y: 200, w: 210, s0: .3, s1: 1, r: 0, r1: 120, bk: 1 }],
      c: [{ a: 7, b: 24, im: n3('luot_', 1, 3), x: -60, y: 90, w: 330, s0: .8, s1: 1.1 }],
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
      ja: [{ a: 4, b: 18, im: ['bk_03'], x: 90, y: 110, x1: 130, y1: 70, w: 300, s0: .7, s1: 1, r: 34 }],
      k: [{ a: 3, b: 13, im: ['an_01'], x: 20, y: 270, x1: 80, y1: 230, w: 190, s0: .5, s1: 1, r: 40, r1: 30 }],
      c: [{ a: 6, b: 26, im: n2('ab_', 1, 4), x: -40, y: 18, w: 300, s0: .7, s1: 1.1, bk: 1 }],
      u: [{ a: 4, b: 66, im: n2('flat_', 1, 3), x: 0, y: 6, w: 520, s0: .3, s1: 1.1, bk: 1 }, { a: 14, b: 56, im: n2('cb_', 1, 4), x: 0, y: 20, w: 420, s0: .4, s1: 1, an: [.5, .9], bk: 1, o: .8 }],
      cc: [
        { a: 7, b: 16, im: ['bk_02', 'bk_04'], x: 140, y: 200, w: 380, s0: .7, s1: 1.1 },
        { a: 26, b: 26, im: ['cp_01'], x: 60, y: 420, x1: 170, y1: 60, w: 210, s0: 1, s1: 1, an: [.95, .95] }, { a: 34, b: 34, im: ['cp_02', 'cp_03'], x: 172, y: 14, w: 230, s0: 1, s1: 1, an: [.78, .86] }, { a: 40, b: 28, im: ['cp_05', 'cp_06'], x: 184, y: 14, w: 230, s0: 1, s1: 1, an: [.22, .86] },
        { a: 58, b: 60, im: n2('grip_', 1, 3), to: 'v', x: 0, y: 470, w: 520, s0: 1, s1: 1, an: [.5, .3] }, { a: 58, b: 60, im: ['rope'], to: 'v', x: -30, y: 300, w: 12, s0: 1, s1: 1, an: [.5, 0], rope: 170 }, { a: 58, b: 60, im: ['rope'], to: 'v', x: 34, y: 300, w: 12, s0: 1, s1: 1, an: [.5, 0], rope: 170 },
        { a: 84, b: 20, im: ['cf_01', 'cf_03'], x: 60, y: 300, w: 300, s0: .7, s1: 1 }, { a: 103, b: 18, im: ['cf_04', 'cf_05'], x: 70, y: 300, w: 330, s0: 1, s1: 1.1 },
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
  const SHOT = { levi: { im: n3('ca_chep_', 1, 4), w: 300, r: 0 }, vexor: { im: ['an_02', 'an_03', 'an_02'], w: 230, r: 0 } };
  const BURST = { levi: { im: n3('va_cham_', 1, 3), w: 270 }, vexor: { im: ['cb_05', 'cb_07'], w: 300 } };
  /* Màn che cả khung (ảnh đầy màn hình) trong kết liễu: [từ, dài, ảnh] và ảnh cận mặt trượt vào */
  const FULL = { vexor: { u: [[0, 24, ['mo_06', 'mo_05', 'mo_04', 'mo_03', 'mo_02', 'mo_01']], [24, 22, ['mo_01']], [46, 24, ['mo_01', 'mo_02', 'mo_03', 'mo_04', 'mo_05', 'mo_06']], [292, 20, ['mo_06', 'mo_05', 'mo_04', 'mo_03', 'mo_02', 'mo_01']], [312, 18, ['mo_01', 'mo_02', 'mo_04', 'mo_06']]] }, levi: {} };
  const CUT = { levi: { u: [6, 56, 'can_mat', 0] }, vexor: { u: [8, 44, 'face_01', 0], u2: [214, 36, 'face_02', 1] } };

  function names() {
    const s = new Set(); for (const c in FX) for (const m in FX[c]) for (const e of FX[c][m]) e.im.forEach(i => s.add(i));
    for (const o of [SHOT, BURST]) for (const c in o) o[c].im.forEach(i => s.add(i));
    for (const c in FULL) for (const m in FULL[c]) for (const e of FULL[c][m]) e[2].forEach(i => s.add(i)); for (const c in CUT) for (const m in CUT[c]) s.add(CUT[c][m][2]);
    s.add('bg_01'); return [...s];
  }
  function fxList(g, list, t, x, d, vx, vy, back) {
    if (list) for (const e of list) {
      if (!!e.bk !== back || t < e.a || t >= e.a + e.b) continue;
      const p = (t - e.a) / e.b, im = IM[e.im[Math.min(e.im.length - 1, Math.floor(p * e.im.length))]]; if (!im) continue;
      const q = out(p), s = (e.s0 == null ? 1 : e.s0 + ((e.s1 == null ? 1 : e.s1) - e.s0) * q), an = e.an || [.5, .5];
      let w = e.w, h; if (e.rope) { h = e.rope; } else if (e.fit) { h = e.fit * im.height / (660 * .52); w = h * im.width / im.height; } else h = w * im.height / im.width;
      const px = e.to === 'v' ? vx + e.x * d : x + (e.x + ((e.x1 == null ? e.x : e.x1) - e.x) * q) * d, py = (e.to === 'v' ? vy : 0) + e.y + ((e.y1 == null ? e.y : e.y1) - e.y) * q;
      g.save(); g.globalAlpha = (e.o || 1) * (e.hold ? Math.min(1, p * e.b / 3) : Math.min(1, p * e.b / 2.5, (1 - p) * 3.4)); g.translate(px, -py); g.scale((e.fl ? -d : d) * s, s); const r = (e.r || 0) + ((e.r1 == null ? e.r || 0 : e.r1) - (e.r || 0)) * q; if (r) g.rotate(r * Math.PI / 180);
      g.drawImage(im, -w * an[0], -h * an[1], w, h); g.restore();
    }
  }
  window.DAUDRAW = { POSE, SC, FX, SHOT, BURST, FULL, CUT, CIN, limbs, hand, body, seq, poseOf, path, mix, fxList, names, out, ease, cl, set(r, i) { RIGD = r; IM = i; } };
})();
