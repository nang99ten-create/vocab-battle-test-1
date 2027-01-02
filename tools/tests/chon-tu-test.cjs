/* Chọn từ cho săn đêm và đua xe: các ván liền nhau không gặp lại từ cũ.  node tools/tests/chon-tu-test.cjs */
const fs = require('fs'), path = require('path'), assert = require('assert'), R = path.join(__dirname, '../../'), V = require(R + 'tu-vung.js'), TU = require(R + 'public/tu-hoc.js');
global.window = {}; eval(fs.readFileSync(R + 'public/ban-sung-tu.js', 'utf8')); const xao = a => { a = a.slice(); for (let i = a.length; i > 1;) { const j = Math.random() * i-- | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
const KE = {}, N = { doc: (k, m) => (k in KE ? JSON.parse(KE[k]) : m), ghi: (k, x) => { KE[k] = JSON.stringify(x); } }, S = { m: {}, loi: {} }, TH = { lay: () => S }, set = 'en-t2', f = { [set + '.txt']: fs.readFileSync(R + 'data/hoc/' + set + '.txt', 'utf8') }, K = V.kho(f), W = new Map(K.lay(set).flatMap(b => b.w).map(w => ['t' + V.ma(w[0], w[2]), { w: w[0], r: w[1], n: w[2] }])), KH = { K, W, w0: [...W.keys()] };
const B = window.BSTu({ N, TH, TU, xao, phut: () => 0 });
/* săn đêm: 8 ván liền, mỗi ván chừng 90 từ, có 30 từ trong sổ lỗi */
for (const m of KH.w0.slice(0, 30)) S.loi[m] = [1]; const gap = []; for (let v = 0; v < 8; v++) { B.lap(KH, set); const L = []; for (let i = 0; i < 9; i++) { const q = B.lay(6); assert.equal(new Set(q.map(m => W.get(m).w)).size, 6); L.push(...q); for (let j = 0; j < 4; j++) L.push(B.nap(q[0])); } L.push(...B.trum(6)); B.luu(); assert.equal(new Set(L).size, L.length, 'trong một ván không hỏi lại'); gap.push(L); }
const tat = gap.flat(); assert.equal(new Set(tat).size, tat.length, 'tám ván liền không gặp lại từ nào'); console.log('đạt săn đêm: 8 ván', tat.length, 'từ, không từ nào lặp lại');
{ const a = gap[0].filter(m => S.loi[m]).length; assert(a < 20, 'không ưu tiên sổ lỗi'); }
/* từ sai trong ván được hỏi lại đúng một lần, không hỏi dồn */
{ B.lap(KH, set); const q = B.lay(5); const L = []; for (let i = 0; i < 40; i++) L.push(B.nap('x', [q[0]])); assert.equal(L.filter(m => m === q[0]).length, 1); assert(L.indexOf(q[0]) >= 10); console.log('đạt từ vừa sai: hỏi lại một lần sau', L.indexOf(q[0]), 'câu'); }
/* đua với máy: chỉ từ trong sổ từ, xen ít từ chưa học */
const hoc = xao(KH.w0).slice(0, 200); for (const m of hoc) S.m[m] = [1, 0, 0]; const D = []; for (let v = 0; v < 12; v++) { B.lap(KH, set, 'hoc'); const L = B.lay(12); B.luu(); D.push(L); const la = L.filter(m => !S.m[m]).length; assert(la >= 1 && la <= 3, 'từ chưa học mỗi cuộc ' + la); }
assert.equal(new Set(D.flat()).size, D.flat().length, 'mười hai cuộc đua không lặp'); console.log('đạt đua với máy: 12 cuộc,', D.flat().filter(m => S.m[m]).length, 'từ đã học,', D.flat().filter(m => !S.m[m]).length, 'từ lạ, không lặp');
for (const m of hoc.slice(8)) delete S.m[m]; B.lap(KH, set, 'hoc'); assert(B.lay(14).length === 14); { const L = B.HANG.slice(0, 14); assert(L.filter(m => S.m[m]).length >= 6); } console.log('đạt sổ từ mới có 8 từ vẫn đủ một cuộc đua');
/* đáp án sai không trùng nghĩa, không phải nghĩa khác của chính từ đó */
for (const m of xao(KH.w0).slice(0, 150)) { const o = B.nhieu(m, 3), w = W.get(m); assert.equal(o.length, 3, w.w); for (const x of o) { assert(x.w !== w.w && !TU.dungNghia(x.n, w.n)); for (const y of W.values()) if (y.w === w.w) assert(!TU.dungNghia(y.n, x.n), w.w + ' ' + x.n); } } console.log('đạt đáp án sai');
