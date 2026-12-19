/* Hurri Kaine — wind-dart fighter (gói Hurri-Kaine.zip, xem tools/build_hurri_v2.py).
 * Every move is two layers that keep the geometry of the move sheet: the body
 * cell stays on Hurri's own spot (foot mark (208, 351)), the effect cell sits at
 * (122, -64) of the body cell while it is still in his hands, then glides so
 * the sheet's impact point (444, 190) lands on the opponent's chest.
 * One frame lasts 1/24 s; "giữ thêm N nhịp" freezes both layers and the target.
 */
const HK_ROOT = '/sprites/hurri-kaine/';
const HK_UNIT = 1.5;                       // game units per sheet pixel (idle ≈ 375 units tall)
const HK_FRAME = 1000 / 24;
const HK_COLOR = '#b7f6ff';
const HK_IMPACT = [444, 190];              // impact point in body-cell pixels
const HK_GROUND = 351;
const HK_TARGET_H = 256;                   // a standing target's height in sheet pixels
const HK_NAMES = {
  dt1: 'Phong Châm!',
  dt2: 'Liềm Ngược!',
  lk: 'Lục Nhận Dệt Không!',
  kl: 'Tĩnh Nhãn Cuồng Phong!'
};

/* hits: frame -> extra hold beats. holds: freeze without damage.
 * travel: [last frame in hand, frame that reaches the target].
 * enemy: frame -> [push back, lift, tilt°] in sheet pixels (lift from chest y = 190). */
const HK_SPEC = {
  dt1: {
    hits: { 7: 1 }, travel: [4, 7],
    enemy: { 6: [0, 0, 0], 7: [8, 0, 4], 8: [16, 0, 7], 9: [26, 0, 4], 10: [30, 0, 1], 11: [30, 0, 0], 12: [30, 0, 0] }
  },
  dt2: {
    hits: { 8: 1 }, travel: [5, 8],
    enemy: { 7: [0, 0, 0], 8: [6, 8, 6], 9: [12, 24, 8], 10: [16, 16, 4], 11: [18, 0, 2], 12: [18, 0, 0] }
  },
  lk: {
    hits: { 8: 1, 15: 1, 22: 1, 29: 1, 37: 2 }, travel: [4, 8],
    enemy: {
      7: [0, 0, 0], 8: [6, 0, 4], 9: [8, 0, -6], 13: [8, 0, -6], 14: [8, 6, 0], 15: [10, 12, 3],
      16: [10, 22, 4], 18: [10, 53, 3], 19: [10, 60, 2], 21: [10, 64, 0], 22: [12, 66, 5], 25: [12, 64, 2],
      26: [12, 62, 0], 28: [12, 66, 0], 29: [12, 69, -6], 30: [12, 74, -4], 33: [12, 85, 0],
      34: [12, 80, 0], 35: [12, 35, 4], 36: [12, 8, 10], 37: [14, 0, 24], 39: [16, 0, 22],
      40: [24, 0, 20], 41: [28, 0, 18], 42: [28, 0, 14], 44: [28, 0, 8], 46: [28, 0, 2], 48: [28, 0, 0]
    }
  },
  kl: {
    hits: { 20: 1, 28: 1, 38: 3 }, holds: { 34: 2 }, travel: [16, 20],
    enemy: {
      19: [0, 0, 0], 20: [-4, 0, 4], 21: [-4, 8, 2], 23: [-2, 17, 0], 25: [0, 30, 0], 27: [0, 38, 0],
      28: [0, 41, -8], 29: [0, 40, -6], 31: [0, 36, -2], 32: [0, 34, 0], 35: [0, 34, 0],
      36: [0, 32, 0], 37: [0, 30, 0], 38: [0, 29, 4], 39: [30, 40, 14], 40: [62, 30, 20],
      41: [88, 12, 24], 42: [104, 0, 22], 43: [116, 0, 18], 44: [122, 0, 14], 45: [126, 0, 12], 48: [126, 0, 10]
    }
  }
};

const HK_IDLE = (([ox, oy, w, h, v]) => ({
  w, h, ax: HK_DATA.foot[0] - ox, ay: HK_DATA.foot[1] - oy, src: HK_ROOT + 'loop/idle.webp?v=' + v
}))(HK_DATA.idle);
const HK_PORTRAIT = HK_ROOT + 'loop/portrait.webp?v=' + HK_DATA.portrait[2];

