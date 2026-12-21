/* Cinder Magma — thợ rèn của lòng đất (ảnh từ gói cinder_magma, dựng bằng tools/build_cinder.py; dữ liệu trong public/cinder-data.js).
 *
 *   dt1 Kéo Nham                kéo lê rìu cày đất, hất ngược lên, dung nham dính lên người rồi nguội thành đá
 *   dt2 Bập Bênh Địa Tầng       dậm một đầu phiến đá, đầu kia hất đối thủ lên, vung rìu đón lúc rơi
 *   lk  Lò Rèn Đại Địa          nung, đập ba nhát, gấp qua vai, kéo sợi dung nham, tôi thép
 *   kl  Ngày Núi Lửa Thức Giấc  bổ vỡ sàn, rơi xuyên lòng đất, trồi khỏi hồ magma, cột phun, chẻ đôi, vỏ đá nứt
 *
 * QUY TẮC: không vẽ hình nào bằng code. Mọi dung nham, đá, khói, cảnh lòng đất đều là ảnh của gói.
 * Gói ghi sẵn cách ghép từng nhịp; công cụ dựng đã đổi về "sân mẫu" (bỏ camera của bản xem thử).
 * Ở đây chỉ: chọn ảnh theo nhịp, đặt vị trí, xếp lớp, phóng to thu nhỏ, camera, rung, đứng hình, di chuyển nhân vật.
 * Hình nộm xám của gói không bao giờ được vẽ: khung của nó chỉ dùng để đặt đối thủ thật.
 *
 * Mọi phép tính dùng tọa độ "cục bộ" với Cinder ở bên trái; anh đứng bên phải thì lật cả tấm canvas.
 * Lớp: canvas sau (trong #cam, dưới đối thủ) — đối thủ thật — canvas trước (#fx).
 * Ảnh chạy theo nhịp 12/giây (chậm lại theo CM_PACE), không trộn hai ảnh; vị trí, camera mượt theo màn hình.
 *
 * Tiếng thu sẵn đặt ở sprites/audio/cinder/cinder-<tên>.mp3 rồi thêm tên vào CM_FILES; chưa có thì phát bản tổng hợp.
 * Giọng: sprites/audio/vo/cinder_pick.mp3, cinder_fin.mp3 (bảng VO_URL); chưa có thì dùng giọng đọc của máy.
 */
const CM_ROOT = '/sprites/cinder-magma/';
const CM_TALL = 410;                          // Cinder đứng cao bao nhiêu đơn vị game (to, nặng)
const CM_COLOR = '#ff8a2a';
const CM_NAMES = { dt1: 'Kéo Nham!', dt2: 'Bập Bênh Địa Tầng!', lk: 'LÒ RÈN ĐẠI ĐỊA!', kl: 'NGÀY NÚI LỬA THỨC GIẤC' };
const CM_LINES = { pick: 'Đất là đe. Ngươi là thép.', fin: 'Nguội rồi.' };
// mỗi nhịp dài bao nhiêu lần 1/12 giây (lớn hơn 1 = chậm hơn bản gốc cho người chơi kịp cảm nhận)
const CM_PACE = { dt1: 1.3, dt2: 1.25, lk: 1.16, kl: 1.12 };
// đứng hình thêm ở mỗi cú trúng (ms), cộng với phần đã giữ sẵn trong lịch của gói
const CM_STOP = { dt1: 110, dt2: 100, lk: 80, kl: 110 };
// ai đi lấp khoảng cách thật trên sân: 1 = Cinder bước tới, 0 = đối thủ bị kéo / loạng choạng tới
const CM_CLOSE = { dt1: 1, dt2: .4, lk: 1, kl: 0 };
// đối thủ xoay bao nhiêu độ theo từng dáng của hình nộm (1 đứng, 2 ngả, 3 nằm, 4 vắt qua vai, 5 gục); sy = co người
const CM_POSE = { 1: { r: 0, sy: 1 }, 2: { r: 14, sy: 1 }, 3: { r: 90, sy: 1 }, 4: { r: 120, sy: 1 }, 5: { r: -8, sy: .62 } };
// hiệu ứng to thêm bao nhiêu lần (đòn thường, liên kích); đạo cụ phải khớp người (đe, phiến đá, sợi nham) giữ nguyên cỡ
const CM_GROW = { dt1: 1.25, dt2: 1.25, lk: 1.25, kl: 1 };
const CM_KEEP = /hieu_ung_(de|phien|soi|day_nham)_|^da_roi_/;
// cảnh lòng đất (kết liễu) hiện dần khi rơi xuống và mờ dần khi trồi lên: [nhịp bắt đầu, số nhịp]
const CM_BGFADE = { kl: { inn: [32, 2.5], out: [88, 5] } };
const CM_ZMIN = .8;
// lớp hiệu ứng được phép nằm trước nhân vật (che theo đúng logic: mép hồ, mép đe, mép hố, vỏ đá, lớp bám trước người,
// sợi nham, giọt nham trên tóc Cinder). Mọi hiệu ứng khác vẽ sau cả hai nhân vật để không che người.
const CM_FRONT = /mep_ho|hieu_ung_ho_\d|dinh_cot_truoc|_de_truoc|de_nut_truoc|ho_lun_truoc|vo_da_den_truoc|bam_vai_truoc|bam_keo_truoc|lien_kich_hieu_ung_vo_|day_nham|hieu_ung_soi_|ket_lieu_hieu_ung_giot|^long_dat_|can_mat|tro_tuyet/;                           // camera kéo xa hơn mức này thì không thu nhỏ nhân vật thêm (đỡ phập phồng)
const CM_FILES = {"bat_nhay":"6b9daa76","bua_1":"61536312","bua_2":"5a57299d","bua_3":"de0d7dd6","buoc_giap":"806d6cef","buoc_nang":"ef243ec5","cam_can":"7487a8ab","cham_ho":"5d78dcab","che_doi":"6df40067","chem_don":"acbd6277","chim":"fc4f33c4","dap_dat":"3d18e1e2","dap_got":"012636df","dap_phien":"a5315976","dat_de":"18167065","dut_soi":"3494770c","gai":"54176df7","gam":"a20aaf2b","gap":"20744e90","giam":"98fd5a0d","gio_roi":"0afae7be","giu_vai":"fe98017e","go_can":"2eced361","hat_riu":"516f25f1","hoi_xi":"f442864b","huc_vai":"3e98954a","keo_dinh":"25bce80e","khoa_can":"833263fe","lay_da":"7f268239","luoi_cay":"1c1e6e69","moc":"7781600f","nen":"c592daaa","nen_khit":"43274102","phun_trao":"f3ddd3cd","quet_ngang":"6ea1a740","sap_da":"e431ebfb","thuc_can":"44148b74","tim_1":"6ee4810f","tim_2":"11f0f1f2","tinh_the":"131df2d9","toi_thep":"2fb1edf6","tom_ao":"62a93036","troi_len":"cd2e4344","tua_vai":"c55c2216","vai_cang":"dcfcbe2d","vo_san":"3feeb7c6","xoay":"e6c4358e"};
const CM_GAIN = {"bua_1":1.24,"bua_3":3.63,"buoc_nang":1.82,"cam_can":5.89,"cham_ho":2.51,"che_doi":1.14,"chem_don":2.34,"dap_phien":1.07,"dat_de":1.17,"dut_soi":1.12,"gai":1.19,"gap":2.16,"giu_vai":1.43,"go_can":1.48,"hat_riu":1.4,"hoi_xi":3.85,"keo_dinh":3.02,"khoa_can":3.72,"luoi_cay":1.72,"moc":1.5,"nen":1.46,"nen_khit":1.1,"sap_da":1.74,"tim_1":8,"tinh_the":1.91,"tom_ao":2.19,"troi_len":1.82,"vai_cang":7.85,"vo_san":1.4,"bua_2":1.1};   // nâng file thu nhỏ (đo độ to lúc gắn), không sửa file mp3

const cmClamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const cmLerp = (a, b, p) => a + (b - a) * p;
const cmEase = p => p * p * (3 - 2 * p);
const cmKeyS = (keys, t, i) => {                 // như cmKey nhưng mượt hai đầu mỗi đoạn (camera)
  if (t <= keys[0][0]) return keys[0][i];
  for (let j = 1; j < keys.length; j++) {
    const a = keys[j - 1], b = keys[j];
    if (t <= b[0]) return b[0] > a[0] ? a[i] + (b[i] - a[i]) * cmEase((t - a[0]) / (b[0] - a[0])) : b[i];
  }
  return keys[keys.length - 1][i];
};
const cmKey = (keys, t, i) => {
  if (t <= keys[0][0]) return keys[0][i];
  for (let j = 1; j < keys.length; j++) {
    const a = keys[j - 1], b = keys[j];
    if (t <= b[0]) return b[0] > a[0] ? a[i] + (b[i] - a[i]) * (t - a[0]) / (b[0] - a[0]) : b[i];
  }
  return keys[keys.length - 1][i];
};

const CM_IDLE = (([w, h, px, py, stand, v]) => ({ w, h, ax: px, ay: py, stand, src: CM_ROOT + 'loop/idle.webp?v=' + v }))(CM_DATA.idle);
const CM_PORTRAIT = CM_ROOT + 'loop/portrait.webp?v=' + CM_DATA.portrait;
const cmSrc = i => { const f = CM_DATA.files[i]; return CM_ROOT + f[0] + '?v=' + f[6]; };

(() => {
  const index = CHS.length;
  SPR.cinder = CM_IDLE.src;
  NHO.cinder = CM_PORTRAIT;
  HOMEAX.cinder = CM_IDLE.ax / CM_IDLE.w;
  CARDBB.cinder = [0, 1];
  const form = {
    img: 'cinder', cm: 1, w: Math.round(CM_TALL * CM_IDLE.w / CM_IDLE.stand), t: 'Cinder Magma', u: 'orb',
    c1: '#ffe2b8', c2: '#ff6a1a', sk: [CM_NAMES.dt1, CM_NAMES.dt2], ult: CM_NAMES.lk
  };
  CHS.push({ n: form.t, F: [form, { ...form }] });
  NHOM_NV[index] = 'cinder-magma';
  NHOM['cinder-magma'] = [CM_IDLE.src, CM_PORTRAIT];
  CARDS[index] = { src: NHO.cinder, c1: form.c1, c2: form.c2, zap: CM_COLOR, title: CM_NAMES.kl, r: .75 };
  ganAnhThe(CARDS[index]);
  const css = document.createElement('style');
  css.textContent = '.ch.cm-noshade::after{display:none}';
  document.head.append(css);
})();

