/* Vexor — Rạp rối mực (ảnh từ gói vexor.zip, dựng bằng tools/build_vexor.py; số đo trong public/vexor-data.js).
 *
 * Linh hồn: cô gần như không tự tay đánh ai — NGÓN TAY CÔ CỬ ĐỘNG THÌ ĐỐI THỦ CỬ ĐỘNG THEO.
 *   dt1 Mũi Khâu               khâu hai chân đối thủ xuống đất rồi giật chỉ một cái
 *   dt2 Đôi Rối Nghịch         rối nhỏ ôm chân, rối lớn nhảy đạp
 *   lk  Búp Bê Thế Mạng        búng, vặn, dốc ngược, ghim kim, thả rơi, dẫm — búp bê bị sao thì đối thủ bị vậy
 *   kl  Đêm Diễn Cuối Cùng     sân đấu thành nhà hát rối phủ kín màn hình, đối thủ là con rối chính
 *
 * KHÔNG vẽ hình bằng code: dây, chỉ, mực, rối, màn nhung, ánh đèn đều là ảnh PNG của gói. Code chỉ chọn khung,
 * đặt vị trí, xếp lớp, co dãn, xoay, rung, đứng hình, làm tối sân và di chuyển nhân vật.
 *
 * Hai tấm canvas: `back` nằm dưới đối thủ, `front` nằm trên. Đối thủ là thẻ thật của game nằm kẹp ở giữa.
 * Mọi phép tính dùng tọa độ "cục bộ" với Vexor luôn ở bên trái; cô đứng bên phải thì lật cả tấm canvas.
 * Ảnh đổi theo nhịp của bảng khung (khoảng 12 khung/giây, không trộn hai khung); vị trí và camera mượt theo màn hình.
 *
 * Chỉnh nhanh: VX_PACE (mỗi khung bao nhiêu ms), VX_STOP (khựng khi trúng, ms), VX_GROW (độ to hiệu ứng).
 */
const VX_ROOT = '/sprites/vexor/';
const VX_COLOR = '#a45cff';
const VX_NAMES = { dt1: 'Mũi Khâu!', dt2: 'Đôi Rối Nghịch!', lk: 'Búp Bê Thế Mạng!', kl: 'Đêm Diễn Cuối Cùng!' };
const VX_LINES = { pick: 'Ngồi yên nào, búp bê của ta.', fin: 'Hạ màn.' };
const VX_TALL = 386;                           // Vexor đứng cao bao nhiêu đơn vị game
const VX_PACE = { dt1: 135, dt2: 130, lk: 100, kl: 84 };
const VX_STOP = { dt1: 210, dt2: 230, flick: 190, twist: 170, shake: 130, pin: 120, drop: 230, stomp: 280, lift: 170, toss: 170, punch: 120, kick: 150, ram: 200, snip: 230, burst: 170 };
const VX_GROW = { stitch: 1.2, splash: 1.75, kick: 1.75, hand: 1.75, twist: 1.2, rope: 1.15, pin: 1.45, column: 1.3, burst: 1.8, strings: 1.25, hands: .345 };

const vxSrc = (g, n, l) => {
  const list = VX_DATA.g[g][n - 1], e = list[l || 0];
  return VX_ROOT + g + '/' + String(n).padStart(2, '0') + (list.length > 1 ? 'st'[l || 0] : '') + '.webp?v=' + e[4];
};
const VX_IDLE = (([w, h, ax, ay, v]) => ({ w, h, ax, ay, src: VX_ROOT + 'loop/idle.webp?v=' + v }))(VX_DATA.idle);
const VX_PORTRAIT = VX_ROOT + 'loop/portrait.webp?v=' + VX_DATA.portrait[4];

(() => {
  const index = CHS.length;
  SPR.vexor = VX_IDLE.src;
  NHO.vexor = VX_PORTRAIT;
  HOMEAX.vexor = VX_IDLE.ax / VX_IDLE.w;
  CARDBB.vexor = [0, 1];
  const form = {
    img: 'vexor', vx: 1, w: Math.round(VX_TALL * VX_IDLE.w / VX_IDLE.h), t: 'Vexor', u: 'orb',
    c1: '#eadcff', c2: '#6d2bb0', sk: [VX_NAMES.dt1, VX_NAMES.dt2], ult: VX_NAMES.lk
  };
  CHS.push({ n: form.t, F: [form, { ...form }] });
  NHOM_NV[index] = 'vexor';
  NHOM.vexor = [VX_IDLE.src, VX_PORTRAIT];
  CARDS[index] = { src: NHO.vexor, c1: form.c1, c2: form.c2, zap: VX_COLOR, title: VX_NAMES.kl, r: .75 };
  ganAnhThe(CARDS[index]);
  const css = document.createElement('style');
  css.textContent = '.ch.vx-noshade::after{display:none}';
  document.head.append(css);
})();

const vxClamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const vxLerp = (a, b, p) => a + (b - a) * p;
const VX_EASE = {
  io: p => p * p * (3 - 2 * p), in: p => p * p, in3: p => p * p * p, out: p => 1 - (1 - p) * (1 - p),
  out3: p => 1 - Math.pow(1 - p, 3), lin: p => p, back: p => { const s = 1.9; p -= 1; return p * p * ((s + 1) * p + s) + 1; }
};

/* ===== ÂM THANH =====
 * Tiếng thu sẵn (ElevenLabs) đặt ở sprites/audio/vexor/vexor-<tên>.mp3: thêm tên tệp vào VX_FILES là game tự dùng;
 * tên nào chưa có thì phát bản tổng hợp dưới đây. Giọng: sprites/audio/vo/vexor_pick.mp3, vexor_fin.mp3 (bảng VO_URL). */
const VX_FILES = {"applause":"e16582b7","boot":"6ad3ba50","breath":"b4fc4d25","burst":"2bdd185f","card":"4f0cf6b0","clap":"c39b4282","crank":"30daf3c7","curtain":"aba489da","dust":"5a3f2e50","fall":"48b7027a","flick":"3bc36a29","giggle":"2c488612","grow":"122470b7","hinge":"18f37c1b","hug":"edef83cf","lamp":"fb89b963","last":"cd087f24","lift":"2c3c95e9","loom":"576c44f6","melt":"09b69205","needle":"51a677c9","pin":"0b815e41","pour":"ad4e0010","punch":"840a3378","rattle":"0f2f8b95","rise":"f054cf6d","run":"81e2cbf0","shears":"d770927e","sink":"b6e98902","slam":"29565df0","snap":"1ea33000","snip":"8105c681","stitch":"5b7bf1fa","stomp":"e9c0ec4b","strings":"f3a99657","taut":"53a315fe","thudcurtain":"b22d5c9f","tie":"aa931895","toss":"533232b8","twist":"cc7f4737","wood":"71215d84","wring":"fd414b38","yank":"371849f5"};
const VX_GAIN = {"applause":2.05,"breath":1.27,"crank":2.15,"curtain":3.19,"dust":1.71,"giggle":1.09,"grow":2.11,"hug":2.44,"lamp":1.2,"last":1.15,"lift":5.15,"needle":3.66,"pour":1.18,"rattle":2.4,"rise":1.28,"sink":1.49,"snap":3.78,"stomp":1.25,"strings":5.82,"tie":8.0,"twist":4.45};   // nâng file thu nhỏ (đo độ to lúc gắn), không sửa file mp3
const vxFile = n => '/sprites/audio/vexor/vexor-' + n + '.mp3?v=' + VX_FILES[n];
const VX_SOUND = (() => {
  let bus = null, waltzTimer = 0, waltzBus = null;
  const out = () => { const a = ac(); if (!bus) { bus = a.createGain(); bus.connect(a.destination); } return [a, bus]; };
  const lv = () => vol * (muted ? 0 : 1);
  const tn = (f1, f2, d, type, g, t0 = 0, dest) => {
    const [a, b] = out(), o = a.createOscillator(), n = a.createGain(), t = a.currentTime + t0;
    o.type = type; o.frequency.setValueAtTime(f1, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f2), t + d);
    n.gain.setValueAtTime(.0001, t); n.gain.exponentialRampToValueAtTime(Math.max(.0002, g * lv()), t + .008); n.gain.exponentialRampToValueAtTime(.0001, t + d);
    o.connect(n).connect(dest || b); o.start(t); o.stop(t + d + .02);
  };
  const ns = (d, g, f, t0 = 0, q = .8, type = 'lowpass', f2) => {
    const [a, b] = out(), len = Math.max(1, (a.sampleRate * d) | 0), buf = a.createBuffer(1, len, a.sampleRate), ch = buf.getChannelData(0);
    for (let i = 0; i < len; i++) ch[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const s = a.createBufferSource(), fl = a.createBiquadFilter(), n = a.createGain(), t = a.currentTime + t0;
    s.buffer = buf; fl.type = type; fl.frequency.setValueAtTime(f, t); if (f2) fl.frequency.exponentialRampToValueAtTime(f2, t + d);
    fl.Q.value = q; n.gain.value = g * lv(); s.connect(fl).connect(n).connect(b); s.start(t);
  };
  const giggle = (g = .09, n = 5, f = 1250) => { for (let i = 0; i < n; i++) tn(f + (i % 2) * 190 - i * 34, f * .82, .085, 'triangle', g, i * .1); };
  const kit = {
    needle: () => { tn(3200, 5200, .34, 'sine', .07); ns(.3, .2, 5200, 0, 4, 'bandpass', 8200); },
    stitch: () => { ns(.07, .55, 900); tn(210, 90, .09, 'sine', .4); tn(2900, 2400, .04, 'square', .04, .015); },
    taut: () => { tn(420, 980, .2, 'sawtooth', .06); ns(.18, .12, 2600, 0, 5, 'bandpass', 4200); },
    yank: () => { ns(.09, .8, 3200, 0, 1.2, 'bandpass'); tn(150, 48, .3, 'sine', .8); ns(.42, .5, 520, .03); },
    snap: () => { tn(1500, 260, .12, 'triangle', .2); ns(.05, .4, 4200, 0, 1, 'highpass'); },
    giggle: () => giggle(),
    wood: () => { [0, .07, .16, .22].forEach((t, i) => { tn(760 + i * 90, 520, .05, 'square', .09, t); ns(.03, .22, 1900, t, 3, 'bandpass'); }); },
    run: () => { for (let i = 0; i < 6; i++) { tn(330 + (i % 2) * 90, 210, .05, 'triangle', .24, i * .075); ns(.03, .2, 1300, i * .075, 2, 'bandpass'); } },
    hug: () => { ns(.16, .3, 700); tn(520, 300, .12, 'triangle', .12); },
    boot: () => { ns(.3, .85, 430); tn(170, 42, .34, 'sine', .9); ns(.12, .4, 2400, .01, 1, 'bandpass'); },
    clap: () => { ns(.06, .5, 1800, 0, 1.4, 'bandpass'); tn(900, 640, .05, 'square', .07); giggle(.07, 4, 1500); },
    pour: () => { for (let i = 0; i < 7; i++) tn(260 + Math.random() * 260, 520 + Math.random() * 300, .12, 'sine', .11, i * .085); ns(.7, .12, 900, 0, 1, 'bandpass'); },
    breath: () => { ns(.5, .22, 2400, 0, .7, 'bandpass', 900); tn(900, 1500, .12, 'sine', .07, .42); },
    flick: () => { tn(2300, 1500, .035, 'square', .13); ns(.5, 1, 330, .05); tn(130, 38, .5, 'sine', 1, .05); },
    twist: () => { for (let i = 0; i < 5; i++) tn(300 + i * 55, 430 + i * 80, .11, 'sawtooth', .05, i * .075); ns(.42, .28, 1500, 0, 5, 'bandpass', 2700); },
    wring: () => { ns(.26, .6, 620); tn(190, 70, .26, 'sine', .6); tn(880, 380, .18, 'sawtooth', .06); },
    rattle: () => { for (let i = 0; i < 5; i++) { tn(680 + Math.random() * 400, 400, .05, 'square', .08, i * .045); } ns(.2, .55, 600); tn(150, 60, .2, 'sine', .55); },
    pin: k => { ns(.06, .7, 5200, 0, 2, 'bandpass'); tn(2600 - k * 260, 2300 - k * 260, .5, 'sine', .1); tn(180, 62, .2, 'sine', .7); },
    lift: () => { tn(220, 700, .7, 'sine', .12); ns(.7, .12, 700, 0, 1, 'bandpass', 2200); },
    fall: () => { ns(.32, .4, 2800, 0, .8, 'bandpass', 380); tn(1200, 160, .32, 'sine', .12); },
    slam: () => { ns(.5, 1, 240); tn(105, 30, .62, 'sine', 1); ns(.3, .4, 1600, .04, 1, 'bandpass'); },
    stomp: () => { ns(.85, 1, 300); tn(84, 25, .95, 'sine', 1); ns(.5, .55, 2300, .02, .7, 'bandpass', 500); tn(58, 24, 1, 'sine', .7, .05); },
    dust: () => { ns(.05, .35, 2600, 0, 1, 'bandpass'); ns(.05, .3, 2400, .14, 1, 'bandpass'); giggle(.07, 4, 1320); },
    crank: () => { for (let i = 0; i < 9; i++) { tn(1700 + (i % 3) * 210, 1200, .025, 'square', .07, i * .075); ns(.02, .2, 3600, i * .075, 2, 'bandpass'); } },
    curtain: () => { ns(1, .4, 1100, 0, .6, 'bandpass', 420); for (let i = 0; i < 6; i++) tn(2600 + i * 120, 2400, .03, 'triangle', .035, i * .1); },
    thudcurtain: () => { ns(.55, .9, 330); tn(82, 34, .6, 'sine', .8); },
    lamp: () => { tn(1350, 620, .05, 'square', .16); ns(.05, .45, 2300); tn(240, 180, .22, 'sine', .12, .02); },
    card: () => { ns(.28, .3, 1900, 0, .8, 'bandpass', 4600); },
    loom: () => { tn(62, 88, 1.1, 'sine', .55); ns(1, .2, 260); },
    tie: k => { tn(1500 + k * 120, 900, .05, 'square', .1); ns(.035, .35, 3000, 0, 2, 'bandpass'); },
    strings: () => { [523, 622, 740, 932].forEach((f, i) => tn(f, f * 1.01, .4, 'triangle', .12, i * .015)); ns(.25, .5, 560); tn(140, 52, .3, 'sine', .7); },
    toss: () => { ns(.32, .55, 1300, 0, .8, 'bandpass', 400); tn(170, 52, .3, 'sine', .7, .04); },
    rise: () => { for (let i = 0; i < 6; i++) tn(120 + i * 22, 260 + i * 30, .14, 'sine', .2, i * .1); ns(.6, .2, 500); },
    punch: k => { ns(.16 + k * .07, .75 + k * .12, 560 - k * 110); tn(190 - k * 28, 48, .24 + k * .09, 'sine', .8 + k * .1); ns(.05, .35, 2600, 0, 1, 'bandpass'); },
    melt: () => { for (let i = 0; i < 6; i++) tn(420 - i * 40, 160, .14, 'sine', .13, i * .07); ns(.5, .18, 620); },
    applause: () => { for (let i = 0; i < 22; i++) { const t = Math.random() * .85; tn(820 + Math.random() * 700, 600, .03, 'square', .035, t); ns(.025, .16, 2000 + Math.random() * 1400, t, 2, 'bandpass'); } },
    shears: () => { ns(.22, .3, 5200, 0, 3, 'bandpass', 7600); tn(3400, 4300, .22, 'sine', .06); },
    snip: () => { ns(.05, .65, 6200, 0, 1.4, 'highpass'); tn(4100, 2600, .07, 'square', .06); tn(720, 190, .3, 'triangle', .16, .04); },
    last: () => { ns(.08, .9, 6000, 0, 1.2, 'highpass'); tn(4300, 2300, .12, 'square', .09); tn(620, 90, .55, 'triangle', .26, .04); tn(100, 34, .6, 'sine', .8, .05); },
    hinge: () => { for (let i = 0; i < 4; i++) tn(240 + i * 30, 330 + i * 36, .12, 'sawtooth', .07, i * .09); ns(.2, .8, 380, .3); },
    sink: () => { for (let i = 0; i < 9; i++) tn(150 + Math.random() * 130, 330 + Math.random() * 160, .13, 'sine', .18, .1 + i * .1); ns(.35, .5, 420); },
    grow: () => { tn(160, 620, .5, 'sine', .22); ns(.5, .2, 900, 0, 1, 'bandpass', 2600); },
    burst: () => { ns(.6, .95, 420); tn(120, 34, .6, 'sine', .95); ns(.3, .4, 2800, .02, .8, 'bandpass'); }
  };
  // Hộp nhạc: điệu van-xơ nhịp ba, giai điệu viết riêng cho Vexor, cố tình lạc nhẹ vài nốt. speed giảm dần thì nhạc chậm lại.
  const TUNE = [76, 0, 72, 71, 0, 68, 69, 72, 76, 75, 0, 0, 74, 0, 70, 69, 0, 65, 68, 71, 74, 73, 0, 0];
  const BASS = [45, 52, 50, 57, 46, 53, 52, 56];
  const hz = m => 440 * Math.pow(2, (m - 69) / 12);
  const waltz = {
    on: false, i: 0, beat: .3,
    start() {
      if (this.on) return;
      const [a, b] = out();
      waltzBus = a.createGain(); waltzBus.connect(b);
      this.on = true; this.i = 0; this.beat = .3;
      const step = () => {
        if (!this.on) return;
        const i = this.i++, m = TUNE[i % TUNE.length], off = 1 + (i % 7 === 4 ? -.022 : (Math.random() - .5) * .008);
        try {
          if (m) { tn(hz(m) * 2 * off, hz(m) * 2 * off, .75, 'sine', .13, 0, waltzBus); tn(hz(m) * 4.02 * off, hz(m) * 4 * off, .32, 'sine', .035, 0, waltzBus); }
          const r = BASS[((i / 3) | 0) % BASS.length];
          if (i % 3 === 0) tn(hz(r + 12), hz(r + 12), .5, 'triangle', .085, 0, waltzBus);
          else { tn(hz(r + 24), hz(r + 24), .2, 'triangle', .035, 0, waltzBus); tn(hz(r + 27) * 1.006, hz(r + 27), .2, 'triangle', .03, 0, waltzBus); }
        } catch (_) { /* không có âm thanh */ }
        waltzTimer = setTimeout(step, this.beat * 1000);
      };
      step();
    },
    slow(k) { this.beat = .3 * k; },
    stop() {
      this.on = false; clearTimeout(waltzTimer);
      try { if (waltzBus) { const a = ac(); waltzBus.gain.setTargetAtTime(0, a.currentTime, .015); } } catch (_) { /* đã tắt */ }
      waltzBus = null;
    }
  };
  const play = (name, k = 0) => {
    try {
      const rate = /^(snip|pin|rattle|punch)$/.test(name) ? 1 + (k || 0) * .04 : 1;   // gọi nhiều lần: mỗi lần nghe hơi khác
      if (VX_FILES[name] && SND.play(vxFile(name), { gain: VX_GAIN[name] || 1, rate })) return;
      kit[name]?.(k);
    } catch (_) { /* máy không có âm thanh */ }
  };
  return { play, waltz, warm: () => Object.keys(VX_FILES).forEach(n => { try { SND.load(vxFile(n)); } catch (_) { /* bỏ qua */ } }) };
})();

