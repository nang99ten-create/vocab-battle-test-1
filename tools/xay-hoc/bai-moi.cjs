/* Dựng hội thoại và bài đọc cho ĐỦ SỐ BÀI của từng cấp: public/hoc/ht-<cấp>.json, tr-<cấp>.json (mục thứ i là của bài học thứ i).
 * node tools/xay-hoc/bai-moi.cjs [cấp…]
 * Nguồn: bài viết riêng trong data/hoi-thoai, data/truyen (đứng trước), rồi tới mẫu trong data/bai-moi: ht-thap, ht-vua, ht-cao, ht-sau, tr-vua, tr-cao, tr-sau, thay chỗ trống {mon}, {noi}… bằng từ trong ds.txt.
 *   {x} lấy một từ trong nhóm @x, {x2} từ thứ hai khác {x}, {x!} từ khác hẳn (đáp án sai), {nha~} cách gọi người nhà của người khác (Nhật), {viec~} thể て (Nhật).
 * Cùng một mẫu lặp lại ở nhiều bài nhưng khác chi tiết, không bao giờ trùng hẳn nhau trong một cấp.
 * tr: 0 = bài đọc "câu lẻ", trang web tự ghép từ các câu ví dụ của chính bài đó (cấp thấp là chính, cấp giữa và cao thì xen kẽ một bài đoạn văn, một bài câu lẻ).
 * o = số thứ tự cũ trong danh sách trước đây (để chuyển điểm đã có). v = 1: câu hỏi bằng tiếng Việt. */
