/* Kiểm tra kho từ, cách chấm từ gõ, luật trận có máy, tài khoản.  node tools/tests/tu-vung-test.cjs */
const fs = require('fs'), path = require('path'), assert = require('assert'), V = require('../../tu-vung'), { makeGame } = require('../../game'), { makeTaiKhoan, khoFile, chuoi, loc } = require('../../tai-khoan');
const DIR = path.join(__dirname, '../../data/hoc'), F = {}; for (const f of fs.readdirSync(DIR)) F[f] = fs.readFileSync(path.join(DIR, f), 'utf8');
const K = V.kho(F), M = K.mucLuc(); let n = 0, b = 0;
for (const c of M) for (const x of K.lay(c.k)) { b++; for (const w of x.w) { n++; const q = { w: w[0], r: w[1], lang: c.k.slice(0, 2) }; assert(V.dung(q, w[0]), 'gõ đúng chữ mà sai: ' + w); if (q.lang !== 'en' && w[1]) assert(V.dung(q, w[1]), 'gõ đúng cách đọc mà sai: ' + w); if (q.lang === 'ja') assert(V.dung(q, V.romaji(w[1] || w[0])), 'romaji: ' + w); } }
for (const [w, r, l, t, ok] of [['新聞', 'しんぶん', 'ja', 'shimbun', 1], ['東京', 'とうきょう', 'ja', 'toukyou', 1], ['東京', 'とうきょう', 'ja', 'tokyo', 1], ['コーヒー', '', 'ja', 'koohii', 1], ['フィルム', '', 'ja', 'firumu', 1], ['続く', 'つづく', 'ja', 'tsuzuku', 1], ['こんにちは', '', 'ja', 'konnichiwa', 1], ['猫', 'ねこ', 'ja', 'inu', 0], ['女', 'nǚ', 'zh', 'nv', 1], ['孩子', 'hái zi', 'zh', 'haizi', 1], ['孩子', 'hái zi', 'zh', 'hai', 0]]) assert.strictEqual(V.dung({ w, r, lang: l }, t), !!ok, w + ' ' + t);
// luật: 4 nghĩa khác nhau, máy trả lời, người chơi thoát thì xoá phòng
const wait = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  const H = {}, log = [], io = { to: () => ({ emit: (e, d) => log.push([e, d]) }) }, G = makeGame(io, () => ({}), 40, F), s = { id: 'a', on: (e, f) => { H[e] = f; }, emit() { }, join() { }, to: () => ({ emit() { } }) };
  G.onConnection(s); H.create({ name: 'A', tok: 't', may: 1, nch: 16 }); const r = Object.values(G.rooms)[0];
  for (const c of M) { H.cfg({ set: c.k, les: [], n: 200, kieu: 'read' }); H.start(); assert(r.Q.length >= 190 && r.Q.length <= 200); for (const q of r.Q) { assert.strictEqual(new Set(q.o).size, 4); assert.strictEqual(q.o[q.c], q.m); } clearTimeout(r.t); clearTimeout(r.bt); r.state = 'lobby'; }
  H.cfg({ set: 'zh-1', les: [0, 999, -1, 'x'], n: 3, kieu: 'xx', doc: 'zz' }); assert.deepStrictEqual([r.cfg.les, r.cfg.kieu, r.cfg.doc], [[0], 'read', 'kanji']);
  H.start(); H.ans({ i: 0, t: '', k: r.Q[0].c }); await wait(7000); assert(log.some(x => x[0] === 'res'), 'máy không trả lời'); r.p[0].tok = ''; H.disconnect(); assert.strictEqual(Object.keys(G.rooms).length, 0, 'phòng còn sót');
  // tài khoản
  const file = path.join(require('os').tmpdir(), 'tk-thu-' + process.pid + '.json'), T = makeTaiKhoan(khoFile(fs, file)), may = () => { const h = {}, s = { id: Math.random() + '', on: (e, f) => { h[e] = f; } }; T.onConnection(s); return (e, d) => new Promise(r => h[e](d, r)); }, A = may(), B = may(), k = 'a'.repeat(64);
  const x = await A('tk:dangky', { u: 'Minh_01', k, khach: { dung: 5, la: 'x', ngay: ['2020-01-01', '2999-01-01', 'abc'], hoc: { 'ja-n5': { 0: 150, z: 1 }, __proto__: {} } } }); assert(x.ok && x.u === 'minh_01'); assert.deepStrictEqual(x.d.ngay, ['2020-01-01']); assert.deepStrictEqual(x.d.hoc, { 'ja-n5': { 0: 100 } }); assert(!('la' in x.d));
  assert((await B('tk:dangky', { u: 'minh_01', k })).loi); assert((await B('tk:vao', { u: 'minh_01', k: 'b'.repeat(64) })).loi); assert((await B('tk:luu', { d: {} })).het); assert((await B('tk:tiep', { tok: 'c'.repeat(64) })).het);
  const y = await B('tk:tiep', { tok: x.tok }); assert.strictEqual(y.u, 'minh_01'); const z = await B('tk:diemdanh', {}); assert.strictEqual(z.d.chuoi, 1); const v = await B('tk:luu', { d: { dung: 9, ngay: ['2021-01-01'] } }); assert.strictEqual(v.d.ngay.length, 2); assert.strictEqual(v.d.dung, 9);
  await B('tk:ra', { tok: x.tok }); assert((await A('tk:tiep', { tok: x.tok })).het); for (let i = 0; i < 12; i++) await may()('tk:vao', { u: 'minh_01', k: 'b'.repeat(64) }); assert(/quá nhiều/.test((await may()('tk:vao', { u: 'minh_01', k })).loi));
  await wait(400); const s2 = fs.readFileSync(file, 'utf8'); assert(!s2.includes(k) && !s2.includes(x.tok), 'lộ mật khẩu hoặc mã phiên trong file'); fs.unlinkSync(file);
  assert.strictEqual(chuoi(['2026-12-20', '2026-12-21', '2026-12-22'], '2026-12-22'), 3); assert.strictEqual(chuoi(['2026-12-20', '2026-12-21'], '2026-12-22'), 2); assert.strictEqual(chuoi(['2026-12-20'], '2026-12-22'), 0); assert.strictEqual(loc(null).dung, 0);
  console.log(`đạt: ${M.length} cấp độ, ${b} bài, ${n} từ`); process.exit(0);
})().catch(e => { console.error(e); process.exit(1); });
