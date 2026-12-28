/* Xếp lại từ TOEIC theo độ khó: người học cũ không mất từ đã thuộc, không bị kéo về bài cũ. Chạy: node tools/tests/xep-lai-tu-test.cjs */
const assert = require('assert'), fs = require('fs'), path = require('path'), T = require('../../public/tu-hoc');
const cat = (s, c) => (s.match(/.{4}/g) || []).map(x => c + x), CAP = ['en-t1', 'en-t2', 'en-t3', 'en-t4', 'en-t5', 'en-t6'], sau = {}, truoc = {}, dat = (...a) => console.log('đạt', ...a);
for (const k of CAP) { const D = JSON.parse(fs.readFileSync(path.join(__dirname, '../../public/hoc', k + '.json'))); sau[k] = D.gt.flatMap(([, L], c) => L.map(([w, g, s]) => ({ c, w: cat(w, 't'), g: cat(g, 'g'), s: cat(s, 'c') }))).map((b, i) => ({ ...b, i })); }
const DEN = {}, DI = {}; for (const x in T.CHUYEN) { const [a, b] = x.split('>'); for (const m of cat(T.CHUYEN[x], 't')) { (DEN[b] = DEN[b] || new Map()).set(m, a); (DI[a] = DI[a] || []).push(m); } }
// mã đổi cấp phải đúng với kho: có ở cấp mới, hết ở cấp cũ
for (const k of CAP) { const W = new Set(sau[k].flatMap(b => b.w)); for (const m of (DEN[k] || new Map()).keys()) assert(W.has(m), 'thiếu ' + m + ' ở ' + k); for (const m of DI[k] || []) assert(!W.has(m), 'còn sót ' + m + ' ở ' + k); assert.strictEqual((DI[k] || []).length, (DEN[k] || new Map()).size, 'số từ đi và đến ' + k); for (const m of cat(T.DOICHO[k] || '', 't')) assert(W.has(m)); }
dat('702 dòng đổi chỗ: mã khớp kho, mỗi cấp giữ nguyên số từ');
// bản trước khi xếp: thay mỗi từ mới tới bằng một từ đã đi (chỉ cần đúng tập từ, vị trí không quan trọng với phép thử)
for (const k of CAP) { const di = [...(DI[k] || [])]; truoc[k] = sau[k].map(b => ({ ...b, w: b.w.map(m => (DEN[k] && DEN[k].has(m) ? di.pop() : m)) })); assert(!di.length); }
const nay = Math.floor(Date.parse('2026-12-28T03:00:00Z') / 6e4), cu = (k, n) => { const s = T.moi(k); delete s.xl; truoc[k].slice(0, n).forEach((b, i) => { for (const m of [...b.w, ...b.g]) s.m[m] = [4, nay + 5000, nay - 5000, { n: ['111', nay - 9000] }]; s.bt = s.bt || {}; s.bt[i] = 90; s.kt = s.kt || {}; if (i % 3 === 2) s.kt[(i - 2) / 3] = 90; }); return s; };
const sao = x => JSON.parse(JSON.stringify(x));
for (const [a, na, b, nb] of [['en-t1', 96, 'en-t2', 51], ['en-t1', 30, 'en-t2', 0], ['en-t2', 104, 'en-t3', 40]]) {
  const kho = { [a]: cu(a, na), [b]: nb ? cu(b, nb) : null }, tong = new Set([...Object.keys(kho[a].m), ...Object.keys((kho[b] || { m: {} }).m)]).size, lay = q => sao(kho[q] || null), ra = {};
  for (const k of [a, b]) { const s = T.chuyen(lay(k)) || T.moi(k); T.nhanTu(s, lay); ra[k] = s; const r = s.rev; assert.strictEqual(T.nhanTu(s, lay), -1); assert.strictEqual(s.rev, r); kho[k] = sao(s); }
  const het = [...Object.keys(ra[a].m), ...Object.keys(ra[b].m)], ngoai = Object.values(ra).flatMap(s => Object.keys(s.di || {})).filter(m => !het.includes(m)); assert.strictEqual(new Set([...het, ...ngoai]).size, tong, 'mất từ đã thuộc'); assert(ngoai.every(m => !(m in ra[a].m) && ![a, b].some(k => DEN[k] && DEN[k].has(m))), 'từ của 2 cấp này phải sang đủ');
  for (const m of het) if (m[0] === 't') assert.deepStrictEqual((ra[a].m[m] || ra[b].m[m])[0], 4);
  const va = T.viTri(ra[a], sau[a]), vb = T.viTri(ra[b], sau[b]); assert(na === sau[a].length ? va === -1 : va >= na - 1, a + ' bị kéo về bài ' + va); assert(vb >= nb - 1, b + ' bị kéo về bài ' + vb);
  // học tiếp tới hết: từ mới tới phải được học đủ, không kẹt
  for (const k of [a, b]) { const s = ra[k]; let t = nay, d = 0; for (; d < 400; d++) { const n = T.canThi(s, sau[k]); if (n >= 0) { s.kt = s.kt || {}; s.kt[n] = 90; } const e = T.rutBai(s, sau[k], t); if (!e.tu.length && !e.np.length && T.canThi(s, sau[k]) < 0) break; assert(new Set(e.tu).size === e.tu.length, 'trùng từ trong ngày'); assert(e.tu.length <= 80); for (const m of [...e.tu, ...e.np, ...e.cau]) s.m[m] = [1, t, t, {}]; for (const i of e.b) (s.bt = s.bt || {})[i] = 90; t += 1440; } assert(sau[k].every(x => [...x.w, ...x.g].every(m => s.m[m])), k + ' còn từ chưa học'); dat(a, na, b, nb, '->', k, 'học hết sau', d, 'ngày, bắt đầu từ bài', (k === a ? va : vb) + 1); }
}
// người mới: luật cũ, thiếu 1 từ là chưa xong bài
{ const s = T.moi('en-t2'), b = sau['en-t2'].find(x => x.w.some(m => DEN['en-t2'].has(m)) && x.w.some(m => !DEN['en-t2'].has(m))); for (const m of [...b.w, ...b.g]) if (!DEN['en-t2'].has(m)) s.m[m] = [1, 0, 0, {}]; T.chuyen(s); assert(!s.nv && !T.baiXong(s, b)); dat('người mới vẫn phải học đủ từ của bài'); }
// khách nhập vào tài khoản: bản khách lưu từ trước hôm đổi vẫn giữ được từ
{ const g = cu('en-t1', 80), s = T.gop(T.moi('en-t1'), g, nay), t2 = T.moi('en-t2'); T.nhanTu(t2, q => (q === 'en-t1' ? s : null)); assert.strictEqual(Object.keys(s.m).length + Object.keys(s.di).length, Object.keys(g.m).length); assert(Object.keys(t2.m).length === Object.keys(s.di).length && s.nv); dat('nhập tiến độ khách: ' + Object.keys(t2.m).length + ' từ sang TOEIC 2'); }
