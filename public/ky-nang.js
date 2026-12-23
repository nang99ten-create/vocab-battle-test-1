/* TAB LUYỆN TẬP trong Tự học: học đọc từ số 0 (Kana, âm tiếng Anh; pinyin nằm ở phat-am.js), điền từ vào câu, nghe rồi xếp câu, nói theo, hội thoại, đo trình độ.
 * Dữ liệu: public/hoc/nen-*.json, ht-*.json, net-kana.json (tạo bằng tools/xay-hoc/nen.py từ data/nen-tang, data/hoi-thoai).
 * Điểm từng bài lưu chung với các bài khác trong hồ sơ: hs.hoc['ja-nt'] = bài học đọc, hs.hoc['ja-ht'] = hội thoại. */
window.KyNang = (function () {
  'use strict';
  const N = window.__nha, { el, nut, doc, ghi, NG } = N, TH = window.__th, T = window.TuHoc, TR = window.TraTu, P = $('#thv'), xao = TH.xao;
  const lang = () => TH.H.lang, ten = { ja: 'Bảng chữ Hiragana, Katakana', zh: 'Phát âm pinyin và 4 thanh', en: 'Âm tiếng Anh dễ nhầm' };
  let lan = 0;                                          // tăng mỗi khi đổi màn hình: việc đang chờ của màn cũ tự bỏ
  const dang = x => x === lan, chu = (t, c, l) => { const e = el('b', c, t); e.lang = l || lang(); return e; };

  /* ---------- giọng đọc, chờ đọc xong mới đi tiếp ---------- */
  let giu = null;
  function noi(s, { cham = 0, cao = 1 } = {}) {
    return new Promise(ok => {
      try {
        const l = lang(), G = GIONG[l], V = speechSynthesis.getVoices(), v = V.find(v => G[1].test(v.lang) && G[2].test(v.name)) || V.find(v => G[1].test(v.lang)) || V.find(v => G[3].test(v.lang));
        if (!v && V.length && l !== 'en') { bao('Máy này chưa có giọng đọc ' + G[4] + '. Cài thêm giọng trong phần Chuyển văn bản thành giọng nói của máy nhé.'); return ok(false); }
        speechSynthesis.cancel(); const u = giu = new SpeechSynthesisUtterance(s), r = cham || (l === 'en' ? .85 : .8); u.lang = v ? v.lang.replace('_', '-') : G[0]; if (v) u.voice = v; u.rate = r; u.pitch = cao; u.volume = Math.max(vol, .12);
        const h = setTimeout(() => ok(true), 1500 + s.length * (l === 'en' ? 110 : 380) / r); u.onend = u.onerror = () => { clearTimeout(h); ok(true); }; speechSynthesis.speak(u);
      } catch (_) { ok(false); }
    });
  }
  const im = () => { try { speechSynthesis.cancel(); } catch (_) { /* máy không có giọng đọc */ } };
  const bao = t => { const e = $('#knbao'); if (e) e.textContent = t; };
  const nutNghe = (s, t, o) => nut(t || 'Nghe', false, () => noi(s, o), 'nut');

  /* ---------- romaji cho người chưa thuộc Kana ---------- */
  const KA = {}; 'あa いi うu えe おo かka きki くku けke こko さsa しshi すsu せse そso たta ちchi つtsu てte とto なna にni ぬnu ねne のno はha ひhi ふfu へhe ほho まma みmi むmu めme もmo やya ゆyu よyo らra りri るru れre ろro わwa をo んn がga ぎgi ぐgu げge ごgo ざza じji ずzu ぜze ぞzo だda ぢji づzu でde どdo ばba びbi ぶbu べbe ぼbo ぱpa ぴpi ぷpu ぺpe ぽpo ゔvu'.split(' ').forEach(x => { KA[x[0]] = x.slice(1); });
  const NH = { ゃ: 'ya', ゅ: 'yu', ょ: 'yo', ぁ: 'a', ぃ: 'i', ぅ: 'u', ぇ: 'e', ぉ: 'o' };
  function romaji(k) {
    let o = '', doi = 0; for (const c0 of k.replace(/(こんにち|こんばん|で)は/g, '$1わ')) {
      const c = c0 >= 'ァ' && c0 <= 'ヶ' ? String.fromCharCode(c0.charCodeAt(0) - 96) : c0; if (c === 'っ') { doi = 1; continue; } if (c === 'ー') { o += (o.match(/[aiueo]$/) || [''])[0]; continue; }
      if (NH[c]) { const y = NH[c]; o = y[0] === 'y' ? (/(sh|ch|j)i$/.test(o) ? o.slice(0, -1) + y[1] : o.replace(/i$/, '') + y) : /[aiueo]$/.test(o) ? (/(^|[aiueon])u$/.test(o) ? o.slice(0, -1) + 'w' : o.slice(0, -1)) + y : o + y; continue; }
      let r = KA[c]; if (!r) { o += c0; continue; } if (doi) { r = (r[0] === 'c' ? 't' : r[0]) + r; doi = 0; } o += r;
    } return o;
  }
  const soBai = l => Object.values(N.hs.hoc[l + '-nt'] || {}).filter(x => x >= 60).length;
  const canNen = () => { const H = TH.H; return !!H && H.k === 'ja-n5' && soBai('ja') < 9 && !TH.lay().bo; };   // tiếng Trung có lời nhắc riêng trong tu-hoc-ui.js
  const bat = () => { const x = doc('thro', null); return lang() === 'ja' && (x === null ? canNen() : !!x); };
  const ro = k => (TH.H && lang() === 'ja' && /^[ぁ-ゖァ-ヺー～〜]+$/.test(k) && bat() ? romaji(k) : '');
  const nutRo = (O, lai) => { if (lang() === 'ja') O.append(nut(bat() ? 'Ẩn romaji' : 'Hiện romaji', false, () => { ghi('thro', bat() ? 0 : 1); lai(); }, 'chu')); };
  /* Ở màn Hôm nay: người mới tinh thì nhắc học đọc trước */
  function nhac(O) {
    if (!canNen()) return; const d = el('div', 'knnhac'), h = el('div', 'hang');
    d.append(el('b', '', 'Chưa đọc được Hiragana?'), el('p', '', 'Học bảng chữ trước, mỗi hàng khoảng 5 phút. Đọc được rồi thì nhớ từ mới nhanh hơn nhiều.'));
    h.append(nut(soBai('ja') ? 'Học tiếp bảng chữ' : 'Học bảng chữ trước', false, () => { TH.ve('kn'); dsBai(); }, 'nut chinh'), nut('Bỏ qua bảng chữ', false, () => window.HocVuot.boQua(), 'nut')); d.append(h); O.append(d);
  }
  /* Học xong bài hôm nay thì gợi ý đúng một bài luyện, mỗi ngày một kiểu */
  function goiY(O) {
    const D = [['Nói theo', 'Đọc to 12 câu, máy chỉ ra từ chưa rõ.', () => luyenCau('p')], ['Nghe rồi xếp câu', 'Luyện tai với câu bạn vừa học.', () => luyenCau('e')], ['Hội thoại', 'Nghe một đoạn ngắn rồi nhập vai.', dsHoi], ['Điền từ vào câu', 'Dùng từ đã học trong câu thật.', dienTu]], x = D[Math.floor(Date.parse(N.homNay()) / 864e5) % D.length], d = el('div', 'knnhac'), h = el('div', 'hang');
    d.append(el('b', '', 'Còn 5 phút? Luyện thêm: ' + x[0]), el('p', '', x[1])); h.append(nut('Luyện ngay', false, () => { TH.ve('kn'); x[2](); }, 'nut chinh')); d.append(h); O.append(d);
  }

  /* ---------- khung chung ---------- */
  function man(tieu, sau) {                             // mở 1 màn con, ẩn thanh điều hướng
    im(); lan++; dungMic(); P.classList.add('kn'); P.textContent = ''; $('#thtab').hidden = $('#thng').hidden = true; $('#thdb').textContent = ''; TH.dangLam(1); $('#tht').textContent = tieu; scrollTo(0, 0); if (sau) P.append(nut(sau[0], false, sau[1], 'chu')); return lan;
  }
  const tai = async f => { const x = lan; P.append(el('p', 'nho', 'Đang tải…')); try { const D = await TR.tai(f); if (!dang(x)) return null; P.lastChild.remove(); return D; } catch (_) { if (dang(x)) { P.lastChild.textContent = 'Chưa tải được bài. Kiểm tra mạng rồi mở lại nhé.'; } return null; } };
  const thanh = (i, n, t) => { const m = el('div', 'meta'), b = el('div', 'pbar'), s = el('i'); m.append(el('span', '', 'Câu ' + Math.min(i + 1, n) + ' / ' + n), el('span', '', t || '')); s.style.width = i / n * 100 + '%'; b.append(s); P.append(m, b); };
  function luuDiem(k, i, d, n) {                        // cộng điểm, nhiệm vụ, điểm danh như các bài khác
    const hs = N.hs, pt = n ? Math.round(d / n * 100) : 0; if (k) { const h = hs.hoc[k] = hs.hoc[k] || {}; h[i] = Math.max(h[i] || 0, pt); } hs.cau += n; hs.dung += d; const x = N.tang({ dung: d, bai: k && N.sao(pt) >= 2 ? 1 : 0 }); N.luu(); N.diemDanh(true); return x;
  }
  function ketQua(d, n, dong, nv, nutDs) {
    im(); lan++; P.textContent = ''; $('#tht').textContent = 'Xong bài'; const o = el('div', 'thuong'); o.append(el('div', 'big2', d + ' / ' + n), el('p', '', 'đúng ngay lần đầu')); for (const t of dong) o.append(el('p', '', t)); for (const x of nv) o.append(el('p', 'vang', 'Nhiệm vụ xong: ' + x)); P.append(o); const h = el('div', 'hang giua'); nutDs.forEach(([t, f], i) => h.append(nut(t, false, f, i ? 'nut' : 'nut chinh'))); P.append(h); scrollTo(0, 0);
  }
  /* 4 đáp án dùng chung. xong(đúng, đáp án đã chọn) */
  function dapAn(O, ds, l, xong) {
    const o = el('div', 'opts'); let khoa = 0; ds.forEach((x, i) => { const b = el('button', 'opt'), s = el('span', '', x.t); b.type = 'button'; s.lang = l; b.append(el('b', '', i + 1), s); b.onclick = () => { if (khoa) return; khoa = 1; [...o.children].forEach((c, j) => { c.disabled = true; if (ds[j].dung) c.classList.add('ok'); else if (c === b) c.classList.add('no'); }); (x.dung ? SFX.ok : SFX.bad)(); xong(!!x.dung, x); }; o.append(b); }); O.append(o);
  }
  addEventListener('keydown', e => { if (TH.p || e.ctrlKey || e.metaKey || e.altKey || !/^[1-4]$/.test(e.key) || /INPUT|TEXTAREA|SELECT/.test(e.target.tagName) || document.querySelector('dialog[open]')) return; const b = document.querySelectorAll('#thv.kn .opt')[e.key - 1]; if (b && !b.disabled) b.click(); });

  /* ---------- màn chính của tab: chia nhóm theo thứ tự nên học ---------- */
  function ve() {
    lan++; P.classList.remove('kn'); const H = TH.H, l = H.lang, s = TH.lay(), C = N.cap(H.k), D = N.hs.hoc, zh = l === 'zh', ntXong = zh ? (s.pa || []).filter(i => i < window.PhatAm.SO).length : soBai(l), dau = l === 'ja' ? 24 : zh ? window.PhatAm.SO : 14, ht = 0;
    const nhom = (t, m) => P.append(el('h2', 'knnhom', t), el('p', 'nho', m)), muc = (t, m, b, f, tt) => { const d = el('div', 'knmuc'), a = el('div'); a.append(el('h3', '', t), el('p', '', m)); if (tt) a.append(el('small', '', tt)); d.append(a, nut(b, false, f, 'nut')); P.append(d); };
    const da = Object.keys(s.m).filter(k => k[0] === 't').length;
    nhom('Bắt đầu', 'Dành cho người mới, hoặc chưa biết nên học cấp nào.');
    muc(ten[l], { ja: 'Mẹo nhớ, nghe, nhận mặt chữ, tập viết từng hàng.', zh: 'Bốn thanh, âm bật hơi, âm cong lưỡi.', en: 'Từng cặp âm hay lẫn, đuôi ed, đuôi s, trọng âm.' }[l], ntXong ? 'Học tiếp' : 'Bắt đầu', dsBai, 'Xong ' + ntXong + '/' + dau + ' bài');
    if (zh) muc('Luyện phát âm', 'Nghe chọn thanh, 22 cặp âm dễ nhầm, gõ pinyin, đọc to, bảng pinyin có tiếng.', 'Luyện', () => window.LuyenAm.ve());
    muc('Đo trình độ', 'Khoảng 3 phút, để biết nên bắt đầu từ cấp nào.', 'Đo', doTrinh);
    const BT = window.BaiTap, cl = BT.chuaLam().length, th = T.canThi(s, H.B); nhom('Bài tập của bạn', 'Làm bằng đúng những gì vừa học.');
    muc('Bài tập theo bài', 'Hoàn thành câu theo từ gợi ý, dịch câu tiếng Việt.', 'Chọn bài', BT.ds, cl ? 'Còn ' + cl + ' bài chưa làm' : ''); if (th >= 0) muc('Bài kiểm tra', 'Bài ' + (th * T.KHOI + 1) + ' đến ' + Math.min(H.B.length, (th + 1) * T.KHOI) + ', đúng từ ' + T.QUA + '% để học tiếp.', 'Làm', () => BT.thi(th));
    nhom('Dùng từ trong câu', da >= 5 ? 'Câu lấy từ ' + da + ' từ bạn đã học ở ' + C.ten + ', thêm tối đa 2 câu nâng cao có ghi nghĩa từ lạ.' : 'Học thêm vài bài thì có nhiều câu hơn. Chỉ dùng từ bạn đã học.');
    muc('Điền từ vào câu', 'Chọn đúng từ cho chỗ trống.', 'Luyện', dienTu);
    muc('Nghe rồi xếp câu', 'Nghe cả câu, xếp lại các từ đúng thứ tự.', 'Luyện', () => luyenCau('e'));
    nhom('Nghe và nói', 'Nên có tai nghe và micro.');
    muc('Nói theo', 'Nghe mẫu, nói lại, máy chỉ ra từ nào chưa rõ.', 'Luyện', () => luyenCau('p'));
    const so = H.B.length, xg = k => 'Đã làm ' + Object.keys(diemCua(k)).length + '/' + so + ' bài', na = baiNay() + 1; muc('Hội thoại', so + ' đoạn, mỗi bài học một đoạn. Nghe, trả lời câu hỏi, rồi nhập vai.', 'Chọn bài', dsHoi, xg('ht'));
    muc('Trò chuyện với Tiểu Khô Lâu', so + ' cuộc, mỗi bài học một cuộc, dùng từ của bài đó. Tiểu Khô Lâu sửa lỗi từng câu.', 'Chọn bài', () => window.TroChuyen.ds(), xg('tc'));
    nhom('Đọc', 'Chạm vào từ chưa biết để xem nghĩa.');
    muc('Bài đọc', so + ' bài, mỗi bài học một bài. Cấp thấp đọc câu lẻ, cấp cao đọc đoạn văn.', 'Chọn bài', dsTruyen, xg('tr'));
    const x7 = lan; for (const k of ['ht', 'tr']) if (N.hs.hoc[l + '-' + k] && !N.hs.hoc[khoa(k)]) TR.tai(khoa(k)).then(B => { if (chuyenDiem(k, B) && dang(x7)) TH.ve('kn'); }).catch(() => { });
  }

  /* Màn Hôm nay: ba bài luyện đi kèm bài học của hôm nay */
  function kemBai(O) {
    const i = baiNay(), d = el('div', 'knnhac kem'), h = el('div', 'hang'); d.append(el('b', '', 'Luyện thêm bài ' + (i + 1)), el('p', '', 'Một đoạn hội thoại, một bài đọc và một cuộc trò chuyện dùng từ của bài này.'));
    for (const [t, k, f] of [['Hội thoại', 'ht', () => hoiThoai(i)], ['Đọc', 'tr', () => truyen(i)], ['Trò chuyện', 'tc', () => window.TroChuyen.choi(i)]]) { const p = diemCua(k)[i]; h.append(nut(t + (p != null ? ' (' + p + '%)' : ''), false, () => { TH.ve('kn'); f(); }, 'nut')); } d.append(h); O.append(d);
  }
  /* ==================== 1. HỌC ĐỌC TỪ SỐ 0 ==================== */
  async function dsBai() {
    const l = lang(); man('Học đọc'); if (l === 'zh') return dsPhatAm(); const B = await tai('nen-' + l); if (!B) return; const D = N.hs.hoc[l + '-nt'] || {}, tiep = B.findIndex((_, i) => !(D[i] >= 60));
    P.append(el('h2', '', ten[l]), el('p', 'nho', 'Đúng từ 60% là xong bài. Bạn vẫn mở được bài bất kỳ.')); const o = el('div', 'knds');
    B.forEach((b, i) => { const x = nut('', false, () => bai(i), 'knbai' + (i === tiep ? ' tiep1' : '')), t = el('span', '', b.t); x.removeAttribute('aria-pressed'); if (l !== 'en') t.lang = l; x.append(t, el('i', '', D[i] != null ? D[i] + '%' : i === tiep ? 'Học bài này' : '')); o.append(x); }); P.append(o);
  }
  /* Tiếng Trung: danh sách 9 bài phát âm, bài học nằm ở phat-am.js */
  function dsPhatAm() {
    const pa = window.PhatAm, da = TH.lay().pa || [], tiep = Array.from({ length: pa.SO }, (_, i) => i).find(i => !da.includes(i)), o = el('div', 'knds'); P.append(el('h2', '', ten.zh));
    for (let i = 0; i < pa.SO; i++) { const x = nut('', false, () => pa.hoc(i, n => TH.sk({ k: 'pa', n })), 'knbai' + (i === tiep ? ' tiep1' : '')); x.removeAttribute('aria-pressed'); x.append(el('span', '', 'Bài ' + (i + 1) + ': ' + pa.ten(i)), el('i', '', da.includes(i) ? 'Đã học' : i === tiep ? 'Học bài này' : '')); o.append(x); } P.append(o);
  }
  const cap2 = B => B.m.length === 2 && !/^(đọc|nhấn)/.test(B.m[0].k);                                    // bài tiếng Anh dạng cặp âm: sheep / ship
  function deNen(l, B, i) {
    const b = B[i], M = b.m, Q = [], hoc = x => ({ kieu: 'the', x }), truoc = B.slice(l === 'ja' && i >= 13 ? 13 : 0, i).flatMap(y => y.m);
    if (l === 'ja') {
      const it = M.length <= 6, khac = (x, f) => { const s = new Set([f(x)]), o = []; for (const y of [...xao(M), ...xao(truoc)]) if (!s.has(f(y)) && y.r !== x.r) { s.add(f(y)); o.push(y); if (o.length === 3) break; } return o; };
      const nhin = x => ({ kieu: 'chon', h: 'Chữ này đọc là gì?', to: x.k, nghe: x.k, l: 'en', ds: xao([{ t: x.r, dung: 1 }, ...khac(x, y => y.r).map(y => ({ t: y.r }))]), x }), tai1 = x => ({ kieu: 'chon', h: 'Nghe rồi chọn chữ', nghe: x.k, tu: 1, l: 'ja', ds: xao([{ t: x.k, dung: 1 }, ...khac(x, y => y.r).map(y => ({ t: y.k }))]), x });
      for (let j = 0; j < M.length; j += 5) { const n = M.slice(j, j + 5); n.forEach(x => Q.push(hoc(x))); xao(n).forEach((x, k) => Q.push(k % 2 ? tai1(x) : nhin(x))); if (it) xao(n).forEach((x, k) => Q.push(k % 2 ? nhin(x) : tai1(x))); }
      if (M[0].k.length === 1) xao(M).slice(0, 4).forEach(x => Q.push({ kieu: 've', x }));
      const biet = new Set([...truoc, ...M].flatMap(x => [...x.k]).concat('ー')), tu = [...truoc, ...M].filter(x => x.v[0][0].length > 1 && [...x.v[0][0]].every(c => biet.has(c))), moi = xao(tu.filter(x => M.includes(x))).concat(xao(tu)).filter((x, k, a) => a.findIndex(y => y.v[0][0] === x.v[0][0]) === k);
      if (moi.length > 5) moi.slice(0, 3).forEach(x => { const r = romaji(x.v[0][0]), s = xao(moi.filter(y => y !== x)).slice(0, 3).map(y => ({ t: romaji(y.v[0][0]) })); Q.push({ kieu: 'chon', h: 'Ghép lại đọc là gì?', to: x.v[0][0], nghe: x.v[0][0], l: 'en', ds: xao([{ t: r, dung: 1 }, ...s]), x, tu2: 1 }); });
    } else {
      M.forEach(x => Q.push(hoc(x))); const W = []; if (cap2(b)) M[0].v.forEach((_, j) => { for (const a of [0, 1]) if (M[0].v[j] && M[1].v[j]) W.push({ kieu: 'chon', h: 'Bạn nghe thấy từ nào?', nghe: M[a].v[j][0], tu: 1, l: 'en', ds: [0, 1].map(k => ({ t: M[k].v[j][0], dung: k === a })), x: M[a], w: M[a].v[j] }); });
      else M.forEach(x => x.v.forEach(w => W.push({ kieu: 'chon', h: /^nhấn/.test(x.k) ? 'Từ này nhấn vào âm nào?' : 'Đuôi của từ này đọc thế nào?', to: w[0], nghe: w[0], tu: 1, l: 'vi', ds: M.map(y => ({ t: y.k, dung: y === x })), x, w }))); Q.push(...xao(W));
    } return Q;
  }
  async function bai(i) {
    const l = lang(); man('Học đọc', ['Danh sách bài', dsBai]); const B = await tai('nen-' + l); if (!B) return; const b = B[i]; let net = null; if (l === 'ja') TR.tai('net-kana').then(x => { net = x; }).catch(() => { });
    const Q = deNen(l, B, i); let j = 0, d = 0, n = 0;
    P.append(el('h2', '', b.t), el('p', 'knghi', b.g)); P.append(nut('Bắt đầu', false, cau, 'nut chinh to')); if (l !== 'en') P.querySelector('h2').lang = l;
    const tiep = O => { const t = nut('Tiếp', false, () => { j++; cau(); }, 'nut chinh'); O.append(t); t.focus({ preventScroll: true }); return t; };
    const hoiLai = q => { if ((q.lai || 0) < 2) Q.splice(Math.min(Q.length, j + 4), 0, { ...q, lai: (q.lai || 0) + 1, ...(q.ds ? { ds: q.l === 'vi' || q.ds.length < 3 ? q.ds : xao(q.ds) } : {}) }); };
    function cau() {
      const m = man('Học đọc', ['Danh sách bài', dsBai]); if (j >= Q.length) { const nv = luuDiem(l + '-nt', i, d, n), pt = Math.round(d / n * 100); return ketQua(d, n, [pt >= 60 ? 'Xong bài "' + b.t + '".' : 'Cần đúng 60% để xong bài. Học lại một lượt nữa là nhớ thôi.'], nv, [...(pt >= 60 && B[i + 1] ? [['Bài tiếp theo', () => bai(i + 1)]] : [['Học lại', () => bai(i)]]), ['Danh sách bài', dsBai]]); }
      const q = Q[j], x = q.x; if (q.kieu === 've' && !(net && net[x.k])) { j++; return cau(); } thanh(j, Q.length, ''); const O = el('div', q.kieu === 'the' ? 'thethe knthe' : 'thq'); P.append(O);
      if (q.kieu === 'the') {
        const v = x.v[0], c = el('div', 'thchu'); c.append(chu(x.k, '', l === 'en' ? 'vi' : l)); if (x.r) c.append(el('span', '', x.r)); O.append(c, el('p', '', x.g));
        if (net && net[x.k]) { const k = el('canvas', 'knnet'); O.append(k); veNet(k, net[x.k], m); }
        const vd = el('div', 'knvd'); for (const w of x.v) { const r = nut('', false, () => noi(w[0]), 'manh'); r.removeAttribute('aria-pressed'); const a = chu(w[0]); r.append(a, el('span', '', (l === 'ja' ? romaji(w[0]) + ', ' : w[1] ? w[1] + ', ' : '') + w[2])); vd.append(r); } O.append(vd, el('p', 'loi', '')); O.lastChild.id = 'knbao';
        const h = el('div', 'hang'); P.append(h); tiep(h); if (l === 'ja') h.append(nutNghe(x.k, 'Nghe lại')); setTimeout(() => { if (dang(m)) noi(l === 'ja' ? x.k : v[0]); }, 250); return;
      }
      if (q.kieu === 've') return tapViet(O, x, net, m, (ok, xem) => { if (ok !== null) { n++; if (!xem) d++; } j++; cau(); });
      O.append(el('h2', '', q.h)); if (q.to) { const c = el('div', 'thchu'); c.append(chu(q.to)); O.append(c); } const a = el('div', 'hang giua'); if (q.tu) { a.append(nut('Nghe', false, () => noi(q.nghe), 'nut chinh'), nut('Nghe chậm', false, () => noi(q.nghe, { cham: .5 }), 'nut')); O.append(a); setTimeout(() => { if (dang(m)) noi(q.nghe); }, 300); }
      dapAn(O, q.ds, q.l, ok => {
        if (!q.lai) { n++; if (ok) d++; } if (!ok) hoiLai(q); const r = el('div', 'thkq ' + (ok ? 'dung' : 'sai')), w = q.w || x.v[0]; r.append(el('b', '', ok ? 'Đúng rồi' : 'Chưa đúng')); const c = el('div', 'thchu'); if (l === 'ja' && !q.tu2) { c.append(chu(x.k), el('span', '', x.r)); r.append(c, el('p', '', x.g)); } else { c.append(chu(w[0]), el('span', '', l === 'ja' ? romaji(w[0]) : w[1] || x.k)); r.append(c, el('p', '', w[2])); if (!ok) r.append(el('p', 'nho', x.k + ': ' + x.g)); }
        const h = el('div', 'hang'); r.append(h); tiep(h); h.append(nutNghe(q.nghe)); P.append(r); r.scrollIntoView({ block: 'nearest' }); if (!q.tu) noi(q.nghe);
      }); O.append(el('p', 'loi', '')); O.lastChild.id = 'knbao';
    }
  }
  /* Nét chữ chạy lần lượt theo đúng thứ tự viết */
  function veNet(c, s, m) {
    const g = c.getContext('2d'), L = window.VeChu.giai(s), W = c.width = c.height = 300, K = L.map(t => t.map(p => [W * (.08 + p[0] * .84), W * (.08 + p[1] * .84)])); c.setAttribute('role', 'img'); c.setAttribute('aria-label', 'Thứ tự nét, ' + L.length + ' nét. Bấm để xem lại'); let t0 = 0, het = 0; const nhip = 620, tinh = matchMedia('(prefers-reduced-motion:reduce)').matches;
    const net = (t, phan, mau, day) => { const n = Math.max(1, Math.round((t.length - 1) * phan)); g.strokeStyle = mau; g.lineWidth = day; g.lineCap = g.lineJoin = 'round'; g.beginPath(); g.moveTo(...t[0]); for (let i = 1; i <= n; i++) g.lineTo(...t[i]); g.stroke(); };
    const khung = now => { if (!dang(m)) return; t0 = t0 || now; const x = tinh ? 1e9 : (now - t0) / nhip; g.clearRect(0, 0, W, W); K.forEach(t => net(t, 1, '#4b3b62', 16)); K.forEach((t, i) => { if (x > i) net(t, Math.min(1, x - i), '#fff7e4', 16); }); K.forEach((t, i) => { if (x > i) { g.fillStyle = '#ffd98a'; g.font = '700 20px sans-serif'; g.fillText(i + 1, Math.max(2, t[0][0] - 24), Math.max(18, t[0][1] - 8)); } }); if (x < K.length) requestAnimationFrame(khung); else het = 1; };
    c.onclick = () => { if (het) { het = t0 = 0; requestAnimationFrame(khung); } }; requestAnimationFrame(khung);
  }
  const chia = {}, cungBo = (net, c) => { const h = c < 'ァ' ? 'h' : 'k'; return (chia[h] = chia[h] || Object.fromEntries(Object.entries(net).filter(([x]) => (x < 'ァ') === (h === 'h')))); };
  function tapViet(O, x, net, m, xong) {
    O.append(el('h2', '', 'Viết chữ đọc là "' + x.r + '"')); const B = window.OnTay.bang(O), tb = el('p', 'tbve'), h = el('div', 'cucu'), M = cungBo(net, x.k); let xem = 0, sai = 0; tb.setAttribute('role', 'status'); O.append(tb); setTimeout(() => { if (dang(m)) noi(x.k); }, 300);
    const kt = nut('Kiểm tra', false, () => { const v = B.net(); if (!v.length) { tb.textContent = 'Viết chữ vào ô ở trên đã nhé.'; return; } const r = window.VeChu.cham(M, x.k, v); if (r && r.muc) { SFX.ok(); B.mau(net[x.k], 'dung'); tb.textContent = r.muc > 1 ? 'Đúng rồi.' : 'Gần đúng, máy nhận ra chữ ' + x.k + '.'; h.textContent = ''; const t = nut('Tiếp', false, () => xong(1, xem || sai > 1), 'nut chinh'); h.append(t); t.focus({ preventScroll: true }); return; } SFX.bad(); sai++; const th = r && r.thieu.length && r.thieu.length < r.soNet; B.mau(net[x.k], 'thieu', th ? r.thieu : []); tb.textContent = 'Chưa giống. ' + (th ? 'Nét đỏ là nét còn thiếu hoặc lệch nhiều.' : 'Bấm Nét mẫu để viết theo.'); }, 'nut chinh');
    h.append(nut('Xóa', false, () => { B.xoa(); tb.textContent = ''; }, 'nut'), nut('Nét mẫu', false, () => { xem = 1; B.mau(net[x.k]); tb.textContent = 'Viết đè lên nét mờ, theo số thứ tự.'; }, 'nut'), kt); O.append(h, nut('Bỏ qua chữ này', false, () => xong(null), 'chu'));
  }

  /* ==================== 2. LUYỆN CÂU ==================== */
  const sach = w => w.replace(/[\s.,!?;:"“”。、，！？：；（）()「」『』…]/g, ''), manhCau = f => (lang() === 'en' ? f.split(' ').map(x => [x.replace(/^["“(]+|[.,!?;:"”)]+$/g, ''), '']) : window.TV.catTu(f)).filter(x => sach(x[0])), tron = f => window.TV.cauTron(f, lang());
  /* Các câu dùng được: câu giao tiếp, câu mẫu ngữ pháp và câu ví dụ của những gì đã học, và MỌI từ trong câu đều đã học. Thêm tối đa 2 câu vượt cấp (la: các từ chưa học trong câu) */
  const loc = (A, f, n) => { const du = [], cao = []; for (const x of A) { const la = TH.chuaBiet(f(x)); if (!la.length) { if (du.length < n) du.push(x); } else if (la.length < 3 && cao.length < 40) cao.push([la.length, x]); } cao.sort((a, b) => a[0] - b[0]); return [...du.slice(0, n - 2), ...cao.slice(0, 2).map(x => x[1])]; };
  const SO = 12, hopCau = f => { const n = manhCau(f).length; return n > 2 && n < 11; };
  function kho() {
    const H = TH.H, s = TH.lay(), ra = m => { const w = H.W.get(m), c = H.C.get(m), g = H.G.get(m); return (w ? (w.vd ? [[w.vd.f, w.vd.m]] : []) : c ? [[c.f, c.n]] : g ? g.c.map(x => [x.f, x.m]) : []).filter(x => hopCau(x[0])).map(([f, n]) => ({ m, f, n })); }, da = Object.keys(s.m).flatMap(ra), it = x => { const k = ((s.m[x.m] || [])[3] || {}), a = T.tiLe(k.e), b = T.tiLe(k.p); return a.n + b.n; };
    const O = [], co = new Set(), het = x => { if (co.has(x.f)) return false; co.add(x.f); return true; }; let D = loc(xao(da).sort((a, b) => it(a) - it(b)).filter(het), x => x.f, SO);
    if (!D.length) D = H.B.slice(0, 3).flatMap(b => [...b.s, ...b.w, ...b.g]).flatMap(ra).map(x => [TH.chuaBiet(x.f).length, x]).sort((a, b) => a[0] - b[0]).slice(0, 4).map(x => x[1]);   // chưa học gì: vài câu dễ nhất của 3 bài đầu, có ghi nghĩa
    return D;
  }
  async function dienTu() {
    const x9 = man('Điền từ vào câu', ['Về Luyện tập', () => TH.ve('kn')]); P.append(el('p', 'nho', 'Đang chọn câu…')); await TH.san(); if (!dang(x9)) return;
    const H = TH.H, s = TH.lay(), co = m => H.W.has(m) && TH.khuyet(H.W.get(m)), da = Object.keys(s.m).filter(co), ti = m => { const a = T.tiLe((s.m[m][3] || {}).k); return a.n ? a.d / a.n : -1; }, D = loc(xao(da).sort((a, b) => ti(a) - ti(b)), m => H.W.get(m).vd.f, 15);
    P.classList.remove('kn'); if (D.length) return TH.batDau({ kn: 'k', ds: D }); P.classList.add('kn'); P.lastChild.textContent = 'Bạn chưa học đủ từ để ghép thành câu. Học thêm 1, 2 bài mới rồi quay lại nhé.';
  }
  async function luyenCau(k) {
    const x9 = man(k === 'e' ? 'Xếp câu' : 'Nói theo', ['Về Luyện tập', () => TH.ve('kn')]); P.append(el('p', 'nho', 'Đang chọn câu…')); await TH.san(); if (!dang(x9)) return;
    const H = TH.H, D = kho(); if (!D.length) return; let j = 0, d = 0, n = 0; const t9 = k === 'e' ? 'Xếp câu' : 'Nói theo', ghi1 = (q, ok) => { if (q.lai) return; n++; if (ok) d++; TH.sk({ k: 'tl', m: q.m, s: k, src: 'luyen', d: ok ? 1 : 0 }); };
    const cau = () => {
      const m = man(t9); if (j >= D.length) { const nv = n ? luuDiem('', 0, d, n) : []; if (!n) return TH.ve('kn'); return ketQua(d, n, [], nv, [['Thêm ' + SO + ' câu', () => luyenCau(k)], ['Về Luyện tập', () => TH.ve('kn')]]); } thanh(j, D.length, N.cap(H.k).ten); const q = D[j], v = { f: q.f, m: q.n }, O = el('div', 'thq'); P.append(O); const la = TH.chuaBiet(q.f);
      if (k === 'p') { O.append(el('h2', '', 'Nghe mẫu rồi nói lại')); TH.tuMoi(O, la); oNoi(O, v.f, v.m, m, x => { if (x !== null) ghi1(q, x); j++; cau(); }); return; }
      const s = tron(v.f), M = manhCau(v.f).map(x => x[0]); O.append(el('h2', '', 'Nghe rồi xếp lại câu')); const a = el('div', 'hang giua'); a.append(nut('Nghe', false, () => noi(s), 'nut chinh'), nut('Nghe chậm', false, () => noi(s, { cham: .5 }), 'nut'), nut('Xem nghĩa', false, e => { e.currentTarget.replaceWith(el('p', 'nho', v.m)); }, 'chu')); O.append(a, el('p', 'loi', '')); O.lastChild.id = 'knbao'; setTimeout(() => { if (dang(m)) noi(s); }, 300);
      let W = xao(M.map((x, i) => [x, i])); if (W.every((x, i) => x[1] === i)) W.reverse(); const chon = [], tren = el('div', 'xep tren'), duoi = el('div', 'xep'); let khoa = 0; const kt = nut('Kiểm tra', false, () => {
        khoa = 1; const ok = chon.map(i => W[i][0]).join('\u0001').toLowerCase() === M.join('\u0001').toLowerCase(); (ok ? SFX.ok : SFX.bad)(); ghi1(q, ok); if (!ok && !q.lai) D.push({ ...q, lai: 1 }); [...tren.children].forEach((b, i) => { b.disabled = true; b.classList.add(W[chon[i]][0].toLowerCase() === M[i].toLowerCase() ? 'ok' : 'no'); }); kt.remove(); boqua.remove();
        const r = el('div', 'thkq ' + (ok ? 'dung' : 'sai')); r.append(el('b', '', ok ? 'Đúng rồi' : 'Chưa đúng, câu đúng là:')); TR.cau(r, v.f, H.lang, { hoi: TH.hoiKL }); r.append(el('p', 'nho', v.m)); const h = el('div', 'hang'), t = nut('Tiếp', false, () => { j++; cau(); }, 'nut chinh'); h.append(t, nutNghe(s)); r.append(h); P.append(r); t.focus({ preventScroll: true }); r.scrollIntoView({ block: 'nearest' }); noi(s);
      }, 'nut chinh'), boqua = nut('Bỏ qua', false, () => { j++; cau(); }, 'chu');
      const xep = () => { tren.textContent = duoi.textContent = ''; chon.forEach((i, c) => { const b = nut(W[i][0], false, () => { if (!khoa) { chon.splice(c, 1); xep(); TH.docO(W[i][0], v.f); } }, 'manh'); b.lang = H.lang; TR.docO(b, W[i][0], v.f, H.lang); tren.append(b); }); W.forEach((x, i) => { if (chon.includes(i)) return; const b = nut(x[0], false, () => { if (!khoa) { chon.push(i); xep(); TH.docO(x[0], v.f); } }, 'manh'); b.lang = H.lang; TR.docO(b, x[0], v.f, H.lang); duoi.append(b); }); kt.disabled = chon.length < W.length; }; xep(); TH.tuMoi(O, la); O.append(tren, duoi, kt, boqua);
    }; cau();
  }

  /* ---------- ô nói theo: máy nghe rồi tô màu từng từ. Trình duyệt không có thì thu lại để tự so ---------- */
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition; let mic = null; const dungMic = () => { const x = mic; mic = null; if (x) try { x(); } catch (_) { /* đã dừng */ } };
  const hira = s => s.replace(/[ァ-ヶ]/g, c => String.fromCharCode(c.charCodeAt(0) - 96)), SOH = ['〇', '一', '二', '三', '四', '五', '六', '七', '八', '九'];
  const chuan = s => { let x = s.normalize('NFKC').toLowerCase().replace(/’/g, "'"); if (lang() === 'en') return ' ' + x.replace(/[^a-z0-9' ]/g, ' ').replace(/\s+/g, ' ').trim() + ' '; x = x.replace(/10/g, '十').replace(/[0-9]/g, c => SOH[c]); return hira(sach(x)); };
  /* Từ nào của câu mẫu có trong câu máy nghe được, theo đúng thứ tự */
  function soNoi(M, nghe) {
    const X = chuan(nghe), so = X.length; let vt = 0, dai = 0, dung = 0; const o = M.map(([w, r]) => { const c = lang() === 'en' ? [chuan(w)] : [chuan(w), r && lang() === 'ja' ? chuan(r) : ''].filter(Boolean), k = Math.max(1, sach(w).length); dai += k; let tim = -1, n = 0; for (const y of c) { const i = X.indexOf(y, vt); if (i >= 0 && i - vt < Math.max(8, so * .5) && (tim < 0 || i < tim)) { tim = i; n = y.length; } } if (tim < 0) return 0; vt = tim + n - (lang() === 'en' ? 1 : 0); dung += k; return 1; }); return { o, tl: dai ? dung / dai : 0 };
  }
  function oNoi(O, f, nghia, m, xong) {
    const s = tron(f), M = manhCau(f), c = el('div'), kq = el('p', 'knnghe'), h = el('div', 'hang giua'), d = el('div', 'hang'); let tot = -1; kq.setAttribute('role', 'status'); TR.cau(c, f, lang(), { hoi: TH.hoiKL }); O.append(c, el('p', 'nho', nghia), h, kq, el('p', 'loi', '')); O.lastChild.id = 'knbao'; setTimeout(() => { if (dang(m)) noi(s); }, 300);
    h.append(nut('Nghe mẫu', false, () => { dungMic(); noi(s); }, 'nut'), nut('Nghe chậm', false, () => { dungMic(); noi(s, { cham: .5 }); }, 'nut')); const b = nut('Bấm để nói', false, () => (mic ? dungMic() : SR ? nghe() : thu()), 'nut chinh knmic'), t = nut('Bỏ qua', false, () => { dungMic(); xong(tot < 0 ? null : tot >= .7); }, 'nut'); O.append(b); d.append(t); P.append(d);
    const doiNut = x => { b.textContent = x ? 'Đang nghe, bấm để dừng' : tot < 0 ? 'Bấm để nói' : 'Nói lại'; b.classList.toggle('dang', !!x); }, duoc = () => { t.textContent = 'Tiếp'; t.className = tot >= .7 ? 'nut chinh' : 'nut'; };
    function nghe() {
      im(); bao(''); kq.textContent = ''; const r = new SR(); let co = 0, loi = ''; r.lang = { ja: 'ja-JP', zh: 'zh-CN', en: 'en-US' }[lang()]; r.maxAlternatives = 5; r.interimResults = false; r.continuous = false; mic = () => r.stop(); const hen = setTimeout(() => { try { r.stop(); } catch (_) { /* đã dừng */ } }, 12000);
      r.onresult = e => { if (!dang(m)) return; co = 1; const A = [...e.results[0]].map(x => x.transcript), K = A.map(x => soNoi(M, x)).map((x, i) => ({ ...x, a: A[i] })).sort((x, y) => y.tl - x.tl)[0]; tot = Math.max(tot, K.tl); kq.textContent = ''; M.forEach(([w], i) => { const x = el('span', K.o[i] ? 'ok' : 'no', w); x.lang = lang(); kq.append(x, ' '); }); kq.append(el('small', '', K.tl >= .95 ? 'Rất rõ.' : K.tl >= .7 ? 'Tốt. Chữ đỏ là chỗ máy chưa nghe ra.' : 'Máy nghe thành: ' + K.a)); (K.tl >= .7 ? SFX.ok : SFX.bad)(); duoc(); };
      r.onerror = e => { loi = e.error; }; r.onend = () => { clearTimeout(hen); mic = null; if (!dang(m)) return; doiNut(0); if (co) return; bao(loi === 'not-allowed' || loi === 'service-not-allowed' ? 'Trình duyệt chưa cho game dùng micro. Bấm biểu tượng ổ khóa cạnh địa chỉ web, cho phép Micro rồi thử lại.' : loi === 'network' ? 'Phần nhận giọng nói cần có mạng. Kiểm tra mạng rồi thử lại nhé.' : loi === 'language-not-supported' ? 'Trình duyệt này chưa nhận được t' + NG[lang()].slice(1) + '.' : 'Máy chưa nghe thấy gì. Nói gần micro hơn rồi thử lại nhé.'); };
      try { r.start(); doiNut(1); } catch (_) { mic = null; clearTimeout(hen); bao('Chưa mở được micro, thử lại nhé.'); }
    }
    async function thu() {
      if (!(navigator.mediaDevices && window.MediaRecorder)) { bao('Trình duyệt này không dùng được micro. Bạn vẫn có thể nghe mẫu và tự nói theo.'); tot = 1; return duoc(); }
      im(); bao(''); let L; try { L = await navigator.mediaDevices.getUserMedia({ audio: true }); } catch (_) { return bao('Trình duyệt chưa cho game dùng micro. Cho phép Micro trong phần cài đặt của trang rồi thử lại.'); }
      const tat = () => L.getTracks().forEach(x => x.stop()); if (!dang(m)) return tat(); const r = new MediaRecorder(L), D = []; r.ondataavailable = e => D.push(e.data); const hen = setTimeout(() => dungMic(), 12000); mic = () => r.stop();
      r.onstop = () => { clearTimeout(hen); mic = null; tat(); if (!dang(m)) return; doiNut(0); kq.textContent = ''; const u = URL.createObjectURL(new Blob(D, { type: r.mimeType })), a = el('audio'); a.src = u; a.controls = true; const g = el('div', 'hang giua'); g.append(nut('Giống mẫu', false, () => { tot = 1; duoc(); g.remove(); }, 'nut'), nut('Chưa giống', false, () => { tot = 0; duoc(); g.remove(); }, 'nut')); kq.append(el('small', '', 'Trình duyệt này chưa tự chấm được. Nghe lại giọng bạn rồi so với mẫu.'), a, g); }; r.start(); doiNut(1);
    }
    if (SR && !doc('knmic', 0)) { ghi('knmic', 1); bao('Lần đầu trình duyệt sẽ hỏi quyền dùng micro. Giọng nói do trình duyệt nhận dạng, game không lưu lại.'); }
  }

  /* ==================== 3. HỘI THOẠI ==================== */
  /* HỘI THOẠI, BÀI ĐỌC, TRÒ CHUYỆN: mỗi bài học trong ngày có đúng một mục, mục thứ i là của bài thứ i (dữ liệu dựng bằng tools/xay-hoc/bai-moi.cjs).
   * Điểm lưu ở hs.hoc['ht-<cấp>'], ['tr-<cấp>'], ['tc-<cấp>'], theo số bài. */
  const khoa = loai => loai + '-' + TH.H.k, diemCua = loai => N.hs.hoc[khoa(loai)] || {};
  /* bài đang học tới: bài của hôm nay, không có thì bài gần nhất đã xong */
  const baiNay = () => { const s = TH.lay(), B = TH.H.B, b = (s.kh && s.kh.b || []).filter(i => B[i]); if (b.length) return b[b.length - 1]; const i = T.viTri(s, B); return i < 0 ? B.length - 1 : Math.max(0, i - 1); };
  function chuyenDiem(loai, B) { const cu = N.hs.hoc[lang() + '-' + loai]; if (!cu) return 0; const k = khoa(loai), h = N.hs.hoc[k] = N.hs.hoc[k] || {}; let doi = 0; B.forEach((b, i) => { if (b && b.o != null && cu[b.o] != null && h[i] == null) { h[i] = cu[b.o]; doi = 1; } }); if (doi) N.luu(); return doi; }
  async function bo(loai) {                            // tải danh sách của cấp; điểm kiểu cũ (theo thứ tự danh sách chung) được chuyển sang kiểu mới
    const B = await tai(khoa(loai)); if (B) chuyenDiem(loai, B); return B;
  }
  /* câu của chính bài i: câu ví dụ của từ, câu mẫu ngữ pháp, câu giao tiếp. them: thiếu thì lấy thêm của các bài ngay trước đó */
  function cauCua(i, n, them) {
    const H = TH.H, O = [], co = new Set(); for (let j = i; j >= Math.max(0, i - (them ? 6 : 0)) && O.length < n; j--) { const b = H.B[j], X = [...b.w.map(m => H.W.get(m)).filter(w => w && w.vd).map(w => [w.vd.f, w.vd.m]), ...b.g.flatMap(m => ((H.G.get(m) || {}).c || []).map(c => [c.f, c.m])), ...b.s.map(m => H.C.get(m)).filter(Boolean).map(c => [c.f, c.n])]; for (const [f, m] of X) if (f && m && !co.has(f) && O.length < n) { co.add(f); O.push([f, m, j]); } } return O;
  }
  const tenLe = i => 'Câu của bài ' + (i + 1);
  function docLe(i) {                                  // bài đọc "câu lẻ" dựng từ câu của bài, kèm 3 câu hỏi nghĩa
    const C = cauCua(i, 8, true), l = lang(), h = xao(C.filter(c => !/^[^\s]{0,3}$/.test(c[0]))).slice(0, 3).map(([f, m]) => ['"' + tron(f) + '" nghĩa là gì?', m, ...xao(C.filter(c => c[1] !== m)).slice(0, 2).map(c => c[1])]).filter(x => x.length === 4);
    return { t: tenLe(i), g: 'Những câu dùng đúng từ và ngữ pháp vừa học' + (C.some(c => c[2] !== i) ? ', thêm vài câu của bài trước' : '') + '.', c: C.map(([f, m]) => ['N', f, m]), h, v: 1, le: 1, l };
  }
  /* mọi mục, chia theo chương; chương đang học mở sẵn, chương khác bấm mới dựng nên 404 bài vẫn nhẹ */
  function dsTheoBai(loai, muc, mo) {
    const H = TH.H, nay = baiNay(), D = diemCua(loai), CH = []; H.B.forEach((b, i) => { const x = CH[CH.length - 1]; if (x && x.c === b.c) x.i.push(i); else CH.push({ c: b.c, ten: b.chuong, i: [i] }); });
    const dong = i => { const [t, g, en] = muc(i), x = nut('', false, () => mo(i), 'knbai' + (i === nay ? ' tiep1' : '')), a = el('span', '', 'Bài ' + (i + 1) + ': '), b = el('span', '', t); if (en) b.lang = 'en'; a.append(b, el('small', '', g)); x.removeAttribute('aria-pressed'); x.append(a, el('i', '', D[i] != null ? D[i] + '%' : i === nay ? 'Hôm nay' : '')); return x; };
    for (const c of CH) { const d = el('details', 'them kch'), o = el('div', 'knds'), xong = c.i.filter(i => D[i] != null).length, dung = () => { if (!o.children.length) for (const i of c.i) o.append(dong(i)); }; d.append(el('summary', '', c.ten + ' (' + xong + '/' + c.i.length + ')'), o); d.addEventListener('toggle', () => { if (d.open) dung(); }); if (c.i.includes(nay)) { dung(); d.open = true; } P.append(d); }
  }
  const phuBai = i => { const C = cauCua(i, 5); if (C.length) { const D = el('div', 'kntr kem'); D.append(el('h3', '', tenLe(i))); for (const [f, m] of C) { const d = el('div', 'knc2'), g = el('div'); TR.cau(g, f, lang(), { hoi: TH.hoiKL }); const h = el('div', 'kntn'); h.append(TR.nutNghe(tron(f), lang())); d.append(g, h, el('p', 'nho', m)); D.append(d); } P.append(D); } };   // cuối trang: câu của đúng bài đó
  async function dsHoi() {
    man('Hội thoại', ['Về Luyện tập', () => TH.ve('kn')]); const B = await bo('ht'); if (!B) return; P.append(el('p', 'nho', 'Mỗi bài học một đoạn. Nghe trước, đọc sau. Nghe chưa ra thì mở chữ lên xem.')); dsTheoBai('ht', i => [B[i].t, B[i].g, lang() === 'en' && !B[i].v], hoiThoai);
  }
  const giongAB = x => ({ cao: x === 'A' ? .85 : 1.2 });
  async function hoiThoai(i) {
    const l = lang(), m = man('Hội thoại', ['Danh sách hội thoại', dsHoi]), B = await bo('ht'); if (!B) return; const b = B[i], en = l === 'en' && !b.v; P.append(el('h2', '', b.t), el('p', 'knghi', 'Bài ' + (i + 1) + '. ' + b.g)); if (en) P.querySelector('h2').lang = 'en';
    const D = el('div', 'knht giauchu giaunghia'), h = el('div', 'hang'); let chay = 0; const dong = b.c.map(([ai, f, n]) => { const d = el('div', 'knd ' + ai.toLowerCase()), x = el('div', 'knc'), g = el('div'); TR.cau(g, f, l, { hoi: TH.hoiKL }); g.append(el('p', 'nho', n)); x.append(el('span', 'kngiau', '• • •'), g); const loa = TR.nutNghe(tron(f), l); loa.onclick = () => { chay++; noi(tron(f), giongAB(ai)); }; d.append(el('b', '', ai), x, loa); D.append(d); return d; });
    const phat = nut('Nghe cả đoạn', false, async () => { if (phat.dataset.on) { chay++; im(); return; } const c = ++chay; phat.dataset.on = 1; phat.textContent = 'Dừng'; for (let j = 0; j < b.c.length; j++) { if (c !== chay || !dang(m)) break; dong.forEach((d, k) => d.classList.toggle('dang', k === j)); dong[j].scrollIntoView({ block: 'nearest', behavior: 'smooth' }); await noi(tron(b.c[j][1]), giongAB(b.c[j][0])); await new Promise(r => setTimeout(r, 250)); } dong.forEach(d => d.classList.remove('dang')); delete phat.dataset.on; phat.textContent = 'Nghe lại cả đoạn'; }, 'nut chinh');
    const bt = (c, a, z) => { const x = nut(a, false, () => { const an = D.classList.toggle(c); x.textContent = an ? a : z; x.setAttribute('aria-pressed', !an); }, 'nut'); return x; }; h.append(phat, bt('giauchu', 'Hiện chữ', 'Ẩn chữ'), bt('giaunghia', 'Hiện nghĩa', 'Ẩn nghĩa')); const e = el('p', 'loi', ''); e.id = 'knbao'; const h2 = el('div', 'hang'); h2.append(nut('Trả lời câu hỏi', false, hoi, 'nut chinh'), nut('Nhập vai B', false, () => vai('B'), 'nut'), nut('Nhập vai A', false, () => vai('A'), 'nut')); P.append(h, e, D, h2); phuBai(i);
    function hoi() {
      let j = 0, d = 0; const n = b.h.length, cau = () => { const m2 = man('Hội thoại', ['Về đoạn hội thoại', () => hoiThoai(i)]); if (j >= n) { const nv = luuDiem(khoa('ht'), i, d, n); return ketQua(d, n, [d === n ? 'Bạn nghe hiểu cả đoạn rồi. Thử nhập vai để nói luôn nhé.' : 'Nghe lại đoạn này một lần nữa sẽ rõ hơn.'], nv, [['Nhập vai', () => vai('B')], ['Đọc bài ' + (i + 1), () => truyen(i)], ['Danh sách hội thoại', dsHoi]]); }
        thanh(j, n, b.t); const [q, ok, ...sai] = b.h[j], O = el('div', 'thq'), t = el('h2', '', q); if (en) t.lang = 'en'; O.append(t); P.append(O); dapAn(O, xao([{ t: ok, dung: 1 }, ...sai.map(t => ({ t }))]), en ? 'en' : 'vi', x => { if (x) d++; const r = el('div', 'hang'), t = nut('Tiếp', false, () => { j++; cau(); }, 'nut chinh'); r.append(t); P.append(r); if (dang(m2)) t.focus({ preventScroll: true }); }); }; cau();
    }
    function vai(ai) {
      let j = 0, d = 0, n = 0; const buoc = async () => {
        const m2 = man('Bạn là ' + ai, ['Về đoạn hội thoại', () => hoiThoai(i)]); if (j >= b.c.length) { const nv = n ? luuDiem('', 0, d, n) : []; return ketQua(d, n, ['Số câu bạn nói rõ từ 70% trở lên.'], nv, [['Đổi vai', () => vai(ai === 'A' ? 'B' : 'A')], ['Danh sách hội thoại', dsHoi]]); }
        thanh(j, b.c.length, b.t); const [x, f, n9] = b.c[j]; if (x === ai) { const O = el('div', 'thq'); O.append(el('h2', '', 'Tới lượt bạn nói')); P.append(O); oNoi(O, f, n9, m2, ok => { if (ok !== null) { n++; if (ok) d++; } j++; buoc(); }); return; }
        const O = el('div', 'thethe knthe'); O.append(el('small', '', 'Người ' + x + ' nói')); TR.cau(O, f, l, { hoi: TH.hoiKL }); O.append(el('p', 'nho', n9)); P.append(O); const h = el('div', 'hang'), t = nut('Tiếp', false, () => { j++; buoc(); }, 'nut chinh'); h.append(t, nut('Nghe lại', false, () => noi(tron(f), giongAB(x)), 'nut')); P.append(h); t.focus({ preventScroll: true }); noi(tron(f), giongAB(x));
      }; buoc();
    }
  }

  /* ==================== 4. ĐO TRÌNH ĐỘ ==================== */
  // đáp án sai lấy ở chủ đề khác hẳn: chỉ đo có biết từ hay không, không đánh đố các nghĩa gần nhau
  const saiXa = (w, W) => { const o = []; for (const x of xao(W)) { if (o.length === 3) break; if (x.t !== w.t && x.w !== w.w && !window.TV.ganTrung(x.n, w.n) && !o.some(y => window.TV.ganTrung(y.t, x.n))) o.push({ t: x.n }); } return o; };
  function doTrinh() {
    const l = lang(), K = (N.KHO || []).filter(x => x.k.startsWith(l)).map(x => x.k), MOI = 6; man('Đo trình độ'); P.append(el('h2', '', 'Bạn đang ở đâu?'), el('p', 'knghi', 'Mỗi cấp độ hỏi ' + MOI + ' từ, bắt đầu từ cấp dễ nhất. Đúng từ 5 từ thì lên cấp tiếp theo. Không biết thì bấm "Không biết", đừng đoán, để kết quả đúng hơn.'), nut('Bắt đầu', false, () => cap(0), 'nut chinh to'));
    async function cap(c) {
      const m = man('Đo trình độ'); P.append(el('p', 'nho', 'Đang tải…')); let H; try { H = await TH.moKho(K[c]); } catch (_) { if (dang(m)) P.lastChild.textContent = 'Chưa tải được dữ liệu. Kiểm tra mạng rồi thử lại nhé.'; return; } if (!dang(m)) return;
      const W = H.w0.map(x => H.W.get(x)), buoc = W.length / MOI, D = Array.from({ length: MOI }, (_, i) => W[Math.floor((i + Math.random()) * buoc)]); let j = 0, d = 0; const cau = () => {
        if (j >= MOI) { if (d >= 5 && K[c + 1]) return cap(c + 1); return xong(c, d >= 5); } man('Đo trình độ'); thanh(j, MOI, N.cap(K[c]).ten); const w = D[j], O = el('div', 'thq'), b = el('div', 'thchu'); O.append(el('h2', '', 'Từ này nghĩa là gì?')); b.append(chu(w.w)); if (w.r && w.r !== w.w && l !== 'en') b.append(el('span', '', w.r)); O.append(b); P.append(O);
        dapAn(O, xao([{ t: w.n, dung: 1 }, ...saiXa(w, W)]), 'vi', ok => { if (ok) d++; kb.remove(); setTimeout(() => { j++; cau(); }, ok ? 350 : 1100); }); const kb = nut('Không biết', false, () => { j++; cau(); }, 'nut'); O.append(kb); kb.classList.add('knkb');
      }; cau();
    }
    function xong(c, het) {
      man('Đo trình độ'); const C = N.cap(K[c]); P.append(el('p', 'nho', 'Cấp độ hợp với bạn'), el('div', 'big2', C.ten), el('p', 'knghi', het ? 'Bạn qua được cả cấp cao nhất. Học tiếp ở đây để lấp nốt những từ còn thiếu.' : c ? 'Bạn đã nắm được phần lớn từ của ' + N.cap(K[c - 1]).ten + '. Học từ ' + C.ten + ' là vừa sức.' : 'Bắt đầu từ cấp đầu tiên là hợp nhất. Từ nào biết rồi thì bấm "Tôi biết từ này rồi" để đi nhanh hơn.'));
      const h = el('div', 'hang giua'); h.append(nut('Học ' + C.ten, false, () => TH.mo(K[c]), 'nut chinh'), nut('Đo lại', false, doTrinh, 'nut')); if (K[c] !== TH.set) h.append(nut('Giữ ' + N.cap(TH.set).ten, false, () => TH.ve('kn'), 'nut')); P.append(h);
    }
  }
  $('#thve').addEventListener('click', () => { lan++; P.classList.remove('kn'); dungMic(); im(); }, true); document.querySelectorAll('#thtab button').forEach(b => b.addEventListener('click', () => { lan++; dungMic(); }, true));
  /* ---------- bài đọc: đọc từng câu, nghĩa ẩn sẵn, bấm câu nào hiện nghĩa câu đó, xong thì trả lời 3 câu. Mục 0 trong dữ liệu là bài "câu lẻ" ---------- */
  async function dsTruyen() {
    man('Đọc', ['Về Luyện tập', () => TH.ve('kn')]); const B = await bo('tr'); if (!B) return; P.append(el('p', 'nho', B.filter(Boolean).length < B.length / 4 ? 'Mỗi bài học một bài đọc. Cấp này đọc câu lẻ là chính, lâu lâu có một truyện ngắn.' : 'Mỗi bài học một bài đọc: xen kẽ đoạn văn và câu lẻ.'));
    dsTheoBai('tr', i => (B[i] ? [B[i].t, B[i].g, lang() === 'en' && !B[i].v] : ['Câu lẻ', 'Câu ví dụ của từ và ngữ pháp trong bài']), truyen);
  }
  async function truyen(i) {
    const l = lang(), m = man('Đọc', ['Danh sách bài đọc', dsTruyen]), B = await bo('tr'); if (!B) return; await TH.san(); if (!dang(m)) return; const b = B[i] || docLe(i), en = l === 'en' && !b.v, h1 = el('h2', '', b.t); if (en) h1.lang = 'en'; P.append(h1, el('p', 'knghi', b.le ? b.g : 'Bài ' + (i + 1) + '. ' + b.g)); let chay = 0;
    const D = el('div', 'kntr'), dong = b.c.map(([, f, n]) => { const d = el('div', 'knc2'), g = el('div'); TR.cau(g, f, l, { hoi: TH.hoiKL }); const ng = el('p', 'nho', n); ng.hidden = true; const h = el('div', 'kntn'), v = nut('Nghĩa', false, () => { ng.hidden = !ng.hidden; v.setAttribute('aria-pressed', !ng.hidden); }, 'chu'), loa = TR.nutNghe(tron(f), l); loa.onclick = () => { chay++; noi(tron(f)); }; h.append(loa, v); d.append(g, h, ng); D.append(d); return d; });
    const phat = nut('Nghe cả bài', false, async () => { if (phat.dataset.on) { chay++; im(); return; } const c = ++chay; phat.dataset.on = 1; phat.textContent = 'Dừng'; for (let j = 0; j < dong.length; j++) { if (c !== chay || !dang(m)) break; dong.forEach((d, k) => d.classList.toggle('dang', k === j)); dong[j].scrollIntoView({ block: 'nearest', behavior: 'smooth' }); await noi(tron(b.c[j][1])); await new Promise(r => setTimeout(r, 300)); } dong.forEach(d => d.classList.remove('dang')); delete phat.dataset.on; phat.textContent = 'Nghe lại cả bài'; }, 'nut chinh');
    const an = nut('Hiện hết nghĩa', false, () => { const h = an.getAttribute('aria-pressed') !== 'true'; an.setAttribute('aria-pressed', h); an.textContent = h ? 'Ẩn hết nghĩa' : 'Hiện hết nghĩa'; dong.forEach(d => { d.lastChild.hidden = !h; }); }, 'nut'), h = el('div', 'hang'), e = el('p', 'loi', ''); e.id = 'knbao'; h.append(phat, an); P.append(h, e, D, nut('Đọc xong, trả lời câu hỏi', false, hoi, 'nut chinh to')); if (!b.le) phuBai(i);
    function hoi() {
      let j = 0, d = 0; const n = b.h.length, cau = () => { const m2 = man('Đọc', ['Về bài đọc', () => truyen(i)]); if (j >= n) { const nv = luuDiem(khoa('tr'), i, d, n); return ketQua(d, n, [d === n ? 'Bạn hiểu trọn bài rồi.' : 'Đọc lại một lượt, để ý chỗ vừa trả lời sai nhé.'], nv, [['Trò chuyện bài ' + (i + 1), () => window.TroChuyen.choi(i)], ['Đọc lại', () => truyen(i)], ['Danh sách bài đọc', dsTruyen]]); }
        thanh(j, n, b.t); const [q, ok, ...sai] = b.h[j], O = el('div', 'thq'), t = el('h2', '', q); if (en) t.lang = 'en'; O.append(t); P.append(O); dapAn(O, xao([{ t: ok, dung: 1 }, ...sai.map(t => ({ t }))]), en ? 'en' : 'vi', x => { if (x) d++; const r = el('div', 'hang'), t = nut('Tiếp', false, () => { j++; cau(); }, 'nut chinh'); r.append(t); P.append(r); if (dang(m2)) t.focus({ preventScroll: true }); }); }; cau();
    }
  }
  return { im, oNoi, lan: () => lan, bao, man, thanh, dapAn, ketQua, luuDiem, tai, noi, chu, P, dang, ve, nhac, goiY, ro, nutRo, romaji, soNoi, dsBai, bai, hoiThoai, truyen, dsTruyen, dsHoi, dsTheoBai, baiNay, kemBai, khoa, cauCua, docLe, doTrinh, deNen };
})();
