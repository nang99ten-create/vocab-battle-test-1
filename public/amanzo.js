/* Amanzo — Pháp Sư Rừng (ảnh dựng bằng tools/build_amanzo_forest.py, số đo trong public/amanzo-data.js).
 *
 * Bốn chiêu đánh xa chạy theo timeline của gói ảnh (15 khung/giây), chỉ chiếu khung vẽ sẵn, không khung nội suy:
 *   dt1 Gieo Hoa      hạt bám ngực địch, hoa nở rồi nổ phấn
 *   dt2 Nấm Bật       nấm mọc dưới chân địch, nén dẹt rồi hất tung
 *   lk  Một Đời Cây   cây bốn mùa nhấc địch lên tán, đóng băng rồi vỡ
 *   kl  Vườn Đói      quái cây tung hứng, ngoạm, nuốt rồi nhả địch ra
 *
 * Tọa độ "cảnh" là khung 1536 x 864 của gói ảnh: pháp sư neo ở (308, 766), địch đứng ở x = 1080.
 * Mọi lớp ảnh nằm trong khung lật gương khi Amanzo đứng bên phải, nên code chỉ tính như đứng bên trái.
 * Phần ảnh gần địch được dời theo vị trí thật của địch (khoảng cách trong game đổi theo màn hình).
 *
 * Chỉnh nhanh: AMZ_SPEED (tốc độ), AMZ_STOP (khựng lúc trúng đòn, ms), AMZ_HOLD (giữ khung lâu hơn).
 */
const AMZ = AMZ_DATA;
const AMZ_ROOT = '/sprites/amanzo/';
const AMZ_NAMES = { dt1: 'Gieo Hoa!', dt2: 'Nấm Bật!', lk: 'Một Đời Cây!', kl: 'Vườn Đói!' };
const AMZ_SPEED = { dt1: .88, dt2: .88, lk: .92, kl: 1 };          // 1 = 15 khung/giây của gói ảnh
/* Khựng: beat -> ms thật. Cả cảnh đứng hình đúng khung chạm đích, đối thủ rung rồi mới văng. */
const AMZ_STOP = {
  dt1: { 11: 110, 16: 300 },
  dt2: { 14: 90, 19: 140, 20: 260 },
  lk: { 23: 190, 28: 230, 66: 120, 69: 340 },
  kl: { 49: 80, 53: 80, 56: 80, 59: 110, 66: 240, 68: 100, 70: 100, 72: 110, 85: 420, 86: 260 }
};
const AMZ_QUIET = { kl: { 85: 1 } };                                // khựng im lặng (bầu phồng căng trước khi nhả)
/* Giữ khung thêm nhịp (ghi đè hold của timeline): nuốt 0,6 giây, khối phồng chạy ngược lên cổ. */
const AMZ_HOLD = { kl: { 74: 3, 75: 3, 76: 3, 85: 4 } };
const AMZ_TAIL = { dt1: 420, dt2: 380, lk: 520, kl: 650 };        // ms sau khung cuối để địch tiếp đất / gục
const AMZ_DAMAGE = { dt1: 16, dt2: 20, lk: 69, kl: 66 };            // beat trừ máu
const AMZ_SPAN = { dt1: [600, 1000], dt2: [480, 860], lk: [480, 860], kl: [480, 790] };
const AMZ_REACH = { dt1: 80, dt2: 240, lk: 40, kl: 280 };          // xa nhất địch bị đẩy (px cảnh)
/* Phóng to hiệu ứng: AMZ_FX_BIG cho hiệu ứng quanh pháp sư và hoa trên người địch; AMZ_GROW cho nấm / cây / quái cây
 * (cùng mọi hiệu ứng dính vào chúng), phóng quanh gốc AMZ_PIVOT để vẫn mọc từ mặt đất và khớp với địch. */
const AMZ_FX_BIG = 1.4;
const AMZ_GROW = { dt1: 1.4, dt2: 1.3, lk: 1.15, kl: 1.12 };
const AMZ_PIVOT = { dt1: [1080, 540], dt2: [1080, 766], lk: [1080, 766], kl: [846, 766] };

const amzSrc = (dir, name, v) => AMZ_ROOT + dir + '/' + name + '.webp?v=' + v;
const AMZ_IDLE = (([w, h, ax, ay, v]) => ({ w, h, ax, ay, src: AMZ_ROOT + 'loop/idle.webp?v=' + v }))(AMZ.idle);
const AMZ_PORTRAIT = AMZ_ROOT + 'loop/portrait.webp?v=' + AMZ.portrait[2];
const AMZ_IMG = Object.fromEntries(Object.entries(AMZ.img).map(([name, [k, x, y, w, h, m, z, v, ab]]) => [name,
  { k, x, y, w, h, m, z, ab, src: amzSrc({ m: 'mage', p: 'plant', f: 'fx' }[k], name, v) }]));
const AMZ_PART = Object.fromEntries(Object.entries(AMZ.part).map(([kind, list]) => [kind,
  list.map((v, i) => AMZ_ROOT + 'part/' + kind + String(i + 1).padStart(2, '0') + '.webp?v=' + v)]));
const AMZ_CUT = Object.fromEntries(Object.entries(AMZ.cut).map(([c, [w, h, v]]) => [c, { w, h, src: AMZ_ROOT + 'cut/' + c + '.webp?v=' + v }]));

(() => {
  const index = CHS.length;
  SPR.amz = AMZ_IDLE.src;
  NHO.amz = AMZ_PORTRAIT;
  HOMEAX.amz = AMZ_IDLE.ax / AMZ_IDLE.w;
  CARDBB.amz = [0, 1];
  const form = {
    img: 'amz', am: 1, w: Math.round(AMZ_IDLE.w * AMZ.unit), t: 'Amanzo', u: 'orb',
    c1: '#e4ffc8', c2: '#4fae4a', sk: [AMZ_NAMES.dt1, AMZ_NAMES.dt2], ult: AMZ_NAMES.lk
  };
  CHS.push({ n: 'Amanzo', F: [form, { ...form }] });
  NHOM_NV[index] = 'amanzo';
  NHOM.amanzo = [AMZ_IDLE.src, AMZ_PORTRAIT];
  CARDS[index] = { src: AMZ_PORTRAIT, c1: form.c1, c2: form.c2, zap: '#c9ff9a', title: AMZ_NAMES.kl, r: .75 };
  ganAnhThe(CARDS[index]);
})();

const amzMoveImages = move => {
  const list = [];
  for (const [, , mage, plant, fx, cut] of AMZ.time[move]) {
    for (const name of [mage, plant, ...fx]) if (name) list.push(AMZ_IMG[name].src);
    if (cut) list.push(AMZ_CUT[cut].src);
  }
  if (move === 'lk') list.push(...AMZ_PART.petal, ...AMZ_PART.leaf, ...AMZ_PART.snow);
  return [...new Set(list)];
};

/* Tải ngầm ảnh của Amanzo khi cậu có mặt trong phòng (đòn thường trước, kết liễu sau cùng), mỗi lần 4 ảnh. */
const amzWarm = (() => {
  let started = false;
  return () => {
    if (started) return;
    started = true;
    amzLoadSounds();
    const list = Object.keys(AMZ_NAMES).flatMap(amzMoveImages);
    const next = () => {
      const src = list.shift();
      if (src) fetch(src).then(r => r.blob()).catch(() => {}).then(next);
    };
    for (let i = 0; i < 4; i++) next();
  };
})();
{
  const isAmanzo = ch => (CHS[ch] || {}).n === 'Amanzo';
  let timer = 0;
  S.on('room', r => {
    clearTimeout(timer);
    if (r.players.some(p => p && isAmanzo(p.ch))) timer = setTimeout(amzWarm, r.state === 'lobby' ? 4000 : 0);
  });
  const enter = trEnter;
  trEnter = ch => { if (isAmanzo(ch)) amzWarm(); return enter(ch); };
}

const amzClamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const amzLerp = (a, b, p) => a + (b - a) * p;
const amzOut = u => 1 - (1 - u) * (1 - u);
const amzSmooth = u => u * u * (3 - 2 * u);
const amzBump = (b, at, len) => (b >= at && b < at + len ? Math.sin(Math.PI * (b - at) / len) : 0);
const amzFade = (b, at, len) => (b >= at && b < at + len ? 1 - (b - at) / len : 0);
// Đường cong Catmull-Rom qua các điểm, p ∈ [0, 1] -> [x, y, góc]
function amzPath(points, p) {
  const n = points.length - 1, f = amzClamp(p) * n, i = Math.min(n - 1, Math.floor(f)), t = f - i;
  const P = k => points[Math.max(0, Math.min(n, k))];
  const [a, b, c, d] = [P(i - 1), P(i), P(i + 1), P(i + 2)];
  const at = (j, tt) => .5 * ((2 * b[j]) + (-a[j] + c[j]) * tt + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * tt * tt + (-a[j] + 3 * b[j] - 3 * c[j] + d[j]) * tt * tt * tt);
  const x = at(0, t), y = at(1, t), e = .01;
  return [x, y, Math.atan2(at(1, Math.min(1, t + e)) - at(1, Math.max(0, t - e)), at(0, Math.min(1, t + e)) - at(0, Math.max(0, t - e)))];
}

