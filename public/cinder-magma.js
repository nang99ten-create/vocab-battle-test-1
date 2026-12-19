/* Cinder Magma — chiến binh dung nham cầm rìu (gói Chien-Binh-Dung-Nham.zip, xem tools/build_cinder.py).
 * Mỗi chiêu gồm hai lớp giữ đúng hình học của bảng: ô động tác neo ở mốc chân (224, 353),
 * ô hiệu ứng neo theo từng khung như mô tả (mũi cán, đầu rìu, eo hay chân đối thủ...).
 * Cận chiến: Cinder lướt tới cho điểm chạm của khung trúng đòn rơi đúng vào đối thủ, đánh xong lùi về chỗ.
 * Nội suy khung (AFR): nửa sau mỗi khung hiện khung giữa RIFE (n -> n+1) nếu có, lớp hiệu ứng
 * hòa dần sang khung kế tiếp, còn vị trí lướt / bật nhảy / phản ứng đối thủ chạy liên tục theo thời gian.
 */
const CM_ROOT = '/sprites/cinder-magma/';
const CM_UNIT = 1.3;                         // đơn vị game trên mỗi pixel bảng (dáng đứng ≈ 390 đơn vị)
const CM_FOOT = CM_DATA.foot;                // [224, 353]
const CM_H = 290;                            // chiều cao đứng thẳng của Cinder trong bảng (pixel ô)
const CM_COLOR = '#ff8a2a';
const CM_NAMES = {
  dt1: 'Đinh Hỏa Tâm!',
  dt2: 'Móc Dung Nham!',
  lk: 'Xích Luân Đoạn Tỏa!',
  kl: 'Lò Rèn Thiên Thạch!'
};

/* Mũi cán (Đinh Hỏa Tâm 01–08) và đầu rìu (Xích Luân 01–07, 10), pixel ô động tác. */
const CM_TIP = { 1: [290, 285], 2: [245, 268], 3: [155, 267], 4: [326, 219], 5: [328, 212], 6: [320, 204], 7: [351, 183], 8: [413, 181] };
const CM_AXE = { 1: [326, 140], 2: [318, 150], 3: [306, 184], 4: [314, 220], 5: [310, 216], 6: [298, 216], 7: [106, 196], 10: [344, 172] };

/* fps: nhịp đề xuất. hits: khung -> ms giữ hình khi trúng. holds: ngưng không gây sát thương.
 * dash: khung -> phần quãng lướt (0 = chỗ đứng, 1 = vào tầm). reach: khung -> khoảng từ mốc chân tới điểm chạm (px ô).
 * face: điểm chạm cách tâm đối thủ bao nhiêu phần chiều cao của họ (mặt trước ngực / cổ chân).
 * lift: khung -> độ cao mốc chân (×H). enemy: khung -> [lùi (×H), nhấc (×H), nghiêng°, co người (tỉ lệ chiều cao)].
 * Mọi khóa đều nội suy theo thời gian thực nên chuyển động liền mạch giữa các khung. */
