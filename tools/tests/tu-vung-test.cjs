/* Kiểm tra kho từ, cách chấm từ gõ, luật trận có máy, tài khoản.  node tools/tests/tu-vung-test.cjs */
const fs = require('fs'), path = require('path'), assert = require('assert'), V = require('../../tu-vung'), { makeGame } = require('../../game'), { makeTaiKhoan, khoFile, chuoi, loc } = require('../../tai-khoan');
const DATA = path.join(__dirname, '../../data'), F = {}; for (const [d, p] of [['hoc', ''], ['ngu-phap', 'np/'], ['on-tap', 'on/']]) for (const f of fs.readdirSync(path.join(DATA, d))) F[p + f] = fs.readFileSync(path.join(DATA, d, f), 'utf8');
const K = V.kho(F), M = K.mucLuc(); let n = 0, b = 0;
const KJ = /[\u4e00-\u9fff]/;
for (const c of M) for (const x of K.lay(c.k)) { b++; for (const w of x.w) { n++; const q = { w: w[0], r: w[1], lang: c.k.slice(0, 2) }; assert(V.dung(q, w[0]), 'gõ đúng chữ mà sai: ' + w); if (q.lang !== 'en') { if (KJ.test(w[0]) && w[1]) { assert(!V.dung(q, w[1]), 'phải gõ Kanji / chữ Hán: ' + w); if (q.lang === 'ja') assert.strictEqual(V.nhac(q, w[1]), 'doc', 'nhắc: ' + w); } if (q.lang === 'ja') assert(!V.dung(q, V.romaji(w[1] || w[0])), 'không nhận romaji: ' + w); } } }
for (const [w, r, l, t, ok, nh] of [['新聞', 'しんぶん', 'ja', '新聞', 1], ['新聞', 'しんぶん', 'ja', 'しんぶん', 0, 'doc'], ['新聞', 'しんぶん', 'ja', 'shinbun', 0, 'bp'], ['コーヒー', '', 'ja', 'コーヒー', 1], ['コーヒー', '', 'ja', 'koohii', 0, 'bp'], ['猫', 'ねこ', 'ja', '犬', 0, ''], ['孩子', 'hái zi', 'zh', '孩子', 1], ['孩子', 'hái zi', 'zh', 'haizi', 0, 'bp']]) { const q = { w, r, lang: l }; assert.strictEqual(V.dung(q, t), !!ok, w + ' ' + t); if (!ok) assert.strictEqual(V.nhac(q, t), nh, w + ' ' + t); }
// ngữ pháp: mỗi cách dùng đúng 2 câu, 4 đáp án khác nhau, không quá 20 bài. Ôn tập: 3 đề x 45 câu, không trùng; gõ đúng thì đúng, thiếu chữ thì sai
let np = 0, on = 0;
for (const c of M) {
  const l = c.k.slice(0, 2), G = K.np(c.k); assert(G.length && G.length <= 20, c.k);
  G.forEach((B, i) => { const Q = K.deNP(c.k, i), dem = B.reduce((a, g) => a + g.c.length, 0); np += Q.length; assert.strictEqual(Q.length, dem * 2); assert.strictEqual(Q.filter(q => q.dang === 'dung').length, dem); assert.strictEqual(c.np[i][1], dem * 2); for (const q of Q) { assert.strictEqual(new Set(q.o).size, 4, q.w); assert.strictEqual(q.o[q.c], q.m); } });
  const D = K.on(c.k), seen = new Set(), npCau = new Set(G.flat().flatMap(g => g.c.map(x => V.cauTron(x.f, l)))); assert.deepStrictEqual(D.map(d => d.length), [45, 45, 45], c.k);
  for (const x of D.flat()) { const s = V.cauTron(x.f, l); assert(!seen.has(s) && !npCau.has(s), 'câu trùng: ' + s); seen.add(s); on++; assert(V.chamCau(l, x.f, s).ok, s); assert(!V.chamCau(l, x.f, s.slice(0, s.length >> 1)).ok, s); if (l === 'ja') assert(V.chamCau(l, x.f, V.catTu(x.f).map(w => w[1] || w[0]).join('')).ok, s); if (l !== 'en') assert(V.chamCau(l, x.f, 'abc').bp); }
  for (let i = 0; i < 3; i++) { const Q = K.deOn(c.k, i); assert.strictEqual(new Set(Q.map(q => q.s)).size, 45); assert(Q.filter(q => q.kieu === 'go').length === 23); for (const q of Q) if (q.o) assert.strictEqual(new Set(q.o).size, 4); }
}
// luật: 4 nghĩa khác nhau, máy trả lời, người chơi thoát thì xoá phòng
const wait = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  const H = {}, log = [], io = { to: () => ({ emit: (e, d) => log.push([e, d]) }) }, G = makeGame(io, () => ({}), 40, F), s = { id: 'a', on: (e, f) => { H[e] = f; }, emit() { }, join() { }, to: () => ({ emit() { } }) };
  G.onConnection(s); H.create({ name: 'A', tok: 't', may: 1, nch: 16 }); const r = Object.values(G.rooms)[0];
  for (const c of M) { H.cfg({ set: c.k, les: [], n: 200, kieu: 'read' }); H.start(); assert(r.Q.length >= 190 && r.Q.length <= 200); for (const q of r.Q) { assert.strictEqual(new Set(q.o).size, 4); assert.strictEqual(q.o[q.c], q.m); } clearTimeout(r.t); clearTimeout(r.bt); r.state = 'lobby'; }
  H.cfg({ set: 'zh-1', les: [0, 999, -1, 'x'], n: 3, kieu: 'xx', doc: 'zz' }); assert.deepStrictEqual([r.cfg.les, r.cfg.kieu, r.cfg.doc], [[0], 'read', 'kanji']);
  // bài ngữ pháp: chơi đủ số câu, chưa tới câu cuối thì không ai hết máu
  H.cfg({ set: 'ja-n4', loai: 'np', les: [2, 3], n: 5, hp: 20, dmg: 50 }); assert.deepStrictEqual([r.cfg.loai, r.cfg.les, r.cfg.kieu], ['np', [2], 'read']); H.start(); const tong = r.Q.length; assert.strictEqual(tong, M.find(x => x.k === 'ja-n4').np[2][1]);
  for (let i = 0; i < tong; i++) { assert.strictEqual(r.idx, i); assert(r.p.every(p => p.hp > 0), 'hết máu giữa bài'); r.t0 -= 1; r.ans[1] = { at: Date.now() + 9000, t: '', k: -1 }; H.ans({ i, t: '', k: r.Q[i].c }); const f = r.t._onTimeout; clearTimeout(r.t); f(); } assert.strictEqual(r.state, 'end'); r.state = 'lobby'; H.cfg({ set: 'zh-1', loai: 'tv', les: [0], n: 3, hp: 100, dmg: 1, kieu: 'read' });
  H.start(); H.ans({ i: 0, t: '', k: r.Q[0].c }); await wait(7000); assert(log.some(x => x[0] === 'res'), 'máy không trả lời'); r.p[0].tok = ''; H.disconnect(); assert.strictEqual(Object.keys(G.rooms).length, 0, 'phòng còn sót');
  // tài khoản
  const file = path.join(require('os').tmpdir(), 'tk-thu-' + process.pid + '.json'), T = makeTaiKhoan(khoFile(fs, file)), may = () => { const h = {}, s = { id: Math.random() + '', on: (e, f) => { h[e] = f; } }; T.onConnection(s); return (e, d) => new Promise(r => h[e](d, r)); }, A = may(), B = may(), k = 'a'.repeat(64);
  const x = await A('tk:dangky', { u: 'Minh_01', k, khach: { dung: 5, la: 'x', ngay: ['2020-01-01', '2999-01-01', 'abc'], hoc: { 'ja-n5': { 0: 150, z: 1 }, __proto__: {} } } }); assert(x.ok && x.u === 'minh_01'); assert.deepStrictEqual(x.d.ngay, ['2020-01-01']); assert.deepStrictEqual(x.d.hoc, { 'ja-n5': { 0: 100 } }); assert(!('la' in x.d));
  assert((await B('tk:dangky', { u: 'minh_01', k })).loi); assert((await B('tk:vao', { u: 'minh_01', k: 'b'.repeat(64) })).loi); assert((await B('tk:luu', { d: {} })).het); assert((await B('tk:tiep', { tok: 'c'.repeat(64) })).het);
  const y = await B('tk:tiep', { tok: x.tok }); assert.strictEqual(y.u, 'minh_01'); const z = await B('tk:diemdanh', {}); assert.strictEqual(z.d.chuoi, 1); const v = await B('tk:luu', { d: { dung: 9, ngay: ['2021-01-01'] } }); assert.strictEqual(v.d.ngay.length, 2); assert.strictEqual(v.d.dung, 9);
  await B('tk:ra', { tok: x.tok }); assert((await A('tk:tiep', { tok: x.tok })).het); for (let i = 0; i < 12; i++) await may()('tk:vao', { u: 'minh_01', k: 'b'.repeat(64) }); assert(/quá nhiều/.test((await may()('tk:vao', { u: 'minh_01', k })).loi));
  await wait(400); const s2 = fs.readFileSync(file, 'utf8'); assert(!s2.includes(k) && !s2.includes(x.tok), 'lộ mật khẩu hoặc mã phiên trong file'); fs.unlinkSync(file);
  assert.strictEqual(chuoi(['2026-12-20', '2026-12-21', '2026-12-22'], '2026-12-22'), 3); assert.strictEqual(chuoi(['2026-12-20', '2026-12-21'], '2026-12-22'), 2); assert.strictEqual(chuoi(['2026-12-20'], '2026-12-22'), 0); assert.strictEqual(loc(null).dung, 0);
  console.log(`đạt: ${M.length} cấp độ, ${b} bài, ${n} từ, ${np} câu ngữ pháp, ${on} câu ôn`); process.exit(0);
})().catch(e => { console.error(e); process.exit(1); });
