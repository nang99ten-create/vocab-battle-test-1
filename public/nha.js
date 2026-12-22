/* TRANG CHỦ + PHÒNG CHỜ: chọn cấp độ và bài học, tài khoản hoặc chơi khách, điểm danh, lưu kết quả học. */
(function () {
  'use strict';
  const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
  const doc = (k, d) => { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (_) { return d; } };
  const ghi = (k, v) => { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, JSON.stringify(v)); } catch (_) { /* máy chặn lưu: vẫn chơi được */ } };

  /* ---------- tiến độ: khách giữ trên máy, có tài khoản thì máy chủ giữ ---------- */
  const TRONG = () => ({ ten: '', dung: 0, cau: 0, tran: 0, thang: 0, ky: 0, hoc: {}, ngay: [] });
  let khach = { ...TRONG(), ...doc('vbhs', {}) }, tk = null, hs = khach;                       // tk: tên tài khoản đang đăng nhập
  const homNay = () => new Date(Date.now() + 7 * 36e5).toISOString().slice(0, 10), lui = (d, n) => new Date(Date.parse(d + 'T00:00:00Z') - n * 864e5).toISOString().slice(0, 10);
  const chuoi = () => { const s = new Set(hs.ngay), n0 = homNay(); let d = s.has(n0) ? n0 : lui(n0, 1), n = 0; while (s.has(d)) { n++; d = lui(d, 1); } return n; };
  const luu = () => { if (!tk) return ghi('vbhs', khach); S.emit('tk:luu', { d: hs }, x => { if (x && x.d) nhan(x); else if (x && x.het) het(); }); };
  function nhan(x) { tk = x.u; hs = x.d; ve(); }
  function het() { tk = null; hs = khach; ghi('vbtk', null); ve(); }
  function diemDanh(tuDong) {
    const xong = () => { ve(); if (!tuDong) $('#ddghi').textContent = 'Đã điểm danh. Mai quay lại để giữ chuỗi nhé.'; };
    if (hs.ngay.includes(homNay())) return;
    if (tk) return S.emit('tk:diemdanh', {}, x => { if (x && x.ok) { nhan(x); xong(); } else if (x && x.het) het(); });
    khach.ngay = [...new Set([...khach.ngay, homNay()])].slice(-400); khach.ky = Math.max(khach.ky, chuoi()); ghi('vbhs', khach); xong();
  }
  function ve() {
    const n = homNay(), co = hs.ngay.includes(n), th = (new Date(n + 'T00:00:00Z').getUTCDay() + 6) % 7, t2 = lui(n, th);
    $('#chuoi').textContent = chuoi(); $('#tuan').textContent = '';
    ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'].forEach((x, i) => { const d = lui(t2, -i), l = el('li', (hs.ngay.includes(d) ? 'co ' : '') + (i === th ? 'nay' : ''), x); l.setAttribute('aria-label', x + (hs.ngay.includes(d) ? ': đã điểm danh' : ': chưa điểm danh')); $('#tuan').append(l); });
    $('#ddanh').disabled = co; $('#ddanh').textContent = co ? 'Hôm nay đã điểm danh' : 'Điểm danh hôm nay';
    if (!co) $('#ddghi').textContent = ''; $('#tkbtn').textContent = tk || 'Đăng nhập';
    if (tk && !$('#nm').value) $('#nm').value = hs.ten || tk.slice(0, 14);
    if (tk) {
      $('#tkten').textContent = tk; const L = [['Chuỗi dài nhất', Math.max(hs.ky, chuoi()) + ' ngày'], ['Ngày đã học', hs.ngay.length], ['Từ trả lời đúng', hs.dung + '/' + hs.cau], ['Trận thắng', hs.thang + '/' + hs.tran]];
      $('#tks').textContent = ''; for (const [a, b] of L) { const d = el('div'); d.append(el('dt', '', a), el('dd', '', b)); $('#tks').append(d); }
    }
    $('#tkf').hidden = !!tk; $('#tki').hidden = !tk;
  }
  $('#ddanh').onclick = () => diemDanh(false);

  /* ---------- đăng nhập ---------- */
  let moi = false;
  const kieuTk = m => { moi = m; $('#tkt').textContent = $('#tkgui').textContent = m ? 'Tạo tài khoản' : 'Đăng nhập'; $('#tkp').autocomplete = m ? 'new-password' : 'current-password'; $('#tkl').textContent = ''; $('#tkg').textContent = m ? 'Tên 3 đến 16 ký tự: chữ không dấu, số, gạch dưới. Mật khẩu từ 8 ký tự và nhớ kỹ nhé, vì game không dùng email nên quên là không lấy lại được. Chuỗi ngày học trên máy này sẽ được chuyển vào tài khoản.' : ''; document.querySelectorAll('#tkc button').forEach(b => b.setAttribute('aria-pressed', (b.dataset.v === 'moi') === m)); };
  document.querySelectorAll('#tkc button').forEach(b => { b.onclick = () => kieuTk(b.dataset.v === 'moi'); });
  $('#tkbtn').onclick = () => { ve(); $('#tkxf').hidden = true; $('#dTk').showModal(); };
  // Băm mật khẩu ngay trên máy người chơi, mật khẩu thật không rời khỏi máy
  async function khoa(u, p) {
    const e = new TextEncoder(), k = await crypto.subtle.importKey('raw', e.encode(p.normalize('NFKC')), 'PBKDF2', false, ['deriveBits']);
    return [...new Uint8Array(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: e.encode('vocab-battle:' + u), iterations: 210000 }, k, 256))].map(x => x.toString(16).padStart(2, '0')).join('');
  }
  $('#tkf').onsubmit = async e => {
    e.preventDefault(); const u = $('#tku').value.trim().toLowerCase(), p = $('#tkp').value, l = $('#tkl'), b = $('#tkgui'); l.textContent = '';
    if (!/^[a-z0-9_]{3,16}$/.test(u)) { l.textContent = 'Tên tài khoản gồm 3 đến 16 ký tự: chữ không dấu, số hoặc gạch dưới.'; return; }
    if (moi && p.length < 8) { l.textContent = 'Mật khẩu cần ít nhất 8 ký tự.'; return; }
    if (!(window.crypto && crypto.subtle)) { l.textContent = 'Đăng nhập chỉ dùng được khi mở web bằng địa chỉ https.'; return; }
    b.disabled = true; b.textContent = 'Đang xử lý…'; const k = await khoa(u, p), xong = () => { clearTimeout(cho); b.disabled = false; b.textContent = moi ? 'Tạo tài khoản' : 'Đăng nhập'; };
    const cho = setTimeout(() => { xong(); l.textContent = 'Mạng chậm quá, thử lại nhé.'; }, 12000);
    S.emit(moi ? 'tk:dangky' : 'tk:vao', moi ? { u, k, khach: { ...khach, ten: $('#nm').value.trim() } } : { u, k }, x => {
      xong(); if (!x || !x.ok) { l.textContent = (x && x.loi) || 'Chưa được, thử lại nhé.'; return; }
      if (moi) { khach = TRONG(); ghi('vbhs', null); } ghi('vbtk', x.tok); $('#tkp').value = ''; nhan(x); $('#dTk').close();
    });
  };
  $('#tkra').onclick = () => { S.emit('tk:ra', { tok: doc('vbtk', '') }, () => { }); het(); $('#dTk').close(); };
  $('#tkxoa').onclick = () => { $('#tkxf').hidden = false; $('#tkxp').focus(); };
  $('#tkxf').onsubmit = async e => { e.preventDefault(); const k = await khoa(tk, $('#tkxp').value); S.emit('tk:xoa', { k }, x => { $('#tkxp').value = ''; if (x && x.ok) { het(); $('#dTk').close(); } else $('#tkxl').textContent = (x && x.loi) || 'Chưa xóa được, thử lại nhé.'; }); };
  const tiep = () => { const t = doc('vbtk', ''); if (t) S.emit('tk:tiep', { tok: t }, x => { if (x && x.ok) nhan(x); else if (x && x.het) het(); }); };
  S.on('connect', tiep); if (S.connected) tiep();

  /* ---------- chọn cấp độ, bài học ---------- */
  let KHO = null; const NG = { en: 'Tiếng Anh', zh: 'Tiếng Trung', ja: 'Tiếng Nhật', '': 'Bộ riêng' };
  const KIEU = [['type', 'Gõ từ', 'Nhìn từ, gõ lại đúng Kanji rồi chọn nghĩa. Cần bàn phím tiếng Nhật'], ['listen', 'Nghe', 'Chỉ nghe, không thấy từ, rồi chọn nghĩa'], ['read', 'Nhìn từ', 'Nhìn từ rồi chọn 1 trong 4 nghĩa']];
  const cap = k => KHO && KHO.find(x => x.k === k), chu = () => room && room.code !== 'train' && room.me === 0, nho = (l, d) => { const m = doc('vbchon', {}); if (d) { m[l] = d; ghi('vbchon', m); } return m[l]; };
  S.emit('kho', {}, x => { KHO = x; if (room && room.cfg) vePhong(room); });
  const nut = (x, on, f, c) => { const b = el('button', c, x); b.type = 'button'; b.setAttribute('aria-pressed', !!on); b.onclick = f; return b; };
  /* Chọn từng bước: mỗi lần chỉ hiện 1 câu hỏi, bước đã chọn thu lại thành 1 dòng có nút Đổi, bước sau chưa tới thì ẩn */
  const BC = [...document.querySelectorAll('#buoc .bc')]; let mo = 'ng', phong = '', veBai = '';
  const daySau = c => { const ng = c.set ? c.set.slice(0, 2) : ''; if (!ng) return ['ng', 'ff', 'xong']; const np = c.loai === 'np', L = ['ng', 'cap', 'nd', 'bai']; if (ng !== 'en') { if (!np) L.push('kieu'); if (np || c.kieu !== 'listen') L.push('doc'); } return [...L, 'xong']; };
  const gui = x => { room.cfg = { ...room.cfg, ...x }; guiCfg(x); };
  const sang = (b, x) => { if (x) gui(x); const L = daySau(room.cfg); mo = L[L.indexOf(b) + 1] || 'xong'; vePhong(room); const e = mo === 'xong' ? $('#cuoi') : BC.find(y => y.dataset.b === mo); if (e.scrollIntoView) e.scrollIntoView({ block: 'nearest' }); };
  BC.forEach(b => { b.firstElementChild.onclick = () => { mo = b.dataset.b; vePhong(room); }; });
  document.querySelectorAll('#buoc .tiep').forEach(b => { b.onclick = () => sang(b.closest('.bc').dataset.b); });
  const tenBai = c => { const C = cap(c.set), np = c.loai === 'np'; if (!C) return ''; if (np) return 'Bài ' + (c.les[0] + 1) + ' (' + C.np[c.les[0]][1] + ' câu)'; if (!c.les.length) return 'cả cấp độ'; return c.les.length > 2 ? c.les.length + ' bài' : c.les.map(i => 'Bài ' + (i + 1) + ' ' + C.bai[i][0]).join(', '); };
  const tenDoc = c => (c.doc === 'both' ? (c.set.startsWith('ja') ? 'Kanji kèm Hiragana' : 'Chữ Hán kèm pinyin') : c.set.startsWith('ja') ? 'Chỉ Kanji' : 'Chỉ chữ Hán');
  function vePhong(r) {
    if (!r || r.code === 'train' || r.state !== 'lobby' || !KHO) return; const c = r.cfg, ng = c.set ? c.set.slice(0, 2) : '', C = cap(c.set), h = r.me === 0, solo = r.players.some(p => p.bot), np = c.loai === 'np';
    if (phong !== r.code) { phong = r.code; mo = 'ng'; }
    const L = h ? daySau(c) : ['xong']; if (!L.includes(mo)) mo = 'xong'; const vt = L.indexOf(h ? mo : 'xong'), xong = !h || mo === 'xong';
    $('#lbt').textContent = solo ? 'Chơi với máy' : 'Phòng chờ'; $('#moi').hidden = solo; $('#buoc').hidden = !h; $('#cuoi').hidden = !xong; $('#batdau').hidden = !xong && solo; $('#go').classList.toggle('hidden', !h || !xong); $('#fnw').hidden = np;
    $('#tomtat').hidden = h; $('#tomtat').textContent = 'Chủ phòng chọn: ' + (C ? C.ten + ', ' + (np ? 'ngữ pháp, ' : 'từ vựng, ') + tenBai(c) : 'bộ ' + c.file.replace(/\.\w+$/, '')) + '.' + (ng && ng !== 'en' && !np ? ' Kiểu chơi: ' + KIEU.find(x => x[0] === c.kieu)[1].toLowerCase() + '.' : '');
    if (!h) return;
    const GON = { ng: ['Ngôn ngữ', NG[ng]], ff: ['Bộ từ', c.file.replace(/\.\w+$/, '')], cap: ['Cấp độ', C && C.ten], nd: ['Học', np ? 'Ngữ pháp' : 'Từ vựng'], bai: ['Nội dung', tenBai(c)], kieu: ['Kiểu chơi', KIEU.find(x => x[0] === c.kieu)[1]], doc: ['Hiện chữ', C && tenDoc(c)] };
    for (const b of BC) { const k = b.dataset.b, i = L.indexOf(k); b.hidden = i < 0 || i > vt; b.classList.toggle('dang', i === vt); if (!b.hidden && i < vt) { const g = b.firstElementChild; g.textContent = ''; g.append(el('span', '', GON[k][0]), el('b', '', GON[k][1]), el('u', '', 'Đổi')); } }
    if (mo === 'ng') {
      const N = $('#ng'); N.textContent = ''; for (const k of ['en', 'zh', 'ja', '']) { if (k ? !KHO.some(x => x.k.startsWith(k)) : !Object.keys(r.files).length) continue; const b = nut(NG[k], false, () => sang('ng', k ? { set: (nho(k) && cap(nho(k)[0]) || KHO.find(x => x.k.startsWith(k))).k, les: [0], loai: 'tv' } : { set: '', les: [], loai: 'tv' })); b.append(el('small', '', { en: 'TOEIC 1 đến 6', zh: 'HSK 1 đến 6', ja: 'JLPT N5 đến N1', '': 'Từ trong thư mục data' }[k])); N.append(b); }
      const cu = doc('vbcuoi', null), ht = $('#hoctiep'), D = cu && cap(cu.set), ok = D && (cu.les || []).every(i => (cu.loai === 'np' ? D.np : D.bai)[i]); ht.hidden = !ok; if (ok) { ht.textContent = 'Như lần trước: ' + D.ten + ', ' + (cu.loai === 'np' ? 'ngữ pháp, ' : 'từ vựng, ') + tenBai(cu); ht.onclick = () => { gui(cu); mo = 'xong'; vePhong(room); }; }
    }
    if (mo === 'cap') { const P = $('#cap'); P.textContent = ''; for (const x of KHO.filter(x => x.k.startsWith(ng))) { const b = nut(x.ten, false, () => { nho(ng, [x.k]); sang('cap', { set: x.k, les: [0], loai: 'tv' }); }); b.append(el('small', '', x.ghi)); P.append(b); } }
    if (mo === 'nd') {
      const P = $('#nd'); P.textContent = ''; const tu = C.bai.reduce((a, x) => a + x[1], 0), nn = C.np.reduce((a, x) => a + x[2], 0);
      const a = nut('Từ vựng', false, () => sang('nd', { loai: 'tv', les: [baiTiep(C.k, C.bai)] })); a.append(el('small', '', tu.toLocaleString('vi') + ' từ, ' + C.bai.length + ' chủ đề')); P.append(a);
      if (nn) { const b = nut('Ngữ pháp', false, () => sang('nd', { loai: 'np', les: [baiTiep('np-' + C.k, C.np)] })); b.append(el('small', '', nn + ' ngữ pháp, ' + C.np.length + ' bài')); P.append(b); }
    }
    if (mo === 'bai') {
      const M = np ? C.np : C.bai, D = hs.hoc[(np ? 'np-' : '') + C.k] || {}, B = $('#bai'), les = c.les.length ? c.les : null, key = C.k + c.loai + tk + JSON.stringify(D);
      $('#bait').textContent = np ? 'Chọn bài ngữ pháp' : 'Chọn chủ đề'; $('#baig').textContent = np ? 'Bấm vào bài để chọn. Trận sẽ hỏi hết các câu của bài đó.' : 'Có thể chọn nhiều chủ đề cùng lúc.'; $('#cacap').parentNode.hidden = $('#baitiep').hidden = np;
      $('#cacap').setAttribute('aria-pressed', !les); $('#cacap').onclick = () => { gui({ les: les ? [] : [0] }); vePhong(room); };
      if (veBai !== key) {                          // chỉ dựng lại danh sách khi đổi cấp độ hoặc nội dung
        veBai = key; $('#timb').value = ''; B.textContent = ''; B.classList.toggle('np', np);
        M.forEach((x, i) => { const b = nut('', false, () => { if (np) return sang('bai', { les: [i] }); let L = room.cfg.les.slice(); L = L.includes(i) ? L.filter(y => y !== i) : [...L, i]; if (!L.length) L = [i]; gui({ les: L.sort((a, b) => a - b) }); vePhong(room); }); b.append(el('b', '', 'Bài ' + (i + 1)), el('span', '', x[0]), el('i', '', D[i] != null ? 'đúng ' + D[i] + '%' : x[1] + (np ? ' câu' : ' từ'))); B.append(b); });
        const b = B.children[les ? les[0] : 0]; if (b) B.scrollTop = b.offsetTop - B.offsetTop - 60;
      }
      [...B.children].forEach((b, i) => b.setAttribute('aria-pressed', !!les && les.includes(i)));
      const n = (les || C.bai.map((_, i) => i)).reduce((a, i) => a + (C.bai[i] ? C.bai[i][1] : 0), 0); $('#baitiep').textContent = 'Tiếp tục với ' + (les ? les.length + ' chủ đề' : 'cả cấp độ') + ' (' + n.toLocaleString('vi') + ' từ)';
    }
    if (mo === 'kieu') { const K = $('#kieu'); K.textContent = ''; for (const [k, a, b] of KIEU) { const n = nut(a, false, () => sang('kieu', { kieu: k })); n.append(el('small', '', ng === 'zh' ? b.replace('Kanji', 'chữ Hán').replace('tiếng Nhật', 'tiếng Trung') : b)); K.append(n); } }
    if (mo === 'doc') {
      const ja = ng === 'ja', d = $('#doc'); $('#doct').textContent = ja ? 'Từ có Kanji thì hiện thế nào?' : 'Chữ Hán hiện thế nào?'; d.textContent = '';
      const a = nut(ja ? 'Chỉ Kanji' : 'Chỉ chữ Hán', false, () => sang('doc', { doc: 'kanji' })), b = nut(ja ? 'Kanji kèm Hiragana' : 'Chữ Hán kèm pinyin', false, () => sang('doc', { doc: 'both' })); a.append(el('small', '', 'Khó hơn, luyện nhớ mặt chữ')); b.append(el('small', '', 'Dễ hơn, thấy luôn cách đọc')); d.append(a, b);
    }
  }
  const baiTiep = (k, M) => { const D = hs.hoc[k] || {}, i = M.findIndex((_, i) => !(D[i] >= 80)); return i < 0 ? 0 : i; };   // bài đầu tiên chưa đạt 80%
  const bo = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/gi, 'd').toLowerCase();
  $('#timb').oninput = e => { const q = bo(e.target.value.trim()); [...$('#bai').children].forEach(b => { b.hidden = q && !bo(b.textContent).includes(q); b.style.display = b.hidden ? 'none' : ''; }); };
  S.on('room', vePhong);

  /* ---------- kết quả trận: ghi tiến độ, liệt kê từ cần ôn ---------- */
  let T = null;
  S.on('q', q => { if (q.i === 0 || !T) T = { d: 0, n: 0, sai: [] }; if (q.i === 0 && chu() && room.cfg.set) { const { set, les, loai, kieu, doc: d } = room.cfg; ghi('vbcuoi', { set, les, loai, kieu, doc: d }); } });
  S.on('res', r => { if (!T) T = { d: 0, n: 0, sai: [] }; T.n++; if (r.ok[me]) T.d++; else T.sai.push(r); });
  S.on('end', r => {
    const t = T || { d: 0, n: 0, sai: [] }, c = room && room.cfg; T = null; const o = $('#onlai'); o.textContent = ''; if (!c) return;
    const win = r.w >= 0 && (r.wid ? r.wid === S.id : r.w === me);
    if (t.n) {
      hs.cau += t.n; hs.dung += t.d; hs.tran++; if (win) hs.thang++; if (c.set && c.les.length === 1 && t.n >= 5) { const kk = (c.loai === 'np' ? 'np-' : '') + c.set, h = hs.hoc[kk] = hs.hoc[kk] || {}; h[c.les[0]] = Math.max(h[c.les[0]] || 0, Math.round(t.d / t.n * 100)); }
      hs.ten = nm() === 'Chiến binh' ? hs.ten : nm(); luu(); diemDanh(true);
      o.append(el('p', 'sub', 'Bạn trả lời đúng ' + t.d + ' trong ' + t.n + (c.loai === 'np' ? ' câu.' : ' từ.')));
    }
    if (t.sai.length) { o.append(el('h2', '', c.loai === 'np' ? 'Câu cần ôn lại' : 'Từ cần ôn lại')); const u = el('ul'); for (const x of t.sai) { const l = el('li'), d = el('div'), b = el('b', '', x.w); b.lang = x.lang || 'en'; if (x.f) veCau(b, x.f); d.append(b, el('span', '', x.lang === 'en' && x.r ? '/' + x.r + '/' : x.r || ''), el('i', '', x.m)); const n = el('button', 'nut', 'Nghe'); n.onclick = () => docTu(x); l.append(d); if (x.dang !== 'dung') l.append(n); u.append(l); } o.append(u); }
  });
  $('#venha').onclick = () => $('#leave').click();
  const m = $('#leave').onclick; $('#leave').onclick = e => { m(e); scrollTo(0, 0); ve(); };
  ve(); setInterval(() => { if (document.body.classList.contains('onha')) ve(); }, 60000);
  window.__nha = { el, doc, ghi, nut, luu, diemDanh, ve, NG, get KHO() { return KHO; }, get hs() { return hs; }, get tk() { return tk; } };
})();
