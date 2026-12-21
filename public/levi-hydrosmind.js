/* Levi Hydrosmind — Thủy Quyển pháp sư (ảnh dựng bằng tools/build_levi.py, số đo trong public/levi-data.js).
 *
 * LH_DATA.time[chiêu].ticks: nhịp khung [beat, tư thế, ms, dx, bay, [hiệu ứng]], dx và bay tính theo chiều
 * cao đứng của Levi. Mỗi tư thế neo ở giữa hai bàn chân; h = điểm tay cầm quyển trục.
 * Chỉ chiếu các khung vẽ sẵn: không khung nội suy, không chạy chậm toàn chiêu.
 *
 * Hiệu ứng nằm trên ba lớp: 'back' sau cả hai nhân vật, 'mid' trước đối thủ nhưng sau Levi, 'front' trên cùng.
 * LH_FX nói mỗi khung hiệu ứng đặt ở đâu: điểm [u, v] của ảnh ghim vào điểm sân đấu, bề rộng w.
 * Mọi tọa độ tính như Levi đứng bên trái; đứng bên phải thì lật gương khi vẽ.
 */
const LH_ROOT = '/sprites/levi-hydrosmind/';
const LH_UNIT = .8;                         // đơn vị game trên mỗi px ảnh (dáng đứng ≈ 397 đơn vị)
const LH_COLOR = '#9fe3ff';
const LH_NAMES = {
  dt1: 'Thủy Tiên Trảm!',
  dt2: 'Ấn Thủy Pháo!',
  lk: 'Tam Quyển Triều Dâng!',
  kl: 'Vạn Hải Quy Quyển!'
};
const LH_SPEED = { dt1: 1.05, dt2: 1.05, lk: .7, kl: .75 };      // 1 = nhịp 15 khung/giây của gói ảnh; liên kích và kết liễu chậm lại cho người chơi kịp xem
const LH_SND_RATE = { lk: .9, kl: .9 };   // tiếng thu sẵn phát chậm, trầm hơn một chút để khớp nhịp chiêu đã chậm lại
/* Khựng lúc trúng đòn: beat -> ms thật. Cả chiêu đứng hình đúng khung chạm đích, đối thủ rung nhẹ rồi mới văng. */
const LH_STOP = {
  dt1: { 10: 210 },
  dt2: { 10: 100, 14: 240 },
  lk: { 6: 180, 9: 250, 13: 230, 20: 160, 22: 160, 24: 230, 29: 420 },
  kl: { 28: 320, 33: 380, 38: 450, 46: 230 }
};
const LH_DAMAGE = { dt1: 10, dt2: 14, lk: 29, kl: 38 };         // tư thế trừ máu

/* Phản ứng của đối thủ: beat -> [đẩy, nâng, nghiêng°, ép], đẩy và nâng theo chiều cao Levi. */
const LH_ENEMY = {
  dt1: { 9: [0, 0, 0], 10: [.05, 0, 9], 11: [.13, 0, 12], 12: [.16, 0, 6], 14: [.16, 0, 0], 18: [.16, 0, 0] },
  dt2: { 13: [0, 0, 0], 14: [.07, 0, 12], 15: [.17, .07, 14], 16: [.2, 0, 6], 18: [.2, 0, 0], 21: [.2, 0, 0] },
  lk: {
    5: [0, 0, 0], 6: [.03, .02, -9], 7: [.05, 0, -3], 8: [.05, 0, 0], 9: [.08, 0, 12], 10: [.09, 0, 4], 12: [.09, 0, 0],
    13: [.09, .1, -4], 14: [.09, .5, -8], 15: [.09, .85, -5], 16: [.09, .9, 0], 17: [.09, .7, 3], 19: [.09, .42, 2],
    20: [.12, .36, 13], 21: [.12, .4, 3], 22: [.14, .35, -12], 23: [.14, .39, -2], 24: [.17, .34, 14], 25: [.15, .4, 3],
    27: [.12, .44, 0], 28: [.12, .4, 4], 29: [.1, 0, 0, .68], 30: [.1, 0, 0, .74], 31: [.1, 0, 0, .86], 33: [.1, 0, 0, 1], 36: [.1, 0, 0, 1]
  },
  kl: {
    13: [0, 0, 0], 15: [0, .02, -2], 22: [0, .03, 2], 26: [0, 0, 0], 27: [0, 0, 4], 28: [.06, .06, 12], 29: [.02, .75, -8],
    30: [0, 1.05, -4], 31: [0, 1.08, 4], 32: [0, .62, 8], 33: [0, 0, 0, .7], 34: [0, .06, 0, .9], 35: [0, .22, -5, 1],
    36: [0, .26, 6, 1], 37: [0, .24, 0, .94], 38: [0, .18, 10, 1], 39: [0, 0, 0, 1], 47: [0, 0, 0, 1], 49: [0, 0, 3, .94], 51: [0, 0, 5, .84]
  }
};

const LH_IDLE = (([w, h, ax, ay, v]) => ({ w, h, ax, ay, src: LH_ROOT + 'loop/idle.webp?v=' + v }))(LH_DATA.idle);
const LH_PORTRAIT = LH_ROOT + 'loop/portrait.webp?v=' + LH_DATA.portrait[2];
const LH_POSE = Object.fromEntries(Object.entries(LH_DATA.pose).map(([move, list]) => [move,
  list.map(([w, h, ax, ay, hx, hy, v], i) => ({ w, h, ax, ay, hx, hy, src: LH_ROOT + 'pose/' + move + String(i + 1).padStart(2, '0') + '.webp?v=' + v }))]));
const LH_ART = Object.fromEntries(Object.entries(LH_DATA.fx).map(([name, [w, h, v]]) => [name,
  { w, h, src: LH_ROOT + 'fx/' + name + '.webp?v=' + v }]));

