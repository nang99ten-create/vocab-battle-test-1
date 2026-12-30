/* VẬT LÝ VÀ TÌM ĐƯỜNG của Sống ở Nhật.
 * NhatVL(X) trả:
 *  day(x, z, r, bo)        đẩy một vòng tròn ra khỏi người, xe đang chạy (bo: chính mình)
 *  tim(x0, z0, x1, z1)     đường đi trên vỉa hè, tránh vật cản: [[x, z], ...] hoặc null
 *  themDo(k, x, z), buocDo(dt)   đồ nhỏ đá, đẩy được: bóng, cọc tiêu, thùng giấy, lon nước
 * X: { T, M(), W(), nguoi() -> [{ x, z, r, m }], xe() -> [{ x, z, ry, w, d, v }] } */
window.NhatVL = function (X) {
  'use strict'; const { sin, cos, abs, min, max, hypot, floor, atan2, random, PI, sign } = Math, T = X.T;

  /* ================= NGƯỜI VÀ XE LÀ VẬT CẢN ================= */
  function day(x, z, r, bo) {
    for (const n of X.nguoi()) { if (n === bo || n.m === bo) continue; const a = x - n.x, b = z - n.z, R = r + n.r, d = hypot(a, b); if (d < R) { if (d > .001) { x = n.x + a / d * R; z = n.z + b / d * R; } else x += R; } }
    for (const c of X.xe()) { const a = x - c.x, b = z - c.z, s = sin(c.ry), k = cos(c.ry), u = a * k - b * s, v = a * s + b * k, px = c.w / 2 + r - abs(u), pz = c.d / 2 + r - abs(v); if (px > 0 && pz > 0) { if (px < pz) { const e = px * (sign(u) || 1); x += e * k; z -= e * s; } else { const e = pz * (sign(v) || 1); x += e * s; z += e * k; } } }
    return [x, z];
  }

  /* ================= TÌM ĐƯỜNG: lưới 1 m, đi vỉa hè rẻ hơn đi giữa đường ================= */
  let G = null; function luoi() {
    const W = X.W(), B = W.VUNG || [-107, 107, -91, 98]; if (G && G.W === W) return G; const x0 = floor(B[0]), z0 = floor(B[2]), w = Math.ceil(B[1]) - x0 + 1, h = Math.ceil(B[3]) - z0 + 1, n = w * h;
    return G = { W, x0, z0, w, h, o: new Uint8Array(n), g: new Float32Array(n), v: new Uint32Array(n), t: new Int32Array(n), dong: new Uint8Array(n), lan: 0 };
  }
  /* 1: đi được, 2: vướng. giá: lòng đường phố lớn đắt hơn, vạch qua đường rẻ */
  const xetO = (g, i, j) => { const k = j * g.w + i; let q = g.o[k]; if (!q) { const x = g.x0 + i, z = g.z0 + j; q = g.W.vuong(x, z, .34) ? 1 : 2 + min(9, max(0, g.W.giaDuong ? g.W.giaDuong(x, z) : 0)); g.o[k] = q; } return q; };
  const ganNhat = (g, x, z) => { let i = Math.round(x - g.x0), j = Math.round(z - g.z0); i = max(0, min(g.w - 1, i)); j = max(0, min(g.h - 1, j)); if (xetO(g, i, j) > 1) return [i, j]; for (let r = 1; r < 7; r++) { let b = null, bd = 99; for (let a = -r; a <= r; a++) for (let c = -r; c <= r; c++) { if (max(abs(a), abs(c)) !== r) continue; const I = i + a, J = j + c; if (I < 0 || J < 0 || I >= g.w || J >= g.h || xetO(g, I, J) < 2) continue; const d = hypot(g.x0 + I - x, g.z0 + J - z); if (d < bd) { bd = d; b = [I, J]; } } if (b) return b; } return null; };
  const DI8 = [[1, 0, 1], [-1, 0, 1], [0, 1, 1], [0, -1, 1], [1, 1, 1.414], [1, -1, 1.414], [-1, 1, 1.414], [-1, -1, 1.414]];
  function tim(xa, za, xb, zb, nhanh = 1.15) {
    const g = luoi(), A = ganNhat(g, xa, za), Z = ganNhat(g, xb, zb); if (!A || !Z) return null; const lan = ++g.lan, w = g.w, H = [], F = []; const cao = g.W.cao;
    const len = (k, f) => { let i = H.length; H.push(k); F.push(f); while (i > 0) { const p = (i - 1) >> 1; if (F[p] <= f) break; H[i] = H[p]; F[i] = F[p]; i = p; } H[i] = k; F[i] = f; }, lay = () => { const k = H[0], a = H.pop(), f = F.pop(), n = H.length; if (n) { let i = 0; for (; ;) { let c = 2 * i + 1; if (c >= n) break; if (c + 1 < n && F[c + 1] < F[c]) c++; if (F[c] >= f) break; H[i] = H[c]; F[i] = F[c]; i = c; } H[i] = a; F[i] = f; } return k; };
    const uoc = (i, j) => { const a = abs(i - Z[0]), b = abs(j - Z[1]); return (max(a, b) + .414 * min(a, b)) * nhanh; }, s = A[1] * w + A[0], e = Z[1] * w + Z[0]; g.v[s] = lan; g.g[s] = 0; g.t[s] = -1; g.dong[s] = 0; len(s, uoc(A[0], A[1])); let dem = 0, co = 0;
    while (H.length && dem++ < 90000) { const k = lay(); if (g.v[k] === lan && g.dong[k]) continue; g.dong[k] = 1; if (k === e) { co = 1; break; } const i = k % w, j = (k / w) | 0, c0 = cao(g.x0 + i, g.z0 + j);
      for (const [a, b, l] of DI8) { const I = i + a, J = j + b; if (I < 0 || J < 0 || I >= w || J >= g.h) continue; const o = xetO(g, I, J); if (o < 2) continue; if (a && b && (xetO(g, I, j) < 2 || xetO(g, i, J) < 2)) continue; const n = J * w + I; if (g.v[n] === lan && g.dong[n]) continue; if (abs(cao(g.x0 + I, g.z0 + J) - c0) > .7) continue; const gg = g.g[k] + l * (1 + (o - 2) * .35); if (g.v[n] !== lan || gg < g.g[n]) { g.v[n] = lan; g.g[n] = gg; g.t[n] = k; g.dong[n] = 0; len(n, gg + uoc(I, J)); } } }
    if (!co) return null; const R = []; for (let k = e; k >= 0; k = g.t[k]) R.push([g.x0 + k % w, g.z0 + ((k / w) | 0)]); R.reverse(); return gon(g, R, xb, zb);
  }
  /* bỏ bớt điểm giữa khi đi thẳng được mà giá không đắt hơn */
  function gon(g, R, xb, zb) { const thang = (a, b) => { const d = hypot(b[0] - a[0], b[1] - a[1]), n = Math.ceil(d / .5); let gia = 0; for (let i = 1; i < n; i++) { const x = a[0] + (b[0] - a[0]) * i / n, z = a[1] + (b[1] - a[1]) * i / n; if (g.W.vuong(x, z, .32)) return 99; gia = max(gia, xetO(g, Math.round(x - g.x0), Math.round(z - g.z0))); } return gia; }; const Q = [R[0]]; let i = 0; while (i < R.length - 1) { let j = min(R.length - 1, i + 14), nen = 0; for (; j > i + 1; j--) { nen = 0; for (let k = i; k <= j; k++) nen = max(nen, xetO(g, R[k][0] - g.x0, R[k][1] - g.z0)); if (thang(R[i], R[j]) <= nen) break; } Q.push(R[j]); i = j; } if (!g.W.vuong(xb, zb, .3)) Q[Q.length - 1] = [xb, zb]; return Q; }

  /* ---------- đi theo đường đã tìm: n có x, z; trả [dx, dz] hướng đi hoặc null khi tới nơi. Bị kẹt thì tìm lại ---------- */
  let luot = 0; const moiKhung = () => { luot = 1; };
  function theo(n, x, z, dt, ganD = .5) {
    if (hypot(x - n.x, z - n.z) < ganD) { n.dg = null; return null; } const q = n.dg; if (!q || hypot(q.x - x, q.z - z) > 1.2 || q.lai) { if (luot > 0) { luot--; n.dg = { x, z, L: tim(n.x, n.z, x, z), i: 1, ket: 0, px: n.x, pz: n.z }; } else if (!q) return [0, 0]; } const d = n.dg; if (!d.L) { const l = hypot(x - n.x, z - n.z); d.cho = (d.cho || 0) + dt; if (d.cho > 3) d.lai = 1; return [(x - n.x) / l, (z - n.z) / l]; }
    while (d.i < d.L.length - 1 && hypot(d.L[d.i][0] - n.x, d.L[d.i][1] - n.z) < .55) d.i++; const c = d.L[min(d.i, d.L.length - 1)], a = c[0] - n.x, b = c[1] - n.z, l = hypot(a, b); if (l < .3 && d.i >= d.L.length - 1) { n.dg = null; return null; }
    d.t = (d.t || 0) + dt; if (d.t > 1.2) { d.t = 0; if (hypot(n.x - d.px, n.z - d.pz) < .25 && !n.cho9) { if (++d.ket > 1) d.lai = 1; } else d.ket = 0; d.px = n.x; d.pz = n.z; } return [a / l, b / l];
  }
  /* một bước đi của người máy: né người, không xuyên vật. trả tốc độ thật */
  function di(n, hx, hz, v, dt, r = .26) {
    let lx = 0, lz = 0; for (const o of X.nguoi()) { if (o.m === n || o.m === n.m) continue; const a = o.x - n.x, b = o.z - n.z, d = hypot(a, b); if (d > 1.7 || d < .001) continue; const t = (a * hx + b * hz) / d; if (t > .35) { /* người trước mặt: lách sang trái như người Nhật đi đường */ const k = (1.7 - d) * 1.5; lx += hz * k; lz -= hx * k; } }
    let a = hx + lx, b = hz + lz; const l = hypot(a, b) || 1; a /= l; b /= l; const W = X.W(), x0 = n.x, z0 = n.z; let q = W.di(n.x + a * v * dt, n.z + b * v * dt, r); q = day(q[0], q[1], r, n.m || n); q = W.di(q[0], q[1], r); if (W.vuong(q[0], q[1], r * .8) || abs(W.cao(q[0], q[1]) - W.cao(x0, z0)) > .8) return 0; n.x = q[0]; n.z = q[1]; return hypot(n.x - x0, n.z - z0) / max(dt, .001);
  }

  /* ================= ĐỒ NHỎ ĐÁ ĐƯỢC, ĐẨY ĐƯỢC ================= */
  const DO = []; let VL = null; const vl = () => VL || (VL = { a: new T.MeshStandardMaterial({ vertexColors: true, roughness: .7 }) });
  const mau = (g, m) => { const c = new T.Color(m), n = g.attributes.position.count, A = new Float32Array(n * 3); for (let i = 0; i < n; i++) A.set([c.r, c.g, c.b], i * 3); g.setAttribute('color', new T.BufferAttribute(A, 3)); if (g.index) g = g.toNonIndexed(); return g; }, gop = L => T.mergeGeometries(L.map(([g, m]) => mau(g, m)));
  const KIEU = {
    bong: { r: .11, nang: .45, lan: .55, nay: .55, geo: () => { const L = [[new T.IcosahedronGeometry(.11, 3), '#f6f6f2']], P = new T.IcosahedronGeometry(.105, 0).attributes.position; for (let i = 0; i < 12; i++) { const v = new T.Vector3().fromBufferAttribute(P, i * 5 % P.count).normalize(); const g = new T.CircleGeometry(.034, 5); g.lookAt(v); g.translate(v.x * .1125, v.y * .1125, v.z * .1125); L.push([g, '#1c1e22']); } return gop(L); } },
    coc: { r: .2, nang: 1.6, lan: 2.6, nay: .2, nga: 1, cao: .7, geo: () => gop([[new T.CylinderGeometry(.03, .15, .66, 16).translate(0, .37, 0), '#ef5a1e'], [new T.CylinderGeometry(.086, .112, .14, 16).translate(0, .36, 0), '#fafafa'], [new T.BoxGeometry(.38, .05, .38).translate(0, .025, 0), '#d8481a']]) },
    thung: { r: .24, nang: 1.4, lan: 3.4, nay: .1, geo: () => gop([[new T.BoxGeometry(.46, .34, .36).translate(0, .17, 0), '#c49a68'], [new T.BoxGeometry(.075, .345, .365).translate(0, .1725, 0), '#dcc79a']]) },
    lon: { r: .05, nang: .1, lan: .9, nay: .4, nga: 1, cao: .12, geo: () => gop([[new T.CylinderGeometry(.033, .033, .115, 14).translate(0, .0575, 0), '#c8281e'], [new T.CylinderGeometry(.034, .034, .03, 14).translate(0, .07, 0), '#f4f0e4']]) },
    xo: { r: .17, nang: .7, lan: 1.8, nay: .2, nga: 1, cao: .3, geo: () => gop([[new T.CylinderGeometry(.16, .12, .28, 18, 1, true).translate(0, .14, 0), '#4a90c8'], [new T.CylinderGeometry(.12, .12, .01, 18).translate(0, .01, 0), '#3a78a8'], [new T.TorusGeometry(.16, .012, 6, 18).rotateX(PI / 2).translate(0, .28, 0), '#3a78a8']]) }
  }, GEO = {};
  function themDo(k, x, z, ry = random() * 6) { const c = KIEU[k]; if (!c) return null; const g = GEO[k] || (GEO[k] = c.geo()), m = new T.Mesh(g, vl().a), W = X.W(); m.castShadow = true; if (W.vuong(x, z, c.r)) [x, z] = W.di(x, z, c.r); const o = { k, c, m, x, z, x0: x, z0: z, ry, y: 0, vx: 0, vz: 0, vy: 0, nga: 0, tro: 0, q: new T.Quaternion(), da: 0 }; m.rotation.y = ry; o.q.copy(m.quaternion); m.position.set(x, W.cao(x, z), z); X.M().canh.add(m); DO.push(o); return o; }
  const tr = new T.Vector3(), q9 = new T.Quaternion();
  function daVao(o, hx, hz, v) { const k = v / (.6 + o.c.nang * .5); o.vx = hx * k; o.vz = hz * k; if (v > 2 && o.c.nay > .15) o.vy = min(3.4, v * .42 / (.7 + o.c.nang * .6)); if (o.c.nga && v > 1.2) o.nga = 1; o.da = .25; }
  function buocDo(dt, p, on) {
    const W = X.W(), ai = X.nguoi(), xe = X.xe(); for (const o of DO) { const xa = hypot(p.x - o.x, p.z - o.z); o.m.visible = on && xa < 48; if (!on || xa > 48) continue; const r = o.c.r; o.da = max(0, o.da - dt);
      /* người chạm vào: đi thì gạt nhẹ, chạy thì đá văng */ const cham = (n, vx, vz, rr) => { const a = o.x - n.x, b = o.z - n.z, d = hypot(a, b); if (d < rr + r && d > .001 && o.y < 1) { const v = hypot(vx, vz), t = (vx * a + vz * b) / d; o.x = n.x + a / d * (rr + r + .005); o.z = n.z + b / d * (rr + r + .005); if (t > .15 && !o.da) { daVao(o, a / d * .75 + vx / (v + .01) * .25, b / d * .75 + vz / (v + .01) * .25, t * 1.35); if (n.minh && X.da) X.da(o, t); } } }; cham({ x: p.x, z: p.z, minh: 1 }, sin(p.goc) * p.v, cos(p.goc) * p.v, .24); for (const n of ai) if (n.m && n.v) cham(n, sin(n.ry || 0) * n.v, cos(n.ry || 0) * n.v, .2); for (const c of xe) { const a = o.x - c.x, b = o.z - c.z, s = sin(c.ry), k = cos(c.ry), u = a * k - b * s, v = a * s + b * k; if (abs(u) < c.w / 2 + r && abs(v) < c.d / 2 + r && c.v > .5) { const e = sign(u) || 1; o.x += e * k * .2; o.z -= e * s * .2; daVao(o, e * k * .6 + s * .6, -e * s * .6 + k * .6, c.v); } }
      const v = hypot(o.vx, o.vz), nen = W.cao(o.x, o.z), bay = o.y > nen + .01 || o.vy > 0; if (v < .03 && !bay && o.y <= nen + .02) { o.vx = o.vz = 0; o.y = nen; if (!o.tinh) { o.tinh = 1; dat(o); } continue; } o.tinh = 0; let x = o.x + o.vx * dt, z = o.z + o.vz * dt; const h = W.di(x, z, r); const lx = h[0] - x, lz = h[1] - z, l = hypot(lx, lz); if (l > .0005) { const nx = lx / l, nz = lz / l, t = o.vx * nx + o.vz * nz; if (t < 0) { o.vx -= (1 + o.c.nay) * t * nx; o.vz -= (1 + o.c.nay) * t * nz; } } x = h[0]; z = h[1]; for (const b of DO) if (b !== o && b.m.visible) { const a = x - b.x, c = z - b.z, d = hypot(a, c), R = r + b.c.r; if (d < R && d > .001) { x = b.x + a / d * R; z = b.z + c / d * R; const t = (o.vx * a + o.vz * c) / d; if (t < 0) { b.vx += a / d * t * .6 / (.5 + b.c.nang); b.vz += c / d * t * .6 / (.5 + b.c.nang); b.tinh = 0; o.vx -= a / d * t * .7; o.vz -= c / d * t * .7; if (b.c.nga && -t > 1.2) b.nga = 1; } } }
      /* lăn: quay quanh trục vuông góc hướng đi */ const dd = hypot(x - o.x, z - o.z); if (dd > 0 && (o.k === 'bong' || o.nga || bay)) { tr.set(o.vz, 0, -o.vx).normalize(); if (tr.lengthSq() > .1) { q9.setFromAxisAngle(tr, dd / max(r, .1) * (o.k === 'bong' ? 1 : o.nga && !bay ? .45 : .8)); o.q.premultiply(q9); } } o.x = x; o.z = z; o.vy -= 9.8 * dt; o.y += o.vy * dt; const n2 = W.cao(x, z); if (o.y < n2) { o.y = n2; if (o.vy < -1.1) { o.vy *= -o.c.nay; if (X.keu) X.keu(o, hypot(p.x - x, p.z - z)); } else o.vy = 0; } const ms = Math.exp(-o.c.lan * dt * (o.y > n2 + .02 ? .15 : 1)); o.vx *= ms; o.vz *= ms; if (v < .25 && o.y <= n2 + .01) { o.vx *= .9; o.vz *= .9; } dat(o); }
  }
  /* cọc, lon, xô đổ thì nằm hẳn xuống; thùng luôn áp mặt xuống đất */ const len9 = new T.Vector3();
  function dat(o) { const m = o.m; if (o.k === 'bong') { m.quaternion.copy(o.q); m.position.set(o.x, o.y + o.c.r, o.z); return; } len9.set(0, 1, 0).applyQuaternion(o.q); if (o.nga) { /* kéo trục đứng về nằm ngang */ if (abs(len9.y) > .06) { tr.set(len9.x, 0, len9.z); if (tr.lengthSq() < .001) tr.set(o.vx || 1, 0, o.vz); tr.normalize(); q9.setFromUnitVectors(len9, tr); q9.slerp(new T.Quaternion(), .55); o.q.premultiply(q9); } m.quaternion.copy(o.q); const h = o.k === 'coc' ? .15 : o.k === 'lon' ? .033 : .14; len9.set(0, 1, 0).applyQuaternion(o.q); m.position.set(o.x - len9.x * o.c.cao * .45, o.y + h, o.z - len9.z * o.c.cao * .45); return; } if (len9.y < .999) { q9.setFromUnitVectors(len9, tr.set(0, 1, 0)); q9.slerp(new T.Quaternion(), .6); o.q.premultiply(q9); } m.quaternion.copy(o.q); m.position.set(o.x, o.y, o.z); }
  /* sáng hôm sau người ta dựng lại chỗ cũ */ function donDo() { for (const o of DO) { o.x = o.x0; o.z = o.z0; o.vx = o.vz = o.vy = 0; o.y = X.W().cao(o.x, o.z); o.nga = 0; o.tinh = 0; o.q.setFromAxisAngle(tr.set(0, 1, 0), o.ry); dat(o); } }
  return { day, tim, theo, di, moiKhung, themDo, buocDo, donDo, DO, luoi, boLuoi() { G = null; } };
};
/* GIỮ HÌNH NÉT cho Sống ở Nhật: chữ trên biển phải đọc được nên không hạ độ nét quá sàn. Máy chậm thì bớt hiệu ứng trước: 1 bớt bóng đổ, 2 vẽ thẳng không qua chói sáng, 3 rút ngắn tầm nhìn.
 * Trả cùng kiểu với BSHinh.giuNet để màn Cài đặt dùng chung. */