/* ===== ÂM THANH (bản tổng hợp tạm, theo tên gợi ý của gói) ===== */
const cmFile = n => '/sprites/audio/cinder/cinder-' + n + '.mp3?v=' + CM_FILES[n];
const CM_SOUND = (() => {
  let bus = null;
  const out = () => { const a = ac(); if (!bus) { bus = a.createGain(); bus.connect(a.destination); } return [a, bus]; };
  const lv = () => vol * (muted ? 0 : 1);
  const tn = (f1, f2, d, type, g, t0 = 0) => {
    const [a, b] = out(), o = a.createOscillator(), n = a.createGain(), t = a.currentTime + t0;
    o.type = type; o.frequency.setValueAtTime(f1, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f2), t + d);
    n.gain.setValueAtTime(.0001, t); n.gain.exponentialRampToValueAtTime(Math.max(.0002, g * lv()), t + .008); n.gain.exponentialRampToValueAtTime(.0001, t + d);
    o.connect(n).connect(b); o.start(t); o.stop(t + d + .02);
  };
  const ns = (d, g, f, t0 = 0, q = .8, type = 'lowpass', f2) => {
    const [a, b] = out(), len = Math.max(1, (a.sampleRate * d) | 0), buf = a.createBuffer(1, len, a.sampleRate), ch = buf.getChannelData(0);
    for (let i = 0; i < len; i++) ch[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const s = a.createBufferSource(), fl = a.createBiquadFilter(), n = a.createGain(), t = a.currentTime + t0;
    s.buffer = buf; fl.type = type; fl.frequency.setValueAtTime(f, t); if (f2) fl.frequency.exponentialRampToValueAtTime(f2, t + d);
    fl.Q.value = q; n.gain.value = g * lv(); s.connect(fl).connect(n).connect(b); s.start(t);
  };
  const clang = (k = 1) => { tn(1180 * k, 1100 * k, .5, 'triangle', .16); tn(1770 * k, 1700 * k, .35, 'sine', .08); ns(.18, .8, 900); tn(130, 40, .35, 'sine', .9); };
  const rock = (g = 1) => { ns(.55, .9 * g, 380); tn(90, 30, .6, 'sine', .9 * g); for (let i = 0; i < 5; i++) ns(.06, .25 * g, 1800 + i * 300, .08 + i * .07, 1, 'bandpass'); };
  const step = (g = 1) => { ns(.22, .8 * g, 420); tn(120, 40, .25, 'sine', .7 * g); tn(1400, 1100, .05, 'square', .05 * g, .01); };
  const whoosh = (g = 1) => ns(.4, .5 * g, 1500, 0, .7, 'bandpass', 380);
  const goo = (d = .6) => { for (let i = 0; i < 6; i++) tn(110 + Math.random() * 80, 60, .14, 'sine', .25, i * d / 6); ns(d, .25, 500, 0, 1, 'lowpass', 220); };
  const kit = {
    luoi_cay: () => { ns(.6, .35, 2600, 0, 3, 'bandpass', 1600); tn(900, 600, .5, 'sawtooth', .05); },
    buoc_giap: () => step(.9), buoc_nang: () => step(1.1), giam: () => step(1.2), dap_got: () => { step(1.3); rock(.6); },
    hat_riu: () => { clang(.9); goo(.3); }, quet_ngang: () => { whoosh(1); clang(1.05); },
    giu_vai: () => tn(1500, 1400, .2, 'triangle', .1), tua_vai: () => tn(1300, 1200, .25, 'triangle', .1),
    cam_can: () => { ns(.1, .7, 700); tn(240, 110, .12, 'square', .2); }, dat_de: () => rock(.8), dap_phien: () => rock(1.1),
    troi_len: () => { ns(.9, .5, 260, 0, .7, 'lowpass', 700); tn(55, 90, .9, 'sine', .6); }, sap_da: () => rock(.9), nen_khit: () => step(1),
    lay_da: () => whoosh(.7), huc_vai: () => { step(1.2); tn(200, 60, .2, 'sine', .6); }, moc: () => { tn(2200, 1600, .07, 'square', .12); ns(.08, .5, 2400); },
    bua_1: () => clang(.95), bua_2: () => { clang(.85); rock(.4); }, bua_3: () => { clang(.75); rock(.9); },
    tat_am: () => {}, lang: () => {}, bat_nhay: () => whoosh(1.1), tom_ao: () => ns(.25, .25, 2600, 0, .6, 'bandpass'),
    gap: () => whoosh(1.3), nen: () => rock(1), gai: () => { tn(1900, 1500, .08, 'square', .1); goo(.3); },
    keo_dinh: () => goo(1), vai_cang: () => { tn(220, 380, .8, 'sawtooth', .05); goo(.6); }, dut_soi: () => { tn(1600, 300, .1, 'triangle', .15); ns(.05, .4, 4000, 0, 1, 'highpass'); },
    gam: () => { tn(110, 70, .7, 'sawtooth', .18); ns(.7, .3, 500); }, chem_don: () => { whoosh(1.2); clang(1); goo(.4); },
    hoi_xi: () => ns(1.6, .55, 5200, 0, .6, 'highpass', 2200), toi_thep: () => { clang(.8); ns(1.8, .6, 5000, .05, .6, 'highpass', 2000); },
    tim_1: () => { tn(62, 40, .3, 'sine', .9); tn(58, 38, .25, 'sine', .6, .2); }, tim_2: () => { tn(58, 36, .35, 'sine', 1); tn(54, 34, .3, 'sine', .7, .22); },
    vo_san: () => { rock(1.3); tn(70, 25, 1.1, 'sine', .8, .05); }, gio_roi: () => ns(1.4, .35, 900, 0, .6, 'bandpass', 300),
    tinh_the: () => { for (let i = 0; i < 7; i++) tn(2600 + Math.random() * 2400, 2300, .22, 'triangle', .05, i * .05); },
    xoay: () => { whoosh(1); clang(1.1); }, thuc_can: () => { step(1); tn(300, 120, .15, 'square', .15); },
    chim: () => goo(1.2), cham_ho: () => goo(.5), khoa_can: () => { tn(300, 120, .25, 'sawtooth', .15); ns(.3, .5, 600); },
    phun_trao: () => { rock(1.4); ns(1.5, .7, 300, .05, .7, 'lowpass', 1200); tn(45, 30, 1.4, 'sine', .9); },
    che_doi: () => { clang(.7); rock(1.2); ns(1.2, .4, 2600, .1, .8, 'bandpass', 600); }, go_can: () => { tn(700, 520, .08, 'square', .2); ns(.05, .4, 1800); }
  };
  const play = name => {
    try { if (CM_FILES[name] && SND.play(cmFile(name), { gain: CM_GAIN[name] || 1 })) return; kit[name]?.(); } catch (_) { /* máy không có âm thanh */ }
  };
  return { play, warm: () => Object.keys(CM_FILES).forEach(n => { try { SND.load(cmFile(n)); } catch (_) { /* bỏ qua */ } }) };
})();

