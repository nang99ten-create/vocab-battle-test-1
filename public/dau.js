/* ĐỐI KHÁNG: vòng lặp trận, bàn phím, cảm ứng, chơi với máy, chơi online (tua lại khi nút đối thủ tới trễ). */
(function () {
  'use strict';
  const D = DAU, V = DAUDRAW, $ = s => document.querySelector(s), cv = $('#san'), g = cv.getContext('2d', { alpha: false });
  const NV = DAUNV, TEN = { levi: 'Levi Hydrosmind', vexor: 'Vexor' }, MO = { levi: 'Roi nước, cá chép, rồng biển', vexor: 'Kim khâu, rối mực, dây rối' }, NT = { levi: 'Dấu nước', vexor: 'Chỉ buộc' }, IM = {};
  for (const c in NV) { TEN[c] = NV[c].ten; MO[c] = NV[c].mo; NT[c] = NV[c].nt.ten; }
  const KN = {
    levi: 'U trúng để lại dấu nước, I kế ăn thêm sát thương.', vexor: 'U kim khâu trúng thì buộc chân, I kế với tới từ xa.', macda: 'Gọi thú trúng 4 lần thì U kế mạnh gấp rưỡi. I: báo chạy sát đất, nhảy là né được.', selina: 'U trúng gắn lông vũ, tối đa 3. I làm nổ hết lông vũ.', yeti: 'Trúng 4 cú thì đối thủ bị chậm 3 giây. I là đòn ôm, đỡ không được, lướt để né.',
    nyxaria: 'Đánh trúng từ xa hồi thêm năng lượng, U gây rỉ máu. I quăng roi tóm cả người đang đỡ, lướt để né.', richter: 'U cát lún làm chậm. I: bàn tay cát chạy dưới đất, phá đỡ, nhảy là né được.', ariael: 'Trúng 6 cú thì chữ nổ thêm sát thương. I móc câu tóm cả người đang đỡ.', amanzo: 'U đầu gài nấm trên sân, ai giẫm vào thì bật ngã. I: rễ cây chạy sát đất.', zhalech: 'Lướt rồi J phá được đỡ, và lướt lại nhanh hơn người khác.',
    hurri: 'Có 4 cú J liền. Mỗi cú để lại vết cắt, S + J hoặc I làm bung hết. I dịch chuyển ra sau lưng.', caelor: 'J cuối và lướt J bắn từ xa. Tên trúng 3 lần thì đối thủ choáng lâu.', cinder: 'Trúng 5 cú thì cú J thứ ba phá đỡ và mạnh gần gấp đôi. Vung rìu có giáp.', volhaad: 'Hất ngã 3 lần thì hồi máu. I gọi tay ma dưới chân, nhảy là né được.'
  };
  const ngan = c => c === 'macda' ? TEN[c] : TEN[c].split(' ')[0];   // tên gọi ngắn
  const DS = Object.keys(TEN);
  const url = n => '/sprites/dau/' + n + '.webp?v=' + DAU_ANH[n];
  const load = n => new Promise(r => { const i = new Image(); i.onload = () => { (i.decode ? i.decode().catch(() => { }) : Promise.resolve()).then(() => { IM[n] = i; r(); }); }; i.onerror = () => r(); i.src = url(n); });
  // ảnh nền, d: từ chân nhân vật xuống mép dưới ảnh, hoa: có cánh anh đào, troi: nền trôi nhẹ theo camera
  const SAN = { thien: { u: '/sprites/maps/thien-than.webp?v=667f0277', d: 96, hoa: 1, troi: 0 }, dem: { d: 96, hoa: 1, troi: .08 } };
  const taiSan = m => new Promise(r => { const s = SAN[m]; if (!s || !s.u || s.im) return r(); const i = new Image(); i.onload = () => { s.im = i; r(); }; i.onerror = () => r(); i.src = s.u; });   // chỉ tải bản đồ được chọn
  /* Chỉ tải ảnh của hai người sắp đánh; giữ tối đa 6 người trong máy cho nhẹ */
  const DANH = {}, chung = ['bong', 'bg_01']; let gan = [];
  const canh = c => DANH[c] || (DANH[c] = NV[c] ? Object.keys(DAU_ANH).filter(n => n.startsWith(c + '-') || n.startsWith(c + 'x-')) : [...V.frames()[c].map(n => c + '-' + n), ...V.names(c)].filter(n => DAU_ANH[n]));
  function loadCh(chs, on) {
    chs = [...new Set(chs)]; gan = [...chs, ...gan.filter(c => !chs.includes(c))]; for (const c of gan.splice(6)) { for (const n of canh(c)) if (!chung.includes(n)) delete IM[n]; }
    const L = [...chung, ...chs.flatMap(canh)].filter(n => !IM[n]), n = L.length; let k = 0, i = 0;
    if (!n) return Promise.resolve();
    const w = async () => { while (i < L.length) { await load(L[i++]); on && on(++k / n); } };
    return Promise.all(Array.from({ length: 8 }, w));
  }
  V.set(DAU_NG, IM, DAU_KC);
  const loadAll = () => loadCh(DS.slice(0, 2));      // cho các bài kiểm tra cũ

  /* ---------- tiếng ---------- */
  let AC = null, muted = false; const buf = {};
  try { muted = localStorage.dauMute === '1'; } catch (_) { }
  const SN = { levi: ['slash', 'lash', 'dart', 'water', 'burst', 'geyser', 'drum', 'roar', 'falls', 'wind', 'drop'], vexor: ['needle', 'punch', 'slam', 'burst', 'flick', 'curtain', 'strings', 'yank', 'shears', 'thudcurtain', 'fall', 'run', 'boot', 'snap'] };
  function audio() { try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === 'suspended') AC.resume(); } catch (_) { } return AC; }
  const au = (k, u) => { if (buf[k] !== undefined) return; buf[k] = null; fetch(u).then(r => r.ok ? r.arrayBuffer() : Promise.reject()).then(b => AC.decodeAudioData(b)).then(b => { buf[k] = b; }).catch(() => { }); };
  /* tiếng trúng đòn [nhẹ, nặng] của từng người */
  const HS = { levi: ['lwater', 'ldrum'], vexor: ['vpunch', 'vslam'], macda: ['meo_cao', 'no_dem'], selina: ['ring', 'impact'], yeti: ['bop', 'dam_chan'], nyxaria: ['slash', 'whipimpact'], richter: ['dam_cat', 'dam_cuoi'], ariael: ['stamp', 'slam'], amanzo: ['branchhit', 'splat'], zhalech: ['fanhit', 'groundblast'], hurri: ['slice2', 'heelslam'], caelor: ['hit', 'heartburst'], cinder: ['thuc_can', 'bua_1'], volhaad: ['chem_1', 'moc_dinh'] };
  for (const c in NV) HS[c] = HS[c].map(n => c + ':' + n);
  const giong = c => { au(c + '_pick', '/sprites/audio/vo/' + c + '_pick.mp3'); };
  function warm(chs) {
    if (!audio()) return; for (const n of ['drum', 'water', 'wind']) au('l' + n, '/sprites/audio/levi/levi_' + n + '.mp3'); for (const n of ['punch', 'slam', 'snap', 'fall']) au('v' + n, '/sprites/audio/vexor/vexor-' + n + '.mp3');
    for (const c of chs || []) {
      giong(c); au(c + '_fin', '/sprites/audio/vo/' + ((NV[c] && NV[c].fin) || c + '_fin') + '.mp3');
      if (NV[c]) { const s = new Set(HS[c].map(x => x.slice(c.length + 1))); for (const m of [...Object.values(NV[c].mv), ...Object.values(NV[c].cine)]) for (const e of m.am || []) s.add(e[1]); for (const n of s) au(c + ':' + n, '/sprites/audio/' + c + '/' + c + '-' + n + '.mp3'); }
      else for (const n of SN[c]) au(c[0] + n, '/sprites/audio/' + c + '/' + c + (c === 'levi' ? '_' : '-') + n + '.mp3');
    }
  }
  /* Giọng nói (…_pick, …_fin): mỗi lúc chỉ một giọng, giọng mới vào thì giọng cũ tắt êm. Tiếng va chạm giống hệt nhau trong 50 mili giây chỉ phát một lần. */
  const luc = {}; let giongDang = null;
  function snd(k, v, rate) {
    const b = buf[k]; if (!b || muted || !AC) return; const t = AC.currentTime; if (t - (luc[k] ?? -9) < .05) return; luc[k] = t; const s = AC.createBufferSource(), a = AC.createGain();
    if (/_(pick|fin)$/.test(k)) { if (giongDang) try { giongDang[1].gain.setTargetAtTime(0, t, .025); giongDang[0].stop(t + .15); } catch (_) { /* đã hết */ } giongDang = [s, a]; s.onended = () => { if (giongDang && giongDang[0] === s) giongDang = null; }; }
    s.buffer = b; s.playbackRate.value = rate || 1; a.gain.value = v == null ? .6 : v; s.connect(a).connect(AC.destination); s.start(); }
  const MSND = {
    levi: { a1: [[3, 'lslash', .4]], a2: [[3, 'llash', .4]], a3: [[6, 'lwater', .5]], l1: [[4, 'llash', .5], [8, 'lgeyser', .35]], da: [[0, 'lwind', .4], [4, 'lslash', .5]], ja: [[3, 'lslash', .4]], n1: [[2, 'lwind', .4], [17, 'lwater', .6], [22, 'lslash', .7]], n2: [[3, 'lwind', .4], [15, 'lfalls', .4], [26, 'lroar', .6], [27, 'ldart', .6]], c: [[6, 'lwater', .6]], u: [[1, 'lfalls', .6]], cc: [[6, 'lslash', .5], [24, 'llash', .5], [44, 'lslash', .6], [62, 'lgeyser', .8], [110, 'ldrum', .8], [112, 'lburst', .9]], uc: [[8, 'levi_fin', 1], [50, 'lfalls', .5], [86, 'lroar', .9], [128, 'llash', .5], [180, 'lgeyser', .7], [222, 'lroar', .7], [234, 'lburst', 1], [262, 'ldrum', 1]] },
    vexor: { a1: [[3, 'vneedle', .35]], a2: [[4, 'vflick', .4]], a3: [[7, 'vboot', .5]], l1: [[5, 'vshears', .5]], da: [[0, 'vrun', .4], [5, 'vflick', .5]], ja: [[3, 'vflick', .4]], n1: [[11, 'vneedle', .7], [18, 'vstrings', .5], [26, 'vyank', .8]], n2: [[2, 'vstrings', .4], [10, 'vrun', .6], [26, 'vboot', .8]], c: [[6, 'vrun', .5]], u: [[1, 'vstrings', .6]], cc: [[8, 'vflick', .5], [32, 'vneedle', .7], [58, 'vstrings', .7], [104, 'vsnap', .8], [119, 'vslam', .8], [120, 'vburst', .9]], uc: [[2, 'vcurtain', .8], [20, 'vexor_fin', 1], [48, 'vcurtain', .6], [72, 'vstrings', .7], [111, 'vpunch', .7], [127, 'vpunch', .7], [145, 'vboot', .7], [167, 'vpunch', .7], [187, 'vboot', .8], [236, 'vshears', .9], [256, 'vslam', 1], [258, 'vburst', .9], [294, 'vcurtain', .7]] }
  };

  for (const c in NV) { const q = MSND[c] = {}, am = l => (l || []).map(e => [e[0], c + ':' + e[1], e[2]]); for (const m in NV[c].mv) q[m] = am(NV[c].mv[m].am); q.cc = am(NV[c].cine.c.am); q.uc = [[8, c + '_fin', 1], ...am(NV[c].cine.u.am)]; }

  /* ---------- trận ---------- */
  let G = null, last = 0, acc = 0, sparks = [], nums = [], cam = { x: 0, z: 1, sh: 0 }, played = new Set(), seen = new Set(), trail = [[], []], roi = [], cbo = [[0, 0], [0, 0]];
  const inp = { k: 0, t: 0 };
  function start(o) {                                 // o: {ch:[a,b], me, bot, net, names}
    G = { ...o, S: D.create(o.ch[0], o.ch[1], o.cfg), nv: ['', ''], intro: 100, endT: 0, slow: 0, pause: false };
    if (o.bot) { let s = (Date.now() & 0xffff) + 1; G.ai = D.bot(1 - o.me, () => { s = Math.imul(s ^ s >>> 15, 0x2c1b3c6d) + 0x9e3779b9 | 0; return ((s ^ s >>> 13) >>> 0) / 4294967296; }, o.kho); }
    if (o.net) G.N = net(o.me);
    sparks = []; nums = []; played.clear(); seen.clear(); trail = [[], []]; roi = []; cam = { x: 0, z: 1, sh: 0 }; acc = 0; last = performance.now(); inp.k = inp.t = 0; cbo = [[0, 0], [0, 0]];
    for (const i of [0, 1]) { $('#t' + i).textContent = (o.names && o.names[i]) || TEN[G.S.f[i].ch]; $('#b' + i).innerHTML = G.S.f[i].ds.length > 1 ? G.S.f[i].ds.map(c => '<div class="gh"><img src="' + url('mat-' + c) + '" alt=""><u><b></b><i></i></u></div>').join('') : ''; $('#b' + i).dataset.v = ''; } document.body.classList.toggle('doi', G.S.f[o.me].ds.length > 1);
    show(''); document.body.classList.add('dau'); hud(true); say('Chuẩn bị', 900); snd(G.S.f[o.me].ch + '_pick', .9);
  }
  const mine = () => inp.k | inp.t | (luot > performance.now() ? 256 : 0);
  function onEv(S, ev) {
    for (const e of ev) {
      const key = S.t + e.k + (e.i == null ? '' : e.i) + (e.m || '') + (e.x | 0); if (seen.has(key)) continue; seen.add(key); if (seen.size > 900) seen.clear();
      const f = e.i != null ? S.f[e.i] : null;
      if (e.k === 'hit' || e.k === 'chit') {
        const a = S.f[e.o], big = e.big || e.last; sparks.push({ ch: a.ch, x: f.x, y: f.y + 185, t: 0, w: big ? 1.5 : 1, e: 1, i: e.k === 'chit' ? e.i : -1 });
        nums.push({ x: f.x, y: f.y + 340, t: 0, n: e.dm, c: big ? 1 : 0, i: e.k === 'chit' ? e.i : -1 }); cam.sh = Math.max(cam.sh, big ? 15 : 6); snd(HS[a.ch][big ? 1 : 0], big ? .8 : .5, .95 + Math.random() * .1);
        const o = cbo[e.o]; o[0] = performance.now() - o[1] < 1100 ? o[0] + 1 : 1; o[1] = performance.now(); const el = $('#c' + e.o); if (o[0] > 1) { el.textContent = o[0] + ' đòn liên tiếp'; el.classList.remove('hien'); void el.offsetWidth; el.classList.add('hien'); }
        if (navigator.vibrate && e.i === G.me) try { navigator.vibrate(big ? 40 : 14); } catch (_) { }
      } else if (e.k === 'guard') { sparks.push({ ch: S.f[e.o].ch, x: f.x + f.d * 50, y: 200, t: 0, w: .5 }); snd('vsnap', .5); }
      else if (e.k === 'break') { sparks.push({ ch: S.f[e.o].ch, x: f.x, y: 200, t: 0, w: 1.4 }); nums.push({ x: f.x, y: f.y + 360, t: 0, n: 'Phá đỡ', c: 1, i: -1 }); cam.sh = Math.max(cam.sh, 12); snd('vsnap', .8, .7); snd('vslam', .6); }
      else if (e.k === 'armor') { sparks.push({ ch: S.f[e.o].ch, x: f.x, y: 200, t: 0, w: .8 }); nums.push({ x: f.x, y: f.y + 340, t: 0, n: e.dm, c: 0, i: -1 }); snd('vsnap', .5, .8); }
      else if (e.k === 'rieng') { nums.push({ x: f.x, y: f.y + 420, t: -.25, n: NT[f.ch], c: 1, i: -1, w: 1 }); snd('vsnap', .6, .8); }
      else if (e.k === 'burst') sparks.push({ ch: e.ch, x: e.x, y: e.y, t: 0, w: 1, to: 1 });
      else if (e.k === 'fall') { cam.sh = Math.max(cam.sh, 7); snd('vfall', .5); }
      else if (e.k === 'dash') snd('lwind', .3, 1.2); else if (e.k === 'jump') snd('lwind', .22, 1.4);
      else if (e.k === 'noen' && e.i === G.me) { const b = $('#e' + e.i); b.classList.remove('thieu'); void b.offsetWidth; b.classList.add('thieu'); }
      else if (e.k === 'doi') {
        roi.push({ ch: e.ch, x: e.x, y: e.y, d: e.d, t: 0, g: e.c === 2 }); ghost[e.i] = 1; sparks.push({ ch: e.vao, x: f.x, y: 170, t: 0, w: e.c === 1 ? 1.1 : .7 }); snd('lwind', .6, 1.3); if (e.c === 1) { nums.push({ x: f.x, y: 430, t: -.15, n: ngan(e.vao) + ' nối đòn', c: 1, i: -1, w: 1 }); snd('vsnap', .5, 1.2); }
      } else if (e.k === 'guc') { say(e.i === G.me ? ngan(f.ch) + ' đã gục, đổi người' : 'Hạ một người!', 1300); snd('ldrum', .8, .9); }
      else if (e.k === 'ko') { G.slow = 70; say('Hạ gục!', 2200); snd('ldrum', 1, .7); }
    }
  }
  function tick() {
    if (G.intro > 0) { G.intro--; if (G.intro === 40) say('Đấu!', 700); return true; }
    const S = G.S;
    if (G.N) { if (!G.N.tick()) return false; }
    else { const a = [0, 0], ev = []; a[G.me] = mine(); if (G.ai) a[1 - G.me] = G.ai(S); D.step(S, a[0], a[1], ev); onEv(S, ev); }
    if (!G.S.over) G.endT = 0; else if (!G.endT) G.endT = performance.now() + 3600;   // đoán nhầm hạ gục thì bỏ, chờ nút thật
    return true;
  }

  /* ---------- chơi online ----------
   * Máy mình chạy ngay với nút của mình (trễ 2 nhịp = 0,03 giây); nút đối thủ chưa tới thì đoán là vẫn giữ như cũ.
   * Nút thật tới mà khác đoán: lấy lại trạng thái cũ rồi chạy bù tới hiện tại. Tin nhắn: "từ nhịp f, tôi giữ nút b". */
  const LAG = 2, MAX = 14, KEEP = 64;
  function net(me) {
    const L = [], Rr = [], used = [], st = []; let f = 0, rc = LAG - 1, rb = 0, sent = -1, sf = 0, adv = 0, hisAdv = 0, skip = 0, dirty = 1e9;
    for (let i = 0; i < LAG; i++) { L[i] = 0; Rr[i] = 0; }
    const sim = (S, k, quiet) => { const r = k <= rc ? Rr[k] : rb, ev = []; used[k] = r; st[k % KEEP] = D.clone(S); D.step(S, me ? r : L[k], me ? L[k] : r, ev); if (!quiet || k > f - 4) onEv(S, ev); };
    return {
      wait: 0,
      got(m) {
        const F = m.f; if (F <= rc) return; for (let k = rc + 1; k < F; k++) Rr[k] = rb; Rr[F] = m.b;
        for (let k = rc + 1; k <= F && k < f; k++) if (Rr[k] !== used[k]) { dirty = Math.min(dirty, k); break; }
        rc = F; rb = m.b; if (dirty === 1e9 && f > rc + 1) for (let k = rc + 1; k < f; k++) if (used[k] !== rb) { dirty = k; break; }
        hisAdv = m.a || 0; adv = f - (m.c + (ping / 2000) * 60);
      },
      tick() {
        if (dirty < f) { const S = st[dirty % KEEP]; if (S && f - dirty < KEEP) { G.S = D.clone(S); for (let k = dirty; k < f; k++) sim(G.S, k, true); } }
        dirty = 1e9;
        if (f - rc > MAX) { this.wait++; return false; } this.wait = 0;
        if (adv - hisAdv > 2.5 && ++skip > 9) { skip = 0; adv--; return false; }
        const b = mine(); L[f + LAG] = b;
        if (b !== sent || f - sf >= 7) { sent = b; sf = f; emit('fk:i', { f: f + LAG, b, c: f, a: Math.round(adv) }); }
        sim(G.S, f, false); f++;
        if (f > 200) { delete L[f - 200]; delete Rr[f - 200]; delete used[f - 200]; }
        return true;
      }
    };
  }

  /* ---------- vẽ ---------- */
  const TOI = { vexor: 1, macda: 1, nyxaria: 1, zhalech: 1, volhaad: 1 };   // áo đen: cần quầng sáng sau lưng rõ hơn
  const lerp = (a, b, p) => a + (b - a) * p;
  /* Độ nét tự chỉnh: máy vẽ không kịp thì hạ dần số điểm ảnh (1280, 1060, 880, 720), rảnh lâu thì tăng lại một nấc. Nhớ mức hợp với máy cho lần sau. */
  const NET = [1280, 1060, 880, 720]; let net_ = 0, cham = 0, nhanh = 0, leo = 0, rong = 0; try { net_ = Math.min(3, +localStorage.dauNet || 0); } catch (_) { }
  const doRong = () => { rong = cv.clientWidth; }; try { new ResizeObserver(doRong).observe(cv); } catch (_) { addEventListener('resize', doRong); }
  function doMuot(ms) {                             // ms: khoảng cách hai khung hình
    if (ms > 90) return; if (ms > 21) { cham += ms > 34 ? 2 : 1; nhanh = 0; } else { nhanh++; if (cham > 0) cham -= .34; }
    if (cham > 40 && net_ < 3) { net_++; if (leo) leo = -1; } else if (nhanh > 900 && net_ > 0 && leo >= 0) { net_--; leo = 1; } else return;   // tăng thử một lần, vẫn chậm thì thôi không tăng nữa
    cham = nhanh = 0; try { localStorage.dauNet = net_; } catch (_) { }
  }
  function size() { if (!rong) doRong(); const w = Math.min(NET[net_], Math.round(rong * Math.min(2, devicePixelRatio || 1))) || 1280; if (cv.width !== w) { cv.width = w; cv.height = Math.round(w * 9 / 16); } }
  const dat = (e, v) => { if (e._v !== v) { e._v = v; e.style.transform = v; } };   // chỉ đụng vào trang khi số thật sự đổi
  function draw(dt, now) {
    const S = G.S, c = S.cine, A = S.f, k = cv.width / 1280; let P = [], pos = [[A[0].x, A[0].y], [A[1].x, A[1].y]], C = null;
    if (c) {
      C = V.CIN[A[c.o].ch][c.k]; const a = V.path(C.ap, c.t), v = V.path(C.vp, c.t); if (c.t < 12) { const p = V.ease(c.t / 12); v[0] = lerp(c.vx, v[0], p); v[1] = lerp(c.vy, v[1], p); }   // bắt đầu từ đúng chỗ đối thủ đang đứng hoặc đang bay
      pos[c.o] = [D.WALL < Math.abs(c.x + c.d * a[0]) ? Math.sign(c.x) * D.WALL : c.x + c.d * a[0], a[1]]; pos[1 - c.o] = [V.cl(c.x + c.d * v[0], -D.WALL - 60, D.WALL + 60), v[1]];
      P[c.o] = V.cinePose(C, 'a', A[c.o].ch, c.t); const q = P[1 - c.o] = V.cinePose(C, 'v', A[1 - c.o].ch, c.t); if (c.vy > 20 && c.t < 12 && C.v.length > 1 && c.t < C.v[1][0]) q.n = 'bay'; if (v[1] > 60) q.r = Math.sin(c.t * .13) * 5;   // bị treo thì đung đưa
    } else P = A.map(f => V.poseOf(f, now));
    const mid = (pos[0][0] + pos[1][0]) / 2, gap = Math.abs(pos[0][0] - pos[1][0]), top = Math.max(pos[0][1], pos[1][1]);
    let z = V.cl(960 / (gap + 620), .72, c ? .98 : .96); if (top > 180) z = Math.min(z, .84); if (c && c.k === 'u') z = Math.min(z, .82);   // camera đứng xa để sân rộng, nhân vật nhỏ và nét
    const kk = 1 - Math.pow(.0016, dt); cam.z = lerp(cam.z, z, kk); const hw = 640 / cam.z; cam.x = lerp(cam.x, V.cl(mid, -1010 + hw, 1010 - hw), kk * 1.2 > 1 ? 1 : kk * 1.2); cam.x = V.cl(cam.x, -1010 + hw, 1010 - hw);
    cam.sh *= Math.pow(.004, dt); const sx = Math.sin(now * .09) * cam.sh, sy = Math.cos(now * .117) * cam.sh * .7, san = SAN[G.cfg && G.cfg.map] || SAN.dem;
    g.setTransform(1, 0, 0, 1, 0, 0);
    const Z = cam.z * k, oy = cv.height - 84 * Z, bg = san.im || IM.bg_01, bd = san.im ? san.d : 96;
    g.setTransform(Z, 0, 0, Z, cv.width / 2 - cam.x * Z + sx * k, oy + sy * k);
    if (bg) { const w = 2100, h = w * bg.height / bg.width; g.drawImage(bg, -w / 2 + cam.x * san.troi, bd - h, w, h); if (san.hoa && net_ < 3) CanhHoa.ve(g, -w / 2, bd - h, w, h * 1.02, now / 1000); }   // cánh hoa vẽ ngay sau nền nên luôn nằm sau nhân vật và chiêu
    const nen = c && c.k === 'u' && V.NEN[A[c.o].ch], dim = nen ? 0 : c ? Math.min(A[c.o].ch === 'vexor' ? .24 : .46, c.t / 40) * (c.k === 'u' ? 1 : .6) : (A[0].st === 'atk' && A[0].mv === 'u') || (A[1].st === 'atk' && A[1].mv === 'u') ? .3 : 0;
    if (dim) { g.fillStyle = 'rgba(8,4,18,' + dim + ')'; g.fillRect(-1400, -1500, 2800, 1700); }
    if (nen) { g.globalAlpha = nen[1] * Math.min(1, c.t / 26, (C.d - c.t) / 22); g.fillStyle = nen[0]; g.fillRect(-1400, -1500, 2800, 1700); g.globalAlpha = 1; }   // kết liễu: sân ngả sang màu của người ra chiêu
    if (!sang) { sang = document.createElement('canvas'); sang.width = sang.height = 128; const q = sang.getContext('2d'), r = q.createRadialGradient(64, 64, 4, 64, 64, 64); r.addColorStop(0, 'rgba(214,186,255,.62)'); r.addColorStop(.5, 'rgba(180,140,250,.24)'); r.addColorStop(1, 'rgba(160,120,240,0)'); q.fillStyle = r; q.fillRect(0, 0, 128, 128); }
    for (const i of [0, 1]) { g.globalAlpha = TOI[A[i].ch] ? 1 : .5; g.drawImage(sang, pos[i][0] - 250, -pos[i][1] - 420, 500, 480); } g.globalAlpha = 1;   // ánh sáng sau lưng để nhân vật tách khỏi nền
    const ord = c ? [1 - c.o, c.o] : A[0].st === 'atk' || A[0].st === 'dash' ? [1, 0] : [0, 1];
    roi = roi.filter(r => { r.t += dt; const q = r.t / (r.g ? .5 : .38); if (q >= 1) return false; const Q = V.DANG[r.ch], u = V.out(q); g.save(); g.translate(r.x - (r.g ? 0 : r.d * 260 * u), -(r.y + (r.g ? 0 : 130 * Math.sin(q * 2.6)))); g.scale(r.d, 1); V.body(g, r.ch, { n: r.g ? 'nam' : Q.back, x: 0, y: 1, r: 0 }, 1 - q); g.restore(); return true; });   // người vừa đổi ra nhảy lùi khỏi sân
    for (const back of [true, false]) {
      if (!back) for (const i of ord) {
        const f = A[i], [x, y] = pos[i], fl = pos[1 - i], p = P[i], tr = trail[i];
        g.globalAlpha = .5 * Math.max(.25, 1 - y / 420); if (IM.bong) g.drawImage(IM.bong, x - 95, -14, 190, 30); g.globalAlpha = 1;
        const fast = f.st === 'dash' || (f.st === 'atk' && Math.abs(f.vx) > 4) || (c && i === c.o);
        const put = (w, X, Y, dd, al) => { g.save(); g.translate(X, -Y); g.scale(dd, 1); V.body(g, f.ch, w, al); g.restore(); };
        if (fast && tr.length && tr[tr.length - 1] && tr[tr.length - 1].ch === f.ch) { if (tr[2]) put(tr[2].W, tr[2].x, tr[2].y, tr[2].d, .13); if (tr[1]) put(tr[1].W, tr[1].x, tr[1].y, tr[1].d, .24); }
        const bl = f.inv > 0 && !c && f.st !== 'down' && f.st !== 'atk' && (S.t >> 2 & 1) ? .6 : 1, jit = S.fz > 0 && f.st === 'hit' ? (S.t & 1 ? 4 : -4) : 0;
        put(p, x + jit, y, c ? (i === c.o ? c.d : -c.d) : f.d, bl); if (!tr.t || now - tr.t > 24) { tr.unshift({ ch: f.ch, W: p, x, y, d: c ? (i === c.o ? c.d : -c.d) : f.d }); tr.length = Math.min(tr.length, 3); tr.t = now; }
      }
      for (const i of [0, 1]) {
        const f = A[i];
        if (c && i === c.o) V.fxList(g, V.FX[f.ch][c.k + 'c'], c.t, c.x, c.d, pos[1 - i][0], pos[1 - i][1], back);
        else if (f.st === 'atk') { const ja = f.mv === 'ja'; if (ja) { g.save(); g.translate(0, -f.y); } V.fxList(g, V.FX[f.ch][f.mv], f.t, f.x, f.d, A[1 - i].x, A[1 - i].y, back, f.hit === 1); if (ja) g.restore(); }
      }
    }
    for (const p of S.pr) { const s = V.shotOf(p), ten = s.im[(p.t >> 2) % s.im.length], im = IM[ten]; if (!im) continue; const w = s.w * (V.RONG[ten] || 1) * Math.min(1, .5 + p.t / 12), h = w * im.height / im.width; g.save(); g.translate(p.x, s.day ? 0 : -p.y); g.scale((p.v || p.dd) > 0 ? 1 : -1, 1); g.drawImage(im, p.v ? -w * .62 : -w / 2, s.day ? -h * .96 : -h / 2, w, h); g.restore(); }
    sparks = sparks.filter(s => { s.t += dt; const q = s.t / .3; if (q >= 1) return false; const b = (s.to && V.BURST_TO[s.ch]) || V.BURST[s.ch], im = IM[b.im[Math.min(b.im.length - 1, Math.floor(q * b.im.length))]]; if (im) { const X = s.i >= 0 ? pos[s.i][0] : s.x, Y = s.i >= 0 ? pos[s.i][1] + 185 : s.y, w = b.w * s.w * (.65 + .5 * V.out(q)), h = w * im.height / im.width; g.globalAlpha = Math.min(1, (1 - q) * 2.4); g.drawImage(im, X - w / 2, -Y - h / 2, w, h); g.globalAlpha = 1; } return true; });
    nums = nums.filter(n => { n.t += dt; let q = n.t / .75; if (q >= 1) return false; if (q < 0) q = 0; const X = n.i >= 0 ? pos[n.i][0] : n.x, Y = Math.min(500 / cam.z, n.i >= 0 ? pos[n.i][1] + 340 : n.y) + 30 * V.out(q); g.globalAlpha = Math.min(1, (1 - q) * 3); g.font = '800 ' + (n.w ? 40 : n.c ? 58 : 38) + 'px "Alegreya SC",serif'; g.textAlign = 'center'; g.lineWidth = 7; g.strokeStyle = '#1a0f22'; g.fillStyle = n.c ? '#ffd873' : '#fff6e2'; g.strokeText(n.n, X, -Y); g.fillText(n.n, X, -Y); g.globalAlpha = 1; return true; });
    g.setTransform(k, 0, 0, k, 0, 0);
    const own = c ? c.o : A[0].st === 'atk' && A[0].mv === 'u' ? 0 : A[1].st === 'atk' && A[1].mv === 'u' ? 1 : -1;
    if (own >= 0) {
      const ch = A[own].ch;
      const cut = (e, t) => { if (!e) return; const p = (t - e[0]) / e[1]; if (p < 0 || p >= 1) return; const im = IM[e[2]]; if (!im) return; const inn = V.out(Math.min(1, p * 5)), ot = p > .82 ? (p - .82) / .18 : 0, left = (c ? c.d : A[own].d) > 0, w = ch === 'levi' ? 250 : ch === 'vexor' ? 420 : 480, h = w * im.height / im.width; g.save(); g.globalAlpha = 1 - ot; const X = left ? lerp(-w, 46, inn) - ot * 80 : 1280 - lerp(-w, 46, inn) - w + ot * 80; g.beginPath(); g.moveTo(X + 40, 0); g.lineTo(X + w, 0); g.lineTo(X + w - 40, 720); g.lineTo(X, 720); g.closePath(); g.clip(); g.drawImage(im, X, 360 - h / 2 - 20 + p * 40, w, h); g.restore(); };
      if (c && c.k === 'u') { const F = V.FULL[ch].u; if (F) for (const e of F) if (c.t >= e[0] && c.t < e[0] + e[1]) { const im = IM[e[2][Math.min(e[2].length - 1, Math.floor((c.t - e[0]) / e[1] * e[2].length))]]; if (im) g.drawImage(im, -20, -16, 1320, 752); } const Q = V.CUT[ch]; cut(Q.u, c.t); cut(Q.u2, c.t); }
    }
    if (c || own >= 0) { const f = A[own], tt = c ? c.t : f.t, l = c || f.mv; /* tiếng của đòn */ void tt; void l; }
    for (const i of [0, 1]) { const f = A[i], key = c && i === c.o ? c.k + 'c' : f.st === 'atk' ? f.mv : ''; if (!key) continue; const t = c && i === c.o ? c.t : f.t, t0 = S.t - t; for (const e of MSND[f.ch][key] || []) if (t >= e[0] && t < e[0] + 8) { const id = i + key + Math.round(t0 / 12) + e[1] + e[0]; if (!played.has(id)) { played.add(id); if (played.size > 500) played.clear(); snd(e[1], e[2]); } } }
  }
  const HD = {}; for (const k of 'hge') HD[k] = [$('#' + k + 0), $('#' + k + 1)];
  const ghost = [1, 1]; let sang = null;
  function hud(now) {
    const S = G.S; for (const i of [0, 1]) {
      const f = S.f[i], h = f.hp / S.hpm;
      if (G.nv[i] !== f.ch) { G.nv[i] = f.ch; const c = f.ch, mx = NV[c] ? NV[c].nt.max : 1, e = $('#n' + i); $('#m' + i).src = url('mat-' + c); e.dataset.v = ''; e.innerHTML = '<span>' + NT[c] + '</span>' + '<i></i>'.repeat(mx); e.hidden = !mx; }   // đổi người: đổi mặt và ô kỹ năng
      if (f.ds.length > 1) { const B = $('#b' + i), v = f.k + ':' + f.mau.map(Math.round).join() + (f.dc > 0 ? 'c' : ''); if (B.dataset.v !== v) { B.dataset.v = v; B.classList.toggle('cd', f.dc > 0); f.ds.forEach((_, k) => { const x = B.children[k]; x.hidden = k === f.k; x.classList.toggle('guc', f.mau[k] <= 0); x.querySelector('i').style.transform = 'scaleX(' + (f.mau[k] / S.hpm).toFixed(3) + ')'; x.querySelector('b').style.transform = 'scaleX(' + (f.mau[k] > 0 ? f.hoi[k] / S.hpm : 0).toFixed(3) + ')'; }); } if (i === G.me) $('#bK').classList.toggle('co', f.dc <= 0 && f.mau.some((m, k) => k !== f.k && m > 0)); } ghost[i] = now === true ? 1 : Math.max(h, ghost[i] - .006); dat(HD.h[i], 'scaleX(' + h.toFixed(4) + ')'); dat(HD.g[i], 'scaleX(' + ghost[i].toFixed(4) + ')');
      const b = HD.e[i]; for (let j = 0; j < 3; j++) { const v = Math.max(0, Math.min(1, f.en / D.BAR - j)), o = b.children[j]; dat(o.firstChild, 'scaleX(' + v.toFixed(3) + ')'); o.classList.toggle('dd', v >= 1); } b.classList.toggle('day', f.en >= D.EN); const nt = $('#n' + i); if (nt.dataset.v !== String(f.no)) { nt.dataset.v = f.no; nt.querySelectorAll('i').forEach((x, j) => x.classList.toggle('co', j < f.no)); } const ch = f.cham > 0 ? 'Bị chậm' : f.dot > 0 ? 'Gai bám' : '', tt = $('#s' + i); if (tt.textContent !== ch) tt.textContent = ch;
      if (i === G.me) { $('#bU').classList.toggle('co', f.en >= D.BAR / 2); $('#bC').classList.toggle('co', f.en >= D.BAR); $('#bX').classList.toggle('co', f.en >= D.EN); }
    }
  }
  let sayT = 0; function say(t, ms) { const e = $('#hieu'); e.textContent = t; e.classList.remove('hien'); void e.offsetWidth; e.classList.add('hien'); clearTimeout(sayT); sayT = setTimeout(() => e.classList.remove('hien'), ms); }

  function loop(now) {
    requestAnimationFrame(loop); if (!G) return; let dt = Math.min(.1, (now - last) / 1000); if (!G.pause) doMuot(now - last); last = now; if (G.pause) return;
    let r = 1; if (G.slow > 0 && !G.N) { r = .35; G.slow -= dt * 60; }
    acc += dt * r * 60; let n = 0; while (acc >= 1 && n < 8) { acc--; n++; if (!tick()) { break; } } if (n >= 8) acc = 0;
    size(); draw(dt, now); hud(now);
    if (G.N) $('#mang').textContent = G.N.wait > 20 ? 'Đang chờ mạng của đối thủ…' : ping ? 'Trễ ' + Math.round(ping) + ' ms' : '';
    if (G.endT && now > G.endT) finish();
  }
  function finish() {
    const S = G.S, w = S.win === G.me, o = G, con = i => { const f = S.f[i], n = f.ds.filter((_, k) => (k === f.k ? f.hp : f.mau[k]) > 0).length; return f.ds.length > 1 ? 'còn ' + n + '/' + f.ds.length + ' người, ' + ngan(f.ch) + ' còn ' + Math.ceil(f.hp / S.hpm * 100) + '% máu.' : 'còn ' + Math.ceil(f.hp / S.hpm * 100) + '% máu.'; }; G = null; document.body.classList.remove('dau');
    $('#kq').textContent = w ? 'Chiến thắng' : 'Thất bại'; $('#kq2').textContent = w ? (S.f[o.me].ds.length > 1 ? 'Đội bạn ' : TEN[S.f[o.me].ch] + ' ') + con(o.me) : 'Đối thủ ' + con(1 - o.me) + ' Thử đỡ (S hoặc kéo xuống) khi bị áp sát nhé.';
    $('#kqa').src = url('dung-' + S.f[S.win].ch); $('#lai').textContent = o.net ? 'Đấu lại ngay' : 'Đấu lại'; $('#lai').disabled = false; $('#ra').textContent = o.net ? 'Về phòng đấu' : 'Đổi nhân vật, cài đặt'; $('#kq3').textContent = o.net ? 'Đấu lại ngay thì chờ đối thủ bấm theo. Về phòng thì cả hai cùng về để đổi nhân vật, máu, sát thương.' : ''; ghiTran(w, o.net); show('ket'); lastO = o;
  }
  let lastO = null;
  /* ghi kết quả vào hàng chờ, trang chủ (nha.js) sẽ cộng vào hồ sơ và gửi lên tài khoản */
  function ghiTran(w, net) { try { const q = JSON.parse(localStorage.vbdk || '[]'); q.push([w ? 1 : 0, net ? 1 : 0]); localStorage.vbdk = JSON.stringify(q.slice(-300)); } catch (_) { /* máy chặn lưu */ } }

  /* ---------- màn hình ngoài ---------- */
  function show(id) { document.querySelectorAll('.man').forEach(e => e.hidden = e.id !== id); }
  let cfg = { hp: 1000, dm: 100, map: 'thien', kho: 'vua', sl: 2 }; try { cfg = { ...cfg, ...JSON.parse(localStorage.dauCfg || '{}') }; } catch (_) { } if (!SAN[cfg.map]) cfg.map = 'thien';
  /* đội hình: o = ô đang sáng, 0 đến 2 là đội mình, 3 đến 5 là đội kia ('' = ngẫu nhiên). sl() = mỗi bên mấy người */
  let DOI = [['levi', 'macda', 'cinder'], ['', '', '']], o = 0, mode = 'bot', room = null, ping = 0, sock = null;
  const sl = () => (room ? room.cfg.sl : cfg.sl) || 1, minh = () => DOI[0].slice(0, sl()), luuDoi = () => { try { localStorage.dauDoi = JSON.stringify(DOI); } catch (_) { } };
  function emit(e, d, cb) { sock && sock.emit(e, d, cb); }
  const nm = () => { try { return (localStorage.nm || '').slice(0, 14) || 'Chiến binh'; } catch (_) { return 'Chiến binh'; } };
  function err(t) { const e = $('#loi'); e.textContent = t || ''; }
  try { const q = JSON.parse(localStorage.dauDoi || 'null'), c = JSON.parse(localStorage.dauCh || '[]'); if (q) DOI = [0, 1].map(t => [0, 1, 2].map(k => TEN[q[t][k]] ? q[t][k] : '')); else if (TEN[c[0]]) DOI[0] = [c[0], ...DOI[0].filter(x => x !== c[0])].slice(0, 3); } catch (_) { }
  DOI[0].forEach((c, k) => { if (!c || DOI[0].indexOf(c) !== k) DOI[0][k] = DS.find(x => !DOI[0].includes(x)); });
  for (const id of ['sanh', 'phong']) {
    const b = $('#' + id + ' .chon'), o1 = i => '<button type="button" class="cho" data-o="' + i + '"><img alt=""><small></small><b></b><span></span></button>';
    b.innerHTML = '<div class="vs"><div class="dn">' + [0, 1, 2].map(o1).join('') + '</div><em aria-hidden="true">VS</em><div class="dn kia">' + [3, 4, 5].map(o1).join('') + '</div></div><div class="luoi" role="group" aria-label="Chọn nhân vật">' + DS.map(c => '<button type="button" class="nv" data-c="' + c + '" aria-label="' + TEN[c] + '"><img src="' + url('mat-' + c) + '" alt="" width="136" height="136" loading="lazy"></button>').join('') + '<button type="button" class="nv ngau" data-c="">Ngẫu nhiên</button></div><p class="kn"></p>';
    b.querySelectorAll('.nv').forEach(x => x.onclick = () => chonNv(x.dataset.c)); b.querySelectorAll('.cho').forEach(x => x.onclick = () => { o = +x.dataset.o; veChon(); });
  }
  function veChon() {
    const n = sl(); if (o % 3 >= n || (room && o > 2)) o = 0;
    for (const id of ['sanh', 'phong']) {
      const on = id === 'phong', kia = room && room.p[1 - room.me], b = $('#' + id + ' .chon'), dc = DOI[o < 3 ? 0 : 1][o % 3]; b.dataset.n = n;
      b.querySelectorAll('.cho').forEach((x, i) => {
        const k = i % 3, t = i < 3 ? 0 : 1, c = t && on ? (kia ? kia.ch[k] : '') : DOI[t][k], im = x.querySelector('img'); x.hidden = k >= n; im.hidden = !c; if (c) im.src = url('dung-' + c); x.dataset.trong = c ? '' : '?'; x.style.setProperty('--m0', NV[c] ? NV[c].mau[0] : c === 'levi' ? '#17405a' : c ? '#4b1c4f' : '#1d142b');
        x.querySelector('small').textContent = n > 1 ? (k ? 'Vào thay' : 'Ra trước') : t ? (on ? (kia ? kia.name : 'Đối thủ') : 'Máy') : 'Bạn'; x.querySelector('b').textContent = c ? (n > 1 ? ngan(c) : TEN[c]) : on ? 'Đang chờ' : 'Ngẫu nhiên'; x.querySelector('span').textContent = c && n < 2 ? MO[c] : '';
        x.setAttribute('aria-label', (t ? 'Đối thủ' : 'Đội bạn') + ', ô ' + (k + 1) + ', ' + (c ? TEN[c] : 'ngẫu nhiên')); x.setAttribute('aria-pressed', i === o); x.disabled = on && !!t;
      });
      b.querySelectorAll('.dn').forEach((x, t) => { x.dataset.ten = t ? (on ? (kia ? kia.name : 'Đối thủ') : 'Máy') : 'Đội của bạn'; });
      b.querySelectorAll('.nv').forEach(x => { x.setAttribute('aria-pressed', x.dataset.c === dc); x.classList.toggle('co', !!x.dataset.c && DOI[o < 3 ? 0 : 1].slice(0, n).includes(x.dataset.c)); }); b.querySelector('.ngau').hidden = on; b.querySelector('.kn').textContent = dc ? TEN[dc] + ': ' + KN[dc] : 'Mỗi trận máy tự chọn một nhân vật khác.';
    }
  }
  function chonNv(c) {
    audio(); const on = !!room, T = DOI[o < 3 ? 0 : 1], k = o % 3; if (!c && o < 3) { const L = DS.filter(x => !T.includes(x)); c = L[Math.floor(Math.random() * L.length)]; }
    const j = c ? T.indexOf(c) : -1; if (j >= 0 && j !== k) T[j] = T[k]; T[k] = c; luuDoi(); if (k + 1 < sl()) o++;   // chọn trùng người trong đội thì đổi chỗ; chọn xong tự sang ô kế
    veChon(); if (on) emit('fk:pick', { ch: DOI[0] });
    if (c) { giong(c); let k = 0; const f = () => { if (buf[c + '_pick']) { if (cuoi === c) snd(c + '_pick', .9); } else if (++k < 15) setTimeout(f, 80); }; cuoi = c; f(); clearTimeout(cho); cho = setTimeout(() => loadCh(minh()), 900); }
  }
  let cuoi = '', cho = 0;
  async function prep(fn, m, chs) { audio(); warm(chs); const b = $('#tai'); let xong = 0; setTimeout(() => { if (!xong) b.hidden = false; }, 120); await Promise.all([loadCh(chs, p => { b.firstElementChild.style.transform = 'scaleX(' + p + ')'; b.lastElementChild.textContent = 'Đang tải ảnh ' + Math.round(p * 100) + '%'; }), taiSan(m || cfg.map)]); xong = 1; b.hidden = true; fn(); }
  $('#may').onclick = () => ngang(() => { const n = cfg.sl, kia = DOI[1].slice(0, n), co = [...minh(), ...kia]; kia.forEach((c, k) => { if (c) return; const L = DS.filter(x => !co.includes(x)); co.push(kia[k] = L[Math.floor(Math.random() * L.length)]); }); const ch = [minh(), kia]; prep(() => { mode = 'bot'; start({ ch, me: 0, bot: true, cfg: { ...cfg }, kho: cfg.kho, names: [nm(), 'Máy ' + TENKHO[cfg.kho].toLowerCase()] }); }, null, ch.flat()); });
  $('#lai').onclick = () => { if (lastO.net) { emit('fk:ready', { v: 1 }); $('#lai').disabled = true; $('#lai').textContent = 'Đang chờ đối thủ…'; } else prep(() => start({ ch: lastO.ch, me: 0, bot: true, cfg: lastO.cfg, kho: lastO.kho, names: lastO.names }), lastO.cfg && lastO.cfg.map, lastO.ch.flat()); };
  $('#ra').onclick = () => { if (lastO.net && room) emit('fk:phong', {}); else { leave(); show('sanh'); } };
  function conn() {
    if (sock) return; sock = io();
    sock.on('fk:room', r => {
      room = r; $('#ma').textContent = r.code.toUpperCase(); $('#link').value = location.origin + location.pathname + '?p=' + r.code;
      $('#ai').textContent = r.p.length < 2 ? 'Đang chờ bạn vào phòng. Gửi mã hoặc link ở trên cho bạn nhé.' : r.p[1 - r.me].name + ' đã vào phòng' + (r.p[1 - r.me].rd ? ' và đã sẵn sàng.' : '.');
      veChon(); clearTimeout(cho); cho = setTimeout(() => { if (!G) loadCh(r.p.flatMap(x => x.ch.slice(0, r.cfg.sl))); }, 900);
      veCfg(r.cfg, r.me === 0); if (!G && !$('#ket').hidden && r.p.length > 1 && r.p[1 - r.me].rd && !r.p[r.me].rd) { $('#kq3').textContent = r.p[1 - r.me].name + ' muốn đấu lại. Bấm Đấu lại ngay để đánh tiếp.'; $('#lai').disabled = false; } if (r.p.length < 2 && !$('#ket').hidden) { $('#lai').disabled = true; $('#lai').textContent = 'Đối thủ đã rời phòng'; }
      const b = $('#san-sang'); b.disabled = r.p.length < 2 || r.p[r.me].rd; b.textContent = r.p.length > 1 && r.p[r.me].rd ? 'Chờ đối thủ bấm sẵn sàng…' : 'Sẵn sàng'; if (!G && $('#ket').hidden) show('phong');
    });
    sock.on('fk:go', r => { early.length = 0; /* bỏ nút bấm thừa của trận trước, để lại thì trận đấu lại bị lệch */ prep(() => start({ ch: r.ch, me: r.me, net: true, cfg: r.cfg, names: r.names }), r.cfg && r.cfg.map, r.ch.flat()); });
    sock.on('fk:phong', () => { if (!G) { $('#ai2').textContent = ''; show('phong'); } });
    sock.on('fk:i', m => { if (G && G.N) G.N.got(m); else early.push(m); });
    sock.on('fk:bye', () => { if (G && G.N) { if (!G.S.over) ghiTran(true, true); G = null; document.body.classList.remove('dau'); } $('#ai2').textContent = 'Đối thủ đã rời phòng. Bạn có thể mời người khác vào bằng mã này.'; if ($('#ket').hidden) show('phong'); });
    sock.on('fk:err', t => { err(t); show('sanh'); });
    sock.on('disconnect', () => { if (G && G.N) { G = null; document.body.classList.remove('dau'); show('sanh'); err('Mất kết nối nên trận đã dừng.'); } room = null; });
    setInterval(() => { if (room) { const t = performance.now(); emit('fk:ping', {}, () => { const d = performance.now() - t; ping = ping ? ping * .7 + d * .3 : d; }); } }, 1500);
  }
  const early = [];
  const st0 = start; start = function (o) { st0(o); if (o.net) early.splice(0).forEach(m => G.N.got(m)); };
  function leave() { if (room) emit('fk:leave', {}); room = null; veCfg(cfg, true); veChon(); G = null; document.body.classList.remove('dau'); }
  $('#tao').onclick = () => { err(); conn(); emit('fk:create', { name: nm(), ch: DOI[0], cfg }); $('#ai2').textContent = ''; };
  $('#vao').onsubmit = e => { e.preventDefault(); const c = $('#nhap').value.trim().toLowerCase(); if (c.length < 4) return err('Nhập mã phòng gồm 5 ký tự.'); err(); conn(); emit('fk:join', { code: c, name: nm(), ch: DOI[0] }); };
  $('#san-sang').onclick = () => ngang(() => { audio(); warm(room ? room.p.flatMap(x => x.ch.slice(0, sl())) : minh()); emit('fk:ready', { v: 1 }); });
  $('#link').onclick = e => { e.target.select(); try { navigator.clipboard.writeText(e.target.value); $('#da').textContent = 'Đã chép link.'; } catch (_) { } };
  document.querySelectorAll('.ve').forEach(b => b.onclick = () => { leave(); show('sanh'); });
  $('#dung').onclick = () => { if (!G) return; if (G.N) { if (G.hoi) { leave(); show('sanh'); } else { G.hoi = 1; say('Bấm lần nữa để thoát', 1600); setTimeout(() => { if (G) G.hoi = 0; }, 1700); } } else { G.pause = true; show('nghi'); } };
  $('#tiep').onclick = () => { show(''); last = performance.now(); G.pause = false; };
  const mu = $('#tieng'), mt = () => { mu.textContent = muted ? 'Bật tiếng' : 'Tắt tiếng'; }; mu.onclick = () => { muted = !muted; try { localStorage.dauMute = muted ? '1' : '0'; } catch (_) { } mt(); }; mt();

  /* ---------- cài đặt trận: độ khó của máy, máu, sát thương, sàn đấu ---------- */
  const TENKHO = { de: 'Dễ', vua: 'Vừa', kho: 'Khó' };
  function veCfg(c, chu) {                              // c: cài đặt đang hiện, chu: có quyền sửa không
    document.querySelectorAll('.cai').forEach(b => {
      b.querySelectorAll('input[type=range]').forEach(i => { const k = i.name; if (document.activeElement !== i || !chu) i.value = c[k]; i.disabled = !chu; i.closest('label').querySelector('output').textContent = k === 'hp' ? i.value : i.value + '%'; });
      b.querySelectorAll('[data-map]').forEach(x => { x.setAttribute('aria-pressed', x.dataset.map === c.map); x.disabled = !chu; });
      b.querySelectorAll('[data-sl]').forEach(x => { x.setAttribute('aria-pressed', +x.dataset.sl === +c.sl); x.disabled = !chu; });
      b.querySelectorAll('[data-kho]').forEach(x => x.setAttribute('aria-pressed', x.dataset.kho === c.kho));
    }); $('#phong .chuphong').textContent = chu ? '' : 'Chủ phòng chỉnh các mục này.';
  }
  function datCfg(o, gui) { cfg = { ...cfg, ...o }; try { localStorage.dauCfg = JSON.stringify(cfg); } catch (_) { } if (room) { if (gui) emit('fk:cfg', { hp: cfg.hp, dm: cfg.dm, map: cfg.map, sl: cfg.sl }); } else veCfg(cfg, true); }
  document.querySelectorAll('.cai').forEach(b => {
    b.querySelectorAll('input[type=range]').forEach(i => { i.oninput = () => { i.closest('label').querySelector('output').textContent = i.name === 'hp' ? i.value : i.value + '%'; }; i.onchange = () => { datCfg({ [i.name]: +i.value }, true); i.blur(); }; });
    b.querySelectorAll('[data-map]').forEach(x => { x.onclick = () => datCfg({ map: x.dataset.map }, true); }); b.querySelectorAll('[data-kho]').forEach(x => { x.onclick = () => datCfg({ kho: x.dataset.kho }); }); b.querySelectorAll('[data-sl]').forEach(x => { x.onclick = () => { datCfg({ sl: +x.dataset.sl }, true); if (!room) { veChon(); loadCh(minh()); } }; });
  });
  veCfg(cfg, true);

  /* ---------- nhắc xoay ngang (điện thoại đang cầm dọc). Xoay xong là vào trận luôn ---------- */
  const doc = matchMedia('(pointer:coarse) and (orientation:portrait)'); let sauXoay = null, boXoay = false;
  function ngang(f) { if (!doc.matches || boXoay) return f(); sauXoay = f; $('#nhacxoay').hidden = false; }
  const xong = () => { $('#nhacxoay').hidden = true; const f = sauXoay; sauXoay = null; if (f) f(); };
  doc.addEventListener('change', () => { if (!doc.matches && !$('#nhacxoay').hidden) xong(); });
  $('#vandoc').onclick = () => { boXoay = true; xong(); };
  $('#xoaygiup').onclick = async () => { try { await document.documentElement.requestFullscreen(); await screen.orientation.lock('landscape'); } catch (_) { $('#xoayloi').textContent = 'Máy này không cho game tự xoay. Bạn tắt khóa xoay màn hình rồi xoay ngang máy nhé.'; } };
  if (!document.documentElement.requestFullscreen) $('#xoaygiup').hidden = true;

  /* ---------- nút bấm ---------- */
  const KEY = { KeyA: 1, ArrowLeft: 1, KeyD: 2, ArrowRight: 2, KeyW: 4, ArrowUp: 4, Space: 4, KeyS: 8, ArrowDown: 8, KeyJ: 16, KeyU: 32, KeyI: 64, KeyO: 128, KeyL: 256, KeyK: 512, ShiftLeft: 256 };
  /* bấm đúp trái/phải = lướt */
  let dup = [0, 0], luot = 0; const tap = k => { if (k !== 1 && k !== 2) return; const t = performance.now(); if (dup[0] === k && t - dup[1] < 260) { luot = t + 90; dup = [0, 0]; } else dup = [k, t]; };
  addEventListener('keydown', e => { const k = KEY[e.code]; if (!G || !k || e.target.tagName === 'INPUT') { if (G && e.code === 'Escape') $('#dung').click(); return; } if (e.ctrlKey || e.metaKey || e.altKey) return; e.preventDefault(); if (!e.repeat) tap(k); inp.k |= k; });
  addEventListener('keyup', e => { const k = KEY[e.code]; if (k) inp.k &= ~k; }); addEventListener('blur', () => { inp.k = inp.t = 0; pts.clear(); num.style.transform = ''; });
  document.addEventListener('visibilitychange', () => { if (document.hidden && G && !G.N && !G.endT) { G.pause = true; show('nghi'); } });
  /* Ngón trái: đặt vào vòng di chuyển rồi trượt, tính theo góc (chéo lên = nhảy tới). Ngón phải: chạm nút, trượt sang nút khác cũng nhận. */
  const pts = new Map(), pad = $('#nut'), can = $('#can'), num = $('#num');
  const calc = () => { let v = 0; for (const x of pts.values()) v |= x.v; inp.t = v; document.querySelectorAll('.nb[data-k]').forEach(b => b.classList.toggle('an', !!(v & +b.dataset.k))); can.dataset.h = v & 15; };
  const huong = (e, o) => {
    const b = can.getBoundingClientRect(), R = b.width / 2, x = e.clientX - b.left - R, y = e.clientY - b.top - R, l = Math.hypot(x, y), m = Math.min(1, R * .62 / (l || 1)); num.style.transform = 'translate(' + x * m + 'px,' + y * m + 'px)';
    if (l < R * .2) return 0; const a = Math.atan2(-y, x) * 180 / Math.PI, h = a > -35 && a < 62 ? 2 : a > 118 || a < -145 ? 1 : 0, v = a > 32 && a < 148 ? 4 : a < -35 && a > -145 ? 8 : 0;
    if (h && !(o & h)) tap(h); return h | v;
  };
  const at = e => { const el = document.elementFromPoint(e.clientX, e.clientY), b = el && el.closest('.nb[data-k]'); return b ? +b.dataset.k : 0; };
  pad.addEventListener('pointerdown', e => { e.preventDefault(); audio(); const mv = !!e.target.closest('#vung'); try { pad.setPointerCapture(e.pointerId); } catch (_) { } pts.set(e.pointerId, { mv, v: mv ? huong(e, 0) : at(e) }); calc(); });
  pad.addEventListener('pointermove', e => { const o = pts.get(e.pointerId); if (!o) return; o.v = o.mv ? huong(e, o.v) : at(e) || o.v; calc(); });
  for (const n of ['pointerup', 'pointercancel']) addEventListener(n, e => { const o = pts.get(e.pointerId); if (!o) return; pts.delete(e.pointerId); if (o.mv) num.style.transform = ''; calc(); }); pad.addEventListener('contextmenu', e => e.preventDefault());

  /* bóng dưới chân: dùng ảnh vũng mực dẹt có sẵn */
  const q = new URLSearchParams(location.search);
  requestAnimationFrame(loop); show('sanh'); veChon();
  if (q.get('p')) { $('#nhap').value = q.get('p'); conn(); emit('fk:join', { code: q.get('p').toLowerCase(), name: nm(), ch: DOI[0] }); }
  (window.requestIdleCallback || (f => setTimeout(f, 600)))(() => loadCh(minh()));
  window.__dau = { get G() { return G; }, start, loadAll, loadCh, warm, draw, size, IM, cam, D, V, inp, freeze(S) { G = { S, me: 0, nv: ['', ''], ch: S.f.map(f => f.ds), pause: true }; }, set last(v) { last = v; } };
})();