/* Giọng: có tệp thu sẵn trong VO_URL thì phát tệp; chưa có thì nhờ giọng đọc tiếng Việt của máy (cao, chậm, nhỏ). */
function vxSay(which, channel) {
  try {
    if (muted) return;
    if (typeof VO_URL === 'object' && VO_URL['vexor_' + which]) { VO.play(channel || 'vexor', 'vexor_' + which, { max: 0 }); return; }
    const v = speechSynthesis.getVoices().find(x => /^vi/i.test(x.lang));
    if (!v) return;
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(VX_LINES[which]);
    u.lang = 'vi-VN'; u.voice = v; u.rate = .78; u.pitch = 1.6; u.volume = vol * .8;
    speechSynthesis.speak(u);
  } catch (_) { /* không có giọng đọc thì thôi */ }
}
document.addEventListener('click', e => {
  const k = e.target.closest('#picks .pk,#tpicks .tk');
  if (k && (CHS[+k.dataset.i] || {}).n === 'Vexor') vxSay('pick', 'pick');
});

/* ===== KHO ẢNH: tải tệp trước, giải mã dần quanh lúc cần để điện thoại không hết bộ nhớ ===== */
const VX_BLOBS = new Map();
const vxBlob = src => {
  let p = VX_BLOBS.get(src);
  if (!p) {
    p = fetch(src).then(r => { if (!r.ok) throw new Error(src + ' ' + r.status); return r.blob(); });
    p.catch(() => VX_BLOBS.delete(src));
    VX_BLOBS.set(src, p);
  }
  return p;
};
const vxDecode = async src => {
  const blob = await vxBlob(src);
  if (typeof createImageBitmap === 'function') { try { return await createImageBitmap(blob); } catch (_) { /* thử cách dưới */ } }
  const url = URL.createObjectURL(blob), im = new Image();
  im.src = url;
  try { await im.decode(); } finally { setTimeout(() => URL.revokeObjectURL(url), 2000); }
  return im;
};
const vxGroupsOf = { dt1: ['v1', 'an', 'ast', 'ab', 'ct'], dt2: ['v2', 'br', 'bk'], lk: ['v3', 'ct', 'cf', 'cw', 'cu', 'cp', 'cd', 'cb'],
  kl: ['v4', 'dong', 'bg', 'arch', 'mo', 'aud', 'lit', 'spot', 'face', 'down', 'pluck', 'grip', 'out', 'tie', 'cut', 'double', 'trap', 'pool', 'flat', 'he', 'drop'] };
const vxWarm = (() => {
  let done = false;
  return () => {
    if (done) return;
    done = true;
    VX_SOUND.warm();
    const list = [...new Set(['dt1', 'dt2', 'lk', 'kl'].flatMap(m => vxGroupsOf[m].flatMap(g =>
      VX_DATA.g[g].flatMap((f, i) => f.map((e, l) => e && vxSrc(g, i + 1, l)).filter(Boolean)))))];
    const next = () => { const s = list.shift(); if (s) vxBlob(s).catch(() => {}).then(next); };
    for (let i = 0; i < 4; i++) next();
  };
})();
{
  const isVx = ch => (CHS[ch] || {}).n === 'Vexor';
  let timer = 0;
  S.on('room', r => { clearTimeout(timer); if (r.players.some(p => p && isVx(p.ch))) timer = setTimeout(vxWarm, r.state === 'lobby' ? 3000 : 0); });
  const enter = trEnter;
  trEnter = ch => { if (isVx(ch)) vxWarm(); return enter(ch); };
}

/* ===== HÌNH DÁNG THẬT CỦA ĐỐI THỦ: đỉnh đầu, gót chân, trục thân và bề ngang thân ở từng độ cao ===== */
function vxBody(img, flipped) {
  const N = 96, out = { top: 0, bottom: 1, cx: .5, half: () => .2 };
  try {
    const iw = img.naturalWidth || img.width, ih = img.naturalHeight || img.height;
    const cols = Math.max(24, Math.round(N * img.offsetWidth / Math.max(1, img.offsetHeight)));
    const c = document.createElement('canvas');
    c.width = cols; c.height = N;
    const x = c.getContext('2d', { willReadFrequently: true });
    if (flipped) { x.translate(cols, 0); x.scale(-1, 1); }
    x.drawImage(img, 0, 0, iw, ih, 0, 0, cols, N);
    const d = x.getImageData(0, 0, cols, N).data, on = (i, j) => d[(j * cols + i) * 4 + 3] > 110;
    const count = Array.from({ length: N }, (_, j) => { let n = 0; for (let i = 0; i < cols; i++) if (on(i, j)) n++; return n; });
    const top = count.findIndex(n => n >= 2), bottom = N - 1 - [...count].reverse().findIndex(n => n >= 2);
    if (top < 0 || bottom - top < 20) return out;
    const H = bottom - top + 1, row = f => vxClamp(Math.round(bottom - f * H), 0, N - 1);
    // trục thân: trọng tâm phần từ đầu gối tới ngực, bớt ảnh hưởng của cánh và vũ khí bằng trung vị
    const xs = [];
    for (let j = row(.72); j <= row(.12); j++) for (let i = 0; i < cols; i++) if (on(i, j)) xs.push(i);
    xs.sort((a, b) => a - b);
    const mid = xs.length ? xs[xs.length >> 1] : cols / 2;
    const cap = H * .24;
    const half = f => {
      const j = row(f);
      let l = 0, r = 0;
      while (l < cap && on(Math.round(mid - l - 1), j)) l++;
      while (r < cap && on(Math.round(mid + r + 1), j)) r++;
      return vxClamp((l + r) / 2, H * .035, cap) / H;
    };
    return { top: top / N, bottom: (bottom + 1) / N, cx: (mid + .5) / cols, half };
  } catch (_) { return out; }
}

/* ===== DÒNG THỜI GIAN =====
 * Khung hình chạy theo "giờ cảnh"; khựng đòn là lúc giờ cảnh đứng lại còn giờ thật vẫn trôi (rung, đếm giờ). */