// mid = true reads the RIFE in-betweens (frame NN -> NN+1, file NNm), see tools/build_hurri_mids.py.
function hkFrames(layer, move, anchor, mid) {
  return (HK_DATA.moves[move][layer + (mid ? 'Mid' : '')] || []).map((entry, index) => {
    if (!entry) return null;
    const [ox, oy, w, h, v] = entry;
    return {
      w, h, ax: anchor[0] - ox, ay: anchor[1] - oy,
      src: HK_ROOT + layer + '/' + move + String(index + 1).padStart(2, '0') + (mid ? 'm' : '') + '.webp?v=' + v
    };
  });
}

// Effect cells are anchored on the impact point expressed in effect-cell pixels.
const HK_FX_ANCHOR = [HK_IMPACT[0] - HK_DATA.fxCell[0], HK_IMPACT[1] - HK_DATA.fxCell[1]];
const HK_MOVES = Object.fromEntries(Object.keys(HK_NAMES).map(move => [move, {
  pose: hkFrames('pose', move, HK_DATA.foot),
  fx: hkFrames('fx', move, HK_FX_ANCHOR),
  poseMid: hkFrames('pose', move, HK_DATA.foot, true),
  fxMid: hkFrames('fx', move, HK_FX_ANCHOR, true)
}]));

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
  CARDS[index] = {
    src: NHO.hurri, c1: form.c1, c2: form.c2, zap: HK_COLOR, title: HK_NAMES.kl, r: .75
  };
  ganAnhThe(CARDS[index]);
})();

const hkClamp = (value, min, max) => Math.max(min, Math.min(max, value));
const hkEase = p => p * p * (3 - 2 * p);
const hkLerp = (a, b, p) => a + (b - a) * p;

function hkLayer(z) {
  const img = document.createElement('img');
  img.alt = '';
  img.draggable = false;
  img.style.cssText = 'position:absolute;pointer-events:none;max-width:none;z-index:' + z;
  return img;
}

function hkPlace(img, frame, x, y, k, direction) {
  if (!frame) { img.style.visibility = 'hidden'; return; }
  img.style.visibility = '';
  if (img.getAttribute('src') !== frame.src) img.src = frame.src;
  img.style.width = frame.w * k + 'px';
  img.style.height = frame.h * k + 'px';
  img.style.left = x - (direction < 0 ? frame.w - frame.ax : frame.ax) * k + 'px';
  img.style.top = y - frame.ay * k + 'px';
  img.style.scale = direction + ' 1';
}

// Builds the frame schedule: each frame lasts one beat plus its hold beats.
function hkSchedule(spec, count) {
  const holds = { ...(spec.holds || {}), ...spec.hits };
  let start = 0;
  return Array.from({ length: count }, (_, i) => {
    const hold = (holds[i + 1] || 0) * HK_FRAME;
    const item = { start, hold, end: start + HK_FRAME + hold };
    start = item.end;
    return item;
  });
}

// Interpolates the keyed reaction [push, lift, tilt] at a fractional frame number.
function hkReaction(keys, frame) {
  const marks = Object.keys(keys).map(Number).sort((a, b) => a - b);
  if (frame <= marks[0]) return keys[marks[0]];
  for (let i = 1; i < marks.length; i++) {
    if (frame <= marks[i]) {
      const a = keys[marks[i - 1]], b = keys[marks[i]];
      const p = (frame - marks[i - 1]) / (marks[i] - marks[i - 1]);
      return a.map((value, j) => hkLerp(value, b[j], p));
    }
  }
  return keys[marks.at(-1)];
}

// Opponent's visible body in #fx coordinates: centre x and ground line.
function hkTarget(field, enemy) {
  const img = enemy.querySelector('img') || enemy;
  const f = field.getBoundingClientRect();
  const r = img.getBoundingClientRect();
  let x = r.left - f.left + r.width / 2;
  if (typeof zhCenter === 'function') {
    try { x = zhCenter(field, enemy).x; } catch (_) { /* keep the box centre */ }
  }
  return { x, ground: r.bottom - f.top, h: r.height };
}

