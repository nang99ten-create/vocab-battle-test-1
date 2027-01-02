/* CHƠI CHUNG NÔNG TRẠI. Nông trại của chủ phòng là thế giới chung: ruộng, đồ đặt, vật nuôi, tiền, túi đồ, cấp trồng trọt dùng chung.
 * Từ đang học, độ thân với dân làng, nhiệm vụ là của riêng từng người (chủ phòng giữ hộ trong S.khach[mã người]). Bản lưu của khách không bị đụng tới.
 * Mỗi 0,3 giây mỗi máy so nông trại với bản nhớ lần trước rồi chỉ gửi chỗ đã đổi: bảng theo ô thì gửi giá trị mới, số đếm thì gửi phần cộng thêm. */
window.NTChung = function (G) {
  'use strict'; const { CH, el, nut, hop, hopNho, ghich, O, kep } = G, M = window.ChungMang, N = G.N, KHOAO = ['dat', 'vat', 'chat', 'co', 'ao'], DEM = ['tui', 'tk', 'kn', 'hatrum'], CO = ['bst', 'tuu', 'vk', 'tp', 'vuan', 'lucd'], LE = ['vung', 'binh', 'riu', 'liem', 'can', 'nha', 'chuong', 'them', 'den', 'mua', 'cot', 'cup', 'thuyen', 'troi', 'troim', 'tang'], RIENG = ['hoc', 'da', 'thuN', 'thuD', 'nguoi', 'vc', 'nv', 'nvt', 'hoi', 'xem', 'xem9', 'an', 'mau', 'vkd', 'mac', 'pet', 'petdi', 'petq', 'con', 'vcv', 'troid', 'ct', 'skd', 'hoin', 'tkc', 'vao9', 'antt', 'cuoi', 'cho9', 'tra9', 'tr9'];
  let B = null, S0 = null, hen = 0, cuV = '', cuR = '', dem = 0, tNgu = 0, toiNgu = 0; const ID = N.doc('vbntid', '') || (() => { const x = Math.random().toString(36).slice(2, 12); N.ghi('vbntid', x); return x; })();
  const J = JSON.stringify, tenMinh = () => (N.hs.ten || N.tk || 'Khô Lâu').slice(0, 14), chu = () => M.P && M.P.me === 0, laSo = x => typeof x === 'number' && isFinite(x), okO = k => /^\d{1,6}$/.test(k), okK = k => typeof k === 'string' && /^[a-z]\w{0,15}$/.test(k), okId = x => /^[a-z0-9]{4,24}$/.test(x);
  /* ---------- so và gửi phần đã đổi ---------- */
  function nho() { const S = G.S; B = { tien: S.tien, xp: S.xp, ngay: S.ngay, le: LE.map(k => J(S[k])), nuoi: S.nuoi.map(v => J(v)), luom: S.luom.x.length, rung: S.rung.x.length }; for (const k of KHOAO) { const m = B[k] = new Map(); for (const i in S[k]) m.set(i, J(S[k][i])); } for (const k of [...DEM, ...CO]) B[k] = { ...S[k] }; }
  function doiGi() {
    const S = G.S, L = []; for (const k of ['tien', 'xp']) if (S[k] !== B[k]) { L.push(['+', k, 0, S[k] - B[k]]); B[k] = S[k]; }
    for (const k of DEM) { const a = S[k], b = B[k]; for (const i in a) if (a[i] !== b[i]) { L.push(['+', k, i, a[i] - (b[i] || 0)]); b[i] = a[i]; } for (const i in b) if (!(i in a)) { L.push(['+', k, i, -b[i]]); delete b[i]; } }
    for (const k of CO) for (const i in S[k]) if (S[k][i] !== B[k][i]) { L.push(['c', k, i, S[k][i]]); B[k][i] = S[k][i]; }
    for (const k of KHOAO) { const a = S[k], b = B[k]; for (const i in a) { const j = J(a[i]); if (b.get(i) !== j) { b.set(i, j); L.push(['o', k, i, a[i]]); } } if (b.size > Object.keys(a).length) for (const i of [...b.keys()]) if (!(i in a)) { b.delete(i); L.push(['o', k, i, null]); } }
    LE.forEach((k, i) => { const j = J(S[k]); if (j !== B.le[i]) { B.le[i] = j; L.push(['l', k, 0, S[k]]); } });
    if (S.nuoi.length !== B.nuoi.length) { B.nuoi = S.nuoi.map(v => J(v)); L.push(['n', 0, 0, S.nuoi]); } else S.nuoi.forEach((v, i) => { const j = J(v); if (j !== B.nuoi[i]) { B.nuoi[i] = j; L.push(['v', 0, i, v]); } });
    for (const k of ['luom', 'rung']) { const x = S[k].x; if (x.length > B[k]) for (const i of x.slice(B[k])) L.push(['x', k, i, S[k].d]); B[k] = x.length; } return L;
  }
  /* nhận phần đã đổi từ máy khác. Bản nhớ cũng đổi theo nên không gửi ngược lại */
  function nhan(L) {
    if (!Array.isArray(L) || !B) return; const S = G.S; let vat = 0, phong = 0, tay = 0; for (const x of L.slice(0, 4000)) {
      if (!Array.isArray(x)) continue; const [l, k, i, v] = x; if (l === '+') { if (!laSo(v) || Math.abs(v) > 1e8) continue; if (k === 'tien' || k === 'xp') { S[k] = Math.max(0, S[k] + v); B[k] = Math.max(0, B[k] + v); tay = 1; } else if (DEM.includes(k) && okK(i)) { const a = (S[k][i] || 0) + v, b = (B[k][i] || 0) + v; if (k === 'tui' && a <= 0) delete S[k][i]; else S[k][i] = a; if (k === 'tui' && b <= 0) delete B[k][i]; else B[k][i] = b; tay = 1; } }
      else if (l === 'c') { if (CO.includes(k) && okK(i)) S[k][i] = B[k][i] = laSo(v) ? v : 1; }
      else if (l === 'o') { if (!KHOAO.includes(k) || !okO(String(i))) continue; if (v == null) { delete S[k][i]; B[k].delete(String(i)); if (k === 'dat') delete G.LUOI[+i]; if (k === 'vat') delete G.OD[+i]; } else { if (typeof v !== (k === 'dat' || k === 'vat' || k === 'ao' ? 'object' : 'number') || J(v).length > 300 || (k === 'ao' && !(Number.isInteger(v.c) && v.c >= -1 && v.c < G.TM.CA.length))) continue; S[k][i] = v; B[k].set(String(i), J(v)); if (k === 'dat') G.LUOI[+i] = v; if (k === 'vat') G.OD[+i] = v; } }
      else if (l === 'l') { const j = LE.indexOf(k); if (j < 0 || J(v).length > 400 || typeof v !== typeof S[k]) continue; S[k] = v; B.le[j] = J(v); if (k === 'nha') phong = 1; if (k === 'chuong' || k === 'them') vat = phong = 1; if (k === 'mua') vat = 1; G.ANH.delete('t' + k); tay = 1; }
      else if (l === 'n') { if (Array.isArray(v) && v.length <= 300) { S.nuoi = v; B.nuoi = v.map(q => J(q)); vat = 1; } } else if (l === 'v') { if (S.nuoi[i] && v && typeof v === 'object') { Object.assign(S.nuoi[i], v); B.nuoi[i] = J(S.nuoi[i]); } }
      else if (l === 'x') { if ((k === 'luom' || k === 'rung') && okO(String(i)) && S[k].d === v && !S[k].x.includes(+i)) { S[k].x.push(+i); B[k] = S[k].x.length; if (k === 'luom') G.LM.delete(+i); } }
    } if (phong) G.dungPhong(); if (vat) G.dungNuoi(); if (tay) G.veHet();
  }
  const chung = () => { const S = G.S, x = {}; for (const k of ['v', 't', 'tien', 'ngay', 'gio', 'xp', 'nuoi', 'luom', 'rung', ...KHOAO, ...DEM, ...CO, ...LE]) x[k] = S[k]; return x; }, rieng = () => { const S = G.S, x = {}; for (const k of RIENG) x[k] = S[k]; return x; };
  /* ---------- nhịp gửi ---------- */
  function nhip() {
    if (!M.P || !G.S || !B || !G.dangMo) return; dem++; const S = G.S;
    if (chu() && S.ngay !== B.ngay) { nho(); toiNgu = 0; for (const q of CH.nguoi) q.ngu = 0; M.gui({ k: 'ngay', s: chung() }); return; } if (!G.dungGio) { const L = doiGi(); if (L.length) M.gui({ k: 'd', L }); } if (chu() && dem % 8 === 0) M.gui({ k: 'g', g: Math.round(S.gio), n: S.ngay });
    if (!chu() && dem % 16 === 0) { const j = J(rieng()); if (j !== cuR) { cuR = j; M.gui({ k: 'r', id: ID, d: rieng() }, 0); } }
  }
  function guiCho() { if (!M.P || !G.S || !G.dangMo) return; const nv = G.nv, x = [Math.round(nv.x), Math.round(nv.y), nv.h, nv.lat ? 1 : 0, nv.di ? 1 : 0, G.trong ? G.trong.ma : '', G.S.cam || '', G.S.mac.m, G.S.mac.l, G.S.mac.a], j = J(x); if (j !== cuV) { cuV = j; M.gui({ k: 'v', x }); } }
  CH.buoc = dt => { for (const q of CH.nguoi) { const a = q.dx - q.x9, b = q.dy - q.x9y, d = Math.hypot(a, b); if (d > 90) { q.x9 = q.dx; q.x9y = q.dy; } else { const k = Math.min(1, dt * 9); q.x9 += a * k; q.x9y += b * k; } q.di = q.d9 || d > 3 ? 1 : 0; q.f = q.di ? q.f + dt * 8 : 0; if (q.tn > 0 && (q.tn -= dt) <= 0) q.noi = ''; } if (CH.khach) { const S = G.S, g = S.gio; S.gio = Math.min(1439, S.gio + dt * G.GIAY); if ((g / 10 | 0) !== (S.gio / 10 | 0)) G.veHud(); } };
  /* ngủ: đủ mọi người bấm ngủ thì mới sang ngày, nửa đêm thì tự sang */
  CH.ngu = tu => { if (tu && chu()) return false; toiNgu = 1; G.dongHop(); M.gui({ k: 'ngu', v: 1 }); if (chu() && duNgu()) return false; const n = 1 + CH.nguoi.filter(q => q.ngu).length; ghich('Đang đợi các bạn đi ngủ (' + n + '/' + (CH.nguoi.length + 1) + ')', 1); return true; };
  const duNgu = () => toiNgu && CH.nguoi.every(q => q.ngu);
  const taoN = p => ({ so: p.so, ten: p.ten, x9: -99, x9y: -99, dx: -99, dy: -99, h: 0, lat: 0, d9: 0, di: 0, f: 0, t: '?', noi: '', tn: 0, ngu: 0 });
  function dsNguoi(P) { const cu = CH.nguoi; CH.nguoi = P.p.filter(p => p.so !== P.me && p.on).map(p => cu.find(q => q.so === p.so) || taoN(p)); cuV = ''; veThanh(); }
  const noi9 = (q, x) => { q.noi = String(x).slice(0, 80); q.tn = 4.5; }, noi = x => { x = String(x).trim().slice(0, 80); if (!x) return; M.gui({ k: 'noi', x }); ghich('Bạn: ' + x); };
  function tin(tu, d) {
    if (!d || typeof d !== 'object') return; const q = CH.nguoi.find(p => p.so === tu); if (d.k === 'v' && q && Array.isArray(d.x)) { const [x, y, h, lat, di, t, cam, m, l, a] = d.x; if (!laSo(x) || !laSo(y)) return; if (q.t !== t) { q.x9 = x; q.x9y = y; } q.dx = x; q.dy = y; q.h = h | 0; q.lat = lat; q.d9 = di; q.t = String(t || ''); q.mac = [so9(m, G.CT.MU.length, -1), so9(l, G.CT.LUNG.length, -1), so9(a, G.CT.AO.length, 0)]; if (q.cam9 !== cam) { q.cam9 = cam; q.cam = camDung(cam) ? cam : ''; } return; }
    if (d.k === 'noi' && q) { noi9(q, d.x); ghich(q.ten + ': ' + q.noi); return; }
    if (chu()) {
      if (d.k === 'chao') { const id = String(d.id || '').slice(0, 24); if (!okId(id)) return; if (q) q.id = id; M.gui({ k: 'het', s: chung(), r: G.S.khach[id] || null }, tu); cuV = ''; tieng('cap'); }
      else if (d.k === 'd') { nhan(d.L); for (const o of CH.nguoi) if (o.so !== tu) M.gui({ k: 'd', L: d.L }, o.so); G.luu(); }
      else if (d.k === 'r') { const id = String(d.id || ''); if (okId(id) && d.d && J(d.d).length < 120000) { G.S.khach[id] = d.d; const K = Object.keys(G.S.khach); if (K.length > 6) delete G.S.khach[K.find(k => k !== id && !CH.nguoi.some(o => o.id === k)) || K[0]]; G.luu(); } }
      else if (d.k === 'ngu' && q) { q.ngu = d.v ? 1 : 0; ghich(q.ten + ' muốn đi ngủ. Ra giường ngủ cùng là sang ngày mới', 1); if (duNgu()) { const f = CH.ngu; CH.ngu = () => false; G.ngu(); CH.ngu = f; } }
    } else if (tu === 0) {
      if (d.k === 'het') { vaoNha(d); } else if (d.k === 'd') nhan(d.L); else if (d.k === 'g' && laSo(d.g)) { if (Math.abs(G.S.gio - d.g) > 4) { G.S.gio = d.g; G.veHud(); } } else if (d.k === 'ngay') ngayMoi(d.s); else if (d.k === 'ngu' && q) { q.ngu = 1; ghich(q.ten + ' muốn đi ngủ. Ra giường ngủ cùng là sang ngày mới', 1); }
    } else if (d.k === 'ngu' && q) q.ngu = 1;
  }
  const tieng = k => G.tieng(k), so9 = (x, n, mac) => (Number.isInteger(x) && x >= 0 && x < n ? x : mac), camDung = k => { if (typeof k !== 'string' || !/^[a-z]{1,5}\d{0,4}(_[a-z]{1,4})?$/.test(k)) return false; try { return !!(G.tenMon(k) && G.hTui(k).a); } catch (e) { return false; } };
  /* khách bước vào nông trại của chủ phòng */
  function vaoNha(d) { const r = d.r || { hoc: {}, da: [], nguoi: {}, vc: -1, nv: null, nvt: null, hoi: {}, xem: 1, xem9: 3 }; if (!CH.khach) S0 = G.S; CH.khach = 1; /* thú cưng và quần áo mang theo từ nông trại của mình */ for (const k of ['pet', 'petdi', 'mac']) r[k] = JSON.parse(J(S0[k])); const lanDau = !B; G.napLai({ ...G.moiS(), ...d.s, ...r, khach: {}, x: 22 * O + 20 * (M.P.me - 1), y: 20 * O }); nho(); cuV = cuR = ''; if (lanDau) ghich('Đang ở nông trại của ' + ((M.P.p[0] || {}).ten || 'bạn'), 1); veThanh(); }
  function ngayMoi(s) { if (!CH.khach || !G.S) return; const S = G.S; toiNgu = 0; for (const q of CH.nguoi) q.ngu = 0; G.dongHop(); const U = G.U; U.toi.textContent = 'Hết ngày ' + S.ngay; U.toi.classList.add('hien'); setTimeout(() => { if (!CH.khach || !G.S) return; const r = {}; for (const k of RIENG) r[k] = G.S[k]; G.napLai({ ...G.moiS(), ...s, ...r, khach: {} }); G.sangNgay(); nho(); U.toi.textContent = 'Ngày ' + G.ngayMua() + ', mùa ' + G.MUA[G.muaNay()].toLowerCase(); setTimeout(() => { U.toi.classList.remove('hien'); G.veHet(); if (G.canHoi().length) G.moThu(); }, 800); }, 600); }
  /* ---------- vào, ra phòng ---------- */
  function batDau(P) { CH.bat = 1; CH.ten = P.p.find(p => p.so === P.me).ten; dsNguoi(P); clearInterval(hen); clearInterval(tNgu); hen = setInterval(nhip, 300); tNgu = setInterval(guiCho, 110); }
  function nghe9() { M.nghe({ tin, phong: (P, cu) => { for (const p of P.p) { const c = cu.find(q => q.so === p.so); if (p.so !== P.me && p.on && (!c || !c.on)) ghich(p.ten + ' đã vào chơi cùng', 1); } for (const c of cu) if (c.so !== P.me && c.on && !P.p.some(q => q.so === c.so && q.on)) ghich(c.ten + ' đã rời đi'); dsNguoi(P); if (chu() && toiNgu && duNgu()) { const f = CH.ngu; CH.ngu = () => false; G.ngu(); CH.ngu = f; } }, lai: P => { dsNguoi(P); if (P.me) M.gui({ k: 'chao', id: ID }, 0); }, het: x => { ra(); hopNho('Hết giờ chơi chung', (x || 'Mất kết nối với phòng.') + (S0 === null ? '' : '')); } }); }
  /* thôi chơi chung: khách về lại nông trại của mình */
  function ra(dong) { clearInterval(hen); clearInterval(tNgu); const khach = CH.khach; if (khach && M.P) M.gui({ k: 'r', id: ID, d: rieng() }, 0); M.roi(); CH.bat = CH.khach = 0; CH.nguoi = []; B = null; toiNgu = 0; if (khach && S0) { const s = S0; if (dong) { G.S = s; G.nv.x = s.x; G.nv.y = s.y; } else G.napLai(s); } S0 = null; veThanh(); }
  async function vaoPhong(ma) { nghe9(); if (CH.bat) ra(); G.luuNgay(); const P = await M.vao(ma, 'nt', tenMinh()); batDau(P); M.gui({ k: 'chao', id: ID }, 0); G.dongHop(); }
  async function moPhong() { nghe9(); const P = await M.tao('nt', tenMinh()); nho(); batDau(P); }
  /* ---------- bảng chơi chung ---------- */
  let thanh = null; function veThanh() { if (!G.O9) return; if (!thanh || !thanh.isConnected) { thanh = el('div', 'ntban'); G.O9.append(thanh); } thanh.textContent = ''; thanh.classList.toggle('an', !CH.bat); if (!CH.bat) return; thanh.append(el('b', '', 'Phòng ' + M.P.ma.toUpperCase())); for (const q of CH.nguoi) thanh.append(el('span', '', q.ten)); }
  function mo() {
    const [, th] = hop('Chơi chung', 'ntnho'), loi = el('p', 'ntloi'), lam9 = async (f, b, x) => { loi.textContent = ''; b.disabled = true; const cu = b.textContent; b.textContent = x; try { await f(); } catch (e) { loi.textContent = e.message || String(e); } b.disabled = false; b.textContent = cu; };
    if (!CH.bat) {
      th.append(el('p', '', 'Mời tối đa 3 bạn vào nông trại của bạn. Ruộng, vật nuôi, tiền và túi đồ dùng chung. Từ đang học và độ thân với dân làng thì của ai người nấy.')); const a = nut('Mở phòng ở nông trại này', () => lam9(async () => { await moPhong(); mo(); }, a, 'Đang mở…'), 'ntnut ntxanh'), i = el('input', 'ntma'), b = nut('Vào', () => lam9(() => vaoPhong(i.value), b, 'Đang vào…'), 'ntnut'), d = el('div', 'nthang'); i.placeholder = 'Mã phòng của bạn'; i.maxLength = 8; i.autocomplete = 'off'; i.setAttribute('aria-label', 'Mã phòng'); i.onkeydown = e => { e.stopPropagation(); if (e.key === 'Enter') b.click(); }; d.append(i, b); th.append(a, d, loi); return;
    }
    const P = M.P; th.append(el('p', 'ntmato', P.ma.toUpperCase()), el('p', '', CH.khach ? 'Bạn đang ở nông trại của ' + P.p[0].ten + '. Nông trại của bạn vẫn nguyên, rời phòng là về.' : 'Gửi mã này cho bạn bè, hoặc bấm nút dưới để chép lời mời.')); const c = nut('Gửi lời mời', async () => { const x = await M.moi(P, 'Nông trại Khô Lâu'); if (x) loi.textContent = x; }, 'ntnut ntxanh'); th.append(c);
    for (const p of P.p) { const d = el('div', 'nthang'); d.append(el('b', '', p.ten + (p.so === 0 ? ' (chủ phòng)' : '') + (p.on ? '' : ', đang mất mạng'))); if (chu() && p.so) d.append(nut('Mời ra', () => { M.duoi(p.so); setTimeout(() => { if (CH.bat) mo(); }, 400); }, 'ntnut')); th.append(d); }
    const g = el('div', 'nthang ntnhanh'); for (const x of ['Lại đây nào', 'Cảm ơn nhé', 'Đi ngủ thôi', 'Tưới giúp mình với']) g.append(nut(x, () => { noi(x); G.dongHop(); }, 'ntnut')); const i = el('input', 'ntma'), s = nut('Gửi', () => { noi(i.value); G.dongHop(); }, 'ntnut'), d = el('div', 'nthang'); i.placeholder = 'Nhắn cho cả phòng'; i.maxLength = 80; i.setAttribute('aria-label', 'Tin nhắn'); i.onkeydown = e => { e.stopPropagation(); if (e.key === 'Enter') s.click(); }; d.append(i, s); th.append(g, d, nut(CH.khach ? 'Rời phòng, về nông trại của mình' : 'Đóng phòng', () => { G.dongHop(); ra(); ghich('Đã thôi chơi chung'); }, 'ntnut'), loi);
  }
  return { mo, roi: dong => { if (CH.bat) ra(dong); }, async vao() { const w = window.__choi; if (!w || w.g !== 'nt') return; window.__choi = null; try { await vaoPhong(w.ma); } catch (e) { hopNho('Chơi chung', e.message || String(e)); } }, get B() { return B; }, _t: { nhip, doiGi, moPhong, vaoPhong } };
};
