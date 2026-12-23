/* Thêm đề ôn tập 4 đến 8 cho mỗi cấp độ: node tools/xay-hoc/on-them.cjs
 * Lấy câu có sẵn (câu ngữ pháp trong data/ngu-phap, câu ví dụ trong public/hoc), không trùng 3 đề đầu, câu ngắn và dễ ở đề trước. Ghi nối vào data/on-tap/<cấp>.txt
 * dưới các dòng "#<số đề> <chủ đề>". Chạy lại thì thay phần cũ. */
const fs = require('fs'), path = require('path'), V = require('../../tu-vung'), R = path.join(__dirname, '../..'), DE = 45;
const DO = /giết|chết|tự tử|tự sát|khiêu dâm|tình dục|ma túy|cướp|khủng bố|bom|súng|máu|ác quỷ|địa ngục|mẹ kiếp|đồ ngu|ngu ngốc|đần|chiến tranh|quốc xã|hitler|phá thai|cưỡng|điếm|mày|tao\b|thằng|con mụ|béo|say rượu|đánh đập|nô lệ|kill|murder|suicide|nazi|bomb|damn|stupid|idiot|sex/i;
let bang = [];
for (const f of fs.readdirSync(path.join(R, 'data/on-tap')).filter(x => x.endsWith('.txt'))) {
  const k = f.replace('.txt', ''), l = k.slice(0, 2), p = path.join(R, 'data/on-tap', f), goc = fs.readFileSync(p, 'utf8').split(/\r?\n/), i = goc.findIndex(x => /^#\d+ /.test(x)), dau = (i < 0 ? goc : goc.slice(0, i)).filter(Boolean), co = new Set(), nghia = new Set();
  const tron = x => V.cauTron(x, l).replace(/[\s。.?？!！、,，]/g, '').toLowerCase(); for (const x of dau) { const q = x.split('|'); if (q.length === 2) { co.add(tron(q[0])); nghia.add(q[1].toLowerCase()); } }
  const dem = x => (l === 'en' ? x.split(' ').length : V.catTu(x).filter(y => !/^[。、，！？.!?,]+$/.test(y[0])).length), hop = ([a, m]) => { const n = dem(a), t = tron(a); if (n < 3 || n > (l === 'en' ? 14 : 12) || t.length > (l === 'en' ? 90 : 26) || /[|…～~＿_"“”「」（(:：;]|\.\.\./.test(a) || /[|…]/.test(m) || DO.test(a + ' ' + m) || co.has(t) || nghia.has(m.toLowerCase())) return false; if (l !== 'en' && /[a-zA-Zａ-ｚＡ-Ｚ0-9０-９]/.test(a.replace(/\[[^\]]*\]/g, ''))) return false; if (l !== 'en' && /[\u4e00-\u9fff]/.test(a.replace(/[^\s\[\]]+\[[^\]]*\]/g, ''))) return false; co.add(t); nghia.add(m.toLowerCase()); return true; };
  const lien = x => [x[0].replace(/\[[^\]]*\]/g, y => y.replace(/ /g, '')), x[1]];   // phiên âm trong ngoặc phải viết liền, vì câu cắt theo dấu cách
  const np = V.kho({ ['np/' + f]: fs.readFileSync(path.join(R, 'data/ngu-phap', f), 'utf8'), [f]: fs.readFileSync(path.join(R, 'data/hoc', f), 'utf8') }).np(k).flat().flatMap(g => g.c.map(c => [c.f, c.m])).map(lien).filter(hop), D = JSON.parse(fs.readFileSync(path.join(R, 'public/hoc', k + '.json'))), vd = [...(D.cau || []).map(c => [c[1], c[2]]), ...Object.values(D.vd)].map(lien).filter(hop);
  const xep = A => A.map((x, j) => [dem(x[0]) + j / A.length * 6, x]).sort((a, b) => a[0] - b[0]).map(x => x[1]), A = xep(np), B = xep(vd), so = Math.min(5, Math.floor((A.length + B.length) / DE)), o = []; let a = 0, b = 0;
  for (let d = 0; d < so; d++) { let na = Math.min(20, Math.ceil(A.length / so), A.length - a), nb = DE - na; if (B.length - b < nb) { nb = B.length - b; na = DE - nb; } o.push('#' + (d + 4) + ' Câu có ngữ pháp', ...A.slice(a, a + na).map(x => x.join('|')), '#' + (d + 4) + ' Câu với từ vựng', ...B.slice(b, b + nb).map(x => x.join('|'))); a += na; b += nb; }
  fs.writeFileSync(p, [...dau, ...o].join('\n') + '\n'); bang.push(k + ': ' + (3 + so) + ' đề');
}
console.log(bang.join(', '));
