/* Dựng câu giao tiếp (cau) từ data/giao-tiep vào public/hoc/<cấp>.json, thêm nghĩa từng từ còn thiếu vào nghia-<tiếng>.json.
 * node tools/xay-hoc/xay-cau.cjs (chạy trước giao-trinh.cjs; cần kuromoji như ja.cjs, jieba và pypinyin cho tiếng Trung) */
(async () => {
  const T9 = await require('./tach.cjs')(), { fs, R, L, K, V } = T9.X, O = R + 'public/hoc/';
  { const S = []; for (const k of L.zh) for (const d of fs.readFileSync(R + 'data/giao-tiep/' + k + '.txt', 'utf8').split('\n')) if (d && d[0] !== '#') S.push(d.split('|')[0]); T9.nap('zh', S); }
  for (const l in L) for (const k of L[l]) {
    const o = JSON.parse(fs.readFileSync(O + k + '.json'));
    let t = ''; const cau = []; for (const d of fs.readFileSync(R + 'data/giao-tiep/' + k + '.txt', 'utf8').split('\n')) {
      if (d[0] === '#') { t = d.slice(1).trim(); continue; } if (!d) continue; const [s, m] = d.split('|'); const f = T9.cau(l, s); cau.push([t, f, m]);
    }
    o.cau = cau; fs.writeFileSync(O + k + '.json', JSON.stringify(o)); console.log(k, cau.length, 'câu', process.argv[2] === k ? cau.map(c => c[1]).join('\n') : '');
  }
  /* mỗi bài học 1 ngày có 2 câu, nhịp Nhẹ học 1 bài trong 2 ngày nên ngày nào cũng có câu: câu riêng của cấp hết thì mượn tiếp câu của cấp gần nhất, cấp dưới trước */
  const TH = require(R + 'public/tu-hoc.js'), TEN = Object.fromEntries(K.mucLuc().map(c => [c.k, c.ten]));
  for (const l in L) { const C = {}; for (const k of L[l]) C[k] = JSON.parse(fs.readFileSync(O + k + '.json')); const B = [...L[l]].sort(), RI = Object.fromEntries(B.map(k => [k, C[k].cau]));
    const thu = k => +k.slice(-1) * (l === 'ja' ? -1 : 1);
    for (const k of B) { const can = 2 * Math.max(Math.round(TH.THANG[k] * TH.NHANH * 30.4), TH.SOBAI[k]) + 2, co = new Set(RI[k].map(c => c[1])), G = [...RI[k]];
      for (const x of [...B.filter(x => thu(x) < thu(k)).sort((a, b) => thu(b) - thu(a)), ...B.filter(x => thu(x) > thu(k)).sort((a, b) => thu(a) - thu(b))]) for (const c of RI[x]) if (G.length < can && !co.has(c[1])) { co.add(c[1]); G.push([TEN[x] + ', ' + c[0], c[1], c[2]]); }
      C[k].cau = G; C[k].rieng = RI[k].length; fs.writeFileSync(O + k + '.json', JSON.stringify(C[k])); console.log(k, 'riêng', RI[k].length, 'cần', can, 'có', G.length); } }
  T9.luu();
})();