(() => {
  const index = CHS.length;
  SPR.levi = LH_IDLE.src;
  NHO.levi = LH_PORTRAIT;
  HOMEAX.levi = LH_IDLE.ax / LH_IDLE.w;
  CARDBB.levi = [0, 1];
  const form = {
    img: 'levi', lh: 1, w: Math.round(LH_IDLE.w * LH_UNIT), t: 'Levi Hydrosmind', u: 'orb',
    c1: '#e6f6ff', c2: '#3c8fd0', sk: [LH_NAMES.dt1, LH_NAMES.dt2], ult: LH_NAMES.lk
  };
  CHS.push({ n: form.t, F: [form, { ...form }] });
  NHOM_NV[index] = 'levi-hydrosmind';
  NHOM['levi-hydrosmind'] = [LH_IDLE.src, LH_PORTRAIT];
  CARDS[index] = {
    src: NHO.levi, c1: form.c1, c2: form.c2, zap: LH_COLOR, title: LH_NAMES.kl, r: .75
  };
  ganAnhThe(CARDS[index]);
})();

/* Tải ngầm ảnh của Levi ngay khi anh có mặt trong phòng (đòn thường trước, kết liễu sau cùng), mỗi lần
 * 4 ảnh, để lúc ra chiêu không phải chờ mạng. Ảnh chỉ nằm trong bộ nhớ đệm, đến lúc dùng mới giải mã. */
const lhWarm = (() => {
  let started = false;
  return () => {
    if (started) return;
    started = true;
    lhLoadSounds();
    const list = Object.keys(LH_NAMES).flatMap(move => [...LH_POSE[move].map(p => p.src),
      ...new Set(LH_DATA.time[move].ticks.flatMap(tick => tick[5]))].map(x => LH_ART[x] ? LH_ART[x].src : x));
    const next = () => {
      const src = list.shift();
      if (src) fetch(src).then(r => r.blob()).catch(() => {}).then(next);
    };
    for (let i = 0; i < 4; i++) next();
  };
})();
{
  const isLevi = ch => (CHS[ch] || {}).n === 'Levi Hydrosmind';
  let timer = 0;
  S.on('room', r => {
    clearTimeout(timer);
    if (r.players.some(p => p && isLevi(p.ch))) timer = setTimeout(lhWarm, r.state === 'lobby' ? 4000 : 0);
  });
  const enter = trEnter;
  trEnter = ch => { if (isLevi(ch)) lhWarm(); return enter(ch); };
}

const lhClamp = (value, min, max) => Math.max(min, Math.min(max, value));
const lhLerp = (a, b, p) => a + (b - a) * p;

// Nội suy bảng phản ứng của đối thủ tại một beat lẻ.
function lhKeyed(keys, beat) {
  const marks = Object.keys(keys).map(Number).sort((a, b) => a - b);
  const full = key => [key[0], key[1], key[2], key[3] ?? 1];
  if (beat <= marks[0]) return full(keys[marks[0]]);
  for (let i = 1; i < marks.length; i++) {
    if (beat <= marks[i]) {
      const a = full(keys[marks[i - 1]]), b = full(keys[marks[i]]);
      const p = (beat - marks[i - 1]) / (marks[i] - marks[i - 1]);
      return a.map((value, j) => lhLerp(value, b[j], p));
    }
  }
  return full(keys[marks.at(-1)]);
}

/* Vị trí hiệu ứng. g: W, F = bề rộng và cao sân; H = chiều cao Levi; gy = mặt đất; foot = chân Levi;
 * hand = tay cầm trục; e = { x, y: mặt đất, chest, mid } của đối thủ (theo cú đẩy và nâng).
 * Trả về { at: [u, v], to: [x, y], w, z, op }. */
