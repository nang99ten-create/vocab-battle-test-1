/* Levi Hydrosmind — pháp sư nước tứ thức (gói Phap-Su-Nuoc-Tu-Thuc.zip, xem tools/build_levi.py).
 * Every move is two layers that keep the pack's geometry: the body cell stands on
 * Levi's foot mark (224, 353); the effect cell is placed by the anchor points of
 * the move description (cell pixels from the cell's top-left corner), at a width
 * given in H, Levi's standing height on screen. Frames step at the move's fps and
 * the described hit-stops freeze both layers and the opponent.
 */
const LH_ROOT = '/sprites/levi-hydrosmind/';
const LH_UNIT = 1.22;                       // game units per sheet pixel (idle ≈ 385 units tall)
const LH_COLOR = '#9fe3ff';
const LH_GROUND = LH_DATA.foot[1];
const LH_TOP = 45;                          // head top of the standing pose in sheet pixels
const LH_NAMES = {
  dt1: 'Nhất Điểm Xuyên Tâm!',
  dt2: 'Chiết Lãng!',
  lk: 'Thiên Kính Hồi Lưu!',
  kl: 'Thiên Hải Đảo Huyền!'
};

/* fps per move. hits: frame -> extra hold in ms (damage lands on the last hit).
 * holds: freeze without a hit. enemy: frame -> [push, lift, tilt°, squash] with
 * push and lift in opponent heights; keys are interpolated between frames. */
const LH_SPEC = {
  dt1: {
    fps: 24, hits: { 8: 30 },
    enemy: { 7: [0, 0, 0], 8: [.03, 0, 6], 9: [.07, 0, 4], 10: [.08, 0, 1], 11: [.08, 0, 0], 12: [.08, 0, 0] }
  },
  dt2: {
    fps: 20, hits: { 7: 40 },
    enemy: { 6: [0, 0, 0], 7: [.01, .12, -4], 8: [.02, .14, 8], 9: [.03, .08, 5], 10: [.03, 0, 2], 11: [.03, 0, 0], 12: [.03, 0, 0] }
  },
  lk: {
    fps: 22, hits: { 10: 0, 16: 0, 23: 25, 28: 0, 32: 0, 36: 35, 44: 55 },
    enemy: {
      9: [0, 0, 0], 10: [.02, 0, 6], 11: [.03, 0, 3], 12: [.03, 0, 1], 15: [.03, 0, 0],
      16: [.04, .04, 4], 17: [.045, .02, 7], 18: [.05, 0, 2], 22: [.05, 0, 0],
      23: [.05, .15, -4], 24: [.05, .35, -6], 25: [.05, .5, -4], 26: [.05, .6, 0], 27: [.05, .62, 2],
      28: [.07, .48, 10], 29: [.07, .46, 8], 31: [.07, .45, 4], 32: [.05, .3, -10], 33: [.05, .25, -6],
      35: [.05, .15, -2], 36: [.05, 0, 0, .82], 43: [.05, 0, 0, .86], 44: [.12, 0, 14, 1],
      45: [.22, 0, 10, 1], 46: [.26, 0, 4, 1], 47: [.28, 0, 0, 1], 48: [.28, 0, 0, 1]
    }
  },
  kl: {
    fps: 20, hits: { 20: 45, 36: 95 }, holds: { 31: 65 },
    enemy: {
      18: [0, 0, 0], 19: [0, .03, 0], 20: [0, .35, 0], 21: [0, .55, 0], 22: [0, .6, 0], 24: [0, .55, 0],
      29: [0, .55, 0], 30: [0, .65, 0], 31: [0, .66, 0], 32: [0, .45, 0], 33: [0, .3, 0],
      34: [0, .05, 0], 35: [0, 0, 0, .88], 36: [0, 0, 24, .7], 43: [0, 0, 24, .7], 48: [0, 0, 0, 1]
    }
  }
};

// Where the water drop sits in the body cell before it is flicked (Nhất Điểm Xuyên Tâm 01–08).
const LH_DT1_DROP = [[268, 118], [305, 152], [328, 146], [281, 140], [318, 132], [306, 142], [376, 158], [402, 172]];
// The open page in front of Levi while the two drops split (Thiên Kính Hồi Lưu 01–06).
const LH_LK_PAGE = [[265, 118], [262, 140], [262, 150], [250, 150], [262, 152], [262, 158]];

const LH_IDLE = (([ox, oy, w, h, v]) => ({
  w, h, ax: LH_DATA.foot[0] - ox, ay: LH_DATA.foot[1] - oy, src: LH_ROOT + 'loop/idle.webp?v=' + v
}))(LH_DATA.idle);
const LH_PORTRAIT = LH_ROOT + 'loop/portrait.webp?v=' + LH_DATA.portrait[2];

