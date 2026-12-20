/* Hurri Kaine — Sát Thủ Gió (ảnh dựng bằng tools/build_hurri_wind.py, số đo trong public/hurri-data.js).
 *
 * Linh hồn của nhân vật: ĐÁNH TRƯỚC, VẾT CẮT HIỆN SAU.
 *   dt1 Nhất Tức      lướt xuyên qua địch, vết cắt mở 0,25 giây sau tiếng chốt chuôi dao
 *   dt2 Đạp Nhận      hất ba dao làm bậc, chạy lên không, nện gót xuống vai
 *   lk  Lục Phong Bộ  sáu nhát lướt, sáu vết cắt chờ tiếng "cạch" của con dao cuối rồi mở cùng lúc
 *   kl  Vô Phong      thế giới ngừng thở: mất màu, đứng yên, một nhát chém tách đôi khung cảnh, "Thở đi"
 *
 * Ảnh tư thế phát 12 khung/giây theo bảng playback của gói (đã gồm thời gian giữ dáng), không khung nội suy,
 * không pha hai ảnh. Mọi thứ còn lại (dao bay, vết cắt, dải gió, lá bụi, mất màu, tách cảnh) vẽ bằng code.
 *
 * Tọa độ "tiến" (u, y): u tính từ chỗ đứng của Hurri về phía địch, y là y của sân (px game).
 * Đổi sang sân: x = home.x + dir * u. Ảnh vẽ cho lúc đứng bên trái, đứng bên phải thì lật gương.
 *
 * Chỉnh nhanh: HK_SPEED (tốc độ), HK_STOP (khựng lúc vết cắt mở, ms), HK_LEAD (đánh thường: chốt -> mở).
 */
const HK = HK_DATA;
const HK_ROOT = '/sprites/hurri-kaine/';
const HK_UNIT = .78;                         // đơn vị game trên mỗi px tư thế (đứng cao ~375 như bản cũ)
const HK_NAMES = { dt1: 'Nhất Tức!', dt2: 'Đạp Nhận!', lk: 'Lục Phong Bộ!', kl: 'Vô Phong' };
const HK_SPEED = { dt1: .8, dt2: .84, lk: .86, kl: 1 };      // 1 = đúng nhịp gói ảnh
const HK_STOP = { dt1: 230, dt2: 250, lk: 330 };              // khựng khi vết cắt mở / gót nện (ms thật)
const HK_LEAD = 250;                         // ms thật từ tiếng chốt chuôi tới lúc vết cắt mở (đánh thường)
const HK_TAIL = { dt1: 450, dt2: 420, lk: 560, kl: 250 };     // ms giữ dáng cuối cho địch hồi lại
const HK_KNIFE = .26;                        // chiều dài dao theo chiều cao người đứng
const HK_COLOR = '#c9f4ff';
const HK_FX_GROW = 4;                        // hiệu ứng gió to gấp bốn gợi ý của gói (trừ lá và nét cắt màn hình)
const HK_FX_KEEP = new Set(['la_dung', 'la_tach', 'nua_la']);

const hkSrc = (dir, name, v) => HK_ROOT + dir + '/' + name + '.webp?v=' + v;
const HK_IDLE = (([w, h, ax, ay, v]) => ({ w, h, ax, ay, src: hkSrc('loop', 'idle', v) }))(HK.idle);
const HK_PORTRAIT = hkSrc('loop', 'portrait', HK.portrait[2]);
// hai bộ vết chém lưỡi liềm (8 khung mỗi bộ), các vết cắt dùng xen kẽ cho đỡ lặp
const slashSets = HK.slash ? HK.slash.sets.map((set, k) => set.map((v, i) => hkSrc('fx', 'chem_' + HK.slash.names[k] + (i + 1), v))) : [];
const slashKl = HK.slash_kl ? HK.slash_kl.v.map((v, i) => hkSrc('fx', 'chem_k' + (i + 1), v)) : [];
const slashSrc = [...slashSets.flat(), ...slashKl];
const HK_KN = HK.knives.map(([ang, w, h, rx, ry, , , v], i) => ({ ang, w, h, rx, ry, src: hkSrc('knife', String(i + 1), v) }));
const HK_KNIFE_PX = 280;                     // chiều dài dao trong ảnh đã lưu
const HK_PART = Object.fromEntries(Object.entries(HK.loose).map(([n, [w, h, v1, v2]]) =>
  [n, { w, h, src: hkSrc('part', n, v1), gray: hkSrc('part', n + '_x', v2) }]));
const HK_MV = Object.fromEntries(Object.entries(HK.moves).map(([m, d]) => {
  const pad = (n, k) => String(n).padStart(k, '0');
  return [m, {
    poses: d.poses.map(([ox, oy, w, h, v], i) => ({ ox, oy, w, h, src: hkSrc('pose', m + pad(i + 1, 2), v) })),
    fx: d.fx.map(e => ({ ...e, img: e.files.map(([w, h, v], i) => ({ w, h, src: hkSrc('fx', m + '_' + e.n + (i + 1), v) })) })),
    cut: (d.cutins || []).map(([a, b, w, h, v], i) => ({ a, b, w, h, src: hkSrc('cut', m + pad(i + 1, 3), v) }))
  }];
}));

(() => {
  const index = CHS.length;
  SPR.hurri = HK_IDLE.src;
  NHO.hurri = HK_PORTRAIT;
  HOMEAX.hurri = HK_IDLE.ax / HK_IDLE.w;
  CARDBB.hurri = [0, 1];
  const form = {
    img: 'hurri', hk: 1, w: Math.round(HK_IDLE.w * HK_UNIT), t: 'Hurri Kaine', u: 'orb',
    c1: '#e7fbff', c2: '#5bd5e4', sk: [HK_NAMES.dt1, HK_NAMES.dt2], ult: HK_NAMES.lk
  };
  CHS.push({ n: form.t, F: [form, { ...form }] });
  NHOM_NV[index] = 'hurri-kaine';
  NHOM['hurri-kaine'] = [HK_IDLE.src, HK_PORTRAIT];
  CARDS[index] = { src: NHO.hurri, c1: form.c1, c2: form.c2, zap: HK_COLOR, title: HK_NAMES.kl, r: .75 };
  ganAnhThe(CARDS[index]);
  const css = document.createElement('style');
  css.textContent = '.ch.hk-away::after{opacity:0}.hk-kn{position:absolute;left:0;top:0;width:0;height:0;pointer-events:none;transform-origin:0 0;will-change:transform}.hk-kn img{position:absolute;max-width:none;pointer-events:none;filter:drop-shadow(0 0 4px rgba(140,232,255,.95)) drop-shadow(0 1px 1px rgba(10,20,30,.6))}.hk-kn svg{position:absolute;left:0;top:0;width:1px;height:1px;overflow:visible;pointer-events:none}';
  document.head.append(css);
})();

const hkIsHurri = ch => (CHS[ch] || {}).n === 'Hurri Kaine';
const hkMoveImages = move => {
  const M = HK_MV[move];
  const list = [...M.poses.map(p => p.src), ...M.fx.flatMap(e => e.img.map(i => i.src)), ...M.cut.map(c => c.src)];
  if (move === 'kl' || move === 'dt1' || move === 'lk') list.push(...Object.values(HK_PART).flatMap(p => [p.src, p.gray]));
  return [...list, ...slashSrc];
};
/* Tải ngầm ảnh của Hurri khi cậu có mặt trong phòng (đòn thường trước, kết liễu sau cùng), mỗi lần 4 ảnh. */
const hkWarm = (() => {
  let started = false;
  return () => {
    if (started) return;
    started = true;
    hkLoadSounds();
    const list = [...new Set([...HK_KN.map(k => k.src), ...Object.keys(HK_NAMES).flatMap(hkMoveImages)])];
    const next = () => { const src = list.shift(); if (src) fetch(src).then(r => r.blob()).catch(() => {}).then(next); };
    for (let i = 0; i < 4; i++) next();
  };
})();
{
  let timer = 0;
  S.on('room', r => {
    clearTimeout(timer);
    if (r.players.some(p => p && hkIsHurri(p.ch))) timer = setTimeout(hkWarm, r.state === 'lobby' ? 4000 : 0);
  });
  const enter = trEnter;
  trEnter = ch => { if (hkIsHurri(ch)) hkWarm(); return enter(ch); };
}

const hkClamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const hkLerp = (a, b, p) => a + (b - a) * p;
const hkSmooth = p => p * p * (3 - 2 * p);
const hkOut = p => 1 - (1 - p) * (1 - p);
const hkBump = (x, a, b) => (x <= a || x >= b ? 0 : Math.sin(Math.PI * (x - a) / (b - a)));

// Vị trí trên sân (px của #cam, không tính phóng to máy quay) của một phần tử.
function hkBox(el) {
  const field = $('#fx'), f = field.getBoundingClientRect(), r = el.getBoundingClientRect();
  const k = f.width / (field.offsetWidth || f.width || 1) || 1;
  return { x: (r.left - f.left) / k, y: (r.top - f.top) / k, w: r.width / k, h: r.height / k };
}

/* Một con dao = ảnh dao + aura gió (ba sợi gió xoắn quanh lưỡi, chạy dọc về phía mũi, quầng sáng mờ phía sau).
 * Tọa độ bên trong tính theo ảnh dao đã lưu: vòng chuôi ở (0, 0), lưỡi chạy theo +x dài HK_KNIFE_PX. */
function hkMakeKnife() {
  const NS = 'http://www.w3.org/2000/svg', L = HK_KNIFE_PX;
  const d = document.createElement('div');
  d.className = 'hk-kn';
  const img = document.createElement('img');
  img.alt = '';
  img.draggable = false;
  const mk = (tag, attrs, host) => { const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); host.append(e); return e; };
  const back = document.createElementNS(NS, 'svg'), front = document.createElementNS(NS, 'svg');
  const gb = mk('g', {}, back), gf = mk('g', {}, front);
  mk('ellipse', { cx: L * .62, cy: 0, rx: L * .62, ry: L * .17, fill: 'rgba(140,225,255,.13)' }, gb);
  mk('ellipse', { cx: L * .64, cy: 0, rx: L * .46, ry: L * .1, fill: 'rgba(170,236,255,.18)' }, gb);
  const strand = (ph, amp, turns) => {
    let p = '';
    for (let i = 0; i <= 28; i++) {
      const t = i / 28, x = L * (.18 + .98 * t), y = amp * L * Math.pow(Math.sin(Math.PI * t), .7) * Math.sin(2 * Math.PI * (turns * t) + ph);
      p += (i ? ' L' : 'M') + x.toFixed(1) + ' ' + y.toFixed(1);
    }
    return p;
  };
  const S = [
    mk('path', { d: strand(0, .13, 1.4), fill: 'none', stroke: 'rgba(225,248,255,.9)', 'stroke-width': 5, 'stroke-linecap': 'round', 'stroke-dasharray': '70 30 26 44' }, gf),
    mk('path', { d: strand(2.1, .11, 1.7), fill: 'none', stroke: 'rgba(165,236,255,.75)', 'stroke-width': 3.5, 'stroke-linecap': 'round', 'stroke-dasharray': '48 36 30 56' }, gb),
    mk('path', { d: strand(4.2, .16, 1.2), fill: 'none', stroke: 'rgba(240,252,255,.7)', 'stroke-width': 2.5, 'stroke-linecap': 'round', 'stroke-dasharray': '36 50 22 40' }, gf)
  ];
  d.append(back, img, front);
  d._img = img; d._g = [gb, gf]; d._s = S; d._ph = Math.random() * 170;
  return d;
}

