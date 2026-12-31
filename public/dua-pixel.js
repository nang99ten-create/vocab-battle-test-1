/* ĐỒ HỌA PIXEL CHO ĐUA PHỐ ĐÊM: vẽ cảnh 3D ở lưới điểm ảnh to, viền nét, ít màu, rồi phóng lên màn hình đúng số nguyên lần nên ô nào cũng vuông và đều.
 * Mượt nhờ 3 việc: (1) mỗi ô lấy trung bình 4 điểm con đã khử răng cưa, nên vật ở xa không nhấp nháy; (2) dùng lại khung hình trước, dời theo máy quay (tắt ở chỗ vật tự chạy), nên khi chạy nhanh các ô không giật; (3) số điểm phải tính chỉ bằng một phần tư tới một phần tám hình thường, nên máy yếu cũng giữ được nhịp hình cao.
 * Dùng: const P = DuaPixel.tao(M); P.bat = true; P.ve(canh, cam). M là máy vẽ của Pho3D.may. P.dat({...}) chỉnh màu theo bản đồ. */
window.DuaPixel = (function () {
  'use strict'; const T = window.T3, { max, min, round, ceil } = Math, NGAN = 270; /* số ô ở cạnh ngắn của màn hình */
  /* gu màu của từng nơi: dam (đậm màu), tuong (tương phản), toi: màu ngả ở vùng tối, sang: màu ngả ở vùng sáng, bac: số bậc sáng tối */
  const GU = { nha: { dam: 1.12, tuong: 1.06, toi: [.94, .92, 1.12], sang: [1, 1, 1], bac: 13, vien: .882 }, saigon: { dam: 1.24, tuong: 1.1, toi: [.9, .93, 1.2], sang: [1.04, 1.01, .95], bac: 13, vien: .93 }, que: { dam: 1.22, tuong: 1.08, toi: [.92, 1, 1.14], sang: [1.03, 1.02, .97], bac: 13, vien: .88 }, nui: { dam: 1.2, tuong: 1.1, toi: [.88, .97, 1.2], sang: [1.03, 1.02, .95], bac: 13, vien: .88 } };
  const V = 'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}';

  function tao(M) {
    const ren = M.ren, quad = new T.Mesh(new T.PlaneGeometry(2, 2), null), sc = new T.Scene(), cq = new T.PerspectiveCamera(); quad.frustumCulled = false; sc.add(quad); const vl = (uniforms, f) => new T.ShaderMaterial({ uniforms, vertexShader: V, fragmentShader: f, depthTest: false, depthWrite: false, toneMapped: false });
    let vw = 0, vh = 0, k = 1, ss = 0, mau = -1, A = null, B = [], S1, S2, C, bat = false, moi = 1, cu = null; const nua = { type: T.HalfFloatType, depthBuffer: false }, gan = { minFilter: T.NearestFilter, magFilter: T.NearestFilter }, PV = new T.Matrix4(), PVcu = new T.Matrix4(), IV = new T.Matrix4();
    const v2 = () => ({ value: new T.Vector2() }), tx = () => ({ value: null });
    /* 1. gom các điểm con thành một ô, kẻ viền ngay trên từng điểm con nên viền cũng mềm, không chập chờn. Viền dùng 1/khoảng cách: mặt phẳng nào cũng cho hiệu bậc hai bằng 0 nên mặt đường, tường không bị kẻ nhầm */
    const gom = vl({ a: tx(), z: tx(), px: v2(), pv: v2(), gx: v2(), n: { value: 2 }, vien: { value: .6 } }, `uniform sampler2D a,z;uniform vec2 px,pv,gx;uniform float n,vien;varying vec2 u;
float gn(vec2 p){float d=texture2D(z,p).r;return (gx.y-d*(gx.y-gx.x))/(gx.x*gx.y);}
void main(){vec3 s=vec3(0.);float t=0.,wm=0.;for(int i=0;i<4;i++){vec2 o=n<1.5?vec2(0.):vec2(i==1||i==3?.5:-.5,i>1?.5:-.5)*px,p=u+o;vec3 c=min(texture2D(a,p).rgb,vec3(24.));
float w=gn(p),l=gn(p-vec2(pv.x,0.)),r=gn(p+vec2(pv.x,0.)),d=gn(p-vec2(0.,pv.y)),m=gn(p+vec2(0.,pv.y)),ax=(l+r-2.*w)/w,ay=(d+m-2.*w)/w,x=max(max(l,r),max(d,m));
/* điểm nằm ngay ngoài mép vật gần hơn: tối đi. Điểm ở mép trên của vật: hắt sáng nhẹ */float e=max(smoothstep(.1,.3,ax),smoothstep(.1,.3,ay))*smoothstep(75.,14.,1./x),h=smoothstep(.1,.3,-min(ax,ay))*step(m,w*.92)*smoothstep(60.,14.,1./w);
c*=1.-e*vien;c*=1.+h*.4;float q=1./(1.+dot(c,vec3(.3,.59,.11)));s+=c*q;t+=q;wm=max(wm,w);if(n<1.5)break;}gl_FragColor=vec4(s/t,wm);}`);
    /* 2. trộn với khung hình trước đã dời theo máy quay, để ô ở xa không nhấp nháy khi chạy nhanh */
    const tronM = vl({ a: tx(), cu: tx(), pv: v2(), gx: v2(), IV: { value: IV }, PC: { value: PVcu }, giu: { value: 0 }, gan: { value: .75 }, xe: { value: new T.Vector4() } }, `uniform sampler2D a,cu;uniform vec2 pv,gx;uniform float giu,gan;uniform vec4 xe;uniform mat4 IV,PC;varying vec2 u;
void main(){vec4 s=texture2D(a,u);vec3 c=s.rgb;if(giu>0.){float z=1./max(s.a,1e-5),d=(gx.y-gx.x*gx.y/z)/(gx.y-gx.x);vec4 w=IV*vec4(u*2.-1.,d*2.-1.,1.);w/=w.w;vec4 q=PC*w;vec2 t=q.xy/q.w*.5+.5;if(t.x>0.&&t.x<1.&&t.y>0.&&t.y<1.&&q.w>0.){vec3 lo=c,hi=c;for(int i=0;i<8;i++){vec2 o=i==0?vec2(1.,0.):i==1?vec2(-1.,0.):i==2?vec2(0.,1.):i==3?vec2(0.,-1.):i==4?vec2(1.,1.):i==5?vec2(-1.,1.):i==6?vec2(1.,-1.):vec2(-1.,-1.);vec3 b=texture2D(a,u+o*pv).rgb;lo=min(lo,b);hi=max(hi,b);}
/* xe và người lái tự chuyển động: không trộn *//* vật sát máy quay dời quá nhanh, trộn nhiều chỉ làm mờ */float g=giu*mix(gan,1.,smoothstep(5.,22.,z))*smoothstep(.6,1.3,length((w.xyz-xe.xyz)*vec3(1.,.7,1.))/xe.w);vec3 h=clamp(texture2D(cu,t).rgb,lo,hi);float kc=1./(1.+dot(c,vec3(.33))),kh=1./(1.+dot(h,vec3(.33)));c=(c*kc*(1.-g)+h*kh*g)/(kc*(1.-g)+kh*g);}}gl_FragColor=vec4(c,s.a);}`);
    /* 3. quầng sáng của đèn: lấy phần sáng, làm mềm hai chiều ở cỡ một phần tư */
    const loc = vl({ a: tx(), pv: v2() }, 'uniform sampler2D a;uniform vec2 pv;varying vec2 u;void main(){vec3 s=vec3(0.);for(int i=0;i<4;i++){vec2 o=vec2(i==1||i==3?1.:-1.,i>1?1.:-1.);vec3 c=texture2D(a,u+o*pv).rgb;float l=max(c.r,max(c.g,c.b));s+=min(c,vec3(5.))*smoothstep(1.,1.9,l);}gl_FragColor=vec4(s*.25,1.);}'), mo = vl({ a: tx(), h: v2() }, 'uniform sampler2D a;uniform vec2 h;varying vec2 u;void main(){vec3 c=texture2D(a,u).rgb*.227;c+=(texture2D(a,u+h*1.385).rgb+texture2D(a,u-h*1.385).rgb)*.316;c+=(texture2D(a,u+h*3.231).rgb+texture2D(a,u-h*3.231).rgb)*.0703;gl_FragColor=vec4(c,1.);}');
    /* 4. bớt màu thành từng bậc, chỉnh gu màu */
    const to = vl({ a: tx(), q: tx(), vv: v2(), sang9: { value: 1.05 }, bac: { value: 16 }, dam: { value: 1.2 }, tuong: { value: 1.08 }, toi: { value: new T.Vector3(1, 1, 1) }, sg9: { value: new T.Vector3(1, 1, 1) }, chop: { value: new T.Vector4() }, vut: { value: 0 }, t: { value: 0 }, cham: { value: .2 } }, `uniform sampler2D a,q;uniform vec2 vv;uniform float sang9,bac,dam,tuong,vut,t,cham;uniform vec3 toi,sg9;uniform vec4 chop;varying vec2 u;
vec3 aces(vec3 c){c*=sang9/.6;mat3 m=mat3(.59719,.076,.0284,.35458,.90834,.13383,.04823,.01566,.83777),o=mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602);c=m*c;c=(c*(c+.0245786)-.000090537)/(c*(.983729*c+.432951)+.238081);return clamp(o*c,0.,1.);}
vec3 ra(vec3 c){return mix(c*12.92,1.055*pow(max(c,vec3(1e-5)),vec3(1./2.4))-.055,step(vec3(.0031308),c));}
float bay(vec2 p){p=floor(p);vec2 l=mod(p,2.),h=mod(floor(p*.5),2.);float x=l.x*(1.-l.y)*2.+l.x*l.y*1.+(1.-l.x)*l.y*3.,y=h.x*(1.-h.y)*2.+h.x*h.y*1.+(1.-h.x)*h.y*3.;return (x*4.+y+.5)/16.-.5;}
float nac(float x,float n,float m){x*=n;float f=floor(x),r=x-f;return (f+smoothstep(.5-m,.5+m,r))/n;}
float h1(float p){return fract(sin(p*127.1)*43758.5453);}
void main(){vec2 e1=vec2(1./vv.x,0.),e2=vec2(0.,1./vv.y);vec3 gl=texture2D(q,u).rgb*.34,c=ra(aces(texture2D(a,u).rgb+gl)),n1=ra(aces(texture2D(a,u+e1).rgb+gl)),n2=ra(aces(texture2D(a,u-e1).rgb+gl)),n3=ra(aces(texture2D(a,u+e2).rgb+gl)),n4=ra(aces(texture2D(a,u-e2).rgb+gl));
/* làm rõ từng ô so với bốn ô bên cạnh, không vượt quá màu của chúng nên không có viền trắng */vec3 lo=min(c,min(min(n1,n2),min(n3,n4))),hi=max(c,max(max(n1,n2),max(n3,n4)));c=clamp(c+(c*4.-n1-n2-n3-n4)*.38,lo*.9,hi*1.04);
float L=dot(c,vec3(.3,.59,.11));c=mix(vec3(L),c,dam);c=(c-.42)*tuong+.42;c*=mix(toi,sg9,smoothstep(.1,.72,L));c=max(c,0.);
vec2 p=floor(u*vv);float by=bay(p);L=dot(c,vec3(.3,.59,.11));float n=bac,Lq=nac(clamp(L+by*cham/n,0.,1.),n,.16);c*=Lq/max(L,.004);vec3 cm=c/max(Lq,.02);/* màu gom về ít tông, độ sáng giữ theo bậc */c=mix(c,floor(cm*8.+.5)/8.*Lq,.6);c=min(c,1.);
/* vệt gió khi phun nitro: vài vạch ô vuông ở rìa hình */if(vut>.01){vec2 e=p-vv*vec2(.5,.56);float g=atan(e.y,e.x),kh=length(e)/length(vv*.5),i=floor(g*22.),r=h1(i+3.);float f=fract(r*7.+t*(1.7+r)-kh*.6);float v=step(.6,r)*step(.7,f)*smoothstep(.5,.78,kh)*step(abs(fract(g*22.)-.5),.09+.05*r);c=mix(c,vec3(.86,.97,1.),v*vut*.7);}
c=mix(c,chop.rgb,chop.a*.8);gl_FragColor=vec4(clamp(c,0.,1.),1.);}`);
    /* 5. phóng lên màn hình: mỗi ô thành k x k điểm thật */
    const phong = vl({ a: tx(), vv: v2(), k: { value: 1 } }, 'uniform sampler2D a;uniform vec2 vv;uniform float k;varying vec2 u;void main(){gl_FragColor=vec4(texture2D(a,(floor(gl_FragCoord.xy/k)+.5)/vv).rgb,1.);}');

    const sauZ = (w, h) => { const d = new T.DataTexture(null, w, h); d.isDataTexture = false; d.isDepthTexture = true; d.image = { width: w, height: h }; d.format = 1026; d.type = 1014; d.compareFunction = null; d.minFilter = d.magFilter = T.NearestFilter; d.generateMipmaps = false; d.flipY = false; return d; }, bo = () => { for (const x of [A, ...B, S1, S2, C]) if (x) { if (x.depthTexture) x.depthTexture.dispose(); x.dispose(); } A = null; B = []; };
    function co() { /* tính lưới ô theo màn hình và sức máy (M.hieu: 0 đủ, 1 bớt, 2 tối thiểu) */
      const D = min(window.devicePixelRatio || 1, 3), W = max(2, M.W), H = max(2, M.H), pw = round(W * D), ph = round(H * D), k2 = max(1, round(min(pw, ph) / NGAN)), w = ceil(pw / k2), h = ceil(ph / k2), s2 = M.hieu > 1 ? 1 : 2, m2 = M.muc ? (M.hieu > 1 ? 4 : M.hieu ? 0 : M.muc > 1 ? 4 : 2) : 0;
      if (ren.getPixelRatio() !== D || ren.domElement.width !== Math.floor(W * D) || ren.domElement.height !== Math.floor(H * D)) { ren.setPixelRatio(D); ren.setSize(W, H, false); } if (A && w === vw && h === vh && k2 === k && s2 === ss && m2 === mau) return; bo(); vw = w; vh = h; k = k2; ss = s2; mau = m2; moi = 1;
      A = new T.WebGLRenderTarget(vw * ss, vh * ss, { type: T.HalfFloatType, samples: mau, minFilter: T.NearestFilter, magFilter: T.NearestFilter }); A.depthTexture = sauZ(vw * ss, vh * ss); B = [0, 1, 2].map(() => new T.WebGLRenderTarget(vw, vh, nua)); S1 = new T.WebGLRenderTarget(ceil(vw / 4), ceil(vh / 4), nua); S2 = new T.WebGLRenderTarget(ceil(vw / 4), ceil(vh / 4), nua); C = new T.WebGLRenderTarget(vw, vh, { ...gan, depthBuffer: false });
    }
    const qua = (m, rt) => { quad.material = m; ren.setRenderTarget(rt); ren.render(sc, cq); }, TH = new T.Vector3();
    /* xe9: chỗ xe của mình, để hình xe luôn nét, không trộn khung cũ */
    function ve(canh, cam, xe9, t, vut) {
      co(); if (cu !== canh) { cu = canh; moi = 1; } cam.updateMatrixWorld(); PV.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse.copy(cam.matrixWorld).invert()); IV.copy(PV).invert(); TH.setFromMatrixPosition(cam.matrixWorld); if (P.vt && TH.distanceTo(P.vt) > 6) moi = 1;
      const tc = ren.autoClear; ren.autoClear = true; ren.setRenderTarget(A); ren.clear(); ren.render(canh, cam); const sa = ren.shadowMap.autoUpdate, sn = ren.shadowMap.needsUpdate; ren.shadowMap.autoUpdate = false;
      let g = gom.uniforms; g.a.value = A.texture; g.z.value = A.depthTexture; g.px.value.set(1 / A.width, 1 / A.height); g.pv.value.set(1 / vw, 1 / vh); g.gx.value.set(cam.near, cam.far); g.n.value = ss; qua(gom, B[2]);
      g = tronM.uniforms; g.a.value = B[2].texture; g.cu.value = B[1].texture; g.pv.value.set(1 / vw, 1 / vh); g.gx.value.set(cam.near, cam.far); g.giu.value = moi ? 0 : P.tron; if (xe9) g.xe.value.set(xe9.x, xe9.y + .8, xe9.z, 1.1); else g.xe.value.set(0, 1, 0, 9); qua(tronM, B[0]);
      loc.uniforms.a.value = B[0].texture; loc.uniforms.pv.value.set(1 / vw, 1 / vh); qua(loc, S1); mo.uniforms.a.value = S1.texture; mo.uniforms.h.value.set(1 / S1.width, 0); qua(mo, S2); mo.uniforms.a.value = S2.texture; mo.uniforms.h.value.set(0, 1 / S1.height); qua(mo, S1);
      g = to.uniforms; g.a.value = B[0].texture; g.q.value = S1.texture; g.vv.value.set(vw, vh); g.sang9.value = ren.toneMappingExposure; g.t.value = t || 0; g.vut.value = vut || 0; if (M.cuoi) g.chop.value.copy(M.cuoi.chop.value); qua(to, C);
      phong.uniforms.a.value = C.texture; phong.uniforms.vv.value.set(vw, vh); phong.uniforms.k.value = k; qua(phong, null); ren.shadowMap.autoUpdate = sa; ren.shadowMap.needsUpdate = sn && !sa ? false : sn; ren.autoClear = tc; B = [B[1], B[0], B[2]]; PVcu.copy(PV); (P.vt = P.vt || new T.Vector3()).copy(TH); moi = 0;
    }
    const P = {
      ve, tron: .8, vt: null, get bat() { return bat; }, set bat(b) { b = !!b; if (b === bat) return; bat = b; moi = 1; if (b) { if (M.comp) { M.comp.renderTarget1.dispose(); M.comp.renderTarget2.dispose(); } co(); } else { bo(); M.co(); } },
      /* gọi sau mỗi lần đổi cỡ màn hình hay mức hiệu ứng */ co() { if (bat) co(); }, dat(ten) { const g = GU[ten] || GU.saigon, u = to.uniforms; u.bac.value = g.bac; u.dam.value = g.dam; u.tuong.value = g.tuong; gom.uniforms.vien.value = g.vien; u.toi.value.set(...g.toi); u.sg9.value.set(...g.sang); moi = 1; }, moi() { moi = 1; }, get luoi() { return [vw, vh, k, ss, mau]; }, u: to.uniforms, ut: tronM.uniforms, chup: () => C
    }; P.dat('nha'); return P;
  }
  return { tao, GU };
})();