function lhFrames(layer, move) {
  return LH_DATA.moves[move][layer].map((entry, index) => {
    if (!entry) return null;
    const [ox, oy, w, h, v, cw, ch] = entry;
    return {
      ox, oy, w, h, cw, ch,
      src: LH_ROOT + layer + '/' + move + String(index + 1).padStart(2, '0') + '.webp?v=' + v
    };
  });
}

// RIFE in-betweens of the body layer (tools/build_levi_mids.py): mid[n] sits between
// frame n and n + 1 and is shown for the second half of frame n's beat.
function lhMids(move) {
  const table = (typeof LH_MID === 'object' && LH_MID[move]) || {};
  return Object.fromEntries(Object.entries(table).map(([n, [ox, oy, w, h, v]]) => [+n, {
    ox, oy, w, h, src: LH_ROOT + 'mid/' + move + String(n).padStart(2, '0') + '.webp?v=' + v
  }]));
}

const LH_MOVES = Object.fromEntries(Object.keys(LH_NAMES).map(move => [move, {
  pose: lhFrames('pose', move),
  fx: lhFrames('fx', move),
  mid: lhMids(move)
}]));

(() => {
  const index = CHS.length;
  SPR.levi = LH_IDLE.src;
  NHO.levi = LH_PORTRAIT;
  HOMEAX.levi = LH_IDLE.ax / LH_IDLE.w;
  CARDBB.levi = [0, 1];
  const form = {
    img: 'levi', lh: 1, w: Math.round(LH_IDLE.w * LH_UNIT), t: 'Levi Hydrosmind', u: 'orb',
    c1: '#e6f6ff', c2: '#3c8fd0', sk: [LH_NAMES.dt1, LH_NAMES.dt2], ult: LH_NAMES.lk
  };
  CHS.push({ n: form.t, F: [form, { ...form }] });
  NHOM_NV[index] = 'levi-hydrosmind';
  NHOM['levi-hydrosmind'] = [LH_IDLE.src, LH_PORTRAIT];
  CARDS[index] = {
    src: NHO.levi, c1: form.c1, c2: form.c2, zap: LH_COLOR, title: LH_NAMES.kl, r: .75
  };
  ganAnhThe(CARDS[index]);
})();

const lhClamp = (value, min, max) => Math.max(min, Math.min(max, value));
const lhEase = p => p * p * (3 - 2 * p);
const lhLerp = (a, b, p) => a + (b - a) * p;
const lhMix = (a, b, p) => ({ x: lhLerp(a.x, b.x, p), y: lhLerp(a.y, b.y, p) });

function lhLayer(z) {
  const img = document.createElement('img');
  img.alt = '';
  img.draggable = false;
  img.style.cssText = 'position:absolute;pointer-events:none;max-width:none;z-index:' + z;
  return img;
}

/* Draws a cropped frame so that the cell point `anchor` (cell pixels) lands on
 * screen point (x, y) at `scale` screen px per cell px, mirrored when facing left. */
