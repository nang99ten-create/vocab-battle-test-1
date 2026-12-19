/* Hurri Kaine — the body, underfoot current, and attack effects are separate. */
const HK_ROOT = '/sprites/hurri-kaine/';
const HK_WIDTH = 224;
const HK_LIFT = .115;
const HK_WIND = { width: 290, height: 64, gap: 12 };
const HK_COLOR = '#b7f6ff';
const HK_NAMES = {
  palm: 'Chưởng Nén Khí!',
  heel: 'Quét Gót Xẻ Gió!',
  combo: 'Khóa Tầng Gió!',
  fin: 'Mắt Bão Nghịch Áp!'
};

function hkFrames(layer, move) {
  return HK_DATA[layer][move].map(([w, h, ax, ay, version], index) => ({
    w, h, ax, ay,
    src: HK_ROOT + layer + '/' + move + String(index + 1).padStart(2, '0') + '.webp?v=' + version
  }));
}

const HK_LOOP = Object.fromEntries(Object.entries(HK_DATA.loop).map(([name, [w, h, version]]) => [
  name, { w, h, src: HK_ROOT + 'loop/' + name + '.webp?v=' + version }
]));
const HK_MOVES = Object.fromEntries(Object.keys(HK_NAMES).map(name => [
  name, { pose: hkFrames('pose', name), fx: hkFrames('fx', name) }
]));

(() => {
  const index = CHS.length;
  SPR.hurri = HK_LOOP.idle.src;
  NHO.hurri = HK_LOOP.portrait.src;
  HOMEAX.hurri = HK_DATA.idleAnchor[0] / HK_LOOP.idle.w;
  CARDBB.hurri = [0, 1];
  const form = {
    img: 'hurri', hk: 1, w: HK_WIDTH, t: 'Hurri Kaine', u: 'orb',
    c1: '#e7fbff', c2: '#5bd5e4', sk: [HK_NAMES.palm, HK_NAMES.heel], ult: HK_NAMES.combo
  };
  CHS.push({ n: form.t, F: [form, { ...form }] });
  NHOM_NV[index] = 'hurri-kaine';
  NHOM['hurri-kaine'] = Object.values(HK_LOOP).map(frame => frame.src);
  CARDS[index] = {
    src: NHO.hurri, c1: form.c1, c2: form.c2, zap: HK_COLOR, title: HK_NAMES.fin, r: .75
  };
  ganAnhThe(CARDS[index]);

})();

function hkMountIdle(holder) {
  const body = holder.firstElementChild;
  const wind = document.createElement('img');
  const scale = HK_WIDTH / HK_LOOP.idle.w;
  const [axis, feet] = HK_DATA.idleAnchor;
  body.style.translate = '0 -' + (HK_LIFT * 100) + '%';
  wind.src = HK_LOOP.wind.src;
  wind.className = 'hk-idle-wind';
  wind.alt = '';
  wind.draggable = false;
  wind.style.cssText = [
    'position:absolute', 'pointer-events:none', 'filter:none', 'opacity:.88',
    'width:calc(' + (HK_WIND.width * scale) + 'px * var(--k))',
    'height:calc(' + (HK_WIND.height * scale) + 'px * var(--k))',
    'left:calc(50% + ' + ((axis - HK_LOOP.idle.w / 2) * scale) + 'px * var(--k))',
    'bottom:calc(' + ((HK_LOOP.idle.h * (1 + HK_LIFT) - feet - HK_WIND.height - HK_WIND.gap) * scale) + 'px * var(--k))',
    'transform:translateX(-50%)'
  ].join(';');
  holder.append(wind);
}

const HK_TIMING = {
  palm: { bodyMs: 94, fxStart: 120, fxMs: 88, hit: [402] },
  heel: { bodyMs: 94, fxStart: 120, fxMs: 88, hit: [423] },
  combo: { bodyMs: 82, fxStart: 0, fxMs: 82, hit: [710, 1230, 1710, 2050] },
  fin: { bodyMs: 78, fxStart: 65, fxMs: 66, fxRelease: 24 * 78, hit: [24 * 78] }
};

// Path coordinates are offsets in character heights, eased between beats.
const HK_PATHS = {
  palm: [[0, 0, 0], [.25, -.06, -.02], [.56, .19, -.04], [1, 0, 0]],
  heel: [[0, 0, 0], [.28, .03, -.12], [.55, .35, -.10], [1, 0, 0]],
  combo: [[0, 0, 0], [.2, .08, -.03], [.36, .27, -.12], [.52, .16, -.2],
    [.68, .1, -.10], [.79, .21, -.08], [1, 0, 0]],
  fin: [[0, 0, 0], [.28, -.05, -.21], [.59, .03, -.30], [.76, .09, -.26], [1, 0, 0]]
};

