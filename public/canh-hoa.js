/* CÁNH HOA ANH ĐÀO RƠI, vẽ bằng code. Dùng cho đấu từ vựng (lớp canvas riêng nằm sau nhân vật) và đối kháng (vẽ thẳng vào sân, trước khi vẽ nhân vật).
 * Mỗi cánh: rơi chậm, đung đưa theo gió, lật mặt như cánh hoa thật. co = cỡ cánh so với chiều cao sân. */
(function () {
  'use strict';
  const N = 26, co = .062, MAU = [['#fff0f6', '#ffc4dc', '#f48bb8'], ['#ffe6f0', '#ffb3d1', '#ec74a8'], ['#fff7fa', '#ffd6e6', '#f7a3c6']];
  const anh = [];
  function canh(m) {                                   // 1 cánh hoa: thon ở cuống, có khía ở đầu
    const c = document.createElement('canvas'); c.width = c.height = 96; const g = c.getContext('2d'); g.translate(48, 48);
    const p = new Path2D('M0 42C-30 24 -38 -10 -20 -36C-14 -44 -6 -40 0 -30C6 -40 14 -44 20 -36C38 -10 30 24 0 42Z'), l = g.createLinearGradient(0, -42, 0, 42);
    l.addColorStop(0, m[0]); l.addColorStop(.55, m[1]); l.addColorStop(1, m[2]); g.fillStyle = l; g.shadowColor = '#c2457a66'; g.shadowBlur = 5; g.fill(p); g.shadowBlur = 0;
    g.strokeStyle = m[2] + '99'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(0, 38); g.quadraticCurveTo(-3, 6, 0, -24); g.moveTo(0, 34); g.quadraticCurveTo(-14, 10, -17, -20); g.moveTo(0, 34); g.quadraticCurveTo(14, 10, 17, -20); g.stroke(); return c;
  }
  const so = (i, k) => { const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); };
  const H = Array.from({ length: N }, (_, i) => ({ x: so(i, 1), y: so(i, 2), z: .55 + so(i, 3) * .75, v: .045 + so(i, 4) * .05, l: .02 + so(i, 5) * .035, w: .5 + so(i, 6) * .8, q: so(i, 7) * 6.28, r: (so(i, 8) - .5) * 1.6, m: i % 3 }));
  /* vẽ mọi cánh ở giây t vào khung (x, y, w, h) */
  function ve(g, x, y, w, h, t) {
    if (!anh.length) MAU.forEach(m => anh.push(canh(m)));
    for (const c of H) {
      const s = h * co * c.z, ty = (c.y + t * c.v * (.6 + c.z * .5)) % 1.16 - .08, tx = ((c.x + t * c.l + Math.sin(t * c.w + c.q) * .018) % 1.12 + 1.12) % 1.12 - .06, lat = Math.cos(t * c.w * 1.7 + c.q);
      g.save(); g.translate(x + tx * w, y + ty * h); g.rotate(c.q + t * c.r * .6 + Math.sin(t * c.w) * .4); g.scale(1, .35 + .65 * Math.abs(lat)); g.globalAlpha = lat < 0 ? .8 : .96; g.drawImage(anh[c.m], -s / 2, -s / 2, s, s); g.restore();
    }
  }
  /* lớp canvas cho sân đấu từ vựng: 30 hình/giây, tự nghỉ khi sân bị ẩn hoặc máy đặt giảm chuyển động */
  function lop(cha) {
    const c = document.createElement('canvas'), g = c.getContext('2d'); c.className = 'canhhoa'; c.setAttribute('aria-hidden', 'true'); cha.prepend(c); let cu = 0, on = false; const it = window.matchMedia && matchMedia('(prefers-reduced-motion:reduce)').matches;
    const chay = n => { if (!on) return; requestAnimationFrame(chay); if (n - cu < 32 || document.hidden) return; cu = n; const w = c.clientWidth, h = c.clientHeight; if (!w) return; const k = matchMedia('(pointer:coarse)').matches ? 1 : Math.min(1.5, devicePixelRatio || 1), W = Math.round(w * k); if (c.width !== W) { c.width = W; c.height = Math.round(h * k); } g.clearRect(0, 0, c.width, c.height); ve(g, 0, 0, c.width, c.height, it ? 0 : n / 1000); };
    return b => { c.style.display = b ? 'block' : 'none'; if (b && !on) { on = true; requestAnimationFrame(chay); } else if (!b) on = false; };
  }
  window.CanhHoa = { ve, lop };
})();
