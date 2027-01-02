/* HÌNH 3D CỦA GAME BẮN SÚNG: sân đền ban đêm, súng, tay, quái, trùm, hạt lửa khói. Mọi hình đều dựng bằng code, không tải ảnh.
 * Cần window.T3 (ban-sung-3d.js). Dùng: const V = BSHinh.tao(canvas, { muc: 0|1|2 }) -> { canh, cam, sung(id), quai(loai), hat, ... }. muc: 0 điện thoại yếu, 1 vừa, 2 đẹp nhất. */
window.BSHinh = (function () {
  'use strict';
  const T = window.T3, { Vector3: V3, Color, Mesh, Group, MathUtils: MU } = T, PI = Math.PI;
  /* số ngẫu nhiên có mã cố định: sân lúc nào cũng giống nhau */
  const giong = s => () => { s = Math.imul(s ^ s >>> 15, 2246822507) + 0x6d2b79f5 | 0; return ((s ^ s >>> 13) >>> 0) / 4294967296; };
  const mau = h => new Color(h);

  /* ---------- hoa văn vẽ bằng code ---------- */
  function nhieu(o, seed) {                             // nhiễu lặp lại được, o: số ô mỗi cạnh
    const r = giong(seed), g = new Float32Array(o * o).map(r); const S = t => t * t * (3 - 2 * t);
    return (x, y) => { x = ((x % 1) + 1) % 1 * o; y = ((y % 1) + 1) % 1 * o; const a = x | 0, b = y | 0, c = (a + 1) % o, d = (b + 1) % o, u = S(x - a), v = S(y - b); return (g[b * o + a] * (1 - u) + g[b * o + c] * u) * (1 - v) + (g[d * o + a] * (1 - u) + g[d * o + c] * u) * v; };
  }
  const tang = (f, x, y) => f[0](x, y) * .5 + f[1](x, y) * .28 + f[2](x, y) * .14 + f[3](x, y) * .08;
  const bon = s => [nhieu(4, s), nhieu(9, s + 1), nhieu(19, s + 2), nhieu(41, s + 3)];
  /* ham(u,v) -> [cao, r, g, b, nhám]. Trả về { map, normalMap, roughnessMap } */
  function chatLieu(n, ham, manh, lap) {
    const c = new Uint8Array(n * n * 4), nm = new Uint8Array(n * n * 4), rm = new Uint8Array(n * n * 4), h = new Float32Array(n * n);
    for (let y = 0, i = 0; y < n; y++) for (let x = 0; x < n; x++, i++) { const q = ham(x / n, y / n); h[i] = q[0]; c[i * 4] = q[1] * 255; c[i * 4 + 1] = q[2] * 255; c[i * 4 + 2] = q[3] * 255; c[i * 4 + 3] = 255; rm[i * 4] = 255; rm[i * 4 + 1] = q[4] * 255; rm[i * 4 + 2] = 0; rm[i * 4 + 3] = 255; }
    for (let y = 0, i = 0; y < n; y++) for (let x = 0; x < n; x++, i++) { const a = (h[y * n + (x + 1) % n] - h[y * n + (x + n - 1) % n]) * manh, b = (h[((y + 1) % n) * n + x] - h[((y + n - 1) % n) * n + x]) * manh, l = 1 / Math.hypot(a, b, 1); nm[i * 4] = (-a * l * .5 + .5) * 255; nm[i * 4 + 1] = (-b * l * .5 + .5) * 255; nm[i * 4 + 2] = (l * .5 + .5) * 255; nm[i * 4 + 3] = 255; }
    const t = (d, srgb) => { const x = new T.DataTexture(d, n, n); x.wrapS = x.wrapT = T.RepeatWrapping; x.magFilter = T.LinearFilter; x.minFilter = T.LinearMipmapLinearFilter; x.generateMipmaps = true; x.anisotropy = 8; if (srgb) x.colorSpace = T.SRGBColorSpace; if (lap) x.repeat.set(lap, lap); x.needsUpdate = true; return x; };
    return { map: t(c, 1), normalMap: t(nm), roughnessMap: t(rm) };
  }
  const kep = (x, a, b) => (x < a ? a : x > b ? b : x), muot = (a, b, x) => { x = kep((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };
  function anhVe(w, h, ve, srgb = true) { const c = document.createElement('canvas'); c.width = w; c.height = h; ve(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); if (srgb) t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t; }

  /* ---------- GIỮ NÉT: chọn độ nét và mức hiệu ứng hợp với máy ----------
   * Máy chậm thì bớt hiệu ứng trước (gương nước, bóng đổ, khử răng cưa), chỉ hạ độ nét khi đã hết cách. Hạ nét mà không nhanh hơn thì trả lại như cũ. Máy khỏe lại thì nâng dần lên.
   * o: { muc, dat(net, hieu) }. net: số điểm ảnh thật trên một điểm màn hình. hieu: 0 đủ, 1 bớt, 2 tối thiểu. Người chơi chọn được ở phần Độ nét: tu, net, muot (nhớ chung cho mọi game). */
  const NET = { tu: 'Tự động', net: 'Nét nhất', muot: 'Nhẹ máy' }, docNet = () => { try { const v = localStorage.getItem('vbnet'); return NET[v] ? v : 'tu'; } catch (e) { return 'tu'; } };
  function giuNet(o) {
    const D = Math.min(window.devicePixelRatio || 1, o.muc ? 2 : 1.75), n = [D, ...[1.6, 1.3, 1].filter(x => x < D - .08)], B = [[D, 0]]; let j = 0; if (n.length > 2) B.push([n[++j], 0]); B.push([n[j], 1]); if (n[j + 1]) B.push([n[++j], 1]); B.push([n[j], 2]); while (n[j + 1]) B.push([n[++j], 2]); B.push([n[j] * .86, 2], [n[j] * .74, 2]);
    let kieu = docNet(), i = 0, L = [], bo = 80, cu = 0, tot = 0, tu = 0, san = 0, day = 0; /* day: game nào cần thì đặt mức nét thấp nhất, mặc định không có */ const cam = new Set(), net = k => Math.max(B[k][0], san, day), dat = k => { i = kep(k, 0, B.length - 1); L = []; bo = 14; o.dat(net(i), B[i][1]); }, dau = () => { cam.clear(); cu = tot = san = tu = 0; dat(kieu === 'muot' ? B.length - 3 : 0); bo = 80; };
    const khung = ms => {
      if (kieu !== 'tu' || document.hidden || ms > 250) return; if (bo > 0) { bo--; return; } L.push(ms); if (L.length < 48) return; const m = L.slice().sort((a, b) => a - b)[24]; L = [];
      if (tu && m < cu * .94) tu = 0; /* bớt điểm ảnh có tác dụng */
      if (m > 23.5) { tot = 0; let k = i + 1; while (k < B.length && net(k) >= net(i) - .01 && B[k][1] === B[i][1]) k++; if (k >= B.length) { /* hết bậc mà hạ nét chẳng nhanh hơn: máy không nghẽn ở hình, trả lại độ nét và thôi hạ */ if (tu) { san = tu; tu = 0; dat(i); } return; } if (!tu && net(k) < net(i) - .01) { tu = net(i); cu = m; } dat(k); }
      else if (m < 18.6 && i > 0 && !cam.has(i - 1)) { if (++tot > 9) { tot = tu = 0; cam.add(i - 1); dat(i - 1); } } else tot = 0;
    };
    return { khung, dau, dat, B, thapNhat(v) { v = Math.min(v || 0, D); if (v !== day) { day = v; dat(i); } }, get bac() { return i; }, get net() { return net(i); }, get kieu() { return kieu; }, doi(k) { kieu = NET[k] ? k : 'tu'; try { localStorage.setItem('vbnet', kieu); } catch (e) { } dau(); } };
  }
  /* đoạn mã làm nét cho lớp vẽ cuối: kéo rõ mép mà không tạo viền trắng. Cần uniform sampler2D tDiffuse; uniform vec2 px; varying vec2 u; */
  const NETGL = 'vec3 lamNet(vec3 c,float k){vec3 a=texture2D(tDiffuse,u+vec2(0.,px.y)).rgb,b=texture2D(tDiffuse,u-vec2(0.,px.y)).rgb,d=texture2D(tDiffuse,u+vec2(px.x,0.)).rgb,e=texture2D(tDiffuse,u-vec2(px.x,0.)).rgb;vec3 n=min(c,min(min(a,b),min(d,e))),x=max(c,max(max(a,b),max(d,e)));return clamp(c+(c*4.-a-b-d-e)*k,n*.94,x*1.05);}\n';

  function hoaVan(muc) {
    const n = muc ? 512 : 256, A = bon(11), B = bon(57), C = bon(203), r0 = giong(5), da = Array.from({ length: 64 }, () => [r0(), r0(), r0()]);
    const san = chatLieu(n, (u, v) => {                 // sân lát đá: 8 hàng so le, mỗi viên sáng tối khác nhau, khe có rêu, vài chỗ đọng nước
      const hang = Math.floor(v * 8), lech = hang % 2 * .5, xx = (u * 4 + lech) % 4, cot = Math.floor(xx), a = xx - cot, b = v * 8 - hang, d = da[(hang * 4 + cot) % 64], m = Math.min(a, 1 - a) * 2, k = Math.min(b, 1 - b), e = Math.min(m, k), N = tang(A, u, v), N2 = tang(B, u * 2, v * 2), canh = muot(.015, .075 + N * .05, e), nut = Math.abs(N2 - .5) < .007 && N > .56 ? .82 : 1;
      const cao = canh * (.72 + d[0] * .16) + N2 * .16 * canh, s = (.21 + d[1] * .085 + N2 * .11) * nut, reu = (1 - canh) * muot(.42, .62, N), am = muot(.55, .66, tang(C, u, v)) * canh;
      return [cao * nut, kep(s * (1 - am * .35) * (.92 + d[2] * .1) - reu * .06 + .006, 0, 1), kep(s * .97 * (1 - am * .35) + reu * .035, 0, 1), kep(s * 1.13 * (1 - am * .3) - reu * .05, 0, 1), kep(.86 - am * .68 - N2 * .12, .08, 1)];
    }, 3.2);
    const go = chatLieu(256, (u, v) => { const N = tang(A, u * 1, v * .12), x = Math.sin((u * 26 + N * 9) * PI) * .5 + .5, k = tang(B, u * 4, v * .5), s = .62 + x * .2 + k * .2; return [x * .5 + k * .5, s, s, s, .62 + k * .2]; }, 1.4);
    const vua = chatLieu(256, (u, v) => { const N = tang(A, u, v), k = tang(C, u * 3, v * 3), s = .68 + N * .28 - muot(.6, .8, k) * .16; return [k, s, s, s, .9]; }, 1.6);
    const ngoi = chatLieu(256, (u, v) => { const x = u * 4 % 1, y = v * 4 % 1, song = Math.sin(x * PI), vay = muot(0, .16, y) * (1 - y * .35), N = tang(B, u, v), s = (.44 + song * .4) * (.68 + vay * .32) * (.85 + N * .3); return [song * .9 + vay * .5, s, s, s, .5 + N * .25]; }, 4);
    const vet = anhVe(128, 128, (c, w) => { const g = c.createRadialGradient(64, 64, 0, 64, 64, 62); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.25, 'rgba(255,255,255,.6)'); g.addColorStop(.6, 'rgba(255,255,255,.14)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, w, w); });
    const khoi = anhVe(256, 256, c => { const r = giong(9); for (let i = 0; i < 46; i++) { const a = r() * 6.3, d = r() * 62, x = 128 + Math.cos(a) * d, y = 128 + Math.sin(a) * d, R = 26 + r() * 40, g = c.createRadialGradient(x, y, 0, x, y, R); g.addColorStop(0, 'rgba(255,255,255,.17)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, 256, 256); } });
    const loe = anhVe(256, 256, c => { c.translate(128, 128); const r = giong(21); c.globalCompositeOperation = 'lighter'; for (let i = 0; i < 11; i++) { const a = i / 11 * 6.283 + r() * .3, L = 60 + r() * 64, g = c.createLinearGradient(0, 0, Math.cos(a) * L, Math.sin(a) * L); g.addColorStop(0, 'rgba(255,255,255,.95)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.beginPath(); c.moveTo(Math.cos(a + 1.57) * 9, Math.sin(a + 1.57) * 9); c.lineTo(Math.cos(a) * L, Math.sin(a) * L); c.lineTo(Math.cos(a - 1.57) * 9, Math.sin(a - 1.57) * 9); c.fill(); } const g = c.createRadialGradient(0, 0, 0, 0, 0, 58); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(-128, -128, 256, 256); });
    const muc9 = anhVe(256, 256, c => { const r = giong(77); c.fillStyle = '#fff'; c.beginPath(); for (let i = 0; i <= 40; i++) { const a = i / 40 * 6.283, R = 58 + Math.sin(a * 3 + 1) * 12 + Math.sin(a * 7) * 9 + r() * 10; c.lineTo(128 + Math.cos(a) * R, 128 + Math.sin(a) * R); } c.fill(); for (let i = 0; i < 26; i++) { const a = r() * 6.283, d = 70 + r() * 50, R = 2 + r() * 9 * (1 - (d - 70) / 60); c.beginPath(); c.ellipse(128 + Math.cos(a) * d, 128 + Math.sin(a) * d, R * 1.5, R * .8, a, 0, 6.3); c.fill(); } });
    const hoa = anhVe(256, 256, c => { const r = giong(31); for (let i = 0; i < 58; i++) { const x = 128 + (r() - .5) * 190 * Math.sqrt(r()), y = 128 + (r() - .5) * 190 * Math.sqrt(r()), R = 9 + r() * 9, q = r(); c.save(); c.translate(x, y); c.rotate(r() * 6.3); c.fillStyle = `hsl(${336 + q * 14} ${58 + q * 26}% ${70 + r() * 20}%)`; for (let k = 0; k < 5; k++) { c.rotate(1.2566); c.beginPath(); c.ellipse(0, -R * .62, R * .42, R * .62, 0, 0, 6.3); c.fill(); } c.fillStyle = '#c23a62'; c.beginPath(); c.arc(0, 0, R * .2, 0, 6.3); c.fill(); c.restore(); } });
    return { san, go, vua, ngoi, vet, khoi, loe, muc: muc9, hoa };
  }

  /* ---------- gom khối theo chất liệu để vẽ một lượt ---------- */
  const doc = new T.Object3D();
  function Gom() {
    const L = {};
    const them = (vl, geo, o = {}) => {
      if (geo.index) geo = geo.toNonIndexed(); doc.position.set(o.x || 0, o.y || 0, o.z || 0); doc.rotation.set(o.rx || 0, o.ry || 0, o.rz || 0, o.tt || 'XYZ'); const s = o.s || 1; doc.scale.set((o.sx || 1) * s, (o.sy || 1) * s, (o.sz || 1) * s); doc.updateMatrix(); geo.applyMatrix4(doc.matrix); if (o.sau) geo.applyMatrix4(o.sau);
      const n = geo.attributes.position.count, c = mau(o.mau == null ? '#ffffff' : o.mau), a = new Float32Array(n * 3); for (let i = 0; i < n; i++) { let k = 1; if (o.toi) k = MU.lerp(1 - o.toi, 1, kep((geo.attributes.position.getY(i) - (o.y0 || 0)) / (o.y1 || 3), 0, 1)); a[i * 3] = c.r * k; a[i * 3 + 1] = c.g * k; a[i * 3 + 2] = c.b * k; }
      geo.setAttribute('color', new T.BufferAttribute(a, 3)); if (!geo.attributes.uv) geo.setAttribute('uv', new T.BufferAttribute(new Float32Array(n * 2), 2)); for (const k of Object.keys(geo.attributes)) if (!['position', 'normal', 'uv', 'color'].includes(k)) geo.deleteAttribute(k); (L[vl] = L[vl] || []).push(geo);
    };
    const ra = (VL, cha, bong) => { const M = {}; for (const k in L) { const m = new Mesh(T.mergeGeometries(L[k]), VL[k]); if (bong) { m.castShadow = !/phat|sang/.test(k); m.receiveShadow = true; } m.name = k; cha.add(m); M[k] = m; } return M; };
    return { them, ra, L };
  }
  /* hộp có hoa văn tính theo mét, để gỗ và đá không bị kéo giãn */
  function hop(w, h, d, m = 1) { const g = new T.BoxGeometry(w, h, d), u = g.attributes.uv, S = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]]; for (let f = 0; f < 6; f++) for (let i = 0; i < 4; i++) { const j = f * 4 + i; u.setXY(j, u.getX(j) * S[f][0] * m, u.getY(j) * S[f][1] * m); } return g; }
  const tru = (a, b, h, n = 16, m = 1) => { const g = new T.CylinderGeometry(a, b, h, n), u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) * Math.max(1, Math.round(b * 6)) * m, u.getY(i) * h * m); return g; };
  /* mái cong kiểu đền: bốn dốc, lõm ở giữa, góc hất lên */
  function mai(w, d, h, song = .5, hat = .7, n = 14) {
    const P = [], U = [], I = [], c = Math.max(0, w - d) / w * .82; let k = 0;
    for (const [ax, dau] of [['z', 1], ['z', -1], ['x', 1], ['x', -1]]) { const r = ax === 'z' ? w : d; for (let j = 0; j <= n; j++) for (let i = 0; i <= n; i++) { const t = j / n, q = i / n * 2 - 1, trong9 = ax === 'z' ? MU.lerp(c, 1, t) : t, s = q * trong9, cao = h * Math.pow(1 - t, 1.55) + Math.pow(Math.abs(q), 6) * t * t * hat; let x = s * w / 2, z = dau * t * d / 2; if (ax === 'x') { z = q * t * d / 2; x = dau * MU.lerp(c, 1, t) * w / 2; } P.push(x, cao, z); U.push(q * trong9 * r / 2 * song, t * d / 2 * song); } for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const a = k + j * (n + 1) + i, b = a + 1, e = a + n + 1, f = e + 1; const lat = (ax === 'z') === (dau > 0); if (lat) I.push(a, e, b, b, e, f); else I.push(a, b, e, b, f, e); } k += (n + 1) * (n + 1); }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); g.setIndex(I); g.computeVertexNormals(); return g;
  }
  /* bản ít mặt cho cảnh có hàng trăm mái nhà */ const maiNhe = (w, d, h, song = .5, hat = .7) => mai(w, d, h, song, hat, hat > .4 && w > 9 ? 8 : 4);
  /* ống theo đường cong, nhỏ dần về cuối */
  function ong(D, r0, r1, n = 10, v = 7) { const c = new T.CatmullRomCurve3(D.map(p => new V3(...p))), g = new T.TubeGeometry(c, n, 1, v, false), p = g.attributes.position, q = new V3(); for (let i = 0; i <= n; i++) { c.getPointAt(i / n, q); const r = MU.lerp(r0, r1, i / n); for (let j = 0; j <= v; j++) { const k = i * (v + 1) + j; p.setXYZ(k, q.x + (p.getX(k) - q.x) * r, q.y + (p.getY(k) - q.y) * r, q.z + (p.getZ(k) - q.z) * r); } } const u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) * 4, u.getY(i)); return g; }

  /* ---------- bầu trời, trăng, núi ---------- */
  const HUONG = new V3(-.46, .52, -.72).normalize();    // hướng trăng
  function troi() {
    const m = new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, fog: false, uniforms: { t: { value: 0 }, trang: { value: HUONG }, tren: { value: mau('#0b0a24') }, giua: { value: mau('#2b1b52') }, duoi: { value: mau('#6b3566') }, mt: { value: mau('#ffe9c4') }, sao: { value: 1 }, cq: { value: 0 }, ho9: { value: 1 }, m1: { value: mau('#655589') }, m2: { value: mau('#cfb5cc') } },
      vertexShader: 'varying vec3 d;void main(){d=position;vec4 p=projectionMatrix*mat4(mat3(viewMatrix))*vec4(position,1.);gl_Position=p.xyww;}',
      fragmentShader: `varying vec3 d;uniform float t;uniform vec3 trang,tren,giua,duoi,mt,m1,m2;uniform float sao,cq,ho9;
        float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
        float fb(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*n(p);p=p*2.03+7.1;a*=.5;}return s;}
        void main(){vec3 v=normalize(d);float y=v.y;vec3 c=mix(duoi,giua,smoothstep(-.02,.24,y));c=mix(c,tren,smoothstep(.16,.75,y));
          vec2 q=v.xz/(abs(y)+.25);vec2 g=floor(q*70.);float r=h(g);vec2 f=fract(q*70.)-.5-.6*(vec2(h(g+3.),h(g+7.))-.5);float s=step(.972,r)*smoothstep(.13,.0,length(f))*(.55+.45*sin(t*2.+r*90.));c+=sao*s*smoothstep(.04,.3,y)*vec3(.9,.92,1.);if(cq>0.){vec2 w=v.xz/(abs(y)+.35);float k=fb(vec2(w.x*1.1+sin(w.y*1.3+t*.05)*.8,t*.03));float b9=pow(1.-abs(sin(w.y*1.6+k*4.2+w.x*.7+t*.04)),4.);c+=cq*smoothstep(.06,.26,y)*smoothstep(1.,.5,y)*b9*mix(vec3(.04,.75,.42),vec3(.38,.16,.85),smoothstep(.22,.72,y))*(.35+.9*fb(w*vec2(7.,.7)+vec2(t*.09,0.)));}
          float m=dot(v,trang);vec3 a=normalize(cross(trang,vec3(0,1,0))),b=cross(a,trang);vec2 e=vec2(dot(v,a),dot(v,b))/.115;float R=length(e);float vien=smoothstep(1.02,.97,R)*step(0.,m);float ho=fb(e*2.2+4.)*.55+fb(e*6.)*.2;vec3 mat=mt*(1.12-.55*ho9*smoothstep(.34,.56,ho))*(1.-.18*R*R)*(1.6-.6*ho9);
          c+=mt*(pow(max(m,0.),900.)*.18+pow(max(m,0.),60.)*.13+pow(max(m,0.),9.)*.08);
          float may=smoothstep(.5,.86,fb(q*1.15+vec2(t*.012,t*.004)))*smoothstep(.02,.22,y);vec3 mm=mix(m1,m2,pow(max(m,0.),5.));c=mix(c,mat*.62,vien);c=mix(c,mm,may*(.55-.25*vien));gl_FragColor=vec4(c,1.);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}` });
    const g = new Mesh(new T.SphereGeometry(400, 48, 24), m); g.frustumCulled = false; g.renderOrder = -10; return g;
  }
  function nui() {
    const G = new Group(), r = giong(3); [[190, 34, '#241a4a'], [140, 21, '#1b1238'], [104, 12, '#130c29']].forEach(([R, H, c], k) => { const n = 180, P = [], I = [], a = Array.from({ length: 7 }, () => r() * 6.3); for (let i = 0; i <= n; i++) { const g = i / n * PI * 2; let y = 0; for (let j = 0; j < 7; j++) y += Math.abs(Math.sin(g * (j + 2) + a[j])) / (j + 1.4); y = Math.pow(y / 2.7, 1.7) * H * 1.5 + H * .2; P.push(Math.cos(g) * R, y, Math.sin(g) * R, Math.cos(g) * R, -6, Math.sin(g) * R); if (i < n) { const b = i * 2; I.push(b, b + 1, b + 2, b + 2, b + 1, b + 3); } } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setIndex(I); const m = new Mesh(g, new T.MeshBasicMaterial({ color: c, side: T.DoubleSide, fog: false })); m.renderOrder = -9 + k * .1; G.add(m); }); return G;
  }

  /* ---------- sân đền. Trả về vật cản: hộp { x0,x1,z0,z1,h } và trụ { x,z,r,h } ---------- */
  const RONG = 27;

  /* ---------- hạt: tia lửa, khói, chớp. Một lệnh vẽ cho cả nhóm ---------- */
  function Hat(canh, n, anh, cong, mem) {
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute([-.5, -.5, 0, .5, -.5, 0, .5, .5, 0, -.5, .5, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]);
    const P = new Float32Array(n * 3), W = new Float32Array(n * 3), D = new Float32Array(n * 4), C = new Float32Array(n * 3), a = { iP: [P, 3], iW: [W, 3], iD: [D, 4], iC: [C, 3] }, A = {}; for (const k in a) { A[k] = new T.InstancedBufferAttribute(a[k][0], a[k][1]); A[k].setUsage(T.DynamicDrawUsage); g.setAttribute(k, A[k]); }
    const m = new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: cong ? T.AdditiveBlending : T.NormalBlending, uniforms: { anh: { value: anh } }, vertexShader: `attribute vec3 iP,iW,iC;attribute vec4 iD;varying vec2 u;varying vec4 c;void main(){u=uv9();c=vec4(iC,iD.z);vec4 p=viewMatrix*vec4(iP,1.);vec2 q=position.xy;if(iD.w>0.){vec3 w=(viewMatrix*vec4(iW,0.)).xyz;vec3 e=normalize(p.xyz);vec3 d=w*iD.w;vec3 s=normalize(cross(w+vec3(1e-5),e));p.xyz+=d*q.y+s*q.x*iD.x;}else{float a=iD.y,o=cos(a),i=sin(a);p.xy+=mat2(o,i,-i,o)*q*iD.x;}gl_Position=projectionMatrix*p;}`.replace('uv9()', 'position.xy+.5'), fragmentShader: 'uniform sampler2D anh;varying vec2 u;varying vec4 c;void main(){vec4 t=texture2D(anh,u);float a=t.a*c.a;if(a<.004)discard;gl_FragColor=vec4(c.rgb,a);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}' });
    const M = new T.InstancedMesh(g, m, n); M.frustumCulled = false; M.renderOrder = cong ? 6 : 5; canh.add(M); const L = Array.from({ length: n }, () => null); let vt = 0; M.count = n;
    return { mem, L, them(o) { L[vt] = { x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, to: .2, to2: null, r: 1, g: 1, b: 1, a: 1, song: .5, t: 0, rot: Math.random() * 6.3, qu: 0, nang: 0, can: 0, keo: 0, ...o }; vt = (vt + 1) % n; }, buoc(dt) { for (let i = 0; i < n; i++) { const h = L[i], j = i * 3, q = i * 4; if (!h) { D[q + 2] = 0; D[q] = 0; continue; } h.t += dt; if (h.t >= h.song) { L[i] = null; D[q] = D[q + 2] = 0; continue; } const f = Math.max(0, 1 - h.can * dt); h.vx *= f; h.vz *= f; h.vy = h.vy * f - h.nang * dt; h.x += h.vx * dt; h.y += h.vy * dt; h.z += h.vz * dt; if (h.nang && h.y < .03 && h.vy < 0) { h.y = .03; h.vy *= -.35; h.vx *= .6; h.vz *= .6; } h.rot += h.qu * dt; const t = h.t / h.song; P[j] = h.x; P[j + 1] = h.y; P[j + 2] = h.z; W[j] = h.vx; W[j + 1] = h.vy; W[j + 2] = h.vz; D[q] = h.to2 == null ? h.to * (1 - t * .7) : MU.lerp(h.to, h.to2, 1 - (1 - t) * (1 - t)); D[q + 1] = h.rot; D[q + 2] = h.a * (cong ? 1 - t * t : (1 - t) * Math.min(1, t * 8 + .3)); D[q + 3] = h.keo; C[j] = h.r; C[j + 1] = h.g; C[j + 2] = h.b; } for (const k in A) A[k].needsUpdate = true; }, xoa() { L.fill(null); } };
  }
  /* khối nhỏ bay rồi rơi xuống đất: vỏ đạn, mảnh giấy, giọt mực */
  function Manh(canh, n, geo, vl, bat, xong) {
    const M = new T.InstancedMesh(geo, vl, n), L = Array(n).fill(null); let vt = 0; M.frustumCulled = false; const an = new T.Matrix4().makeScale(0, 0, 0); for (let i = 0; i < n; i++) { M.setMatrixAt(i, an); M.setColorAt(i, new Color(1, 1, 1)); } canh.add(M); const c9 = new Color();
    return { them(o) { L[vt] = { x: 0, y: 1, z: 0, vx: 0, vy: 0, vz: 0, s: 1, rx: Math.random() * 6, ry: Math.random() * 6, rz: 0, qx: (Math.random() - .5) * 26, qy: (Math.random() - .5) * 26, song: 2, t: 0, nang: 16, can: 0, ...o }; M.setColorAt(vt, c9.set(o.mau || '#ffffff')); M.instanceColor.needsUpdate = true; vt = (vt + 1) % n; }, buoc(dt) { for (let i = 0; i < n; i++) { const h = L[i]; if (!h) continue; h.t += dt; if (h.t > h.song) { L[i] = null; M.setMatrixAt(i, an); continue; } const f = Math.max(0, 1 - h.can * dt); h.vx *= f; h.vy *= f; h.vz *= f; h.vy -= h.nang * dt; h.x += h.vx * dt; h.y += h.vy * dt; h.z += h.vz * dt; h.rx += h.qx * dt; h.ry += h.qy * dt; if (h.y < .03) { h.y = .03; if (xong && xong(h)) { L[i] = null; M.setMatrixAt(i, an); continue; } if (h.vy < -.6) { if (h.keu && !h.da) { h.da = 1; h.keu(h); } h.vy *= -bat; h.vx *= .55; h.vz *= .55; h.qx *= .5; h.qy *= .5; } else { h.vy = h.vx = h.vz = h.qx = h.qy = 0; } } const s = h.s * Math.min(1, (h.song - h.t) * 3); doc.position.set(h.x, h.y, h.z); doc.rotation.set(h.rx, h.ry, h.rz); doc.scale.set(s, s, s); doc.updateMatrix(); M.setMatrixAt(i, doc.matrix); } M.instanceMatrix.needsUpdate = true; }, xoa() { L.fill(null); for (let i = 0; i < n; i++) M.setMatrixAt(i, an); M.instanceMatrix.needsUpdate = true; } };
  }
  /* vết trên sàn và tường: mực loang, cháy sém, lỗ đạn */
  function Vet(canh, n, anh, o) {
    const M = new T.InstancedMesh(new T.PlaneGeometry(1, 1), new T.MeshStandardMaterial({ map: anh, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3, ...o }), n), an = new T.Matrix4().makeScale(0, 0, 0), z = new V3(0, 0, 1), v = new V3(); for (let i = 0; i < n; i++) { M.setMatrixAt(i, an); M.setColorAt(i, new Color(1, 1, 1)); } M.frustumCulled = false; M.renderOrder = 1; canh.add(M); let vt = 0; const c = new Color();
    return { them(x, y, zz, nx, ny, nz, s, m, goc = Math.random() * 6.3) { v.set(nx, ny, nz); doc.position.set(x + nx * .012, y + ny * (.012 + vt * .00012), zz + nz * .012); doc.quaternion.setFromUnitVectors(z, v); doc.rotateZ(goc); doc.scale.set(s, s, s); doc.updateMatrix(); M.setMatrixAt(vt, doc.matrix); M.setColorAt(vt, c.set(m)); M.instanceMatrix.needsUpdate = M.instanceColor.needsUpdate = true; vt = (vt + 1) % n; }, xoa() { for (let i = 0; i < n; i++) M.setMatrixAt(i, an); M.instanceMatrix.needsUpdate = true; } };
  }
  /* tia sét, tia xuyên: dải sáng luôn quay về phía mắt */
  function Tia(canh, n, d) {
    const g = new T.BufferGeometry(), N = n * d * 2, P = new Float32Array(N * 3), C = new Float32Array(N * 3), I = []; for (let k = 0; k < n; k++) for (let i = 0; i < d - 1; i++) { const a = (k * d + i) * 2; I.push(a, a + 1, a + 2, a + 2, a + 1, a + 3); } g.setAttribute('position', new T.BufferAttribute(P, 3).setUsage(T.DynamicDrawUsage)); g.setAttribute('color', new T.BufferAttribute(C, 3).setUsage(T.DynamicDrawUsage)); g.setIndex(I); const M = new Mesh(g, new T.MeshBasicMaterial({ vertexColors: true, transparent: true, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide, toneMapped: false, fog: false })); M.frustumCulled = false; M.renderOrder = 7; canh.add(M); const L = Array(n).fill(null); let vt = 0; const a = new V3(), b = new V3(), s = new V3(), e = new V3();
    return { them(o) { L[vt] = { t: 0, song: .1, day: .06, rung: 0, r: 1, g: 1, b: 1, hat: Math.random() * 99, ...o }; vt = (vt + 1) % n; }, buoc(dt, mat) { for (let k = 0; k < n; k++) { const h = L[k]; let w = 0; if (h) { h.t += dt; if (h.t >= h.song) L[k] = null; else w = h.day * (1 - h.t / h.song); } for (let i = 0; i < d; i++) { const j = (k * d + i) * 6; if (!w) { P.fill(0, j, j + 6); continue; } const u = i / (d - 1); a.copy(h.tu).lerp(h.den, u); if (h.rung) { const f = Math.sin(u * PI) * h.rung, q = h.hat + i * 12.9 + Math.floor(h.t * 60) * 7.7; a.x += (Math.sin(q * 78.2) * 43758.5 % 1) * f; a.y += (Math.sin(q * 39.4) * 43758.5 % 1) * f; a.z += (Math.sin(q * 11.1) * 43758.5 % 1) * f; } b.copy(h.den).sub(h.tu); e.copy(mat).sub(a); s.crossVectors(b, e).normalize().multiplyScalar(w * (h.nhon ? 1 - u * .6 : 1)); P[j] = a.x + s.x; P[j + 1] = a.y + s.y; P[j + 2] = a.z + s.z; P[j + 3] = a.x - s.x; P[j + 4] = a.y - s.y; P[j + 5] = a.z - s.z; const f = 1 - h.t / h.song; for (const z of [0, 3]) { C[j + z] = h.r * f; C[j + z + 1] = h.g * f; C[j + z + 2] = h.b * f; } } } g.attributes.position.needsUpdate = g.attributes.color.needsUpdate = true; } };
  }

  return { T, giuNet, NET, docNet, NETGL, chatLieu, tang, bon, giong, mau, kep, muot, anhVe, hoaVan, Gom, hop, tru, mai, maiNhe, ong, troi, nui, Hat, Manh, Vet, Tia, HUONG, RONG, doc };
})();
/* ngôi sao năm cánh phẳng, một cánh chỉ thẳng lên (cờ đỏ sao vàng) */
window.BSHinh.sao5 = R => { const g = new window.T3.CircleGeometry(R, 10, Math.PI / 2), p = g.attributes.position; for (let i = 1; i < p.count; i++) if (i % 2 === 0) p.setXY(i, p.getX(i) * .382, p.getY(i) * .382); return g; };
