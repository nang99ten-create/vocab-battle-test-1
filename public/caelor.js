/* Caelor — nữ thần cung tình yêu (gói Caelor.zip, xem tools/build_caelor.py).
 * Mỗi chiêu là một cảnh ba lớp đúng như mô tả: Ma Nữ (sau), Caelor, hiệu ứng (trước).
 * Gốc ô Caelor đứng yên suốt chiêu; ô Ma Nữ ở (142, -82), ô hiệu ứng ở fxCell của chiêu.
 * Trong cảnh, đối thủ đứng ở x = 510 và ngực ở y = 181, nên trước khi bắn Caelor bay
 * tới chỗ mà cảnh khớp với đối thủ thật (cùng tỉ lệ với dáng đứng yên), cuối chiêu bay về.
 * Một khung kéo 1/24 s; nửa sau mỗi khung hiện khung giữa RIFE (nếu đạt điểm) => 48 khung/giây.
 * "Giữ thêm N nhịp" dừng cả ba lớp và mục tiêu.
 */
const CE_ROOT = '/sprites/caelor/';
const CE_UNIT = 1.5;                       // đơn vị game cho mỗi px ảnh (giống Hurri Kaine)
const CE_FRAME = 1000 / 24;
const CE_COLOR = '#ffc4dc';
const CE_TARGET = [510, 181];              // tâm đối thủ / điểm chạm trong ô Caelor
const CE_GLIDE = 230;                      // ms bay tới / bay về
const CE_NAMES = {
  dt1: 'Nụ Hôn Xuyên Gió!',
  dt2: 'Bán Nguyệt Hồng!',
  lk: 'Hồng Hoa Tứ Tiễn!',
  kl: 'Se Nhầm Duyên!'
};

/* hits: khung gây đòn -> số nhịp giữ thêm (đòn cuối trừ máu). shots: khung buông dây.
 * holds: khung giữ thêm nhưng không gây sát thương.
 * enemy: khung -> [lùi, nhấc, nghiêng°] theo px ảnh (nhấc tính từ ngực đứng y = 181). */
const CE_SPEC = {
  dt1: {
    hits: { 8: 1 }, shots: [6],
    enemy: { 7: [0, 0, 0], 8: [8, 0, 7], 9: [20, 0, 5], 10: [26, 0, 2], 11: [28, 0, 0], 12: [28, 0, 0] }
  },
  dt2: {
    hits: { 8: 1 }, shots: [5],
    enemy: { 7: [0, 0, 0], 8: [6, 10, 9], 9: [12, 34, 10], 10: [16, 26, 6], 11: [18, 0, 2], 12: [18, 0, 0] }
  },
  lk: {
    hits: { 10: 1, 19: 1, 28: 1, 38: 0, 40: 2 }, shots: [7, 16, 25, 35],
    enemy: {
      9: [0, 0, 0], 10: [6, 0, 7], 11: [8, 0, -8], 12: [8, 0, -4], 13: [8, 0, 0], 16: [8, 0, 0], 17: [8, 0, -2],
      18: [8, -4, -4], 19: [8, 4, 4], 20: [8, 22, 2], 21: [8, 36, 0], 22: [8, 46, 0], 24: [8, 56, 0],
      26: [8, 58, 0], 28: [8, 59, -5], 29: [8, 57, -2], 30: [8, 52, 0], 32: [8, 41, 0], 34: [8, 22, 0],
      35: [8, 6, 0], 37: [8, 0, 6], 38: [10, 0, -12], 39: [10, 0, -12], 40: [14, 6, 10], 41: [30, 8, 9],
      42: [40, 0, 4], 43: [46, 0, 2], 44: [48, 0, 0], 45: [48, 0, -3], 47: [48, 0, 0], 48: [48, 0, 0]
    }
  },
  kl: {
    hits: { 26: 1, 39: 1, 46: 1, 53: 2, 62: 1, 70: 1, 83: 3 }, holds: { 13: 2, 31: 1, 79: 2 },
    shots: [10, 22, 59, 67, 76],
    enemy: {
      25: [0, 0, 0], 26: [4, 0, 6], 27: [6, 0, 3], 28: [6, 0, -3], 30: [4, 0, -4], 32: [2, 0, -6],
      34: [0, 0, -4], 35: [-6, 0, -4], 36: [-10, 0, -5], 37: [-12, 0, -8], 38: [-16, 14, -6],
      39: [-29, 21, -4], 40: [-24, 14, 0], 43: [-6, 4, 0], 44: [0, 0, 0], 45: [0, 0, 2], 46: [0, 0, 9],
      47: [0, 0, 12], 49: [0, 0, 14], 50: [0, 6, 8], 52: [0, 14, 4], 53: [0, 27, 0], 54: [0, 40, 0],
      55: [0, 48, 0], 56: [0, 54, 0], 61: [0, 54, 0], 62: [6, 55, -6], 63: [2, 55, -2], 64: [0, 50, 0],
      66: [0, 45, 0], 69: [0, 39, 0], 70: [0, 37, 10], 71: [0, 34, 6], 72: [0, 32, 4], 75: [0, 18, 0],
      78: [0, 12, 0], 80: [0, 10, 0], 82: [0, 4, 0], 83: [0, 0, 0], 84: [20, 4, 8], 85: [40, 16, 14],
      86: [60, 14, 22], 87: [80, 0, 45], 88: [92, 0, 62], 89: [100, 0, 72], 90: [104, 0, 75],
      92: [104, 0, 75], 93: [104, 0, 68], 95: [104, 0, 30], 96: [104, 0, 0]
    }
  }
};