const lhFull = (g, z, k = 1.06, op = 1) => ({ at: [.5, .5], to: [g.W / 2, g.F / 2], w: g.W * k, z, op });
const lhAt = (u, v, x, y, w, z = 'front', op = 1) => ({ at: [u, v], to: [x, y], w, z, op });
const LH_FX = {
  // ===== Đánh thường 1: Thủy Tiên Trảm =====
  tu_nuoc_001: g => lhAt(.5, .5, ...g.hand, .55 * g.H),
  tu_nuoc_002: g => lhAt(.5, .5, ...g.hand, .72 * g.H),
  tu_nuoc_003: g => lhAt(.5, .5, ...g.hand, .85 * g.H),
  mo_giay_001: g => lhAt(.9, .42, ...g.hand, .85 * g.H, 'mid'),
  mo_giay_002: g => lhAt(.96, .3, ...g.hand, 1.1 * g.H, 'mid'),
  mo_giay_003: g => lhAt(.96, .16, ...g.hand, 1.45 * g.H, 'mid'),
  roi_nuoc_001: g => lhAt(.07, .62, ...g.hand, 1.9 * g.H, 'mid'),
  roi_nuoc_002: g => lhAt(.07, .63, ...g.hand, 2.1 * g.H),
  roi_nuoc_003: g => lhAt(.05, .52, ...g.hand, Math.max(g.reach(.95), 1.9 * g.H)),
  roi_nuoc_004: g => lhAt(.03, .5, ...g.hand, Math.max(g.reach(.68), 2.2 * g.H)),
  roi_nuoc_005: g => lhAt(.06, .58, ...g.hand, Math.max(g.reach(.7), 2.35 * g.H)),
  roi_nuoc_006: g => lhAt(.27, .58, ...g.hand, 2.2 * g.H),
  va_cham_001: g => lhAt(.5, .5, g.e.x, g.e.chest, 1.25 * g.H),
  va_cham_002: g => lhAt(.22, .8, g.e.x, g.e.chest + .1 * g.H, 2 * g.H),
  va_cham_003: g => lhAt(.5, .5, g.e.x, g.e.chest, 1.8 * g.H),
  thu_giay_001: (g, beat) => lhAt(.09, .6, ...g.hand, (beat === 13 ? 1.5 : 1.15) * g.H),
  thu_giay_002: (g, beat) => lhAt(.03, .85, ...g.hand, (beat === 15 ? .9 : .6) * g.H),
  thu_giay_003: g => lhAt(.7, .4, ...g.hand, .42 * g.H),

  // ===== Đánh thường 2: Ấn Thủy Pháo =====
  ve_an_001: g => lhAt(.5, .5, ...g.hand, .3 * g.H),
  ve_an_002: g => lhAt(.4, .5, ...g.hand, .6 * g.H),
  ve_an_003: g => lhAt(.36, .48, ...g.hand, .72 * g.H),
  nen_nuoc_001: g => lhAt(.2, .5, ...g.hand, .95 * g.H),
  nen_nuoc_002: g => lhAt(.12, .48, ...g.hand, 1.35 * g.H),
  nen_nuoc_003: g => lhAt(.2, .5, ...g.hand, 1.3 * g.H),
  ca_chep_001: g => lhAt(.12, .48, ...g.hand, 2.1 * g.H),
  ca_chep_002: g => lhAt(.12, .48, ...g.hand, 2.35 * g.H),
  ca_chep_003: g => lhAt(.95, .42, lhLerp(g.hand[0], g.e.x, .8), g.e.chest, 2.35 * g.H, 'mid'),
  ca_chep_004: g => lhAt(.97, .42, g.e.x - .12 * g.H, g.e.chest, 2.45 * g.H, 'mid'),
  ca_chep_005: g => lhAt(.89, .42, g.e.x, g.e.chest, 2.6 * g.H, 'mid'),
  ca_chep_006: g => lhAt(.68, .42, g.e.x, g.e.chest, 2.6 * g.H, 'mid'),
  no_nuoc_001: g => lhAt(.5, .5, g.e.x, g.e.mid, 1.7 * g.H),
  no_nuoc_002: g => lhAt(.52, .74, g.e.x, g.e.mid + .18 * g.H, 2.6 * g.H),
  no_nuoc_003: g => lhAt(.5, .5, g.e.x, g.e.mid, 2.3 * g.H),
  du_am_001: g => lhAt(.5, .5, lhLerp(g.foot[0], g.e.x, .62), g.gy - .55 * g.H, 1.35 * g.H),
  du_am_002: g => lhAt(.5, .5, lhLerp(g.foot[0], g.e.x, .62), g.gy - .42 * g.H, 1.05 * g.H),
  du_am_003: g => lhAt(.5, .5, lhLerp(g.foot[0], g.e.x, .62), g.gy - .28 * g.H, .42 * g.H),

  // ===== Liên kích: Tam Quyển Triều Dâng =====
  luot_001: g => lhAt(.8, .85, g.foot[0], g.gy + .06 * g.H, 1.5 * g.H, 'mid'),
  luot_002: g => lhAt(.78, .9, g.foot[0], g.gy + .06 * g.H, 2 * g.H, 'mid'),
  luot_003: g => lhAt(.8, .95, g.foot[0], g.gy + .06 * g.H, 1.8 * g.H, 'mid'),
  roi_cheo_001: g => lhAt(.2, .8, ...g.hand, 2.2 * g.H, 'mid'),
  roi_cheo_002: g => lhAt(.64, .4, g.e.x, g.e.chest, 2.75 * g.H, 'mid'),
  roi_cheo_003: g => lhAt(.55, .62, g.e.x, g.e.chest, 2.75 * g.H, 'mid'),
  roi_cheo_004: g => lhAt(.485, .49, g.e.x, g.e.chest, 3.2 * g.H, 'mid'),
  tran_an_001: g => lhAt(.5, .52, g.e.x, g.gy, 1.8 * g.H, 'back'),
  tran_an_002: g => lhAt(.5, .55, g.e.x, g.gy, 2.3 * g.H, 'back'),
  tran_an_003: g => lhAt(.5, .62, g.e.x, g.gy, 2.3 * g.H, 'back'),
  cot_sen_001: g => lhAt(.5, .86, g.e.x, g.gy, 1.3 * g.H, 'back'),
  cot_sen_002: g => lhAt(.5, .9, g.e.x, g.gy, 1.45 * g.H, 'back'),
  cot_sen_003: g => lhAt(.5, .89, g.e.x, g.gy, 1.56 * g.H, 'back'),
  cot_sen_004: g => lhAt(.5, .92, g.e.x, g.gy, 1.52 * g.H, 'back'),
  cot_sen_005: g => lhAt(.5, .93, g.e.x, g.gy, 1.45 * g.H, 'back'),
  tam_quyen_001: g => lhAt(.5, .5, g.foot[0], g.foot[1] - .52 * g.H, 1.8 * g.H, 'mid'),
  tam_quyen_002: g => lhAt(.5, .5, g.foot[0], g.foot[1] - .52 * g.H, 1.85 * g.H, 'mid'),
  tam_quyen_003: g => lhAt(.53, .48, g.foot[0], g.foot[1] - .52 * g.H, 2.2 * g.H, 'mid'),
  thuong_nuoc_001: g => lhAt(.5, .5, g.foot[0] + .65 * g.H, g.foot[1] - .55 * g.H, 1.05 * g.H),
  thuong_nuoc_002: g => lhAt(.95, .92, g.e.x, g.e.chest, 2.15 * g.H),
  thuong_nuoc_003: g => lhAt(.7, .9, g.e.x, g.e.mid, 1.9 * g.H),
  thuy_quyen_001: g => lhAt(.54, .42, g.e.x - .2 * g.H, .4 * g.F, 3.1 * g.H, 'mid'),
  thuy_quyen_002: g => lhAt(.5, .5, g.e.x - .15 * g.H, .42 * g.F, 3.2 * g.H, 'mid'),
  thuy_quyen_003: g => lhAt(.56, .45, g.e.x - .1 * g.H, .42 * g.F, 3.4 * g.H, 'mid'),
  thuy_quyen_004: g => lhAt(.7, .8, g.e.x, g.e.chest, 3.9 * g.H, 'mid'),
  thuy_quyen_005: g => lhAt(.5, .88, g.e.x, g.gy, Math.max(4.1 * g.H, .9 * g.W), 'mid'),
  thuy_quyen_006: g => lhAt(.5, .92, g.e.x, g.gy, Math.max(4.2 * g.H, .92 * g.W), 'mid'),
  song_chan_001: g => lhAt(.5, .68, g.e.x, g.gy, 4.1 * g.H, 'back'),
  song_chan_002: g => lhAt(.5, .62, g.e.x, g.gy, 4.3 * g.H, 'back'),
  song_chan_003: g => lhAt(.5, .82, g.e.x, g.gy, 4 * g.H, 'back'),
  // mưa phủ cả sàn đấu: ghép nhiều tấm cạnh nhau
  mua_001: g => [0, 1, 2].map(i => lhAt(.5, .5, g.W * (.16 + .34 * i), (i === 1 ? .6 : .46) * g.F, .4 * g.W, 'front', .87)),
  mua_002: g => [0, 1].map(i => lhAt(.5, .97, g.W * (.24 + .52 * i), g.gy + .06 * g.H, .56 * g.W, 'front', .87)),
  mua_003: g => [0, 1].map(i => lhAt(.5, .97, g.W * (.24 + .52 * i), g.gy, .5 * g.W, 'front', .8)),

  // ===== Kết liễu: Vạn Hải Quy Quyển =====
  tung_truc_001: g => lhAt(.5, .5, g.hand[0], g.hand[1] - .22 * g.H, .42 * g.H),
  tung_truc_002: g => lhAt(.4, .6, g.foot[0] + .5 * g.H, g.gy - 1.5 * g.H, 1.15 * g.H),
  tung_truc_003: g => lhAt(.5, .5, g.foot[0] + .85 * g.H, g.gy - 1.6 * g.H, 2.6 * g.H),
  phu_troi_001: g => lhFull(g, 'back', 1.04),
  phu_troi_002: g => lhFull(g, 'back', 1.08),
  phu_troi_003: (g, beat) => lhFull(g, 'back', 1.12, beat < 10 ? 1 : .62),
  net_but_001: g => lhAt(.12, .55, ...g.hand, 1.05 * g.H),
  net_but_002: g => lhAt(.12, .55, ...g.hand, 1.9 * g.H),
  net_but_003: g => lhAt(.08, .62, ...g.hand, Math.max((g.W - g.hand[0]) * .98, 2 * g.H)),
  can_mat: (g, beat, p) => ({ ...lhAt(1, 0, g.W + (1 - lhClamp(p * 7, 0, 1) ** .5) * g.F * .34, 0, g.F / 3), eye: 1 }),
  trieu_dang_001: g => lhAt(.5, .56, g.W / 2, g.gy + .04 * g.H, 1.1 * g.W, 'back'),
  trieu_dang_002: g => lhAt(.5, .97, g.W / 2, g.F * 1.02, 1.12 * g.W, 'back'),
  // từ lúc cổng mở chỉ còn sóng ở phần dưới sân, nhường trời cho cổng và rồng
  trieu_dang_003: (g, beat) => ({ ...lhAt(.5, .95, g.W / 2, g.F * 1.04, 1.14 * g.W, 'back', beat < 19 ? 1 : .85), low: beat >= 16 }),
  cong_001: g => lhAt(.5, .45, g.W / 2, .36 * g.F, .84 * g.W, 'sky'),
  cong_002: g => lhAt(.52, .48, g.W / 2, .37 * g.F, .88 * g.W, 'sky'),
  cong_003: g => lhAt(.5, .45, g.W / 2, .37 * g.F, .92 * g.W, 'sky'),
  hai_long_001: g => lhFull(g, 'sky', 1.04),
  hai_long_002: g => lhFull(g, 'sky', 1.08),
  hai_long_003: g => lhFull(g, 'sky', 1.06),
  hai_long_004: g => lhFull(g, 'sky', 1.04),
  hai_long_005: g => lhFull(g, 'sky', 1.06),
  hai_long_006: g => lhFull(g, 'sky', 1.06),
  hai_long_007: g => lhFull(g, 'sky', 1.06),
  hai_long_008: g => lhFull(g, 'sky', 1.06),
  hai_long_009: g => lhAt(.9, .5, g.e.x - .02 * g.W, g.e.chest, 1.12 * g.W, 'mid'),
  hai_long_010: g => lhAt(.845, .6, g.e.x, g.e.chest, 1.16 * g.W, 'mid'),
  hai_long_011: g => lhAt(.62, .985, g.e.x, g.F * 1.03, .8 * g.F, 'mid'),
  hai_long_012: g => lhAt(.6, .02, g.e.x, 0, .8 * g.F, 'mid'),
  hai_long_013: g => lhAt(.5, .98, g.e.x, g.gy - .1 * g.H, .86 * g.F, 'mid'),
  hai_long_014: g => lhAt(.52, .94, g.e.x, g.gy, .94 * g.F, 'mid'),
  cau_nuoc_001: g => lhAt(.5, .44, g.e.x, g.e.mid, 4 * g.H, 'mid'),
  cau_nuoc_002: g => lhAt(.49, .43, g.e.x, g.e.mid, 3.9 * g.H, 'mid'),
  cau_nuoc_003: g => lhAt(.48, .48, g.e.x, g.e.mid, 3.8 * g.H, 'mid'),
  cau_nuoc_004: g => lhAt(.5, .52, g.e.x, g.e.mid, 3 * g.H, 'mid'),
  cau_nuoc_005: g => lhAt(.5, .47, lhLerp(g.W / 2, g.e.x, .6), .47 * g.F, 1.2 * g.W, 'mid'),
  hut_nguoc_001: g => lhFull(g, 'mid', 1.06),
  hut_nguoc_002: g => lhAt(.045, .465, ...g.hand, Math.max(1.12 * (g.W - g.hand[0]), .9 * g.W), 'mid'),
  hut_nguoc_003: g => lhAt(.18, .55, ...g.hand, .95 * g.W, 'mid'),
  hut_nguoc_004: g => lhAt(.05, .55, ...g.hand, .78 * g.W, 'mid'),
  hut_nguoc_005: g => lhAt(.07, .51, ...g.hand, .5 * g.W),
  phong_an_001: g => lhAt(.5, .5, ...g.hand, .75 * g.H),
  phong_an_002: g => lhAt(.5, .5, ...g.hand, .78 * g.H),
  phong_an_003: g => lhAt(.5, .43, g.foot[0] + .12 * g.H, g.gy - .66 * g.H, .74 * g.H),
  giot_cuoi_001: g => lhAt(.5, .95, g.e.x, g.e.mid, 1.15 * g.H),
  giot_cuoi_002: g => lhAt(.5, .9, g.e.x, g.gy + .03 * g.H, 1.4 * g.H),
  giot_cuoi_003: g => lhAt(.5, .55, g.e.x, g.gy, 1.5 * g.H, 'back')
};

