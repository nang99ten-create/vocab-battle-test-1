/* Luật trận đấu (phòng, câu hỏi, trừ máu, liên kích, biến hình, rớt mạng).
 * Dùng chung cho hai nơi chạy máy chủ:
 *   - server.js        (Node + socket.io: chạy trên máy, Render)
 *   - worker/index.js  (Cloudflare Workers + Durable Object, WebSocket thường)
 * io: đối tượng có io.to(mã phòng hoặc mã người).emit(tên, dữ liệu); mỗi người (s) có s.id, s.on, s.emit, s.join, s.to(phòng).emit.
 * loadFiles(): trả về { 'tên-file.txt': 'nội dung', ... } các file từ vựng. Mỗi dòng: "tiếng Việt = English".
 */
'use strict';
const V=require('./tu-vung'),BD=require('./bo-de');
function parse(files){const out={};for(const f in files){
  if(!/\.(txt|csv|tsv)$/i.test(f))continue;const w=[];
  for(const l of String(files[f]).replace(/^\uFEFF/,'').split(/\r?\n/)){
    const s=['=','\t','|',';',','].find(c=>l.includes(c));if(!s)continue;
    const i=l.indexOf(s),a=l.slice(0,i).trim(),b=l.slice(i+1).trim();if(a&&b)w.push([a,b]);}
  if(w.length>=4)out[f]=w;}return out}
