const express=require('express'),http=require('http'),fs=require('fs'),path=require('path');
const {Server}=require('socket.io');
const compression=require('compression'); // nén gzip/brotli để tải nhanh hơn
// GIỚI HẠN TRÊN của chỉ số nhân vật (mảng CHS của public/index.html, kể cả nhân vật
// do các tệp public/*.js thêm vào). Chỉ dùng để chặn số chọn vô lý, nên để dư chỗ:
// thêm nhân vật mới không cần sửa số này (trước đây mỗi PR nhân vật đều sửa nó và
// đè lên nhau). Chỉ tăng khi tổng số nhân vật vượt quá.
const MAX_CHARS=40;
const app=express(),srv=http.createServer(app),io=new Server(srv);
app.use(compression());
// Tối ưu tải trang: gắn ?v=<mã nội dung> vào mọi file .js trong index.html. Trình duyệt giữ các file đó 1 năm,
// lần sau mở game không phải hỏi lại máy chủ từng file; khi sửa file thì mã đổi nên vẫn tải bản mới.
const PUB=path.join(__dirname,'public'),crypto=require('crypto');
const ver=f=>{try{return crypto.createHash('md5').update(fs.readFileSync(path.join(PUB,f))).digest('hex').slice(0,8)}catch(e){return null}};
let PAGE=null;
function page(){if(PAGE)return PAGE;const p=[path.join(PUB,'index.html'),path.join(__dirname,'index.html')].find(fs.existsSync);if(!p)return null;
  return PAGE=fs.readFileSync(p,'utf8').replace(/src="\/([\w.-]+\.js)"/g,(m,f)=>{const v=ver(f);return v?`src="/${f}?v=${v}"`:m})}
const sendPage=(q,r)=>{const h=page();if(!h)return r.status(404).send('Thiếu file index.html');r.set('Cache-Control','no-cache');r.type('html').send(h)};
app.get(['/','/index.html'],sendPage);
// ẢNH + ÂM THANH QUA GITHUB PAGES (để không tốn 5 GB băng thông miễn phí của Render).
// Mỗi lần đẩy lên main, .github/workflows/anh-len-github-pages.yml đưa thư mục sprites/ lên GitHub Pages
// và ghi mã commit vào cdn-version.txt. Máy chủ chỉ chuyển người chơi sang GitHub Pages khi bản ở đó
// TRÙNG đúng commit Render đang chạy; nếu chưa trùng (Pages đang cập nhật, hoặc Pages chưa bật/hỏng)
// thì tự phục vụ ảnh từ Render như cũ, nên game không bao giờ thiếu ảnh. Kiểm tra lại mỗi phút.
// Xem trạng thái: /cdn-status. Tắt hẳn: đặt biến môi trường ASSET_CDN=off trên Render.
const CDN=(process.env.ASSET_CDN||'https://nang99ten-create.github.io/vocab-battle-test-1').replace(/\/+$/,'');
const COMMIT=(()=>{if(process.env.RENDER_GIT_COMMIT)return process.env.RENDER_GIT_COMMIT;
  try{return require('child_process').execSync('git rev-parse HEAD',{cwd:__dirname,stdio:['ignore','pipe','ignore']}).toString().trim()}catch(e){return ''}})();
const cdn={on:false,remote:'',checked:null,err:''};
function checkCdn(){
  if(CDN==='off'||!COMMIT){cdn.on=false;cdn.err=CDN==='off'?'tắt bằng ASSET_CDN=off':'không biết commit đang chạy';return}
  require(CDN.startsWith('http:')?'http':'https').get(CDN+'/cdn-version.txt?t='+Date.now(),{timeout:8000},res=>{let s='';res.setEncoding('utf8');
    res.on('data',d=>{if(s.length<200)s+=d});res.on('end',()=>{cdn.checked=new Date().toISOString();cdn.remote=res.statusCode===200?s.trim().slice(0,64):'';
      const was=cdn.on;cdn.on=res.statusCode===200&&cdn.remote===COMMIT;cdn.err=cdn.on?'':'Pages: '+res.statusCode+' '+cdn.remote.slice(0,12);
      if(was!==cdn.on)console.log(cdn.on?'Ảnh lấy từ GitHub Pages':'Ảnh lấy từ Render ('+cdn.err+')')})})
  .on('timeout',function(){this.destroy(new Error('timeout'))})
  .on('error',e=>{cdn.on=false;cdn.checked=new Date().toISOString();cdn.err=e.message})}
