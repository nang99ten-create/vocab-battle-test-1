/* LÁI MOTO: chuyển động xe tính theo đường: s mét tính từ vạch xuất phát, d lệch ngang (dương là bên phải), e hướng đầu xe lệch so với đường (dương là quay trái), h cao hơn mặt đường.
 * Nhờ vậy dốc bay, vòng lộn 360 độ và đường xoắn đều chạy chung một luật. Không vẽ gì ở đây nên thử được riêng.
 * Xe: { s, d, e, h, v (m/s), ng (nghiêng, dương là phải), tr (đang trượt), nap (trượt đã nạp), day (giây còn đẩy), nitro 0..1, cham (giây bị chậm), bay (đang bay trên dốc: { j, t, xong }) }
 * o vào: { lai -1..1 (dương là phải), ga, phanh, truot, nitro, tro (trợ lái 0..1) } */
window.DuaLai = (function () {
  'use strict'; const { sin, cos, abs, min, max, tan, atan2 } = Math, kep = (x, a, b) => (x < a ? a : x > b ? b : x), quan = a => atan2(sin(a), cos(a)), VMAX = 37.7, TREO = 5.2; /* TREO: giây lơ lửng nếu không trả lời */
  // Trạng thái riêng của từng xe, thời gian tính bằng giây mô phỏng.
  const skills=[
    ['Nitro',1,'Q','boost',3], ['Khiên',1,'W','shield',1],
    ['Sét',2,'R','slow',3], ['Hút',2,'F'], ['Xuyên',3,'G','ghost',5], ['Siêu tốc',5,'T','super',6]
  ];
  const fresh=()=>({energy:0,boost:0,shield:0,slow:0,ghost:0,super:0});
  function tick(b,dt) {
    for(const key of ['boost','slow','ghost','super']) b.fx[key]=max(0,b.fx[key]-dt);
  }
  function award(b,ok) { if(ok && !b.finished) b.fx.energy=min(5,b.fx.energy+1); }
  function block(b,object=false) {
    const f=b.fx;
    if(f.super || (object && f.ghost)) return true;
    if(!f.shield) return false;
    f.shield=0;
    return true;
  }
  function ready(b,t,i) {
    if(!Number.isInteger(i)||!skills[i]||b.finished||b.fx.energy<skills[i][1]) return false;
    if(i===2||i===3) return !t.finished && (i===2?!t.fx.slow:t.fx.energy>0);
    return !b.fx[skills[i][3]] && (!b.fx.super || i===1);
  }
  function cast(b,t,i) {
    if(!ready(b,t,i)) return false;
    const [,price,,key,duration]=skills[i];
    b.fx.energy-=price;
    if(i===2 || i===3){
      if(block(t)) return true;
      if(i===3){ t.fx.energy--; b.fx.energy++; }
      else t.fx.slow=duration;
    } else {
      b.fx[key]=duration;
      if(i===5) { b.fx.slow=b.cham=b.choang=0; }
    }
    return true;
  }
  function choose(b,R,input,ai=false) {
    const f=R.forks.find(x=>b.s>=x.a-90 && b.s<x.a);
    if(!f) return;
    if(b.fork!==f){
      b.fork=f;
      b.side=ai?(Math.random()<.5?-1:1):(b.d>0?1:-1);
    }
    if(!ai && abs(input)>.15) b.side=Math.sign(input);
  }
  function xe(X, cap = {}) { const c = k => cap[k] || 0; return { fx:fresh(),side:-1,X, x: 0, z: 0, y: 0, s: 0, d: 0, e: 0, h: 0, v: 0, ng: 0, tr: 0, nap: 0, day: 0, dayM: 0, nitro: .35, dangN: 0, cham: 0, choang: 0, boc: 0, lai: 0, lech: 0, va: 0, hut: 0, bay: null, mien: 0, vm: VMAX * X.toc * (1 + c('toc') * .014), ga: X.ga * (1 + c('ga') * .05), bam: X.bam * (1 + c('bam') * .035), bn: (X.dien ? 1.18 : 1) * (1 + c('nitro') * .1), K: 1, dinh: 0, lanB: 0 }; }
  const P9 = {}, cho = (b, R9) => { const p = R9.tai(b.s, b.d, P9); b.x = p.x + p.ux * b.h; b.y = p.y + p.uy * b.h; b.z = p.z + p.uz * b.h; b.goc = quan(p.goc + b.e); return b; };
  function datCho(b, R9, s, d) { b.s = s; b.d = d; b.e = b.h = b.v = b.ng = b.tr = b.nap = b.day = b.lech = 0; b.bay = null; b.lanB = d < 0 ? -1.7 : 1.7; cho(b, R9); }
  /* một bước. Trả việc vừa xảy ra trong b.viec: 'va', 'trot', 'daybanh', 'nitro', 'bay' (rời dốc), 'dap' (chạm đất) */
  function buoc(b, R9, i, dt) {
    b.viec = null; b.cham = max(0, b.cham - dt); b.day = max(0, b.day - dt); b.va = max(0, b.va - dt); b.mien = max(0, b.mien - dt);
    if (b.bay) return bayTiep(b, R9, dt);
    const lai0 = b.choang > 0 ? 0 : kep(i.lai || 0, -1, 1); b.choang = max(0, b.choang - dt); b.lai += (lai0 - b.lai) * min(1, dt * (abs(lai0) > abs(b.lai) ? 8 : 12)); const q = R9.moc(b.s), loai = R9.loai[q], xoay = loai >= 3, dc = R9.doc[q];
    /* nitro */ const tank = i.nitro && b.nitro > (b.dangN ? 0 : .06) && b.v > 12 && !b.choang; const mN=tank||b.fx.boost||b.fx.super; if (mN && !b.dangN) { b.boc = .001; b.viec = 'nitro'; } b.dangN = mN ? 1 : 0; if (tank && !b.fx.boost && !b.fx.super) b.nitro = max(0, b.nitro - dt * .27 / b.bn); if (b.boc > 0) { b.boc += dt; if (b.boc > .75) b.boc = 0; }
    /* tốc độ: lên dốc chậm lại, xuống dốc nhanh hơn; trong vòng lộn thì được giữ tốc để không rơi */ let vt = b.vm * b.K * (b.fx.super ? 1.64 : mN ? 1.3 : 1) * (b.day > 0 ? 1.2 : 1) * (b.fx.slow || b.cham > 0 ? .66 : 1) * (1 + b.hut * .05) * (1 - kep(sin(dc), -.4, .4) * (xoay ? 0 : .42)), a = 15 * b.ga * (mN ? 1.9 : 1) * (b.day > 0 ? 1.8 : 1); if (b.choang > 0) vt *= .5; const ga = xoay ? 1 : i.ga ?? 1; if (b.v < vt * ga) b.v += a * (1 - (b.v / (vt * max(ga, .01))) ** 2 * .92) * dt; else b.v += (vt * ga - b.v) * min(1, dt * (ga < .1 ? .42 : b.cham > 0 ? 2.6 : 1.1)); if (i.phanh && !xoay) b.v -= 28 * i.phanh * dt; b.v = max(0, b.v); if (loai === 3) b.v = max(b.v, 36); else if (loai === 4) b.v = max(b.v, 26); if (R9.sapBay(b.s) && b.v < 23) b.v += 60 * dt;
    /* trượt bánh */ const muon = i.truot && abs(b.lai) > .22 && b.v > 19 && !b.choang && !xoay; if (muon && !b.tr) { b.tr = b.lai > 0 ? 1 : -1; b.nap = 0; b.viec = b.viec || 'trot'; } if (b.tr) { b.nap += dt * (.65 + abs(b.lech) * 1.1) * (b.lai * b.tr > .1 ? 1 : .35); if (!i.truot || b.v < 15 || b.choang || xoay) { const c = capNap(b.nap); if (c && !b.choang) { b.day = max(b.day, [0, .7, 1.25, 1.9][c]); b.dayM = c; b.nitro = min(1, b.nitro + c * .07); b.viec = 'daybanh'; } b.tr = 0; b.nap = 0; } }
    /* nghiêng và quay */ const k = R9.k[q], kt = R9.k[R9.moc(b.s + b.v * .1)], tb = b.bam, ngM = min(.96, .3 + b.v * .0135), muc = b.lai * ngM * (b.tr ? 1.08 : 1); b.ng += (muc - b.ng) * min(1, dt * 5.8 * tb); const g9 = 32 * tb * (b.tr ? 1.5 : 1) * (mN ? .92 : 1); let w = -g9 * tan(b.ng) / max(b.v, 14) * min(1, b.v / 7); const tro = xoay ? .9 : i.tro ?? .5, saiG = b.e + kt * b.v * .1; /* trợ lái: tự ôm theo đường một phần, thả tay thì đầu xe quay về hướng đường */ w += -kt * b.v * (.48 + tro * .52); w -= saiG * (abs(b.lai) < .12 ? 1.6 : .45) * (.35 + tro); const W = R9.w[q]; if (abs(b.d) > W - 1.7 && tro > .1) w -= (b.e + (b.d > 0 ? .1 : -.1)) * tro * 1.7; if (xoay || R9.sapBay(b.s)) w -= (b.e - kep(b.d * .05, -.16, .16)) * 3.2;
    b.wy = w; b.lech += ((b.tr ? -b.tr * (.3 + abs(b.lai) * .16) : 0) - b.lech) * min(1, dt * (b.tr ? 5 : 7)); if (b.tr) b.v -= b.v * .045 * dt; b.ngv = kep(b.ng + kep(-w * b.v / 58 * .55 - b.ng * .3, -.45, .45), -.98, .98);
    /* đi tới */ const mau = max(.35, 1 - k * b.d), ds = cos(b.e) * b.v / mau; b.s += ds * dt; b.d -= sin(b.e) * b.v * dt; b.e = kep(b.e + (w + k * ds) * dt, -1.15, 1.15);
    /* va lan can */ const lim = R9.w[R9.moc(b.s)] - .5; if (abs(b.d) > lim) { const e = b.d > 0 ? 1 : -1, hep = R9.w[R9.moc(b.s + 6)] < W - .15, dam = max(0, -b.e * e) * b.v; b.d = e * lim; if (b.fx.super) { b.e=0; } else if (dam > 3.2 && !hep && !xoay) { b.v *= 1 - min(.4, dam * .018); if (b.va <= 0) { b.viec = 'va'; b.va = .35; b.vaM = min(1, dam / 15); if (b.tr) { b.tr = 0; b.nap = 0; } } } else b.v -= b.v * .16 * dt; b.e = -b.e * .12 + e * .035; b.dinh = e; } else b.dinh = 0;
    /* tới mép dốc: bay */ const D = R9.dayDoc(b.s); if (D && !b.bay) { b.bay = { j: D.j, a: D.a, b: D.b, t: 0, xong: 0, v0: max(b.v, 24), d0: b.d }; b.tr = 0; b.dangN = 0; b.viec = 'bay'; }
    return cho(b, R9);
  }
  /* trên không: cả hai xe lơ lửng như nhau. Trả lời xong (b.bay.xong) thì lao nhanh xuống */
  function bayTiep(b, R9, dt) { const q = b.bay, dai = q.b - q.a, cham = (dai - 9) / TREO, muon = q.xong ? 32 : cham; q.t += dt; b.v += (muon - b.v) * min(1, dt * (q.xong ? 2.6 : 4.4)); b.s += b.v * dt; b.d += (b.lanB - b.d) * min(1, dt * 2.2); b.e += (0 - b.e) * min(1, dt * 5); b.ng += (0 - b.ng) * min(1, dt * 5); b.ngv = b.ng; b.lai += (0 - b.lai) * min(1, dt * 6); b.lech += (0 - b.lech) * min(1, dt * 6); b.wy = 0; b.h=3.6*sin(Math.PI*kep((b.s-q.a)/dai,0,1)); if (b.s >= q.b) { b.bay = null; b.h=0; b.v = max(q.v0 * .94, 25); b.viec = 'dap'; b.mien = .8; } return cho(b, R9); }
  const capNap = n => (n > 2.3 ? 3 : n > 1.4 ? 2 : n > .65 ? 1 : 0), tong = b => b.s;
  /* hai xe chạm nhau: đẩy ngang ra */
  function cham2(a, b, R9) { if (a.fx.super || b.fx.super || a.bay || b.bay || (a.side!==b.side && R9.fork(a.s) && Math.hypot(a.x-b.x,a.z-b.z)>2.4)) return 0; const ds = a.s - b.s, dd = a.d - b.d; if (abs(ds) > 1.9 || abs(dd) > .78) return 0; const k = (dd >= 0 ? 1 : -1) * (.78 - abs(dd)) * .5; for (const [q, s] of [[a, 1], [b, -1]]) { const l = R9.w[R9.moc(q.s)] - .5; q.d = kep(q.d + k * s, -l, l); q.e = kep(q.e - k * s * .12, -1, 1); } if (ds > .9) b.v = min(b.v, a.v * .985); else if (ds < -.9) a.v = min(a.v, b.v * .985); return 1; }
  /* máy lái: giữ làn, tránh vật cản, chọn lúc trượt và phun nitro. bo: { kheo 0..1, lan (lệch ngang muốn tới), tN } */
  function may(b, R9, bo, dt, cach) { const q = R9.moc(b.s), nhin = 11 + b.v * .4, W = R9.w[R9.moc(b.s + nhin)] - .9, muon = kep(bo.lan, -W, W), e9 = atan2(b.d - muon, nhin), kk = max(abs(R9.k[R9.moc(b.s + b.v * .9)]), abs(R9.k[R9.moc(b.s + b.v * .5)])), vCua = kk > .004 ? Math.sqrt(24 * b.bam * (1 + bo.kheo * .3) / kk) : 99; bo.tN = (bo.tN || 0) - dt; const thang = kk < .005 && abs(R9.k[R9.moc(b.s + 70)]) < .008; if (thang && b.nitro > .42 && bo.tN <= 0 && b.v > 26) { bo.phun = .9 + bo.kheo * 1.1; bo.tN = 3.5 - bo.kheo * 1.5; } bo.phun = max(0, (bo.phun || 0) - dt); const dau = R9.k[R9.moc(b.s + b.v * .16)], can = b.e - e9, lai = kep(can * 3.1 + dau * b.v * b.v * .008, -1, 1); b.K = 1 + kep(cach / 300, -.1, .2) + (bo.nhanh || 0); void q; return { lai, ga: b.v > vCua * 1.06 ? .55 : 1, phanh: b.v > vCua * 1.25 ? .6 : 0, truot: bo.kheo > .4 && kk > .014 && abs(lai) > .4, nitro: bo.phun > 0, tro: .6 }; }
  return { skills,tick,award,block,ready,cast,choose,xe, datCho, cho, buoc, cham2, may, capNap, tong, VMAX, TREO, quan, kep };
})();
