/* Sửa nghĩa, chữ hoặc cách đọc của từ mà vẫn giữ mã cũ (tiến độ học, câu ví dụ, hình không bị mất).
 * data/bai-moi/sua-nghia.txt: cấp|từ|nghĩa mới|chữ mới (bỏ trống nếu giữ)|cách đọc mới (bỏ trống nếu giữ). Nghĩa mới là "x" thì bỏ hẳn từ đó.
 * node tools/xay-hoc/sua-nghia.cjs, rồi chạy tim.cjs. Chạy lại nhiều lần vẫn ra như cũ. */
const fs = require('fs'), R = __dirname + '/../../', V = require(R + 'tu-vung.js'), doc = f => fs.readFileSync(R + f, 'utf8');
const S = doc('data/bai-moi/sua-nghia.txt').split('\n').filter(d => d && d[0] !== '#').map(d => d.split('|')), CAP = [...new Set(S.map(x => x[0]))], cu = {}; let n = 0;
for (const k of fs.readdirSync(R + 'data/hoc').filter(f => f.endsWith('.txt')).map(f => f.slice(0, -4))) {
  const f1 = 'data/hoc/' + k + '.txt', f2 = 'data/giao-trinh/chu-de/' + k + '.txt', khoa = p => p[0] + '|' + (p[4] || V.ma(p[0], p[2])), MOI = new Map(), bo = new Set();
  const A = doc(f1).split('\n').map(d => {
    if (!d || d[0] === '#') return d; const p = d.split('\t'), x = S.find(x => x[0] === k && (x[1] === p[0] || x[3] && x[3] === p[0]) && (!x[5] || x[5] === p[1])), ma = p[4] || V.ma(p[0], p[2]); if (!x) { MOI.set(ma, d); return d; }
    if (x[2] === 'x') { bo.add(ma); n++; return null; }
    const q = [x[3] || p[0], x[4] || p[1], x[2], p[3] || '', ma]; if (V.ma(q[0], q[2]) === ma) q.length = q[3] ? 4 : 3; const r = q.join('\t'); MOI.set(ma, r); if (r !== d) { n++; (cu[k.slice(0, 2)] = cu[k.slice(0, 2)] || []).push([p, q]); } return r;
  }).filter(d => d !== null);
  fs.writeFileSync(R + f1, A.join('\n'));
  fs.writeFileSync(R + f2, doc(f2).split('\n').map(d => { if (!d || d[0] === '#') return d; const p = d.split('\t'), ma = p[4] || V.ma(p[0], p[2]); if (bo.has(ma)) return null; if (!MOI.has(ma)) console.log(k, 'lệch chủ đề', p[0], p[1]); return MOI.get(ma) || d; }).filter(d => d !== null).join('\n'));
  if (bo.size) { const F = R + 'public/hoc/' + k + '.json', D = JSON.parse(fs.readFileSync(F)); const tach = s => s.match(/.{4}/g) || []; for (const [, L] of D.gt) for (const b of L) b[0] = tach(b[0]).filter(m => !bo.has(m)).join(''); for (const m of bo) delete D.vd[m]; for (const h of ['hinh', 'hinhc']) for (const s in D[h] || {}) D[h][s] = tach(D[h][s]).filter(m => !bo.has(m)).join(''); fs.writeFileSync(F, JSON.stringify(D)); }
}
/* bảng nghĩa từng từ trong câu */
const ngan = m => m.replace(/\s*[(（][^)）]*[)）]/g, '').split(/[;,]/).map(x => x.trim()).filter(Boolean).slice(0, 3).join(', ') || m;
for (const l in cu) { const F = R + 'public/hoc/nghia-' + l + '.json', G = JSON.parse(fs.readFileSync(F)); let c = 0; for (const [p, q] of cu[l]) for (const w in G) { const Y = G[w].split('~').map(z => { const a = z.split('|'); if (a[0].toLowerCase() === p[0].toLowerCase() && (a[2] === p[2] || a[2] === ngan(p[2])) && (l === 'en' || !a[1] || a[1] === p[1])) { a[2] = ngan(q[2]); if (a[1]) a[1] = q[1]; c++; } return a.join('|'); }).join('~'); G[w] = Y; } fs.writeFileSync(F, JSON.stringify(G)); console.log(l, 'bảng nghĩa sửa', c); }
console.log('từ đã sửa', n);
