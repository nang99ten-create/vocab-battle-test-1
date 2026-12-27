/* Bộ đề đấu từ vựng (bo-de.js): mọi cấp, mọi phần, mọi dạng câu đều soạn được, không lộ đáp án, đáp án đúng thì chấm đúng, sai thì chấm sai.  node tools/tests/bo-de-test.cjs */
const fs = require('fs'), path = require('path'), assert = require('assert/strict'), G = path.join(__dirname, '../..'), V = require(G + '/tu-vung'), B = require(G + '/bo-de'), F = {};
for (const [d, p] of [['hoc', ''], ['ngu-phap', 'np/'], ['on-tap', 'on/'], ['gan', 'gan/']]) for (const f of fs.readdirSync(G + '/data/' + d)) F[p + f] = fs.readFileSync(G + '/data/' + d + '/' + f, 'utf8');
const K = V.kho(F), M = K.mucLuc(), docHoc = k => JSON.parse(fs.readFileSync(G + '/public/hoc/' + k + '.json')); let n = 0; const dem = {};
const giai = q => { const d = q.dich ? [...q.dich] : 0, x = d && d.map(w => { const i = q.manh.findIndex((m, j) => m && !d9.has(j) && m[0].normalize('NFKC').toLowerCase().replace(/’/g, "'").replace(/[\s。，！？、；：“”…「」『』（）().,!?;:"]/g, '') === w); d9.add(i); return i; }); return x; }; let d9 = new Set();
function soat(Q, ghi) {
  for (const q of Q) {
    n++; dem[q.kieu] = (dem[q.kieu] || 0) + 1; const e = ghi + ' ' + q.kieu + ' ' + q.w, gd = B.guiDe(q, true), gui = JSON.stringify(gd || {}); assert(q.w && q.m && q.kieu, e);
    if (q.o) { assert.equal(new Set(q.o).size, 4, e); assert(q.c >= 0 && q.c < 4, e); }
    if (['doc', 'go', 'dien', 'mau', 'hoan', 'dichv', 'gtc'].includes(q.kieu)) assert(gd.s === '', 'lộ tiếng đọc ' + e); if (['go', 'hoan', 'dichv'].includes(q.kieu)) assert(!gui.includes('"' + q.w + '"'), 'lộ đáp án ' + e); if (gd && gd.o) assert(!('c' in gd), e);
    if (q.trong) assert(/_____|＿＿＿/.test(q.trong), e);
    if (q.cl === 'go') { assert(B.cham(q, { t: q.w }).ok, e); if (q.kieu !== 'go' && q.r && q.lang !== 'en') assert(B.cham(q, { t: q.lang === 'zh' ? V.gapPinyin(q.r) : q.r }).ok, 'cách đọc ' + e); assert(!B.cham(q, { t: 'zzz' }).ok && !B.cham(q, {}).ok, e); }
    if (q.cl === 'xep') { d9 = new Set(); const x = giai(q); assert(x.every(i => i >= 0), e); assert(B.cham(q, { x }).ok, e); assert(!B.cham(q, { x: x.slice(1) }).ok, e); assert.equal(B.cham(q, { x: x.slice(0, 2) }).d, 2, e); assert(!B.cham(q, { x: [99, -1, 'a'] }).ok, e); }
    if (q.cl === 'noi') { const x = q.cap.map(y => q.B.indexOf(y[2])); assert(B.cham(q, { x }).ok, e); assert.equal(new Set(q.B).size, q.B.length, e); [x[0], x[1]] = [x[1], x[0]]; assert.deepEqual(B.cham(q, { x }).sai, [0, 1], e); }
    if (q.cl === 'mic') { assert(B.cham(q, { a: ['bla', q.w] }).ok, 'nói đúng ' + e); assert(!B.cham(q, { a: ['zzz'] }).ok && !B.cham(q, { a: 'x' }).ok, e); assert(q.thay && q.thay.kieu !== 'noi', e); const L = [q]; B.boMic(L, 0); assert(L[0].kieu !== 'noi' && B.guiDe(L[0], true) && (L[0].cl || L[0].o), e); }
  }
}
for (const c of M) {
  const D = docHoc(c.k), l = c.k.slice(0, 2), s = o => B.soan(K, D, { set: c.k, les: [], kieu: 'tron', doc: 'both', n: 60, ...o }, {});
  for (const loai of ['cap', 'tv', 'np', 'gt', 'bh']) { const Q = s({ loai }), co = new Set(Q.map(q => q.kieu)); assert(Q.length === 60 || (loai === 'gt' && Q.length > 35), c.k + ' ' + loai + ' ' + Q.length); soat(Q, c.k + ' ' + loai); for (const k of B.kieuCua(loai, l)) assert(co.has(k) || (k === 'noitu' && loai === 'tv'), c.k + ' ' + loai + ' thiếu ' + k); }
  for (const kieu of B.kieuCua('cap', l)) { const Q = s({ loai: 'cap', kieu, n: 20 }); assert(Q.length >= (kieu === 'mau' ? 5 : 15) && Q.every(q => q.kieu === kieu), c.k + ' ' + kieu + ' ' + Q.length); soat(Q, c.k); }
  const Q1 = s({ loai: 'cap', kieu: 'noi', n: 10 }); assert(Q1.every(q => q.kieu === 'noi')); assert(B.soan(K, D, { set: c.k, loai: 'cap', les: [], kieu: 'noi', doc: 'both', n: 10 }, { mic: false }).every(q => q.kieu === 'xep')); assert(!B.soan(K, D, { set: c.k, loai: 'cap', les: [], kieu: 'tron', doc: 'both', n: 60 }, { mic: false }).some(q => q.kieu === 'noi'));
  // từng bài Tự học, từng bài ngữ pháp: đủ câu để đấu, chỉ hỏi trong phạm vi bài
  const A = D.gt.flatMap(x => x[1]); for (let i = 0; i < A.length; i += 7) { const Q = s({ loai: 'bh', les: [i], n: 20 }); assert(Q.length >= 5, c.k + ' bài ' + i + ' ' + Q.length); const co = new Set(A[i][0].match(/.{4}/g) || []); for (const q of Q) if (q.h) assert(co.has(q.h), c.k + ' ngoài bài ' + q.w); soat(Q, c.k + ' bh' + i); }
  c.np.forEach((x, i) => { const Q = s({ loai: 'np', les: [i] }); assert(Q.length <= x[1] && Q.length > x[1] * .7, c.k + ' np' + i + ' ' + Q.length + '/' + x[1]); soat(Q, c.k + ' np' + i); assert.equal(s({ loai: 'np', les: [i], kieu: 'dung,dich' }).length, x[1]); });
  // chưa tải được kho câu: vẫn đấu được bằng từ và ngữ pháp
  const Q0 = B.soan(K, null, { set: c.k, loai: 'cap', les: [], kieu: 'tron', doc: 'kanji', n: 30 }); assert.equal(Q0.length, 30); soat(Q0, c.k + ' thiếu kho');
}
console.log('đạt', M.length, 'cấp,', n, 'câu', JSON.stringify(dem));
