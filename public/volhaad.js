/* Volhaad — kẻ cai ngục linh hồn (gói Volhaad.zip, xem tools/build_volhaad.py).
 * Every move keeps the pack's geometry: the body cell stands on Volhaad's foot mark
 * (197, 354) and the effect cell's top-left corner sits at (106, -80) of the body
 * cell, at the same scale. The pack's opponent stands on the axis x = 458 of the body
 * cell (261 px ahead of the foot), chest at y = 177.
 *
 * His chains, hooks and the crown all leave his hands and reach the target, so in
 * every move Volhaad glides in during the wind-up until the real opponent is on his
 * axis, plays the frames exactly as drawn, then glides home. The finisher adds two
 * full-stage layers in body-cell coordinates: `back` (throne, gate and executioner,
 * behind both fighters) and `front` (the executioner's hand and sword, on top).
 *
 * Effects are shown at full opacity and never cross-faded, so the art's glow is
 * exactly as painted; only the body layer gets RIFE in-betweens (tools/build_volhaad_mids.py).
 */
const VH_ROOT = '/sprites/volhaad/';
const VH_UNIT = 1.34;                       // game units per sheet pixel (like Vexor)
const VH_COLOR = '#5fc8ff';
const VH_FOOT = VH_DATA.foot;
const VH_AXIS = 458;                        // the opponent's centre line in body-cell pixels
const VH_NAMES = {
  dt1: 'Đinh Hồn!',
  dt2: 'Lệnh Quỳ!',
  lk: 'Ba Khóa Ngục Hồn!',
  kl: 'Lễ Đăng Quang Của Kẻ Chết!'
};

/* All moves run at 24 fps (one beat = 42 ms). hits: frame -> extra hold in ms ("giữ
 * thêm N nhịp"); the damage number lands on the last hit. glide: [in from, in to, out
 * from, out to] frames of the approach and the return; frames past the last one hold
 * the final pose (no effect) while he glides home. lock: frame -> 0..1, where the
 * effect cell sits: 0 = with Volhaad, 1 = on the opponent's floor (only differs while
 * he moves). enemy: frame -> [push, lift, tilt°, squash] in body-cell pixels, from the
 * chest marks in the description; push < 0 pulls toward Volhaad, tilt > 0 leans away. */
const VH_SPEC = {
  dt1: {
    fps: 24, hits: { 7: 42 },
    glide: [1, 4, 12, 17], lock: { 1: 0 },
    enemy: {
      6: [0, 0, 0], 7: [6, 0, 11], 8: [6, 0, 8], 9: [-43, 0, -5], 10: [-66, 0, -11], 11: [-66, 0, -3], 12: [-66, 0, 0]
    }
  },
  dt2: {
    fps: 24, hits: { 11: 83 },
    glide: [1, 5, 18, 23], lock: { 1: 0 },
    enemy: {
      10: [0, 0, 0], 11: [0, 0, -4, .84], 12: [0, 0, 5, .62], 13: [0, 0, 3, .62], 14: [0, 0, 0, .66],
      15: [0, 0, 0, .73], 16: [0, 0, -3, .82], 17: [0, 0, 0, .92], 18: [0, 0, 0, 1]
    }
  },
  lk: {
    fps: 24, hits: { 9: 42, 17: 42, 25: 42, 35: 83, 48: 42, 52: 83 },
    glide: [1, 5, 55, 60], lock: { 51: 0, 52: 1 },
    enemy: {
      8: [0, 0, 0], 9: [0, 0, -10, .9], 10: [0, 6, -4], 11: [0, 12, 2], 12: [0, 20, 4], 14: [0, 26, 2],
      16: [0, 30, 0], 17: [0, 33, 13, .95], 18: [-6, 35, 6], 19: [-4, 38, 3], 20: [0, 42, 0], 21: [0, 38, 0],
      22: [0, 46, 4], 24: [0, 56, 10], 25: [0, 60, -6, .95], 26: [0, 64, 0], 28: [0, 66, 2], 29: [0, 64, 0],
      31: [0, 64, 0, .96], 34: [0, 65, 0, .95], 35: [0, 66, -8, .92], 36: [0, 64, -2], 38: [0, 60, 4],
      40: [0, 56, 2], 42: [0, 49, 0], 44: [0, 40, 0], 46: [0, 22, 0], 47: [0, 18, 6], 48: [0, 12, 20, .94],
      49: [0, 6, 32], 50: [0, 2, 52], 51: [0, 0, 70], 52: [0, 0, 82, .9], 53: [0, 6, 80], 54: [0, 0, 82],
      56: [0, 0, 80], 57: [0, 0, 70], 58: [0, 0, 48], 59: [0, 0, 22], 60: [0, 0, 6]
    }
  },
  kl: {
    fps: 24, hits: { 24: 83, 35: 42, 56: 42, 78: 125 },
    glide: [1, 12, 103, 108], lock: { 1: 0 }, tail: 3,
    enemy: {
      23: [0, 0, 0], 24: [0, 0, -12, .95], 25: [0, 0, -8, .94], 26: [0, 0, 6, .9], 28: [0, 0, 4, .86],
      29: [0, 0, 3, .8], 30: [0, 4, 0, .8], 32: [0, 12, 0, .8], 34: [0, 16, 0, .8], 35: [0, 18, 6, .78],
      36: [0, 18, 1, .8], 40: [0, 18, 2, .8], 44: [0, 18, 0, .8], 55: [0, 18, 0, .8], 56: [0, 18, -6, .77],
      57: [0, 18, -10, .8], 75: [0, 18, -10, .8], 76: [0, 16, -14, .75], 77: [0, 12, -16, .7],
      78: [0, 0, -20, .62], 79: [10, 0, -40, .62], 80: [14, 0, -56, .72], 81: [16, 0, -70, .86],
      82: [18, 0, -82, .95], 83: [18, 0, -82], 102: [18, 0, -82], 105: [12, 0, -45], 108: [0, 0, -5], 111: [0, 0, 0]
    }
  }
};
// A knocked-out target stays on the floor from this frame on.
const VH_KO_FRAME = { kl: 83 };

