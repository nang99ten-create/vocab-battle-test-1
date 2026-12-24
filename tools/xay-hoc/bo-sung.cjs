/* Thêm từ còn thiếu so với danh sách JLPT, HSK, TOEIC vào các bài: data/bo-sung/<cấp>.txt  ->  node tools/xay-hoc/bo-sung.cjs, rồi giao-trinh.cjs, hinh.cjs, tim.cjs, tach (nghĩa từng từ).
 * @chủ đề (tên trong data/thu-tu/<cấp>.txt, hoặc data/giao-trinh/chu-de/<cấp>.txt, @* là từ bổ sung chung)
 * +từ|cách đọc|nghĩa|câu ví dụ|nghĩa câu   : từ mới. Cấp cao hơn có đúng từ và cách đọc này thì bỏ ở đó
 * <từ                                      : chuyển từ này từ cấp cao hơn xuống. Chạy lại nhiều lần không bị thêm trùng */
const fs = require('fs'), path = require('path'), { execFileSync } = require('child_process'), R = path.join(__dirname, '../../'), V = require(R + 'tu-vung.js');
const DS = { ja: ['n5', 'n4', 'n3', 'n2', 'n1'], zh: ['1', '2', '3', '4', '5', '6'], en: ['t1', 't2', 't3', 't4', 't5', 't6'] };
const CD = k => R + 'data/giao-trinh/chu-de/' + k + '.txt', TT = k => R + 'data/thu-tu/' + k + '.txt', KQ = k => R + 'public/hoc/' + k + '.json';
(async () => {
  const T = await require('./tach.cjs')(), cd = {}, tt = {}, kq = {};
  for (const l in DS) for (const c of DS[l]) { const k = l + '-' + c; cd[k] = fs.readFileSync(CD(k), 'utf8').trimEnd().split('\n'); tt[k] = fs.existsSync(TT(k)) ? fs.readFileSync(TT(k), 'utf8').trimEnd().split('\n') : null; kq[k] = JSON.parse(fs.readFileSync(KQ(k))); }
  const tim = (k, w, r) => cd[k].findIndex(d => { const x = d.split('\t'); return d[0] !== '#' && x[0].toLowerCase() === w.toLowerCase() && (r == null || !r || !x[1] || x[1] === r); }), thieu = {};
  for (const l in DS) {
    const muon = []; let them = 0, chuyen = 0, bo = 0;
    for (const [i, c] of DS[l].entries()) {
      const k = l + '-' + c, F = R + 'data/bo-sung/' + k + '.txt'; if (!fs.existsSync(F)) continue; let t = '*';
      for (const d of fs.readFileSync(F, 'utf8').split('\n')) {
        if (d[0] === '@') { t = d.slice(1).trim(); continue; } if (!/^[+<]/.test(d)) continue; const p = d.slice(1).split('|').map(x => x.trim()); let dong, vd;
        if (d[0] === '<') { const k2 = DS[l].slice(i + 1).map(x => l + '-' + x).find(x => tim(x, p[0]) >= 0); if (!k2) { if (tim(k, p[0]) < 0) console.log(k, 'không thấy ở cấp trên', p[0]); continue; } const j = tim(k2, p[0]); dong = cd[k2][j]; cd[k2].splice(j, 1); const x = dong.split("\t"), m = x[4] || V.ma(x[0], x[2]); vd = kq[k2].vd[m]; delete kq[k2].vd[m]; chuyen++; p[0] = x[0]; if (tt[k2]) tt[k2] = tt[k2].map(y => (y[0] === '#' ? y : y.split(' ').filter(z => z !== x[0]).join(' '))); }
        else { if (tim(k, p[0], p[1]) >= 0) continue; dong = [p[0], p[1], p[2]].join('\t'); muon.push([k, V.ma(p[0], p[2]), p[3], p[4], p[0]]); them++; for (const x of DS[l].slice(i + 1)) { const k2 = l + '-' + x, j = l === 'en' ? tim(k2, p[0]) : cd[k2].findIndex(y => { const z = y.split('\t'); return z[0] === p[0] && (z[1] || '') === (p[1] || ''); }); if (j >= 0) { const z = cd[k2][j].split('\t'); delete kq[k2].vd[V.ma(z[0], z[2])]; cd[k2].splice(j, 1); bo++; } } }
        // chỗ đứng: chủ đề trong thu-tu nếu có, còn không thì nhóm cùng tên trong chu-de
        const ten = x => x.replace(/^# (Bài \d+: )?| \(\d+\)$/g, '').trim(), H = cd[k].map((x, j) => (x[0] === '#' ? [ten(x), j] : 0)).filter(Boolean), co = tt[k] && tt[k].findIndex(x => x[0] === '#' && ten(x) === t);
        if (co >= 0 && tt[k]) tt[k][co + 1] += ' ' + p[0]; else if (t !== '*' && !H.some(x => x[0] === t)) console.log(k, 'không có chủ đề', t);
        let h = H.filter(x => x[0] === t).pop(); if (!h) { h = H.find(x => x[0] === 'Từ bổ sung'); if (!h) { cd[k].push('# Bài ' + (H.length + 1) + ': Từ bổ sung'); h = ['', cd[k].length - 1]; } } let e = h[1] + 1; while (e < cd[k].length && cd[k][e][0] !== '#') e++; cd[k].splice(e, 0, dong); if (vd) kq[k].vd[dong.split("\t")[4] || V.ma(p[0], dong.split("\t")[2])] = vd;
      }
    }
    if (l !== 'en') T.nap(l, muon.map(x => x[2])); for (const [k, m, s, n, w] of muon) { const f = T.cau(l, s); kq[k].vd[m] = [f, n]; if (l !== 'en' && !V.catTu(f).some(x => x[0] === w)) (thieu[l] = thieu[l] || []).push(w + ': ' + f); }
    console.log(l, 'thêm', them, 'chuyển xuống', chuyen, 'bỏ trùng ở cấp trên', bo);
  }
  for (const k in cd) { fs.writeFileSync(CD(k), cd[k].join('\n') + '\n'); if (tt[k]) fs.writeFileSync(TT(k), tt[k].join('\n') + '\n'); fs.writeFileSync(KQ(k), JSON.stringify(kq[k])); }
  T.luu(); console.log('câu ví dụ mà từ mới không đứng riêng:', JSON.stringify(thieu, null, 1));
})();
