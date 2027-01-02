/* CHIẾN TRƯỜNG: đồ nghề chung (toán, nhiễu, hoa văn, chất liệu, gom khối). Mọi hình đều dựng bằng code, không tải ảnh.
 * Mọi tệp ct-*.js dùng chung một chỗ: window.CT. Cần window.T3 (ban-sung-3d.js). Ghi chú: tools/chien-tranh/DOC.md */
window.CT = {};
(function () {
  'use strict';
  const T = window.T3, CT = window.CT, { Vector3: V3, Matrix4: M4, Quaternion: Q4, Color, BufferGeometry, BufferAttribute } = T;
  const { sin, cos, abs, min, max, floor, hypot, PI, sqrt, atan2 } = Math;
  const kep = (x, a = 0, b = 1) => (x < a ? a : x > b ? b : x), tron = (a, b, t) => a + (b - a) * t, muot = (a, b, x) => { x = kep((x - a) / (b - a)); return x * x * (3 - 2 * x); };
  /* lệch góc ngắn nhất từ a tới b */
  const lechGoc = (a, b) => { let d = (b - a) % (2 * PI); if (d > PI) d -= 2 * PI; if (d < -PI) d += 2 * PI; return d; };
  const tien = (a, b, n) => (a < b ? min(a + n, b) : max(a - n, b));
  const giong = s => { s = s | 0 || 1; return () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
  const bam = (x, y, s) => { let h = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(s, 1274126177) | 0; h = Math.imul(h ^ h >>> 13, 1274126177); return ((h ^ h >>> 16) >>> 0) / 4294967296; };
  const nhieu = (x, y, s = 0) => { const a = floor(x), b = floor(y), u = x - a, v = y - b, p = u * u * (3 - 2 * u), q = v * v * (3 - 2 * v); return tron(tron(bam(a, b, s), bam(a + 1, b, s), p), tron(bam(a, b + 1, s), bam(a + 1, b + 1, s), p), q); };
  const fbm = (x, y, n = 4, s = 0) => { let a = .5, r = 0, t = 0; for (let i = 0; i < n; i++) { r += a * nhieu(x, y, s + i); t += a; a *= .5; x = x * 2.03 + 17.1; y = y * 2.03 + 9.7; } return r / t; };
  /* nhiễu lặp lại được trên ô [0,1), o ô mỗi cạnh */
  const nhieuL = (u, v, o, s) => { const x = u * o, y = v * o, a = floor(x), b = floor(y), p0 = x - a, q0 = y - b, p = p0 * p0 * (3 - 2 * p0), q = q0 * q0 * (3 - 2 * q0), m = k => ((k % o) + o) % o; return tron(tron(bam(m(a), m(b), s), bam(m(a + 1), m(b), s), p), tron(bam(m(a), m(b + 1), s), bam(m(a + 1), m(b + 1), s), p), q); };
  const fbmL = (u, v, o, n, s) => { let a = .5, r = 0, t = 0; for (let i = 0; i < n; i++) { r += a * nhieuL(u, v, o, s + i); t += a; a *= .5; o *= 2; } return r / t; };
  const R = (a, b) => a + Math.random() * (b - a), chon = a => a[Math.random() * a.length | 0];
  const xao = a => { a = a.slice(); for (let i = a.length; i > 1;) { const j = Math.random() * i-- | 0;[a[i], a[j]] = [a[j], a[i]]; } return a; };
  Object.assign(CT, { kep, tron, muot, lechGoc, tien, giong, bam, nhieu, fbm, nhieuL, fbmL, R, chon, xao });

  /* ---------- hoa văn ---------- */
  const anhSo = (d, n, srgb, m = n) => { const x = new T.DataTexture(d, n, m); x.wrapS = x.wrapT = T.RepeatWrapping; x.magFilter = T.LinearFilter; x.minFilter = T.LinearMipmapLinearFilter; x.generateMipmaps = true; x.anisotropy = CT.muc > 1 ? 8 : 4; if (srgb) x.colorSpace = T.SRGBColorSpace; x.needsUpdate = true; return x; };
  /* ham(u,v) -> [cao, r, g, b, nhám, kim loại] */
  const chatLieu = (n, ham, manh) => {
    const c = new Uint8Array(n * n * 4), nm = new Uint8Array(n * n * 4), rm = new Uint8Array(n * n * 4), h = new Float32Array(n * n);
    for (let y = 0, i = 0; y < n; y++) for (let x = 0; x < n; x++, i++) { const q = ham(x / n, y / n); h[i] = q[0]; c[i * 4] = kep(q[1]) * 255; c[i * 4 + 1] = kep(q[2]) * 255; c[i * 4 + 2] = kep(q[3]) * 255; c[i * 4 + 3] = 255; rm[i * 4] = 255; rm[i * 4 + 1] = kep(q[4]) * 255; rm[i * 4 + 2] = kep(q[5] || 0) * 255; rm[i * 4 + 3] = 255; }
    phap(h, n, manh, nm); return { map: anhSo(c, n, 1), normalMap: anhSo(nm, n), roughnessMap: anhSo(rm, n) };
  };
  const phap = (h, n, manh, nm, lech = 0) => { for (let y = 0, i = 0; y < n; y++) for (let x = 0; x < n; x++, i++) { const a = (h[y * n + (x + 1) % n] - h[y * n + (x + n - 1) % n]) * manh, b = (h[((y + 1) % n) * n + x] - h[((y + n - 1) % n) * n + x]) * manh, l = 1 / hypot(a, b, 1); nm[i * 4 + lech] = (-a * l * .5 + .5) * 255; nm[i * 4 + 1 + lech] = (-b * l * .5 + .5) * 255; if (!lech) { nm[i * 4 + 2] = (l * .5 + .5) * 255; nm[i * 4 + 3] = 255; } } };
  const anhVe = (w, h, ve, srgb = true) => { const c = document.createElement('canvas'); c.width = w; c.height = h; ve(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); if (srgb) t.colorSpace = T.SRGBColorSpace; t.anisotropy = CT.muc > 1 ? 8 : 4; return t; };
  Object.assign(CT, { anhSo, chatLieu, phap, anhVe });

  /* ---------- gom khối: mỗi chất liệu một lưới ----------
   * màu trắng tinh (#ffffff) trên khí tài nghĩa là "sơn rằn ri", màu khác là giữ nguyên */
  const tam = new M4(), tq = new Q4(), te = new T.Euler(), tv = new V3(), ts = new V3(), tc = new Color(), nho = new Map();
  const mau3 = h => { let c = nho.get(h); if (!c) { tc.set(h); c = [tc.r, tc.g, tc.b]; nho.set(h, c); } return c; };
  const MAT = [[1, 0, 0, 0, 1, 0, 0, 0, -1], [-1, 0, 0, 0, 1, 0, 0, 0, 1], [0, 1, 0, 0, 0, -1, 1, 0, 0], [0, -1, 0, 0, 0, 1, 1, 0, 0], [0, 0, 1, 0, 1, 0, 1, 0, 0], [0, 0, -1, 0, 1, 0, -1, 0, 0]]; // pháp, trên, ngang
  class Khoi {
    constructor() { this.L = {}; this.M = null; }
    lay(m) { return this.L[m] || (this.L[m] = { p: [], n: [], u: [], c: [], i: [], k: 0 }); }
    /* gốc riêng cho cả món: mọi khối thêm sau đó đều tính theo gốc này */
    goc(x = 0, y = 0, z = 0, ry = 0, rx = 0, rz = 0) { this.M = new M4().compose(new V3(x, y, z), new Q4().setFromEuler(new T.Euler(rx, ry, rz, 'YXZ')), new V3(1, 1, 1)); return this; }
    het() { this.M = null; return this; }
    /* hộp tâm (x,y,z), hoa văn tính theo mét. bo: bỏ mặt nào (chuỗi 'd' đáy, 't' trên) */
    hop(m, x, y, z, w, h, d, mau = '#fff0', ry = 0, rx = 0, rz = 0, bo = '') {
      if (this.vat && !CT.NHE && !bo && CT.muc && min(w, h, d) > .03 && max(w, h, d) > .12) return this.geo(m, CT.Gom.hop(w, h, d, min(this.vat, min(w, h, d) * .24)), x, y, z, mau === '#fff0' ? '#ffffff' : mau, ry, rx, rz);
      const b = this.lay(m), c = mau3(mau === '#fff0' ? '#ffffff' : mau), s = [w / 2, h / 2, d / 2]; let E = null;
      if (ry || rx || rz || this.M) { tam.compose(tv.set(x, y, z), tq.setFromEuler(te.set(rx, ry, rz, 'YXZ')), ts.set(1, 1, 1)); if (this.M) tam.premultiply(this.M); E = tam.elements; }
      for (let f = 0; f < 6; f++) {
        if (bo && ((f === 3 && bo.includes('d')) || (f === 2 && bo.includes('t')))) continue; const q = MAT[f], tren = abs(q[1]), W = f < 2 ? d : w, H = tren ? d : h;
        for (let k = 0; k < 4; k++) { const a = k === 0 || k === 3 ? -1 : 1, e = k < 2 ? -1 : 1; let px = (q[0] + q[3] * e + q[6] * a) * s[0], py = (q[1] + q[4] * e + q[7] * a) * s[1], pz = (q[2] + q[5] * e + q[8] * a) * s[2], nx = q[0], ny = q[1], nz = q[2];
          if (E) { const X = px, Y = py, Z = pz; px = E[0] * X + E[4] * Y + E[8] * Z + E[12]; py = E[1] * X + E[5] * Y + E[9] * Z + E[13]; pz = E[2] * X + E[6] * Y + E[10] * Z + E[14]; const A = nx, B = ny, C = nz; nx = E[0] * A + E[4] * B + E[8] * C; ny = E[1] * A + E[5] * B + E[9] * C; nz = E[2] * A + E[6] * B + E[10] * C; } else { px += x; py += y; pz += z; }
          b.p.push(px, py, pz); b.n.push(nx, ny, nz); b.u.push(a * W / 2 + x + z, e * H / 2 + y); b.c.push(c[0], c[1], c[2]); }
        b.i.push(b.k, b.k + 1, b.k + 2, b.k, b.k + 2, b.k + 3); b.k += 4;
      } return this;
    }
    /* tấm phẳng 4 góc [x,y,z] ngược chiều kim đồng hồ, uv: [u0,v0,u1,v1] hoặc tính theo mét */
    tam(m, A, B, C, D, mau = '#ffffff', uv) {
      const b = this.lay(m), c = mau3(mau), P = [A, B, C, D].map(q => { const v = new V3(...q); return this.M ? v.applyMatrix4(this.M) : v; }), n = new V3().subVectors(P[1], P[0]).cross(new V3().subVectors(P[3], P[0])).normalize(), W = P[0].distanceTo(P[1]), H = P[0].distanceTo(P[3]), U = uv ? [[uv[0], uv[1]], [uv[2], uv[1]], [uv[2], uv[3]], [uv[0], uv[3]]] : [[0, 0], [W, 0], [W, H], [0, H]];
      if (n.lengthSq() < .5) n.subVectors(P[2], P[1]).cross(new V3().subVectors(P[3], P[1])).normalize();
      for (let k = 0; k < 4; k++) { b.p.push(P[k].x, P[k].y, P[k].z); b.n.push(n.x, n.y, n.z); b.u.push(U[k][0], U[k][1]); b.c.push(...c); } b.i.push(b.k, b.k + 1, b.k + 2, b.k, b.k + 2, b.k + 3); b.k += 4; return this;
    }
    /* hình bất kỳ của three.js, đặt tại chỗ. s: số hoặc [sx,sy,sz] */
    geo(m, g, x = 0, y = 0, z = 0, mau = '#ffffff', ry = 0, rx = 0, rz = 0, s = 1) {
      const b = this.lay(m), c = mau3(mau), P = g.attributes.position, N = g.attributes.normal, U = g.attributes.uv, n = P.count; if (Array.isArray(s)) ts.set(...s); else ts.set(s, s, s);
      tam.compose(tv.set(x, y, z), tq.setFromEuler(te.set(rx, ry, rz, 'YXZ')), ts); if (this.M) tam.premultiply(this.M); const nm = new T.Matrix4().copy(tam).invert().transpose(), v = new V3();
      for (let i = 0; i < n; i++) { v.fromBufferAttribute(P, i).applyMatrix4(tam); b.p.push(v.x, v.y, v.z); v.fromBufferAttribute(N, i).transformDirection(nm); b.n.push(v.x, v.y, v.z); b.u.push(U ? U.getX(i) : P.getX(i) + P.getZ(i), U ? U.getY(i) : P.getY(i)); b.c.push(...c); }
      if (g.index) for (let i = 0; i < g.index.count; i++) b.i.push(b.k + g.index.getX(i)); else for (let i = 0; i < n; i++) b.i.push(b.k + i); b.k += n; return this;
    }
    tru(m, x, y, z, r0, r1, h, mau, n = 12, ry = 0, rx = 0, rz = 0) { return this.geo(m, hinhTru(r0, r1, h, n), x, y, z, mau, ry, rx, rz); }
    xuat() { const O = {}; for (const m in this.L) { const b = this.L[m]; if (!b.k) continue; const g = new BufferGeometry(); g.setAttribute('position', new BufferAttribute(new Float32Array(b.p), 3)); g.setAttribute('normal', new BufferAttribute(new Float32Array(b.n), 3)); g.setAttribute('uv', new BufferAttribute(new Float32Array(b.u), 2)); g.setAttribute('color', new BufferAttribute(new Float32Array(b.c), 3)); g.setIndex(new BufferAttribute(b.k > 65535 ? new Uint32Array(b.i) : new Uint16Array(b.i), 1)); O[m] = g; } return O; }
    /* thành lưới gắn vào cha */
    vao(cha, VL, { bong = true, nhan = true } = {}) { const G = this.xuat(), A = []; for (const m in G) { const o = new T.Mesh(G[m], VL[m] || VL.son); o.castShadow = bong && m !== 'kinh'; o.receiveShadow = nhan; o.name = m; cha.add(o); A.push(o); } return A; }
  }
  const kho = new Map(), hinhTru = (a, b, h, n) => { const k = [a, b, h, n].join(); let g = kho.get(k); if (!g) { g = new T.CylinderGeometry(a, b, h, n); kho.set(k, g); if (kho.size > 400) kho.clear(); } return g; };
  CT.Khoi = Khoi; CT.hinhTru = hinhTru; CT.cauG = new T.SphereGeometry(1, 16, 10); CT.nuaCau = new T.SphereGeometry(1, 12, 5, 0, PI * 2, 0, PI / 2); /* quả, hoa: nhỏ mà nhiều nên để ít mặt */ const quaG = [[5, 3], [6, 4], [8, 5]].map(q => new T.SphereGeometry(1, ...q)); Object.defineProperty(CT, 'quaG', { get: () => quaG[CT.muc ?? 2] });

  /* lưới từ hàm P(u,v) -> [x,y,z] */
  CT.luoi = (P, nu, nv) => { const p = [], u = [], I = []; for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) { p.push(...P(i / nu, j / nv)); u.push(i / nu * 4, j / nv * 4); } for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const a = i * (nv + 1) + j, b = a + 1, c = a + nv + 1, d = c + 1; I.push(a, c, b, b, c, d); } const g = new BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(u, 2)); g.setIndex(I); g.computeVertexNormals(); return g; };
  /* đa giác phẳng [[a,b],...] đùn dày, có vát mép */
  CT.dun = (D, day, vat = 0) => { const s = new T.Shape(); D.forEach((p, i) => (i ? s.lineTo(p[0], p[1]) : s.moveTo(p[0], p[1]))); const g = new T.ExtrudeGeometry(s, { depth: day - vat * 2, bevelEnabled: vat > 0, bevelSize: vat, bevelThickness: vat, bevelSegments: 1, steps: 1 }); g.translate(0, 0, -(day - vat * 2) / 2); return g; };
  /* nội suy theo mốc [[x,y],...] */
  CT.cong = D => x => { if (x <= D[0][0]) return D[0][1]; for (let i = 1; i < D.length; i++) if (x <= D[i][0]) { const a = D[i - 1], b = D[i], t = (x - a[0]) / (b[0] - a[0]); return a[1] + (b[1] - a[1]) * t; } return D[D.length - 1][1]; };

  /* ---------- chất liệu dùng chung ---------- */
  CT.nhiet = { value: 0 };              // 1: kính nhiệt của UAV, xe tăng
  CT.taoVL = function () {
    const n = CT.muc ? 512 : 256, VL = {}, S = T.MeshStandardMaterial;
    const mk = (t, o = {}, lap = .5) => { for (const k of ['map', 'normalMap', 'roughnessMap']) t[k].repeat.set(lap, lap); return new S({ ...t, vertexColors: true, roughness: 1, metalness: 0, envMapIntensity: .55, ...o }); };
    VL.vua = mk(chatLieu(n, (u, v) => { const a = fbmL(u, v, 4, 4, 1), b = fbmL(u, v, 32, 3, 7), vet = muot(.52, .8, fbmL(u, v * .25, 8, 3, 21)) * .2, nut = abs(fbmL(u, v, 6, 4, 33) - .5) < .006 ? .75 : 1, s = (.78 + a * .2 + b * .08 - vet) * nut; return [b * .6 + nut * .6, s, s * .985, s * .96, .88 + b * .1]; }, 2.2), {}, .25);
    VL.betong = mk(chatLieu(n, (u, v) => { const a = fbmL(u, v, 3, 5, 3), b = fbmL(u, v, 64, 2, 17), lo = b > .82 ? .7 : 1, m = (v * 2 % 1 < .012 || u * 1 % 1 < .006) ? .7 : 1, s = (.62 + a * .32) * lo * m; return [b * .4 + lo * .5 + m, s, s * .99, s * .96, .9]; }, 2), {}, .25);
    VL.gach = mk(chatLieu(n, (u, v) => { const H = 26, h = floor(v * H), x = (u * 9 + (h % 2) * .5) % 9, c = floor(x), a = x - c, b = v * H - h, m = min(min(a, 1 - a) * 2.2, min(b, 1 - b)), g = muot(.05, .14, m), t = bam(c, h, 4), f = fbmL(u, v, 32, 3, 9), s = .55 + t * .35 + f * .2; return [g * (.7 + f * .4), tron(.72, s * 1.02, g), tron(.7, s * .98, g), tron(.66, s * .95, g), .93]; }, 4), {}, .5);
    VL.ngoi = mk(chatLieu(n, (u, v) => { const x = u * 8 % 1, y = v * 8 % 1, w = sin(x * PI), t = bam(floor(u * 8), floor(v * 8), 5), f = fbmL(u, v, 16, 3, 2), s = (.5 + w * .35) * (.75 + t * .3) * (.8 + f * .3) * (y < .1 ? .6 : 1); return [w + (1 - y) * .5, s, s, s, .85]; }, 4), {}, .5);
    VL.ton = mk(chatLieu(n, (u, v) => { const w = sin(u * 32 * PI) * .5 + .5, f = fbmL(u, v, 6, 4, 8), ri = muot(.56, .75, fbmL(u, v * .4, 9, 4, 41)), s = .72 + w * .2 - f * .1; return [w, tron(s, .42, ri), tron(s, .24, ri), tron(s, .13, ri), tron(.45, .95, ri), tron(.5, 0, ri)]; }, 3), { metalness: 1 }, .25);
    /* mảng gỉ giữ màu nâu cam của gỉ, không bị nhuộm theo màu sơn thành đốm đen; mỗi chỗ đậm nhạt khác nhau */ VL.ton.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace('#include <color_fragment>', 'vec3 goc9=diffuseColor.rgb;\n#include <color_fragment>\n{float q9=smoothstep(1.25,2.4,goc9.r/max(goc9.b,.01));diffuseColor.rgb=mix(diffuseColor.rgb,mix(vec3(.2,.075,.032),vec3(.34,.15,.06),fract(vMapUv.x*.37+vMapUv.y*.61))*(.7+goc9.r),q9*.88);}'); }; VL.ton.customProgramCacheKey = () => 'ton9';
    VL.go = mk(chatLieu(n, (u, v) => { const c = floor(u * 6), a = u * 6 - c, N = fbmL(u, v * .15, 24, 3, 6 + c), s = (.55 + N * .4 + bam(c, 0, 3) * .15) * (a < .03 ? .4 : 1); return [N + (a < .03 ? -1 : 0), s, s * .98, s * .95, .85]; }, 2.5), {}, .5);
    VL.nhua = mk(chatLieu(n, (u, v) => { const b = fbmL(u, v, 90, 2, 5), a = fbmL(u, v, 4, 4, 15), s = .5 + b * .35 + a * .2; return [b, s, s, s, .9]; }, 2), {}, .25);
    VL.vai = mk(chatLieu(256, (u, v) => { const x = sin(u * 128 * PI) * sin(v * 128 * PI), f = fbmL(u, v, 5, 4, 12), s = .8 + x * .1 + f * .15; return [x * .2 + f, s, s, s, .97]; }, 2), {}, 1);
    VL.thep = new S({ vertexColors: true, roughness: .42, metalness: .75, envMapIntensity: .8 });
    VL.den = new S({ vertexColors: true, roughness: .8, metalness: .1, envMapIntensity: .5 });
    VL.kinh = new S({ vertexColors: true, roughness: .07, metalness: .85, envMapIntensity: 1.3 });
    VL.kinhb = new S({ vertexColors: true, transparent: true, opacity: .36, roughness: .04, metalness: .15, envMapIntensity: 1.7, depthWrite: false, side: T.DoubleSide });
    VL.sang = new T.MeshBasicMaterial({ vertexColors: true, toneMapped: true });
    /* mặt tiền: một tờ gồm 8x4 ô cửa (vẽ ở ct-nha.js) */
    CT.VL = VL; if (CT.veMatTien) CT.veMatTien(VL); CT.hoaSon = null; return VL;
  };
  /* lớp sơn khí tài: rằn ri theo vị trí trên thân, mép xước lộ thép, khe bám bẩn, chỗ khuất tối lại, bùn bám chân, bụi phủ nóc.
   * C: 3 màu. o.kh: trường khối (CT.truongKhoi). o.chung: dùng chung nút cháy, nhiệt với tấm khác */
  let rong3 = null;
  CT.son = function (C, o = {}) {
    const n9 = CT.muc > 1 ? 1024 : CT.muc ? 512 : 256, t = CT.hoaSon || (CT.hoaSon = CT.chatLieu(n9, (u, v) => { const a = fbmL(u, v, 8, 4, 51), b = fbmL(u, v, 90, 2, 61), x = muot(.69, .75, fbmL(u * 1, v, 26, 3, 71)), g1 = min(abs((u * 4) % 1 - .5), 9), ke = (k, w) => 1 - muot(0, w, abs(((k % 1) + 1) % 1 - .5)), s1 = max(ke(v * 2 + .5, .007), ke(u * 2 + .5 + (floor(v * 2) % 2) * .31, .007)), bu = (() => { const x9 = (u * 16) % 1 - .5, y9 = (v * 2) % 1 - .07; return hypot(x9 / 16, y9 / 2) < .0062 ? 1 : 0; })(), xu = muot(.74, .78, fbmL(u * 1, v * 9 % 1, 14, 3, 81)) * .6, s = .9 + a * .07 + b * .06 - xu * .08; void g1; void s1; void bu; return [b * .22 + a * .5 - x * .12, s, s, s, .52 + a * .22 + b * .12 - x * .14, x * .4]; }, 1.7));
    if (!rong3) { rong3 = new T.Data3DTexture(new Uint8Array([110]), 1, 1, 1); rong3.format = T.RedFormat; rong3.needsUpdate = true; }
    const m = new T.MeshStandardMaterial({ map: t.map, normalMap: t.normalMap, roughnessMap: t.roughnessMap, vertexColors: true, roughness: o.nham ?? 1, metalness: o.kim ?? .3, envMapIntensity: o.env ?? .8 }), K = o.chung || { chay: { value: 0 }, nhiet: CT.nhiet, nong: { value: o.nong ?? .9 } }, kh = o.kh, U = { ...K, doL: K.doL || (K.doL = { value: 0 }), c1: { value: new Color(C[0]) }, c2: { value: new Color(C[1]) }, c3: { value: new Color(C[2]) }, co: { value: o.co || .55 }, bui: { value: o.bui ?? .55 }, mbui: { value: new Color(o.mbui || '#5d4c38') }, duong: { value: o.duong || 0 }, day: { value: o.day || 0 }, kh: { value: kh ? kh.t : rong3 }, khM: { value: kh ? kh.mn : new V3() }, khC: { value: kh ? kh.co : new V3(1, 1, 1) }, coKh: { value: kh ? 1 : 0 }, xuoc: { value: o.xuoc ?? 1 }, khV: { value: kh ? kh.v : .05 } };
    m.userData.U = U; m.userData.K = K; m.onBeforeCompile = s => { Object.assign(s.uniforms, U);
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vO,vNo;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvO=position;vNo=normal;');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
varying vec3 vO,vNo;uniform highp sampler3D kh;uniform vec3 c1,c2,c3,mbui,khM,khC;uniform float doL,co,bui,chay,nhiet,nong,duong,day,coKh,xuoc,khV;float gAo,gKim,gBan,gTr;vec3 gTn;uniform mat3 normalMatrix;
float hb(vec3 p){return fract(sin(dot(p,vec3(127.1,311.7,74.7)))*43758.5453);}
float nb(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(hb(i),hb(i+vec3(1,0,0)),f.x),mix(hb(i+vec3(0,1,0)),hb(i+vec3(1,1,0)),f.x),f.y),mix(mix(hb(i+vec3(0,0,1)),hb(i+vec3(1,0,1)),f.x),mix(hb(i+vec3(0,1,1)),hb(i+vec3(1,1,1)),f.x),f.y),f.z);}
float K9(vec3 p,float l){return textureLod(kh,(p-khM)/khC,l).r;}`)
        .replace('#include <color_fragment>', `float laSon=step(.995,min(vColor.r,min(vColor.g,vColor.b)));vec3 cp=vO*co;float n0=nb(vO*7.),n1=nb(cp+3.)*.62+nb(cp*2.3)*.3+n0*.08,n2=nb(cp*1.1+19.)*.62+nb(cp*2.7+7.)*.3+n0*.08;vec3 ran=mix(c1,c2,smoothstep(.505,.52,n1));ran=mix(ran,c3,smoothstep(.605,.62,n2));