window.NhatNet = function (o) {
  'use strict'; const HI = window.BSHinh, { NET, docNet, kep } = HI, dpr = window.devicePixelRatio || 1, tay = window.matchMedia && matchMedia('(pointer:coarse)').matches, D = Math.min(dpr, 2), san = Math.min(D, tay ? 1.35 : 1), giua = Math.max(san, Math.min(D, D * .82)), B = [[D, 0], [giua, 0], [giua, 1], [D, 2], [giua, 2], [giua, 3], [san, 3]].filter((b, i, A) => !i || b[0] !== A[i - 1][0] || b[1] !== A[i - 1][1]);
  let kieu = docNet(), i = 0, L = [], bo = 80, tot = 0; const cam = new Set(), dat = k => { i = kep(k, 0, B.length - 1); L = []; bo = 14; o.dat(B[i][0], Math.min(2, B[i][1])); }, dau = () => { cam.clear(); tot = 0; dat(kieu === 'muot' ? B.length - 1 : 0); bo = 80; };
  const khung = ms => { if (kieu !== 'tu' || document.hidden || ms > 250) return; if (bo > 0) { bo--; return; } L.push(ms); if (L.length < 40) return; const m = L.slice().sort((a, b) => a - b)[20]; L = []; if (m > 25 && i < B.length - 1) { tot = 0; dat(i + (m > 45 ? 2 : 1)); } else if (m < 18.6 && i > 0 && !cam.has(i - 1)) { if (++tot > 9) { tot = 0; cam.add(i - 1); dat(i - 1); } } else tot = 0; };
  return { khung, dau, dat, B, get bac() { return i; }, get nhe() { return B[i][1]; }, get net() { return B[i][0]; }, get kieu() { return kieu; }, doi(k) { kieu = NET[k] ? k : 'tu'; try { localStorage.setItem('vbnet', kieu); } catch (e) { } dau(); } };
};