/* Giọng: có tệp thu sẵn thì phát; chưa có thì nhờ giọng đọc tiếng Việt của máy (trầm, chậm). */
function cmSay(which, channel) {
  try {
    if (muted) return;
    if (typeof VO_URL === 'object' && VO_URL['cinder_' + which]) { VO.play(channel || 'cinder', 'cinder_' + which, { max: 0 }); return; }
    const v = speechSynthesis.getVoices().find(x => /^vi/i.test(x.lang));
    if (!v) return;
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(CM_LINES[which]);
    u.lang = 'vi-VN'; u.voice = v; u.rate = .72; u.pitch = .55; u.volume = vol * .85;
    speechSynthesis.speak(u);
  } catch (_) { /* không có giọng đọc thì thôi */ }
}
document.addEventListener('click', e => {
  const k = e.target.closest('#picks .pk,#tpicks .tk');
  if (k && (CHS[+k.dataset.i] || {}).n === 'Cinder Magma') cmSay('pick', 'pick');
});

/* ===== KHO ẢNH: tải tệp trước, giải mã dần quanh lúc cần ===== */
const CM_BLOBS = new Map();
const cmBlob = src => {
  let p = CM_BLOBS.get(src);
  if (!p) {
    p = fetch(src).then(r => { if (!r.ok) throw new Error(src + ' ' + r.status); return r.blob(); });
    p.catch(() => CM_BLOBS.delete(src));
    CM_BLOBS.set(src, p);
  }
  return p;
};
const cmDecode = async src => {
  const blob = await cmBlob(src);
  if (typeof createImageBitmap === 'function') { try { return await createImageBitmap(blob); } catch (_) { /* thử cách dưới */ } }
  const url = URL.createObjectURL(blob), im = new Image();
  im.src = url;
  try { await im.decode(); } finally { setTimeout(() => URL.revokeObjectURL(url), 2000); }
  return im;
};
// ảnh nào dùng ở nhịp nào: [đầu, cuối]
const cmUse = move => {
  const u = new Map();
  CM_DATA.moves[move].ticks.forEach((t, i) => [...t.b, ...t.F].forEach(e => {
    const r = u.get(e[0]); if (r) r[1] = i; else u.set(e[0], [i, i]);
  }));
  return u;
};
const cmWarm = (() => {
  let done = false;
  return () => {
    if (done) return;
    done = true;
    CM_SOUND.warm();
    const list = ['dt1', 'dt2', 'lk', 'kl'].flatMap(m => [...cmUse(m).keys()]).filter((v, i, a) => a.indexOf(v) === i).map(cmSrc);
    const next = () => { const s = list.shift(); if (s) cmBlob(s).catch(() => {}).then(next); };
    for (let i = 0; i < 4; i++) next();
  };
})();
{
  const isCm = ch => (CHS[ch] || {}).n === 'Cinder Magma';
  let timer = 0;
  S.on('room', r => { clearTimeout(timer); if (r.players.some(p => p && isCm(p.ch))) timer = setTimeout(cmWarm, r.state === 'lobby' ? 3000 : 0); });
  const enter = trEnter;
  trEnter = ch => { if (isCm(ch)) cmWarm(); return enter(ch); };
}

/* Hình dáng thật của đối thủ (đọc từ độ trong suốt của ảnh): đỉnh, gót, trục thân, bề ngang thân. */
function cmBody(img, flipped) {
  const N = 96, out = { top: 0, bottom: 1, cx: .5, half: .16 };
  try {
    const iw = img.naturalWidth || img.width, ih = img.naturalHeight || img.height;
    const cols = Math.max(24, Math.round(N * img.offsetWidth / Math.max(1, img.offsetHeight)));
    const c = document.createElement('canvas');
    c.width = cols; c.height = N;
    const x = c.getContext('2d', { willReadFrequently: true });
    if (flipped) { x.translate(cols, 0); x.scale(-1, 1); }
    x.drawImage(img, 0, 0, iw, ih, 0, 0, cols, N);
    const d = x.getImageData(0, 0, cols, N).data, on = (i, j) => d[(j * cols + i) * 4 + 3] > 110;
    const count = Array.from({ length: N }, (_, j) => { let n = 0; for (let i = 0; i < cols; i++) if (on(i, j)) n++; return n; });
    const top = count.findIndex(n => n >= 2), bottom = N - 1 - [...count].reverse().findIndex(n => n >= 2);
    if (top < 0 || bottom - top < 20) return out;
    const H = bottom - top + 1, row = f => cmClamp(Math.round(bottom - f * H), 0, N - 1);
    const xs = [];
    for (let j = row(.72); j <= row(.12); j++) for (let i = 0; i < cols; i++) if (on(i, j)) xs.push(i);
    xs.sort((a, b) => a - b);
    const mid = xs.length ? xs[xs.length >> 1] : cols / 2, cap = H * .24;
    let half = 0;
    for (const f of [.15, .35, .5, .65]) {
      const j = row(f);
      let l = 0, r = 0;
      while (l < cap && on(Math.round(mid - l - 1), j)) l++;
      while (r < cap && on(Math.round(mid + r + 1), j)) r++;
      half = Math.max(half, (l + r) / 2);
    }
    return { top: top / N, bottom: (bottom + 1) / N, cx: (mid + .5) / cols, half: cmClamp(half / H, .06, .24) };
  } catch (_) { return out; }
}

