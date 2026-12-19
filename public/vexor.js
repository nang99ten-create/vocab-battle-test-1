/* Vexor — nữ độc sư hoa hồng đen (gói Vexor.zip, xem tools/build_vexor.py).
 * Every move is two layers that keep the pack's geometry: the body cell stands on
 * Vexor's foot mark (207, 357) and the effect cell's top-left corner sits at
 * (114, -76) of the body cell, both at the same scale. In the pack the opponent
 * stands on the axis x = 467 of the body cell (260 sheet px ahead of the foot).
 *
 * The real opponent is usually further away, so each frame says where its effect
 * belongs (VX_SPEC[move].lock): 0 = with Vexor's hands, 1 = on the opponent (axis
 * 467 on the opponent's centre line, cell floor on the opponent's floor), with
 * values in between while a needle or a bottle is in flight. In the combo and the
 * finisher, where poison threads tie her hands to the target, Vexor glides in
 * until the opponent is on her axis, then glides home at the end.
 */
const VX_ROOT = '/sprites/vexor/';
const VX_UNIT = 1.34;                       // game units per sheet pixel (idle ≈ 386 units tall, like Levi)
const VX_COLOR = '#c0204a';
const VX_FOOT = VX_DATA.foot;
const VX_AXIS = 467;                        // the opponent's centre line in body-cell pixels
const VX_CHEST = 182;                       // the opponent's chest height in body-cell pixels
const VX_NAMES = {
  dt1: 'Trâm Lệ Đen!',
  dt2: 'Hàm Đầm Lầy!',
  lk: 'Khế Ước Song Xà!',
  kl: 'Giờ Tử Điệp!'
};

/* All moves run at 24 fps. hits: frame -> extra hold in ms (one beat = 42 ms);
 * the damage number lands on the last hit, the others are hits and poison bursts.
 * holds: freeze without a hit. lock: frame -> 0..1 (see above), interpolated.
 * glide: [in from, in to, out from, out to] frames of the approach and the return.
 * enemy: frame -> [push, lift, tilt°, squash] with push and lift in body-cell
 * pixels (lift = 182 - the chest height named in the description); interpolated. */
const VX_SPEC = {
  dt1: {
    fps: 24, hits: { 8: 42, 11: 0 },
    lock: { 5: 0, 8: 1 },
    enemy: {
      7: [0, 0, 0], 8: [6, 0, 7], 9: [12, 0, 3], 10: [14, 0, 0], 11: [14, 0, 5, .97], 12: [14, 0, 0]
    }
  },
  dt2: {
    fps: 24, hits: { 13: 42, 16: 0 },
    lock: { 5: 0, 8: 1 },
    enemy: {
      12: [0, 0, 0], 13: [0, 0, -9, .92], 14: [6, 0, 5, .97], 15: [6, 0, -2, .98], 16: [6, 0, -7, .93],
      17: [6, 0, 0], 18: [6, 0, 0]
    }
  },
  lk: {
    fps: 24, hits: { 13: 42, 20: 42, 30: 83, 38: 0, 44: 83 },
    lock: { 9: 0, 13: 1 },
    glide: [1, 9, 49, 54],
    enemy: {
      12: [0, 0, 0], 13: [4, 0, -8, .95], 14: [6, 0, 6], 16: [6, 0, 4], 17: [4, 0, 0], 18: [2, 2, 10],
      19: [0, 8, 6], 20: [0, 20, 12], 21: [0, 30, 6], 22: [0, 38, 3], 23: [0, 48, 0], 24: [0, 56, 0],
      25: [0, 64, 0], 26: [0, 70, 0], 28: [0, 71, 2], 29: [0, 71, 0], 30: [0, 72, -6, .93], 31: [0, 70, -2],
      32: [0, 68, 4], 33: [0, 66, 0], 35: [0, 58, 0, .95], 36: [0, 49, 0, .94], 37: [0, 48, 0, .92],
      38: [0, 47, 6, .9], 39: [0, 47, 0, .93], 40: [0, 47, 0, .93], 41: [0, 26, 12], 42: [0, 12, 34],
      43: [0, 4, 58], 44: [2, 0, 82, .9], 45: [4, 6, 78], 46: [6, 0, 82], 47: [16, 0, 82], 48: [20, 0, 82],
      49: [20, 0, 62], 50: [20, 0, 44], 51: [20, 0, 26], 52: [20, 0, 12], 53: [20, 0, 3], 54: [20, 0, 0]
    }
  },
  kl: {
    fps: 24, hits: { 15: 83, 24: 0, 30: 0, 36: 42, 37: 83, 47: 42, 54: 42, 70: 125 }, holds: { 61: 125 },
    lock: { 9: 0, 15: 1, 75: 1, 77: 0 },
    glide: [1, 9, 80, 84],
    enemy: {
      14: [0, 0, 0], 15: [12, 0, 9], 16: [5, 0, 4], 17: [2, 0, -2], 18: [0, 0, 0], 21: [0, 0, 0, .95],
      23: [0, 0, 0, .94], 24: [0, 0, -5, .92], 25: [0, 4, -2], 26: [0, 8, 0], 27: [0, 14, 0], 28: [0, 18, 0],
      29: [0, 21, -2], 30: [0, 22, 6], 31: [0, 26, 2], 32: [0, 32, 0], 33: [0, 37, 0], 34: [0, 40, 0],
      35: [0, 41, 0], 36: [0, 42, 3], 37: [0, 42, 12], 40: [0, 42, 6], 41: [0, 41, 0], 46: [0, 41, 0],
      47: [6, 41, 10], 48: [14, 40, 6], 49: [4, 37, 2], 51: [0, 37, 0], 52: [0, 37, -4], 53: [0, 37, -2],
      54: [0, 37, -10], 55: [0, 36, -3], 56: [0, 33, 0], 58: [0, 28, 0], 60: [0, 25, 0], 61: [0, 25, 0],
      62: [0, 23, 0], 63: [0, 18, 0], 64: [0, 13, 0], 65: [0, 9, 0, .95], 66: [0, 6, 0, .94], 67: [0, 3, 0, .95],
      68: [0, 0, 0], 69: [0, 0, 0], 70: [0, 0, -4, .94], 71: [40, 10, 20], 72: [70, 14, 36], 73: [92, 8, 56],
      74: [104, 0, 76, .94], 75: [116, 0, 82], 76: [120, 0, 82], 80: [120, 0, 82], 81: [120, 0, 62],
      82: [120, 0, 40], 83: [120, 0, 18], 84: [120, 0, 4]
    }
  }
};
// A knocked-out target stays on the floor from this frame on.
const VX_KO_FRAME = { kl: 78 };