const CM_SPEC = {
  dt1: {
    fps: 24, hits: { 8: 35 },
    dash: { 4: 0, 5: .45, 6: .75, 7: .95, 8: 1 }, reach: { 1: 413 - 224 }, face: .1,
    enemy: { 7: [0, 0, 0, 1], 8: [.04, 0, 7, 1], 9: [.25, 0, 5, 1], 10: [.31, 0, 2, .98], 11: [.33, 0, 0, 1], 12: [.33, 0, 0, 1] }
  },
  dt2: {
    fps: 20, hits: { 7: 35 },
    dash: { 5: 0, 6: .7, 7: 1 }, reach: { 1: .67 * CM_H }, face: .06,
    enemy: { 6: [0, 0, 0, 1], 7: [0, 0, -2, .97], 8: [-.14, 0, -7, .97], 9: [-.24, 0, -11, 1], 10: [-.24, 0, -5, 1], 11: [-.24, 0, -1, 1], 12: [-.24, 0, 0, 1] }
  },
  lk: {
    fps: 22, hits: { 10: 0, 18: 25, 23: 25, 28: 0, 35: 40, 41: 0, 44: 60 },
    dash: { 3: 0, 4: .3, 5: .6, 6: .85, 7: 1 }, reach: { 1: 344 - 224 }, face: .12,
    lift: { 25: 0, 26: .12, 27: .3, 28: .42, 29: .49, 30: .52, 31: .52, 32: .48, 33: .38, 34: .2, 35: 0 },
    enemy: {
      9: [0, 0, 0, 1], 10: [.03, 0, 10, .92], 12: [.05, 0, 8, .94], 13: [.05, 0, 4, 1], 17: [.05, 0, 2, 1],
      18: [.22, 0, 7, 1], 19: [.08, 0, 2, 1], 20: [.06, 0, 0, 1], 21: [.06, .03, -2, 1], 22: [.06, .07, -3, 1],
      23: [.07, .25, -6, 1], 24: [.07, .36, -4, 1], 25: [.07, .45, -2, 1], 27: [.07, .58, 0, 1], 28: [.08, .55, 12, 1],
      29: [.08, .54, 10, 1], 30: [.08, .54, 6, 1], 33: [.08, .5, 3, 1], 34: [.06, .36, 0, 1], 35: [.05, 0, 8, .8],
      36: [.05, 0, 6, .76], 40: [.05, 0, 5, .8], 41: [.05, 0, 10, .72], 43: [.05, 0, 8, .76], 44: [.36, .08, 16, 1],
      45: [.6, .12, 18, 1], 46: [.78, .08, 14, 1], 47: [.88, 0, 8, 1], 48: [.9, 0, 4, 1]
    }
  },
  kl: {
    fps: 20, hits: { 10: 40, 24: 60, 46: 100 }, holds: { 39: 70 }, actorOnTop: true,
    dash: { 3: 0, 4: .3, 5: .7, 6: 1 }, reach: { 1: 175, 36: 175, 44: 353 - 224 }, face: 0,
    lift: { 33: 0, 34: .2, 35: .5, 36: .75, 37: .92, 38: 1.05, 39: 1.05, 40: 1, 41: .85, 42: .62, 43: .38, 44: .15, 45: 0 },
    enemy: {
      9: [0, 0, 0, 1], 10: [0, 0, -4, .94], 11: [0, 0, -3, .9], 13: [0, 0, 0, .92], 20: [0, 0, 0, .95],
      23: [0, 0, 0, .95], 24: [0, 0, 0, .9], 46: [0, 0, 0, .9], 47: [.15, .1, 14, 1], 48: [.38, .12, 24, 1],
      49: [.58, .05, 30, 1], 50: [.68, 0, 26, 1], 52: [.72, 0, 18, 1], 60: [.72, 0, 12, 1]
    }
  }
};

