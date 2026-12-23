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

/* I, O dễ trúng và nối combo: đứng yên trong tầm là trúng; trúng J rồi thì U, I, O nối theo chắc chắn trúng; nhánh hất lên. */
for (const ch of ['levi', 'vexor']) for (const kia of ['levi', 'vexor']) {
  const moi = (x, en) => { const S = D.create(ch, kia); S.f[0].x = -x / 2; S.f[1].x = x / 2; S.f[0].en = en; return S; };
  /* kb: [[nhịp, nút, giữ mấy nhịp]] */
  const danh = (S, kb, n, doi) => { const ev = []; for (let t = 0; t < n; t++) { let k = 0; for (const [a, b, g] of kb) if (t >= a && t < a + (g || 3)) k |= b; D.step(S, k, doi || 0, ev); } return ev; };
  const cine = ev => ev.some(e => e.k === 'cine');
  for (let x = 100; x <= 520; x += 30) assert(cine(danh(moi(x, 100), [[0, D.C]], 60)), `${ch} I hụt ở khoảng cách ${x}`);
  for (let x = 100; x <= 1100; x += 50) assert(cine(danh(moi(x, 300), [[0, D.X]], 60)), `${ch} O hụt ở khoảng cách ${x}`);
  for (const nhay of [6, 12, 18]) { const S = moi(500, 300); danh(S, [], nhay, D.U); assert(cine(danh(S, [[0, D.X]], 60)), 'O phải bắt được đối thủ đang nhảy'); }
  for (const x of [120, 170]) for (const [ten, nut, en] of [['I', D.C, 100], ['O', D.X, 300]]) {
    assert(cine(danh(moi(x, en), [[0, D.A], [12, nut]], 90)), `${ch} J nối ${ten} hụt`);
    assert(cine(danh(moi(x, en), [[0, D.A], [13, D.A], [27, D.A], [44, nut]], 130)), `${ch} J J J nối ${ten} hụt`);
    assert(cine(danh(moi(x, en), [[0, D.A], [13, D.D | D.A], [29, nut]], 120)), `${ch} hất nối ${ten} hụt`);
    assert(cine(danh(moi(x, en + 50), [[0, D.B], [32, nut]], 120)) , `${ch} U nối ${ten} hụt`);
  }
  for (const un of [0, 1]) { const S = moi(150, 50); S.f[0].un = un; assert(danh(S, [[0, D.A], [12, D.B]], 100).filter(e => e.k === 'hit').length === 2, `${ch} J nối U${un + 1} hụt`); }
  { const ev = danh(moi(150, 0), [[0, D.A], [13, D.A], [29, D.D | D.A], [44, D.U, 12], [59, D.A]], 110), h = ev.filter(e => e.k === 'hit').length; assert(h >= 4, `${ch} J J S+J W J chỉ trúng ${h}`); }
  { const ev = danh(moi(420, 0), [[0, D.R | D.DASH], [8, D.A]], 60); assert(ev.some(e => e.k === 'move' && e.m === 'da') && ev.some(e => e.k === 'hit'), 'lướt + J phải trúng'); }
  { const S = moi(200, 100); danh(S, [], 4, D.D); const ev = danh(S, [[0, D.C]], 70, D.D); assert(ev.some(e => e.k === 'break') && !cine(ev) && S.f[0].en === 50, 'I đánh vào thế đỡ: phá đỡ, trả nửa thanh'); }
  { const S = moi(400, 300); danh(S, [], 4, D.D); const ev = danh(S, [[0, D.X]], 100, D.D); assert(ev.some(e => e.k === 'guard') && S.f[0].en === 100, 'O bị đỡ: trả lại 1 thanh'); }
}
console.log('đạt: I, O dễ trúng, các nhánh combo');

