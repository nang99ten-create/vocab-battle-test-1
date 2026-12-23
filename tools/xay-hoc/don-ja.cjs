/* Dọn câu tiếng Nhật đã ghi cách đọc trong public/hoc/*ja-n*.json (bài học, hội thoại, truyện): áp lại bảng SUA (tach.cjs) và bù nghĩa cho từ chưa có.
 * node tools/xay-hoc/don-ja.cjs [--ghi]    -> in ra những từ còn thiếu nghĩa (viết vào data/bai-moi/nghia.txt rồi chạy lại) */
(async () => {
  const T = await require('./tach.cjs')(), { fs, R } = T.X, GHI = process.argv.includes('--ghi'); let n = 0;
  const sua = s => { if (!/[぀-ヿ一-鿿]/.test(s) || !/\[[぀-ヿ\d]+\]/.test(s)) return s; let x = s; for (const [a, b] of T.SUA) x = x.split(a).join(b); if (x !== s) n++; for (const c of x.split('|')) if (/\[[぀-ヿ\d]+\]/.test(c)) T.du(c); return x; };
  const di = o => { if (typeof o === 'string') return sua(o); if (o && typeof o === 'object') for (const k in o) o[k] = di(o[k]); return o; };
  for (const t of fs.readdirSync(R + 'public/hoc').filter(t => /(^|-)ja-n\d\.json$/.test(t))) {
    const f = R + 'public/hoc/' + t, cu = fs.readFileSync(f, 'utf8'), D = di(JSON.parse(cu)), moi = JSON.stringify(D); if (GHI && moi !== cu) fs.writeFileSync(f, moi);
  }
  console.log('câu sửa', n, '- từ chưa có nghĩa:', T.thieu.ja.size, [...T.thieu.ja].join(' ')); if (GHI) T.luu();
})();
