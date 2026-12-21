/* Selina — Sức nặng của lông vũ (ảnh dựng bằng tools/build_selina.py, số đo trong public/sldata.js).
 *
 *   dt1 Nhất Vũ                 một chiếc lông thả xuống, chạm chân địch thành hố áp lực (khung 13)
 *   dt2 Dực Nhận                lông xếp thành lưỡi dài trên cánh, quét ngang ngực (khung 14)
 *   lk  Thất Âm Thiên Giai      bảy bậc phím đàn: mỗi bậc một cú đánh hất địch lên cao, nốt đàn cao dần;
 *                               ba vòng hào quang ép thành đĩa, nện xuống đất (khung 54)
 *   kl  Cán Cân Khải Huyền      kén cánh mở, cán cân hạ xuống, địch đứng trên đĩa phải, một chiếc lông làm đĩa trái sập;
 *                               Selina khổng lồ trước bình minh, vệt sao rơi xuyên ba vòng mây; "Đã cân xong."
 *
 * Gói vẽ trên sân mẫu 1920 x 1080, mọi ảnh 1:1 (trừ bộ cán cân có ti_le). Tư thế: mốc bàn chân `foot` đặt ở `stage`.
 * Hiệu ứng: tâm ảnh đặt ở `pos`. Đổi sang sân game:
 *   - quanh Selina: theo cỡ của cô (g = px màn hình / px sân mẫu, lấy từ ảnh đứng chờ đang hiển thị);
 *   - quanh địch (dt1, dt2, lk): x kéo giãn để điểm 1410 trúng đúng địch, y theo cỡ địch (gE);
 *   - cảnh kết liễu (cán cân, mây, khổng lồ): canh giữa sân theo cỡ u (vừa màn hình).
 * Đứng bên phải thì lật vị trí và hướng; chữ phụ đề không lật.
 * Chỉnh nhanh: SL_SPEED (tốc độ), SL_STOP (khựng ở khung trúng, ms; 1 = im lặng), SL_GROW (độ to hiệu ứng nhỏ).
 */
const SL_ROOT = '/sprites/selina/';
const SL_UNIT = 400 / SLD.idle.img[3];        // đơn vị game / px ảnh đứng chờ (đứng cao ~400)
const SL_NAMES = { dt1: 'Nhất Vũ!', dt2: 'Dực Nhận!', lk: 'THẤT ÂM THIÊN GIAI!', kl: 'CÁN CÂN KHẢI HUYỀN' };
const SL_SPEED = { dt1: .62, dt2: .62, lk: .64, kl: .66 };
// kết liễu chậm hơn ở đoạn biến hình (1-24) và lúc cán cân xuất hiện (25-40) để người chơi kịp ngắm
const SL_SLOW = { kl: [[1, 24, .4], [25, 40, .42], [41, 56, .48], [57, 72, .52]] };
const SL_LINGER = { dt1: 3, dt2: 3, lk: 3, kl: 7 };
const SL_FADE_IN = { dt1: 1, dt2: 1, lk: 1.5, kl: 2.5 };   // số khung để hiệu ứng hiện dần   // mỗi hiệu ứng giữ thêm vài khung (mờ dần) sau ảnh cuối
// hố áp lực / cú nện: điểm trên ảnh gốc (giữa mặt đĩa) đặt đúng chân địch, thay cho tâm ảnh
const SL_GROUND_PV = { ho_ap_luc: 650, ep_dat: 660 };
const SL_GROW = 1.2;                          // hiệu ứng cỡ vừa (≤ 900 px gốc) to thêm; hiệu ứng toàn cảnh giữ nguyên
const SL_STOP = {
  dt1: { 13: [270] },
  dt2: { 14: [250] },
  lk: { 11: [150], 15: [150], 20: [150], 24: [150], 29: [160], 33: [170], 38: [220], 54: [340] },
  kl: { 37: [300], 40: [220, 1], 41: [260], 49: [300], 55: [240, 1], 60: [260], 63: [320], 64: [380] }
};
const SL_CUT = { 37: 0, 49: 1, 63: 2 };     // ảnh cận A / B / C (khung -> thứ tự)
// Vài ảnh trong gói vẽ to hơn cỡ dùng trên sân mẫu: hệ số chỉnh theo mắt (đĩa cán cân dùng ti_le của bộ cán cân)
const SL_FX_K = { long_vu: .6, ba_vong: .34, ken_mo: .48, nhat_luan: .62, cham_tran: .7, sao_bang: 1.9, sap_can: SLD.scale.dia_sau.ti_le };   // sao_bang: tia sao từ trời xuống to hơn

const slSrc = (dir, name, v) => SL_ROOT + dir + '/' + name + '.webp?v=' + v;
const slImg = (a, src) => ({ ox: a[0], oy: a[1], w: a[2], h: a[3], k: a[4], W: a[6], H: a[7], src });
const SL_IDLE = slImg(SLD.idle.img, slSrc('loop', 'idle', SLD.idle.img[5]));
const SL_NHO = slSrc('loop', 'nho', SLD.nho.v);
const SL_PART = Object.fromEntries(Object.entries(SLD.parts).map(([n, a]) => [n, slImg(a, slSrc('part', n, a[5]))]));
const SL_MV = Object.fromEntries(Object.entries(SLD.moves).map(([m, d]) => [m, {
  poses: d.frames.map((f, i) => f.img ? slImg(f.img, slSrc('pose', m + String(i + 1).padStart(2, '0'), f.img[5])) : null),
  fx: Object.fromEntries(Object.entries({ ...d.fx, ...d.extra }).map(([n, a]) => [n, slImg(a, slSrc('fx', m + '_' + n, a[5]))]))
}]));

(() => {
  const so = CHS.length, TW = Math.round(SL_IDLE.w * SL_UNIT);
  SPR.tt1 = SPR.tt2 = SL_IDLE.src;
  NHO.tt1 = NHO.tt2 = SL_NHO;
  HOMEAX.tt1 = HOMEAX.tt2 = (SLD.idle.foot[0] - SL_IDLE.ox) / SL_IDLE.w;
  CARDBB.tt1 = CARDBB.tt2 = [0, 1];
  const sk = [SL_NAMES.dt1, SL_NAMES.dt2], ult = SL_NAMES.lk;
  CHS.push({ n: 'Selina', F: [
    { img: 'tt1', tt: 1, w: TW, t: 'Selina', u: 'orb', c1: '#fff2b8', c2: '#ffcf5a', sk, ult },
    { img: 'tt2', tt: 2, w: TW, t: 'Selina', u: 'orb', c1: '#fff8d8', c2: '#ffd978', sk, ult }] });
  NHOM_NV[so] = 'selina';
  NHOM.selina = [SL_IDLE.src, SL_NHO];
  CARDS[so] = { src: SL_NHO, c1: '#fff2b8', c2: '#ffcf5a', zap: '#fff8d8', title: 'Cán Cân Khải Huyền!', r: .75 };
  ganAnhThe(CARDS[so]);
})();

const slClamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const slLerp = (a, b, p) => a + (b - a) * p;
const slSmooth = p => p * p * (3 - 2 * p);
const slOut = p => 1 - (1 - p) * (1 - p);
function slBox(el) {
  const field = $('#fx'), f = field.getBoundingClientRect(), r = el.getBoundingClientRect();
  const k = f.width / (field.offsetWidth || f.width || 1) || 1;
  return { x: (r.left - f.left) / k, y: (r.top - f.top) / k, w: r.width / k, h: r.height / k };
}

/* ===== Âm thanh tổng hợp qua một bus (khoảng lặng tắt tiếng được) ===== */
/* Âm thanh: file thu sẵn (sprites/audio/selina/), thiếu file thì tiếng tổng hợp; tất cả qua một bus để tắt tiếng đúng lúc. */
const SL_VER = {"bell":"047d7d6a","breeze":"37699a11","chain":"f1a68153","chime":"5dc987b0","choir0":"8cccac7e","choir1":"28428f0e","choir2":"0fc14dcd","cloth":"9089f74f","clouds":"732938c5","crystal":"7b5447e1","dust":"5ffcef65","fall":"fcd9c644","feather":"6b5d95e1","flap":"5318c8e5","gong":"f759349f","hum":"11d9b7f9","impact":"b66351ef","inhale":"3dd8e13f","lock0":"06efb981","lock1":"a3218b00","lock2":"1d322ff8","note0":"94c49fc1","note1":"14ceb6fe","note2":"62720943","note3":"60adf8ea","note4":"099d7153","note5":"abac1f6c","note6":"d1693a98","pebbles":"d64c92b8","press":"bbaed8c7","ring":"e03cccac","silk":"e213f81b","step":"8de2a7f3","swish":"5ac401c5","thud":"42c709de"};
const SL_GAIN = {"chain":1.72,"cloth":6.86,"crystal":3.56,"dust":1.83,"fall":2.48,"flap":1.76,"inhale":1.06,"lock2":1.07,"note6":2.0,"pebbles":2.5,"silk":3.75,"step":1.82,"note0":2.0,"note1":2.0,"note2":2.0,"note3":2.0,"note4":2.0,"note5":2.0};   // nâng file thu nhỏ (đo độ to lúc gắn), không sửa file mp3
const slSnd = n => '/sprites/audio/selina/selina-' + n + '.mp3?v=' + SL_VER[n];
const SL_SOUND = (() => {
  let bus = null;
  const out = () => { const a = ac(); if (!bus) { bus = a.createGain(); bus.connect(a.destination); } return [a, bus]; };
  const lv = () => vol * (muted ? 0 : 1);
  const tn = (f1, f2, d, type, g, t0 = 0, att = .01) => {
    const [a, b] = out(), o = a.createOscillator(), n = a.createGain(), t = a.currentTime + t0;
    o.type = type; o.frequency.setValueAtTime(f1, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f2), t + d);
    n.gain.setValueAtTime(.0001, t); n.gain.exponentialRampToValueAtTime(Math.max(.0002, g * lv()), t + att); n.gain.exponentialRampToValueAtTime(.0001, t + d);
    o.connect(n).connect(b); o.start(t); o.stop(t + d + .02);
  };
  const ns = (d, g, f, t0 = 0, q = .8, type = 'lowpass') => {
    const [a, b] = out(), len = Math.max(1, (a.sampleRate * d) | 0), buf = a.createBuffer(1, len, a.sampleRate), ch = buf.getChannelData(0);
    for (let i = 0; i < len; i++) ch[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const s = a.createBufferSource(), fl = a.createBiquadFilter(), n = a.createGain(), t = a.currentTime + t0;
    s.buffer = buf; fl.type = type; fl.frequency.value = f; fl.Q.value = q; n.gain.value = g * lv();
    s.connect(fl).connect(n).connect(b); s.start(t);
  };
  const SCALE = [523, 587, 659, 698, 784, 880, 988, 1047];        // nốt đàn cao dần cho bảy bậc + cú nện
  const kit = {
    silk: () => { ns(.35, .12, 3600, 0, .7, 'bandpass'); },
    breeze: () => { ns(.7, .12, 1400, 0, .5, 'bandpass'); },
    thud: () => { ns(.4, .8, 260); tn(95, 36, .55, 'sine', .9); [0, .1, .22].forEach((t, i) => ns(.12, .18 - i * .04, 2400, .08 + t, 1, 'bandpass')); },
    flap: () => { ns(.25, .3, 1200, 0, .6); },
    lock: k => { tn(2600 + k * 260, 2300 + k * 260, .07, 'triangle', .1); tn(5200 + k * 400, 5000, .05, 'sine', .04, .005); },
    swish: () => { ns(.18, .45, 5200, 0, 1.4, 'bandpass'); tn(1800, 500, .12, 'sawtooth', .04); },
    bell: () => { tn(1568, 1560, 1.4, 'sine', .22); tn(2350, 2340, .9, 'sine', .08); tn(3136, 3120, .5, 'sine', .04); },
    hum: () => { tn(880, 885, .9, 'sine', .07, 0, .25); },
    note: k => { const f = SCALE[Math.min(k, 7)]; tn(f, f * .998, .9, 'triangle', .2); tn(f * 2, f * 2, .5, 'sine', .06); ns(.06, .25, 2000); },
    step: () => { tn(420, 300, .08, 'sine', .08); },
    ring: () => { tn(660, 990, .9, 'sine', .1, 0, .3); tn(990, 1320, .9, 'sine', .05, .1, .3); },
    press: () => { ns(.5, .9, 220); tn(80, 30, .7, 'sine', 1); tn(1047, 1047, .25, 'triangle', .08); },
    pebbles: () => { for (let i = 0; i < 6; i++) ns(.05, .12, 2800 + i * 200, .05 + i * .06, 1, 'bandpass'); },
    inhale: () => { ns(1.1, .12, 900, 0, .5, 'bandpass'); },
    choir: k => { [0, 4, 7].forEach((st, i) => tn(261.6 * Math.pow(2, (st + k * 2) / 12), 262 * Math.pow(2, (st + k * 2) / 12), 1.6, 'sine', .08, i * .05, .4)); },
    clouds: () => { ns(1, .25, 700, 0, .5); },
    chain: () => { [0, .06, .13, .21].forEach((t, i) => tn(2100 + i * 180, 1900, .07, 'triangle', .07, t)); },
    feather: () => { ns(.6, .07, 4200, 0, .6, 'bandpass'); },
    gong: () => { tn(98, 92, 2.4, 'sine', .9); tn(196, 190, 1.6, 'sine', .3); tn(147, 140, 2, 'triangle', .12); ns(.3, .6, 300); },
    chime: () => { tn(2093, 2090, 1.6, 'sine', .18); },
    fall: () => { tn(2400, 300, .55, 'sawtooth', .05); ns(.5, .3, 3000, 0, .8, 'bandpass'); },
    impact: () => { ns(.45, .9, 280); tn(110, 40, .6, 'sine', .9); },
    crystal: () => { for (let i = 0; i < 8; i++) tn(3000 + Math.random() * 2500, 2500, .25, 'triangle', .06, i * .03); ns(.4, .4, 5000, 0, 1, 'highpass'); },
    dust: () => { ns(1.2, .08, 3800, 0, .5, 'bandpass'); },
    cloth: () => { ns(.4, .1, 2600, 0, .6, 'bandpass'); },
    hush: () => { const [a, b] = out(); b.gain.cancelScheduledValues(a.currentTime); b.gain.setTargetAtTime(0, a.currentTime, .015); },
    open: () => { const [a, b] = out(); b.gain.cancelScheduledValues(a.currentTime); b.gain.setValueAtTime(1, a.currentTime); }
  };
  return (name, k) => {
    try {
      if (name !== 'hush' && name !== 'open') {
        const f = /^(lock|note|choir)$/.test(name) ? name + (k || 0) : name;
        if (SL_VER[f] && SND.play(slSnd(f), { bus: out()[1], gain: SL_GAIN[f] || 1 })) return;
      }
      kit[name]?.(k);   // dự phòng: kit.note dùng SCALE đúng tần số nên vẫn đúng nốt
    } catch (_) { /* máy không có âm thanh */ }
  };
})();
function slSay(text) {
  try {
    if (muted) return;
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text), v = speechSynthesis.getVoices().find(x => /^vi/i.test(x.lang));
    u.lang = 'vi-VN'; if (v) u.voice = v; u.rate = .82; u.pitch = 1.15; u.volume = vol * .8;
    speechSynthesis.speak(u);
  } catch (_) { /* không có giọng đọc thì chỉ hiện phụ đề */ }
}

