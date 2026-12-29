/* MỞ CÁC GAME LỚN: chỉ khi bấm vào mới tải tệp của game đó. Nút có data-game="bansung" hoặc "nongtrai" */
window.moGame = (function () {
  'use strict';
  const G = { bansung: { css: 'ban-sung.css', js: [['ban-sung-3d.js'], ['ban-sung-hinh.js'], ['ban-sung-quai.js', 'ban-sung-am.js'], ['ban-sung-mau.js'], ['ban-sung.js']], ra: () => window.BanSung }, nongtrai: { css: 'nong-trai.css', js: [['nt-co.js', 'nt-net.js'], ['nt-cay.js', 'nt-vat.js', 'nt-dat.js', 'nt-ca.js', 'nt-ve-nguoi.js'], ['nt-them.js', 'nt-nguoi.js', 'nt-nha.js'], ['nt-phong.js', 'nt-doi.js', 'nt-loi.js', 'nt-dao.js', 'nt-hoi.js', 'nt-bando.js'], ['nt-hinh.js'], ['nong-trai.js']], ra: () => window.NongTrai } };
  const v = f => '/' + f + ((window.__bv || {})[f] ? '?v=' + window.__bv[f] : ''), xong = {}, js = f => (xong[f] = xong[f] || new Promise((ok, loi) => { const s = document.createElement('script'); s.src = v(f); s.onload = ok; s.onerror = () => { s.remove(); delete xong[f]; loi(new Error(f)); }; document.head.append(s); }));
  const css = f => new Promise(ok => { if (document.querySelector('link[data-g="' + f + '"]')) return ok(); const l = document.createElement('link'); l.dataset.g = f; l.rel = 'stylesheet'; l.href = v(f); l.onload = l.onerror = ok; document.head.append(l); }); let dang = 0;
  return async (ten, nut) => {
    if (dang) return; const g = G[ten]; if (g.ra()) return g.ra().mo(); dang = 1; const b = nut && nut.querySelector('b'), cu = b && b.textContent; if (b) b.textContent = 'Đang tải…';
    try { const c = css(g.css); for (const L of g.js) await Promise.all(L.map(js)); await c; if (b) b.textContent = cu; dang = 0; await g.ra().mo(); } catch (e) { console.error(e); dang = 0; if (b) { b.textContent = 'Chưa tải được, bấm lại'; setTimeout(() => { b.textContent = cu; }, 3000); } }
  };
})();
window.moBanSung = n => window.moGame('bansung', n); window.moNongTrai = n => window.moGame('nongtrai', n);
document.addEventListener('click', e => { const n = e.target.closest('[data-game]'); if (n) window.moGame(n.dataset.game, n); });
