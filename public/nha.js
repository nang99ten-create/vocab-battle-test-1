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
  const KIEU = [['type', 'Gõ từ', 'Nhìn từ, gõ cách đọc rồi chọn nghĩa'], ['listen', 'Nghe', 'Chỉ nghe, không thấy từ, rồi chọn nghĩa'], ['read', 'Nhìn từ', 'Nhìn từ rồi chọn 1 trong 4 nghĩa']];
  const cap = k => KHO && KHO.find(x => x.k === k), chu = () => room && room.code !== 'train' && room.me === 0, nho = (l, d) => { const m = doc('vbchon', {}); if (d) { m[l] = d; ghi('vbchon', m); } return m[l]; };
  S.emit('kho', {}, x => { KHO = x; if (room && room.cfg) vePhong(room); });
  const nut = (x, on, f, c) => { const b = el('button', c, x); b.type = 'button'; b.setAttribute('aria-pressed', !!on); b.onclick = f; return b; };
  let veBai = '';
  function vePhong(r) {
    if (!r || r.code === 'train' || r.state !== 'lobby' || !KHO) return; const c = r.cfg, ng = c.set ? c.set.slice(0, 2) : '', C = cap(c.set), h = r.me === 0, solo = r.players.some(p => p.bot);
    $('#lbt').textContent = solo ? 'Chơi với máy' : 'Phòng chờ'; $('#moi').hidden = solo; $('#chontu').hidden = !h;
    const les = c.les.length ? c.les : null;
    $('#tomtat').textContent = (C ? C.ten + ', ' + (les ? les.length > 3 ? les.length + ' bài' : les.map(i => 'Bài ' + (i + 1) + ' ' + C.bai[i][0]).join('; ') : 'cả cấp độ') : 'Bộ ' + c.file.replace(/\.\w+$/, '')) + ' (' + r.pool + ' từ).' + (ng && ng !== 'en' ? ' Kiểu chơi: ' + KIEU.find(x => x[0] === c.kieu)[1].toLowerCase() + '.' : '');
    if (!h) return;
    const N = $('#ng'); N.textContent = ''; for (const k of ['en', 'zh', 'ja', '']) { if (k ? !KHO.some(x => x.k.startsWith(k)) : !Object.keys(r.files).length) continue; N.append(nut(NG[k], ng === k, () => { const m = k && nho(k); guiCfg(k ? { set: m && cap(m[0]) ? m[0] : KHO.find(x => x.k.startsWith(k)).k, les: m ? m[1] : [0] } : { set: '', les: [] }); })); }
    const P = $('#cap'); P.textContent = ''; P.hidden = !ng; for (const x of KHO.filter(x => ng && x.k.startsWith(ng))) { const b = nut(x.ten, x.k === c.set, () => { const L = [baiTiep(x)]; nho(ng, [x.k, L]); guiCfg({ set: x.k, les: L }); }); b.append(el('small', '', x.ghi)); P.append(b); }
    $('#baiw').hidden = !C; $('#ffw').hidden = !!C; $('#kieuw').hidden = !ng || ng === 'en';
    if (C) {
      $('#cacap').setAttribute('aria-pressed', !les); $('#cacap').onclick = () => guiCfg({ les: les ? [] : [0] });
      const D = hs.hoc[C.k] || {}, B = $('#bai'), key = C.k + tk + JSON.stringify(D);
      if (veBai !== key) {                          // chỉ dựng lại danh sách khi đổi cấp độ
        veBai = key; $('#timb').value = ''; B.textContent = '';
        C.bai.forEach((x, i) => { const b = nut('', false, () => { let L = room.cfg.les.slice(); L = L.includes(i) ? L.filter(y => y !== i) : [...L, i]; if (!L.length) L = [i]; nho(C.k.slice(0, 2), [C.k, L]); guiCfg({ set: C.k, les: L }); }); b.append(el('b', '', 'Bài ' + (i + 1)), el('span', '', x[0]), el('i', '', D[i] != null ? 'đúng ' + D[i] + '%' : x[1] + ' từ')); B.append(b); });
        const b = B.children[les ? les[0] : 0]; if (b) B.scrollTop = b.offsetTop - B.offsetTop - 60;
      }
      [...B.children].forEach((b, i) => b.setAttribute('aria-pressed', !!les && les.includes(i)));
    }
    if (!$('#kieuw').hidden) {
      const K = $('#kieu'); K.textContent = ''; for (const [k, a, b] of KIEU) { const n = nut(a, c.kieu === k, () => guiCfg({ kieu: k })); n.append(el('small', '', b)); K.append(n); }
      const ja = ng === 'ja', an = c.kieu === 'listen'; $('#doct').textContent = ja ? 'Từ có Kanji thì hiện' : 'Chữ Hán thì hiện'; $('#doct').hidden = $('#doc').hidden = an; const d = $('#doc'); d.textContent = '';
      d.append(nut(ja ? 'Chỉ Kanji' : 'Chỉ chữ Hán', c.doc === 'kanji', () => guiCfg({ doc: 'kanji' })), nut(ja ? 'Kanji kèm Hiragana' : 'Chữ Hán kèm pinyin', c.doc === 'both', () => guiCfg({ doc: 'both' })));
    }
  }
  const baiTiep = x => { const D = hs.hoc[x.k] || {}, i = x.bai.findIndex((_, i) => !(D[i] >= 80)); return i < 0 ? 0 : i; };   // bài đầu tiên chưa đạt 80%
  const bo = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/gi, 'd').toLowerCase();
  $('#timb').oninput = e => { const q = bo(e.target.value.trim()); [...$('#bai').children].forEach(b => { b.hidden = q && !bo(b.textContent).includes(q); b.style.display = b.hidden ? 'none' : ''; }); };
  S.on('room', vePhong);

  /* ---------- kết quả trận: ghi tiến độ, liệt kê từ cần ôn ---------- */
  let T = null;
  S.on('q', q => { if (q.i === 0 || !T) T = { d: 0, n: 0, sai: [] }; });
  S.on('res', r => { if (!T) T = { d: 0, n: 0, sai: [] }; T.n++; if (r.ok[me]) T.d++; else T.sai.push(r); });
  S.on('end', r => {
    const t = T || { d: 0, n: 0, sai: [] }, c = room && room.cfg; T = null; const o = $('#onlai'); o.textContent = ''; if (!c) return;
    const win = r.w >= 0 && (r.wid ? r.wid === S.id : r.w === me);
    if (t.n) {
      hs.cau += t.n; hs.dung += t.d; hs.tran++; if (win) hs.thang++; if (c.set && c.les.length === 1 && t.n >= 5) { const h = hs.hoc[c.set] = hs.hoc[c.set] || {}; h[c.les[0]] = Math.max(h[c.les[0]] || 0, Math.round(t.d / t.n * 100)); }
      hs.ten = nm() === 'Chiến binh' ? hs.ten : nm(); luu(); diemDanh(true);
      o.append(el('p', 'sub', 'Bạn trả lời đúng ' + t.d + ' trong ' + t.n + ' từ.'));
    }
    if (t.sai.length) { o.append(el('h2', '', 'Từ cần ôn lại')); const u = el('ul'); for (const x of t.sai) { const l = el('li'), d = el('div'), b = el('b', '', x.w); b.lang = x.lang || 'en'; d.append(b, el('span', '', x.lang === 'en' && x.r ? '/' + x.r + '/' : x.r || ''), el('i', '', x.m)); const n = el('button', 'nut', 'Nghe'); n.onclick = () => docTu(x); l.append(d, n); u.append(l); } o.append(u); }
  });
  $('#venha').onclick = () => $('#leave').click();
  const m = $('#leave').onclick; $('#leave').onclick = e => { m(e); scrollTo(0, 0); ve(); };
  ve(); setInterval(() => { if (document.body.classList.contains('onha')) ve(); }, 60000);
  window.__nha = { get hs() { return hs; }, get tk() { return tk; } };
})();