/* Đủ 14 nhân vật: mọi đòn chạm được trong tầm, J nối U I O chắc chắn trúng, tua lại khớp, không ai quá mạnh hay quá yếu. */
{
  const C = Object.keys(D.MOVES); assert.strictEqual(C.length, 14);
  for (const ch of C) for (const kia of ['levi', 'yeti']) {
    const M = D.MOVES[ch], moi = (x, en) => { const S = D.create(ch, kia); S.f[0].x = -x / 2; S.f[1].x = x / 2; S.f[0].en = en; return S; };
    const chay = (S, n, bam, giu) => { const ev = []; for (let t = 0; t < n; t++) D.step(S, bam(S, t), giu || 0, ev); return ev; };
    const cine = ev => ev.some(e => e.k === 'cine'), hit = ev => ev.filter(e => e.k === 'hit').length;
    for (const [nut, en, k] of [[D.C, 100, 'c'], [D.X, 300, 'u']]) for (const x of [110, 200, 300, 420, 520]) assert(cine(chay(moi(x, en), 100, (S, t) => t < 3 ? nut : 0)), `${ch} ${k} hụt ở ${x}`);
    for (const un of [0, 1]) for (const x of [120, 220, 330]) { const S = moi(x, 50); S.f[0].un = un; assert(hit(chay(S, 110, (S, t) => t < 3 ? D.B : 0)) === 1, `${ch} U${un + 1} hụt ở ${x}`); }
    /* bấm nối ngay khi cú trước trúng */
    const noi = (truoc, nut, en) => { const S = moi(140, en); let i = 0, giu = 0; return chay(S, 260, S => { const f = S.f[0]; if (S.cine) return 0; if (giu > 0) { giu--; return i ? [...truoc, nut][i - 1] : 0; } if (i === 0 || (i <= truoc.length && f.st === 'atk' && f.hit === 1 && f.t >= M[f.mv].e)) { i++; giu = 2; return [...truoc, nut][i - 1]; } return 0; }); };
    for (const [nut, en] of [[D.C, 100], [D.X, 300]]) for (const tr of [[D.A], [D.A, D.A], [D.A, D.A, D.A], [D.A, D.D | D.A], [D.B]]) assert(cine(noi(tr, nut, en + (tr[0] === D.B ? 50 : 0))), `${ch} ${tr.length} cú (${tr}) nối ${nut === D.C ? 'I' : 'O'} hụt`);
    const S = moi(300, 300); chay(S, 6, () => 0, D.D); const ev = chay(S, 110, (S, t) => t < 3 ? D.X : 0, D.D); assert(ev.some(e => e.k === 'guard') && !cine(ev), `${ch} O phải đỡ được`);
    for (const q of [D.CINE[ch].c, D.CINE[ch].u]) assert(q.hit.every(h => h[0] < q.d), ch);
  }
  const W = {}, T = {}; for (const c of C) W[c] = T[c] = 0;
  for (const a of C) for (const b of C) if (a !== b) for (let m = 0; m < 12; m++) {
    const S = D.create(a, b), x = D.bot(0, rnd(m * 7 + a.length * 31 + b.charCodeAt(0))), y = D.bot(1, rnd(m * 13 + 5 + b.length * 17 + a.charCodeAt(1))), I = [];
    while (!S.over && S.t < 60 * 240) { const p = x(S), q = y(S); I.push([p, q]); D.step(S, p, q, []); }
    assert(S.over, `${a} đấu ${b} không kết thúc`); T[a]++; T[b]++; W[S.win ? b : a]++;
    if (m === 0) { let Q = D.create(a, b); for (let i = 0; i < I.length; i++) { if (i % 9 === 0) { const K = D.clone(Q); for (let j = 0; j < 8; j++) D.step(K, I[i][0], 0, []); } D.step(Q, I[i][0], I[i][1], []); } assert.strictEqual(D.sum(Q), D.sum(S), `${a} đấu ${b}: tua lại lệch`); }
  }
  const tl = C.map(c => [c, Math.round(W[c] / T[c] * 100)]); for (const [c, v] of tl) assert(v > 36 && v < 64, `${c} thắng ${v}%: mất cân bằng`);
  console.log('đạt: 14 nhân vật, tỉ lệ thắng ' + tl.map(x => x.join(' ')).join(', '));
}

/* Đổi người: J trúng rồi K là người mới chắc chắn đánh trúng, I đang diễn bấm K thì nối tiếp, hết cả đội mới thua, tua lại khớp. */
{
  const C = Object.keys(D.MOVES); let hut = 0;
  for (const c of C) for (const d of C) {
    if (c === d) continue; let S = D.create([c, d], 'levi'), L = []; S.f[0].x = -80; S.f[1].x = 80; S.f[0].en = 50;
    for (let t = 0; t < 100; t++) { const ev = []; D.step(S, t < 3 ? D.A : t >= 14 && t < 17 ? D.K : t >= 40 && t < 43 ? D.B : 0, 0, ev); for (const e of ev) if (e.k === 'hit' || e.k === 'doi') L.push(e.k); }
    if (L.slice(0, 4).join() !== 'hit,doi,hit,hit') hut++; assert.strictEqual(S.f[0].ch, d);
    S = D.create([c, d], 'levi'); L = []; S.f[0].x = -80; S.f[1].x = 80; S.f[0].en = 250; for (let t = 0; t < 420; t++) { const ev = []; D.step(S, t < 3 ? D.A : t >= 12 && t < 15 ? D.C : S.cine && S.cine.t === 100 ? D.K : 0, 0, ev); for (const e of ev) if (['hit', 'doi', 'cine'].includes(e.k)) L.push(e.k); }
    if (L.slice(-3).join() !== 'cine,doi,hit') hut++;
  }
  assert.strictEqual(hut, 0, 'nối đòn bằng đổi người bị hụt ' + hut + ' lần');
  { const S = D.create(['levi', 'vexor'], 'yeti'); D.step(S, D.K, 0, []); assert(S.f[0].ch === 'vexor' && S.f[0].dc > 0); for (let t = 0; t < 30; t++) D.step(S, t % 2 ? D.K : 0, 0, []); assert.strictEqual(S.f[0].ch, 'vexor', 'phải chờ mới đổi tiếp được'); for (let t = 0; t < 200; t++) D.step(S, 0, 0, []); D.step(S, D.K, 0, []); assert.strictEqual(S.f[0].ch, 'levi', 'đổi qua đổi lại được'); }
  for (const n of [2, 3]) for (let m = 0; m < 30; m++) {
    const T = i => [0, 1, 2].slice(0, n).map(j => C[(m * 3 + i * 7 + j * 5) % C.length]), S = D.create(T(0), T(1)), a = D.bot(0, rnd(m * 7 + 1)), b = D.bot(1, rnd(m * 9 + 4)), I = []; while (!S.over && S.t < 60 * 400) { const x = a(S), y = b(S); I.push([x, y]); D.step(S, x, y, []); }
    assert(S.over && S.f[1 - S.win].mau.every(h => h <= 0), 'phải hạ hết cả đội'); const Q = D.create(T(0), T(1)); I.forEach(([x, y], i) => { if (i % 9 === 0) { const K = D.clone(Q); for (let j = 0; j < 8; j++) D.step(K, x, D.K, []); } D.step(Q, x, y, []); }); assert.strictEqual(D.sum(Q), D.sum(S), 'tua lại ra kết quả khác');
  }
  console.log('đạt: đổi nhân vật, đội 2 và 3 người');
}