const hkClamp = (value, min, max) => Math.max(min, Math.min(max, value));
const hkEase = p => p * p * (3 - 2 * p);
const hkLerp = (a, b, p) => a + (b - a) * p;
const hkUnit = n => hkClamp(n, 0, 1);

function hkPath(path, progress) {
  const next = path.findIndex(point => progress <= point[0]);
  if (next <= 0) return next === 0 ? path[0].slice(1) : path.at(-1).slice(1);
  const [start, ax, ay] = path[next - 1];
  const [target, bx, by] = path[next];
  const p = hkEase((progress - start) / (target - start));
  return [hkLerp(ax, bx, p), hkLerp(ay, by, p)];
}

function hkLayer(className, z) {
  const img = document.createElement('img');
  img.alt = '';
  img.className = className;
  img.draggable = false;
  img.style.cssText = 'position:absolute;pointer-events:none;max-width:none;z-index:' + z;
  return img;
}

function hkPlace(img, frame, x, y, k, direction) {
  if (img.getAttribute('src') !== frame.src) img.src = frame.src;
  img.style.width = frame.w * k + 'px';
  img.style.height = frame.h * k + 'px';
  img.style.left = x - (direction < 0 ? frame.w - frame.ax : frame.ax) * k + 'px';
  img.style.top = y - frame.ay * k + 'px';
  img.style.scale = direction + ' 1';
}

function hkEffectPosition(move, time, timing, stage, base, target, height, direction) {
  const progress = hkUnit(time / timing.duration);
  const handX = base.x + direction * height * (move === 'heel' ? .39 : .28);
  const handY = base.y - height * (move === 'heel' ? .13 : .56);
  const arenaX = stage.w * .5;
  const arenaY = stage.h * .48;
  if (move === 'palm' || move === 'heel') {
    const travel = hkEase(hkUnit((time - timing.fxStart) / (timing.hit[0] - timing.fxStart)));
    return {
      x: hkLerp(handX, target.x, travel),
      y: hkLerp(handY, target.y, travel) - (move === 'heel' ? Math.sin(Math.PI * travel) * height * .14 : 0),
      width: height * hkLerp(.28, .83, travel)
    };
  }
  const launch = hkEase(hkUnit(progress / .29));
  const spreadAt = move === 'fin' ? timing.fxRelease / timing.duration : .70;
  const wide = hkEase(hkUnit((progress - spreadAt + .11) / .20));
  const tail = hkEase(hkUnit((progress - .86) / .14));
  const weave = move === 'combo' ? Math.sin(progress * Math.PI * 6) * height * .09 * (1 - wide) * launch : 0;
  return {
    x: hkLerp(hkLerp(handX, target.x, launch), arenaX, wide),
    y: hkLerp(hkLerp(handY, target.y + weave, launch), arenaY, wide),
    width: hkLerp(height * hkLerp(.45, 1.6, launch), stage.w * (move === 'fin' ? .96 : .86), wide) * (1 - .22 * tail)
  };
}

const hkNormals = [false, false];

