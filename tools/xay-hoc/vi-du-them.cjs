/* Câu ví dụ viết thêm cho những từ chưa có câu nào.
 * node tools/xay-hoc/vi-du-them.cjs <cấp> [<cấp> …] [--ghi]    (các cấp cùng một tiếng)
 * Đọc data/vi-du/them-<tiếng>-*.txt (câu|nghĩa|từ nhắm tới|từ=cách đọc, hoặc =cả câu đã ghi cách đọc) rồi data/vi-du/san-<tiếng>.txt (câu có sẵn trong bài khác),
 * --thay: thay câu của những chữ nhiều cách đọc theo data/vi-du/thay.txt
 * chọn cho mỗi từ câu ngắn có đúng từ đó và nghĩa khớp nhất. Không có --ghi thì chỉ báo còn thiếu từ nào. */
(async () => {
  const T = await require('./tach.cjs')(), { fs, R, L, K, V, HAN, hira, gocEn } = T.X, J = await require('./ja.cjs')();
  if (process.argv[2] === '--thay') {                                 // data/vi-du/thay.txt: cấp|từ|cách đọc|câu|nghĩa|cả câu đã ghi cách đọc (nếu máy tách sai), thay câu ví dụ đã có (chữ nhiều cách đọc)
    const S = fs.readFileSync(R + 'data/vi-du/thay.txt', 'utf8').split('\n').filter(Boolean).map(d => d.split('|')), DD = {}; T.nap('zh', S.filter(x => x[0][0] === 'z').map(x => x[3]));
    for (const [k, w, r, s, m, ca] of S) { if (ca) T.TAY[s] = ca; const D = DD[k] = DD[k] || JSON.parse(fs.readFileSync(R + 'public/hoc/' + k + '.json', 'utf8')), e = K.lay(k).flatMap(b => b.w).find(x => x[0] === w && (!r || x[1] === r)); if (!e) { console.log('không thấy từ', k, w, r); continue; } let co = 0; const f0 = T.cau(k.slice(0, 2), s), f = (ca || f0).split(' ').map(z => (z.replace(/\[.*/, '') === w ? (co = 1, (r || e[1] && k[0] !== 'e' && w !== e[1]) ? w + '[' + (r || e[1]) + ']' : z) : z)).join(' '); if (!co) console.log('từ không đứng riêng', k, w, f); D.vd[V.ma(e[0], e[2])] = [f, m]; }
    for (const k in DD) fs.writeFileSync(R + 'public/hoc/' + k + '.json', JSON.stringify(DD[k])); return T.luu();
  }
  const A = process.argv.slice(2), GHI = A.includes('--ghi'), ks = A.filter(x => x[0] !== '-'), l = ks[0].slice(0, 2), KQ = k => R + 'public/hoc/' + k + '.json';
  const doc = (f, san) => fs.readFileSync(R + 'data/vi-du/' + f, 'utf8').split('\n').filter(d => d.trim()).map(d => { const x = d.split('|').map(s => s.trim()); if (x.length < 2 || x.length > 4 || x[0].length < 3 || x[1].length < 3) { console.log('dòng lỗi', f, d); return 0; } return { t: x[0], m: x[1], cap: (/^them-(\w+-\w?\d)/.exec(f) || [])[1], ep: x[2] ? x[2].split(/,\s*/) : [], san, doc: x[3] && x[3][0] === '=' ? (T.TAY[x[0]] = x[3].slice(1), []) : x[3] ? x[3].split(/,\s*/).map(s => s.split('=')) : [] }; }).filter(Boolean);
  const C = fs.readdirSync(R + 'data/vi-du').filter(f => f.startsWith('them-' + l)).sort().flatMap(f => doc(f, 0)); if (fs.existsSync(R + 'data/vi-du/san-' + l + '.txt')) C.push(...doc('san-' + l + '.txt', 1));
  if (l === 'zh') T.nap('zh', C.map(c => c.t));
  const phien = c => { if (c.f) return c.f; let f = T.cau(l, c.t); for (const [w, r] of c.doc) f = f.split(' ').map(z => (z.replace(/\[.*/, '') === w ? w + '[' + r + ']' : z)).join(' '); return (c.f = f); };
  const IX = new Map, g = (w, i) => { const a = IX.get(w); if (!a) IX.set(w, [i]); else if (a[a.length - 1] !== i) a.push(i); };
  C.forEach((c, i) => {
    for (const w of c.ep) g(w, i); const t = c.t;
    if (l === 'ja') { const P = c.k = J(t); P.forEach((p, a) => { g(p.b, i); g(p.s, i); let x = p.s; for (let b = a + 1; b < Math.min(P.length, a + 5); b++) { g(x + P[b].b, i); x += P[b].s; g(x, i); } }); }
    else if (l === 'zh') { for (let a = 0; a < t.length; a++) for (let b = a + 2; b <= Math.min(t.length, a + 7); b++) g(t.slice(a, b), i); for (const z of phien(c).split(' ')) g(z.replace(/\[.*/, ''), i); }
    else { const W = t.toLowerCase().replace(/’/g, "'").match(/[a-zé][a-zé'-]*/g) || []; W.forEach((w, a) => { const b = gocEn(w); g(w, i); if (b) g(b, i); let x = w, y = b || w; for (let q = a + 1; q < Math.min(W.length, a + 4); q++) { x += ' ' + W[q]; y += ' ' + W[q]; g(x, i); g(y, i); } }); }
  });
  const bo = s => s.normalize('NFC').toLowerCase(), khop = (m, vi) => { const v = ' ' + bo(vi).replace(/[^\p{L}\d]+/gu, ' ') + ' '; return m.replace(/[(（][^)）]*[)）]/g, ' ').split(/[,;/]/).map(x => bo(x).trim()).filter(x => x.length > 1).some(x => v.includes(' ' + x + ' ') || v.includes(' ' + x.replace(/^(sự|cái|con|việc|quả|người|chiếc|món|cuộc|nỗi|làm|bị|tính|có|sẽ|được|thuộc|một cách) /, '') + ' ')); };
  const dung = new Set, BO = { 'ja-n1': ['火傷', '物好き', '正しく', '汚す', '何々'] };              // máy ghép nhầm, phải viết câu riêng
  for (const k of ks) {
    const D = JSON.parse(fs.readFileSync(KQ(k), 'utf8')), con = [], nghi = [], docSai = [], da = new Set; let n = 0;
    for (const b of K.lay(k)) for (const w of b.w) {
      const ma = V.ma(w[0], w[2]); if (D.vd[ma] || da.has(ma)) continue; const x = l === 'en' ? w[0].toLowerCase() : w[0].replace(/[〜～~]/g, ''), kj = l === 'ja' && w[1] && HAN.test(x); let best = null, bs = 99;
      for (const i of IX.get(x) || []) { const c = C[i], ep = c.ep.includes(x); if (kj && !ep) { const p = c.k.find(p => p.b === x || p.s === x); if (p && p.b === p.s && p.r && hira(p.r) !== hira(w[1])) { docSai.push(x + '[' + w[1] + '≠' + p.r + ']'); continue; } } if (l !== 'en' && ep && c.cap !== k && w[1]) { const z = phien(c).split(' ').find(z => z.replace(/\[.*/, '') === x), r = z && /\[(.*)\]/.exec(z); if (r && hira(r[1]) !== hira(w[1])) { docSai.push(x + '[' + w[1] + '≠' + r[1] + ']'); continue; } }   // câu nhắm cách đọc khác, ở cấp khác
        const kn = khop(w[2], c.m); if (l === 'zh' && !ep) { const z = phien(c).split(' ').find(z => z.replace(/\[.*/, '') === x); if (!z && !kn) continue; if (z && x.length < 2 && w[1] && /\[(.*)\]/.exec(z)[1] !== w[1]) { docSai.push(x + '[' + w[1] + '≠' + /\[(.*)\]/.exec(z)[1] + ']'); continue; } } const s = (ep || kn ? 0 : 3) + c.t.length * (l === 'en' ? .008 : .02) + c.san * 2; if (c.san && s >= 3) continue; if (s < bs) { bs = s; best = c; } }
      if ((BO[k] || []).includes(x) && best && best.cap !== k) best = null;
      if (!best) { con.push(w[0] + '=' + w[2].replace(/\s*[(（][^)）]*[)）]/g, '').split(/[,;]/).slice(0, 2).join(',').slice(0, 30)); continue; }
      n++; da.add(ma); dung.add(best); if (bs >= 3) nghi.push(w[0] + '=' + w[2].slice(0, 40) + ' → ' + best.t + ' | ' + best.m);
      if (GHI) { let f = phien(best); if ((kj || l === 'zh' && x.length < 2) && !w[1].includes(' ')) { const z = f.split(' '), j = z.findIndex(s => s.replace(/\[.*/, '') === x); if (j >= 0) { const r = /\[(.*)\]/.exec(z[j]); if (!r || hira(r[1]) !== hira(w[1])) { docSai.push('SỬA ' + x + '[' + (r && r[1]) + '→' + w[1] + ']'); z[j] = x + '[' + w[1] + ']'; f = z.join(' '); } } } D.vd[ma] = [f, best.m]; }
    }
    if (GHI) fs.writeFileSync(KQ(k), JSON.stringify(D)); console.log(k, 'ghép được', n, 'còn', con.length, con.join('; ')); if (docSai.length) console.log('  cách đọc:', [...new Set(docSai)].join(' ')); if (process.env.NGHI) console.log('  nghĩa không trùng chữ:\n   ' + nghi.join('\n   '));
  }
  console.log('câu không dùng tới:', C.filter(c => !c.san && !dung.has(c)).length, process.env.THUA ? C.filter(c => !c.san && !dung.has(c)).map(c => c.t).join(' / ') : ''); if (GHI) T.luu();
})();
