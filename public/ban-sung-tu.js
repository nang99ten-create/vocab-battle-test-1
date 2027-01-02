/* CHỌN TỪ CHO ĐÊM SĂN QUỶ VÀ ĐUA PHỐ ĐÊM, sao cho ván sau không gặp lại từ của các ván trước.
 * - kieu 'tat' (săn đêm, đua với bạn): ngẫu nhiên trong cả cấp độ. kieu 'hoc' (đua với máy): chỉ từ đã có trong sổ từ, cứ 4 đến 6 từ xen 1 từ chưa học để đoán nghĩa.
 * - Nhớ các từ đã gặp ở mọi ván (khóa vbbstu, dùng chung cho các game): từ nào gặp rồi thì phải đi hết gần cả kho mới quay lại, từ gặp lâu nhất quay lại trước.
 * - Câu hỏi phụ (nạp đạn, dốc) cũng lấy từ hàng đó. Từ vừa sai trong ván được hỏi lại đúng một lần, cách ít nhất 12 câu. Đáp án sai ưu tiên từ ít hiện nhất. */
window.BSTu = function (K9) {
  'use strict'; const { N, TH, TU, xao, phut } = K9; void phut;
  const KHOA = 'vbbstu', GIU = 2400; let KH = null, SET = '', HANG = [], DA = null, vt = 0, GAN = [], raM = [], NH = new Map(), hen = 0, KIEU = 'tat', dem = 0, hoiLai = new Map(), TRONG = new Set();
  const doi = m => KH.W.get(m), chu = m => (doi(m).w || '').toLowerCase(), trung = (x, y) => TU.dungNghia(x, y) || TU.dungNghia(y, x), cungNghia = (a, b) => trung(doi(a).n, doi(b).n);
  const nho = m => { const i = GAN.indexOf(m); if (i >= 0) GAN.splice(i, 1); GAN.push(m); if (!hen) hen = setTimeout(luu, 1200); };
  function luu() { hen = 0; if (!SET) return; const x = N.doc(KHOA, null) || {}; x[SET] = GAN.slice(-GIU); try { N.ghi(KHOA, x); } catch (e) { } }
  /* từ chưa gặp bao giờ thì xáo ngẫu nhiên lên trước, từ gặp rồi thì lâu nhất đứng trước (xáo nhẹ từng nhóm nhỏ để không ra đúng thứ tự ván cũ) */
  function xep(L) { const cach = new Map(GAN.map((m, i) => [m, i])), moi = [], cu = []; for (const m of xao(L)) (cach.has(m) ? cu : moi).push(m); cu.sort((a, b) => cach.get(a) - cach.get(b)); const o = []; for (let i = 0; i < cu.length; i += 40) o.push(...xao(cu.slice(i, i + 40))); return [...moi, ...o]; }
  function dungHang() {
    const s = TH.lay(SET), tat = KH.w0.slice(); if (KIEU !== 'hoc') return xep(tat);
    const hoc = xep(tat.filter(m => s.m[m])), chua = xep(tat.filter(m => !s.m[m])), o = []; let c = 0, k = 4 + Math.random() * 3 | 0;
    for (const m of hoc) { o.push(m); if (++c >= k && chua.length) { o.push(chua.shift()); c = 0; k = 4 + Math.random() * 3 | 0; } }
    return o.length >= 30 ? o : [...o, ...chua.slice(0, 60 - o.length)];       // sổ từ còn quá ít thì mượn thêm từ chưa học cho đủ một cuộc đua
  }
  function lap(kh, set, kieu = 'tat') {
    KH = kh; if (hen) { clearTimeout(hen); luu(); } SET = set; KIEU = kieu; GAN = ((N.doc(KHOA, null) || {})[SET] || []).filter(m => KH.W.has(m)); const s = TH.lay(SET);
    HANG = dungHang(); TRONG = new Set(HANG); vt = dem = 0; raM = []; hoiLai = new Map(); NH = new Map(); DA = { d: new Map(), s: new Map(), gui: new Set(), n: 0, dung: 0, loi: new Set(Object.keys(s.loi).filter(m => m[0] === 't' && KH.W.has(m))) }; return { HANG, DA };
  }
  /* từ kế tiếp trong hàng. Hết hàng thì dựng hàng mới từ bộ nhớ: từ vừa ra nằm cuối. Bỏ qua từ trùng chữ hoặc trùng nghĩa với các từ đứng cạnh */
  function ke(canh) {
    canh = canh.filter(x => x && KH.W.has(x));
    for (let q = 0; q < 2; q++) { for (let i = vt; i < Math.min(HANG.length, vt + 60); i++) { const m = HANG[i]; if (canh.some(x => (x === m || chu(x) === chu(m) || cungNghia(x, m)))) continue; HANG.splice(i, 1); HANG.splice(vt++, 0, m); return m; } HANG = dungHang(); vt = 0; } return HANG[0];
  }
  function lay(n) { const o = []; for (let i = 0; i < n; i++) { const m = ke([...o, ...raM.slice(-4)]); if (!m) break; o.push(m); raM.push(m); nho(m); dem++; } return o; }
  /* câu hỏi phụ. cam: từ đang hỏi trên cao, lai: các từ vừa sai trong ván */
  function nap(cam, lai = []) {
    for (const m of [...lai, ...DA.s.keys()]) if (KH.W.has(m) && !hoiLai.has(m)) hoiLai.set(m, dem + 12);
    for (const [m, khi] of hoiLai) if (khi > 0 && dem >= khi && m !== cam && !raM.slice(-8).includes(m)) { hoiLai.set(m, -1); raM.push(m); nho(m); dem++; return m; }
    const m = ke([cam, ...raM.slice(-4)]); raM.push(m); nho(m); dem++; return m;
  }
  /* các từ cho một trận trùm: tối đa 2 từ vừa sai trong ván, còn lại là từ mới trong hàng */
  function trum(n, lai = []) { const L = []; for (const m of xao(lai)) if (L.length < 2 && KH.W.has(m) && !L.includes(m) && !raM.slice(-10).includes(m)) L.push(m); for (const m of L) { raM.push(m); nho(m); } return xao([...L, ...lay(n - L.length)]); }
  /* n đáp án sai cho từ m: một nửa là từ dễ nhầm, một nửa lấy rải trong cấp độ, từ nào ít hiện thì ưu tiên */
  function nhieu(m, n, bo = []) {
    const w = doi(m), o = [], cung = [...KH.W.values()].filter(x => x.w === w.w && x !== w), co = new Set([w.w, ...bo.map(x => (doi(x) || {}).w)]), dem = x => NH.get(x.w) || 0, them = x => { if (o.length >= n || !x || co.has(x.w) || x.n === w.n || trung(x.n, w.n) || cung.some(y => trung(y.n, x.n)) || o.some(y => y.n === x.n || trung(y.n, x.n))) return; co.add(x.w); o.push(x); }; let de = []; for (let i = 0; i < 2; i++) try { for (const x of KH.K.saiTu(SET, { w: w.w, m: w.n }, true)) if (!de.some(y => y.w === x.w)) de.push({ w: x.w, r: x.r, n: x.m }); } catch (e) { }
    de = xao(de).sort((a, b) => dem(a) - dem(b)); const nua = Math.ceil(n / 2); for (const x of de) { if (o.length >= nua) break; if (dem(x) < 2) them(x); } const xa = xao([...KH.W.values()]).slice(0, 160); for (const x of xa.sort((a, b) => dem(a) - dem(b))) { if (o.length >= n) break; them(x); } for (const x of de) them(x); for (const x of xao([...KH.W.values()]).slice(0, 200)) { if (o.length >= n) break; them(x); } for (const x of o) NH.set(x.w, dem(x) + 1); return o;
  }
  return { lap, lay, nap, trum, nhieu, luu: () => { if (hen) { clearTimeout(hen); luu(); } }, co: m => TRONG.has(m), get HANG() { return HANG; }, get DA() { return DA; }, get KH() { return KH; }, get SET() { return SET; } };
};
