/* Bộ chạy chiêu dùng chung cho nhân vật dựng từ gói ảnh có frames.json (tools/build_pack.py): Volhaad, Mặc Dạ.
 *
 * Mỗi nhịp (1/12 giây) vẽ lại đúng bản ghép của gói: lớp sau đối thủ lên tấm vẽ phía sau hai nhân vật,
 * lớp trước lên tấm vẽ phía trên; đối thủ thật thế chỗ khung hình nộm (đặt chân, xoay, nhấc theo dáng).
 * Không vẽ nét nào bằng code: chỉ chọn khung, đặt vị trí, phóng to thu nhỏ, xoay, lật, đổi độ trong suốt,
 * nhuộm màu ảnh có sẵn (linh hồn), rung màn hình, đứng hình.
 *
 * Sân mẫu -> sân game (tọa độ chuẩn hóa: người ra chiêu luôn bên trái, bên phải thì lật cả tấm vẽ):
 *   loại 1, 2 (nhân vật, vật bám nhân vật): theo chân nhân vật, cỡ theo chiều cao thật của nhân vật;
 *   loại 0 (vật bay giữa hai người: quạ, xích, bóng trườn): kéo giãn theo khoảng cách thật giữa hai người;
 *   loại 3 (ôm đối thủ), 5 (ôm linh hồn): neo vào thân / hồn, cỡ theo chiều cao thật của đối thủ;
 *   loại 4 (cảnh toàn màn hình, cận cảnh): phủ kín sân đấu.
 */
const PK_STORE = new Map();
const pkBlob = src => {
  let p = PK_STORE.get(src);
  if (!p) {
    p = fetch(src).then(r => { if (!r.ok) throw new Error(r.status); return r.blob(); });
    p.catch(() => PK_STORE.delete(src));
    PK_STORE.set(src, p);
  }
  return p;
};
const pkDecode = async src => {
  const blob = await pkBlob(src);
  if (typeof createImageBitmap === 'function') { try { return await createImageBitmap(blob); } catch (_) { /* thử cách dưới */ } }
  const url = URL.createObjectURL(blob), im = new Image();
  im.src = url;
  try { await im.decode(); } catch (_) { /* ảnh lỗi thì thôi */ } finally { setTimeout(() => URL.revokeObjectURL(url), 2000); }
  return im;
};
const pkClamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const pkLerp = (a, b, p) => a + (b - a) * p;
const pkEase = p => p * p * (3 - 2 * p);

/* Đăng ký nhân vật vào game. P: cấu hình của nhân vật (xem volhaad.js, macda.js). */
function pkRegister(P) {
  const D = P.data;
  P.idle = (([w, h, ax, ay, stand, v]) => ({ w, h, ax, ay, stand, src: P.root + 'loop/idle.webp?v=' + v }))(D.idle);
  P.portrait = P.root + 'loop/portrait.webp?v=' + D.portrait;
  P.src = i => { const f = D.files[i]; return P.root + f[0] + '?v=' + f[6]; };
  P.use = {};
  for (const m in D.moves) {
    const u = new Map();
    D.moves[m].ticks.forEach((t, i) => [...t.b, ...t.F].forEach(e => { const r = u.get(e[0]); if (r) r[1] = i; else u.set(e[0], [i, i]); }));
    P.use[m] = u;
  }
  const index = CHS.length;
  SPR[P.key] = P.idle.src;
  NHO[P.key] = P.portrait;
  HOMEAX[P.key] = P.idle.ax / P.idle.w;
  CARDBB[P.key] = [0, 1];
  const form = {
    img: P.key, [P.flag]: 1, w: Math.round(P.tall * P.idle.w / P.idle.stand), t: P.name, u: 'orb',
    c1: P.c1, c2: P.c2, sk: [P.names.dt1, P.names.dt2], ult: P.names.lk
  };
  CHS.push({ n: P.name, F: [form, { ...form }] });
  NHOM_NV[index] = P.key;
  NHOM[P.key] = [P.idle.src, P.portrait];
  CARDS[index] = { src: P.portrait, c1: P.c1, c2: P.c2, zap: P.color, title: P.names.kl, r: .75 };
  ganAnhThe(CARDS[index]);
  // tải ngầm ảnh chiêu khi nhân vật có mặt trong phòng (đòn thường trước, kết liễu sau), mỗi lần 4 ảnh
  let warmed = false;
  P.warm = () => {
    if (warmed) return;
    warmed = true;
    if (P.warmSound) P.warmSound();
    const list = ['dt1', 'dt2', 'lk', 'kl'].flatMap(m => [...P.use[m].keys()]).filter((v, i, a) => a.indexOf(v) === i).map(P.src);
    const next = () => { const s = list.shift(); if (s) pkBlob(s).catch(() => {}).then(next); };
    for (let i = 0; i < 4; i++) next();
  };
  const isMe = ch => (CHS[ch] || {}).n === P.name;
  let timer = 0;
  S.on('room', r => { clearTimeout(timer); if (r.players.some(p => p && isMe(p.ch))) timer = setTimeout(P.warm, r.state === 'lobby' ? 3000 : 0); });
  const enter = trEnter;
  trEnter = ch => { if (isMe(ch)) P.warm(); return enter(ch); };
  SAU_NAP[P.key] = () => { P.warm(); return Promise.resolve(); };
  if (!document.getElementById('pk-css')) {
    const css = document.createElement('style');
    css.id = 'pk-css';
    css.textContent = '.ch.pk-noshade::after{display:none}';
    document.head.append(css);
  }
  P.alt = [0, 0];
  return P;
}

