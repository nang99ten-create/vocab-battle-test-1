/* Xếp hạng tuần, nhóm bạn, đấu trùm.  node tools/tests/xep-hang-test.cjs  (chạy với cả kho file và kho SQLite của Cloudflare) */
const fs = require('fs'), os = require('os'), path = require('path'), assert = require('assert'), { DatabaseSync } = require('node:sqlite'), { makeTaiKhoan, khoFile, homNay } = require('../../tai-khoan'), { makeGame } = require('../../game');
const W = fs.readFileSync(path.join(__dirname, '../../worker/index.js'), 'utf8'), a = W.indexOf('function khoSql'), khoSql = new Function(W.slice(a, W.indexOf('\n}\n', a) + 3) + 'return khoSql;')();
(async () => {
  for (const loai of ['file', 'sql']) {
    const db = new DatabaseSync(':memory:'), sql = { exec: (q, ...v) => ({ toArray: () => [], ...(/^SELECT/.test(q) ? { toArray: () => db.prepare(q).all(...v) } : (db.prepare(q).run(...v), {})) }) }, f = path.join(os.tmpdir(), 'xh-' + process.pid + '.json');
    const kho = loai === 'file' ? khoFile(fs, f) : khoSql(sql), TK = makeTaiKhoan(kho), may = () => { const h = {}; TK.onConnection({ id: Math.random() + '', on: (e, g) => { h[e] = g; } }); return (e, d) => new Promise(r => h[e](d, r)); }, ng = [], n0 = Math.floor(Date.now() / 6e4);
    assert((await may()('xh:xem', {})).het);
    for (const [i, ten] of [['Lan'], ['Minh'], ['Hoa']].entries()) { const g = may(); await g('tk:dangky', { u: 'bimat_' + i, k: String(i + 1).repeat(64), k2: 'd'.repeat(64), khach: { ten: ten[0] } }); ng.push(g); }
    const hoc = async (g, set, n, tt) => { const tu = Array.from({ length: n }, (_, i) => 't' + tt + String(i).padStart(3, '0')); await g('th:gui', { set, ev: [{ id: 'kh' + tt + 'aaaaa'.slice(0, 5), t: n0, k: 'kh', d: homNay(), tu, np: [], ct: [n, 0] }] }); for (const [i, m] of tu.entries()) await g('th:gui', { set, ev: [['n', 1], ['c', 2]].map(([s, z]) => ({ id: tt + z + String(i).padStart(3, '0') + 'xy', t: n0, k: 'tl', m, s, d: 1, src: 'moi' })) }); };
    await hoc(ng[0], 'ja-n5', 3, 'a'); await hoc(ng[0], 'en-t1', 2, 'b'); await hoc(ng[1], 'ja-n5', 4, 'c');
    let x = await ng[1]('xh:xem', {}); assert.deepStrictEqual(x.ds.map(y => [y.h, y.ten, y.n, y.toi]), [[1, 'Lan', 5, 0], [2, 'Minh', 4, 1]], loai); assert(!/bimat/.test(JSON.stringify(x)), 'lộ tên đăng nhập'); assert.strictEqual((await ng[2]('xh:xem', {})).toi, null);
    // nhóm bạn
    x = await ng[1]('xh:tao', {}); const ma = x.nhom.ma; assert(/^[a-z0-9]{6}$/.test(ma)); assert((await ng[1]('xh:tao', {})).loi); assert((await ng[2]('xh:vao', { ma: 'zzzzzz' })).loi); x = await ng[2]('xh:vao', { ma: ' ' + ma.toUpperCase() }); assert.deepStrictEqual(x.nhom.ds.map(y => [y.ten, y.n]), [['Minh', 4], ['Hoa', 0]]); x = await ng[2]('xh:roi', {}); assert.strictEqual(x.nhom, null);
    await ng[0]('tk:luu', { d: { ten: 'bimat_0' } }); assert.strictEqual((await ng[1]('xh:xem', {})).ds[0].ten, 'bi***');
    // ẩn tên, học lại từ đầu, xóa tài khoản
    await ng[0]('tk:luu', { d: { ten: 'Lan', an: 1, trum: '2026-12-26' } }); x = await ng[1]('xh:xem', {}); assert.strictEqual(x.ds[0].ten, 'Người chơi ẩn danh'); await ng[0]('th:xoa', { l: ['ja'] }); x = await ng[1]('xh:xem', {}); assert.deepStrictEqual(x.ds.map(y => y.n), [4, 2]); await ng[1]('tk:xoa', { k: '2'.repeat(64) }); x = await ng[0]('xh:xem', {}); assert.deepStrictEqual(x.ds.map(y => y.n), [2]); assert.strictEqual(kho.nhomDs(ma).length, 0);
    if (loai === 'file') { await new Promise(r => setTimeout(r, 400)); fs.rmSync(f, { force: true }); } console.log('đạt xếp hạng, kho', loai);
  }
  const H = {}, log = [], G = makeGame({ to: () => ({ emit: (e, d) => log.push([e, d]) }) }, () => ({ 'a.txt': 'một = one\nhai = two\nba = three\nbốn = four' }), 40, {}); G.onConnection({ id: 'a', on: (e, f) => { H[e] = f; }, emit() { }, join() { }, to: () => ({ emit() { } }) });
  H.create({ name: 'A', tok: 't', may: 1, nch: 19, trum: 17 }); let r = Object.values(G.rooms)[0]; assert.deepStrictEqual([r.p[1].ch, r.p[1].name, log.at(-1)[1].trum], [17, 'Trùm', true]); r.state = 'end'; H.again(); assert.strictEqual(r.p[1].ch, 17); H.create({ name: 'A', tok: 't', may: 1, nch: 19, trum: 99 }); r = Object.values(G.rooms)[1]; assert(r.trum == null && r.p[1].ch < 19); console.log('đạt đấu trùm');
  process.exit(0);
})().catch(e => { console.error(e); process.exit(1); });
