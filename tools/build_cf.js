/* Chuẩn bị bản chạy trên Cloudflare. Wrangler tự chạy file này trước mỗi lần deploy (xem wrangler.jsonc).
 * Không cần chạy tay. Tạo ra (không đưa lên GitHub, đã có trong .gitignore):
 *   dist/                  ảnh, âm thanh, trang game, code trình duyệt (Cloudflare phát thẳng, miễn phí)
 *   worker/vocab-data.js   các file từ vựng trong data/ gói vào máy chủ
 * Giống server.js: gắn ?v=<mã nội dung> vào các file .js trong index.html để trình duyệt giữ lâu mà vẫn lấy bản mới khi sửa.
 * Thay dòng nạp socket.io bằng public/net.js (Cloudflare dùng WebSocket thường).
 */
'use strict';
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const ROOT = path.join(__dirname, '..'), DIST = path.join(ROOT, 'dist');
const MAX_FILES = 20000, MAX_SIZE = 25 * 1024 * 1024;   // giới hạn gói miễn phí của Cloudflare

fs.rmSync(DIST, { recursive: true, force: true });
fs.mkdirSync(DIST, { recursive: true });
const skip = f => /(^|\/)(\.DS_Store|Thumbs\.db|desktop\.ini)$/i.test(f);
const copy = (from, to) => { if (fs.existsSync(from)) fs.cpSync(from, to, { recursive: true, filter: f => !skip(f) }); };
copy(path.join(ROOT, 'sprites'), path.join(DIST, 'sprites'));
copy(path.join(ROOT, 'finishers'), path.join(DIST, 'finishers'));
copy(path.join(ROOT, 'public'), DIST);   // public sau cùng: trùng tên thì bản trong public thắng, như server.js

// trang chính
const PUB = path.join(ROOT, 'public');
const ver = f => { try { if (f === 'tu-vung-web.js') return crypto.createHash('md5').update(fs.readFileSync(path.join(ROOT, 'tu-vung.js'))).digest('hex').slice(0, 8); return crypto.createHash('md5').update(fs.readFileSync(path.join(PUB, f))).digest('hex').slice(0, 8); } catch (e) { return null; } };
const LUAT = '(function(){var module={exports:{}};' + fs.readFileSync(path.join(ROOT, 'tu-vung.js'), 'utf8') + '\nwindow.TV=module.exports})();';   // luật chấm từ, chạy trên máy người chơi
const IO = '<script src="/socket.io/socket.io.js"></script>';
for (const ten of ['index.html', 'doi-khang.html']) {
  let html = fs.readFileSync(path.join(PUB, ten), 'utf8');
  if (!html.includes(IO)) throw new Error(ten + ' không còn dòng nạp socket.io, cần sửa build_cf.js');
  html = html.replace(IO, '<script src="/net.js"></script>');
  // gộp các file .js đứng liền nhau thành 1 file (giữ nguyên thứ tự chạy): điện thoại đỡ phải mở hàng chục yêu cầu
  let sauNha = 0; if (ten === 'index.html') html = html.replace(/(?:<script src="\/[\w.-]+\.js"><\/script>\s*){2,}/g, m => {
    const F = [...m.matchAll(/src="\/([\w.-]+\.js)"/g)].map(x => x[1]); if (F.some(f => f !== 'tu-vung-web.js' && !fs.existsSync(path.join(PUB, f)))) return m;
    const code = F.map(f => `;/* ${f} */\n` + (f === 'tu-vung-web.js' ? LUAT : fs.readFileSync(path.join(PUB, f), 'utf8'))).join('\n'), g = 'gop-' + crypto.createHash('md5').update(code).digest('hex').slice(0, 8) + '.js'; fs.writeFileSync(path.join(DIST, g), code); const cham = sauNha ? ' fetchpriority="low"' : ''; if (F.includes('nha.js')) sauNha = 1; return `<script src="/${g}"${cham}></script>\n`;   // code nhân vật: nhường đường truyền cho phần tự học
  });
  html = html.replace(/(src|href)="\/([\w.-]+\.(?:js|css))"/g, (m, a, f) => { const v = ver(f); return v ? `${a}="/${f}?v=${v}"` : m; });
  fs.writeFileSync(path.join(DIST, ten), html);
}

// thời gian trình duyệt giữ file (giống server.js)
fs.writeFileSync(path.join(DIST, '_headers'), [
  '/font/*', '  Cache-Control: public, max-age=31536000, immutable',
  '/*.css', '  Cache-Control: public, max-age=31536000, immutable',
  '/*.js', '  Cache-Control: public, max-age=31536000, immutable',   // index.html luôn gọi kèm ?v=<mã>, sửa file thì mã đổi
  '/kho/*', '  Cache-Control: public, max-age=31536000, immutable',   // trang web luôn gọi kèm ?v=<mã> (bảng window.__bv chèn ở cuối file này)
  '/hoc/*', '  Cache-Control: public, max-age=31536000, immutable',
  '/sprites/*', '  Cache-Control: public, max-age=86400, stale-while-revalidate=2592000',   // quá 1 ngày vẫn dùng ngay bản trong máy, kiểm tra bản mới ở phía sau
  '/de-thi/*', '  Cache-Control: no-cache',
  '/hinh/*', '  Cache-Control: public, max-age=604800',
  '/index.html', '  Cache-Control: no-cache',
  '/doi-khang', '  Cache-Control: no-cache',
  '/doi-khang.html', '  Cache-Control: no-cache',
  '/', '  Cache-Control: no-cache',
  ''
].join('\n'));