/* Đặt lớp hiệu ứng. Trả {x, y, w (×H bề ngang ô), a: [điểm neo trong ô hiệu ứng]} theo pixel màn hình. */
const CM_FX = {
  dt1(n, c) {
    if (n <= 5) return { ...c.body(CM_TIP[n]), w: .78, a: [256, 256] };
    if (n <= 7) return { ...c.body(CM_TIP[n]), w: 1.15, a: [n === 6 ? 186 : 295, 256] };
    return { ...c.lock('impact', () => c.body(CM_TIP[8])), w: 1.15, a: [256, 256] };
  },
  dt2(n, c) {
    // Điểm móc đi theo người tới khung 07 (lúc móc trúng) rồi đứng yên.
    const at = () => c.body([CM_FOOT[0] + .67 * CM_H, CM_FOOT[1] - .16 * CM_H]);
    const hook = n < 7 ? at() : c.lock('hook', at);
    // Khoen bám cổ chân và bị kéo về phía người đánh (08–09), rồi khóa dư âm nơi khoen đứt.
    const pull = n < 8 ? 0 : c.enemyNow()[0];
    return { x: hook.x + c.d * pull * c.H, y: hook.y, w: 1.22, a: [261, 291] };
  },
  lk(n, c, f) {
    if (n <= 6) return { ...c.body(CM_AXE[n]), w: .85, a: [256, 256] };
    if (n >= 44) return { ...c.lock('burst', () => c.waist()), w: 1.52, a: [256, 256] };
    const waist = c.waist();
    if (n >= 10) return { ...waist, w: 1.52, a: [256, 256] };
    const from = c.lock('axe6', () => c.body(CM_AXE[6]));
    const p = cmEase(cmClamp((f - 7) / 3, 0, 1));
    return { x: cmLerp(from.x, waist.x, p), y: cmLerp(from.y, waist.y, p), w: cmLerp(.85, 1.52, p), a: [256, 256] };
  },
  kl(n, c) {
    const mold = c.lock('mold', () => ({ x: c.target.x, y: c.target.ground }));
    return n >= 10 && n <= 54 ? { ...mold, w: 4.4, a: [960, 766], big: 1 } : { ...mold, w: 1.66, a: [256, 368] };
  }
};

const CM_IDLE = (([ox, oy, w, h, v]) => ({
  w, h, ax: CM_FOOT[0] - ox, ay: CM_FOOT[1] - oy, src: CM_ROOT + 'loop/idle.webp?v=' + v
}))(CM_DATA.idle);
const CM_PORTRAIT = CM_ROOT + 'loop/portrait.webp?v=' + CM_DATA.portrait[2];

// Khung ảnh: [ox, oy, w, h, v(, big)] -> độ lệch so với ô gốc, w/h theo pixel ô gốc.
function cmFrames(layer, move) {
  return (CM_DATA.moves[move][layer] || []).map((entry, index) => {
    if (!entry) return null;
    const [ox, oy, w, h, v, big] = entry;
    return { ox, oy, w, h, big: !!big, src: CM_ROOT + layer + '/' + move + String(index + 1).padStart(2, '0') + '.webp?v=' + v };
  });
}
const CM_MOVES = Object.fromEntries(Object.keys(CM_NAMES).map(move => [move, {
  pose: cmFrames('pose', move), fx: cmFrames('fx', move), mid: cmFrames('mid', move)
}]));

(() => {
  const index = CHS.length;
  SPR.cinder = CM_IDLE.src;
  NHO.cinder = CM_PORTRAIT;
  HOMEAX.cinder = CM_IDLE.ax / CM_IDLE.w;
  CARDBB.cinder = [0, 1];
  const form = {
    img: 'cinder', cm: 1, w: Math.round(CM_IDLE.w * CM_UNIT), t: 'Cinder Magma', u: 'orb',
    c1: '#ffe2b8', c2: '#ff6a1a', sk: [CM_NAMES.dt1, CM_NAMES.dt2], ult: CM_NAMES.lk
  };
  CHS.push({ n: form.t, F: [form, { ...form }] });
  NHOM_NV[index] = 'cinder-magma';
  NHOM['cinder-magma'] = [CM_IDLE.src, CM_PORTRAIT];
  CARDS[index] = { src: NHO.cinder, c1: form.c1, c2: form.c2, zap: CM_COLOR, title: CM_NAMES.kl, r: .75 };
  ganAnhThe(CARDS[index]);
})();

const cmClamp = (value, min, max) => Math.max(min, Math.min(max, value));
const cmEase = p => p * p * (3 - 2 * p);
const cmLerp = (a, b, p) => a + (b - a) * p;

function cmLayer(z) {
  const img = document.createElement('img');
  img.alt = '';
  img.draggable = false;
  img.style.cssText = 'position:absolute;left:0;top:0;pointer-events:none;max-width:none;visibility:hidden;z-index:' + z;
  return img;
}

