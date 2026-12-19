/* Steelwie — Hợp Kim Bách Biến, kẻ điều khiển kim loại (gói Steelwie-HopKimBachBien.zip,
 * xem tools/build_steelwie.py).
 *
 * Steelwie never walks: he stands on his foot mark and moves metal with his hands. His
 * floating weapon changes shape between a greatsword (K, kiếm) and a double axe (R, rìu):
 * Normal 1 throws the sword and brings it back as an axe, Normal 2 throws the axe and brings
 * it back as a sword, and the combo / finisher open from whichever weapon he holds and end
 * on the sword. The idle image shows the weapon he currently holds.
 *
 * Geometry: the pack draws weapons and effects on a 1920x960 stage at the body cell's scale,
 * with the body cell's corner at (297, 475). The pack's opponent stands much further away
 * than in the game, so every weapon/effect piece carries a lock L (0 = stays with Steelwie,
 * 1 = moves with the opponent) and is shifted by L * S, where S is the gap between the pack's
 * target and the real one. Wide pieces (magnetic tethers) have a lock at each end and are
 * squeezed horizontally so they still join his hand to the weapon. TAM impacts sit on the
 * opponent. Effects are shown at full opacity, exactly as painted; only the body gets RIFE
 * in-betweens (tools/build_steelwie_mids.py).
 */
const SW_ROOT = '/sprites/steelwie/';
const SW_UNIT = 1.34;                        // game units per sheet pixel (like Vexor, Volhaad)
const SW_COLOR = '#9fd8ff';
const SW_FOOT = SW_DATA.foot;
const SW_BIG = SW_DATA.big;                  // stage image corner in body-cell pixels
const SW_NAMES = {
  dt1: 'Kiếm Từ Phi Hành!',
  dt2: 'Rìu Thép Bổ Trời!',
  lk: 'Vạn Kiếm Luân Hồi!',
  kl: 'Quan Tài Hợp Kim!'
};

/* 24 fps. hits: frame -> extra hold (ms); dmg: the frame that lands the damage.
 * enemy: frame -> [push, lift, tilt°, squash] in body-cell px (push > 0 = away from Steelwie).
 * hide: [from, to] frames over which the opponent fades out (sealed in the coffin).
 * next: the weapon he holds after the move. */
const SW_SPEC = {
  dt1: {
    hits: { 9: 83 }, dmg: 9, next: 'R',
    enemy: { 8: [0, 0, 0], 9: [10, 0, 9], 10: [16, 0, 12], 12: [12, 0, 5], 15: [0, 0, 0] }
  },
  dt2: {
    hits: { 10: 83 }, dmg: 10, next: 'K',
    enemy: { 9: [0, 0, 0], 10: [4, 0, -5, .86], 11: [10, 0, 6, .92], 13: [6, 0, 2], 16: [0, 0, 0] }
  },
  lk: {
    hits: { 11: 42, 13: 42, 15: 42, 17: 42, 19: 42, 34: 42, 36: 42, 38: 42, 40: 125 }, dmg: 40, next: 'K',
    enemy: {
      10: [0, 0, 0], 11: [8, 0, 7], 12: [5, 0, 2], 13: [12, 0, -6], 14: [9, 0, -1], 15: [16, 0, 8], 16: [13, 0, 2],
      17: [20, 0, -7], 18: [16, 0, 0], 19: [24, 0, 10], 21: [20, 0, 4], 24: [14, 0, 0], 33: [14, 0, 0],
      34: [18, 0, -6, .96], 35: [16, 0, 3], 36: [22, 0, -7, .95], 37: [20, 0, 3], 38: [26, 0, -8, .95],
      39: [24, 0, 4], 40: [34, 0, 14, .9], 42: [30, 0, 8], 46: [10, 0, 2], 48: [0, 0, 0]
    }
  },
  kl: {
    hits: { 12: 83, 18: 42, 28: 42, 37: 167, 45: 83 }, dmg: 37, next: 'K', hide: [11, 12], tail: 6,
    enemy: { 8: [0, 0, 0], 10: [0, 0, -4], 11: [0, 0, -6, .97], 12: [0, 0, 0, .95] }
  }
};

const swIdle = weapon => (([ox, oy, w, h, v]) => ({
  w, h, ax: SW_FOOT[0] - ox, ay: SW_FOOT[1] - oy, src: SW_ROOT + 'loop/idle-' + weapon.toLowerCase() + '.webp?v=' + v
}))(SW_DATA.idle[weapon]);
const SW_IDLE = { K: swIdle('K'), R: swIdle('R') };
const SW_PORTRAIT = SW_ROOT + 'loop/portrait.webp?v=' + SW_DATA.portrait[2];