if(day>0.)ran=mix(ran,c3,smoothstep(.1,-.1,vO.y)*day);if(duong>0.){vec2 g=abs(fract(vec2(vO.z*.55,vO.x*.8))-.5);ran*=1.-.3*duong*max(smoothstep(.488,.496,g.x),smoothstep(.486,.495,g.y));}
diffuseColor.rgb*=mix(vColor.rgb,ran,laSon);float bd=bui*smoothstep(1.35,.15,vO.y+nb(vO*3.)*.8)*smoothstep(.25,.55,nb(vO*5.+3.)+.25);gAo=1.;gKim=0.;gBan=bd;gTr=0.;gTn=vNo;
if(coKh>0.){vec3 nn=normalize(vNo);float e=K9(vO,0.),e1=K9(vO+nn*khV*2.2,1.1),e2=K9(vO+nn*khV*6.,2.5),e3=K9(vO+nn*khV*13.,3.6);gAo=clamp(1.18-max(e1-.1,0.)*1.05-max(e2-.06,0.)*.95-max(e3-.05,0.)*.9,.14,1.);float wr=nb(vO*23.)*.6+nb(vO*57.)*.4;vec2 h9=vec2(khV*1.1,0.);vec3 gd=vec3(K9(vO+h9.xyy,.7)-K9(vO-h9.xyy,.7),K9(vO+h9.yxy,.7)-K9(vO-h9.yxy,.7),K9(vO+h9.yyx,.7)-K9(vO-h9.yyx,.7));float dd=length(gd);if(dd>.02){gTn=-gd/dd;gTr=smoothstep(.47,.3,e)*smoothstep(-.1,.35,dot(gTn,nn))*.9;}float mep=smoothstep(.33,.17,e-(wr-.5)*.16)*smoothstep(.34,.6,K9(vO-nn*khV*1.6,0.))*xuoc;gKim=smoothstep(.56,.7,mep*(.16+wr));diffuseColor.rgb*=1.+.22*mep*(1.-gKim);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.2,.19,.18),gKim*.85*laSon);
float ban=smoothstep(.5,.72,e+(wr-.5)*.2);float chay9=nb(vec3(vO.x*11.,vO.y*1.3,vO.z*11.));ban=max(ban,smoothstep(.5,.8,chay9)*.5*(1.-abs(nn.y)));diffuseColor.rgb=mix(diffuseColor.rgb,mbui*.42,ban*.42*step(.01,bui));float phu=smoothstep(.55,1.,nn.y)*smoothstep(.35,.8,nb(vO*1.7)+.1)*bui*.42;diffuseColor.rgb=mix(diffuseColor.rgb,mbui*1.5,phu);gBan=max(gBan,max(phu,ban*.5));diffuseColor.rgb*=mix(vec3(.42,.4,.4),vec3(1.),gAo);}
diffuseColor.rgb=mix(diffuseColor.rgb,mbui*(.55+.7*nb(vO*9.)),bd*.8);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.018,.016,.015)+.05*nb(vO*5.),chay);`)
        .replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\nif(gTr>0.)normal=normalize(mix(normal,normalize(normalMatrix*gTn),gTr));').replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor=clamp(mix(roughnessFactor,.3,gKim)+gBan*.35+chay*.3,.08,1.);')
        .replace('#include <metalnessmap_fragment>', '#include <metalnessmap_fragment>\nmetalnessFactor=mix(metalnessFactor,.95,gKim)*(1.-gBan)*(1.-chay);')
        .replace('#include <aomap_fragment>', '#include <aomap_fragment>\nreflectedLight.indirectDiffuse*=gAo;reflectedLight.indirectSpecular*=gAo*gAo;')
        .replace('#include <dithering_fragment>', 'if(doL>0.)gl_FragColor.rgb=mix(gl_FragColor.rgb,vec3(1.9,.1,.05)*(.45+dot(gl_FragColor.rgb,vec3(.5))),doL);if(nhiet>0.)gl_FragColor.rgb=mix(gl_FragColor.rgb,vec3(nong*(.75+.25*nb(vO*2.))),nhiet);\n#include <dithering_fragment>'); }; m.customProgramCacheKey = () => 'ctson5'; return m;
  };
})();
