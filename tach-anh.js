/* tach-anh.js – chạy MỘT LẦN: tách ảnh base64 trong index.html ra thư mục sprites/
 *
 *   npm install --no-save acorn sharp
 *   node tach-anh.js index.html
 *
 * Kết quả: sprites/...  và  public/index.html  (file gốc KHÔNG bị sửa).
 * acorn: đọc hiểu code JavaScript.  sharp: thu nhỏ ảnh cho màn hình chọn nhân vật
 * (không có sharp vẫn chạy, chỉ là dùng ảnh cỡ đầy đủ). */
const fs = require('fs'), path = require('path'), crypto = require('crypto');
let acorn;
try { acorn = require('acorn'); }
catch (e) { console.error('Thiếu thư viện. Hãy chạy:  npm install --no-save acorn sharp'); process.exit(1); }
let sharp = null;
try { sharp = require('sharp'); } catch (e) { console.warn('(Không có sharp: bỏ qua bước tạo ảnh nhỏ.)'); }

const VAO = path.resolve(process.argv[2] || 'index.html');
const GOC = process.cwd();
const RA = path.join(GOC, 'public', 'index.html');
if (!fs.existsSync(VAO)) { console.error('Không thấy file: ' + VAO); process.exit(1); }
if (VAO === RA) { console.error('Đừng chạy trên public/index.html. Hãy chạy trên file index.html gốc (còn chứa ảnh).'); process.exit(1); }
const html = fs.readFileSync(VAO, 'utf8');
if (html.includes('const KHO=new Map()')) { console.error('File này đã được tách ảnh rồi.'); process.exit(1); }