// từ vựng cho máy chủ
const DATA = path.join(ROOT, 'data'), vocab = {};
if (fs.existsSync(DATA)) for (const f of fs.readdirSync(DATA)) if (/\.(txt|csv|tsv)$/i.test(f)) vocab[f] = fs.readFileSync(path.join(DATA, f), 'utf8');
if (!Object.keys(vocab).length) vocab['tu-vung-mau.txt'] = ['chậm rãi = slowly', 'may mắn = fortunately', 'ở nước ngoài = abroad', 'ngay lập tức = immediately', 'thường xuyên = frequently', 'gần đây = recently'].join('\n');
// kho từ theo cấp độ và bài học (HSK, JLPT, TOEIC)
const hoc = {};
for (const [d, p] of [['hoc', ''], ['ngu-phap', 'np/'], ['on-tap', 'on/'], ['gan', 'gan/']]) { const D = path.join(DATA, d); if (fs.existsSync(D)) for (const f of fs.readdirSync(D)) if (f.endsWith('.txt')) hoc[p + f] = fs.readFileSync(path.join(D, f), 'utf8'); }
// trang Tự học: kho của từng cấp độ và luật chấm từ, chạy trên máy người chơi
fs.mkdirSync(path.join(DIST, 'kho'), { recursive: true });
for (const f of Object.keys(hoc)) if (!f.includes('/')) fs.writeFileSync(path.join(DIST, 'kho', f.replace('.txt', '.json')), JSON.stringify(Object.fromEntries(['', 'np/', 'on/', 'gan/'].map(p => [p + f, hoc[p + f] || '']))));
fs.writeFileSync(path.join(DIST, 'kho', 'muc-luc.json'), JSON.stringify(require('../tu-vung').kho(hoc).mucLuc()));
fs.writeFileSync(path.join(DIST, 'tu-vung-web.js'), LUAT);
fs.writeFileSync(path.join(ROOT, 'worker', 'vocab-data.js'), '// Tạo tự động bởi tools/build_cf.js từ thư mục data/. Không sửa tay.\nexport default ' + JSON.stringify(vocab) + ';\nexport const HOC = ' + JSON.stringify(hoc) + ';\n');

