/* Rối khớp: nhân vật có bộ phần rời (sprites/rig/<tên>/, dữ liệu public/rig-data.js, dựng bằng tools/build_rig.py)
 * được thay ảnh đứng bằng các phần ghép lại khi cần đổi dáng: rũ như con rối, quỳ, ngã chết, nằm.
 * Không vẽ gì: chỉ xoay, dời các ảnh phần rời của chính nhân vật.
 *
 * Góc tính bằng độ, chiều kim đồng hồ là dương, trong khung "cục bộ" nhìn sang phải (như ảnh gốc).
 *   tay, chân buông thẳng xuống = 0; đưa ra trước = âm; gập gối (cẳng chân ra sau) = dương; cúi đầu = dương.
 * Khớp có lò xo nên tay chân lắc lư, trễ nhịp theo thân (đung đưa như rối).
 *
 * Dùng:
 *   const r = RIG.attach(el)          // el = #c0 / #c1; null nếu nhân vật chưa có bộ phần rời
 *   r.limp(L, rot, flipped)           // L 0..1 mức rũ theo trọng lực; rot = góc xoay thật trên màn hình của el
 *   r.pose({...}, {root, ground})     // tư thế đích (góc từng khớp), root = góc thân, ground = chạm đất
 *   r.step(dt) ; r.detach()
 *   await RIG.die(t)                  // chuỗi gục ngã lúc K.O. (dùng trong collapse của game)
 */