/* Âm thanh tự tạo, đi qua một núm riêng để ngắt hẳn 300 ms trước lúc khép trục. */
let lhSndRate = 1;
const LH_SOUND = (() => {
  let bus = null;
  const out = () => {
    const a = ac();
    if (!bus) { bus = a.createGain(); bus.connect(a.destination); }
    return [a, bus];
  };
  const level = () => vol * (muted ? 0 : 1);
  const tune = (from, to, time, type, gain, delay = 0) => {
    const [a, b] = out(), o = a.createOscillator(), n = a.createGain(), t = a.currentTime + delay;
    o.type = type;
    o.frequency.setValueAtTime(from, t);
    o.frequency.exponentialRampToValueAtTime(to, t + time);
    n.gain.setValueAtTime(1e-4, t);
    n.gain.linearRampToValueAtTime(gain * level() + 1e-4, t + Math.min(.03, time / 4));
    n.gain.exponentialRampToValueAtTime(1e-4, t + time);
    o.connect(n).connect(b);
    o.start(t); o.stop(t + time);
  };
  const rush = (time, gain, type, from, to, q = .8, delay = 0, attack = .02, pan = 0) => {
    const [a, b] = out(), buffer = a.createBuffer(1, Math.ceil(a.sampleRate * time), a.sampleRate), c = buffer.getChannelData(0);
    for (let i = 0; i < c.length; i++) c[i] = Math.random() * 2 - 1;
    const s = a.createBufferSource(), f = a.createBiquadFilter(), n = a.createGain(), t = a.currentTime + delay;
    s.buffer = buffer;
    f.type = type; f.Q.value = q;
    f.frequency.setValueAtTime(from, t);
    f.frequency.exponentialRampToValueAtTime(to, t + time);
    n.gain.setValueAtTime(1e-4, t);
    n.gain.linearRampToValueAtTime(gain * level() + 1e-4, t + attack);
    n.gain.exponentialRampToValueAtTime(1e-4, t + time);
    let tail = s.connect(f).connect(n);
    if (pan && a.createStereoPanner) { const p = a.createStereoPanner(); p.pan.value = pan; tail = tail.connect(p); }
    tail.connect(b);
    s.start(t);
  };
  const kit = {
    water: () => { rush(.5, .16, 'bandpass', 500, 1500, 1.2, 0, .25); },
    paper: () => { rush(.12, .5, 'highpass', 3200, 5200, .7); rush(.2, .25, 'bandpass', 1800, 3600, 1, .03); },
    wind: () => rush(.26, .4, 'bandpass', 700, 3800, 2.2, 0, .12),
    lash: () => { rush(.09, .9, 'highpass', 2600, 4200); rush(.5, .55, 'lowpass', 4200, 500, .7, .02); tune(190, 48, .3, 'sine', .5); },
    brush: () => { tune(1250, 1650, .4, 'sine', .07); tune(1875, 2480, .4, 'sine', .045, .04); rush(.35, .07, 'highpass', 4500, 6500, 1, 0, .1); },
    slap: () => { rush(.08, .9, 'bandpass', 1500, 900, .8); tune(220, 80, .14, 'triangle', .5); },
    burst: () => { rush(1, .75, 'lowpass', 1500, 180, .7); tune(110, 30, .9, 'sine', .65); rush(.4, .3, 'highpass', 2500, 5000, .7, .04); },
    slashL: () => { rush(.22, .5, 'bandpass', 900, 4200, 2, 0, .08, -.7); rush(.35, .35, 'lowpass', 3500, 600, .7, .08, .02, -.4); },
    slashR: () => { rush(.22, .55, 'bandpass', 4200, 900, 2, 0, .08, .7); rush(.4, .45, 'lowpass', 3800, 500, .7, .08, .02, .4); },
    plant: () => { tune(95, 30, .6, 'sine', .8); rush(.3, .4, 'lowpass', 500, 120); },
    geyser: () => { rush(.9, .55, 'bandpass', 350, 2200, .8, 0, .2); tune(60, 120, .7, 'sine', .35); },
    dart: () => { rush(.16, .5, 'bandpass', 2400, 6200, 3, 0, .05); rush(.2, .4, 'lowpass', 3000, 700, .7, .07); },
    falls: () => { rush(1.7, .85, 'lowpass', 2600, 260, .6); tune(85, 24, 1.3, 'sine', .8); rush(.5, .35, 'highpass', 2000, 4800, .7, .03); },
    drum: () => { tune(78, 36, .42, 'sine', .8); rush(.07, .25, 'lowpass', 900, 300); },
    roar: () => { tune(150, 62, 1.1, 'sawtooth', .3); tune(97, 45, 1.2, 'square', .16, .03); rush(1.1, .5, 'bandpass', 420, 240, 1.4, 0, .12); rush(.8, .2, 'bandpass', 1300, 600, 1.5, .05, .15); },
    squeeze: () => { tune(70, 260, .75, 'sawtooth', .13); rush(.8, .25, 'bandpass', 300, 1800, 2.5, 0, .5); },
    suck: () => { rush(1.15, .5, 'bandpass', 300, 3600, 1.6, 0, .95); tune(60, 420, 1.1, 'sine', .16); },
    shut: () => { rush(.06, .9, 'bandpass', 2300, 1300, .8); tune(420, 120, .12, 'square', .25); tune(880, 875, 1.2, 'sine', .16, .05); tune(1320, 1312, 1, 'sine', .08, .05); },
    drop: () => tune(900, 1500, .09, 'sine', .25),
    hush: () => { const [a, b] = out(); b.gain.cancelScheduledValues(a.currentTime); b.gain.setTargetAtTime(0, a.currentTime, .012); },
    open: () => { const [a, b] = out(); b.gain.cancelScheduledValues(a.currentTime); b.gain.setValueAtTime(1, a.currentTime); }
  };
  // Tiếng thu sẵn (sprites/audio/levi) đi qua cùng bus để vẫn bị tắt đúng lúc "hush"; chưa tải xong thì dùng tiếng tổng hợp.
  const play = name => {
    const file = name === 'slashL' || name === 'slashR' ? 'slash' : name;
    if (LH_SAMPLES.includes(file) && SND.play(LH_SAMPLE(file), { bus: out()[1], rate: lhSndRate, pan: name === 'slashL' ? -.6 : name === 'slashR' ? .6 : 0 })) return;
    kit[name]?.();
  };
  return name => { try { play(name); } catch (_) { /* máy không có âm thanh */ } };
})();
const LH_SAMPLES = ['brush', 'burst', 'dart', 'drop', 'drum', 'falls', 'geyser', 'lash', 'paper', 'plant', 'roar', 'shut', 'slash', 'squeeze', 'suck', 'water', 'wind'];
const LH_SAMPLE = name => '/sprites/audio/levi/levi_' + name + '.mp3';
const LH_VOICE_LEAD = 2245;                 // ms từ đầu file levi_fin.mp3 tới chữ "Phong!"
const lhLoadSounds = () => { try { LH_SAMPLES.forEach(n => SND.load(LH_SAMPLE(n))); } catch (_) { /* bỏ qua */ } };