// mã nội dung của từng file dữ liệu học: sửa file nào thì chỉ file đó phải tải lại, còn lại lấy ngay trong máy
const bv = { 'tu-vung-web': ver('tu-vung-web.js') }; for (const f of ['ct-goc.js', 'ct-tac.js', 'ct-sung.js', 'ct-chi.js', 'ct-dat.js', 'ct-hat.js', 'ct-anh.js', 'ct-linh.js', 'ct-am.js', 'ct-noi.js', 'ct-dan.js', 'ct-xe.js', 'ct-nha.js', 'ct-bay.js', 'ct-them.js', 'ct-hp.js', 'ct-tran.js', 'ct-map.js', 'ct-quan.js', 'ct-dong.js', 'ct-tap.js', 'ct-trum.js', 'chien-tranh.js', 'ct.css', 'ban-sung-3d.js', 'ban-sung-hinh.js', 'ban-sung-quai.js', 'ban-sung-mau.js', 'ban-sung-am.js', 'ban-sung-chung.js', 'ban-sung-trum.js', 'ban-sung-sung.js', 'ban-sung-tu.js', 'ban-sung-nc.js', 'ban-sung-nc2.js', 'ban-sung-tien.js', 'ban-sung-quai2.js', 'ban-sung-quai3.js', 'ban-sung-trum2.js', 'ban-sung-chieu.js', 'ban-sung-canh.js', 'ban-sung-do.js', 'ban-sung-canh-1.js', 'ban-sung-canh-2.js', 'ban-sung-hieu.js', 'ban-sung-tro.js', 'ban-sung-dao.js', 'ban-sung-chem.js', 'ban-sung.js', 'ban-sung.css', 'nt-co.js', 'nt-net.js', 'chung-mang.js', 'nt-chung.js', 'nt-cay.js', 'nt-vat.js', 'nt-cayto.js', 'nt-canhmoi.js', 'nt-caydang.js', 'nt-cayviet.js', 'nt-dat.js', 'nt-ca.js', 'nt-ve-nguoi.js', 'nt-them.js', 'nt-nguoi.js', 'nt-nha.js', 'nt-nhamoi.js', 'nt-phong.js', 'nt-doi.js', 'nt-loi.js', 'nt-dao.js', 'nt-hoi.js', 'nt-tro.js', 'nt-bando.js', 'nt-hinh.js', 'nt-canh.js', 'nt-vung.js', 'nt-mon.js', 'nt-song.js', 'nt-cau.js', 'nt-mo.js', 'nt-truyen.js', 'nong-trai.js', 'nong-trai.css', 'dua-am.js', 'dua-lai.js', 'xe-3d.js', 'phim-3d.js', 'pho-3d.js', 'moto-3d.js', 'dua-tao.js', 'dua-mang.js', 'dua-canh.js', 'dua-gop.js', 'dua-cay.js', 'dua-nguoi.js', 'dua-quan.js', 'dua-do.js', 'dua-dat.js', 'dua-khu.js', 'dua-nha.js', 'dua-nha2.js', 'dua-dia.js', 'dua-ct.js', 'dua-ct2.js', 'dua-lang.js', 'dua-via.js', 'dua-den.js', 'dua-ban.js', 'dua-sg.js', 'dua-sg2.js', 'dua-que.js', 'dua-nui.js', 'dua-re.js', 'viet-3d.js', 'dua-cong.js', 'dua-pixel.js', 'dua-moto.js', 'dua.css', 'nhat-am.js', 'nhat-tu.js', 'nhat-tra.js', 'nhat-loi.js', 'nhat-truyen.js', 'nhat-viec.js', 'nhat-nguoi.js', 'nhat-phong.js', 'nhat-phong2.js', 'nhat-phong3.js', 'nhat-pho.js', 'nhat-nha.js', 'nhat-quan.js', 'nhat-pho2.js', 'nhat-pho3.js', 'nhat-them.js', 'nhat-nam.js', 'nhat-quet.js', 'nhat-giay.js', 'nhat-dan.js', 'nhat-lam.js', 'nhat-dilai.js', 'nhat-dien.js', 'nhat-xe.js', 'nhat-sdung.js', 'nhat-bep.js', 'nhat-song.js', 'nhat-ct.js', 'nhat-loi2.js', 'nhat-doi.js', 'nhat-va.js', 'nhat-tro.js', 'nhat-choi.js', 'nhat-nhip.js', 'nhat-giong.js', 'nhat-vl.js', 'nhat-qua.js', 'song-nhat.js', 'song-nhat.css']) bv[f] = ver(f);   // các game lớn: tải khi bấm vào
for (const f of fs.readdirSync(DIST).filter(f => /^(kd(-[a-z0-9-]+)?|ky-su-dien)\.(js|css)$/.test(f)).sort()) bv[f] = ver(f); // Kỹ Sư Điện
for (const d of ['kho', 'hoc']) for (const f of fs.readdirSync(path.join(DIST, d)).sort()) if (f.endsWith('.json')) bv[d + '/' + f.slice(0, -5)] = crypto.createHash('md5').update(fs.readFileSync(path.join(DIST, d, f))).digest('hex').slice(0, 8);
{ const f = path.join(DIST, 'index.html'), h = fs.readFileSync(f, 'utf8'); if (!h.includes('</head>')) throw new Error('index.html thiếu </head>'); 
  // Đầu trang: gọi trước file code chính, và bài của cấp đang học (vbcap), để tải song song với trang thay vì nối đuôi nhau. Tải bằng fetch cùng địa chỉ nên trang dùng lại ngay
  const g = [...h.matchAll(/<script src="(\/gop-\w+\.js)"><\/script>/g)].map(x => x[1]).pop(), dau = '<script>window.__bv=' + JSON.stringify(bv) + ';try{var k=JSON.parse(localStorage.vbcap||\'""\');if(__bv["kho/"+k])["kho/"+k,"hoc/"+k,"kho/muc-luc"].forEach(function(p){var l=document.createElement("link");l.rel="preload";l.as="fetch";l.crossOrigin="anonymous";l.href="/"+p+".json?v="+__bv[p];document.head.appendChild(l)})}catch(e){}</script>';
  fs.writeFileSync(f, h.replace(/(<meta charset="utf-8">)/, (g ? '$1<link rel="preload" as="script" href="' + g + '" fetchpriority="high">' : '$1') + dau.replace(/\$/g, '$$$$'))); }

// kiểm tra giới hạn
let count = 0, big = [];
const walk = d => { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, e.name); if (e.isDirectory()) walk(p); else { count++; if (fs.statSync(p).size > MAX_SIZE) big.push(path.relative(DIST, p)); } } };
walk(DIST);
if (big.length) throw new Error('File quá 25 MB (Cloudflare không nhận): ' + big.join(', '));
if (count > MAX_FILES) throw new Error(`Có ${count} file, quá mức ${MAX_FILES} của gói miễn phí`);
console.log(`dist/ xong: ${count} file (giới hạn ${MAX_FILES}), từ vựng: ${Object.keys(vocab).join(', ')}`);