const VX_IDLE = (([ox, oy, w, h, v]) => ({
  w, h, ax: VX_FOOT[0] - ox, ay: VX_FOOT[1] - oy, src: VX_ROOT + 'loop/idle.webp?v=' + v
}))(VX_DATA.idle);
const VX_PORTRAIT = VX_ROOT + 'loop/portrait.webp?v=' + VX_DATA.portrait[2];

function vxFrames(layer, move) {
  return VX_DATA.moves[move][layer].map((entry, index) => {
    if (!entry) return null;
    const [ox, oy, w, h, v] = entry;
    return { ox, oy, w, h, src: VX_ROOT + layer + '/' + move + String(index + 1).padStart(2, '0') + '.webp?v=' + v };
  });
}

// RIFE in-betweens of the body layer (tools/build_vexor_mids.py): mid[n] sits between
// frame n and n + 1 and is shown for the second half of frame n's beat.
function vxMids(move) {
  const table = (typeof VX_MID === 'object' && VX_MID[move]) || {};
  return Object.fromEntries(Object.entries(table).map(([n, [ox, oy, w, h, v]]) => [+n, {
    ox, oy, w, h, src: VX_ROOT + 'mid/' + move + String(n).padStart(2, '0') + '.webp?v=' + v
  }]));
}

const VX_MOVES = Object.fromEntries(Object.keys(VX_NAMES).map(move => [move, {
  pose: vxFrames('pose', move),
  fx: vxFrames('fx', move),
  mid: vxMids(move)
}]));

(() => {
  const index = CHS.length;
  SPR.vexor = VX_IDLE.src;
  NHO.vexor = VX_PORTRAIT;
  HOMEAX.vexor = VX_IDLE.ax / VX_IDLE.w;
  CARDBB.vexor = [0, 1];
  const form = {
    img: 'vexor', vx: 1, w: Math.round(VX_IDLE.w * VX_UNIT), t: 'Vexor', u: 'orb',
    c1: '#f3d6de', c2: '#7a1430', sk: [VX_NAMES.dt1, VX_NAMES.dt2], ult: VX_NAMES.lk
  };
  CHS.push({ n: form.t, F: [form, { ...form }] });
  NHOM_NV[index] = 'vexor';
  NHOM.vexor = [VX_IDLE.src, VX_PORTRAIT];
  CARDS[index] = {
    src: NHO.vexor, c1: form.c1, c2: form.c2, zap: VX_COLOR, title: VX_NAMES.kl, r: .75
  };
  ganAnhThe(CARDS[index]);
})();