// beat -> âm thanh và rung màn hình khi beat bắt đầu.
const LH_CUES = {
  dt1: { 1: ['water'], 4: ['paper'], 8: ['wind'], 10: ['lash', 'shake'] },
  dt2: { 4: ['brush'], 6: ['brush'], 7: ['water'], 10: ['slap'], 12: ['wind'], 14: ['burst', 'shake'], 20: ['drop'] },
  lk: {
    2: ['wind'], 5: ['slashL'], 6: ['lash'], 8: ['slashR'], 9: ['lash', 'shake'], 12: ['wind'], 13: ['plant', 'geyser', 'shake'],
    18: ['water'], 19: ['dart'], 20: ['lash'], 21: ['dart'], 22: ['lash'], 23: ['dart'], 24: ['lash', 'shake'], 26: ['suck'], 29: ['falls', 'shake'], 33: ['drop'], 35: ['drop']
  },
  kl: {
    4: ['wind'], 5: ['paper'], 7: ['paper'], 8: ['brush'], 10: ['wind'], 13: ['water'], 14: ['geyser'], 16: ['drum'], 17: ['drum'], 18: ['drum'], 19: ['geyser'],
    20: ['roar', 'shake'], 22: ['drum'], 24: ['drum'], 26: ['drum'], 27: ['roar'], 28: ['lash', 'burst', 'shake'], 29: ['geyser'], 32: ['wind'],
    33: ['falls', 'shake'], 34: ['water'], 36: ['squeeze'], 38: ['falls', 'lash', 'shake'], 42: ['suck'], 46: ['open', 'shut', 'seal'], 49: ['drop'], 51: ['drop']
  }
};

