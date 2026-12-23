/* BỎ QUA VÀ HỌC VƯỢT trong Tự học.
 * - Bỏ qua bảng chữ hoặc phát âm: hỏi lại một lần rồi cho qua, lúc nào muốn học lại thì vào Luyện tập.
 * - Học vượt: chọn muốn vượt tới chủ đề nào (hoặc cả cấp), làm bài kiểm tra trên đúng phần đó, đúng từ 90% thì mọi từ và mẫu trong phần đó tính là đã học. */
window.HocVuot = (function () {
  'use strict';
  const N = window.__nha, { el, nut } = N, TH = window.__th, T = window.TuHoc, K = window.KyNang, TR = window.TraTu, P = K.P, xao = TH.xao, TOI = 50;    // phần muốn vượt có nhiều hơn 50 mục thì lấy 50 mục rải đều
  function boQua() {
    const ja = TH.H.lang === 'ja'; TH.hop(d => {
      const h = el('div', 'hang'); d.append(el('h2', '', ja ? 'Bỏ qua bảng chữ?' : 'Bỏ qua phát âm?'), el('p', '', ja ? 'Bạn chắc là đã đọc được Hiragana và Katakana chưa? Bài học từ sẽ hiện chữ Nhật ngay từ câu đầu tiên.' : 'Bạn chắc là đã đọc được pinyin và phân biệt được 4 thanh chưa? Sai thanh là sang nghĩa khác.'), el('p', 'nho', 'Đổi ý thì vào Luyện tập, mục Bắt đầu, để học lại lúc nào cũng được.'));
      h.append(nut('Chắc rồi, bỏ qua', false, () => { TH.sk({ k: 'bo', b: 1 }); $('#dTh').close(); TH.ve('nay'); scrollTo(0, 0); }, 'nut chinh'), nut('Chưa, để mình học', false, () => { $('#dTh').close(); K.dsBai(); }, 'nut')); d.append(h);
    });
  }
  /* Các chủ đề còn từ chưa học, theo đúng thứ tự lộ trình */
  function chang() {
    const H = TH.H, s = TH.lay(), o = []; for (const m of H.w0) { const w = H.W.get(m); if (s.m[m]) continue; const c = o[o.length - 1]; if (c && c.t === w.t) c.m.push(m); else { const cu = o.find(x => x.t === w.t); if (cu) cu.m.push(m); else o.push({ t: w.t, m: [m] }); } } return o;
  }
  function mo() {
    K.man('Học vượt', ['Về Hôm nay', () => TH.ve('nay')]); const H = TH.H, C = N.cap(H.k), s = TH.lay(), D = chang(), g = H.g0.filter(m => !s.m[m]), ten = C.ten; let chon = 0;
    P.append(el('h2', '', 'Bạn muốn vượt tới đâu?'), el('p', 'knghi', 'Chọn chủ đề cuối cùng bạn đã biết. Làm đúng từ 90% bài kiểm tra thì mọi thứ tới đó được tính là đã học, và vẫn có lịch ôn để không quên.'));
    const o = el('div', 'knds vuotds'), tt = el('p', 'vis'), b = nut('Làm bài kiểm tra', false, () => thi(chon < D.length ? D.slice(0, chon + 1).flatMap(x => x.m) : [...D.flatMap(x => x.m), ...g], chon >= D.length, chon < D.length ? D[chon].t : ten), 'nut chinh to'), soCau = n => Math.min(TOI, n);
    const v = () => { [...o.children].forEach((x, i) => { x.classList.toggle('trong', i <= chon); x.setAttribute('aria-pressed', i === chon); }); const het = chon >= D.length, n = D.slice(0, chon + 1).reduce((a, x) => a + x.m.length, 0) + (het ? g.length : 0); tt.textContent = (het ? 'Cả ' + ten + ': ' : 'Tới "' + D[chon].t + '": ') + n.toLocaleString('vi') + (het ? ' từ và mẫu' : ' từ') + '. Bài kiểm tra ' + soCau(n) + ' câu, được sai tối đa ' + saiDuoc(soCau(n)) + ' câu.'; };
    let cong = 0; D.forEach((x, i) => { cong += x.m.length; const c = nut('', false, () => { chon = i; v(); }, 'knbai'); c.append(el('span', '', x.t), el('i', '', cong.toLocaleString('vi') + ' từ')); o.append(c); }); { const c = nut('', false, () => { chon = D.length; v(); }, 'knbai'); c.append(el('span', '', 'Cả cấp độ ' + ten), el('i', '', 'từ và ngữ pháp')); o.append(c); } if (!D.length) chon = 0; v(); P.append(o, tt, b);
  }
  const saiDuoc = n => Math.floor(n * (1 - T.DAT) + 1e-9);
  /* Rải đều trên cả phần muốn vượt, không bỏ sót chủ đề nào; ngữ pháp chiếm khoảng 1/4 khi vượt cả cấp */
  function boc(ds) { if (ds.length <= TOI) return xao(ds); const G = ds.filter(m => m[0] === 'g'), W = ds.filter(m => m[0] === 't'), lay = (A, n) => Array.from({ length: Math.min(n, A.length) }, (_, i) => A[Math.floor((i + Math.random()) * A.length / Math.min(n, A.length))]), ng = Math.min(G.length, Math.round(TOI / 4)); return xao([...lay(W, TOI - ng), ...lay(G, ng)]); }
  function thi(ds, caCap, ten) {
    const H = TH.H, Q = boc(ds), n = Q.length, cho = saiDuoc(n), sai = []; let j = 0, d = 0;
    const cau = () => {
      K.man('Kiểm tra học vượt'); document.body.classList.add('dangthi'); const m = Q[j], w = H.W.get(m), g = H.G.get(m); K.thanh(j, n, 'Sai ' + sai.length + '/' + cho); const O = el('div', 'thq'); P.append(O); let q;
      if (w) { const kn = ['n', 'c', ...(TH.khuyet(w) ? ['k'] : [])][Math.floor(Math.random() * (TH.khuyet(w) ? 3 : 2))]; q = TH.hoi(m, kn); O.append(el('h2', '', { n: 'Từ này nghĩa là gì?', c: 'Từ nào có nghĩa này?', k: 'Chọn từ điền vào chỗ trống' }[kn])); if (kn === 'k') { const c = el('p', 'cauvd'); c.lang = H.lang; if (H.lang === 'en') c.textContent = TH.khuyet(w); else veCau(c, TH.khuyet(w)); O.append(c, el('p', 'nho', TH.nghiaKhuyet(w))); } else { const b = el('div', 'thchu'); b.append(K.chu(kn === 'n' ? w.w : w.n, '', kn === 'n' ? H.lang : 'vi')); O.append(b); } K.dapAn(O, q.o.map(x => ({ t: kn === 'n' ? x.n : x.w, dung: x.dung })), kn === 'n' ? 'vi' : H.lang, sau); }
      else { q = TH.hoi(m, 'm'); O.append(el('h2', '', 'Mẫu này dùng khi nào?')); const b = el('div', 'thchu'); b.append(K.chu(g.ten)); O.append(b); K.dapAn(O, q.o.map(x => ({ t: x.n, dung: x.dung })), 'vi', sau); }
      const kb = nut('Không biết', false, () => { [...O.querySelectorAll('.opt')].forEach((b, i) => { b.disabled = true; if (q.o[i].dung) b.classList.add('ok'); }); sau(false); }, 'nut knkb'); O.append(kb);
      function sau(ok) { kb.remove(); if (ok) d++; else sai.push(m); if (sai.length > cho) return setTimeout(truot, 1000); setTimeout(() => { if (++j < n) cau(); else dat(); }, ok ? 300 : 1100); }
    };
    const dat = () => {
      document.body.classList.remove('dangthi');
      for (let i = 0; i < ds.length; i += 100) TH.sk({ k: 'vuot', ds: ds.slice(i, i + 100), i }); for (const m of ds) if (m[0] === 't') { N.ghiTu(H.k, m.slice(1), true); N.ghiTu(H.k, m.slice(1), true); } const nv = K.luuDiem('', 0, d, n), KH = N.KHO, sauCap = KH[KH.findIndex(x => x.k === H.k) + 1], len = caCap && sauCap && sauCap.k.slice(0, 2) === H.lang; TH.chotBai(); SFX.ok();
      K.ketQua(d, n, ['Đạt rồi. Bạn đã vượt qua ' + ds.length.toLocaleString('vi') + ' mục' + (caCap ? ' của ' + ten + '.' : ', tới hết "' + ten + '".'), 'Các từ này sẽ được hỏi lại rải rác trong 30 ngày tới.'], nv, [...(len ? [['Học ' + sauCap.ten, () => TH.mo(sauCap.k)]] : []), ['Học tiếp', () => TH.ve('nay')], ['Vượt tiếp', mo]]);
    };
    const truot = () => {
      document.body.classList.remove('dangthi');
      K.ketQua(d, j + 1, ['Chưa đạt 90%. Phần này vẫn còn từ bạn chưa chắc, học theo lộ trình sẽ nhanh hơn.'], [], [['Học theo lộ trình', () => TH.ve('nay')], ['Chọn phần ngắn hơn', mo]]); const u = el('div', 'thso'); P.append(el('h3', '', 'Những mục bạn trả lời sai'), u);
      for (const m of sai) { const w = H.W.get(m), g = H.G.get(m), x = el('div', 'dg'), b = el('b', '', w ? w.w : g.ten); b.lang = H.lang; x.append(b, el('span', '', w ? w.n : g.c[0].d), el('i', '', w && H.lang !== 'en' ? w.r : '')); u.append(x); }
    }; cau();
  }
  return { boQua, mo, thi, boc, saiDuoc };
})();