/* Hình dáng thật của đối thủ (đọc từ độ trong suốt của ảnh): đỉnh, gót, trục thân, bề ngang thân. */
function pkBody(img, flipped) {
  const N = 96, out = { top: 0, bottom: 1, cx: .5, half: .16 };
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
    const H = bottom - top + 1, row = f => pkClamp(Math.round(bottom - f * H), 0, N - 1);
    const xs = [];
    for (let j = row(.72); j <= row(.12); j++) for (let i = 0; i < cols; i++) if (on(i, j)) xs.push(i);
    xs.sort((a, b) => a - b);
    const mid = xs.length ? xs[xs.length >> 1] : cols / 2, cap = H * .24;
    let half = 0;
    for (const f of [.15, .35, .5, .65]) {
      const j = row(f);
      let l = 0, r = 0;
      while (l < cap && on(Math.round(mid - l - 1), j)) l++;
      while (r < cap && on(Math.round(mid + r + 1), j)) r++;
      half = Math.max(half, (l + r) / 2);
    }
    return { top: top / N, bottom: (bottom + 1) / N, cx: (mid + .5) / cols, half: pkClamp(half / H, .06, .24) };
  } catch (_) { return out; }
}

const PK_SOUL_FILTER = 'grayscale(1) sepia(1) hue-rotate(115deg) saturate(3.2) brightness(1.45) drop-shadow(0 0 7px rgba(125,255,216,.85))';