/* ---------- 1. Tìm mọi chuỗi base64 là ảnh ---------- */
function loaiAnh(s) {
  const b = s.replace(/^data:[^,]*,/, '');
  if (b.length < 40 || !/^[A-Za-z0-9+/]+={0,2}$/.test(b)) return null;
  const h = Buffer.from(b.slice(0, 24), 'base64');
  if (h.toString('latin1', 0, 4) === 'RIFF' && h.toString('latin1', 8, 12) === 'WEBP') return { duoi: 'webp', b };
  if (h[0] === 0xff && h[1] === 0xd8) return { duoi: 'jpg', b };
  if (h.toString('latin1', 1, 4) === 'PNG') return { duoi: 'png', b };
  return null;                       // âm thanh (WAV, MP3...) và dữ liệu khác: giữ nguyên
}
const timThay = [];
const khoi = /<script(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/g;
let m;
while ((m = khoi.exec(html))) {
  const code = m[1], dau = m.index + m[0].indexOf('>') + 1;
  const txt = n => code.slice(n.start, n.end);
  (function di(n, p) {
    if (!n || typeof n.type !== 'string') return;
    if (n.type === 'Literal' && typeof n.value === 'string') {
      const a = loaiAnh(n.value);
      if (a) timThay.push({ ...a, khoa: p.join('.').split('.'), tu: dau + n.start, den: dau + n.end });
      return;
    }
    if (n.type === 'VariableDeclarator') return di(n.init, [...p, n.id.name]);
    if (n.type === 'AssignmentExpression') return di(n.right, [...p, txt(n.left)]);
    if (n.type === 'Property') return di(n.value, [...p, String(n.key.name ?? n.key.value)]);
    if (n.type === 'ArrayExpression') return n.elements.forEach((e, i) => di(e, [...p, String(i)]));
    if (n.type === 'CallExpression') {
      const ten = txt(n.callee);
      if (ten === 'Object.assign') return n.arguments.slice(1).forEach(x => di(x, [...p, txt(n.arguments[0])]));
      di(n.callee, p); return n.arguments.forEach(x => di(x, p));
    }
    for (const k in n) {
      const v = n[k];
      if (Array.isArray(v)) v.forEach(e => di(e, p)); else if (v && typeof v.type === 'string') di(v, p);
    }
  })(acorn.parse(code, { ecmaVersion: 'latest' }), []);
}
if (!timThay.length) { console.error('Không tìm thấy ảnh base64 nào.'); process.exit(1); }
const coSXI = timThay.some(x => x.khoa[0] === 'SXI');     // bản mới có Xạ Thủ / Eren tách riêng

/* ---------- 2. Mỗi ảnh thuộc nhân vật nào, đặt tên gì ---------- */
const CHIEU_SASUKE = ['idle','crouch','slash1','air','spin','chidori1','chidori2','thrust','stance','ready','kick','punch','fireball','vortex'];
function datTen(k) {
  const [a, b, c] = k;
  switch (a) {
    case 'HG':   return ['hung', ['hg', b, c].filter(x => x !== undefined).join('_')];
    case 'ER':   return ['hung', 'er_' + c];
    case 'XFD':
      if (b === 'ko_img') return ['chung', 'ko'];
      return [b.startsWith('n_') ? 'naruto' : 'sasuke', b];
    case 'SPR':  return [{ naruto1: 'naruto', lv3_0: 'naruto', sasuke1: 'sasuke', lv3_1: 'sasuke' }[b] || 'chung', b];
    case 'MAP':  return ['maps', 'duel'];
    case 'MAPS': return ['maps', b];
    case 'FR':   return [b.startsWith('n_') ? 'naruto' : 'sasuke', b];
    case 'CUTIN': return ['naruto', 'the_cuu_vi'];
    case 'SPF':  return ['naruto', ['spf', b, c].join('_')];
    case 'ZS':   return CHIEU_SASUKE.includes(b) || b.startsWith('sus_') ? ['sasuke', 'zs_' + b] : ['hung', 'zs_' + b];
    case 'CARDS':
      return [b === '1' ? 'sasuke' : b === '2' ? (coSXI ? 'eren' : 'hung') : 'chung', 'the'];
    case 'LUFFY':
      if (b === 'card') return ['luffy', 'the'];
      return ['luffy', c];
    case 'DZD':
      if (b === 'card') return ['duy', 'the'];
      return ['duy', c];
    case 'D2DATA': return ['duy', 'd2_' + b];
    case 'SXP': {
      const nv = { b: 'naruto', n: 'naruto', s: 'sasuke', h: 'hung', g: 'hung', e: 'eren', t: 'eren' }[b[0]];
      return [nv || 'chung', 'bang_' + b];
    }
    case 'SXI':
      if (b === 'card') return ['hung', 'the_bang'];
      return [b.startsWith('eren') ? 'eren' : 'hung', b];
  }
  console.warn('  ⚠ Ảnh chưa biết thuộc ai, xếp vào "chung":', k.join('.'));
  return ['chung', k.join('_')];
}

/* ---------- 3. Lưu file ---------- */
const DA_GHI = new Map(), NHOM = {}, BANG = {}, DUONG = {};
let tongAnh = 0;
for (const x of timThay) {
  const khoa = x.khoa.join('.');
  const buf = Buffer.from(x.b, 'base64');
  const trong = x.b.length < 200;                       // ảnh rỗng 1x1 (chỗ giữ tên)
  let [nhom, ten] = trong ? ['chung', 'trong'] : datTen(x.khoa);
  ten = ten.toLowerCase().replace(/[^a-z0-9_]+/g, '_');
  let tep = `${nhom}/${ten}.${x.duoi}`, i = 2;
  while (!trong && DA_GHI.has(tep) && !DA_GHI.get(tep).equals(buf)) tep = `${nhom}/${ten}_${i++}.${x.duoi}`;
  if (!DA_GHI.has(tep)) {
    fs.mkdirSync(path.join(GOC, 'sprites', nhom), { recursive: true });
    fs.writeFileSync(path.join(GOC, 'sprites', tep), buf);
    DA_GHI.set(tep, buf); tongAnh += buf.length;
  }
  const url = `/sprites/${tep}?v=${crypto.createHash('md5').update(DA_GHI.get(tep)).digest('hex').slice(0, 8)}`;
  x.url = url; BANG[khoa] = url; DUONG[khoa] = { url, buf: DA_GHI.get(tep), nhom, trong };
  if (nhom !== 'maps') (NHOM[nhom] = NHOM[nhom] || new Set()).add(url);
}

/* ---------- 4. Ảnh đứng yên nhỏ cho màn hình chọn nhân vật ---------- */
const DUNG_YEN = {
  naruto1: ['SPR.naruto1'], lv3_0: ['SPR.lv3_0'], sasuke1: ['SPR.sasuke1'], lv3_1: ['SPR.lv3_1'],
  hung1: ['SXI.hust1.src', 'HG.idle'], hung2: ['ER.img.idle'], gunner: ['SXI.gunner.src'],
  eren1: ['SXI.eren1.src'], eren2: ['SXI.eren2.src'],
  luffy1: ['LUFFY.idle.luffy1.s'], luffy2: ['LUFFY.idle.luffy2.s'], duy1: ['DZD.i.idle1.0'], duy2: ['DZD.i.idle2.0'],
};
async function anhNhoTatCa() {
  const NHO = {};
  if (!sharp) return NHO;
  for (const [spr, ds] of Object.entries(DUNG_YEN)) {
    const g = ds.map(k => DUONG[k]).find(v => v && !v.trong);
    if (!g) continue;
    const buf = await sharp(g.buf).resize({ height: 260, withoutEnlargement: true }).webp({ quality: 88 }).toBuffer();
    const tep = `${g.nhom}/nho_${spr}.webp`;
    fs.writeFileSync(path.join(GOC, 'sprites', tep), buf); tongAnh += buf.length;
    NHO[spr] = `/sprites/${tep}?v=${crypto.createHash('md5').update(buf).digest('hex').slice(0, 8)}`;
  }
  return NHO;
}

/* ---------- 5. Viết index.html mới + sửa code tải ảnh ---------- */
function thayChuoi() {
  let out = '', tu = 0;
  for (const x of [...timThay].sort((a, b) => a.tu - b.tu)) { out += html.slice(tu, x.tu) + JSON.stringify(x.url); tu = x.den; }
  return out + html.slice(tu);
}
function suaCode(src, NHO) {
  const loi = [];
  // va(tên, đoạn cũ, đoạn mới, cần-có-khi): nếu biến đó tồn tại mà không tìm thấy đoạn cũ thì báo lỗi
  const va = (ten, cu, moi, can) => {
    let n = 0;
    src = typeof cu === 'string'
      ? src.split(cu).reduce((a, b) => (n++, a + (typeof moi === 'function' ? moi() : moi) + b))
      : src.replace(cu, (...g) => (n++, typeof moi === 'function' ? moi(...g) : moi));
    if (!n && can && new RegExp(can).test(src)) loi.push(ten);
  };

  const nv = ['naruto', 'sasuke', 'hung', 'luffy', 'duy'].concat(coSXI ? ['eren'] : []);
  const khoAnh = `// ===================== KHO ẢNH (tải theo nhân vật) =====================
const NHOM=${JSON.stringify(Object.fromEntries(Object.entries(NHOM).map(([k, v]) => [k, [...v]])))};
const NHOM_NV=${JSON.stringify(nv)};            // nhân vật số 0,1,2... trong CHS dùng thư mục nào
const NHO=${JSON.stringify(NHO)};               // ảnh đứng yên nhỏ cho màn hình chọn
const KHO=new Map(),SAU_NAP={};
// mỗi ảnh chỉ tải + giải mã MỘT lần, giữ trong KHO để ra chiêu không bị khựng
function anhKho(u){let o=KHO.get(u);if(!o){const im=new Image();im.src=u;o={im};o.p=im.decode().catch(()=>{if(!im.naturalWidth)KHO.delete(u)});KHO.set(u,o)}return o}
function anhURL(x){return /^(\\/|data:|blob:)/.test(x)?x:'data:image/webp;base64,'+x}
function napNhom(ten){return Promise.all([SAU_NAP[ten]&&SAU_NAP[ten](),...(NHOM[ten]||[]).map(u=>anhKho(u).p)])}
const ganAnhThe=k=>Object.defineProperty(k,'im',{configurable:true,get:()=>anhKho(k.src).im});
`;
  va('kho ảnh', 'const HG=', () => khoAnh + 'const HG=', '.');

  // Hùng HUST (ảnh máy bay, bom...)
  va('HGready', /const HGready=\(async\(\)=>\{[\s\S]*?HG\.f=f;keys\.forEach\(\(k,i\)=>HG\[k\]=o\[i\]\)\}\)\(\);/,
    `let hgP=null;
const napHG=()=>hgP||(hgP=Promise.all([...HG.f,...['cmd','raise_','press','end','drone','jet','bomb','boom','mush'].map(k=>HG[k])].map(async u=>{
  const o=anhKho(u);await o.p;DIMR[u]=o.im.naturalHeight/o.im.naturalWidth})));
const HGready={then:(a,b)=>napHG().then(a,b)};SAU_NAP.hung=napHG;`, 'HG=');
  va('ER', /\(\(\)=>\{for\(const k in ER\.img\)\{[\s\S]*?p:im\.decode\(\)\.catch\(\(\)=>\{\}\)\}\}\}\)\(\);/,
    `for(const k in ER.img){const [w,h,ax,gy]=ER.meta[k],s=ER.img[k];EN[k]={s,w,h,ax,gy,get p(){return anhKho(s).p}}}`, 'const ER=');
  va('SPR.hung2', "'data:image/webp;base64,'+ER.img.idle", 'ER.img.idle', 'const ER=');

  // khung hình Naruto / Sasuke
  va('XFD', /\(\(\)=>\{for\(const k in XFD\)\{[\s\S]*?XU\[k\]=\{s,w,h,ax,gy,im\}\}\}\)\(\);/,
    `for(const k in XFD){const [s,w,h,ax,gy]=XFD[k];XU[k]={s,w,h,ax,gy,get im(){return anhKho(s).im}}}`, 'const XFD=');
  va('FR tải trước', /Object\.values\(FR\)\.forEach\(f=>\{const i=new Image\(\);i\.src=f\.s;i\.decode\(\)\.catch\(\(\)=>\{\}\)\}\);[^\n]*/, '', 'const FR=');
  va('ZS tải trước', 'for(const k in ZS){const i=new Image();i.src=ZS[k].s;i.decode().catch(()=>{})}', '', 'const ZS=');
  va('CUTIN tải trước', /new Image\(\)\.src=CUTIN;/, '', 'const CUTIN=');
  va('SPF', /const s='data:image\/webp;base64,'\+b,im=new Image\(\);im\.src=s;im\.decode\(\)\.catch\(\(\)=>\{\}\);return\{s,w,h,ax\}/,
    'return{s:anhURL(b),w,h,ax}', 'const SPF=');
  va('toBlob', 'function toBlob(u){', "function toBlob(u){if(!u.startsWith('data:'))return u;", 'toBlob\\(');
  va('bản đồ lúc mở trang', "$('#cam').style.background='url('+MAP+') center/100% 100% no-repeat';", '', 'function homeScene');

  // thẻ tuyệt chiêu
  va('CARDS', 'CARDS.forEach(k=>{const i=new Image();i.src=k.src;i.decode().catch(()=>{});k.im=i});', 'CARDS.forEach(ganAnhThe);', 'const CARDS=');
  va('thẻ Luffy', '{const i=new Image();i.src=LUFFY.card;i.decode().catch(()=>{});CARDS[3].im=i}', 'ganAnhThe(CARDS[3]);', 'const LUFFY=');
  va('LF', 'for(const k in LF){LF[k].s=toBlob(LF[k].s);LF[k].im=KEEP[KEEP.length-1]}',
    "for(const k in LF){const s=LF[k].s;Object.defineProperty(LF[k],'im',{get:()=>anhKho(s).im})}", 'const LUFFY=');

  // Bác Sĩ Duy
  va('DZD ub', /const ub=b=>\{const bin=atob\(b\),a=new Uint8Array\(bin\.length\);[^\n]*/, 'const ub=anhURL;', 'const DZD=');
  va('DZD khung', 's=ub(b),im=new Image();im.src=s;im.decode().catch(()=>{});KEEP.push(im);DF[k]', 's=ub(b);DF[k]', 'const DZD=');
  va('DZD thẻ', /\n\s*const ci=new Image\(\);ci\.src='data:image\/webp;base64,'\+DZD\.card;ci\.decode\(\)\.catch\(\(\)=>\{\}\);/, '', 'const DZD=');
  va('DZD thẻ 2', /CARDS\.push\(\{src:'data:image\/webp;base64,'\+DZD\.card,([^\n]*?),im:ci\}\);/,
    (_, giua) => `CARDS.push({src:DZD.card,${giua}});ganAnhThe(CARDS[CARDS.length-1]);`, 'const DZD=');
  va('D2 đầu', 'const d2Ready=(()=>{', 'let d2P=null;\nconst napD2=(()=>{', 'const D2DATA=');
  va('D2 ub', /const ub=b=>\{const bin=atob\(b\),u=new Uint8Array\(bin\.length\);[^\n]*/, 'const ub=anhURL;', 'const D2DATA=');
  va('D2 lười', 'return Promise.all(Object.keys(D2).map(async k=>{', 'return ()=>d2P||(d2P=Promise.all(Object.keys(D2).map(async k=>{', 'const D2DATA=');
  va('D2 cuối', '}catch(e){}}))})();', '}catch(e){}})))})();\nconst d2Ready={then:(a,b)=>napD2().then(a,b)};SAU_NAP.duy=napD2;', 'const D2DATA=');

  // bộ máy canvas (bản mới)
  va('sxImg', /const b=atob\(SXP\[n\]\.src\),[^\n]*\n\s*const im=new Image\(\);im\.src=URL\.createObjectURL\([^\n]*\n\s*o=SXIMG\[n\]=\{im,p:im\.decode\(\)\.catch\(\(\)=>\{\}\)\};return o\}/,
    'const k=anhKho(SXP[n].src);o=SXIMG[n]={im:k.im,p:k.p};return o}', 'const SXP=');
  va('sxPreload khi đổi nhân vật', '{const sc=setChar;setChar=(i,ch,lv)=>{sc(i,ch,lv);try{sxPreload(F(i))}catch(e){console.error(e)}}}', '', 'const SXP=');
  va('webpURL', "const webpURL=b=>toBlob('data:image/webp;base64,'+b);", 'const webpURL=anhURL;', 'const SXI=');
  va('thẻ Xạ Thủ', "src:'data:image/jpeg;base64,'+SXI.card", 'src:SXI.card', 'const SXI=');
  va('thẻ Xạ Thủ 2', '{const i=new Image();i.src=CARDS[5].src;i.decode().catch(()=>{});CARDS[5].im=i}', 'ganAnhThe(CARDS[5]);', 'const SXI=');

  // danh sách chọn nhân vật: ảnh nhỏ, chỉ tải khi hiện ra
  va('ảnh nhỏ', /src="\$\{SPR\[c\.F\[([01])\]\.img\]\}"/g, (_, i) => 'loading="lazy" src="${NHO[c.F[' + i + '].img]||SPR[c.F[' + i + '].img]}"', 'id="picks"');

  if (loi.length) { console.error('✖ Không sửa được các đoạn code sau (index.html khác bản mình đã viết script cho):\n  - ' + loi.join('\n  - ')); process.exit(1); }

  // lấy phần thân của hàm CODE_THEM_VAO_GAME ở dưới làm đoạn <script> thêm vào cuối trang
  const t = CODE_THEM_VAO_GAME.toString();
  const cuoi = '<script>' + t.slice(t.indexOf('{') + 1, t.lastIndexOf('}')) + '</script>\n';
  const i = src.lastIndexOf('</body>');
  return i < 0 ? src + cuoi : src.slice(0, i) + cuoi + src.slice(i);
}

/* Đoạn code chạy trong TRÌNH DUYỆT (không chạy ở đây) – được chép vào cuối public/index.html */
function CODE_THEM_VAO_GAME() {
// ===================== TẢI ẢNH THEO NHÂN VẬT =====================
const napNhanVat=i=>Promise.all([napNhom('chung'),napNhom(NHOM_NV[i])]);
// trước khi ra chiêu: đợi ảnh về đủ (mạng chậm thì đợi tối đa 6 giây)
const choAnh=i=>Promise.race([napNhanVat(i),new Promise(r=>setTimeout(r,6000))]);
// Tải ảnh nhân vật mình chọn + nhân vật đối thủ. Trong phòng chờ: đủ 2 người và không ai đổi
// trong 4 giây thì tải trước (khỏi tải nhầm khi đang lướt chọn); vào trận thì tải ngay.
let henTai=0;
S.on('room',r=>{clearTimeout(henTai);
  const tai=()=>r.players.forEach(p=>{if(p&&p.ch!==undefined)napNhanVat(p.ch)});
  if(r.state!=='lobby')tai();else if(r.players.length>1)henTai=setTimeout(tai,4000)});
{const vao=trEnter;trEnter=ch=>{napNhanVat(ch);return vao(ch)}}
{const h=hit,f=finisher,e=evolve;
 hit=async(a,t,r)=>{const g=gen;await choAnh(chs[a]);if(g!==gen)return;
   if(F(a).moi){SL=1;return chieuCoBan(a,t,r,r.ult?'combo':'hit')}return h(a,t,r)};
 finisher=async(a,t,r)=>{const g=gen;await choAnh(chs[a]);if(g!==gen)return;
   return F(a).moi&&r.atk===a?ketLieuCoBan(a,t,r):f(a,t,r)};
 evolve=async(i,lv)=>{await choAnh(chs[i]);return e(i,lv)}}

// Chiêu cơ bản cho nhân vật mới: chỉ dùng ảnh của chính nhân vật đó (lao tới đánh rồi lùi về)
async function chieuCoBan(a,t,r,kieu){
  const g=gen,c=F(a),d=a?-1:1,A=$('#c'+a),img=A.querySelector('.in img'),pa=pos(A),pt=pos($('#c'+t));
  const toi=pt.x-pa.x-d*Math.max(60,img.offsetWidth*.6),da=[];let x=0,y=0;
  const di=async(nx,ny,ms)=>{da.push(img.animate([{translate:`${x}px ${y}px`},{translate:`${nx}px ${ny}px`}],{duration:ms,easing:'cubic-bezier(.4,0,.2,1)',fill:'forwards'}));x=nx;y=ny;await W(ms)};
  const no=cao=>{burst(pt.x-d*20,pt.y-cao,c.c2);ring(pt.x,pt.y-cao,c.c1);SFX.hit();shakeStage()};
  try{
    if(kieu==='hit'){shout(a,c.sk[0]);await di(-d*24,0,200);await di(toi,-10,240);no(0);impact(t,r,c.c2,'-'+r.dmg,1);await W(450)}
    else if(kieu==='combo'){shout(a,c.ult,1);SFX.cast();await di(toi,0,260);
      for(let i=0;i<5;i++){await di(toi+d*20,-(i%2)*36,110);no((i%2)*36);await di(toi-d*16,0,110)}
      await di(toi,-90,240);await di(toi+d*20,0,130);flash();no(0);impact(t,r,c.c2,'-'+r.dmg,1);await W(550)}
    else{shout(a,'Kết Liễu: '+CARDS[chs[a]].title,1);await cutin(d,chs[a]);if(g!==gen)return;
      A.classList.add('charge');SFX.cast();await di(0,-70,350);await W(500);
      const o=mkO(c,d,1);o.style.top=pa.y-95+'px';
      await o.animate([{left:pa.x+d*60+'px',transform:'scale(.5)'},{left:pt.x+'px',transform:'scale(2.6)'}],{duration:900,easing:'ease-in'}).finished;
      o.remove();if(g!==gen)return;flash();no(0);impact(t,r,c.c2,'-'+r.dmg,1);await W(500)}
    if(g===gen){await di(0,0,360);await W(900)} // đợi hiệu ứng trúng đòn tắt hẳn
  }finally{da.forEach(n=>n.cancel());A.classList.remove('charge')}}
async function ketLieuCoBan(a,t,r){
  const g=gen;document.activeElement.blur();$('#stage').scrollIntoView({block:'center'});
  setHp(a,r.hp[a],room.cfg.hp);setHp(t,r.hp[t],room.cfg.hp);SFX.finisher();
  SL=1.7;await chieuCoBan(a,t,r,'fin');SL=1;await W(900);if(g!==gen)return;
  koAside();await W(500);if(g!==gen)return;await collapse(t);await W(900)}

// ===================== THÊM NHÂN VẬT MỚI Ở ĐÂY =====================
// Xem HUONG-DAN.md mục "Thêm nhân vật mới". Mỗi nhân vật là một khối { ... },
const NHAN_VAT_MOI=[

];
NHAN_VAT_MOI.forEach(n=>{
  const so=CHS.length,goc='/sprites/'+n.thuMuc+'/';
  const F=n.dang.map((d,k)=>{const key=n.thuMuc+(k+1);SPR[key]=goc+d.anh;
    return{img:key,moi:1,w:Math.round(d.cao*d.rongAnh/d.caoAnh),t:d.ten,u:'orb',c1:d.mau1,c2:d.mau2,sk:d.chieu,ult:d.tuyetChieu}});
  CHS.push({n:n.ten,F});
  NHOM_NV[so]=n.thuMuc;
  NHOM[n.thuMuc]=[SPR[F[0].img],SPR[F[1].img],goc+n.the.anh];
  CARDS[so]={src:goc+n.the.anh,c1:n.the.mau1,c2:n.the.mau2,zap:'#ffffff',title:n.the.tieuDe};ganAnhThe(CARDS[so]);
  $('#picks').insertAdjacentHTML('beforeend',`<div class="pk" data-i="${so}"><div class="pi"><img class="p1" loading="lazy" src="${SPR[F[0].img]}" alt="" draggable="false" style="--w:${F[0].w}"><span>›</span><img class="p2" loading="lazy" src="${SPR[F[1].img]}" alt="" draggable="false" style="--w:${F[1].w}"></div><b>${n.ten}</b><small>${F[0].t} → ${F[1].t}</small></div>`);
  $('#picks').lastElementChild.onclick=()=>S.emit('pick',{ch:so});
});
}

(async () => {
  const NHO = await anhNhoTatCa();
  const moi = suaCode(thayChuoi(), NHO);
  fs.mkdirSync(path.dirname(RA), { recursive: true });
  fs.writeFileSync(RA, moi);
  fs.writeFileSync(path.join(GOC, 'sprites', 'manifest.json'), JSON.stringify(BANG, null, 1));
  const MB = n => (n / 1048576).toFixed(2) + ' MB';
  console.log(`✔ Đã tách ${DA_GHI.size} ảnh (+${Object.keys(NHO).length} ảnh nhỏ)`);
  console.log(`  index.html : ${MB(fs.statSync(VAO).size)}  ->  ${MB(Buffer.byteLength(moi))}`);
  console.log(`  sprites/   : ${MB(tongAnh)}`);
  for (const [k, v] of Object.entries(NHOM)) console.log(`    ${k.padEnd(8)} ${MB([...v].reduce((s, u) => s + fs.statSync(path.join(GOC, u.split('?')[0])).size, 0))}`);
})();