checkCdn();setInterval(checkCdn,60000).unref();
app.get('/cdn-status',(q,r)=>r.json({dung_github_pages:cdn.on,cdn:CDN,commit:COMMIT,pages_commit:cdn.remote,kiem_tra_luc:cdn.checked,loi:cdn.err}));
// Thử so sánh: mở /thu-nghiem?cdn=0 để máy này lấy ảnh thẳng từ Render như trước (cookie), ?cdn=1 để bật lại
app.get('/thu-nghiem',(q,r)=>{r.set('Cache-Control','no-store');
  r.set('Set-Cookie','nocdn='+(q.query.cdn==='0'?'1':'0')+'; Path=/; Max-Age=86400; SameSite=Lax');r.redirect(302,'/?perf')});
app.use('/sprites',(q,r,next)=>{if(!cdn.on||(q.method!=='GET'&&q.method!=='HEAD')||/(?:^|;\s*)nocdn=1/.test(q.headers.cookie||''))return next();
  r.set('Cache-Control','public, max-age=3600');r.set('Vary','Cookie');r.redirect(302,CDN+'/sprites'+q.url)});
app.use(express.static(PUB,{setHeaders:res=>res.setHeader('Cache-Control',res.req.query.v?'public, max-age=31536000, immutable':'no-cache')}));
app.use('/finishers',express.static(path.join(__dirname,'finishers')));
// Ảnh: đường dẫn có ?v=... (mã theo nội dung ảnh) thì trình duyệt giữ 1 năm; không có ?v thì giữ 1 ngày
app.use('/sprites',express.static(path.join(__dirname,'sprites'),{
  setHeaders:res=>res.setHeader('Cache-Control',res.req.query.v?'public, max-age=31536000, immutable':'public, max-age=86400')}));
const DIR=path.join(__dirname,'data');
fs.mkdirSync(DIR,{recursive:true});
if(!fs.readdirSync(DIR).some(f=>/\.(txt|csv|tsv)$/i.test(f)))fs.writeFileSync(path.join(DIR,'tu-vung-mau.txt'),['chậm rãi = slowly','may mắn = fortunately','ở nước ngoài = abroad','ngay lập tức = immediately','thường xuyên = frequently','gần đây = recently','hoàn toàn = completely','cuối cùng = eventually','cẩn thận = carefully','chính xác = exactly','đặc biệt = especially','hiếm khi = rarely'].join('\n'));
// Đọc mọi file .txt/.csv/.tsv trong thư mục data/. Mỗi dòng: "tiếng Việt = English"
function load(){const out={};for(const f of fs.readdirSync(DIR)){
  if(!/\.(txt|csv|tsv)$/i.test(f))continue;const w=[];
  for(const l of fs.readFileSync(path.join(DIR,f),'utf8').replace(/^\uFEFF/,'').split(/\r?\n/)){
    const s=['=','\t','|',';',','].find(c=>l.includes(c));if(!s)continue;
    const i=l.indexOf(s),a=l.slice(0,i).trim(),b=l.slice(i+1).trim();if(a&&b)w.push([a,b]);}
  if(w.length>=4)out[f]=w;}return out}
let VOC=load();
const EVO_AT=5,EVO_MULT=1.25,COMBO_AT=3; // 5 câu đúng liên tiếp -> dạng 2 (sát thương x1.25, làm tròn lên); 3 câu đúng liên tiếp -> liên kích (rồi reset)
const R={},rnd=a=>a[Math.floor(Math.random()*a.length)];
const sh=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const clamp=(v,a,b,d)=>Math.max(a,Math.min(b,Math.round(+v)||d));
function bc(r){const files=Object.fromEntries(Object.entries(VOC).map(([k,v])=>[k,v.length]));
  r.p.forEach((p,i)=>io.to(p.id).emit('room',{code:r.code,cfg:r.cfg,files,state:r.state,me:i,rules:{evoAt:EVO_AT,evoMult:EVO_MULT,comboAt:COMBO_AT},players:r.p.map(x=>({name:x.name,hp:x.hp,ch:x.ch,lv:x.lv,sk:x.sk,cs:x.cs}))}))}
const norm=x=>String(x||'').trim().toLowerCase().replace(/\s+/g,' ');
function build(r){const words=VOC[r.cfg.file];return sh(words).slice(0,r.cfg.n).map(w=>{
  const ans=w[0],used=new Set([ans]);let o=[ans];
  while(o.length<4&&used.size<words.length){const x=rnd(words)[0];if(!used.has(x)){used.add(x);o.push(x)}}
  o=sh(o);return{w:w[1],o,c:o.indexOf(ans)}})}