function lhPlace(img, frame, x, y, anchor, scale, direction) {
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
function lhSchedule(spec, count) {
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

// Interpolates the keyed reaction [push, lift, tilt, squash] at a fractional frame.
function lhReaction(keys, frame) {
  const marks = Object.keys(keys).map(Number).sort((a, b) => a - b);
  const full = key => [key[0], key[1], key[2], key[3] ?? 1];
  if (frame <= marks[0]) return full(keys[marks[0]]);
  for (let i = 1; i < marks.length; i++) {
    if (frame <= marks[i]) {
      const a = full(keys[marks[i - 1]]), b = full(keys[marks[i]]);
      const p = (frame - marks[i - 1]) / (marks[i] - marks[i - 1]);
      return a.map((value, j) => lhLerp(value, b[j], p));
    }
  }
  return full(keys[marks.at(-1)]);
}

// Opponent's visible body in #fx coordinates: centre x, ground line and height.
function lhTarget(field, enemy) {
  const img = enemy.querySelector('img') || enemy;
  const f = field.getBoundingClientRect();
  const r = img.getBoundingClientRect();
  let x = r.left - f.left + r.width / 2;
  if (typeof zhCenter === 'function') {
    try { x = zhCenter(field, enemy).x; } catch (_) { /* keep the box centre */ }
  }
  return { x, ground: r.bottom - f.top, h: r.height };
}

/* Per-move placement. For frame n (1-based) at fractional frame f (n <= f < n + 1)
 * each returns where Levi's foot mark goes and how the effect cell is drawn:
 * { foot, fx: { at, anchor, width } }. Positions move continuously with f so the
 * beam, the jump and the flight glide between drawn frames instead of stepping.
 * `g` holds the fight geometry measured when the move starts. */
const lhKeyed = (keys, f) => {
  const marks = Object.keys(keys).map(Number).sort((a, b) => a - b);
  if (f <= marks[0]) return keys[marks[0]];
  for (let i = 1; i < marks.length; i++) {
    if (f <= marks[i]) return lhLerp(keys[marks[i - 1]], keys[marks[i]], (f - marks[i - 1]) / (marks[i] - marks[i - 1]));
  }
  return keys[marks.at(-1)];
};
const LH_STAGE = {
  dt1(n, f, g) {
    const finger = g.body(LH_DT1_DROP[5]);
    const width = lhLerp(.75, 1.4, lhClamp((f - 5) / 3, 0, 1)) * g.H;
    let fx;
    if (n <= 5) {
      // The drop rides on the hand, sliding between the drawn hand positions.
      const a = LH_DT1_DROP[n - 1], b = LH_DT1_DROP[Math.min(n, 4)];
      const p = n < 5 ? f - n : 0;
      fx = { at: g.body([lhLerp(a[0], b[0], p), lhLerp(a[1], b[1], p)]), anchor: [256, 256], width };
    } else if (n <= 7) {
      // The beam tip runs from the fingers to the chest: 1/3 of the way at 06, 3/4 at 07, there at 08.
      const travel = lhKeyed({ 6: 1 / 3, 7: 3 / 4, 8: 1 }, f);
      fx = { at: lhMix(finger, g.chest, travel), anchor: [n === 6 ? 160 : 310, 256], width };
    } else fx = { at: g.chest, anchor: [256, 256], width };
    return { foot: g.home, fx };
  },
  dt2(n, f, g) {
    return { foot: g.home, fx: { at: g.hip, anchor: [340, 293], width: 1.45 * g.H } };
  },
  lk(n, f, g) {
    // Jump arc of the foot mark: up from 24 to 0.48H at 29, back on the floor at 34.
    let hop = 0;
    if (f > 24 && f <= 29) hop = Math.sin((f - 24) / 5 * Math.PI / 2);
    else if (f > 29 && f < 34) hop = Math.cos((f - 29) / 5 * Math.PI / 2);
    const foot = { x: g.home.x, y: g.home.y - hop * .48 * g.H };
    let at;
    if (n <= 6) {
      const a = LH_LK_PAGE[n - 1], b = LH_LK_PAGE[Math.min(n, 5)];
      const page = g.body([lhLerp(a[0], b[0], f - n), lhLerp(a[1], b[1], f - n)]);
      at = lhMix(page, g.waist, lhEase(lhClamp((f - 1) / 6, 0, 1)));
    } else if (n < 44) at = g.enemyMid();
    else at = g.burst || (g.burst = g.enemyMid());
    const width = (n <= 6 ? lhLerp(1, 1.6, lhClamp((f - 1) / 6, 0, 1)) : 1.6) * g.H;
    return { foot, fx: { at, anchor: [256, 256], width } };
  },
  kl(n, f, g) {
    // Levi rises from 20 to 0.75H (27–29), dives at the landing point from 30 and
    // plants the scroll tip (335, 344) on it at 36, then floats home over 43–48.
    const air = { x: g.home.x, y: g.home.y - .75 * g.H };
    const planted = { x: g.land.x - g.dir * (335 - LH_DATA.foot[0]) * g.k, y: g.land.y + (LH_GROUND - 344) * g.k };
    let foot = g.home;
    if (f >= 20 && f < 30) foot = lhMix(g.home, air, lhEase(lhClamp((f - 20) / 7, 0, 1)));
    else if (f >= 30 && f < 36) foot = lhMix(air, planted, ((f - 30) / 6) ** 1.6);
    else if (f >= 36 && f < 43) foot = planted;
    else if (f >= 43) foot = lhMix(planted, g.home, lhEase(lhClamp((f - 43) / 5, 0, 1)));
    let fx;
    if (n <= 9) fx = { at: g.land, anchor: [256, 382], width: 1.58 * g.H };
    else if (n <= 42) fx = { at: g.land, anchor: [960, n >= 36 ? 762 : 742], width: 5.6 * g.H };
    else fx = { at: g.land, anchor: [256, 382], width: 1.45 * g.H };
    return { foot, fx };
  }
};

async function lhPlay(a, t, result, kind) {
  const generation = gen;
  const live = () => generation === gen;
  const move = kind === 'hit' ? (lhNormals[a] ? 'dt2' : 'dt1') : kind === 'combo' ? 'lk' : 'kl';
  if (kind === 'hit') lhNormals[a] = !lhNormals[a];
  const clip = LH_MOVES[move];
  const spec = LH_SPEC[move];
  const schedule = lhSchedule(spec, clip.pose.length);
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

  // The finisher's sea is drawn behind Levi so his scroll lock stays readable.
  const actor = lhLayer(move === 'kl' ? 10 : 8);
  const effect = lhLayer(9);
  const blend = lhLayer(9);              // next effect frame fading in over the current one
  try {
    const images = [...clip.pose, ...clip.fx, ...Object.values(clip.mid)].filter(Boolean).map(frame => anhKho(frame.src));
    await Promise.all([original.decode(), ...images.map(item => item.p)]);
    if (!live() || holder.firstElementChild !== original) return;
    if (images.some(item => !item.im.naturalWidth)) throw new Error('Levi Hydrosmind sprite could not be decoded.');
    const bounds = field.getBoundingClientRect();
    const idle = original.getBoundingClientRect();
    const k = idle.height / LH_IDLE.h;
    const home = {
      x: idle.left - bounds.left + (direction > 0 ? LH_IDLE.ax : LH_IDLE.w - LH_IDLE.ax) * k,
      y: idle.top - bounds.top + LH_IDLE.ay * k
    };
    const target = lhTarget(field, enemy);
    const side = direction > 0 ? bounds.width - target.x : target.x;
    const maxPush = Math.max(0, side - target.h * .28);
    let reaction = [0, 0, 0, 1];
    const g = {
      k, dir: direction, home, H: (LH_GROUND - LH_TOP) * k,
      body: ([x, y]) => ({ x: home.x + direction * (x - LH_DATA.foot[0]) * k, y: home.y + (y - LH_GROUND) * k }),
      chest: { x: target.x, y: target.ground - .63 * target.h },
      hip: { x: target.x, y: target.ground - .45 * target.h },
      waist: { x: target.x, y: target.ground - .5 * target.h },
      land: { x: target.x, y: target.ground },
      enemyMid: () => ({
        x: target.x + direction * Math.min(reaction[0] * target.h, maxPush),
        y: target.ground - (reaction[1] + .5 * reaction[3]) * target.h
      })
    };

    effect.style.visibility = 'hidden';
    blend.style.visibility = 'hidden';
    shout(a, LH_NAMES[move], 1);
    SFX.cast();
    lhPlace(actor, clip.pose[0], home.x, home.y, LH_DATA.foot, k, direction);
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
          const frame = i + 1 + lhClamp((time - slot.start - slot.hold) / beat, 0, 1);

          reaction = lhReaction(spec.enemy, frame);
          if (result.fatal && move === 'kl' && frame > 43) reaction = lhReaction(spec.enemy, 43);
          const [push, lift, tilt, squash] = reaction;
          enemy.style.translate = (direction * Math.min(push * target.h, maxPush)).toFixed(2) + 'px ' + (-lift * target.h).toFixed(2) + 'px';
          enemy.style.rotate = (direction * tilt).toFixed(2) + 'deg';
          enemy.style.scale = '1 ' + squash.toFixed(3);
          moved = true;

          // Second half of a beat: RIFE in-between for the body, next effect frame fading in.
          const late = lhClamp((frame - i - 1.5) * 2, 0, 1);
          const place = LH_STAGE[move](i + 1, frame, g);
          const body = late > 0 && clip.mid[i + 1] || clip.pose[i];
          lhPlace(actor, body, place.foot.x, place.foot.y, LH_DATA.foot, k, direction);
          const cell = clip.fx[i];
          if (cell) lhPlace(effect, cell, place.fx.at.x, place.fx.at.y, place.fx.anchor, place.fx.width / cell.cw, direction);
          else lhPlace(effect, null);
          const next = clip.fx[i + 1];
          if (late > 0 && next && (!cell || next.cw === cell.cw)) {
            const ahead = LH_STAGE[move](i + 2, i + 2, g).fx;
            lhPlace(blend, next, ahead.at.x, ahead.at.y, ahead.anchor, ahead.width / next.cw, direction);
            blend.style.opacity = (late * .8).toFixed(3);
          } else lhPlace(blend, null);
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
    console.error('Levi Hydrosmind animation:', error);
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

const lhNormals = [false, false];
