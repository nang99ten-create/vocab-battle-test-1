/* Kiểm tra luật đối kháng: chạy máy đấu máy, và so trận chạy thẳng với trận bị tua lại như khi chơi online.  node tools/tests/dau-sim-test.cjs */
const D = require('../../public/dau-sim.js'), assert = require('assert');
const rnd = s => () => { s = Math.imul(s ^ s >>> 15, 0x2c1b3c6d) + 0x9e3779b9 | 0; return ((s ^ s >>> 13) >>> 0) / 4294967296; };
const win = [0, 0]; let tot = 0; const N = 60;
for (let m = 0; m < N; m++) {
  const S = D.create('levi', 'vexor'), a = D.bot(0, rnd(m * 7 + 1)), b = D.bot(1, rnd(m * 13 + 5)), I = [];
  while (!S.over && S.t < 60 * 240) { const x = a(S), y = b(S); I.push([x, y]); D.step(S, x, y, []); }
  assert(S.over, 'trận không kết thúc'); win[S.win]++; tot += S.t;
  let Q = D.create('levi', 'vexor');
  for (let i = 0; i < I.length; i++) { if (i % 9 === 0) { const K = D.clone(Q); for (let j = 0; j < 8; j++) D.step(K, I[i][0], 0, []); } D.step(Q, I[i][0], I[i][1], []); }
  assert.strictEqual(D.sum(Q), D.sum(S), 'tua lại ra kết quả khác');
}
console.log(`đạt: ${N} trận, Levi thắng ${win[0]}, Vexor thắng ${win[1]}, trung bình ${(tot / N / 60).toFixed(0)} giây`);

/* Năng lượng: chỉ tăng khi đánh trúng; U tốn nửa thanh, I một thanh, O ba thanh. */
for (const ch of ['levi', 'vexor']) {
  const M = D.MOVES[ch], moi = (x, en) => { const S = D.create(ch, ch); S.f[0].x = -x / 2; S.f[1].x = x / 2; S.f[0].en = en; return S; };
  const bam = (S, k, n, giu) => { const ev = []; for (let i = 0; i < n; i++) D.step(S, i < 3 ? k : 0, giu || 0, ev); return ev; };
  assert(M.n1.cost === D.BAR / 2 && M.n2.cost === D.BAR / 2 && M.c.cost === D.BAR && M.u.cost === 3 * D.BAR && D.EN === 3 * D.BAR);
  let S = moi(700, 0); bam(S, 0, 600); assert.strictEqual(S.f[0].en, 0, 'đứng yên không được tăng năng lượng');
  bam(S, D.A, 40); assert.strictEqual(S.f[0].en, 0, 'đánh hụt không được tăng');
  S = moi(140, 0); bam(S, D.A, 40); assert(S.f[0].en > 0 && S.f[1].hp < D.HP, 'đánh trúng phải tăng'); assert.strictEqual(S.f[1].en, 0, 'bị đánh không tăng');
  S = moi(140, 0); bam(S, 0, 5, D.D); bam(S, D.A, 40, D.D); assert.strictEqual(S.f[0].en, 0, 'bị đỡ thì không tăng');
  for (const [k, c] of [[D.B, D.BAR / 2], [D.C, D.BAR], [D.X, 3 * D.BAR]]) {
    S = moi(140, c - 1); bam(S, k, 4); assert(S.f[0].st !== 'atk' && S.f[0].en === c - 1, 'thiếu năng lượng mà vẫn ra đòn');
    S = moi(140, c); bam(S, k, 4); assert(S.f[0].st === 'atk' && S.f[0].en === 0, 'đủ năng lượng mà không ra đòn');
  }
  S = moi(300, 300); const ev = [...bam(S, D.B, 110), ...bam(S, D.B, 110)].filter(e => e.k === 'move').map(e => e.m); assert.deepStrictEqual(ev, ['n1', 'n2'], 'U phải luân phiên 2 kiểu');
}
console.log('đạt: năng lượng, nút U I O');