function next(r){r.idx++;r.ans=[null,null];r.t0=Date.now();const q=r.Q[r.idx];
  io.to(r.code).emit('q',{i:r.idx,n:r.Q.length,w:q.w,secs:r.cfg.secs});
  clearTimeout(r.t);r.t=setTimeout(()=>resolve(r),r.cfg.secs*1000+1000)}
function resolve(r){if(r.state!=='play'||r.busy)return;r.busy=true;clearTimeout(r.t);
  const q=r.Q[r.idx],T=r.cfg.secs*1000,sp=r.ans.map(a=>!!a&&norm(a.t)===norm(q.w)),mn=r.ans.map(a=>!!a&&a.k===q.c),ok=[sp[0]&&mn[0],sp[1]&&mn[1]];
  // điểm thời gian = thời gian còn lại lúc trả lời xong; trả lời sai / không trả lời = 0
  const tl=r.ans.map((a,i)=>ok[i]?Math.max(0,T-Math.min(T,a.at-r.t0)):0);
  const evo=[false,false];
  r.p.forEach((p,i)=>{
    p.cs=ok[i]?Math.min(COMBO_AT,(p.cs||0)+1):0; // chuỗi liên kích (reset sau khi dùng)
    if(p.lv>=2)return;if(ok[i]){p.sk++;if(p.sk>=EVO_AT){p.lv=2;p.sk=0;evo[i]=true}}else p.sk=0}); // thanh biến hình KHÔNG reset khi liên kích
  let atk=-1,dmg=0,ult=false;const diff=Math.abs(tl[0]-tl[1]);
  if(diff>0){atk=tl[0]>tl[1]?0:1;const o=1-atk;
    ult=r.p[atk].cs>=COMBO_AT;if(ult)r.p[atk].cs=0;
    dmg=Math.ceil(+(diff/1000*r.cfg.dmg*(r.p[atk].lv>=2?EVO_MULT:1)*(ult?3:1)).toFixed(6));
    r.p[o].hp=Math.max(0,r.p[o].hp-dmg)}
  const fatal=r.p.some(x=>x.hp<=0);
  io.to(r.code).emit('res',{c:q.c,w:q.w,sp,mn,ok,tl,atk,win:fatal?atk:-1,ult,fatal,dmg,hp:r.p.map(x=>x.hp),evo,lv:r.p.map(x=>x.lv),sk:r.p.map(x=>x.sk),cs:r.p.map(x=>x.cs)});
  r.t=setTimeout(()=>{r.busy=false;
    if(r.p.some(x=>x.hp<=0)||r.idx+1>=r.Q.length)finish(r);else next(r)},(fatal?(ult?18000:15000):ult?12500:5800)+evo.filter(Boolean).length*3600)}
function finish(r){r.state='end';const [a,b]=[r.p[0].hp,r.p[1].hp];
  const w=a===b?-1:a>b?0:1;io.to(r.code).emit('end',{w,wid:w<0?null:r.p[w].id,hp:[a,b]});bc(r)}