const RIG = (() => {
  const keyOf = el => {
    const img = el && el.querySelector('.in img');
    if (!img || typeof RIG_DATA !== 'object') return null;
    const src = img.getAttribute('src') || '';
    for (const k in RIG_DATA) if (src.includes(RIG_DATA[k].match)) return k;
    return null;
  };
  const live = new Map();
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const norm = a => ((a + 540) % 360) - 180;
  // ma trận 2x3 [a,b,c,d,e,f]: (x,y) -> (a x + c y + e, b x + d y + f)
  const mul = (A, B) => [A[0] * B[0] + A[2] * B[1], A[1] * B[0] + A[3] * B[1], A[0] * B[2] + A[2] * B[3], A[1] * B[2] + A[3] * B[3], A[0] * B[4] + A[2] * B[5] + A[4], A[1] * B[4] + A[3] * B[5] + A[5]];
  const T = (x, y) => [1, 0, 0, 1, x, y];
  const R = d => { const r = d * Math.PI / 180, c = Math.cos(r), s = Math.sin(r); return [c, s, -s, c, 0, 0]; };
  const Sc = s => [s, 0, 0, s, 0, 0];
  const ap = (M, x, y) => [M[0] * x + M[2] * y + M[4], M[1] * x + M[3] * y + M[5]];
  // giới hạn khớp (cục bộ)
  const LIM = { arm: [-185, 70], fore: [-150, 5], leg: [-125, 40], shin: [-5, 150], head: [-40, 60] };

  function attach(el) {
    if (live.has(el)) return live.get(el);
    const key = keyOf(el);
    if (!key) return null;
    const D = RIG_DATA[key], img = el.querySelector('.in img'), host = el.querySelector('.in');
    const box = document.createElement('div');
    box.className = 'rig-box';
    box.style.cssText = `position:absolute;left:${img.offsetLeft}px;top:${img.offsetTop}px;width:${img.offsetWidth}px;height:${img.offsetHeight}px;pointer-events:none;` +
      'filter:saturate(.9) brightness(.96) contrast(.97) drop-shadow(2px -1px 1px rgba(205,232,255,.45)) drop-shadow(0 3px 3px rgba(18,24,34,.45))';
    const els = {};
    for (const n of D.order) {
      const p = D.parts[n], e = new Image();
      e.src = p.src; e.draggable = false; e.alt = '';
      e.style.cssText = `position:absolute;left:0;top:0;width:${p.w}px;height:${p.h}px;max-width:none;transform-origin:0 0;filter:${p.dark ? `brightness(${p.dark})` : 'none'}`;
      box.append(e); els[n] = e;
    }
    host.append(box);
    const kids = {};
    for (const n in D.parts) { const par = D.parts[n].par; if (par) (kids[par] = kids[par] || []).push(n); }
    const st = n => D.stand[n] || 0;
    const ang = {}, vel = {}, tgt = {};
    for (const n in D.parts) { ang[n] = st(n); vel[n] = 0; tgt[n] = st(n); }
    const rig = {
      key, el, box, D,
      root: { x: D.root[0], y: D.root[1], a: 0, va: 0, ta: 0 },
      ground: 0, groundY: D.ground, mode: 'pose', L: 0, rot: 0, flipped: false, dance: 0, t: 0,
      K: 140, C: 22, overrides: null,
      pose(p, o = {}) {
        this.mode = 'pose';
        for (const n in D.parts) tgt[n] = p[n] != null ? p[n] : st(n);
        this.root.ta = o.root != null ? o.root : 0;
        if (o.ground != null) this.ground = o.ground;
        this.K = o.K || 140; this.C = o.C || 22;
        this.limbsLimp = !!o.limpArms;
      },
      limp(L, rot, flipped) { this.mode = 'limp'; this.L = L; this.rot = rot || 0; this.flipped = !!flipped; this.K = 70; this.C = 8.5; },
      step(dt) {
        dt = Math.min(.05, Math.max(0, dt)); this.t += dt;
        const r = this.root;
        // hướng trọng lực trong khung cục bộ
        const g = this.flipped ? this.rot : -this.rot;
        const world = {};
        const walk = (n, w) => { world[n] = w; (kids[n] || []).forEach(c => walk(c, w + ang[c] + (D.parts[c].r0 || 0))); };
        walk(D.rootPart, r.a);
        const want = {};
        for (const n in D.parts) {
          const p = D.parts[n], lim = LIM[p.limb];
          let t0 = tgt[n];
          const gravity = this.mode === 'limp' || (this.limbsLimp && (p.limb === 'arm' || p.limb === 'fore'));
          if (gravity && lim) {
            const pw = world[p.par] != null ? world[p.par] : r.a, sway = Math.sin(this.t * 2.1 + n.length) * 5;
            let gl;
            if (p.limb === 'head') gl = clamp(norm(180 + g - pw) || 45, -35, 50);
            else gl = clamp(norm(g + sway - pw), lim[0], lim[1]);
            if (p.limb === 'fore') gl = Math.min(gl, -6);
            if (p.limb === 'shin') gl = Math.max(gl, 8);
            const L = this.mode === 'limp' ? this.L : 1;
            t0 = t0 + (gl - t0) * L;
            if (this.mode === 'limp' && this.dance > 0) {     // rối nhảy: dây giật tay chân luân phiên
              const ph = this.t * 6.2, k = this.dance;
              const dn = { armB: -70 - 45 * Math.sin(ph), armA: -40 + 45 * Math.sin(ph), foreB: -40, foreA: -35, thighB: -35 * Math.max(0, Math.sin(ph + 1)), shinB: 60 * Math.max(0, Math.sin(ph + 1)), thighA: -30 * Math.max(0, -Math.sin(ph + 1)), shinA: 55 * Math.max(0, -Math.sin(ph + 1)), head: 15 * Math.sin(ph * .5) }[n];
              if (dn != null) t0 = t0 + (dn - t0) * k;
            }
          }
          want[n] = lim ? clamp(t0, lim[0], lim[1]) : t0;
        }
        for (const n in D.parts) {
          const a = this.K * (want[n] - ang[n]) - this.C * vel[n];
          vel[n] += a * dt; ang[n] += vel[n] * dt;
        }
        const ar = this.K * .8 * (r.ta - r.a) - this.C * .9 * r.va; r.va += ar * dt; r.a += r.va * dt;
        this.paint();
      },
      paint() {
        const r = this.root, W = {};
        const go = (n, F) => {
          const p = D.parts[n];
          W[n] = mul(F, mul(Sc(p.s), T(-p.pv[0], -p.pv[1])));
          for (const c of kids[n] || []) {
            const q = D.parts[c];
            go(c, mul(F, mul(T((q.at[0] - p.pv[0]) * p.s, (q.at[1] - p.pv[1]) * p.s), R(ang[c] + (q.r0 || 0)))));
          }
        };
        go(D.rootPart, mul(T(r.x, r.y), R(r.a + (D.parts[D.rootPart].r0 || 0))));
        if (this.ground > 0) {                       // chạm đất: điểm thấp nhất nằm trên mặt đất
          let low = -1e9;
          for (const n in W) { const p = D.parts[n]; for (const [x, y] of [[0, 0], [p.w, 0], [0, p.h], [p.w, p.h]]) low = Math.max(low, ap(W[n], x, y)[1]); }
          const dy = (this.groundY - low) * this.ground;
          for (const n in W) W[n][5] += dy;
        }
        const k = this.box.offsetWidth / D.sw || 0;
        for (const n in W) {
          const M = mul(Sc(k), W[n]);
          els[n].style.transform = `matrix(${M.map(v => v.toFixed(4)).join(',')})`;
        }
      },
      // điểm khớp trên màn hình (toạ độ khung nhìn), để buộc dây đúng chỗ: wristA/B, elbowA/B, shoulderA/B, kneeA/B
      pt(name) {
        const m = /^(wrist|elbow|shoulder|knee|ankle)([AB])$/.exec(name);
        if (!m) return null;
        const side = m[2], part = { wrist: 'fore', elbow: 'fore', shoulder: 'arm', knee: 'shin', ankle: 'shin' }[m[1]] + side;
        const p = D.parts[part];
        if (!p) return null;
        let mk = this.marks[name];
        if (!mk) {
          mk = this.marks[name] = document.createElement('i');
          const [x, y] = m[1] === 'wrist' ? [p.w * .5, p.h * .93] : m[1] === 'ankle' ? [p.w * .45, p.h * .78] : p.pv;
          mk.style.cssText = `position:absolute;left:${x}px;top:${y}px;width:0;height:0`;
          els[part].after(mk); mk.part = part;
          mk.style.transformOrigin = `${-x}px ${-y}px`;
          mk.dataset.x = x; mk.dataset.y = y;
        }
        mk.style.transform = els[mk.part].style.transform;
        const r = mk.getBoundingClientRect();
        return { x: r.left, y: r.top };
      },
      marks: {},
      detach() {
        box.remove(); img.style.visibility = this.imgVis || ''; live.delete(el);
      }
    };
    rig.imgVis = img.style.visibility;
    rig.paint();
    img.style.visibility = 'hidden';
    live.set(el, rig);
    return rig;
  }

  /* Gục ngã lúc K.O.: loạng choạng, khuỵu gối, gục đầu, ngã ngửa nằm sõng soài (tay chân đổ theo trọng lực). */
  async function die(t) {
    const el = $('#c' + t), rig = attach(el);
    if (!rig) return false;
    const g = gen, flipped = t === 1 && !el.classList.contains('dummy');
    rig.flipped = flipped; rig.rot = 0; rig.dead = true;
    const plan = [
      [0, { head: -15 }, { root: -9, ground: 1, limpArms: 1, K: 90, C: 12 }],                                      // trúng đòn: ngửa ra
      [260, { head: 20 }, { root: 7, ground: 1, limpArms: 1, K: 90, C: 12 }],                                       // loạng choạng tới trước
      [620, { thighA: -78, shinA: 128, thighB: -62, shinB: 112, head: 38 }, { root: 14, ground: 1, limpArms: 1, K: 70, C: 13 }],   // khuỵu gối
      [1500, { thighA: -82, shinA: 132, thighB: -66, shinB: 118, head: 55 }, { root: 20, ground: 1, limpArms: 1, K: 40, C: 10 }],  // gục đầu
      [1950, { thighA: -30, shinA: 60, thighB: -40, shinB: 70, head: -8, armA: 15, foreA: -10, armB: -20, foreB: -25 }, { root: -96, ground: 1, K: 55, C: 9 }],  // ngã ngửa
      [2700, { thighA: 6, shinA: 4, thighB: -22, shinB: 38, head: -14, armA: 10, foreA: -6, armB: -14, foreB: -18 }, { root: -90, ground: 1, K: 80, C: 14 }]  // nằm yên
    ];
    const t0 = performance.now();
    let i = 0, last = t0, dusted = false;
    el.style.transition = 'filter 1.2s';
    await new Promise(res => {
      const loop = now => {
        if (g !== gen || !rig.box.isConnected) return res();
        const e = now - t0;
        while (i < plan.length && e >= plan[i][0]) { rig.pose(plan[i][1], plan[i][2]); i++; }
        rig.step((now - last) / 1000); last = now;
        if (!dusted && e > 2380) {
          dusted = true;
          try { const fx = $('#fx').getBoundingClientRect(), r = rig.box.getBoundingClientRect(); SFX.thud(); burst(r.left - fx.left + r.width / 2, r.bottom - fx.top - 10, '#d8c6a0'); } catch (_) { /* bỏ qua */ }
          el.style.filter = 'brightness(.6)';
        }
        if (e > 3400) return res();
        requestAnimationFrame(loop);
      };
      requestAnimationFrame(loop);
    });
    return true;
  }

  // ván mới / hồi lại: bỏ dáng rối, trả ảnh đứng
  const mo = new MutationObserver(ms => ms.forEach(m => {
    const el = m.target, r = live.get(el);
    if (r && r.dead && !el.classList.contains('down')) { r.detach(); el.style.filter = ''; }
  }));
  document.querySelectorAll('#c0,#c1').forEach(el => mo.observe(el, { attributes: true, attributeFilter: ['class'] }));
  const get = el => live.get(el) || null;
  return { has: el => !!keyOf(el), attach, get, die };
})();