class VxTime {
  constructor() { this.steps = []; this.len = 0; this.stops = []; this.mark = {}; this.cues = []; this.keys = []; this.kicks = []; this.cams = []; this.shakes = []; }
  add(f, ms, extra) { this.steps.push({ f, ms, at: this.len, ...extra }); this.len += ms; return this; }
  name(n) { this.mark[n] = this.len; return this; }
  at(n, plus = 0) { return (typeof n === 'number' ? n : this.mark[n]) + plus; }
  frame(f, nth = 0) { return this.steps.filter(s => s.f === f)[nth].at; }         // lúc khung f của Vexor bắt đầu
  stop(t, ms) { this.stops.push([t, ms]); return this; }
  cue(t, fn) { this.cues.push([t, fn]); return this; }
  key(t, v, ease = 'io') { this.keys.push([t, v, ease]); return this; }
  kick(t, v) { this.kicks.push([t, v]); return this; }
  cam(t, v, ease = 'io') { this.cams.push([t, v, ease]); return this; }
  shake(t, k, axis = 0) { this.shakes.push([t, k, axis]); return this; }
  seal() {
    [this.stops, this.cues, this.keys, this.cams].forEach(l => l.sort((a, b) => a[0] - b[0]));
    this.total = this.len + this.stops.reduce((s, x) => s + x[1], 0);
    return this;
  }
  scene(real) {                                    // giờ thật -> giờ cảnh
    let lost = 0;
    for (const [t, ms] of this.stops) {
      if (real <= t + lost) break;
      if (real < t + lost + ms) return t;
      lost += ms;
    }
    return Math.min(this.len, real - lost);
  }
  real(scene) { let lost = 0; for (const [t, ms] of this.stops) if (t < scene) lost += ms; return scene + lost; }
  step(s) { let i = this.steps.length - 1; while (i > 0 && this.steps[i].at > s) i--; return this.steps[i]; }
  static mix(list, s, base) {                      // nội suy từng kênh giữa các mốc
    const out = { ...base };
    for (const ch in base) {
      let a = [0, base[ch]], b = null;
      for (const [t, v, e] of list) {
        if (!(ch in v)) continue;
        if (t <= s) a = [t, v[ch]]; else { b = [t, v[ch], v.ease || e]; break; }
      }
      out[ch] = b ? vxLerp(a[1], b[1], (VX_EASE[b[2]] || VX_EASE.io)(vxClamp((s - a[0]) / Math.max(1, b[0] - a[0])))) : a[1];
    }
    return out;
  }
}

let vxAlt = [0, 0];

