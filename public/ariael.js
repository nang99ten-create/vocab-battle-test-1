/* Ariael — Người giữ sách (ảnh dựng bằng tools/build_ariael_book.py, số đo trong public/ardata.js).
 *
 * Linh hồn: ĐIỀU GÌ VIẾT VÀO SÁCH THÌ THÀNH SỰ THẬT — và chữ trong sách là từ vựng người chơi vừa học.
 *   dt1 Thánh Thư Trùy        quăng sách trên xích, mặt trời lóe trên bìa khi trúng (khung 10)
 *   dt2 Ấn Thư                bìa sách thành con dấu, in TỪ VỪA TRẢ LỜI ĐÚNG lên dấu và lên người địch (khung 16)
 *   lk  Thánh Pháp Chấm Câu   gạch chân, dấu hỏi móc, ngoặc kẹp, dấu phẩy ngắt nhịp, gạch ngang xuyên, chấm than nện
 *   kl  Trang Cuối Cùng       cảnh gập thành sách giấy, tháp sụp, sách nghiêng, lật trang, dấu chấm hết, khép sách
 *
 * Ảnh tư thế phát theo bảng của gói (24 khung/giây, chậm lại bằng AR_SPEED), không khung nội suy, không pha hai ảnh.
 * Chữ, cảnh giấy dựng hình, tháp, địch hóa giấy, bìa khép, khe sáng... vẽ bằng code.
 *
 * Tọa độ gói tính trên sân mẫu 1920 x 1080: Ariael đứng ở (540, 930), đối thủ ở (1300, 930).
 * Đổi sang sân game: điểm quanh Ariael theo cỡ của cô (gH), điểm quanh đối thủ theo vị trí và cỡ của đối thủ (gE),
 * cảnh giấy của kết liễu theo cỡ wS (to gần hết màn hình). Đứng bên phải thì lật vị trí và hướng đánh,
 * riêng chữ, dấu hỏi, dấu phẩy, chấm than không bị lật ngược.
 *
 * Chỉnh nhanh: AR_SPEED (tốc độ), AR_STOP (khựng ở từng khung trúng, ms), AR_GROW (độ to hiệu ứng).
 */
const AR_ROOT = '/sprites/ariael/';
const AR_UNIT = .86;                          // đơn vị game trên mỗi px ảnh tư thế (đứng cao ~398 như bản cũ)
const AR_NAMES = { dt1: 'Thánh Thư Trùy!', dt2: 'Ấn Thư!', lk: 'THÁNH PHÁP CHẤM CÂU!', kl: 'TRANG CUỐI CÙNG' };
const AR_SPEED = { dt1: .52, dt2: .52, lk: .45, kl: .34 };     // 1 = 24 khung/giây như gói
// kết liễu chậm thêm ở từng đoạn kể chuyện để người chơi kịp hiểu (khung đầu, khung cuối, tốc độ)
const AR_SLOW = { kl: [[1, 12, .3], [13, 25, .24], [26, 42, .3], [43, 50, .26], [51, 60, .3], [61, 72, .36]] };
const AR_GROW = { dt1: 1.6, dt2: 1.6, lk: 2.05, kl: 1.22 };      // độ to hiệu ứng so với gợi ý của gói
const AR_GROW_BOOK = 1.4;                     // riêng quyển sách / con dấu: to hơn một chút thôi
const AR_FADE_IN = { dt1: 1.6, dt2: 1.6, lk: 2.2, kl: 3 };   // số khung để một vật thể hiện dần (mờ -> rõ, nhỏ -> đúng cỡ)
const AR_LINGER = { dt1: 3, dt2: 3, lk: 7, kl: 7 };      // vật thể vừa hết còn giữ thêm vài khung, mờ dần
// chú thích từng bước để người chơi hiểu ý tưởng: dấu câu nào viết ra thì thành sự thật
const AR_NOTE = {
  kl: { 1: ['I', 'Ariael mở sách: “Mở sách!”'], 13: ['II', 'Chiến trường hóa trang sách, kẻ địch thành nhân vật giấy'],
    26: ['III', 'Tòa tháp hất nhân vật vào trong trang sách'], 31: ['IV', 'Nhân vật bị in hằn lên trang giấy'],
    43: ['V', 'Lật trang: nhân vật bị cuốn theo trang sách rồi biến mất'], 51: ['VI', 'Gom các từ đã học, viết dấu chấm hết'], 58: ['VII', 'Ấn mực vào giữa hai trang, giam nhân vật vĩnh viễn'] }
};
// khựng ở khung trúng (ms thật); quiet = im lặng, đứng yên tuyệt đối (dấu phẩy, giọt mực treo)
const AR_STOP = {
  dt1: { 10: [230] },
  dt2: { 16: [280] },
  lk: { 12: [190], 21: [190], 31: [230], 34: [350, 1], 43: [210], 51: [260], 54: [320] },
  kl: { 26: [200], 31: [230], 36: [110], 38: [110], 40: [110], 42: [150], 50: [220], 55: [500, 1], 59: [300], 65: [300] }
};
const AR_FALLBACK = ['light', 'truth', 'hope', 'word', 'dawn'];

const arSrc = (dir, name, v) => AR_ROOT + dir + '/' + name + '.webp?v=' + v;
// vụ nổ vẽ thêm (ảnh người chơi gửi, cắt thành khung 576 px): xoáy vàng (dấu hỏi hút địch), cầu vàng (dấu phẩy nổ tung), hồng (tia sao kết liễu)
const AR_BURST = { no_hong: { n: 9, w: 576, h: 576, v: 'c0dff6bf' }, no_xoay: { n: 9, w: 576, h: 576, v: 'a4d0014d' }, no_cau: { n: 9, w: 576, h: 576, v: 'c4dca928' } };
const arBurstSrc = (k, i) => AR_ROOT + 'no/' + k + '_' + String(i).padStart(2, '0') + '.webp?v=' + AR_BURST[k].v;
const AR_IDLE = { ...ARD.idle, src: arSrc('loop', 'idle', ARD.idle.v) };
const AR_NHO = arSrc('loop', 'nho', ARD.nho.v);
const AR_PART = Object.fromEntries(Object.entries(ARD.parts).map(([n, p]) => {
  const [ox, oy, w, h, k, v] = p.img;
  return [n, { ...p, ox, oy, w, h, k, src: arSrc('part', n, v) }];
}));
const AR_MV = Object.fromEntries(Object.entries(ARD.moves).map(([m, d]) => {
  const pad = n => String(n).padStart(2, '0');
  const img = (arr, src) => { const [ox, oy, w, h, k] = arr; return { ox, oy, w, h, k, src }; };
  return [m, {
    poses: d.frames.map((f, i) => img(f.img, arSrc('pose', m + pad(i + 1), f.img[5]))),
    fx: d.fx.map(e => ({ ...e, im: img(e.img, arSrc('fx', m + '_' + e.n, e.img[5])) }))
  }];
}));

(() => {
  const so = CHS.length, TW = Math.round(AR_IDLE.w * AR_UNIT);
  SPR.ar1 = SPR.ar2 = AR_IDLE.src;
  NHO.ar1 = NHO.ar2 = AR_NHO;
  HOMEAX.ar1 = HOMEAX.ar2 = (AR_IDLE.root[0] - AR_IDLE.ox) / AR_IDLE.w;
  CARDBB.ar1 = CARDBB.ar2 = [0, 1];
  const sk = [AR_NAMES.dt1, AR_NAMES.dt2], ult = AR_NAMES.lk;
  CHS.push({ n: 'Ariael', F: [
    { img: 'ar1', ar: 1, w: TW, t: 'Ariael', u: 'orb', c1: '#fff3c4', c2: '#e8b94a', sk, ult },
    { img: 'ar2', ar: 2, w: TW, t: 'Ariael', u: 'orb', c1: '#fffbe6', c2: '#f2c75c', sk, ult }] });
  NHOM_NV[so] = 'ariael';
  NHOM.ariael = [AR_IDLE.src, AR_NHO];
  CARDS[so] = { src: AR_NHO, c1: '#fff3c4', c2: '#e8b94a', zap: '#fffbe6', title: 'Trang Cuối Cùng!', r: .75 };
  ganAnhThe(CARDS[so]);
})();

/* ===== Từ vựng: chỉ dùng từ ĐÃ trả lời đúng (kết quả đã công bố), không bao giờ là câu đang / sắp hỏi ===== */
const AR_WORDS = [[], []];
S.on('q', q => { if (q.i === 0) { AR_WORDS[0] = []; AR_WORDS[1] = []; } });
S.on('res', r => {
  (r.ok || []).forEach((ok, i) => {
    const w = ok && r.w ? String(r.w).trim() : '';
    if (w && i < 2) { const l = AR_WORDS[i]; const k = l.indexOf(w); if (k >= 0) l.splice(k, 1); l.push(w); }
  });
});
const arWordNow = (a, r) => (r && r.ok && r.ok[a] && r.w ? String(r.w).trim() : '') || AR_WORDS[a].at(-1) ||
  AR_FALLBACK[(Math.random() * AR_FALLBACK.length) | 0];
const arWordList = (a, r) => {
  const l = [...AR_WORDS[a]];
  const w = r && r.ok && r.ok[a] && r.w ? String(r.w).trim() : '';
  if (w && !l.includes(w)) l.push(w);
  return (l.length ? l : AR_FALLBACK).slice(-12);
};

/* Chữ vẽ bằng code: phông có chân kiểu sách cổ, ruột vàng, viền xanh đen; vẽ một lần ra canvas rồi chỉ co dãn. */
const arWordCache = new Map();
function arWordCanvas(word) {
  if (arWordCache.has(word)) return arWordCache.get(word);
  const px = 72, pad = 14;
  const c = document.createElement('canvas'), x = c.getContext('2d');
  const font = `700 ${px}px "Cormorant Garamond","Palatino Linotype","Book Antiqua",Palatino,Georgia,"Times New Roman",serif`;
  x.font = font;
  const w = Math.ceil(x.measureText(word).width) + pad * 2, h = Math.ceil(px * 1.25) + pad;
  c.width = w; c.height = h;
  x.font = font;
  x.textAlign = 'center';
  x.textBaseline = 'middle';
  x.lineJoin = 'round';
  x.strokeStyle = '#0f1d36';
  x.lineWidth = 10;
  x.strokeText(word, w / 2, h / 2 + 2);
  const g = x.createLinearGradient(0, h * .2, 0, h * .85);
  g.addColorStop(0, '#fff6c8'); g.addColorStop(.45, '#f2c75c'); g.addColorStop(1, '#b87a1c');
  x.fillStyle = g;
  x.fillText(word, w / 2, h / 2 + 2);
  const out = { c, w, h };
  arWordCache.set(word, out);
  return out;
}

const arClamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const arLerp = (a, b, p) => a + (b - a) * p;
const arSmooth = p => p * p * (3 - 2 * p);
const arOut = p => 1 - (1 - p) * (1 - p);
const arBack = p => { const s = 2.2; p -= 1; return p * p * ((s + 1) * p + s) + 1; };     // bật quá một chút rồi đứng yên
function arBox(el) {
  const field = $('#fx'), f = field.getBoundingClientRect(), r = el.getBoundingClientRect();
  const k = f.width / (field.offsetWidth || f.width || 1) || 1;
  return { x: (r.left - f.left) / k, y: (r.top - f.top) / k, w: r.width / k, h: r.height / k };
}

/* ===== Âm thanh: file thu sẵn (sprites/audio/ariael/), thiếu file thì tiếng tổng hợp; tất cả qua một bus để dấu phẩy tắt tiếng được ===== */
const AR_VER = {"blow":"b86d0ab0","chain":"d4caec25","clamp":"ec1c9237","click":"1faf57b2","clink":"cb71c223","close":"a8af0e0e","cut":"797db771","drag":"3e1d2e2d","drop":"d6ca8025","erase":"2ea6e268","flat":"ec40c0d6","gong":"d083cc46","latch":"7681e782","page":"a071abf5","pages":"a79ca290","pop":"0d8adde9","rise":"4010b3e8","rustle":"aa55e81c","scrape":"63df8dbe","scratch":"2ee8a06e","shut":"b49ff78b","slam":"a12b7f87","stamp":"41a689fd","swoosh":"4d96679b","tick0":"2654683c","tick1":"5fbcb412","tick2":"03cabb4c","tick3":"c969a43f","whoosh":"605618c6"};
const AR_GAIN = {"blow":8.0,"click":1.69,"clink":2.21,"drag":2.74,"erase":2.72,"page":2.03,"pages":1.35,"rustle":7.18,"scrape":4.47,"scratch":2.39,"swoosh":8.0,"tick0":1.87,"tick3":1.12};   // nâng file thu nhỏ (đo độ to lúc gắn), không sửa file mp3
const arSnd = n => '/sprites/audio/ariael/ariael-' + n + '.mp3?v=' + AR_VER[n];

const AR_SOUND = (() => {
  let bus = null;
  const out = () => { const a = ac(); if (!bus) { bus = a.createGain(); bus.connect(a.destination); } return [a, bus]; };
  const lv = () => vol * (muted ? 0 : 1);
  const tn = (f1, f2, d, type, g, t0 = 0) => {
    const [a, b] = out(), o = a.createOscillator(), n = a.createGain(), t = a.currentTime + t0;
    o.type = type; o.frequency.setValueAtTime(f1, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f2), t + d);
    n.gain.setValueAtTime(.0001, t); n.gain.exponentialRampToValueAtTime(Math.max(.0002, g * lv()), t + .01); n.gain.exponentialRampToValueAtTime(.0001, t + d);
    o.connect(n).connect(b); o.start(t); o.stop(t + d + .02);
  };
  const ns = (d, g, f, t0 = 0, q = .8, type = 'lowpass') => {
    const [a, b] = out(), len = Math.max(1, (a.sampleRate * d) | 0), buf = a.createBuffer(1, len, a.sampleRate), ch = buf.getChannelData(0);
    for (let i = 0; i < len; i++) ch[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const s = a.createBufferSource(), fl = a.createBiquadFilter(), n = a.createGain(), t = a.currentTime + t0;
    s.buffer = buf; fl.type = type; fl.frequency.value = f; fl.Q.value = q; n.gain.value = g * lv();
    s.connect(fl).connect(n).connect(b); s.start(t);
  };
  const kit = {
    page: () => { ns(.12, .25, 3200, 0, 1, 'bandpass'); ns(.1, .18, 2400, .07, 1, 'bandpass'); },
    pages: () => { for (let i = 0; i < 5; i++) ns(.09, .2 - i * .03, 3000, i * .09, 1, 'bandpass'); },
    shut: () => { ns(.14, .5, 900); tn(160, 70, .16, 'sine', .3); },
    chain: () => { [0, .05, .11].forEach((t, i) => tn(2400 + i * 300, 2100, .06, 'triangle', .08, t)); },
    whoosh: () => { ns(.3, .35, 1400, 0, .7, 'bandpass'); },
    gong: () => { tn(196, 180, 1.1, 'sine', .45); tn(392, 380, .8, 'sine', .18); tn(588, 560, .5, 'triangle', .08); ns(.15, .3, 700); },
    clink: () => { tn(2600, 2400, .05, 'square', .06); tn(3100, 2900, .05, 'square', .05, .07); },
    rustle: () => { ns(.35, .14, 2800, 0, .6, 'bandpass'); },
    scratch: () => { ns(.22, .2, 5200, 0, 2, 'bandpass'); },
    latch: () => { tn(1800, 1200, .05, 'square', .1); ns(.05, .25, 2600); },
    stamp: () => { ns(.4, .9, 260); tn(90, 38, .5, 'sine', .85); [0, .12, .25].forEach((t, i) => tn(3200 - i * 300, 3000, .2, 'triangle', .05, .1 + t)); },
    scrape: () => { ns(.35, .35, 4200, 0, 1.4, 'bandpass'); tn(1400, 900, .3, 'sawtooth', .04); },
    rise: () => { tn(300, 1300, .45, 'triangle', .12); },
    clamp: () => { tn(2100, 1800, .07, 'square', .14); tn(2150, 1850, .07, 'square', .14, .005); ns(.08, .35, 3000); },
    cut: () => { ns(.12, .55, 6000, 0, 1.5, 'highpass'); tn(2400, 600, .1, 'sawtooth', .06); },
    slam: k => { ns(.35, .7, 320); tn(140 * (k || 1), 45, .4, 'sine', .7); },
    blow: () => { ns(.6, .18, 1200, 0, .5); },
    pop: k => { tn(220 + k * 70, 520 + k * 90, .12, 'triangle', .14); ns(.08, .22, 2600, 0, 1, 'bandpass'); },
    tick: k => { tn(1200 - k * 220, 900 - k * 180, .06, 'square', .12); },
    erase: () => { ns(.5, .2, 2200, 0, .6, 'bandpass'); },
    swoosh: () => { ns(.5, .35, 900, 0, .6); },
    flat: () => { ns(.18, .7, 500); tn(100, 50, .2, 'sine', .4); },
    drag: () => { ns(.9, .16, 1800, 0, .6, 'bandpass'); tn(600, 1500, .9, 'sine', .04); },
    drop: () => { tn(420, 120, .3, 'sine', .55); ns(.2, .45, 600, .02); },
    close: () => { ns(.6, 1, 180); tn(70, 28, 1.1, 'sine', 1); tn(55, 25, 1.2, 'sine', .6, .03); },
    click: () => { tn(2200, 1900, .04, 'square', .1); },
    hush: () => { const [a, b] = out(); b.gain.cancelScheduledValues(a.currentTime); b.gain.setTargetAtTime(0, a.currentTime, .01); },
    open: () => { const [a, b] = out(); b.gain.cancelScheduledValues(a.currentTime); b.gain.setValueAtTime(1, a.currentTime); }
  };
  return (name, k) => {
    try {
      if (name !== 'hush' && name !== 'open') {
        const f = name === 'tick' ? 'tick' + (k || 0) : name;
        if (AR_VER[f] && SND.play(arSnd(f), { bus: out()[1], gain: AR_GAIN[f] || 1, rate: name === 'slam' && k ? 1 / k : 1 })) return;
      }
      kit[name]?.(k);
    } catch (_) { /* máy không có âm thanh */ }
  };
})();

/* Tải ngầm ảnh của Ariael khi cô có mặt trong phòng. */
const arMoveImages = m => [...AR_MV[m].poses.map(p => p.src), ...AR_MV[m].fx.map(e => e.im.src),
  ...(m === 'lk' ? ['no_xoay', 'no_cau'].flatMap(k => Array.from({ length: AR_BURST[k].n }, (_, i) => arBurstSrc(k, i + 1))) : []),
  ...(m === 'kl' || m === 'lk' ? Object.values(AR_PART).map(p => p.src) : [])];
const arWarm = (() => {
  let done = false;
  return () => {
    if (done) return;
    done = true;
    Object.keys(AR_VER).forEach(n => { try { SND.load(arSnd(n)); } catch (_) { /* bỏ qua */ } });
    const list = [...new Set(['dt1', 'dt2', 'lk', 'kl'].flatMap(arMoveImages))];
    const next = () => { const s = list.shift(); if (s) fetch(s).then(r => r.blob()).catch(() => {}).then(next); };
    for (let i = 0; i < 4; i++) next();
  };
})();
{
  const isAr = ch => (CHS[ch] || {}).n === 'Ariael';
  let timer = 0;
  S.on('room', r => { clearTimeout(timer); if (r.players.some(p => p && isAr(p.ch))) timer = setTimeout(arWarm, r.state === 'lobby' ? 4000 : 0); });
  const enter = trEnter;
  trEnter = ch => { if (isAr(ch)) arWarm(); return enter(ch); };
}

function arLayer(parent, z, before) {
  const d = document.createElement('div');
  d.style.cssText = 'position:absolute;left:0;top:0;width:100%;height:100%;pointer-events:none;overflow:visible' + (z != null ? ';z-index:' + z : '');
  if (before) parent.insertBefore(d, before); else parent.append(d);
  return d;
}
function arImg(host, src, w, h) {
  const el = document.createElement('img');
  el.alt = ''; el.draggable = false;
  el.style.cssText = 'position:absolute;left:0;top:0;pointer-events:none;max-width:none;transform-origin:0 0;filter:none';
  if (src) el.src = src;
  if (w) { el.style.width = w + 'px'; el.style.height = h + 'px'; }
  host.append(el);
  return el;
}

let arAlt = 0;

