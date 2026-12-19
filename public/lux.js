/* Lux Slight — pháp sư ánh sáng, bộ chiêu mới từ gói Lior.zip (xem tools/build_lux.py).
 * Every move keeps the pack's geometry: the body cell stands on the foot mark
 * (196, 354), the effect cell's top-left corner sits at (116, -80) of the body cell,
 * and in the finisher two wide layers (1920x960 drawn at 960x480, top-left at
 * (-132, -90)) hold the stained-glass clock behind both fighters and the winged
 * sword on top. In the pack the opponent's chest is on the axis x = 485 (289 sheet
 * px ahead of the foot), and the four mirrors of the combo are fixed in that space.
 *
 * The light spear, the mirrors and the clock all only line up with the opponent at
 * that distance, so Lux glides in during the wind-up until the opponent is on the
 * axis, plays the move exactly as drawn, and glides home at the end. The body layer
 * doubles its frame rate with RIFE in-betweens (public/lux-mid.js); effect layers are
 * always the drawn frames at full opacity.
 */
const LUX_ROOT = '/sprites/lux-slight/';
const LUX_UNIT = 1.18;                      // game units per sheet pixel (idle ≈ 383 units tall)
const LUX_COLOR = '#ffd65a';
const LUX_FOOT = LUX_DATA.foot;
const LUX_AXIS = 485;                       // the opponent's centre line in body-cell pixels
const LUX_NAMES = {
  dt1: 'Xuyên Tinh!',
  dt2: 'Nắng Ngược!',
  lk: 'Hành Lang Vạn Kính!',
  kl: 'Giờ Thứ Mười Ba!'
};

/* All moves run at 24 fps. hits: frame -> extra hold in ms (one beat = 42 ms); the
 * damage number lands on the last hit. glide: [in from, in to, out from, out to].
 * enemy: frame -> [push, lift, tilt°, squash] in body-cell pixels, interpolated; lift
 * is the standing chest height (182) minus the chest height the description names. */
const LUX_SPEC = {
  dt1: {
    fps: 24, hits: { 7: 42 },
    glide: [1, 4, 10, 12],
    enemy: {
      6: [0, 0, 0], 7: [8, 0, 8, .96], 8: [14, 0, 4], 9: [16, 0, -2, .98], 10: [16, 0, 0], 12: [16, 0, 0]
    }
  },
  dt2: {
    fps: 24, hits: { 8: 42 },
    glide: [1, 4, 10, 12],
    enemy: {
      7: [0, 0, 0, .97], 8: [0, 6, -6, .94], 9: [2, 24, -4], 10: [3, 41, -2], 11: [4, 48, 0], 12: [4, 45, 2]
    }
  },
  lk: {
    fps: 24, hits: { 10: 42, 16: 42, 22: 42, 28: 42, 36: 83 },
    glide: [1, 5, 44, 48],
    enemy: {
      9: [0, 0, 0], 10: [6, 4, -10, .95], 11: [8, 12, -8], 13: [8, 26, -4], 15: [6, 32, 0], 16: [4, 36, 10, .95],
      17: [4, 44, 8], 19: [2, 58, 4], 21: [0, 72, 0], 22: [0, 78, -8, .95], 23: [0, 76, -6], 24: [0, 70, -3],
      25: [0, 64, 0], 27: [0, 58, 0], 28: [0, 56, 8, .95], 29: [0, 60, 4], 31: [0, 66, 0], 32: [0, 69, 0, .95],
      33: [0, 48, 0], 34: [0, 13, 10], 35: [0, 0, 40, .92], 36: [4, 0, 82, .88], 37: [6, 4, 80], 38: [6, 0, 82],
      42: [6, 0, 82], 44: [6, 0, 70], 46: [6, 0, 40], 47: [6, 0, 15], 48: [6, 0, 0]
    }
  },
  kl: {
    fps: 24, hits: { 14: 83, 32: 42, 46: 42, 65: 125 },
    glide: [1, 8, 77, 84],
    enemy: {
      13: [0, 0, 0], 14: [10, 0, 8, .95], 15: [5, 0, 3], 16: [0, 0, 0], 18: [0, 4, 0], 20: [0, 14, 0], 22: [0, 19, 0],
      31: [0, 19, 0], 32: [0, 19, -4, .92], 33: [0, 19, 0], 45: [0, 19, 0], 46: [0, 19, 10, .96], 47: [0, 19, 6],
      48: [0, 19, 2], 53: [0, 19, 0], 59: [0, 19, 0], 60: [0, 17, -2, .98], 62: [0, 15, -6], 63: [0, 12, -10, .96],
      64: [0, 6, -14, .92], 65: [2, 0, 40, .9], 66: [4, 0, 70], 67: [6, 0, 82], 84: [6, 0, 82]
    }
  }
};
// A knocked-out target stays on the floor from this frame on.
const LUX_KO_FRAME = { kl: 67 };

