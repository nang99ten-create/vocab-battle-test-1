/* Chuyển từ giữa các cấp tiếng Anh mà không đổi số từ, số bài: mỗi từ chuyển tới đứng đúng vào chỗ một từ chuyển đi.
 * data/bai-moi/doi-cap.txt: <cấp>|<từ đang đứng ở chỗ đó>|<từ đứng thay>. Từ đứng thay có thể ở cấp khác, hoặc ở chương khác của cùng cấp.
 * node tools/xay-hoc/doi-cap.cjs, rồi giao-trinh.cjs, hinh.cjs, tim.cjs. Danh sách là một vòng đổi chỗ trọn vẹn, chỉ áp dụng một lần: làm đợt mới thì xóa dòng cũ trong file rồi mới ghi dòng mới.
 * In ra CHUYEN và DOICHO để dán vào public/tu-hoc.js (nhờ đó tiến độ của người đang học đi theo từ). */
const fs = require('fs'), R = __dirname + '/../../', V = require(R + 'tu-vung.js'), doc = f => fs.readFileSync(R + f, 'utf8'), ghi = (f, s) => fs.writeFileSync(R + f, s);
const S = {}; for (const d of doc('data/bai-moi/doi-cap.txt').split('\n')) if (d && d[0] !== '#') { const [k, a, b] = d.split('|'); (S[k] = S[k] || new Map()).set(a.toLowerCase(), b.toLowerCase()); }
const CAP = Object.keys(S), hoc = k => 'data/hoc/' + k + '.txt', cd = k => 'data/giao-trinh/chu-de/' + k + '.txt', tt = k => 'data/thu-tu/' + k + '.txt', gan = k => 'data/gan/' + k + '.txt', kq = k => 'public/hoc/' + k + '.json', ma = d => { const p = d.split('\t'); return p[4] || V.ma(p[0], p[2]); }, tu = d => d.split('\t')[0].toLowerCase();
const DONG = new Map(), O = {}, KQ = {}, LOAI = {}, CAPTU = new Set(); for (const k of CAP) { O[k] = new Set(); KQ[k] = JSON.parse(doc(kq(k))); for (const d of doc(hoc(k)).split('\n')) if (d && d[0] !== '#') { DONG.set(tu(d), { d, k, m: ma(d) }); O[k].add(tu(d)); } const [a, b] = doc(gan(k)).split('\n'); for (let i = 0; i + 4 < a.length; i += 5) LOAI[a.slice(i, i + 4)] = a[i + 4]; for (let i = 0; i + 7 < (b || '').length; i += 8) CAPTU.add(b.slice(i, i + 8)); }
for (const k of CAP) for (const [a, b] of S[k]) if (!O[k].has(a) || !DONG.has(b)) throw new Error('không áp dụng được (đã chạy rồi?): ' + [k, a, b]);
const di = CAP.flatMap(k => [...S[k].keys()]).sort().join(), den = CAP.flatMap(k => [...S[k].values()]).sort().join(); if (di !== den) throw new Error('danh sách không khép kín');
const CHUYEN = {}, DOICHO = {}, VD = Object.assign({}, ...CAP.map(k => KQ[k].vd));
for (const k of CAP) {
  const dong = s => s.split('\n').map(d => (d && d[0] !== '#' && S[k].has(tu(d)) ? DONG.get(S[k].get(tu(d))).d : d)).join('\n'); ghi(hoc(k), dong(doc(hoc(k)))); ghi(cd(k), dong(doc(cd(k))));
  if (fs.existsSync(R + tt(k))) ghi(tt(k), doc(tt(k)).split('\n').map(d => (d[0] === '#' ? d : d.split(' ').filter(w => O[k].has(w.toLowerCase()) || ![...S[k].values()].includes(w.toLowerCase())).map(w => (S[k].has(w.toLowerCase()) ? DONG.get(S[k].get(w.toLowerCase())).d.split('\t')[0] : w)).join(' '))).join('\n'));
  const M = new Map(); for (const [a, b] of S[k]) { const x = DONG.get(a), y = DONG.get(b); M.set(x.m, y.m); if (y.k !== k) (CHUYEN[y.k + '>' + k] = CHUYEN[y.k + '>' + k] || []).push(y.m); else (DOICHO[k] = DOICHO[k] || []).push(y.m); }
  const D = KQ[k], doi = s => (s.match(/.{4}/g) || []).map(m => M.get(m) || m).join(''); for (const [, L] of D.gt) for (const b of L) b[0] = doi(b[0]);
  const co = new Set(doc(hoc(k)).split('\n').filter(d => d && d[0] !== '#').map(ma)), vd = {}; for (const m in D.vd) if (co.has(m)) vd[m] = D.vd[m]; for (const m of co) if (!vd[m] && VD[m]) vd[m] = VD[m]; D.vd = vd; ghi(kq(k), JSON.stringify(D));
  ghi(gan(k), [...co].filter(m => LOAI[m]).map(m => m + LOAI[m]).join('') + '\n' + [...CAPTU].filter(x => co.has(x.slice(0, 4)) && co.has(x.slice(4))).join('') + (doc(gan(k)).endsWith('\n') ? '\n' : ''));
  console.log(k, 'đổi', S[k].size, 'từ, đủ câu ví dụ:', [...co].every(m => vd[m]));
}
const chuoi = o => JSON.stringify(Object.fromEntries(Object.entries(o).map(([a, b]) => [a, b.join('')]))); fs.writeFileSync('/tmp/chuyen.json', '{"CHUYEN":' + chuoi(CHUYEN) + ',"DOICHO":' + chuoi(DOICHO) + '}'); console.log('mã ghi ở /tmp/chuyen.json');
