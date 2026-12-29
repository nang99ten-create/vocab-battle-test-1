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
// Tối ưu tải trang: gắn ?v=<mã nội dung> vào mọi file .js, .css trong index.html và doi-khang.html. Trình duyệt giữ các file đó 1 năm,
// lần sau mở game không phải hỏi lại máy chủ từng file; khi sửa file thì mã đổi nên vẫn tải bản mới.
const PUB=path.join(__dirname,'public'),crypto=require('crypto');
const ver=f=>{try{return crypto.createHash('md5').update(fs.readFileSync(path.join(PUB,f))).digest('hex').slice(0,8)}catch(e){return null}};
let PAGE={};
function page(ten){if(PAGE[ten])return PAGE[ten];const p=path.join(PUB,ten);if(!fs.existsSync(p))return null;
  return PAGE[ten]=fs.readFileSync(p,'utf8').replace(/(src|href)="\/([\w.-]+\.(?:js|css))"/g,(m,a,f)=>{const v=ver(f);return v?`${a}="/${f}?v=${v}"`:m})}
const sendPage=ten=>(q,r)=>{const h=page(ten);if(!h)return r.status(404).send('Thiếu file index.html');r.set('Cache-Control','no-cache');r.type('html').send(h)};
app.get(['/','/index.html'],sendPage('index.html'));app.get(['/doi-khang','/doi-khang.html'],sendPage('doi-khang.html'));
// ẢNH + ÂM THANH QUA GITHUB PAGES (để không tốn 5 GB băng thông miễn phí của Render).
// Khi bấm chạy tay (không còn tự chạy), .github/workflows/anh-len-github-pages.yml đưa thư mục sprites/ lên GitHub Pages
// và ghi mã commit vào cdn-version.txt. Máy chủ chỉ chuyển người chơi sang GitHub Pages khi bản ở đó
// TRÙNG đúng commit Render đang chạy; nếu chưa trùng (Pages đang cập nhật, hoặc Pages chưa bật/hỏng)
// thì tự phục vụ ảnh từ Render như cũ, nên game không bao giờ thiếu ảnh. Kiểm tra lại mỗi phút.
// Xem trạng thái: /cdn-status. Tắt hẳn: đặt biến môi trường ASSET_CDN=off trên Render.
// 21/12/2026: TẠM TẮT. Đo trên trang thật thấy lấy ảnh qua GitHub Pages làm chiêu khựng hơn (GitHub chỉ cho giữ ảnh
// 10 phút, mỗi ảnh phải chuyển hướng), nên ảnh lại do Render gửi như trước. Muốn bật lại: đặt biến môi trường
// ASSET_CDN=https://nang99ten-create.github.io/vocab-battle-test-1 trên Render.
const CDN=(process.env.ASSET_CDN||'off').replace(/\/+$/,'');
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
const {makeGame}=require('./game');
// Đọc lại mọi file .txt/.csv/.tsv trong data/ mỗi lần tạo phòng (thêm file từ vựng không cần khởi động lại)
const loadFiles=()=>Object.fromEntries(fs.readdirSync(DIR).filter(f=>/\.(txt|csv|tsv)$/i.test(f)).map(f=>[f,fs.readFileSync(path.join(DIR,f),'utf8')]));
// Kho từ theo cấp độ và bài học (HSK, JLPT, TOEIC), đọc một lần lúc khởi động
const hoc={};
for(const [d,p] of [['hoc',''],['ngu-phap','np/'],['on-tap','on/'],['gan','gan/']]){const D=path.join(DIR,d);if(fs.existsSync(D))for(const f of fs.readdirSync(D))if(f.endsWith('.txt'))hoc[p+f]=fs.readFileSync(path.join(D,f),'utf8')}
// Trang Tự học tính bài ngay trên máy người chơi: gửi kho của 1 cấp độ và phần luật chấm từ dùng chung với máy chủ
const khoCap=k=>JSON.stringify(Object.fromEntries(['','np/','on/','gan/'].map(p=>[p+k+'.txt',hoc[p+k+'.txt']||''])));
app.post('/hoi-ai',(q,r)=>r.status(503).json({loi:'nghi'})); // AI chỉ chạy trên Cloudflare, ở đây Tiểu Khô Lâu vẫn tra từ được
app.get('/kho/muc-luc.json',(q,r)=>r.set('Cache-Control','no-cache').type('json').send(JSON.stringify(G.mucLuc())));
app.get('/kho/:k.json',(q,r)=>/^(en|zh|ja)-[a-z0-9]{1,3}$/.test(q.params.k)&&hoc[q.params.k+'.txt']?r.set('Cache-Control','no-cache').type('json').send(khoCap(q.params.k)):r.status(404).end());
app.get('/tu-vung-web.js',(q,r)=>r.set('Cache-Control','no-cache').type('js').send('(function(){var module={exports:{}};'+fs.readFileSync(path.join(__dirname,'tu-vung.js'),'utf8')+'\nwindow.TV=module.exports})();'));
const {makeDau}=require('./dau-phong'),{makeChung}=require('./choi-chung');
// Tài khoản lưu vào luu/tai-khoan.json (không đưa lên GitHub). Lưu ý: Render bản miễn phí xoá file này mỗi lần khởi động lại; bản Cloudflare thì giữ được.
const {makeTaiKhoan,khoFile}=require('./tai-khoan'),LUU=process.env.LUU_DIR||path.join(__dirname,'luu');fs.mkdirSync(LUU,{recursive:true});
// kho câu của từng cấp cho trận đấu (câu ví dụ, câu giao tiếp, bài Tự học)
const taiCau=k=>JSON.parse(fs.readFileSync(path.join(PUB,'hoc',k+'.json'),'utf8'));
const G=makeGame(io,loadFiles,MAX_CHARS,hoc,null,taiCau),DK=makeDau(io),CC=makeChung(io);
// Học qua video, đăng nhập Google/Facebook: khóa lấy từ biến môi trường. THU_VIDEO: file giả lập AI và mạng để kiểm thử (tools/tests/gia-lap-video.cjs)
const {makeVideo}=require('./hoc-video'),{duong}=require('./dang-nhap'),MT={...process.env,...(process.env.THU_VIDEO?require(path.resolve(process.env.THU_VIDEO)):{})},KF=khoFile(fs,path.join(LUU,'tai-khoan.json')),TK=makeTaiKhoan(KF,MT),VD=makeVideo(KF,MT);
app.use('/dn',express.text({type:()=>true,limit:'4kb'}),async(q,r)=>{const x=await duong(new Request(q.protocol+'://'+q.get('host')+q.originalUrl,{method:q.method,headers:q.headers,body:q.method==='POST'?String(q.body||''):undefined}),MT,async(h,id,ten)=>TK.fbXong(h,id,ten));r.status(x.status);x.headers.forEach((v,k)=>r.setHeader(k,v));r.send(await x.text())});
io.on('connection',s=>{G.onConnection(s);DK.onConnection(s);TK.onConnection(s);VD.onConnection(s);CC.onConnection(s)});
srv.listen(process.env.PORT||3000,()=>console.log('Chạy tại http://localhost:'+(process.env.PORT||3000)));
module.exports={G}; // cho tools/tests/dau-tu-vung-browser-test.cjs xem đáp án
