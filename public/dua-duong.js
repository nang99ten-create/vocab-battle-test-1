/* Đường Việt Nam. Mỗi xe chọn một trong hai khung tọa độ có chung tiến độ s. */
window.DuaDuong = (function () {
  'use strict';
  const T = window.T3, HI = window.BSHinh, PH = window.Pho3D, XE = window.Xe3D, { Gom, hop, tru, ong, anhVe, giong, chatLieu, tang, bon, muot } = HI, { Mesh, Group, Color, Vector3: V3 } = T, PI = Math.PI, { sin, cos, abs, min, max, hypot, floor, sqrt, pow } = Math, kep = PH.kep;

  const DUONG = {
    hanoi: {ten:'Hà Nội',ta:'Phố cổ • Cầu vượt',rong:16,nang:.08,
      khuc:'Q330 P90:72 Q330 Z90:68 Q310 Y360 Q330 Z90:75 Q310 P90:70 Q310 B110+9 B100 B110-9 Q310 O220 Q310 P90:80 Q310 Z90:74 Q360'},
    que: {ten:'Vùng quê Việt Nam',ta:'Đường đê • Bến sông',rong:14,nang:2,
      khuc:'Q350 Z34:155 Q320 P50:130 Q310 Y420 Q320 T120+3 Q310 B130+8 B150 B130-8 Q310 T120-3 P45:140 Q320 Z80:115 Q310 Y360 Q310 P35:150 Q360'},
    nui: {ten:'Địa hình núi',ta:'Đèo cao • Hầm đá',rong:13,nang:28,
      khuc:'Q310 T180+32 Q310 P165:62+22 Q310 T150+22 Q310 Z165:66+12 Q310 Y370 Q310 H175 Q310 T210-38 Z65:110-14 Q310 P95:90-18 Q310 T140-16 Q350'}
  }, IDD=Object.keys(DUONG);
  const KHO = new Map();
  function duong(id) {
    if (!IDD.includes(id)) id='hanoi';
    if(KHO.has(id)) return KHO.get(id);
    const left=timTuyen(id,-1), right=timTuyen(id,1);
    left.right=right;
    left.route=b=>b.side===1?right:left;
    left.fork=s=>left.forks.find(f=>s>=f.a && s<f.b);
    KHO.set(id,left);
    return left;
  }
  function timTuyen(id,side) {
    const D = DUONG[id], R = window.DuaTuyen.tinh(D,side), { N, ds, x, y, z, tx, tz, dx, dy, dz, ux, uy, uz, rx, ry, rz, k, w, loai } = R, L = (N - 1) * ds, W = i => (i < 0 ? 0 : i > N - 1 ? N - 1 : i | 0), moc = s => W(s / ds + .5), DOC = [], LON = [], XO = []; for (const c of R.cho) (c.l === 'D' ? DOC : c.l === 'L' ? LON : XO).push({ ia: c.a, ib: c.b, a: (c.a - .5) * ds, b: (c.b + .4) * ds }); DOC.forEach((c, j) => { c.j = j; });
    /* chỗ đứng ở mét s, lệch ngang d: x y z, hướng nhìn từ trên (tx, tz, goc), hướng thật d*, phía trên u*, bên phải r* */
    const tai = (s, d = 0, ra = {}) => { let q = s / ds; q = q < 0 ? 0 : q > N - 1.001 ? N - 1.001 : q; const a = q | 0, b = a + 1, f = q - a, t = A => A[a] + (A[b] - A[a]) * f; ra.tx = t(tx); ra.tz = t(tz); let l = hypot(ra.tx, ra.tz) || 1; ra.tx /= l; ra.tz /= l; for (const [K9, X, Y, Z] of [['r', rx, ry, rz], ['u', ux, uy, uz], ['d', dx, dy, dz]]) { const p = t(X), q9 = t(Y), v = t(Z), h = hypot(p, q9, v) || 1; ra[K9 + 'x'] = p / h; ra[K9 + 'y'] = q9 / h; ra[K9 + 'z'] = v / h; } const du = s < 0 ? s : s > L ? s - L : 0; ra.x = t(x) + ra.rx * d + ra.dx * du; ra.y = t(y) + ra.ry * d; ra.z = t(z) + ra.rz * d + ra.dz * du; ra.k = t(k); ra.goc = Math.atan2(-ra.tx, -ra.tz); ra.loai = loai[a]; ra.i = a; return ra; };
    /* chỗ trên đường gần (X, Z) nhất nhìn từ trên xuống */
    const tim = (X, Z, ra = {}) => { let b = 1e9, bi = 0; for (let j = 0; j < N; j += 2) { if (loai[j] > 1) continue; const d = (x[j] - X) ** 2 + (z[j] - Z) ** 2; if (d < b) { b = d; bi = j; } } const e = X - x[bi], g = Z - z[bi]; ra.s = bi * ds + e * tx[bi] + g * tz[bi]; ra.d = -e * tz[bi] + g * tx[bi]; ra.i = bi; return ra; };
    /* sắp tới mép dốc bay; đang ở trên khoảng trống */ const sapBay = s => DOC.some(c => s > c.a - 34 && s < c.a), dayDoc = s => DOC.find(c => s >= c.a && s < c.b);
    return Object.assign(R, { id, D, L, XP: 30, DICH: L - 70, W, moc, rong: D.rong, tai, tim, sapBay, dayDoc, DOC, LON, XO });
  }

  /* ================= DỰNG PHẦN CHUNG ================= */
  /* dải chạy dọc đường: mặt cắt CAT = [[lệch ngang, cao], ...] tính theo bề rộng chuẩn, tự co theo chỗ đường hẹp; từ mốc i0 đến i1 */
  function dai(R9, CAT, i0, i1, buoc = 1, uvm = 9) { const P = [], U = [], I = [], m = CAT.length, W2 = R9.rong / 2; let n = 0; const dl = [0]; for (let j = 1; j < m; j++) dl.push(dl[j - 1] + hypot(CAT[j][0] - CAT[j - 1][0], CAT[j][1] - CAT[j - 1][1])); i1 = min(i1, R9.N - 1); for (let i = i0; i <= i1; i += buoc) { const q = R9.W(i), w = R9.w[q]; for (let j = 0; j < m; j++) { const c = CAT[j][0], d = abs(c) > W2 - 1.2 ? c + Math.sign(c) * (w - W2) : c * w / W2, h = typeof CAT[j][1] === 'function' ? CAT[j][1](q) : CAT[j][1]; P.push(R9.x[q] + R9.rx[q] * d + R9.ux[q] * h, R9.y[q] + R9.ry[q] * d + R9.uy[q] * h, R9.z[q] + R9.rz[q] * d + R9.uz[q] * h); U.push(dl[j] / uvm, i * R9.ds / uvm); } if (n) { const k = n * m; for (let j = 0; j < m - 1; j++) I.push(k - m + j, k - m + j + 1, k + j, k + j, k - m + j + 1, k + j + 1); } n++; } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); g.setIndex(I); g.computeVertexNormals(); return g; }
  const mauG = (g, m) => { const c = new Color(m), n = g.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) a.set([c.r, c.g, c.b], i * 3); g.setAttribute('color', new T.BufferAttribute(a, 3)); return g; };
  /* hướng nhìn vào lòng đường của một thứ đặt ở lệch d */
  const huongVao = (p, s) => Math.atan2(s * p.tz, -s * p.tx);

  function moC(id, M, muc) {
    const R9 = duong(id), g = new Group(), C = { id, R9, g, M, muc, S: Gom(), r: giong(id.length * 91 + 7), gio: { value: 0 }, dong: [], VL: {}, an: [], can: [] };
    /* trải từng đoạn 200 mét để chỉ vẽ đoạn đang thấy */
    /* loc: loại đường được nhận. Mặc định mọi chỗ có mặt đường (bỏ khoảng trống dưới dốc bay) */ C.doan = (f, loc = l => l !== 2) => { let a = -1, q = 0; for (let i = 0; i <= R9.N; i++) { const ok = i < R9.N && loc(R9.loai[i]); if (a < 0) { if (ok) a = i; } else if (!ok || i - a >= 80) { const b = min(i, R9.N - 1); if (b - a > 1) f(a, b, q++); a = ok ? i : -1; } } }; C.datBang = l => l === 0;
    /* chỗ đặt cột, đèn, xe đỗ: đường trên đất, không dốc */ C.bang = i => { const q = R9.W(i); return R9.loai[q] === 0 && abs(R9.doc[q]) < .06 && abs(R9.ro[q]) < .05 && R9.w[q] > R9.rong / 2 - .3; }; C.denDuoc = i => { const q = R9.W(i); return R9.loai[q] < 2 && abs(R9.doc[q]) < .13 && abs(R9.ro[q]) < .2 && R9.w[q] > R9.rong / 2 - .4; };
    C.gan = (x, z, r, tranh = -1) => { for (let j = 0; j < R9.N; j += 3) { if (tranh >= 0) { if (abs(j - tranh) < 14) continue; } if ((R9.x[j] - x) ** 2 + (R9.z[j] - z) ** 2 < r * r) return true; } return false; };
    C.vach = (o = {}) => { const W2 = R9.rong / 2, L = [], v = new T.MeshStandardMaterial({ color: o.mau || '#e8ecf4', roughness: .55, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, emissive: o.mau || '#e8ecf4', emissiveIntensity: o.sang ?? .12 }); C.doan((a, b) => { const G = []; for (const d of [-1, 1]) G.push(dai(R9, [[d * (W2 - .5) - .08, .014], [d * (W2 - .5) + .08, .014]], a, b)); for (let i = a; i < b - 1; i += 5) for (const d of [-R9.rong / 6, R9.rong / 6]) G.push(dai(R9, [[d - .07, .014], [d + .07, .014]], i, min(b, i + 2))); const m = new Mesh(T.mergeGeometries(G), v); m.receiveShadow = true; g.add(m); }); void L; };
    /* rải theo ô vuông 80 mét: ô ngoài khung hình hoặc xa hơn xa mét thì khỏi vẽ */
    C.o9 = []; C.raiO = (geo, vl, L, bong, xa = 130) => { const O = new Map(); for (const q of L) { const k = floor(q[0] / 80) + ',' + floor(q[2] / 80); if (!O.has(k)) O.set(k, []); O.get(k).push(q); } for (const [k, D] of O) { const m = PH.rai(g, geo, vl, D, bong), [a, b] = k.split(',').map(Number); C.o9.push({ m, x: a * 80 + 40, z: b * 80 + 40, xa: xa + 57 }); } };
    C.xuatPhat = () => { for (const s9 of [R9.XP, R9.DICH]) { const p = R9.tai(s9), c = anhVe(512, 64, x => { for (let i = 0; i < 32; i++) for (let j = 0; j < 4; j++) { x.fillStyle = (i + j) % 2 ? '#f6f6f6' : '#101014'; x.fillRect(i * 16, j * 16, 16, 16); } }); const m = new Mesh(new T.PlaneGeometry(R9.rong - .8, 2.2), new T.MeshStandardMaterial({ map: c, roughness: .6, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 })); m.rotation.set(-PI / 2, 0, p.goc, 'YXZ'); m.rotation.set(0, 0, 0); m.geometry.rotateX(-PI / 2).rotateY(p.goc); m.position.set(p.x, p.y + .02, p.z); g.add(m); } };
    return C;
  }
  /* cổng xuất phát có màn hình */
  function congDich(C, m1 = '#ff3a8a', m2 = '#4af0ff') { C.mau2 = [m1, m2]; for (const [s9, chu9] of [[C.R9.XP, 'ĐUA VIỆT NAM'], [C.R9.DICH, 'VỀ ĐÍCH']]) { const { R9, S } = C, p = R9.tai(s9), w = R9.rong / 2 + 1.1, ry = p.goc; const v = (x, y, z) => ({ x: p.x + cos(ry) * x + sin(ry) * z, y: p.y + y, z: p.z - sin(ry) * x + cos(ry) * z, ry }); for (const s of [-1, 1]) { S.them('kim', hop(.5, 7.4, .5), { ...v(s * w, 3.7, 0), mau: '#23252f' }); S.them('kim', hop(.9, .5, 1.2), { ...v(s * w, .25, 0), mau: '#30333f' }); S.them('sang', hop(.08, 6.4, .06), { ...v(s * (w - .29), 3.6, .2), mau: m1 }); S.them('sang', hop(.08, 6.4, .06), { ...v(s * (w - .29), 3.6, -.2), mau: m2 }); } for (const [y, h] of [[6.1, .14], [7.6, .14]]) S.them('kim', hop(w * 2 + .5, h, .5), { ...v(0, y, 0), mau: '#23252f' }); for (let i = 0; i < 12; i++) S.them('kim', hop(.09, 1.7, .09), { ...v(-w + (i + .5) * w / 6, 6.85, 0), rz: i % 2 ? .6 : -.6, tt: 'YXZ', mau: '#3a3d4a' }); const t = anhVe(1024, 128, c => { const q = c.createLinearGradient(0, 0, 1024, 0); q.addColorStop(0, m1); q.addColorStop(.5, '#1a0a2a'); q.addColorStop(1, m2); c.fillStyle = q; c.fillRect(0, 0, 1024, 128); c.font = "900 84px 'Alegreya SC','Be Vietnam Pro',sans-serif"; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#fff'; c.shadowColor = '#000'; c.shadowBlur = 14; c.fillText(chu9, 512, 68); for (let i = 0; i < 16; i++) for (let j = 0; j < 4; j++) if ((i + j) % 2) { c.shadowBlur = 0; c.fillRect(i * 9, j * 32, 9, 32); c.fillRect(1024 - i * 9 - 9, j * 32, 9, 32); } }); for (const s of [0, 1]) { const m = new Mesh(new T.PlaneGeometry(w * 2 - .6, 1.36), new T.MeshBasicMaterial({ map: t, toneMapped: false })); const q = v(0, 6.85, s ? .28 : -.28); m.position.set(q.x, q.y, q.z); m.rotation.y = ry + (s ? 0 : PI); C.g.add(m); } } }

  const _x = new V3(), _y = new V3(), _z = new V3(); function khungMT(R9, i, d = 0, h = 0) { i = R9.W(i); _x.set(R9.rx[i], R9.ry[i], R9.rz[i]); _y.set(R9.ux[i], R9.uy[i], R9.uz[i]); _z.set(-R9.dx[i], -R9.dy[i], -R9.dz[i]); return new T.Matrix4().makeBasis(_x, _y, _z).setPosition(R9.x[i] + _x.x * d + _y.x * h, R9.y[i] + _x.y * d + _y.y * h, R9.z[i] + _x.z * d + _y.z * h); }
  function ketCau(C) {
    const { R9, g, S, muc } = C, W2 = R9.rong / 2, [m1, m2] = C.mau2 || ['#ff3a8a', '#4af0ff'], mc = C.mauCau || '#3c4254', vC = new T.MeshStandardMaterial({ color: mc, roughness: .6, metalness: .35 }), vS = new T.MeshBasicMaterial({ vertexColors: true, toneMapped: false }); vS.color.setScalar(1.35);
    /* thân cầu: má cầu và đáy; thấp sát đất thì má kéo xuống tới đất */ const cao = i => R9.y[i] - R9.nen[i], sau = i => { const h = cao(i); return R9.loai[i] > 2 ? -.7 : -(h < 3.2 ? max(.4, h + .7) : max(1.15, 3.9 - (h - 3.2) * 1.6)); }; C.doan((a, b) => { const m = new Mesh(dai(R9, [[W2 + .56, .1], [W2 + .56, sau], [-W2 - .56, sau], [-W2 - .56, .1]], a, b), vC); m.castShadow = muc > 1; m.receiveShadow = true; g.add(m); }, l => l === 1 || l > 2);
    /* trụ cầu */ for (let i = 5; i < R9.N; i += 9) { const h = cao(i); if (R9.loai[i] !== 1 || h < 3.4) continue; const X = R9.x[i], Z = R9.z[i]; let vuong = 0; for (let j = 0; j < R9.N && !vuong; j += 2) if (abs(j - i) > 16 && R9.loai[j] !== 2 && R9.y[j] < R9.y[i] - 4 && hypot(R9.x[j] - X, R9.z[j] - Z) < W2 + 3) vuong = 1; if (vuong) continue; const goc = Math.atan2(-R9.tx[i], -R9.tz[i]), y0 = R9.nen[i] - 1.5, cot = R9.y[i] - 1.1 - y0; S.them('bt', hop(2.3, cot, 1.7), { x: X, y: y0 + cot / 2, z: Z, ry: goc, mau: mc }); S.them('bt', hop(R9.w[i] * 2 - 1.5, 1, 2.2), { x: X, y: R9.y[i] - 1.5, z: Z, ry: goc, mau: mc }); S.them('sang', hop(.1, max(.5, cot - 3), .06), { x: X + sin(goc) * .88, y: y0 + cot / 2, z: Z + cos(goc) * .88, ry: goc, mau: i % 2 ? m1 : m2 }); }
    const gan=(vl,geo,i,d,h,mau)=>S.them(vl,geo,{mau,sau:khungMT(R9,i,d,h)});
    /* cuối đường: tường chắn */ { const e = R9.N - 2; gan('bt', hop(R9.rong + 2, 2.2, 1.2), e, 0, 1.1, '#c8281e'); gan('sang', hop(R9.rong, .16, 1.24), e, 0, 1.9, '#ffffff'); }
  }

  /* ================= GHÉP LẠI ================= */
  const CANH = {};
  function dung(id, M, muc) {
    const C = moC(id, M, muc), { R9, g, S } = C; C.den = []; CANH[id](C); const W2 = R9.rong / 2;
    /* mặt đường */ const gu = C.uot && muc ? PH.guong(M, muc > 1 ? .5 : .36) : null; C.guong = gu; const tex = PH.nhua(muc ? 512 : 256), vD = PH.duongUot(tex, gu, { uot: C.uot ? .8 : 0, env: C.uot ? 1.1 : .7 }); C.vDuong = vD; if (C.mauDuong) vD.color.set(C.mauDuong); C.doan((a, b) => { const m = new Mesh(dai(R9, [[-W2 - .02, 0], [-W2 / 2, 0], [0, 0], [W2 / 2, 0], [W2 + .02, 0]], a, b), vD); m.receiveShadow = true; m.name = 'duong'; g.add(m); C.an.push(m); }); C.vach(C.vachO);
    for(const f of R9.forks) {
      const a=R9.moc(f.a), b=R9.moc(f.b), r=R9.right;
      const road=new Mesh(dai(r,[[-W2,.008],[0,.008],[W2,.008]],a,b),vD);
      road.receiveShadow=true; g.add(road);
      const marks=[];
      for(const d of [-W2+.5,W2-.5]) marks.push(dai(r,[[d-.08,.03],[d+.08,.03]],a,b));
      for(let i=a;i<b-2;i+=5) for(const d of [-W2/3,W2/3]) marks.push(dai(r,[[d-.07,.03],[d+.07,.03]],i,i+2));
      g.add(new Mesh(T.mergeGeometries(marks),new T.MeshStandardMaterial({color:0xeeeeeb})));
    } C.xuatPhat(); ketCau(C);
    /* nền đất */ if (C.nenD) { let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; for (let i = 0; i < R9.N; i++) { x0 = min(x0, R9.x[i]); x1 = max(x1, R9.x[i]); z0 = min(z0, R9.z[i]); z1 = max(z1, R9.z[i]); } const n = new Mesh(new T.PlaneGeometry(x1 - x0 + 700, z1 - z0 + 700).rotateX(-PI / 2), C.vNen || new T.MeshStandardMaterial({ color: C.nenD, roughness: .9 })); n.position.set((x0 + x1) / 2, -.06, (z0 + z1) / 2); n.receiveShadow = true; g.add(n); C.tam9 = [(x0 + x1) / 2, (z0 + z1) / 2]; C.an.push(n); }
    const m9 = o => new T.MeshStandardMaterial({ vertexColors: true, ...o }); const VL = { nhua: m9({ roughness: .7 }), kim: m9({ roughness: .35, metalness: .8 }), bt: m9({ roughness: .85 }), go: m9({ roughness: .9 }), da: m9({ roughness: .95 }), son: m9({ roughness: .4 }), mo: m9({ roughness: .95, side: T.DoubleSide }), sang: new T.MeshBasicMaterial({ vertexColors: true, toneMapped: false }), ...C.VL }; VL.sang.color.setScalar(1.3); S.ra(VL, g, muc > 1);
    /* trời, sương, đèn */ const tr = C.troiM = PH.troi(C.troi); g.add(tr); M.canh.fog = new T.FogExp2(C.suong[0], C.suong[1]); const he = new T.HemisphereLight(...C.hemi), mt = new T.DirectionalLight(C.mt[0], C.mt[1]); mt.position.set(...C.mt[2]); C.mtV = new V3(...C.mt[2]); if (muc) { mt.castShadow = true; mt.shadow.mapSize.set(muc > 1 ? 2048 : 1024, muc > 1 ? 2048 : 1024); const c = mt.shadow.camera; c.left = c.bottom = -26; c.right = c.top = 26; c.near = 1; c.far = 190; mt.shadow.bias = -.0006; mt.shadow.normalBias = .03; } g.add(he, mt, mt.target); C.den9 = mt; if (C.chan) { let xa9 = 0; for (let i = 0; i < R9.N; i += 4) xa9 = max(xa9, hypot(R9.x[i] - C.tam9[0], R9.z[i] - C.tam9[1])); const ch = PH.chanTroi(xa9 + 190, 260, C.chan[0], C.chan[1]); ch.position.x = C.tam9[0]; ch.position.z = C.tam9[1]; g.add(ch); } M.canh.environment = muc ? PH.phanChieu(M.ren, PH.troi(C.troi), C.env) : null; M.canh.environmentIntensity = C.envK ?? .75; if (C.mua && muc) { C.muaM = PH.mua(muc > 1 ? 1100 : 500); if (C.muaM) g.add(C.muaM); vD.userData.u.mua9.value = 1; } M.canh.add(g); if (M.bloom) { const [a, b] = C.choi || [.42, .86]; M.bloom.strength = a; M.bloom.threshold = b; }
    C.buoc = (t, dt, p) => { C.gio.value = t; tr.u.t.value = t; tr.position.copy(M.cam.position); vD.userData.u.t9.value = t; for (const f of C.dong) f(t, dt); { const q = M.cam.position; for (const o of C.o9) o.m.visible = hypot(o.x - q.x, o.z - q.z) < o.xa; } if (C.muaM) { const u = C.muaM.u; u.t.value = t; u.c.value.copy(M.cam.position); if (p) u.v.value.set(p.vx || 0, 0, p.vz || 0); } if (p) { const y = p.y || 0; mt.target.position.set(p.x, y, p.z); mt.position.set(p.x + C.mtV.x, y + C.mtV.y, p.z + C.mtV.z); } if (C.guong) { const q = R9.moc(p ? p.s : 0), b = R9.loai[q] < 2 && abs(R9.doc[q]) < .04 && abs(R9.ro[q]) < .06 ? 1 : 0; C.uotK = (C.uotK ?? 1) + (b - (C.uotK ?? 1)) * min(1, dt * 5); C.caoGuong = R9.y[q]; vD.userData.u.uot9.value = .8 * C.uotK * (M.hieu ? 0 : 1); } };
    C.bo = () => { M.canh.environment?.dispose(); M.canh.environment=null; M.canh.remove(g); g.traverse(o => { if(o.isInstancedMesh) o.dispose(); if (o.geometry) o.geometry.dispose(); const L = Array.isArray(o.material) ? o.material : o.material ? [o.material] : []; for (const m of L) m.dispose && m.dispose(); }); if (gu) gu.rt.dispose(); }; return C;
  }
  return { DUONG, IDD, duong, dai, khungMT, dung, CANH, moC, congDich, huongVao, mauG };
})();
