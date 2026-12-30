/* TIẾNG CỦA GAME BẮN SÚNG: tất cả tạo bằng code (không tải file). Dùng loa chung của trang: ac(), vol, muted. */
window.BSAm = (function () {
  'use strict';
  let A, ra, vang, nen, nhac, on = 0, nhip = 0, hen = 0, cang = 0;
  const muc = () => (typeof muted !== 'undefined' && muted ? 0 : typeof vol === 'undefined' ? .7 : vol);
  function mo() {
    if (window.__bskhongam) return; A = ac(); if (A.state === 'suspended') A.resume(); if (ra) { capMuc(); return; } ra = A.createGain(); const nenLai = A.createDynamicsCompressor(); nenLai.threshold.value = -14; nenLai.ratio.value = 6; nenLai.attack.value = .002; nenLai.release.value = .16; ra.connect(nenLai).connect(A.destination);
    const n = A.sampleRate * 1.6 | 0, b = A.createBuffer(2, n, A.sampleRate); for (let k = 0; k < 2; k++) { const d = b.getChannelData(k); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 3.4) * (i < 900 ? i / 900 : 1); } vang = A.createConvolver(); vang.buffer = b; const g = A.createGain(); g.gain.value = .32; vang.connect(g).connect(ra);
    const m = A.sampleRate * 1; nen = A.createBuffer(1, m, A.sampleRate); const e = nen.getChannelData(0); for (let i = 0; i < m; i++) e[i] = Math.random() * 2 - 1; nhac = A.createGain(); nhac.gain.value = .0; nhac.connect(ra); capMuc(); if (soC >= 0) R9 && R9();
  }
  function capMuc() { if (ra) ra.gain.setTargetAtTime(muc() * .9, A.currentTime, .02); }
  let CN = null, soC = -1; const CONG = {}, huong = p => { if (!p) return null; const n = A.createStereoPanner ? A.createStereoPanner() : null; if (n) n.pan.value = Math.max(-1, Math.min(1, p)); return n; };
  /* o: f0->f1 trong d giây; q lọc; r: gửi sang tiếng vang */
  function am(o) { if (!ra) return; const t = A.currentTime + (o.sau || 0), g = A.createGain(); let s; if (o.on) { s = A.createBufferSource(); s.buffer = nen; s.loop = true; s.playbackRate.value = o.toc || 1; } else { s = A.createOscillator(); s.type = o.k || 'sine'; s.frequency.setValueAtTime(o.f0, t); if (o.f1) s.frequency.exponentialRampToValueAtTime(Math.max(1, o.f1), t + (o.dt || o.d)); } let x = s; if (o.lo || o.hi) { const f = A.createBiquadFilter(); f.type = o.bp ? 'bandpass' : o.hi ? 'highpass' : 'lowpass'; const c = o.hi || o.lo; f.frequency.setValueAtTime(c, t); if (o.lo1) f.frequency.exponentialRampToValueAtTime(o.lo1, t + o.d); f.Q.value = o.q || .7; x.connect(f); x = f; }
    if (o.meo) { const w = A.createWaveShaper(); let c = CONG[o.meo]; if (!c) { c = CONG[o.meo] = new Float32Array(257); for (let i = 0; i < 257; i++) { const v = i / 128 - 1; c[i] = Math.tanh(v * o.meo); } } w.curve = c; x.connect(w); x = w; } g.gain.setValueAtTime(1e-4, t); g.gain.exponentialRampToValueAtTime(Math.max(1e-4, o.v), t + (o.a || .001)); g.gain.exponentialRampToValueAtTime(1e-4, t + o.d); x.connect(g); const p = huong(o.p), c = p ? g.connect(p) : g; c.connect(o.ra || ra); if (o.r) { const e = A.createGain(); e.gain.value = o.r; c.connect(e).connect(vang); } s.start(t, o.on ? Math.random() * .8 : 0); s.stop(t + o.d + .03); }
  const R = (a, b) => a + Math.random() * (b - a);
  /* mỗi khẩu: tiếng nổ + tiếng trầm + tiếng cơ khí + đuôi vang */
  /* mỗi phát có bốn lớp: tiếng nứt (cao, rất ngắn), thân nổ, tiếng dội ở ngực, đuôi vang. Cao độ xê dịch mỗi phát cho khỏi đều đều */
  const nut9 = (v, f = 5200) => { am({ on: 1, d: .016, v: v * 1.1, hi: f, a: .0004 }); am({ k: 'square', f0: f * .52, f1: f * .12, d: .018, v: v * .3 }); }, nguc = (f0, d, v, meo = 2.4) => am({ k: 'sine', f0: f0 * R(.95, 1.05), f1: 28, d, v, meo }), duoi = (d, v, lo = 1500) => am({ on: 1, d, v, lo, lo1: 110, r: 1, a: .01 });
  let R9 = null;
  const BAN = {
    nanh() { nut9(.8); am({ on: 1, d: .1, v: 1.15, lo: 7600 * R(.94, 1.06), lo1: 700, r: .9, meo: 2.4 }); nguc(190, .24, 1.45); duoi(.55, .34, 1900); am({ k: 'sine', f0: 2900, f1: 2700, d: .3, v: .05, r: 1 }); am({ k: 'square', f0: 2400, f1: 1500, d: .03, v: .12, sau: .1 }); },
    ong() { nut9(.42, 6000); am({ on: 1, d: .05, v: .66, lo: 6400 * R(.9, 1.1), lo1: 1300, r: .4, meo: 2 }); nguc(230, .08, .85); am({ k: 'square', f0: 1900, f1: 900, d: .018, v: .08, sau: .03 }); },
    sam() { nut9(1, 4200); am({ on: 1, d: .2, v: 1.45, lo: 5400, lo1: 300, r: 1, meo: 4 }); nguc(150, .46, 1.9, 3); duoi(.95, .5, 1000); am({ on: 1, d: .06, v: .42, hi: 1600, bp: 1, q: 2, sau: .34 }); am({ k: 'square', f0: 340, f1: 180, d: .04, v: .1, sau: .35 }); am({ on: 1, d: .07, v: .5, hi: 1100, bp: 1, q: 2, sau: .47 }); am({ k: 'square', f0: 520, f1: 240, d: .04, v: .12, sau: .48 }); },
    rong() { nut9(.62, 5000); am({ on: 1, d: .075, v: .95, lo: 5800 * R(.92, 1.08), lo1: 700, r: .6, meo: 3 }); nguc(205, .14, 1.2); am({ k: 'sawtooth', f0: 98, f1: 38, d: .11, v: .28, lo: 760 }); am({ k: 'square', f0: 2700, f1: 1200, d: .02, v: .07, sau: .045 }); if (Math.random() < .3) duoi(.34, .15); },
    nguyet() { nut9(1.1, 5600); am({ on: 1, d: .15, v: 1.1, hi: 800, r: 1 }); am({ k: 'sawtooth', f0: 3600, f1: 80, d: .55, v: .5, lo: 6400, lo1: 420, r: 1, meo: 2 }); nguc(180, .6, 1.8, 3); am({ k: 'sine', f0: 1320, f1: 1280, d: 1.4, v: .13, r: 1 }); am({ k: 'sine', f0: 1980, f1: 1960, d: 1.1, v: .06, r: 1 }); duoi(1, .3, 2200); am({ on: 1, d: .05, v: .34, hi: 2100, bp: 1, q: 3, sau: .55 }); am({ on: 1, d: .05, v: .38, hi: 1500, bp: 1, q: 3, sau: .72 }); },
    phao() { nut9(.5, 2600); nguc(215, .36, 1.8, 3); am({ on: 1, d: .16, v: .9, lo: 1500, lo1: 240, r: .7, meo: 2 }); am({ on: 1, d: .5, v: .2, lo: 700, lo1: 2600, bp: 1, sau: .05 }); am({ k: 'square', f0: 620, f1: 300, d: .04, v: .14, sau: .16 }); },
    xa() { am({ on: 1, d: .07, v: .55, hi: 2600, r: .45 }); am({ k: 'sawtooth', f0: R(700, 1600), f1: R(80, 160), d: .09, v: .38, lo: 5200, meo: 3 }); am({ k: 'square', f0: R(90, 130), f1: 60, d: .08, v: .3, lo: 1200 }); nguc(120, .07, .5); },
    phong() { nut9(.36, 5400); am({ on: 1, d: .044, v: .68, lo: 5200 * R(.9, 1.1), lo1: 1000, r: .25, meo: 2.4 }); nguc(185, .066, .9); }
  };
  const API = {
    mo, capMuc, am, get co() { return !!ra; },
    ban(id) { if (ra) BAN[id](); },
    trung(p) { am({ on: 1, d: .045, v: .34, hi: 1500, bp: 1, q: 1.2, p }); am({ k: 'triangle', f0: 420, f1: 160, d: .05, v: .2, p }); },
    dau(p) { am({ k: 'sine', f0: 1750, f1: 1680, d: .17, v: .26, p, r: .3 }); am({ k: 'sine', f0: 2630, f1: 2600, d: .12, v: .16, p }); am({ on: 1, d: .05, v: .34, hi: 2400, p }); },
    chet(p) { am({ on: 1, d: .3, v: .5, lo: 2600, lo1: 160, p, r: .5 }); am({ k: 'sine', f0: 300, f1: 46, d: .28, v: .6, p }); am({ k: 'sine', f0: 620, f1: 1240, d: .09, v: .14, sau: .02, p }); },
    /* hạ quái: tiếng chốt gọn, càng nhiều con liền nhau càng lên cao */
    ha9(n) { const f = 520 * Math.pow(1.122, Math.min(9, n - 1)); am({ on: 1, d: .05, v: .4, hi: 1800, bp: 1, q: 1.4 }); am({ k: 'triangle', f0: f, f1: f * 1.5, d: .11, v: .26, r: .4 }); am({ k: 'sine', f0: f * 2, d: .16, v: .12, sau: .03, r: .5 }); nguc(120, .12, .7); if (n > 4) am({ k: 'sawtooth', f0: f / 2, f1: f, d: .3, v: .14, lo: 2400, r: .7 }); },
    noNho(p) { am({ on: 1, d: .26, v: .7, lo: 2600, lo1: 140, p, r: .6, meo: 2 }); am({ k: 'sine', f0: 140, f1: 34, d: .26, v: .9, p }); },
    laze(p) { am({ k: 'sawtooth', f0: 1900, f1: 120, d: .36, v: .42, lo: 5000, p, r: .7, meo: 2 }); am({ on: 1, d: .12, v: .5, hi: 2400, p }); },
    dung() { [784, 988, 1175, 1568].forEach((f, i) => am({ k: 'triangle', f0: f, d: .36, v: .22, sau: i * .055, r: .6 })); },
    sai() { am({ k: 'sawtooth', f0: 190, f1: 92, d: .42, v: .34, lo: 900, r: .3 }); am({ k: 'sawtooth', f0: 202, f1: 96, d: .42, v: .3, lo: 900 }); },
    no(p) { am({ on: 1, d: .02, v: 1, hi: 2600, p }); am({ on: 1, d: .8, v: 1.5, lo: 3400, lo1: 80, p, r: 1, meo: 3.4 }); am({ k: 'sine', f0: 130, f1: 22, d: .85, v: 1.9, meo: 2 }); for (let i = 0; i < 3; i++) am({ on: 1, d: .07, v: .16, hi: 1400 + i * 500, bp: 1, q: 2, sau: .2 + i * .09, p }); },
    set(p) { am({ on: 1, d: .16, v: .3, hi: 3000, p, r: .5 }); },
    dau9(p) { am({ on: 1, d: .22, v: .6, lo: 900, lo1: 200, p }); am({ k: 'sawtooth', f0: 170, f1: 60, d: .24, v: .4, lo: 700 }); },
    vo() { am({ k: 'sine', f0: R(3800, 5200), d: .06, v: .05, r: .3 }); am({ k: 'sine', f0: R(5600, 7000), d: .04, v: .03, sau: .07 }); },
    thay() { am({ on: 1, d: .05, v: .24, hi: 1300, bp: 1, q: 2 }); am({ on: 1, d: .06, v: .3, hi: 2200, bp: 1, q: 3, sau: .1 }); },
    thao() { am({ on: 1, d: .06, v: .34, hi: 1200, bp: 1, q: 2.4 }); am({ k: 'square', f0: 480, f1: 260, d: .04, v: .1 }); },
    lap() { am({ on: 1, d: .06, v: .42, hi: 900, bp: 1, q: 2 }); am({ on: 1, d: .05, v: .5, hi: 2300, bp: 1, q: 3, sau: .17 }); am({ k: 'square', f0: 900, f1: 420, d: .04, v: .1, sau: .17 }); },
    het() { am({ k: 'square', f0: 1500, f1: 900, d: .025, v: .16 }); },
    luot() { am({ on: 1, d: .26, v: .42, lo: 500, lo1: 3800, bp: 1, q: 1.2 }); },
    nhay() { am({ on: 1, d: .1, v: .14, lo: 700 }); }, roi(v = .3) { am({ on: 1, d: .1, v, lo: 480 }); am({ k: 'sine', f0: 90, f1: 48, d: .09, v }); },
    buoc() { am({ on: 1, d: .055, v: .1, lo: R(700, 1100) }); }, bong(p) { am({ k: 'sawtooth', f0: 240, f1: 520, d: .22, v: .16, lo: 1600, p, r: .3 }); },
    chuong() { for (const [f, v] of [[196, .5], [293, .28], [392, .2], [587, .1]]) am({ k: 'sine', f0: f, f1: f * .995, d: 2.6, v, r: 1 }); am({ on: 1, d: .08, v: .3, lo: 900 }); },
    gam() { am({ k: 'sawtooth', f0: 74, f1: 38, d: 1.5, v: .8, lo: 620, meo: 4, r: 1 }); am({ k: 'sawtooth', f0: 79, f1: 41, d: 1.5, v: .7, lo: 500, meo: 4 }); am({ on: 1, d: 1.2, v: .34, lo: 700, r: 1 }); },
    gong(p, T = 1) { am({ k: 'sawtooth', f0: 90, f1: 560, d: T, v: .2, lo: 1500, p, r: .4 }); am({ k: 'sine', f0: 240, f1: 1300, d: T, v: .16, p, r: .5 }); }, chuong9(p) { am({ k: 'sawtooth', f0: 420, f1: 70, d: .5, v: .55, lo: 1800, p, r: .7, meo: 3 }); am({ on: 1, d: .4, v: .6, lo: 2400, lo1: 300, p, r: .6 }); }, pha(p) { am({ k: 'triangle', f0: 1400, f1: 320, d: .2, v: .4, p, r: .5 }); am({ on: 1, d: .16, v: .5, hi: 2600, p }); },
    chem(p) { am({ on: 1, d: .24, v: .55, lo: 1200, lo1: 6000, bp: 1, q: 1.6, p, r: .4 }); am({ k: 'sine', f0: 2400, f1: 900, d: .18, v: .12, p }); }, dap(p) { am({ k: 'sine', f0: 95, f1: 26, d: .8, v: 1.4, p, r: .8 }); am({ on: 1, d: .5, v: .8, lo: 700, lo1: 80, p, r: .8 }); }, tia(T = 2) { am({ k: 'sawtooth', f0: 130, f1: 96, d: T, v: .6, lo: 1300, meo: 4, r: .6 }); am({ on: 1, d: T, v: .6, lo: 2600, r: .4 }); },
    nhat(h) { (h ? [880, 1175, 1568, 1976] : [988, 1319]).forEach((f, i) => am({ k: 'triangle', f0: f, d: .16, v: .2, sau: i * .06, r: .4 })); }, uong() { for (let i = 0; i < 3; i++) am({ k: 'sine', f0: 300 + i * 40, f1: 520 + i * 60, d: .09, v: .3, sau: i * .11 }); [659, 880, 1109].forEach((f, i) => am({ k: 'triangle', f0: f, d: .3, v: .16, sau: .32 + i * .06, r: .6 })); }, khien() { am({ k: 'triangle', f0: 1900, f1: 1500, d: .22, v: .28, r: .6 }); am({ k: 'sine', f0: 3100, f1: 2900, d: .16, v: .14 }); },
    xaban(p, d = 5) { const v = .3 / (1 + d * .12); am({ on: 1, d: .1, v, lo: 1700, p }); am({ k: 'sine', f0: 150, f1: 60, d: .07, v: v * .8, p }); },
    xoet() { am({ on: 1, d: .09, v: .26, hi: 3200, bp: 1, q: 3 }); am({ k: 'sine', f0: R(2400, 3000), f1: 1900, d: .12, v: .08, r: .3 }); am({ k: 'square', f0: 1500, f1: 700, d: .02, v: .06, sau: .05 }); },
    chon() { am({ k: 'triangle', f0: 660, f1: 880, d: .1, v: .18 }); },
    /* nhạc nền: trống, đàn dây gảy; càng căng thì càng dày. m: 0 tắt, 1 nhẹ, 2 đánh, 3 trùm */
    nhac(m) { cang = m; if (!ra) return; nhac.gain.setTargetAtTime(m ? .3 : 0, A.currentTime, .4); if (m && !on) { on = 1; hen = A.currentTime + .1; chay(); } },
    nho(k) { if (ra && cang) nhac.gain.setTargetAtTime(k ? .09 : .3, A.currentTime, .1); },
    /* tiếng nền của cảnh: gió, mưa, lửa, dế. Chỉ là tiếng rì rào qua bộ lọc, rất nhỏ */
    canh(i) { soC = i; if (!ra) return; if (CN) { const g = CN.g; g.gain.setTargetAtTime(0, A.currentTime, .4); const cu = CN; setTimeout(() => { try { cu.s.stop(); cu.o.stop(); g.disconnect(); } catch (e) { } }, 1800); CN = null; } const [v, loai, f, q, sau9, nhip9] = [[.022, 'bandpass', 420, .6, .5, .11], [.05, 'highpass', 5200, .8, .35, .3], [.075, 'bandpass', 620, .9, .7, .13], [.085, 'bandpass', 480, 1.4, .75, .09], [.1, 'lowpass', 170, .8, .4, .4], [.075, 'highpass', 2100, .5, .12, .2]][i]; const s = A.createBufferSource(), b = A.createBiquadFilter(), g = A.createGain(), o = A.createOscillator(), k = A.createGain(); s.buffer = nen; s.loop = true; b.type = loai; b.frequency.value = f; b.Q.value = q; g.gain.value = 0; g.gain.setTargetAtTime(v, A.currentTime, .8); o.frequency.value = nhip9; k.gain.value = v * sau9; o.connect(k).connect(g.gain); s.connect(b).connect(g).connect(ra); s.start(); o.start(); CN = { s, o, g }; },
    tat() { if (CN) { const c = CN; CN = null; try { c.s.stop(); c.o.stop(); c.g.disconnect(); } catch (e) { } } on = 0; cang = 0; if (ra) nhac.gain.setTargetAtTime(0, A.currentTime, .1); }
  };
  R9 = () => API.canh(soC);
  function chay() { if (!on) return; const G = [220, 261.6, 293.7, 329.6, 392, 440, 523.3, 587.3], b = () => 60 / (cang === 3 ? 126 : 104) / 4; while (hen < A.currentTime + .3) { const s = hen - A.currentTime, i = nhip % 32, o = (f, d, v, k = 'triangle') => am({ k, f0: f, f1: f * .997, d, v, sau: s, ra: nhac, r: .5, lo: 3200 }); if (cang) { if ([0, 6, 8, 16, 22, 24].includes(i)) { am({ k: 'sine', f0: 118, f1: 44, d: .34, v: 1.3, sau: s, ra: nhac }); am({ on: 1, d: .06, v: .3, lo: 500, sau: s, ra: nhac }); } if (cang > 1 && i % 4 === 2) am({ on: 1, d: .035, v: .28, hi: 5200, sau: s, ra: nhac }); if (cang > 1 && (i % 16 === 4 || i % 16 === 12)) am({ on: 1, d: .13, v: .5, hi: 900, bp: 1, sau: s, ra: nhac }); if (i % 8 === 0) o([55, 55, 65.4, 49][(nhip / 32 | 0) % 4], .55, .8, 'sawtooth'); const c = [0, 3, 6, 10, 13, 16, 19, 22, 26, 28], h = c.indexOf(i); if (h >= 0) o(G[[5, 4, 3, 1, 3, 0, 2, 3, 4, 1][(h + (nhip / 32 | 0) * 3) % 10]] * (cang === 3 ? 2 : 1), .5, .3); if (cang === 3 && i % 2 === 0) o(110 * (i % 16 < 8 ? 1 : 1.19), .1, .26, 'sawtooth'); } nhip++; hen += b(); } setTimeout(chay, 90); }
  return API;
})();