const LUX_IDLE = (([ox, oy, w, h, v]) => ({
  w, h, ax: LUX_FOOT[0] - ox, ay: LUX_FOOT[1] - oy, src: LUX_ROOT + 'loop/idle.webp?v=' + v
}))(LUX_DATA.idle);
const LUX_PORTRAIT = LUX_ROOT + 'loop/portrait.webp?v=' + LUX_DATA.portrait[2];

function luxFrame(dir, name, entry) {
  if (!entry) return null;
  const [ox, oy, w, h, v] = entry;
  return { ox, oy, w, h, src: LUX_ROOT + dir + '/' + name + '.webp?v=' + v };
}
const luxName = (move, n) => move + String(n).padStart(2, '0');

const LUX_MOVES = Object.fromEntries(Object.keys(LUX_NAMES).map(move => {
  const data = LUX_DATA.moves[move];
  const mids = (typeof LUX_MID === 'object' && LUX_MID[move]) || {};
  const wide = layer => Object.fromEntries(Object.entries(data[layer] || {})
    .map(([n, entry]) => [+n, luxFrame(layer, luxName(move, n), entry)]));
  return [move, {
    pose: data.pose.map((entry, i) => luxFrame('pose', luxName(move, i + 1), entry)),
    fx: data.fx.map((entry, i) => luxFrame('fx', luxName(move, i + 1), entry)),
    // RIFE in-betweens of the body layer: mid[n] sits between frame n and n + 1.
    mid: Object.fromEntries(Object.entries(mids).map(([n, entry]) => [+n, luxFrame('mid', luxName(move, n), entry)])),
    back: wide('back'),
    front: wide('front')
  }];
}));

(() => {
  const index = CHS.length;
  SPR.lux1 = LUX_IDLE.src;
  NHO.lux1 = LUX_PORTRAIT;
  HOMEAX.lux1 = LUX_IDLE.ax / LUX_IDLE.w;
  CARDBB.lux1 = [0, 1];
  const form = {
    img: 'lux1', lux: 1, w: Math.round(LUX_IDLE.w * LUX_UNIT), t: 'Lux Slight', u: 'orb',
    c1: '#fff2b8', c2: '#ffb52e', sk: [LUX_NAMES.dt1, LUX_NAMES.dt2], ult: LUX_NAMES.lk
  };
  CHS.push({ n: form.t, F: [form, { ...form }] });
  NHOM_NV[index] = 'lux';
  NHOM.lux = [LUX_IDLE.src, LUX_PORTRAIT];
  CARDS[index] = {
    src: NHO.lux1, c1: '#ffe9a0', c2: '#ffb52e', zap: '#fff8d8', title: LUX_NAMES.kl, r: .75
  };
  ganAnhThe(CARDS[index]);
})();

const luxClamp = (value, min, max) => Math.max(min, Math.min(max, value));
const luxEase = p => p * p * (3 - 2 * p);
const luxLerp = (a, b, p) => a + (b - a) * p;

function luxLayer(z) {
  const img = document.createElement('img');
  img.alt = '';
  img.draggable = false;
  img.style.cssText = 'position:absolute;pointer-events:none;max-width:none;visibility:hidden;z-index:' + z;
  return img;
}

/* Draws a cropped frame so that the frame point `anchor` (source pixels) lands on
 * screen point (x, y) at `scale` screen px per source px, mirrored when facing left. */
function luxPlace(img, frame, x, y, anchor, scale, direction) {
  if (!frame) { img.style.visibility = 'hidden'; return; }
  img.style.visibility = '';
  if (img.getAttribute('src') !== frame.src) img.src = frame.src;
  const left = direction < 0 ? frame.ox + frame.w - anchor[0] : anchor[0] - frame.ox;
  img.style.width = frame.w * scale + 'px';
  img.style.height = frame.h * scale + 'px';
  img.style.left = x - left * scale + 'px';
  img.style.top = y - (anchor[1] - frame.oy) * scale + 'px';
  img.style.scale = direction + ' 1';
}

// Frame schedule in ms: each frame lasts one beat, a hit frame first freezes.
function luxSchedule(spec, count) {
  const beat = 1000 / spec.fps;
  let start = 0;
  return Array.from({ length: count }, (_, i) => {
    const hold = spec.hits[i + 1] || 0;
    const item = { start, hold, end: start + beat + hold };
    start = item.end;
    return item;
  });
}