const swPieces = (list, stem) => (list || []).map(([ox, oy, w, h, v, ll, lr], j) => ({
  ox, oy, w, h, ll, lr, src: SW_ROOT + 'fx/' + stem + j + '.webp?v=' + v
}));

const SW_MOVES = Object.fromEntries(Object.keys(SW_NAMES).map(move => {
  const m = SW_DATA.moves[move];
  const nn = i => move + String(i + 1).padStart(2, '0');
  const variant = weapon => Object.fromEntries(Object.entries(m.var[weapon] || {}).map(([n, [vk, fx]]) => {
    const stem = move + String(n).padStart(2, '0') + weapon.toLowerCase();
    return [+n, { vk: swPieces(vk, stem + 'v'), fx: swPieces(fx, stem + 'f') }];
  }));
  const mids = (typeof SW_MID === 'object' && SW_MID[move]) || {};
  return [move, {
    target: m.target,
    pose: m.pose.map((e, i) => e && { ox: e[0], oy: e[1], w: e[2], h: e[3], src: SW_ROOT + 'pose/' + nn(i) + '.webp?v=' + e[4] }),
    vk: m.vk.map((list, i) => swPieces(list, nn(i) + 'v')),
    fx: m.fx.map((list, i) => swPieces(list, nn(i) + 'f')),
    tam: m.tam.map((e, i) => e ? [{ ox: e[0], oy: e[1], w: e[2], h: e[3], ll: 1, lr: 1, src: SW_ROOT + 'fx/' + nn(i) + 't.webp?v=' + e[4] }] : []),
    var: { K: variant('K'), R: variant('R') },
    mid: Object.fromEntries(Object.entries(mids).map(([n, [ox, oy, w, h, v]]) => [+n, {
      ox, oy, w, h, src: SW_ROOT + 'mid/' + move + String(n).padStart(2, '0') + '.webp?v=' + v
    }]))
  }];
}));

(() => {
  const index = CHS.length;
  const idle = SW_IDLE.K;
  SPR.steelwie = idle.src;
  NHO.steelwie = SW_PORTRAIT;
  HOMEAX.steelwie = idle.ax / idle.w;
  CARDBB.steelwie = [0, 1];
  const form = {
    img: 'steelwie', sw: 1, w: Math.round(idle.w * SW_UNIT), t: 'Steelwie', u: 'orb',
    c1: '#e4ecf5', c2: '#1d2433', sk: [SW_NAMES.dt1, SW_NAMES.dt2], ult: SW_NAMES.lk
  };
  CHS.push({ n: form.t, F: [form, { ...form }] });
  NHOM_NV[index] = 'steelwie';
  NHOM.steelwie = [SW_IDLE.K.src, SW_IDLE.R.src, SW_PORTRAIT];
  CARDS[index] = { src: NHO.steelwie, c1: form.c1, c2: form.c2, zap: SW_COLOR, title: SW_NAMES.kl, r: .75 };
  ganAnhThe(CARDS[index]);
})();

const swClamp = (value, min, max) => Math.max(min, Math.min(max, value));
const swLerp = (a, b, p) => a + (b - a) * p;

function swKeyed(keys, frame) {
  const marks = Object.keys(keys).map(Number).sort((a, b) => a - b);
  const full = k => [k[0], k[1], k[2], k[3] ?? 1];
  if (frame <= marks[0]) return full(keys[marks[0]]);
  for (let i = 1; i < marks.length; i++) {
    if (frame <= marks[i]) {
      const a = full(keys[marks[i - 1]]), b = full(keys[marks[i]]);
      const p = (frame - marks[i - 1]) / (marks[i] - marks[i - 1]);
      return a.map((v, j) => swLerp(v, b[j], p));
    }
  }
  return full(keys[marks.at(-1)]);
}

// Effects get class xf (no stage filter: colours exactly as painted); the body keeps the
// same filter as the idle image so the two match.
function swImg(z, effect = true) {
  const img = document.createElement('img');
  img.alt = '';
  img.draggable = false;
  if (effect) img.className = 'xf';
  img.style.cssText = 'position:absolute;pointer-events:none;max-width:none;z-index:' + z;
  return img;
}

// A pool of <img> for one layer: show exactly the pieces of the current frame.
function swPool(z) {
  const items = [];
  return {
    items,
    show(pieces, place) {
      while (items.length < pieces.length) { const img = swImg(z); items.push(img); $('#fx').append(img); }
      items.forEach((img, j) => {
        const piece = pieces[j];
        if (!piece) { img.style.visibility = 'hidden'; return; }
        img.style.visibility = '';
        if (img.getAttribute('src') !== piece.src) img.src = piece.src;
        place(img, piece);
      });
    },
    remove() { items.forEach(img => img.remove()); }
  };
}

