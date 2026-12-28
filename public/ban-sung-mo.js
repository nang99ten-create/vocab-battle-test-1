/* MỞ GAME BẮN SÚNG: chỉ khi bấm vào mới tải thư viện 3D và các tệp của game */
window.moBanSung = (function () {
  'use strict';
  const v = f => '/' + f + ((window.__bv || {})[f] ? '?v=' + window.__bv[f] : ''), js = f => new Promise((ok, loi) => { const s = document.createElement('script'); s.src = v(f); s.onload = ok; s.onerror = () => { s.remove(); loi(new Error(f)); }; document.head.append(s); }); let dang = 0;
  const css = () => { if (!document.querySelector('#bscss')) { const l = document.createElement('link'); l.id = 'bscss'; l.rel = 'stylesheet'; l.href = v('ban-sung.css'); document.head.append(l); return new Promise(ok => { l.onload = l.onerror = ok; }); } };
  return async nut => {
    if (dang) return; if (window.BanSung) return window.BanSung.mo(); dang = 1; const b = nut && nut.querySelector('b'), cu = b && b.textContent; if (b) b.textContent = 'Đang tải…';
    try { if (!window.T3) await js('ban-sung-3d.js'); if (!window.BSHinh) await js('ban-sung-hinh.js'); await Promise.all([window.BSMau || js('ban-sung-mau.js'), window.BSAm || js('ban-sung-am.js'), css()]); await js('ban-sung.js'); if (b) b.textContent = cu; dang = 0; await window.BanSung.mo(); } catch (e) { console.error(e); dang = 0; if (b) { b.textContent = 'Chưa tải được, bấm lại'; setTimeout(() => { b.textContent = cu; }, 3000); } }
  };
})();
document.addEventListener('click', e => { const n = e.target.closest('[data-bansung]'); if (n) window.moBanSung(n); });