function join(s,r,name,tok){s.join(r.code);s.rc=r.code;r.p.push({id:s.id,tok:String(tok||'').slice(0,40),name:String(name||'Chiến binh').slice(0,14),hp:r.cfg.hp,ch:r.p.length%MAX_CHARS,lv:1,sk:0,cs:0});bc(r)}
io.on('connection',s=>{
  s.on('create',({name,tok}={})=>{VOC=load();const files=Object.keys(VOC);
    if(!files.length)return s.emit('err','Chưa có file từ vựng nào trong thư mục data/');
    const code=Math.random().toString(36).slice(2,7);
    R[code]={code,p:[],state:'lobby',idx:-1,cfg:{n:20,secs:20,hp:100,dmg:1,map:'duel',dir:'vi',file:files[0]}};join(s,R[code],name,tok)});
  s.on('join',({code,name,tok}={})=>{const r=R[String(code).toLowerCase()];
    if(!r)return s.emit('err','Phòng không tồn tại hoặc đã đóng.');
    if(r.p.length>=2||r.state!=='lobby')return s.emit('err','Phòng đã đủ người hoặc đang thi đấu.');join(s,r,name,tok)});
  s.on('cfg',c=>{const r=R[s.rc];if(!r||r.state!=='lobby'||r.p[0].id!==s.id)return;
    const f=VOC[c.file]?c.file:r.cfg.file;
    r.cfg={n:clamp(c.n,3,200,20),secs:clamp(c.secs,5,90,20),hp:clamp(c.hp,20,1000,100),dmg:clamp(c.dmg,1,50,1),map:['duel','sakura'].includes(c.map)?c.map:'duel',dir:['vi','en','mix'].includes(c.dir)?c.dir:'vi',file:f};
    r.p.forEach(x=>x.hp=r.cfg.hp);bc(r)});
  s.on('pick',({ch})=>{const r=R[s.rc];if(!r||r.state!=='lobby')return;const p=r.p.find(x=>x.id===s.id);if(p){p.ch=clamp(ch,0,MAX_CHARS-1,0);bc(r)}});
  s.on('start',()=>{const r=R[s.rc];if(!r||r.state!=='lobby'||r.p[0].id!==s.id||r.p.length<2)return;
    r.cfg.n=Math.min(r.cfg.n,VOC[r.cfg.file].length);r.Q=build(r);r.idx=-1;r.st=[0,0];r.busy=false;r.p.forEach(x=>{x.hp=r.cfg.hp;x.lv=1;x.sk=0;x.cs=0});
    r.state='play';bc(r);next(r)});
  s.on('spell',({i,t}={},cb)=>{const r=R[s.rc];if(typeof cb!=='function'||!r)return;if(r.state!=='play'||i!==r.idx||r.busy)return cb({retry:1}); // luôn trả lời để client không bị treo
    const q=r.Q[r.idx];cb(norm(t)===norm(q.w)?{o:q.o}:{})}); // chỉ gửi nghĩa khi gõ đúng từ
  s.on('ans',({i,t,k})=>{const r=R[s.rc];if(!r||r.state!=='play'||i!==r.idx||r.busy)return;
    const pi=r.p.findIndex(x=>x.id===s.id);if(pi<0||r.ans[pi]!==null)return;
    r.ans[pi]={at:Date.now(),t:String(t||'').slice(0,40),k:Number.isInteger(k)&&k>=0&&k<4?k:-1};s.to(r.code).emit('got');if(r.ans[0]!==null&&r.ans[1]!==null)resolve(r)});
  s.on('again',()=>{const r=R[s.rc];if(!r||r.state!=='end'||r.p[0].id!==s.id)return;
    r.state='lobby';r.p.forEach(x=>{x.hp=r.cfg.hp;x.lv=1;x.sk=0;x.cs=0});bc(r)});
  // rời trận: đang đấu thì chờ 20 giây cho người đó quay lại (mất mạng, tải lại trang, khoá màn hình)
  s.on('disconnect',()=>{const r=R[s.rc];if(!r)return;const p=r.p.find(x=>x.id===s.id);if(!p)return;
    if(r.state==='play'&&p.tok&&r.p.length===2&&!r.p.some(x=>x.off)){p.off=true;p.offT=setTimeout(()=>drop(r,p),20000);s.to(r.code).emit('peerOff',1);return}
    drop(r,p)});
  // quay lại trận đang dở (cùng mã bí mật của trình duyệt)
  s.on('rejoin',({code,tok}={})=>{const r=R[String(code||'').toLowerCase()];
    const p=r&&tok&&r.p.find(x=>x.tok===String(tok)&&x.off);
    if(!p)return s.emit('rejoinFail');
    clearTimeout(p.offT);p.off=false;p.id=s.id;s.rc=r.code;s.join(r.code);s.to(r.code).emit('peerOff',0);bc(r);
    const i=r.p.indexOf(p);
    if(r.state==='play'&&!r.busy&&r.ans&&r.ans[i]===null){const q=r.Q[r.idx],left=Math.max(1,r.cfg.secs-(Date.now()-r.t0)/1000);
      s.emit('q',{i:r.idx,n:r.Q.length,w:q.w,secs:left,tot:r.cfg.secs})}});
});
function drop(r,p){if(R[r.code]!==r)return;const i=r.p.indexOf(p);if(i<0)return;clearTimeout(p.offT);r.p.splice(i,1);
  clearTimeout(r.t);
  if(!r.p.length){delete R[r.code];return}
  // wid = mã của người thắng (người còn lại) -> máy nào cũng tự biết mình thắng hay thua, không nhầm
  if(r.state==='play'){r.state='end';io.to(r.code).emit('end',{w:0,wid:r.p[0].id,left:true,hp:[r.p[0].hp,0]})}
  else r.state='lobby';
  r.p[0].hp=r.cfg.hp;r.p[0].lv=1;r.p[0].sk=0;r.p[0].cs=0;bc(r)}
srv.listen(process.env.PORT||3000,()=>console.log('Chạy tại http://localhost:'+(process.env.PORT||3000)));
