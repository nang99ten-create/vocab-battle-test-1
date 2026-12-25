/* Mỗi cấp có đúng số hội thoại, bài đọc bằng số bài học; không trùng nhau; câu hỏi có 3 đáp án khác nhau; không còn chỗ trống chưa thay.  node tools/tests/bai-moi-test.cjs */
const assert = require('assert'), fs = require('fs'), path = require('path'), R = path.join(__dirname, '../../'), T = require(R + 'public/tu-hoc.js'), HAN = /[\u4e00-\u9fff]/; let n = 0, d = 0, le = 0;
for (const k in T.SOBAI) for (const loai of ['ht', 'tr']) {
  const B = JSON.parse(fs.readFileSync(R + 'public/hoc/' + loai + '-' + k + '.json')), co = new Set(), l = k.slice(0, 2); assert.strictEqual(B.length, T.SOBAI[k], loai + ' ' + k); n += B.length;
  B.forEach((b, i) => {
    if (!b) { assert(loai === 'tr', 'hội thoại không được trống'); le++; return; } d++; const o = loai + '-' + k + ' bài ' + (i + 1), x = b.c.map(c => c[1]).join('\n'); assert(!co.has(x), 'trùng ' + o); co.add(x);
    assert(b.t && b.g && b.c.length >= 4 && (b.h.length === 3 || b.h.length === 4), o); assert(!b.e || b.e.length === b.h.length && b.e.every(Boolean), 'thiếu giải thích ' + o); assert(loai === 'ht' || i % T.KHOI === 1, 'đoạn văn phải nằm ở bài thứ 2 của nhóm 3 bài ' + o); assert(!/\{[a-z]|undefined/.test(JSON.stringify(b)), 'còn chỗ trống ' + o);
    for (const h of b.h) assert(h.length >= 3 && h.length <= 5, o), assert.strictEqual(new Set(h.slice(1)).size, h.length - 1, 'đáp án trùng ' + o + ' ' + h);
    for (const [a, f, m] of b.c) { assert(m && f && 'ABN'.includes(a), o); if (l !== 'en' && b.v) for (const t of f.split(' ')) if (HAN.test(t)) assert(/\[.+\]$/.test(t), 'thiếu cách đọc ' + t + ' ' + o); }
  });
}
console.log('đạt: ' + n + ' mục, ' + d + ' bài viết, ' + le + ' bài câu lẻ');