const VH_IDLE = (([ox, oy, w, h, v]) => ({
  w, h, ax: VH_FOOT[0] - ox, ay: VH_FOOT[1] - oy, src: VH_ROOT + 'loop/idle.webp?v=' + v
}))(VH_DATA.idle);
const VH_PORTRAIT = VH_ROOT + 'loop/portrait.webp?v=' + VH_DATA.portrait[2];

function vhFrames(layer, move) {
  return (VH_DATA.moves[move][layer] || []).map((entry, index) => {
    if (!entry) return null;
    const [ox, oy, w, h, v] = entry;
    return { ox, oy, w, h, src: VH_ROOT + layer + '/' + move + String(index + 1).padStart(2, '0') + '.webp?v=' + v };
  });
}

// RIFE in-betweens of the body layer: mid[n] sits between frame n and n + 1 and is
// shown for the second half of frame n's beat.
function vhMids(move) {
  const table = (typeof VH_MID === 'object' && VH_MID[move]) || {};
  return Object.fromEntries(Object.entries(table).map(([n, [ox, oy, w, h, v]]) => [+n, {
    ox, oy, w, h, src: VH_ROOT + 'mid/' + move + String(n).padStart(2, '0') + '.webp?v=' + v
  }]));
}

const VH_MOVES = Object.fromEntries(Object.keys(VH_NAMES).map(move => [move, {
  pose: vhFrames('pose', move),
  fx: vhFrames('fx', move),
  back: vhFrames('back', move),
  front: vhFrames('front', move),
  mid: vhMids(move)
}]));

(() => {
  const index = CHS.length;
  SPR.volhaad = VH_IDLE.src;
  NHO.volhaad = VH_PORTRAIT;
  HOMEAX.volhaad = VH_IDLE.ax / VH_IDLE.w;
  CARDBB.volhaad = [0, 1];
  const form = {
    img: 'volhaad', vh: 1, w: Math.round(VH_IDLE.w * VH_UNIT), t: 'Volhaad', u: 'orb',
    c1: '#d8e6ff', c2: '#33266a', sk: [VH_NAMES.dt1, VH_NAMES.dt2], ult: VH_NAMES.lk
  };
  CHS.push({ n: form.t, F: [form, { ...form }] });
  NHOM_NV[index] = 'volhaad';
  NHOM.volhaad = [VH_IDLE.src, VH_PORTRAIT];
  CARDS[index] = {
    src: NHO.volhaad, c1: form.c1, c2: form.c2, zap: VH_COLOR, title: VH_NAMES.kl, r: .75
  };
  ganAnhThe(CARDS[index]);
})();

const vhClamp = (value, min, max) => Math.max(min, Math.min(max, value));
const vhEase = p => p * p * (3 - 2 * p);
const vhLerp = (a, b, p) => a + (b - a) * p;