const vxClamp = (value, min, max) => Math.max(min, Math.min(max, value));
const vxEase = p => p * p * (3 - 2 * p);
const vxLerp = (a, b, p) => a + (b - a) * p;

function vxLayer(z) {
  const img = document.createElement('img');
  img.alt = '';
  img.draggable = false;
  img.style.cssText = 'position:absolute;pointer-events:none;max-width:none;z-index:' + z;
  return img;
}

/* Draws a cropped frame so that the cell point `anchor` (cell pixels) lands on
 * screen point (x, y) at `scale` screen px per cell px, mirrored when facing left. */
function vxPlace(img, frame, x, y, anchor, scale, direction) {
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

// Frame schedule in ms: each frame lasts one beat, a hit or hold frame first freezes.
function vxSchedule(spec, count) {
  const beat = 1000 / spec.fps;
  const holds = { ...(spec.holds || {}), ...spec.hits };
  let start = 0;
  return Array.from({ length: count }, (_, i) => {
    const hold = holds[i + 1] || 0;
    const item = { start, hold, end: start + beat + hold };
    start = item.end;
    return item;
  });
}

// Linear interpolation of keyed values (numbers or arrays) at a fractional frame.
function vxKeyed(keys, frame) {
  const marks = Object.keys(keys).map(Number).sort((a, b) => a - b);
  const mix = (a, b, p) => Array.isArray(a) ? a.map((v, j) => vxLerp(v, b[j], p)) : vxLerp(a, b, p);
  if (frame <= marks[0]) return keys[marks[0]];
  for (let i = 1; i < marks.length; i++) {
    if (frame <= marks[i]) return mix(keys[marks[i - 1]], keys[marks[i]], (frame - marks[i - 1]) / (marks[i] - marks[i - 1]));
  }
  return keys[marks.at(-1)];
}

function vxReaction(keys, frame) {
  const full = key => [key[0], key[1], key[2], key[3] ?? 1];
  return vxKeyed(Object.fromEntries(Object.entries(keys).map(([n, key]) => [n, full(key)])), frame);
}

// Opponent's visible body in #fx coordinates: centre x, ground line and height.
function vxTarget(field, enemy) {
  const img = enemy.querySelector('img') || enemy;
  const f = field.getBoundingClientRect();
  const r = img.getBoundingClientRect();
  let x = r.left - f.left + r.width / 2;
  if (typeof zhCenter === 'function') {
    try { x = zhCenter(field, enemy).x; } catch (_) { /* keep the box centre */ }
  }
  return { x, ground: r.bottom - f.top, h: r.height };
}

// Where Vexor's foot mark is at fractional frame f: home, or gliding to and from the
// spot that puts the opponent on her axis, with a slight float while she moves.
function vxFoot(spec, f, g) {
  if (!spec.glide) return g.home;
  const [inA, inB, outA, outB] = spec.glide;
  let p = 0;
  if (f > inA && f < outA) p = vxEase(vxClamp((f - inA) / (inB - inA), 0, 1));
  else if (f >= outA) p = 1 - vxEase(vxClamp((f - outA) / (outB - outA), 0, 1));
  const moving = (f > inA && f < inB) || (f > outA && f < outB);
  const float = moving ? Math.sin(Math.PI * (f < outA ? (f - inA) / (inB - inA) : (f - outA) / (outB - outA))) : 0;
  return { x: vxLerp(g.home.x, g.near.x, p), y: g.home.y - float * 10 * g.k };
}

async function vxPlay(a, t, result, kind) {
  const generation = gen;
  const live = () => generation === gen;
  const move = kind === 'hit' ? (vxNormals[a] ? 'dt2' : 'dt1') : kind === 'combo' ? 'lk' : 'kl';
  if (kind === 'hit') vxNormals[a] = !vxNormals[a];
  const clip = VX_MOVES[move];
  const spec = VX_SPEC[move];
  const schedule = vxSchedule(spec, clip.pose.length);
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
    translate: enemy.style.translate, rotate: enemy.style.rotate, scale: enemy.style.scale, origin: enemy.style.transformOrigin
  };
  let moved = false, hidden = false, damaged = false;

  const damage = () => {
    if (damaged || !live()) return;
    damaged = true;
    setHp(t, result.hp[t], room.cfg.hp);
    const point = pos(enemy);
    pop('-' + result.dmg, point.x + 18, point.y - 12, 35, '#ffe36b');
  };

  const actor = vxLayer(8);
  const effect = vxLayer(9);
  const blend = vxLayer(9);              // next effect frame fading in over the current one
  try {
    const images = [...clip.pose, ...clip.fx, ...Object.values(clip.mid)].filter(Boolean).map(frame => anhKho(frame.src));
    await Promise.all([original.decode(), ...images.map(item => item.p)]);
    if (!live() || holder.firstElementChild !== original) return;
    if (images.some(item => !item.im.naturalWidth)) throw new Error('Vexor sprite could not be decoded.');
    const bounds = field.getBoundingClientRect();
    const idle = original.getBoundingClientRect();
    const k = idle.height / VX_IDLE.h;
    const home = {
      x: idle.left - bounds.left + (direction > 0 ? VX_IDLE.ax : VX_IDLE.w - VX_IDLE.ax) * k,
      y: idle.top - bounds.top + VX_IDLE.ay * k
    };
    const target = vxTarget(field, enemy);
    const reach = (VX_AXIS - VX_FOOT[0]) * k;
    const side = direction > 0 ? bounds.width - target.x : target.x;
    const maxPush = Math.max(0, side - target.h * .28);
    const g = { k, home, near: { x: target.x - direction * reach, y: home.y } };
    const [ofx, ofy] = VX_DATA.fxOrigin;
    // Screen point of the effect cell's top-left corner for a given foot position and lock.
    const fxCorner = (foot, lock) => {
      const withHands = { x: foot.x + direction * (ofx - VX_FOOT[0]) * k, y: foot.y + (ofy - VX_FOOT[1]) * k };
      const onTarget = { x: target.x + direction * (ofx - VX_AXIS) * k, y: target.ground + (ofy - VX_FOOT[1]) * k };
      return { x: vxLerp(withHands.x, onTarget.x, lock), y: vxLerp(withHands.y, onTarget.y, lock) };
    };

    effect.style.visibility = 'hidden';
    blend.style.visibility = 'hidden';
    shout(a, VX_NAMES[move], 1);
    SFX.cast();
    vxPlace(actor, clip.pose[0], home.x, home.y, VX_FOOT, k, direction);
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
          const frame = i + 1 + vxClamp((time - slot.start - slot.hold) / beat, 0, 1);

          const koFrame = result.fatal && VX_KO_FRAME[move];
          const [push, lift, tilt, squash] = vxReaction(spec.enemy, koFrame ? Math.min(frame, koFrame) : frame);
          // Rotating about the feet would lay a felled body beside the axis; slide it back
          // by half its height so it lies across the spot where it was slammed down.
          const lying = vxClamp((Math.abs(tilt) - 30) / 50, 0, 1) * Math.sign(tilt);
          const across = -lying * Math.sin(Math.abs(tilt) * Math.PI / 180) * target.h / 2;
          enemy.style.translate = (direction * (Math.min(push * k, maxPush) + across)).toFixed(2) + 'px ' + (-lift * k).toFixed(2) + 'px';
          enemy.style.rotate = (direction * tilt).toFixed(2) + 'deg';
          enemy.style.scale = '1 ' + squash.toFixed(3);
          moved = true;

          // Second half of a beat: RIFE in-between for the body, next effect frame fading in.
          const late = vxClamp((frame - i - 1.5) * 2, 0, 1);
          const foot = vxFoot(spec, frame, g);
          const body = late > 0 && clip.mid[i + 1] || clip.pose[i];
          vxPlace(actor, body, foot.x, foot.y, VX_FOOT, k, direction);
          const corner = fxCorner(foot, vxKeyed(spec.lock, frame));
          vxPlace(effect, clip.fx[i], corner.x, corner.y, [0, 0], k, direction);
          const next = clip.fx[i + 1];
          if (late > 0 && next) {
            const ahead = fxCorner(vxFoot(spec, i + 2, g), vxKeyed(spec.lock, i + 2));
            vxPlace(blend, next, ahead.x, ahead.y, [0, 0], k, direction);
            blend.style.opacity = (late * .8).toFixed(3);
          } else vxPlace(blend, null);
          if (!whooshed && i >= 5) { whooshed = true; SFX.whoosh?.(); }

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
    console.error('Vexor animation:', error);
    damage();
  } finally {
    if (hidden && live() && holder.firstElementChild === original) hid(attacker, 0);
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
    [actor, effect, blend].forEach(img => img.remove());
    if (damaged && result.fatal && live()) showKO();
  }
}

const vxNormals = [false, false];