/* Tải ngầm ảnh khi Selina có mặt trong phòng. */
const slMoveImages = m => [...SL_MV[m].poses.filter(Boolean).map(p => p.src), ...Object.values(SL_MV[m].fx).map(e => e.src),
  ...(m === 'kl' ? Object.values(SL_PART).map(p => p.src) : [])];
const slWarm = (() => {
  let done = false;
  return () => {
    if (done) return;
    done = true;
    Object.keys(SL_VER).forEach(n => { try { SND.load(slSnd(n)); } catch (_) { /* bỏ qua */ } });
    const list = [...new Set(['dt1', 'dt2', 'lk', 'kl'].flatMap(slMoveImages))];
    const next = () => { const s = list.shift(); if (s) fetch(s).then(r => r.blob()).catch(() => {}).then(next); };
    for (let i = 0; i < 4; i++) next();
  };
})();
{
  const isSl = ch => (CHS[ch] || {}).n === 'Selina';
  let timer = 0;
  S.on('room', r => { clearTimeout(timer); if (r.players.some(p => p && isSl(p.ch))) timer = setTimeout(slWarm, r.state === 'lobby' ? 4000 : 0); });
  const enter = trEnter;
  trEnter = ch => { if (isSl(ch)) slWarm(); return enter(ch); };
}

function slLayer(parent, z, before) {
  const d = document.createElement('div');
  d.style.cssText = 'position:absolute;left:0;top:0;width:100%;height:100%;pointer-events:none;overflow:visible' + (z != null ? ';z-index:' + z : '');
  if (before) parent.insertBefore(d, before); else parent.append(d);
  return d;
}
function slMakeImg(host) {
  const el = document.createElement('img');
  el.alt = ''; el.draggable = false;
  el.style.cssText = 'position:absolute;left:0;top:0;pointer-events:none;max-width:none;transform-origin:0 0;filter:none';
  host.append(el);
  return el;
}
/* đặt ảnh: điểm (px ẢNH GỐC, tính cả lề) pv nằm ở (X, Y) sân; S = px sân / px ảnh gốc; mirror lật ngang; rot độ */
function slPlace(el, im, X, Y, pv, S, mirror, rot = 0, sq = 1) {
  if (el.getAttribute('src') !== im.src) { el.src = im.src; el.style.width = im.w + 'px'; el.style.height = im.h + 'px'; }
  const k = S / im.k;
  el.style.transform = `translate(${X.toFixed(1)}px,${Y.toFixed(1)}px)` + (rot ? ` rotate(${rot.toFixed(2)}deg)` : '') +
    ` scale(${((mirror ? -1 : 1) * k * sq).toFixed(4)},${k.toFixed(4)}) translate(${(-(pv[0] - im.ox) * im.k).toFixed(1)}px,${(-(pv[1] - im.oy) * im.k).toFixed(1)}px)`;
}
function slPool(host) {
  const list = []; let used = 0;
  return {
    begin() { used = 0; },
    take() { let el = list[used]; if (!el) el = list[used] = slMakeImg(host); used++; el.style.visibility = ''; el.style.opacity = ''; return el; },
    end() { for (let i = used; i < list.length; i++) list[i].style.visibility = 'hidden'; }
  };
}

let slAlt = 0;

