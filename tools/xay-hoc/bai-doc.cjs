/* Thêm hội thoại, truyện viết thô (chưa có cách đọc) vào data/hoi-thoai, data/truyen rồi dựng lại public/hoc/ht-*.json, tr-*.json
 * node tools/xay-hoc/bai-doc.cjs <ht|tr> <ja|zh|en> <file thô>. Bài trùng tên thì thay bài cũ tại chỗ (điểm lưu theo số thứ tự nên không đổi chỗ bài cũ). */
(async () => {
  const [, , loai, l, f] = process.argv, fs = require('fs'), T = await require('./tach.cjs')(), D = T.X.R + 'data/' + (loai === 'ht' ? 'hoi-thoai' : 'truyen') + '/' + l + '.txt', tach = s => s.split(/^(?=# )/m).filter(x => x.trim()).map(x => x.trimEnd());
  const A = tach(fs.readFileSync(D, 'utf8')), M = fs.readFileSync(f, 'utf8'); T.nap(l, M.split('\n').filter(d => /^[ABN]\|/.test(d)).map(d => d.split('|')[1]));
  for (const b of tach(M)) { const r = b.split('\n').map(d => { if (!/^[ABN]\|/.test(d)) return d; const [a, s, n] = d.split('|'); return [a, l === 'en' ? (T.cau(l, s), s) : T.cau(l, s), n].join('|'); }).join('\n'), ten = r.split('|').slice(0, 2).join('|'), i = A.findIndex(x => x.startsWith(ten + '|')); if (i < 0) A.push(r); else A[i] = r; }
  fs.writeFileSync(D, A.join('\n') + '\n'); T.luu(); console.log(loai, l, A.length, 'bài');
})();
