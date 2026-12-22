/* Volhaad — phản diện mạnh nhất: rút linh hồn ra rồi đánh vào linh hồn (gói volhaad.zip, dựng bằng
 * tools/build_pack.py volhaad, chạy bằng public/pack-player.js).
 *
 * Linh hồn đối thủ = ảnh đứng của chính đối thủ, nhuộm màu ma trơi (bộ lọc màu), bán trong suốt, đặt đúng khung "hon"
 * của gói; viền lửa ma, sợi hồn, vết chém neo vào hồn. Hồn rời thân thì thân tối đi, gục đầu nhẹ.
 * Đánh vào hồn: hồn giật trước, 40 ms sau thân giật theo cùng hướng, nhỏ hơn một nửa.
 * Kết liễu: 4–6 nhân vật khác (3 trên điện thoại) hiện thành hồn ma bị xích vào ngực Volhaad.
 * Tiếng riêng: sprites/audio/volhaad/volhaad-<tên>.mp3, thêm tên vào VH_FILES. Chưa có file thì cú trúng vẫn dùng tiếng chung.
 */
const VH_FILES = { bo_doc: '915bf531', buoc_toi: 'b1f8a598', cham_nguc: '9082b3c3', chem_1: '4b006027', chem_hon: 'd6e75261', chim: '0980cd04', dap_hon: 'f9ce4846', den_sang: 'd1121064', giat_hon: 'c3f06051', hat_len: '1b4ee2d5', hoi_tho: '2f0a9757', hon_ap: '056388cf', hon_boc: 'c555a4aa', hon_gao: '6752b996', hon_ve: '4cbe104b', hut_hon: '4d218d26', im_lang: '95093616', keo_le: '7411de4c', lay_da_1: '0ee872d2', lay_da_2: 'f92252d8', mo_mat: 'bfad2a98', moc_dinh: '1fe87150', nem_moc: 'c56cb8a9', nguc_sang: '239b6afa', nhac_hon: '7e9c0bf4', nhac_xich: 'd7858c80', nhap_xac: 'ecce375f', nuoc_khep: 'af811d2e', phong_xich: 'ef63ce36', rut_hon: '460fccbd', san_hoa: '0770041d', song_am: '575b641f', song_can: 'bf440d64', suon_khep: 'b4d0c537', suon_khoa: '8faaf259', suon_mo: '2c7dd94a', tat_den: '80cda9e9', tay_ghi: 'bc915b38', tay_ma: '070a1800', tay_troi: 'efa25c3b', thu_xich: '750853df', van_hon: 'c4834de4', vo_xich: '4dc7ed2e', vung_xich: '7ca229f6', xoay_chem: '3606b0dc' };
const VH_GAIN = { bo_doc: 0.83, buoc_toi: 1.46, cham_nguc: 0.76, chem_1: 2.11, chem_hon: 0.6, chim: 0.4, dap_hon: 1.17, den_sang: 2.28, giat_hon: 1.01, hat_len: 1.02, hoi_tho: 0.61, hon_ap: 1.79, hon_boc: 0.55, hon_gao: 1.65, hon_ve: 1.35, hut_hon: 1.13, im_lang: 0.72, keo_le: 0.55, lay_da_1: 0.39, lay_da_2: 0.45, mo_mat: 0.72, moc_dinh: 2.12, nem_moc: 1.24, nguc_sang: 2.42, nhac_hon: 1.17, nhac_xich: 4.5, nhap_xac: 0.35, nuoc_khep: 1.15, phong_xich: 1.43, rut_hon: 8, san_hoa: 1.62, song_am: 2.3, song_can: 1.73, suon_khep: 4.79, suon_khoa: 0.72, suon_mo: 1.5, tat_den: 4.54, tay_ghi: 6.24, tay_ma: 3.86, tay_troi: 1.31, thu_xich: 1.16, van_hon: 8, vo_xich: 1.42, vung_xich: 0.41, xoay_chem: 1.46 }; // nâng file thu nhỏ (đo độ to lúc gắn), không sửa file mp3
const VH_TIENG = taoTieng('volhaad', 'volhaad', VH_FILES, VH_GAIN);
const vhSay = taoGiong('volhaad', 'Volhaad', { pick: 'Hồn ngươi, ta giữ.', fin: 'Thêm một linh hồn.' }, .72, .5);
/* khung kịch bản (1/12 giây một khung) -> tên tiếng */
const VH_CUE = {
  dt1: { 3: 'nem_moc', 6: 'moc_dinh', 8: 'giat_hon', 10: 'vo_xich', 11: 'thu_xich' },
  dt2: { 3: 'tay_ma', 5: 'nhac_hon', 7: 'vung_xich', 9: 'chem_hon', 11: 'hon_ve' },
  lk: { 2: 'keo_le', 7: 'buoc_toi', 11: 'cham_nguc', 13: 'rut_hon', 16: 'hon_boc', 20: 'lay_da_1', 22: 'chem_1', 28: 'hat_len', 32: 'lay_da_2', 34: 'xoay_chem', 38: 'nhac_xich', 40: 'bo_doc', 46: 'nguc_sang', 51: 'dap_hon', 53: 'nhap_xac' },
  kl: { 2: 'im_lang', 7: 'tat_den', 8: 'mo_mat', 13: 'san_hoa', 19: 'song_am', 29: 'phong_xich', 31: 'van_hon', 38: 'tay_troi', 41: 'tay_ghi', 44: 'nuoc_khep', 46: 'chim', 52: 'hon_ap', 55: 'suon_mo', 57: 'hon_gao', 61: 'suon_khoa', 64: 'hut_hon', 67: 'suon_khep', 70: 'hoi_tho', 75: 'den_sang', 82: 'song_can' }
};
const VH_PACK = pkRegister({
  sound: (move, f, a) => { if (move === 'kl' && f === 76) vhSay('fin', 'volhaad#' + a); const n = (VH_CUE[move] || {})[f]; if (n) VH_TIENG.play(n); }, warmSound: () => VH_TIENG.warm(),
  key: 'volhaad', flag: 'vh', name: 'Volhaad', data: VH_DATA, root: '/sprites/volhaad/',
  tall: 430, c1: '#c8fff0', c2: '#1f6b57', color: '#7dffd8',
  names: { dt1: 'Móc Hồn!', dt2: 'Lìa Xác!', lk: 'GẶT HỒN!', kl: 'NGỤC VẠN HỒN' },
  // chậm rãi: mỗi khung giữ lâu hơn 1/12 giây một chút
  pace: { dt1: 1.25, dt2: 1.25, lk: 1.2, kl: 1.15 },
  // đứng hình (ms thật) theo khung kịch bản
  holds: {
    dt1: { 7: 90, 9: 150 },
    dt2: { 5: 300, 9: 110 },
    lk: { 12: 120, 16: 220, 22: 80, 28: 80, 34: 80, 40: 150, 47: 400, 51: 120 },
    kl: { 41: 110, 46: 130, 63: 110, 67: 200 }
  },
  // dáng hình nộm: 1 đứng, 2 nghiêng về phía Volhaad, 3 sấp, 4 treo, 5 ngửa, 6 chìm nửa người
  pose: { 1: { r: 0 }, 2: { r: -12 }, 3: { r: -90 }, 4: { r: 0 }, 5: { r: 90 }, 6: { r: 0, sink: 1 } },
  soul: true, soulScale: 1.45, actorFront: true, phoneSkip: /tan_lua/,   // linh hồn bị kéo ra to gấp 1,45 lần thân xác
  // hiệu ứng to hơn gói gốc 1,5–2,6 lần (xem cách phóng trong pack-player.js); xích, sợi hồn chỉ dày thêm để hai đầu vẫn nối liền
  growOf: (n, cls) => VH_GROW.find(([re]) => re.test(n))?.slice(1) || (cls === 3 || cls === 5 ? [1.6, 'b'] : [2, 'c']),
  rumble: { kl: [[49, 1500, 4.5]] },
  // cuối kết liễu: sông âm phủ của khung 81 mờ dần từ khung 82 tới 89 rồi lộ sàn đấu (bỏ các ảnh rút nước gây nhấp nháy)
  outro: { kl: [82, 89, 81, /song_rut/] },
  lines: { kl: [[76, '“Thêm một linh hồn.”']] },
  start: vhStart, frame: vhFrame, cleanup: () => {}
});

