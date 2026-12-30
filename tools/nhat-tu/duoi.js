  const T = D.split('\n').map(d => { const c = d.split('|'); return c.length > 2 ? { w: c[0], r: c[1], n: c[2] } : { w: c[0], r: c[0], n: c[1] }; });
  const CAU = new Map(), MAT = new Map(); let dai = 1;
  const datMat = (s, i, f, uu) => { if (!s || (MAT.has(s) && !uu)) return; MAT.set(s, [i, f]); dai = Math.max(dai, [...s].length); };
  T.forEach((d, i) => datMat(d.w, i, -1, 1));
  for (const d of C.split('\n')) {
    const [c, k] = d.split('\t'), K = k.split(' ').map(x => { const y = x.split('.'); return [+y[0], y[1] ? parseInt(y[1], 36) : -1, y[2] ? parseInt(y[2], 36) : -1]; }); CAU.set(c, K);
    const chu = [...c]; let a = 0; for (const [n, i, f] of K) { if (c.includes('%t')) break; if (i >= 0) datMat(chu.slice(a, a + n).join(''), i, f); a += n; }
  }
  T.forEach((d, i) => { if (d.r !== d.w && d.r.length > 2) datMat(d.r, i, -1); });
  /* cắt câu: chu là chữ trơn, ranh[i] = 1 nếu được phép cắt trước chữ thứ i; trả [[số chữ, từ, dạng], …], từ < 0 là dấu câu hay chữ lạ */
  function cat(chu, ranh, ten) {
    const co = CAU.get(chu) || (ten && chu.includes(ten) && CAU.get(chu.split(ten).join('%t'))); if (co) return co; const a = [...chu], ra = []; let i = 0;
    while (i < a.length) { let n = 0, m = null; for (let d = Math.min(dai, a.length - i); d > 0; d--) if (!ranh || ranh[i + d]) { const x = MAT.get(a.slice(i, i + d).join('')); if (x) { n = d; m = x; break; } } if (m) { ra.push([n, m[0], m[1]]); i += n; } else { let d = 1; while (ranh && i + d < a.length && !ranh[i + d]) d++; ra.push([d, -1, -1]); i += d; } }
    return ra;
  }
  const bo = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd'), hira = s => s.replace(/[ァ-ヶ]/g, c => String.fromCharCode(c.charCodeAt(0) - 96));
  /* xếp hạng một mục {w, r, n} theo ô tìm: 0 là không khớp */
  function diem(d, q, qk, ql) { if (qk) { const r = hira(d.r || ''), w = hira(d.w); if (w === qk || r === qk) return 9; if (w.startsWith(qk) || r.startsWith(qk)) return 7; if (w.includes(qk) || r.includes(qk)) return 5; return 0; } const n = d.n.toLowerCase(), m = d.nk || (d.nk = bo(d.n)); if (n === q || n.split(/[,;(]/).some(x => (x = x.trim()) === q || x.replace(/^(ngôi|con|cái|chiếc|quả|bông|cây|tòa|bức|người|sự) /, '') === q)) return 9; const t = new RegExp('(^|[^a-zà-ỹđ])' + q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '($|[^a-zà-ỹđ])'); if (t.test(n)) return 7; if (ql !== q) return 0; return m.split(/[,;(]/).some(x => x.trim() === q) ? 6 : (' ' + m + ' ').includes(' ' + q + ' ') ? 4 : m.includes(q) && q.length > 2 ? 2 : 0; }
  const cap = d => (d.c ? 6 - +d.c[1] : 1);
  function tim(q, them, max = 40) { q = q.trim().toLowerCase(); if (!q) return []; const ja = /[぀-ヿ㐀-鿿々]/.test(q), qk = ja ? hira(q) : '', ql = bo(q), ra = new Map(); for (const d of [...T, ...(them || [])]) { const x = diem(d, q, qk, ql); if (x && !(ra.has(d.w) && ra.get(d.w).x >= x)) ra.set(d.w, { x, d }); } return [...ra.values()].sort((a, b) => b.x - a.x || cap(a.d) - cap(b.d) || a.d.w.length - b.d.w.length).slice(0, max).map(e => e.d); }
  window.NhatTu = { T, F, cat, tim, so: CAU.size };
