/* ƯỚC LƯỢNG THỜI GIAN MỖI NGÀY: học thử trọn từng cấp theo đúng danh sách nhiệm vụ (T.nhiemVu), cộng số phút lại.
 *   node tools/xay-hoc/thoi-gian.cjs          bảng nhịp Chuẩn, từng loại việc
 *   node tools/xay-hoc/thoi-gian.cjs --ghi    ghi số phút trung bình của 3 nhịp vào MOI_NGAY trong public/tu-hoc.js
 * Giả định: nhớ đúng 88% lượt ôn, sai 15% câu bài tập và kiểm tra, trùm xóa hết lỗi tối đa 20 lỗi một trận. */
const fs = require('fs'), path = require('path'), T = require('../../public/tu-hoc'), R = path.join(__dirname, '../../public');
const rnd = seed => () => (seed = (seed * 16807) % 2147483647) / 2147483647, bon = (s, c) => (s.match(/.{4}/g) || []).map(x => c + x);
const docB = k => JSON.parse(fs.readFileSync(R + '/hoc/' + k + '.json')).gt.flatMap(([, L], c) => L.map(([w, g, x]) => ({ c, w: bon(w, 't'), g: bon(g, 'g'), s: bon(x, 'c') })));
function hocThu(k, nh, o = {}) {
  const B = docB(k), s = T.moi(k), r = rnd(7), ngay = []; s.nh = nh; let t = Math.floor(Date.parse('2027-01-01T20:00+07:00') / 6e4), n = 0; const gui = e => T.ap(s, { id: 'e' + ++n, t, ...e });
  const rut = () => { const d = T.ngayVN(t); if (s.kh && s.kh.d >= d && !s.kh.tu.length && !s.kh.np.length && T.viTri(s, B) >= 0 && T.canThi(s, B) < 0) gui({ k: 'them' }); if (!s.kh || s.kh.d < d) gui(T.rutBai(s, B, t)); }, on = L => { for (const m of L) gui({ k: 'tl', m, s: 'n', src: 'on', d: r() < .88 ? 1 : 0, l: 'chon' }); }, sai = L => { for (const m of L) if (r() < .15) gui({ k: 'tl', m, s: 'h', src: 'bt', d: 0, l: 'go' }); };
  for (let d = 0; d < 1500 && T.viTri(s, B) >= 0 | T.canThi(s, B) >= 0; d++) {
    if (o.nghi && o.nghi(d)) { t += 1440; continue; } const t0 = t; rut(); const V = T.nhiemVu(s, B, k, t), loai = {}; let vong = 0; const phut = V.phut;
    for (const v of V.viec) loai[v.k] = (loai[v.k] || 0) + v.phut;
    for (;;) {
      if (++vong > 40) throw new Error(k + ' ' + nh + ' ngày ' + d + ' kẹt: ' + JSON.stringify(T.nhiemVu(s, B, k, t).viec)); rut(); const x = T.nhiemVu(s, B, k, t); if (x.xong) break; const v = x.tiep; if (!v) { t += 10; continue; }
      if (v.k === 'on') on(T.denHan(s, t).slice(0, 40)); else if (v.k === 'on2') on(T.denHan(s, t)); else if (v.k === 'moi') { if (v.cho) { gui({ k: 'them' }); rut(); } for (const m of [...s.kh.tu, ...s.kh.np, ...s.kh.cau]) gui({ k: 'biet', m }); } else if (v.k === 'bt') { sai(v.b.flatMap(j => B[j].w)); for (const j of v.b) gui({ k: 'bt', n: j, d: 85 }); }
      else if (v.k === 'kt') { sai(B.slice(v.nhom * 3, v.nhom * 3 + 3).flatMap(b => b.w).slice(0, 14)); gui({ k: 'kt', n: v.nhom, d: 85 }); } else if (v.k === 'boss') { for (const m of Object.keys(s.loi).slice(0, 20)) gui({ k: 'tl', m, s: 'n', src: 'boss', d: 1 }); gui({ k: 'lam', w: 'boss' }); } else gui({ k: 'lam', w: v.k });
    }
    const x = T.nhiemVu(s, B, k, t); ngay.push({ d, phut, loai, viec: V.viec.length, cham: x.dn.cham, on: s.nk.o }); t = t0 + 1440;
  }
  return { ngay, s, B };
}
module.exports = { hocThu, docB };
if (require.main === module) {
  const ghi = process.argv.includes('--ghi'), M = {}, tb = (A, f) => A.reduce((a, x) => a + (f(x) || 0), 0) / A.length;
  for (const k of Object.keys(T.SOBAI)) { M[k] = []; for (const nh of ['nhe', 'vua', 'nhanh']) { const { ngay } = hocThu(k, nh), A = ngay.slice(14), P = A.map(x => x.phut).sort((a, b) => a - b); M[k].push(Math.round(tb(A, x => x.phut))); if (nh === 'vua') console.log(k.padEnd(6), 'ngày', String(ngay.length).padStart(3), '| TB', tb(A, x => x.phut).toFixed(0), 'thấp', P[Math.floor(P.length * .05)], 'cao', P[Math.floor(P.length * .95)], 'nhất', P[P.length - 1], '| tuần đầu', tb(ngay.slice(0, 7), x => x.phut).toFixed(0), '|', ['on', 'moi', 'bt', 'kt', 'ht', 'tr', 'boss', 'on2'].map(y => y + ' ' + tb(A, x => x.loai[y]).toFixed(1)).join(', '), '| lượt ôn', tb(A, x => x.on).toFixed(0)); } }
  console.log(JSON.stringify(M)); if (ghi) { const f = R + '/tu-hoc.js', s = fs.readFileSync(f, 'utf8'); fs.writeFileSync(f, s.replace(/const MOI_NGAY = \{[^}]*\}/, 'const MOI_NGAY = ' + JSON.stringify(M).replace(/"/g, "'").replace(/:/g, ': ').replace(/,'/g, ", '"))); }
}