async function arPlay(a, t, result, kind) {
  const generation = gen, live = () => generation === gen;
  const move = kind === 'fin' ? 'kl' : kind === 'combo' ? 'lk' : (arAlt++ % 2 ? 'dt2' : 'dt1');
  if (kind === 'fin') SL = 1;
  const D = ARD.moves[move], M = AR_MV[move], FR = D.frames, FPS = ARD.fps, FD = 1000 / FPS;
  const rate = AR_SPEED[move], fin = move === 'kl';
  const attacker = $('#c' + a), enemy = $('#c' + t), holder = attacker.querySelector('.in'), original = holder.firstElementChild;
  const field = $('#fx'), cam = $('#cam'), stage = $('#stage');
  const dir = a === 0 ? 1 : -1;
  const enemyImg = enemy.querySelector('.in img');
  const before = {
    translate: enemy.style.translate, rotate: enemy.style.rotate, scale: enemy.style.scale, origin: enemy.style.transformOrigin,
    opacity: enemy.style.opacity, clip: enemy.style.clipPath, camF: cam.style.filter
  };
  const nodes = [], paused = [], wordEls = [], bursts = [];
  let hidden = false, moved = false, damaged = false, kneel = false, lost = 0;
  const max = room.cfg.hp, pre = Math.min(max, parseInt(($('#t' + t) || {}).textContent || '', 10) || result.hp[t] + result.dmg);
  const hitsN = D.hits.length;
  // sát thương chia theo từng nhát trúng; nhát cuối nhận phần còn lại (máu chỉ trừ lúc trúng, server vẫn quyết định tổng)
  const damage = (i = hitsN - 1) => {
    if (!live()) return;
    const last = i >= hitsN - 1;
    if (last) { if (damaged) return; damaged = true; setHp(t, result.hp[t], max); }
    else { lost += Math.round(result.dmg / (hitsN + 1)); setHp(t, Math.max(result.hp[t], pre - lost), max); }
    const b = arBox(enemyImg || enemy);
    pop('-' + (last ? Math.max(0, result.dmg - lost) : Math.round(result.dmg / (hitsN + 1))), b.x + b.w / 2 + 18, b.y + b.h * .2, last ? 46 : 32, '#ffe36b');
  };

  try {
    /* ----- tải và giải mã trước ----- */
    const order = [...new Set([...M.poses.map(p => p.src), ...M.fx.map(e => e.im.src), ...(move === 'kl' || move === 'lk' ? Object.values(AR_PART).map(p => p.src) : [])])];
    let failed = false;
    await Promise.all(order.map(s => { const it = anhKho(s); return it.p.then(() => { if (!it.im.naturalWidth) failed = true; }); }));
    if (!live() || holder.firstElementChild !== original) return;
    if (failed) throw new Error('Ariael sprite could not be decoded.');

    /* ===== Hình học ===== */
    const W = field.offsetWidth, FH = field.offsetHeight, phone = W < 520;
    const ib = arBox(original);
    const s = ib.h / AR_IDLE.h;                      // px sân trên mỗi px ảnh tư thế (ảnh đứng hiển thị đúng cỡ)
    const gH = s / 1.44;                             // px sân trên mỗi px sân mẫu, quanh Ariael
    const home = { x: ib.x + (dir > 0 ? AR_IDLE.root[0] - AR_IDLE.ox : AR_IDLE.ox + AR_IDLE.w - AR_IDLE.root[0]) * s, y: ib.y + (AR_IDLE.root[1] - AR_IDLE.oy) * s };
    const eb = arBox(enemyImg || enemy);
    const E = { x: eb.x + eb.w / 2, ground: eb.y + eb.h, h: eb.h, w: Math.min(eb.w, eb.h * .85) };
    if (typeof zhCenter === 'function') { try { const f = field.getBoundingClientRect(), k = f.width / (field.offsetWidth || f.width) || 1; E.x = zhCenter(field, enemy).x / k; } catch (_) { /* giữ tâm */ } }
    E.top = E.ground - E.h;
    const dist = Math.max(.6 * ib.h, dir * (E.x - home.x));
    const gE = arClamp(E.h / 560, gH * .6, gH * 1.8);  // đối thủ mẫu cao ~560 px sân mẫu
    const wS = Math.max(gH * 1.35, W / 1920 * .95); // cảnh giấy kết liễu: to gần hết màn hình
    const mid = (home.x + E.x) / 2;
    // dt1: bước tới bao nhiêu để quyển sách chạm đúng địch ở khung 10
    const f10 = FR[9];
    const kxH = move === 'dt1' ? Math.max(0, (dist - (f10.book_center[0] - 288) * 1.44 * gH) / (f10.root_stage[0] - 540)) : dist / 760;
    const heroRoot = i => { const f = FR[Math.min(i, FR.length - 1)]; return { x: home.x + dir * (f.root_stage[0] - 540) * kxH, y: home.y + (f.root_stage[1] - 930) * gH }; };
    const heroSc = i => s * FR[Math.min(i, FR.length - 1)].display_scale / 1.44;
    const posePt = (i, p) => { const r = heroRoot(i), k = heroSc(i); return { x: r.x + dir * (p[0] - 288) * k, y: r.y + (p[1] - 544) * k }; };
    const enemyPt = p => ({ x: E.x + dir * (p[0] - 1300) * gH, y: E.ground + (p[1] - 930) * gE });
    const worldPt = p => ({ x: mid + dir * (p[0] - 960) * wS, y: home.y + (p[1] - 930) * wS * .62 });
    // giữa trang phải của quyển sách mở (ảnh lật trang: điểm neo ở giữa đáy gáy sách)
    const pagePt = () => { const f0 = worldPt(ARD.anchors.floor), k = 2.35 * wS * AR_GROW.kl; return { x: f0.x + dir * 118 * k, y: f0.y - 112 * k }; };
    const spinePt = () => { const f0 = worldPt(ARD.anchors.floor), k = 2.35 * wS * AR_GROW.kl; return { x: f0.x, y: f0.y - 134 * k }; };   // giữa hai trang sách (chỗ hai trang chạm nhau)

    /* ===== Lớp vẽ ===== */
    const backE = arLayer(cam, null, cam.firstChild);    // sau lưng địch (nửa sau của dấu hỏi, gạch ngang)
    nodes.push(backE);
    const L = { back: arLayer(field, 6), actor: arLayer(field, 8), front: arLayer(field, 9), top: arLayer(field, 11) };
    Object.values(L).forEach(n => nodes.push(n));
    if (fin) L.actor.style.zIndex = 12;          // kết liễu: Ariael luôn đứng trước vết mực và sách, mặt không bị che
    const actor = arImg(L.actor);
    actor.style.filter = 'drop-shadow(0 2px 2px rgba(16,26,40,.42))';
    const pools = {};
    const pool = host => {
      const list = []; let used = 0;
      return { begin() { used = 0; }, take() { let el = list[used]; if (!el) el = list[used] = arImg(host); used++; el.style.visibility = ''; return el; },
        end() { for (let i = used; i < list.length; i++) list[i].style.visibility = 'hidden'; } };
    };
    pools.back = pool(L.back); pools.front = pool(L.front); pools.backE = pool(backE); pools.frontClip = pool(L.front); pools.top = pool(L.top);

    /* ----- đặt ảnh: điểm neo (X, Y) sân, pv = điểm trên ảnh GỐC, S = px sân / px ảnh gốc ----- */
    const place = (el, im, X, Y, pv, S, mirror, rot = 0) => {
      if (el.getAttribute('src') !== im.src) { el.src = im.src; el.style.width = im.w + 'px'; el.style.height = im.h + 'px'; }
      const k = S / im.k;
      el.style.transform = `translate(${X.toFixed(1)}px,${Y.toFixed(1)}px)` + (rot ? ` rotate(${rot.toFixed(2)}deg)` : '') +
        ` scale(${((mirror ? -1 : 1) * k).toFixed(4)},${k.toFixed(4)}) translate(${(-(pv[0] - im.ox) * im.k).toFixed(1)}px,${(-(pv[1] - im.oy) * im.k).toFixed(1)}px)`;
    };

    /* ===== Địch: dời / nghiêng / ép / co ===== */
    const eo = { x: 0, y: 0, r: 0, sx: 1, sy: 1, o: 1 };
    enemy.style.transformOrigin = '50% 100%';
    const kicks = [];                                 // [lúc (ms thật), loại, độ mạnh]
    const applyEnemy = now => {
      let x = eo.x, y = eo.y, r = eo.r, sx = eo.sx, sy = eo.sy;
      for (const [at, kindK, k] of kicks) {
        const d = now - at;
        if (d < 0 || d > 1400) continue;
        if (kindK === 'push') { const f = Math.exp(-d / 220) * Math.min(1, d / 60); x += k * f * gH * 60; r += k * 6 * f * Math.sin(d / 70); }
        if (kindK === 'press') { const f = Math.exp(-d / 260) * Math.min(1, d / 50); sy -= k * .14 * f; sx += k * .05 * f; y += k * .04 * E.h * f; }
        if (kindK === 'squeeze') { const f = d < 320 ? Math.sin(Math.PI * Math.min(1, d / 320)) : 0; sx -= .28 * k * f; }
        if (kindK === 'trip') { const p = arClamp(d / 700); r -= k * 38 * Math.sin(Math.PI * p) * (p < .5 ? 1 : (1 - p) * 2); y += k * .06 * E.h * Math.sin(Math.PI * p); }
      }
      enemy.style.translate = (dir * x + jitter).toFixed(1) + 'px ' + y.toFixed(1) + 'px';
      enemy.style.rotate = (dir * r).toFixed(2) + 'deg';
      enemy.style.scale = sx.toFixed(3) + ' ' + sy.toFixed(3);
      if (eo.o !== 1 || enemy.style.opacity) enemy.style.opacity = eo.o >= 1 ? before.opacity : eo.o.toFixed(3);
      moved = true;
    };

    /* ===== Từ vựng trên dấu ấn và trên người địch ===== */
    const word = arWordNow(a, result), words = arWordList(a, result);
    const wordEl = (host, w) => {
      const wc = arWordCanvas(w), el = document.createElement('canvas');
      el.width = wc.w; el.height = wc.h;
      el.getContext('2d').drawImage(wc.c, 0, 0);
      el.style.cssText = 'position:absolute;left:0;top:0;pointer-events:none;transform-origin:0 0';
      host.append(el);
      wordEls.push(el);
      return { el, wc };
    };
    // đặt chữ vào vùng chèn text_rect của ảnh hiệu ứng (tự thu nhỏ cho vừa, xoay theo angle_deg, không lật gương)
    const fitWord = (o, X, Y, rect, S, ang) => {
      const k = Math.min(rect[2] * S / o.wc.w, rect[3] * S * 1.25 / o.wc.h);
      o.el.style.transform = `translate(${X.toFixed(1)}px,${Y.toFixed(1)}px) rotate(${(dir * ang).toFixed(2)}deg) scale(${k.toFixed(4)}) translate(${(-o.wc.w / 2).toFixed(1)}px,${(-o.wc.h / 2).toFixed(1)}px)`;
    };
    const stampWord = move === 'dt2' ? wordEl(L.top, word) : null;
    let bodyWord = null, bodyWordAt = 0;

    /* ===== Hiệu ứng ảnh của gói: mỗi ảnh hiện ở khung `at` (giữ tới `hold_until` nếu có) ===== */
    const groups = {};
    M.fx.forEach(e => { const g = e.n.replace(/_\d+$/, ''); (groups[g] = groups[g] || []).push(e); });
    Object.values(groups).forEach(list => list.forEach((e, i) => { e.gi = i; }));
    const gFirst = {}, gLast = {};
    M.fx.forEach(e => { const g = e.n.replace(/_\d+$/, ''); gFirst[g] = Math.min(gFirst[g] ?? 1e9, e.at); const l = gLast[g]; if (!l || (e.hold_until || e.at) >= (l.hold_until || l.at)) gLast[g] = e; });
    const noMirror = /^(dau_hoi|dau_phay|cham_than|cham_het|giot_muc|ky_tu)/;
    const anchorPt = (e, fi) => {
      const an = e.anchor;
      if (typeof an !== 'string') return null;
      const fr = FR[Math.min(fi, FR.length - 1)];
      if (fr[an]) return posePt(fi, fr[an]);
      if (an === 'book_center' && fr.stage_book_center) return worldPt(fr.stage_book_center);
      let p = ARD.anchors[an];
      if (!p) return null;
      if (Array.isArray(p[0])) p = p[Math.min(e.gi, p.length - 1)];
      return fin ? worldPt(p) : enemyPt(p);
    };
    const skipFx = new Set(fin ? ['sach_trai', 'dung_thap', 'sap_thap', 'khe_sang', 'sa_nga'] : []);   // sách mở giữ nguyên lúc địch in trên trang   // các phần này dựng bằng code
    const optionalOff = e => e.optional;
    const drawFx = (fi, now, frameNo) => {
      Object.values(pools).forEach(p => p.begin());
      for (const e of M.fx) {
        const g = e.n.replace(/_\d+$/, '');
        if (skipFx.has(g) || optionalOff(e)) continue;
        // sách mở (ảnh cuối của lật trang) giữ tới lúc khép sách để vòng mực ấn được vào trang
        const until = fin && e.n === 'lat_trang_008' ? 64 : fin && e.n === 'the_gioi_giay_008' ? 42 : (e.hold_until || e.at);
        e.lingerOp = null;
        if (frameNo < e.at) continue;
        if (frameNo > until) {
          // hai tấm ngoặc đứng lâu hơn rồi mới mờ; dấu phẩy, dấu hỏi biến mất bằng vụ nổ (không mờ dần)
          const keep = g === 'ngoac_don' ? 6 : 0, lg = g === 'dau_phay' || g === 'dau_hoi' ? 0 : AR_LINGER[move] + keep;
          if (gLast[g] !== e || frameNo > until + lg || fin && /^(the_gioi_giay|sa_nga|lat_trang)/.test(g)) continue;
          e.lingerOp = Math.min(1, 1 - (frameNo - until - keep - (tt % FD) / FD) / (AR_LINGER[move] + 1));
        }
        const p = anchorPt(e, fi);
        if (!p) continue;
        const world = fin && (e.anchor === 'floor' || e.anchor === 'ink' || e.anchor === 'period' || e.anchor === 'return');
        let S = e.display_scale * (world ? wS : (typeof e.anchor === 'string' && ARD.anchors[e.anchor] ? Math.max(gH, gE * .85) : gH)) *
          (g === 'bia_dong_an' ? AR_GROW_BOOK : AR_GROW[move]);
        // hiện dần: vài khung đầu của nhóm mờ -> rõ, nhỏ -> đúng cỡ; vừa hết thì mờ dần
        const age = (tt / FD + 1 - gFirst[g]) / AR_FADE_IN[move];
        let op = 1;
        if (age < 1) { const q = Math.max(0, age); op = q; S *= .72 + .28 * (1 - Math.pow(1 - q, 3)); }
        if (e.lingerOp != null) op = Math.min(op, e.lingerOp);
        if (g === 'muc_mat_troi' && tt / FD + 1 > 61) {
          // vòng mực ép xuống, đóng dấu vào trang sách rồi mới khép sách
          const q = arClamp((tt / FD + 1 - 61) / 2.2);
          S *= 1 - .8 * q; op = Math.min(op, 1 - q * q);
        }
        // ngoặc đơn: mục tiêu to thì nới hai ngoặc cho khe giữa đủ rộng
        if (g === 'dau_phay') S *= 1.9;
        if (g === 'ngoac_don' && e.target_gap) { const gap = e.target_gap[2] * e.size[0] * S; if (gap < E.w * 1.05) S *= Math.min(1.7, E.w * 1.05 / gap); }
        if (!fin) S = Math.min(S, FH * .78 / (e.im.h / e.im.k));      // không cao quá khung cảnh
        const mirror = dir < 0 && !noMirror.test(g);
        let X = p.x, Y = p.y;
        const pvM = e.pivot;
        if (g === 'gach_chan') Y = E.ground - E.h * .17 + (pvM[1] - e.size[1] / 2) * S;   // vệt quét: tâm ngang chân địch
        if (fin && (g === 'cham_het' || g === 'muc_mat_troi')) { const pg = spinePt(), ip = worldPt(ARD.anchors.ink); X += pg.x - ip.x; Y += pg.y - ip.y; }
        if (g === 'gach_ngang') {
          // thanh kiếm: lùi ra xa (38-41) trong tay Ariael, rồi đâm thẳng vào địch (41-42.5)
          const f = tt / FD + 1, len = e.size[0] * S;
          const back = f < 41 ? 1 : 1 - arSmooth(arClamp((f - 41) / 1.5));
          X -= dir * len * (.5 * back - .06 * (1 - back) * Math.sin(Math.PI * arClamp((f - 41) / 2)));
        }
        if (g === 'gach_ngang' && tt / FD + 1 < 42) {
          // đang lùi: nằm sau lưng Ariael để không che người
          const el = pools.back.take();
          place(el, e.im, X, Y, pvM, S, mirror);
          el.style.clipPath = '';
          el.style.opacity = op < 1 ? op.toFixed(3) : '';
        } else if (g === 'dau_hoi' || g === 'gach_ngang') {
          // nửa sau nằm sau lưng địch, nửa trước đè lên địch: địch thật sự nằm trong nét
          const eb2 = pools.backE.take();
          place(eb2, e.im, X, Y, pvM, S, mirror);
          eb2.style.opacity = op < 1 ? op.toFixed(3) : '';
          const el = pools.frontClip.take();
          place(el, e.im, X, Y, pvM, S, mirror);
          el.style.opacity = op < 1 ? op.toFixed(3) : '';
          el.style.clipPath = g === 'gach_ngang' ? (dir > 0 ? 'inset(0 50% 0 0)' : 'inset(0 0 0 50%)') : (dir > 0 ? 'inset(52% 45% 0 0)' : 'inset(52% 0 0 45%)');
        } else {
          const el = (e.layer === 'back' ? pools.back : pools.front).take();
          place(el, e.im, X, Y, pvM, S, mirror);
          el.style.clipPath = '';
          el.style.opacity = op < 1 ? op.toFixed(3) : '';
        }
        // chữ trên con dấu (dt2): bìa dấu 12-15, rồi dấu in 16-21; bỏ chữ khi dấu bắt đầu vỡ
        if (stampWord && (e.text_rect) && ((g === 'bia_dong_an' && frameNo < 16) || (g === 'dau_in' && frameNo >= 16 && frameNo <= 21))) {
          const r = e.text_rect, cx = r[0] + r[2] / 2, cy = r[1] + r[3] / 2;
          fitWord(stampWord, X + (mirror ? -1 : 1) * (cx - e.pivot[0]) * S, Y + (cy - e.pivot[1]) * S, r, S, e.angle_deg || 0);
          stampWord.el.style.visibility = '';
          stampWord.el.style.opacity = g === 'dau_in' ? Math.max(0, 1 - Math.max(0, frameNo - 19) * .3).toFixed(2) : '1';
          stampWord.shown = frameNo;
        }
      }
      if (stampWord && stampWord.shown !== frameNo) stampWord.el.style.visibility = 'hidden';
      // liên kích: dấu hỏi xoáy hút địch vào (22.5-25), giữ trong xoáy, hai tấm ngoặc kẹp làm xoáy bùng to gấp 3 (30.5-33),
      // dịu lại lúc dấu phẩy đứng yên, rồi dấu phẩy nổ tung (36) và địch văng ra
      if (move === 'lk') {
        const f = tt / FD + 1;
        if (f >= 22.5 && f < 36.4) {
          let k = 1, size = E.h * 1.2, op = 1;
          if (f < 25) { k = 1 + Math.floor((f - 22.5) / 2.5 * 4); size *= .55 + .45 * arSmooth((f - 22.5) / 2.5); }
          else if (f < 30.5) k = 3 + Math.floor((f - 25) / .7) % 4;
          else if (f < 33) k = 5 + Math.min(2, Math.floor((f - 30.5) / .8));
          else { k = 3 + Math.floor((f - 33) / .9) % 3; op = 1 - arClamp((f - 35.8) / .6); }
          const c = vortexAt(), el = pools.top.take(), src = arBurstSrc('no_xoay', k);
          if (el.getAttribute('src') !== src) el.src = src;
          el.style.width = size.toFixed(1) + 'px'; el.style.height = size.toFixed(1) + 'px';
          el.style.transform = `translate(${(c.x - size / 2).toFixed(1)}px,${(c.y - size / 2).toFixed(1)}px) rotate(${(-dir * f * 24).toFixed(1)}deg)`;
          el.style.opacity = op < 1 ? op.toFixed(3) : '';
          el.style.clipPath = '';
          el.style.transformOrigin = '50% 50%';
        }
      }
      // vụ nổ vẽ thêm: mỗi khung ảnh giữ ~0,7 khung chiêu; đặt theo tâm
      for (let i = bursts.length - 1; i >= 0; i--) {
        const b = bursts[i], meta = AR_BURST[b.k], idx = Math.floor((performance.now() - b.t0) / 45) + 1;   // nổ nhanh: ~0,4 giây
        if (idx > meta.n) { bursts.splice(i, 1); continue; }
        if (idx < 1) continue;
        const el = pools.top.take(), src = arBurstSrc(b.k, idx), h = b.size * meta.h / meta.w;
        if (el.getAttribute('src') !== src) { el.src = src; el.style.width = b.size + 'px'; el.style.height = h + 'px'; }
        el.style.transform = `translate(${(b.x - b.size / 2).toFixed(1)}px,${(b.y - h / 2).toFixed(1)}px)`;
        el.style.clipPath = '';
      }
      Object.values(pools).forEach(p => p.end());
    };

    /* ===== Kết liễu: thế giới sách giấy (dựng bằng code từ các miếng rời) ===== */
    let book = null;
    const buildBook = async () => {
      // 1) chụp sẵn cảnh thật (nền + địch) một lần để gập xuống theo từng mảng
      const dpr = Math.min(1.5, window.devicePixelRatio || 1), cw = Math.round(W * dpr), chh = Math.round(FH * dpr);
      const snap = document.createElement('canvas'); snap.width = cw; snap.height = chh;
      const sx = snap.getContext('2d');
      sx.fillStyle = '#6b7380'; sx.fillRect(0, 0, cw, chh);
      const bg = (getComputedStyle(cam).backgroundImage.match(/url\("?(.*?)"?\)/) || [])[1];
      if (bg) { const it = anhKho(bg); await it.p; if (it.im.naturalWidth) sx.drawImage(it.im, 0, 0, cw, chh); }
      // 2) địch hóa giấy: tông mực trên giấy ngà, viền giấy cắt trắng — làm một lần rồi dùng lại
      let paper = null;
      if (enemyImg && enemyImg.naturalWidth) {
        const b = arBox(enemyImg);
        let flip = 1;
        for (let el = enemyImg; el && el !== enemy.parentNode; el = el.parentElement) {
          const tr = getComputedStyle(el).transform;
          if (tr && tr !== 'none') { try { if (new DOMMatrixReadOnly(tr).a < 0) flip = -flip; } catch (_) { /* bỏ qua */ } }
        }
        const pw = Math.max(8, Math.round(b.w * dpr)), ph = Math.max(8, Math.round(b.h * dpr)), pad = Math.round(6 * dpr);
        const src = document.createElement('canvas'); src.width = pw; src.height = ph;
        const c1 = src.getContext('2d');
        c1.save(); c1.translate(pw / 2, 0); c1.scale(flip, 1); c1.drawImage(enemyImg, -pw / 2, 0, pw, ph); c1.restore();
        sx.save(); sx.translate((b.x + b.w / 2) * dpr, 0); sx.scale(flip, 1); sx.drawImage(enemyImg, -b.w / 2 * dpr, b.y * dpr, b.w * dpr, b.h * dpr); sx.restore();
        const id = c1.getImageData(0, 0, pw, ph), d = id.data;
        for (let i = 0; i < d.length; i += 4) {
          const l = (d[i] * .3 + d[i + 1] * .59 + d[i + 2] * .11) / 255, ink = Math.pow(1 - l, .85);
          d[i] = 246 - ink * 214; d[i + 1] = 236 - ink * 206; d[i + 2] = 214 - ink * 168;
        }
        c1.putImageData(id, 0, 0);
        const out = document.createElement('canvas'); out.width = pw + pad * 2; out.height = ph + pad * 2;
        const c2 = out.getContext('2d');
        // viền giấy cắt: in bóng trắng của hình ra 8 hướng rồi đặt hình mực lên trên
        const white = document.createElement('canvas'); white.width = pw; white.height = ph;
        const cw2 = white.getContext('2d'); cw2.drawImage(src, 0, 0); cw2.globalCompositeOperation = 'source-in'; cw2.fillStyle = '#fffdf6'; cw2.fillRect(0, 0, pw, ph);
        c2.shadowColor = 'rgba(40,30,20,.35)'; c2.shadowBlur = 3 * dpr; c2.shadowOffsetY = 2 * dpr;
        for (let k = 0; k < 8; k++) { const an = k * Math.PI / 4; c2.drawImage(white, pad + Math.cos(an) * pad * .8, pad + Math.sin(an) * pad * .8); }
        c2.shadowColor = 'transparent';
        c2.drawImage(src, pad, pad);
        out.style.cssText = `position:absolute;left:0;top:0;width:${(out.width / dpr).toFixed(1)}px;height:${(out.height / dpr).toFixed(1)}px;transform-origin:50% 100%;pointer-events:none`;
        paper = { el: out, w: out.width / dpr, h: out.height / dpr, pad: pad / dpr };
      }
      // 3) các lớp: sân giấy ngà (dưới cùng), mảng cảnh thật gập xuống, miếng dựng, sàn sách, địch giấy, tháp
      const box = document.createElement('div');
      box.style.cssText = 'position:absolute;inset:0;pointer-events:none;z-index:5;overflow:hidden;visibility:hidden;perspective:900px';
      cam.insertBefore(box, field);
      nodes.push(box);
      const sky = document.createElement('div');
      sky.style.cssText = 'position:absolute;inset:0;background:radial-gradient(ellipse at 50% 35%,#fbf3dd 0%,#efe0b8 55%,#cdb685 100%)';
      const lines = document.createElement('div');
      lines.style.cssText = 'position:absolute;inset:0;opacity:.18;background:repeating-linear-gradient(0deg,transparent 0 23px,#8a6c3a 23px 24px)';
      box.append(sky, lines);
      // cảnh dựng (núi, mây, cây) nằm sau sàn sách; tháp và địch giấy đứng trên sàn; mảng cảnh thật gập xuống trên cùng
      const back = arLayer(box, 1), mid2 = arLayer(field, 7), puppetL = arLayer(field, 7), fold = arLayer(field, 7);
      [back, mid2, fold].forEach(l => { l.style.perspective = '900px'; });
      nodes.push(mid2, puppetL, fold);
      const strips = [];
      const n = phone ? 4 : 6;
      for (let i = 0; i < n; i++) {
        const c = document.createElement('canvas'), x0 = Math.floor(cw * i / n), x1 = Math.floor(cw * (i + 1) / n);
        c.width = x1 - x0; c.height = chh;
        c.getContext('2d').drawImage(snap, x0, 0, x1 - x0, chh, 0, 0, x1 - x0, chh);
        const wv = (x1 - x0) / dpr;
        c.style.cssText = `position:absolute;left:${(x0 / dpr).toFixed(1)}px;top:0;width:${(wv + .6).toFixed(1)}px;height:100%;transform-origin:50% 100%;backface-visibility:hidden`;
        const shade = document.createElement('div');
        shade.style.cssText = `position:absolute;left:${(x0 / dpr).toFixed(1)}px;top:0;width:${(wv + .6).toFixed(1)}px;height:100%;transform-origin:50% 100%;background:#000;opacity:0;backface-visibility:hidden`;
        fold.append(c, shade);
        strips.push({ c, shade, i });
      }
      // miếng dựng quanh nếp gấp (mép sau của sàn sách): núi, mây, cây
      const pieces = [];
      const piece = (name, sxp, syp, k, z) => {
        const P = AR_PART['canh_giay_' + name];
        if (!P) return;
        const el = arImg(back, P.src, P.w, P.h);
        el.style.filter = 'drop-shadow(0 6px 4px rgba(70,50,20,.35))';
        el.style.zIndex = z;
        const p = worldPt([sxp, syp]), S = wS * k;
        pieces.push({ el, P, x: p.x, y: p.y, S, t0: null });
      };
      const sky0 = 600;
      [['nui', 700, sky0, 1.15, 2], ['nui_phu', 1210, sky0 + 10, 1.25, 3], ['may', 520, 380, 1.05, 1], ['may_phu', 1380, 330, 1.2, 1],
        ['hang_cay', 1480, sky0 + 30, 1.0, 4], ['nui', 1700, sky0 - 10, .95, 2], ['hang_cay', 250, sky0 + 30, .95, 4]].forEach((a2, i) => { if (!phone || i < 5) piece(...a2); });
      const puppet = paper ? (puppetL.append(paper.el), paper) : null;
      // tháp năm tầng dựng ở trang phải; tầng 1 ở chân
      const tower = [];
      if (true) {
        const P = [1, 2, 3, 4, 5].map(i => AR_PART['canh_giay_tang_' + i]);
        const total = P.reduce((m, p) => m + p.fold[0][1] * .9, 0), S = Math.min(FH * .5 / total, wS * 1.7);
        const base = worldPt([1290, 865]);
        let y = base.y;
        for (const p of P) {
          const el = arImg(mid2, p.src, p.w, p.h);
          el.style.filter = 'drop-shadow(0 5px 3px rgba(70,50,20,.38))';
          const foldY = p.fold[0][1];
          tower.push({ el, P: p, x: base.x, y, S, foldY });
          y -= foldY * S * .9;                                   // tầng sau đặt lên nóc tầng trước
        }
      }
      return { box, back, puppetL, strips, pieces, puppet, tower, S: wS };
    };
    // đặt một miếng có nếp gấp ở chân: dựng từ 90 độ (nằm) lên 0 độ (đứng), bật quá một chút
    const placePiece = (pc, up) => {
      const P = pc.P, fy = (P.fold ? P.fold[0][1] : P.size[1]);
      const k = pc.S / P.k, ang = 90 * (1 - up);
      pc.el.style.transformOrigin = `${((P.size[0] / 2 - P.ox) * P.k).toFixed(1)}px ${((fy - P.oy) * P.k).toFixed(1)}px`;
      pc.el.style.transform = `translate(${(pc.x - (P.size[0] / 2 - P.ox) * P.k).toFixed(1)}px,${(pc.y - (fy - P.oy) * P.k).toFixed(1)}px) scale(${k.toFixed(4)}) rotateX(${ang.toFixed(1)}deg)`;
      pc.el.style.opacity = up <= 0 ? '0' : '1';
    };

    /* ===== Ảnh cận (A, B, C): khung trượt vào từ mép, có giữ hình bằng cách dừng đồng hồ chiêu ===== */
    const cutins = (D.cut_ins || []).map(c => {
      const P = AR_PART[c.part];
      const box = document.createElement('div');
      box.style.cssText = 'position:absolute;top:12%;height:70%;overflow:hidden;z-index:6;pointer-events:none;border:2px solid #f1d58a;box-shadow:0 0 0 1px #0009,0 6px 18px #0008;background:#120d06;visibility:hidden';
      const im = document.createElement('img');
      im.src = P.src; im.alt = '';
      im.style.cssText = 'width:100%;height:100%;object-fit:cover;object-position:50% 25%;display:block';
      box.append(im);
      stage.append(box);
      nodes.push(box);
      return { ...c, box };
    });

    /* ===== Đồng hồ: tt = ms theo nhịp gói; khựng ở khung trúng; ảnh cận có giữ hình ===== */
    const nF = FR.length + (D.tail ? D.tail.length : 0);
    const artEnd = nF * FD;
    const stops = [];
    Object.entries(AR_STOP[move] || {}).forEach(([f, [ms, quiet]]) => stops.push({ at: (f - 1) * FD + FD * .5, left: ms, hold: ms, quiet: !!quiet, f: +f }));
    cutins.forEach(c => stops.push({ at: (c.at - 1) * FD + FD * .2, left: c.hold_ms + 140, hold: c.hold_ms + 140, quiet: false, cut: c }));
    stops.sort((x, y) => x.at - y.at);
    let tt = 0, last = performance.now(), cueDone = 0, jitter = 0;

    /* ----- âm thanh / sự kiện theo khung ----- */
    const CUE = {
      dt1: { 1: ['shut'], 3: ['chain'], 7: ['whoosh'], 10: ['gong', '__hit'], 12: ['clink'], 14: ['rustle'] },
      dt2: { 1: ['page'], 3: ['scratch'], 9: ['shut'], 11: ['latch'], 16: ['stamp', '__hit', '__word'], 19: ['clink'] },
      lk: {
        2: ['page'], 7: ['scratch'], 12: ['scrape', '__hit'], 15: ['scratch'], 21: ['rise', '__hit'], 24: ['scratch'], 31: ['clamp', '__hit'],
        33: ['scratch'], 34: ['__hit', '__comma'], 39: ['whoosh'], 43: ['cut', '__hit'], 46: ['scratch'], 51: ['slam', '__hit'], 54: ['__slam2', '__hit'], 55: ['blow'], 59: ['shut']
      },
      kl: {
        1: ['pages'], 11: ['flat'], 13: ['__fold'], 20: ['__tower'], 26: ['__hit', 'pop'], 28: ['erase'], 31: ['__hit', '__collapse'], 33: ['drag'],
        36: ['__hit', '__tick0'], 38: ['__hit', '__tick1'], 40: ['__hit', '__tick2'], 42: ['__hit', '__tick3'], 43: ['swoosh'], 50: ['flat', '__hit', '__words'],
        51: ['drag'], 59: ['drop', '__hit'], 62: ['stamp'], 63: ['__close'], 65: ['close', '__hit'], 66: ['__end'], 69: ['click']
      }
    }[move];
    let hitNo = 0, foldAt = null, towerAt = null, collapseAt = null, closeAt = null, endAt = null, wordsAt = null, comma = false;
    // vụ nổ: cỡ không vượt 1,6 lần ảnh gốc để ảnh không bị mờ
    const burst = (k, x, y, size) => bursts.push({ k, x, y, size: Math.min(size, AR_BURST[k].w * 1.3), t0: performance.now() });
    // liên kích: tâm xoáy = giữa thân địch (đang bị móc kéo lên)
    const vortexAt = () => ({ x: E.x, y: E.ground - E.h * .5 + eo.y });
    const enemyMid = () => { const b = arBox(enemyImg || enemy); return { x: b.x + b.w / 2, y: b.y + b.h * .45 }; };
    const handle = (n, now, K) => {
      if (move === 'kl') {                                   // giọng kể chuyện: mỗi câu ở đầu chương của nó
        const v = { 1: 'ariael_fin1', 13: 'ariael_fin2', 26: 'ariael_fin3', 43: 'ariael_fin4', 59: 'ariael_fin5', 65: 'ariael_fin6' }[n];
        if (v) try { VO.play('ariael#' + a, v, { max: 600 }); } catch (_) { /* không có giọng thì thôi */ }
      }
      if (move === 'lk' && n === 23) AR_SOUND('drag');                                                                        // dấu hỏi xoáy hút địch
      if (move === 'lk' && n === 31) { const c = vortexAt(); burst('no_cau', c.x, c.y, E.h * 1.7); }                       // hai tấm ngoặc kẹp: nổ giữa hai tấm (to gấp đôi)
      if (move === 'lk' && n === 36) { const c = vortexAt(); burst('no_cau', c.x, c.y, E.h * 1.5); AR_SOUND('slam', 1.2); hkShakeV(1.2); kicks.push([now, 'push', 1.2]); }   // dấu phẩy: nổ tròn, địch văng ra
      for (const c of CUE[n] || []) {
        if (c === '__hit') { damage(hitNo); hitNo++; }
        else if (c === '__word') { bodyWord = wordEl(L.top, word); bodyWordAt = now; }
        else if (c === '__comma') { comma = true; AR_SOUND('hush'); setTimeout(() => AR_SOUND('open'), 370); }
        else if (c === '__slam2') AR_SOUND('slam', 1.5);
        else if (c === '__fold') foldAt = K;
        else if (c === '__tower') towerAt = tt;
        else if (c === '__collapse') collapseAt = K;
        else if (c === '__close') closeAt = K;
        else if (c === '__end') endAt = now;
        else if (c === '__words') wordsAt = K;
        else if (c.startsWith('__tick')) AR_SOUND('tick', +c.slice(6));
        else AR_SOUND(c);
      }
      // phản ứng của địch theo từng dấu câu
      if (move === 'dt1' && n === 10) kicks.push([now + 30, 'push', 1.1]);
      if (move === 'dt2' && n === 16) { kicks.push([now, 'press', 1.2]); hkShakeV(1); }
      if (move === 'lk') {
        if (n === 12) kicks.push([now, 'trip', 1]);
        if (n === 31) kicks.push([now, 'squeeze', 1]);
        if (n === 43) kicks.push([now + 40, 'push', .8]);
        if (n === 51) { kicks.push([now, 'press', 1.3]); hkShakeV(1.2); }
        if (n === 54) { kicks.push([now, 'press', 1.6]); hkShakeV(1.5); }
      }
      if (fin && (n === 59 || n === 65)) hkShakeV(n === 65 ? 1.6 : 1);
    };
    // lk: độ cao địch theo dấu hỏi (móc ở eo kéo lên) rồi bị chấm than nện xuống
    const hookY = fr => {
      const hk = ARD.anchors.hook, raise = (hk[0][1] - hk[hk.length - 1][1]) * gE * .75;
      if (fr < 15) return 0;
      if (fr <= 23) return -raise * arSmooth(arClamp((fr - 15) / 8));
      if (fr < 47) return -raise;
      if (fr <= 51) return -raise * (1 - Math.pow(arClamp((fr - 47) / 4), 2));
      return 0;
    };
    const hkShakeV = k => {           // giật màn hình theo chiều dọc một nhịp, không rung loạn
      stage.animate([{ transform: 'translateY(0)' }, { transform: `translateY(${(7 * k).toFixed(1)}px)` }, { transform: `translateY(${(-2 * k).toFixed(1)}px)` }, { transform: 'translateY(0)' }], { duration: 260, easing: 'ease-out' });
    };

    /* ===== Vẽ một khoảnh khắc ===== */
    const fn = () => Math.min(nF, Math.floor(tt / FD) + 1);       // số khung hiện tại (1..)
    const render = (now, dt) => {
      const frameNo = fn(), fi = Math.min(frameNo, FR.length) - 1;
      const pose = M.poses[fi], fr = FR[fi], root = heroRoot(fi), k = heroSc(fi);   // fi: chỉ số khung (0..)
      if (actor.getAttribute('src') !== pose.src) { actor.src = pose.src; actor.style.width = pose.w + 'px'; actor.style.height = pose.h + 'px'; }
      let jx = 0;
      if (move === 'dt1' && stops.length && stops[0].f === 10 && tt >= stops[0].at) jx = Math.sin(now * .09) * 3;    // xích rung một nhịp khi sách trúng
      actor.style.transform = `translate(${(root.x + jx).toFixed(1)}px,${root.y.toFixed(1)}px) scale(${(dir * k).toFixed(4)},${k.toFixed(4)}) translate(${(-(fr.root[0] - pose.ox)).toFixed(1)}px,${(-(fr.root[1] - pose.oy)).toFixed(1)}px)`;
      drawFx(fi, now, frameNo);
      if (move === 'lk') {
        const f = frameNo + (tt % FD) / FD;
        eo.y = hookY(f);
        // dấu hỏi xoáy hút địch vào (22.5-25), địch nằm trong xoáy, dấu phẩy nổ tròn (36) thì văng ra
        eo.sx = eo.sy = 1; eo.r = 0; eo.o = 1;
        if (f >= 22.5 && f < 25) {
          const q = arSmooth((f - 22.5) / 2.5);
          eo.sx = eo.sy = 1 - .85 * q; eo.r = 360 * q; eo.o = 1 - q; eo.y -= E.h * .5 * .85 * q;   // thu nhỏ về tâm xoáy
        } else if (f >= 25 && f < 36) eo.o = 0;
        else if (f >= 36 && f < 37.5) {
          const q = arClamp((f - 36) / 1.5), k = .3 + .7 * (1 + 2.2 * Math.pow(q - 1, 3) + 1.2 * Math.pow(q - 1, 2));
          eo.sx = eo.sy = k; eo.y -= E.h * .5 * (1 - k);
        }
      }
      if (bodyWord) {
        // chữ in lên người địch, bám theo địch rồi phai trong khoảng 1 giây
        const d = now - bodyWordAt, b = arBox(enemyImg || enemy), kw = Math.min(Math.max(b.w * 1.3, E.h * .95) / bodyWord.wc.w, E.h * .2 / bodyWord.wc.h);
        bodyWord.el.style.transform = `translate(${(b.x + b.w / 2).toFixed(1)}px,${(b.y + b.h * .45).toFixed(1)}px) scale(${kw.toFixed(4)}) translate(${-bodyWord.wc.w / 2}px,${-bodyWord.wc.h / 2}px)`;
        bodyWord.el.style.opacity = arClamp(1 - (d - 450) / 650).toFixed(3);
        if (d > 1150) { bodyWord.el.remove(); bodyWord = null; }
      }
      if (fin) stepBook(now, frameNo, tt / rate);
      applyEnemy(now);
      stepCutins(now);
    };
    const stepCutins = now => {
      for (const c of cutins) {
        const st = stops.find(x => x.cut === c);
        const on = c.on && now < c.on + c.hold_ms + 140;
        if (!on) { c.box.style.visibility = 'hidden'; continue; }
        if (!c.side) {
          const hx = home.x / W;
          c.side = hx < .5 ? 'right' : 'left';
          c.box.style.width = Math.round(stage.clientWidth * (phone ? .3 : .22)) + 'px';
          c.box.style.left = c.side === 'left' ? '3%' : '';
          c.box.style.right = c.side === 'right' ? '3%' : '';
        }
        const d = now - c.on, p = Math.min(arClamp(d / 130), arClamp((c.hold_ms + 140 - d) / 130));
        c.box.style.visibility = '';
        c.box.style.transform = `translateX(${((1 - arOut(p)) * 120 * (c.side === 'left' ? -1 : 1)).toFixed(1)}%)`;
      }
    };

    /* ----- phần riêng của kết liễu ----- */
    let paperShown = false, coverL = null, coverR = null, slit = null, dark = null, sheet = null;
    function stepBook(now, frameNo, K) {
      if (!book) return;
      const B = book;
      // khung 13: cảnh thật gập xuống theo từng mảng, mỗi mảng trễ 0,04 giây; sân giấy hiện ra
      if (foldAt != null) {
        if (!paperShown) {
          paperShown = true;
          B.box.style.visibility = '';
          enemy.style.opacity = '0';
          stage.querySelectorAll('.leaf').forEach(l => { paused.push([l, l.style.visibility]); l.style.visibility = 'hidden'; });
        }
        B.strips.forEach(st => {
          const p = arClamp((K - foldAt - st.i * 40) / 380), q = p * p;
          st.c.style.transform = `rotateX(${(-92 * q).toFixed(1)}deg)`;
          st.shade.style.transform = st.c.style.transform;
          st.shade.style.opacity = (q * .55).toFixed(3);
          if (p >= 1) { st.c.style.visibility = 'hidden'; st.shade.style.visibility = 'hidden'; }
        });
        // núi, mây, cây dựng lên quanh nếp gấp (mỗi miếng trễ 0,04 giây), có bóng đổ nhỏ để thấy độ dày giấy
        B.pieces.forEach((pc, i) => {
          const d = K - foldAt - 260 - i * 40;
          let up = arClamp(d / 340);
          up = up <= 0 ? 0 : arBack(up);
          if (frameNo >= 33) up *= arClamp(1 - (frameNo - 33) / 3);          // sách nghiêng: cảnh dựng nằm xuống
          placePiece(pc, up);
        });
      }
      // tháp năm tầng: dựng 20-25, địch đứng trên đỉnh; 26 hất lên; ngón tay xóa chân tháp 28-31; các tầng rơi lần lượt
      const towerUp = towerAt == null ? 0 : (tt - towerAt) / rate;
      let topY = null;
      B.tower.forEach((tw, i) => {
        if (towerAt == null) { tw.el.style.opacity = '0'; return; }
        const d = towerUp - i * 110;
        let up = d <= 0 ? 0 : arBack(arClamp(d / 300));
        let dy = 0, rot = 0;
        if (collapseAt != null) {
          const f = (K - collapseAt - (i - 1) * 90) / 1000;
          if (i === 0) up = 0;
          else if (f > 0) { dy = 900 * f * f * wS; rot = (i % 2 ? 1 : -1) * 40 * f; tw.el.style.opacity = arClamp(1 - f / .9).toFixed(3); }
        }
        const pc = { el: tw.el, P: tw.P, x: tw.x + (collapseAt != null && i ? dir * 30 * Math.max(0, (K - collapseAt) / 1000) * wS : 0), y: tw.y + dy, S: tw.S };
        placePiece(pc, up);
        if (rot) tw.el.style.transform += ` rotate(${rot.toFixed(1)}deg)`;
        // ngón tay xóa chân tháp theo đường tay (từ phía Ariael sang phía kia)
        if (i === 0) {
          const er = arClamp((frameNo - 28 + (tt % FD) / FD) / 3);
          tw.el.style.clipPath = frameNo >= 28 ? (dir > 0 ? `inset(0 0 0 ${(er * 100).toFixed(1)}%)` : `inset(0 ${(er * 100).toFixed(1)}% 0 0)`) : '';
        }
        if (up > .05 && collapseAt == null && i === B.tower.length - 1) {
          // đứng trên nóc tầng cao nhất (đo theo ảnh thật đang hiển thị)
          const bb = arBox(tw.el);
          topY = Math.max(bb.y + bb.h * .42, E.h * 1.1 + FH * .04);   // không để địch ló khỏi mép trên
        }
      });
      // địch giấy (rối giấy: cử động hơi giật)
      if (B.puppet) {
        const P = B.puppet;
        B.puppetL.style.zIndex = frameNo >= 26 ? 10 : 7;          // bay trên mặt sách khi bị hất
        let x = E.x, y = E.ground, r = 0, sy = 1, op = 1, clip = '';
        const tick = Math.floor(now / 110), jerk = ((tick * 7) % 5 - 2) * 1.2;
        const f = frameNo + (tt % FD) / FD, pg = pagePt();
        if (frameNo >= 20 && f < 26) {
          // đứng trên nóc tháp
          const tb = worldPt([1290, 865]);
          x = tb.x;
          y = topY != null ? topY : tb.y;
          B.towerTop = { x, y };
        } else if (f >= 26 && f < 30.5) {
          // tòa tháp hất mạnh: nhân vật bay vòng cung, lộn vòng, lao thẳng vào giữa trang sách
          const T0 = B.towerTop || { x: worldPt([1290, 865]).x, y: E.h * 1.2 };
          const p = arClamp((f - 26) / 4.5), m = arSmooth(p);
          x = arLerp(T0.x, pg.x, m);
          y = arLerp(T0.y, pg.y + P.h / 2 - P.pad, p * p) - Math.sin(Math.PI * p) * E.h * .55;
          r = dir * 420 * p;
          if (!B.flung) { B.flung = 1; AR_SOUND('whoosh'); hkShakeV(.8); }
        } else if (f >= 30.5 && f < 49) {
          // rơi vào trang: in hằn lên giấy (dẹt xuống, tông mực) — lật trang thì hình in đi theo trang rồi mất hẳn
          const p = arClamp((f - 30.5) / 2.5), q = arSmooth(p);
          if (!B.sucked) { B.sucked = 1; AR_SOUND('stamp'); hkShakeV(.9); kicks.push([now, 'press', .6]); }
          x = pg.x; y = pg.y + P.h / 2 - P.pad;
          r = dir * 420 * (1 - q) + dir * -8 * q;             // hết xoay, nằm nghiêng theo trang
          B.printK = 1 - .38 * q;                             // nhỏ lại vừa trang sách
          sy = 1 - .42 * q;                                   // dẹt xuống như nằm trên mặt giấy
          if (f >= 44) {
            // lật trang: trang phải cong lên, hình in bị cuốn theo về phía gáy sách rồi biến mất ở trang sau
            const t2 = arClamp((f - 44) / 4.2), sp = spinePt();
            x = arLerp(pg.x, sp.x, arSmooth(t2));
            y -= Math.sin(Math.PI * t2) * E.h * .55;
            B.printSx = 1 - t2;
            op = t2 < .8 ? 1 : (1 - t2) / .2;
          } else B.printSx = 1;
          B.printed = q;
        } else if (f >= 49) op = 0;                               // đã sang trang sau: nhân vật bị nhốt trong sách
        if (frameNo < 13) op = 0;
        const base = Math.min(1.25, (E.h * 1.05) / P.h * 1), printing = f >= 30.5 && f < 49;
        const ks = base * (printing ? B.printK : 1), sx = printing ? Math.max(.02, B.printSx) : 1;
        P.el.style.transform = `translate(${(x - P.w / 2).toFixed(1)}px,${(y - P.h + P.pad).toFixed(1)}px) rotate(${(r + (printing ? 0 : jerk)).toFixed(1)}deg) scale(${(ks * sx).toFixed(3)},${(ks * sy).toFixed(3)})`;
        P.el.style.transformOrigin = f >= 26 && f < 49 ? '50% 50%' : '50% 100%';   // khi bay / in trên trang: quanh tâm người
        P.el.style.opacity = op;
        P.el.style.clipPath = clip;
        // hình in: tông mực nâu, hòa vào giấy
        const pr = printing ? B.printed || 0 : 0;
        P.el.style.filter = pr > 0 ? `sepia(${(.8 * pr).toFixed(2)}) contrast(${(1 + .25 * pr).toFixed(2)}) brightness(${(1 - .12 * pr).toFixed(2)})` : '';
        P.el.style.mixBlendMode = pr > .5 ? 'multiply' : '';
      }
      // chữ đã học bay từ các trang về đầu bút (51-56)
      if (wordsAt != null && !B.wordsMade) {
        B.wordsMade = true;
        const pen = posePt(Math.min(52, FR.length) - 1, FR[Math.min(52, FR.length) - 1].pen_tip);
        B.flying = words.slice(0, phone ? 8 : 12).map((w, i) => {
          const o = wordEl(L.top, w), side = i % 2 ? 1 : -1;
          const from = worldPt([960 + side * (180 + (i * 53) % 320), 760 + ((i * 37) % 120)]);
          return { o, from, to: pen, t0: K + i * 32 };
        });
      }
      if (B.flying) {
        B.flying.forEach(f => {
          const p = arClamp((K - f.t0) / 380), q = arSmooth(p);
          const mx = (f.from.x + f.to.x) / 2, my = Math.min(f.from.y, f.to.y) - .35 * E.h;
          const x = (1 - q) * (1 - q) * f.from.x + 2 * (1 - q) * q * mx + q * q * f.to.x, y = (1 - q) * (1 - q) * f.from.y + 2 * (1 - q) * q * my + q * q * f.to.y;
          const kk = (gH * 72 / f.o.wc.h) * (1 - .7 * q);
          f.o.el.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) scale(${kk.toFixed(4)}) translate(${-f.o.wc.w / 2}px,${-f.o.wc.h / 2}px)`;
          f.o.el.style.opacity = (p <= 0 ? 0 : p < .9 ? 1 : (1 - p) * 10).toFixed(3);
        });
      }
      // giọt mực treo ở đầu bút: im lặng 0,5 giây (khựng ở khung 55)
      if (!B.ink) {
        B.ink = document.createElement('div');
        B.ink.style.cssText = 'position:absolute;left:0;top:0;width:14px;height:18px;border-radius:50% 50% 50% 50%/60% 60% 40% 40%;background:radial-gradient(circle at 35% 30%,#8fa6ff 0 12%,#1b2350 40%,#070b22 100%);box-shadow:0 0 6px #ffe7a0;visibility:hidden;z-index:12';
        L.top.append(B.ink);
      }
      if (frameNo >= 54 && frameNo <= 55) {
        const pen = posePt(frIdx(frameNo), FR[frIdx(frameNo)].pen_tip), kk = gH * 1.6;
        B.ink.style.visibility = '';
        B.ink.style.transform = `translate(${(pen.x - 7).toFixed(1)}px,${(pen.y + 2).toFixed(1)}px) scale(${kk.toFixed(3)})`;
      } else B.ink.style.visibility = 'hidden';
      // khép sách: hai bìa khép từ hai bên, ánh sáng hẹp dần thành một vạch rồi tắt; màn hình tối 0,3 giây
      if (closeAt != null) {
        if (!coverL) {
          const mk = name => { const P = AR_PART['sach_' + name]; const el = arImg(L.top, P.src, P.w, P.h); el.style.filter = 'drop-shadow(0 0 14px #000a)'; el.style.zIndex = 3; return { el, P }; };
          coverL = mk('bia_trai'); coverR = mk('bia_phai');
          slit = document.createElement('div');
          slit.style.cssText = 'position:absolute;top:0;height:100%;left:0;z-index:2;background:linear-gradient(90deg,transparent,#fff7d6 35%,#fffdf2 50%,#fff7d6 65%,transparent);box-shadow:0 0 30px 8px #ffe59a';
          dark = document.createElement('div');
          dark.style.cssText = 'position:absolute;left:0;top:0;width:100%;height:100%;background:#05060a;z-index:4;opacity:0';
          L.top.append(slit, dark);
        }
        const p = arClamp((K - closeAt) / ((2.6 * FD) / rate)), q = p * p, hgt = FH * 1.06;
        [[coverL, -1], [coverR, 1]].forEach(([cv, side]) => {
          const k = hgt / cv.P.h, wv = cv.P.w * k;
          const x = side < 0 ? arLerp(-wv, W / 2 - wv, q) : arLerp(W, W / 2, q);
          cv.el.style.transform = `translate(${x.toFixed(1)}px,${(-FH * .03).toFixed(1)}px) scale(${k.toFixed(4)})`;
        });
        const gap = Math.max(2, W * (1 - q) * .5);
        slit.style.width = gap.toFixed(1) + 'px';
        slit.style.transform = `translateX(${(W / 2 - gap / 2).toFixed(1)}px)`;
        slit.style.opacity = p < 1 ? '1' : '0';
        if (p >= 1) {
          if (!B.darkAt) B.darkAt = now;
          const d = now - B.darkAt;
          dark.style.opacity = d < 300 ? '1' : '0';
          if (d >= 300) { coverL.el.style.visibility = coverR.el.style.visibility = 'hidden'; }
        }
      }
      // cảnh thật trở lại: sách hé ra, địch rơi khỏi trang với màu bình thường, một tờ giấy phủ nhẹ lên vai
      if (endAt != null && !B.ended) {
        B.ended = true;
        B.box.style.visibility = 'hidden';
        paused.splice(0).forEach(([l, v]) => { l.style.visibility = v; });
        if (!result.fatal) {
          // chưa hạ gục: nhân vật rơi ra khỏi trang sách, một tờ giấy phủ lên vai
          enemy.style.opacity = before.opacity;
          eo.y = -.7 * E.h;
          B.fallAt = now;
          const P = AR_PART.sach_trang_phai;
          sheet = arImg(L.front, P.src, P.w, P.h);
          sheet.style.filter = 'drop-shadow(0 3px 3px #0006)';
          B.sheetAt = now;
        }                                                     // hạ gục: nhân vật bị giam vĩnh viễn trong cuốn truyện
        sub('“Hết truyện!”');
      }
      if (B.fallAt) {
        const d = (now - B.fallAt) / 1000;
        eo.y = Math.min(0, -.7 * E.h + 9 * E.h * d * d);
        if (eo.y >= 0 && !B.landed) { B.landed = true; kicks.push([now, 'press', 1]); AR_SOUND('flat'); }
      }
      if (sheet) {
        const d = (now - B.sheetAt) / 1000, P = AR_PART.sach_trang_phai, k = (E.w * .55) / P.w;
        const p = arClamp(d / 1.3), sx0 = E.x + dir * .3 * E.w, sy0 = E.top - .6 * E.h;
        const x = arLerp(sx0, E.x - dir * .12 * E.w, arSmooth(p)) + Math.sin(d * 5) * .08 * E.w * (1 - p);
        const y = arLerp(sy0, E.top + .2 * E.h + eo.y * 0, arSmooth(p)) + eo.y * (p < 1 ? 0 : 1);
        sheet.style.transform = `translate(${(x - P.w * k / 2).toFixed(1)}px,${y.toFixed(1)}px) rotate(${(Math.sin(d * 4) * 18 * (1 - p) - dir * 12).toFixed(1)}deg) scale(${k.toFixed(4)})`;
      }
    }
    const frIdx = n => Math.min(n, FR.length) - 1;
    let subEl = null;
    const sub = text => {
      subEl = document.createElement('div');
      subEl.textContent = text;
      subEl.style.cssText = 'position:absolute;left:50%;top:16%;transform:translateX(-50%);z-index:8;pointer-events:none;font:italic 700 clamp(16px,2.8vw,28px) "Times New Roman","Palatino Linotype",serif;color:#fff3c4;text-shadow:0 1px 4px #000c;opacity:0;transition:opacity .25s';
      stage.append(subEl);
      nodes.push(subEl);
      requestAnimationFrame(() => { if (subEl) subEl.style.opacity = '1'; });
      setTimeout(() => { if (subEl) subEl.style.opacity = '0'; }, 1400);
    };

    // chú thích bước: ký hiệu to + một dòng giải thích, nằm trong khung cảnh (không che thanh máu, không che câu hỏi)
    let noteEl = null;
    const note = (glyph, text) => {
      if (!noteEl) {
        noteEl = document.createElement('div');
        noteEl.style.cssText = 'position:absolute;left:50%;bottom:5%;transform:translateX(-50%);z-index:8;pointer-events:none;display:flex;align-items:center;gap:.5em;' +
          'padding:.25em .9em;border-radius:999px;background:rgba(20,14,6,.62);border:1px solid #e9c46a;box-shadow:0 2px 10px #0007;white-space:nowrap;' +
          'font:700 clamp(12px,1.9vw,19px) "Times New Roman","Palatino Linotype",serif;color:#fff3c4;transition:opacity .25s;opacity:0;max-width:94%';
        stage.append(noteEl);
        nodes.push(noteEl);
      }
      noteEl.innerHTML = '';
      const gl = document.createElement('b'), tx = document.createElement('span');
      gl.textContent = glyph;
      gl.style.cssText = 'font-size:1.2em;font-family:"Times New Roman",serif;color:#ffd76a;text-shadow:0 0 8px #ffb30088;min-width:1em;text-align:center';
      tx.textContent = text;
      tx.style.cssText = 'overflow:hidden;text-overflow:ellipsis';
      noteEl.append(gl, tx);
      noteEl.style.opacity = '1';
      noteEl.animate([{ opacity: 0, transform: 'translateX(-50%) translateY(6px)' }, { opacity: 1, transform: 'translateX(-50%) translateY(0)' }], { duration: 260 });
    };

    /* ===== Bắt đầu ===== */
    shout(a, AR_NAMES[move], 1);
    render(last, 0);
    hid(attacker, 1);
    hidden = true;
    if (fin) {
      book = await buildBook();
      if (!live()) return;
    }

    await new Promise((resolve, reject) => {
      const loop = now => {
        try {
          if (!live() || !actor.isConnected) return resolve();
          const step = Math.min(50, Math.max(0, now - last));
          last = now;
          arPlay.tt = tt;
          const stop = stops[0];
          if (window.arPauseAt != null && tt >= window.arPauseAt) { render(now, 0); requestAnimationFrame(loop); return; }   // chỉ dùng khi chụp ảnh kiểm tra
          if (stop && tt >= stop.at) {
            if (stop.cut && !stop.cut.on) stop.cut.on = now;
            stop.left -= step;
            if (stop.quiet && move === 'lk') cam.style.filter = stop.left > 0 ? 'saturate(.2) brightness(.92)' : before.camF;
            jitter = stop.quiet || stop.cut ? 0 : Math.sin((stop.hold - stop.left) * .2) * 3 * Math.max(0, stop.left / stop.hold);
            if (stop.left <= 0) { stops.shift(); jitter = 0; }
          } else if (tt < artEnd) {
            const fNow = Math.floor(tt / FD) + 1, slow = (AR_SLOW[move] || []).find(([a1, b1]) => fNow >= a1 && fNow <= b1);
            let next = tt + step * (slow ? slow[2] : rate);
            if (stop && next >= stop.at) next = stop.at;
            tt = next;
          } else tt += step * rate;
          const cur = Math.min(nF, Math.floor(tt / FD) + 1);
          while (cueDone < cur) {
            cueDone++;
            handle(cueDone, now, tt / rate);
            const nt = (AR_NOTE[move] || {})[cueDone];
            if (nt) note(...nt);
            if (fin && cueDone === 66 && noteEl) noteEl.style.opacity = '0';
          }
          render(now, step);
          if (tt >= artEnd) {
            if (fin && result.fatal) {
              // nhân vật đã bị giam trong sách: lặng một nhịp sau câu "Hết truyện." rồi mới hiện K.O.
              if (!arPlay._k) arPlay._k = now + 700;
              if (now >= arPlay._k) { arPlay._k = 0; kneel = true; return resolve(); }
            } else {
              if (!arPlay._tail) arPlay._tail = now + 380;
              if (now >= arPlay._tail) { arPlay._tail = 0; return resolve(); }
            }
          }
          requestAnimationFrame(loop);
        } catch (err) { reject(err); }
      };
      arPlay._k = 0; arPlay._tail = 0;
      requestAnimationFrame(loop);
    });
    void comma;
  } catch (error) {
    if (!live()) return;
    console.error('Ariael animation:', error);
    damage();
  } finally {
    // trả lại cảnh, màu, vị trí, kích thước của địch và xóa sạch chữ, giấy, xích — kể cả khi thoát giữa chừng
    AR_SOUND('open');
    cam.style.filter = before.camF;
    paused.splice(0).forEach(([l, v]) => { l.style.visibility = v; });
    if (hidden && live() && holder.firstElementChild === original) hid(attacker, 0);
    enemy.style.opacity = before.opacity;
    if (fin && result.fatal && damaged && live()) {
      // kẻ địch vẫn nằm trong cuốn truyện suốt màn K.O.; hiện lại khi sang ván mới
      enemy.style.opacity = '0';
      setTimeout(() => { enemy.style.opacity = before.opacity; }, 2800);
    }
    enemy.style.clipPath = before.clip;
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
    wordEls.forEach(el => el.remove());
    if (damaged && result.fatal && live()) showKO();
  }
}