async function ttPlay(a, t, result, kind) {
  const generation = gen, live = () => generation === gen;
  const move = kind === 'fin' ? 'kl' : kind === 'combo' ? 'lk' : (slAlt++ % 2 ? 'dt2' : 'dt1');
  if (kind === 'fin') SL = 1;
  const D = SLD.moves[move], M = SL_MV[move], FR = D.frames, FD = 1000 / SLD.fps;
  const rate = SL_SPEED[move], fin = move === 'kl';
  const attacker = $('#c' + a), enemy = $('#c' + t), holder = attacker.querySelector('.in'), original = holder.firstElementChild;
  const field = $('#fx'), cam = $('#cam'), stage = $('#stage');
  const dir = a === 0 ? 1 : -1;
  const enemyImg = enemy.querySelector('.in img');
  const before = {
    translate: enemy.style.translate, rotate: enemy.style.rotate, scale: enemy.style.scale, origin: enemy.style.transformOrigin,
    opacity: enemy.style.opacity, camF: cam.style.filter
  };
  const nodes = [];
  let hidden = false, moved = false, damaged = false, lost = 0;
  const max = room.cfg.hp, pre = Math.min(max, parseInt(($('#t' + t) || {}).textContent || '', 10) || result.hp[t] + result.dmg);
  const hitsN = D.hits.length;
  const damage = (i = hitsN - 1) => {
    if (!live()) return;
    const last = i >= hitsN - 1;
    const part = Math.round(result.dmg / (hitsN + 1));
    if (last) { if (damaged) return; damaged = true; setHp(t, result.hp[t], max); }
    else { lost += part; setHp(t, Math.max(result.hp[t], pre - lost), max); }
    const b = slBox(enemyImg || enemy);
    pop('-' + (last ? Math.max(0, result.dmg - lost) : part), b.x + b.w / 2 + 18, b.y + b.h * .2, last ? 46 : 32, '#ffe9a8');
  };

  try {
    const order = [...new Set(slMoveImages(move))];
    let failed = false;
    await Promise.all(order.map(s => { const it = anhKho(s); return it.p.then(() => { if (!it.im.naturalWidth) failed = true; }); }));
    if (!live() || holder.firstElementChild !== original) return;
    if (failed) throw new Error('Selina sprite could not be decoded.');

    /* ===== Hình học ===== */
    const W = field.offsetWidth, FH = field.offsetHeight, phone = W < 520;
    const ib = slBox(original);
    const sI = ib.h / SL_IDLE.h;                          // px màn hình / px ảnh đứng chờ
    const g = sI / SLD.idle.k1;                           // px màn hình / px sân mẫu (= px tư thế)
    const foot = SLD.idle.foot;
    const home = { x: ib.x + (dir > 0 ? foot[0] - SL_IDLE.ox : SL_IDLE.ox + SL_IDLE.w - foot[0]) * sI, y: ib.y + (foot[1] - SL_IDLE.oy) * sI };
    const eb = slBox(enemyImg || enemy);
    const E = { x: eb.x + eb.w / 2, ground: eb.y + eb.h, h: eb.h, w: Math.min(eb.w, eb.h * .85) };
    E.ground = Math.max(E.ground, home.y - 4);
    const base = FR[0].stage[0], TX = SLD.target[0];
    const dist = Math.max(.5 * ib.h, dir * (E.x - home.x));
    const kx = dist / (TX - base);
    const gE = slClamp(E.h / 470, g * .6, g * 1.8);
    const u = Math.min(g, W * .94 / 1500, FH * .98 / 1000);  // cỡ cảnh kết liễu: cán cân + mây vừa màn hình
    // cảnh kết liễu: Selina (x 460 trên sân mẫu) đứng đúng chỗ cũ, cán cân bên cạnh, không tràn khỏi màn hình
    const sceneX = dir > 0 ? slClamp(home.x + 650 * u, 630 * u, W - 630 * u) : slClamp(home.x - 650 * u, 630 * u, W - 630 * u);
    const heroPt = p => ({ x: home.x + dir * (p[0] - base) * (fin ? g : kx), y: home.y + (p[1] - 938) * g });
    const enemyPt = p => ({ x: E.x + dir * (p[0] - TX) * kx, y: E.ground + (p[1] - 940) * gE });
    const scenePt = p => ({ x: sceneX + dir * (p[0] - 1110) * u, y: home.y + (p[1] - 938) * u });

    /* ===== Lớp vẽ ===== */
    const backE = slLayer(cam, null, cam.firstChild);         // sau lưng nhân vật: cột, đòn, xích, mặt sau đĩa, bình minh
    nodes.push(backE);
    const L = { back: slLayer(field, 6), actor: slLayer(field, 8), front: slLayer(field, 9), top: slLayer(field, 11) };
    Object.values(L).forEach(n => nodes.push(n));
    if (fin) L.actor.style.zIndex = 10;                     // kết liễu: Selina luôn đứng trước cán cân
    const actor = slMakeImg(L.actor);
    actor.style.filter = 'drop-shadow(0 2px 3px rgba(60,40,10,.35))';
    const pools = { back: slPool(L.back), front: slPool(L.front), backE: slPool(backE), top: slPool(L.top) };

    /* ===== Địch: dời / nghiêng / ép (cộng dồn các cú giật) ===== */
    const eo = { x: 0, y: 0, r: 0, sx: 1, sy: 1 };
    enemy.style.transformOrigin = '50% 100%';
    const kicks = [];
    let jitter = 0;
    const applyEnemy = now => {
      let x = eo.x, y = eo.y, r = eo.r, sx = eo.sx, sy = eo.sy;
      for (const [at, kk, k] of kicks) {
        const d = now - at;
        if (d < 0 || d > 1400) continue;
        if (kk === 'push') { const f = Math.exp(-d / 220) * Math.min(1, d / 60); x += k * f * g * 60; r += k * 6 * f * Math.sin(d / 70); }
        if (kk === 'press') { const f = Math.exp(-d / 260) * Math.min(1, d / 50); sy -= k * .14 * f; sx += k * .05 * f; }
        if (kk === 'up') { const f = Math.exp(-d / 200) * Math.min(1, d / 50); y -= k * f * gE * 30; r -= k * 5 * f; }
      }
      enemy.style.translate = (dir * x + jitter).toFixed(1) + 'px ' + y.toFixed(1) + 'px';
      enemy.style.rotate = (dir * r).toFixed(2) + 'deg';
      enemy.style.scale = sx.toFixed(3) + ' ' + sy.toFixed(3);
      moved = true;
    };

    /* ===== Hiệu ứng ===== */
    // nhóm quanh địch (dt/lk) và nhóm cảnh (kl); các bậc thang giữ hình cuối dưới chân tới lúc tan
    const SCENE = /^(tach_may|long_can|roi_nhe|sap_can|binh_minh|cham_tran|vong_may|sao_bang|phan_quyet|phu_long)/;
    const steps = D.steps || [];
    const stepKeep = [];                                  // [ảnh bậc cuối, vị trí chân] giữ lại sau khi đặt chân
    const placeFx = (name, pos, S0, pool, opt = {}) => {
      const im = M.fx[name];
      if (!im) return null;
      const el = pool.take();
      slPlace(el, im, pos.x, pos.y, [im.W / 2, im.H / 2], S0, opt.mirror ?? dir < 0, opt.rot || 0);
      if (opt.op != null) el.style.opacity = opt.op;
      return el;
    };
    const fxScale = (name, s0) => {
      const im = M.fx[name], grp = name.replace(/_\d+$/, '');
      if (SL_FX_K[grp] != null) return s0 * SL_FX_K[grp];
      if (/^bac_/.test(grp)) return s0;
      return im && Math.max(im.W, im.H) <= 900 ? s0 * SL_GROW : s0;
    };
    const drawFx = (fi, frameNo) => {
      Object.values(pools).forEach(p => p.begin());
      // bậc thang đã dựng: giữ dưới chân tới khi tan (khung 58)
      if (move === 'lk') {
        for (const st of steps) {
          if (frameNo <= st.dat_chan || frameNo >= 58) continue;
          const last = (FR[st.dat_chan - 1].fx[0] || {}).n;
          if (last) placeFx(last, heroPt(st.chan), fxScale(last, g), pools.back);
        }
      }
      // hiệu ứng vừa hết: giữ ảnh cuối thêm vài khung, mờ dần
      const linger = SL_LINGER[move] || 0;
      for (const [grp, L0] of lastOf) {
        if (frameNo <= L0.f || frameNo > L0.f + linger || /^bac_|^phu_long/.test(grp)) continue;
        drawOne(L0.e, slClamp(1 - (frameNo - L0.f - (tt % FD) / FD) / (linger + 1)));
      }
      for (const e of FR[fi].fx) {
        // hiện dần: vài khung đầu của mỗi nhóm hiệu ứng mờ -> rõ
        const age = (tt / FD + 1 - firstOf.get(e.n.replace(/_\d+$/, ''))) / (SL_FADE_IN[move] || 1);
        drawOne(e, age < 1 ? Math.max(.05, age) : 1);
      }
      if (fin) drawScene(fi, frameNo);
      Object.values(pools).forEach(p => p.end());
    };
    const lastOf = new Map(), firstOf = new Map();
    FR.forEach((fr, i) => fr.fx.forEach(e => { const k = e.n.replace(/_\d+$/, ''); if (!firstOf.has(k)) firstOf.set(k, i + 1); }));
    FR.forEach((fr, i) => fr.fx.forEach(e => lastOf.set(e.n.replace(/_\d+$/, ''), { f: i + 1, e })));
    function drawOne(e, op) {
      {
        const scene = fin && SCENE.test(e.n), step = /^bac_/.test(e.n) && e.pos[0] < 1200;
        const nearEnemy = !fin && !step && e.pos[0] >= 1150;
        const pos = scene ? scenePt(e.pos) : nearEnemy ? enemyPt(e.pos) : heroPt(e.pos);
        const S0 = scene ? u : nearEnemy ? Math.max(g, gE * .9) : g;
        const pool = /^(ho_ap_luc|ep_dat|binh_minh|tan_bac|tach_may)/.test(e.n) || step ? pools.back : /^(phu_long)/.test(e.n) ? pools.top : pools.front;
        if (/^phu_long/.test(e.n)) {
          // chiếc lông lớn phủ lên người địch (theo vị trí và cỡ thật của địch)
          const im = M.fx[e.n], b = slBox(enemyImg || enemy);
          placeFx(e.n, { x: b.x + b.w / 2, y: b.y + b.h * .62 }, Math.max(b.w * 2.2, b.h * 1.5) / (im.w / im.k), pool);
          return;
        }
        const gp = SL_GROUND_PV[e.n.replace(/_\d+$/, '')], Sx = fxScale(e.n, S0);
        if (gp) {
          // mặt hố nằm đúng mặt đất dưới chân địch (không tụt xuống dưới sàn)
          const im = M.fx[e.n], el = pool.take();
          slPlace(el, im, pos.x, E.ground + 4, [im.W / 2, gp], Sx, dir < 0);
          if (op < 1) el.style.opacity = op.toFixed(3);
          return;
        }
        const el = placeFx(e.n, pos, Sx, pool);
        if (el && op < 1) el.style.opacity = op.toFixed(3);
      }
    }

    /* ===== Kết liễu: cán cân, mây, lông vũ, khổng lồ ===== */
    const SC = SLD.scale;
    const P = SL_PART;
    let dawn = null, enemyOnPlate = false;
    const plateLift = { at: null };
    const drawScene = (fi, frameNo) => {
      const fr = FR[fi];
      // bình minh sau lưng (43-64)
      if (!dawn) {
        dawn = document.createElement('div');
        dawn.style.cssText = 'position:absolute;inset:0;pointer-events:none;opacity:0;background:radial-gradient(ellipse at 50% 70%,rgba(255,214,140,.85) 0%,rgba(255,170,120,.55) 35%,rgba(120,90,160,.45) 75%,rgba(40,30,70,.55) 100%)';
        backE.prepend(dawn);
      }
      const f = frameNo + (tt % FD) / FD;
      dawn.style.opacity = (Math.min(slClamp((f - 42) / 4), slClamp((66 - f) / 4)) * .9).toFixed(3);
      // mây: dải ngang + cụm hai bên từ lúc tách mây (25) tới khi phán quyết xong (66)
      const cloudOp = Math.min(slClamp((f - 25) / 4), slClamp((68 - f) / 4));
      if (cloudOp > 0) {
        const bands = phone ? [[1, 300, .9]] : [[1, 300, .9], [2, 520, 1.1], [3, 140, .8]];
        bands.forEach(([n, y, k], i) => {
          const im = P['may_dai_00' + n], el = pools.backE.take();
          const drift = Math.sin(f / 9 + i) * 30;
          slPlace(el, im, scenePt([1110 + drift, y]).x, scenePt([1110, y]).y, [im.W / 2, im.H / 2], u * k, false);
          el.style.opacity = (cloudOp * .85).toFixed(3);
        });
        const puffs = phone ? [[1, 180, 420], [5, 2050, 380]] : [[1, 160, 420], [3, 300, 200], [5, 2060, 380], [7, 1900, 170]];
        puffs.forEach(([n, x, y], i) => {
          const im = P['may_cum_00' + n], el = pools.backE.take();
          slPlace(el, im, scenePt([x + Math.sin(f / 11 + i) * 18, y]).x, scenePt([x, y]).y, [im.W / 2, im.H / 2], u * 1.1, i % 2 === 1);
          el.style.opacity = cloudOp.toFixed(3);
        });
      }
      // Selina khổng lồ (43-56), mỗi ảnh giữ tới mốc kế tiếp
      let giant = null;
      for (let i = fi; i >= 42; i--) if (FR[i].khong_lo) { giant = FR[i].khong_lo; break; }
      if (giant && frameNo <= 56) {
        const im = M.fx[giant.n], el = pools.backE.take();
        const gp = scenePt([560, 560]);                       // lệch sang phía Selina để cột cân không che mặt
        slPlace(el, im, gp.x, gp.y, [im.W / 2, im.H / 2], u, dir < 0);
        el.style.opacity = slClamp((f - 42.5) / 1.5).toFixed(3);
      }
      // cán cân (25-66): cột, đòn, xích, mặt sau đĩa ở lớp sau; vành đĩa trước ở lớp trước
      const cc = fr.can_can || FR[Math.min(63, FR.length - 1)].can_can;
      const ccOn = frameNo >= 25 && frameNo <= 68 && cc;
      if (ccOn) {
        const op = slClamp((68 - f) / 3);
        const add = (el) => { el.style.opacity = op.toFixed(3); return el; };
        const piv = scenePt(cc.tam);
        const tru = SC.tru_de, im1 = P.can_can_tru_de_001;
        slPlace(add(pools.backE.take()), im1, piv.x, piv.y, tru.truc, tru.ti_le * u, dir < 0);
        const don = SC.don_ngang, im2 = P.can_can_don_ngang_002;
        slPlace(add(pools.backE.take()), im2, piv.x, piv.y, don.truc, don.ti_le * u, dir < 0, dir * cc.goc_do);
        // xích: từ điểm treo xuống hai móc trên vành đĩa
        // mỗi sợi xích rải từng mắt (mắt xích chẵn quay nghiêng nên trông mảnh lại)
        const ch = P.can_can_mat_xich_003, cm = SC.mat_xich.moc, clen = cm[1][1] - cm[0][1], link = (phone ? 40 : 28) * u;
        for (const disc of cc.dia) {
          const A = scenePt(disc.diem_treo);
          for (const m2 of disc.moc_xich) {
            const B = scenePt(m2), dx = B.x - A.x, dy = B.y - A.y, Lc = Math.hypot(dx, dy);
            const rot = Math.atan2(dy, dx) * 180 / Math.PI - 90, n = Math.max(2, Math.round(Lc / link));
            for (let i = 0; i < n; i++) {
              const q = i / n;
              slPlace(add(pools.backE.take()), ch, A.x + dx * q, A.y + dy * q, cm[0], (Lc / n) / (clen * .82), false, rot, i % 2 ? .38 : 1);
            }
          }
          const ds = SC.dia_sau, H0 = scenePt(disc.moc_xich[0]);
          slPlace(add(pools.backE.take()), P.can_can_dia_sau_004, H0.x, H0.y, ds.moc[0], ds.ti_le * u, dir < 0);
          const dt = SC.dia_truoc;
          slPlace(add(pools.front.take()), P.can_can_dia_truoc_005, H0.x, H0.y, dt.moc[0], dt.ti_le * u, dir < 0);
        }
        // chiếc lông nằm trên đĩa trái (39-64)
        if (frameNo >= 39 && frameNo <= 64) {
          const lf = cc.dia[0], fp = scenePt(lf.mat_dia), im = P.long_vu_kieu_02_001;
          slPlace(add(pools.front.take()), im, fp.x, fp.y - 6 * u, [im.W / 2, im.H * .55], u * .55, dir < 0, dir * 78);
        }
      }
      // lông vũ bay: dựng lên quanh Selina (13-30), rơi khi tan cánh (65-72)
      const nF = phone ? 5 : 10;
      for (let i = 0; i < nF; i++) {
        const kind = 1 + (i % 6), im = P['long_vu_kieu_0' + kind + '_00' + (1 + (Math.floor(f / 2 + i) % 4))];
        if (!im) continue;
        let p = null, op = 1;
        if (f >= 13 && f <= 32) {
          const q = slClamp((f - 13 - i * .8) / 16);
          if (q <= 0 || q >= 1) continue;
          p = heroPt([460 + Math.sin(i * 2.3) * 240 + Math.sin(f / 4 + i) * 20, 930 - q * 700]);
          op = Math.min(1, q * 5, (1 - q) * 4);
        } else if (f >= 65) {
          const q = slClamp((f - 65 - i * .35) / 7);
          if (q <= 0) continue;
          p = scenePt([1110 + Math.sin(i * 1.9) * 700 + Math.sin(f / 3 + i) * 30, 60 + q * 820]);
          op = Math.min(1, q * 5, (1 - q) * 3 + .2);
        } else continue;
        const el = pools.top.take();
        slPlace(el, im, p.x, p.y, [im.W / 2, im.H / 2], u * (.28 + (i % 3) * .06), i % 2 === 0, Math.sin(f / 3 + i) * 25);
        el.style.opacity = op.toFixed(3);
      }
      // địch: được nâng lên đĩa phải (29-32), theo đĩa; khung 41 bị hất lên; 66-70 rơi xuống đất
      const right = cc && cc.dia[1];
      if (right && frameNo >= 29 && frameNo <= 69) {
        const sp = scenePt(right.mat_dia);
        let tx = sp.x, ty = sp.y + 4 * u;
        if (frameNo <= 32) { const q = slSmooth(slClamp((f - 29) / 3.5)); tx = slLerp(E.x, tx, q); ty = slLerp(E.ground, ty, q); }
        if (f >= 41 && f < 47) ty -= Math.sin(Math.PI * slClamp((f - 41) / 5)) * E.h * .55;
        if (frameNo >= 65) { const q = slClamp((f - 65) / 4); ty = slLerp(ty, scenePt([1440, 938]).y, q * q); tx = slLerp(tx, scenePt([1440, 938]).x, q); }
        eo.x = dir * (tx - E.x); eo.y = ty - E.ground;
        enemyOnPlate = true;
      } else if (enemyOnPlate && frameNo > 69) {
        const gp = scenePt([1440, 938]);
        eo.x = dir * (gp.x - E.x); eo.y = gp.y - E.ground;
      }
    };

    /* ===== Ảnh cận A / B / C ===== */
    const cutins = Object.entries(SL_CUT).map(([at, i]) => {
      const fr = FR[+at - 1], cm = fr && fr.can_mat;
      if (!cm) return null;
      const im = M.fx[cm.n];
      const box = document.createElement('div');
      box.style.cssText = 'position:absolute;top:10%;height:72%;overflow:hidden;z-index:6;pointer-events:none;border:2px solid #f6dc92;box-shadow:0 0 0 1px #0008,0 6px 20px #0007;background:#1a1408;visibility:hidden';
      const img = document.createElement('img');
      img.src = im.src; img.alt = '';
      img.style.cssText = 'width:100%;height:100%;object-fit:cover;object-position:50% 20%;display:block';
      box.append(img);
      stage.append(box);
      nodes.push(box);
      return { at: +at, i, box, hold: (SL_STOP.kl[at] || [300])[0] };
    }).filter(Boolean);
    const stepCutins = now => {
      for (const c of cutins) {
        if (!c.on || now > c.on + c.hold + 120) { c.box.style.visibility = 'hidden'; continue; }
        if (!c.side) {
          c.side = (c.i % 2 ? -1 : 1) * dir > 0 ? 'right' : 'left';
          c.box.style.width = Math.round(stage.clientWidth * (phone ? .3 : .2)) + 'px';
          c.box.style.left = c.side === 'left' ? '3%' : '';
          c.box.style.right = c.side === 'right' ? '3%' : '';
        }
        const d = now - c.on, p = Math.min(slClamp(d / 130), slClamp((c.hold + 120 - d) / 130));
        c.box.style.visibility = '';
        c.box.style.transform = `translateX(${((1 - slOut(p)) * 120 * (c.side === 'left' ? -1 : 1)).toFixed(1)}%)`;
      }
    };
    let subEl = null;
    const sub = text => {
      subEl = document.createElement('div');
      subEl.textContent = text;
      subEl.style.cssText = 'position:absolute;left:50%;top:16%;transform:translateX(-50%);z-index:8;pointer-events:none;font:italic 700 clamp(16px,2.8vw,28px) Georgia,serif;color:#fff4cc;text-shadow:0 1px 4px #000c;opacity:0;transition:opacity .25s;white-space:nowrap';
      stage.append(subEl);
      nodes.push(subEl);
      requestAnimationFrame(() => { if (subEl) subEl.style.opacity = '1'; });
      setTimeout(() => { if (subEl) subEl.style.opacity = '0'; }, 1500);
    };

    /* ===== Đồng hồ ===== */
    const nF = FR.length;
    const artEnd = nF * FD;
    const stops = Object.entries(SL_STOP[move] || {}).map(([f, [ms, quiet]]) => ({ at: (f - 1) * FD + FD * .5, left: ms, hold: ms, quiet: !!quiet, f: +f }));
    stops.sort((x, y) => x.at - y.at);
    let tt = 0, last = performance.now(), cueDone = 0, hitNo = 0;
    const CUE = {
      dt1: { 1: ['silk'], 7: ['breeze'], 13: ['thud', '__hit'], 15: ['pebbles'] },
      dt2: { 1: ['flap'], 8: ['lock0'], 10: ['lock1'], 12: ['lock2'], 14: ['swish', 'bell', '__hit'], 18: ['flap'] },
      lk: {
        1: ['hum'], 11: ['note0', '__hit'], 12: ['step'], 15: ['note1', '__hit'], 16: ['step'], 20: ['note2', '__hit'], 21: ['step'], 24: ['note3', '__hit'],
        25: ['step'], 29: ['note4', '__hit'], 30: ['step'], 33: ['note5', '__hit'], 34: ['step'], 38: ['note6', '__hit'], 39: ['step'], 41: ['ring'],
        51: ['__hush'], 54: ['__open', 'press', '__hit'], 55: ['pebbles'], 58: ['dust']
      },
      kl: {
        1: ['inhale'], 13: ['__voice', 'choir0'], 17: ['choir1'], 21: ['choir2'], 25: ['clouds', '__fin1'], 30: ['chain'], 33: ['feather'], 40: ['__hush'],
        41: ['__open', 'gong', '__hit', 'chain'], 43: ['choir1'], 55: ['chime', '__hit'], 57: ['fall'], 60: ['impact', '__hit', 'chain'], 63: ['__say'],
        64: ['crystal', '__hit'], 65: ['dust'], 70: ['cloth']
      }
    }[move];
    const shake = k => stage.animate([{ transform: 'translateY(0)' }, { transform: `translateY(${(7 * k).toFixed(1)}px)` }, { transform: `translateY(${(-2 * k).toFixed(1)}px)` }, { transform: 'translateY(0)' }], { duration: 260, easing: 'ease-out' });
    const handle = (n, now) => {
      for (const c of CUE[n] || []) {
        if (c === '__hit') { damage(hitNo); hitNo++; }
        else if (c === '__hush') SL_SOUND('hush');
        else if (c === '__open') SL_SOUND('open');
        else if (c === '__voice') { try { VO.play(voCh(a), 'selina_tf', { max: 1200 }); } catch (_) { /* không có giọng */ } }
        else if (c === '__fin1') { try { VO.play(voCh(a), 'selina_fin1', { max: 600 }); } catch (_) { /* không có giọng */ } }
        else if (c === '__say') { sub('“Đã cân xong.”'); try { VO.play(voCh(a), 'selina_fin2', { max: 600 }); } catch (_) { slSay('Đã cân xong'); } }
        else { const m = c.match(/^(\w+?)(\d)$/); if (m) SL_SOUND(m[1], +m[2]); else SL_SOUND(c); }
      }
      if (move === 'dt1' && n === 13) { kicks.push([now, 'press', 1.2]); shake(1); }
      if (move === 'dt2' && n === 14) kicks.push([now + 20, 'push', 1.1]);
      if (move === 'lk' && D.hits.includes(n) && n < 54) kicks.push([now, n === 20 ? 'push' : 'up', .8]);
      if (move === 'lk' && n === 54) { kicks.push([now, 'press', 1.6]); shake(1.5); }
      if (fin && (n === 41 || n === 60 || n === 64)) shake(n === 64 ? 1.6 : 1.1);
      if (fin && n === 60) kicks.push([now, 'press', 1.2]);
      if (fin && SL_CUT[n] != null) { const c = cutins.find(x => x.at === n); if (c) c.on = now; }
    };
    // lk: địch bị hất dần lên theo điểm va chạm của từng bậc, treo trên cao, khung 51-54 bị ép xuống đất
    const liftAt = f => {
      if (!steps.length) return 0;
      const y0 = steps[0].va_cham[1];
      let lift = 0;
      for (let i = 0; i < steps.length; i++) {
        const st = steps[i], prevY = i ? steps[i - 1].va_cham[1] : y0, q = slOut(slClamp((f - st.khung_trung) / 2.5));
        if (f >= st.khung_trung - .01) lift = (y0 - slLerp(prevY, st.va_cham[1], q));
      }
      if (f >= 40) lift = y0 - 317;
      if (f >= 51) lift *= 1 - Math.pow(slClamp((f - 51) / 3), 2);
      return lift;
    };

    const render = now => {
      const frameNo = Math.min(nF, Math.floor(tt / FD) + 1), fi = frameNo - 1, f = frameNo + (tt % FD) / FD;
      const fr = FR[fi], pose = M.poses[fi] || M.poses.slice(0, fi).reverse().find(Boolean);
      // Selina (ẩn khi bản khổng lồ thay thế, 43-56)
      const giantNow = fin && frameNo >= 43 && frameNo <= 56;
      actor.style.visibility = giantNow ? 'hidden' : '';
      if (pose) {
        if (actor.getAttribute('src') !== pose.src) { actor.src = pose.src; actor.style.width = pose.w + 'px'; actor.style.height = pose.h + 'px'; }
        // vị trí trôi mượt giữa hai khung (lúc bay lên mây chân không nhảy bậc)
        const nx = FR[Math.min(fi + 1, nF - 1)].stage, fr0 = (tt % FD) / FD;
        let sp = heroPt([slLerp(fr.stage[0], nx[0], fr0), slLerp(fr.stage[1], nx[1], fr0)]);
        if (fin && frameNo <= 12) { const q = slSmooth(slClamp((f - 1) / 11)); sp = { x: slLerp(home.x, sp.x, q), y: sp.y }; }
        slPlace(actor, pose, sp.x, sp.y, fr.foot, g * (fr.n || 1), dir < 0);   // n: chuẩn hóa các tư thế gói vẽ to hơn
      }
      drawFx(fi, frameNo);
      if (move === 'lk') eo.y = -liftAt(f) * gE;
      applyEnemy(now);
      stepCutins(now);
    };

    /* ===== Bắt đầu ===== */
    shout(a, SL_NAMES[move], 1);
    render(last);
    hid(attacker, 1);
    hidden = true;

    await new Promise((resolve, reject) => {
      let endAt = 0, kneelAt = 0;
      const loop = now => {
        try {
          if (!live() || !actor.isConnected) return resolve();
          const step = Math.min(50, Math.max(0, now - last));
          last = now;
          ttPlay.tt = tt;
          const stop = stops[0];
          if (window.slPauseAt != null && tt >= window.slPauseAt) { render(now); requestAnimationFrame(loop); return; }   // chỉ dùng khi chụp ảnh kiểm tra
          if (stop && tt >= stop.at) {
            stop.left -= step;
            jitter = stop.quiet ? 0 : Math.sin((stop.hold - stop.left) * .2) * 3 * Math.max(0, stop.left / stop.hold);
            if (stop.left <= 0) { stops.shift(); jitter = 0; }
          } else if (tt < artEnd) {
            const fNow = Math.floor(tt / FD) + 1, slow = (SL_SLOW[move] || []).find(([a1, b1]) => fNow >= a1 && fNow <= b1);
            let next = tt + step * (slow ? slow[2] : rate);
            if (stop && next >= stop.at) next = stop.at;
            tt = Math.min(next, artEnd);
          }
          const cur = Math.min(nF, Math.floor(tt / FD) + 1);
          while (cueDone < cur) { cueDone++; handle(cueDone, now); }
          if (tt >= artEnd) {
            if (fin && result.fatal) {
              if (!kneelAt) kneelAt = now + 500;
              const q = slSmooth(slClamp((now - kneelAt) / 700));
              eo.sy = 1 - .17 * q; eo.r = 7 * q;
              render(now);
              if (q >= 1) return resolve();
            } else {
              if (!endAt) endAt = now + 380;
              render(now);
              if (now >= endAt) return resolve();
            }
          } else render(now);
          requestAnimationFrame(loop);
        } catch (err) { reject(err); }
      };
      requestAnimationFrame(loop);
    });
  } catch (error) {
    if (!live()) return;
    console.error('Selina animation:', error);
    damage();
  } finally {
    SL_SOUND('open');
    cam.style.filter = before.camF;
    if (hidden && live() && holder.firstElementChild === original) hid(attacker, 0);
    enemy.style.opacity = before.opacity;
    if (moved) {
      const from = { translate: enemy.style.translate || '0px 0px', rotate: enemy.style.rotate || '0deg', scale: enemy.style.scale || '1 1' };
      const to = { translate: before.translate || '0px 0px', rotate: before.rotate || '0deg', scale: before.scale || '1 1' };
      Object.assign(enemy.style, { translate: before.translate, rotate: before.rotate, scale: before.scale });
      const fall = result.fatal && damaged;
      if (live()) enemy.animate([from, to], { duration: fall ? 900 : 300, delay: fall ? 2000 : 0, fill: 'backwards', easing: 'ease-out' }).finished.catch(() => {})
        .then(() => { if (live() && !fall) enemy.style.transformOrigin = before.origin; });
      else enemy.style.transformOrigin = before.origin;
    }
    nodes.forEach(n => n && n.remove());
    if (damaged && result.fatal && live()) showKO();
  }
}