// hoc: { 'ja-n5.txt': nội dung, ... } kho từ theo cấp độ (data/hoc). Không có thì chỉ dùng các file trong data/.
// giu (không bắt buộc): { ghi(mã, chuỗi), doc(mã), xoa(mã) } nơi cất bản sao phòng đấu. Máy chủ khởi động lại giữa trận (cập nhật bản mới) thì người chơi nối lại vẫn đấu tiếp được.
// taiCau(cấp) (không bắt buộc): lấy câu ví dụ, câu giao tiếp, bài Tự học của cấp đó (public/hoc/<cấp>.json), trả về dữ liệu hoặc Promise. Không có thì trận chỉ hỏi từ và ngữ pháp
function makeGame(io,loadFiles,MAX_CHARS,hoc,giu,taiCau){
let VOC=parse(loadFiles());
const HOC=V.kho(hoc||{});
// kho câu của từng cấp: chỉ giữ 4 cấp dùng gần nhất cho đỡ tốn bộ nhớ
const KC=new Map(),dangTai={};
function khoCau(k,f){if(!k||!taiCau)return f(null);if(KC.has(k)){const x=KC.get(k);KC.delete(k);KC.set(k,x);return f(x)}
  dangTai[k]=dangTai[k]||Promise.resolve().then(()=>taiCau(k)).then(x=>{KC.set(k,x);if(KC.size>4)KC.delete(KC.keys().next().value);return x},e=>{console.log('không tải được kho câu',k,e&&e.message);return null}).finally(()=>{delete dangTai[k]});
  dangTai[k].then(f)}
const COMBO_AT=3; // 3 câu đúng liên tiếp -> liên kích (rồi reset). Cơ chế tiến hóa đã bỏ (12/2026): mọi người luôn ở dạng 1
const R={},rnd=a=>a[Math.floor(Math.random()*a.length)];
const sh=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const clamp=(v,a,b,d)=>Math.max(a,Math.min(b,Math.round(+v)||d));
// cất bản sao phòng, bỏ các hẹn giờ và phần tính lại được
function cat(r){if(!giu||R[r.code]!==r)return;const{t,bt,sau,soan,...x}=r;try{giu.ghi(r.code,JSON.stringify({...x,p:r.p.map(({offT,...y})=>y)}))}catch(e){console.log('không cất được phòng',e&&e.message)}}
function bo(r){delete R[r.code];if(giu)try{giu.xoa(r.code)}catch(e){}}
// dựng lại phòng từ bản sao: coi như mọi người vừa rớt mạng, chờ họ nối lại
function dung(code){let x=null;try{x=giu&&giu.doc(code)}catch(e){}if(!x)return null;const r=JSON.parse(x);if(!r||r.code!==code||!Array.isArray(r.p))return null;R[code]=r;
  for(const p of r.p)if(!p.bot){p.off=true;p.offT=setTimeout(()=>drop(r,p),30000)}
  if(r.state==='play'){if(r.busy){r.sau=()=>{r.busy=false;r.sau=null;if(r.p.some(y=>y.hp<=0)||r.idx+1>=r.Q.length)finish(r);else next(r)};r.het=Date.now()+4000;r.t=setTimeout(r.sau,4000)}
    else{r.ans=[null,null];r.t0=Date.now()+1500;r.t=setTimeout(()=>resolve(r),giay(r)*1000+2500);may(r)}}
  return r}
function bc(r){cat(r);const files=Object.fromEntries(Object.entries(VOC).map(([k,v])=>[k,v.length]));
  r.p.forEach((p,i)=>io.to(p.id).emit('room',{code:r.code,cfg:r.cfg,files,state:r.state,trum:r.trum!=null,me:i,rules:{comboAt:COMBO_AT},players:r.p.map(x=>({name:x.name,hp:x.hp,ch:x.ch,lv:x.lv,sk:x.sk,cs:x.cs,bot:!!x.bot,mic:x.bot?1:x.mic}))}))}
// Từ của bộ riêng (file trong data/): {w: từ, m: nghĩa, s: chữ để máy đọc, lang}. Bộ HSK, JLPT, TOEIC do bo-de.js soạn
const pool=r=>(VOC[r.cfg.file]||[]).map(w=>({w:w[1],r:'',m:w[0],s:w[1],lang:'en'}));
const KIEU=['read','chon','listen','type']; // 'tron' = mỗi câu một kiểu
// Đấu trùm: câu hỏi lấy từ sổ lỗi của người chơi (từ, ngữ pháp, câu), máy người chơi soạn sẵn đủ 4 đáp án. Chỉ nhận trong phòng đấu trùm một người
const chuoi=(x,n)=>typeof x==='string'?x.slice(0,n):'';
function soanTrum(qs){return(Array.isArray(qs)?qs:[]).slice(0,30).map(q=>{if(!q||typeof q!=='object'||!Array.isArray(q.o)||q.o.length!==4||!/^[tgc][\w-]{4}$/.test(q.mid))return null;const o=q.o.map(x=>chuoi(x,200)),c=Math.floor(+q.c);
  if(!(c>=0&&c<4)||o.some(x=>!x))return null;const lang=['ja','zh','en'].includes(q.lang)?q.lang:'en';return{w:chuoi(q.w,200),r:chuoi(q.r,80),m:chuoi(q.m,200),s:chuoi(q.s,200),f:chuoi(q.f,400),ten:chuoi(q.ten,80),lang,dang:['dung','dich'].includes(q.dang)?q.dang:undefined,kieu:KIEU.includes(q.kieu)?q.kieu:'read',o,c,mid:q.mid}}).filter(Boolean)}
const coMic=r=>r.p.every(p=>p.bot||p.mic===1); // cả hai máy đều nghe được giọng nói thì mới hỏi câu phát âm
function build(r,D){
  if(r.trum!=null&&r.qs&&r.qs.length>=4)return sh(r.qs).slice(0,r.cfg.n);
  return r.cfg.set?BD.soan(HOC,D,r.cfg,{mic:coMic(r)}):buildTu(r)}
function buildTu(r){
  const P=pool(r),K=r.cfg.kieu.split(',').filter(k=>KIEU.includes(k)),all=P.map(x=>x.m),khac={};for(const x of P)(khac[x.w]=khac[x.w]||[]).push(x.m); // chữ có nhiều nghĩa: nghĩa kia không được làm đáp án sai
  return sh(P).slice(0,r.cfg.n).map(q=>{const o=[q.m],kieu=rnd(K.length?K:KIEU);q={...q,kieu};
    if(kieu==='chon'){const t=[q.w];for(let k=0;t.length<4&&k<999;k++){const x=rnd(P);if(!t.includes(x.w)&&!V.trungNghia(x.m,q.m)&&!khac[q.w].includes(x.m))t.push(x.w)}const oo=sh(t);return{...q,o:oo,c:oo.indexOf(q.w)}}
    for(let k=0;o.length<4&&k<400;k++){const x=rnd(all);if(!o.some(y=>V.trungNghia(x,y)||x===y)&&!khac[q.w].includes(x))o.push(x)}
    for(let k=0;o.length<4&&k<999;k++){const x=rnd(all);if(!o.includes(x)&&!khac[q.w].includes(x))o.push(x)}
    const oo=sh(o);return{...q,o:oo,c:oo.indexOf(q.m)}})}
// Câu hỏi gửi cho người chơi. kieu: type = gõ từ rồi chọn nghĩa, listen = chỉ nghe rồi chọn nghĩa, read = nhìn từ rồi chọn nghĩa, chon = nhìn nghĩa rồi chọn từ
const hoi=(r,q,secs,tot)=>{const k=q.kieu||'read',d={i:r.idx,n:r.Q.length,w:q.w,s:q.s,lang:q.lang,kieu:k,secs};
  const de=BD.guiDe(q,r.cfg.doc==='both');if(de){Object.assign(d,de);if(tot)d.tot=tot;return d} // các kiểu của bo-de.js
  if(k==='chon')Object.assign(d,{w:q.m,s:'',lang:'vi',ol:q.lang}); // đề là nghĩa: không gửi từ để khỏi lộ đáp án
  if(k==='read'&&q.lang==='en'&&q.r)d.r='/'+q.r+'/';
  if(tot)d.tot=tot;if(q.dang){d.dang=q.dang;if(q.ten)d.ten=q.ten;if(q.f&&r.cfg.doc==='both')d.f=q.f}if(q.lang!=='en'&&r.cfg.doc==='both'&&q.r&&k!=='listen'&&k!=='chon')d.r=q.r;if(k!=='type')d.o=q.o;return d};
const giay=r=>{const q=r.Q[r.idx]||{},k=BD.KD[q.kieu];return r.cfg.secs+(k&&k.them||(q.dang&&!k?10:0))}; // câu dài, câu phải gõ hoặc xếp thì thêm giờ (bảng KD trong bo-de.js)
function next(r){r.idx++;r.ans=[null,null];r.noi=[0,0];r.tiep=[];r.mayTinh=null;r.t0=Date.now();const q=r.Q[r.idx];cat(r);
  io.to(r.code).emit('q',hoi(r,q,giay(r)));
  clearTimeout(r.t);r.t=setTimeout(()=>resolve(r),giay(r)*1000+1000);may(r)}
// MÁY: sức trung bình. Đúng khoảng 72%; bạn đang dẫn xa thì máy tập trung hơn, đang thua xa thì máy hay sai hơn.
function may(r){clearTimeout(r.bt);const b=r.p.findIndex(x=>x.bot);if(b<0)return;const q=r.Q[r.idx],c=r.cfg,lech=(r.p[1-b].hp-r.p[b].hp)/c.hp;
  const T=r.trum!=null,gioi=Math.max(T?.65:.55,Math.min(T?.92:.85,(T?.8:.72)+lech*.35)),ok=Math.random()<gioi,nn=Math.random()+Math.random();
  const kq9=q.kieu||'read',k9=BD.KD[kq9]||{},lau=kq9==='type'||k9.cl==='go'?k9.may+Math.min(5,(q.r||q.w).length*.28)+nn*2.4+(q.lang==='en'?0:2):k9.cl==='xep'?k9.may+q.dich.length*.9+nn*4:k9.cl==='mic'?k9.may+q.w.length*(q.lang==='en'?.07:.22)+nn*2.5:(k9.may||(q.dang?5:2.4))+nn*(k9.them?3.5:2.1);
  const giay9=Math.min(giay(r)*.9,T?lau*.85:lau)*1000;r.mayTinh={b,at:r.t0+giay9,t:q.w,k:ok?q.c:(q.c+1+Math.floor(Math.random()*3))%4}; // máy quyết sẵn: người chơi trả lời trước thì lấy luôn kết quả này, không phải ngồi chờ máy
  r.bt=setTimeout(()=>{if(R[r.code]!==r||r.state!=='play'||r.busy||r.ans[b]!==null)return;
    r.ans[b]={at:Date.now(),t:r.mayTinh.t,k:r.mayTinh.k};io.to(r.code).emit('got');if(r.ans[0]!==null&&r.ans[1]!==null)resolve(r)},giay9)}
function resolve(r){if(r.state!=='play'||r.busy)return;r.busy=true;clearTimeout(r.t);clearTimeout(r.bt);
  const q=r.Q[r.idx],np=r.cfg.loai==='np'&&r.cfg.les.length>0,het=r.idx+1>=r.Q.length,T=giay(r)*1000,mn=r.ans.map(a=>!!a&&a.k===q.c),sp=q.kieu==='type'?r.ans.map(a=>!!a&&V.dung(q,a.t)):mn,ok=[sp[0]&&mn[0],sp[1]&&mn[1]];
  // vì sao sai: saigo = gõ sai, chuago = hết giờ chưa gõ xong, saichon = chọn sai nghĩa, chuachon = hết giờ chưa kịp chọn
  // kiểu gõ, xếp, nối, nói: chuadung = có nộp nhưng chưa đúng, boqua = bấm bỏ qua
  const kq=r.ans.map((a,i)=>ok[i]?'dung':q.cl?(a&&a.b?'boqua':a&&a.g?'chuadung':'chuachon'):!sp[i]&&q.kieu==='type'?(a&&a.g?'saigo':'chuago'):a&&a.k>=0?'saichon':'chuachon');
  // điểm thời gian = thời gian còn lại lúc trả lời xong; trả lời sai / không trả lời = 0
  const tl=r.ans.map((a,i)=>ok[i]?Math.max(0,T-Math.min(T,a.at-r.t0)):0);
  const evo=[false,false];
  r.p.forEach((p,i)=>{p.cs=ok[i]?Math.min(COMBO_AT,(p.cs||0)+1):0}); // chuỗi liên kích (reset sau khi dùng)
  let atk=-1,dmg=0,ult=false;const diff=Math.abs(tl[0]-tl[1]);
  if(diff>0){atk=tl[0]>tl[1]?0:1;const o=1-atk;
    ult=r.p[atk].cs>=COMBO_AT;if(ult)r.p[atk].cs=0;
    dmg=Math.ceil(+(diff/1000*r.cfg.dmg*(ult?3:1)).toFixed(6));
    // Bài ngữ pháp, và trùm giữ câu sai: luôn chơi đủ số câu: sát thương chia nhỏ theo số câu, và chưa tới câu cuối thì không hết máu
    if(np||(r.trum!=null&&r.qs&&r.qs.length>=4)){dmg=Math.max(1,Math.round(dmg*Math.min(1,9/r.Q.length)));if(!het)dmg=Math.min(dmg,r.p[o].hp-1)}
    r.p[o].hp=Math.max(0,r.p[o].hp-dmg)}
  const fatal=r.p.some(x=>x.hp<=0);
  io.to(r.code).emit('res',{c:q.c,w:q.w,r:q.r,m:q.m,lang:q.lang,s:q.s,dang:q.dang,f:q.f,ten:q.ten,vd:q.vd,h:q.h,mid:q.mid,mm:q.mm,ks:q.ks,kieu:q.kieu,cap:q.cap,vdc:q.vd&&['dien','hoan'].includes(q.kieu)?q.vd:undefined,noi:q.kieu==='noi'?r.noi.map((x,i)=>r.p[i]&&r.p[i].bot?(ok[i]?.95:.4):x):undefined,kq,sp,mn,ok,tl,atk,win:fatal?atk:-1,ult,fatal,dmg,hp:r.p.map(x=>x.hp),evo,lv:r.p.map(x=>x.lv),sk:r.p.map(x=>x.sk),cs:r.p.map(x=>x.cs)});
  const cho=(fatal?(ult?18000:15000):ult?12500:5800),sau=()=>{r.busy=false;r.sau=null;
    if(r.p.some(x=>x.hp<=0)||r.idx+1>=r.Q.length)finish(r);else next(r)};
  r.sau=sau;r.het=Date.now()+cho;r.t=setTimeout(sau,cho);cat(r)}
function finish(r){r.state='end';const [a,b]=[r.p[0].hp,r.p[1].hp];
  const w=a===b?-1:a>b?0:1;io.to(r.code).emit('end',{w,wid:w<0?null:r.p[w].id,hp:[a,b]});bc(r)}
function join(s,r,name,tok){s.join(r.code);s.rc=r.code;r.p.push({id:s.id,tok:String(tok||'').slice(0,40),name:String(name||'Chiến binh').slice(0,14),hp:r.cfg.hp,ch:r.p.length%MAX_CHARS,lv:1,sk:0,cs:0});bc(r)}
const doiMay=r=>r.p.forEach(x=>{if(x.bot&&r.trum!=null)x.ch=r.trum;else if(x.bot)do x.ch=Math.floor(Math.random()*r.nch);while(r.nch>1&&x.ch===r.p[0].ch)}); // máy đổi nhân vật mỗi trận
// chốt câu trả lời của một người. Đấu với máy: lấy luôn kết quả máy đã quyết sẵn, không phải ngồi chờ
function chot(r,s,pi,a){r.ans[pi]=a;s.to(r.code).emit('got');const m=r.mayTinh;if(m&&r.ans[m.b]===null)r.ans[m.b]={at:Math.max(m.at,r.t0+1),t:m.t,k:m.k};if(r.ans[0]!==null&&r.ans[1]!==null)resolve(r)}
const onConnection=s=>{
  s.on('kho',(d,cb)=>{if(typeof cb==='function')cb(HOC.mucLuc())}); // danh sách cấp độ và bài học
  // chiêu đang diễn dài hơn thời gian chờ mặc định: máy người chơi xin thêm, mỗi câu một lần, tối đa 2 giây
  s.on('lau',n=>{const r=R[s.rc];if(!r||!r.busy||!r.sau||r.lau===r.idx)return;r.lau=r.idx;clearTimeout(r.t);r.het+=clamp(n,0,2000,0);r.t=setTimeout(r.sau,Math.max(0,r.het-Date.now()))});
  // máy người chơi diễn xong chiêu (hoặc người chơi bấm qua): mọi người trong phòng cùng xong thì sang câu mới ngay, không chờ hết giờ mặc định
  s.on('tiep',i=>{const r=R[s.rc];if(!r||!r.busy||!r.sau||i!==r.idx)return;const L=r.tiep=r.tiep||[];if(!L.includes(s.id))L.push(s.id);if(r.p.every(x=>x.bot||x.off||L.includes(x.id))){clearTimeout(r.t);r.t=setTimeout(r.sau,120)}});
  s.on('kho:bai',(d,cb)=>{if(typeof cb==='function'){const k=String(d&&d.set);cb(HOC.co(k)?HOC.maBai(k):[])}}); // mã các từ của từng bài, để đếm từ đã thuộc
  // Ôn tập một mình: lấy đề, chấm từng câu (đáp án chỉ gửi sau khi trả lời)
  s.on('on:de',(d,cb)=>{if(typeof cb!=='function')return;const k=String(d&&d.set),i=d&&d.de|0,q=HOC.co(k)&&HOC.deOn(k,i);cb(q?{q}:{loi:1})});
  s.on('on:cham',(d,cb)=>{if(typeof cb!=='function'||!d)return;const k=String(d.set),D=HOC.co(k)&&HOC.on(k)[d.de|0],x=D&&D[d.i|0];if(!x)return cb({loi:1});
    const lang=k.slice(0,2),q={w:V.cauTron(x.f,lang),f:lang==='en'?'':x.f,m:x.m,ma:V.ma(V.cauTron(x.f,lang),x.m)};const kq=d.t===undefined?{ok:d.m===x.m}:V.chamCau(lang,x.f,d.t);cb(kq.bp?kq:{...q,...kq})});
  s.on('create',({name,tok,may:m,nch,trum}={})=>{VOC=parse(loadFiles());const files=Object.keys(VOC);
    if(!files.length&&!HOC.mucLuc().length)return s.emit('err','Chưa có file từ vựng nào trong thư mục data/');
    const code=Math.random().toString(36).slice(2,7);
    R[code]={code,p:[],state:'lobby',idx:-1,cfg:{n:20,secs:20,hp:100,dmg:1,map:'thien',dir:'vi',file:files[0]||'',loai:HOC.co('en-t1')?'cap':'tv',set:HOC.co('en-t1')?'en-t1':'',les:[],kieu:'tron',doc:'both'}};
    if(m){const r=R[code];r.solo=true;r.nch=clamp(nch,1,MAX_CHARS,2);if(Number.isInteger(trum)&&trum>=0&&trum<r.nch)r.trum=trum; // đấu trùm cuối tuần: nhân vật cố định, đánh giỏi và nhanh hơn
      join(s,r,name,tok);r.p.push({id:'may-'+code,bot:true,name:r.trum!=null?'Trùm':'Máy',hp:r.cfg.hp,ch:1,lv:1,sk:0,cs:0});doiMay(r);return bc(r)}
    join(s,R[code],name,tok)});
  s.on('join',({code,name,tok}={})=>{const r=R[String(code).toLowerCase()];
    if(!r)return s.emit('err','Phòng không tồn tại hoặc đã đóng.');
    if(r.p.length>=2||r.state!=='lobby')return s.emit('err','Phòng đã đủ người hoặc đang thi đấu.');join(s,r,name,tok)});
  s.on('cfg',c=>{const r=R[s.rc];if(!r||r.state!=='lobby'||r.p[0].id!==s.id)return;
    // loai: cap = trộn cả cấp độ, tv = từ vựng, np = ngữ pháp, gt = câu giao tiếp, bh = bài Tự học. les: số thứ tự chủ đề hoặc bài, trống = tất cả
    const f=VOC[c.file]?c.file:r.cfg.file,o=r.cfg,set=c.set===''?'':HOC.co(c.set)?c.set:o.set,muon=['cap','tv','np','gt','bh'].includes(c.loai)?c.loai:o.loai,loai=!set?'tv':muon==='np'&&!HOC.np(set).length?'tv':muon,nb=loai==='np'?HOC.np(set).length:loai==='tv'&&set?HOC.lay(set).length:loai==='cap'?0:999;
    let les=set?[...new Set((Array.isArray(c.les)?c.les:set===o.set&&loai===o.loai?o.les:[]).filter(i=>Number.isInteger(i)&&i>=0&&i<nb))].sort((a,b)=>a-b).slice(0,200):[];
    if(loai==='np')les=les.slice(0,1); // ngữ pháp: cả cấp, hoặc 1 bài (khi đó số câu do bài quyết định)
    const ds=set&&loai==='tv'&&typeof c.ds==='string'&&/^([\w-]{4}){4,80}$/.test(c.ds)?c.ds:'';
    r.cfg={n:clamp(c.n,3,200,20),secs:clamp(c.secs,5,90,20),hp:clamp(c.hp,20,1000,100),dmg:clamp(c.dmg,1,50,1),map:'thien',dir:['vi','en','mix'].includes(c.dir)?c.dir:'vi',file:f,loai,set,les,ds,
      kieu:BD.hopLe(c.kieu)||o.kieu,doc:['kanji','both'].includes(c.doc)?c.doc:o.doc};
    if(set)khoCau(set,()=>{}); // tải sẵn, lúc bấm Bắt đầu là có ngay
    if(r.trum!=null&&c.qs)r.qs=soanTrum(c.qs);else if(set!==o.set)r.qs=null;
    r.p.forEach(x=>x.hp=r.cfg.hp);bc(r)});
  s.on('pick',({ch})=>{const r=R[s.rc];if(!r||r.state!=='lobby')return;const p=r.p.find(x=>x.id===s.id);if(p){p.ch=clamp(ch,0,MAX_CHARS-1,0);bc(r)}});
  s.on('start',()=>{const r=R[s.rc],duoc=()=>r&&R[r.code]===r&&r.state==='lobby'&&r.p[0].id===s.id&&r.p.length>1;if(!duoc()||r.soan)return;
    const k=r.cfg.set;if(!k&&pool(r).length<4)return s.emit('err','Bộ từ này có ít hơn 4 từ, hãy chọn bộ khác.');r.soan=1;
    khoCau(k,D=>{r.soan=0;if(!duoc()||r.cfg.set!==k)return;let Q=[];try{Q=build(r,D)}catch(e){console.log('không soạn được đề',k,e&&e.stack)}
      if(Q.length<3)return s.emit('err',k&&!D&&taiCau?'Chưa tải được câu hỏi, thử lại nhé.':'Phần này có quá ít câu, hãy chọn thêm bài hoặc thêm kiểu câu hỏi.');
      r.Q=Q;r.idx=-1;r.st=[0,0];r.busy=false;r.p.forEach(x=>{x.hp=r.cfg.hp;x.lv=1;x.sk=0;x.cs=0});r.state='play';bc(r);next(r)})});
  // máy này có nghe được giọng nói không. Đang đấu mà mic hỏng (co = 0): đổi hết câu phát âm còn lại, đối thủ chưa trả lời thì hỏi lại câu này bằng kiểu khác
  s.on('mic',({co}={})=>{const r=R[s.rc],p=r&&r.p.find(x=>x.id===s.id);if(!p)return;const m=co?1:0;if(p.mic===m)return;p.mic=m;if(r.state!=='play')return bc(r);if(m)return;
    const q=r.Q[r.idx],nay=q&&q.kieu==='noi'&&!r.busy&&r.ans.every(x=>x===null);BD.boMic(r.Q,nay?r.idx:r.idx+1);if(nay){clearTimeout(r.bt);r.idx--;next(r)}});
  s.on('spell',({i,t}={},cb)=>{const r=R[s.rc];if(typeof cb!=='function'||!r)return;if(r.state!=='play'||i!==r.idx||r.busy)return cb({retry:1}); // luôn trả lời để client không bị treo
    const q=r.Q[r.idx];cb(V.dung(q,t)?{o:q.o}:{n:V.nhac(q,t)})}); // chỉ gửi nghĩa khi gõ đúng từ
  // kiểu gõ, xếp, nối, nói: nộp thử, sai thì được sửa tới khi hết giờ, đúng thì chốt luôn
  s.on('thu',({i,t,x,a}={},cb)=>{const r=R[s.rc];if(typeof cb!=='function'||!r)return;const pi=r.p.findIndex(y=>y.id===s.id);if(pi<0||r.state!=='play'||i!==r.idx||r.busy)return cb({retry:1});if(r.ans[pi]!==null)return cb({ok:1});
    const q=r.Q[r.idx];if(!q.cl)return cb({retry:1});const kq=BD.cham(q,{t,x,a});if(q.kieu==='noi')r.noi[pi]=Math.max(r.noi[pi],kq.tl);cb(kq);if(kq.ok)chot(r,s,pi,{at:Date.now(),t:'',k:q.c})});
  s.on('ans',({i,t,k,g,b}={})=>{const r=R[s.rc];if(!r||r.state!=='play'||i!==r.idx||r.busy)return;
    const pi=r.p.findIndex(x=>x.id===s.id);if(pi<0||r.ans[pi]!==null)return;
    chot(r,s,pi,{at:Date.now(),t:String(t||'').slice(0,40),k:!r.Q[r.idx].cl&&Number.isInteger(k)&&k>=0&&k<4?k:-1,g:!!g,b:!!b})});
  s.on('again',(d,cb)=>{const r=R[s.rc];if(typeof cb==='function')cb(!!r&&r.p.some(x=>x.id===s.id));if(!r||r.state!=='end'||!r.p.some(x=>x.id===s.id))return; // ai bấm trước cũng được, cả hai cùng về phòng chờ
    r.state='lobby';r.p.forEach(x=>{x.hp=r.cfg.hp;x.lv=1;x.sk=0;x.cs=0});doiMay(r);bc(r)});
  // rời trận: đang đấu thì chờ 20 giây cho người đó quay lại (mất mạng, tải lại trang, khoá màn hình)
  s.on('disconnect',()=>{const r=R[s.rc];if(!r)return;const p=r.p.find(x=>x.id===s.id);if(!p)return;
    if(p.tok&&!p.off){p.off=true;p.offT=setTimeout(()=>drop(r,p),20000);if(r.state==='play')s.to(r.code).emit('peerOff',1);return} // ở phòng chờ hay màn kết quả cũng chờ, để còn đấu lại được
    drop(r,p)});
  s.on('roi',()=>{const r=R[s.rc],p=r&&r.p.find(x=>x.id===s.id);s.rc=null;if(p)drop(r,p)}); // tự bấm rời phòng: đối thủ biết ngay, không phải chờ 20 giây
  // quay lại trận đang dở (cùng mã bí mật của trình duyệt)
  s.on('rejoin',({code,tok}={})=>{const ma=String(code||'').toLowerCase().slice(0,8),r=R[ma]||dung(ma);
    const p=r&&tok&&r.p.find(x=>x.tok===String(tok)); // không đòi x.off: máy chủ có thể chưa kịp biết đường truyền cũ đã đứt
    if(!p)return s.emit('rejoinFail');
    clearTimeout(p.offT);p.off=false;p.id=s.id;s.rc=r.code;s.join(r.code);s.to(r.code).emit('peerOff',0);bc(r);
    const i=r.p.indexOf(p);
    if(r.state==='play'&&!r.busy&&r.ans&&r.ans[i]===null){const q=r.Q[r.idx],left=Math.max(1,giay(r)-(Date.now()-r.t0)/1000);
      s.emit('q',hoi(r,q,left,giay(r)))}});
};
function drop(r,p){if(R[r.code]!==r)return;const i=r.p.indexOf(p);if(i<0)return;clearTimeout(p.offT);r.p.splice(i,1);
  clearTimeout(r.t);clearTimeout(r.bt);
  if(r.p.every(x=>x.bot)){bo(r);return}
  // wid = mã của người thắng (người còn lại) -> máy nào cũng tự biết mình thắng hay thua, không nhầm
  if(r.state==='play'){r.state='end';io.to(r.code).emit('end',{w:0,wid:r.p[0].id,left:true,hp:[r.p[0].hp,0]})}
  else r.state='lobby';
  r.p[0].hp=r.cfg.hp;r.p[0].lv=1;r.p[0].sk=0;r.p[0].cs=0;bc(r)}
return {onConnection,rooms:R,mucLuc:()=>HOC.mucLuc()};
}
module.exports={makeGame,parse};