async function pkPlay(P, a, t, result, kind) {
  const generation = gen, live = () => generation === gen;
  const move = kind === 'fin' ? 'kl' : kind === 'combo' ? 'lk' : (P.alt[a]++ % 2 ? 'dt2' : 'dt1');
  if (kind === 'fin') SL = 1;
  const D = P.data.moves[move], N = D.n, fin = move === 'kl', dir = a === 0 ? 1 : -1;
  const attacker = $('#c' + a), enemy = $('#c' + t), holder = attacker.querySelector('.in'), original = holder.firstElementChild;
  const enemyIn = enemy.querySelector('.in'), enemyImg = enemy.querySelector('.in img');
  const field = $('#fx'), cam = $('#cam');
  const KEEP = ['translate', 'rotate', 'scale', 'transformOrigin', 'opacity', 'clipPath', 'visibility', 'filter', 'transition'];
  const before = Object.fromEntries(KEEP.map(k => [k, enemy.style[k]]));
  const camBefore = { transform: cam.style.transform, origin: cam.style.transformOrigin };
  const bobs = [holder.style.animationPlayState, enemyIn.style.animationPlayState];
  const max = room.cfg.hp, pre = Math.min(max, parseInt(($('#t' + t) || {}).textContent || '', 10) || result.hp[t] + result.dmg);
  const nodes = [];
  let back = null, front = null, hidden = false, moved = false, damaged = false, lost = 0;
  const bitmaps = new Map();
  const pin = { x: 0, y: 0 };
  const hits = D.ev.filter(e => e.k === 'hit');
  let hitNo = 0;
  const hurt = (last, size = 30) => {               // mỗi cú trúng một phần máu; cú cuối lấy phần còn lại
    if (!live() || damaged) return;
    let n;
    if (last) { damaged = true; n = Math.max(0, result.dmg - lost); setHp(t, result.hp[t], max); }
    else { n = Math.max(1, Math.round(result.dmg * .55 / Math.max(1, hits.length - 1))); n = Math.min(n, Math.max(0, result.dmg - lost - 1)); lost += n; setHp(t, Math.max(result.hp[t], pre - lost), max); }
    if (n > 0 || last) pop('-' + n, pin.x, pin.y, size, '#ffe36b');
  };

  try {
    await Promise.all([original.decode?.().catch(() => {}), enemyImg && enemyImg.decode ? enemyImg.decode().catch(() => {}) : 0]);
    if (!live() || holder.firstElementChild !== original) return;

    /* ----- Số đo thật trên sân ----- */
    holder.style.animationPlayState = enemyIn.style.animationPlayState = 'paused';
    const W = field.offsetWidth, H = field.offsetHeight, fr = field.getBoundingClientRect(), zoom0 = fr.width / (W || 1) || 1;
    const box = el => { const r = el.getBoundingClientRect(); return { x: (r.left - fr.left) / zoom0, y: (r.top - fr.top) / zoom0, w: r.width / zoom0, h: r.height / zoom0 }; };
    const loc = x => dir > 0 ? x : W - x;
    const vb = box(original);
    const unit = vb.h * P.idle.stand / P.idle.h;                         // chiều cao đứng thật của người ra chiêu (px)
    const home = { x: dir > 0 ? vb.x + vb.w * P.idle.ax / P.idle.w : loc(vb.x + vb.w * (1 - P.idle.ax / P.idle.w)), y: vb.y + vb.h * P.idle.ay / P.idle.h };
    const eb = box(enemyImg || enemy), dummy = enemy.classList.contains('dummy');
    const shownFlipped = t === 1 && !dummy;
    const shape = pkBody(enemyImg, shownFlipped !== (dir < 0));
    const eH = eb.h * (shape.bottom - shape.top), eW = Math.max(eH * shape.half * 2, eb.w * .25);
    const eX = (dir > 0 ? eb.x : loc(eb.x + eb.w)) + eb.w * shape.cx;
    const eY = eb.y + eb.h * shape.bottom;
    const cb0 = { x: enemy.offsetLeft, y: enemy.offsetTop };
    const feetEl = { x: loc(eX) - cb0.x, y: eY - cb0.y };
    const PHONE = W < 520;

    /* ----- Sân mẫu -> sân game ----- */
    const G = unit / D.U;                                    // px thật cho mỗi px mẫu
    const kT = eH / (D.refH * G);                            // đối thủ thật to / nhỏ hơn hình nộm bao nhiêu
    const dist = Math.max(unit * .6, eX - home.x), tx = D.tx;
    const mapX = X => X <= 0 ? home.x + X * G : X >= tx ? home.x + dist + (X - tx) * G : home.x + X * dist / tx;
    const my = Y => home.y + Y * G;
    const T = 1000 / 12 * (P.pace[move] || 1);
    const scr = D.scr, SS = Math.max(W / scr[0], H / scr[1]), sox = (W - scr[0] * SS) / 2, soy = (H - scr[1] * SS) / 2;

    /* ----- Đồng hồ: nhịp + đứng hình ----- */
    const frameTick = {};
    D.ticks.forEach((k, i) => { if (frameTick[k.f] === undefined) frameTick[k.f] = i; });
    // cận cảnh (ảnh phủ màn hình tên can_canh): hiện dần / tắt dần trong 2 nhịp thay vì bật tắt đột ngột
    const cutRun = D.ticks.map(() => new Map());
    D.ticks.forEach((tk, i) => [...tk.b, ...tk.F].forEach(e => {
      if (e[10] === 4 && /can_canh/.test(P.data.files[e[0]][0])) cutRun[i].set(e[0], 1);
    }));
    const runLen = (i, id, step) => { let n = 0; for (let j = i; j >= 0 && j < N && cutRun[j].has(id); j += step) n++; return n; };
    const cutAlpha = (id, k) => {
      const i = Math.min(N - 1, Math.floor(k)), p = k - i;
      if (!cutRun[i].has(id)) return 1;
      return pkClamp((runLen(i, id, -1) - 1 + p + .35) / 2) * pkClamp((runLen(i, id, 1) - p) / 2);
    };
    // đoạn cuối: cảnh phủ màn hình của nhịp giữ lại mờ dần, lộ sàn đấu từ từ (thay cho các ảnh rút nước nhấp nháy)
    const outro = (P.outro || {})[move];
    const holds = Object.entries((P.holds || {})[move] || {}).map(([f, ms]) => ({ at: (frameTick[f] ?? f - 1) * T + 1, ms }));
    const stops = holds.sort((x, y) => x.at - y.at);
    const total = N * T + stops.reduce((s, x) => s + x.ms, 0);
    const scene = real => { let s = real; for (const x of stops) { if (s <= x.at) break; s = Math.max(x.at, s - x.ms); } return s; };
    const realOf = s => s + stops.filter(x => x.at < s).reduce((v, x) => v + x.ms, 0);
    pkPlay.marks = { total, frames: Object.fromEntries(D.ticks.map((k, i) => [k.f, realOf(i * T)]).reverse()), tick: i => realOf(i * T + 1), hits: hits.map(h => realOf(h.t * T + 1)) };

    /* ----- Tấm vẽ ----- */
    const dpr = Math.min(2, (window.devicePixelRatio || 1) * 1.15);
    const q = Math.min(dpr, Math.sqrt(3.4e6 / Math.max(1, W * H)));
    const sheet = z => {
      const c = document.createElement('canvas');
      c.width = Math.round(W * q); c.height = Math.round(H * q);
      c.className = 'pk-sheet';
      c.style.cssText = 'position:absolute;left:0;top:0;width:' + W + 'px;height:' + H + 'px;pointer-events:none' + (z ? ';z-index:' + z : '');
      return c;
    };
    back = sheet(0); front = sheet(8);
    const B = back.getContext('2d'), F = front.getContext('2d');
    [B, F].forEach(c => { c.imageSmoothingQuality = 'high'; });

    /* ----- Giải mã ảnh quanh lúc cần ----- */
    const use = new Map([...P.use[move]].map(([i, r]) => [i, [...r]])), AHEAD = 26;
    if (outro) {                                       // ảnh giữ lại cho đoạn mờ dần cuối chiêu: đừng nhả khỏi bộ nhớ sớm
      const kt = frameTick[outro[2]], end = frameTick[outro[1]] ?? N;
      D.ticks[kt].b.forEach(e => { const u = use.get(e[0]); if (u) u[1] = Math.max(u[1], end); });
    }
    const want = (from, to) => [...use].filter(([, [s, e]]) => s <= to && e >= from).map(([i]) => i);
    const load = i => {
      if (bitmaps.has(i)) return bitmaps.get(i).p;
      const rec = { im: null, p: null };
      rec.p = pkDecode(P.src(i)).then(im => { if (bitmaps.get(i) === rec) rec.im = im; else im.close?.(); }).catch(() => {});
      bitmaps.set(i, rec);
      return rec.p;
    };
    const tend = k => {
      for (const i of want(k, k + AHEAD)) load(i);
      for (const [i, r] of bitmaps) { const u = use.get(i); if (u && u[1] < k - 2) { r.im?.close?.(); bitmaps.delete(i); } }
    };
    await Promise.all(want(0, AHEAD).map(load));
    if (!live() || holder.firstElementChild !== original) return;

    /* ----- Đối thủ và linh hồn theo khung hình nộm ----- */
    const POSE = P.pose;
    const poseBox = (r, sy) => {
      const rad = r * Math.PI / 180, c = Math.cos(rad), s = Math.sin(rad), h = eH * sy;
      const pts = [[-eW / 2, 0], [eW / 2, 0], [-eW / 2, -h], [eW / 2, -h]].map(([x, y]) => [x * c - y * s, x * s + y * c]);
      const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]);
      return [(Math.min(...xs) + Math.max(...xs)) / 2, Math.max(...ys), Math.min(...ys)];
    };
    const boxAt = (k, key) => {                     // khung lúc nhịp k (có phần lẻ), nội suy giữa hai nhịp
      const i = Math.min(N - 1, Math.floor(k)), p = k - i;
      const A = D.ticks[i][key];
      if (!A) return null;
      const Bn = i + 1 < N ? D.ticks[i + 1][key] : null;
      const wa = key === 'd' ? D.ticks[i].k : null, wb = key === 'd' && Bn ? D.ticks[i + 1].k : null;
      if (!Bn) return { A, B: A, p: 0, wa, wb: wa };
      return { A, B: Bn, p: P.smooth === false ? 0 : p, wa, wb };
    };
    const firstD = D.ticks.find(k => k.d).d;
    const place = (bx, k) => {                       // khung (nội suy) -> vị trí thật: [chân x, chân y, góc, co dọc, tâm x mẫu, đáy mẫu]
      const { A, B: Bn, p } = bx;
      const pa = POSE[A[0]] || POSE[1], pb = POSE[Bn[0]] || POSE[1];
      const r = pkLerp(pa.r, pb.r, p), sy = pkLerp(pa.sy || 1, pb.sy || 1, p);
      // đứng thẳng: lấy điểm chân của khuôn (khung bao có thể rộng vì tay dang); nằm: lấy giữa khung bao
      const mid = (Q, r0) => pkLerp(Q[1], (Q[3] + Q[5]) / 2, pkClamp(Math.abs(r0) / 60));
      // bị dìm xuống nước: lấy điểm chân của khuôn (đã chìm dưới mặt nước), hoặc dáng "chìm nửa người"
      const hStand = firstD[6] - firstD[4];
      const sinkOf = (Q, pq, w) => pq.sink ? Math.max(0, 1 - (Q[6] - Q[4]) / hStand) * eH / G : 0;
      const botOf = (Q, pq, w) => (w != null ? Q[2] : Q[6]) + sinkOf(Q, pq, w);
      const cx = pkLerp(mid(A, pa.r), mid(Bn, pb.r), p), bot = pkLerp(botOf(A, pa, bx.wa), botOf(Bn, pb, bx.wb), p);
      const rest = firstD[1];
      // phần dịch ngang so với chỗ đứng ban đầu tính theo chiều cao đối thủ, để đối thủ to nhỏ bị xô đúng tầm
      const wx = mapX(rest) + (cx - rest) * G * Math.max(.6, Math.min(1.6, kT)), wy = my(bot);
      const [ox, oy] = poseBox(r, sy);
      return { x: wx - ox, y: wy - oy, r, sy, cx, bot, ax: wx, ay: wy, A };
    };
    const E = { x: eX, y: eY, r: 0, sy: 1 };
    let ref = null, soulRef = null;
    const jolts = [];                                   // [lúc, biên độ, trễ]: hồn bị đánh trước, thân giật theo sau 40 ms
    const joltAt = (now, delay, scale) => jolts.reduce((s, [at, amp, d]) => {
      const x = now - at - (d ? delay : 0);
      return x < 0 || x > 500 ? s : s + Math.sin(x / 40) * Math.exp(-x / 110) * amp * (d ? scale : 1);
    }, 0);
    const soulOn = !!P.soul;
    let soul = null, soulVis = 0;
    const feetLX = dir > 0 ? eb.w * shape.cx : eb.w * (1 - shape.cx);   // chân trong khung ảnh đối thủ
    if (soulOn) {
      soul = document.createElement('div');
      soul.className = 'pk-soul';
      soul.style.cssText = `position:absolute;left:0;top:0;width:${eb.w}px;height:${eb.h}px;pointer-events:none;z-index:7;opacity:0;` +
        `transform-origin:${feetLX}px ${eb.h * shape.bottom}px`;
      const im = document.createElement('img');
      im.src = enemyImg.currentSrc || enemyImg.src; im.alt = ''; im.draggable = false;
      im.style.cssText = `width:100%;height:100%;display:block;max-width:none;filter:${PK_SOUL_FILTER};transform:scaleX(${shownFlipped ? -1 : 1})`;
      soul.append(im);
      nodes.push(soul);
    }
    const placeEnemy = (k, now) => {
      const bx = boxAt(k, 'd');
      if (bx) {
        const pl = place(bx, k);
        ref = pl;
        E.x = pl.x; E.y = pl.y; E.r = pl.r; E.sy = pl.sy;
        const top = H * (P.liftTop || .04), head = E.y + poseBox(E.r, E.sy)[2];
        if (head < top) { E.y += top - head; ref = { ...pl, ay: pl.ay + top - head }; }   // đối thủ to bị nhấc cao: giữ trong khung, thú ôm người đi theo
      }
      const sb = soulOn ? boxAt(k, 'h') : null;
      if (sb) {
        const pl = place(sb, k);
        soulRef = pl;
        const al = pkLerp(sb.A[7] ?? 1, sb.B[7] ?? 1, sb.p);
        soulVis = Math.min(1, soulVis + .25);
        const jx = joltAt(now, 0, 1) * dir;
        const [ox, oy] = poseBox(pl.r, pl.sy);
        const fx = loc(pl.ax - ox + jx) - feetLX, fy = pl.ay - oy - eb.h * shape.bottom;
        const SZ = P.soulScale || 1;                     // hồn to hơn thân xác cho dễ thấy (phóng quanh chân hồn)
        soulRef.sz = SZ;
        soul.style.transform = `translate(${fx.toFixed(1)}px,${fy.toFixed(1)}px) rotate(${(dir * pl.r).toFixed(1)}deg) scale(${SZ},${(SZ * pl.sy).toFixed(3)})`;
        soul.style.opacity = (pkClamp(.62 * al / .53, .25, .75) * soulVis).toFixed(3);
        if (!soul.isConnected) field.append(soul);
      } else if (soul) {
        soulRef = null;
        soulVis = Math.max(0, soulVis - .2);
        soul.style.opacity = (soulVis * .6).toFixed(3);
      }
    };
    const paintEnemy = (k, now) => {
      const i = Math.min(N - 1, Math.floor(k));
      const out = soulOn && soulRef;                    // hồn đã rời thân: thân tối đi, gục đầu nhẹ như rối đứt dây
      const droop = out && Math.abs(E.r) < 20 ? 4 : 0;
      const jx = soulOn ? joltAt(now, 40, .5) : joltAt(now, 0, 1);
      enemy.style.transformOrigin = feetEl.x.toFixed(1) + 'px ' + feetEl.y.toFixed(1) + 'px';
      enemy.style.translate = (loc(E.x + jx) - loc(eX)).toFixed(2) + 'px ' + (E.y - eY).toFixed(2) + 'px';
      enemy.style.rotate = (dir * (E.r + droop)).toFixed(2) + 'deg';
      enemy.style.scale = '1 ' + E.sy.toFixed(4);
      if (soulOn) { enemy.style.transition = 'filter .25s'; enemy.style.filter = out ? 'brightness(.65) saturate(.8)' : ''; }
      const wl = D.ticks[i].k ?? (D.ticks[i].d && (POSE[D.ticks[i].d[0]] || {}).sink ? 0 : null);   // mặt nước: chỉ hiện thân tới mặt nước
      if (wl != null) {
        const cut = Math.max(0, enemy.offsetHeight - (my(wl) - (cb0.y + E.y - eY)));
        enemy.style.clipPath = `inset(-60% -60% ${cut.toFixed(1)}px -60%)`;
      } else if (enemy.style.clipPath) enemy.style.clipPath = before.clipPath;
      enemy.classList.toggle('pk-noshade', Math.abs(E.r) > 20 || E.y < eY - 4);
      moved = true;
    };

    /* ----- Vẽ ----- */
    const base = c => { c.setTransform(dir > 0 ? q : -q, 0, 0, q, dir > 0 ? 0 : W * q, 0); };
    const clear = () => [B, F].forEach(c => { c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, back.width, back.height); base(c); });
    const grow = P.grow || {};
    const skip = PHONE && P.phoneSkip ? P.phoneSkip : null;
    const actorOff = k => {                             // nhân vật đi trên sân thật (kéo giãn) thay vì sân mẫu
      const i = Math.min(N - 1, Math.floor(k));
      const a0 = D.ticks[i].a, a1 = D.ticks[Math.min(N - 1, i + 1)].a || a0;
      if (!a0) return [0, 0];
      const p = P.smooth === false ? 0 : k - i;
      const ax = pkLerp(a0[0], a1[0], p);
      return [mapX(ax) - (home.x + ax * G) + (ax - a0[0]) * G, (pkLerp(a0[1], a1[1], p) - a0[1]) * G];
    };
    let fadeMul = 1;
    const draw = (c, e, k, off) => {
      const rec = bitmaps.get(e[0]);
      if (!rec || !rec.im) return;
      const name = P.data.files[e[0]][0];
      if (skip && skip.test(name)) return;
      const [, sx, sy, sw, sh, X, Y, Wd, Hd, flip, cls] = e;
      const rot = e[11] || 0, alpha = (e[14] ?? 1) * (P.alphaOf ? P.alphaOf(name) : 1) * (cls === 4 && /can_canh/.test(name) ? cutAlpha(e[0], k) : 1) * (fadeMul || 1);
      let x, y, w, h, px = 0, py = 0, R = null;
      if (cls === 4) {
        x = sox + X * SS; y = soy + Y * SS; w = Wd * SS; h = Hd * SS;
        px = sox + (e[12] || 0) * SS; py = soy + (e[13] || 0) * SS;
      } else if (cls === 0) {
        const x1 = mapX(X), x2 = mapX(X + Wd);
        x = x1; w = Math.max(1, x2 - x1); y = my(Y); h = Hd * G;
        px = mapX(e[12] || 0); py = my(e[13] || 0);
      } else if (cls === 3 || cls === 5) {
        R = cls === 5 ? soulRef : ref;
        if (!R) return;
        const kk = G * kT * (cls === 5 ? R.sz || 1 : 1), jx = cls === 5 ? joltAt(performance.now(), 0, 1) : 0;
        x = R.ax + (X - R.cx) * kk + jx; y = R.ay + (Y - R.bot) * kk; w = Wd * kk; h = Hd * kk;
        px = R.ax + ((e[12] || 0) - R.cx) * kk + jx; py = R.ay + ((e[13] || 0) - R.bot) * kk;
      } else {
        x = home.x + X * G + off[0]; y = my(Y) + off[1]; w = Wd * G; h = Hd * G;
        px = home.x + (e[12] || 0) * G + off[0]; py = my(e[13] || 0) + off[1];
      }
      /* Hiệu ứng to thêm (P.growOf theo tên ảnh): [hệ số, cách phóng]
       *   c: quanh giữa ảnh (chân sát đất thì giữ chân trên đất)   a: quanh điểm neo của gói (tay, ngực, hồn...)
       *   b: quanh giữa thân đối thủ / hồn (thú ôm người vẫn ôm đúng)   f: quanh chân đối thủ   y: chỉ dày thêm (xích, sợi hồn: hai đầu giữ nguyên) */
      const [gr, gm] = cls === 1 || cls === 4 ? [1, 'c'] : P.growOf ? P.growOf(name, cls) : [grow[cls] || 1, 'c'];
      if (gr !== 1) {
        if (gm === 'y') {
          const cy = y + h / 2; y = cy + (y - cy) * gr; h *= gr;
        } else {
          let ox, oy;
          if (gm === 'a' && e.length > 12) { ox = px; oy = py; }
          else if ((gm === 'b' || gm === 'f') && R) { ox = R.ax; oy = gm === 'f' ? R.ay : R.ay - eH * .5 * (R.sy || 1) * (R.sz || 1); }
          else { ox = x + w / 2; oy = Math.abs(y + h - home.y) < unit * .1 ? y + h : y + h / 2; }
          x = ox + (x - ox) * gr; y = oy + (y - oy) * gr; w *= gr; h *= gr;
          px = ox + (px - ox) * gr; py = oy + (py - oy) * gr;
        }
      }
      c.save();
      if (alpha < 1) c.globalAlpha = alpha;
      if (rot) { c.translate(px, py); c.rotate(rot * Math.PI / 180); c.translate(-px, -py); }
      if (flip & 1) { c.translate(0, y + h / 2); c.scale(1, -1); c.translate(0, -(y + h / 2)); }
      if (flip & 2) { c.translate(x + w / 2, 0); c.scale(-1, 1); c.translate(-(x + w / 2), 0); }
      const kx = rec.im.width / P.data.files[e[0]][1], ky = rec.im.height / P.data.files[e[0]][2];
      c.drawImage(rec.im, sx * kx, sy * ky, sw * kx, sh * ky, x, y, w, h);
      c.restore();
    };

    /* ----- Rung màn hình ----- */
    let shakes = [];
    const aim = now => {
      let dx = 0, dy = 0;
      for (const [at, amp, len] of shakes) {
        const d = now - at;
        if (d < 0 || d > (len || 600)) continue;
        const f = amp * (len ? Math.min(1, d / (len * .6)) * Math.max(0, 1 - d / len) * 2 : Math.exp(-d / 150));
        dy += Math.sin(d / 16) * f; dx += Math.sin(d / 13 + 1) * f * .35;
      }
      if (!dx && !dy) { if (cam.style.transform !== camBefore.transform) cam.style.transform = camBefore.transform; return; }
      const zz = 1 + Math.min(.05, (Math.abs(dx) + Math.abs(dy)) * 2 / W);
      cam.style.transformOrigin = '50% 60%';
      cam.style.transform = `translate(${dx.toFixed(2)}px,${dy.toFixed(2)}px) scale(${zz.toFixed(4)})`;
    };

    /* ===== DIỄN ===== */
    shout(a, P.names[move], 1);
    cam.insertBefore(back, cam.firstChild);
    // màn đêm phủ sân (chỉ phủ cảnh nền, nằm dưới hiệu ứng và hai nhân vật): [khung bắt đầu, tối hẳn, bắt đầu sáng, sáng hẳn, độ tối]
    const dimPlan = (P.dim || {})[move];
    let dimEl = null;
    if (dimPlan) {
      dimEl = document.createElement('div');
      dimEl.className = 'pk-dim';
      dimEl.style.cssText = 'position:absolute;inset:-10%;pointer-events:none;opacity:0;background:' + (P.dimColor || '#05010d');
      cam.insertBefore(dimEl, back);
      nodes.push(dimEl);
    }
    const dimAt = f => dimPlan ? pkClamp((f - dimPlan[0]) / Math.max(.01, dimPlan[1] - dimPlan[0])) * (1 - pkClamp((f - dimPlan[2]) / Math.max(.01, dimPlan[3] - dimPlan[2]))) * dimPlan[4] : 0;
    field.append(front);
    const ctx = { P, a, t, move, dir, W, H, home, unit, G, kT, mapX, my, loc, eX, eY, eH, eb, shape, shownFlipped, field, nodes, live, enemy, PHONE, sox, soy, SS };
    if (P.start) P.start(ctx);
    let elapsed = 0, last = performance.now(), evNext = 0, lastTick = -1;
    const evs = [...D.ev].sort((x, y) => x.t - y.t);
    const frameOnce = () => {
      const s = scene(elapsed), k = Math.min(N - .001, s / T), i = Math.floor(k);
      const tick = D.ticks[i], now = performance.now();
      aim(now);
      clear();
      placeEnemy(k, now);
      const off = actorOff(k);
      const actorLast = P.actorFront;
      const isAct = e => e[10] === 1;
      const skipOut = e => outro && tick.f >= outro[0] && outro[3].test(P.data.files[e[0]][0]);
      if (outro && tick.f >= outro[0] && tick.f < outro[1]) {
        const keep = D.ticks[frameTick[outro[2]]], s0 = frameTick[outro[0]], s1 = frameTick[outro[1]] ?? N;
        fadeMul = 1 - pkEase(pkClamp((k - s0) / Math.max(1, s1 - s0)));
        keep.b.filter(e => e[10] === 4 && !/can_canh/.test(P.data.files[e[0]][0])).forEach(e => draw(B, e, k, off));
        fadeMul = 1;
      }
      tick.b.forEach(e => { if (!(actorLast && isAct(e)) && !skipOut(e)) draw(B, e, k, off); });
      const fr2 = tick.F.filter(e => !(actorLast && isAct(e)) && !skipOut(e));
      const lastScreen = fr2.findIndex(e => e[10] === 4);   // nhân vật nằm dưới cảnh phủ màn hình (hàm rồng, cận cảnh)
      const mid = lastScreen < 0 ? fr2.length : lastScreen;
      fr2.slice(0, mid).forEach(e => draw(F, e, k, off));
      if (actorLast) [...tick.b, ...tick.F].filter(isAct).forEach(e => draw(F, e, k, off));
      fr2.slice(mid).forEach(e => draw(F, e, k, off));
      paintEnemy(k, now);
      if (dimEl) {
        const f = D.ticks[i].f + (k - i) * 0, dm = dimAt(f);
        dimEl.style.opacity = dm.toFixed(3);
        if (!soulOn) enemy.style.filter = dm > .01 ? `brightness(${(1 - dm * (P.dimFoe ? P.dimFoe(f, move) : .3)).toFixed(3)})` : '';
      }
      ctx.k = k; ctx.i = i; ctx.off = off; ctx.now = now; ctx.ref = ref; ctx.soulRef = soulRef;
      if (P.frame) P.frame(ctx);
      for (const ln of (P.lines || {})[move] || []) if (!ln.done && D.ticks[i].f >= ln[0] && !(ctx.said || (ctx.said = new Set())).has(ln)) { ctx.said.add(ln); shout(a, ln[1], 1); }
      const head = poseBox(E.r, E.sy);
      const R = soulRef || ref;
      pin.x = loc(soulRef ? soulRef.ax : E.x + head[0]); pin.y = Math.max(40, (soulRef ? soulRef.ay - eH * .9 * (soulRef.sz || 1) : E.y - eH * E.sy * (Math.abs(E.r) > 45 ? .45 : 1)) - 14);
      if (i !== lastTick) { if (P.sound) for (let j = Math.max(0, lastTick + 1); j <= i; j++) if (!j || D.ticks[j].f !== D.ticks[j - 1].f) P.sound(move, D.ticks[j].f, a); lastTick = i; tend(i); }
      while (evNext < evs.length && evs[evNext].t <= i) {
        const ev = evs[evNext++];
        try {
          if (ev.k === 'hit') {
            hitNo++;
            const big = hitNo === hits.length;
            shakes.push([now, (big ? 9 : 5) * unit / 440 * 1.5]);
            jolts.push([now, (big ? .07 : .045) * eH, 1]);
            hurt(big, big ? 46 : 32);
            try { (big ? SFX.boom : SFX.hit)(); } catch (_) { /* không có âm thanh */ }
          }
          if (P.event) P.event(ev, ctx);
        } catch (_) { /* bỏ qua */ }
      }
      if (P.rumble && P.rumble[move]) for (const [f0, len, amp] of P.rumble[move]) if (frameTick[f0] === i && !shakes.some(x => x[3] === f0)) shakes.push([now, amp * unit / 440, len, f0]);
    };
    frameOnce();
    hid(attacker, 1);
    hidden = true;
    await new Promise((resolve, reject) => {
      const loop = now => {
        try {
          if (!live() || !front.isConnected) return resolve();
          let d = Math.min(50, Math.max(0, now - last));
          last = now;
          if (window.pkPauseAt != null && elapsed + d >= window.pkPauseAt) d = Math.max(0, window.pkPauseAt - elapsed);
          elapsed = Math.min(total, elapsed + d);
          pkPlay.tt = elapsed;
          frameOnce();
          if (elapsed >= total) return resolve();
          requestAnimationFrame(loop);
        } catch (e) { reject(e); }
      };
      requestAnimationFrame(loop);
    });
    if (live()) hurt(true, 46);
    if (live() && P.end) await P.end(ctx, result);
  } catch (error) {
    if (live()) { console.error(P.name + ' animation:', error); hurt(true, 46); }
  } finally {
    /* Trả lại cảnh, camera, màu, vị trí, góc xoay, kích thước; xóa sạch ảnh hiệu ứng, linh hồn — kể cả khi thoát giữa chừng. */
    [back, front].forEach(c => { if (c) { c.remove(); c.width = c.height = 0; } });
    nodes.forEach(n => n.remove());
    bitmaps.forEach(r => r.im && r.im.close?.());
    bitmaps.clear();
    if (P.cleanup) try { P.cleanup(); } catch (_) { /* bỏ qua */ }
    cam.style.transform = camBefore.transform;
    cam.style.transformOrigin = camBefore.origin;
    enemy.classList.remove('pk-noshade');
    if (hidden && live() && holder.firstElementChild === original) hid(attacker, 0);
    holder.style.animationPlayState = bobs[0];
    const now = { translate: enemy.style.translate || '0px 0px', rotate: enemy.style.rotate || '0deg', scale: enemy.style.scale || '1 1' }, origin = enemy.style.transformOrigin;
    if (moved) KEEP.forEach(k => { enemy.style[k] = before[k]; });
    if (moved && live() && fin && result.fatal && damaged) {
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
