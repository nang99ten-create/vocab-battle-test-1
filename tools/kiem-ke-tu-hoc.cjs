/* Kiểm kê kho Tự học từng cấp độ: node tools/kiem-ke-tu-hoc.cjs > data/LO-TRINH-bang.md (bảng số liệu và chỉ tiêu mỗi ngày) */
const fs = require('fs'), path = require('path'), V = require('../tu-vung'), T = require('../public/tu-hoc'), DATA = path.join(__dirname, '../data'), F = {};
for (const [d, p] of [['hoc', ''], ['ngu-phap', 'np/'], ['on-tap', 'on/'], ['gan', 'gan/']]) for (const f of fs.readdirSync(path.join(DATA, d))) if (f.endsWith('.txt')) F[p + f] = fs.readFileSync(path.join(DATA, d, f), 'utf8');
const K = V.kho(F), phan = (a, b) => Math.round(a / b * 100) + '%';
console.log('| Cấp độ | Từ | Mẫu ngữ pháp | Có câu ví dụ | Trung bình | Lộ trình | Từ/ngày | Mẫu/ngày | Xong phần mới | Phút/ngày |\n|---|---|---|---|---|---|---|---|---|---|');
for (const c of K.mucLuc()) {
  const en = c.k.startsWith('en'), W = new Map(); for (const b of K.lay(c.k)) for (const w of b.w) W.set(V.ma(w[0], w[2]), w[0]); const G = K.np(c.k).flat(), co = new Set(); for (const x of [...K.on(c.k).flat(), ...G.flatMap(g => g.c)]) if (en) (x.f.toLowerCase().match(/[a-z'-]+/g) || []).forEach(w => co.add(w)); else V.catTu(x.f).forEach(w => co.add(w[0]));
  const L = T.loTrinh(c.k, W.size, G.length), vd = [...W.values()].filter(w => co.has(en ? w.toLowerCase() : w)).length, s = x => (Math.round(x * 10) / 10).toString().replace('.', ',');
  console.log(`| ${c.ten} | ${W.size} | ${G.length} | ${phan(vd, W.size)} | ${s(L.tb)} tháng | ${s(L.thang)} tháng (${L.ngay} ngày) | ${L.tu} | ${L.np} | ${L.can} ngày | khoảng ${L.phut} |`);
}