const VH_GROW = [
  [/hieu_ung_xich_|phong_xich|soi_hon|hut_hon/, 1.8, 'y'],
  [/xich_rung|thu_xich|moc_bay|vet_keo/, 1.8, 'a'],
  [/lua_keo_hon|lua_dung|lua_hon|suon_moc/, 1.5, 'b'],
  [/tay_tum_chan|tay_ghi|nuoc_khep/, 1.5, 'f'],
  [/suon_vuon|suon_khep/, 1.35, 'a'],
  [/sang_long_nguc|hon_ap_song|hon_gao|den_sang_lai|hoi_tho|tan_lua/, 2.2, 'a'],
  [/chem_ngang|hat_len|xoay_tron|bo_doc/, 2, 'b'],
  [/bat_ve|vun_xich|loe_xich|dau_lau_cuoi|moc_can|cham_nguc|tach_khoi|hop_nhat|dap_|doi_ve/, 2.6, 'b'],
  [/bui_lua|vo_tinh_the|gon_song|giot_nuoc/, 2.6, 'c']
];

async function vhPlay(a, t, result, kind) { return pkPlay(VH_PACK, a, t, result, kind); }

/* ---- Kết liễu: hồn ma các nhân vật khác bị xích vào ngực Volhaad ---- */
const VH_SLOTS = [[118, 392], [372, 372], [560, 380], [850, 396], [655, 352], [262, 356]];   // chân hồn trên khung mẫu 960 x 540
function vhStart(c) {
  c.ghosts = [];
  if (c.move !== 'kl') return;
  const busy = new Set([chs[0], chs[1]]);
  const pool = CHS.map((x, i) => i).filter(i => !busy.has(i) && CHS[i] && CHS[i].F && SPR[CHS[i].F[0].img]);
  for (let i = pool.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [pool[i], pool[j]] = [pool[j], pool[i]]; }
  const n = c.PHONE ? 3 : 4 + Math.floor(Math.random() * 3);
  const chainIdx = VH_DATA.files.findIndex(f => /^danh_thuong_1_hieu_ung_xich_00[45]/.test(f[0]));
  const cam = $('#cam'), back = cam.querySelector('.pk-sheet');
  pool.slice(0, n).forEach((ci, k) => {
    const img = new Image();
    img.alt = ''; img.draggable = false;
    img.src = SPR[CHS[ci].F[0].img];
    img.style.cssText = `position:absolute;left:0;top:0;pointer-events:none;max-width:none;opacity:0;filter:${PK_SOUL_FILTER};transform-origin:50% 100%`;
    img.onerror = () => { img.remove(); g.dead = true; };   // ảnh không tải được thì bỏ qua, không để chỗ trống
    const chain = chainIdx >= 0 ? new Image() : null;
    if (chain) {
      chain.alt = ''; chain.draggable = false; chain.src = VH_PACK.src(chainIdx);
      chain.style.cssText = 'position:absolute;left:0;top:0;pointer-events:none;max-width:none;opacity:0;transform-origin:0 50%;filter:drop-shadow(0 0 4px rgba(125,255,216,.7))';
    }
    const g = { img, chain, slot: VH_SLOTS[k % VH_SLOTS.length], phase: Math.random() * 6, dead: false };
    [chain, img].forEach(el => { if (el) { back.after(el); c.nodes.push(el); } });
    c.ghosts.push(g);
  });
}
function vhFrame(c) {
  if (!c.ghosts || !c.ghosts.length) return;
  const f = c.k + 1;                                          // khung kịch bản (có phần lẻ)
  const rise = pkEase(pkClamp((f - 31) / 6)), sink = pkEase(pkClamp((f - 70) / 5));
  const vis = rise * (1 - sink);
  const tick = VH_DATA.moves.kl.ticks[c.i];
  const chestX = c.home.x + (tick.a ? tick.a[0] : 0) * c.G + c.off[0], chestY = c.my(tick.a ? tick.a[1] : 0) - c.unit * .6 + c.off[1];
  const h = c.eH * .82;
  for (const g of c.ghosts) {
    if (g.dead || !g.img.naturalWidth) { g.img.style.opacity = 0; if (g.chain) g.chain.style.opacity = 0; continue; }
    const w = h * g.img.naturalWidth / g.img.naturalHeight;
    const sway = Math.sin(c.now / 900 + g.phase) * h * .025;
    const fx = c.sox + g.slot[0] * c.SS + sway, fy = c.soy + g.slot[1] * c.SS + (1 - rise) * h * .55 + sink * h * .7;
    const sx = c.loc(fx);
    g.img.style.width = w + 'px'; g.img.style.height = h + 'px';
    g.img.style.transform = `translate(${(sx - w / 2).toFixed(1)}px,${(fy - h).toFixed(1)}px) rotate(${(Math.sin(c.now / 1100 + g.phase) * 3 + 6 * c.dir).toFixed(1)}deg)`;
    g.img.style.opacity = (vis * .62).toFixed(3);
    // phần dưới mặt nước bị che: hồn trồi lên dần khỏi mặt sông
    const water = c.soy + 458 * c.SS;
    const under = Math.max(0, fy - water);
    g.img.style.clipPath = `inset(0 0 ${Math.min(h, under).toFixed(1)}px 0)`;
    if (g.chain) {
      const tx = fx, ty = fy - h * .62;
      const dx = tx - chestX, dy = ty - chestY, len = Math.hypot(dx, dy);
      const ch = Math.max(6, c.unit * .07), cw = len;
      const ang = Math.atan2(dy, dx) * 180 / Math.PI;
      const left = c.loc(chestX), a2 = c.dir > 0 ? ang : 180 - ang;
      g.chain.style.width = cw + 'px'; g.chain.style.height = ch + 'px';
      g.chain.style.transform = `translate(${left.toFixed(1)}px,${(chestY - ch / 2).toFixed(1)}px) rotate(${a2.toFixed(1)}deg)`;
      g.chain.style.opacity = (vis * pkClamp((f - 33) / 3) * .9).toFixed(3);
    }
  }
}
