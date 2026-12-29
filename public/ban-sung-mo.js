/* MỞ CÁC GAME LỚN: chỉ khi bấm vào mới tải tệp của game đó. Nút có data-game="bansung" hoặc "nongtrai" */
window.moGame = (function () {
  'use strict';
  const G = { bansung: { css: 'ban-sung.css', js: [['ban-sung-3d.js'], ['ban-sung-hinh.js'], ['ban-sung-quai.js', 'ban-sung-am.js'], ['ban-sung-mau.js', 'chung-mang.js', 'ban-sung-chung.js', 'ban-sung-trum.js'], ['ban-sung-dao.js'], ['ban-sung.js']], ra: () => window.BanSung }, nongtrai: { css: 'nong-trai.css', js: [['nt-co.js', 'nt-net.js'], ['nt-cay.js', 'nt-vat.js', 'nt-dat.js', 'nt-ca.js', 'nt-ve-nguoi.js'], ['nt-them.js', 'nt-nguoi.js', 'nt-nha.js'], ['nt-phong.js', 'nt-doi.js', 'nt-loi.js', 'nt-dao.js', 'nt-hoi.js', 'nt-bando.js', 'nt-canh.js'], ['nt-vung.js', 'chung-mang.js'], ['nt-hinh.js', 'nt-chung.js'], ['nt-mon.js', 'nt-song.js', 'nt-cau.js', 'nt-mo.js', 'nt-truyen.js'], ['nong-trai.js']], ra: () => window.NongTrai } };
  const v = f => '/' + f + ((window.__bv || {})[f] ? '?v=' + window.__bv[f] : ''), xong = {}, js = f => (xong[f] = xong[f] || new Promise((ok, loi) => { const s = document.createElement('script'); s.src = v(f); s.onload = ok; s.onerror = () => { s.remove(); delete xong[f]; loi(new Error(f)); }; document.head.append(s); }));
  const css = f => new Promise(ok => { if (document.querySelector('link[data-g="' + f + '"]')) return ok(); const l = document.createElement('link'); l.dataset.g = f; l.rel = 'stylesheet'; l.href = v(f); l.onload = l.onerror = ok; document.head.append(l); }); let dang = 0;
  /* xin tất cả tệp cùng lúc, sau đó mới chạy lần lượt theo nhóm: mạng chậm đỡ phải chờ nhiều lượt nối đuôi nhau */
  const xin = g => { for (const f of g.js.flat()) if (!xong[f]) { const l = document.createElement('link'); l.rel = 'preload'; l.as = 'script'; l.href = v(f); document.head.append(l); } };
  return async (ten, nut) => {
    if (dang) return; const g = G[ten]; if (g.ra()) return g.ra().mo(); dang = 1; const b = nut && nut.querySelector('b'), cu = b && b.textContent; if (b) b.textContent = 'Đang tải…';
    try { xin(g); const c = css(g.css); for (const L of g.js) await Promise.all(L.map(js)); await c; if (b) b.textContent = cu; dang = 0; await g.ra().mo(); } catch (e) { console.error(e); dang = 0; if (b) { b.textContent = 'Chưa tải được, bấm lại'; setTimeout(() => { b.textContent = cu; }, 3000); } }
  };
})();
window.moBanSung = n => window.moGame('bansung', n); window.moNongTrai = n => window.moGame('nongtrai', n);
/* mở từ link mời (/?choi=nt-ab2cd): hỏi một câu rồi mới vào, vì trình duyệt cần một lần bấm để bật tiếng và khóa chuột */
(() => {
  const m = /[?&]choi=(bs|nt)-([a-z0-9]{4,8})/.exec(location.search); if (!m) return; history.replaceState(null, '', location.pathname); const ten = m[1] === 'bs' ? 'Đêm Săn Quỷ' : 'Nông trại Khô Lâu', d = document.createElement('div'), h = document.createElement('div'), p = document.createElement('p'), b = document.createElement('button'), k = document.createElement('button');
  d.style.cssText = 'position:fixed;inset:0;z-index:8000;display:grid;place-items:center;background:#0b0716cc;padding:16px'; h.style.cssText = "max-width:420px;padding:22px 24px;border-radius:14px;background:#24143c;border:2px solid #e0a63a;color:#fff6e2;font:17px/1.5 'Be Vietnam Pro',system-ui,sans-serif;text-align:center"; p.style.margin = '0 0 16px'; p.textContent = 'Bạn được mời vào chơi chung ' + ten + ', phòng ' + m[2].toUpperCase() + '.'; const nut = 'min-height:50px;padding:10px 24px;border-radius:9px;font:inherit;font-weight:700;cursor:pointer;margin:4px;'; b.style.cssText = nut + 'border:0;background:#e9ab3c;color:#2a1408'; k.style.cssText = nut + 'border:1px solid #fff5;background:none;color:inherit'; b.textContent = 'Vào chơi'; k.textContent = 'Để sau'; k.onclick = () => d.remove();
  b.onclick = async () => { b.disabled = true; b.textContent = 'Đang tải…'; window.__choi = { g: m[1], ma: m[2] }; await window.moGame(m[1] === 'bs' ? 'bansung' : 'nongtrai'); d.remove(); }; h.append(p, b, k); d.append(h); document.body.append(d);
})();
document.addEventListener('click', e => { const n = e.target.closest('[data-game]'); if (n) window.moGame(n.dataset.game, n); });