const CE_IDLE = (([ox, oy, w, h, v]) => ({
  w, h, ax: CE_DATA.hip[0] - ox, ay: CE_DATA.hip[1] - oy, src: CE_ROOT + 'loop/idle.webp?v=' + v
}))(CE_DATA.idle);
const CE_PORTRAIT = CE_ROOT + 'loop/portrait.webp?v=' + CE_DATA.portrait[2];

// Một khung: hình chữ nhật trong hệ tọa độ ô Caelor (đã cộng góc ô của lớp).
function ceFrames(move, layer, cell) {
  const data = CE_DATA.moves[move];
  const make = suffix => (entry, index) => {
    if (!entry) return null;
    const [ox, oy, w, h, v] = entry;
    return {
      x: cell[0] + ox, y: cell[1] + oy, w, h,
      src: CE_ROOT + layer + '/' + move + String(index + 1).padStart(2, '0') + suffix + '.webp?v=' + v
    };
  };
  return { key: (data[layer] || []).map(make('')), mid: (data[layer + 'Mid'] || []).map(make('m')) };
}

const CE_MOVES = Object.fromEntries(Object.keys(CE_NAMES).map(move => [move, {
  pose: ceFrames(move, 'pose', [0, 0]),
  fx: ceFrames(move, 'fx', CE_DATA.moves[move].fxCell),
  manu: ceFrames(move, 'manu', CE_DATA.manuCell)
}]));

(() => {
  const index = CHS.length;
  SPR.caelor = CE_IDLE.src;
  NHO.caelor = CE_PORTRAIT;
  HOMEAX.caelor = CE_IDLE.ax / CE_IDLE.w;
  CARDBB.caelor = [0, 1];
  const form = {
    img: 'caelor', ce: 1, w: Math.round(CE_IDLE.w * CE_UNIT), t: 'Caelor', u: 'orb',
    c1: '#fff0f6', c2: '#e8679b', sk: [CE_NAMES.dt1, CE_NAMES.dt2], ult: CE_NAMES.lk
  };
  CHS.push({ n: form.t, F: [form, { ...form }] });
  NHOM_NV[index] = 'caelor';
  // Đòn thường tải trước khi vào trận; liên kích và kết liễu tải ngầm sau đó.
  const sources = move => ['pose', 'fx', 'manu'].flatMap(layer => [...CE_MOVES[move][layer].key, ...CE_MOVES[move][layer].mid])
    .filter(Boolean).map(frame => frame.src);
  NHOM.caelor = [CE_IDLE.src, CE_PORTRAIT, ...sources('dt1'), ...sources('dt2')];
  SAU_NAP.caelor = () => { setTimeout(() => [...sources('lk'), ...sources('kl')].forEach(src => anhKho(src)), 0); };
  CARDS[index] = { src: NHO.caelor, c1: form.c1, c2: form.c2, zap: CE_COLOR, title: CE_NAMES.kl, r: .75 };
  ganAnhThe(CARDS[index]);
})();

const ceClamp = (value, min, max) => Math.max(min, Math.min(max, value));
const ceEase = p => p * p * (3 - 2 * p);
const ceLerp = (a, b, p) => a + (b - a) * p;

function ceLayer(z) {
  const img = document.createElement('img');
  img.alt = '';
  img.draggable = false;
  img.style.cssText = 'position:absolute;pointer-events:none;max-width:none;z-index:' + z;
  return img;
}

