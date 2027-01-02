/* Thêm đề ôn tập cho phần Mở rộng (từ và ngữ pháp thêm sau này), nối sau đề 8: node tools/xay-hoc/on-mo-rong.cjs
 * Các đề cũ giữ nguyên, chạy lại thì chỉ thay các đề này. Cách chọn câu giống on-them.cjs.
 * (on-them.cjs)
 * Lấy câu có sẵn (câu ngữ pháp trong data/ngu-phap, câu ví dụ trong public/hoc), không trùng 3 đề đầu, câu ngắn và dễ ở đề trước. Ghi nối vào data/on-tap/<cấp>.txt
 * dưới các dòng "#<số đề> <chủ đề>". Chạy lại thì thay phần cũ. */
const fs = require('fs'), path = require('path'), V = require('../../tu-vung'), R = path.join(__dirname, '../..'), DE = 45;
const DO = /giết|chết|tự tử|tự sát|khiêu dâm|tình dục|ma túy|cướp|khủng bố|bom|súng|máu|ác quỷ|địa ngục|mẹ kiếp|đồ ngu|ngu ngốc|đần|chiến tranh|quốc xã|hitler|phá thai|cưỡng|điếm|mày|tao\b|thằng|con mụ|béo|say rượu|đánh đập|nô lệ|kill|murder|suicide|nazi|bomb|damn|stupid|idiot|sex/i;
let bang = [];
for (const f of fs.readdirSync(path.join(R, 'data/on-tap')).filter(x => x.endsWith('.txt'))) {
  const k = f.replace('.txt', ''), l = k.slice(0, 2), p = path.join(R, 'data/on-tap', f), goc = fs.readFileSync(p, 'utf8').split(/\r?\n/), i = goc.findIndex(x => /^#\d+ Mở rộng/.test(x)), dau = (i < 0 ? goc : goc.slice(0, i)).filter(Boolean), co = new Set(), nghia = new Set();
  const tron = x => V.cauTron(x, l).replace(/[\s。.?？!！、,，]/g, '').toLowerCase(); for (const x of dau) { const q = x.split('|'); if (q.length === 2) { co.add(tron(q[0])); nghia.add(q[1].toLowerCase()); } }
  const dem = x => (l === 'en' ? x.split(' ').length : V.catTu(x).filter(y => !/^[。、，！？.!?,]+$/.test(y[0])).length), hop = ([a, m]) => { const n = dem(a), t = tron(a); if (n < 3 || n > (l === 'en' ? 14 : 12) || t.length > (l === 'en' ? 90 : 26) || /[|…～~＿_"“”「」（(:：;]|\.\.\./.test(a) || /[|…]/.test(m) || DO.test(a + ' ' + m) || co.has(t) || nghia.has(m.toLowerCase())) return false; if (l !== 'en' && /[a-zA-Zａ-ｚＡ-Ｚ0-9０-９]/.test(a.replace(/\[[^\]]*\]/g, ''))) return false; if (l !== 'en' && /[\u4e00-\u9fff]/.test(a.replace(/[^\s\[\]]+\[[^\]]*\]/g, ''))) return false; co.add(t); nghia.add(m.toLowerCase()); return true; };
  const lien = x => [x[0].replace(/\[[^\]]*\]/g, y => y.replace(/ /g, '')), x[1]], D = JSON.parse(fs.readFileSync(path.join(R, 'public/hoc', k + '.json'))), M = D.gt.filter(x => x[0].startsWith('Mở rộng: ')).flatMap(x => x[1]);
  const np = V.kho({ ['np/' + f]: fs.readFileSync(path.join(R, 'data/ngu-phap', f), 'utf8'), [f]: fs.readFileSync(path.join(R, 'data/hoc', f), 'utf8') }).np(k).flat(), maNp = new Set(M.flatMap(b => b[1].match(/.{4}/g) || [])), A = np.filter(g => maNp.has(V.ma(g.ten, 'np'))).flatMap(g => g.c.map(c => [c.f, c.m])).map(lien).filter(hop), B = M.flatMap(b => b[0].match(/.{4}/g) || []).map(m => D.vd[m]).filter(Boolean).map(lien).filter(hop);
  if (A.length + B.length >= 20) for (const x of Object.values(D.vd).reverse()) { if ((A.length + B.length) % DE === 0) break; const y = lien(x); if (hop(y)) B.push(y); }   // mỗi đề phải đủ 45 câu: thiếu thì lấy thêm câu ví dụ chưa có trong đề nào
  const de = dau.reduce((a, x) => Math.max(a, +((/^#(\d+) /.exec(x) || [])[1] || 3)), 3), xep = L => L.map((x, j) => [dem(x[0]) + j / L.length * 6, x]).sort((a, b) => a[0] - b[0]).map(x => x[1]), a9 = xep(A), b9 = xep(B), so = Math.floor((A.length + B.length) / DE), o = []; let a = 0, b = 0;
  for (let d = 0; d < so; d++) { const na = Math.round(a9.length * (d + 1) / so) - a, nb = Math.min(DE - na, b9.length - b); o.push('#' + (de + d + 1) + ' Mở rộng: ngữ pháp mới', ...a9.slice(a, a + na).map(x => x.join('|')), '#' + (de + d + 1) + ' Mở rộng: từ mới', ...b9.slice(b, b + nb).map(x => x.join('|'))); a += na; b += nb; }
  fs.writeFileSync(p, [...dau, ...o].join('\n') + '\n'); bang.push(k + ': +' + so + ' đề');
}
console.log(bang.join(', '));