// Opponent's visible body in #fx coordinates.
function swTarget(field, enemy) {
  const img = enemy.querySelector('img') || enemy;
  const f = field.getBoundingClientRect();
  const r = img.getBoundingClientRect();
  let x = r.left - f.left + r.width / 2;
  if (typeof zhCenter === 'function') {
    try { x = zhCenter(field, enemy).x; } catch (_) { /* keep the box centre */ }
  }
  return { x, ground: r.bottom - f.top, h: r.height };
}

function swSchedule(spec, count) {
  const beat = 1000 / 24;
  let start = 0;
  return Array.from({ length: count + (spec.tail || 0) }, (_, i) => {
    const hold = spec.hits[i + 1] || 0;
    const item = { start, hold, end: start + beat + hold };
    start = item.end;
    return item;
  });
}

async function swPlay(a, t, result, kind) {
  const generation = gen;
  const live = () => generation === gen;
  const attacker = $('#c' + a);
  const enemy = $('#c' + t);
  const holder = attacker.querySelector('.in');
  const original = holder.firstElementChild;
  const weapon = /idle-r\.webp/.test(original.getAttribute('src') || '') ? 'R' : 'K';
  const move = kind === 'hit' ? (weapon === 'K' ? 'dt1' : 'dt2') : kind === 'combo' ? 'lk' : 'kl';
  const clip = SW_MOVES[move];
  const spec = SW_SPEC[move];
  const count = clip.pose.length;
  const schedule = swSchedule(spec, count);
  const duration = schedule.at(-1).end;
  const beat = 1000 / 24;
  const hitFrames = Object.keys(spec.hits).map(Number).sort((x, y) => x - y);
  const speed = SL;
  const field = $('#fx');
  const direction = a === 0 ? 1 : -1;
  const before = {
    translate: enemy.style.translate, rotate: enemy.style.rotate, scale: enemy.style.scale,
    origin: enemy.style.transformOrigin, opacity: enemy.style.opacity
  };
  // Frames 1..4 of the combo / finisher come in a sword and an axe version.
  const layer = (name, i) => (clip.var[weapon][i + 1] || {})[name] || clip[name][i] || [];
  let moved = false, hidden = false, damaged = false, sealed = false;

  const damage = () => {
    if (damaged || !live()) return;
    damaged = true;
    setHp(t, result.hp[t], room.cfg.hp);
    const point = pos(enemy);
    pop('-' + result.dmg, point.x + 18, point.y - 12, 35, '#ffe36b');
  };

  const actor = swImg(8, false);
  const fxPool = swPool(9), vkPool = swPool(10), tamPool = swPool(11);
  try {
    const frames = [...clip.pose, ...Object.values(clip.mid), ...clip.vk.flat(), ...clip.fx.flat(), ...clip.tam.flat(),
      ...Object.values(clip.var[weapon]).flatMap(v => [...v.vk, ...v.fx]), SW_IDLE[spec.next]];
    const images = frames.filter(Boolean).map(frame => anhKho(frame.src));
    await Promise.all([original.decode(), ...images.map(item => item.p)]);
    if (!live() || holder.firstElementChild !== original) return;
    if (images.some(item => !item.im.naturalWidth)) throw new Error('Steelwie sprite could not be decoded.');
    const bounds = field.getBoundingClientRect();
    const box = original.getBoundingClientRect();
    const idle = SW_IDLE[weapon];
    const k = box.height / idle.h;
    const home = {
      x: box.left - bounds.left + (direction > 0 ? idle.ax : idle.w - idle.ax) * k,
      y: box.top - bounds.top + idle.ay * k
    };
    const target = swTarget(field, enemy);
    const footBig = [SW_FOOT[0] - SW_BIG[0], SW_FOOT[1] - SW_BIG[1]];
    // S: how far the pack's target must move to sit on the real one; V: chest height fix.
    const S = (clip.target[0] - footBig[0]) * k - direction * (target.x - home.x);
    const V = (target.ground - target.h * .62) - (home.y + (clip.target[1] - footBig[1]) * k);
    const side = direction > 0 ? bounds.width - target.x : target.x;
    const maxPush = Math.max(0, side - target.h * .28);

    const placeBody = (img, frame) => {
      const left = direction < 0 ? frame.ox + frame.w - SW_FOOT[0] : SW_FOOT[0] - frame.ox;
      img.style.width = frame.w * k + 'px';
      img.style.height = frame.h * k + 'px';
      img.style.left = home.x - left * k + 'px';
      img.style.top = home.y - (SW_FOOT[1] - frame.oy) * k + 'px';
      img.style.scale = direction + ' 1';
    };
    const placePiece = (img, p) => {
      const x0 = p.ox + SW_BIG[0] - SW_FOOT[0], x1 = x0 + p.w;
      const a0 = home.x + direction * (x0 * k - p.ll * S);
      const a1 = home.x + direction * (x1 * k - p.lr * S);
      const width = Math.max(Math.abs(a1 - a0), p.w * k * .2);
      img.style.width = width + 'px';
      img.style.height = p.h * k + 'px';
      img.style.left = (direction > 0 ? a0 : a0 - width) + 'px';
      img.style.top = home.y + (p.oy + SW_BIG[1] - SW_FOOT[1]) * k + (p.ll + p.lr) / 2 * V + 'px';
      img.style.scale = direction + ' 1';
    };

    shout(a, SW_NAMES[move], 1);
    SFX.cast();
    actor.src = clip.pose[0].src;
    placeBody(actor, clip.pose[0]);
    field.append(actor);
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
          const frame = i + 1 + swClamp((time - slot.start - slot.hold) / beat, 0, 1);
          const drawn = Math.min(i, count - 1);

          if (!sealed) {
            const [push, lift, tilt, squash] = swKeyed(spec.enemy, frame);
            enemy.style.translate = (direction * Math.min(push * k, maxPush)).toFixed(2) + 'px ' + (-lift * k).toFixed(2) + 'px';
            enemy.style.rotate = (direction * tilt).toFixed(2) + 'deg';
            enemy.style.scale = '1 ' + squash.toFixed(3);
            moved = true;
          }
          if (spec.hide) {
            const fade = swClamp((frame - spec.hide[0]) / (spec.hide[1] - spec.hide[0]), 0, 1);
            enemy.style.opacity = String(1 - fade);
            sealed = fade >= 1;
          }

          // Second half of a beat: RIFE in-between for the body. Weapons and effects stay as painted.
          const late = i < count - 1 && frame - i - 1 >= .5;
          const body = late && clip.mid[i + 1] || clip.pose[drawn];
          if (actor.getAttribute('src') !== body.src) actor.src = body.src;
          placeBody(actor, body);
          const inside = i < count;
          fxPool.show(inside ? layer('fx', i) : [], placePiece);
          vkPool.show(inside ? layer('vk', i) : [], placePiece);
          tamPool.show(inside ? clip.tam[i] : [], placePiece);
          if (!whooshed && i >= 4) { whooshed = true; SFX.whoosh?.(); }

          while (nextHit < hitFrames.length && i + 1 >= hitFrames[nextHit]) {
            const n = hitFrames[nextHit];
            nextHit++;
            if (n === spec.dmg && kind !== 'hit') SFX.boom?.(); else SFX.hit();
            if (spec.hits[n]) hitStop(spec.hits[n] * speed, enemy);
            if (n === spec.dmg) damage();
          }
          if (time >= duration) return resolve();
          requestAnimationFrame(render);
        } catch (error) {
          reject(error);
        }
      };
      requestAnimationFrame(render);
    });
    if (live() && holder.firstElementChild === original) original.src = SW_IDLE[spec.next].src;
  } catch (error) {
    if (!live()) return;
    console.error('Steelwie animation:', error);
    damage();
  } finally {
    if (hidden && live() && holder.firstElementChild === original) hid(attacker, 0);
    const restore = () => Object.assign(enemy.style, {
      translate: before.translate, rotate: before.rotate, scale: before.scale, opacity: before.opacity, transformOrigin: before.origin
    });
    if (sealed && result.fatal && live()) {
      // Crushed inside the coffin: stays gone for the KO, comes back when the round changes.
      Object.assign(enemy.style, { translate: before.translate, rotate: before.rotate, scale: before.scale });
      const watch = setInterval(() => { if (!live()) { clearInterval(watch); restore(); } }, 400);
    } else if (sealed && live()) {
      restore();
      enemy.animate([{ opacity: 0, scale: '1 .6' }, { opacity: 1, scale: '1 1' }], { duration: 320, easing: 'ease-out' });
    } else if (moved) {
      const from = {
        translate: enemy.style.translate || '0px 0px', rotate: enemy.style.rotate || '0deg', scale: enemy.style.scale || '1 1'
      };
      const to = {
        translate: before.translate || '0px 0px', rotate: before.rotate || '0deg', scale: before.scale || '1 1'
      };
      restore();
      if (live()) enemy.animate([from, to], { duration: 280, easing: 'ease-out' });
    } else restore();
    [actor].forEach(img => img.remove());
    [fxPool, vkPool, tamPool].forEach(pool => pool.remove());
    if (damaged && result.fatal && live()) showKO();
  }
}