// Linear interpolation of keyed [push, lift, tilt, squash] values at a fractional frame.
function luxReaction(keys, frame) {
  const full = key => [key[0], key[1], key[2], key[3] ?? 1];
  const marks = Object.keys(keys).map(Number).sort((a, b) => a - b);
  if (frame <= marks[0]) return full(keys[marks[0]]);
  for (let i = 1; i < marks.length; i++) {
    if (frame <= marks[i]) {
      const a = full(keys[marks[i - 1]]), b = full(keys[marks[i]]);
      const p = (frame - marks[i - 1]) / (marks[i] - marks[i - 1]);
      return a.map((v, j) => luxLerp(v, b[j], p));
    }
  }
  return full(keys[marks.at(-1)]);
}

// Opponent's visible body in #fx coordinates: centre x, ground line and height.
function luxTarget(field, enemy) {
  const img = enemy.querySelector('img') || enemy;
  const f = field.getBoundingClientRect();
  const r = img.getBoundingClientRect();
  let x = r.left - f.left + r.width / 2;
  if (typeof zhCenter === 'function') {
    try { x = zhCenter(field, enemy).x; } catch (_) { /* keep the box centre */ }
  }
  return { x, ground: r.bottom - f.top, h: r.height };
}

// Where Lux's foot mark is at fractional frame f: home, or gliding to and from the
// spot that puts the opponent on the axis, with a slight float while moving.
function luxFoot(spec, f, g) {
  const [inA, inB, outA, outB] = spec.glide;
  let p = 0;
  if (f > inA && f < outA) p = luxEase(luxClamp((f - inA) / (inB - inA), 0, 1));
  else if (f >= outA) p = 1 - luxEase(luxClamp((f - outA) / (outB - outA), 0, 1));
  const moving = (f > inA && f < inB) || (f > outA && f < outB);
  const float = moving ? Math.sin(Math.PI * (f < outA ? (f - inA) / (inB - inA) : (f - outA) / (outB - outA))) : 0;
  return { x: luxLerp(g.home.x, g.near.x, p), y: g.home.y - float * 8 * g.k };
}