let cmAlt = [0, 0];

async function cmPlay(a, t, result, kind) {
  const generation = gen, live = () => generation === gen;
  const move = kind === 'fin' ? 'kl' : kind === 'combo' ? 'lk' : (cmAlt[a]++ % 2 ? 'dt2' : 'dt1');
  if (kind === 'fin') SL = 1;
  const fin = move === 'kl', dir = a === 0 ? 1 : -1, D = CM_DATA.moves[move], N = D.n;
  const attacker = $('#c' + a), enemy = $('#c' + t), holder = attacker.querySelector('.in'), original = holder.firstElementChild;
  const enemyIn = enemy.querySelector('.in'), enemyImg = enemy.querySelector('.in img');
  const field = $('#fx'), cam = $('#cam');
  const KEEP = ['translate', 'rotate', 'scale', 'transformOrigin', 'opacity', 'clipPath', 'visibility'];
  const before = Object.fromEntries(KEEP.map(k => [k, enemy.style[k]]));
  const camBefore = { transform: cam.style.transform, origin: cam.style.transformOrigin };
  const bobs = [holder.style.animationPlayState, enemyIn.style.animationPlayState];
  const max = room.cfg.hp, pre = Math.min(max, parseInt(($('#t' + t) || {}).textContent || '', 10) || result.hp[t] + result.dmg);
  let back = null, front = null, hidden = false, moved = false, damaged = false, lost = 0;
  const bitmaps = new Map();
  const pin = { x: 0, y: 0 };
  const hits = D.ev.filter(e => e.k === 'hit');
  let hitNo = 0;
  const hurt = (last, size = 30) => {               // mỗi cú trúng một phần máu; cú cuối lấy phần còn lại (số cuối luôn theo máy chủ)
    if (!live() || damaged) return;
    let n;
    if (last) { damaged = true; n = Math.max(0, result.dmg - lost); setHp(t, result.hp[t], max); }
    else { n = Math.max(1, Math.round(result.dmg * .55 / Math.max(1, hits.length - 1))); n = Math.min(n, Math.max(0, result.dmg - lost - 1)); lost += n; setHp(t, Math.max(result.hp[t], pre - lost), max); }
    pop('-' + n, pin.x, pin.y, size, '#ffe36b');
  };

  try {
    await Promise.all([original.decode?.().catch(() => {}), enemyImg && enemyImg.decode ? enemyImg.decode().catch(() => {}) : 0]);
    if (!live() || holder.firstElementChild !== original) return;

    /* ----- Số đo thật trên sân ----- */
    holder.style.animationPlayState = enemyIn.style.animationPlayState = 'paused';
    const W = field.offsetWidth, H = field.offsetHeight, fr = field.getBoundingClientRect(), zoom0 = fr.width / (W || 1) || 1;
    const box = el => { const r = el.getBoundingClientRect(); return { x: (r.left - fr.left) / zoom0, y: (r.top - fr.top) / zoom0, w: r.width / zoom0, h: r.height / zoom0 }; };
    const loc = x => dir > 0 ? x : W - x;
    const vb = box(original);
    const unit = vb.h * CM_IDLE.stand / CM_IDLE.h;                       // chiều cao đứng của Cinder trên sân (px)
    const home = { x: dir > 0 ? vb.x + vb.w * CM_IDLE.ax / CM_IDLE.w : loc(vb.x + vb.w * (1 - CM_IDLE.ax / CM_IDLE.w)), y: vb.y + vb.h * CM_IDLE.ay / CM_IDLE.h };
    const eb = box(enemyImg || enemy), dummy = enemy.classList.contains('dummy');
    const shownFlipped = t === 1 && !dummy;
    const shape = cmBody(enemyImg, shownFlipped !== (dir < 0));
    const eH = eb.h * (shape.bottom - shape.top), eW = Math.max(eH * shape.half * 2, eb.w * .25);
    const eX = (dir > 0 ? eb.x : loc(eb.x + eb.w)) + eb.w * shape.cx;
    const eY = eb.y + eb.h * shape.bottom;
    const cb0 = { x: enemy.offsetLeft, y: enemy.offsetTop };
    const feetEl = { x: loc(eX) - cb0.x, y: eY - cb0.y };
    const PHONE = W < 520;

    /* ----- Sân mẫu -> sân game ----- */
    const G = unit / D.U, S = W / 864, T = 1000 / 12 * CM_PACE[move];
    const firstDummy = D.ticks.find(k => k.d).d, spawnX = D.ticks[0].a ? D.ticks[0].a[0] : 0;
    const diff = (eX - home.x) - (firstDummy[1] - spawnX) * G;   // khoảng cách thật dài hơn bản mẫu bao nhiêu
    const lam = CM_CLOSE[move];
    const gx0 = home.x + lam * diff - spawnX * G, gy0 = home.y;
    const mx = X => gx0 + X * G, my = Y => gy0 + Y * G;
    const firstHit = hits.length ? hits[0].t : 6;
    const inEnd = Math.max(2, Math.min(fin ? 10 : 5, firstHit - 1)), outN = fin ? 5 : 4;
    const lastActor = [...D.ticks].reverse().find(k => k.a).a;
    const endOff = home.x - mx(lastActor[0]);
    // độ lệch ngang của Cinder (bước tới rồi về chỗ) và của đối thủ (bị kéo tới), theo nhịp có phần lẻ
    const offC = k => k < inEnd ? -lam * diff * (1 - cmEase(k / inEnd)) : k > N - outN ? endOff * cmEase((k - (N - outN)) / outN) : 0;
    const offE = k => k < inEnd ? (1 - lam) * diff * (1 - cmEase(k / inEnd)) : 0;

    /* ----- Đồng hồ: nhịp + đứng hình ở cú trúng ----- */
    const stops = hits.map(h => ({ at: h.t * T + 1, ms: CM_STOP[move] * (h.sh >= 9 ? 1.5 : 1) }));
    const total = N * T + stops.reduce((s, x) => s + x.ms, 0);
    const scene = real => { let s = real; for (const x of stops) { if (s <= x.at) break; s = Math.max(x.at, s - x.ms); } return s; };
    const realOf = s => s + stops.filter(x => x.at < s).reduce((v, x) => v + x.ms, 0);
    cmPlay.marks = { total, frames: Object.fromEntries(D.ticks.map((k, i) => [k.f, realOf(i * T)]).reverse()), tick: i => realOf(i * T + 1), hits: hits.map(h => realOf(h.t * T + 1)) };

    /* ----- Canvas ----- */
    const dpr = Math.min(2, (window.devicePixelRatio || 1) * 1.15);
    const q = Math.min(dpr, Math.sqrt(3.4e6 / Math.max(1, W * H)));
    const sheet = z => {
      const c = document.createElement('canvas');
      c.width = Math.round(W * q); c.height = Math.round(H * q);
      c.className = 'cm-sheet';
      c.style.cssText = 'position:absolute;left:0;top:0;width:' + W + 'px;height:' + H + 'px;pointer-events:none' + (z ? ';z-index:' + z : '');
      return c;
    };
    back = sheet(0); front = sheet(8);
    const B = back.getContext('2d'), F = front.getContext('2d');
    [B, F].forEach(c => { c.imageSmoothingQuality = 'high'; });

    /* ----- Giải mã ảnh quanh lúc cần (điện thoại không hết bộ nhớ) ----- */
    const use = cmUse(move), AHEAD = 26;
    const want = (from, to) => [...use].filter(([, [s, e]]) => s <= to && e >= from).map(([i]) => i);
    const load = i => {
      if (bitmaps.has(i)) return bitmaps.get(i).p;
      const rec = { im: null, p: null };
      rec.p = cmDecode(cmSrc(i)).then(im => { if (bitmaps.get(i) === rec) rec.im = im; else im.close?.(); }).catch(() => {});
      bitmaps.set(i, rec);
      return rec.p;
    };
    const tend = k => {
      for (const i of want(k, k + AHEAD)) load(i);
      for (const [i, r] of bitmaps) { const u = use.get(i); if (u && u[1] < k - 2) { r.im?.close?.(); bitmaps.delete(i); } }
    };
    await Promise.all(want(0, AHEAD).map(load));
    if (!live() || holder.firstElementChild !== original) return;

    /* ----- Đối thủ theo khung hình nộm ----- */
    const E = { x: eX, y: eY, r: 0, sy: 1, z: 1 };
    const poseBox = (r, sy) => {                     // khung bao của thân đối thủ đã xoay, gốc ở gót: [giữa x, đáy]
      const rad = r * Math.PI / 180, c = Math.cos(rad), s = Math.sin(rad), h = eH * sy;
      const pts = [[-eW / 2, 0], [eW / 2, 0], [-eW / 2, -h], [eW / 2, -h]].map(([x, y]) => [x * c - y * s, x * s + y * c]);
      const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]);
      return [(Math.min(...xs) + Math.max(...xs)) / 2, Math.max(...ys), Math.min(...ys)];
    };
    const dummyAt = k => {                           // khung hình nộm lúc nhịp k (có phần lẻ): nội suy giữa hai nhịp
      const i = Math.min(N - 1, Math.floor(k)), p = k - i;
      let A = null, Bn = null;
      for (let j = i; j >= 0 && !A; j--) A = D.ticks[j].d;
      for (let j = i + 1; j < N && !Bn; j++) { if (D.ticks[j].c) break; Bn = D.ticks[j].d; }
      if (!A) A = firstDummy;
      if (!Bn || p <= 0) return { d: A, p: 0, B: A };
      return { d: A, p, B: Bn };
    };
    let ref = null;                                  // khung hình nộm đang dùng (để đặt lớp ôm người)
    const placeEnemy = (k, zr, ax) => {
      const { d: A, p, B: Bn } = dummyAt(k);
      const pa = CM_POSE[A[0]], pb = CM_POSE[Bn[0]];
      const r = cmLerp(pa.r, pb.r, p), sy = cmLerp(pa.sy, pb.sy, p);
      const cxD = cmLerp((A[3] + A[5]) / 2, (Bn[3] + Bn[5]) / 2, p), bot = cmLerp(A[6], Bn[6], p);
      ref = { cx: (A[3] + A[5]) / 2, bot: A[6] };
      const [bx, by, bt] = poseBox(r, sy);
      // khung hình nộm -> sân game, rồi phần phóng dư của camera quanh tâm ax
      const wx = mx(cxD) + offE(k), wy = my(bot);
      const sxp = ax.x + (wx - ax.x) * zr, syp = ax.y + (wy - ax.y) * zr;
      E.x = sxp - bx * zr; E.y = syp - by * zr; E.r = r; E.sy = sy; E.z = zr;
      // đối thủ to (có cánh) bị quật qua đầu: không cho ra khỏi mép trên của khung hình
      const top = -camNow.ty / camNow.z + H * .03, head = E.y + bt * zr;
      if (head < top) E.y += top - head;
    };
    const paintEnemy = () => {
      enemy.style.transformOrigin = feetEl.x.toFixed(1) + 'px ' + feetEl.y.toFixed(1) + 'px';
      enemy.style.translate = (loc(E.x) - loc(eX)).toFixed(2) + 'px ' + (E.y - eY).toFixed(2) + 'px';
      enemy.style.rotate = (dir * E.r).toFixed(2) + 'deg';
      enemy.style.scale = E.z.toFixed(4) + ' ' + (E.z * E.sy).toFixed(4);
      enemy.classList.toggle('cm-noshade', Math.abs(E.r) > 20 || E.y < eY - 4);
      moved = true;
    };

    /* ----- Vẽ ----- */
    const base = c => { c.setTransform(dir > 0 ? q : -q, 0, 0, q, dir > 0 ? 0 : W * q, 0); };
    const clear = () => [B, F].forEach(c => { c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, back.width, back.height); base(c); });
    let camNow = { tx: 0, ty: 0, z: 1 };
    const grow = CM_GROW[move];
    const draw = (c, e, k, zr, ax, alpha = 1) => {
      const rec = bitmaps.get(e[0]);
      if (!rec || !rec.im) return;
      const [, sx, sy, sw, sh, , , , , flip, cls] = e;
      let [, , , , , X, Y, Wd, Hd] = e;
      if (grow > 1 && cls !== 1 && cls !== 4 && !CM_KEEP.test(CM_DATA.files[e[0]][0])) {   // hiệu ứng to thêm, chân hiệu ứng sát đất thì giữ chân trên đất
        const cx = X + Wd / 2, py = Math.abs(Y + Hd) < D.U * .12 ? Y + Hd : Y + Hd / 2;
        X = cx + (X - cx) * grow; Y = py + (Y - py) * grow; Wd *= grow; Hd *= grow;
      }
      let x, y, w, h;
      if (cls === 4) {                               // dán màn hình: không theo camera
        x = loc((loc(X * S) - camNow.tx) / camNow.z); y = (Y * S - camNow.ty) / camNow.z; w = Wd * S / camNow.z; h = Hd * S / camNow.z;
      } else {
        let gx = mx(X), gy = my(Y), gw = Wd * G, gh = Hd * G;
        if (cls === 1 || cls === 2) gx += offC(k) + rootDx(k) * G, gy += rootDy(k) * G;
        else if (cls === 3 && ref) {                 // ôm đối thủ: co giãn theo chiều cao thật, quanh đáy giữa của hình nộm
          const kT = eH / unit, cxg = mx(ref.cx), byg = my(ref.bot);
          gx = cxg + (gx - cxg) * kT + offE(k); gy = byg + (gy - byg) * kT; gw *= kT; gh *= kT;
        }
        x = ax.x + (gx - ax.x) * zr; y = ax.y + (gy - ax.y) * zr; w = gw * zr; h = gh * zr;
      }
      c.save();
      if (alpha < 1) c.globalAlpha = alpha;
      if (cls === 4 && PHONE && /tro/.test(CM_DATA.files[e[0]][0])) c.globalAlpha *= .55;   // điện thoại: tro nhẹ bớt
      if (flip) { c.translate(0, y + h / 2); c.scale(1, -1); c.translate(0, -(y + h / 2)); }
      const kx = rec.im.width / CM_DATA.files[e[0]][1], ky = rec.im.height / CM_DATA.files[e[0]][2];
      c.drawImage(rec.im, sx * kx, sy * ky, sw * kx, sh * ky, x, y, w, h);
      c.restore();
    };
    // gốc nhân vật mượt giữa hai nhịp: phần lệch so với vị trí đã ghép sẵn ở đầu nhịp
    const rootDx = k => (cmKey(D.root, k, 1) - cmKey(D.root, Math.floor(k), 1)) * D.U;
    const rootDy = k => -(cmKey(D.root, k, 2) - cmKey(D.root, Math.floor(k), 2)) * D.U;

    /* ----- Camera (phóng theo bản mẫu, không bao giờ lộ mép sân) + rung ----- */
    let shakes = [];
    const aim = (k, now) => {
      const endP = k > N - outN - 1 ? cmEase(cmClamp((k - (N - outN - 1)) / (outN + 1))) : 0;   // cuối chiêu: camera về dáng thường
      const z = cmLerp(cmKeyS(D.cam, k, 2), 1, endP), cx = cmKeyS(D.cam, k, 1);
      const zc = cmClamp(z, 1, 1.28), zr = Math.max(CM_ZMIN, z / zc);
      const ax = { x: mx(cx * D.U), y: gy0 };
      let dx = 0, dy = 0;
      for (const [at, amp] of shakes) {
        const d = now - at;
        if (d < 0 || d > 600) continue;
        const f = amp * Math.exp(-d / 150);
        dy += Math.sin(d / 16) * f; dx += Math.sin(d / 13 + 1) * f * .35;
      }
      const zz = Math.max(zc, 1 + Math.min(.05, (Math.abs(dx) + Math.abs(dy)) * 2 / W)), hw = W / zz / 2, hh = H / zz / 2;
      const ccx = cmClamp(loc(ax.x) + dx / zz, hw, W - hw), cy = cmClamp(hh + gy0 * (1 - 1 / zz) + dy / zz, hh, H - hh);
      const tx = -(ccx - hw) * zz, ty = -(cy - hh) * zz;
      cam.style.transformOrigin = '0 0';
      cam.style.transform = `translate(${tx.toFixed(2)}px,${ty.toFixed(2)}px) scale(${zz.toFixed(4)})`;
      camNow = { tx, ty, z: zz };
      return { zr, ax };
    };

    /* ===== DIỄN ===== */
    shout(a, CM_NAMES[move], 1);
    cam.insertBefore(back, cam.firstChild);
    field.append(front);
    let elapsed = 0, last = performance.now(), evNext = 0, lastTick = -1;
    const evs = [...D.ev].sort((x, y) => x.t - y.t);
    const frameOnce = () => {
      const s = scene(elapsed), k = Math.min(N - .001, s / T), i = Math.floor(k);
      const tick = D.ticks[i];
      const { zr, ax } = aim(k, elapsed);
      clear();
      placeEnemy(k, zr, ax);
      const fade = CM_BGFADE[move], isBg = e => /^long_dat_/.test(CM_DATA.files[e[0]][0]);
      let bgA = 1;
      if (fade && k >= fade.inn[0] && k < fade.inn[0] + fade.inn[1]) bgA = cmEase((k - fade.inn[0] + .4) / fade.inn[1]);
      if (fade && k > fade.out[0] && k < fade.out[0] + fade.out[1]) {   // trồi lên: lớp đất cuối cùng mờ dần, lộ sân đấu
        const a0 = 1 - cmEase((k - fade.out[0]) / fade.out[1]);
        for (const e of D.ticks[fade.out[0]].b) if (isBg(e)) draw(B, e, k, zr, ax, a0);
        for (const e of D.ticks[fade.out[0]].F) if (isBg(e)) draw(F, e, k, zr, ax, a0);
      }
      // hiệu ứng thường: dồn ra sau người (vẽ sau cảnh nền và đạo cụ, trước Cinder và đối thủ)
      const plain = e => e[10] !== 1 && e[10] !== 4 && !CM_FRONT.test(CM_DATA.files[e[0]][0]);
      const ai = tick.b.findIndex(e => e[10] === 1), cut = ai < 0 ? tick.b.length : ai;
      const under = [...tick.b.filter(plain), ...tick.F.filter(plain)];
      tick.b.slice(0, cut).filter(e => !plain(e)).forEach(e => draw(B, e, k, zr, ax, isBg(e) ? bgA : 1));
      under.forEach(e => draw(B, e, k, zr, ax));
      tick.b.slice(cut).filter(e => !plain(e)).forEach(e => draw(B, e, k, zr, ax, isBg(e) ? bgA : 1));
      tick.F.filter(e => !plain(e)).forEach(e => draw(F, e, k, zr, ax, isBg(e) ? bgA : 1));
      paintEnemy();
      const head = poseBox(E.r, E.sy);
      pin.x = loc(E.x + head[0] * E.z); pin.y = Math.max(40, E.y - eH * E.sy * E.z * (Math.abs(E.r) > 45 ? .45 : 1) - 14);
      if (i !== lastTick) { lastTick = i; tend(i); }
      while (evNext < evs.length && evs[evNext].t <= i) {
        const ev = evs[evNext++];
        try {
          CM_SOUND.play(ev.s);
          if (ev.k === 'hit') {
            hitNo++;
            shakes.push([elapsed, (ev.sh || 5) * unit / 440 * 1.6]);
            hurt(hitNo === hits.length, hitNo === hits.length ? 46 : 32);
          }
          if (fin && ev.s === 'go_can') { cmSay('fin', 'cinder#' + a); shout(a, '“' + CM_LINES.fin + '”', 1); }
        } catch (_) { /* tiếng lỗi thì bỏ qua */ }
      }
    };
    frameOnce();
    hid(attacker, 1);
    hidden = true;
    await new Promise((resolve, reject) => {
      const loop = now => {
        try {
          if (!live() || !front.isConnected) return resolve();
          let d = Math.min(50, Math.max(0, now - last));
          last = now;
          if (window.cmPauseAt != null && elapsed + d >= window.cmPauseAt) d = Math.max(0, window.cmPauseAt - elapsed);
          elapsed = Math.min(total, elapsed + d);
          cmPlay.tt = elapsed;
          frameOnce();
          if (elapsed >= total) return resolve();
          requestAnimationFrame(loop);
        } catch (e) { reject(e); }
      };
      requestAnimationFrame(loop);
    });
    if (live()) hurt(true, 46);
  } catch (error) {
    if (live()) { console.error('Cinder Magma animation:', error); hurt(true, 46); }
  } finally {
    /* Trả lại cảnh, camera, vị trí, góc xoay, kích thước; xóa sạch ảnh hiệu ứng — kể cả khi thoát giữa chừng. */
    [back, front].forEach(c => { if (c) { c.remove(); c.width = c.height = 0; } });
    bitmaps.forEach(r => r.im && r.im.close?.());
    bitmaps.clear();
    cam.style.transform = camBefore.transform;
    cam.style.transformOrigin = camBefore.origin;
    enemy.classList.remove('cm-noshade');
    if (hidden && live() && holder.firstElementChild === original) hid(attacker, 0);
    holder.style.animationPlayState = bobs[0];
    const now = { translate: enemy.style.translate || '0px 0px', rotate: enemy.style.rotate || '0deg', scale: enemy.style.scale || '1 1' }, origin = enemy.style.transformOrigin;
    if (moved) KEEP.forEach(k => { enemy.style[k] = before[k]; });
    if (moved && live() && fin && result.fatal && damaged) {
      enemy.classList.add('down');
      enemy.animate([{ ...now, transformOrigin: origin, filter: 'brightness(1)' }, { ...now, transformOrigin: origin, filter: 'brightness(.62)' }], { duration: 900, fill: 'forwards' });
    } else {
      enemyIn.style.animationPlayState = bobs[1];
      const deg = ((parseFloat(now.rotate) % 360) + 540) % 360 - 180;
      if (moved && live()) enemy.animate([{ ...now, rotate: deg + 'deg', transformOrigin: origin }, { translate: before.translate || '0px 0px', rotate: before.rotate || '0deg', scale: before.scale || '1 1', transformOrigin: origin }], { duration: 420, easing: 'cubic-bezier(.3,0,.2,1)' });
    }
    if (damaged && result.fatal && live()) showKO();
  }
}