/* Đặt ảnh sao cho điểm (px, py) của ô gốc nằm tại (x, y), mỗi pixel ô = scale px màn hình. */
function cmPlace(img, frame, x, y, px, py, scale, direction, opacity = 1) {
  if (!frame || opacity <= 0.01) { img.style.visibility = 'hidden'; return; }
  img.style.visibility = '';
  if (img.getAttribute('src') !== frame.src) img.src = frame.src;
  // Lật ngang (scale -1 quanh tâm ảnh): điểm px nằm cách mép trái hộp (ox + w - px) pixel ô.
  const fromLeft = direction < 0 ? frame.ox + frame.w - px : px - frame.ox;
  img.style.width = frame.w * scale + 'px';
  img.style.height = frame.h * scale + 'px';
  img.style.left = x - fromLeft * scale + 'px';
  img.style.top = y - (py - frame.oy) * scale + 'px';
  img.style.scale = direction + ' 1';
  img.style.opacity = opacity < 1 ? opacity.toFixed(3) : '';
}

// Lịch khung: mỗi khung dài 1000/fps ms, khung trúng đòn / khung ngưng giữ thêm (giữ trước, rồi mới chạy tiếp).
function cmSchedule(spec, count) {
  const beat = 1000 / spec.fps, holds = { ...(spec.holds || {}), ...spec.hits };
  let start = 0;
  return Array.from({ length: count }, (_, i) => {
    const hold = holds[i + 1] || 0;
    const item = { start, hold, end: start + beat + hold };
    start = item.end;
    return item;
  });
}

// Nội suy một bảng khóa {khung: giá trị | [giá trị...]} tại số khung lẻ.
function cmKeys(keys, frame, fallback) {
  if (!keys) return fallback;
  const marks = Object.keys(keys).map(Number).sort((a, b) => a - b);
  const get = m => keys[m];
  if (frame <= marks[0]) return get(marks[0]);
  for (let i = 1; i < marks.length; i++) {
    if (frame <= marks[i]) {
      const a = get(marks[i - 1]), b = get(marks[i]);
      const p = cmEase((frame - marks[i - 1]) / (marks[i] - marks[i - 1]));
      return Array.isArray(a) ? a.map((value, j) => cmLerp(value, b[j], p)) : cmLerp(a, b, p);
    }
  }
  return get(marks.at(-1));
}

// Thân đối thủ trong hệ tọa độ #fx: tâm x, vạch chân, chiều cao.
function cmTarget(field, enemy) {
  const img = enemy.querySelector('img') || enemy;
  const f = field.getBoundingClientRect();
  const r = img.getBoundingClientRect();
  let x = r.left - f.left + r.width / 2;
  if (typeof zhCenter === 'function') {
    try { x = zhCenter(field, enemy).x; } catch (_) { /* giữ tâm khung ảnh */ }
  }
  return { x, ground: r.bottom - f.top, h: r.height };
}

