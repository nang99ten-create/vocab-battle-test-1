/* ============================================================================
 *  Shadow Summoner – skill animation engine (canvas 2D, no dependencies)
 *  3 skills: normal (3-hit chain) · combo (5 steps) · finisher
 *  Every skill is a PURE FUNCTION OF TIME  → draw(R, t)  so it can be scrubbed,
 *  paused, slowed down or ported to Phaser / Pixi / Unity by copying the timeline.
 * ========================================================================== */
(function () {
  'use strict';
  const W = 1280, H = 720;
  let GY = 612;            // ground line (feet of both fighters)
  const HOME = 270;          // caster home x
  let EX0 = 900;           // enemy home x
  const CS = 1.2;            // character scale
  const FXS = CS / 2;        // fx assets are 2x -> same visual scale as the character
  const AN = 1.3;            // summoned animals of the combo are 30% bigger than the original art
  const MAN = window.BATTLE_MANIFEST;
  let OV = null;                     // overlay (in-game) mode state; null = standalone preview
  const FULL = c => c.fillRect(-6000, -6000, 14000, 14000);   // covers the whole screen at any transform
  const IM = {};

  /* ---------- tiny math helpers ---------- */
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const lerp = (a, b, t) => a + (b - a) * t;
  const seg = (t, a, b) => clamp((t - a) / (b - a));
  const eOut = t => 1 - Math.pow(1 - t, 3);
  const eIn = t => t * t * t;
  const eIO = t => (t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  const eBack = t => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); };
  const hash = s => { s = Math.sin(s * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
  const arc = (t, t0, d, h) => { const u = seg(t, t0, t0 + d); return h * 4 * u * (1 - u); };      // parabola 0→h→0
  const pulse = (t, t0, d) => Math.sin(Math.PI * seg(t, t0, t0 + d));
  const decay = (t, t0, d) => (t < t0 ? 0 : Math.pow(1 - seg(t, t0, t0 + d), 2));
  const kick = (t, t0, d) => eOut(seg(t, t0, t0 + d * .25)) * (1 - eIO(seg(t, t0 + d * .3, t0 + d)));
  function kf(t, keys, ease = eIO) {                 // piecewise keyframes [[t,v],...]
    if (t <= keys[0][0]) return keys[0][1];
    for (let i = 1; i < keys.length; i++) if (t <= keys[i][0]) return lerp(keys[i - 1][1], keys[i][1], ease(seg(t, keys[i - 1][0], keys[i][0])));
    return keys[keys.length - 1][1];
  }
  // Dùng đúng các dáng trong gói, không cần bảng nội suy bên ngoài.
  const pickFrame = (t, keys) => {
    let i = 0;
    while (i + 1 < keys.length && t >= keys[i+1][0]) i++;
    return [keys[i][1], i];
  };
  // Khói được vẽ theo bốn pha riêng, quay quanh cùng một tâm.
  function ink(c, t, start, end, x, y, span, alpha=1, turn=0, aspect=1) {
    if (t <= start || t >= end) return;
    const u=seg(t,start,end), phase=kf(u,[[0,0],[.2,.65],[.44,1.45],[.68,2],[.94,3]],v=>v);
    const sc=span/(627*FXS)*(.38+.62*eOut(u)), a=alpha*sm01(seg(u,0,.18))*(1-sm01(seg(u,.68,1)));
    c.save(); c.translate(x,y); c.scale(1,aspect);
    for (let i=0;i<4;i++) {
      const w=1-Math.abs(i-phase);
      if(w>0)drawFx(c,'md_ring_'+i,0,0,{ay:.5,rot:turn+1.85*u,s:sc,a:w*a});
    }
    c.restore();
  }

  // Ảnh gốc có vùng đệm khác nhau. Giữ cố định tâm cơ thể khi đổi khung.
  function sequence(c,t,keys,x,y,o,fade=.062){
    const [n,i]=pickFrame(t,keys);
    const f=i?sm01(seg(t,keys[i][0],keys[i][0]+fade)):1;
    const a=o.a??1;
    if(f<1)drawFx(c,keys[i-1][1],x,y,{...o,a:a*(1-f)});
    drawFx(c,n,x,y,{...o,a:a*f});
  }
  function thread(c,t,hand,tx,ty) {
    if(t<.64||t>=1.94)return;
    const u=eOut(seg(t,.64,1.12)), a=sm01(seg(t,.64,.84))*(1-sm01(seg(t,1.5,1.94)));
    const at=p=>[lerp(hand[0]+6,tx,p),lerp(hand[1]-4,ty,p)-Math.sin(Math.PI*p)*(50+12*Math.sin(t*8+p*5))];
    c.save();c.globalCompositeOperation='lighter';c.lineCap='round';
    c.beginPath();c.moveTo(...at(0));for(let i=1;i<=48;i++)c.lineTo(...at(i*u/48));
    for(const [width,col,op] of [[13,'#783cce',.21],[4,'#994aff',.64],[1.6,'#f4d7ff',.98]]){
      c.lineWidth=width;c.strokeStyle=col;c.globalAlpha=a*op;c.stroke();
    }
    c.restore();
    for(let j=0;j<7;j++)glow(c,...at(((t*1.5+j/7)%1)*u),8,WHITEP,a*.72);
    glow(c,...at(u),38,PURPLE,a);
  }
  /* ---------- asset loading ---------- */
  function loadAll(base, onProg, ext = 'webp', qs = '') {
    const list = [];
    Object.keys(MAN.char.frames).forEach(n => list.push(['char/' + n, base + 'char/' + n + '.' + ext + qs]));
    Object.keys(MAN.fx).filter(n=>!n.startsWith('plus_')).forEach(n => list.push(['fx/' + n, base + 'fx/' + n + '.' + ext + qs]));
    Object.entries(MAN.sheets).forEach(([k,meta])=>list.push(['atlas/'+k,base+meta.file+qs]));
    let done = 0;
    return Promise.all(list.map(([k, src]) => new Promise(res => {
      const im = new Image(); im.onload = () => { IM[k] = im;
        if(k.startsWith('atlas/')){
          const meta=MAN.sheets[k.slice(6)];
          if(meta.fx){
            IM['fx/'+meta.fx]=im;
            MAN.fx[meta.fx]={w:im.width,h:im.height,pad:0,k:meta.scaleWidth/im.width};
          }
        }
        onProg && onProg(++done / list.length); res(); };
      im.onerror = () => { console.warn('missing', src); onProg && onProg(++done / list.length); res(); };
      im.src = src;
    })));
  }

  /* ---------- procedural textures ---------- */
  const texCache = {};
  function glowTex(col, soft = .0) {
    const k = col + soft; if (texCache[k]) return texCache[k];
    const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d');
    const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    gr.addColorStop(0, col.replace('A', '1')); gr.addColorStop(.25 + soft, col.replace('A', '.55')); gr.addColorStop(1, col.replace('A', '0'));
    g.fillStyle = gr; g.fillRect(0, 0, 128, 128); return texCache[k] = c;
  }
  const PURPLE = 'rgba(170,90,255,A)', VIOLET = 'rgba(120,50,220,A)', WHITEP = 'rgba(235,200,255,A)', DARK = 'rgba(14,6,28,A)', EMBER = 'rgba(200,120,255,A)';
  function glow(c, x, y, r, col, a = 1) { c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = a; c.drawImage(glowTex(col), x - r, y - r, r * 2, r * 2); c.restore(); }
  function smokeBlob(c, x, y, r, a) { c.save(); c.globalAlpha = a; c.drawImage(glowTex(DARK, .25), x - r, y - r, r * 2, r * 2); c.restore(); }

  /* ---------- drawing primitives ---------- */
  let TNOW = 0;      // real time for wind noise
  const WCAN = {};
  function charFrameMeta(n) { return MAN.char.frames[n]; }
  function drawChar(c, name, x, y, o = {}) {
    const im = IM['char/' + name]; if (!im) return;
    const pv = MAN.char.pivot, s = CS * (o.s || 1);
    c.save(); c.globalAlpha = o.a == null ? 1 : o.a; c.translate(x, y);
    if (o.rot) c.rotate(o.rot);
    c.scale(s, s * (o.sy || 1));
    if (o.tint) { /* handled by caller overlay */ }
    if (o.wind) {
      let tc = WCAN[name]; if (!tc) { tc = WCAN[name] = document.createElement('canvas'); tc.width = im.width + 40; tc.height = im.height; }
      const g = tc.getContext('2d'); g.clearRect(0, 0, tc.width, tc.height);
      for (let sy = 0; sy < im.height; sy += 3) {
        const k = Math.pow(1 - sy / im.height, 1.25);
        const dx = Math.sin(TNOW * 5 + sy * .045) * o.wind * k + (o.windBias || 0) * k;
        g.drawImage(im, 0, sy, im.width, 3, 20 + Math.round(dx), sy, im.width, 3);
      }
      c.drawImage(tc, -pv[0] - 20, -pv[1]);
    } else c.drawImage(im, -pv[0], -pv[1]);
    c.restore();
  }
  function handPos(name, x, y, o = {}) {
    const m = charFrameMeta(name); const pv = MAN.char.pivot, s = CS * (o.s || 1);
    return [x + (m.hand[0] - pv[0]) * s, y + (m.hand[1] - pv[1]) * s];
  }
  function charAnchor(x, y, cx, cy, s = 1) { const pv = MAN.char.pivot; return [x + (cx - pv[0]) * CS * s, y + (cy - pv[1]) * CS * s]; }

  // fx: anchor (ax,ay) = fraction of the sprite's content box that is placed at (x,y)
  function drawFx(c, name, x, y, o = {}) {
    const im = IM['fx/' + name], m = MAN.fx[name]; if (!im || !m) return;
    const cw = m.w - 2 * m.pad, ch = m.h - 2 * m.pad, s = FXS * (o.s || 1) * (m.k || 1);
    const ax = o.ax == null ? .5 : o.ax, ay = o.ay == null ? 1 : o.ay;
    c.save(); c.translate(x, y); if (o.rot) c.rotate(o.rot);
    c.scale((o.flip ? -1 : 1) * s, s * (o.sy || 1)); c.globalAlpha = o.a == null ? 1 : o.a;
    if (o.add) c.globalCompositeOperation = 'lighter';
    if (o.glow) { c.shadowColor = o.glow; c.shadowBlur = (o.gb || 34) * (OV ? OV.blur : c.canvas.width / W); }
    c.drawImage(im, -(m.pad + cw * ax), -(m.pad + ch * ay));
    c.restore();
  }

  /* ---------- deterministic particles ---------- */
  function burst(c, t, t0, x, y, o) {
    const dt0 = t - t0; if (dt0 < 0 || dt0 > o.life) return;
    const n = o.n || 20;
    for (let i = 0; i < n; i++) {
      const r1 = hash(i + (o.seed || 1) * 17.3), r2 = hash(i * 3.1 + (o.seed || 1)), r3 = hash(i * 7.7 + 5 + (o.seed || 1));
      const ang = (o.ang || 0) + (r1 - .5) * (o.spread == null ? Math.PI * 2 : o.spread);
      const sp = (o.speed || 300) * (.35 + r2 * .9);
      const d = dt0 * (.6 + r3 * .8); if (d > o.life) continue;
      const px = x + Math.cos(ang) * sp * dt0 + (o.wind || 0) * dt0 * dt0;
      const py = y + Math.sin(ang) * sp * dt0 + .5 * (o.grav == null ? 500 : o.grav) * dt0 * dt0;
      const k = 1 - dt0 / o.life, sz = (o.size || 8) * (.5 + r3) * (o.shrink ? k : 1);
      if (o.type === 'smoke') { smokeBlob(c, px, py, sz * (1 + dt0 * 2.2), .5 * k); }
      else if (o.type === 'shard') {
        c.save(); c.translate(px, py); c.rotate(ang + dt0 * 6 * (r1 - .5)); c.globalAlpha = k; c.globalCompositeOperation = 'lighter';
        c.fillStyle = o.color || 'rgba(190,120,255,1)'; c.beginPath(); c.moveTo(-sz * 1.6, 0); c.lineTo(0, -sz * .35); c.lineTo(sz * 1.6, 0); c.lineTo(0, sz * .35); c.fill(); c.restore();
      } else glow(c, px, py, sz * 2.2, o.col || EMBER, k);
    }
  }
  function ring(c, x, y, r, u, col = '190,120,255', lw = 8) {         // ground shock ring
    if (u <= 0 || u >= 1) return; c.save(); c.globalCompositeOperation = 'lighter';
    c.strokeStyle = `rgba(${col},${(1 - u) * .9})`; c.lineWidth = lw * (1 - u) + 1; c.beginPath(); c.ellipse(x, y, r * eOut(u), r * eOut(u) * .26, 0, 0, 7); c.stroke(); c.restore();
  }
  function slash(c, x, y, ang, len, u, o = {}) {                       // procedural claw crescent
    if (u <= 0 || u >= 1) return;
    const head = eOut(clamp(u * 1.8)), tail = clamp((u - .35) / .65), n = 22, wmax = (o.w || 26) * (1 - u * .4);
    for (let k = 0; k < (o.claws || 3); k++) {
      const off = (k - ((o.claws || 3) - 1) / 2) * (o.gap || 22);
      c.save(); c.translate(x, y); c.rotate(ang); c.translate(0, off); c.globalCompositeOperation = 'lighter';
      const pts = [];
      for (let i = 0; i <= n; i++) { const p = lerp(tail, head, i / n), a = -1.05 + p * 2.1; pts.push([Math.cos(a) * len, Math.sin(a) * len * .55, Math.sin(Math.PI * i / n) * wmax * (1 - k * .15)]); }
      c.beginPath(); pts.forEach((p, i) => c[i ? 'lineTo' : 'moveTo'](p[0], p[1] - p[2] / 2)); for (let i = pts.length - 1; i >= 0; i--) c.lineTo(pts[i][0], pts[i][1] + pts[i][2] / 2);
      c.closePath(); const g = c.createLinearGradient(-len, 0, len, 0); g.addColorStop(0, 'rgba(120,50,220,0)'); g.addColorStop(.6, `rgba(190,120,255,${.9 * (1 - u)})`); g.addColorStop(1, `rgba(255,240,255,${1 - u})`);
      c.fillStyle = g; c.shadowColor = 'rgba(170,90,255,.9)'; c.shadowBlur = 18 * (OV ? OV.blur : 1); c.fill(); c.restore();
    }
  }
  function rays(c, x, y, u, n = 18, len = 900, col = '200,140,255') {  // flash rays
    if (u <= 0 || u >= 1) return; c.save(); c.translate(x, y); c.globalCompositeOperation = 'lighter';
    for (let i = 0; i < n; i++) {
      const a = i / n * Math.PI * 2 + hash(i) * .3, w = .035 + hash(i + 9) * .03, L = len * (.5 + hash(i + 3) * .7) * eOut(clamp(u * 2));
      const g = c.createLinearGradient(0, 0, Math.cos(a) * L, Math.sin(a) * L); g.addColorStop(0, `rgba(${col},${.9 * (1 - u)})`); g.addColorStop(1, `rgba(${col},0)`);
      c.fillStyle = g; c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(a - w) * L, Math.sin(a - w) * L); c.lineTo(Math.cos(a + w) * L, Math.sin(a + w) * L); c.fill();
    }
    c.restore(); glow(c, x, y, 260 * (1 - u * .4), WHITEP, 1 - u);
  }

  /* ---------- background (static, pre-rendered) ---------- */
  let BG = null;
  function makeBG() {
    const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d');
    const sky=g.createLinearGradient(0,0,0,H);
    [[0,'#110e28'],[.52,'#433563'],[.77,'#947da1'],[1,'#302749']].forEach(v=>sky.addColorStop(...v));
    g.fillStyle=sky;g.fillRect(0,0,W,H);
    for(let i=0;i<215;i++){
      const x=hash(i)*W,y=hash(i+456)*420;
      g.fillStyle='rgba(245,230,255,'+(.15+.65*hash(i+41))+')';g.fillRect(x,y,1.8,1.8);
      if(i%13===0)glow(g,x,y,6,WHITEP,.5);
    }
    glow(g,575,166,260,'rgba(176,149,220,A)',.39);
    g.fillStyle='#efe5fb';g.beginPath();g.arc(575,166,71,0,Math.PI*2);g.fill();
    g.fillStyle='#544670';g.beginPath();g.arc(595,150,64,0,Math.PI*2);g.fill();
    for(let j=0;j<4;j++){
      g.fillStyle=['#584873','#413761','#302747','#211c36'][j];
      g.beginPath();g.moveTo(0,H);
      for(let i=0;i<=W;i+=4) {
        const h=415+j*54-123*Math.pow(Math.abs(i/W-.5)*2,2)+36*Math.sin(i*.012+j*5)+19*Math.sin(i*.036+j*3)+6*hash(i+j);
        g.lineTo(i,h);
      }
      g.lineTo(W,H);g.closePath();g.fill();
    }
    const floor=g.createLinearGradient(0,GY-12,0,H);
    floor.addColorStop(0,'#594668');floor.addColorStop(1,'#131125');
    g.fillStyle=floor;g.fillRect(0,GY-12,W,H-GY+12);
    g.strokeStyle='#c7a2f228';
    for(let i=0;i<65;i++){
      g.beginPath();const x=hash(i+25)*W,y=GY+hash(i+3)*104;
      g.moveTo(x,y);g.lineTo(x+14+110*hash(i),y);g.stroke();
    }
    return c;
  }
  function drawBG(c, t, dark = 0) {
    if (OV) return;
    if (!BG) BG = makeBG(); c.drawImage(BG, 0, 0);
    for (let i = 0; i < 5; i++) { const x = ((i * 330 + t * (10 + i * 4)) % (W + 500)) - 250; smokeBlob(c, x, GY - 20 + i * 4, 260, .22); }
  }

  /* ---------- enemy (placeholder – swap drawEnemy for your own sprite) ---------- */
  const EC = document.createElement('canvas'); EC.width = 420; EC.height = 460;
  function renderEnemy() {
    const g=EC.getContext('2d');g.translate(210,269);
    glow(g,0,0,154,VIOLET,.66);
    g.strokeStyle='#d1afef';g.lineWidth=1.2;
    for(const r of [72,78]){g.beginPath();g.arc(0,0,r,0,Math.PI*2);g.stroke();}
    for(let i=0;i<12;i++){
      g.rotate(Math.PI/6);g.fillStyle='#e7ceff';g.fillRect(-1,82,2,i%3?5:15);
    }
    const pt=[[0,-107],[46,0],[0,107],[-46,0]];
    pt.forEach(([x,y],i)=>{
      g.fillStyle=['#eee0ff','#7038bc','#ad8ada','#72489d'][i];
      g.beginPath();g.moveTo(x,y);g.lineTo(...pt[(i+1)%4]);g.lineTo(0,-16);g.closePath();g.fill();g.stroke();
    });
    glow(g,0,-16,38,WHITEP,.84);
  }
  renderEnemy();
  const ETMP = document.createElement('canvas'); ETMP.width = 420; ETMP.height = 460;
  let previewTarget=true;
  function drawEnemy(c, x, y, e) {
    if (OV) { OV.toFront(); return; }        // in-game: the real enemy is a DOM element between the two canvases
    if (e.a <= .01 || !previewTarget) return;
    const air = clamp(-e.y / 220);
    c.save(); c.globalAlpha = .45 * (1 - air * .6) * e.a; c.fillStyle = '#000'; c.beginPath(); c.ellipse(x + e.x * 0 + e.gx, y, 110 * (1 - air * .35), 17 * (1 - air * .3), 0, 0, 7); c.fill(); c.restore();
    const g = ETMP.getContext('2d'); g.clearRect(0, 0, 420, 460); g.globalCompositeOperation = 'source-over'; g.drawImage(EC, 0, 0);
    if (e.flash > 0) { g.globalCompositeOperation = 'source-atop'; g.fillStyle = e.fcol; g.globalAlpha = clamp(e.flash) * .6; g.fillRect(0, 0, 420, 460); g.globalAlpha = 1; }
    if (e.tint > 0) { g.globalCompositeOperation = 'source-atop'; g.fillStyle = 'rgba(90,30,170,1)'; g.globalAlpha = e.tint * .35; g.fillRect(0, 0, 420, 460); g.globalAlpha = 1; }
    g.globalCompositeOperation = 'source-over';
    c.save(); c.translate(x + e.x, y + e.y); c.rotate(e.rot); c.scale(e.s * (1 + e.sq * .12), e.s * (1 - e.sq * .22)); c.globalAlpha = e.a; c.drawImage(ETMP, -210, -440); c.restore();
  }
  const newEnemy = () => ({ x: 0, y: 0, rot: 0, s: 1, sq: 0, a: 1, flash: 0, fcol: '#fff', tint: 0, gx: 0 });

  /* ---------- HUD helpers ---------- */
  function drawHP(c, x, y, hp, maxhp) {
    const w = 190; c.save(); c.translate(x - w / 2, y);
    c.fillStyle = 'rgba(10,6,22,.8)'; c.beginPath(); c.roundRect(-3, -3, w + 6, 16, 8); c.fill();
    const f = clamp(hp / maxhp); const g = c.createLinearGradient(0, 0, w, 0); g.addColorStop(0, '#ff5a7a'); g.addColorStop(1, '#ff9a5a');
    c.fillStyle = g; c.beginPath(); c.roundRect(0, 0, w * f, 10, 5); c.fill();
    c.fillStyle = '#e9dcff'; c.font = '600 12px system-ui,sans-serif'; c.textAlign = 'center'; c.fillText('Địch mẫu · ' + Math.max(0, Math.round(hp)) + ' / ' + maxhp, w / 2, -9); c.restore();
  }
  function drawDmg(c, x, y, txt, u, big) {
    c.save(); c.globalAlpha = 1 - Math.pow(u, 3); c.translate(x, y - eOut(u) * 70 - 10); const s = (big ? 1.5 : 1) * (1 + .5 * (1 - eBack(clamp(u * 4))));
    c.scale(s, s); c.font = '900 34px system-ui,sans-serif'; c.textAlign = 'center'; c.lineWidth = 6; c.strokeStyle = 'rgba(20,6,40,.95)'; c.strokeText(txt, 0, 0);
    c.fillStyle = big ? '#ffe9ff' : '#d9b8ff'; c.shadowColor = '#a35cff'; c.shadowBlur = 14; c.fillText(txt, 0, 0); c.restore();
  }

  /* =======================================================================
   *  Generic per-frame "world" state shared by every skill
   * ===================================================================== */
  function stepX(t, steps) {          // sum of eased step segments + hop height
    let x = 0, hop = 0, moving = 0;
    for (const s of steps) {
      const u = seg(t, s.t0, s.t1); x += s.dx * eIO(u);
      if (u > 0 && u < 1) { hop += Math.sin(Math.PI * u) * (s.hop || 9); moving = Math.sign(s.dx)*Math.sin(Math.PI*u); }
    }
    return { x, hop, moving };
  }
  function footDust(c, t, steps, px) {
    steps.forEach((s, i) => {
      const lands = [s.t1];
      lands.forEach(tl => { burst(c, t, tl, px + 0, GY - 4, { n: 7, life: .55, speed: 90, ang: -Math.PI / 2, spread: Math.PI * .9, grav: -30, size: 22, type: 'smoke', seed: 40 + i }); });
    });
  }

  /* =======================================================================
   *  SKILL 1 — NORMAL ATTACK  (3 chained hits, one animation)
   * ===================================================================== */
  // Khung nguồn và điểm đặt đều tính theo pixel của từng ô, gốc trên trái.
  function tile(c,key,i,x,y,width,o={}){
    const im=IM['atlas/'+key], sheet=MAN.sheets[key];
    if(!im || width<=0 || o.a<=0)return;
    const [sx,sy,sw,sh]=sheet.frames[i].rect;
    const w=width, h=width*sh/sw;
    c.save(); c.translate(x,y); c.rotate(o.rot||0);
    if(o.flip)c.scale(-1,1);
    c.globalAlpha=clamp(o.a??1);
    if(o.glow){c.shadowColor='#9957f8'; c.shadowBlur=o.glow*(OV?OV.blur:c.canvas.width/W)}
    c.drawImage(im,sx,sy,sw,sh,-w*(o.ax??.5),-h*(o.ay??.5),w,h);
    c.restore();
  }
  function caster(c,t,keys,px,py,lean=0){
    const [id]=pickFrame(t,keys);
    if(!id.includes('/')){
      drawChar(c,id,px,py,{rot:lean,wind:1.3,windBias:-1});
      return handPos(id,px,py);
    }
    const [name,i]=id.split('/'),f=MAN.sheets[name].frames[i];
    const [x,y]=f.pivot,[u,v]=f.hand,k=CS*343/f.height;
    const a=(u-x)*k,b=(v-y)*k;
    tile(c,name,i,px,py,f.rect[2]*k,{ax:x/f.rect[2],ay:y/f.rect[3],rot:lean});
    return [px+a*Math.cos(lean)-b*Math.sin(lean),py+a*Math.sin(lean)+b*Math.cos(lean)];
  }
  function crescent(c,t,t0,x,y,w,r=0,flip=false) {
    const d=t-t0;
    if(d<-.07||d>=.44)return;
    const i=d<.03?0:d<.17?1:2;
    tile(c,'moon',i,x,y,w*(.85+.22*eOut(seg(d,-.07,.31))),{flip,rot:r-.16+.32*seg(d,0,.44),a:seg(d,-.07,.01)*(1-seg(d,.21,.44)),glow:12});
  }
  function cutIn(c,t){
    if(t<.22||t>=1.61)return;
    const a=sm01(seg(t,.22,.46))*(1-sm01(seg(t,1.35,1.61)));
    const l=OV?OV.left:0,r=OV?OV.right:W,top=OV?OV.top:0,bt=OV?OV.bot:H;
    const h=Math.min((bt-top)*.94,(r-l)*.66),w=h*941/1672;
    const x=lerp(l,r,.60)+w*(.36*(1-eOut(seg(t,.22,.49)))-.28*eIO(seg(t,1.35,1.61)));
    const y=(top+bt)/2;
    c.save();c.globalAlpha=a*.38;c.fillStyle='#0a0417';FULL(c);c.restore();
    c.save();c.translate(x,y);c.globalAlpha=a;c.shadowColor='#af7eff';c.shadowBlur=25;
    c.strokeStyle='#e5d6ff';c.lineWidth=1.8;c.strokeRect(-w/2,-h/2,w,h);c.restore();
    tile(c,'unveil',0,x,y,w,{a});
    glow(c,x+w*.08,y-h*.30,55,WHITEP,.6*pulse(t,.5,.51));
  }
  const BAT={
    name:'Dạ Dực Toái Nguyệt',dur:5.98,
    hits:[
      {t:1.54,dmg:18,stop:.085,shake:6,flash:'rgba(162,95,242,.2)'},
      {t:3.02,dmg:26,stop:.105,shake:9,flash:'rgba(169,127,255,.27)'},
      {t:4.88,dmg:41,stop:.16,shake:15,flash:'rgba(220,191,255,.38)',big:true}
    ],
    draw(R){
      const {c,t,enemy:e}=R,ex=EX0, gy=GY,ey=gy-170;
      const steps=[{t0:.62,t1:.94,dx:31,hop:6},{t0:1.87,t1:2.18,dx:-18,hop:5},{t0:3.7,t1:4,dx:14,hop:6},{t0:5.32,t1:5.87,dx:-27,hop:5}];
      const st=stepX(t,steps),px=HOME+st.x,py=gy-st.hop;
      e.x=26*kick(t,1.54,.46)-20*kick(t,3.02,.65)+42*kick(t,4.88,.78);
      e.y=-arc(t,1.54,.43,18)-arc(t,3.02,.84,102)-arc(t,4.88,.8,97);
      e.rot=-.09*pulse(t,1.54,.39)+.18*pulse(t,3.02,.75)-.26*pulse(t,4.88,.73);
      e.flash=Math.max(decay(t,1.54,.18),decay(t,3.02,.21),decay(t,4.88,.30));
      e.sq=.55*decay(t,1.54,.16)+.72*decay(t,3.02,.21)+1.1*decay(t,4.88,.25);
      e.tint=.6*pulse(t,3.45,1.43);e.fcol='#dfbaff';
      const reach=clamp((OV?OV.right:W)-ex-60,76,203);
      const bat=(i,x,y,w,rot,alpha,flip=false)=>{
        const f=[0,1,2,1][Math.floor((t+i*.083)*13)%4];
        tile(c,'bat',f,x,y,w,{rot,flip,a:alpha,glow:8});
      };
      const orbit=back=>{
        if(t<1.81||t>=3.08)return;
        const u=seg(t,1.81,3.08),a=sm01(seg(u,0,.20))*(1-seg(u,.83,1));
        for(let i=0;i<8;i++){
          const angle=u*6.55+i*Math.PI/4,z=Math.sin(angle);
          if((z<0)!==back)continue;
          const x=ex+reach*Math.cos(angle)*(1-.63*eIn(u)),y=ey+78*z-96*u+24*Math.sin(angle*2);
          bat(i,x,y,116+34*z,.34*Math.cos(angle),a*(.81+.18*z),z>0);
        }
      };
      ink(c,t,2.25,3.72,ex,gy-9,470,.75,.3,.27);
      ink(c,t,3.34,5.22,ex,gy-340,470,.85,-.5);
      ink(c,t,4.74,5.92,ex,gy-15,600,.84,.5,.35);
      orbit(true);
      drawEnemy(c,ex,gy,e);
      const keys=[[0,'B1/0'],[.16,'B1/1'],[.35,'B1/2'],[.61,'B1/3'],[.81,'B1/4'],[.96,'B1/5'],
       [1.54,'B2/0'],[1.89,'B2/1'],[2.12,'B2/2'],[2.42,'B2/3'],[2.78,'B1/4'],[2.95,'B2/0'],
       [3.24,'B2/1'],[3.48,'B2/2'],[3.93,'B2/3'],[4.40,'B2/2'],[4.61,'B2/0'],[4.79,'B2/4'],
       [5.26,'B1/3'],[5.47,'B1/1'],[5.68,'B2/5']];
      c.save();c.fillStyle='rgba(0,0,0,.43)';c.beginPath();c.ellipse(px,gy+3,120,17,0,0,7);c.fill();c.restore();
      const hand=caster(c,t,keys,px,py,.01*st.moving-.016*pulse(t,3.5,.85));
      footDust(c,t,steps,px);
      glow(c,...hand,64,PURPLE,.91*(pulse(t,.17,1.12)+pulse(t,1.91,1.2)+pulse(t,3.4,1.48)));
      if(t>=.62&&t<1.04)drawFx(c,'c_ground_g2_orb',...hand,{s:.93,ay:.5,a:pulse(t,.62,.42),add:true});
      // Một đàn dơi tách thành hai đường cong rồi gặp nhau tại tâm mục tiêu.
      if(t>.80&&t<2.26)for(let i=0;i<9;i++){
        const q=seg(t,.8+i*.038,1.94+i*.038),side=i%2?1:-1;
        const u=seg(q,0,.523);
        const x=lerp(px+136,ex,u)+reach*eOut(seg(q,.523,1));
        const y=lerp(gy-295,ey,u)+side*(76+10*(i%4))*Math.sin(Math.PI*q/.523);
        bat(i,x,y,110+(i%3)*18,.16+side*.38*Math.cos(Math.PI*q/.523),seg(q,0,.13)*(1-seg(q,.71,1)));
      }
      orbit(false);
      crescent(c,t,1.54,ex,ey,307,-.65);
      crescent(c,t,3.02,ex,ey-61,355,.54,true);
      if(t>=2.71&&t<3.49)for(let i=0;i<5;i++){
        const u=seg(t,2.71+i*.033,3.33+i*.033);
        bat(i,lerp(ex+reach,ex-242,u),ey-42-42*i+124*u,124,.07,seg(u,0,.18)*(1-seg(u,.64,1)),true);
      }
      if(t>=3.24&&t<4.41)for(let i=0;i<9;i++){
        const u=seg(t,3.24+i*.03,4.16+i*.03),ang=u*4.6+i*.70;
        bat(i,ex-59+reach*Math.cos(ang)*(1-u),lerp(ey-10,gy-374,u)+Math.sin(ang)*116*(1-u),96-35*u,
          .55*Math.sin(ang),pulse(u,0,1),Math.sin(ang)>0);
      }
      if(t>=3.98&&t<5.13){
        const u=eIn(seg(t,4.43,4.91)),a=sm01(seg(t,3.98,4.32))*(1-seg(t,4.88,5.13));
        const x=ex-82+100*u,y=gy-382+219*u-22*pulse(t,4.18,.42);
        glow(c,x,y,226,PURPLE,.52*a);
        tile(c,'king',0,x,y,(295+238*eOut(seg(t,3.98,4.49)))*(1-.18*u),{rot:-.14+.46*u,a,glow:28});
      }
      crescent(c,t,4.88,ex,ey,448,.2);crescent(c,t,4.91,ex,ey,418,-.3,true);
      for(const h of BAT.hits){
        const k=h.big?1.46:1;
        ring(c,ex,gy,191*k,seg(t,h.t,h.t+.55));
        burst(c,t,h.t,ex,ey,{n:h.big?32:16,life:.73,speed:340*k,color:'rgba(209,162,255,1)',type:'shard',size:9,seed:Math.floor(h.t*73)});
      }
      if(t>=4.92&&t<5.84)for(let j=0;j<8;j++){
        const u=seg(t,4.92,5.84),sg=j%2?1:-1;
        bat(j,ex+sg*(62+j*22)*eOut(u),ey-(123+41*(j%4))*u,96-61*u,-sg*.52,pulse(u,0,1),sg<0);
      }
      return {px,py,ex};
    }
  };

  const NORMAL = {
    name: 'Đòn đánh thường', dur: 4.1,
    hits: [
      { t: .83, dmg: 18, stop: .06, shake: 6, flash: 'rgba(190,120,255,.25)', fx: 'dash' },
      { t: 2.03, dmg: 26, stop: .07, shake: 8, flash: 'rgba(190,120,255,.28)', fx: 'claw' },
      { t: 3.02, dmg: 41, stop: .10, shake: 14, flash: 'rgba(220,170,255,.4)', fx: 'ground', big: true },
    ],
    draw(R) {
      const { c, t } = R;
      const steps = [{ t0: .25, t1: .58, dx: 40 }, { t0: 1.4, t1: 1.66, dx: -22 }, { t0: 2.3, t1: 2.58, dx: 16 }, { t0: 3.55, t1: 4.0, dx: -34 }];
      const st = stepX(t, steps), px = HOME + st.x, py = GY - st.hop;
      const EX = EX0, EY = GY;
      // enemy motion
      const e = R.enemy;
      e.x = 26 * kick(t, .83, .5) + 22 * kick(t, 2.03, .55) + 12 * kick(t, 3.02, .6);
      e.y = -arc(t, 2.03, .55, 70) - arc(t, 3.02, .95, 190);
      e.rot = -.35 * pulse(t, 3.0, .95) - .08 * kick(t, 2.03, .5);
      e.sq = .8 * decay(t, .83, .2) + .6 * decay(t, 2.03, .2) + (t > 3.7 ? .5 * decay(t, 3.9, .25) : 0);
      e.flash = Math.max(.9 * decay(t, .83, .16), .9 * decay(t, 2.03, .16), .95 * decay(t, 3.02, .2));
      e.fcol = '#d9b0ff'; e.gx = 0;
      const ex = EX + e.x;

      // ---- back layer: ground FX of hit 3 sits UNDER the enemy ----
      const gs = 1.85;
      if (t >= 2.66 && t < 2.82) drawFx(c, 'n_claw_s1', EX, EY + 6, { s: gs, a: seg(t, 2.66, 2.74), glow: 'rgba(150,70,255,.7)' });
      if (t >= 2.82 && t < 3.5) { /* crack pool stays beneath claw */
        drawFx(c, 'n_claw_s1', EX, EY + 6, { s: gs, a: 1 - seg(t, 3.15, 3.5) });
      }
      // cat tornado behind enemy (hit 2)
      if (t >= 1.7 && t < 1.88) drawFx(c, 'n_cat2_tornado', EX + Math.min(143,Math.max(56,Math.min(264,(OV?OV.right:W)-EX-112))*.72), EY + 4, { s: 1.14+.26*seg(t,1.7,1.88), a: seg(t,1.7,1.77) });
      drawEnemy(c, EX, EY, e);

      // ---- caster ----
      const poseKeys = [[0, 'a_cast_3'], [.12, 'a_cast_4'], [.2, 'a_cast_5'], [.245,'c3_4'], [.3, 'a_cast_0'], [.42, 'a_cast_1'], [.49,'a_pC_0'], [.56, 'a_pB_0'], [.66, 'a_pB_1'], [.78, 'a_pB_2'], [.9, 'a_pB_3'],
        [1.1, 'a_pB_4'], [1.21,'c4_4'], [1.27,'a_pC_4'], [1.34, 'a_pB_5'], [1.4,'a_cast_0'], [1.46, 'a_pC_0'], [1.6, 'a_pC_1'], [1.76, 'a_pC_2'], [1.95, 'a_pC_3'], [2.08,'c4_4'], [2.15, 'a_pC_4'], [2.34, 'a_pC_5'],
        [2.55, 'a_cast_0'], [2.64, 'a_cast_1'], [2.735,'a_cast_0'], [2.8,'c3_4'], [2.85, 'a_cast_2'], [3.2, 'a_cast_3'], [3.6, 'a_cast_4'], [3.8, 'a_cast_5']];
      const [pose] = pickFrame(t, poseKeys);
      const lean = .02 * st.moving * Math.sin(Math.PI * seg(t, .25, .58)) - .02 * pulse(t, 3.55, .45);
      c.save(); c.globalAlpha = .5; c.fillStyle = '#000'; c.beginPath(); c.ellipse(px - 5, GY + 2, 120, 18, 0, 0, 7); c.fill(); c.restore();
      drawChar(c, pose, px, py, { rot: lean, wind: 2.2, windBias: -1 });
      footDust(c, t, steps, px);
      const sh = charAnchor(px, py, 93, 84);                       // cat-on-shoulder anchor
      const hand = handPos(pose, px, py);

      // ---- HIT 1 : the cat leaps and pierces through the enemy ----
      // Mèo co người trên vai, bật lên, duỗi dài rồi xuyên mục tiêu.
      const far = Math.max(56,Math.min(264,(OV?OV.right:W)-EX-112));
      const landX=EX+far;
      const cat=(i,x,y,scale,ax,ay,al=1,flip=false,rot=0)=>drawFx(c,'md_cat_'+i,x,y,
        {s:scale,ax,ay,a:al,flip,rot,glow:'rgba(141,79,246,.65)',gb:23});
      if(t>=.32&&t<.565) {
        const u=seg(t,.32,.565);
        cat(0,sh[0]+15*u,sh[1]+6*pulse(t,.32,.245),.36+.10*u,.58,.86,sm01(seg(u,0,.44)));
      }
      if(t>=.565&&t<.93){
        const u=seg(t,.565,.83),v=seg(t,.83,.93);
        const x=lerp(sh[0]+16,EX,u*(.76+.24*u))+far*.55*eOut(v);
        const y=lerp(sh[1]-27,EY-190,u)-116*Math.sin(Math.PI*u)+30*v;
        const scale=.46+.54*eOut(u);
        if(t<.615)cat(1,x,y,scale,.53,.52);
        else if(t<.67)drawFx(c,'n_cat1_leap',x,y,{s:scale*1.43,ay:.5,rot:-.13,glow:'#8a52ee',gb:23});
        else if(t<.738)cat(2,x,y,scale,.62,.50,1,false,.18);
        else {
          const n=t<.806?'n_cat1_dashA':'n_cat1_dashB';
          const a=1-sm01(seg(t,.89,.93)),rot=.43*(1-v)+.08;
          for(let j=3;j>=0;j--)drawFx(c,n,x-j*25,y-j*11,{s:1.46+.22*u,ax:.82,ay:.5,rot,
            a:a*(j?.23/j:1),glow:j?null:'rgba(175,94,255,.8)',gb:32});
        }
      }
      if(t>=.9&&t<1.04){
        const u=seg(t,.9,1.04);
        cat(3,lerp(EX+far*.54,landX-22,u),lerp(EY-155,EY-66,u*u),1.01,.65,.62,seg(t,.9,.93));
      }
      if(t>=1.04&&t<1.12)cat(4,landX-22+14*seg(t,1.04,1.12),EY,1.04,.6,.8);
      if(t>=1.12&&t<1.55){
        const u=eOut(seg(t,1.12,1.37));
        drawFx(c,t<1.25?'n_cat1_runA':'n_cat1_runB',landX-8+14*u,EY,
          {s:1.36,ax:.62,a:1-seg(t,1.38,1.55),glow:'rgba(149,72,255,.56)'});
      }
      // slash across the enemy
      slash(c, EX, EY - 160, -.15, 190, seg(t, .81, 1.05), { claws: 1, w: 34 });
      burst(c, t, .83, EX, EY - 150, { n: 16, life: .5, speed: 380, color: 'rgba(200,140,255,1)', type: 'shard', size: 8, seed: 1 });
      ring(c, EX, EY, 140, seg(t, .83, 1.2));

      // ---- HIT 2 : cat → smoke → appears behind enemy and claws upward ----
      const bx = EX + Math.min(143,far*.72);
      if (t >= 1.42 && t < 1.62) drawFx(c, 'n_cat2_puff', landX, EY + 6, { s: 1.5, a: pulse(t, 1.42, .2) });
      if (t >= 1.58 && t < 1.74) { const u = seg(t, 1.58, 1.74); drawFx(c, 'n_cat2_streak', lerp(landX+20, bx, eOut(u)), EY - 60, { s: 1.5, ax: .5, ay: .5, flip: true, glow: 'rgba(170,90,255,.8)' }); }
      if (t >= 1.86 && t < 2.04) drawFx(c, 'n_cat2_vortex', bx, EY + 8, { s: 1.26, a:1-seg(t,1.91,1.99), flip: true, ax: .5, glow: 'rgba(170,90,255,.8)' });
      if(t>=1.92&&t<2.08){
        const u=eOut(seg(t,1.9,2.16));
        cat(5,bx-83*u,EY-94-u*230,.88+.29*u,.55,.54,seg(t,1.92,1.98)*(1-seg(t,1.995,2.08)),true);
      }
      if (t >= 2.0 && t < 2.28) { const u = seg(t, 2.0, 2.28); drawFx(c, 'n_cat2_slash', bx - 20 - u * 30, EY + 10 - eOut(u) * 40, { s: 1.05+.24*eOut(u), a:seg(t,2,2.045)*(1-seg(t,2.2,2.28)), flip: true, ax: .55, glow: 'rgba(190,120,255,.95)', gb: 44 }); }
      if (t >= 2.26 && t < 2.5) drawFx(c, 'n_cat2_land', bx - 40, EY + 6, { s: 1.5, flip: true, a: 1 - seg(t, 2.38, 2.5), glow: 'rgba(150,70,255,.6)' });
      slash(c, EX - 10, EY - 120, -1.0, 210, seg(t, 2.03, 2.3), { claws: 3, w: 30, gap: 26 });
      burst(c, t, 2.03, EX, EY - 130, { n: 22, life: .6, speed: 420, color: 'rgba(200,140,255,1)', type: 'shard', size: 9, seed: 2 });
      // cat dissolves into smoke and flies back onto her shoulder
      if (t >= 2.4 && t < 2.62) { const u = seg(t, 2.4, 2.62); const x = lerp(bx - 40, sh[0], eIO(u)), y = lerp(EY - 70, sh[1], eIO(u)); drawFx(c, 'n_cat1_dashA', x, y, { s: 1.22-.75*u, flip: true, ax: .76, ay: .5, rot:.38, a: 1-seg(u,.72,1), glow: 'rgba(170,90,255,.9)' }); }
      burst(c, t, 2.6, sh[0], sh[1], { n: 12, life: .5, speed: 150, type: 'smoke', size: 22, grav: -60, seed: 5 });

      // ---- HIT 3 : snap → giant shadow claw bursts out of the ground ----
      if (t >= 2.5 && t < 2.62) drawFx(c, 'n_claw_s0_orb', hand[0], hand[1], { s: 1.3, ax: .5, ay: .5, add: true, a: seg(t, 2.5, 2.6) });
      if (t >= 2.62 && t < 2.78) drawFx(c, 'n_claw_s1_orb', hand[0], hand[1], { s: 1.6, ax: .5, ay: .5, add: true, a: 1 - seg(t, 2.7, 2.78) });
      if (t >= 2.66 && t < 2.72) glow(c, hand[0], hand[1], 90, WHITEP, 1 - seg(t, 2.66, 2.72));
      if(t>=2.8&&t<3.7) {
        const cl=Math.min(1.46, (EY-(OV?OV.top:0)-26)/451);
        sequence(c,t,[[2.8,'n_claw_s2'],[2.89,'n_claw_s3'],[3.015,'n_claw_s4'],[3.26,'n_claw_s5']],EX,EY+8,
          {s:cl*(.74+.26*eOut(seg(t,2.8,3.05))),glow:'rgba(170,90,255,.88)',gb:34,a:seg(t,2.8,2.84)*(1-seg(t,3.31,3.7))});
      }
      ink(c,t,3.16,3.88,EX,EY-12,570,.67,.3,.29);
      burst(c, t, 3.02, EX, EY - 40, { n: 26, life: .9, speed: 460, ang: -Math.PI / 2, spread: 2.2, color: 'rgba(200,140,255,1)', type: 'shard', size: 9, seed: 3 });
      burst(c, t, 2.95, EX, EY, { n: 14, life: .8, speed: 160, ang: -Math.PI / 2, spread: 2.6, size: 26, type: 'smoke', grav: -10, seed: 4 });
      ring(c, EX, EY, 230, seg(t, 3.0, 3.5), '190,120,255', 10);
      slash(c, EX + 10, EY - 120, -1.57, 230, seg(t, 3.02, 3.3), { claws: 3, w: 34, gap: 30 });
      return { ex, ey: EY, px, py };
    }
  };
  // afterimage trail
  function ghost(c, t, name, x, y, s, t0, t1, fx, fy) {
    for (let k = 1; k <= 4; k++) { const u = seg(t, t0, t1) - k * .09; if (u <= 0) continue; drawFx(c, name, fx(u), fy(u), { s, ay: .5, ax: .8, a: .28 * (1 - k / 5), add: true }); }
  }

  /* =======================================================================
   *  SKILL 2 — COMBO (5 steps)
   * ===================================================================== */
  const COMBO = {
    name: 'Đòn liên kích', dur: 7.6,
    hits: [
      { t: 2.27, dmg: 30, stop: .07, shake: 8, flash: 'rgba(170,90,255,.22)' },
      { t: 3.52, dmg: 52, stop: .08, shake: 12, flash: 'rgba(190,120,255,.30)' },
      { t: 4.9, dmg: 64, stop: .10, shake: 16, flash: 'rgba(190,120,255,.34)' },
      { t: 6.12, dmg: 98, stop: .14, shake: 22, flash: 'rgba(230,190,255,.55)', big: true },
    ],
    draw(R) {
      const { c, t } = R;
      const steps = [{ t0: .2, t1: .52, dx: 34 }, { t0: 1.72, t1: 1.98, dx: -16 }, { t0: 3.0, t1: 3.26, dx: 22 }, { t0: 4.2, t1: 4.45, dx: -20 }, { t0: 5.45, t1: 5.7, dx: 18 }, { t0: 6.7, t1: 7.2, dx: -38 }];
      const st = stepX(t, steps), px = HOME + st.x, py = GY - st.hop;
      const e = R.enemy; const EY = GY;
      // enemy trajectory -------------------------------------------------
      const rise = eOut(seg(t, 2.27, 2.72));
      const fall = seg(t, 3.52, 3.98);
      const hover = Math.sin(t*5)*6*rise*(1-seg(t,3.38,3.52));
      e.x = 22 * kick(t, 2.27, .5) + 120 * eOut(seg(t, 3.52, 4.0)) * (1-eIO(seg(t,6.18,7.05)));
      e.y = (t < 3.52 ? -190 * rise - hover : -190 * (1 - eIn(fall)) - arc(t, 3.52, .46, 50)) - arc(t, 6.12, .9, 120) + 12 * pulse(t, 4.9, .2);
      e.rot = (t < 3.52 ? -.28 * rise : -.28*(1-seg(t,3.52,3.7))+1.1 * eOut(seg(t, 3.52, 3.8)) * (1 - seg(t, 3.8, 3.98))) - .2 * pulse(t, 6.12, .7);
      e.sq = (t > 3.9 && t < 4.2 ? .7 * decay(t, 3.98, .2) : 0) + 1.1 * decay(t, 4.9, .3) + .5 * decay(t, 2.27, .15);
      e.flash = Math.max(.9 * decay(t, 2.27, .16), .9 * decay(t, 3.52, .16), 1 * decay(t, 4.9, .2), 1 * decay(t, 6.12, .26));
      e.fcol = '#d9b0ff'; e.tint = pulse(t, .9, 1.7) * .8; e.gx = 0;
      const groundX = (tt) => EX0 + 120 * eOut(seg(tt, 3.52, 4.0));

      // ---- step 1 : ground turns to shadow (UNDER enemy) ----
      const g = [[1.0, 'c_ground_g1', 1.6], [1.18, 'c_ground_g2', 1.6], [1.34, 'c_ground_g3', 1.7], [1.52, 'c_ground_g4', 1.7], [1.8, 'c_ground_g5', 1.7]];
      if(t>=1&&t<2.9)sequence(c,t,g,EX0,EY+10,{s:1.52+.16*seg(t,1,1.5),a:seg(t,1,1.08)*(1-seg(t,2.5,2.9)),glow:'rgba(130,60,230,.7)',gb:30});
      ink(c,t,.91,2.24,EX0,EY,580,.8,.5,.27);
      ink(c,t,2.56,3.49,EX0,EY-205-90*seg(t,2.56,3.49),485,.83);
      ink(c,t,3.85,4.78,groundX(t)-86,EY-216,460,.66,-1.5);
      // night-spike burst (step 5): its back half sits behind the enemy
      const gx5 = groundX(5.8), cy5 = EY - 150 + e.y * .55;
      const spU = seg(t, 5.94, 6.14), spLife = seg(t, 6.5, 7.1);
      const spR = Math.max(225, Math.min(320, (OV ? OV.right : W) - gx5 + 15));          // radius, kept (mostly) inside the stage
      const spS = spU > 0 ? (.1 + (spR * 2 / (818 * FXS) - .1) * eOut(spU)) * (1 + .1 * seg(t, 6.14, 7.1)) : 0;
      if (spU > 0 && spLife < 1) drawFx(c, 'g_spikes', gx5, cy5, { s: spS * .9, ax: .5, ay: .5, rot: .3 - .2 * seg(t, 5.94, 7.1), a: (1 - spLife) * .9, glow: 'rgba(150,70,255,.9)', gb: 40 });
      drawEnemyLayerBeforeFx(R, e, EX0, EY);

      // ---- wolves (step 2) – drawn at the enemy's feet ----
      const wk = [[1.96, 'c_wolf_w0'], [2.054, 'c_wolf_w1'], [2.134,'plus_wolf'], [2.21, 'c_wolf_w2'], [2.4, 'c_wolf_w3'], [2.56, 'c_wolf_w4'], [2.78, 'c_wolf_w5']];
      if(t>=1.96&&t<3){
        const u=seg(t,1.96,3);
        sequence(c,t,wk,EX0,EY+8-70*u*u,{s:1.18+.31*eOut(seg(t,1.96,2.4)),ay:.96,
          a:seg(t,1.96,2.04)*(1-seg(t,2.78,3)),glow:'rgba(160,80,255,.75)',gb:32});
      }
      burst(c, t, 2.27, EX0, EY - 120, { n: 26, life: .8, speed: 520, color: 'rgba(200,140,255,1)', type: 'shard', size: 9, seed: 7 });
      slash(c, EX0 - 20, EY - 150, -1.2, 230, seg(t, 2.42, 2.7), { claws: 2, w: 30 });

      // ---- raven (step 3) – hits the airborne enemy ----
      const rk = [[3.04, 'c_raven_r0'], [3.169, 'c_raven_r1'], [3.274,'plus_raven'], [3.364, 'c_raven_r2'], [3.45, 'c_raven_r3'], [3.7, 'c_raven_r4'], [3.88, 'c_raven_r5']];
      if(t>=3.04&&t<4.2) {
        const u=seg(t,3.04,3.53),v=eOut(seg(t,3.53,4.2));
        sequence(c,t,rk,EX0-102+130*u+90*v,EY-253-64*Math.sin(u*Math.PI)+73*v,
          {s:1.11+.30*eOut(u)-.16*v,ay:.5,rot:-.18+.29*u,
           a:seg(t,3.04,3.14)*(1-seg(t,3.94,4.2)),glow:'rgba(160,80,255,.7)',gb:30});
      }
      burst(c, t, 3.52, EX0 + 60, EY - 250, { n: 28, life: .9, speed: 480, ang: 0, spread: 2.4, color: 'rgba(200,140,255,1)', type: 'shard', size: 9, seed: 8 });
      slash(c, EX0 + 30, EY - 250, .2, 250, seg(t, 3.5, 3.78), { claws: 3, w: 34, gap: 24 });

      // ---- panther (step 4) ----
      const gx4 = groundX(4.6);
      if(t>=4.28&&t<5.5){
        const u=seg(t,4.28,4.61),v=seg(t,4.61,4.91),w=seg(t,4.91,5.5);
        const x=gx4-192+221*v, y=EY-102-216*eOut(u)+197*v*v;
        const keys=[[4.28,'c_panther_p0'],[4.425,'c_panther_p1'],[4.58,'c_panther_p2'],[4.687,'c_panther_p3'],[4.775,'plus_panther'],[4.865,'c_panther_p4'],[5.12,'c_panther_p5']];
        const [nm,ii]=pickFrame(t,keys), mix=ii?sm01(seg(t,keys[ii][0],keys[ii][0]+.055)):1;
        const frame=(j,alpha)=>{
          const ground=j>=5;
          drawFx(c,keys[j][1],x,ground?EY+9:y,{s:([1.08,1.06,1.29,1.34,1.32,1.34,1.36][j])*(.84+.16*eOut(u)),
            ax:[.63,.73,.8,.81,.80,.86,.85][j],ay:ground?.98:.5,rot:ground?0:-.2*(1-u)+.20*v,
            a:alpha*seg(t,4.28,4.35)*(1-seg(w,.53,1)),glow:'rgba(171,88,255,.8)',gb:33});
        };
        if(mix<1)frame(ii-1,1-mix);frame(ii,mix);
      }
      ink(c,t,5.05,5.89,gx4-55,EY-65,500,.65,2,.47);
      slash(c, gx4 + 10, EY - 90, -1.15, 200, seg(t, 4.9, 5.15), { claws: 3, w: 32, gap: 26 });
      burst(c, t, 4.9, gx4 + 20, EY - 10, { n: 22, life: .7, speed: 420, ang: -Math.PI / 2, spread: 2.6, color: 'rgba(200,140,255,1)', type: 'shard', size: 9, seed: 9 });
      ring(c, gx4, EY, 210, seg(t, 4.9, 5.35));

      crescent(c,t,3.52,EX0+38,EY-256,330,-.12);
      crescent(c,t,4.9,gx4,EY-105,302,.37,true);
      // ---- step 5 : the burst of night spikes (front half; the back half was drawn behind the enemy) ----
      if (spU > 0 && spLife < 1) {
        const sa = 1 - spLife;
        drawFx(c, 'g_spikes', gx5, cy5, { s: spS, ax: .5, ay: .5, rot: -.12 + .22 * seg(t, 5.94, 7.1), a: sa, glow: 'rgba(200,140,255,.95)', gb: 54 });
        drawFx(c, 'g_spikes', gx5, cy5, { s: spS * .62, ax: .5, ay: .5, rot: .5 - .4 * seg(t, 5.94, 7.1), a: .55 * sa, add: true });
        glow(c, gx5, cy5, spR * .9 * (1 - seg(t, 6.1, 6.6)), WHITEP, .85 * (1 - seg(t, 6.1, 6.6)) * spU);
      }
      // charge-up: the darkness collapses into one point on the enemy before it detonates
      if (t >= 5.5 && t < 5.96) { const u = seg(t, 5.5, 5.96); glow(c, gx5, cy5, 30 + 170 * (1 - u) * (1 - u), VIOLET, .8 * u + .1); glow(c, gx5, cy5, 18 + 26 * u, WHITEP, u); smokeBlob(c, gx5, cy5, 70 * (1 - u * .5), .6 * u); }
      burst(c, t, 6.12, gx5, cy5, { n: 44, life: 1.1, speed: 700, color: 'rgba(200,140,255,1)', type: 'shard', size: 12, seed: 11 });
      burst(c, t, 6.12, gx5, EY - 20, { n: 16, life: 1.0, speed: 220, ang: -Math.PI / 2, spread: 3, size: 34, type: 'smoke', grav: -30, seed: 12 });
      ring(c, gx5, EY, 360, seg(t, 6.12, 6.8), '190,120,255', 14);
      ring(c, gx5, EY, 240, seg(t, 6.16, 6.7), '230,190,255', 8);
      rays(c, gx5, cy5, seg(t, 6.12, 6.5), 20, 760);

      // ---- caster ----
      const pk = [[0,'c7_5'],[.1,'C1/0'],[.235,'C1/1'],[.39,'C1/2'],[.55,'c7_0'],[.67,'c7_1'],[.84,'c7_2'],[1.08,'c7_3'],[1.42,'c7_4'],
        [1.58,'c4_0'],[1.7,'C1/3'],[1.88,'C1/4'],[2.09,'C1/3'],[2.21,'C1/5'],[2.57,'c4_3'],[2.75,'c4_4'],[2.88,'c3_1'],
        [3.01,'c5_0'],[3.13,'C2/0'],[3.29,'C2/1'],[3.42,'C2/2'],[3.51,'C2/3'],[3.78,'c5_3'],[3.95,'c4_4'],[4.12,'c4_0'],
        [4.24,'c6_0'],[4.36,'c6_1'],[4.5,'c6_2'],[4.71,'c6_3'],[4.83,'C1/3'],[4.92,'C1/4'],[5.18,'C1/0'],[5.35,'C2/4'],
        [5.68,'C2/5'],[6.19,'C2/2'],[6.41,'c4_4'],[6.55,'c3_4'],[6.9,'c3_5']];
      c.save(); c.globalAlpha=.5;c.fillStyle='#000';c.beginPath();c.ellipse(px-5,GY+2,120,18,0,0,7);c.fill();c.restore();
      const hand=caster(c,t,pk,px,py,.02*st.moving);
      footDust(c,t,steps,px);
      // glowing orbs in the hand (step 1 and step 5)
      const og = [[.55, 'c_ground_g0_orb'], [.9, 'c_ground_g1_orb'], [1.3, 'c_ground_g2_orb'], [1.55, 'c_ground_g3_orb']];
      if (t >= .55 && t < 1.8) { const [n] = pickFrame(t, og); drawFx(c, n, hand[0] + 6, hand[1] - 4, { s: 1.3, ax: .5, ay: .5, add: true, a: seg(t, .55, .7) * (1 - seg(t, 1.6, 1.8)) }); }
      thread(c,t,hand,EX0,EY-26);
      if(t>=5.48&&t<5.99) {
        const u=seg(t,5.735,5.97),v=u*u;
        const x=lerp(hand[0]+6,gx5,v),y=lerp(hand[1]-4,cy5,v)-50*Math.sin(Math.PI*u);
        drawFx(c,u<.48?'c_ground_g4_orb':'c_ground_g5_orb',x,y,{s:1.02+.62*seg(t,5.48,5.84),
          ax:.5,ay:.5,add:true,a:seg(t,5.48,5.59)*(1-seg(t,5.94,5.99))});
        glow(c,x,y,52+44*u,PURPLE,.68*seg(t,5.48,5.59));
      }
      if(t>=5.89&&t<6.18)glow(c,gx5,cy5,134,WHITEP,pulse(t,5.89,.29));
      return {};
    }
  };
  function drawEnemyLayerBeforeFx(R, e, x, y) { drawEnemy(R.c, x, y, e); }

  /* =======================================================================
   *  SKILL 3 — FINISHER  "Dạ Long"
   *   0.0  she raises her hand
   *   1.5  she sweeps her arm → the screen blacks out and a river of night mist runs across it
   *   3.2  the light returns, the mist is gone
   *   3.95 a shadow vortex opens, the WHOLE dragon rises out of it and roars (5.0)
   *   5.7  shot 1 · 6.55 shot 2 · 7.9 fully-charged shot → blast + explosion on the enemy
   *   8.8  the dragon dissolves and sinks back into the night
   * ===================================================================== */
  const DRG = { w: 803, h: 765, base: [.55, .94], muzzle: [.695, .309], orb: [.664, .288], eye: [.608, .2435] };
  const DOFF = [];                                   // offscreen canvases (one per crossfade layer)
  const sm01 = x => { x = clamp(x); return x * x * (3 - 2 * x); };
  // one dragon frame, with a travelling wave down the body and an optional "sink into the mist" mask
  function dragonFrame(c, slot, name, bx, by, S, o = {}) {
    const im = IM['fx/' + name]; if (!im || !(o.a == null || o.a > .004)) return;
    const w0 = im.width, h0 = im.height;
    let cv = DOFF[slot]; if (!cv) cv = DOFF[slot] = document.createElement('canvas');
    if (cv.width !== w0 || cv.height !== h0) { cv.width = w0; cv.height = h0; }
    const g = cv.getContext('2d'); g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, w0, h0);
    const amp = o.wave == null ? 9 : o.wave, STEP = 3;
    for (let sy = 0; sy < h0; sy += STEP) {
      const k = sm01((sy / h0 - .3) / .38);          // head stays steady, body & tail sway
      const dx = (Math.sin(TNOW * 2.7 - sy * .02) * amp + Math.sin(TNOW * 1.4 + sy * .007) * amp * .45) * k;
      g.drawImage(im, 0, sy, w0, STEP, Math.round(dx), sy, w0, STEP);
    }
    if (o.sink > 0) {                                  // eaten from the feet up
      const y0 = h0 * (1.04 - o.sink * 1.05), gr = g.createLinearGradient(0, y0, 0, y0 + h0 * .3);
      gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(0,0,0,1)');
      g.globalCompositeOperation = 'destination-out'; g.fillStyle = gr; g.fillRect(0, Math.max(0, y0), w0, h0);
    }
    c.save(); c.translate(bx, by); if (o.rot) c.rotate(o.rot); c.scale(S * (o.sx || 1), S * (o.sy || 1));
    c.globalAlpha = o.a == null ? 1 : o.a;
    if (o.glow) { c.shadowColor = o.glow; c.shadowBlur = (o.gb || 30) * (OV ? OV.blur : c.canvas.width / W); }
    c.drawImage(cv, -w0 * DRG.base[0], -h0 * DRG.base[1]); c.restore();
  }
  // crossfade list [[t0, name, fade], ...] -> [[name, alpha], ...]
  function xfade(t, keys) {
    let i = -1; keys.forEach((k, j) => { if (t >= k[0]) i = j; });
    if (i < 0) return [];
    const u = keys[i][2] > 0 ? sm01(seg(t, keys[i][0], keys[i][0] + keys[i][2])) : 1;
    return i === 0 ? [[keys[i][1], u]] : (u < 1 ? [[keys[i - 1][1], 1-u*u], [keys[i][1], u]] : [[keys[i][1], 1]]);
  }
  // night mist: a wide soft sheet, stretched between two x positions, bottom on the ground
  function mistSheet(c, name, x0, x1, yb, hh, a) {
    const im = IM['fx/' + name]; if (!im || a <= .003 || x1 - x0 < 10) return;
    c.save(); c.globalAlpha = Math.min(1, a); c.drawImage(im, x0, yb - hh, x1 - x0, hh); c.restore();
  }
  // glowing ribbon following the hand
  function handTrail(c, t, t0, t1, at, w = 22) {
    if (t < t0 || t > t1 + .35) return;
    const N = 12, pts = [];
    for (let i = 0; i <= N; i++) pts.push(at(Math.min(t, t1) - (N - i) * .028));
    c.save(); c.globalCompositeOperation = 'lighter'; c.lineCap = 'round'; c.lineJoin = 'round';
    for (let i = 1; i <= N; i++) {
      const k = i / N, fade = 1 - seg(t, t1, t1 + .35);
      c.strokeStyle = `rgba(${150 + 90 * k|0},${90 + 100 * k|0},255,${k * k * .9 * fade})`; c.lineWidth = w * k;
      c.beginPath(); c.moveTo(pts[i - 1][0], pts[i - 1][1]); c.lineTo(pts[i][0], pts[i][1]); c.stroke();
    }
    c.restore();
  }
  // sparks sucked into a point (charging)
  function converge(c, t, t0, t1, x, y, n, R0, col = EMBER) {
    if (t < t0 || t > t1) return;
    const u = seg(t, t0, t1);
    for (let i = 0; i < n; i++) {
      const ph = (hash(i + 5) + u * (1.4 + hash(i + 9))) % 1, ang = hash(i + 1) * 6.283 + u * 5 * (hash(i + 3) - .3), r = R0 * (1 - ph);
      glow(c, x + Math.cos(ang) * r, y + Math.sin(ang) * r * .8, 5 + 9 * ph, col, (1 - ph * .3) * Math.min(1, u * 4) * Math.min(1, (1 - u) * 6 + .3));
    }
  }

  const FINISHER = {
    name: 'Đòn kết liễu', dur: 11.0, killsAt: 8.2,
    hits: [
      { t: 5.95, dmg: 200, stop: .06, shake: 10, flash: 'rgba(190,120,255,.30)' },
      { t: 6.8, dmg: 200, stop: .08, shake: 14, flash: 'rgba(190,120,255,.36)' },
      { t: 8.2, dmg: 9999, stop: .24, shake: 30, flash: 'rgba(240,215,255,.6)', big: true },
    ],
    // screen goes black while the mist runs through, then the light returns and the mist is gone
    dark(t) { return kf(t, [[0, 0], [1.4, .06], [2.05, .9], [3.1, .92], [3.8, .2], [4.2, 0], [4.9, .22], [7.6, .36], [8.1, .55], [8.2, .66], [8.7, .36], [9.6, .26], [10.6, 0]], x => x); },
    draw(R) {
      const { c, t } = R, e = R.enemy, EY = GY;
      const steps = [{ t0: 1.4, t1: 1.85, dx: 22 }, { t0: 9.6, t1: 10.4, dx: -22 }];
      const st = stepX(t, steps), px = HOME + st.x, py = GY - st.hop;
      const H1 = 5.95, H2 = 6.8, H3 = 8.2;
      // ---- enemy: rocked by each shot, thrown back by the last one, then settles for the collapse ----
      e.x = 30 * kick(t, H1, .5) + 40 * kick(t, H2, .5) + 100 * eOut(seg(t, H3, H3 + .45)) * (1 - eIO(seg(t, H3 + .9, H3 + 2.3)));
      e.y = -arc(t, H3, 1.0, 70) - 12 * pulse(t, H2, .3);
      e.rot = -.12 * pulse(t, H1, .45) - .16 * pulse(t, H2, .45) - .42 * pulse(t, H3 - .02, 1.5);
      e.sq = .7 * decay(t, H1, .2) + .8 * decay(t, H2, .2) + 1.3 * decay(t, H3, .35);
      e.flash = Math.max(.9 * decay(t, H1, .2), 1 * decay(t, H2, .22), 1 * decay(t, H3, .5));
      e.fcol = '#d9b0ff'; e.tint = seg(t, 4.4, 5.5) * .3 * (1 - seg(t, 8.8, 10.2)); e.gx = 0;
      if(!OV)e.a=1-seg(t,8.32,9.04);
      const ex = EX0 + e.x, ecy = EY - 165 + e.y;                 // enemy centre
      const D = FINISHER.dark(t) * (OV ? seg(t, 0, .4) : 1);

      // ---- dragon placement (fits the stage, muzzle aimed at the enemy) ----
      const TS = 3.95;                                            // moment the dragon is summoned
      const topLim = OV ? OV.top : 0;
      const DS = Math.max(.64,Math.min(1.57,(GY-topLim-30)/(DRG.h*FXS*DRG.base[1])));
      const S = FXS * DS, dh = DRG.h * S, dw = DRG.w * S;
      const gap = Math.max(106,Math.min((EX0-HOME)*.335,178*DS));
      const bx0 = EX0 - gap - (DRG.muzzle[0] - DRG.base[0]) * dw, by0 = GY + 14;
      const rise = 1 - eOut(seg(t, TS, TS + 1.1));
      const rec = 22 * DS * (kick(t, 5.7, .5) + kick(t, 6.55, .5) + 1.7 * kick(t, 7.9, .8));       // recoil when firing
      const sinkT = seg(t, 9.2, 10.4);
      const dBob = Math.sin(t * 2.3) * 8 * DS;
      const dx = bx0 - rec, dy = by0 + dBob + rise * 70 * DS + eIn(sinkT) * 120 * DS;
      const dsc = (.93 + .07 * (1 - rise)) * (1 + .035 * pulse(t, 5.0, .6));
      const dcx = dx + (.5 - DRG.base[0]) * dw * dsc, dcy = dy - (DRG.base[1] - .5) * dh * dsc;       // canvas centre
      const mz = [dx + (DRG.muzzle[0] - DRG.base[0]) * dw * dsc, dy - (DRG.base[1] - DRG.muzzle[1]) * dh * dsc];
      const orb = [dx + (DRG.orb[0] - DRG.base[0]) * dw * dsc, dy - (DRG.base[1] - DRG.orb[1]) * dh * dsc];
      const sinkAmt = Math.max(1 - eOut(seg(t, TS, TS + 1.2)), eIn(sinkT) * 1.12);
      const dragonA = seg(t, TS, TS + .3) * (1 - seg(t, 9.8, 10.4));

      drawBG(c, t);
      // ---- shadow vortex the dragon is summoned from (behind the enemy for depth) ----
      const vIn = seg(t, TS - .1, TS + .3), vEyes = sm01(seg(t, TS + .15, TS + .5));
      const vA = vIn * (1 - seg(t, TS + .6, TS + 1.3)) + seg(t, 9.2, 9.6) * (1 - seg(t, 10.3, 10.9));
      const vS = (dw * .0027) * (.35 + .65 * eOut(seg(t, TS - .1, TS + .6))) * (t > 8.5 ? (1 - .6 * seg(t, 10.0, 10.9)) : 1);
      if (vA > .004) {
        const vr = t * 1.6, ey = t < 8.5 ? vEyes : 1;
        drawFx(c, 'g_vortex', dcx, dcy + 30 * DS, { s: vS, ax: .5, ay: .5, rot: vr, a: vA * (1 - .7 * ey), glow: 'rgba(120,50,220,.8)', gb: 30 });
        drawFx(c, 'g_vortex_dr', dcx, dcy + 30 * DS, { s: vS * 1.02, ax: .5, ay: .5, rot: vr * .35, a: vA * ey });
      }
      drawEnemyLayerBeforeFx(R, e, EX0, EY);
      // darkness covers the battlefield; the caster, the dragon and every effect drawn below stay lit
      if (D > 0) { c.save(); c.fillStyle = `rgba(4,0,12,${D})`; FULL(c); c.restore(); }

      // Phần mở chiêu dùng lại cả bộ hào quang và linh miêu có sẵn.
      if(t<1.96){
        const a=seg(t,0,.32)*(1-seg(t,1.36,1.96));
        const aura=[[0,'f_aura_a1'],[.10,'f_aura_a2'],[.32,'f_aura_a3'],[.56,'f_aura_a4'],[.92,'f_aura_a5']];
        glow(c,px,py-206,308,VIOLET,a*.56);
        sequence(c,t,aura,px-14,py+8,{s:1.15+.06*Math.sin(4*t),a:a*.96,glow:'#6721b4',gb:34},.15);
        drawFx(c,'f_cathead',px-101,py-389-Math.sin(3*t)*15,{ay:.5,s:1.6,a:seg(t,.34,.65)*(1-seg(t,1.27,1.69)),glow:'#ac52fb',gb:26});
        ink(c,t,.01,1.93,px,py-6,550,.78,.3,.28);
      }
      ink(c,t,3.63,5.32,dcx,dcy+24,632,.84);
      ink(c,t,8.98,10.83,dcx,GY-135,630,.78,1.7,.68);
      // ---- dragon (whole body) ----
      if (t > TS && t < 9.9) burst(c, t, TS + .1, dcx, dcy + dh * .25, { n: 14, life: 5.8, speed: 70, ang: -Math.PI / 2, spread: 3.4, size: 34, type: 'smoke', grav: -14, seed: 31 });   // smoke seeping off it (behind)
      const dr = [[TS, 'g_dr_cloud', .4], [TS + .5, 'g_dr_emerge', .4], [TS + .9, 'g_dr_idle', .35], [5.0, 'g_dr_roar', .12], [5.4, 'g_dr_charge', .2], [5.7, 'g_dr_fire', .05],
        [5.98, 'g_dr_idle', .15], [6.3, 'g_dr_charge', .2], [6.55, 'g_dr_fire', .05], [6.82, 'g_dr_idle', .14], [7.05, 'g_dr_charge', .35], [7.9, 'g_dr_fire', .05],
        [8.55, 'g_dr_idle', .2], [8.8, 'g_dr_dissolve', .45], [9.3, 'g_dr_cloud', .5]];
      if (dragonA > .004) {
        glow(c, dcx, dcy, dw * .62, VIOLET, .28 * dragonA * (1 - sinkT));          // faint halo so the black body separates from the stage
        xfade(t, dr).forEach(([n, al], i) => dragonFrame(c, i, n, dx, dy, S * dsc, { a: al * dragonA, sink: sinkAmt, rot: .012 * Math.sin(t * 1.7) }));
        const eyeP = .75 + .25 * Math.sin(t * 6), ex2 = dx + (DRG.eye[0] - DRG.base[0]) * dw * dsc, ey2 = dy - (DRG.base[1] - DRG.eye[1]) * dh * dsc;
        const eA = dragonA * seg(t, TS + .6, TS + 1.0) * (1 - sinkT);
        glow(c, ex2, ey2, 38 * DS * eyeP, PURPLE, eA * .7); glow(c, ex2, ey2, 12 * DS, WHITEP, eA * .8);
      }
      if (t > 4.8 && t < 9.5) for (let i = 0; i < 18; i++) { const r = hash(i + 3), tt = (t * (.25 + r * .35) + r * 9) % 1; glow(c, dcx - dw * .35 + hash(i + 8) * dw * .7, dy - tt * dh * 1.05, 5 + r * 7, EMBER, (1 - tt) * .8 * seg(t, 4.8, 5.5) * (1 - seg(t, 8.8, 9.5))); }

      // ---- caster ----
      const pk = [[0, 'f6_5'],[.115,'f6_4'],[.195,'f6_3'],[.275,'f6_2'],[.38,'f1_0'],[.51,'f1_1'],[.62,'mid_3ae17bd6eb'],[.71,'f6_1'],[.79,'f6_0'], [.855, 'f7_5'], [.9, 'f7_4'], [1.0, 'f7_3'], [1.1, 'f7_2'], [1.2, 'f7_1'], [1.3, 'f7_0'], [1.42,'f7_2'],[1.47,'f9_1'],[1.52, 'f8_0'], [1.62, 'f8_1'], [1.72, 'f8_2'], [1.84, 'f8_3'], [1.98, 'f8_4'], [2.2, 'f8_5'],
        [2.56,'f9_0'],[3.13,'f7_4'],[3.52,'f7_3'],[3.78,'f7_1'],[4.14,'f7_0'],[4.4, 'f9_0'],[4.5,'mid_d3fb6e882c'], [4.6, 'f9_1'], [4.85, 'f9_2'], [5.2, 'f9_3'], [5.55,'f8_3'],[5.7,'f9_4'],[5.92,'f9_5'],[6.12,'f9_2'],[6.37,'f8_3'],[6.55,'f9_4'],[6.77,'f9_5'],[6.96,'f7_0'],[7.15,'f7_2'],[7.45,'f8_0'],[7.75,'f8_1'],[7.89,'f9_3'],[8.28,'f8_2'],[8.9, 'f9_4'], [9.2, 'f9_5'], [9.34,'f7_2'],[9.48,'f6_1'],[9.6, 'f11_4'],[9.86,'f6_2'], [10.0, 'f11_5']];
      const [pose] = pickFrame(t, pk);
      const poseAt = tt => pickFrame(tt, pk)[0];
      c.save(); c.globalAlpha = .5 * (1 - D * .6); c.fillStyle = '#000'; c.beginPath(); c.ellipse(px - 5, GY + 2, 120, 18, 0, 0, 7); c.fill(); c.restore();
      const wind = 1.2 + 3.5 * seg(t, 1.2, 2.2) * (1 - seg(t, 3.4, 4.2)) + 2 * seg(t, 4.6, 5.2) * (1 - seg(t, 8.8, 9.6));
      drawChar(c, pose, px, py, { rot: .01 * seg(t, 1.2, 1.8), wind, windBias: -3 * seg(t, 1.2, 2.2) * (1 - seg(t, 3.4, 4.2)) });
      footDust(c, t, steps, px);
      // the blackout also swallows her (she stays faintly visible)
      const Dc = D * .7 * (t < 4.4 ? 1 : 0); if (Dc > 0) { c.save(); c.fillStyle = `rgba(4,0,12,${Dc})`; FULL(c); c.restore(); }
      const hp = handPos(pose, px, py);
      if(t>.48&&t<1.32)glow(c,px+47,py-376,42,PURPLE,pulse(t,.48,.84)*.83);
      if(t>7.02&&t<7.95)handTrail(c,t,7.02,7.95,tt=>handPos(poseAt(tt),px,py),15);
      // charge in the hand, then the sweep: a luminous ribbon + dark smoke pouring from the fingers
      if (t >= .8 && t < 1.9) glow(c, hp[0], hp[1], (40 + 60 * seg(t, .8, 1.5)) * (1 + .1 * Math.sin(t * 20)), PURPLE, .85 * seg(t, .8, 1.1) * (1 - seg(t, 1.6, 1.9)));
      if (t >= 1.5 && t < 1.56) glow(c, hp[0], hp[1], 160, WHITEP, 1 - seg(t, 1.5, 1.56));
      handTrail(c, t, 1.52, 2.2, tt => handPos(poseAt(tt), HOME + stepX(tt, steps).x, GY - stepX(tt, steps).hop), 26);
      if (t >= 1.7 && t < 2.5) burst(c, t, 1.7, hp[0], hp[1], { n: 16, life: .9, speed: 380, ang: .1, spread: 1.1, size: 7, col: PURPLE, grav: 60, seed: 42 });
      // ---- the night mist: a river of fog runs across the blacked-out screen, then clears ----
      {
        const xl = (OV ? OV.left : 0) - 200, xr = (OV ? OV.right : W) + 200, Wm = (xr - xl) * 1.1;
        const top = OV ? OV.top : 0, rows = [[0, 'g_mist1', 1.0, 0], [1, 'g_mist2', .85, .12], [2, 'g_mist3', 1.15, .24], [3, 'g_mist1', .95, .08], [4, 'g_mist2', 1.1, .3], [5, 'g_mist3', .9, .18]];
        const env = sm01(seg(t, 1.75, 2.4)) * (1 - sm01(seg(t, 3.2, 3.95)));
        if (env > .003) rows.forEach(([k, name, sp, ph]) => {
          const u = seg(t, 1.7 + ph, 3.9 + ph * .5), x0 = lerp(xl - Wm * 1.05, xr - Wm * .05, Math.pow(u, .85) * sp / 1.15 + (1 - sp / 1.15) * u);
          const hh = (GY - top) / 3.2 * (1.1 + .15 * (k % 3)), yb = GY + 40 - k * (GY - top) / 5.4;
          mistSheet(c, name, x0, x0 + Wm, yb, hh, env * (.95 - k * .04));
        });
        glow(c, lerp(xl, xr, seg(t, 1.8, 3.6)), GY - 120, 380, VIOLET, .35 * env);
      }
      ring(c, HOME + 150, GY, 360, seg(t, 1.9, 2.8), '150,90,255', 8);
      // caster's palm keeps glowing while the dragon works
      if (t >= 4.6 && t < 8.9) glow(c, hp[0], hp[1], 46 + 14 * Math.sin(t * 9), PURPLE, .55 * seg(t, 4.6, 5.0) * (1 - seg(t, 8.4, 8.9)));

      /* ---- shots: charge in the mouth → muzzle flash → comet → explosion ---- */
      const shot = (tc, tf, th, big) => {                       // charge start, fire, hit
        const L = Math.min(big ? 390 : 247,Math.hypot(ex-mz[0],ecy-mz[1])*1.04), sc = L / (880 * FXS);
        if(big)ink(c,t,tc-.08,tf+.31,orb[0],orb[1],296,.86,-1.6);
        if (t >= tc && t < tf) { const u = seg(t, tc, tf); glow(c, orb[0], orb[1], (24 + (big ? 150 : 52) * u * u) * DS, PURPLE, .9 * u + .1); glow(c, orb[0], orb[1], (12 + (big ? 70 : 24) * u) * DS, WHITEP, u); converge(c, t, tc, tf, orb[0], orb[1], big ? 26 : 12, (big ? 260 : 130) * DS); }
        if (t >= tf && t < tf + .2) { const u = seg(t, tf, tf + .2); glow(c, mz[0], mz[1], (110 + (big ? 170 : 40)) * DS * (1 - u * .4), WHITEP, 1 - u); glow(c, mz[0], mz[1], 230 * DS * (big ? 1.5 : 1) * (1 - u * .3), PURPLE, .8 * (1 - u)); }
        const ang = Math.atan2(ecy - mz[1], ex - mz[0]), fly = seg(t, tf + .05, th), dir = [Math.cos(ang), Math.sin(ang)];
        if (t >= tf + .05 && t < th + .02) {
          const hx = lerp(mz[0] + dir[0] * L * .35, ex - dir[0] * 20, Math.pow(fly, 1.3)), hy = lerp(mz[1] + dir[1] * L * .35, ecy - dir[1] * 20, Math.pow(fly, 1.3));
          for (let k = 3; k >= 1; k--) { const f2 = Math.max(0, fly - k * .12); drawFx(c, 'g_comet', lerp(mz[0] + dir[0] * L * .35, ex, Math.pow(f2, 1.3)), lerp(mz[1] + dir[1] * L * .35, ecy, Math.pow(f2, 1.3)), { s: sc, ax: .93, ay: .5, rot: ang, a: .22 * (1 - k / 4), add: true }); }
          drawFx(c, 'g_comet', hx, hy, { s: sc, ax: .93, ay: .5, rot: ang, glow: 'rgba(190,120,255,.95)', gb: 38 });
          drawFx(c, 'g_comet', hx, hy, { s: sc, ax: .93, ay: .5, rot: ang, add: true, a: .55 });
        }
        if (t >= th && t < th + 1.1) {
          const u = seg(t, th, th + .22), life = seg(t, th + (big ? .55 : .25), th + (big ? 1.1 : .6));
          const D2 = (big ? 700 : 410), bs = (.18 + .82 * eOut(u)) * D2 / (763 * FXS) * (1 + .18 * seg(t, th + .22, th + 1.1));
          if (life < 1) {
            drawFx(c, 'g_boom', ex, ecy, { s: bs, ax: .5, ay: .5, rot: .12 * u, a: 1 - life, glow: 'rgba(200,140,255,1)', gb: 50 });
            drawFx(c, 'g_boom', ex, ecy, { s: bs * .72, ax: .5, ay: .5, rot: -.2 * u, add: true, a: (1 - life) * .6 });
          }
          glow(c, ex, ecy, D2 * .55 * (1 - seg(t, th, th + .4)), WHITEP, 1 - seg(t, th, th + .4));
          rays(c, ex, ecy, seg(t, th, th + (big ? .8 : .4)), big ? 24 : 14, big ? 1100 : 560);
        }
        burst(c, t, th, ex, ecy, { n: big ? 70 : 28, life: big ? 1.5 : .9, speed: big ? 900 : 560, color: 'rgba(210,160,255,1)', type: 'shard', size: big ? 13 : 9, seed: big ? 51 : th * 3 | 0 });
        burst(c, t, th, ex, EY - 30, { n: big ? 18 : 8, life: big ? 1.6 : 1, speed: 260, ang: -Math.PI / 2, spread: 3.2, size: big ? 46 : 30, type: 'smoke', grav: -30, seed: big ? 52 : 53 });
        ring(c, ex, EY, big ? 520 : 300, seg(t, th, th + (big ? .8 : .5)), '200,140,255', big ? 16 : 10);
        if (big) ring(c, ex, EY, 340, seg(t, th + .08, th + .7), '255,230,255', 9);
      };
      shot(5.4, 5.7, H1, false);
      shot(6.3, 6.55, H2, false);
      shot(7.05, 7.9, H3, true);
      ink(c,t,8.32,9.87,ex,ecy,728,.74);
      if (t > 7.05 && t < 8.2) glow(c, ex, EY - 10, 150 + 60 * seg(t, 7.05, 7.9), VIOLET, .5 * seg(t, 7.05, 7.6));   // ground trembles under the enemy

      /* ---- the dragon dissolves into the night; the light returns ---- */
      if (t > 9.2 && t < 10.5) burst(c, t, 9.2, dcx, dcy + dh * .15, { n: 30, life: 1.4, speed: 200, ang: -Math.PI / 2, spread: 3.6, size: 20, col: PURPLE, grav: -50, seed: 61 });
      if (t >= 9.2) { const v = seg(t, 9.4, 10.1) * (1 - seg(t, 10.4, 11.0)); if (v > 0) { c.save(); const VX = OV ? OV.vx : W / 2, VY = OV ? OV.vy : H / 2, g = c.createRadialGradient(VX, VY, 260, VX, VY, 900); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, `rgba(3,0,10,${.5 * v})`); c.fillStyle = g; FULL(c); c.restore(); } }
      cutIn(c,t);
      return { ex };
    }
  };

  /* =======================================================================
   *  Player — clock with hit-stop, shake, flashes, hp, damage numbers
   * ===================================================================== */
  function pace(sk, map, stops) {
    const convert = (value, axis) => {
      for (let i=1;i<map.length;i++) {
        const a=map[i-1],b=map[i];
        if(value<=b[axis])return lerp(a[1-axis],b[1-axis],seg(value,a[axis],b[axis]));
      }
      return map.at(-1)[1-axis];
    };
    sk.timeMap=map;
    sk.at=old=>convert(old,0);
    sk.sourceTime=now=>convert(now,1);
    const draw=sk.draw;
    sk.draw=R=>draw({...R,t:sk.sourceTime(R.t)});
    sk.dur=map.at(-1)[1];
    if(sk.killsAt)sk.killsAt=sk.at(sk.killsAt);
    sk.hits.forEach((h,i)=>{h.t=sk.at(h.t);h.stop=stops[i];});
    sk.elapsed=ts=>ts+sk.hits.reduce((s,h)=>s+(ts>h.t?h.stop:0),0);
    sk.total=sk.elapsed(sk.dur);
  }
  pace(BAT,[[0,0],[5.98,5.98]],[.085,.105,.16]);
  pace(NORMAL,[[0,0],[.32,.39],[.55,.79],[.72,1.12],[.83,1.27],[1.12,1.68],[1.42,2.03],[1.86,2.68],[2.03,2.91],[2.4,3.40],[2.65,3.83],[2.92,4.26],[3.02,4.38],[3.28,4.82],[3.70,5.37],[4.1,5.8]],[.08,.10,.16]);
  pace(COMBO,[[0,0],[1,1.22],[1.96,2.38],[2.27,2.8],[2.78,3.46],[3.04,3.76],[3.52,4.42],[3.98,4.96],[4.28,5.32],[4.61,5.81],[4.9,6.17],[5.5,6.96],[5.94,7.65],[6.12,7.86],[6.50,8.44],[7.1,9.13],[7.6,9.64]],[.09,.11,.14,.2]);
  pace(FINISHER,[[0,0],[.8,1.14],[1.5,2.06],[2.2,2.87],[3.2,3.90],[3.95,4.74],[5,6.14],[5.4,6.68],[5.7,7.13],[5.95,7.50],[6.3,7.95],[6.55,8.3],[6.8,8.68],[7.05,9.02],[7.9,10.23],[8.2,10.69],[8.8,11.51],[9.6,12.51],[11,14.04]],[.08,.10,.23]);

  function createPlayer(canvas, hooks = {}) {
    const dpr = 1;
    canvas.width = W * dpr; canvas.height = H * dpr; const c = canvas.getContext('2d'); c.imageSmoothingQuality = 'high';
    const P = { skill: NORMAL, real: 0, playing: false, loop: false, speed: 1, last: 0 };
    const MAXHP = 1000;
    const freezes = sk => sk.hits.filter(h => h.stop).map(h => ({ t: h.t, d: h.stop }));
    function toSkill(sk, real) { let acc = 0; for (const f of freezes(sk)) { const rs = f.t + acc; if (real < rs) return real - acc; if (real < rs + f.d) return f.t; acc += f.d; } return real - acc; }
    function toReal(sk, ts) { let acc = 0; for (const f of freezes(sk)) { if (ts > f.t) acc += f.d; } return ts + acc; }
    function totalReal(sk) { return sk.dur + freezes(sk).reduce((a, f) => a + f.d, 0); }
    P.total = () => totalReal(P.skill);

    function render(real) {
      const sk = P.skill, t = toSkill(sk, real); TNOW = real;
      previewTarget=hooks.target?.()??true;
      const enemy = newEnemy();
      c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, W, H);
      // camera shake
      let sx = 0, sy = 0, fl = [];
      sk.hits.forEach(h => { const rs = toReal(sk, h.t), dt = real - rs; if (dt >= 0 && dt < .6) { const k = Math.pow(1 - dt / .6, 2) * h.shake * .52; sx += Math.sin(dt * 90) * k; sy += Math.cos(dt * 77) * k * .7; if (dt < .25) fl.push([h.flash, .58*Math.pow(1 - dt / .25, 2)]); } });
      if (sk === FINISHER) { const q = seg(sk.sourceTime(t), 4.5, 5.2) * (1 - seg(sk.sourceTime(t), 7.0, 7.6)); sx += Math.sin(real * 55) * 3.5 * q; sy += Math.cos(real * 47) * 3 * q; }
      c.save(); c.translate(sx, sy);
      const R = { c, t, real, enemy };
      if (sk !== FINISHER) { drawBG(c, t); sk.draw(R); } else sk.draw(R);
      c.restore();
      fl.forEach(([col,a])=>{c.save();c.globalAlpha=a;c.fillStyle=col;FULL(c);c.restore();});
      if(sk===FINISHER&&t>=sk.killsAt&&previewTarget){
        c.save();c.globalAlpha=seg(t,sk.killsAt+.6,sk.killsAt+1.04)*(1-seg(t,sk.dur-1.3,sk.dur));c.font='italic bold 52px Georgia';c.fillStyle='#f4e6ff';c.shadowColor='#601ace';c.shadowBlur=14;c.textAlign='center';c.fillText('K.O.',EX0+20,GY-280);c.restore();
      }
      hooks.onFrame && hooks.onFrame(real, totalReal(sk));
    }
    P.render = render;
    P.set = (sk) => { P.skill = sk; P.real = 0; render(0); };
    P.play = () => { if (P.real >= totalReal(P.skill)) P.real = 0; P.playing = true; P.last = performance.now(); };
    P.pause = () => { P.playing = false; };
    P.restart = () => { P.real = 0; P.play(); };
    P.seek = (r) => { P.real = clamp(r, 0, totalReal(P.skill)); render(P.real); };
    function loop(now) {
      if (P.playing) {
        const dt = Math.min(.05, (now - P.last) / 1000) * P.speed; P.last = now; P.real += dt;
        if (P.real >= totalReal(P.skill)) { if (P.loop) P.real = 0; else { P.real = totalReal(P.skill); P.playing = false; hooks.onEnd && hooks.onEnd(); } }
        render(P.real);
      }
      requestAnimationFrame(loop);
    }
    requestAnimationFrame(loop);
    return P;
  }


  /* =======================================================================
   *  In-game overlay — two stacked transparent canvases (behind / in front of the
   *  real enemy element).  The skill is drawn in its own 1280x720 "engine space";
   *  layout maps it onto the live stage:  caster feet -> (x,y), enemy at `dist` px.
   *    layout = { x, y, s, dir, dist, vx, vy }   (screen px; dir=+1 faces right)
   *    hooks  = { alive(), onHit(i,hit,skill), onEnemy(enemyState,s,dir), onEnd() }
   * ===================================================================== */
  function createOverlay(back, front) {
    const dpr = Math.min(2, window.devicePixelRatio || 1), cb = back.getContext('2d'), cf = front.getContext('2d');
    let cur = cb;
    const proxy = new Proxy({}, {
      get(_, k) { const v = cur[k]; return typeof v === 'function' ? v.bind(cur) : v; },
      set(_, k, v) { cur[k] = v; return true; }
    });
    const API = {
      resize(w, h) { [back, front].forEach(cv => { cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); cv.style.width = w + 'px'; cv.style.height = h + 'px'; }); },
      clear() { [cb, cf].forEach(g => { g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, g.canvas.width, g.canvas.height); }); },
      play(sk, L, hooks = {}) {
        const fr = sk.hits.filter(h => h.stop).map(h => ({ t: h.t, d: h.stop }));
        const toSkill = real => { let acc = 0; for (const f of fr) { const rs = f.t + acc; if (real < rs) return real - acc; if (real < rs + f.d) return f.t; acc += f.d; } return real - acc; };
        const toReal = ts => { let acc = 0; for (const f of fr) if (ts > f.t) acc += f.d; return ts + acc; };
        const total = sk.dur + fr.reduce((a, f) => a + f.d, 0);
        const sav = { EX0, GY };
        EX0 = HOME + L.dist / L.s;
        const xa = HOME + L.dir * ((L.vl || 0) - L.x) / L.s, xb = HOME + L.dir * ((L.vl || 0) + (L.vw || 0) - L.x) / L.s;
        OV = { blur: L.s * dpr, vx: HOME + L.dir * (L.vx - L.x) / L.s, vy: GY + (L.vy - L.y) / L.s, toFront() { cur = cf; },
          left: L.vw ? Math.min(xa, xb) : -200, right: L.vw ? Math.max(xa, xb) : W + 200,
          top: L.vh ? GY + ((L.vt || 0) - L.y) / L.s : -120, bot: L.vh ? GY + ((L.vt || 0) + L.vh - L.y) / L.s : H };
        const fired = new Set(); let stopped = false, t0 = performance.now(), last = t0, real = 0;
        const base = g => g.setTransform(dpr * L.dir * L.s, 0, 0, dpr * L.s, dpr * (L.x - L.dir * L.s * HOME), dpr * (L.y - L.s * GY));
        return new Promise(res => {
          const done = () => { if(stopped)return; stopped = true; API.clear(); OV = null; EX0 = sav.EX0; GY = sav.GY; hooks.onEnemy && hooks.onEnemy(null); res(); };
          API.stop = done;
          const loop = now => {
            if (stopped) return;
            if (hooks.alive && !hooks.alive()) { done(); return; }
            real += Math.min(.05, (now - last) / 1000); last = now;
            if (real >= total) { done(); hooks.onEnd && hooks.onEnd(); return; }
            const t = toSkill(real); TNOW = real;
            API.clear(); base(cb); base(cf); cur = cb;
            const enemy = newEnemy();
            sk.draw({ c: proxy, t, real, enemy });
            const fl = [];
            sk.hits.forEach((h, i) => { const rs = toReal(h.t), dt = real - rs; if (dt >= 0 && dt < .25) fl.push([h.flash, .58*Math.pow(1 - dt / .25, 2)]); });
            fl.forEach(([col, a]) => { cf.save(); cf.globalAlpha = a; cf.fillStyle = col; FULL(cf); cf.restore(); });
            sk.hits.forEach((h, i) => { if (!fired.has(i) && real >= toReal(h.t)) { fired.add(i); hooks.onHit && hooks.onHit(i, h, sk); } });
            hooks.onEnemy && hooks.onEnemy(enemy, L.s, L.dir, t);
            requestAnimationFrame(loop);
          };
          requestAnimationFrame(now => { last = now; loop(now); });
        });
      }
    };
    return API;
  }

  window.ShadowSkills = {createOverlay, HOME_X: HOME, GROUND_Y: GY, CHAR_SCALE: CS,  NORMAL, BAT, COMBO, FINISHER, loadAll, createPlayer, W, H };
})();
