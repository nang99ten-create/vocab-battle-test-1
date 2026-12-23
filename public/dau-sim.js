/* ĐỐI KHÁNG: luật đánh (không vẽ gì). Dùng chung cho trình duyệt và tools/tests/dau-sim-test.cjs.
 *
 * Chạy 60 nhịp mỗi giây. Cùng trạng thái + cùng nút bấm => cùng kết quả trên mọi máy, nên chơi online chỉ cần
 * gửi nút bấm cho nhau. Vì vậy trong file này KHÔNG dùng Math.random, Date, Math.sin/cos/pow.
 * Trạng thái S chỉ gồm số và chuỗi để chép nhanh (clone) khi phải tua lại vì nút của đối thủ tới trễ.
 *
 * Tọa độ: x tính từ giữa sân (sang phải dương), y là độ cao so với mặt đất. Nhân vật cao khoảng 330.
 */
(function (root) {
  'use strict';
  const L = 1, R = 2, U = 4, D = 8, A = 16, B = 32, C = 64, X = 128, DASH = 256, K = 512;
  const WALL = 860, HP = 1000, BAR = 100, EN = 3 * BAR;   // 3 thanh năng lượng, mỗi thanh 100

  /* ĐỔI NGƯỜI (nút K): mỗi bên có đội 1 đến 3 nhân vật, một người đánh, những người kia chờ ở ngoài. Máu và điểm kỹ năng riêng từng người, năng lượng chung cả đội.
   * - Đang rảnh: người mới lao vào thay chỗ. Giữ S + K: gọi người kia (khi đội có 3).
   * - Đòn vừa trúng (hoặc bấm trong lúc liên kích I đang diễn): đối thủ bị ghìm lại, người mới lao vào bằng đòn lướt, chắc chắn trúng, rồi nối tiếp J, U, I, O.
   *   Chuỗi cú được lùi lại 5 nên đánh nối dài hơn một người. Mỗi lần đổi phải chờ DOI nhịp mới đổi tiếp.
   * - Người ra ngoài nghỉ hồi dần 40% số máu vừa mất trong lượt đó (phần đỏ nhạt trên thanh máu nhỏ), nên đổi qua đổi lại có lợi.
   * - Đang bị đánh thì không đổi được. Người đang đánh gục thì người kế tiếp tự vào; hết người mới thua. */
  const DOI = 150;
  /* Nút: A = J (đánh tay chân), B = U (đánh thường của chế độ từ vựng, luân phiên 2 kiểu n1, n2), C = I (liên kích), X = O (kết liễu).
   * Đòn: s = nhịp bắt đầu trúng, e = nhịp hết trúng, d = cả đòn; rx = tầm với; h = [thấp, cao] vùng trúng;
   * dm = sát thương; en = năng lượng nhận khi trúng; cost = năng lượng tốn; st = choáng; kb = đẩy lùi (âm = kéo lại);
   * up = hất lên; go = [từ, đến, tốc độ] lao tới, tự dừng khi áp sát; arm = [từ, đến] có giáp (ăn một đòn vẫn ra chiêu);
   * inv = số nhịp đầu không bị đánh trúng; brk = đánh vào thế đỡ thì phá đỡ.
   * Nhánh combo: J J J | J, J, S+J (hất, l1) rồi W nhảy theo J (ja) | lướt + J (da) | sau MỌI cú trúng có thể nối U, I, O:
   * đối thủ bị ghìm lại (hd) tới khi đòn nối chạm, nên đã trúng thì U I O nối chắc chắn ăn. */
  const U1 = BAR / 2;
  const MOVES = {
    levi: {
      a1: { s: 6, e: 9, d: 19, rx: 190, h: [90, 330], dm: 30, en: 18, st: 17, kb: 5, next: 'a2', go: [2, 7, 5] },
      a2: { s: 7, e: 10, d: 21, rx: 200, h: [60, 330], dm: 34, en: 20, st: 19, kb: 5, next: 'a3', go: [2, 8, 6] },
      a3: { s: 10, e: 14, d: 32, rx: 235, h: [60, 330], dm: 50, en: 34, st: 26, kb: 11, up: 9, go: [3, 11, 7] },
      l1: { s: 8, e: 12, d: 30, rx: 210, h: [0, 420], dm: 40, en: 24, st: 30, kb: 3, up: 16, go: [3, 9, 6] },
      da: { s: 5, e: 13, d: 31, rx: 215, h: [20, 330], dm: 44, en: 24, st: 26, kb: 7, go: [0, 11, 13] },
      ja: { s: 6, e: 18, d: 26, rx: 190, h: [-90, 300], dm: 42, en: 24, st: 20, kb: 6 },
      n1: { s: 22, e: 26, d: 58, rx: 430, h: [50, 330], dm: 95, en: 14, st: 30, kb: 13, cost: U1, go: [14, 22, 5] },
      n2: { s: 27, e: 27, d: 60, shot: { v: 17, w: 200, y: 195, hh: 110, dm: 100, en: 14, st: 32, kb: 14, life: 100 }, cost: U1 },
      c: { s: 6, e: 26, d: 46, rx: 200, h: [0, 520], cine: 'c', cost: BAR, back: BAR / 2, go: [5, 25, 20], arm: [2, 26], brk: 1 },
      u: { s: 20, e: 40, d: 72, rx: 1150, h: [0, 620], cine: 'u', cost: EN, back: BAR, chip: 90, inv: 22 }
    },
    vexor: {
      a1: { s: 6, e: 9, d: 19, rx: 190, h: [90, 330], dm: 30, en: 18, st: 17, kb: 5, next: 'a2', go: [2, 7, 5] },
      a2: { s: 7, e: 10, d: 21, rx: 210, h: [60, 330], dm: 36, en: 20, st: 19, kb: 5, next: 'a3', go: [2, 8, 6] },
      a3: { s: 10, e: 14, d: 32, rx: 225, h: [60, 330], dm: 54, en: 34, st: 26, kb: 11, up: 9, go: [3, 12, 7] },
      l1: { s: 9, e: 14, d: 32, rx: 225, h: [0, 440], dm: 42, en: 24, st: 30, kb: 3, up: 16, go: [3, 10, 5] },
      da: { s: 6, e: 14, d: 32, rx: 230, h: [20, 330], dm: 46, en: 24, st: 26, kb: 7, go: [0, 12, 12] },
      ja: { s: 6, e: 18, d: 26, rx: 190, h: [-90, 300], dm: 42, en: 24, st: 20, kb: 6 },
      n1: { s: 17, e: 20, d: 58, rx: 620, h: [0, 130], dm: 92, en: 14, st: 40, kb: -13, cost: U1 },
      n2: { s: 27, e: 32, d: 62, rx: 350, h: [40, 330], dm: 104, en: 14, st: 30, kb: 13, up: 8, cost: U1, go: [10, 26, 9] },
      c: { s: 7, e: 27, d: 47, rx: 205, h: [0, 520], cine: 'c', cost: BAR, back: BAR / 2, go: [6, 26, 19], arm: [2, 27], brk: 1 },
      u: { s: 20, e: 40, d: 72, rx: 1150, h: [0, 620], cine: 'u', cost: EN, back: BAR, chip: 90, inv: 22 }
    }
  };
  /* Đoạn diễn khi liên kích / kết liễu trúng đích: d = độ dài, hit = [[nhịp, sát thương], ...], x = đối thủ ngã cách bao xa */
  const CINE = {
    levi: { c: { d: 158, x: 250, hit: [[8, 28], [26, 28], [45, 34], [70, 40], [112, 80]] }, u: { d: 318, x: 330, hit: [[104, 70], [128, 45], [150, 45], [172, 45], [232, 105], [262, 130]] } },
    vexor: { c: { d: 164, x: 240, hit: [[10, 28], [34, 30], [62, 30], [88, 38], [120, 84]] }, u: { d: 330, x: 300, hit: [[112, 40], [128, 40], [146, 45], [168, 45], [188, 55], [256, 215]] } }
  };
  const SPEED = { levi: [5.4, 4.2], vexor: [5.2, 4.4] };
  /* 12 nhân vật còn lại: số đo nằm chung với dáng và hiệu ứng trong dau-nv.js */
  const NV = root.DAUNV || (typeof require === 'function' ? require('./dau-nv.js') : {});
  for (const c in NV) {
    MOVES[c] = NV[c].mv; CINE[c] = NV[c].cine; SPEED[c] = NV[c].toc;
    for (const k of ['c', 'u']) { const m = NV[c].mv[k]; if (m.shot) m.shot.life = Math.min(m.shot.life, m.d - m.s - 2); }   // đạn của I phải bay xong trước khi hết đòn
  }
  /* KỸ NĂNG RIÊNG, đếm bằng no (điểm của mình), dau (dấu trên người đối thủ), cham (nhịp bị chậm), dot (nhịp bị rỉ máu):
   * macda: mỗi lần gọi thú trúng +1, đủ 4 thì U kế mạnh gấp rưỡi. selina: U trúng +1 lông vũ, I nổ hết. yeti: 4 cú làm chậm. nyxaria: đánh từ xa hồi thêm năng lượng, U rỉ máu.
   * richter: U cát lún làm chậm. ariael: đủ 6 chữ thì nổ. amanzo: U gài nấm trên sân. zhalech: lướt đánh phá đỡ, lướt liên tục. hurri: tích vết cắt, S+J hoặc I bung ra.
   * caelor: tên trúng 3 lần thì choáng lâu. cinder: 5 cú thì J3 kế phá đỡ, gần gấp đôi. volhaad: hất ngã 3 lần thì hồi máu. levi: U đánh dấu, I ăn thêm. vexor: chỉ buộc chân thì I với tới từ xa. */
  const MAXNO = { macda: 4, selina: 3, yeti: 4, ariael: 6, hurri: 6, caelor: 3, cinder: 5, volhaad: 3, levi: 1, vexor: 1 };

  function fighter(ch, x, d) {
    return { ch, x, y: 0, vx: 0, vy: 0, d, hp: HP, en: 0, un: 0, st: 'idle', t: 0, mv: '', hit: 0, inv: 0, stun: 0, pv: 0, bf: 0, bt: 0, air: 0, cn: 0, cd: 0, kd: 0, hd: 0, ar: 0, no: 0, cham: 0, dot: 0, k: 0, dc: 0, dq: 0, dt: 0, ds: [ch], mau: [HP], diem: [0], hoi: [HP], mv0: HP };
  }
  /* o: { hp: máu mỗi người, dm: sát thương tính theo % }. Hai máy phải nhận cùng một o thì trận mới khớp */
  /* c0, c1: tên nhân vật, hoặc danh sách 1 đến 3 người, người đầu ra trước */
  function create(c0, c1, o) {
    const D0 = [].concat(c0), D1 = [].concat(c1); c0 = D0[0]; c1 = D1[0];
    const hpm = Math.max(200, Math.min(5000, Math.round((o && o.hp) || HP))), S = { t: 0, n: 0, hpm, dm: Math.max(10, Math.min(500, Math.round((o && o.dm) || 100))) / 100, fz: 0, over: 0, win: -1, cine: null, f: [fighter(c0, -230, 1), fighter(c1, 230, -1)], pr: [] };
    S.f.forEach((f, i) => { f.ds = i ? D1 : D0; f.hp = hpm; f.mau = f.ds.map(() => hpm); f.diem = f.ds.map(() => 0); f.hoi = f.ds.map(() => hpm); f.mv0 = hpm; }); return S;
  }
  function clone(S) {
    return { t: S.t, n: S.n, hpm: S.hpm, dm: S.dm, fz: S.fz, over: S.over, win: S.win, cine: S.cine && { ...S.cine }, f: S.f.map(f => ({ ...f, mau: f.mau.slice(), diem: f.diem.slice(), hoi: f.hoi.slice() })), pr: S.pr.map(p => ({ ...p })) };
  }
  const go = (f, st, mv) => { f.st = st; f.t = 0; f.mv = mv || ''; f.hit = 0; f.ar = 0; };
  const free = f => f.st === 'idle' || f.st === 'walk' || f.st === 'block';
  const abs = v => v < 0 ? -v : v;

  const con = f => f.ds.some((_, j) => j !== f.k && f.mau[j] > 0);                  // còn người để vào thay
  function ke(f, nguoc) { const n = f.ds.length; for (let q = 1; q < n; q++) { const j = (f.k + (nguoc ? n - q : q)) % n; if (f.mau[j] > 0) return j; } return -1; }
  function thay(S, i, j, ev, kieu) {                // đưa người thứ j vào, giữ nguyên chỗ đứng; kieu: 0 đổi thường, 1 đổi nối combo, 2 người trước đã gục
    const f = S.f[i]; ev.push({ k: 'doi', i, ch: f.ch, vao: f.ds[j], x: f.x, y: f.y, d: f.d, c: kieu });
    f.mau[f.k] = f.hp; f.hoi[f.k] = f.hp > 0 ? f.hp + Math.max(0, Math.round((f.mv0 - f.hp) * .4)) : 0; f.diem[f.k] = f.no; f.k = j; f.ch = f.ds[j]; f.hp = f.mv0 = f.mau[j]; f.no = f.diem[j]; f.un = 0; f.cham = f.dot = 0; f.bf = 0; f.bt = 0; f.cn = 0; f.kd = 0; f.hd = 0; f.stun = 0; f.dc = DOI;
  }
  function doiThuong(S, i, j, ev, chet) {
    const f = S.f[i], g = S.f[1 - i]; f.d = g.x >= f.x ? 1 : -1; if (chet) f.x = abs(f.x - f.d * 260) < WALL ? f.x - f.d * 260 : f.x; else f.x = Math.max(-WALL, Math.min(WALL, f.x - f.d * 90));
    thay(S, i, j, ev, chet ? 2 : 0); f.y = f.vy = 0; go(f, 'dash'); f.t = 4; f.vx = f.d * (chet ? 13 : 10); f.inv = chet ? 50 : 16; f.cd = 20;
  }
  function doiNoi(S, i, j, ev) {                    // đang trúng đòn: người mới lao vào sau lưng người cũ bằng đòn lướt, đối thủ bị ghìm chờ
    const f = S.f[i], g = S.f[1 - i], d = g.x >= f.x ? 1 : -1; thay(S, i, j, ev, 1); f.x = Math.max(-WALL, Math.min(WALL, g.x - d * 230)); f.y = f.vy = f.vx = 0; f.d = d; f.inv = 14; g.cn = Math.max(1, g.cn - 5); noi(S, i, 'da', ev);
  }
  function attack(f, k) {
    if (k === 'n') k = f.un ? 'n2' : 'n1';
    const m = MOVES[f.ch][k];
    if (m.cost) { if (f.en < m.cost) return false; f.en -= m.cost; }
    if (k === 'n1' || k === 'n2') f.un = 1 - f.un;
    go(f, 'atk', k); f.vx = 0; f.ar = m.arm ? 1 : 0; if (m.inv) f.inv = m.inv; return true;
  }
  function wantMove(f, inp) {                       // nút vừa bấm -> đòn
    const p = inp & ~f.pv;
    let k = p & X ? 'u' : p & C ? 'c' : p & B ? 'n' : p & A ? (inp & D ? 'l1' : 'a1') : p & DASH ? 'dash' : '';
    if (p & K && f.ds.length > 1) { f.dq = inp & D ? 2 : 1; f.dt = 18; } else if (f.dt > 0) f.dt--;
    if (k) { f.bf = k; f.bt = k === 'c' || k === 'u' || k === 'n' ? 16 : 10; } else if (f.bt > 0 && --f.bt === 0) f.bf = 0;
  }
  function hurt(S, i, o, m, ev, mv) {                   // f[i] trúng đòn m của f[o]; trả về 1 nếu trúng, 2 nếu đỡ được
    const f = S.f[i], g = S.f[o];
    if (f.inv > 0 || f.st === 'down' || f.st === 'dead' || f.st === 'cine') return 0;
    if (m.vat && f.st === 'dash') return 0;         // đòn tóm: đỡ không được, phải lướt hoặc đánh chặn
    const dir = f.x >= g.x ? 1 : -1, ch = g.ch, U = mv === 'n1' || mv === 'n2'; let no = 1, choang = 0;
    if (ch === 'cinder' && mv === 'a3' && g.no >= 5) { m = { ...m, brk: 1 }; no = 1.8; g.no = 0; ev.push({ k: 'rieng', i: o }); }
    if (f.st === 'block' && f.d === -dir && !m.vat) {
      if (m.brk) {                                  // I phá đỡ: không ăn trọn chiêu nhưng đối thủ loạng choạng, người đánh rảnh tay trước
        const pd = Math.max(1, Math.round(45 * S.dm)); f.hp = Math.max(1, f.hp - pd); go(f, 'hit'); f.stun = 30; f.kd = 0; f.hd = 0; f.vx = dir * 7; f.cn = 1; if (m.d) { g.t = Math.max(g.t, m.d - 12); g.vx = 0; }
        S.fz = 6; ev.push({ k: 'break', i, o, dm: pd }); return 2;
      }
      const chip = Math.max(1, Math.round((m.chip || (m.dm || 30) * .12) * S.dm));
      f.hp = Math.max(1, f.hp - chip); f.vx = dir * (m.kb || 8) * .8; f.stun = 10; f.t = 0;
      S.fz = 3; ev.push({ k: 'guard', i, o, dm: chip }); return 2;
    }
    if (m.cine && (g.st === 'hit' || g.st === 'down' || g.st === 'dead')) m = { dm: 80, kb: 10, st: 28, up: 9 };   // đạn I tới nơi nhưng người bắn đã bị đánh: chỉ còn là một cú thường
    if (m.cine) {
      let b = 0; if (m.cine === 'c' && g.no) { b = ch === 'selina' ? g.no * 18 : ch === 'hurri' ? g.no * 7 : ch === 'levi' ? 40 : 0; if (b || ch === 'vexor') g.no = 0; }
      S.cine = { o, k: m.cine, t: 0, x: g.x, d: dir, vx: (f.x - g.x) * dir, vy: f.y, b }; f.hd = g.hd = 0; g.d = dir; f.d = -dir;
      go(g, 'cine'); go(f, 'cine'); f.vx = f.vy = g.vx = g.vy = 0; g.y = 0; S.pr = [];
      ev.push({ k: 'cine', i, o, c: m.cine }); return 1;
    }
    if (f.ar > 0 && f.st === 'atk' && f.t >= MOVES[f.ch][f.mv].arm[0] && f.t <= MOVES[f.ch][f.mv].arm[1]) {   // đang lao I: ăn một đòn, đòn vẫn ra
      f.ar = 0; const d = Math.max(1, Math.round(m.dm * .6 * S.dm)); f.hp = Math.max(1, f.hp - d); S.fz = 4; ev.push({ k: 'armor', i, o, dm: d }); return 1;
    }
    if (f.st === 'hit' && f.cn >= 9) return 0;      // chuỗi tối đa 9 cú, không khóa đối thủ mãi
    f.cn = f.st === 'hit' ? f.cn + 1 : 1; f.hd = 0;
    if (ch === 'macda') { if (U && g.no >= 4) { no = 1.5; g.no = 0; ev.push({ k: 'rieng', i: o }); } else if (U || mv === 'a3' || mv === 'l1') g.no++; if (g.no > 4) g.no = 4; }
    else if (ch === 'selina') { if (U && g.no < 3) g.no++; }
    else if (ch === 'yeti') { if (++g.no >= 4) { g.no = 0; f.cham = 180; ev.push({ k: 'rieng', i: o }); } }
    else if (ch === 'nyxaria') { if (abs(f.x - g.x) > 190) g.en = Math.min(EN, g.en + 8); if (U) f.dot = 120; }
    else if (ch === 'richter') { if (mv === 'n1') f.cham = 150; }
    else if (ch === 'ariael') { if (++g.no >= 6) { g.no = 0; no = 1 + 55 / m.dm; ev.push({ k: 'rieng', i: o }); } }
    else if (ch === 'hurri') { if (mv === 'l1' && g.no) { no = 1 + g.no * 8 / m.dm; g.no = 0; ev.push({ k: 'rieng', i: o }); } else if (g.no < 6) g.no++; }
    else if (ch === 'caelor') { if (U || mv === 'a3' || mv === 'da') if (++g.no >= 3) { g.no = 0; choang = 14; no = 1.3; ev.push({ k: 'rieng', i: o }); } }
    else if (ch === 'cinder') { if (no === 1 && g.no < 5) g.no++; }
    else if (ch === 'volhaad') { if (m.up && ++g.no >= 3) { g.no = 0; g.hp = Math.min(S.hpm, g.hp + Math.round(S.hpm * .06)); ev.push({ k: 'rieng', i: o }); } }
    else if (ch === 'levi') { if (U) g.no = 1; } else if (ch === 'vexor') { if (mv === 'n1') g.no = 1; }
    const dm = Math.max(1, Math.round(Math.max(6, no * m.dm * (f.cn > 6 ? .5 : f.cn > 3 ? .7 : 1)) * S.dm));
    f.hp = Math.max(0, f.hp - dm); f.d = -dir; f.vx = dir * m.kb; f.stun = m.st + choang;
    go(f, 'hit'); f.kd = 0;
    if (m.up || f.y > 0 || f.hp <= 0) { f.vy = m.up || 7; f.y = Math.max(f.y, 1); f.kd = 1; }
    g.en = Math.min(EN, g.en + (m.en || 0));   // chỉ đánh trúng mới tăng năng lượng
    S.fz = m.up ? 6 : 4;
    ev.push({ k: 'hit', i, o, dm, big: m.up ? 1 : 0, n: f.cn, x: f.x, y: f.y }); return 1;
  }

  function stepCine(S, ev) {
    const c = S.cine, a = S.f[c.o], v = S.f[1 - c.o], q = CINE[a.ch][c.k];
    c.t++; a.t++; v.t++;
    for (const [t, dm0] of q.hit) if (c.t === t) { const cuoi = t === q.hit[q.hit.length - 1][0], dm = Math.max(1, Math.round((dm0 + (cuoi ? c.b : 0)) * S.dm)); v.hp = Math.max(0, v.hp - dm); ev.push({ k: 'chit', i: 1 - c.o, o: c.o, dm, c: c.k, last: cuoi ? 1 : 0 }); }
    if (c.t < q.d) return;
    const nd = c.dq && c.k === 'c' && v.hp > 0 && a.dc <= 0 ? ke(a, c.dq === 2) : -1;
    const x = Math.max(-WALL, Math.min(WALL, c.x + c.d * q.x));
    v.x = x; v.y = 0; a.x = Math.max(-WALL, Math.min(WALL, c.x)); a.y = 0;
    if (c.k === 'c') a.en = Math.min(EN, a.en + 20);
    go(a, 'idle'); go(v, v.hp > 0 ? 'down' : 'dead'); v.kd = 0; v.inv = 60; S.cine = null;
    if (v.hp <= 0) return ha(S, 1 - c.o, ev);
    if (nd >= 0) { v.inv = 0; go(v, 'hit'); v.y = 60; v.vy = 6; v.vx = 0; v.kd = 1; v.stun = 30; v.cn = 8; doiNoi(S, c.o, nd, ev); }   // bấm đổi trong lúc liên kích đang diễn: đối thủ bị hất lên, người mới lao vào đánh tiếp
  }
  function ha(S, i, ev) {                           // người đang đánh của bên i vừa gục
    const f = S.f[i]; f.mau[f.k] = 0; if (S.over) return; if (con(f)) { ev.push({ k: 'guc', i }); return; }
    S.over = 1; S.win = 1 - i; ev.push({ k: 'ko', o: 1 - i });
  }

  function noi(S, i, k, ev) {                       // đang trúng đòn thì nối đòn k; ghìm đối thủ tới khi đòn k chạm
    const f = S.f[i], g = S.f[1 - i]; f.bf = 0; f.bt = 0;
    f.d = g.x >= f.x ? 1 : -1;
    if (!attack(f, k)) { ev.push({ k: 'noen', i }); return; }
    const m = MOVES[f.ch][f.mv]; ev.push({ k: 'move', i, m: f.mv, n: 1 });
    if (g.st === 'hit' && g.cn < 9) g.hd = m.s + 6 + (m.shot ? (m.shot.v ? Math.ceil(abs(g.x - f.x) / m.shot.v) : 4) : m.go ? 10 : 0);
  }
  function stepF(S, i, inp, ev) {
    const f = S.f[i], g = S.f[1 - i], tl = f.cham > 0 ? .58 : 1, run = SPEED[f.ch][0] * tl, back = SPEED[f.ch][1] * tl;
    if (f.cham > 0) f.cham--; if (f.dot > 0) { f.dot--; if (f.dot % 20 === 0 && f.hp > 1) f.hp = Math.max(1, f.hp - Math.max(1, Math.round(5 * S.dm))); }
    f.t++; if (f.inv > 0) f.inv--; if (f.cd > 0) f.cd--; if (f.dc > 0) f.dc--;
    wantMove(f, inp);
    if (S.over && f.st !== 'dead' && f.st !== 'hit' && f.st !== 'down' && f.y === 0) { if (f.st !== 'win') go(f, 'win'); f.vx = 0; f.pv = inp; return; }
    const m = f.st === 'atk' ? MOVES[f.ch][f.mv] : null;

    if (f.dt > 0 && f.dc <= 0 && f.y <= 0 && !S.over) {
      const j = ke(f, f.dq === 2);
      if (j < 0) f.dt = 0;
      else if (m && f.hit === 1 && f.t >= m.s + 3 && g.st === 'hit' && g.hp > 0) { f.dt = 0; doiNoi(S, i, j, ev); f.pv = inp; return; }
      else if (free(f) && f.stun <= 0) { f.dt = 0; doiThuong(S, i, j, ev, 0); f.pv = inp; return; }
    }
    if (free(f) || f.st === 'jump') {
      if (f.st !== 'jump' && f.stun <= 0) f.d = g.x >= f.x ? 1 : -1;
      if (f.st === 'block' && f.stun > 0) { f.stun--; f.vx *= .82; }
      else if (f.bf === 'dash' && f.cd <= 0) {
        const dir = inp & L ? -1 : inp & R ? 1 : f.d;
        if (f.st !== 'jump' || !f.air) { if (f.st === 'jump') { f.air = 1; f.vy = 2; } go(f, 'dash'); f.vx = dir * 17; f.kd = dir === f.d ? 0 : 1; f.cd = f.ch === 'zhalech' ? 18 : 26; f.bf = 0; f.bt = 0; ev.push({ k: 'dash', i }); }
      } else if (f.bf && f.bf !== 'dash') {
        const k = f.bf;
        if (f.st === 'jump') { if (k === 'a1') { go(f, 'atk', 'ja'); f.bf = 0; f.bt = 0; } }
        else if (attack(f, k)) { f.bf = 0; f.bt = 0; ev.push({ k: 'move', i, m: f.mv }); }
        else { ev.push({ k: 'noen', i }); f.bf = 0; f.bt = 0; }
      } else if (f.st !== 'jump') {
        if (inp & D) { if (f.st !== 'block') go(f, 'block'); f.vx = 0; }
        else if (inp & U) { go(f, 'jump'); f.vy = 19; f.y = 1; f.air = 0; f.vx = inp & L ? -run : inp & R ? run : 0; ev.push({ k: 'jump', i }); }
        else if (inp & (L | R) && (inp & (L | R)) !== (L | R)) { const s = inp & R ? 1 : -1; if (f.st !== 'walk') go(f, 'walk'); f.vx = s * (s === f.d ? run : back); }
        else { if (f.st !== 'idle') go(f, 'idle'); f.vx = 0; }
      } else if (inp & (L | R)) { const s = inp & R ? 1 : -1; f.vx += s * .35; if (f.vx > run) f.vx = run; if (f.vx < -run) f.vx = -run; }
    } else if (f.st === 'dash') {
      f.vx *= .92;
      if (f.t >= 15) { go(f, f.y > 0 ? 'jump' : 'idle'); f.vx *= .3; }
      else if (f.t > 4 && f.bf && f.bf !== 'dash' && f.y <= 0) { const k = f.bf === 'a1' && !f.kd ? 'da' : f.bf; f.d = g.x >= f.x ? 1 : -1; if (attack(f, k)) ev.push({ k: 'move', i, m: f.mv }); else ev.push({ k: 'noen', i }); f.bf = 0; f.bt = 0; }
    } else if (m) {
      if (m.go && f.t >= m.go[0] && f.t <= m.go[1] && !(f.hit && f.mv !== 'c')) f.vx = (g.x - f.x) * f.d < 125 ? 0 : f.d * m.go[2]; else if (f.y <= 0) f.vx *= .72;
      if (m.lui && f.t >= m.lui[0] && f.t <= m.lui[1]) f.vx = -f.d * m.lui[2];
      if (m.tp && f.t === m.tp[0] && (g.x - f.x) * f.d < m.tp[1]) { const nx = g.x + f.d * 120; if (nx <= WALL && nx >= -WALL) { f.x = nx; f.d = -f.d; } else f.x = g.x - f.d * 120; f.vx = 0; }
      if (m.shot && f.t === m.s) { const gan = !m.shot.v && (g.x - f.x) * f.d > 60 && (g.x - f.x) * f.d < (g.st === 'hit' ? 420 : m.shot.dx); S.pr.push({ id: ++S.n, o: i, ch: f.ch, mv: f.mv, x: gan ? g.x : f.x + f.d * (m.shot.dx || 90), dd: f.d, y: m.shot.y, v: f.d * m.shot.v, t: 0 }); ev.push({ k: 'shot', i }); }
      if (m.rx && !f.hit && f.t >= m.s && f.t <= m.e) {
        const dx = (g.x - f.x) * f.d, y0 = f.y + m.h[0], y1 = f.y + m.h[1];
        if (dx > -40 && dx < (f.ch === 'vexor' && f.mv === 'c' && f.no ? 1200 : m.rx) && g.y + 300 > y0 && g.y < y1) { const r = hurt(S, 1 - i, i, m, ev, f.mv); if (r) f.hit = r; if (S.cine) return; }
      }
      if (f.hit === 1 && f.t >= m.e + 2 && f.y <= 0 && (f.mv === 'a1' || f.mv === 'a2') && f.bf === 'l1') noi(S, i, 'l1', ev);
      else if (f.hit === 1 && f.mv === 'l1' && f.t >= m.e + 1 && inp & U && f.y <= 0) { go(f, 'jump'); f.vy = 18; f.y = 1; f.air = 0; f.vx = f.d * run; ev.push({ k: 'jump', i }); }
      else if (m.next && f.t >= m.e + 3 && f.bf === 'a1') { f.bf = 0; f.bt = 0; f.d = g.x >= f.x ? 1 : -1; attack(f, m.next); ev.push({ k: 'move', i, m: m.next }); }
      else if (f.hit === 1 && f.t >= m.e + 2 && (f.bf === 'c' || f.bf === 'u' || (f.bf === 'n' && f.mv[0] !== 'n')) && f.y <= 0) noi(S, i, f.bf, ev);
      else if (f.t >= m.d && f.y <= 0) { if (m.back && f.hit !== 1) f.en = Math.min(EN, f.en + m.back); go(f, 'idle'); f.vx = 0; }   // I, O hụt hoặc bị đỡ: trả lại một phần năng lượng
    } else if (f.st === 'hit' && f.hd > 0) {        // bị ghìm chờ đòn nối
      f.hd--; f.t--; f.vx *= .6; f.vy = 0; if (f.y > 40) f.y -= 5;
    } else if (f.st === 'hit') {
      f.vx *= f.y > 0 ? .985 : .86;
      if (f.y <= 0 && f.t > 2) { if (f.kd) { go(f, f.hp > 0 ? 'down' : 'dead'); f.inv = f.hp > 0 ? 58 : 0; ev.push({ k: 'fall', i }); if (f.hp <= 0) ha(S, i, ev); } else if (f.t >= f.stun) { go(f, 'idle'); f.cn = 0; } }
    } else if (f.st === 'down') {
      f.vx *= .85;
      if (f.t >= 46) { go(f, 'idle'); f.cn = 0; f.vx = 0; }
    } else if (f.st === 'dead') { f.vx *= .85; if (f.t >= 62 && !S.over && con(f)) doiThuong(S, i, ke(f), ev, 1); }

    f.x += f.vx;
    if ((f.y > 0 || f.vy > 0) && !(f.st === 'hit' && f.hd > 0)) {
      f.y += f.vy; f.vy -= f.st === 'dash' ? .3 : 1.02;
      if (f.y <= 0) { f.y = 0; f.vy = 0; if (f.st === 'jump' || (f.st === 'atk' && f.mv === 'ja')) { go(f, 'idle'); f.vx = 0; ev.push({ k: 'land', i }); } }
    }
    if (f.x > WALL) f.x = WALL; if (f.x < -WALL) f.x = -WALL;
    f.pv = inp;
  }

  function step(S, in0, in1, ev) {                  // tiến một nhịp; ev nhận các sự kiện để phát tiếng, bắn tia lửa
    S.t++;
    for (const f of S.f) if (f.ds.length > 1) { if (S.cine && f.dc > 0) f.dc--; if (S.t % 4 === 0 && !S.over) for (let j = 0; j < f.ds.length; j++) if (j !== f.k && f.mau[j] > 0 && f.mau[j] < f.hoi[j]) f.mau[j] = Math.min(f.hoi[j], f.mau[j] + S.hpm / 500); }
    if (S.cine) { const c = S.cine, b = c.o ? in1 : in0; if (b & K && !(S.f[c.o].pv & K)) c.dq = b & D ? 2 : 1; stepCine(S, ev); S.f[0].pv = in0; S.f[1].pv = in1; return S; }
    if (S.fz > 0) { S.fz--; wantMove(S.f[0], in0); wantMove(S.f[1], in1); S.f[0].pv = in0; S.f[1].pv = in1; return S; }
    const first = S.t & 1;                          // đổi lượt xét để không ai được lợi
    stepF(S, first, first ? in1 : in0, ev); if (S.cine) return S;
    stepF(S, 1 - first, first ? in0 : in1, ev); if (S.cine) return S;
    const a = S.f[0], b = S.f[1];
    if (a.st !== 'down' && b.st !== 'down' && a.st !== 'dead' && b.st !== 'dead' && a.st !== 'dash' && b.st !== 'dash' && abs(a.y - b.y) < 200) {
      const g = 92 - abs(a.x - b.x);
      if (g > 0) { const s = a.x <= b.x ? -1 : 1; a.x += s * g / 2; b.x -= s * g / 2; if (a.x < -WALL) { b.x += -WALL - a.x; a.x = -WALL; } if (a.x > WALL) { b.x -= a.x - WALL; a.x = WALL; } if (b.x < -WALL) { a.x += -WALL - b.x; b.x = -WALL; } if (b.x > WALL) { a.x -= b.x - WALL; b.x = WALL; } }
    }
    for (const p of S.pr) {
      p.t++; p.x += p.v;
      const s = MOVES[p.ch][p.mv].shot, i = 1 - p.o, f = S.f[i];
      if (p.t > s.life || abs(p.x) > WALL + 200) { p.dead = 1; continue; }
      if (abs(f.x - p.x) < 40 + s.w / 2 && f.y < p.y + s.hh && f.y + 300 > p.y - s.hh) {
        const r = hurt(S, i, p.o, s, ev, p.mv); if (S.cine) return S; if (r) { const w = S.f[p.o]; if (r === 1 && w.st === 'atk' && w.mv === p.mv) w.hit = 1; p.dead = 1; ev.push({ k: 'burst', x: p.x, y: p.y, ch: p.ch }); }
      }
    }
    for (const p of S.pr) for (const q of S.pr) if (!p.dead && !q.dead && p.o < q.o && abs(p.x - q.x) < 80) { p.dead = q.dead = 1; ev.push({ k: 'burst', x: p.x, y: p.y, ch: p.ch }); ev.push({ k: 'burst', x: q.x, y: q.y, ch: q.ch }); }
    if (S.pr.length) S.pr = S.pr.filter(p => !p.dead);
    return S;
  }
  const sum = S => { let h = 7; for (const f of S.f) for (const v of [f.x, f.y, f.hp, f.en, f.t, f.un, f.no, f.cham, f.k, f.dc, ...f.mau]) h = (Math.imul(h, 31) + Math.round(v * 8)) | 0; return h; };

  /* Máy: trí thông minh trung bình. Có độ trễ phản xạ, thỉnh thoảng bỏ lỡ, thua nhiều thì đánh hăng hơn. */
  /* Độ khó của máy. do: tỉ lệ đỡ, cham: nhịp phản ứng [ít nhất, thêm], nghi: tỉ lệ đứng yên, nhip: nghỉ giữa hai lần bấm, noi: tỉ lệ nối combo, chieu: tỉ lệ chịu ra I, O */
  const xa = c => { const m = MOVES[c].c; return m.shot || m.rx > 600 || m.tp ? 1 : 0; };        // I đánh được từ xa
  const KHO = { de: { do: .2, cham: [16, 16], nghi: .42, nhip: 2.3, noi: .22, chieu: .35 }, vua: { do: .38, cham: [9, 12], nghi: .2, nhip: 1.5, noi: .5, chieu: .65 }, kho: { do: .56, cham: [5, 7], nghi: 0, nhip: 1, noi: .84, chieu: 1 } };
  function bot(i, rnd, muc) {
    const M = KHO[muc] || KHO.vua;
    let hold = 0, till = 0, react = 0, seen = '', save = rnd() < .25;   // save: để dành năng lượng cho kết liễu
    return S => {
      const f = S.f[i], g = S.f[1 - i], dx = abs(g.x - f.x), to = g.x > f.x ? R : L, away = to === R ? L : R;
      const ti = (f.hp - g.hp) / S.hpm, hot = muc === 'de' ? (ti > .1 ? -.16 : 0) : ti < -.18 ? .16 : ti > .25 ? -.14 : 0, dung = rnd() < M.chieu;
      const U3 = dung && f.en >= EN, U2 = dung && f.en >= BAR && !save, U0 = f.en >= U1 && !save;
      if (S.cine && S.cine.o === i && S.cine.k === 'c' && S.cine.t > 60 && f.dc <= 0 && ke(f) >= 0 && !S.cine.dq && rnd() < .05 * M.noi) return K;
      if (f.ds.length > 1 && f.dc <= 0 && free(f) && dx > 330 && f.hp < S.hpm * .3 && ke(f) >= 0 && f.mau[ke(f)] > f.hp + S.hpm * .2 && rnd() < .06) return K;   // yếu máu, đang ở xa: gọi người khỏe hơn vào
      const danger = (g.st === 'atk' && dx < (g.mv[0] === 'n' ? 640 : g.mv === 'c' && xa(g.ch) ? 1000 : 290)) || S.pr.some(p => p.o !== i && abs(p.x - f.x) < 260 && (p.v > 0) === (f.x > p.x));
      const key = danger ? g.st + g.mv + (S.t - g.t) : '';
      if (danger && key !== seen) { seen = key; if (rnd() < M.do + hot) { react = S.t + M.cham[0] + Math.floor(rnd() * M.cham[1]); } }
      if (react && S.t >= react) { react = 0; if (rnd() < .22 && dx > 200) { hold = U | to; till = S.t + 4; } else { hold = D; till = S.t + 16 + Math.floor(rnd() * 14); } }
      if (S.t < till) return hold;
      const r = rnd(); let a = 0, n = Math.round((9 + Math.floor(rnd() * 13)) * M.nhip);
      if (f.st !== 'atk' && rnd() < M.nghi) { hold = rnd() < .3 ? away : 0; till = S.t + n; return hold; }
      if (g.st === 'down' || g.inv > 25) { a = dx < 200 ? away : r < .5 ? 0 : to; }
      else if (dx < 185) {
        if (U3 && r < .5 + hot) a = X; else if (U2 && r < .34 + hot) a = C; else if (U0 && r < .42 + hot) a = B;
        else if (r < .74 + hot) { a = A; n = Math.round(5 * M.nhip); } else if (r < .86) a = away; else a = D;
        if (g.st !== 'hit' && r > .66 && r < .72) a = D | A;
        if (f.st === 'atk' && f.mv === 'l1' && f.hit === 1 && rnd() < M.noi) { a = U0 && r < .4 ? B : U | to; n = 6; }
        else if (f.st === 'jump' && g.y > 0) { a = A; n = 6; }
        else if (f.st === 'atk' && f.hit === 1 && f.mv[0] === 'a' && rnd() < .26 * M.noi) { a = D | A; n = 4; }
        else if (f.st === 'atk' && f.hit === 1 && f.dc <= 0 && ke(f) >= 0 && g.cn >= 2 && rnd() < M.noi * .7) { a = K; n = 8; }
        else if (f.st === 'atk' && f.hit === 1 && rnd() < M.noi) { const q = rnd(); a = U3 && q < .5 ? X : U2 && q < .4 ? C : U0 && f.mv === 'a2' && q < .4 ? B : A; n = 4; }
      } else if (dx < 420) { a = U3 && r < .2 ? X : U2 && r < .16 + hot ? C : r < .28 ? DASH | to : r < .5 && U0 ? B : r < .46 ? U | to : r < .56 ? away : to; }
      else { a = U3 && r < .3 ? X : U2 && xa(f.ch) && dx < 1000 && r < .2 ? C : r < .3 && U0 ? B : r < .48 ? DASH | to : to; }
      if (f.st === 'dash' && dx < 330 && r < .6) { a = A; n = 5; }
      if (a & (B | C | X)) save = rnd() < .25;
      hold = a; till = S.t + (a & (A | B | C | X | DASH | K) ? 3 : n);
      const out = a; if (a & (A | B | C | X | DASH | K)) { const h = hold; hold = h & (L | R); till = S.t + n; }
      return out;
    };
  }
  const api = { MAXNO, L, R, U, D, A, B, C, X, DASH, K, DOI, WALL, HP, EN, BAR, MOVES, CINE, create, clone, step, sum, bot, KHO };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.DAU = api;
})(typeof window !== 'undefined' ? window : globalThis);