async function cmPlay(a, t, result, kind) {
  const generation = gen;
  const live = () => generation === gen;
  const move = kind === 'hit' ? (cmNormals[a] ? 'dt2' : 'dt1') : kind === 'combo' ? 'lk' : 'kl';
  if (kind === 'hit') cmNormals[a] = !cmNormals[a];
  const clip = CM_MOVES[move];
  const spec = CM_SPEC[move];
  const count = clip.pose.length;
  const schedule = cmSchedule(spec, count);
  const beat = 1000 / spec.fps;
  const duration = schedule.at(-1).end;
  const RETURN = 260;
  const hitFrames = Object.keys(spec.hits).map(Number).sort((x, y) => x - y);
  const speed = SL;
  const attacker = $('#c' + a);
  const enemy = $('#c' + t);
  const holder = attacker.querySelector('.in');
  const original = holder.firstElementChild;
  const field = $('#fx');
  const d = a === 0 ? 1 : -1;
  const before = { translate: enemy.style.translate, rotate: enemy.style.rotate, scale: enemy.style.scale, origin: enemy.style.transformOrigin };
  let moved = false, hidden = false, damaged = false;

  const damage = () => {
    if (damaged || !live()) return;
    damaged = true;
    setHp(t, result.hp[t], room.cfg.hp);
    const point = pos(enemy);
    pop('-' + result.dmg, point.x + 18, point.y - 12, 35, '#ffb14a');
  };

  const actor = cmLayer(spec.actorOnTop ? 10 : 8);
  const effect = cmLayer(9);
  const effectNext = cmLayer(9);
  try {
    const images = [...clip.pose, ...clip.fx, ...clip.mid].filter(Boolean).map(frame => anhKho(frame.src));
    await Promise.all([original.decode(), ...images.map(item => item.p)]);
    if (!live() || holder.firstElementChild !== original) return;
    if (images.some(item => !item.im.naturalWidth)) throw new Error('Cinder Magma sprite could not be decoded.');
    const bounds = field.getBoundingClientRect();
    const idle = original.getBoundingClientRect();
    const k = idle.height / CM_IDLE.h;
    const H = CM_H * k;
    const home = {
      x: idle.left - bounds.left + (d > 0 ? CM_IDLE.ax : CM_IDLE.w - CM_IDLE.ax) * k,
      y: idle.top - bounds.top + CM_IDLE.ay * k
    };
    const target = cmTarget(field, enemy);
    const contact = target.x - d * spec.face * target.h;
    const roomAhead = d > 0 ? bounds.width - target.x : target.x;
    const maxPush = Math.max(0, roomAhead - target.h * .28) / H;
    let frameNow = 1, foot = { ...home };
    const locks = {};
    const ctx = {
      d, H, target,
      // điểm (px, py) của ô động tác -> màn hình, theo vị trí chân hiện tại
      body: ([px, py]) => ({ x: foot.x + d * (px - CM_FOOT[0]) * k, y: foot.y + (py - CM_FOOT[1]) * k }),
      lock: (name, make) => locks[name] || (locks[name] = make()),
      enemyNow: () => {
        const r = cmKeys(spec.enemy, frameNow, [0, 0, 0, 1]);
        return [cmClamp(r[0], -1, maxPush), r[1], r[2], r[3]];
      },
      waist: () => {
        const [push, lift, , squash] = ctx.enemyNow();
        return { x: target.x + d * push * H, y: target.ground - lift * H - .55 * target.h * squash };
      }
    };

    shout(a, CM_NAMES[move], 1);
    SFX.cast();
    field.append(actor, effect, effectNext);
    hid(attacker, 1);
    hidden = true;
    enemy.style.transformOrigin = '50% 100%';
    let elapsed = 0, last = performance.now(), nextHit = 0, whooshed = false;

    const placeFx = (layer, n, f, opacity) => {
      const frame = clip.fx[n - 1];
      if (!frame) return cmPlace(layer, null);
      const at = CM_FX[move](n, ctx, f);
      const cellW = frame.big ? 1920 : 512;
      cmPlace(layer, frame, at.x, at.y, at.a[0], at.a[1], at.w * H / cellW, d, opacity);
    };

    await new Promise((resolve, reject) => {
      const render = now => {
        try {
          if (!live() || !actor.isConnected) return resolve();
          const delta = Math.min(50, Math.max(0, now - last));
          last = now;
          elapsed = Math.min((duration + RETURN) * speed, elapsed + delta);
          const time = elapsed / speed;

          if (time >= duration) {
            // Lùi về chỗ đứng bằng dáng đứng yên (giống khung cuối), lớp hiệu ứng đã tắt.
            const p = cmEase(cmClamp((time - duration) / RETURN, 0, 1));
            const end = locks.end || (locks.end = { ...foot });
            foot = { x: cmLerp(end.x, home.x, p), y: cmLerp(end.y, home.y, p) };
            cmPlace(actor, { ...CM_IDLE, ox: CM_FOOT[0] - CM_IDLE.ax, oy: CM_FOOT[1] - CM_IDLE.ay }, foot.x, foot.y, CM_FOOT[0], CM_FOOT[1], k, d);
            cmPlace(effect, null); cmPlace(effectNext, null);
            if (time >= duration + RETURN) return resolve();
            return requestAnimationFrame(render);
          }

          let i = schedule.findIndex(item => time < item.end);
          if (i < 0) i = count - 1;
          const slot = schedule[i];
          const p = cmClamp((time - slot.start - slot.hold) / beat, 0, 1);   // tiến độ trong khung (0 khi đang giữ hình)
          const n = i + 1;
          frameNow = n + p;

          // Lướt tới / bật nhảy: nội suy liên tục.
          const reach = cmKeys(spec.reach, frameNow, 0) * k;
          const full = Math.max(0, d * (contact - home.x) - reach);
          foot = {
            x: home.x + d * full * cmKeys(spec.dash, frameNow, 0),
            y: home.y - cmKeys(spec.lift, frameNow, 0) * H
          };

          // Thân: nửa sau khung hiện khung giữa RIFE nếu có.
          const mid = p >= .5 && n < count ? clip.mid[i] : null;
          cmPlace(actor, mid || clip.pose[i], foot.x, foot.y, CM_FOOT[0], CM_FOOT[1], k, d);

          // Hiệu ứng: hòa dần sang khung kế (cùng loại ô), không hòa khi đang giữ hình.
          const nextFx = n < count ? clip.fx[i + 1] : null;
          const blend = nextFx && clip.fx[i] && nextFx.big === clip.fx[i].big ? cmClamp((p - .35) / .65, 0, 1) : 0;
          placeFx(effect, n, frameNow, 1 - blend * .5);
          if (blend > 0) placeFx(effectNext, n + 1, frameNow, blend); else cmPlace(effectNext, null);

          const [push, lift, tilt, squash] = ctx.enemyNow();
          enemy.style.translate = (d * push * H).toFixed(2) + 'px ' + (-lift * H).toFixed(2) + 'px';
          enemy.style.rotate = (d * tilt).toFixed(2) + 'deg';
          enemy.style.scale = squash < .999 ? '1 ' + squash.toFixed(3) : '';
          moved = true;

          if (!whooshed && cmKeys(spec.dash, frameNow, 0) > .05) { whooshed = true; SFX.whoosh?.(); }
          while (nextHit < hitFrames.length && n >= hitFrames[nextHit]) {
            const hold = spec.hits[hitFrames[nextHit]];
            nextHit++;
            const finalHit = nextHit === hitFrames.length;
            if (finalHit && kind !== 'hit') SFX.boom?.(); else SFX.hit();
            hitStop(Math.max(hold, 30) * speed, enemy);
            if (finalHit) damage();
          }
          requestAnimationFrame(render);
        } catch (error) {
          reject(error);
        }
      };
      requestAnimationFrame(render);
    });
  } catch (error) {
    if (!live()) return;
    console.error('Cinder Magma animation:', error);
    damage();
  } finally {
    if (hidden && live() && holder.firstElementChild === original) hid(attacker, 0);
    if (moved) {
      const from = { translate: enemy.style.translate || '0px 0px', rotate: enemy.style.rotate || '0deg', scale: enemy.style.scale || '1 1' };
      Object.assign(enemy.style, { translate: before.translate, rotate: before.rotate, scale: before.scale });
      if (live()) enemy.animate([from, { translate: before.translate || '0px 0px', rotate: before.rotate || '0deg', scale: before.scale || '1 1' }],
        { duration: 300, easing: 'ease-out' }).finished.catch(() => {}).then(() => { enemy.style.transformOrigin = before.origin; });
      else enemy.style.transformOrigin = before.origin;
    }
    [actor, effect, effectNext].forEach(img => img.remove());
    if (damaged && result.fatal && live()) showKO();
  }
}

const cmNormals = [false, false];