/* ===== Số đo trên ảnh (px cảnh) ===== */
// Mũ nấm theo từng khung của Nấm Bật (đỉnh mũ ở giữa cây nấm).
const AMZ_CAP = { 15: 745, 16: 645, 17: 478, 18: 545, 19: 652, 20: 292 };
// Ngọn tán cây bốn mùa theo khung cây 1..72: [y, x]; địch nằm lọt trong tán, thấp hơn ngọn AMZ_NEST px.
const AMZ_TREE = [null, null, null, null, null, [734, 1083], [674, 1081], [607, 1078], [574, 1074], [550, 1073], [489, 1074], [407, 1076], [328, 1072],
  [261, 1068], [236, 1059], [226, 1064], [203, 1062], [179, 1062], [169, 1058], [163, 1052], [148, 1050], [128, 1044], [107, 1042], [92, 1044], [88, 1040],
  [88, 1042], [88, 1042], [89, 1041], [90, 1039], [91, 1037], [92, 1034], [93, 1032], [94, 1030], [95, 1028], [95, 1028], [95, 1029], [94, 1033], [94, 1034],
  [94, 1036], [93, 1039], [93, 1040], [93, 1040], [93, 1040], [92, 1039], [91, 1032], [92, 1028], [93, 1023], [110, 1052], [114, 1079]];
const AMZ_NEST = .45;                                            // phần thân địch lọt trong tán (theo chiều cao địch)
const amzTreeTop = tick => AMZ_TREE[Math.min(tick, AMZ_TREE.length - 1)] || [AMZ_TREE.at(-1)[0] - (tick > 59 ? 4 : 0), 1076];
// Quái cây: chỗ đầu nhỏ đớp (tâm thân địch), tâm miệng lúc sập hàm, đường cổ và bầu.
const AMZ_BITES = [[49, 1030, 461], [53, 979, 461], [56, 1052, 461], [59, 978, 461]];
const AMZ_MOUTH = [1060, 235];
const AMZ_NECK = [[960, 285], [842, 272], [742, 268], [728, 322], [788, 392], [842, 452], [852, 548]];
const AMZ_BULB = { x: 852, y: 566, rx: 100, ry: 74 };
const AMZ_ROOT_AT = [846, 766];

/* ===== Âm thanh tự tạo, đi qua một núm riêng để có thể im lặng tuyệt đối ===== */
// ===== Âm thanh thu sẵn: tên trong kit -> file amanzo-<tên>.mp3 =====
const AMZ_SAMPLES = ['sparkle', 'seed', 'whip', 'poc', 'sprout', 'bloom', 'chime', 'drop', 'grass', 'boing', 'squash', 'thud', 'rustle', 'creak', 'rumble',
  'swing', 'thump', 'wind', 'frost', 'crack', 'shatter', 'cut', 'pour', 'roar', 'snap', 'chomp', 'chew', 'gulp', 'bubble', 'squeeze', 'spit', 'splat', 'roll',
  'branchhit', 'vinetight', 'roarlow'];
const AMZ_FILE = { whipHit: 'branchhit', chain: 'vinetight', roarLow: 'roarlow' };
// file thu quá nhỏ so với các tiếng khác: nâng âm lượng lúc phát (không sửa file)
const AMZ_GAIN = { chime: 2.19, gulp: 2.69, rustle: 4.37, sparkle: 3.76, sprout: 6.61, squash: 5.01, wind: 3.02 };
const AMZ_VOICE_LEAD = 4200;                // giọng kết liễu dài ~4,05 giây: bắt đầu sớm để nói xong ngay trước cú ngoạm (beat 66)
const amzSnd = n => '/sprites/audio/amanzo/amanzo-' + n + '.mp3?v=1';
const amzLoadSounds = () => { try { AMZ_SAMPLES.forEach(n => SND.load(amzSnd(n))); } catch (_) { /* bỏ qua */ } };
const AMZ_SOUND = (() => {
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
    n.gain.linearRampToValueAtTime(gain * level() + 1e-4, t + Math.min(.02, time / 4));
    n.gain.exponentialRampToValueAtTime(1e-4, t + time);
    o.connect(n).connect(b);
    o.start(t); o.stop(t + time + .02);
  };
  const rush = (time, gain, type, from, to, q = .8, delay = 0, attack = .02) => {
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
    s.connect(f).connect(n).connect(b);
    s.start(t);
  };
  const chord = (notes, time, gain, delay = 0) => notes.forEach((f, i) => tune(f, f * 1.003, time, 'sine', gain / (1 + i * .5), delay + i * .03));
  const kit = {
    sparkle: () => chord([1568, 2093, 2637], .5, .06),
    seed: () => { tune(1200, 2400, .12, 'sine', .12); rush(.25, .08, 'highpass', 5000, 7000, 1, .02); },
    whip: () => { rush(.22, .45, 'bandpass', 700, 3600, 2.4, 0, .1); rush(.06, .5, 'highpass', 3000, 5000, 1, .2); },
    poc: () => { tune(720, 260, .07, 'sine', .35); rush(.03, .2, 'highpass', 2500, 3500); },
    sprout: () => { tune(300, 620, .18, 'triangle', .08); rush(.2, .06, 'bandpass', 2000, 3500, 2); },
    bloom: () => { rush(.7, .6, 'lowpass', 2600, 300, .7); tune(140, 45, .5, 'sine', .55); chord([880, 1319, 1760], 1, .09, .05); },
    chime: () => chord([1047, 1319, 1568], .9, .07),
    drop: () => { tune(900, 1600, .08, 'sine', .22); tune(500, 300, .12, 'sine', .1, .06); },
    grass: () => rush(.5, .18, 'highpass', 3000, 6000, .7, 0, .15),
    boing: () => { tune(150, 520, .32, 'sine', .42); tune(300, 700, .3, 'triangle', .1, .02); },
    squash: () => { tune(160, 70, .18, 'sawtooth', .22); rush(.18, .35, 'lowpass', 900, 200); },
    thud: () => { tune(85, 34, .35, 'sine', .75); rush(.25, .4, 'lowpass', 700, 120); },
    rustle: () => rush(.6, .16, 'bandpass', 3500, 6000, .8, 0, .2),
    creak: () => { tune(95, 70, .5, 'sawtooth', .07); tune(140, 115, .45, 'square', .03, .05); },
    rumble: () => { rush(1.3, .5, 'lowpass', 240, 60, .6, 0, .3); tune(48, 34, 1.2, 'sine', .45); },
    swing: () => rush(.38, .5, 'bandpass', 500, 2200, 1.6, 0, .18),
    whipHit: () => { rush(.08, .8, 'highpass', 2400, 3800); rush(.4, .45, 'lowpass', 3000, 400, .7, .02); tune(160, 50, .3, 'sine', .5); },
    thump: () => { tune(130, 60, .14, 'sine', .4); rush(.05, .2, 'lowpass', 800, 300); },
    wind: () => rush(1.1, .22, 'bandpass', 400, 1400, 1.2, 0, .4),
    frost: () => { rush(.5, .12, 'highpass', 6000, 9000, 1, 0, .1); chord([2349, 2793], .6, .03); },
    crack: () => { for (let i = 0; i < 5; i++) rush(.03, .5, 'highpass', 2500 + i * 600, 4000, 1, i * .045); tune(320, 120, .08, 'square', .1); },
    shatter: () => { rush(.9, .7, 'highpass', 2500, 7000, .7); for (let i = 0; i < 7; i++) tune(2200 + i * 430, 1900 + i * 300, .3 + i * .05, 'sine', .07, i * .03); tune(90, 30, .6, 'sine', .6); },
    chain: () => { for (let i = 0; i < 3; i++) tune(2600 - i * 200, 2400, .05, 'square', .05, i * .07); },
    pour: () => rush(.45, .2, 'bandpass', 800, 1600, 2, 0, .1),
    roarLow: () => { tune(70, 52, 1, 'sawtooth', .16); rush(1, .3, 'lowpass', 400, 160, .9, 0, .3); },
    roar: () => { tune(130, 58, 1.1, 'sawtooth', .28); tune(92, 44, 1.2, 'square', .14, .03); rush(1.1, .45, 'bandpass', 420, 240, 1.4, 0, .12); },
    snap: () => { rush(.05, .8, 'bandpass', 1800, 1200, 1); tune(240, 90, .1, 'square', .25); },
    chomp: () => { rush(.12, .95, 'bandpass', 1500, 600, .8); tune(110, 35, .5, 'sine', .8); rush(.4, .4, 'lowpass', 1200, 200, .8, .05); },
    chew: () => { rush(.16, .45, 'bandpass', 900, 400, 1.2); tune(90, 55, .2, 'sine', .4); },
    gulp: () => { tune(240, 70, .45, 'sine', .55); rush(.35, .25, 'lowpass', 600, 150, 1, .05, .1); },
    bubble: () => { for (let i = 0; i < 4; i++) tune(300 + i * 90, 700 + i * 120, .06, 'sine', .1, i * .09); },
    squeeze: () => { tune(70, 180, .5, 'sawtooth', .1); rush(.5, .22, 'bandpass', 300, 1200, 2.5, 0, .3); },
    spit: () => { rush(.6, .7, 'bandpass', 2400, 500, .9, 0, .03); tune(300, 90, .4, 'sawtooth', .2); },
    splat: () => { rush(.25, .5, 'lowpass', 2000, 300, .8); tune(200, 70, .2, 'sine', .35); },
    roll: () => { tune(70, 60, .25, 'sine', .3); rush(.2, .2, 'lowpass', 600, 200); },
    cut: () => { rush(.3, .35, 'bandpass', 1000, 5000, 1.5, 0, .05); tune(1500, 2600, .2, 'sine', .05); },
    hush: () => { const [a, b] = out(); b.gain.cancelScheduledValues(a.currentTime); b.gain.setTargetAtTime(0, a.currentTime, .015); },
    open: () => { const [a, b] = out(); b.gain.cancelScheduledValues(a.currentTime); b.gain.setValueAtTime(1, a.currentTime); }
  };
  // Tiếng thu sẵn (sprites/audio/amanzo, ElevenLabs) đi qua cùng bus để "hush"/"open" vẫn tắt mở đúng lúc;
  // file chưa tải xong hoặc thiếu thì phát tiếng tổng hợp như cũ.
  const play = name => {
    const file = AMZ_FILE[name] || name;
    if (AMZ_SAMPLES.includes(file) && SND.play(amzSnd(file), { bus: out()[1], gain: AMZ_GAIN[file] || 1 })) return;
    kit[name]?.();
  };
  return name => { try { play(name); } catch (_) { /* máy không có âm thanh */ } };
})();