(async () => {
  const fs = require('fs'), T = await require('./tach.cjs')(), R = T.X.R, V = T.X.V, TH = require(R + 'public/tu-hoc.js'), doc = f => fs.readFileSync(R + 'data/bai-moi/' + f + '.txt', 'utf8').split('\n').filter(Boolean), COT = { ja: 1, zh: 2, en: 3 };
  const DS = {}; let n0 = ''; for (const d of doc('ds')) if (d[0] === '@') DS[n0 = d.slice(1)] = []; else DS[n0].push(d.split('|'));
  const KINH = { 兄: 'お兄さん', 姉: 'お姉さん', 母: 'お母さん', 父: 'お父さん' }, TE = s => s.replace(/し$/, 'して').replace(/行き$/, '行って').replace(/作り$/, '作って').replace(/書き$/, '書いて').replace(/見$/, '見て');
  const mau = f => { const A = []; for (const d of doc(f)) { const x = d.split('|'); if (d[0] === '#') A.push({ ten: x[0].slice(2), g: x[1], c: [], h: [], f }); else if (d[0] === '?') A[A.length - 1].h.push(x.slice(1)); else A[A.length - 1].c.push(x); } return A; };
  const M = Object.fromEntries(['ht-thap', 'ht-vua', 'ht-cao', 'tr-vua', 'tr-cao'].map(f => [f, mau(f)]));
  for (const x of ['ht', 'tr']) M[x + '-sau'] = [...M[x + '-cao'], ...mau(x + '-sau')];                  // N1 và HSK 6: mẫu cao cộng thêm mẫu riêng (chỉ có tiếng Nhật, tiếng Trung)
  const ngau = s => () => { s = Math.imul(s ^ s >>> 15, 0x2c1b3c6d) + 0x9e3779b9 | 0; return ((s ^ s >>> 13) >>> 0) / 4294967296; };
  const enSua = s => s.replace(/\b([Aa]) (?=[aeiouAEIOU])(?!(?:uni|one|use|eu))/g, '$1n ').replace(/(^|[.!?]["”]? +|^["“])([a-z])/g, (_, a, b) => a + b.toUpperCase()).replace(/\b(the|The) the\b/g, '$1');
  function dien(m, l, rnd) {
    const chon = {}, khac = {}, dau = s => s.charAt(0).toUpperCase() + s.slice(1);
    const lay = (k, so) => { const a = chon[k] = chon[k] || []; if (!DS[k]) throw Error('không có nhóm ' + k + ' trong ' + m.ten); while (a.length <= so) { let i; do i = Math.floor(rnd() * DS[k].length); while (a.includes(i)); a.push(i); } return DS[k][a[so]]; };
    for (const s of [m.ten, m.g, ...m.c.map(x => x.join('|')), ...m.h.map(x => x.join('|'))].join('|').matchAll(/\{([a-z]+)(\d?)[~]?\}/g)) lay(s[1], s[2] ? s[2] - 1 : 0);   // chọn trước mọi chỗ trống để {x!} không trùng
    const thay = (s, cot) => s.replace(/\{([a-z]+)(\d?)([~!]?)\}/g, (_, k, so, duoi) => {
      if (duoi === '!') { const a = chon[k] = chon[k] || [lay(k, 0) && chon[k][0]], q = khac[k] = khac[k] || []; let i, t = 0; do i = Math.floor(rnd() * DS[k].length); while ((a.includes(i) || q.includes(i)) && ++t < 200); q.push(i); return DS[k][i][cot]; }
      const x = lay(k, so ? so - 1 : 0); let v = x[cot]; if (cot === 0 && v.includes('/') && k === 'tien') v = v.split('/')[COT[l] - 1]; if (duoi === '~' && cot === 1) v = k === 'nha' ? KINH[v] : TE(v); return v; });
    const doiTien = s => (/^\d[^|]*\/[^|]*\/[^|]*$/.test(s) ? s.split('/')[COT[l] - 1] : s);
    const o = { t: dau(thay(m.ten, 0)), g: dau(thay(m.g, 0)), c: m.c.map(x => { const s = thay(x[1 + COT[l]], COT[l]); return [x[0], l === 'en' ? enSua(s) : s, dau(thay(x[1], 0)).replace(/([.!?]["”]? +)([a-zà-ỹđ])/g, (_, a, b) => a + b.toUpperCase())]; }), h: m.h.map(x => { for (const k in khac) delete khac[k]; const a = x.map(y => dau(doiTien(thay(y, 0)))); return a; }), v: 1 };
    for (const a of o.h) if (new Set(a.slice(1)).size < a.length - 1) return null; return o;
  }
  const cu = (loai, l) => { const A = []; for (const b of fs.readFileSync(R + 'data/' + (loai === 'ht' ? 'hoi-thoai' : 'truyen') + '/' + l + '.txt', 'utf8').split(/^(?=# )/m).filter(x => x.trim())) A.push(b); return A; };
  const NGUON = {                                       // [mẫu, chiếm tới phần nào của cấp]: bài đầu cấp dùng mẫu dễ hơn
    'ja-n5': [['thap', 1]], 'ja-n4': [['thap', .4], ['vua', 1]], 'ja-n3': [['thap', .25], ['vua', 1]], 'ja-n2': [['vua', .5], ['cao', 1]], 'ja-n1': [['vua', .15], ['sau', 1]],
    'zh-1': [['thap', 1]], 'zh-2': [['thap', 1]], 'zh-3': [['thap', .5], ['vua', 1]], 'zh-4': [['thap', .2], ['vua', 1]], 'zh-5': [['vua', .5], ['cao', 1]], 'zh-6': [['vua', .15], ['sau', 1]],
    'en-t1': [['thap', 1]], 'en-t2': [['thap', .5], ['vua', 1]], 'en-t3': [['thap', .2], ['vua', 1]], 'en-t4': [['vua', .6], ['cao', 1]], 'en-t5': [['vua', .4], ['cao', 1]], 'en-t6': [['vua', .3], ['cao', 1]] };
  const THAP = new Set(['ja-n5', 'ja-n4', 'zh-1', 'zh-2', 'zh-3', 'en-t1', 'en-t2']);
  const ch = process.argv.slice(2), RA = {}, het = { ja: new Set(), zh: new Set() };
  for (const k in TH.SOBAI) {
    if (ch.length && !ch.includes(k)) continue; const l = k.slice(0, 2), n = TH.SOBAI[k];
    for (const loai of ['ht', 'tr']) {
      const san = JSON.parse(fs.readFileSync(R + 'public/hoc/' + loai + '-' + l + '.json')).map((b, i) => ({ ...b, o: i })).filter(b => b.k === k).map(({ k: _, ...b }) => ({ ...b, san: 1 })), rnd = ngau(n * 31 + k.charCodeAt(4 - (l === 'zh')) * 977 + (loai === 'tr' ? 5 : 0)), A = Array(n).fill(null), co = new Set();
      if (loai === 'ht') san.forEach((b, i) => { A[i] = b; }); else san.forEach((b, i) => { A[Math.floor((i + .5) * n / san.length)] = b; });
      const tui = {}, sinh = f => { for (let t = 0; t < 400; t++) { if (!(tui[f] || []).length) { tui[f] = M[f].slice(); for (let i = tui[f].length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [tui[f][i], tui[f][j]] = [tui[f][j], tui[f][i]]; } } const m = tui[f].pop(); let o = null; for (let q = 0; q < 60; q++) { o = dien(m, l, rnd); const key = o && o.c.map(x => x[2]).join('\n'), ten = o && o.t + '|' + o.g; if (o && !co.has(key) && (q > 45 || !co.has(ten))) { co.add(key); co.add(ten); return o; } } } throw Error('hết mẫu ' + f + ' ở ' + k); };
      for (let i = 0; i < n; i++) if (!A[i]) {
        if (loai === 'tr' && (THAP.has(k) || i % 2 === 0)) { A[i] = 0; continue; }
        const f = loai === 'tr' ? (k === 'ja-n1' || k === 'zh-6' ? (i < n * .15 ? 'tr-vua' : 'tr-sau') : /(n[12]|[56]|t[456])$/.test(k) ? (i < n * .3 ? 'tr-vua' : 'tr-cao') : 'tr-vua') : 'ht-' + NGUON[k].find(x => i < x[1] * n)[0]; A[i] = sinh(f);
      }
      RA[loai + '-' + k] = [l, A]; if (l !== 'en') A.forEach(b => b && !b.san && b.c.forEach(x => het[l].add(x[1])));
    }
  }
  T.nap('zh', [...het.zh]); const nho = {}; for (const f in RA) { const [l, A] = RA[f]; for (const b of A) if (b) { if (!b.san) for (const x of b.c) x[1] = nho[x[1]] || (nho[x[1]] = l === 'en' ? (T.cau(l, x[1]), x[1]) : T.cau(l, x[1])); delete b.san; } fs.writeFileSync(R + 'public/hoc/' + f + '.json', JSON.stringify(A)); console.log(f, A.length, 'bài, câu lẻ', A.filter(x => !x).length, (JSON.stringify(A).length / 1024 | 0) + 'KB'); }
  T.luu();
})();