// origin: vị trí màn hình của góc trên trái ô Caelor; direction -1 lật cảnh quanh origin.
function cePlace(img, frame, origin, k, direction) {
  if (!frame) { img.style.visibility = 'hidden'; return; }
  img.style.visibility = '';
  if (img.getAttribute('src') !== frame.src) img.src = frame.src;
  img.style.width = frame.w * k + 'px';
  img.style.height = frame.h * k + 'px';
  img.style.left = (direction > 0 ? origin.x + frame.x * k : origin.x - (frame.x + frame.w) * k) + 'px';
  img.style.top = origin.y + frame.y * k + 'px';
  img.style.scale = direction + ' 1';
}

// Khung nguyên i hoặc khung giữa i -> i+1 khi đã qua nửa khung.
const cePick = (clip, i, half) => (half && clip.mid[i]) || clip.key[i];

function ceSchedule(spec, count) {
  const holds = { ...(spec.holds || {}), ...spec.hits };
  let start = 0;
  return Array.from({ length: count }, (_, i) => {
    const hold = (holds[i + 1] || 0) * CE_FRAME;
    const item = { start, hold, end: start + CE_FRAME + hold };
    start = item.end;
    return item;
  });
}

function ceReaction(keys, frame) {
  const marks = Object.keys(keys).map(Number).sort((a, b) => a - b);
  if (frame <= marks[0]) return keys[marks[0]];
  for (let i = 1; i < marks.length; i++) {
    if (frame <= marks[i]) {
      const a = keys[marks[i - 1]], b = keys[marks[i]];
      const p = (frame - marks[i - 1]) / (marks[i] - marks[i - 1]);
      return a.map((value, j) => ceLerp(value, b[j], p));
    }
  }
  return keys[marks.at(-1)];
}

function ceTarget(field, enemy) {
  const img = enemy.querySelector('img') || enemy;
  const f = field.getBoundingClientRect();
  const r = img.getBoundingClientRect();
  let x = r.left - f.left + r.width / 2;
  if (typeof zhCenter === 'function') {
    try { x = zhCenter(field, enemy).x; } catch (_) { /* giữ tâm hộp ảnh */ }
  }
  return { x, ground: r.bottom - f.top, h: r.height };
}