function vhLayer(z) {
  const img = document.createElement('img');
  img.alt = '';
  img.draggable = false;
  img.style.cssText = 'position:absolute;pointer-events:none;max-width:none;z-index:' + z;
  return img;
}

/* Draws a cropped frame so that the cell point `anchor` (cell pixels) lands on
 * screen point (x, y) at `scale` screen px per cell px, mirrored when facing left. */
function vhPlace(img, frame, x, y, anchor, scale, direction) {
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
// `extra` beats are appended after the last drawn frame (glide home).
function vhSchedule(spec, count, extra) {
  const beat = 1000 / spec.fps;
  const holds = { ...(spec.holds || {}), ...spec.hits };
  let start = 0;
  return Array.from({ length: count + extra }, (_, i) => {
    const hold = holds[i + 1] || 0;
    const item = { start, hold, end: start + beat + hold };
    start = item.end;
    return item;
  });
}

// Linear interpolation of keyed values (numbers or arrays) at a fractional frame.
function vhKeyed(keys, frame) {
  const marks = Object.keys(keys).map(Number).sort((a, b) => a - b);
  const mix = (a, b, p) => Array.isArray(a) ? a.map((v, j) => vhLerp(v, b[j], p)) : vhLerp(a, b, p);
  if (frame <= marks[0]) return keys[marks[0]];
  for (let i = 1; i < marks.length; i++) {
    if (frame <= marks[i]) return mix(keys[marks[i - 1]], keys[marks[i]], (frame - marks[i - 1]) / (marks[i] - marks[i - 1]));
  }
  return keys[marks.at(-1)];
}

function vhReaction(keys, frame) {
  const full = key => [key[0], key[1], key[2], key[3] ?? 1];
  return vhKeyed(Object.fromEntries(Object.entries(keys).map(([n, key]) => [n, full(key)])), frame);
}

// Opponent's visible body in #fx coordinates: centre x, ground line and height.
function vhTarget(field, enemy) {
  const img = enemy.querySelector('img') || enemy;
  const f = field.getBoundingClientRect();
  const r = img.getBoundingClientRect();
  let x = r.left - f.left + r.width / 2;
  if (typeof zhCenter === 'function') {
    try { x = zhCenter(field, enemy).x; } catch (_) { /* keep the box centre */ }
  }
  return { x, ground: r.bottom - f.top, h: r.height };
}

// Where Volhaad's foot mark is at fractional frame f: home, or gliding to and from
// the spot that puts the opponent on his axis, with a slight float while moving.
function vhFoot(spec, f, g) {
  const [inA, inB, outA, outB] = spec.glide;
  let p = 0;
  if (f > inA && f < outA) p = vhEase(vhClamp((f - inA) / (inB - inA), 0, 1));
  else if (f >= outA) p = 1 - vhEase(vhClamp((f - outA) / (outB - outA), 0, 1));
  const moving = (f > inA && f < inB) || (f > outA && f < outB);
  const float = moving ? Math.sin(Math.PI * (f < outA ? (f - inA) / (inB - inA) : (f - outA) / (outB - outA))) : 0;
  return { x: vhLerp(g.home.x, g.near.x, p), y: g.home.y - float * 10 * g.k };
}

async function vhPlay(a, t, result, kind) {
  const generation = gen;
  const live = () => generation === gen;
  const move = kind === 'hit' ? (vhNormals[a] ? 'dt2' : 'dt1') : kind === 'combo' ? 'lk' : 'kl';
  if (kind === 'hit') vhNormals[a] = !vhNormals[a];
  const clip = VH_MOVES[move];
  const spec = VH_SPEC[move];
  const count = clip.pose.length;
  const extra = Math.max(0, spec.glide[3] - count) + (spec.tail || 0);
  const schedule = vhSchedule(spec, count, extra);
  const duration = schedule.at(-1).end;
  const beat = 1000 / spec.fps;
  const hitFrames = Object.keys(spec.hits).map(Number).sort((x, y) => x - y);
  const speed = SL;
  const attacker = $('#c' + a);
  const enemy = $('#c' + t);
  const holder = attacker.querySelector('.in');
  const original = holder.firstElementChild;
  const field = $('#fx');
  const cam = $('#cam');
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

  const back = vhLayer(0);               // behind both fighters (inserted before #c0)
  const actor = vhLayer(8);
  const effect = vhLayer(9);
  const front = vhLayer(10);
  try {
    const all = [...clip.pose, ...clip.fx, ...clip.back, ...clip.front, ...Object.values(clip.mid)];
    const images = all.filter(Boolean).map(frame => anhKho(frame.src));
    await Promise.all([original.decode(), ...images.map(item => item.p)]);
    if (!live() || holder.firstElementChild !== original) return;
    if (images.some(item => !item.im.naturalWidth)) throw new Error('Volhaad sprite could not be decoded.');
    const bounds = field.getBoundingClientRect();
    const idle = original.getBoundingClientRect();
    const k = idle.height / VH_IDLE.h;
    const home = {
      x: idle.left - bounds.left + (direction > 0 ? VH_IDLE.ax : VH_IDLE.w - VH_IDLE.ax) * k,
      y: idle.top - bounds.top + VH_IDLE.ay * k
    };
    const target = vhTarget(field, enemy);
    const reach = (VH_AXIS - VH_FOOT[0]) * k;
    const side = direction > 0 ? bounds.width - target.x : target.x;
    const maxPush = Math.max(0, side - target.h * .28);
    const g = { k, home, near: { x: target.x - direction * reach, y: home.y } };
    const [ofx, ofy] = VH_DATA.fxOrigin;
    // Screen point of a body-cell point (px, py) with the cell standing on Volhaad's foot
    // (lock 0) or with its axis and floor on the opponent (lock 1).
    const cellPoint = (foot, lock, px, py) => {
      const withHim = { x: foot.x + direction * (px - VH_FOOT[0]) * k, y: foot.y + (py - VH_FOOT[1]) * k };
      const onTarget = { x: target.x + direction * (px - VH_AXIS) * k, y: target.ground + (py - VH_FOOT[1]) * k };
      return { x: vhLerp(withHim.x, onTarget.x, lock), y: vhLerp(withHim.y, onTarget.y, lock) };
    };

    [back, effect, front].forEach(img => { img.style.visibility = 'hidden'; });
    shout(a, VH_NAMES[move], 1);
    SFX.cast();
    vhPlace(actor, clip.pose[0], home.x, home.y, VH_FOOT, k, direction);
    field.append(actor, effect, front);
    cam.insertBefore(back, $('#c0'));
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
          const frame = i + 1 + vhClamp((time - slot.start - slot.hold) / beat, 0, 1);
          const drawn = Math.min(i, count - 1);   // past the end: final pose, gliding home

          const koFrame = result.fatal && VH_KO_FRAME[move];
          const [push, lift, tilt, squash] = vhReaction(spec.enemy, koFrame ? Math.min(frame, koFrame) : frame);
          // Rotating about the feet would lay a felled body beside the axis; slide it back
          // by half its height so it lies across the spot where it was slammed down.
          const lying = vhClamp((Math.abs(tilt) - 30) / 50, 0, 1) * Math.sign(tilt);
          const across = -lying * Math.sin(Math.abs(tilt) * Math.PI / 180) * target.h / 2;
          enemy.style.translate = (direction * (Math.min(push * k, maxPush) + across)).toFixed(2) + 'px ' + (-lift * k).toFixed(2) + 'px';
          enemy.style.rotate = (direction * tilt).toFixed(2) + 'deg';
          enemy.style.scale = '1 ' + squash.toFixed(3);
          moved = true;

          // Second half of a beat: RIFE in-between for the body. Effects stay as painted.
          const late = i < count - 1 && frame - i - 1 >= .5;
          const foot = vhFoot(spec, frame, g);
          const body = late && clip.mid[i + 1] || clip.pose[drawn];
          vhPlace(actor, body, foot.x, foot.y, VH_FOOT, k, direction);
          const lock = vhKeyed(spec.lock, frame);
          const corner = cellPoint(foot, lock, ofx, ofy);
          vhPlace(effect, i < count ? clip.fx[i] : null, corner.x, corner.y, [0, 0], k, direction);
          // Throne, gate and sword belong to the opponent's spot.
          const origin = cellPoint(foot, 1, 0, 0);
          vhPlace(back, i < count ? clip.back[i] : null, origin.x, origin.y, [0, 0], k, direction);
          vhPlace(front, i < count ? clip.front[i] : null, origin.x, origin.y, [0, 0], k, direction);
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
    console.error('Volhaad animation:', error);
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
    [back, actor, effect, front].forEach(img => img.remove());
    if (damaged && result.fatal && live()) showKO();
  }
}

const vhNormals = [false, false];
