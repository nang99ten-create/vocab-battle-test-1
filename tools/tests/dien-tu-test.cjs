// Câu điền chỗ trống không được có hai đáp án đúng: đáp án nhiễu không trùng ý với câu dịch, câu dịch chưa rõ thì phải có gợi ý. node tools/tests/dien-tu-test.cjs
const F = require('fs'), R = __dirname + '/../../', V = require(R + 'tu-vung.js'), assert = require('assert/strict'), files = {};
for (const [d, t] of [['hoc', ''], ['ngu-phap', 'np/'], ['on-tap', 'on/'], ['gan', 'gan/']]) if (F.existsSync(R + 'data/' + d)) for (const f of F.readdirSync(R + 'data/' + d)) files[t + f] = F.readFileSync(R + 'data/' + d + '/' + f, 'utf8');
assert(V.canGoi('chào buổi tối', 'À, chào anh Tanaka.')); assert(!V.canGoi('chào buổi tối', 'À, anh Tanaka, chào buổi tối.')); assert(V.coY('đẹp', 'Hoa này xinh đẹp thật.')); assert(V.coY('mau chóng', 'Xe chạy nhanh.', 1));
const K = V.kho(files); let n = 0, goi = 0, thieu = 0;
for (const k of F.readdirSync(R + 'data/hoc').map(f => f.slice(0, -4)).filter(k => /^(ja|zh|en)-/.test(k))) {
  const D = JSON.parse(F.readFileSync(R + 'public/hoc/' + k + '.json')).vd; let i = 0;
  for (const b of K.lay(k)) for (const w of b.w) { const v = D[V.ma(w[0], w[2])]; if (!v || i++ % 6) continue; const s = K.saiTu(k, { w: w[0], m: w[2] }, true, null, v[1]); n++; if (V.canGoi(w[2], v[1])) goi++; if (s.length < 3) thieu++; for (const y of s) assert(!V.coY(y.m, v[1], 1), k + ' ' + w[0] + ' / ' + y.w + ': ' + v[1]); }
}
assert(thieu < n * .01, 'thiếu đáp án nhiễu ' + thieu); console.log('đạt', n, 'câu điền, cần thêm gợi ý', goi, 'câu, thiếu đáp án nhiễu', thieu); process.exit(0);
