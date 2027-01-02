/* GIỌNG RIÊNG CHO TỪNG NGƯỜI (Sống ở Nhật, Chiến Trường). Dùng giọng đọc có sẵn của máy người chơi, không tải gì thêm.
 * Máy có bao nhiêu giọng Nhật thì chia hết cho mọi người; trong cùng một giọng thì trải độ cao ra đều và đổi nhịp nói, nên không ai nghe giống ai.
 * GiongNhat.dangKy([{ id, giong: [cao, nhanh, nữ], gia, tre }]) rồi GiongNhat.cua(giong) trả { voice, pitch, rate }. */
window.GiongNhat = (function () {
  'use strict'; const { max, min } = Math, NU = /kyoko|o-?ren|haruka|ayumi|sayaka|nanami|aoi|mayu|shiori|mizuki|tomoko|kazuha|flo|sandy|shelley|grandma|female|-htm|-jab|女/i, NAM = /otoya|ichiro|keita|hattori|daichi|naoki|takumi|masaru|eddy|reed|rocko|grandpa|(^|[^e])male|-jac|-jad|男/i, GIA = /grand(ma|pa)/i;
  const NHOM = []; let KQ = new Map(), khoaV = ''; const nguoiLa = new Map(); let dem = 0;
  const giongMay = () => { try { const S = new Set(); return speechSynthesis.getVoices().filter(v => /^ja/i.test(v.lang) && !S.has(v.name) && S.add(v.name)); } catch (e) { return []; } };
  /* n người một phái: xếp từ trầm tới cao, cạnh nhau thì khác giọng máy, cùng giọng máy thì cách đều độ cao và khác nhịp */
  function chia(ls, V, nu) {
    const P = V.filter(v => (nu ? NU : NAM).test(v.name) && !GIA.test(v.name)), G = V.filter(v => GIA.test(v.name) && (nu ? /ma/i : /pa/i).test(v.name)), K = V.filter(v => !NU.test(v.name) && !NAM.test(v.name)); let D = P.length ? P : K.length ? K : V.filter(v => !GIA.test(v.name)), lech = P.length ? 0 : K.length ? 1 : 2; if (!D.length) { D = V; }
    const [lo, hi] = nu ? (lech === 2 ? [1.25, 1.95] : [.78, 1.62]) : lech === 2 ? [.32, .88] : lech === 1 ? [.35, 1.0] : [.52, 1.34], A = ls.slice().sort((a, b) => a.giong[0] - b.giong[0] || (a.id < b.id ? -1 : 1)), n = A.length;
    A.forEach((u, i) => { const t = n > 1 ? i / (n - 1) : .5, v = u.gia && G.length ? G[i % G.length] : D[i % max(1, D.length)] || null, m = (i / max(1, D.length) | 0) % 3, nhanh = 1 + (u.giong[1] - 1) * 1.5; let p = u.tre ? 1.55 + t * .4 : lo + (hi - lo) * t; if (u.gia) p = nu ? min(p, 1.02) : min(p, .8); KQ.set(u.giong, { voice: v, pitch: max(.1, min(2, p)), rate: max(.74, min(1.3, nhanh * .88 * [.9, 1, 1.12][m] * (u.gia ? .88 : 1) * (u.tre ? 1.06 : 1))) }); });
  }
  function lam() { const V = giongMay(), k = V.map(v => v.name).join('|') + NHOM.length; if (k === khoaV) return; khoaV = k; KQ = new Map(); for (const ls of NHOM) for (const nu of [1, 0]) { const A = ls.filter(u => !!u.giong[2] === !!nu); if (A.length) chia(A, V, nu); } }
  function dangKy(ls) { NHOM.push(ls.filter(u => u && Array.isArray(u.giong))); khoaV = ''; }
  function cua(giong) { lam(); const r = KQ.get(giong); if (r) return r; /* người lạ: lấy theo thứ tự gặp, giữ nguyên cho tới lúc thoát */ let q = nguoiLa.get(giong); if (!q || q.k !== khoaV) { const V = giongMay(), nu = giong[2], P = V.filter(v => (nu ? NU : NAM).test(v.name)), D = P.length ? P : V, i = q ? q.i : dem++; if (nguoiLa.size > 300) nguoiLa.clear(); q = { k: khoaV, i, r: { voice: D[i % max(1, D.length)] || null, pitch: max(.3, min(2, (P.length || !V.length ? 1 : nu ? 1.3 : .6) * (1 + (giong[0] - 1) * 1.3) * (1 + ((i * 7) % 5 - 2) * .07))), rate: max(.74, min(1.3, giong[1] * .88 * (1 + ((i * 3) % 4 - 1.5) * .07))) } }; nguoiLa.set(giong, q); } return q.r; }
  return { dangKy, cua, giongMay, so: () => giongMay().length, _: { get KQ() { lam(); return KQ; } } };
})();