async function hkPlay(a, t, result, kind) {
  const generation = gen;
  const live = () => generation === gen;
  const move = kind === 'hit' ? (hkNormals[a] ? 'dt2' : 'dt1') : kind === 'combo' ? 'lk' : 'kl';
  if (kind === 'hit') hkNormals[a] = !hkNormals[a];
  const clip = HK_MOVES[move];
  const spec = HK_SPEC[move];
  const schedule = hkSchedule(spec, clip.pose.length);
  const duration = schedule.at(-1).end;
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

  const actor = hkLayer(8);
  const effect = hkLayer(9);
  const blend = hkLayer(10);   // next effect frame, faded in where no in-between passed QA
  try {
    const images = [...clip.pose, ...clip.fx, ...clip.poseMid, ...clip.fxMid].filter(Boolean).map(frame => anhKho(frame.src));
    await Promise.all([original.decode(), ...images.map(item => item.p)]);
    if (!live() || holder.firstElementChild !== original) return;
    if (images.some(item => !item.im.naturalWidth)) throw new Error('Hurri Kaine sprite could not be decoded.');
    const bounds = field.getBoundingClientRect();
    const idle = original.getBoundingClientRect();
    const k = idle.height / HK_IDLE.h;
    const base = {
      x: idle.left - bounds.left + (direction > 0 ? HK_IDLE.ax : HK_IDLE.w - HK_IDLE.ax) * k,
      y: idle.top - bounds.top + HK_IDLE.ay * k
    };
    const target = hkTarget(field, enemy);
    const s = hkClamp(target.h / HK_TARGET_H, k * .8, k * 1.6);
    const hand = { x: base.x + direction * (HK_IMPACT[0] - HK_DATA.foot[0]) * k, y: base.y + (HK_IMPACT[1] - HK_GROUND) * k };
    const chest = { x: target.x, y: target.ground - (HK_GROUND - HK_IMPACT[1]) * s };
    const room_ = direction > 0 ? bounds.width - target.x : target.x;
    const maxPush = Math.max(0, room_ - target.h * .28) / s;

    effect.style.visibility = blend.style.visibility = 'hidden';
    shout(a, HK_NAMES[move], 1);
    SFX.cast();
    hkPlace(actor, clip.pose[0], base.x, base.y, k, direction);
    field.append(actor, effect, blend);
    hid(attacker, 1);
    hidden = true;
    enemy.style.transformOrigin = '50% 100%';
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
          const frame = i + 1 + hkClamp((time - slot.start - slot.hold) / HK_FRAME, 0, 1);

          // Second half of a frame shows the 48 fps in-between when there is one.
          const late = time - slot.start - slot.hold >= HK_FRAME / 2 && i < schedule.length - 1;
          hkPlace(actor, (late && clip.poseMid[i]) || clip.pose[i], base.x, base.y, k, direction);

          const [from, to] = spec.travel;
          const travel = hkEase(hkClamp((frame - from) / (to - from), 0, 1));
          if (travel > 0 && !whooshed) { whooshed = true; SFX.whoosh?.(); }
          const fxAt = [hkLerp(hand.x, chest.x, travel), hkLerp(hand.y, chest.y, travel), hkLerp(k, s, travel)];
          const fxMid = late && clip.fxMid[i];
          hkPlace(effect, fxMid || clip.fx[i], fxAt[0], fxAt[1], fxAt[2], direction);
          hkPlace(blend, late && !fxMid && clip.fx[i] ? clip.fx[i + 1] : null, fxAt[0], fxAt[1], fxAt[2], direction);
          blend.style.opacity = '.5';

          const [push, lift, tilt] = hkReaction(spec.enemy, frame);
          enemy.style.translate = (direction * Math.min(push, maxPush) * s).toFixed(2) + 'px ' + (-lift * s).toFixed(2) + 'px';
          enemy.style.rotate = (direction * tilt).toFixed(2) + 'deg';
          moved = true;

          while (nextHit < hitFrames.length && i + 1 >= hitFrames[nextHit]) {
            const beats = spec.hits[hitFrames[nextHit]];
            nextHit++;
            const finalHit = nextHit === hitFrames.length;
            if (finalHit && kind !== 'hit') SFX.boom?.(); else SFX.hit();
            hitStop(beats * HK_FRAME * speed, enemy);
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
    console.error('Hurri Kaine animation:', error);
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
    [actor, effect, blend].forEach(img => img.remove());
    if (damaged && result.fatal && live()) showKO();
  }
}

const hkNormals = [false, false];
