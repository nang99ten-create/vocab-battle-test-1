/* Dựng hội thoại và bài đọc cho ĐỦ SỐ BÀI của từng cấp: public/hoc/ht-<cấp>.json, tr-<cấp>.json (mục thứ i là của bài học thứ i).
 * node tools/xay-hoc/bai-moi.cjs [cấp…]
 * Nguồn: bài viết riêng trong data/hoi-thoai, data/truyen (đứng trước), rồi tới mẫu trong data/bai-moi: ht-thap, ht-vua, ht-cao, ht-sau, ht-zh1, ht-n4, ht-n2, ht-trung, tr-vua, tr-cao, tr-sau, thay chỗ trống {mon}, {noi}… bằng từ trong ds.txt.
 *   {x} lấy một từ trong nhóm @x, {x2} từ thứ hai khác {x}, {x!} từ khác hẳn (đáp án sai), {nha~} cách gọi người nhà của người khác (Nhật), {viec~} thể て (Nhật).
 * Cùng một mẫu lặp lại ở nhiều bài nhưng khác chi tiết, không bao giờ trùng hẳn nhau trong một cấp.
 * tr: 0 = bài đọc "câu lẻ", trang web tự ghép từ các câu ví dụ của chính bài đó. Đoạn văn chỉ đặt ở bài thứ 2 của mỗi nhóm 3 bài, đúng những bài mà nhiệm vụ hằng ngày giao đọc.
 *   Đoạn văn viết riêng cho từng cấp ở data/truyen/theo-cap/<cấp>.txt: "# <cấp>@<tên chương>|tên bài|giới thiệu", "N|câu|nghĩa", "?|câu hỏi|đúng|sai|sai|sai|=giải thích". Bài gắn tên chương nào thì nằm trong chương đó.
 *   Hội thoại viết riêng cho từng cấp ở data/hoi-thoai/theo-cap/<cấp>.txt, cùng dạng (cột đầu là A hoặc B), đặt ở bài thứ nhất của nhóm 3 bài. Giọng A trầm (nam), giọng B cao (nữ): câu hỏi "the man" là A, "the woman" là B.
 *   Mẫu bài đọc chỉ dùng cho đúng một cấp (MAUTR) và dùng tối đa LAPTR lần, để cấp khó không lấy lại truyện của cấp dễ.
 * o = số thứ tự cũ trong danh sách trước đây (để chuyển điểm đã có). v = 1: câu hỏi bằng tiếng Việt. */