// beat -> âm thanh và rung màn hình khi beat bắt đầu.
const AMZ_CUES = {
  dt1: { 1: ['sparkle'], 5: ['seed'], 8: ['whip'], 11: ['poc'], 12: ['sprout'], 14: ['sprout'], 16: ['bloom', 'shake'], 17: ['chime'] },
  dt2: { 2: ['sparkle'], 7: ['drop'], 10: ['sparkle'], 14: ['drop', 'grass'], 15: ['poc'], 16: ['boing'], 18: ['squash'], 19: ['squash'], 20: ['boing', 'shake'], 23: ['sparkle'], 28: ['thud', 'shake'] },
  lk: {
    1: ['seed'], 3: ['grass'], 5: ['poc'], 6: ['creak', 'rumble'], 9: ['creak'], 11: ['rustle'], 13: ['chime'], 16: ['rustle'], 19: ['chime'], 21: ['swing'],
    23: ['whipHit', 'shake'], 26: ['swing'], 28: ['whipHit', 'shake'], 29: ['thump'], 30: ['thump'], 35: ['chime'], 40: ['rustle'], 47: ['rustle', 'wind'],
    50: ['wind'], 53: ['chime', 'frost'], 57: ['frost'], 61: ['frost'], 64: ['crack'], 65: ['crack'], 66: ['crack'], 69: ['shatter', 'shake'], 72: ['thud', 'shake'],
    74: ['sparkle'], 80: ['poc']
  },
  kl: {
    1: ['sparkle'], 3: ['chain'], 5: ['cut'], 7: ['pour'], 9: ['pour'], 10: ['seed'], 13: ['grass'], 18: ['poc'], 20: ['cut'], 23: ['poc'],
    25: ['rumble'], 27: ['rumble'], 29: ['rumble', 'shake'], 31: ['roarLow'], 33: ['rumble'], 36: ['roar', 'shake'], 40: ['bloom'], 46: ['roar'],
    49: ['snap'], 53: ['snap'], 56: ['snap'], 59: ['snap'], 62: ['roar'], 66: ['chomp', 'cut', 'shake'], 68: ['chew', 'shake'], 70: ['chew', 'shake'],
    72: ['chew', 'shake'], 74: ['gulp'], 77: ['squeeze', 'bubble'], 79: ['squeeze'], 81: ['squeeze', 'bubble'], 83: ['squeeze'], 85: ['hush'],
    86: ['open', 'spit', 'shake'], 88: ['splat'], 90: ['thud', 'shake'], 92: ['roll'], 95: ['roll'], 98: ['drop'], 101: ['sparkle']
  }
};

// Thân đối thủ đang hiện trên sân: tâm ngang, mặt đất, chiều cao, bề ngang.
function amzTarget(field, enemy) {
  const img = enemy.querySelector('img') || enemy;
  const f = field.getBoundingClientRect(), r = img.getBoundingClientRect();
  let x = r.left - f.left + r.width / 2;
  if (typeof zhCenter === 'function') {
    try { x = zhCenter(field, enemy).x; } catch (_) { /* giữ tâm khung ảnh */ }
  }
  return { x, ground: r.bottom - f.top, h: r.height, w: r.width, img };
}

// Một nhóm thẻ dùng lại cho một lớp (ảnh, đặt bằng transform).
function amzPool(host, tag = 'img') {
  const nodes = [];
  let used = 0;
  return {
    begin() { used = 0; },
    take() {
      let el = nodes[used];
      if (!el) {
        el = document.createElement(tag);
        if (tag === 'img') { el.alt = ''; el.draggable = false; }
        el.style.cssText = 'position:absolute;left:0;top:0;pointer-events:none;max-width:none;transform-origin:0 0;filter:none';
        host.appendChild(nodes[used] = el);
      }
      used++;
      el.style.visibility = '';
      return el;
    },
    end() { for (let i = used; i < nodes.length; i++) nodes[i].style.visibility = 'hidden'; }
  };
}

function amzLayer(parent, z, first, mirror, W) {
  const div = document.createElement('div');
  div.className = 'amz-layer';
  div.style.cssText = 'position:absolute;left:0;top:0;width:' + W + 'px;height:100%;pointer-events:none;' + (z != null ? 'z-index:' + z + ';' : '') +
    (mirror ? 'transform:scaleX(-1);transform-origin:' + W / 2 + 'px 0;' : '');
  if (first) parent.prepend(div); else parent.append(div);
  return div;
}

// Lá rừng tối mọc từ hai mép màn hình (vẽ bằng SVG): cành lá chĩa vào trong, mép trong mờ dần.
function amzEdgeLeaves() {
  const leaf = (x, y, r, s, c) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})"><path fill="${c}" d="M0 0 C 18 -15 58 -17 92 0 C 58 17 18 15 0 0 Z"/><path stroke="#24442a" stroke-width="1.4" fill="none" d="M3 0 Q 46 -2 88 0"/></g>`;
  let p = '';
  for (let i = 0; i < 22; i++) {
    const y = 20 + i * 44 + ((i * 37) % 23), x = -18 + ((i * 29) % 26);
    p += `<path stroke="#0b1c0e" stroke-width="3" fill="none" d="M-10 ${y + 18} Q ${x * .5} ${y + 8} ${x} ${y}"/>`;
    p += leaf(x, y, -38 + ((i * 53) % 70), .55 + ((i * 7) % 5) * .11, i % 3 ? '#0c2010' : '#132c17');
  }
  return '<svg viewBox="0 0 120 1000" preserveAspectRatio="xMinYMid slice" style="position:absolute;inset:0;width:100%;height:100%">' + p + '</svg>';
}

const amzNormals = [false, false];

