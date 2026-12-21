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