function lhSayVi(text) {
  try {
    if (muted) return;
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    const voice = speechSynthesis.getVoices().find(v => /^vi/i.test(v.lang));
    u.lang = 'vi-VN';
    if (voice) u.voice = voice;
    u.rate = .95; u.pitch = .7; u.volume = vol;
    speechSynthesis.speak(u);
  } catch (_) { /* trình duyệt không có giọng đọc */ }
}

// Một nhóm ảnh dùng lại cho một lớp hiệu ứng.
function lhPool(host, direction, width) {
  const nodes = [];
  let used = 0;
  return {
    begin() { used = 0; },
    draw(name, p) {
      const art = LH_ART[name];
      let img = nodes[used];
      if (!img) {
        img = document.createElement('img');
        img.alt = '';
        img.draggable = false;
        img.style.cssText = 'position:absolute;pointer-events:none;max-width:none;left:0;top:0';
        host.appendChild(nodes[used] = img);
      }
      used++;
      if (img.getAttribute('src') !== art.src) img.src = art.src;
      const h = p.w * art.h / art.w;
      const x = p.to[0] - p.at[0] * p.w;
      const left = direction > 0 ? x : width - x - p.w;
      img.style.width = p.w.toFixed(1) + 'px';
      img.style.height = h.toFixed(1) + 'px';
      img.style.transform = 'translate(' + left.toFixed(1) + 'px,' + (p.to[1] - p.at[1] * h).toFixed(1) + 'px)' + (direction < 0 && !p.eye ? ' scaleX(-1)' : '');
      img.style.opacity = p.op;
      img.style.maskImage = img.style.webkitMaskImage = p.low ? 'linear-gradient(transparent 50%,#000 68%)' : '';
      img.style.boxShadow = p.eye ? '0 0 28px #062a4acc' : '';
      img.style.visibility = '';
    },
    end() { for (let i = used; i < nodes.length; i++) nodes[i].style.visibility = 'hidden'; }
  };
}