(async () => {
  const fs = require('fs'), T = await require('./tach.cjs')(), R = T.X.R, V = T.X.V, TH = require(R + 'public/tu-hoc.js'), doc = f => fs.readFileSync(R + 'data/bai-moi/' + f + '.txt', 'utf8').split('\n').filter(Boolean), COT = { ja: 1, zh: 2, en: 3 };
  const DS = {}; let n0 = ''; for (const d of doc('ds')) if (d[0] === '@') DS[n0 = d.slice(1)] = []; else DS[n0].push(d.split('|'));
  const KINH = { 兄: 'お兄さん', 姉: 'お姉さん', 母: 'お母さん', 父: 'お父さん' }, TE = s => s.replace(/し$/, 'して').replace(/行き$/, '行って').replace(/作り$/, '作って').replace(/書き$/, '書いて').replace(/見$/, '見て');
  const mau = f => { const A = []; for (const d of doc(f)) { const x = d.split('|'); if (d[0] === '#') A.push({ ten: x[0].slice(2), g: x[1], c: [], h: [], f }); else if (d[0] === '?') A[A.length - 1].h.push(x.slice(1)); else A[A.length - 1].c.push(x); } return A; };
  const M = Object.fromEntries(['ht-thap', 'ht-vua', 'ht-cao', 'tr-vua', 'tr-cao'].map(f => [f, mau(f)]));
  for (const x of ['ht', 'tr']) M[x + '-sau'] = [...M[x + '-cao'], ...mau(x + '-sau')];                  // N1 và HSK 6: mẫu cao cộng thêm mẫu riêng (chỉ có tiếng Nhật, tiếng Trung)
  /* Mẫu viết riêng cho đúng trình độ (28/12/2026): ht-zh1 (HSK 1), ht-n4 (N4), ht-n2 (N2), ht-trung (HSK 4 và N3). Mẫu dùng chung nào quá khó với một cấp thì bỏ khỏi cấp đó (đo bằng tỉ lệ từ vượt cấp) */
  for (const f of ['ht-zh1', 'ht-n4', 'ht-n2', 'ht-trung']) M[f] = mau(f);
  const bo = (f, ...L) => { for (const x of L) if (!M[f].some(m => m.ten.startsWith(x))) throw Error('không có mẫu ' + x + ' trong ' + f); return M[f].filter(m => !L.some(x => m.ten.startsWith(x))); };
  const KHO4 = ['Tranh cãi về', 'Khủng hoảng vì', 'Quyên góp cho', 'Đàm phán giá', 'Nói chuyện với', 'Xin tăng lương', 'Dự án chậm', 'Phỏng vấn chuyên gia', 'Người gìn giữ', 'Dây chuyền ở', 'Biên tập', 'Bàn giao công việc', 'Bỏ phố', 'Mua nhà cũ', 'Báo cáo khảo sát'];
  M['ht-hsk4'] = [...M['ht-trung'], ...bo('ht-cao', ...KHO4)]; M['ht-hsk4v'] = bo('ht-vua', 'Nhà bên', 'Quên cuộc hẹn');
  M['ht-n3'] = [...M['ht-trung'], ...bo('ht-cao', ...KHO4, 'Con đi du học', 'Hội nghị ở', 'Bác sĩ và')]; M['ht-n3v'] = [...bo('ht-vua', '{may} bị hỏng', 'Nhà bên', 'Sống khỏe', 'Trả lại', 'Tranh luận về', 'Sửa bài', 'Đi khám ở'), ...M['ht-trung'].slice(0, 6)];
  M['ht-n2v'] = bo('ht-vua', '{may} bị hỏng', 'Sống khỏe', 'Nhà bên'); M['ht-n2c'] = [...M['ht-n2'], ...bo('ht-cao', 'Biên tập', 'Quyên góp cho', 'Phỏng vấn chuyên gia', 'Người gìn giữ', 'Khủng hoảng vì', 'Bàn giao công việc', 'Dự án chậm', 'Tranh cãi về', 'Con đi du học', 'Nói chuyện với')];
  M['ht-n2s'] = bo('ht-sau', 'Biên tập', 'Quyên góp cho', 'Phỏng vấn chuyên gia', 'Người gìn giữ', 'Khủng hoảng vì', 'Bàn giao công việc', 'Dự án chậm', 'Tranh cãi về', 'Bắt tay với', 'Mua lại', 'Hướng dẫn viên', 'Cứu trợ sau', 'Dịch thơ', 'Cuộc họp không', 'Thử thách sống', 'Bình luận về', 'Con đi du học', 'Nói chuyện với', 'Thay đổi cách chấm', 'Thám tử', 'Tranh luận ở hội đồng', 'Bảo tồn');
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
    'ja-n5': [['thap', 1]], 'ja-n4': [['thap', .4], ['n4', 1]], 'ja-n3': [['thap', .2], ['n4', .3], ['n3v', .65], ['n3', 1]], 'ja-n2': [['n2v', .3], ['n2c', .75], ['n2s', 1]], 'ja-n1': [['vua', .15], ['sau', 1]],
    'zh-1': [['zh1', 1]], 'zh-2': [['thap', 1]], 'zh-3': [['thap', .5], ['vua', 1]], 'zh-4': [['thap', .25], ['hsk4v', .6], ['hsk4', 1]], 'zh-5': [['vua', .3], ['cao', .65], ['sau', 1]], 'zh-6': [['vua', .15], ['sau', 1]],
    'en-t1': [['thap', 1]], 'en-t2': [['thap', .5], ['vua', 1]], 'en-t3': [['thap', .25], ['vua', .8], ['cao', 1]], 'en-t4': [['vua', .55], ['cao', 1]], 'en-t5': [['vua', .4], ['cao', 1]], 'en-t6': [['vua', .3], ['cao', 1]] };
const MAUTR = { 'en-t3': 'tr-vua', 'en-t4': 'tr-cao', 'zh-4': 'tr-vua', 'zh-5': 'tr-cao', 'zh-6': 'tr-sau', 'ja-n3': 'tr-vua', 'ja-n2': 'tr-cao', 'ja-n1': 'tr-sau' }, LAPTR = k => (k[0] === 'e' ? 1 : 2);
  const rieng = (k, loai) => { const f = R + 'data/' + (loai === 'ht' ? 'hoi-thoai' : 'truyen') + '/theo-cap/' + k + '.txt', A = []; if (!fs.existsSync(f)) return A; for (const d of fs.readFileSync(f, 'utf8').split('\n')) { if (!d.trim()) continue; const x = d.split('|').map(y => y.trim()), b = A[A.length - 1]; if (d[0] === '#') { const [c, ch] = x[0].slice(2).split('@'); if (k.slice(k[0] === 'j' ? 3 : 3) !== c) throw Error(f + ' sai cấp ' + d); A.push({ t: x[1], g: x[2], c: [], h: [], ...(k[0] === 'e' ? {} : { v: 1 }), ch }); } else if (d[0] === '?') { const gi = x[x.length - 1][0] === '=' ? x.pop().slice(1) : ''; b.h.push(x.slice(1)); if (gi) (b.e = b.e || [])[b.h.length - 1] = gi; } else { if (x.length !== 3) throw Error('dòng lỗi ' + d); b.c.push(x); } } return A; };
  const ch = process.argv.slice(2), RA = {}, het = { ja: new Set(), zh: new Set() };
  for (const k in TH.SOBAI) {
    if (ch.length && !ch.includes(k)) continue; const l = k.slice(0, 2), n = TH.SOBAI[k];
    for (const loai of ['ht', 'tr']) {
      const san = JSON.parse(fs.readFileSync(R + 'public/hoc/' + loai + '-' + l + '.json')).map((b, i) => ({ ...b, o: i })).filter(b => b.k === k).map(({ k: _, ...b }) => ({ ...b, san: 1 })), rnd = ngau(n * 31 + k.charCodeAt(4 - (l === 'zh')) * 977 + (loai === 'tr' ? 5 : 0)), A = Array(n).fill(null), co = new Set();
      if (loai === 'ht') san.forEach((b, i) => { A[i] = b; }); {
        const O = []; for (let i = loai === 'ht' ? 0 : 1; i < n; i += TH.KHOI) O.push(i); const trong = i => O.filter(x => !A[x]).sort((a, b) => Math.abs(a - i) - Math.abs(b - i) || a - b)[0];
        const CH = {}; let c0 = 0; for (const [t, L] of JSON.parse(fs.readFileSync(R + 'public/hoc/' + k + '.json')).gt) { (CH[t] = CH[t] || []).push(...L.map(() => c0++)); }
        const du = []; for (const b of rieng(k, loai)) { if (b.ch && !CH[b.ch]) throw Error(k + ' không có chương ' + b.ch); const x = b.ch && CH[b.ch].find(i => O.includes(i) && !A[i]); if (x != null) A[x] = b; else du.push(b); }
        for (const b of du) { const x = trong(b.ch ? CH[b.ch][0] : n * (du.indexOf(b) + .5) / du.length); if (x == null) throw Error(k + ' thừa bài đọc ' + b.t); A[x] = b; } A.forEach(b => b && delete b.ch);
        if (loai === 'tr') san.forEach((b, i) => { const x = trong((i + .5) * n / san.length); if (x != null) A[x] = b; else console.log(k, 'không còn chỗ cho', b.t); });
      }
      const tui = {}, sinh = (f, u = f) => { for (let t = 0; t < 400; t++) { if (!(tui[u] || []).length) { tui[u] = M[f].slice(); for (let i = tui[u].length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [tui[u][i], tui[u][j]] = [tui[u][j], tui[u][i]]; } } const m = tui[u].pop(); let o = null; for (let q = 0; q < 60; q++) { o = dien(m, l, rnd); const key = o && o.c.map(x => x[2]).join('\n'), ten = o && o.t + '|' + o.g; if (o && !co.has(key) && (q > 45 || !co.has(ten))) { co.add(key); co.add(ten); return o; } } } throw Error('hết mẫu ' + f + ' ở ' + k); };
      if (loai === 'tr' && MAUTR[k]) { const O = []; for (let i = 1; i < n; i += TH.KHOI) if (!A[i]) O.push(i); const m = M[MAUTR[k]].length * LAPTR(k), so = Math.min(m, O.length); for (let j = 0; j < so; j++) A[O[Math.floor((j + .5) * O.length / so)]] = sinh(MAUTR[k]); }
      for (const luot of [1, 0]) for (let i = 0; i < n; i++) if (!A[i] && (!(i % TH.KHOI) || !luot)) {               // hội thoại mà nhiệm vụ hằng ngày giao (bài đầu mỗi nhóm 3 bài) rút mẫu từ túi riêng, xếp trước, để ít lặp nhất
        if (loai === 'tr') { A[i] = 0; continue; } const f = 'ht-' + (luot && /^en-t[56]$/.test(k) ? 'cao' : NGUON[k].find(x => i < x[1] * n)[0]); A[i] = sinh(f, f + luot);   // TOEIC 5, 6: nhiệm vụ hằng ngày không giao mẫu dễ
      }
      RA[loai + '-' + k] = [l, A]; if (l !== 'en') A.forEach(b => b && !b.san && b.c.forEach(x => het[l].add(x[1])));
    }
  }
  const nho = {}; for (const f of fs.readdirSync(R + 'public/hoc').filter(f => /^(ht|tr)-(ja|zh)-/.test(f))) for (const b of JSON.parse(fs.readFileSync(R + 'public/hoc/' + f))) if (b) for (const x of b.c) nho[V.cauTron(x[1], f.slice(3, 5))] = x[1];   // câu đã có cách đọc thì giữ nguyên
  T.nap('zh', [...het.zh].filter(s => !nho[s])); for (const f in RA) { const [l, A] = RA[f]; for (const b of A) if (b) { if (!b.san) for (const x of b.c) x[1] = nho[x[1]] || (nho[x[1]] = l === 'en' ? (T.cau(l, x[1]), x[1]) : require('./sua-doc.cjs')(l, T.cau(l, x[1]))); delete b.san; } fs.writeFileSync(R + 'public/hoc/' + f + '.json', JSON.stringify(A)); console.log(f, A.length, 'bài, câu lẻ', A.filter(x => !x).length, (JSON.stringify(A).length / 1024 | 0) + 'KB'); }
  T.luu();
})();