async function luxPlay(a, t, result, kind) {
  const generation = gen;
  const live = () => generation === gen;
  const move = kind === 'hit' ? (luxNormals[a] ? 'dt2' : 'dt1') : kind === 'combo' ? 'lk' : 'kl';
  if (kind === 'hit') luxNormals[a] = !luxNormals[a];
  const clip = LUX_MOVES[move];
  const spec = LUX_SPEC[move];
  const schedule = luxSchedule(spec, clip.pose.length);
  const duration = schedule.at(-1).end;
  const beat = 1000 / spec.fps;
  const hitFrames = Object.keys(spec.hits).map(Number).sort((x, y) => x - y);
  const speed = SL;
  const attacker = $('#c' + a);
  const enemy = $('#c' + t);
  const holder = attacker.querySelector('.in');
  const original = holder.firstElementChild;
  const field = $('#fx');
  const direction = a === 0 ? 1 : -1;
  const before = {
    translate: enemy.style.translate, rotate: enemy.style.rotate, scale: enemy.style.scale,
    origin: enemy.style.transformOrigin, z: enemy.style.zIndex
  };
  let moved = false, hidden = false, damaged = false;

  const damage = () => {
    if (damaged || !live()) return;
    damaged = true;
    setHp(t, result.hp[t], room.cfg.hp);
    const point = pos(enemy);
    pop('-' + result.dmg, point.x + 18, point.y - 12, 35, '#ffe36b');
  };

  // Stacking: clock (5) < opponent (6) < Lux (8) < effects (9) < sword (10).
  const back = luxLayer(5);
  const actor = luxLayer(8);
  const effect = luxLayer(9);
  const front = luxLayer(10);
  const layers = [back, actor, effect, front];
  try {
    const frames = [...clip.pose, ...clip.fx, ...Object.values(clip.mid), ...Object.values(clip.back), ...Object.values(clip.front)];
    const images = frames.filter(Boolean).map(frame => anhKho(frame.src));
    await Promise.all([original.decode(), ...images.map(item => item.p)]);
    if (!live() || holder.firstElementChild !== original) return;
    if (images.some(item => !item.im.naturalWidth)) throw new Error('Lux Slight sprite could not be decoded.');
    const bounds = field.getBoundingClientRect();
    const idle = original.getBoundingClientRect();
    const k = idle.height / LUX_IDLE.h;
    const home = {
      x: idle.left - bounds.left + (direction > 0 ? LUX_IDLE.ax : LUX_IDLE.w - LUX_IDLE.ax) * k,
      y: idle.top - bounds.top + LUX_IDLE.ay * k
    };
    const target = luxTarget(field, enemy);
    const reach = (LUX_AXIS - LUX_FOOT[0]) * k;
    const side = direction > 0 ? bounds.width - target.x : target.x;
    const maxPush = Math.max(0, side - target.h * .28);
    const g = { k, home, near: { x: target.x - direction * reach, y: home.y } };
    // Screen point of a body-cell point (cx, cy) when the foot mark is at `foot`.
    const at = (foot, cx, cy) => ({ x: foot.x + direction * (cx - LUX_FOOT[0]) * k, y: foot.y + (cy - LUX_FOOT[1]) * k });
    const [ofx, ofy] = LUX_DATA.fxOrigin;
    const [owx, owy] = LUX_DATA.wideOrigin;
    const wideScale = k * LUX_DATA.wideScale;

    shout(a, LUX_NAMES[move], 1);
    SFX.cast();
    luxPlace(actor, clip.pose[0], home.x, home.y, LUX_FOOT, k, direction);
    field.append(...layers);
    hid(attacker, 1);
    hidden = true;
    enemy.style.transformOrigin = '50% 100%';
    enemy.style.zIndex = '6';
    let elapsed = 0, last = performance.now(), nextHit = 0, whooshed = false;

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
          // Within a hit frame the hold comes first, then the frame plays on.
          const frame = i + 1 + luxClamp((time - slot.start - slot.hold) / beat, 0, 1);

          const koFrame = result.fatal && LUX_KO_FRAME[move];
          const [push, lift, tilt, squash] = luxReaction(spec.enemy, koFrame ? Math.min(frame, koFrame) : frame);
          // Rotating about the feet would lay a felled body beside the axis; slide it back
          // by half its height so it lies across the spot where it was struck down.
          const lying = luxClamp((Math.abs(tilt) - 30) / 50, 0, 1) * Math.sign(tilt);
          const across = -lying * Math.sin(Math.abs(tilt) * Math.PI / 180) * target.h / 2;
          enemy.style.translate = (direction * (Math.min(push * k, maxPush) + across)).toFixed(2) + 'px ' + (-lift * k).toFixed(2) + 'px';
          enemy.style.rotate = (direction * tilt).toFixed(2) + 'deg';
          enemy.style.scale = '1 ' + squash.toFixed(3);
          moved = true;

          // Second half of a beat: RIFE in-between for the body only.
          const late = (frame - i - 1) >= .5;
          const foot = luxFoot(spec, frame, g);
          luxPlace(actor, late && clip.mid[i + 1] || clip.pose[i], foot.x, foot.y, LUX_FOOT, k, direction);
          const fxAt = at(foot, ofx, ofy);
          luxPlace(effect, clip.fx[i], fxAt.x, fxAt.y, [0, 0], k, direction);
          const wideAt = at(foot, owx, owy);
          luxPlace(back, clip.back[i + 1], wideAt.x, wideAt.y, [0, 0], wideScale, direction);
          luxPlace(front, clip.front[i + 1], wideAt.x, wideAt.y, [0, 0], wideScale, direction);
          if (!whooshed && i >= 4) { whooshed = true; SFX.whoosh?.(); }

          while (nextHit < hitFrames.length && i + 1 >= hitFrames[nextHit]) {
            const ms = spec.hits[hitFrames[nextHit]];
            nextHit++;
            const finalHit = nextHit === hitFrames.length;
            if (finalHit && kind !== 'hit') SFX.boom?.(); else SFX.hit();
            if (ms) hitStop(ms * speed, enemy);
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
  } catch (error) {
    if (!live()) return;
    console.error('Lux Slight animation:', error);
    damage();
  } finally {
    if (hidden && live() && holder.firstElementChild === original) hid(attacker, 0);
    enemy.style.zIndex = before.z;
    if (moved) {
      const from = {
        translate: enemy.style.translate || '0px 0px', rotate: enemy.style.rotate || '0deg', scale: enemy.style.scale || '1 1'
      };
      const to = {
        translate: before.translate || '0px 0px', rotate: before.rotate || '0deg', scale: before.scale || '1 1'
      };
      Object.assign(enemy.style, { translate: before.translate, rotate: before.rotate, scale: before.scale });
      if (live()) enemy.animate([from, to], { duration: 280, easing: 'ease-out' }).finished.catch(() => {})
        .then(() => { enemy.style.transformOrigin = before.origin; });
      else enemy.style.transformOrigin = before.origin;
    }
    layers.forEach(img => img.remove());
    if (damaged && result.fatal && live()) showKO();
  }
}

const luxNormals = [false, false];
