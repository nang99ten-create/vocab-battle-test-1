/* Sau khi thêm từ (mo-rong.cjs, giao-trinh.cjs): ghi nghĩa của các từ trong câu mới vào public/hoc/nghia-*.json, và từ nhiều nghĩa thì bảng tra hiện đủ các nghĩa.
 * node tools/xay-hoc/bu-nghia.cjs   -> báo từ nào còn thiếu nghĩa, thêm vào data/bai-moi/nghia.txt rồi chạy lại */
(async () => {
  const T = await require('./tach.cjs')(), { fs, R, L, K, V, TU } = T.X;
  const S = { en: [], zh: [], ja: [] }; for (const l in L) for (const k of L[l]) { const D = JSON.parse(fs.readFileSync(R + 'public/hoc/' + k + '.json')); S[l].push(...Object.values(D.vd).map(x => x[0]), ...D.cau.map(x => x[1]), ...K.np(k).flat().flatMap(g => g.c.map(c => c.f))); }
  for (const f of S.ja) T.du(f); for (const f of S.en) T.cau('en', f);
  for (const f of S.zh) for (const z of f.split(' ')) { const m = /^(.*?)\[(.*)\]$/.exec(z); if (m && !(m[1] in T.G.zh)) { const v = T.X.nghiaZh(m[1], m[2]), t = T.THEM.zh[m[1]]; if (t) T.G.zh[m[1]] = [m[1], ...t, ''].join('|'); else if (v) T.G.zh[m[1]] = v.map(y => String(y).replace(/[|~～]/g, ' ').trim()).join('|'); else T.thieu.zh.add(m[1]); } }
  let n = 0; for (const l in L) for (const [w, v] of Object.entries(T.G[l])) { if (v.includes('~')) continue; const p = v.split('|'), a = TU[l].get(l === 'en' ? p[0].toLowerCase() : p[0]); if (!a || a.length < 2) continue; const b = l === 'en' ? a : a.filter(x => x.r === (p[1] || p[0])), N = []; for (const x of b) for (const y of x.m.replace(/\s*\([^)]*\)/g, '').split(/[,;]/).map(y => y.trim()).filter(Boolean)) if (!N.some(z => V.trungNghia(y, z))) N.push(y); if (b.length < 2) continue; const m = N.slice(0, 5).join(', ').replace(/[|~]/g, ' '); if (m !== p[2]) { p[2] = m; T.G[l][w] = p.join('|'); n++; } }
  T.luu(); console.log('từ nhiều nghĩa đã ghi đủ nghĩa:', n);
})();