async function cePlay(a, t, result, kind) {
  const generation = gen;
  const live = () => generation === gen;
  const move = kind === 'hit' ? (ceNormals[a] ? 'dt2' : 'dt1') : kind === 'combo' ? 'lk' : 'kl';
  if (kind === 'hit') ceNormals[a] = !ceNormals[a];
  const clip = CE_MOVES[move];
  const spec = CE_SPEC[move];
  const count = clip.pose.key.length;
  const schedule = ceSchedule(spec, count);
  const duration = schedule.at(-1).end;
  const shots = spec.shots || [];
  const hitFrames = Object.keys(spec.hits).map(Number).sort((x, y) => x - y);
  const speed = SL;
  const attacker = $('#c' + a);
  const enemy = $('#c' + t);
  const holder = attacker.querySelector('.in');
  const original = holder.firstElementChild;
  const field = $('#fx');
  const direction = a === 0 ? 1 : -1;
  const before = { translate: enemy.style.translate, rotate: enemy.style.rotate, origin: enemy.style.transformOrigin };
  let moved = false, hidden = false, damaged = false;

  const damage = () => {
    if (damaged || !live()) return;
    damaged = true;
    setHp(t, result.hp[t], room.cfg.hp);
    const point = pos(enemy);
    pop('-' + result.dmg, point.x + 18, point.y - 12, 35, '#ffe36b');
  };

  const back = ceLayer(7);
  const actor = ceLayer(8);
  const effect = ceLayer(9);
  try {
    const all = ['pose', 'fx', 'manu'].flatMap(layer => [...clip[layer].key, ...clip[layer].mid]).filter(Boolean);
    const images = all.map(frame => anhKho(frame.src));
    await Promise.all([original.decode(), ...images.map(item => item.p)]);
    if (!live() || holder.firstElementChild !== original) return;
    if (images.some(item => !item.im.naturalWidth)) throw new Error('Caelor sprite could not be decoded.');
    const bounds = field.getBoundingClientRect();
    const idle = original.getBoundingClientRect();
    const k = idle.height / CE_IDLE.h;
    const hip = {
      x: idle.left - bounds.left + (direction > 0 ? CE_IDLE.ax : CE_IDLE.w - CE_IDLE.ax) * k,
      y: idle.top - bounds.top + CE_IDLE.ay * k
    };
    // Gốc ô lúc đứng chờ và gốc ô khi cảnh khớp với đối thủ.
    const home = { x: hip.x - direction * CE_DATA.hip[0] * k, y: hip.y - CE_DATA.hip[1] * k };
    const target = ceTarget(field, enemy);
    const chestY = target.ground - target.h * .6;
    const scene = {
      x: target.x - direction * CE_TARGET[0] * k,
      // Bay cao lên tới ngực đối thủ nhưng không chìm dưới mặt đất, không cao quá 90 px ảnh.
      y: ceClamp(chestY - CE_TARGET[1] * k, home.y - 90 * k, home.y)
    };
    const glide = Math.hypot(scene.x - home.x, scene.y - home.y) > 6 ? CE_GLIDE : 0;
    const room_ = direction > 0 ? bounds.width - target.x : target.x;
    const maxPush = Math.max(0, room_ - target.h * .28) / k;

    shout(a, CE_NAMES[move], 1);
    SFX.cast();
    [back, effect].forEach(img => { img.style.visibility = 'hidden'; });
    cePlace(actor, clip.pose.key[0], home, k, direction);
    field.append(back, actor, effect);
    hid(attacker, 1);
    hidden = true;
    enemy.style.transformOrigin = '50% 100%';

    const fly = (from, to, frame) => new Promise(resolve => {
      if (!glide) return resolve();
      let start = null;
      const step = now => {
        if (!live() || !actor.isConnected) return resolve();
        start ??= now;
        const p = ceEase(ceClamp((now - start) / (glide * speed), 0, 1));
        cePlace(actor, frame, { x: ceLerp(from.x, to.x, p), y: ceLerp(from.y, to.y, p) }, k, direction);
        if (p >= 1) return resolve();
        requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    });

    await fly(home, scene, clip.pose.key[0]);
    if (!live()) return;
    let elapsed = 0, last = performance.now(), nextHit = 0, nextShot = 0;

    await new Promise((resolve, reject) => {
      const render = now => {
        try {
          if (!live() || !actor.isConnected) return resolve();
          const delta = Math.min(50, Math.max(0, now - last));
          last = now;
          elapsed = Math.min(duration * speed, elapsed + delta);
          const time = elapsed / speed;
          let i = schedule.findIndex(item => time < item.end);
          if (i < 0) i = schedule.length - 1;
          const slot = schedule[i];
          // Trong khung gây đòn, phần giữ đến trước, sau đó khung chạy tiếp.
          const progress = ceClamp((time - slot.start - slot.hold) / CE_FRAME, 0, 1);
          const frame = i + 1 + progress;
          const half = progress >= .5 && i < count - 1;

          cePlace(back, cePick(clip.manu, i, half), scene, k, direction);
          cePlace(actor, cePick(clip.pose, i, half), scene, k, direction);
          cePlace(effect, cePick(clip.fx, i, half), scene, k, direction);

          const [push, lift, tilt] = ceReaction(spec.enemy, frame);
          enemy.style.translate = (direction * Math.min(push, maxPush) * k).toFixed(2) + 'px ' + (-lift * k).toFixed(2) + 'px';
          enemy.style.rotate = (direction * tilt).toFixed(2) + 'deg';
          moved = true;

          while (nextShot < shots.length && i + 1 >= shots[nextShot]) { nextShot++; SFX.whoosh?.(); }
          while (nextHit < hitFrames.length && i + 1 >= hitFrames[nextHit]) {
            const beats = spec.hits[hitFrames[nextHit]];
            nextHit++;
            const finalHit = nextHit === hitFrames.length;
            if (finalHit && kind !== 'hit') SFX.boom?.(); else SFX.hit();
            if (beats) hitStop(beats * CE_FRAME * speed, enemy);
            if (finalHit) damage();
          }
          if (time >= duration) return resolve();
          requestAnimationFrame(render);
        } catch (error) {
          reject(error);
        }
      };
      requestAnimationFrame(render);
    });
    [back, effect].forEach(img => { img.style.visibility = 'hidden'; });
    if (live()) await fly(scene, home, clip.pose.key[count - 1]);
  } catch (error) {
    if (!live()) return;
    console.error('Caelor animation:', error);
    damage();
  } finally {
    if (hidden && live() && holder.firstElementChild === original) hid(attacker, 0);
    if (moved) {
      const from = { translate: enemy.style.translate || '0px 0px', rotate: enemy.style.rotate || '0deg' };
      Object.assign(enemy.style, { translate: before.translate, rotate: before.rotate });
      if (live()) enemy.animate([from, { translate: before.translate || '0px 0px', rotate: before.rotate || '0deg' }],
        { duration: 280, easing: 'ease-out' }).finished.catch(() => {}).then(() => { enemy.style.transformOrigin = before.origin; });
      else enemy.style.transformOrigin = before.origin;
    }
    [back, actor, effect].forEach(img => img.remove());
    if (damaged && result.fatal && live()) showKO();
  }
}

const ceNormals = [false, false];
