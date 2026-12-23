/* LUYỆN PHÁT ÂM TIẾNG TRUNG (Luyện tập → Luyện phát âm): thanh điệu, cặp âm dễ nhầm, gõ lại âm nghe được, đọc to, bảng pinyin, mẹo nhớ.
 * Dữ liệu: public/hoc/am-zh.json (tools/xay-hoc/am-zh.py). am[âm tiết] = 4 chữ cho 4 thanh, tu = từ 2 chữ kèm thanh.
 * Điểm từng dạng lưu trong hồ sơ: hs.hoc['zh-la']. 10 lượt gần nhất của từng cặp âm lưu trên máy (vbam) để biết cặp nào hay sai. */
window.LuyenAm = (function () {
  'use strict';
  const N = window.__nha, { el, nut, doc, ghi } = N, K = window.KyNang, TH = window.__th, TR = window.TraTu, P = K.P, xao = TH.xao, SO = 12;
  let D = null; const taiD = async () => (D = D || await TR.tai('am-zh'));
  const bot = a => a[Math.floor(Math.random() * a.length)];

  /* ---------- pinyin ---------- */
  const DAU = { a: 'āáǎà', e: 'ēéěè', i: 'īíǐì', o: 'ōóǒò', u: 'ūúǔù', ü: 'ǖǘǚǜ' };
  const dat = (s, t) => { if (!(t > 0 && t < 5)) return s; const i = /[ae]/.test(s) ? s.search(/[ae]/) : s.includes('ou') ? s.indexOf('o') : s.search(/[iouü](?!.*[iouü])/); return s.slice(0, i) + DAU[s[i]][t - 1] + s.slice(i + 1); };
  const DAUM = ['zh', 'ch', 'sh', 'b', 'p', 'm', 'f', 'd', 't', 'n', 'l', 'g', 'k', 'h', 'j', 'q', 'x', 'r', 'z', 'c', 's', 'y', 'w'], tach = s => { const d = DAUM.find(x => s.startsWith(x)) || ''; return [d, s.slice(d.length)]; };
  /* người học gõ: ma3, mǎ, nv3, lü4 -> [âm tiết, thanh] */
  function doGo(t) { let s = t.toLowerCase().trim().replace(/v|u:/g, 'ü').replace(/\s/g, ''), th = 0; for (const k in DAU) [...DAU[k]].forEach((c, i) => { if (s.includes(c)) { s = s.replace(c, k); th = i + 1; } }); const m = /^([a-zü]+)([0-5])?$/.exec(s); return m ? [m[1], m[2] ? +m[2] : th] : [s, 0]; }

  /* ---------- mẹo nhớ ---------- */
  const THANH = [['Thanh 1', 'cao và đều', 'Ngân dài như đang giữ một nốt nhạc: laaaa. Tay vẽ một đường ngang.', 'M8 12H52'], ['Thanh 2', 'đi lên', 'Giống dấu sắc, như khi hỏi lại "hả?". Tay vẽ từ dưới lên.', 'M8 30L52 8'], ['Thanh 3', 'xuống thấp rồi hơi lên', 'Gần dấu hỏi. Khi nói nhanh chỉ cần xuống thật thấp. Tay vẽ chữ V.', 'M8 20L26 36L52 14'], ['Thanh 4', 'rơi mạnh', 'Ngắn, dứt khoát như ra lệnh "Dừng!". Tay chém xuống.', 'M8 8L52 36']];
  /* [mã, âm 1, âm 2, loại: d (âm đầu) / v (vần), mẹo] */
  const CAP = [
    ['bp', 'b', 'p', 'd', 'b nhẹ, không có hơi. p bật hơi, giấy trước miệng phải bay.'], ['dt', 'd', 't', 'd đọc như "t" trong "ta". t đọc như "th" bật hơi.'], ['gk', 'g', 'k', 'd', 'g đọc như "c" trong "cơ". k thêm một luồng hơi mạnh.'],
    ['jq', 'j', 'q', 'd', 'j như "ch" không hơi. q cũng là "ch" nhưng bật hơi mạnh.'], ['zc', 'zh', 'ch', 'd', 'Cùng cong lưỡi. ch thêm luồng hơi mạnh.'], ['zz', 'z', 'c', 'd', 'Cùng để lưỡi thẳng. c thêm luồng hơi mạnh.'],
    ['zhz', 'zh', 'z', 'd', 'zh cong đầu lưỡi lên. z để đầu lưỡi thẳng chạm răng.'], ['chc', 'ch', 'c', 'd', 'ch cong lưỡi, tiếng đục hơn. c thẳng lưỡi, tiếng xì sắc hơn.'], ['shs', 'sh', 's', 'd', 'sh cong lưỡi như "s" miền Nam. s thẳng lưỡi như "x".'],
    ['shx', 'sh', 'x', 'd', 'sh cong lưỡi. x thì lưỡi nằm thấp, miệng như đang cười.'], ['jz', 'j', 'zh', 'd', 'j thì miệng cười, lưỡi bẹt. zh thì cong lưỡi.'], ['qc', 'q', 'ch', 'd', 'q thì miệng cười, lưỡi bẹt. ch thì cong lưỡi. Cả hai đều bật hơi.'],
    ['rl', 'r', 'l', 'd', 'r cong lưỡi và không chạm vòm miệng. l chạm đầu lưỡi vào lợi.'], ['nl', 'n', 'l', 'd', 'n đi ra mũi: bịt mũi là không đọc được. l đi ra miệng.'],
    ['an', 'an', 'ang', 'v', 'an kết thúc bằng đầu lưỡi chạm lợi. ang há miệng, vang lên mũi.'], ['en', 'en', 'eng', 'v', 'en như "ân". eng như "âng", cổ họng mở.'], ['in', 'in', 'ing', 'v', 'in ngắn gọn. ing kéo dài và vang lên mũi.'], ['ian', 'ian', 'iang', 'v', 'ian như "iên". iang như "iang", miệng mở to.'],
    ['uo', 'uo', 'ou', 'v', 'uo từ hẹp ra rộng, như "uô". ou từ rộng vào hẹp, như "âu".'], ['uü', 'u', 'ü', 'v', 'u tròn môi, lưỡi ở sau. ü: nói "i" rồi chu môi lại.'], ['iü', 'i', 'ü', 'v', 'Cùng vị trí lưỡi. i thì miệng cười, ü thì chu môi.'], ['ie', 'ie', 'üe', 'v', 'ie miệng cười, như "iê". üe chu môi trước rồi mới mở ra.']
  ].map(c => (c.length === 4 ? [c[0], c[1], c[2], 'd', c[3]] : c));
  /* mọi cặp âm tiết của 1 nhóm có chữ mẫu ở cùng một thanh: [[âm a, âm b, thanh]] */
  const VIET = { 'ü': ['nü', 'lü', 'yu', 'ju', 'qu', 'xu'], 'u': ['nu', 'lu', 'wu', 'zhu', 'chu', 'shu'] };
  function capAm([ma, a, b, loai]) {
    const A = D.am, o = [], them = (x, y) => { if (A[x] && A[y]) for (let t = 0; t < 4; t++) if (A[x][t] && A[y][t]) o.push([x, y, t + 1]); };
    if (ma === 'uü') VIET.u.forEach((x, i) => them(x, VIET.ü[i])); else if (ma === 'iü') for (const [x, y] of [['ni', 'nü'], ['li', 'lü'], ['yi', 'yu'], ['ji', 'ju'], ['qi', 'qu'], ['xi', 'xu']]) them(x, y); else if (ma === 'ie') for (const [x, y] of [['ye', 'yue'], ['jie', 'jue'], ['qie', 'que'], ['xie', 'xue'], ['lie', 'lüe']]) them(x, y);
    else for (const s in A) { const [d, v] = tach(s); if (loai === 'd' && d === a) them(s, b + v); else if (loai === 'v' && v === a && !(ma === 'an' && d === 'y')) them(s, d + b); } if (ma === 'ian' || ma === 'an') them(ma === 'ian' ? 'yan' : 'wan', ma === 'ian' ? 'yang' : 'wang'); return o;
  }
  const nhom = m => CAP.find(c => c[0] === m), so = () => doc('vbam', {}), ghiAm = (m, ok) => { const x = so(); x[m] = ((x[m] || '') + (ok ? 1 : 0)).slice(-10); ghi('vbam', x); }, tiLe = m => { const x = so()[m]; return x ? Math.round([...x].filter(c => c === '1').length / x.length * 100) : null; };

  /* ---------- soạn câu. Mỗi câu: { nghe: [chữ, …], de, o: [{t, chu, dung}], sau: [chữ, pinyin, nghĩa], meo, m: mã nhóm } ---------- */
  const amCo = n => Object.keys(D.am).filter(s => D.am[s].filter(Boolean).length >= n);
  const cauThanh = () => { const s = bot(amCo(2)), T = [1, 2, 3, 4].filter(t => D.am[s][t - 1]), t = bot(T); return { nghe: [D.am[s][t - 1]], de: 'Nghe rồi chọn thanh của âm "' + s + '"', o: [1, 2, 3, 4].map(x => ({ t: 'Thanh ' + x + ': ' + dat(s, x), chu: D.am[s][x - 1], dung: x === t, th: x })), sau: [D.am[s][t - 1], dat(s, t), ''], meo: THANH[t - 1][0] + ': ' + THANH[t - 1][2], m: 't' + t }; };
  const cauDoi = () => { const [w, r, n, t] = bot(D.tu), sai = xao([...new Set(D.tu.map(x => x[3]))].filter(x => x !== t && x !== '33')).sort((a, b) => ((b[0] === t[0]) + (b[1] === t[1])) - ((a[0] === t[0]) + (a[1] === t[1]))).slice(0, 5), ten = x => [...x].map(c => (c === '5' ? 'nhẹ' : c)).join(' + '); return { nghe: [w], de: 'Từ này gồm hai thanh nào?', o: xao([t, ...xao(sai).slice(0, 3)]).map(x => ({ t: 'Thanh ' + ten(x), dung: x === t })), sau: [w, r, n], meo: 'Đọc chậm từng chữ, tay vẽ theo thanh rồi mới ghép lại.', m: 't2' }; };
  const cauCap = m => { const c = nhom(m), L = capAm(c), x = bot(L), i = Math.random() < .5 ? 0 : 1, chu = y => D.am[y][x[2] - 1]; return { nghe: [chu(x[i])], de: 'Bạn nghe thấy âm nào?', o: [0, 1].map(j => ({ t: dat(x[j], x[2]), chu: chu(x[j]), dung: j === i })), sau: [chu(x[i]), dat(x[i], x[2]), ''], meo: c[4], m }; };
  const cauGiong = m => { const c = nhom(m), x = bot(capAm(c)), giong = Math.random() < .5, chu = y => D.am[y][x[2] - 1], a = Math.random() < .5 ? 0 : 1, b = giong ? a : 1 - a; return { nghe: [chu(x[a]), chu(x[b])], de: 'Hai âm này giống hay khác nhau?', o: [{ t: 'Giống nhau', dung: giong }, { t: 'Khác nhau', dung: !giong }], sau: [chu(x[a]) + ' ' + chu(x[b]), dat(x[a], x[2]) + ', ' + dat(x[b], x[2]), ''], meo: c[4], m }; };
  /* nhìn chữ, chọn cách đọc: từ đã học trước, chưa học gì thì lấy từ dễ */
  function tuHoc() { const H = TH.H, s = TH.lay(), W = Object.keys(s.m).map(m => H.W.get(m)).filter(w => w && w.r && w.w.length < 4); return W.length >= 8 ? W : H.w0.slice(0, 40).map(m => H.W.get(m)).filter(w => w.r && w.w.length < 4); }
  const VAN = 'āáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜ', doiThanh = r => { const V9 = [...r].map((c, i) => [VAN.indexOf(c), i]).filter(x => x[0] >= 0); if (!V9.length) return null; const [k, i] = bot(V9), g = Math.floor(k / 4) * 4, y = [...r]; y[i] = VAN[g + (k - g + 1 + Math.floor(Math.random() * 3)) % 4]; return y.join(''); };
  const doiAm = r => { for (const [a, b] of xao([['zh', 'z'], ['ch', 'c'], ['sh', 's'], ['z', 'zh'], ['c', 'ch'], ['s', 'sh'], ['b', 'p'], ['p', 'b'], ['d', 't'], ['t', 'd'], ['g', 'k'], ['k', 'g'], ['j', 'q'], ['q', 'j'], ['x', 'sh'], ['l', 'n'], ['n', 'l']])) if (r.startsWith(a) && !(a.length === 1 && r[1] === 'h')) return b + r.slice(a.length); return null; };
  const cauDoc = () => { const w = bot(tuHoc()), S = new Set(); for (let i = 0; i < 40 && S.size < 3; i++) { const x = i % 3 === 2 ? doiAm(w.r) : doiThanh(w.r); if (x && x !== w.r) S.add(x); } return { nghe: [], de: 'Từ này đọc thế nào?', to: w.w, o: xao([{ t: w.r, chu: w.s, dung: 1 }, ...[...S].map(t => ({ t }))]), sau: [w.w, w.r, w.n], meo: 'Đọc to từ này 3 lần rồi mới bấm Tiếp.', m: 'dc' }; };

  /* ---------- màn hỏi chung ---------- */
  const phat = async (A, cham) => { const x = K.lan(); for (let i = 0; i < A.length; i++) { if (K.lan() !== x) return; if (i) await new Promise(r => setTimeout(r, 350)); await K.noi(A[i], { cham }); } };
  /* chay(tên màn, hàm soạn 1 câu, chỗ lưu điểm). Câu sai được hỏi lại sau 2 câu, làm đúng mới thôi */
  function chay(ten, soan, id) {
    const Q = []; let j = 0, d = 0; const co = new Set(); for (let i = 0; i < 80 && Q.length < SO; i++) { const q = soan(Q.length), k = q.nghe.join() + (q.to || '') + q.sau[1]; if (i < 60 && co.has(k)) continue; co.add(k); Q.push(q); }
    const n = Q.length, cau = () => {
      const x = K.man(ten, ['Về Luyện phát âm', ve]); if (j >= Q.length) { const nv = K.luuDiem('zh-la', id, d, n); return K.ketQua(d, n, [d === n ? 'Tai bạn rất chuẩn.' : 'Câu sai đã được hỏi lại tới khi đúng.'], nv, [['Làm ' + SO + ' câu khác', () => chay(ten, soan, id)], ['Về Luyện phát âm', ve]]); }
      const q = Q[j], O = el('div', 'thq'); K.thanh(j, Q.length, q.lai ? 'Hỏi lại câu sai' : ''); P.append(O); O.append(el('h2', '', q.de)); if (q.to) { const b = el('div', 'thchu'); b.append(K.chu(q.to, '', 'zh')); O.append(b); }
      if (q.nghe.length) { const a = el('div', 'hang giua'); a.append(nut('Nghe', false, () => phat(q.nghe), 'nut chinh'), nut('Nghe chậm', false, () => phat(q.nghe, .45), 'nut')); O.append(a); setTimeout(() => { if (K.lan() === x) phat(q.nghe); }, 300); }
      K.dapAn(O, q.o, 'zh-Latn', (ok, y) => {
        if (!q.lai) { if (ok) d++; ghiAm(q.m, ok); } if (!ok) Q.splice(Math.min(Q.length, j + 3), 0, { ...q, lai: 1 });
        const r = el('div', 'thkq ' + (ok ? 'dung' : 'sai')), z = el('div', 'thchu'), h = el('div', 'hang'), t = nut('Tiếp', false, () => { j++; cau(); }, 'nut chinh'); r.append(el('b', '', ok ? 'Đúng rồi' : 'Bạn chọn ' + y.t)); z.append(K.chu(q.sau[0], '', 'zh'), el('span', '', q.sau[1])); r.append(z); if (q.sau[2]) r.append(el('p', '', q.sau[2])); r.append(el('p', 'nho', q.meo));
        h.append(t, nut('Nghe lại', false, () => phat(q.nghe.length ? q.nghe : [q.sau[0]], .6), 'nut')); const dg = q.o.find(o => o.dung); if (!ok && y.chu && dg.chu && y.chu !== dg.chu) h.append(nut('So hai âm', false, () => phat([y.chu, dg.chu], .6), 'nut')); r.append(h); P.append(r); t.focus({ preventScroll: true }); r.scrollIntoView({ block: 'nearest' }); phat(q.nghe.length ? q.nghe : [q.sau[0]]);
      });
      if (q.o[0].th) [...O.querySelectorAll('.opt')].forEach((b, i) => { const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'), p = document.createElementNS('http://www.w3.org/2000/svg', 'path'); s.setAttribute('viewBox', '0 0 60 44'); s.setAttribute('class', 'thanhve'); s.setAttribute('aria-hidden', 'true'); p.setAttribute('d', THANH[i][3]); s.append(p); b.append(s); });
      const e = el('p', 'loi', ''); e.id = 'knbao'; O.append(e);
    }; cau();
  }
  /* ---------- nghe rồi gõ ---------- */
  function go() {
    const A = amCo(1), Q = Array.from({ length: 10 }, () => { const s = bot(A), t = bot([1, 2, 3, 4].filter(t => D.am[s][t - 1])); return [s, t]; }); let j = 0, d = 0; const n = Q.length;
    const cau = () => {
      const x = K.man('Nghe rồi gõ', ['Về Luyện phát âm', ve]); if (j >= Q.length) { const nv = K.luuDiem('zh-la', 40, d, n); return K.ketQua(d, n, ['Gõ đúng cả âm lẫn thanh mới được tính.'], nv, [['Làm 10 câu khác', go], ['Về Luyện phát âm', ve]]); }
      const [s, t, lai] = Q[j], chu = D.am[s][t - 1], O = el('div', 'thq'), a = el('div', 'hang giua'), f = el('form', 'thgo'), i = el('input'), b = el('button', 'nut chinh', 'Kiểm tra'), e = el('p', 'loi', ''); e.id = 'knbao'; K.thanh(j, Q.length, lai ? 'Hỏi lại câu sai' : ''); P.append(O);
      a.append(nut('Nghe', false, () => phat([chu]), 'nut chinh'), nut('Nghe chậm', false, () => phat([chu], .45), 'nut')); i.autocomplete = 'off'; i.autocapitalize = 'off'; i.spellcheck = false; i.placeholder = 'Ví dụ: ma3'; i.setAttribute('aria-label', 'Pinyin và số thanh'); i.enterKeyHint = 'done'; f.append(i, b); O.append(el('h2', '', 'Nghe rồi gõ lại pinyin'), a, el('p', 'nho', 'Gõ pinyin rồi thêm số thanh từ 1 đến 4. Chữ ü gõ là v.'), f, e); setTimeout(() => { if (K.lan() === x) { phat([chu]); i.focus({ preventScroll: true }); } }, 300);
      f.onsubmit = ev => {
        ev.preventDefault(); const [s2, t2] = doGo(i.value); if (!s2) return; if (!t2) { e.textContent = 'Thêm số thanh nữa nhé, ví dụ ' + s2 + '1.'; return; } e.textContent = ''; i.disabled = b.disabled = true; const am = s2 === s, th = t2 === t, ok = am && th; if (!lai && ok) d++; if (!lai) ghiAm('t' + t, th); if (!ok) Q.splice(Math.min(Q.length, j + 3), 0, [s, t, 1]); (ok ? SFX.ok : SFX.bad)();
        const r = el('div', 'thkq ' + (ok ? 'dung' : 'sai')), z = el('div', 'thchu'), h = el('div', 'hang'), tt = nut('Tiếp', false, () => { j++; cau(); }, 'nut chinh'); r.append(el('b', '', ok ? 'Đúng rồi' : am ? 'Đúng âm, sai thanh' : th ? 'Đúng thanh, sai âm' : 'Chưa đúng')); if (!ok) r.append(el('p', 'nho', 'Bạn gõ: ' + dat(s2, t2))); z.append(K.chu(chu, '', 'zh'), el('span', '', dat(s, t))); r.append(z); if (!th) r.append(el('p', 'nho', THANH[t - 1][0] + ': ' + THANH[t - 1][2])); h.append(tt, nut('Nghe lại', false, () => phat([chu], .6), 'nut')); const kh = D.am[s2] && D.am[s2][t2 - 1]; if (!ok && kh) h.append(nut('So hai âm', false, () => phat([kh, chu], .6), 'nut')); r.append(h); P.append(r); tt.focus({ preventScroll: true }); r.scrollIntoView({ block: 'nearest' }); phat([chu]);
      };
    }; cau();
  }
  /* ---------- đọc to, máy nghe lại ---------- */
  function docTo() {
    const Q = xao(D.tu).slice(0, 10); let j = 0, d = 0, n = 0; const cau = () => { const x = K.man('Đọc to', ['Về Luyện phát âm', ve]); if (j >= Q.length) { const nv = n ? K.luuDiem('zh-la', 41, d, n) : []; if (!n) return ve(); return K.ketQua(d, n, ['Máy nghe ra đúng từ nghĩa là bạn đọc đủ rõ.'], nv, [['Đọc 10 từ khác', docTo], ['Về Luyện phát âm', ve]]); } const [w, r, m] = Q[j], O = el('div', 'thq'); K.thanh(j, Q.length); P.append(O); O.append(el('h2', '', 'Nghe mẫu rồi đọc to')); K.oNoi(O, w + '[' + r + ']', m, x, ok => { if (ok !== null) { n++; if (ok) d++; } j++; cau(); }); }; cau();
  }
  /* ---------- bảng pinyin ---------- */
  function bang() {
    K.man('Bảng pinyin', ['Về Luyện phát âm', ve]); const DM = ['b', 'p', 'm', 'f', 'd', 't', 'n', 'l', 'g', 'k', 'h', 'j', 'q', 'x', 'zh', 'ch', 'sh', 'r', 'z', 'c', 's', 'y', 'w', '']; let dm = 'b'; const c = el('div', 'amdau'), o = el('div', 'ambang'), e = el('p', 'loi', ''); e.id = 'knbao';
    P.append(el('p', 'nho', 'Chọn âm đầu, rồi bấm vào từng thanh để nghe. Ô mờ là âm không có chữ mẫu thường gặp.'), c, e, o); const v = () => { [...c.children].forEach((b, i) => b.setAttribute('aria-pressed', DM[i] === dm)); o.textContent = ''; for (const s of Object.keys(D.am).filter(s => tach(s)[0] === dm).sort()) { const h = el('div', 'amhang'); h.append(el('b', '', s)); for (let t = 1; t < 5; t++) { const chu = D.am[s][t - 1], b = nut(dat(s, t), false, () => phat([chu]), 'amo'); b.lang = 'zh-Latn'; b.disabled = !chu; if (chu) { const z = el('small', '', chu); z.lang = 'zh'; b.append(z); } h.append(b); } o.append(h); } };
    for (const d of DM) c.append(nut(d || 'không có', false, () => { dm = d; v(); }, 'amd')); v();
  }
  function meo() {
    K.man('Mẹo nhớ', ['Về Luyện phát âm', ve]); P.append(el('h2', '', 'Bốn thanh')); const o = el('div', 'pads'); THANH.forEach(([t, k, m], i) => { const d = el('div', 'pa1'), h = el('div', 'pahang'), s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'), p = document.createElementNS('http://www.w3.org/2000/svg', 'path'); s.setAttribute('viewBox', '0 0 60 44'); s.setAttribute('class', 'thanhve'); s.setAttribute('aria-hidden', 'true'); p.setAttribute('d', THANH[i][3]); s.append(p); h.append(el('b', '', dat('ma', i + 1)), s, TR.nutNghe(D.am.ma[i], 'zh')); d.append(h, el('p', '', t + ', ' + k + '. ' + m)); o.append(d); }); P.append(o, el('h2', '', 'Các cặp hay nhầm'));
    const u = el('div', 'pads'); for (const c of CAP) { const L = capAm(c), x = L[0], d = el('div', 'pa1'), h = el('div', 'pahang'); if (!x) continue; h.append(el('b', '', c[1] + ' và ' + c[2]), nut('Nghe cặp này', false, () => phat([D.am[x[0]][x[2] - 1], D.am[x[1]][x[2] - 1]], .6), 'chu')); d.append(h, el('p', '', c[4]), el('p', 'nho', dat(x[0], x[2]) + ', ' + dat(x[1], x[2]))); u.append(d); } const e = el('p', 'loi', ''); e.id = 'knbao'; P.append(u, e);
  }
  /* ---------- màn chính ---------- */
  async function ve() {
    const x = K.man('Luyện phát âm', ['Về Luyện tập', () => TH.ve('kn')]); P.append(el('p', 'nho', 'Đang tải…')); try { await taiD(); } catch (_) { if (K.lan() === x) P.lastChild.textContent = 'Chưa tải được dữ liệu. Kiểm tra mạng rồi mở lại nhé.'; return; } if (K.lan() !== x) return; P.lastChild.remove();
    const S = N.hs.hoc['zh-la'] || {}, muc = (t, m, id, f, ten) => { const d = el('div', 'knmuc'), a = el('div'); a.append(el('h3', '', t), el('p', '', m)); if (S[id] != null) a.append(el('small', '', 'Điểm cao nhất ' + S[id] + '%')); d.append(a, nut(ten || 'Luyện', false, f, 'nut')); P.append(d); }, nh = (t, m) => P.append(el('h2', 'knnhom', t), el('p', 'nho', m));
    const yeu = CAP.filter(c => tiLe(c[0]) !== null && tiLe(c[0]) < 85).sort((a, b) => tiLe(a[0]) - tiLe(b[0])).slice(0, 4); if (yeu.length) { const d = el('div', 'knnhac'); d.append(el('b', '', 'Cặp âm bạn hay nhầm: ' + yeu.map(c => c[1] + ' và ' + c[2]).join(', ')), el('p', '', 'Luyện riêng những cặp này trước, mỗi ngày 5 phút là quen tai.')); const h = el('div', 'hang'); h.append(nut('Luyện các cặp này', false, () => chay('Âm hay nhầm', i => (i % 3 === 2 ? cauGiong : cauCap)(yeu[i % yeu.length][0]), 42), 'nut chinh')); d.append(h); P.append(d); }
    nh('Thanh điệu', 'Nền tảng quan trọng nhất. Luyện tới khi nghe là biết ngay thanh mấy.');
    muc('Nghe 1 chữ, chọn thanh', 'Phân biệt 4 thanh.', 0, () => chay('Chọn thanh', cauThanh, 0)); muc('Nghe từ 2 chữ, chọn cặp thanh', 'Từ thật trong HSK, gần với khi nói chuyện.', 1, () => chay('Cặp thanh', cauDoi, 1)); muc('Nhìn chữ, chọn cách đọc', 'Lấy từ bạn đã học, đáp án sai chỉ khác thanh hoặc âm đầu.', 2, () => chay('Chọn cách đọc', cauDoc, 2));
    nh('Cặp âm dễ nhầm', 'Bấm vào một cặp để luyện 12 câu. Số bên cạnh là tỉ lệ đúng gần đây.');
    const o = el('div', 'amcap'); CAP.forEach(c => { if (!capAm(c).length) return; const p = tiLe(c[0]), b = nut('', false, () => chay(c[1] + ' và ' + c[2], i => (i % 3 === 2 ? cauGiong : cauCap)(c[0]), 10 + CAP.indexOf(c)), 'nut'); b.append(c[1] + ' / ' + c[2]); if (p !== null) b.append(el('small', '', p + '%')); o.append(b); }); P.append(o); muc('Trộn tất cả các cặp', 'Mỗi câu một cặp khác nhau.', 9, () => { const T = xao(CAP.filter(c => capAm(c).length)); chay('Trộn các cặp âm', i => cauCap(T[i % T.length][0]), 9); });
    nh('Gõ và nói', 'Tự nhớ ra thì mới nhớ lâu.'); muc('Nghe rồi gõ pinyin', 'Gõ cả âm và thanh, máy chỉ ra sai ở đâu.', 40, go); muc('Đọc to, máy nghe lại', 'Cần micro. Máy nghe ra đúng từ là bạn đọc rõ.', 41, docTo);
    nh('Tra cứu', 'Xem lại bất cứ lúc nào.'); muc('Bảng pinyin có tiếng', 'Bấm để nghe từng âm với cả 4 thanh.', -1, bang, 'Mở'); muc('Mẹo nhớ', 'Cách đặt lưỡi, bật hơi và so với tiếng Việt.', -1, meo, 'Xem'); muc('9 bài học phát âm', 'Học từ đầu: thanh điệu, âm đầu, vần.', -1, () => { TH.ve('kn'); K.dsBai(); }, 'Mở');
  }
  return { ve, chay, bang, dat, doGo, capAm: async m => { await taiD(); return capAm(nhom(m)); }, CAP, soan: { cauThanh, cauDoi, cauCap, cauGiong, cauDoc } };
})();