async function amPlay(a, t, result, kind) {
  amzLoadSounds();
  const generation = gen;
  const live = () => generation === gen;
  const move = kind === 'hit' ? (amzNormals[a] ? 'dt2' : 'dt1') : kind === 'combo' ? 'lk' : 'kl';
  if (kind === 'hit') amzNormals[a] = !amzNormals[a];
  if (kind === 'fin') SL = 1;               // nhịp kết liễu đã dựng sẵn, không quay chậm thêm
  const rows = AMZ.time[move].map(r => [r[0], (AMZ_HOLD[move] || {})[r[0]] ?? r[1], r[2], r[3], r[4], r[5]]);
  const rate = AMZ_SPEED[move];
  const TICK = 1000 / 15;
  const starts = [], beats = {};
  let ms = 0;
  rows.forEach((r, i) => { starts[i] = ms; beats[r[0]] = ms; ms += r[1] * TICK; });
  const artEnd = ms, lastTick = rows.at(-1)[0];
  beats[lastTick + 1] = artEnd;
  const total = artEnd + AMZ_TAIL[move] * rate;
  const GROW = AMZ_GROW[move], PIVOT = AMZ_PIVOT[move];
  const G = ([x, y]) => [PIVOT[0] + (x - PIVOT[0]) * GROW, PIVOT[1] + (y - PIVOT[1]) * GROW];   // điểm trên cây đã phóng to
  const spanRows = new Set(rows.filter(r => r[4].some(n => AMZ_IMG[n].m === 's')).map(r => r[0]));
  let spanTick = false;

  const attacker = $('#c' + a), enemy = $('#c' + t);
  const holder = attacker.querySelector('.in'), original = holder.firstElementChild;
  const field = $('#fx'), cam = $('#cam');
  const direction = a === 0 ? 1 : -1;
  const enemyImg = enemy.querySelector('.in img');
  const before = {
    translate: enemy.style.translate, rotate: enemy.style.rotate, scale: enemy.style.scale, origin: enemy.style.transformOrigin,
    opacity: enemy.style.opacity, mask: enemyImg ? enemyImg.style.maskImage : '', camScale: cam.style.scale, camTranslate: cam.style.translate
  };
  const nodes = [];
  let moved = false, hidden = false, damaged = false, ice = null;

  const damage = () => {
    if (damaged || !live()) return;
    damaged = true;
    setHp(t, result.hp[t], room.cfg.hp);
    const point = pos(enemy);
    pop('-' + result.dmg, point.x + 18, point.y - 12, kind === 'hit' ? 35 : 48, '#ffe36b');
  };

  try {
    /* Tải và giải mã trước: chờ đủ ảnh của ~1,5 giây đầu, phần còn lại giải mã nối tiếp trong lúc diễn. */
    const ready = new Set();
    const need = rows.map(r => [r[2], r[3], ...r[4]].filter(Boolean).map(n => AMZ_IMG[n].src).concat(r[5] ? [AMZ_CUT[r[5]].src] : []));
    const order = [...new Set(need.flat().concat(amzMoveImages(move)))];
    let failed = false;
    const decodeAll = (async () => {
      let i = 0;
      const worker = async () => {
        while (i < order.length && live()) {
          const src = order[i++], item = anhKho(src);
          await item.p;
          if (!item.im.naturalWidth) failed = true;
          ready.add(src);
        }
      };
      await Promise.all([worker(), worker(), worker(), worker()]);
    })();
    const head = new Set(need.slice(0, Math.min(rows.length, 24)).flat());
    await Promise.race([Promise.all([original.decode().catch(() => {}), ...[...head].map(s => anhKho(s).p)]), decodeAll]);
    if (!live() || holder.firstElementChild !== original) return;
    if (failed) throw new Error('Amanzo sprite could not be decoded.');
    const rowReady = i => need[i].every(s => ready.has(s));

    /* ===== Hình học ===== */
    const bounds = field.getBoundingClientRect(), box = original.getBoundingClientRect();
    const W = bounds.width, F = bounds.height;
    const s = box.height / AMZ_IDLE.h;                         // px game trên mỗi px cảnh
    const home = {
      x: direction > 0 ? box.left - bounds.left + AMZ_IDLE.ax * s : W - (box.right - bounds.left - AMZ_IDLE.ax * s),
      y: box.top - bounds.top + AMZ_IDLE.ay * s
    };
    const X = xs => home.x + (xs - AMZ.anchor[0]) * s, Y = ys => home.y + (ys - AMZ.anchor[1]) * s;
    const target = amzTarget(field, enemy);
    const ex = direction > 0 ? target.x : W - target.x;     // tâm địch tính như Amanzo đứng bên trái
    const eH = target.h / s, eW = target.w / s;              // kích thước địch theo px cảnh
    const shiftG = ex - X(AMZ.impact);                       // dời phần ảnh gần địch cho khớp chỗ đứng thật
    const room_ = Math.max(0, W - ex - target.w * .45) / s;  // chỗ trống sau lưng địch (px cảnh)
    const reach = Math.min(1, room_ / AMZ_REACH[move]);
    const phone = W < 520;
    const shrink = Math.min(1, 300 / eH);                    // địch quá to thì co lại khi vào miệng / bầu

    /* ===== Lớp vẽ ===== */
    const mirror = direction < 0;
    const back = amzLayer(cam, null, true, mirror, W);       // sau cả hai nhân vật
    const mid = amzLayer(field, 6, false, mirror, W);        // trước địch, sau pháp sư
    const act = amzLayer(field, 7, false, mirror, W);
    const front = amzLayer(field, 8, false, mirror, W);
    const over = amzLayer(field, 9, false, false, W);           // lớp màu mùa / hoàng hôn / lá rừng, phủ đều mọi thứ
    const cutHost = amzLayer(field, 10, false, false, W);
    nodes.push(back, mid, act, front, over, cutHost);
    const shade = document.createElement('div');
    shade.style.cssText = 'position:absolute;inset:-40px;background:#06120a;opacity:0';
    const plantHost = document.createElement('div'), backFx = document.createElement('div'), backPart = document.createElement('div');
    [plantHost, backFx, backPart].forEach(d => { d.style.cssText = 'position:absolute;inset:0'; });
    back.append(shade, plantHost, backFx, backPart);
    const pools = {
      plant: amzPool(plantHost), back: amzPool(backFx), front: amzPool(front), nest: amzPool(mid), act: amzPool(act)
    };
    const svgNS = 'http://www.w3.org/2000/svg';
    const svg = (host, z) => {
      const el = document.createElementNS(svgNS, 'svg');
      el.setAttribute('width', W); el.setAttribute('height', F);
      el.style.cssText = 'position:absolute;left:0;top:0;overflow:visible;pointer-events:none' + (z ? ';z-index:' + z : '');
      host.append(el);
      return el;
    };

    // Phần lật được của địch: dời / xoay / co quanh tâm thân, chân giữ trên mặt đất.
    const imgH = enemyImg ? enemyImg.offsetHeight : target.h;
    const chH = enemy.offsetHeight;
    enemy.style.transformOrigin = '50% ' + (chH - imgH / 2).toFixed(1) + 'px';
    let jolt = 0, pose = { x: 0, y: 0, r: 0, sx: 1, sy: 1, o: 1, sink: 0 };
    const applyEnemy = p => {
      const x = (p.x > 0 ? p.x * reach : p.x) * s + jolt;
      const y = p.y * s + imgH / 2 * (1 - p.sy);
      enemy.style.translate = (direction * x).toFixed(1) + 'px ' + y.toFixed(1) + 'px';
      enemy.style.rotate = (direction * p.r).toFixed(2) + 'deg';
      enemy.style.scale = p.sx.toFixed(3) + ' ' + p.sy.toFixed(3);
      enemy.style.opacity = p.o >= 1 ? before.opacity : p.o.toFixed(3);
      if (enemyImg) {
        const k = p.sink * 100;
        enemyImg.style.maskImage = enemyImg.style.webkitMaskImage = p.sink > 0 ? `linear-gradient(to top,transparent ${k.toFixed(1)}%,#000 ${Math.min(100, k + 14).toFixed(1)}%)` : before.mask;
      }
      moved = true;
    };
    // Điểm trên thân địch (px game, tính như đứng bên trái) theo dáng hiện tại.
    const enemyPoint = (u, v) => {
      const x = (pose.x > 0 ? pose.x * reach : pose.x) * s + jolt;
      return [ex + x + (u - .5) * target.w * pose.sx, target.ground + pose.y * s - v * target.h * pose.sy];
    };

    /* ===== Đặt một mảnh ảnh ===== */
    const place = (pool, name, b, extra) => {
      const d = AMZ_IMG[name], el = pool.take();
      if (el.getAttribute('src') !== d.src) el.src = d.src;
      let ox = 0, oy = 0, A = 1, B = 0;
      const [lo, hi] = d.ab || AMZ_SPAN[move];
      const chest = () => { const [cx, cy] = enemyPoint(.5, .56); return [cx - X(AMZ.impact), cy - Y(540)]; };
      if (d.m === 'g') ox = shiftG;
      else if (d.m === 'c') [ox, oy] = chest();
      else if (d.m === 't') ox = shiftG * amzClamp((d.x + d.w / 2 - lo) / (hi - lo));
      else if (d.m === 's') {
        const [cx, cy] = move === 'dt1' ? chest() : [shiftG, 0];
        A = 1 + cx / (d.w * s); B = cy / (d.w * s);
      }
      // phóng to: cây và hiệu ứng dính cây quanh gốc, hiệu ứng tự do quanh tâm ảnh, hoa trên ngực quanh điểm bám
      let k = 1, pv = null;
      if (d.k === 'p' || (d.m === 'g' && move !== 'dt1')) { k = GROW; pv = PIVOT; }
      else if (d.m === 'c') { k = AMZ_FX_BIG; pv = [AMZ.impact, 540]; }
      else if (d.m === 'm' && d.k === 'f' && !spanTick) { k = AMZ_FX_BIG; pv = [d.x + d.w / 2, d.y + d.h / 2]; }
      const x0 = pv ? pv[0] + (d.x - pv[0]) * k : d.x, y0 = pv ? pv[1] + (d.y - pv[1]) * k : d.y;
      const w = d.w * k * s, h = d.h * k * s;
      el.style.width = w.toFixed(1) + 'px';
      el.style.height = h.toFixed(1) + 'px';
      el.style.transform = 'translate(' + (X(x0) + ox).toFixed(1) + 'px,' + (Y(y0) + oy).toFixed(1) + 'px)' + (A !== 1 || B ? ' matrix(' + A.toFixed(4) + ',' + B.toFixed(4) + ',0,1,0,0)' : '') + (extra || '');
      el._box = [x0, y0, d.w * k, d.h * k];
      return el;
    };

    /* ===== Hạt rời (cánh hoa, lá thu, tuyết, đá, bụi, giọt mật) ===== */
    const parts = [];
    const partHosts = { back: backPart, mid, front };
    const spawn = (kind, n, fn) => {
      for (let i = 0; i < (phone ? Math.ceil(n * .45) : n); i++) {
        const p = fn(i);
        const el = document.createElement(kind === 'rock' || kind === 'dust' || kind === 'honey' ? 'div' : 'img');
        el.style.cssText = 'position:absolute;left:0;top:0;pointer-events:none;max-width:none;filter:none;will-change:transform';
        if (el.tagName === 'IMG') { el.alt = ''; el.draggable = false; el.src = AMZ_PART[kind][p.f % 12]; }
        else if (kind === 'rock') el.style.cssText += `;width:${p.size}px;height:${p.size * .8}px;background:linear-gradient(135deg,#7a6248,#3b2c1e);clip-path:polygon(20% 0,90% 15%,100% 70%,60% 100%,0 80%)`;
        else if (kind === 'dust') el.style.cssText += `;width:${p.size}px;height:${p.size}px;border-radius:50%;background:radial-gradient(#b59a74aa,#8a735200 70%)`;
        else el.style.cssText += `;width:${p.size}px;height:${p.size * 1.35}px;border-radius:50% 50% 50% 50%/60% 60% 40% 40%;background:radial-gradient(circle at 40% 35%,#fff6c0,#f5b72e 55%,#b86d0a)`;
        if (p.blur) el.style.filter = 'blur(' + p.blur + 'px)';
        partHosts[p.z].append(el);
        parts.push({ kind, el, age: 0, ...p });
      }
    };
    const stepParts = (dt, b) => {
      for (let i = parts.length - 1; i >= 0; i--) {
        const p = parts[i];
        p.age += dt;
        if (p.age < 0) { p.el.style.visibility = 'hidden'; continue; }
        p.el.style.visibility = '';
        p.vy += (p.g || 0) * dt;
        p.x += (p.vx + Math.sin(p.age * (p.sw || 0) + p.ph) * (p.swA || 0)) * dt;
        p.y += p.vy * dt;
        p.rot += (p.vr || 0) * dt;
        if (p.floor && p.y > p.floor) { p.y = p.floor; p.vy *= -.25; p.vx *= .6; p.vr *= .5; }
        const life = p.life ? amzClamp(Math.min(p.age / .15, (p.life - p.age) / .35)) : 1;
        if (p.kind !== 'rock' && p.kind !== 'dust' && p.kind !== 'honey') {
          const f = (p.f + Math.floor(p.age * 12)) % 12;
          const src = AMZ_PART[p.kind][f];
          if (p.el.getAttribute('src') !== src) p.el.src = src;
        }
        const size = p.kind === 'dust' ? p.size * (1 + p.age * 1.6) : null;
        const sz = (p.scale || 1) * s * (p.kind === 'rock' || p.kind === 'dust' || p.kind === 'honey' ? 1 : 96);
        if (p.el.tagName === 'IMG') { p.el.style.width = sz.toFixed(1) + 'px'; p.el.style.height = sz.toFixed(1) + 'px'; }
        p.el.style.transform = 'translate(' + (X(p.x) + (p.g0 ? shiftG : 0) - (p.el.tagName === 'IMG' ? sz / 2 : 0)).toFixed(1) + 'px,' + (Y(p.y) - (p.el.tagName === 'IMG' ? sz / 2 : 0)).toFixed(1) + 'px) rotate(' + p.rot.toFixed(1) + 'deg)' + (size ? ' scale(' + (size / p.size * s).toFixed(3) + ')' : p.el.tagName === 'IMG' ? '' : ' scale(' + s.toFixed(3) + ')');
        p.el.style.opacity = ((p.op ?? 1) * life * (p.kind === 'dust' ? amzClamp(1 - p.age / p.life) : 1)).toFixed(3);
        if ((p.life && p.age > p.life) || p.y > 900) { p.el.remove(); parts.splice(i, 1); }
      }
    };
    const rnd = (() => { let seed = 7; return () => (seed = (seed * 16807) % 2147483647) / 2147483647; })();

    /* ===== Thứ riêng từng chiêu ===== */
    // Lớp màu mùa (Một Đời Cây): lớp cũ phủ kín, lớp mới lan từ gốc cây ra trong 0,3 giây.
    let tintOld, tintNew, cracks, crackPaths = [], frontBand, silWrap, silImg, glass, bulge, edges, dusk, seasonAt = -1, seasonColor = null;
    if (move === 'lk') {
      tintOld = document.createElement('div'); tintNew = document.createElement('div');
      [tintOld, tintNew].forEach(d => { d.style.cssText = 'position:absolute;inset:-20px;opacity:0;pointer-events:none'; over.append(d); });
      cracks = svg(backPart);
      // Vết nứt: từ gốc lên ngọn, rẽ nhánh (tọa độ cảnh, dời theo chỗ đứng của địch khi vẽ).
      const grow = (x, y, ang, len, depth) => {
        const pts = [[x, y]];
        for (let i = 0; i < 9; i++) {
          ang += (rnd() - .5) * 1.1;
          x += Math.cos(ang) * len / 9; y += Math.sin(ang) * len / 9;
          ang = amzLerp(ang, -1.57, .35);                               // vẫn hướng lên ngọn
          pts.push([x, y]);
          if (depth < 2 && (i === 2 + depth || i === 5 + depth)) grow(x, y, ang + (rnd() < .5 ? -.8 : .8), len * .55, depth + 1);
        }
        crackPaths.push({ pts, depth, len: pts.reduce((sum, p, i) => i ? sum + Math.hypot(p[0] - pts[i - 1][0], p[1] - pts[i - 1][1]) : 0, 0) });
      };
      grow(1062, 760, -1.62, 330, 0); grow(1090, 755, -1.45, 300, 0); grow(1040, 740, -1.9, 260, 1);
      crackPaths.forEach(c => {
        const el = document.createElementNS(svgNS, 'polyline');
        el.setAttribute('fill', 'none');
        el.setAttribute('stroke', c.depth ? '#e8fbff' : '#ffffff');
        el.setAttribute('stroke-linecap', 'round');
        el.setAttribute('stroke-linejoin', 'round');
        el.style.filter = 'drop-shadow(0 0 1.5px #06294d) drop-shadow(0 0 5px #7fe6ff)';
        cracks.append(el);
        c.el = el;
      });
      // Lá và cành phía trước địch: chép lại khung cây, chỉ giữ dải ngang quanh chân địch.
      frontBand = amzPool(mid);
      // Băng phủ dần từ chân địch lên: bản sao ảnh địch nhuộm băng, nằm trong cùng khung với địch.
      if (enemyImg) {
        ice = enemyImg.cloneNode();
        ice.removeAttribute('class');
        ice.style.cssText = `position:absolute;left:${enemyImg.offsetLeft}px;top:${enemyImg.offsetTop}px;width:${enemyImg.offsetWidth}px;height:${enemyImg.offsetHeight}px;max-width:none;pointer-events:none;opacity:0;filter:grayscale(1) sepia(1) hue-rotate(155deg) saturate(2.4) brightness(1.45) drop-shadow(0 0 4px #bff4ff)`;
        enemy.querySelector('.in').append(ice);
      }
    }
    if (move === 'kl') {
      // Bóng địch trong bầu: chính ảnh của đối thủ, nhuộm xanh tối, co người, cắt theo hình bầu.
      silWrap = document.createElement('div');
      silWrap.style.cssText = 'position:absolute;inset:0;pointer-events:none;opacity:0';
      silImg = document.createElement('img');
      silImg.alt = ''; silImg.src = enemyImg ? enemyImg.src : '';
      silImg.style.cssText = 'position:absolute;left:0;top:0;max-width:none;transform-origin:50% 50%;filter:brightness(0) invert(.16) sepia(1) hue-rotate(60deg) saturate(5) brightness(.75)';
      glass = document.createElement('div');
      glass.style.cssText = 'position:absolute;border-radius:50%;background:radial-gradient(ellipse at 38% 30%,#ffffff55,#b8ff9a22 35%,#5fd04a33 70%,#1f6a1a55);mix-blend-mode:screen';
      silWrap.append(silImg, glass);
      mid.append(silWrap);
      bulge = svg(mid);
      bulge.innerHTML = '<defs><radialGradient id="amzBulge" cx="40%" cy="35%" r="65%"><stop offset="0" stop-color="#bcd471"/><stop offset=".55" stop-color="#7f9d3a"/><stop offset="1" stop-color="#425c1a"/></radialGradient></defs><ellipse rx="1" ry="1" fill="url(#amzBulge)" stroke="#3d5518" stroke-width="2" opacity="0"/>';
      edges = document.createElement('div');
      edges.style.cssText = 'position:absolute;inset:0;pointer-events:none;overflow:hidden';
      // bắt đầu dưới thanh máu để không che
      const fade = '-webkit-mask-image:linear-gradient(90deg,#000 55%,transparent);mask-image:linear-gradient(90deg,#000 55%,transparent);overflow:hidden';
      edges.innerHTML = '<div style="position:absolute;left:0;top:15%;height:85%;width:11%;' + fade + '">' + amzEdgeLeaves() + '</div><div style="position:absolute;right:0;top:15%;height:85%;width:11%;transform:scaleX(-1);' + fade + '">' + amzEdgeLeaves() + '</div>';
      [...edges.children].forEach(c => { c.style.translate = '-100% 0'; });
      edges.children[1].style.translate = '100% 0';
      dusk = document.createElement('div');
      dusk.style.cssText = 'position:absolute;inset:-20px;background:linear-gradient(180deg,#2a1240 0%,#7a3048 45%,#d0663a 100%);opacity:0;pointer-events:none';
      over.append(dusk, edges);
    }
    // Tranh cận cảnh (kết liễu): khung dọc trượt vào một bên, nghiêng mép.
    const cutEl = document.createElement('div');
    cutEl.style.cssText = 'position:absolute;top:0;height:100%;width:31%;opacity:0;pointer-events:none;background-size:cover;background-position:center;box-shadow:0 0 0 3px #f6e7a8,0 0 30px #000c';
    cutHost.append(cutEl);

    /* ===== Diễn ===== */
    $('#cam').prepend(back);
    shout(a, AMZ_NAMES[move], 1);
    AMZ_SOUND('open');
    hid(attacker, 1);
    hidden = true;
    let elapsed = 0, last = performance.now(), beatDone = 0, partClock = 0, voiced = false;
    const stops = Object.entries(AMZ_STOP[move]).map(([beat, hold]) => ({ beat: +beat, at: beats[beat], hold, left: hold, quiet: !!(AMZ_QUIET[move] || {})[beat] }));

    const beatAt = time => {
      if (time >= artEnd) return lastTick + 1 + (time - artEnd) / TICK;
      let i = rows.length - 1;
      while (i > 0 && starts[i] > time) i--;
      return rows[i][0] + (time - starts[i]) / (rows[i][1] * TICK);
    };
    const rowAt = time => {
      let i = rows.length - 1;
      while (i > 0 && starts[i] > time) i--;
      return i;
    };

    /* Dáng của địch theo beat (px cảnh so với chỗ đứng; y âm = nhấc lên). */
    const enemyPose = b => {
      const p = { x: 0, y: 0, r: 0, sx: 1, sy: 1, o: 1, sink: 0 };
      const tick = Math.floor(b);
      if (move === 'dt1') {
        p.r += 5 * amzBump(b, 11, 1.4);
        if (b >= 12 && b < 16) p.r += 1.6 * Math.sin((b - 12) * 4.2);
        if (b >= 16) {
          p.x = AMZ_REACH.dt1 * amzOut(amzClamp((b - 16) / 2.4));
          p.r += 15 * amzBump(b, 16, 3);
          p.y -= 16 * amzBump(b, 16, 1.6);
          p.sy -= .07 * amzBump(b, 16, .8);
        }
      } else if (move === 'dt2') {
        if (tick >= 15 && tick < 20) p.y = Math.min(0, G([0, AMZ_CAP[tick] + 12])[1] - 766);   // đứng lún nhẹ vào mũ nấm, đổi đúng theo khung
        if (tick === 19) { p.sy = .86; p.sx = 1.06; }               // lún theo mũ nấm bị nén
        if (b >= 20) {
          const L = 27, u = amzClamp((b - 20) / (L - 20));
          p.x = AMZ_REACH.dt2 * amzOut(u);
          p.y = (G([0, AMZ_CAP[20] + 12])[1] - 766) * (1 - u) - 880 * u * (1 - u);
          p.r = 26 * Math.sin(Math.PI * u) + 8 * amzBump(b, L, 1.5);
          if (b >= L) { p.sy = 1 - .17 * amzBump(b, L, 1.3); p.sx = 1 + .08 * amzBump(b, L, 1.3); }
        }
      } else if (move === 'lk') {
        const nestPx = Math.min(170, AMZ_NEST * eH), nest = nestPx * amzSmooth(amzClamp((tick - 8) / 6));
        const feet = t0 => { const ty = G([0, amzTreeTop(t0)[0]])[1]; return Math.min(766, ty + nestPx * amzSmooth(amzClamp((t0 - 8) / 6))); };
        if (tick >= 5 && b < 69) {
          const [tx, ty] = G([amzTreeTop(tick)[1], amzTreeTop(tick)[0]]);
          p.y = Math.min(766, ty + nest) - 766;
          p.x = tx - 1080;
          p.r = 2.5 * Math.sin(b * .45) * amzClamp((b - 10) / 4) * (b < 53 ? 1 : 0);
          p.r += 13 * amzBump(b, 23, 2.2) - 13 * amzBump(b, 28, 2.2);
          p.y -= 32 * amzBump(b, 23, 1.6) + 32 * amzBump(b, 28, 1.6);
          if (b >= 53 && b < 64) p.x += Math.sin(b * 37) * 1.6 * (b - 53) / 11;   // run lên vì lạnh
        }
        if (b >= 69) {
          const y0 = feet(69) - 766, u = amzClamp((b - 69) / 2.6);
          p.y = y0 * (1 - u * u);
          p.x = G([amzTreeTop(69)[1], 0])[0] - 1080;
          p.r = -8 * u * (1 - u) * 4;
          if (b >= 71.6) { const k = amzBump(b, 71.6, 1.4); p.sy = 1 - .2 * k - .08 * amzFade(b, 73, 6); p.sx = 1 + .08 * k; }
        }
      } else {
        // ---- Vườn Đói ----
        const half = eH / 2;
        const feetOf = (cx, cy) => [cx - 1080, cy + half - 766];
        if (b >= 25 && b < 48.4) {
          // đất rung, địch lảo đảo lùi lại
          const k = amzClamp((b - 25) / 11);
          p.x = 22 * k;
          p.r = -6 * k + Math.sin(b * 23) * 1.8 * k;
        }
        const pts = [[48.4, 1080 + 22, 766 - half], ...AMZ_BITES.map(([bt, x, y]) => [bt, ...G([x, y])]), [65.6, ...G(AMZ_MOUTH)]];
        if (b >= 48.4 && b < 65.6) {
          let i = 0;
          while (i < pts.length - 2 && b >= pts[i + 1][0]) i++;
          const [b0, x0, y0] = pts[i], [b1, x1, y1] = pts[i + 1], u = amzClamp((b - b0) / (b1 - b0));
          const arc = i === 0 ? 40 : i === pts.length - 2 ? 200 : 150;
          const [fx, fy] = feetOf(amzLerp(x0, x1, u), amzLerp(y0, y1, u) - arc * 4 * u * (1 - u));
          p.x = fx; p.y = fy;
          p.r = i === pts.length - 2 ? -320 * amzSmooth(u) : 18 * Math.sin(u * Math.PI) * (i % 2 ? -1 : 1);
          if (i === pts.length - 2) { const q = amzLerp(1, shrink * .8, amzClamp((u - .5) * 2)); p.sx = p.sy = q; }
          p.sink = i === pts.length - 2 ? amzClamp((b - 64.4) / 1.4) : 0;
        }
        if (b >= 65.6 && b < 86) { const [fx, fy] = feetOf(...G(AMZ_MOUTH)); p.x = fx; p.y = fy; p.o = 0; p.sink = 1; p.sx = p.sy = shrink * .8; }
        if (b >= 86) {
          // phun ra theo vệt mật, rơi xuống, nảy, lăn về rồi gục
          const land = 90;
          if (b < land) {
            const u = amzClamp((b - 86) / (land - 86));
            const [x, y] = amzPath([[G(AMZ_MOUTH)[0] + 10, G(AMZ_MOUTH)[1] + 20], [1220, 190], [1320, 330], [1350, 560], [1340, 766 - half]], u);
            [p.x, p.y] = feetOf(x, y);
            p.r = 420 * u;
            const q = amzLerp(shrink * .8, 1, amzClamp(u * 2.5));
            p.sx = p.sy = q;
          } else {
            const rollEnd = 96, slumpEnd = 101;
            const u = amzClamp((b - land) / (rollEnd - land));
            p.x = amzLerp(1340, 1210, amzOut(u)) - 1080;
            p.y = -40 * amzBump(b, land, 1.6);
            p.r = 420 * (1 - amzOut(u));                              // lăn ngược về phía pháp sư
            p.sy = 1 - .2 * amzBump(b, land, 1) - .22 * amzSmooth(amzClamp((b - rollEnd) / (slumpEnd - rollEnd)));
            p.sx = 1 + .1 * amzBump(b, land, 1) + .06 * amzSmooth(amzClamp((b - rollEnd) / (slumpEnd - rollEnd)));
            p.r += 14 * amzSmooth(amzClamp((b - rollEnd) / (slumpEnd - rollEnd)));
          }
        }
      }
      // Đầu địch không vượt quá mép trên của cảnh (địch cao thì lọt sâu hơn vào tán / bay thấp hơn).
      if (p.o > 0) p.y = Math.max(p.y, eH * p.sy * (p.sx < 1 ? p.sx : 1) - 30 - 766);
      return p;
    };

    const actor = pools.act;
    const draw = time => {
      const i = rowAt(time), [tick, , mage, plant, fx, cut] = rows[i];
      spanTick = spanRows.has(tick);
      const b = beatAt(time);
      pose = enemyPose(b);
      applyEnemy(pose);

      Object.values(pools).forEach(pool => pool.begin());
      if (frontBand) frontBand.begin();
      // Pháp sư
      if (mage) {
        const el = place(actor, mage, b);
        el.style.filter = 'drop-shadow(0 2px 2px rgba(16,26,40,.42))';
      }
      // Cây
      if (plant) {
        const el = place(pools.plant, plant, b);
        el.style.filter = 'none';                                 // ảnh cây lớn: bỏ bóng đổ cho nhẹ máy
        // bầu phồng căng trước khi nhả: cả cây phình nhẹ quanh bầu
        const swell = move === 'kl' ? .035 * amzSmooth(amzClamp((b - 84) / 1)) * (b < 86 ? 1 : 0) : 0;
        if (swell) {
          const [bx0, by0] = el._box, [bx, by] = G([AMZ_BULB.x, AMZ_BULB.y]), ox = (bx - bx0) * s, oy = (by - by0) * s;
          el.style.transform += ' translate(' + ox + 'px,' + oy + 'px) scale(' + (1 + swell) + ',' + (1 + swell * 1.4) + ') translate(' + -ox + 'px,' + -oy + 'px)';
        }
        // Lá và cành phía trước địch (địch nằm lọt trong tán)
        if (move === 'lk' && tick >= 9 && b < 69) {
          const band = place(frontBand, plant, b), [bx0, by0, bw] = band._box;
          const feetY = 766 + pose.y, cx = 1080 + pose.x;
          const top_ = (feetY - .24 * eH - by0) * s, left = (cx - eW * .62 - bx0) * s, right = (cx + eW * .62 - bx0) * s;
          const clip = `inset(${Math.max(0, top_).toFixed(0)}px ${Math.max(0, bw * s - right).toFixed(0)}px 0 ${Math.max(0, left).toFixed(0)}px round ${(14 * s).toFixed(0)}px)`;
          const t0 = Math.max(0, top_);
          const mask = `linear-gradient(180deg,transparent ${t0.toFixed(0)}px,#000 ${(t0 + 34 * s).toFixed(0)}px,#000 ${(t0 + 190 * s).toFixed(0)}px,transparent ${(t0 + 250 * s).toFixed(0)}px)`;
          if (band._clip !== clip) { band._clip = clip; band.style.clipPath = clip; }
          if (band._mask !== mask) { band._mask = mask; band.style.maskImage = band.style.webkitMaskImage = mask; }
        }
      }
      for (const name of fx) place(AMZ_IMG[name].z === 'back' ? pools.back : pools.front, name, b);
      Object.values(pools).forEach(pool => pool.end());
      if (frontBand) frontBand.end();

      // Tranh cận cảnh
      if (cut) {
        const r = rows[i], p = (time - starts[i]) / (r[1] * TICK);
        const side = (cut === 'C') === (direction > 0) ? 'right' : 'left';
        cutEl.style.left = side === 'left' ? '3%' : 'auto';
        cutEl.style.right = side === 'right' ? '3%' : 'auto';
        cutEl.style.backgroundImage = 'url("' + AMZ_CUT[cut].src + '")';
        cutEl.style.clipPath = side === 'right' ? 'polygon(14% 0,100% 0,86% 100%,0 100%)' : 'polygon(0 0,86% 0,100% 100%,14% 100%)';
        const inK = amzOut(amzClamp(p / .14)), outK = amzClamp((p - .86) / .14);
        cutEl.style.opacity = (Math.min(inK, 1 - outK)).toFixed(3);
        cutEl.style.translate = ((side === 'right' ? 1 : -1) * (1 - inK + outK) * 40) + '% 0';
      } else cutEl.style.opacity = 0;

      // ----- riêng từng chiêu -----
      let dark = 0;
      if (move === 'lk') {
        dark = Math.min(amzClamp((b - 4) / 4), amzClamp((75 - b) / 4)) * .18;
        // Lớp màu mùa
        const seasons = [[1, '#8cff5a'], [19, '#ffc93a'], [35, '#ff5a14'], [53, '#64c8ff']];
        let k = 0;
        while (k < seasons.length - 1 && b >= seasons[k + 1][0]) k++;
        if (seasonAt !== k) {
          tintOld.style.background = seasonColor || 'transparent';
          seasonColor = seasons[k][1];
          tintNew.style.background = seasonColor;
          seasonAt = k;
        }
        const since = (time - beats[seasons[k][0]]) / rate;
        const R = amzClamp(since / 300) * Math.hypot(W, F) * 1.1, rx = direction > 0 ? X(1075) + shiftG : W - X(1075) - shiftG, ry = Y(760) + 20;
        // chỉ vẽ lại mặt nạ trong 0,3 giây màu đang lan, sau đó phủ kín cho nhẹ máy
        const spread = since < 300 ? `radial-gradient(circle at ${rx.toFixed(0)}px ${ry.toFixed(0)}px,#000 ${R.toFixed(0)}px,transparent ${(R + 90).toFixed(0)}px)` : 'none';
        if (tintNew.style.maskImage !== spread) tintNew.style.maskImage = tintNew.style.webkitMaskImage = spread;
        if (since >= 300 && tintOld.style.background !== tintNew.style.background) tintOld.style.background = tintNew.style.background;
        const tintK = Math.min(amzClamp((b - 1) / 3), amzClamp((76 - b) / 3)) * .13;
        tintNew.style.opacity = tintOld.style.opacity = tintK.toFixed(3);
        // Băng phủ từ chân địch lên
        if (ice) {
          const u = amzClamp((b - 54) / 9);
          const gone = amzClamp((b - 69) / .6);
          ice.style.opacity = (u > 0 ? .9 * (1 - gone) : 0).toFixed(3);
          const edge = u * 100;
          ice.style.maskImage = ice.style.webkitMaskImage = `linear-gradient(to top,#000 ${edge.toFixed(1)}%,transparent ${(edge + 8).toFixed(1)}%)`;
        }
        // Vết nứt chạy từ gốc lên ngọn (64 -> 66), khựng ở 66, vỡ ở 69
        const crackK = amzClamp((b - 64) / 2), crackOn = b >= 64 && b < 69.3;
        crackPaths.forEach(c => {
          const pts = c.pts.map(pt => { const [x, y] = G(pt); return (X(x) + shiftG).toFixed(1) + ',' + Y(y).toFixed(1); }).join(' ');
          c.el.setAttribute('points', pts);
          c.el.setAttribute('stroke-width', ((c.depth ? 1.5 : 2.6) * Math.max(.6, s * 2)).toFixed(2));
          const L = c.len * s * GROW, shown = amzClamp(crackK * (1 + c.depth * .5) - c.depth * .35) * L;
          c.el.style.strokeDasharray = L.toFixed(1);
          c.el.style.strokeDashoffset = (L - shown).toFixed(1);
          c.el.style.opacity = crackOn ? 1 : 0;
        });
      }
      if (move === 'kl') {
        dark = Math.min(amzClamp((b - 24) / 4), amzClamp((100 - b) / 4)) * .45;
        const show = Math.min(amzOut(amzClamp((b - 25) / 5)), amzClamp((101 - b) / 4));
        edges.children[0].style.translate = (-100 * (1 - show)).toFixed(1) + '% 0';
        edges.children[1].style.translate = (100 * (1 - show)).toFixed(1) + '% 0';
        dusk.style.opacity = (show * .26).toFixed(3);
        // camera: dí sát mầm nhỏ (18-24) rồi lùi ra cho thấy cả quái cây (25-38); đất rung tăng dần 25-36
        const zoom = 1 + .07 * amzSmooth(amzClamp((b - 18) / 6)) * (1 - amzSmooth(amzClamp((b - 25) / 13)));
        cam.style.scale = zoom.toFixed(4);
        const quake = b >= 25 && b < 37 ? (b - 25) / 12 * 4 * (W / 900) : 0;
        cam.style.translate = quake ? (Math.sin(time * .11) * quake).toFixed(1) + 'px ' + (Math.cos(time * .17) * quake * .6).toFixed(1) + 'px' : before.camTranslate;
        // Nuốt (73,5 -> 76,5) và trả ngược lên cổ (85 -> 86): khối phồng trôi dọc cổ cây
        const el = bulge.lastElementChild;
        let bp = -1;
        if (b >= 73.5 && b < 76.6) bp = amzClamp((b - 73.5) / 3);
        if (b >= 85 && b < 86.05) bp = 1 - amzClamp((b - 85) / 1);
        if (bp >= 0) {
          const [x, y, ang] = amzPath(AMZ_NECK.map(G), bp);
          const gx = X(x) + shiftG, gy = Y(y);
          const r = 31 * s * GROW;                                   // cổ cây rộng ~50 px cảnh, khối phồng nở hơn một chút
          el.setAttribute('transform', `translate(${gx.toFixed(1)} ${gy.toFixed(1)}) rotate(${(ang * 180 / Math.PI).toFixed(1)})`);
          el.setAttribute('rx', (r * 1.3).toFixed(1));
          el.setAttribute('ry', r.toFixed(1));
          el.setAttribute('opacity', Math.min(amzClamp(bp / .08), amzClamp((1 - bp) / .1), 1).toFixed(3));
        } else el.setAttribute('opacity', 0);
        // Bóng địch trong bầu: co người, giãy, nổi chìm theo sóng mật; dây siết thì bầu bóp lại
        const inBulb = b >= 76.2 && b < 85.4;
        const silK = inBulb ? Math.min(amzClamp((b - 76.2) / .8), amzClamp((85.4 - b) / .4)) : 0;
        silWrap.style.opacity = silK.toFixed(3);
        if (silK > 0) {
          const squeeze = [77, 79, 81, 83].reduce((m, at) => Math.max(m, amzBump(b, at, 1.2)), 0);
          const [bx, by] = G([AMZ_BULB.x, AMZ_BULB.y]);
          const rx = AMZ_BULB.rx * GROW * s * (1 - .08 * squeeze), ry = AMZ_BULB.ry * GROW * s * (1 - .1 * squeeze);
          const cx = X(bx) + shiftG, cy = Y(by);
          silWrap.style.clipPath = `ellipse(${rx.toFixed(1)}px ${ry.toFixed(1)}px at ${cx.toFixed(1)}px ${cy.toFixed(1)}px)`;
          glass.style.left = (cx - rx) + 'px'; glass.style.top = (cy - ry) + 'px';
          glass.style.width = 2 * rx + 'px'; glass.style.height = 2 * ry + 'px';
          const fit = Math.min(1.5 * AMZ_BULB.rx * GROW * s / Math.max(target.w, target.h), .9) * (b > 84 ? 1 + .12 * amzSmooth(amzClamp(b - 84)) : 1);
          const w = target.w * fit, h = target.h * fit;
          silImg.style.width = w + 'px'; silImg.style.height = h + 'px';
          const bob = Math.sin(time * .006) * 7 * s - squeeze * 10 * s, wig = Math.sin(time * .021) * (6 + squeeze * 14);
          silImg.style.transform = `translate(${(cx - w / 2 + Math.sin(time * .004) * 6 * s).toFixed(1)}px,${(cy - h / 2 + bob).toFixed(1)}px) rotate(${(70 + wig).toFixed(1)}deg) scale(${(1 - .12 * squeeze).toFixed(3)},${(1 + .06 * squeeze).toFixed(3)})`;
        }
      }
      shade.style.opacity = dark.toFixed(3);

      // ----- hạt rời -----
      const dt = Math.max(0, (time - partClock) / 1000);
      partClock = time;
      stepParts(Math.min(dt, .05), b);

      // ----- giọng kết liễu: "Khu vườn của tôi đói lắm rồi... Ăn ngon miệng nhé!" nói xong ngay trước cú ngoạm -----
      if (move === 'kl' && !voiced && time < beats[66]) {
        const left = (beats[66] - time) / rate + stops.filter(st => st.at > time && st.at < beats[66]).reduce((m, st) => m + st.left, 0);
        if (left <= AMZ_VOICE_LEAD) { voiced = true; try { VO.play('amanzo#' + a, 'amanzo_fin', { max: 0 }); } catch (_) { /* bỏ qua */ } }
      }
      // ----- âm thanh / sự kiện theo beat -----
      while (beatDone < Math.floor(b)) {
        beatDone++;
        for (const cue of AMZ_CUES[move][beatDone] || []) {
          if (cue === 'shake') shakeStage();
          else AMZ_SOUND(cue);
        }
        if (beatDone === AMZ_DAMAGE[move]) damage();
        events(beatDone);
      }
    };

    /* Hạt rời sinh ra theo beat. */
    const events = beat => {
      if (move === 'dt2' && beat === 28) spawn('dust', 6, i => ({ z: 'front', x: 1080 + AMZ_REACH.dt2 * reach + (i - 2.5) * 30, y: 760, vx: (i - 2.5) * 60, vy: -40, size: 60, life: .7, rot: 0, op: .8, g0: 1 }));
      if (move === 'lk') {
        if (beat === 13) spawn('petal', 26, () => ({ z: rnd() < .5 ? 'back' : 'front', x: 800 + rnd() * 560, y: 150 + rnd() * 250, vx: 60 + rnd() * 80, vy: 70 + rnd() * 90, sw: 3 + rnd() * 2, swA: 50, ph: rnd() * 6, rot: rnd() * 360, vr: 90, scale: .4 + rnd() * .4, f: rnd() * 12 | 0, life: 1.3 + rnd() * .5, age: -rnd() * .6, g0: 1 }));
        if (beat === 46) spawn('leaf', 72, () => {
          const depth = rnd(), z = depth < .35 ? 'back' : depth < .75 ? 'mid' : 'front';
          return {
            z, x: 720 + rnd() * 720, y: 110 + rnd() * 330, vx: -40 + rnd() * 100, vy: 230 + rnd() * 200 + (z === 'front' ? 140 : 0), sw: 2.5 + rnd() * 2, swA: 90, ph: rnd() * 6,
            rot: rnd() * 360, vr: -120 + rnd() * 240, scale: z === 'back' ? .35 + rnd() * .2 : z === 'mid' ? .55 + rnd() * .3 : 1 + rnd() * .5,
            op: z === 'back' ? .75 : z === 'front' ? .9 : 1, f: rnd() * 12 | 0, life: 1.4 + rnd() * .6, age: -rnd() * .5, g0: 1
          };
        });
        if (beat === 53) spawn('snow', 44, () => ({ z: rnd() < .4 ? 'back' : 'front', x: 520 + rnd() * 1000, y: -20 + rnd() * 300, vx: -20 + rnd() * 30, vy: 140 + rnd() * 110, sw: 1.5 + rnd(), swA: 30, ph: rnd() * 6, rot: 0, vr: 30, scale: .22 + rnd() * .3, f: rnd() * 12 | 0, life: 1.4 + rnd() * .7, age: -rnd() * .9, g0: 1 }));
        if (beat === 72) spawn('dust', 7, i => ({ z: 'front', x: 1080 + (amzTreeTop(69)[1] - 1080) + (i - 3) * 28, y: 760, vx: (i - 3) * 55, vy: -35, size: 64, life: .8, rot: 0, op: .7, g0: 1 }));
      }
      if (move === 'kl') {
        if (beat >= 25 && beat <= 35 && beat % 2 === 1) {
          spawn('rock', 5 + (beat - 25) / 2, () => ({ z: rnd() < .5 ? 'mid' : 'back', x: AMZ_ROOT_AT[0] + (rnd() - .5) * 260, y: 760, vx: (rnd() - .5) * 520, vy: -360 - rnd() * 420, g: 1500, rot: rnd() * 360, vr: (rnd() - .5) * 720, size: 10 + rnd() * 16, life: 1.4, floor: 768, g0: 1 }));
          spawn('dust', 4, () => ({ z: 'back', x: AMZ_ROOT_AT[0] + (rnd() - .5) * 340, y: 750, vx: (rnd() - .5) * 120, vy: -30 - rnd() * 40, size: 70 + rnd() * 50, life: 1.2, rot: 0, op: .8, g0: 1 }));
        }
        if (beat === 90) spawn('dust', 8, i => ({ z: 'front', x: 1080 + (1340 - 1080) * reach + (i - 3.5) * 30, y: 760, vx: (i - 3.5) * 60, vy: -40, size: 70, life: .9, rot: 0, op: .8, g0: 1 }));
        if (beat >= 90 && beat <= 100) {
          const [hx, hy] = enemyPoint(.5, .45);
          // giọt mật nhỏ xuống từ người địch (tọa độ cảnh, đã gồm cả cú lùi)
          spawn('honey', 2, () => ({ z: 'front', x: AMZ.anchor[0] + (hx - home.x) / s + (rnd() - .5) * eW * .6, y: AMZ.anchor[1] + (hy - home.y) / s + (rnd() - .5) * 40, vx: 0, vy: 40, g: 900, rot: 0, size: 7 + rnd() * 5, life: 1, floor: 770 }));
        }
      }
    };

    draw(0);
    await new Promise((resolve, reject) => {
      const render = now => {
        try {
          if (!live() || !back.isConnected) return resolve();
          const step = Math.min(50, Math.max(0, now - last));
          last = now;
          const stop = stops[0];
          amPlay.beat = beatAt(elapsed);
          if (window.amzPauseAt != null && amPlay.beat >= window.amzPauseAt) {   // chỉ dùng khi chụp ảnh kiểm tra
            draw(elapsed);
            requestAnimationFrame(render);
            return;
          }
          if (stop && elapsed === stop.at) {
            // Đang khựng: thời gian của chiêu đứng yên, đối thủ rung tắt dần (khựng im lặng thì không rung).
            stop.left -= step;
            jolt = stop.quiet ? 0 : Math.sin((stop.hold - stop.left) * .19) * .032 * eH * s * Math.max(0, stop.left / stop.hold);
            if (stop.left <= 0) { stops.shift(); jolt = 0; elapsed += 1; }
          } else {
            let next = elapsed + step * rate;
            if (stop && next >= stop.at) next = stop.at;   // dừng đúng khung chạm đích
            const want = rowAt(Math.min(next, artEnd - 1));
            let ok = true;
            for (let i = rowAt(elapsed); i <= want; i++) if (!rowReady(i)) { ok = false; break; }
            if (ok) elapsed = next;                        // khung kế chưa giải mã xong thì chờ, không nhảy cóc
          }
          if (elapsed >= total) return resolve();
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
    console.error('Amanzo animation:', error);
    damage();
  } finally {
    AMZ_SOUND('open');
    if (hidden && live() && holder.firstElementChild === original) hid(attacker, 0);
    cam.style.scale = before.camScale;
    cam.style.translate = before.camTranslate;
    if (ice) ice.remove();
    if (enemyImg) enemyImg.style.maskImage = enemyImg.style.webkitMaskImage = before.mask;
    enemy.style.opacity = before.opacity;
    if (moved) {
      const from = {
        translate: enemy.style.translate || '0px 0px', rotate: enemy.style.rotate || '0deg', scale: enemy.style.scale || '1 1'
      };
      const to = { translate: before.translate || '0px 0px', rotate: before.rotate || '0deg', scale: before.scale || '1 1' };
      Object.assign(enemy.style, { translate: before.translate, rotate: before.rotate, scale: before.scale });
      // Thua: giữ thế gục rồi mới trả dáng trong lúc ngã hẳn.
      const fall = result.fatal && damaged;
      if (live()) enemy.animate([from, to], { duration: fall ? 900 : 320, delay: fall ? 2000 : 0, fill: 'backwards', easing: 'ease-out' }).finished.catch(() => {})
        .then(() => { if (live() && !fall) enemy.style.transformOrigin = before.origin; });
      else enemy.style.transformOrigin = before.origin;
    }
    nodes.forEach(node => node && node.remove());
    if (damaged && result.fatal && live()) showKO();
  }
}
