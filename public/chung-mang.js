/* ĐƯỜNG TRUYỀN CHƠI CHUNG cho Đêm Săn Quỷ và Nông trại (máy chủ: choi-chung.js). Chủ phòng là ghế số 0.
 * ChungMang.nghe({ phong(P, cu), tin(tu, d), het(loi) }); tao(g, ten), vao(ma, g, ten) trả Promise; gui(d, den); roi(). Rớt mạng thì tự vào lại đúng ghế. */
window.ChungMang = (function () {
  'use strict'; const K = typeof S !== 'undefined' && S && S.emit ? S : null; let P = null, N = {}, doi = null, da = 0;
  const xong = (e, x) => { if (!doi) return; const d = doi; doi = null; clearTimeout(d.h); e ? d.loi(new Error(e)) : d.ok(x); };
  const het = x => { const co = !!P; P = null; if (co && N.het) N.het(x); };
  function gan() {
    if (da || !K) return; da = 1;
    K.on('cc:vaoroi', d => { const lai = P && P.ma === d.ma; P = { ma: d.ma, g: d.g, me: d.me, khoa: d.khoa, p: d.p, ten: P && P.ten }; if (lai) { if (N.lai) N.lai(P); } else xong(null, P); });
    K.on('cc:phong', d => { if (!P || d.ma !== P.ma) return; const cu = P.p; P.p = d.p; if (N.phong) N.phong(P, cu); });
    K.on('cc:g', m => { if (P && N.tin && m) N.tin(m.t, m.d); }); K.on('cc:loi', x => { if (doi) xong(x); else het(x); }); K.on('cc:het', het);
    K.on('connect', () => { if (P) K.emit('cc:vao', { ma: P.ma, g: P.g, khoa: P.khoa, ten: P.ten }); });
  }
  const xin = (e, d) => new Promise((ok, loi) => { gan(); if (!K) return loi(new Error('Máy chưa nối được với máy chủ.')); if (doi) xong('Đã hủy'); doi = { ok: x => { x.ten = d.ten; ok(x); }, loi, h: setTimeout(() => xong('Máy chủ chưa trả lời. Kiểm tra mạng rồi thử lại nhé.'), 9000) }; K.emit(e, d); });
  return {
    get P() { return P; }, nghe(x) { N = x; gan(); }, tao: (g, ten) => xin('cc:tao', { g, ten }), vao: (ma, g, ten) => xin('cc:vao', { ma: String(ma).trim().toLowerCase(), g, ten }), gui(d, den) { if (P && K && K.connected) K.emit('cc:g', den == null ? { d } : { d, den }); }, duoi: so => K.emit('cc:duoi', { so }),
    roi() { if (P) { P = null; K.emit('cc:roi'); } }, link: P9 => location.origin + '/?choi=' + P9.g + '-' + P9.ma,
    async moi(P9, ten) { const u = this.link(P9), t = 'Vào ' + ten + ' chơi chung với mình nhé, mã phòng ' + P9.ma.toUpperCase(); if (navigator.share && matchMedia('(pointer:coarse)').matches) { try { await navigator.share({ text: t, url: u }); return ''; } catch (e) { if (e && e.name === 'AbortError') return ''; } } try { await navigator.clipboard.writeText(t + ': ' + u); return 'Đã chép lời mời, dán vào tin nhắn gửi bạn nhé'; } catch (e) { return u; } }
  };
})();