async function vxPlay(a, t, result, kind) {
  const generation = gen, live = () => generation === gen;
  const move = kind === 'fin' ? 'kl' : kind === 'combo' ? 'lk' : (vxAlt[a]++ % 2 ? 'dt2' : 'dt1');
  if (kind === 'fin') SL = 1;
  const fin = move === 'kl', dir = a === 0 ? 1 : -1;
  const attacker = $('#c' + a), enemy = $('#c' + t), holder = attacker.querySelector('.in'), original = holder.firstElementChild;
  const enemyIn = enemy.querySelector('.in'), enemyImg = enemy.querySelector('.in img');
  const field = $('#fx'), cam = $('#cam');
  const KEEP = ['translate', 'rotate', 'scale', 'transformOrigin', 'opacity', 'clipPath', 'visibility'];
  const before = Object.fromEntries(KEEP.map(k => [k, enemy.style[k]]));
  before.imgVis = (enemy.querySelector('.in img') || { style: {} }).style.visibility || '';
  const camBefore = { transform: cam.style.transform, origin: cam.style.transformOrigin };
  const bobs = [holder.style.animationPlayState, enemyIn.style.animationPlayState];
  const max = room.cfg.hp, pre = Math.min(max, parseInt(($('#t' + t) || {}).textContent || '', 10) || result.hp[t] + result.dmg);
  const T = VX_DATA.t[move], K = VX_DATA.k;
  let back = null, front = null, hidden = false, moved = false, damaged = false, lost = 0, ended = false;
  const bitmaps = new Map(), lastGood = new Map();

  const hurt = (part, size = 30) => {              // part < 1: một phần máu; 1 = phần còn lại (số cuối luôn theo máy chủ)
    if (!live() || damaged) return;
    let n;
    if (part >= 1) { damaged = true; n = Math.max(0, result.dmg - lost); setHp(t, result.hp[t], max); }
    else { n = Math.round(result.dmg * part); lost += n; setHp(t, Math.max(result.hp[t], pre - lost), max); }
    if (n > 0 || part >= 1) pop('-' + n, pin.x, pin.y, size, '#ffe36b');
  };
  const pin = { x: 0, y: 0 };                      // chỗ hiện số máu (trên đầu đối thủ)

  try {
    await Promise.all([original.decode?.().catch(() => {}), enemyImg && enemyImg.decode ? enemyImg.decode().catch(() => {}) : 0]);
    if (!live() || holder.firstElementChild !== original) return;

    /* ----- Số đo thật trên sân ----- */
    holder.style.animationPlayState = enemyIn.style.animationPlayState = 'paused';
    const W = field.offsetWidth, H = field.offsetHeight, fr = field.getBoundingClientRect(), zoom0 = fr.width / (W || 1) || 1;
    const box = el => { const r = el.getBoundingClientRect(); return { x: (r.left - fr.left) / zoom0, y: (r.top - fr.top) / zoom0, w: r.width / zoom0, h: r.height / zoom0 }; };
    const loc = x => dir > 0 ? x : W - x;          // tọa độ sân <-> cục bộ (phép lật tự nghịch đảo)
    const vb = box(original);
    const vH = vb.h, U = vH / 340;                 // Vexor: px sân trên mỗi px của sân mẫu
    const home = { x: dir > 0 ? vb.x + vb.w * VX_IDLE.ax / VX_IDLE.w : loc(vb.x + vb.w * (1 - VX_IDLE.ax / VX_IDLE.w)), y: vb.y + vb.h * VX_IDLE.ay / VX_IDLE.h };
    const target = enemyImg || enemy, eb = box(target), dummy = enemy.classList.contains('dummy');
    const shownFlipped = t === 1 && !dummy;        // bên phải game tự lật ảnh
    const shape = vxBody(enemyImg, shownFlipped !== (dir < 0));
    const eH = eb.h * (shape.bottom - shape.top);
    const eX = (dir > 0 ? eb.x : loc(eb.x + eb.w)) + eb.w * shape.cx;
    const eY = eb.y + eb.h * shape.bottom;
    const PH = W < 520 ? 1.22 : 1;                 // màn hình nhỏ: hiệu ứng nở to thêm cho dễ thấy
    const eU = vxClamp(eH / 340, U * .72, U * 1.4);  // hiệu ứng ôm đối thủ theo chiều cao thật
    const cb0 = { x: enemy.offsetLeft, y: enemy.offsetTop };
    const feetEl = { x: loc(eX) - cb0.x, y: eY - cb0.y };
    const room4 = W - eX;                          // chỗ trống sau lưng đối thủ
    const lieX = Math.min(.34, room4 / eH - .98);  // đứng xa thêm bao nhiêu thân người mà nằm xuống vẫn trong sân

    const LY = vxClamp(Math.max(shape.half(.25), shape.half(.5), shape.half(.1)) * .92, .1, .24);   // nằm ngang thì trục thân cao cách đất từng này

    /* ----- Canvas ----- */
    const dpr = Math.min(2, (window.devicePixelRatio || 1) * (fin ? 1.1 : 1.3));
    const q = Math.min(dpr, Math.sqrt(3.1e6 / Math.max(1, W * H)));
    const sheet = z => {
      const c = document.createElement('canvas');
      c.width = Math.round(W * q); c.height = Math.round(H * q);
      c.className = 'vx-sheet';
      c.style.cssText = 'position:absolute;left:0;top:0;width:' + W + 'px;height:' + H + 'px;pointer-events:none' + (z ? ';z-index:' + z : '');
      return c;
    };
    back = sheet(0); front = sheet(8);
    const B = back.getContext('2d'), F = front.getContext('2d');
    [B, F].forEach(c => { c.imageSmoothingQuality = 'high'; });

    /* ----- Lấy ảnh; lần chạy nháp (dry) chỉ ghi lại ảnh nào cần vào lúc nào ----- */
    let dry = true, dryAt = 0;
    const need = new Map();
    const pic = (g, n, l) => {
      const src = vxSrc(g, n, l);
      if (dry) { const e = need.get(src); if (e) e[1] = dryAt; else need.set(src, [dryAt, dryAt]); return null; }
      const b = bitmaps.get(src), slot = g + (l || 0);
      if (b && b.im) { lastGood.set(slot, [b.im, g, n, l, src]); return [b.im, VX_DATA.g[g][n - 1][l || 0]]; }
      const old = lastGood.get(slot);
      return old ? [old[0], VX_DATA.g[old[1]][old[2] - 1][old[3] || 0]] : null;
    };
    // Đặt điểm neo của ảnh tại (x, y); sx, sy = px sân trên mỗi px ảnh gốc.
    const put = (c, g, n, l, x, y, sx, sy = sx, rot = 0, o = {}) => {
      if (!VX_DATA.g[g][n - 1][l || 0]) return;
      const p = pic(g, n, l);
      if (!p) return;
      const [im, [w, h, ox, oy]] = p, k = K[g];
      c.save();
      if (o.a != null) c.globalAlpha *= vxClamp(o.a);
      if (g[0] === 'v') { c.shadowColor = fin ? 'rgba(186,120,255,.95)' : 'rgba(170,100,255,.6)'; c.shadowBlur = (fin ? 7 : 4) * q * W / 980; }   // giữ rõ viền tím của Vexor trên nền tối
      c.translate(x, y);
      if (rot) c.rotate(rot * Math.PI / 180);
      c.scale(sx / k * (o.flip ? -1 : 1), sy / k);
      const ch = o.crop ? h * o.crop : h, x0 = o.mid ? -ox - w * o.mid : 0, cw = o.mid ? w * o.mid * 2 : w, kx = im.width / w, ky = im.height / h;
      c.drawImage(im, x0 * kx, 0, cw * kx, ch * ky, ox + x0, oy, cw, ch);
      c.restore();
    };
    const both = (g, n, x, y, sx, sy, rot, o) => { put(B, g, n, 0, x, y, sx, sy, rot, o); put(F, g, n, 1, x, y, sx, sy, rot, o); };

    /* ----- Đối thủ: mọi kênh tính theo chiều cao thân (h) -----
     * x, y: dời (y > 0 là lên cao), r: độ xoay cùng chiều kim đồng hồ, sx/sy: co dãn, pv: trục xoay (0 = gót, 1 = đỉnh đầu),
     * X, Y, Z: chỗ đứng và tỉ lệ trên sân (dùng khi sang nhà hát), o: độ rõ. */
    const E = { x: 0, y: 0, r: 0, sx: 1, sy: 1, pv: 0, X: eX, Y: eY, Z: 1, o: 1, L: 0, D: 0 };
    const bodyPt = (bx, by) => {                   // điểm trên thân (bx sang phải, by từ gót lên, theo h) -> tọa độ cục bộ
      const h = eH * E.Z, rad = E.r * Math.PI / 180, px = bx * h * E.sx, py = -(by - E.pv) * h * E.sy;
      return { x: E.X + E.x * h + px * Math.cos(rad) - py * Math.sin(rad), y: E.Y - E.pv * h - E.y * h + px * Math.sin(rad) + py * Math.cos(rad) };
    };
    const setEnemy = (s, tl) => {
      Object.assign(E, VxTime.mix(tl.keys, s, { x: 0, y: 0, r: 0, sx: 1, sy: 1, pv: 0, X: eX, Y: eY, Z: 1, o: 1, L: 0, D: 0 }));
      for (const [at, v] of tl.kicks) {            // cú giật tắt dần
        const d = s - at;
        if (d < 0 || d > 1500) continue;
        const f = Math.min(1, d / 45) * Math.exp(-d / (v.len || 210)) * Math.cos(d / (v.per || 85));
        E.x += (v.x || 0) * f; E.y += (v.y || 0) * f; E.r += (v.r || 0) * f;
      }
    };
    /* ----- Rối buông thõng: cắt chính ảnh của đối thủ thành đầu / thân / chân rồi xoay quanh cổ và hông (không vẽ gì thêm).
     * L (0..1) là mức mềm. Đầu gục, vai sụp, chân đung đưa trễ nhịp so với thân; càng lộn ngược càng rũ theo trọng lực. */
    const limp = { parts: null, lag: 0, ok: !!enemyImg };
    const limpMake = () => {
      const iw = enemyImg.offsetWidth, ih = enemyImg.offsetHeight, cw = enemyIn.clientWidth, ch = enemyIn.clientHeight;
      if (!iw || !ih) return limp.ok = false;
      const mirrored = shownFlipped !== (dir < 0), cx = (mirrored ? 1 - shape.cx : shape.cx) * iw;
      const yAt = f => (shape.top + (shape.bottom - shape.top) * (1 - f)) * ih, neck = yAt(.8), hip = yAt(.48), ov = ih * .012;
      const cut = (a, b) => `inset(${(a / ih * 100).toFixed(2)}% 0 ${((ih - b) / ih * 100).toFixed(2)}% 0)`;
      const mk = (a, b) => {
        const im = enemyImg.cloneNode(false);
        im.removeAttribute('id'); im.classList.add('vx-limp');
        Object.assign(im.style, { position: 'absolute', left: ((cw - iw) / 2).toFixed(2) + 'px', top: (ch - ih).toFixed(2) + 'px', width: iw + 'px', height: ih + 'px', maxWidth: 'none', transformOrigin: '0 0', clipPath: cut(a, b), pointerEvents: 'none' });
        enemyIn.append(im);
        return im;
      };
      limp.parts = { head: mk(0, neck + ov), torso: mk(neck - ov, hip + ov), legs: mk(hip - ov, ih), neck: { x: cx, y: neck }, hip: { x: cx, y: hip } };
      enemyImg.style.visibility = 'hidden';
    };
    let rig = null, rigT = 0;
    const limpPaint = s => {
      if (typeof RIG === 'object' && RIG.has(enemy)) {     // nhân vật có bộ phần rời: rối khớp thật (tay chân buông, đung đưa, nhảy theo dây)
        const dt = rigT ? Math.max(0, s - rigT) / 1000 : 0; rigT = s;
        if (E.L < .004) { if (rig) { rig.detach(); rig = null; } return; }
        rig = rig || RIG.attach(enemy);
        if (!rig) return;
        rig.limp(E.L, dir * E.r, shownFlipped); rig.dance = E.D || 0; rig.step(dt);
        return;
      }
      if (!limp.ok) return;
      if (E.L < .004) { if (limp.parts) Object.values(limp.parts).forEach(q => q.style && (q.style.visibility = 'hidden')), enemyImg.style.visibility = before.imgVis; return; }
      if (!limp.parts) limpMake();
      if (!limp.parts) return;
      const q = limp.parts, flip = shownFlipped ? -1 : 1;
      Object.values(q).forEach(v => v.style && (v.style.visibility = ''));
      enemyImg.style.visibility = 'hidden';
      limp.lag += (E.r - limp.lag) * .22;          // thân quay thì đầu và chân đi sau một nhịp
      const L = E.L, up = Math.cos(E.r * Math.PI / 180), swing = vxClamp(E.r - limp.lag, -40, 40);
      const ph = s / 240, sway = Math.sin(ph) * 4 + Math.sin(ph * 1.7 + 1) * 2;
      const rel = v => v * flip * L;               // góc nhìn thấy trên màn hình (cùng chiều kim đồng hồ) -> góc trong ảnh (ảnh có thể bị lật)
      const head = rel(-dir * (34 * up + swing * 1.1) + sway * 1.4), torso = rel(-dir * (11 * up + swing * .4) + sway * .7), legs = rel(dir * swing * .7 + sway * .8);
      const m = (o, a) => `translate(${o.x.toFixed(1)}px,${o.y.toFixed(1)}px) rotate(${a.toFixed(2)}deg) translate(${(-o.x).toFixed(1)}px,${(-o.y).toFixed(1)}px)`;
      q.legs.style.transform = m(q.hip, legs);
      q.torso.style.transform = m(q.hip, torso);
      q.head.style.transform = m(q.hip, torso) + ' ' + m(q.neck, head);
    };
    const limpOff = () => {
      if (!limp.parts) return;
      Object.values(limp.parts).forEach(v => v.remove && v.remove());
      limp.parts = null;
      enemyImg.style.visibility = before.imgVis;
    };
    const paintEnemy = s => {
      const feet = bodyPt(0, 0);
      enemy.style.transformOrigin = feetEl.x.toFixed(1) + 'px ' + feetEl.y.toFixed(1) + 'px';
      enemy.style.translate = (loc(feet.x) - loc(eX)).toFixed(2) + 'px ' + (feet.y - eY).toFixed(2) + 'px';
      enemy.style.rotate = (dir * E.r).toFixed(2) + 'deg';
      enemy.style.scale = (E.sx * E.Z).toFixed(4) + ' ' + (E.sy * E.Z).toFixed(4);
      enemy.style.opacity = E.o >= 1 ? before.opacity : E.o.toFixed(3);
      enemy.classList.toggle('vx-noshade', E.y > .03 || E.Z !== 1 || Math.abs(E.r) > 30);
      limpPaint(s);
      moved = true;
    };

    const tl = new VxTime(), pace = VX_PACE[move];
    let draw;                                      // draw(s, step, f): vẽ một khoảnh khắc lên hai tấm canvas
    const row = (g, f) => T[vxClamp(f, 1, T.length) - 1][g];
    const pulse = p => 1 + .05 * p;                // trong lúc giữ một khung, hiệu ứng vẫn nở nhẹ cho sống
    const prog = (s, st) => vxClamp((s - st.at) / st.ms);
    const hit = (t0, ms, sound, k, shake, part, size, axis) => {
      tl.stop(t0, ms).shake(t0, shake, axis).cue(t0, () => { VX_SOUND.play(sound, k); hurt(part, size); });
    };
    /* Sợi chỉ nối hai điểm: ảnh chi_lien_ket kéo dài đúng bằng khoảng cách nên không bao giờ hở. */
    const thread = (c, n, x0, y0, x1, y1, thick, o) => {
      const len = Math.hypot(x1 - x0, y1 - y0);
      put(c, 'ct', n, 0, x0, y0, len / 650, thick, Math.atan2(y1 - y0, x1 - x0) * 180 / Math.PI, o);
    };
    // camera: ôm cả hai người, phóng to hết mức cho phép
    const frameTwo = (l, r) => {
      const z = vxClamp(W * .97 / (r - l), 1.04, 1.42);
      return { z, cx: (l + r) / 2, cy: home.y - H / z * .40 };
    };
    const wide = { z: 1, cx: W / 2, cy: H / 2 };

    /* ================= MŨI KHÂU ================= */
    if (move === 'dt1') {
      const P = pace;
      [P * .85, P * .85, P, P * 1.15, P * 1.15, P * 1.25, P * 1.1, P * 1.1, P * 1.2, P, P * 1.5].forEach((ms, i) => tl.add(i + 1, ms));
      const at = (f, p = 0) => tl.frame(f) + p * tl.steps[f - 1].ms;
      const HANDS = { 4: [130, -288], 5: [88, -276], 6: [79, -304], 7: [68, -250], 8: [92, -254], 9: [60, -270] };
      const pokes = [at(4, .62), at(5, .62), at(6, .62)];
      tl.cue(at(2), () => VX_SOUND.play('taut')).cue(at(4), () => VX_SOUND.play('needle'));
      pokes.forEach((p, i) => { tl.cue(p, () => VX_SOUND.play('stitch')).kick(p, { x: (i % 2 ? -.02 : .02), r: i % 2 ? 5 : -5, len: 130, per: 48 }).shake(p, 2.5); });
      tl.cue(at(6, .8), () => VX_SOUND.play('taut'));
      const H0 = at(7) + 30;
      hit(H0, VX_STOP.dt1, 'yank', 0, 13, 1, 46);
      tl.key(at(7) - 10, { x: 0, r: 0, sy: 1 }).key(H0, { x: -.06, r: -13, sy: .9 }, 'out')
        .key(at(8, .3), { x: -.12, r: -30, sy: .74 }, 'out3').key(at(9, .7), { x: -.12, r: -26, sy: .78 })
        .key(at(10, .8), { x: 0, r: 7, sy: 1.03 }).key(tl.len, { x: 0, r: 0, sy: 1 });
      tl.cue(at(9), () => VX_SOUND.play('snap')).cue(at(10, .4), () => VX_SOUND.play('giggle'));
      const view = frameTwo(home.x - .52 * vH, eX + .62 * eH);
      tl.cam(0, wide).cam(at(6), view).cam(H0, { ...view, z: view.z * 1.07, cx: view.cx + .1 * vH }, 'out').cam(at(9), view).cam(tl.len, wide);
      draw = (s, st, f) => {
        const p = prog(s, st), ank = { x: eX + E.x * eH * .25, y: eY - .085 * eH }, g = VX_GROW.stitch;
        const hug = vxClamp(shape.half(.08) / .085, .8, 1.5);
        if (f >= 4 && f <= 9) {
          const r = row('ast', f), poke = f <= 6 ? pokes[f - 4] : 0, shown = f > 6 || s >= poke;
          const n = shown ? r[0] : r[0] - 1;
          if (n >= 1) {
            const since = f <= 6 ? (shown ? s - poke : 999) : s - st.at, popk = 1 + .28 * Math.exp(-Math.max(0, since) / 45);
            const k = row('ast', 3 + n)[3] * eU * g * hug * (f > 6 ? pulse(p) : popk);
            both('ast', n, ank.x, ank.y, k);
          }
        }
        if (HANDS[f]) {
          const h = HANDS[f], hx = home.x + h[0] * U, hy = home.y + h[1] * U;
          if (f <= 6) {                            // kim lao từ tay xuống cổ chân rồi đâm ra vào từng mũi
            const go = VX_EASE.in(vxClamp((s - at(4, .05)) / (pokes[0] - at(4, .05))));
            const side = f === 4 ? -1 : f === 5 ? 1 : -1, dig = Math.abs(Math.sin(Math.PI * vxClamp((s - st.at) / (pokes[f - 4] - st.at || 1))));
            const tip = { x: ank.x + side * .1 * eH * (f === 4 ? 1 : dig * 1.6 + .2), y: ank.y + .02 * eH - (f === 4 ? 0 : .16 * eH * dig) };
            const tail = { x: vxLerp(hx + 20 * U, tip.x - .33 * eH, go), y: vxLerp(hy, tip.y - .3 * eH, go) };
            const n = f - 3, ang = vxLerp(8, 41, go), k = .3 * eU * 1.15;
            thread(F, go < .98 ? 2 : 1, hx, hy, tail.x, tail.y, U * .5);
            put(F, 'an', n, 0, tail.x, tail.y, k, k, f === 4 ? ang + 14 : f === 5 ? ang + 4 : ang - 10);
          } else if (f <= 8) thread(F, 4, hx, hy, ank.x - .05 * eH, ank.y - .03 * eH, U * .62);
        }
        if (f >= 7 && f <= 10) {
          const r = row('ab', f), k = r[3] * eU * VX_GROW.splash * PH * (f === 7 ? 1.35 : 1) * pulse(p);
          put(F, 'ab', r[0], 0, eX - .06 * eH, eY + .03 * eH, k);
        }
        put(F, 'v1', f, 0, home.x, home.y, row('v1', f)[3] * U);
      };
    }

    /* ================= ĐÔI RỐI NGHỊCH ================= */
    if (move === 'dt2') {
      const P = pace;
      [P, P * 1.05, P * 1.25, P * 1.1, P * 1.1, P * 1.1, P, P * 1.15, P * 1.15, P * 1.15, P * 1.2, P * 1.6].forEach((ms, i) => tl.add(i + 1, ms));
      const at = (f, p = 0) => tl.frame(f) + p * tl.steps[f - 1].ms;
      const u = U * 1.06, near = eX - 350 * u;     // Vexor dắt hai con rối chạy tới vừa tầm
      const gap = home.x - near;
      tl.cue(at(1, .3), () => VX_SOUND.play('wood')).cue(at(3), () => VX_SOUND.play('giggle')).cue(at(4), () => VX_SOUND.play('run')).cue(at(5, .4), () => VX_SOUND.play('hug'));
      const H0 = at(7) + 30;
      hit(H0, VX_STOP.dt2, 'boot', 0, 15, 1, 46);
      const L = Math.max(-.1, lieX);
      tl.key(at(5, .2), { r: 0, sy: 1 }).key(at(5, .7), { r: -9, sy: .97 }).key(at(6, .3), { r: 7, sy: 1 }).key(at(6, .9), { r: -4 })
        .key(at(7), { r: -4, x: 0, y: 0 }).key(H0, { r: 13, x: .02 }, 'out').key(at(8, .5), { r: 50, x: L * .45, y: .04 }, 'lin')
        .key(at(9, .4), { r: 84, x: L * .85, y: LY }, 'in').key(at(9, .9), { r: 79, y: LY + .02 }, 'out').key(at(10, .4), { r: 84, x: L, y: LY }, 'in')
        .key(at(11, .2), { r: 82, x: L, y: LY }).key(at(12, .5), { r: 0, x: 0, y: 0 });
      tl.cue(at(9, .4), () => { VX_SOUND.play('hug'); }).shake(at(9, .4), 6, 1).cue(at(12), () => VX_SOUND.play('clap'));
      const viewA = frameTwo(home.x - .5 * vH, eX + .5 * eH), viewB = frameTwo(near - .5 * vH, Math.min(W, eX + (L + 1) * eH));
      tl.cam(0, wide).cam(at(4, .5), viewA).cam(at(7),  { ...viewB, z: Math.min(1.5, viewB.z * 1.12), cx: viewB.cx - .15 * vH }).cam(at(9), viewB).cam(at(10, .3), viewB).cam(tl.len, wide);
      draw = (s, st, f) => {
        const p = prog(s, st);
        // cả nhóm chạy tới trong khung 4-5, chạy về trong khung 11-12 (không dịch chuyển tức thời)
        const go = VX_EASE.io(vxClamp((s - at(3, .55)) / (at(5, .55) - at(3, .55)))), home2 = VX_EASE.io(vxClamp((s - at(10, .75)) / (at(12, .55) - at(10, .75))));
        const off = gap * (1 - go + home2);
        const lunge = 56 * u * (f === 7 ? VX_EASE.out(Math.min(1, p * 3 + .3)) : f === 8 ? 1 - VX_EASE.io(p) : 0);
        const vx = near + off + lunge, hop = (go > 0 && go < 1) || (home2 > 0 && home2 < 1) ? Math.abs(Math.sin((go + home2) * Math.PI * 3)) * 5 * U : 0;
        const r = row('br', f), bx = eX + (r[1] - 600) * u + off, by = home.y + (r[2] - 464) * u;
        const two = VX_DATA.g.br[r[0] - 1].length > 1;
        if (two) put(B, 'br', r[0], 0, bx, by, r[3] * u, r[4] * u);
        if (f >= 7 && f <= 10) {
          const w = row('bk', f), k = w[3] * eU * VX_GROW.kick * PH * (f === 7 ? 1.45 : 1) * pulse(p), hp = bodyPt(0, .42);
          const cx = f === 7 ? eX + .12 * eH : Math.max(hp.x, eX) + 54 * eU * VX_GROW.kick * PH * .8;
          put(F, 'bk', w[0], 0, cx, eY - .36 * eH, k);
        }
        put(F, 'v2', f, 0, vx, home.y - hop, row('v2', f)[3] * U);
        put(F, 'br', r[0], two ? 1 : 0, bx, by - (two ? 0 : hop), r[3] * u, r[4] * u);
      };
    }

    /* ================= BÚP BÊ THẾ MẠNG ================= */
    if (move === 'lk') {
      const P = pace, slow = { 1: 1.1, 5: 1.1, 7: 1.3, 8: 1.7, 11: 1.35, 12: 1.1, 13: 1.5, 16: 1.1, 18: 1.2, 20: 2, 21: 1.7, 25: 1.3, 26: 2.2, 27: .9, 30: .9, 33: .9, 34: 1.3, 38: 1.2, 39: 4.4, 40: 3, 41: 1.6, 42: 1.5, 43: 1.5, 44: 1.4, 45: 1.5, 46: 1.5, 47: 1.5, 48: 2.2 };
      for (let f = 1; f <= 48; f++) tl.add(f, P * (slow[f] || 1));
      const at = (f, p = 0) => tl.frame(f) + p * tl.steps[f - 1].ms, LAG = 40;
      const view = frameTwo(home.x - .5 * vH, eX + .62 * eH), tight = (dx, z) => ({ ...view, z: Math.min(1.6, view.z * z), cx: view.cx + dx * vH });
      const snd = (f, n, k, p = 0) => tl.cue(at(f, p), () => VX_SOUND.play(n, k));
      snd(1, 'pour'); snd(7, 'breath'); snd(14, 'twist'); snd(20, 'lift'); snd(26, 'needle'); snd(29, 'needle'); snd(32, 'needle'); snd(35, 'lift'); snd(40, 'fall', 0, .05); snd(46, 'dust');
      // búp bê tỉnh dậy thì đối thủ cũng giật mình, cứng người
      tl.kick(at(8, .25) + LAG, { y: .05, r: 5, len: 150, per: 55 }).shake(at(8, .25) + LAG, 3);
      // BÚNG
      const h1 = at(12, .15) + LAG, far = vxClamp(room4 / eH - .5, .12, .8);
      hit(h1, VX_STOP.flick, 'flick', 0, 16, .14, 34);
      tl.key(at(9), { x: 0, r: 0, y: 0, pv: 0 }).key(h1, { x: .04, r: 10 }, 'out').key(at(13, .25), { x: far, r: 34, y: .16, pv: .3 }, 'out3')
        .key(at(13, .6), { x: far, r: 30, y: .08 }).key(at(14, .6), { x: -.06, r: -8, y: 0, pv: 0 }, 'in').key(at(15, .1), { x: 0, r: 0 });
      tl.cue(at(13, .65), () => VX_SOUND.play('taut'));
      tl.key(at(14), { L: 0 }).key(at(16, .5), { L: .55 }).key(at(19, .4), { L: 1 }).key(tl.len - 170, { L: 1 }).key(tl.len, { L: 0 });
      // VẶN
      const h2 = at(17) + LAG;
      hit(h2, VX_STOP.twist, 'wring', 0, 10, .12, 32);
      tl.key(at(15, .2), { y: 0, sx: 1 }).key(at(16, .5), { y: .2, sx: -.86, pv: .5 }).key(h2, { y: .24, sx: .85, sy: 1.06, r: 0 }, 'in')
        .key(at(18, .4), { sx: -.9, r: 6 }).key(at(19, .4), { sx: 1.04, sy: .98, r: -4 }, 'out').key(at(19, .95), { sx: 1, sy: 1, r: 0, y: .22 });
      // XÓC: lộn đầu xuống, treo bằng cổ chân
      const topRoom = (eY - H * .02) / eH, ankle = [1.06, 1.16, 1.34, 1.14, 1.36, 1.1].map(v => Math.min(v, topRoom - .04) - .5 - .46);
      const h3 = at(22) + LAG, h4 = at(24) + LAG;
      hit(h3, VX_STOP.shake, 'rattle', 0, 11, .11, 32, 1); hit(h4, VX_STOP.shake, 'rattle', 1, 13, .11, 32, 1);
      tl.key(at(20), { r: 0, y: .22 }).key(at(21, .75), { r: 180, y: ankle[1] }).key(h3, { y: ankle[2] }, 'out').key(at(23, .5), { y: ankle[3] }, 'in')
        .key(h4, { y: ankle[4] }, 'out').key(at(25, .5), { r: 180, y: ankle[5] });
      tl.kick(h3, { r: 12, len: 260, per: 70 }).kick(h4, { r: -12, len: 260, per: 70 });
      // GHIM: lật đứng lại, vẫn lơ lửng
      tl.key(at(26, .9), { r: 360, y: .12 });
      [[28, 30, -.11], [31, -30, .11], [34, 0, 0]].forEach(([f, r, x], i) => {
        const h = at(f) + LAG;
        hit(h, VX_STOP.pin, 'pin', i, 9, .08, 30, i === 2 ? 1 : 0);
        tl.key(at(f), { r: 360, x: 0, y: .12 }).key(h + 40, { r: 360 + r * .75, x, y: i === 2 ? .02 : .1 }, 'out').key(at(f + 1, .7), { r: 360, x: 0, y: .12 });
      });
      // THẢ: kéo lên thật cao, im lặng, rồi rơi thẳng
      const zUp = vxClamp(view.z * .84, 1.02, 1.16), camUp = { z: zUp, cx: view.cx, cy: H - H / zUp / 2 };
      const high = vxClamp((eY - (H - H / zUp) - H * .115 / zUp) / eH - 1, .18, .72), h5 = at(41) + LAG;
      tl.key(at(35, .2), { r: 360, y: .12 }).key(at(38, .9), { y: high, r: 352 }).key(at(40, .12), { y: high + .02, r: 363, sy: 1 }).key(h5 - 12, { y: 0, r: 360, sy: 1.06 }, 'in').key(h5, { sy: .7, y: 0 }, 'lin');
      hit(h5, VX_STOP.drop, 'slam', 0, 20, .14, 38, 1);
      // KẾT: dẫm gót, nổ mực, nảy lên rồi ngã xuống
      const h6 = at(44) + LAG, L = Math.max(-.1, lieX);
      tl.key(at(41, .4) + LAG, { sy: .72, r: 360, pv: .5 }).key(at(42, .6), { sy: 1, r: 360 + 82, y: LY - .5, x: L * .4 }).key(h6, { r: 360 + 82, y: LY - .5, x: L * .4 });
      hit(h6, VX_STOP.stomp, 'stomp', 0, 24, 1, 50);
      tl.key(at(44, .95) + LAG, { y: .3, r: 360 + 128, x: L * .7 }, 'out').key(at(46, .15), { y: LY - .5, r: 360 + 84, x: L }, 'in').key(at(46, .6), { y: LY - .46 }, 'out').key(at(47), { y: LY - .5 }, 'in')
        .key(tl.len, { y: LY - .5, r: 360 + 84, x: L });
      tl.shake(at(46, .15), 7, 1);
      tl.cam(0, wide).cam(at(6), view).cam(at(8), tight(-.1, 1.05)).cam(at(12), view).cam(h1 + 10, tight(.12, 1.06), 'out').cam(at(15), view)
        .cam(h3, { ...view, cy: view.cy - .04 * H }).cam(at(26), view).cam(at(34), tight(.1, 1.05))
        .cam(at(37), camUp).cam(at(39, .95), { ...camUp, z: zUp * 1.03 }).cam(h5, { ...view, cy: H }, 'in').cam(at(43), tight(.02, 1.05)).cam(h6 + 10, { ...view, z: Math.max(1.05, view.z * .93) }, 'out').cam(at(46), view).cam(tl.len, wide);
      draw = (s, st, f) => {
        const p = prog(s, st), ga = f >= 41 ? 1 : 0;
        const r = row('ct', f);
        if (r) {                                   // chỉ tím nối tay cô với đối thủ suốt đoạn điều khiển
          const hx = home.x + (r[1] - 190) * U, hy = home.y + (r[2] - 464) * U, c = bodyPt(0, f >= 20 && f <= 25 ? .6 : .7);
          const taut = [12, 17, 22, 24, 28, 31, 34].includes(f) ? 3 + (f % 2) : r[0];
          const side = bodyPt(-shape.half(.7) * .5, f >= 20 && f <= 25 ? .6 : .7), end = side.x < c.x ? side : c;
          const grow = f === 8 ? VX_EASE.out(vxClamp(p * 2.5)) : 1;
          thread(B, taut, hx, hy, vxLerp(hx, end.x, grow), vxLerp(hy, end.y, grow), U * .72);
        }
        if (f >= 9 && f <= 14) {                   // bàn tay mực khổng lồ
          const w = row('cf', f), head = bodyPt(0, .9), slide = f <= 11 ? (1 - VX_EASE.out(vxClamp((s - at(9)) / (at(11) - at(9))))) * .55 * eH : 0;
          const k = w[3] * eU * VX_GROW.hand * PH * pulse(p), hx = f <= 12 ? eX : vxLerp(eX, head.x, .35);
          put(F, 'cf', w[0], 0, hx - .02 * eH - slide + (f === 12 ? .1 * eH : 0), eY - .86 * eH, k, k, 0, { a: f === 14 ? 1 - p : 1 });
        }
        if (f >= 14 && f <= 19) {
          const w = row('cw', f), c = bodyPt(0, .52), fat = vxClamp(shape.half(.55) / .13, .95, 1.5), k = w[3] * eU * VX_GROW.twist;
          const spin = Math.sin(s / 60) * 4;
          both('cw', w[0], c.x, c.y, k * fat * pulse(p), k * 1.08, spin);
        }
        if (f >= 20 && f <= 25) {
          const w = row('cu', f), c = bodyPt(0, f === 20 ? vxLerp(.3, .07, p) : .07), k = w[3] * eU * VX_GROW.rope;
          const reach = Math.max(k, (c.y + 30) / 560); // dây luôn kéo tới tận mép trên sân
          both('cu', w[0], c.x, c.y, k, reach);
        }
        if (f >= 26 && f <= 35) {                  // ba cây kim: cây nào cắm rồi thì ở lại
          for (let i = 0; i < 3; i++) {
            const f0 = 26 + i * 3;
            if (f < f0) continue;
            const ff = Math.min(f, f0 + 2), w = row('cp', ff), k = w[3] * eU * VX_GROW.pin * PH;
            const drop = f === f0 ? 1 - VX_EASE.in3(p) : 0, spread = [-.2, .2, 0][i];
            put(F, 'cp', w[0], 0, eX + spread * eH + [-1, 1, 0][i] * drop * .5 * eH, eY + .03 * eH - drop * 1.0 * eH, k, k, 0, { a: f === 35 ? 1 - p : Math.min(1, 1.6 - drop * .8) });
          }
        }
        if (f >= 40 && f <= 41) {                  // cột mực đổ xuống cùng lúc đối thủ rơi
          const fall = f === 40 ? p : 1, feet = bodyPt(0, 0), n = f === 41 ? 6 : 1 + Math.min(4, Math.floor(Math.max(0, fall - .25) / .15)), k = .25 * eU * VX_GROW.column * PH;
          if (f === 41 || fall > .22) put(F, 'cd', n, 0, eX, f === 41 ? eY + .02 * eH : feet.y - .1 * eH, k * 1.1, k * 1.25);
        }
        if (ga) {
          const w = row('cb', f), k = w[3] * eU * (f < 44 ? 1.25 : VX_GROW.burst * PH) * (f === 44 ? 1.12 : 1) * pulse(p), c = f < 44 ? eX : bodyPt(0, .5).x;
          put(F, 'cb', w[0], 0, vxLerp(eX, c, .6), eY + .04 * eH, k, k, 0, { a: f === 48 ? 1 - p * p : 1 });
        }
        put(F, 'v3', f, 0, home.x, home.y, row('v3', f)[3] * U);
      };
    }

    /* ================= ĐÊM DIỄN CUỐI CÙNG ================= */
    const R = W / 960, RY = H / 540, TS = .8;       // sân mẫu -> màn hình; người trong nhà hát thu còn 80% để đôi tay rối thật to
    if (fin) {
      const P = pace, big = TS * 340 * R * vxClamp(eH / vH, .84, 1.02), Z = big / eH, vT = TS * R, FLOOR = 464 * RY;
      const ezT = big / 340;                       // px trên mỗi px sân mẫu của hiệu ứng ôm đối thủ trong nhà hát
      const stage = { X: 585 * R, Y: FLOOR, Z }, stage2 = { X: 560 * R, Y: FLOOR, Z };
      const C = (o, f, ms, extra) => tl.add(f, ms, { ...o, ...extra });
      /* --- 1. Mở màn: lên dây cót giữa sân đấu, màn nhung khép lại trước mặt, mở ra đã là nhà hát --- */
      const ARENA = { arena: 1 };
      [1, 2, 3].forEach(f => C(ARENA, f, P * 1.35));
      tl.name('close');
      for (let i = 1; i <= 8; i++) C(ARENA, i < 3 ? 4 : 5, i === 8 ? 230 : 70, { cur: ['dong', i] });
      tl.name('open');
      for (let i = 1; i <= 8; i++) C({}, i < 3 ? 5 : 6, i === 1 ? 120 : 80, { cur: ['mo', i] });
      const MO = { cur: ['mo', 8] };
      tl.name('face1'); C(MO, 6, 780);
      tl.name('bow'); [7, 8, 9, 10].forEach((f, i) => C(MO, f, i === 3 ? P * 2.6 : P * 1.35));
      /* --- 2. Thả dây --- */
      tl.name('hands'); for (let f = 11; f <= 14; f++) C(MO, f, P);
      tl.name('tie'); for (let f = 15; f <= 17; f++) C(MO, f, P * 1.6);
      tl.name('lift'); C(MO, 18, P * 1.5).add(19, P * 1.4, MO).name('taut').add(20, P * 2.6, MO);
      /* --- 3. Khiêu vũ --- */
      tl.name('dance'); for (let f = 21; f <= 31; f++) C(MO, f, P * 1.15);
      tl.name('toss'); C(MO, 32, P * 4);
      /* --- 4. Soi gương: Vexor ngồi gảy tay, bản sao đánh --- */
      tl.name('mirror');
      [33, 34, 35, 33, 36, 37, 38, 36, 37, 39, 40, 41, 36, 37, 38, 39, 37, 40, 41, 36, 41, 42].forEach(f => C(MO, f, P * 1.32));
      const mirrorMs = tl.len - tl.mark.mirror;
      /* --- 5. Cắt dây --- */
      tl.name('cut'); for (let f = 43; f <= 52; f++) C(MO, f, P * 1.25);
      tl.name('hush'); C(MO, 53, 650);
      tl.name('face2'); C(MO, 54, 800);
      tl.name('snip'); C(MO, 55, P * 1.2).add(56, P * 2, MO);
      /* --- 6. Hạ màn --- */
      tl.name('sink'); C(MO, 57, P * 5).add(58, P * 4, MO).add(59, P * 3, MO);
      tl.name('fall'); for (let i = 1; i <= 8; i++) C({}, i < 4 ? 59 : 60, i === 8 ? 420 : 62, { cur: ['dong', i] });
      tl.name('doll'); C({ cur: ['dong', 8] }, 61, P * 3);
      tl.name('face3'); C({ cur: ['dong', 8] }, 62, 820);
      tl.name('reveal'); [1, 2, 3].forEach(i => C({ cur: ['he', i] }, 62 + i, P * 1.3));
      const HE = { cur: ['he', 4] };
      tl.name('drop'); for (let f = 66; f <= 69; f++) C(HE, f, P * 1.35);
      tl.name('split'); C(HE, 70, P * 2).name('burst').add(71, P * 2.4, HE);
      tl.name('slump'); C(HE, 72, 620);
      tl.name('leave'); C(HE, 72, 650);

      const M = (n, plus) => tl.at(n, plus), cue = (n, plus, s, k) => tl.cue(M(n, plus), () => VX_SOUND.play(s, k));
      cue(0, 60, 'crank'); cue('close', 0, 'curtain'); cue('close', 480, 'thudcurtain'); cue('open', 40, 'curtain'); cue('face1', 0, 'card'); cue('face1', 260, 'giggle');
      for (let i = 0; i < 4; i++) cue('bow', i * 120, 'lamp');
      tl.cue(M('bow', 200), () => VX_SOUND.waltz.start());
      cue('hands', 0, 'loom');
      const order = [3, 5, 1, 6, 0, 7, 2, 4], tieAt = order.map((_, i) => M('tie', 40 + i * 52));    // vai, khuỷu, cổ tay, đầu gối
      order.forEach((_, i) => cue(tieAt[i], 60, 'tie', i));
      /* các cú trúng */
      const h1 = M('taut', 20), h2 = M('toss', 60);
      hit(h1, VX_STOP.lift, 'strings', 0, 10, .12, 34, 1);
      hit(h2, VX_STOP.toss, 'toss', 0, 11, .12, 34);
      // bản sao: khung 1-27 trải đều trên cảnh gương, khung trúng 11 (đấm), 16 (đá xoay), 21 (húc vai)
      const dbl = []; { let x = M('toss', P * 1.6); const dur = { 3: 1.2, 5: 1.1, 11: 1.6, 16: 1.7, 21: 1.9, 24: 2.4, 25: 1.2, 26: 1.2, 27: 1.6 }; const unit = (M('mirror') + mirrorMs - x) / Array.from({ length: 27 }, (_, i) => dur[i + 1] || 1).reduce((p, c) => p + c, 0); for (let i = 1; i <= 27; i++) { dbl.push(x); x += unit * (dur[i] || 1); } dbl.push(x); }
      cue(dbl[0], 0, 'rise'); cue(dbl[23], 0, 'applause'); cue(dbl[24], 0, 'melt');
      const blows = [[11, VX_STOP.punch, .10, 11], [16, VX_STOP.kick, .12, 14], [21, VX_STOP.ram, .14, 18]].map(([n, ms, part, sh], i) => { const x = dbl[n - 1] + 25; hit(x, ms, 'punch', i, sh, part, 32 + i * 5); return x; });
      tl.blows = blows.map(x => x);
      /* cắt: mỗi nhát mất dây, đối thủ rũ thêm một nấc */
      const c0 = M('cut'), cf = P * 1.25, snips = [c0 + cf * 3, c0 + cf * 6, c0 + cf * 9.2];
      cue('cut', 40, 'shears');
      snips.forEach((x, i) => { tl.cue(x, () => VX_SOUND.play('snip', i)).shake(x, 6).stop(x, 70); });
      tl.cue(snips[0], () => VX_SOUND.waltz.slow(1.35)).cue(snips[1], () => VX_SOUND.waltz.slow(1.9)).cue(M('hush', -40), () => VX_SOUND.waltz.stop());
      cue('face2', 0, 'card'); cue('face2', 480, 'shears');
      const h3 = M('snip', P * 1.2 + 30);
      hit(h3, VX_STOP.snip, 'last', 0, 15, .16, 40);
      cue('sink', 0, 'hinge'); cue('sink', 380, 'sink'); cue('fall', 0, 'curtain'); cue('fall', 420, 'thudcurtain');
      tl.cue(M('fall', 330), () => { vxSay('fin', 'vexor#' + a); shout(a, '“Hạ màn.”', 1); });
      cue('doll', 60, 'tie', 2); cue('doll', 190, 'tie', 4); cue('face3', 0, 'card'); cue('face3', 350, 'giggle'); cue('reveal', 0, 'curtain'); cue('drop', 0, 'grow');
      const h4 = M('burst', 20);
      hit(h4, VX_STOP.burst, 'burst', 0, 20, 1, 50);
      cue('slump', 120, 'applause');

      /* --- đối thủ --- */
      const swap = M('open') - 2, under = M('fall', 480), lift = .115;
      tl.key(swap - 1, { X: eX, Y: eY, Z: 1 }).key(swap, stage, 'lin')
        .key(M('bow', 300), { r: 0 }).key(M('bow', 520), { r: -4 }).key(M('hands', 120), { r: 4 }).key(M('tie'), { r: 0, pv: .7, y: 0 })
        .key(M('lift', 30), { y: 0, r: 0 }).key(M('taut', -20), { y: lift * .7, r: 7 }).key(h1, { y: lift * 1.35, r: -3 }, 'out').key(M('dance'), { y: lift, r: 2, pv: 1.25 });
      tl.key(M('dance'), { D: 0 }).key(M('dance', 220), { D: 1 }).key(M('toss', -120), { D: 1 }).key(M('toss'), { D: 0 });   // rối nhảy theo dây
      tl.key(M('hands', 60), { L: 0 }).key(M('tie', 260), { L: 1 }).key(tl.len - 200, { L: 1 }).key(tl.len - 40, { L: 0 });
      tl.kick(h1, { r: 9, y: .03, len: 320, per: 95 });
      tieAt.forEach((x, i) => tl.kick(x + 60, { r: i % 2 ? 2.4 : -2.4, len: 110, per: 40 }));
      // khiêu vũ: nghiêng, xoay, ngả theo Vexor; vị trí trên sân trượt nhẹ
      [[21, 3, 575, 1], [23, -8, 585, 1], [25, 6, 596, 1], [26, 9, 590, .2], [27, 4, 575, -1], [28, -7, 560, -1], [29, 6, 560, .25], [30, 17, 572, 1], [31, -6, 592, 1]]
        .forEach(([f, r, x]) => tl.key(tl.frame(f) + P * .6, { r, X: x * R }));
      [[26, -1], [29, 1]].forEach(([f, sx]) => tl.key(tl.frame(f) + P * .45, { sx: -sx }).key(tl.frame(f) + P * .45 + 85, { sx }, 'lin'));
      tl.key(M('toss'), { r: -6, X: 596 * R }).key(h2, { r: -13, X: 600 * R }, 'out').key(h2 + 240, { r: -27, X: 622 * R }, 'out').key(h2 + 560, { r: 12, X: 590 * R }).key(h2 + 820, { r: -5, X: 585 * R }).key(h2 + 1020, { r: 0 });
      blows.forEach((x, i) => {
        const k = [11, 17, 26][i], g = Math.min(700, (blows[i + 1] || x + 730) - 30 - x);      // đung đưa tắt hẳn trước đòn sau
        tl.key(x - 30, { r: 0, x: 0 }).key(x, { r: k * .2, x: -.01 }, 'in').key(x + g * .3, { r: k, x: -.03 * (i + 1) }, 'out').key(x + g * .62, { r: -k * .35, x: 0 }).key(x + g * .84, { r: k * .1 }).key(x + g, { r: 0 });
      });
      tl.key(snips[0], { r: 0, y: lift, sy: 1 }).key(snips[0] + 130, { r: 8, y: lift * .86 }, 'back').key(snips[1], { r: 7 }).key(snips[1] + 140, { r: -11, y: lift * .7 }, 'back')
        .key(snips[2], { r: -10, y: lift * .7 }).key(snips[2] + 170, { r: 19, y: lift * .5 }, 'back').key(M('hush', 420), { r: 13 }).key(M('face2'), { r: 16 }).key(h3, { r: 15, y: lift * .5 });
      tl.key(M('sink', 30), { r: 4, y: .02, pv: .5 }, 'in').key(M('sink', 190), { r: 0, y: 0 }, 'in').key(M('sink', P * 11.4), { y: -1.14, r: -3 }, 'lin');
      tl.key(under, { X: stage.X, o: 1, y: -1.14 }).key(under + 1, { ...stage2, o: 0, y: 0, r: 0, pv: 0, sy: .7 }, 'lin')
        .key(M('split', P * .25), { o: 0, sy: .55, r: -16 }).key(M('split', P * .9), { o: 1, sy: .7, r: -18, y: 0 }).key(h4, { sy: .7, r: -18 })
        .key(M('burst', 190), { sy: .92, r: -22 }, 'out').key(M('slump', 60), { sy: 1, r: -86, y: LY }, 'in').key(M('slump', 170), { r: -80, y: LY + .02 }, 'out').key(M('slump', 280), { r: -86, y: LY }, 'in')
        .key(M('leave'), { ...stage2 }).key(tl.len - 60, { X: eX, Y: eY, Z: 1 });
      tl.shake(M('slump', 60), 7, 1);

      /* --- camera nhà hát --- */
      const on = (x, y, z) => ({ cx: x * R, cy: y * RY, z });
      tl.cam(0, wide).cam(M('close'), { z: 1.16, cx: home.x + .35 * W * .5, cy: H * .56 }).cam(swap - 1, { z: 1.16, cx: home.x + .35 * W * .5, cy: H * .56 }).cam(swap, wide, 'lin')
        .cam(M('hands'), wide).cam(M('tie'), on(585, 250, 1.06)).cam(h1, on(585, 250, 1.1), 'out').cam(M('dance', 200), on(560, 290, 1.12)).cam(M('toss', 400), on(560, 285, 1.08))
        .cam(M('mirror', 300), wide).cam(blows[0], on(560, 290, 1.04)).cam(blows[1], on(560, 290, 1.08)).cam(blows[2], on(560, 290, 1.13)).cam(dbl[24], wide)
        .cam(M('hush'), on(470, 290, 1.14)).cam(M('hush', 620), on(500, 280, 1.22)).cam(M('snip'), on(530, 290, 1.12)).cam(M('sink', 300), on(570, 320, 1.1)).cam(M('fall'), wide)
        .cam(M('reveal'), wide).cam(M('split'), on(520, 310, 1.08)).cam(h4 + 10, on(530, 320, 1.14), 'out').cam(M('slump', 300), wide).cam(tl.len, wide);

      const DANCE = { 21: 300, 22: 372, 23: 432, 24: 478, 25: 545, 26: 625, 27: 700, 28: 706, 29: 648, 30: 462, 31: 395, 32: 319 };
      const vxX = f => DANCE[f] ?? (f >= 43 && f <= 56 ? [300, 310, 322, 334, 346, 358, 370, 382, 392, 400, 408, 392, 388, 372][f - 43] : T[f - 1].v4[1]);
      const steps = tl.steps, HANDY = 112 * RY;
      const FR_X = [-.36, -.29, -.15, -.065, .055, .155, .28, .365];   // lỗ buộc dây trên thanh chữ thập, từ trái sang phải
      const byX = [0, 1, 2, 3, 4, 5, 6, 7];        // thứ tự khớp từ trái sang phải
      const JOINT = [[-.9, .5, .9], [-.85, .64], [-.55, .28], [-.62, .8], [.55, .28], [.62, .8], [.85, .64], [.9, .5]].map(([m, h]) => [m * shape.half(h), h]);
      const REST = VX_DATA.j.tie[5];
      const cutBy = [[4, 2], [1, 6, 5], [0, 7]];    // nhát 1: đầu gối, nhát 2: khuỷu và một vai, nhát 3: hai cổ tay -> còn đúng một sợi
      const cutTime = {}; cutBy.forEach((l, i) => l.forEach(j => { cutTime[j] = snips[i]; })); cutTime[3] = h3;
      // có rối khớp: dây buộc đúng cổ tay, khuỷu, vai, gối thật (trái = phía hướng về Vexor = tay chân gần)
      const RIGJ = ['wristB', 'elbowB', 'kneeB', 'shoulderB', 'kneeA', 'shoulderA', 'elbowA', 'wristA'];
      const rigJoint = j => {
        if (!rig || E.L < .05) return null;
        const v = rig.pt(RIGJ[j]);
        if (!v) return null;
        const r = field.getBoundingClientRect(), z = r.width / W || 1;
        return { x: loc((v.x - r.left) / z), y: (v.y - r.top) / z };
      };
      const ropes = (s, barX, barY, hk, c = B) => {   // dây và cúc: mỗi sợi đi từ thanh chữ thập tới đúng khớp trên người
        const im = (l) => pic('tie', 6, l), bi = im(0), bt = im(1);
        if (s < tieAt[0] - 10 || !bi || !bt) return;
        const [bimg, be] = bi, [timg, te] = bt, w = ezT * .27 / .75 * VX_GROW.strings * (W < 520 ? 1.3 : 1);
        byX.forEach(j => {
          const i = order.indexOf(j), born = vxClamp((s - tieAt[i]) / 70), gone = s - cutTime[j];
          if (born <= 0) return;
          const d = rigJoint(j) || bodyPt(JOINT[j][0] * Math.sign(E.sx || 1), JOINT[j][1]), x0 = barX + FR_X[j] * hk, y0 = barY;
          const src = REST[j], sway = Math.sin(s / 140 + j) * 1.2;
          let x1 = vxLerp(x0, d.x, born), y1 = vxLerp(y0, d.y, born);
          if (gone > 0) {                          // sợi bị cắt co giật lên
            if (gone > 900) return;
            const keep = vxLerp(1, .22, VX_EASE.out3(vxClamp(gone / 240)));
            x1 = x0 + (d.x - x0) * keep + Math.sin(gone / 42) * 16 * R * Math.exp(-gone / 260); y1 = y0 + (d.y - y0) * keep;
          }
          const len = Math.hypot(x1 - x0, y1 - y0), ang = Math.atan2(y1 - y0, x1 - x0) - Math.PI / 2;
          c.save();
          c.globalAlpha *= gone > 500 ? 1 - (gone - 500) / 400 : 1;
          c.translate(x0, y0); c.rotate(ang + sway * .002);
          const kx = bimg.width / be[0], ky = bimg.height / be[1];
          c.drawImage(bimg, (src[0] - 11 - be[2]) * kx, 0, 22 * kx, (src[1] - 19 - be[3]) * ky, -11 * w, 0, 22 * w, len);
          c.restore();
          if (c === B && born >= 1 && gone <= 0) {
            const popk = 1 + .5 * Math.exp(-(s - tieAt[i] - 70) / 60), sz = 27, fat = W < 520 ? 1.5 : 1;
            const tx = timg.width / te[0], ty = timg.height / te[1];
            F.save();
            F.translate(d.x, d.y); F.rotate(E.r * Math.PI / 180); F.scale(w * .95 * popk * fat, w * .95 * popk * fat);
            F.drawImage(timg, (src[0] - sz - te[2]) * tx, (src[1] - sz - te[3]) * ty, sz * 2 * tx, sz * 2 * ty, -sz, -sz, sz * 2, sz * 2);
            F.restore();
          }
        });
      };
      const faceAt = [['face1', 1, 780], ['face2', 2, 800], ['face3', 3, 820]].map(([n, i, ms]) => [M(n), i, ms]);

      draw = (s, st, f) => {
        const p = prog(s, st), inArena = !!st.arena, leave = s >= M('leave') ? VX_EASE.io(vxClamp((s - M('leave')) / 520)) : 0, see = 1 - leave;
        if (inArena) {                             // sân đấu tối dần
          B.fillStyle = 'rgba(9,4,20,' + (.72 * vxClamp(s / M('close'))).toFixed(3) + ')';
          B.fillRect(0, 0, W, H);
          if (st.cur) put(F, 'dong', st.cur[1], 0, W / 2, H / 2, W / 1672, H / 941, 0);
          const k = row('v4', f)[3] * U;
          const save = st.cur && st.cur[1] > 4;
          if (!save) {
            // Vexor đứng sau màn khi màn khép: vẽ cô trước rồi phủ màn lên
            F.clearRect(0, 0, W, H);
            put(F, 'v4', f, 0, home.x, home.y, k);
            if (st.cur) put(F, 'dong', st.cur[1], 0, W / 2, H / 2, W / 1672, H / 941, 0);
          }
          return;
        }
        /* phía sau đối thủ */
        B.save(); F.save();
        B.globalAlpha = see; F.globalAlpha = see;
        put(B, 'bg', 1, 0, W / 2, H / 2, W / 1670, H / 940);
        const lampOn = vxClamp(Math.floor((s - M('bow')) / 120) + 1, 0, 4), litUntil = M('snip');
        if (lampOn >= 2 && s < litUntil) {
          const n = Math.min(3, lampOn - 1);
          put(B, 'spot', n, 0, E.X, 232 * RY, .68 * R, .66 * RY, 0, { a: .82 });
        }
        if (st.cur[0] === 'he') put(B, 'he', st.cur[1], 0, W / 2, H / 2, W / 1672, H / 941);
        const sinkT = s - M('sink'), sunk = s >= M('sink') && s < M('reveal');
        if (s >= M('snip', P * .6) && s < M('reveal')) {     // cửa sập dưới chân đối thủ
          const n = vxClamp(1 + Math.floor((s - M('snip', P * .6)) / 120), 1, 4);
          put(B, 'trap', n, 0, stage.X, FLOOR + 6 * RY, .2 * ezT * 1.25, .2 * ezT * 1.05);
        }
        const poolN = sunk ? (sinkT < P * 10.5 ? 1 + Math.floor(sinkT / (P * 1.75)) : Math.min(8, 7 + Math.floor((sinkT - P * 10.5) / 150))) : 0;
        if (sunk && st.cur[0] !== 'x') put(B, 'pool', Math.min(8, poolN), 0, stage.X, FLOOR + 10 * RY, .23 * ezT * 1.3);

        /* đôi tay khổng lồ và dây */
        const hs = VX_GROW.hands * R, hk = 1774 * hs;
        const down = VX_EASE.out3(vxClamp((s - M('hands')) / (P * 4.6))), up = VX_EASE.in(vxClamp((s - h3 - 120) / 620));
        const handsIn = s >= M('hands') && up < 1;
        const hy = HANDY - (1 - down) * 330 * RY - up * 360 * RY, hx = E.X, barY = hy + 74 * hs;
        if (handsIn) ropes(s, hx, barY, hk);

        /* Vexor sau hay trước đối thủ */
        const i = steps.indexOf(st), nx = steps[i + 1] && !steps[i + 1].arena && steps[i + 1].f !== f ? vxX(steps[i + 1].f) : vxX(f);
        const sit = f >= 33 && f <= 41;
        let X = vxLerp(vxX(f), Math.abs(nx - vxX(f)) < 130 ? nx : vxX(f), sit ? 0 : p) * R, Y = (sit ? 472 : 464) * RY, S = row('v4', f)[3] * vT, flip = f >= 27 && f <= 29;
        if (leave) { X = vxLerp(X, home.x, leave); Y = vxLerp(Y, home.y, leave); S = row('v4', f)[3] * vxLerp(vT, U, leave); }
        const behind = f >= 25 && f <= 27;
        const curtainFront = st.cur[0] === 'dong' && (f === 61 || f === 62);
        if (behind) put(B, 'v4', f, 0, X, Y - 6 * RY, S * .97, S * .97, 0, { flip });

        /* phía trước đối thủ */
        if (sunk) put(F, 'pool', Math.min(8, poolN), 1, stage.X, FLOOR + 10 * RY, .23 * ezT * 1.3);
        if (s >= M('reveal')) {
          const n = Math.min(4, 1 + Math.floor((s - M('reveal')) / 150));
          put(B, 'flat', n, 0, stage2.X, FLOOR + 4 * RY, .33 * ezT * 1.25, .33 * ezT * 1.1);
        }
        if (s >= dbl[0] && s < dbl[27]) {          // bản sao mực
          let n = 1; while (n < 27 && dbl[n] <= s) n++;
          const D = T[30 + Math.min(n, 27) - 1].double, D2 = T[30 + Math.min(n + 1, 27) - 1].double, q2 = vxClamp((s - dbl[n - 1]) / (dbl[n] - dbl[n - 1]));
          const strike = [11, 16, 21].includes(n) ? 0 : q2;
          const reach = [9, 10, 11, 15, 16, 20, 21].includes(n) ? -14 : 0;
          put(F, 'double', n, 0, (vxLerp(D[1], D2[1], strike) + reach + 12) * R, FLOOR + 3 * RY, D[3] * vT, D[3] * vT, 0, { a: n === 27 ? 1 - Math.max(0, q2 * 2 - 1) : 1 });
        }
        if (s >= M('drop') && f >= 66) {           // búp bê vừa rơi vừa lớn
          const q3 = vxClamp((s - M('drop')) / (M('split') - M('drop'))), from = { x: 432 * R, y: 300 * RY };
          if (s < M('split')) {
            const n = Math.min(4, 1 + Math.floor(q3 * 4)), e = VX_EASE.in(q3), arc = Math.sin(Math.PI * q3) * 60 * RY;
            const k = vxLerp(.042, .215, VX_EASE.in(q3)) * vT / TS * .98;
            put(F, 'drop', n, 0, vxLerp(from.x, stage2.X, VX_EASE.out(q3)), vxLerp(from.y, FLOOR - .48 * big, e) - arc, k, k, n === 1 ? q3 * 200 : 0);
          } else if (s < M('slump', 300)) {
            const n = s < M('burst') ? 5 : 6, g = n === 5 ? .23 * 1.12 : .31 * 1.35 * (1 + .12 * vxClamp((s - M('burst')) / 200));
            const a2 = n === 6 ? 1 - vxClamp((s - M('slump')) / 300) : 1;
            both('drop', n, stage2.X + (n === 6 ? 12 * R : 0), FLOOR - (n === 5 ? 105 : 112) * RY, g * ezT, g * ezT, 0, { a: a2 });
          }
        }
        if (!behind && !curtainFront) { F.globalAlpha = 1; put(F, 'v4', f, 0, X, Y, S, S, 0, { flip }); F.globalAlpha = see; }
        /* khung nhà hát phủ kín màn hình */
        put(F, 'arch', 1, 0, W / 2, H / 2, W / 1670, H / 940);
        if (s >= M('bow') - 200 && s < litUntil) put(F, 'lit', Math.max(1, lampOn), 0, W / 2, 28 * RY, .62 * R, .24 * RY);
        if (handsIn) {                             // đoạn dây vắt qua khung sân khấu: vẽ tiếp ở lớp trước, chỉ phần cao hơn đầu đối thủ
          F.save(); F.beginPath(); F.rect(-W, -H, 3 * W, H + Math.min(bodyPt(0, 1).y, 210 * RY) - 4 * RY); F.clip();
          ropes(s, hx, barY, hk, F);
          F.restore();
          const gname = s < M('tie') ? 'down' : s < M('cut') ? 'pluck' : s < h3 ? 'grip' : 'out';
          const beat = Math.floor((s - M('hands')) / (P * 1.05));
          const n = gname === 'down' ? vxClamp(beat + 1, 1, 5) : gname === 'pluck' ? beat % 8 + 1 : gname === 'grip' ? Math.min(3, 1 + Math.floor((s - M('cut')) / 120)) : Math.min(4, 1 + Math.floor((s - h3) / 130));
          put(F, gname, n, 0, hx, hy - 98 * hs, hs, hs, 0, { crop: .73 });   // thanh chữ thập và đôi tay
          put(F, gname, n, 0, hx, hy - 98 * hs, hs, hs, 0, { crop: .79, mid: .05 });   // mũi nhọn giữa thanh, bỏ mấy đoạn dây vẽ sẵn
        }
        if (st.cur[0] !== 'he') put(F, st.cur[0], st.cur[1], 0, W / 2, H / 2, W / 1672, H / 941);
        if (curtainFront) put(F, 'v4', f, 0, (f === 61 ? 400 : 392) * R, Y, S * 1.12);
        const clap = (s > dbl[23] && s < dbl[26]) || s > M('slump', 100), an = Math.floor(s / (clap ? 110 : 260)) % 4 + 1;
        put(F, 'aud', an, 0, W / 2, 506 * RY + (leave ? leave * 90 * RY : 0), W / 1735, .37 * RY);
        for (const [at0, n, ms] of faceAt) {       // cận mặt trượt vào cạnh màn hình, cao hết màn hình
          const d = s - at0;
          if (d < 0 || d > ms) continue;
          const inn = VX_EASE.out3(vxClamp(d / 230)), outp = VX_EASE.in(vxClamp((d - ms + 190) / 190)), k = H / 1448 * 1.16, w = 1086 * k;
          const cx = W - w / 2 + (1 - inn + outp) * (w + 20) - 6, drift = (d / ms - .5) * 18 * RY;
          F.save();
          F.beginPath();
          F.moveTo(cx - w / 2 + w * .13, -2); F.lineTo(W + 4 + (1 - inn + outp) * w, -2); F.lineTo(W + 4 + (1 - inn + outp) * w, H + 2); F.lineTo(cx - w / 2, H + 2); F.closePath(); F.clip();
          put(F, 'face', n, 0, cx, H / 2 + drift, k);
          F.restore();
        }
        B.restore(); F.restore();
      };
      draw.clip = s => {                           // chìm dần: phần thân dưới mặt mực bị che
        if (s < M('sink') || s > under + 5) return '';
        const below = -E.y;                        // theo chiều cao thân
        return below > 0 ? below : 0;
      };
    }
    tl.seal();

    /* ===== CHẠY NHÁP để biết ảnh nào cần lúc nào, rồi tải trước ===== */
    const base = c => c.setTransform(dir * q, 0, 0, q, dir > 0 ? 0 : W * q, 0);
    const paint = s => {
      setEnemy(s, tl);
      const st = tl.step(s);
      draw(s, st, st.f);
    };
    for (let r = 0; r <= tl.total; r += 24) { dryAt = r; paint(tl.scene(r)); }
    dry = false;
    const list = [...need.entries()].sort((x, y) => x[1][0] - y[1][0]);
    await Promise.all(list.map(([src]) => vxBlob(src)));
    if (!live()) return;
    const ahead = 1500;
    const open = (src, until) => {
      const e = { im: null, until };
      bitmaps.set(src, e);
      return vxDecode(src).then(im => { if (ended) { im.close?.(); return; } e.im = im; });
    };
    const tend = now => {
      for (const [src, [from, to]] of list) {
        if (!bitmaps.has(src) && from < now + ahead && to > now - 60) open(src, to).catch(() => {});
      }
      for (const [src, e] of bitmaps) {
        if (e.im && e.until < now - 260 && ![...lastGood.values()].some(x => x[4] === src)) { e.im.close?.(); bitmaps.delete(src); }
      }
    };
    await Promise.all(list.filter(([, [from]]) => from < 900).map(([src, [, to]]) => open(src, to)));
    if (!live() || holder.firstElementChild !== original) return;

    /* ===== DIỄN ===== */
    shout(a, VX_NAMES[move], 1);
    cam.insertBefore(back, cam.firstChild);
    field.append(front);
    if (fin) attacker.classList.add('vx-noshade');
    const clear = () => [B, F].forEach(c => { c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, back.width, back.height); base(c); });
    const aim = (s, now) => {                      // camera + rung; không bao giờ lộ mép ngoài của sân
      const v = VxTime.mix(tl.cams, s, wide);
      let dx = 0, dy = 0;
      for (const [at, k, axis] of tl.shakes) {
        const d = now - tl.real(at);
        if (d < 0 || d > 520) continue;
        const f = k * Math.exp(-d / 130) * (W / 1000);
        dy += Math.sin(d / 17) * f * (axis ? 1 : .45); if (!axis) dx += Math.sin(d / 14 + 1) * f;
      }
      const z = Math.max(v.z, 1 + Math.min(.05, (Math.abs(dx) + Math.abs(dy)) * 2 / W)), hw = W / z / 2, hh = H / z / 2;
      const cx = vxClamp(loc(v.cx) + dx / z, hw, W - hw), cy = vxClamp(v.cy + dy / z, hh, H - hh);
      cam.style.transformOrigin = '0 0';
      cam.style.transform = `translate(${(-(cx - hw) * z).toFixed(2)}px,${(-(cy - hh) * z).toFixed(2)}px) scale(${z.toFixed(4)})`;
    };
    let elapsed = 0, last = performance.now(), nextCue = 0;
    vxPlay.marks = { ...tl.mark, frames: Object.fromEntries(tl.steps.map(x => [x.f, tl.real(x.at)])), real: n => tl.real(tl.mark[n]), blows: (tl.blows || []).map(x => tl.real(x)), total: tl.total };
    const frameOnce = () => {
      const s = tl.scene(elapsed);
      clear();
      paint(s);
      paintEnemy(s);
      const cut = draw.clip ? draw.clip(s) : '';
      enemy.style.clipPath = cut ? `inset(-60% -90% ${((enemy.offsetHeight - feetEl.y) + cut * eH).toFixed(1)}px -90%)` : before.clipPath;
      const head = bodyPt(0, Math.abs(((E.r % 360) + 360) % 360 - 180) < 60 ? .2 : .98);
      pin.x = loc(head.x); pin.y = Math.max(40, head.y - 14);
      aim(s, elapsed);
      while (nextCue < tl.cues.length && tl.cues[nextCue][0] <= s) { try { tl.cues[nextCue][1](); } catch (_) { /* tiếng lỗi thì bỏ qua */ } nextCue++; }
    };
    frameOnce();
    hid(attacker, 1);
    hidden = true;
    tend(0);
    await new Promise((resolve, reject) => {
      const loop = now => {
        try {
          if (!live() || !front.isConnected) return resolve();
          let d = Math.min(50, Math.max(0, now - last));
          last = now;
          if (window.vxPauseAt != null && elapsed + d >= window.vxPauseAt) d = Math.max(0, window.vxPauseAt - elapsed);
          elapsed = Math.min(tl.total, elapsed + d);
          vxPlay.tt = elapsed;
          tend(elapsed);
          frameOnce();
          if (elapsed >= tl.total) return resolve();
          requestAnimationFrame(loop);
        } catch (e) { reject(e); }
      };
      requestAnimationFrame(loop);
    });
    if (live()) hurt(1, 46);
  } catch (error) {
    if (live()) { console.error('Vexor animation:', error); hurt(1, 46); }
  } finally {
    /* Trả lại cảnh, nhạc, camera, vị trí, góc xoay, kích thước; xóa sạch ảnh hiệu ứng — kể cả khi thoát giữa chừng. */
    ended = true;
    VX_SOUND.waltz.stop();
    [back, front].forEach(c => { if (c) { c.remove(); c.width = c.height = 0; } });
    bitmaps.forEach(e => e.im && e.im.close?.());
    bitmaps.clear();
    cam.style.transform = camBefore.transform;
    cam.style.transformOrigin = camBefore.origin;
    attacker.classList.remove('vx-noshade');
    enemy.classList.remove('vx-noshade');
    enemyIn.querySelectorAll('.vx-limp').forEach(v => v.remove());
    try { const r = typeof RIG === 'object' && RIG.get(enemy); if (r && !r.dead) r.detach(); } catch (_) { /* bỏ qua */ }
    if (enemyImg) enemyImg.style.visibility = before.imgVis;
    if (hidden && live() && holder.firstElementChild === original) hid(attacker, 0);
    holder.style.animationPlayState = bobs[0];
    const now = { translate: enemy.style.translate || '0px 0px', rotate: enemy.style.rotate || '0deg', scale: enemy.style.scale || '1 1' }, origin = enemy.style.transformOrigin;
    if (moved) KEEP.forEach(k => { enemy.style[k] = before[k]; });
    if (moved && live() && fin && result.fatal && damaged) {
      // gục hẳn: giữ nguyên tư thế nằm cho tới khi sang ván mới (reset() hủy hoạt ảnh này)
      enemy.classList.add('down');
      enemy.animate([{ ...now, transformOrigin: origin, filter: 'brightness(1)' }, { ...now, transformOrigin: origin, filter: 'brightness(.62)' }], { duration: 900, fill: 'forwards' });
    } else {
      enemyIn.style.animationPlayState = bobs[1];
      const deg = ((parseFloat(now.rotate) % 360) + 540) % 360 - 180;
      if (moved && live()) enemy.animate([{ ...now, rotate: deg + 'deg', transformOrigin: origin }, { translate: before.translate || '0px 0px', rotate: before.rotate || '0deg', scale: before.scale || '1 1', transformOrigin: origin }], { duration: 420, easing: 'cubic-bezier(.3,0,.2,1)' });
    }
    if (damaged && result.fatal && live()) showKO();
  }
}