// Thân đối thủ đang hiện trên sân: tâm ngang, mặt đất và chiều cao.
function lhTarget(field, enemy) {
  const img = enemy.querySelector('img') || enemy;
  const f = field.getBoundingClientRect();
  const r = img.getBoundingClientRect();
  let x = r.left - f.left + r.width / 2;
  if (typeof zhCenter === 'function') {
    try { x = zhCenter(field, enemy).x; } catch (_) { /* giữ tâm khung ảnh */ }
  }
  return { x, ground: r.bottom - f.top, h: r.height };
}

const lhNormals = [false, false];

async function lhPlay(a, t, result, kind) {
  lhLoadSounds();
  const generation = gen;
  const live = () => generation === gen;
  const move = kind === 'hit' ? (lhNormals[a] ? 'dt2' : 'dt1') : kind === 'combo' ? 'lk' : 'kl';
  if (kind === 'hit') lhNormals[a] = !lhNormals[a];
  if (kind === 'fin') SL = 1;               // nhịp kết liễu đã dựng sẵn, không quay chậm thêm
  const poses = LH_POSE[move];
  const { ms, ticks } = LH_DATA.time[move];
  const rate = LH_SPEED[move];
  lhSndRate = LH_SND_RATE[move] || 1;
  const lastBeat = ticks.at(-1)[0];
  const beats = [];                         // mốc bắt đầu của từng beat
  ticks.forEach(tick => { if (beats[tick[0]] === undefined) beats[tick[0]] = tick[2]; });
  beats[lastBeat + 1] = ms;
  const attacker = $('#c' + a);
  const enemy = $('#c' + t);
  const holder = attacker.querySelector('.in');
  const original = holder.firstElementChild;
  const field = $('#fx');
  const direction = a === 0 ? 1 : -1;
  const before = {
    translate: enemy.style.translate, rotate: enemy.style.rotate, scale: enemy.style.scale, origin: enemy.style.transformOrigin
  };
  let moved = false, hidden = false, damaged = false;

  const damage = () => {
    if (damaged || !live()) return;
    damaged = true;
    setHp(t, result.hp[t], room.cfg.hp);
    const point = pos(enemy);
    pop('-' + result.dmg, point.x + 18, point.y - 12, kind === 'hit' ? 35 : 48, '#ffe36b');
  };

  const layer = (parent, z, first) => {
    const div = document.createElement('div');
    div.className = 'lh-layer';
    div.style.cssText = 'position:absolute;inset:0;pointer-events:none;z-index:' + z;
    if (first) parent.prepend(div); else parent.append(div);
    return div;
  };
  // 'back' và 'sky' nằm trong #cam, trước hai nhân vật trong cây DOM nên vẽ phía sau họ.
  const behind = document.createElement('div');
  behind.className = 'lh-layer';
  behind.style.cssText = 'position:absolute;inset:0;pointer-events:none';
  const shade = document.createElement('div');
  shade.style.cssText = 'position:absolute;inset:-40px;background:#020a1e;opacity:0';
  const sky = document.createElement('div');
  const ground = document.createElement('div');
  behind.append(shade, ground, sky);
  const actor = document.createElement('img');
  actor.alt = '';
  actor.draggable = false;
  actor.style.cssText = 'position:absolute;pointer-events:none;max-width:none;left:0;top:0;z-index:7';
  let mid, front;
  try {
    const names = [...new Set(ticks.flatMap(tick => tick[5]))];
    const images = [...poses.map(p => p.src), ...names.map(name => LH_ART[name].src)].map(anhKho);
    await Promise.all([original.decode(), ...images.map(item => item.p)]);
    if (!live() || holder.firstElementChild !== original) return;
    if (images.some(item => !item.im.naturalWidth)) throw new Error('Levi Hydrosmind sprite could not be decoded.');
    const bounds = field.getBoundingClientRect();
    const box = original.getBoundingClientRect();
    const W = bounds.width, F = bounds.height;
    const k = box.height / LH_IDLE.h;
    const H = LH_DATA.stand * k;
    const home = {
      x: direction > 0 ? box.left - bounds.left + LH_IDLE.ax * k : W - (box.right - bounds.left - LH_IDLE.ax * k),
      y: box.top - bounds.top + LH_IDLE.ay * k
    };
    const target = lhTarget(field, enemy);
    const targetX = direction > 0 ? target.x : W - target.x;
    const maxPush = Math.max(0, W - targetX - target.h * .28);

    $('#cam').prepend(behind);
    mid = layer(field, 6);
    front = layer(field, 8);
    const pools = { back: lhPool(ground, direction, W), sky: lhPool(sky, direction, W), mid: lhPool(mid, direction, W), front: lhPool(front, direction, W) };

    shout(a, LH_NAMES[move], 1);
    LH_SOUND('open');
    hid(attacker, 1);
    hidden = true;
    enemy.style.transformOrigin = '50% 100%';
    let elapsed = 0, last = performance.now(), beatDone = 0, hushed = false, voiced = false, jolt = 0;
    const stops = Object.entries(LH_STOP[move]).map(([beat, hold]) => ({ at: beats[beat], hold, left: hold }));

    const draw = time => {
      let i = ticks.length - 1;
      while (i > 0 && ticks[i][2] > time) i--;
      const [beat, pose, , , , fx] = ticks[i];
      const next = ticks[i + 1] || ticks[i];
      const inTick = lhClamp((time - ticks[i][2]) / ((ticks[i + 1] ? next[2] : ms) - ticks[i][2] || 1), 0, 1);
      const inBeat = lhClamp((time - beats[beat]) / (beats[beat + 1] - beats[beat]), 0, 1);

      // Vị trí thân: trượt đều giữa hai nhịp; hình vẽ thì đổi đúng khung, không pha trộn.
      let dx = lhLerp(ticks[i][3], next[3], inTick);
      const lift = lhLerp(ticks[i][4], next[4], inTick);
      if (move === 'lk' && beat >= 33) dx *= 1 - lhClamp((time - beats[33]) / (beats[36] - beats[33]), 0, 1);
      const body = poses[pose - 1];
      const foot = [home.x + dx * H, home.y - lift * H];
      const hand = [foot[0] + body.hx * k, foot[1] + body.hy * k];

      const [push, up, tilt, squash] = lhKeyed(LH_ENEMY[move], beat + inBeat);
      const shift = Math.min(push * H, maxPush);
      enemy.style.translate = (direction * shift + jolt).toFixed(1) + 'px ' + (-up * H).toFixed(1) + 'px';
      enemy.style.rotate = (direction * tilt).toFixed(1) + 'deg';
      enemy.style.scale = '1 ' + squash.toFixed(3);
      moved = true;

      const left = direction > 0 ? foot[0] - body.ax * k : W - foot[0] - (body.w - body.ax) * k;
      if (actor.getAttribute('src') !== body.src) actor.src = body.src;
      actor.style.width = body.w * k + 'px';
      actor.style.height = body.h * k + 'px';
      actor.style.transform = 'translate(' + left.toFixed(1) + 'px,' + (foot[1] - body.ay * k).toFixed(1) + 'px)' + (direction < 0 ? ' scaleX(-1)' : '');

      const ex = targetX + shift;
      const g = {
        W, F, H, gy: target.ground, foot, hand,
        e: { x: ex, chest: target.ground - up * H - .62 * target.h * squash, mid: target.ground - up * H - .5 * target.h * squash },
        reach: part => (ex - hand[0]) / part
      };
      Object.values(pools).forEach(pool => pool.begin());
      fx.forEach(name => {
        [LH_FX[name](g, beat, inBeat)].flat().forEach(p => pools[p.z].draw(name, p));
      });
      Object.values(pools).forEach(pool => pool.end());

      // Sân tối dần để nước và vàng nổi lên.
      const dark = move === 'kl' ? Math.min(lhClamp((beat + inBeat - 4) / 4, 0, 1), lhClamp((49 - beat - inBeat) / 3, 0, 1)) * .62
        : move === 'lk' ? Math.min(lhClamp((beat + inBeat - 11) / 3, 0, 1), lhClamp((34 - beat - inBeat) / 3, 0, 1)) * .38 : 0;
      shade.style.opacity = dark.toFixed(3);

      while (beatDone < beat) {
        beatDone++;
        for (const cue of LH_CUES[move][beatDone] || []) {
          if (cue === 'shake') shakeStage();
          else if (cue === 'seal') { shout(a, 'Phong!', 1); if (!voiced) lhSayVi('Phong!'); } else LH_SOUND(cue);
        }
        if (beatDone === LH_DAMAGE[move]) damage();
      }
      if (move === 'kl' && !hushed && time >= beats[46] - 300 * rate) { hushed = true; LH_SOUND('hush'); }
      // Giọng kết liễu: bắt đầu sớm để chữ "Phong!" rơi đúng beat phong ấn (tính cả các lần khựng còn lại).
      if (move === 'kl' && !voiced && time < beats[46]) {
        const left = (beats[46] - time) / rate + stops.filter(st => st.at > time && st.at < beats[46]).reduce((m, st) => m + st.left, 0);
        if (left <= LH_VOICE_LEAD) { voiced = true; try { VO.play('levi#' + a, 'levi_fin', { max: 0 }); } catch (_) { voiced = false; } }
      }
    };

    draw(0);
    field.append(actor);
    await new Promise((resolve, reject) => {
      const render = now => {
        try {
          if (!live() || !actor.isConnected) return resolve();
          const step = Math.min(50, Math.max(0, now - last));
          last = now;
          const stop = stops[0];
          if (stop && elapsed === stop.at) {
            // Đang khựng: thời gian của chiêu đứng yên, biên độ rung của đối thủ tắt dần.
            stop.left -= step;
            jolt = Math.sin((stop.hold - stop.left) * .19) * .03 * H * Math.max(0, stop.left / stop.hold);
            if (stop.left <= 0) { stops.shift(); jolt = 0; elapsed += 1; }
          } else {
            elapsed += step * rate;
            if (stop && elapsed >= stop.at) elapsed = stop.at;   // dừng đúng khung chạm đích, không trượt qua
          }
          if (elapsed >= ms) return resolve();
          draw(elapsed);
          requestAnimationFrame(render);
        } catch (error) {
          reject(error);
        }
      };
      requestAnimationFrame(render);
    });
  } catch (error) {
    if (!live()) return;
    console.error('Levi Hydrosmind animation:', error);
    damage();
  } finally {
    lhSndRate = 1;
    LH_SOUND('open');
    if (hidden && live() && holder.firstElementChild === original) hid(attacker, 0);
    if (moved) {
      const from = {
        translate: enemy.style.translate || '0px 0px', rotate: enemy.style.rotate || '0deg', scale: enemy.style.scale || '1 1'
      };
      const to = {
        translate: before.translate || '0px 0px', rotate: before.rotate || '0deg', scale: before.scale || '1 1'
      };
      Object.assign(enemy.style, { translate: before.translate, rotate: before.rotate, scale: before.scale });
      // Thua: giữ thế khuỵu gối rồi mới trả dáng trong lúc gục ngã.
      const fall = result.fatal && damaged;
      if (live()) enemy.animate([from, to], { duration: fall ? 900 : 280, delay: fall ? 2000 : 0, fill: 'backwards', easing: 'ease-out' }).finished.catch(() => {})
        .then(() => { if (live() && !fall) enemy.style.transformOrigin = before.origin; });
      else enemy.style.transformOrigin = before.origin;
    }
    [actor, behind, mid, front].forEach(node => node && node.remove());
    if (damaged && result.fatal && live()) showKO();
  }
}
