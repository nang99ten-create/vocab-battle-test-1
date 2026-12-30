/* CHỌN TỪ CHO ĐÊM SĂN QUỶ, sao cho không gặp đi gặp lại vài từ giống nhau.
 * - Trộn bốn nguồn: từ trong sổ lỗi, từ tới hạn ôn, từ đang học, từ mới lấy rải đều cả cấp độ.
 * - Nhớ các từ vừa gặp ở những ván trước (khóa vbbstu): từ mới gặp gần đây bị đẩy xuống cuối hàng.
 * - Câu hỏi lúc nạp đạn lấy từ một túi riêng, không hỏi lại từ vừa hỏi. Đáp án sai cũng thay đổi, ưu tiên từ ít hiện nhất. */
window.BSTu = function (K9) {
  'use strict'; const { N, TH, TU, xao, phut } = K9;
  const KHOA = 'vbbstu', GIU = 420; let KH = null, SET = '', HANG = [], DA = null, vt = 0, vong = 0, GAN = [], NAP = [], vn = 0, dangNap = [], raM = [], NH = new Map(), hen = 0;
  const doi = m => KH.W.get(m), chu = m => (doi(m).w || '').toLowerCase();
  const nho = m => { const i = GAN.indexOf(m); if (i >= 0) GAN.splice(i, 1); GAN.push(m); if (!hen) hen = setTimeout(luu, 1500); };
  function luu() { hen = 0; const x = N.doc(KHOA, null) || {}; x[SET] = GAN.slice(-GIU); N.ghi(KHOA, x); }
  /* từ gặp trong `nghi` lượt gần nhất thì để sau cùng, từ lâu chưa gặp thì lên trước */
  function xep(L, nghi, cach) { const n = GAN.length, moi = [], cu = []; for (const m of xao(L)) { const r = cach.get(m); (r == null || n - r > nghi ? moi : cu).push(m); } return [moi, cu.sort((a, b) => cach.get(a) - cach.get(b))]; }
  function lap(kh, set) {
    KH = kh; if (hen) { clearTimeout(hen); if (SET) luu(); } SET = set; const s = TH.lay(SET), t = phut(), ok = m => m[0] === 't' && KH.W.has(m), loi = Object.keys(s.loi).filter(ok), on = TU.denHan(s, t).filter(ok), hoc = Object.keys(s.m).filter(ok), moi = KH.w0.filter(m => !s.m[m]);
    GAN = ((N.doc(KHOA, null) || {})[SET] || []).filter(m => KH.W.has(m)); const tong = KH.w0.length || 1; GAN = GAN.slice(-Math.min(GIU, Math.floor(tong * .7))); const cach = new Map(GAN.map((m, i) => [m, i]));
    const N9 = [xep(loi, 45, cach), xep(on, 120, cach), xep(hoc, 260, cach), xep(moi, 400, cach)], MAU = [0, 3, 1, 3, 0, 2, 3, 1, 3, 2], ra = [], co = new Set(), dua = m => { const c = chu(m); if (co.has(m) || co.has(c)) return 0; co.add(m); co.add(c); ra.push(m); return 1; };
    for (const v of [0, 1]) { const L = N9.map(x => x[v].slice()); let con = L.reduce((a, x) => a + x.length, 0), i = 0; while (con > 0 && ra.length < 600) { let k = MAU[i++ % MAU.length]; for (let q = 0; q < 4 && !L[k].length; q++) k = (k + 1) % 4; const m = L[k].shift(); con--; dua(m); } }
    HANG = ra; vt = vong = 0; const [a, b] = xep([...new Set([...loi, ...hoc])], 160, cach); NAP = [...a, ...b]; vn = 0; dangNap = []; raM = []; NH = new Map(); DA = { d: new Map(), s: new Map(), gui: new Set(), n: 0, dung: 0, loi: new Set(loi) }; return { HANG, DA };
  }
  /* n từ tiếp theo, không trùng nhau. Hết hàng thì trộn lại, các từ vừa ra nằm cuối */
  function lay(n) { const o = []; let q = 0; while (o.length < n && q++ < HANG.length * 2) { if (vt >= HANG.length) { const g = [...new Set(raM.slice().reverse())].slice(0, Math.min(60, HANG.length >> 1)).filter(m => HANG.includes(m)).reverse(), S = new Set(g); HANG = [...xao(HANG.filter(m => !S.has(m))), ...g]; vt = 0; vong = 1; } const m = HANG[vt++]; if (!m || o.includes(m) || (!vong && raM.includes(m))) continue; o.push(m); raM.push(m); nho(m); } return o; }
  /* câu hỏi lúc nạp đạn. cam: từ đang hỏi trên cao, lai: các từ vừa sai trong ván */
  function nap(cam, lai = []) {
    const vua = new Set([...dangNap.slice(-16), ...raM.slice(-3), cam]), ok = m => m && KH.W.has(m) && !vua.has(m); let m = null; const S = [...new Set([...lai, ...DA.s.keys()])].filter(x => ok(x) && !dangNap.slice(-40).includes(x)); if (S.length && Math.random() < .3) m = S[Math.random() * S.length | 0];
    while (!m && vn < NAP.length) { const x = NAP[vn++]; if (ok(x) && !dangNap.includes(x) && !raM.includes(x)) m = x; }
    if (!m) { const gap = [...new Set([...DA.d.keys(), ...DA.s.keys(), ...raM])].filter(ok); if (gap.length > 8 && Math.random() < .55) { gap.sort((a, b) => dangNap.lastIndexOf(a) - dangNap.lastIndexOf(b)); m = gap[Math.random() * Math.min(6, gap.length) | 0]; } }
    if (!m) m = lay(1).find(x => x !== cam) || HANG.find(x => x !== cam) || HANG[0]; dangNap.push(m); nho(m); return m;
  }
  /* các từ cho một trận trùm: vài từ trong sổ lỗi (mỗi trận một nhóm khác), từ vừa sai, còn lại là từ mới */
  function trum(n, lai = []) { const L = [], them = m => { if (m && KH.W.has(m) && !L.includes(m) && L.length < n) L.push(m); }, loi = [...DA.loi].filter(m => !raM.slice(-40).includes(m) || DA.s.has(m)), g = new Map(GAN.map((m, i) => [m, i])); xao(loi).sort((a, b) => (g.get(a) ?? -1) - (g.get(b) ?? -1)).slice(0, Math.ceil(n * .55)).forEach(them); xao(lai).slice(0, 2).forEach(them); for (const m of lay(n - L.length)) them(m); for (const m of L) { if (!raM.includes(m)) raM.push(m); nho(m); } return xao(L); }
  /* n đáp án sai cho từ m: một nửa là từ dễ nhầm, một nửa lấy rải trong cấp độ, từ nào ít hiện thì ưu tiên */
  function nhieu(m, n, bo = []) {
    const w = doi(m), o = [], co = new Set([w.w, ...bo.map(x => (doi(x) || {}).w)]), dem = x => NH.get(x.w) || 0, them = x => { if (o.length >= n || !x || co.has(x.w) || x.n === w.n || TU.dungNghia(x.n, w.n) || o.some(y => y.n === x.n || TU.dungNghia(y.n, x.n))) return; co.add(x.w); o.push(x); }; let de = []; for (let i = 0; i < 2; i++) try { for (const x of KH.K.saiTu(SET, { w: w.w, m: w.n }, true)) if (!de.some(y => y.w === x.w)) de.push({ w: x.w, r: x.r, n: x.m }); } catch (e) { }
    de = xao(de).sort((a, b) => dem(a) - dem(b)); const nua = Math.ceil(n / 2); for (const x of de) { if (o.length >= nua) break; if (dem(x) < 3) them(x); } const vung = HANG.slice(vt, vt + 90).map(doi), xa = xao([...KH.W.values()]).slice(0, 60); for (const x of xao([...vung, ...xa]).sort((a, b) => dem(a) - dem(b))) { if (o.length >= n) break; them(x); } for (const x of de) them(x); for (const x of xao([...KH.W.values()]).slice(0, 200)) { if (o.length >= n) break; them(x); } for (const x of o) NH.set(x.w, dem(x) + 1); return o;
  }
  return { lap, lay, nap, trum, nhieu, luu: () => { if (hen) { clearTimeout(hen); luu(); } }, get HANG() { return HANG; }, get DA() { return DA; }, get KH() { return KH; }, get SET() { return SET; } };
};