async function hkPlay(a, t, result, kind) {
  const generation = gen;
  const move = kind === 'hit' ? (hkNormals[a] ? 'heel' : 'palm') : kind;
  if (kind === 'hit') hkNormals[a] = !hkNormals[a];
  const clip = HK_MOVES[move];
  const timing = { ...HK_TIMING[move] };
  const speed = SL;
  const fin = move === 'fin';
  timing.duration = Math.max(clip.pose.length * timing.bodyMs, fin
    ? timing.fxRelease + (clip.fx.length - 17) * timing.fxMs
    : timing.fxStart + clip.fx.length * timing.fxMs);
  const live = () => generation === gen;
  const attacker = $('#c' + a);
  const enemy = $('#c' + t);
  const holder = attacker.querySelector('.in');
  const original = holder.firstElementChild;
  const field = $('#fx');
  const direction = a === 0 ? 1 : -1;
  const previousEnemyTranslate = enemy.style.translate;
  let ownTranslate = null, hidden = false, damaged = false;

  const damage = () => {
    if (damaged || !live()) return;
    damaged = true;
    setHp(t, result.hp[t], room.cfg.hp);
    const point = pos(enemy);
    pop('-' + result.dmg, point.x + 18, point.y - 12, 35, '#ffe36b');
  };

  const actor = hkLayer('hk-attack-body', 8);
  const groundWind = hkLayer('hk-attack-wind xf', 7);
  const effectZ = kind === 'hit' ? 11 : 5;
  const effects = [hkLayer('hk-attack-fx xf', effectZ), hkLayer('hk-attack-fx xf', effectZ + 1)];
  try {
    const images = [...clip.pose, ...clip.fx, HK_LOOP.wind].map(frame => anhKho(frame.src));
    await Promise.all([original.decode(), ...images.map(item => item.p)]);
    if (!live() || holder.firstElementChild !== original) return;
    if (images.some(item => !item.im.naturalWidth)) throw new Error('Hurri Kaine sprite could not be decoded.');
    const bounds = field.getBoundingClientRect();
    const idle = original.getBoundingClientRect();
    const k = idle.height / HK_LOOP.idle.h;
    const height = 500 * k;
    const stage = { w: bounds.width, h: bounds.height };
    const base = {
      x: idle.left - bounds.left + (direction > 0 ? HK_DATA.idleAnchor[0] : HK_LOOP.idle.w - HK_DATA.idleAnchor[0]) * k,
      y: idle.top - bounds.top + HK_DATA.idleAnchor[1] * k
    };
    const target = pos(enemy);
    const windFrame = { src: HK_LOOP.wind.src, w: HK_WIND.width, h: HK_WIND.height, ax: HK_WIND.width / 2, ay: 0 };
    groundWind.style.opacity = '.88';
    effects.forEach(img => { img.style.opacity = '0'; });
    shout(a, HK_NAMES[move], 1);
    SFX.cast();
    hkPlace(actor, clip.pose[0], base.x, base.y, k, direction);
    hkPlace(groundWind, windFrame, base.x, base.y + HK_WIND.gap * k, k, 1);
    field.append(groundWind, actor, ...effects);
    hid(attacker, 1);
    hidden = true;
    let elapsed = 0, last = performance.now(), nextHit = 0;

    await new Promise((resolve, reject) => {
      const render = now => {
        try {
          if (!live() || !actor.isConnected) return resolve();
          const delta = Math.min(50, Math.max(0, now - last));
          last = now;
          if (now >= HSV.until) elapsed = Math.min(timing.duration, elapsed + delta / speed);
          const time = elapsed;
          const p = time / timing.duration;
          const frame = clip.pose[Math.min(clip.pose.length - 1, Math.floor(time / timing.bodyMs))];
          const [dx, dy] = hkPath(HK_PATHS[move], p);
          const x = hkClamp(base.x + direction * dx * height, height * .33, stage.w - height * .33);
          const y = base.y + (dy - .014 * Math.sin(p * Math.PI * 2)) * height;
          hkPlace(actor, frame, x, y, k, direction);
          hkPlace(groundWind, windFrame, x, y + HK_WIND.gap * k, k, 1);

          const fxTime = fin && time >= timing.fxRelease
            ? 17 + (time - timing.fxRelease) / timing.fxMs
            : (time - timing.fxStart) / (fin ? (timing.fxRelease - timing.fxStart) / 17 : timing.fxMs);
          if (fxTime >= 0) {
            const current = Math.min(clip.fx.length - 1, Math.floor(fxTime));
            const previous = Math.max(0, current - 1);
            const mix = current === previous ? 1 : hkEase(hkUnit((fxTime - current) / .34));
            const opacity = hkUnit(fxTime / .48) * hkUnit((timing.duration - time) / 160);
            const point = hkEffectPosition(move, time, timing, stage, base, target, height, direction);
            [previous, current].forEach((index, layer) => {
              const picture = clip.fx[index];
              const left = direction > 0 ? picture.ax : picture.w - picture.ax;
              const x = hkClamp(point.x, 4, stage.w - 4);
              const y = hkClamp(point.y, 4, stage.h - 4);
              const u = Math.min(point.width / picture.w, (x - 2) / left,
                (stage.w - x - 2) / (picture.w - left), (y - 2) / picture.ay,
                (stage.h - y - 2) / (picture.h - picture.ay));
              hkPlace(effects[layer], picture, x, y, u, direction);
              effects[layer].style.opacity = String(opacity * (layer ? mix : 1 - mix));
            });
          }

          if (kind !== 'hit') {
            const arc = Math.sin(Math.PI * p) ** 2;
            const drift = move === 'combo' ? Math.sin(p * Math.PI * 6) * arc * height * .11
              : (stage.w * .5 - target.x) * arc * .48;
            ownTranslate = drift.toFixed(2) + 'px ' + (-arc * height * (fin ? .24 : .10)).toFixed(2) + 'px';
            enemy.style.translate = ownTranslate;
          }

          while (nextHit < timing.hit.length && time >= timing.hit[nextHit]) {
            nextHit++;
            const finalHit = nextHit === timing.hit.length;
            if (kind === 'hit' || !finalHit) SFX.hit();
            else SFX.boom();
            hitStop(finalHit && fin ? 75 : 28, enemy);
            if (finalHit) damage();
          }
          if (time === timing.duration) return resolve();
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
    if (ownTranslate !== null && enemy.style.translate === ownTranslate) enemy.style.translate = previousEnemyTranslate;
    [actor, groundWind, ...effects].forEach(img => img.remove());
    if (damaged && result.fatal && live()) showKO();
  }
}