/* Đặt một dao: (x, y) là vòng chuôi trên sân, ang là hướng mũi dao (0 = sang phải, tăng theo chiều kim đồng hồ). */
function hkKnifeAt(el, x, y, ang, len, depth = 1) {
  const a = ((ang % 360) + 360) % 360;
  const idx = Math.round(a / 45) % 8, kn = HK_KN[idx];
  let rem = a - idx * 45;
  if (rem > 180) rem -= 360;
  if (el._kn !== idx) {
    el._kn = idx;
    const im = el._img;
    im.src = kn.src;
    im.style.width = kn.w + 'px';
    im.style.height = kn.h + 'px';
    im.style.left = -kn.rx + 'px';
    im.style.top = -kn.ry + 'px';
    el._g.forEach(g => g.setAttribute('transform', 'rotate(' + idx * 45 + ')'));
  }
  // gió chạy dọc lưỡi về phía mũi dao
  const t = performance.now() * .32 + el._ph;
  el._s.forEach((p, i) => p.setAttribute('stroke-dashoffset', (-(t * (1 + i * .25)) % 170).toFixed(1)));
  const k = len / HK_KNIFE_PX * depth;
  el.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) rotate(${rem.toFixed(1)}deg) scale(${k.toFixed(4)})`;
}

/* Quỹ đạo elip quanh người: con phía sau lưng vẽ ở lớp sau, nhịp bay như hơi thở, mỗi con lệch nhau. */
function hkOrbitPose(j, sec, cx, cy, H) {
  const th = j * Math.PI / 3 + .55 * sec + .2 * Math.sin(1.15 * sec + j * 1.05);
  const breath = 1 + .06 * Math.sin(1.15 * sec + j * .7);
  const x = cx + Math.cos(th) * .62 * H * breath;
  const y = cy + Math.sin(th) * .15 * H * breath + Math.sin(2.1 * sec + j * .9) * .022 * H;
  const front = Math.sin(th);
  return { x, y, a: 90 + 24 * Math.cos(th) + 6 * Math.sin(1.7 * sec + j), front, depth: .9 + .12 * front };
}

/* ===== Sáu con dao lúc đứng chờ (cả phòng chờ, phòng tập và trận đấu) ===== */
const hkOrbit = (() => {
  const st = [0, 1].map(() => ({ els: [], busy: false, blend: null, back: null, front: null }));
  let raf = 0, last = 0;
  const hosts = s => {
    const cam = $('#cam');
    if (!cam) return false;
    if (!s.back || !s.back.isConnected) {
      s.back = document.createElement('div');
      s.back.style.cssText = 'position:absolute;inset:0;pointer-events:none';
      cam.prepend(s.back);
    }
    if (!s.front || !s.front.isConnected) {
      s.front = document.createElement('div');
      s.front.style.cssText = 'position:absolute;inset:0;pointer-events:none;z-index:4';
      cam.append(s.front);
    }
    while (s.els.length < 6) s.els.push(hkMakeKnife());
    return true;
  };
  const isHurri = i => { try { return !!F(i).hk; } catch (_) { return false; } };
  // Tâm quỹ đạo và chiều cao người đứng, đọc từ ảnh đứng chờ trên sân.
  const frame = i => {
    const ch = $('#c' + i), img = ch && ch.querySelector('.in img');
    if (!img || !img.offsetHeight || ch.classList.contains('down')) return null;
    const inn = ch.querySelector('.in');
    if (inn.style.opacity === '0' || inn.style.visibility === 'hidden') return null;
    const b = hkBox(img);
    if (!b.h) return null;
    const H = b.h / HK_IDLE.h * HK.body;
    const ax = (i === 0 ? HK_IDLE.ax : HK_IDLE.w - HK_IDLE.ax) / HK_IDLE.w * b.w;
    return { cx: b.x + ax, cy: b.y + b.h - .5 * H, H, dir: i === 0 ? 1 : -1 };
  };
  const place = (i, now) => {
    const s = st[i];
    if (s.busy || !isHurri(i)) { s.els.forEach(e => e.remove()); return false; }
    const g = frame(i);
    if (!g || !hosts(s)) { s.els.forEach(e => e.remove()); return !!g; }
    const sec = now / 1000, len = HK_KNIFE * g.H;
    s.els.forEach((el, j) => {
      const o = hkOrbitPose(j, sec, g.cx, g.cy, g.H);
      let x = o.x, y = o.y, ang = o.a, host = o.front > 0 ? s.front : s.back;
      if (s.blend) {
        const p = hkClamp((now - s.blend.t0 - j * 45) / s.blend.dur);
        const q = hkSmooth(p), f = s.blend.from[j];
        if (p < 1 && f) {
          // đường cong mượt từ chỗ cũ về chỗ của nó trên quỹ đạo
          const mx = (f.x + o.x) / 2, my = Math.min(f.y, o.y) - .22 * g.H;
          x = (1 - q) * (1 - q) * f.x + 2 * (1 - q) * q * mx + q * q * o.x;
          y = (1 - q) * (1 - q) * f.y + 2 * (1 - q) * q * my + q * q * o.y;
          ang = hkLerp(f.a, o.a, q);
          host = s.front;
          if (f.hidden && p <= 0) { el.remove(); return; }
        }
      }
      if (el.parentNode !== host) host.append(el);
      hkKnifeAt(el, x, y, ang, len, o.depth);
    });
    if (s.blend && now - s.blend.t0 > s.blend.dur + 400) s.blend = null;
    return true;
  };
  const loop = now => {
    raf = 0;
    if (document.hidden) return;
    const any = [0, 1].map(i => place(i, now)).some(Boolean);
    last = now;
    if (any) raf = requestAnimationFrame(loop);
  };
  const kick = () => { if (!raf && !document.hidden) raf = requestAnimationFrame(loop); };
  setInterval(kick, 400);
  document.addEventListener('visibilitychange', kick);
  return {
    // Trận đấu lấy dao: trả vị trí hiện tại (px sân) rồi ẩn dao của vòng chờ.
    take(i) {
      const s = st[i], g = frame(i), now = performance.now();
      s.busy = true;
      s.blend = null;
      s.els.forEach(e => e.remove());
      if (!g) return null;
      return s.els.map((_, j) => hkOrbitPose(j, now / 1000, g.cx, g.cy, g.H));
    },
    // Trả dao về vòng chờ, từng con bay đường cong từ chỗ cũ.
    give(i, from) {
      const s = st[i];
      s.busy = false;
      s.blend = from ? { t0: performance.now(), dur: 520, from } : null;
      kick();
    },
    kick
  };
})();

/* ===== Âm thanh (tổng hợp, nhỏ và khô) ===== */
const HK_SOUND = {
  breath: () => { noise(.55, .05, 700); },
  cloth: () => { noise(.16, .1, 2400); },
  wind: () => { noise(.45, .14, 900); tone(220, 120, .4, 'sine', .03); },
  sand: () => { noise(.3, .12, 3200); },
  boot: () => { noise(.1, .14, 650); },
  step: () => { noise(.07, .05, 520); },
  tick: () => { tone(2600, 2100, .045, 'square', .05); tone(1300, 950, .07, 'triangle', .07, .01); },
  clack: () => { tone(1900, 1500, .05, 'square', .08); tone(820, 600, .08, 'triangle', .1, .012); noise(.05, .08, 4000); },
  rip: d => { noise(.13, .42, 5200, d); noise(.32, .16, 1800, d); tone(1000, 220, .12, 'sawtooth', .04, d); },
  hiss: () => { noise(.55, .1, 3000); },
  metal: () => { [0, .09, .18].forEach((t, i) => tone(1900 + i * 420, 1800 + i * 420, .06, 'triangle', .05, t)); },
  press: k => { tone(380 + k * 160, 820 + k * 220, .12, 'sine', .07); noise(.1, .1, 1500 + k * 600); },
  slam: () => { noise(.45, .55, 300); tone(110, 38, .45, 'sine', .55); noise(.25, .2, 1800, .03); },
  whoosh: () => { noise(.35, .2, 1600); tone(500, 160, .3, 'sine', .03); },
  pop: () => { noise(.08, .18, 1100); tone(240, 90, .1, 'sine', .12); },
  heart: () => { tone(58, 40, .11, 'sine', .07); tone(52, 36, .1, 'sine', .05, .2); },
  leaf: () => { noise(.06, .04, 4200); },
  snap: () => { tone(3400, 3150, .028, 'square', .035); },
  gust: () => { noise(1.3, .55, 850); noise(.55, .35, 3200); tone(85, 30, 1.1, 'sine', .38); }
};
/* Âm thanh thật (ElevenLabs, sprites/audio/hurri). Tiếng nào có tệp thì phát tệp, tệp thiếu thì giữ bản tổng hợp ở trên. */
const HK_SND_V = 2;
const HK_SND_FILE = {                     // tên tiếng trong HK_SOUND -> tệp
  breath: 'breath', cloth: 'cloth', wind: 'wind', sand: 'sand', boot: 'boot', step: 'step', tick: 'tick', clack: 'clack',
  rip: 'windcut', hiss: 'windcut', metal: 'metal', press: 'step', slam: 'heelslam', whoosh: 'dash', pop: 'pop', heart: 'heart',
  leaf: 'leaf', snap: 'snap', gust: 'burst'
};
const HK_SND_EXTRA = ['slice1', 'slice2', 'knifefly', 'sheathe', 'silence', 'whisper', 'ring', 'rush', 'return'];
const HK_SND_GAIN = { breath: 1.4, step: .8, tick: .9, silence: .8, heart: 1.2, leaf: .9, whisper: 1.1, burst: 1.2 };
const HK_SND_MISSING = new Set();                      // tệp thiếu (nếu có) thì dùng tiếng tổng hợp
const hkSndUrl = n => '/sprites/audio/hurri/hurri-' + n + '.mp3?v=' + HK_SND_V;
const hkSnd = (n, o = {}) => {
  if (HK_SND_MISSING.has(n)) return false;
  try { return SND.play(hkSndUrl(n), { gain: HK_SND_GAIN[n] || 1, ...o }); } catch (_) { return false; }
};
const hkLoadSounds = () => {
  try { new Set([...Object.values(HK_SND_FILE), ...HK_SND_EXTRA]).forEach(n => { if (!HK_SND_MISSING.has(n)) SND.load(hkSndUrl(n)); }); } catch (_) { /* không có âm thanh */ }
};
for (const [k, synth] of Object.entries(HK_SOUND)) {
  const file = HK_SND_FILE[k];
  if (!file) continue;
  HK_SOUND[k] = (...args) => {
    const o = k === 'rip' ? { delay: args[0] || 0, rate: .95 + Math.random() * .12 } : k === 'press' ? { rate: 1 + (args[0] || 0) * .12 } : {};
    if (!hkSnd(file, o)) synth(...args);
  };
}

function hkWhisper(text) {
  try {
    if (muted) return;
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    const v = speechSynthesis.getVoices().find(x => /^vi/i.test(x.lang));
    u.lang = 'vi-VN';
    if (v) u.voice = v;
    u.rate = .78; u.pitch = .75; u.volume = vol * .55;
    speechSynthesis.speak(u);
  } catch (_) { /* không có giọng đọc thì chỉ hiện chữ */ }
}

function hkTarget(field, enemy) {
  const img = enemy.querySelector('.in img') || enemy.querySelector('img') || enemy;
  const b = hkBox(img);
  let x = b.x + b.w / 2;
  if (typeof zhCenter === 'function') {
    try {
      const f = field.getBoundingClientRect(), k = f.width / (field.offsetWidth || f.width) || 1;
      x = zhCenter(field, enemy).x / k;
    } catch (_) { /* giữ tâm khung ảnh */ }
  }
  return { x, ground: b.y + b.h, h: b.h, w: b.w, img };
}

function hkLayer(parent, z) {
  const d = document.createElement('div');
  d.style.cssText = 'position:absolute;left:0;top:0;width:100%;height:100%;pointer-events:none' + (z != null ? ';z-index:' + z : '');
  parent.append(d);
  return d;
}

// Một nhóm ảnh dùng lại (đặt bằng transform).
function hkPool(host) {
  const nodes = [];
  let used = 0;
  return {
    begin() { used = 0; },
    take() {
      let el = nodes[used];
      if (!el) {
        el = document.createElement('img');
        el.alt = '';
        el.draggable = false;
        el.style.cssText = 'position:absolute;left:0;top:0;pointer-events:none;max-width:none;transform-origin:0 0;filter:none';
        host.append(nodes[used] = el);
      }
      used++;
      el.style.visibility = '';
      return el;
    },
    end() { for (let i = used; i < nodes.length; i++) nodes[i].style.visibility = 'hidden'; }
  };
}

const hkNormals = [false, false];
/* Vết cắt của từng nhịp lướt qua (khung chạm trong frames.json), đặt theo đúng tên động tác trong mo_ta_chieu.md.
 * Sáu vết của Lục Phong Bộ đan chéo nhau trên thân: gối, vai, vuốt ngược, eo, vai, bổ dọc. */
const HK_CUTS = {
  dt1: { 8: { h: .5, ang: -10, len: .85 } },                      // Nhất Tức: lướt xuyên qua ngang eo
  lk: {
    12: { h: .27, ang: 6, len: .7 },                               // Sát Gối: ngang đầu gối, hướng phải
    18: { h: .76, du: .05, ang: 212, len: .75 },                   // Qua Vai: chếch qua vai, hướng trái
    23: { h: .42, du: -.08, ang: -60, len: .8 },                   // Trượt Ngửa: từ sát đất vuốt ngược lên
    28: { h: .52, ang: 3, len: .7 },                               // Xoay Trục: ngang eo, hướng phải
    33: { h: .7, du: .06, ang: 166, len: .7 },                     // Đạp Vách: ngang vai, hướng trái
    39: { h: .5, du: -.02, ang: 90, len: .95 }                     // Rơi Dọc: từ đỉnh đầu dọc xuống sàn
  }
};
// Rung sân ngắn và gọn (không chớp sáng), k là độ mạnh.
function hkShake(k = 1) {
  const a = 9 * k, b = 4 * k;
  $('#stage').animate([{ transform: 'translate(0)' }, { transform: `translate(${-a}px,${b}px)` }, { transform: `translate(${a * .8}px,${-b}px)` },
    { transform: `translate(${-a * .4}px,${b * .5}px)` }, { transform: 'translate(0)' }], { duration: 300 });
}

async function hkPlay(a, t, result, kind) {
  hkLoadSounds();
  const generation = gen;
  const live = () => generation === gen;
  const move = kind === 'hit' ? (hkNormals[a] ? 'dt2' : 'dt1') : kind === 'combo' ? 'lk' : 'kl';
  if (kind === 'hit') hkNormals[a] = !hkNormals[a];
  if (kind === 'fin') SL = 1;               // nhịp kết liễu đã dựng sẵn, không quay chậm thêm
  const D = HK.moves[move], M = HK_MV[move], FR = D.frames;
  const rate = HK_SPEED[move];
  const fin = move === 'kl';
  const attacker = $('#c' + a), enemy = $('#c' + t);
  const holder = attacker.querySelector('.in'), original = holder.firstElementChild;
  const field = $('#fx'), cam = $('#cam'), stage = $('#stage');
  const dir = a === 0 ? 1 : -1;
  const enemyImg = enemy.querySelector('.in img');
  const before = {
    translate: enemy.style.translate, rotate: enemy.style.rotate, scale: enemy.style.scale, origin: enemy.style.transformOrigin,
    imgTransform: enemyImg ? enemyImg.style.transform : '', imgOrigin: enemyImg ? enemyImg.style.transformOrigin : '',
    camScale: cam.style.scale, camTranslate: cam.style.translate
  };
  const nodes = [], paused = [], hiddenLeaves = [];
  // đứng yên: dừng hoạt ảnh CSS của sân (lá, nhịp thở của địch); không đụng tới hoạt ảnh của chữ, K.O.
  const freezeWorld = () => {
    for (const an of stage.getAnimations({ subtree: true })) {
      if (window.CSSAnimation && an instanceof CSSAnimation && an.playState === 'running') { try { an.pause(); paused.push(an); } catch (_) { /* bỏ qua */ } }
    }
  };
  const hideLeaves = () => stage.querySelectorAll('.leaf').forEach(l => { hiddenLeaves.push([l, l.style.visibility]); l.style.visibility = 'hidden'; });
  const thawWorld = () => {
    paused.splice(0).forEach(an => { try { an.play(); } catch (_) { /* bỏ qua */ } });
    hiddenLeaves.splice(0).forEach(([l, v]) => { l.style.visibility = v; });
  };
  let moved = false, hidden = false, damaged = false, taken = null, giveFrom = null, kneel = false;

  const damage = () => {
    if (damaged || !live()) return;
    damaged = true;
    setHp(t, result.hp[t], room.cfg.hp);
    const p = pos(enemy);
    pop('-' + result.dmg, p.x + 18, p.y - 12, kind === 'hit' ? 35 : 48, '#ffe36b');
  };

  try {
    /* ----- tải và giải mã trước: chờ đủ ảnh ~1,5 giây đầu, phần còn lại giải mã nối tiếp trong lúc diễn ----- */
    const T = n => FR[hkClamp(n, 1, FR.length) - 1][2];               // ms (nhịp gói) lúc khung n bắt đầu
    const fxTimes = e => (move === 'lk' && e.n === 'khi_mo') ? null : e.t;
    const need = FR.map(([, pose, st, du]) => {
      const list = [M.poses[pose - 1].src];
      M.fx.forEach(e => (fxTimes(e) || []).forEach((tt, i) => { if (tt >= st && tt < st + du) list.push(e.img[i].src); }));
      return list;
    });
    const order = [...new Set([...HK_KN.map(k => k.src), ...slashSrc, ...need.flat(), ...hkMoveImages(move)])];
    const ready = new Set();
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
    const headCount = FR.findIndex(f => f[2] > 1500);
    const head = new Set([...HK_KN.map(k => k.src), ...slashSrc, ...need.slice(0, headCount < 0 ? FR.length : headCount).flat()]);
    await Promise.race([Promise.all([original.decode().catch(() => {}), ...[...head].map(s => anhKho(s).p)]), decodeAll]);
    if (!live() || holder.firstElementChild !== original) return;
    if (failed) throw new Error('Hurri Kaine sprite could not be decoded.');
    const frameReady = i => need[i].every(s => ready.has(s));

    /* ===== Hình học ===== */
    const W = field.offsetWidth, FH = field.offsetHeight;
    const idleBox = hkBox(original);
    const s = idleBox.h / HK_IDLE.h;                       // px sân trên mỗi px tư thế
    const H = HK.body * s;                                 // chiều cao người đứng
    const home = {
      x: idleBox.x + (dir > 0 ? HK_IDLE.ax : HK_IDLE.w - HK_IDLE.ax) * s,
      y: idleBox.y + HK_IDLE.ay * s
    };
    const target = hkTarget(field, enemy);
    const E = {
      u: Math.max(.55 * H, dir * (target.x - home.x)), ground: target.ground, h: target.h, w: Math.min(target.w, target.h * .8)
    };
    E.top = E.ground - E.h;
    const dist = E.u;
    const X = u => home.x + dir * u;
    const phone = W < 520;
    const chBox = { x: enemy.offsetLeft, y: enemy.offsetTop };

    /* ----- vị trí nhân vật theo motion (nội suy giữa các mốc) ----- */
    const fnumAt = tt => {
      if (tt <= 0) return 1;
      let i = FR.length - 1;
      while (i > 0 && FR[i][2] > tt) i--;
      const [n, , st, du] = FR[i];
      return n + hkClamp((tt - st) / du);
    };
    const idxAt = tt => { let i = FR.length - 1; while (i > 0 && FR[i][2] > tt) i--; return i; };
    const motion = fn => {
      const k = D.motion;
      if (fn <= k[0][0]) return [k[0][1], k[0][2]];
      for (let i = 1; i < k.length; i++) {
        if (fn <= k[i][0]) {
          const p = (fn - k[i - 1][0]) / (k[i][0] - k[i - 1][0]);
          return [hkLerp(k[i - 1][1], k[i][1], p), hkLerp(k[i - 1][2], k[i][2], p)];
        }
      }
      return [k.at(-1)[1], k.at(-1)[2]];
    };
    let corr = null;                                       // dt2: dời gốc để gót khớp vai địch
    // Màn hình thấp (điện thoại) thì hạ độ bay cho đầu không vượt mép trên; luôn giữ người trong bề ngang sân.
    const maxAlt = Math.max(...D.motion.map(k => k[2]), .01);
    const altK = hkClamp((home.y - 1.02 * H - .03 * FH) / (maxAlt * H), .45, 1);
    const uMax = dir > 0 ? W - .3 * H - home.x : home.x - .3 * H;
    const heroAt = fn => {
      const [mx, alt] = motion(fn);
      const P = { u: Math.min(mx * dist, uMax), y: home.y - alt * altK * H };
      if (corr) {
        const w = hkSmooth(hkClamp((fn - 15) / 3.5)) * (1 - hkSmooth(hkClamp((fn - 20) / 2.5)));
        P.u += corr.u * w; P.y += corr.y * w;
      }
      return P;
    };
    // điểm trên ảnh tư thế (px khung 704 x 640) của khung thứ i -> tọa độ tiến
    const ptAt = (px, i, P) => ({ u: P.u + (px[0] - D.pivot[i][0]) * s, y: P.y + (px[1] - D.pivot[i][1]) * s });
    const handAt = n => ptAt(D.hand[n - 1], n - 1, heroAt(n + .5));
    if (move === 'dt2') {
      const heel = ptAt(D.heel[19], 18, heroAt(19));
      corr = { u: (E.u - .1 * E.w) - heel.u, y: (E.top + .19 * E.h) - heel.y };
    }

    /* ===== Lớp vẽ ===== */
    const L = {
      fxBack: hkLayer(field, 6), shadow: hkLayer(field, 7), trail: null, kBack: hkLayer(field, 7),
      actor: hkLayer(field, 8), fxFront: hkLayer(field, 9), kFront: hkLayer(field, 9), pFront: hkLayer(field, 10)
    };
    Object.values(L).forEach(n => n && nodes.push(n));
    const svgNS = 'http://www.w3.org/2000/svg';
    const mkSvg = (host, w, h) => {
      const el = document.createElementNS(svgNS, 'svg');
      el.setAttribute('width', w); el.setAttribute('height', h);
      el.style.cssText = 'position:absolute;left:0;top:0;overflow:visible;pointer-events:none';
      host.append(el);
      return el;
    };
    const trailSvg = mkSvg(L.shadow, W, FH);
    const trailFill = document.createElementNS(svgNS, 'path');
    trailFill.setAttribute('fill', 'rgba(232,246,255,.62)');
    const trailCore = document.createElementNS(svgNS, 'path');
    trailCore.setAttribute('fill', 'none');
    trailCore.setAttribute('stroke', 'rgba(255,255,255,.85)');
    trailCore.setAttribute('stroke-width', Math.max(1.6, H * .008).toFixed(2));
    trailCore.setAttribute('stroke-linecap', 'round');
    trailSvg.append(trailFill, trailCore);
    const shade = document.createElement('div');
    shade.style.cssText = 'position:absolute;left:0;top:0;width:100px;height:22px;border-radius:50%;background:radial-gradient(closest-side,#0007,#0000);transform-origin:0 0';
    L.shadow.prepend(shade);
    const actor = document.createElement('img');
    actor.alt = '';
    actor.draggable = false;
    actor.style.cssText = 'position:absolute;left:0;top:0;pointer-events:none;max-width:none;transform-origin:0 0;filter:drop-shadow(0 2px 2px rgba(16,26,40,.42))';
    L.actor.append(actor);
    const pools = { back: hkPool(L.fxBack), front: hkPool(L.fxFront) };
    const knEls = Array.from({ length: 6 }, hkMakeKnife);

    // Lớp vết cắt nằm trong khung của địch: địch dời đi thì vết cắt đi theo.
    const cutHost = document.createElement('div');
    cutHost.className = 'hk-cuts';
    cutHost.style.cssText = 'position:absolute;left:0;top:0;width:0;height:0;overflow:visible;pointer-events:none;z-index:3';
    enemy.append(cutHost);
    nodes.push(cutHost);

    /* ----- đặt một ảnh: neo (u, y) tiến, pv = điểm neo theo phần ảnh, dw = rộng hiển thị ----- */
    const draw = (el, img, u, y, pv, dw, flip, rot = 0) => {
      if (el.getAttribute('src') !== img.src) { el.src = img.src; el.style.width = img.w + 'px'; el.style.height = img.h + 'px'; }
      const k = dw / img.w, m = dir * (flip ? -1 : 1);
      el.style.transform = `translate(${X(u).toFixed(1)}px,${y.toFixed(1)}px) scale(${(m * k).toFixed(4)},${k.toFixed(4)})` +
        (rot ? ` rotate(${rot}deg)` : '') + ` translate(${(-pv[0] * img.w).toFixed(1)}px,${(-pv[1] * img.h).toFixed(1)}px)`;
    };

    /* ===== Địch: dời / rung gió / giật người ===== */
    const eo = { u: 0, y: 0, r: 0, sy: 1, sway: 0 };
    const imgH = enemyImg ? enemyImg.offsetHeight : E.h;
    enemy.style.transformOrigin = '50% 100%';
    if (enemyImg) enemyImg.style.transformOrigin = '50% 100%';
    const kicks = [];                                       // giật người sau khi vết cắt mở: [lúc (ms thật), độ mạnh]
    let swayAt = -1e9, swayAmp = 0, jitter = 0;
    const applyEnemy = now => {
      let push = 0, tilt = 0;
      for (const [at, k] of kicks) {
        const d = now - at;
        if (d < 0) continue;
        const f = Math.exp(-d / 210);
        push += k * f * (d < 70 ? d / 70 : 1);
        tilt += k * .09 * f * Math.sin(d / 60);
      }
      const x = eo.u + push * H + jitter;
      enemy.style.translate = (dir * x).toFixed(1) + 'px ' + eo.y.toFixed(1) + 'px';
      enemy.style.rotate = (dir * (eo.r + tilt)).toFixed(2) + 'deg';
      enemy.style.scale = eo.sy === 1 ? '' : '1 ' + eo.sy.toFixed(3);
      if (enemyImg) {
        // gió lay tóc và áo: phần trên ảnh nghiêng theo luồng gió, chân giữ nguyên
        const d = now - swayAt, k = d < 0 ? 0 : swayAmp * Math.exp(-d / 320) * Math.sin(d / 55 + .6);
        enemyImg.style.transform = Math.abs(k) < .05 ? before.imgTransform : `skewX(${(-dir * k).toFixed(2)}deg)`;
      }
      moved = true;
    };
    const sway = (now, amp) => { swayAt = now; swayAmp = amp; };

    /* ===== Vết cắt đến muộn ===== */
    const cuts = [];
    // Ghi đường cắt theo tọa độ trên người địch (tâm p, góc ang độ, dài theo thân địch).
    // Ghi một vết cắt theo thiết kế: h = độ cao trên thân địch (0 chân, 1 đỉnh đầu), du = lệch ngang theo bề rộng thân,
    // ang = hướng chém (độ, 0 = chém về phía trước, 90 = bổ dọc xuống, 180 = chém ngược về sau), len = dài theo chiều cao địch.
    const recordCut = ({ h, du = 0, ang, len }) => {
      const cx = E.u + du * E.w, cy = E.ground - hkClamp(h, .08, .95) * E.h;
      const half = len * E.h / 2, r = ang * Math.PI / 180;
      const fx0 = X(cx) - chBox.x - dir * eo.u, fy0 = cy - chBox.y - eo.y;
      const dx = Math.cos(r) * half * dir, dy = Math.sin(r) * half;
      cuts.push({ a: [fx0 - dx, fy0 - dy], b: [fx0 + dx, fy0 + dy], open: null, els: null, u: cx, y: cy });
    };
    // Vết chém gió lưỡi liềm (8 khung vẽ tay): khung 1-2 là vệt sáng chạy hết chiều dài trong 0,06 giây, 3 bùng sáng,
    // 4-7 nổ tung thành mảnh gió rồi tan, khung 8 là vết sẹo sáng đọng lại tới hết chiêu. Ảnh nằm ngang, game xoay theo hướng chém.
    const SLASH = HK.slash, SL_T = [0, 30, 60, 140, 250, 370, 500, 640], SL_TK = [0, 60, 150, 260, 420, 600, 800, 1000];
    const openCut = (c, at) => {
      c.open = at;
      c.set = cuts.indexOf(c) % slashSets.length;
      c.kl = fin && slashKl.length > 0;                        // kết liễu: bộ vết chém mở toang riêng, to và chậm hơn
      const G = c.kl ? HK.slash_kl : SLASH;
      const len = Math.hypot(c.b[0] - c.a[0], c.b[1] - c.a[1]);
      const el = document.createElement('img');
      el.alt = '';
      el.draggable = false;
      el.style.cssText = 'position:absolute;left:0;top:0;max-width:none;pointer-events:none;transform-origin:0 0;visibility:hidden;filter:drop-shadow(0 0 6px rgba(120,220,255,.85))';
      el.style.width = G.cell[0] + 'px';
      el.style.height = G.cell[1] + 'px';
      cutHost.append(el);
      // dài hơn thân địch một chút cho rõ; giữ gần đúng tỉ lệ ảnh để lưỡi liềm không bị méo
      const show = c.kl ? Math.max(len, 1.4 * H) * 2.1 : Math.max(len, 1.2 * H) * 2.3, kx = show / (G.line[1] - G.line[0]), ky = kx * (c.kl ? 1.5 : 1.35);
      const ang = Math.atan2(c.b[1] - c.a[1], c.b[0] - c.a[0]) * 180 / Math.PI;
      const mx = (c.a[0] + c.b[0]) / 2, my = (c.a[1] + c.b[1]) / 2, cx = (G.line[0] + G.line[1]) / 2;
      el.style.transform = `translate(${mx.toFixed(1)}px,${my.toFixed(1)}px) rotate(${ang.toFixed(2)}deg) scale(${kx.toFixed(4)},${ky.toFixed(4)}) translate(${-cx}px,${-G.line[2]}px)`;
      c.el = el;
      // lóe sáng tại chỗ (chỉ quanh vết chém, không chớp cả màn hình) ngay lúc vết chém bung
      const glow = document.createElement('div');
      const gs = show * .9;
      glow.style.cssText = `position:absolute;left:${(mx - gs / 2).toFixed(1)}px;top:${(my - gs * .3).toFixed(1)}px;width:${gs.toFixed(1)}px;height:${(gs * .6).toFixed(1)}px;border-radius:50%;pointer-events:none;opacity:0;background:radial-gradient(closest-side,rgba(255,255,255,.95),rgba(140,230,255,.55) 45%,rgba(140,230,255,0))`;
      cutHost.prepend(glow);
      glow.animate([{ opacity: 0, transform: 'scale(.3)' }, { opacity: 1, transform: 'scale(1)', offset: .25 }, { opacity: 0, transform: 'scale(1.5)' }],
        { duration: 320, delay: Math.max(0, at - performance.now() + 60), easing: 'ease-out', fill: 'both' });
    };
    const stepCuts = now => {
      for (const c of cuts) {
        if (c.open == null || !c.el) continue;
        const d = now - c.open;
        if (d < 0) { c.el.style.visibility = 'hidden'; continue; }
        const TT = c.kl ? SL_TK : SL_T;
        let f = 0;
        while (f < 7 && d >= TT[f + 1]) f++;
        if (c.f !== f) { c.f = f; c.el.src = c.kl ? slashKl[f] : slashSets[c.set][f]; c.el.style.visibility = ''; }
        c.el.style.opacity = f < 7 ? '1' : Math.max(.7, 1 - (d - TT[7]) / 2500).toFixed(3);
      }
    };
    // Mở các vết cắt đã ghi: đường sáng chạy 0,06 giây, khí phụt, rồi địch mới giật người.
    const reveal = (list, now, push, gap = 5, shake = 1) => {
      list.forEach((c, i) => { openCut(c, now + i * gap); HK_SOUND.rip(i * gap / 1000); });
      kicks.push([now + 60 + (list.length - 1) * gap, push]);
      sway(now + 60, 8);
      setTimeout(() => { if (live()) hkShake(shake); }, 60);
      // khí xé ra hai bên: bụi và lá bắn theo pháp tuyến của từng vết cắt
      for (const c of list) {
        for (let i = 0; i < (phone ? 4 : 8); i++) {
          const side = i % 2 ? 1 : -1, kd = kinds[i % 6];
          spawn(kd, {
            x: X(c.u + eo.u), y: c.y + eo.y, vx: (rnd() - .5) * 1.6 * H, vy: side * (1.2 + rnd() * 1.4) * H, g: .6 * H, drag: 3,
            size: (kd.startsWith('la') ? .08 : .045) * H, rot: rnd() * 360, vr: (rnd() - .5) * 900, life: .5 + rnd() * .3, op: .9, age: -.06
          });
        }
      }
      damage();
    };

    /* ===== Dao trong lúc ra chiêu ===== */
    // seg: { k: 'orbit' | 'fly' | 'hold' | 'hide', t0, t1, to(t) / at, dips, still }
    const plan = Array.from({ length: 6 }, () => [{ k: 'orbit', t0: -1e9, t1: 1e9 }]);
    const setPlan = (j, segs) => { plan[j] = segs; };
    // Trong lúc ra chiêu, dao chưa dùng tới xếp thành hình quạt sau lưng và bám theo người (không xoay vòng lung tung);
    // con nào được gọi mới bay ra. Hết chiêu, cả sáu trở về quỹ đạo elip.
    const orbitAt = (j, tt, now) => {
      const P = heroAt(fnumAt(tt - 40));
      const ang = 232 + (j - 2.5) * 15 + Math.sin(now * .003 + j) * 2;
      const r = ang * Math.PI / 180, base = { u: P.u - .13 * H, y: P.y - .62 * H + Math.sin(now * .004 + j * .8) * .01 * H };
      return { u: base.u + Math.cos(r) * .05 * H, y: base.y + Math.sin(r) * .05 * H, a: ang, front: -1, depth: .92 };
    };
    const knifeEval = (j, i, tt, now) => {
      const g = plan[j][i];
      if (g.k === 'orbit') return orbitAt(j, tt, now);
      if (g.k === 'hide') return { hide: true, ...(g.at ? g.at(tt) : orbitAt(j, tt, now)) };
      if (g.k === 'hold') {
        const p = typeof g.at === 'function' ? g.at(tt) : g.at;
        let y = p.y, aa = p.a;
        if (!g.still) {
          y += Math.sin(now * .011 + j * 2) * .004 * H;            // đứng khựng, rung nhẹ
          aa += Math.sin(now * .017 + j) * 1.2;
          for (const dt of g.dips || []) {                       // bị đạp: lún xuống rồi nảy lại
            const d = (tt - dt) / rate;
            if (d > 0 && d < 520) y += .05 * H * Math.exp(-d / 120) * Math.cos(d / 70) * (d < 40 ? d / 40 : 1);
          }
        }
        return { u: p.u, y, a: aa, front: 1, depth: 1 };
      }
      // fly: đường cong mượt từ chỗ cũ tới đích, mũi dao đi trước, gần tới thì xoay về góc đích
      const from = g.from ? g.from(g.t0) : (i > 0 ? knifeEval(j, i - 1, g.t0, now) : orbitAt(j, g.t0, now));
      const to = typeof g.to === 'function' ? g.to(tt) : g.to;
      const p = hkClamp((tt - g.t0) / (g.t1 - g.t0)), q = g.ease ? g.ease(p) : hkSmooth(p);
      const mu = (from.u + to.u) / 2 + (g.bend || 0) * H, my = Math.min(from.y, to.y) - (g.lift ?? .3) * H;
      const u = (1 - q) * (1 - q) * from.u + 2 * (1 - q) * q * mu + q * q * to.u;
      const y = (1 - q) * (1 - q) * from.y + 2 * (1 - q) * q * my + q * q * to.y;
      const du = 2 * (1 - q) * (mu - from.u) + 2 * q * (to.u - mu), dy = 2 * (1 - q) * (my - from.y) + 2 * q * (to.y - my);
      const tan = Math.atan2(dy, du) * 180 / Math.PI;
      const end = to.a ?? tan;
      let diff = ((end - tan) % 360 + 540) % 360 - 180;
      const aa = tan + diff * hkSmooth(hkClamp((q - .6) / .4));
      return { u, y, a: aa, front: 1, depth: 1, hide: p >= 1 && g.hideAt };
    };
    const knifeAt = (j, tt, now) => {
      const segs = plan[j];
      let i = segs.length - 1;
      while (i > 0 && segs[i].t0 > tt) i--;
      return knifeEval(j, i, tt, now);
    };
    const kLen = HK_KNIFE * H;
    // điểm khóa mũi chân ở các nhịp đạp (tọa độ sân giữ nguyên khi người rời đi)
    const steps = (D.step_events || []).map(ev => ptAt(ev.point_px, ev.frame - 1, heroAt(ev.frame)));
    hkPlay.dbg = { steps: steps.map(p => [X(p.u), p.y]), toe: n => { const i = n - 1, P = heroAt(n); const q = ptAt(D.toe[i], i, P); return [X(q.u), q.y]; } };   // chỉ dùng khi kiểm tra
    const waist = tt => { const P = heroAt(fnumAt(tt)); return { u: P.u + .02 * H, y: P.y - .47 * H, a: 90 }; };

    if (move === 'dt1') {
      // một dao bay đường cong vào tay trước khung 1, cầm suốt chiêu
      setPlan(0, [{ k: 'orbit', t0: -1e9, t1: -170 }, { k: 'fly', t0: -170, t1: 0, to: () => ({ ...handAt(1), a: 100 }), lift: .15, hideAt: 1 },
        { k: 'hide', t0: 0, t1: 1e9, at: tt => handAt(FR[idxAt(tt)][0]) }]);
    } else if (move === 'dt2') {
      // hất ba ngón: ba dao bay ra làm bậc, đứng khựng chờ mũi chân
      [[2, 5, 0], [3, 7, 1], [4, 10, 2]].forEach(([f0, f1, k], j) => {
        const st = steps[k], an = k === 2 ? 20 : 0, at = { u: st.u - .5 * kLen * Math.cos(an * Math.PI / 180), y: st.y + .02 * H - .5 * kLen * Math.sin(an * Math.PI / 180), a: an };
        const used = T(D.air_steps[k]);
        setPlan(j, [{ k: 'orbit', t0: -1e9, t1: T(f0) }, { k: 'fly', t0: T(f0), t1: T(f1) - 30, to: at, lift: .2 },
          { k: 'hold', t0: T(f1) - 30, t1: used + 330, at, dips: [used] },
          { k: 'fly', t0: used + 330, t1: T(22) + j * 60, to: tt => orbitAt(j, tt, performance.now()), lift: .35, ease: hkSmooth },
          { k: 'orbit', t0: T(22) + j * 60, t1: 1e9 }]);
      });
    } else if (move === 'lk') {
      // hai dao vào tay trước khi chạy, ba dao làm bậc, rồi tất cả bay về kẽ ngón tay theo đường cong
      const held = tt => handAt(FR[idxAt(tt)][0]);
      [0, 1].forEach(j => {
        const up = tt => { const P = heroAt(fnumAt(tt)); return { u: P.u + (j ? .35 : -.35) * H, y: P.y - 1.25 * H, a: j ? 250 : 290 }; };
        setPlan(j, [{ k: 'orbit', t0: -1e9, t1: T(6) + j * 60 }, { k: 'fly', t0: T(6) + j * 60, t1: T(9), to: () => ({ ...handAt(9), a: 30 }), lift: .1, hideAt: 1 },
          { k: 'hide', t0: T(9), t1: T(49), at: held },
          { k: 'fly', t0: T(49), t1: T(52), from: () => handAt(48), to: up, lift: .05, ease: hkOut },
          { k: 'hold', t0: T(52), t1: T(53) + j * 40, at: up },
          { k: 'fly', t0: T(53) + j * 40, t1: T(56), to: () => ({ ...handAt(56), a: 70 }), lift: .1, hideAt: 1 },
          { k: 'hide', t0: T(56), t1: 1e9, at: waist }]);
      });
      [[2, 0, 11, 51], [3, 1, 20, 51], [4, 2, 27, 54]].forEach(([j, k, f0, cf]) => {
        const st = steps[k], used = T(D.air_steps[k]);
        const an = k === 2 ? 270 : (k === 1 ? 180 : 0), ar = an * Math.PI / 180;
        const at = { u: st.u - .5 * kLen * Math.cos(ar) + (k === 2 ? -.03 * H : 0), y: st.y + (k === 2 ? 0 : .02 * H) - .5 * kLen * Math.sin(ar), a: an };
        setPlan(j, [{ k: 'orbit', t0: -1e9, t1: T(f0) }, { k: 'fly', t0: T(f0), t1: used - 40, to: at, lift: .18 },
          { k: 'hold', t0: used - 40, t1: T(cf - 5) + j * 50, at, dips: [used] },
          { k: 'fly', t0: T(cf - 5) + j * 50, t1: T(cf), to: () => ({ ...handAt(cf), a: 60 }), lift: .35, hideAt: 1 },
          { k: 'hide', t0: T(cf), t1: 1e9, at: waist }]);
      });
      setPlan(5, [{ k: 'orbit', t0: -1e9, t1: T(49) }, { k: 'fly', t0: T(49), t1: T(54), to: () => ({ ...handAt(54), a: 60 }), lift: .45, hideAt: 1 },
        { k: 'hide', t0: T(54), t1: 1e9, at: waist }]);
    } else {
      // hút gió: sáu dao gom vào lòng tay, rồi được đặt như quân cờ, sau cùng bay về quỹ đạo
      const ev = D.place_events;
      // Sáu dao vây kín địch thành một vòng sáu cạnh, mũi đều chĩa vào tâm thân địch ("thế cờ" đã khóa).
      // Đặt lần lượt theo đường Hurri đi vòng: phía trước -> trước trên -> sau trên -> phía sau -> sau dưới -> trước dưới.
      // Dao rời tay đúng chỗ tay vừa đặt (ring_px trong frames.json) rồi trôi nhẹ về ô của nó trong vòng.
      const C = { u: E.u, y: E.ground - .55 * E.h }, rx = Math.max(.75 * E.w, .42 * H), ry = .5 * E.h;
      const slotDeg = [180, 240, 300, 0, 60, 120];
      ev.forEach((e, j) => {
        const th = slotDeg[j] * Math.PI / 180;
        const pu = C.u + Math.cos(th) * rx, py = C.y + Math.sin(th) * ry;
        const at = { u: pu, y: py, a: slotDeg[j] + 180 };        // vòng chuôi nằm trên vòng, lưỡi chĩa vào trong
        const rel = T(e.release_frame), back = T(63) + j * 55;
        setPlan(j, [{ k: 'orbit', t0: -1e9, t1: T(2) + j * 40 }, { k: 'fly', t0: T(2) + j * 40, t1: T(9), to: () => ({ ...handAt(9), a: 90 }), lift: .08, hideAt: 1 },
          { k: 'hide', t0: T(9), t1: rel, at: tt => handAt(FR[idxAt(tt)][0]) },
          { k: 'fly', t0: rel, t1: rel + 260, from: () => ({ ...ptAt(e.ring_px, e.frame - 1, heroAt(e.frame + .5)), a: 90 }), to: at, lift: .06 },
          { k: 'hold', t0: rel + 260, t1: back, at, still: true },
          { k: 'fly', t0: back, t1: back + 480, to: tt => orbitAt(j, tt, performance.now()), lift: .3 },
          { k: 'orbit', t0: back + 480, t1: 1e9 }]);
      });
    }

    /* ===== Hiệu ứng ảnh: chọn ảnh theo thời gian, đặt theo mô tả của gói ===== */
    const cutFist = move === 'kl' ? handAt(43) : null;
    let openAt = null;                                       // lk: lúc sáu vết cắt mở (ms nhịp gói)
    const place = (e, i, tt, fn, P, idx) => {
      const hand = ptAt(D.hand[idx], idx, P);
      const n = e.n, w = e.screen ? e.w[i] * W : Math.min(e.w[i] * H * (HK_FX_KEEP.has(e.n) ? 1 : HK_FX_GROW), 1.7 * W);
      const pv = e.pivot || [.5, .5];
      const enemyBody = { u: E.u + eo.u, y: E.ground - .55 * E.h + eo.y };
      switch (move + ':' + n) {
        case 'dt1:luot_di': return { u: P.u - .02 * H, y: home.y - .02 * H, pv: [.96, .72], w };
        case 'dt1:vong_got': return { u: P.u + .04 * H, y: home.y - .05 * H, pv, w };
        case 'dt1:luot_ve': return { u: P.u + .02 * H, y: home.y - .02 * H, pv: [.04, .72], w };
        case 'dt1:xa_khi': { const c = cuts[0] || { u: E.u, y: E.ground - .55 * E.h }; return { u: c.u + eo.u, y: c.y + eo.y, pv, w }; }
        case 'dt2:buoc_khi': { const st = steps[Math.floor(i / 3)]; return { u: st.u, y: st.y + .01 * H, pv, w }; }
        case 'dt2:ep_got': return { u: E.u - .1 * E.w + eo.u, y: E.top + .2 * E.h + eo.y, pv: [.5, .92], w };
        case 'dt2:bui_dap': return i < 3 ? { u: E.u, y: E.ground, pv: [.5, .62], w } : { u: heroAt(22).u, y: home.y, pv: [.5, .62], w };
        case 'lk:dap_khi': { const st = steps[Math.floor(i / 3)]; return { u: st.u, y: st.y, pv, w }; }
        case 'lk:bui_dap': return { u: heroAt(41).u, y: home.y, pv: [.5, .62], w };
        case 'lk:la_dat': return { u: P.u - .32 * H, y: home.y - .04 * H, pv: [.5, .7], w };
        case 'lk:sat_goi': return { u: hand.u + .12 * H, y: hkLerp(hand.y, E.ground - .28 * E.h, .5), pv: [.97, .55], w };
        case 'lk:qua_vai': return { u: hand.u, y: hand.y, pv: [.06, .9], w };
        case 'lk:truot_ngua': return { u: hand.u, y: hand.y, pv: [.96, .22], w };
        case 'lk:xoay_truc': return { u: E.u, y: E.ground - .5 * E.h, pv, w };
        case 'lk:dap_vach': return { u: (hand.u + E.u) / 2, y: (hand.y + E.top + .2 * E.h) / 2, pv, w };
        case 'lk:roi_doc': { const h = e.height_in_body_heights[i] * H * HK_FX_GROW, im = M.fx.find(x => x.n === n).img[i]; return { u: P.u, y: home.y, pv: [.5, 1], w: h * im.w / im.h }; }
        case 'lk:khi_mo': return { u: enemyBody.u, y: enemyBody.y, pv, w };
        case 'kl:hut_gio': return { u: hand.u, y: hand.y, pv, w };
        case 'kl:bui_dung': { const h12 = handAt(12); return { u: h12.u, y: h12.y, pv, w }; }
        case 'kl:la_dung': {
          const chest = { u: E.u - .2 * E.w, y: E.top + .34 * E.h };
          if (fn < 17) { const h15 = handAt(15); return { u: h15.u + .05 * H, y: h15.y - .07 * H, pv, w }; }
          if (fn < 31) return { u: hand.u, y: hand.y - .02 * H, pv, w };
          const q = hkSmooth(hkClamp((fn - 31) / 2)), h31 = handAt(31);
          return { u: hkLerp(h31.u, chest.u, q), y: hkLerp(h31.y, chest.y, q), pv, w };
        }
        case 'kl:la_tach': return { u: E.u - .2 * E.w + eo.u, y: E.top + .34 * E.h + eo.y, pv, w };
        case 'kl:tho': { const flip = E.u < P.u; return { u: P.u + (flip ? -1 : 1) * .03 * H, y: P.y - .87 * H, pv: [.02, .5], w, flip }; }
        case 'kl:nua_la': {
          const k = e.offset_above_hand, f0 = 64 + i, q = hkClamp(fn - f0);
          const off = hkLerp(k[i], k[Math.min(i + 1, 2)], i < 2 ? q : 0);
          return { u: hand.u, y: hand.y - off * H, pv, w };
        }
        case 'kl:luoi_thu_bay': return { u: hand.u, y: hand.y, pv: [0, .5], w };
        case 'kl:net_cat': return { u: dir > 0 ? -home.x : home.x - W, y: cutFist.y, pv: [0, .5], w };
        case 'kl:tra_gio': return { u: enemyBody.u, y: enemyBody.y, pv, w };
        case 'kl:doi_gio': return { u: E.u, y: E.ground, pv, w };
        default: return { u: P.u, y: P.y - .5 * H, pv, w };
      }
    };
    const drawFx = (tt, fn, P, idx) => {
      pools.back.begin(); pools.front.begin();
      for (const e of M.fx) {
        let times = e.t;
        // khí phụt xám của gói (xa_khi, khi_mo) đã thay bằng đoạn nổ gió trong bộ vết chém lưỡi liềm
        if (e.n === 'xa_khi' || e.n === 'khi_mo') continue;
        if (move === 'lk' && e.n === 'khi_mo') {
          if (openAt == null) continue;
          times = e.img.map((_, i) => openAt + i * 95);
        }
        let i = -1;
        for (let k = 0; k < times.length; k++) if (tt >= times[k]) i = k;
        if (i < 0) continue;
        const end = e.hold_until ? (e.hold_until >= FR.length ? D.dur : T(e.hold_until + 1)) :
          (move === 'lk' && e.n === 'khi_mo' ? openAt + 8 * 95 : e.end);
        if (tt >= end) continue;
        if (move === 'kl' && e.n === 'la_tach' && i === 2 && burstAt != null && tt > burstArt + 380) continue;
        const pl = place(e, i, tt, fn, P, idx);
        const pool = e.layer === 'behind' ? pools.back : pools.front;
        draw(pool.take(), e.img[i], pl.u, pl.y, pl.pv, pl.w, pl.flip);
      }
      pools.back.end(); pools.front.end();
    };

    /* ===== Hạt rời: bụi và lá cuốn theo đường lướt, lá bụi lơ lửng khi thế giới ngừng thở ===== */
    const parts = [];
    const spawn = (kind, o, host = L.pFront) => {
      const p = HK_PART[kind];
      const el = document.createElement('img');
      el.alt = '';
      el.draggable = false;
      el.src = o.gray ? p.gray : p.src;
      el.style.cssText = 'position:absolute;left:0;top:0;pointer-events:none;max-width:none;transform-origin:50% 50%;filter:none;will-change:transform' + (o.blur ? ';filter:blur(' + o.blur + 'px)' : '');
      el.style.width = p.w + 'px';
      el.style.height = p.h + 'px';
      host.append(el);
      const q = { el, p, age: 0, life: 1, vx: 0, vy: 0, g: 0, drag: 1.6, rot: 0, vr: 0, op: 1, ...o };
      parts.push(q);
      return q;
    };
    let camDrift = { x: 0, k: 1 };
    const stepParts = (dt, now) => {
      for (let i = parts.length - 1; i >= 0; i--) {
        const q = parts[i];
        if (!q.frozen) {
          q.age += dt;
          q.vx *= Math.exp(-q.drag * dt); q.vy = q.vy * Math.exp(-q.drag * dt) + q.g * dt;
          q.x += q.vx * dt; q.y += q.vy * dt; q.rot += q.vr * dt;
        }
        if (q.near) {                                      // nhân vật đi qua thì lá gần người khẽ xoay
          const d = Math.hypot(q.x - heroField.x, q.y - heroField.y);
          if (d < .45 * H) q.spin = Math.min(1, (q.spin || 0) + dt * 3);
          if (q.spin) { q.rot += 40 * q.spin * dt; q.spin = Math.max(0, q.spin - dt * .8); }
        }
        if (q.age > q.life) { q.el.remove(); parts.splice(i, 1); continue; }
        const fade = q.fadeIn ? hkClamp(q.age / q.fadeIn) : 1;
        const op = q.op * fade * (q.life - q.age < .25 ? (q.life - q.age) / .25 : 1);
        const k = q.size / q.p.w, px = q.layer ? camDrift.x * q.layer : 0;
        q.el.style.transform = `translate(${(q.x + px - q.p.w / 2).toFixed(1)}px,${(q.y - q.p.h / 2).toFixed(1)}px) rotate(${q.rot.toFixed(1)}deg) scale(${k.toFixed(4)})`;
        q.el.style.opacity = op.toFixed(3);
      }
    };
    const kinds = ['bui_001', 'bui_002', 'bui_003', 'la_001', 'la_002', 'la_003'];
    const rnd = (() => { let z = 7 + a * 31; return () => ((z = (z * 16807) % 2147483647) / 2147483647); })();

    /* ===== Dải gió theo đường lướt (mảnh, thuôn hai đầu) ===== */
    const trail = [];
    let heroField = { x: home.x, y: home.y - .5 * H }, lastDust = 0;
    const stepTrail = (now, P, fast) => {
      const c = { x: X(P.u), y: P.y - .42 * H, t: now };
      trail.push(c);
      while (trail.length && now - trail[0].t > 230) trail.shift();
      let len = 0;
      for (let i = 1; i < trail.length; i++) len += Math.hypot(trail[i].x - trail[i - 1].x, trail[i].y - trail[i - 1].y);
      if (!fast || len < .3 * H || trail.length < 3) { trailFill.setAttribute('d', ''); trailCore.setAttribute('d', ''); return len; }
      const n = trail.length, wMax = .085 * H, up = [], dn = [];
      for (let i = 0; i < n; i++) {
        const p = trail[i], q = trail[Math.min(n - 1, i + 1)], o = trail[Math.max(0, i - 1)];
        const dx = q.x - o.x, dy = q.y - o.y, l = Math.hypot(dx, dy) || 1;
        const w = wMax * Math.max(0, Math.sin(Math.PI * i / (n - 1))) ** .8;
        up.push(`${(p.x - dy / l * w).toFixed(1)} ${(p.y + dx / l * w).toFixed(1)}`);
        dn.push(`${(p.x + dy / l * w).toFixed(1)} ${(p.y - dx / l * w).toFixed(1)}`);
      }
      trailFill.setAttribute('d', 'M' + up.join(' L') + ' L' + dn.reverse().join(' L') + 'Z');
      trailCore.setAttribute('d', 'M' + trail.map(p => p.x.toFixed(1) + ' ' + p.y.toFixed(1)).join(' L'));
      return len;
    };

    /* ===== Kết liễu: thế giới ngừng thở ===== */
    let world = null, burstAt = null, burstArt = null;
    // Chụp sẵn cảnh (nền + địch) một lần, mất màu một lần, rồi chỉ dời / che bằng mặt nạ.
    const snapWorld = async () => {
      const dpr = Math.min(1.5, window.devicePixelRatio || 1);
      const cw = Math.max(1, Math.round(W * dpr)), chh = Math.max(1, Math.round(FH * dpr));
      const c = document.createElement('canvas');
      c.width = cw; c.height = chh;
      const ctx = c.getContext('2d');
      ctx.fillStyle = '#5c6066';
      ctx.fillRect(0, 0, cw, chh);
      const bg = (getComputedStyle(cam).backgroundImage.match(/url\("?(.*?)"?\)/) || [])[1];
      if (bg) {
        const item = anhKho(bg);
        await item.p;
        if (item.im.naturalWidth) ctx.drawImage(item.im, 0, 0, cw, chh);
      }
      if (enemyImg && enemyImg.naturalWidth) {
        const b = hkBox(enemyImg);
        let flip = 1;
        for (let el = enemyImg; el && el !== enemy.parentNode; el = el.parentElement) {
          const tr = getComputedStyle(el).transform;
          if (tr && tr !== 'none') { try { if (new DOMMatrixReadOnly(tr).a < 0) flip = -flip; } catch (_) { /* bỏ qua */ } }
        }
        ctx.save();
        ctx.translate((b.x + b.w / 2) * dpr, 0);
        ctx.scale(flip, 1);
        ctx.drawImage(enemyImg, -b.w / 2 * dpr, b.y * dpr, b.w * dpr, b.h * dpr);
        ctx.restore();
      }
      const g = document.createElement('canvas');
      g.width = cw; g.height = chh;
      const gx = g.getContext('2d');
      gx.filter = 'grayscale(1) brightness(.9) contrast(.94)';
      if (gx.filter && gx.filter !== 'none') gx.drawImage(c, 0, 0);
      else {
        const im = ctx.getImageData(0, 0, cw, chh), d = im.data;
        for (let i = 0; i < d.length; i += 4) {
          const y = (d[i] * .3 + d[i + 1] * .59 + d[i + 2] * .11) * .9;
          d[i] = d[i + 1] = d[i + 2] = y;
        }
        gx.putImageData(im, 0, 0);
      }
      const g2 = document.createElement('canvas');
      g2.width = cw; g2.height = chh;
      g2.getContext('2d').drawImage(g, 0, 0);
      [g, g2].forEach(x => { x.style.cssText = 'position:absolute;left:0;top:0;width:100%;height:100%'; });
      const box = document.createElement('div');
      box.style.cssText = 'position:absolute;inset:0;pointer-events:none;z-index:5';
      const plate = document.createElement('div');
      plate.style.cssText = 'position:absolute;inset:0;background:#0b0e12;visibility:hidden';
      const top = document.createElement('div'), bot = document.createElement('div');
      [top, bot].forEach(x => { x.style.cssText = 'position:absolute;inset:0;will-change:transform'; });
      bot.style.visibility = 'hidden';
      top.append(g); bot.append(g2);
      const seam = document.createElement('div');
      seam.style.cssText = 'position:absolute;left:0;width:100%;height:2px;background:rgba(235,250,255,.85);box-shadow:0 0 6px rgba(150,232,255,.9);visibility:hidden';
      box.append(plate, top, bot, seam);
      box.style.visibility = 'hidden';
      cam.insertBefore(box, field);
      nodes.push(box);
      return { box, plate, top, bot, seam, gray: g, dpr };
    };
    const setMask = (el, m) => { el.style.maskImage = el.style.webkitMaskImage = m; };

    // Lưỡi kiếm vô hình: không khí phía sau méo nhẹ theo hình lưỡi, viền có bụi mảnh.
    let blade = null;
    const drawBlade = (fist, len, vis) => {
      if (!world) return;
      if (!blade) {
        blade = document.createElement('canvas');
        blade.width = Math.round(W * world.dpr); blade.height = Math.round(FH * world.dpr);
        blade.style.cssText = 'position:absolute;left:0;top:0;width:100%;height:100%;pointer-events:none;z-index:7';
        field.append(blade);
        nodes.push(blade);
        blade._dust = Array.from({ length: 26 }, () => [rnd(), rnd() < .5 ? -1 : 1, .4 + rnd()]);
      }
      const c = blade.getContext('2d'), k = world.dpr;
      if (!vis || len < 2) { if (!blade._clear) { c.clearRect(0, 0, blade.width, blade.height); blade._clear = true; } return; }
      blade._clear = false;
      c.clearRect(0, 0, blade.width, blade.height);
      const x0 = X(fist.u), y0 = fist.y, x1 = X(fist.u + len), wid = .045 * H;
      const edge = q => [hkLerp(x0, x1, q), y0 - Math.sin(Math.PI * q) * .05 * H];
      c.save();
      c.scale(k, k);
      c.beginPath();
      for (let i = 0; i <= 16; i++) { const q = i / 16, [x, y] = edge(q); c.lineTo(x, y - wid * Math.sin(Math.PI * Math.min(1, q * 1.4)) * (1 - q * .7)); }
      for (let i = 16; i >= 0; i--) { const q = i / 16, [x, y] = edge(q); c.lineTo(x, y + wid * .55 * Math.sin(Math.PI * Math.min(1, q * 1.4)) * (1 - q * .7)); }
      c.closePath();
      c.save();
      c.clip();
      const cx = (x0 + x1) / 2, cy = y0;
      c.translate(cx, cy); c.scale(1.035, 1.06); c.translate(-cx + dir * .01 * H, -cy - .006 * H);
      c.drawImage(world.gray, 0, 0, W, FH);
      c.restore();
      c.strokeStyle = 'rgba(235,242,246,.32)';
      c.lineWidth = .8;
      c.stroke();
      c.fillStyle = 'rgba(230,236,240,.75)';
      for (const [q, side, r] of blade._dust) {
        const [x, y] = edge(q);
        c.beginPath();
        c.arc(x + (rnd() - .5) * .5, y + side * wid * (.6 + .4 * Math.sin(Math.PI * q)) * (1 - q * .7), r * Math.max(.6, H * .003), 0, 7);
        c.fill();
      }
      c.restore();
    };

    // Ảnh cận cảnh: khung trượt vào từ mép, giữ màu (chỉ nhân vật giữ màu), không chớp sáng.
    const cutins = M.cut.map(c => {
      const box = document.createElement('div');
      box.style.cssText = 'position:absolute;top:16%;height:62%;overflow:hidden;z-index:6;pointer-events:none;border:2px solid #d6f3ff;box-shadow:0 0 0 1px #0009,0 6px 18px #0008;background:#0b0e12;visibility:hidden';
      const im = document.createElement('img');
      im.src = c.src;
      im.alt = '';
      im.style.cssText = 'width:100%;height:100%;object-fit:cover;object-position:50% 30%;display:block';
      box.append(im);
      stage.append(box);
      nodes.push(box);
      return { ...c, box };
    });
    const stepCutins = (tt, now) => {
      for (const c of cutins) {
        const t0 = T(c.a), t1 = c.b >= FR.length ? D.dur : T(c.b + 1);
        const on = tt >= t0 && tt < t1;
        if (!on) { c.box.style.visibility = 'hidden'; c.side = null; continue; }
        if (c.side == null) {
          const hx = heroField.x / W;
          c.side = hx < .5 ? 'right' : 'left';
          const bw = Math.round(stage.clientWidth * (phone ? .3 : .22));
          c.box.style.width = bw + 'px';
          c.box.style.left = c.side === 'left' ? '3%' : '';
          c.box.style.right = c.side === 'right' ? '3%' : '';
        }
        const p = Math.min(hkClamp((tt - t0) / 140), hkClamp((t1 - tt) / 140));
        const off = (1 - hkOut(p)) * 120 * (c.side === 'left' ? -1 : 1);
        c.box.style.visibility = '';
        c.box.style.transform = `translateX(${off.toFixed(1)}%)`;
      }
    };
    let sub = null;
    const whisper = () => {
      sub = document.createElement('div');
      sub.textContent = '“Thở đi.”';
      sub.style.cssText = 'position:absolute;z-index:8;pointer-events:none;font:italic 600 clamp(14px,2.4vw,22px) Georgia,serif;color:#eef8ff;letter-spacing:.5px;text-shadow:0 1px 4px #000c;opacity:0;transition:opacity .25s';
      stage.append(sub);
      nodes.push(sub);
      const P = heroAt(56), b = cam.getBoundingClientRect(), st = stage.getBoundingClientRect(), k = b.width / (cam.offsetWidth || b.width);
      sub.style.left = ((X(P.u) * k + b.left - st.left) - 30).toFixed(0) + 'px';
      sub.style.top = (((P.y - 1.12 * H) * k + b.top - st.top)).toFixed(0) + 'px';
      requestAnimationFrame(() => { if (sub) sub.style.opacity = '1'; });
      setTimeout(() => { if (sub) sub.style.opacity = '0'; }, 1250);
      try { VO.play('hurri#' + a, 'hurri_fin', { max: 0 }); } catch (_) { hkWhisper('Thở đi'); }   // giọng thật (sprites/audio/vo/hurri_fin.mp3)
    };

    /* ===== Âm thanh và sự kiện theo khung ===== */
    const CUE = {
      dt1: { 1: ['breath', 'cloth'], 6: ['wind'], 8: ['__contact'], 10: ['boot'], 12: ['sand'], 14: ['boot'] },
      dt2: { 2: ['metal', '~knifefly'], 6: ['press0'], 9: ['press1'], 12: ['press2'], 15: ['wind'], 19: ['__heel'], 21: ['cloth'], 23: ['boot'] },
      lk: {
        1: ['breath'], 9: ['sand'], 12: ['__contact'], 14: ['pop'], 15: ['whoosh'], 18: ['__contact'], 20: ['cloth'], 23: ['__contact'], 24: ['pop'],
        25: ['wind'], 28: ['__contact'], 30: ['pop'], 33: ['__contact'], 38: ['whoosh'], 39: ['__contact'], 41: ['boot'], 44: ['step'],
        51: ['tick'], 53: ['clack'], 54: ['tick'], 55: ['clack'], 56: ['tick'], 57: ['clack', '__open'], 58: ['wind', '~sheathe']
      },
      kl: {
        1: ['breath'], 3: ['breath'], 12: ['~silence'], 13: ['step'], 15: ['step'], 17: ['step'], 19: ['step'], 20: ['step'], 22: ['tick', '~ring'], 24: ['tick'], 25: ['tick'],
        26: ['tick'], 27: ['tick'], 29: ['tick', 'leaf'], 33: ['leaf'], 45: ['snap', '__mark'], 47: ['step'], 49: ['step'], 51: ['step'], 56: ['__whisper'],
        59: ['__rush'], 62: ['__burst'], 64: ['step'], 66: ['leaf']
      }
    }[move];

    /* ----- dòng thời gian: tt là ms theo nhịp gói (đã nhân tốc độ), có khựng ----- */
    const PRE = move === 'dt1' ? 180 : 0;
    const artEnd = D.dur;
    const stops = [];                                        // { at (tt), left (ms thật), hold, quiet }
    let tt = -PRE, last = performance.now(), cueDone = 0, contact = 0, clickDone = false, openedDt1 = false, heartAt = 0;
    let kneelAt = null, tailEnd = null;
    const isFast = fn => {
      const a1 = motion(fn), a2 = motion(fn + .5);
      return Math.abs(a2[0] - a1[0]) * dist + Math.abs(a2[1] - a1[1]) * H > .18 * H;
    };
    const stopAt = (at, hold, quiet) => stops.push({ at, left: hold, hold, quiet });
    if (move === 'dt1') stopAt(T(17), HK_STOP.dt1);
    if (move === 'dt2') stopAt(T(19), HK_STOP.dt2);
    if (move === 'kl') stopAt(T(62), 80, true);             // gió ập vào, dừng 0,08 giây rồi dội ra

    const handle = (n, now) => {
      for (const cue of CUE[n] || []) {
        if (cue === '__contact') {
          // lướt qua: chỉ ghi đường cắt và để gió lay tóc áo, chưa có phản ứng trúng đòn
          recordCut(HK_CUTS[move][n]);
          contact++;
          sway(now, move === 'lk' ? 3.5 : 4.5);
          HK_SOUND.whoosh();
          hkSnd(contact % 2 ? 'slice1' : 'slice2', { gain: .9 });
        } else if (cue === '__heel') {
          damage();
          HK_SOUND.slam();
          kicks.push([now, .03]);
          heelAt = now;
          hkShake(1.2);
        } else if (cue === '__open') {
          openAt = tt + 90 * rate;                         // tiếng "cạch" của con dao cuối, rồi cả sáu đường mở
        } else if (cue === '__mark') {
          recordCut({ h: (E.ground - cutFist.y) / E.h, ang: 0, len: 1 });   // một nhát chém duy nhất, ngang tầm nắm tay
          sway(now, 0);
        } else if (cue === '__whisper') { whisper(); hkSnd('whisper'); }
        else if (cue === '__rush') {
          if (!hkSnd('rush')) HK_SOUND.wind();
        } else if (cue === '__burst') {
          burstArt = T(62);
        } else if (cue.startsWith('press')) HK_SOUND.press(+cue.slice(5));
        else if (cue.startsWith('~')) hkSnd(cue.slice(1));       // tiếng chỉ có ở dạng tệp
        else if (HK_SOUND[cue]) HK_SOUND[cue]();
      }
    };
    let heelAt = null;

    // Vẽ một khoảnh khắc
    const render = (now, dt) => {
      const T0 = Math.max(0, tt);
      const idx = idxAt(Math.min(T0, artEnd - 1)), fn = tt < 0 ? 1 : fnumAt(Math.min(T0, artEnd - 1));
      const P = heroAt(fn);
      heroField = { x: X(P.u), y: P.y - .5 * H };

      // nhân vật
      if (tt < 0) {
        const k = s;
        if (actor.getAttribute('src') !== HK_IDLE.src) { actor.src = HK_IDLE.src; actor.style.width = HK_IDLE.w + 'px'; actor.style.height = HK_IDLE.h + 'px'; }
        actor.style.transform = `translate(${X(P.u).toFixed(1)}px,${P.y.toFixed(1)}px) scale(${(dir * k).toFixed(4)},${k.toFixed(4)}) translate(${-HK_IDLE.ax}px,${-HK_IDLE.ay}px)`;
      } else {
        const pose = M.poses[FR[idx][1] - 1], pv = D.pivot[idx];
        if (actor.getAttribute('src') !== pose.src) { actor.src = pose.src; actor.style.width = pose.w + 'px'; actor.style.height = pose.h + 'px'; }
        actor.style.transform = `translate(${X(P.u).toFixed(1)}px,${P.y.toFixed(1)}px) scale(${(dir * s).toFixed(4)},${s.toFixed(4)}) translate(${(-(pv[0] - pose.ox)).toFixed(1)}px,${(-(pv[1] - pose.oy)).toFixed(1)}px)`;
      }
      // bóng dưới chân
      const alt = Math.max(0, (home.y - P.y) / H), sw = .5 * H * (1 - Math.min(.6, alt * .5));
      shade.style.transform = `translate(${(X(P.u) - sw / 2).toFixed(1)}px,${(home.y - sw * .11).toFixed(1)}px) scale(${(sw / 100).toFixed(4)},${(sw * .22 / 22).toFixed(4)})`;
      shade.style.opacity = (1 - Math.min(.8, alt * .7)).toFixed(3);

      // dải gió + bụi lá cuốn theo khi lướt nhanh sát đất
      const fast = tt >= 0 && tt < artEnd && isFast(fn) && !(move === 'kl');
      stepTrail(now, P, fast);
      if (fast && alt < .2 && now - lastDust > (phone ? 70 : 38)) {
        lastDust = now;
        const kd = rnd() < .75 ? kinds[(rnd() * 3) | 0] : kinds[3 + ((rnd() * 3) | 0)];
        const back = trail.length > 1 ? Math.sign(trail.at(-1).x - trail[0].x) : dir;
        spawn(kd, {
          x: X(P.u) - back * .1 * H, y: home.y - .03 * H - rnd() * .05 * H, vx: back * (.6 + rnd() * .9) * H, vy: -(.1 + rnd() * .35) * H,
          g: .9 * H, drag: 2.6, size: (kd.startsWith('la') ? .07 : .035 + rnd() * .03) * H, rot: rnd() * 360, vr: (rnd() - .5) * 600,
          life: .55 + rnd() * .35, op: kd.startsWith('la') ? .95 : .7
        }, rnd() < .5 ? L.fxBack : L.pFront);
      }

      // hiệu ứng ảnh của gói
      if (tt >= 0) drawFx(tt, fn, P, idx);

      // dao
      knEls.forEach((el, j) => {
        const k = knifeAt(j, tt, now);
        if (k.hide) { el.remove(); return; }
        const host = k.front > 0 ? L.kFront : L.kBack;
        if (el.parentNode !== host) host.append(el);
        hkKnifeAt(el, X(k.u), k.y, dir > 0 ? k.a : 180 - k.a, kLen, k.depth || 1);
        el._last = { x: X(k.u), y: k.y, a: dir > 0 ? k.a : 180 - k.a };
      });

      // vết cắt, địch
      stepCuts(now);
      applyEnemy(now);
      stepParts(dt / 1000, now);
      if (cutins.length) stepCutins(tt, now);
    };

    /* ===== Bắt đầu ===== */
    shout(a, HK_NAMES[move], 1);
    taken = hkOrbit.take(a);
    if (taken) {
      // dao bắt đầu đúng chỗ của vòng chờ (đổi sang tọa độ tiến)
      const t0 = -PRE;
      plan.forEach((segs, j) => {
        if (segs[0].k !== 'orbit' || segs[0].t1 < t0 + 220) return;
        const tk = taken[j];
        segs.unshift({ k: 'fly', t0: t0 - 1, t1: t0 + 160, from: () => ({ u: dir * (tk.x - home.x), y: tk.y, a: dir > 0 ? tk.a : 180 - tk.a }), to: tt2 => orbitAt(j, tt2, performance.now()), lift: 0 });
        segs[1].t0 = t0 + 160;
      });
    }
    attacker.classList.add('hk-away');
    render(last, 0);
    hid(attacker, 1);
    hidden = true;

    if (fin) {
      freezeWorld();                                        // hút gió: mọi thứ dần bất động, chụp cảnh đúng dáng đứng yên
      world = await snapWorld();
      if (!live()) return;
    }

    await new Promise((resolve, reject) => {
      const loop = now => {
        try {
          if (!live() || !actor.isConnected) return resolve();
          const step = Math.min(50, Math.max(0, now - last));
          last = now;
          hkPlay.tt = tt;
          const stop = stops[0];
          if (window.hkPauseAt != null && tt >= window.hkPauseAt) {   // chỉ dùng khi chụp ảnh kiểm tra
            render(now, 0);
            requestAnimationFrame(loop);
            return;
          }
          if (stop && tt >= stop.at) {
            // khựng: thời gian của chiêu đứng yên, địch rung tắt dần (khựng im lặng thì không rung)
            stop.left -= step;
            jitter = stop.quiet ? 0 : Math.sin((stop.hold - stop.left) * .2) * .012 * H * Math.max(0, stop.left / stop.hold);
            if (stop.left <= 0) { stops.shift(); jitter = 0; }
          } else if (tt < artEnd) {
            let next = tt + step * rate;
            if (stop && next >= stop.at) next = stop.at;
            const want = idxAt(Math.min(Math.max(0, next), artEnd - 1));
            let ok = true;
            for (let i = idxAt(Math.max(0, tt)); i <= want; i++) if (!frameReady(i)) { ok = false; break; }
            if (ok) tt = next;                              // khung kế chưa giải mã xong thì chờ, không nhảy cóc
          } else tt += step * rate;

          // sự kiện theo khung
          const curN = tt < 0 ? 0 : FR[idxAt(Math.min(tt, artEnd - 1))][0];
          while (cueDone < curN && tt < artEnd) { cueDone++; handle(cueDone, now); }

          // đánh thường: tiếng chốt chuôi, 0,25 giây sau vết cắt mới mở
          if (move === 'dt1') {
            if (!clickDone && tt >= T(17) - HK_LEAD * rate) { clickDone = true; HK_SOUND.clack(); }
            if (!openedDt1 && tt >= T(17)) { openedDt1 = true; reveal(cuts.slice(0, 1), now, .15, 5, 1.2); HK_SOUND.hiss(); }
          }
          if (move === 'lk' && openAt != null && !cuts.opened && tt >= openAt) {
            cuts.opened = true;
            reveal(cuts, now, .2, 5, 1.8);                  // sáu đường lệch nhau 5 ms (< 0,03 giây)
            stopAt(tt + 1, HK_STOP.lk);
          }
          if (move === 'dt2' && heelAt != null) {
            // gót nện: địch bị ép xuống rồi đứng lại
            const d = now - heelAt;
            eo.sy = 1 - .16 * Math.exp(-d / 200) * Math.min(1, d / 40);
            eo.y = .02 * H * Math.exp(-d / 200) * Math.min(1, d / 40);
          }
          if (fin) stepWorld(now);
          render(now, step);

          if (tt >= artEnd) {
            if (fin && result.fatal) {
              // địch đứng yên thêm một nhịp, từ từ khuỵu xuống, rồi mới hiện K.O.
              if (kneelAt == null) kneelAt = now + 420;
              const q = hkSmooth(hkClamp((now - kneelAt) / 820));
              eo.sy = 1 - .17 * q; eo.r = 7 * q; eo.u = .02 * H * q;
              if (q >= 1) { kneel = true; return resolve(); }
            } else {
              if (tailEnd == null) tailEnd = now + HK_TAIL[move];
              if (now >= tailEnd) return resolve();
            }
          }
          requestAnimationFrame(loop);
        } catch (error) {
          reject(error);
        }
      };
      requestAnimationFrame(loop);
    });

    /* ----- phần riêng của kết liễu: mất màu, đứng yên, tách cảnh, trả gió ----- */
    function stepWorld(now) {
      if (!world) return;
      const desat0 = T(10), palm = handAt(11);
      if (tt >= desat0 && !world.started) {
        world.started = now;
        hideLeaves();
        world.box.style.visibility = '';
        // lá và bụi lơ lửng ở ba lớp xa gần
        const n = phone ? 12 : 22;
        for (let i = 0; i < n; i++) {
          const layer = i % 3, kd = kinds[layer === 2 ? 3 + (i % 3) : (i % 3)];
          const near = layer === 2;
          spawn(near ? kinds[3 + ((i / 3) | 0) % 3] : kd, {
            x: rnd() * W, y: FH * (.12 + rnd() * .72), size: (layer === 0 ? .025 : layer === 1 ? .045 : .085) * H * (.8 + rnd() * .5),
            rot: rnd() * 360, life: 1e9, frozen: true, gray: true, op: layer === 0 ? .55 : layer === 1 ? .8 : .95, layer: [0, .4, 1][layer],
            blur: near && !phone ? 1 : 0, fadeIn: .5, near: true
          }, layer === 2 ? L.pFront : L.fxBack).age = 0;
        }
      }
      if (world.started) {
        // mất màu lan từ rìa màn hình về lòng bàn tay trong 0,6 giây
        const p = hkClamp((now - world.started) / 600);
        const px = X(palm.u), py = palm.y;
        const R = Math.hypot(Math.max(px, W - px), Math.max(py, FH - py)) + 40;
        if (!world.colorBack) {
          if (p < 1) setMask(world.box, `radial-gradient(circle at ${px.toFixed(0)}px ${py.toFixed(0)}px, transparent ${(R * (1 - hkSmooth(p))).toFixed(0)}px, #000 ${(R * (1 - hkSmooth(p)) + 60).toFixed(0)}px)`);
          else setMask(world.box, '');
        }
        // nhịp tim rất nhỏ trong đoạn lặng
        if (tt > T(12) && tt < T(59) && now - heartAt > 1150) { heartAt = now; HK_SOUND.heart(); }
        // máy quay trôi rất chậm để thấy chiều sâu
        const dq = hkSmooth(hkClamp((tt - T(12)) / (T(58) - T(12)))) * (1 - hkSmooth(hkClamp((tt - T(62)) / (T(67) - T(62)))));
        camDrift = { x: -dir * .018 * W * dq, k: 1 + .045 * dq };
        cam.style.scale = camDrift.k.toFixed(4);
        cam.style.translate = camDrift.x.toFixed(1) + 'px 0px';
      }
      // lưỡi kiếm vô hình
      const bladeOn = tt >= T(36) && tt < T(46);
      if (bladeOn || blade) {
        const idx = idxAt(Math.min(tt, artEnd - 1)), P = heroAt(fnumAt(tt)), fist = ptAt(D.hand[idx], idx, P);
        const e = M.fx.find(x => x.n === 'luoi_thu_bay');
        let i = -1;
        e.t.forEach((x, k) => { if (tt >= x) i = k; });
        drawBlade(fist, (i < 0 ? 0 : e.w[i]) * H * .9, bladeOn);
      }
      // nhát chém: im lặng 0,5 giây rồi hai nửa khung cảnh trượt lệch nhau
      const slideAt = T(45) + 500, cy = cutFist.y;
      if (tt >= slideAt && !world.split) {
        world.split = now;
        world.plate.style.visibility = '';
        world.bot.style.visibility = '';
        world.top.style.clipPath = `inset(0 0 ${(FH - cy).toFixed(1)}px 0)`;
        world.bot.style.clipPath = `inset(${cy.toFixed(1)}px 0 0 0)`;
        world.seam.style.top = (cy - .5).toFixed(1) + 'px';
        world.seam.style.visibility = '';
      }
      if (world.split && !world.closed) {
        const q = hkOut(hkClamp((now - world.split) / 260)), off = .02 * W * q;
        world.top.style.transform = `translateX(${(dir * off * .6).toFixed(2)}px)`;
        world.bot.style.transform = `translateX(${(-dir * off * .4).toFixed(2)}px)`;
      }
      // trả gió: dội ra, màu trở lại lan từ đường chém, hai nửa khép lại, âm thanh bung ra
      if (burstArt != null && tt > burstArt && !stops.some(x => x.at === T(62)) && !world.colorBack) {
        world.colorBack = now;
        burstAt = now;
        HK_SOUND.gust();
        hkSnd('return', { delay: .7 });
        thawWorld();
        const c = cuts[0];
        if (c) reveal([c], now, .22, 5, 2); else damage();
        for (const q of parts) {
          if (!q.frozen) continue;
          q.frozen = false;
          q.el.src = q.p.src;
          const dx = q.x - X(E.u), dy = q.y - (E.ground - .5 * E.h), d = Math.hypot(dx, dy) || 1;
          q.vx = dx / d * (1.4 + rnd()) * H; q.vy = dy / d * (1 + rnd()) * H - .3 * H; q.vr = (rnd() - .5) * 720; q.drag = 1.8;
          q.life = q.age + .9 + rnd() * .5;
        }
      }
      if (world.colorBack) {
        const q = hkClamp((now - world.colorBack) / 110);
        world.top.style.transform = `translateX(${(dir * .02 * W * .6 * (1 - q)).toFixed(2)}px)`;
        world.bot.style.transform = `translateX(${(-dir * .02 * W * .4 * (1 - q)).toFixed(2)}px)`;
        if (q >= 1) { world.closed = true; world.seam.style.visibility = 'hidden'; }
        const r = hkClamp((now - world.colorBack) / 480), d = hkSmooth(r) * (Math.max(cy, FH - cy) + 80);
        const a0 = Math.max(0, cy - d), a1 = Math.min(FH, cy + d);
        setMask(world.box, `linear-gradient(to bottom, #000 0px, #000 ${(a0 - 40).toFixed(0)}px, transparent ${a0.toFixed(0)}px, transparent ${a1.toFixed(0)}px, #000 ${(a1 + 40).toFixed(0)}px, #000 100%)`);
        if (r >= 1) world.box.style.visibility = 'hidden';
      }
    }

    // trả dao về vòng chờ từ đúng chỗ đang bay
    giveFrom = knEls.map((el, j) => {
      const l = el._last;
      if (el.isConnected && l) return l;
      const w = waist(artEnd - 1);
      return { x: X(w.u), y: w.y, a: 90, hidden: true };
    });
  } catch (error) {
    if (!live()) return;
    console.error('Hurri Kaine animation:', error);
    damage();
  } finally {
    // trả lại màu, máy quay, vị trí và xóa sạch hiệu ứng, kể cả khi thoát giữa chừng
    thawWorld();
    attacker.classList.remove('hk-away');
    if (hidden && live() && holder.firstElementChild === original) hid(attacker, 0);
    hkOrbit.give(a, live() ? giveFrom : null);
    cam.style.scale = before.camScale;
    cam.style.translate = before.camTranslate;
    if (enemyImg) { enemyImg.style.transform = before.imgTransform; enemyImg.style.transformOrigin = before.imgOrigin; }
    if (moved) {
      const from = { translate: enemy.style.translate || '0px 0px', rotate: enemy.style.rotate || '0deg', scale: enemy.style.scale || '1 1' };
      const to = { translate: before.translate || '0px 0px', rotate: before.rotate || '0deg', scale: before.scale || '1 1' };
      Object.assign(enemy.style, { translate: before.translate, rotate: before.rotate, scale: before.scale });
      // thua: giữ thế khuỵu rồi mới trả dáng trong lúc ngã hẳn
      const fall = result.fatal && damaged;
      if (live()) enemy.animate([from, to], { duration: fall ? 900 : 300, delay: fall ? 2000 : 0, fill: 'backwards', easing: 'ease-out' }).finished.catch(() => {})
        .then(() => { if (live() && !fall) enemy.style.transformOrigin = before.origin; });
      else enemy.style.transformOrigin = before.origin;
    }
    nodes.forEach(n => n && n.remove());
    if (damaged && result.fatal && live()) showKO();
  }
}
