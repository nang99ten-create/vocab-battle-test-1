/* Đồ dùng chung để soạn đề thi: bộ chọn ngẫu nhiên có mã cố định, tạo câu hỏi, ghi file, kiểm lỗi */
const fs = require('fs'), path = require('path'), R = path.join(__dirname, '../../'), V = require(R + 'tu-vung.js');
const giong = ma => { let h = 2166136261; for (const c of ma) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return () => { h = Math.imul(h ^ h >>> 15, 2246822507) + 0x6d2b79f5 | 0; return ((h ^ h >>> 13) >>> 0) / 4294967296; }; };
function bo(ma, kho = {}) {                             // kho: hàng chờ dùng chung giữa các đề của một cấp độ, để hết một vòng mới lặp lại
  const f = giong(ma), xao = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(f() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const r = { f, xao, c: a => a[Math.floor(f() * a.length)], k: (a, n) => xao(a).slice(0, n), s: (a, ...bo) => xao([...new Set(a)].filter(x => !bo.includes(x))).slice(0, 3), xoay: (ten, a) => { let h = kho[ten]; if (!h || !h.length) h = kho[ten] = xao(a); return h.pop(); }, kho, da: {} };
  return r;
}
/* lấy n cái từ kho theo hàng chờ, bỏ cái không dựng được và cái đã có trong đề */
function lay(r, ten, ds, n, dung, khoa = x => JSON.stringify([x.h, x.d, x.canh, x.a])) { const o = [], co = new Set(); for (let i = 0; o.length < n && i < n * 60; i++) { const x = r.xoay(ten, ds), da = r.da[ten] = r.da[ten] || new Set(); if (da.has(x) && da.size < ds.length) { r.kho[ten].unshift(x); if (r.kho[ten].every(z => da.has(z))) r.kho[ten].push(...r.xao(ds.filter(z => !da.has(z)))); continue; } const y = dung ? dung(x, r) : typeof x === 'function' ? x(r) : x; if (!y) continue; const k = khoa(y); if (co.has(k)) continue; co.add(k); da.add(x); o.push(y); } if (o.length < n) console.log('  thiếu', ten, o.length + '/' + n); return o; }
/* câu hỏi 1 đáp án đúng: trộn chỗ, không cho trùng */
const cau = (r, h, dung, sai, g, them) => { const S = [...new Set(sai)].filter(x => x && x !== dung); const o = r.xao([dung, ...S]); return { h, o, c: o.indexOf(dung), g, ...them }; };
const tuKhuon = (r, x) => ({ ...x, q: x.q.map(q => (Array.isArray(q) ? cau(r, q[0], q[1], q[2], q[3]) : q)) });
const doc = k => JSON.parse(fs.readFileSync(R + 'public/hoc/' + k + '.json')), tuCua = k => fs.readFileSync(R + 'data/hoc/' + k + '.txt', 'utf8').split('\n').filter(d => d.trim() && d[0] !== '#').map(d => { const [w, a, m, , c] = d.split('\t'); return { w, r: a || w, m, ma: c || V.ma(w, m) }; });
const nganM = m => m.replace(/\s*[(（][^)）]*[)）]/g, '').split(/[;,]/).map(x => x.trim().toLowerCase()).filter(Boolean);
const tuVN = s => new Set(nganM(s).join(' ').split(/\s+/).filter(x => x.length > 1)), gan = (a, b) => { const A = tuVN(a), B = tuVN(b); for (const x of A) if (B.has(x) && !/^(cái|sự|người|việc|không|làm|có|được|cho|một|tính|nơi|đồ|ra|vào|lên)$/.test(x)) return true; return false; };
const IC = () => require('/tmp/hinh/node_modules/@iconify-json/fluent-emoji-flat/icons.json');
const hinh = s => { const f = R + 'public/hinh/' + s + '.svg'; if (fs.existsSync(f)) return s; const I = IC(), i = I.icons[s] || I.icons[((I.aliases || {})[s] || {}).parent]; if (!i) throw Error('không có hình ' + s); fs.writeFileSync(f, '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + (i.width || I.width || 32) + ' ' + (i.height || I.height || 32) + '">' + i.body + '</svg>'); return s; };
function kiem(ten, D) { let n = 0; for (const p of D.phan) for (const m of p.m) for (const b of m.b) for (const q of b.q) { n++; const e = t => { console.log('  LỖI', ten, t, JSON.stringify(q).slice(0, 220)); process.exitCode = 1; }; if (!(q.c >= 0)) e('không có đáp án'); if (new Set(q.o).size !== q.o.length) e('đáp án trùng'); if (q.o.length < (m.it || 4)) e('thiếu đáp án'); if (/undefined|NaN|[:,\[]null/.test(JSON.stringify([b, q]))) e('undefined'); if (!q.g) e('thiếu giải thích'); } return n; }
const ghi = (k, i, D) => { fs.mkdirSync(R + 'public/de-thi/' + k, { recursive: true }); fs.writeFileSync(R + 'public/de-thi/' + k + '/' + i + '.json', JSON.stringify(D)); return kiem(k + '/' + i, D); };
module.exports = { fs, R, V, bo, lay, cau, tuKhuon, doc, tuCua, nganM, gan, hinh, kiem, ghi };
