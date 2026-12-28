/* TRANG CHỦ + PHÒNG CHỜ: chọn cấp độ và bài học, tài khoản hoặc chơi khách, điểm danh, lưu kết quả học. */
(function () {
  'use strict';
  const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
  const doc = (k, d) => { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (_) { return d; } };
  const ghi = (k, v) => { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, JSON.stringify(v)); } catch (_) { /* máy chặn lưu: vẫn chơi được */ } };

  /* ---------- tiến độ: khách giữ trên máy, có tài khoản thì máy chủ giữ ---------- */
  const api = {};
  const TRONG = () => ({ ten: '', dung: 0, cau: 0, tran: 0, thang: 0, dkt: 0, dkw: 0, ky: 0, lon: 0, nboss: 0, hboss: 0, hoc: {}, ngay: [], tu: {}, av: 0, diem: 0, nv: {}, ngon: [], cap: {}, an: 0, trum: '' });
  let khach = { ...TRONG(), ...doc('vbhs', {}) }, tk = null, hs = khach;                       // tk: tên tài khoản đang đăng nhập
  const homNay = () => new Date(Date.now() + 7 * 36e5).toISOString().slice(0, 10), lui = (d, n) => new Date(Date.parse(d + 'T00:00:00Z') - n * 864e5).toISOString().slice(0, 10);
  const chuoi = () => { const s = new Set(hs.ngay), n0 = homNay(); let d = s.has(n0) ? n0 : lui(n0, 1), n = 0; while (s.has(d)) { n++; d = lui(d, 1); } return n; };
  /* Có tài khoản: hồ sơ lần trước được giữ trên máy (vbhd) để hiện ngay, không phải đợi nối máy chủ (tam). Thay đổi được gửi lên theo từng phần (gop-hs.js) nên hai máy cùng học không xóa mất của nhau.
   * goc: bản máy chủ đưa về lần cuối. dang: phần đang gửi { id, l }, chưa được trả lời thì gửi lại đúng phần đó, máy chủ không cộng hai lần. vao: máy chủ đã nhận ra phiên đăng nhập của kết nối này */
  const GH = window.GopHs; let tam = false, goc = '', dang = null, bay = 0, vao = false, choTk = [];
  { const c = doc('vbhd', null); if (doc('vbtk', '') && c && c.u && c.d) { tk = c.u; hs = { ...TRONG(), ...c.d }; goc = JSON.stringify({ ...TRONG(), ...(c.g || c.d) }); dang = c.dang && c.dang.id && c.dang.l ? c.dang : null; tam = true; } }
  const daGui = () => { const g = JSON.parse(goc); return dang ? GH.ap(g, dang.l) : g; }, ghiMay = () => ghi('vbhd', { u: tk, d: hs, g: JSON.parse(goc), ...(dang ? { dang } : {}) });
  const luu = () => { if (!tk) return ghi('vbhs', khach); ghiMay(); guiHs(); };
  function guiHs() {
    if (tam || !tk || !vao || bay || !S.connected) return; if (!dang) { const l = GH.lech(JSON.parse(goc), hs); if (!l) return; dang = { id: 'h' + Date.now().toString(36) + Math.random().toString(36).slice(2, 10), l }; ghiMay(); }
    const u = tk, d = dang, lai = ms => { clearTimeout(bay); bay = setTimeout(() => { bay = 0; guiHs(); }, ms); }; lai(12000);
    S.emit('tk:luu', d, x => { if (tk !== u) return; if (x && x.d) { clearTimeout(bay); bay = 0; nhan(x); } else if (x && x.het) { clearTimeout(bay); bay = 0; vao = false; tiep(); } else lai(5000); });
  }
  function nhan(x) {
    let them = null; const moi = { ...TRONG(), ...x.d }, cung = goc && x.u === tk; if (cung) them = GH.lech(daGui(), hs); if (!cung || (dang && (x.nh || []).includes(dang.id))) dang = null;
    tam = false; vao = true; tk = x.u; if ('dp' in x) { coDP = !!x.dp; coMK = !!x.mk; noiVoi = x.lk || []; } goc = JSON.stringify(moi); hs = moi; if (dang) hs = GH.ap(hs, dang.l); if (them) hs = GH.ap(hs, them);
    ghiMay(); if (dang || them) guiHs(); congDK(); ve(); choTk.splice(0).forEach(f => f());
  }
  let coMK = true, noiVoi = [];                          // tài khoản có mật khẩu không; đã nối với g (Google), f (Facebook)
  let coDP = true;                                       // tài khoản đã có mật khẩu dự phòng chưa
  /* trang Đối kháng ghi kết quả vào hàng chờ vbdk = [[thắng, online]], về đây thì cộng vào hồ sơ */
  function congDK() { const q = doc('vbdk', []); if (!Array.isArray(q) || !q.length) return; if (tam || (!tk && doc('vbtk', ''))) return; ghi('vbdk', null); let w = 0; for (const x of q) if (x && x[0]) w++; hs.dkt += q.length; hs.dkw += w; tang({ tran: q.length, thang: w }); luu(); }
  const soTran = () => ({ t: hs.tran + hs.dkt, w: hs.thang + hs.dkw, p: hs.tran + hs.dkt ? Math.round((hs.thang + hs.dkw) / (hs.tran + hs.dkt) * 100) + '%' : '0%' });
  function het() { tam = false; goc = ''; dang = null; clearTimeout(bay); bay = 0; choTk = []; ghi('vbhd', null); tk = null; hs = khach; ghi('vbtk', null); congDK(); ve(); }
  function diemDanh(tuDong) {
    const xong = () => { ve(); if (!tuDong) $('#ddghi').textContent = 'Đã điểm danh. Mai quay lại để giữ chuỗi nhé.'; };
    if (hs.ngay.includes(homNay())) return;
    if (tam || (tk && !vao)) return void choTk.push(() => diemDanh(tuDong));
    if (tk) return S.emit('tk:diemdanh', {}, x => { if (x && x.ok) { nhan(x); xong(); } else if (x && x.het) het(); });
    khach.ngay = [...new Set([...khach.ngay, homNay()])].slice(-400); khach.ky = Math.max(khach.ky, chuoi()); ghi('vbhs', khach); xong();
  }
  /* ---------- cấp độ người chơi, sao, từ đã thuộc, nhiệm vụ ---------- */
  const sao = p => (p >= 95 ? 3 : p >= 80 ? 2 : p >= 60 ? 1 : 0), dem = s => (s ? s.length / 4 : 0);
  const KH = (np, set) => (np ? 'np3-' : 'b3-') + set;   // điểm từng bài. Bài đã xếp lại theo giáo trình tối 23/12/2026 nên dùng khóa mới, điểm cũ vẫn giữ trong tổng số sao
  const tongSao = pre => Object.keys(hs.hoc).filter(k => !pre || /^(b3|np3|on|thi|de)-/.test(k) && k.replace(/^(b3|np3|on|thi|de)-/, '') === pre).reduce((a, k) => a + Object.values(hs.hoc[k]).reduce((b, p) => b + sao(p), 0), 0);
  const thuoc = k => dem((hs.tu[k] || {}).b), tongThuoc = () => Object.keys(hs.tu).reduce((a, k) => a + thuoc(k), 0);
  const DANH = [[50, 'Huyền thoại'], [35, 'Đại sư'], [20, 'Cao thủ'], [10, 'Chiến binh'], [5, 'Học trò'], [1, 'Tân binh']];
  function nguoi() { const x = hs.dung * 2 + (hs.thang + hs.dkw) * 15 + tongSao() * 20 + hs.diem; let c = 1; while (30 * c * (c + 1) <= x) c++; const a = 30 * c * (c - 1), b = 30 * c * (c + 1); return { x, c, a, b, ten: DANH.find(d => c >= d[0])[1] }; }
  // đúng lần 1: ghi nhớ tạm; đúng lần 2: đã thuộc; sai thì lùi 1 bậc
  function ghiTu(set, h, dung) { const T = hs.tu[set] = hs.tu[set] || { a: '', b: '' }, co = s => { for (let i = 0; i < s.length; i += 4) if (s.slice(i, i + 4) === h) return i; return -1; }, bo = k => { const i = co(T[k]); if (i < 0) return false; T[k] = T[k].slice(0, i) + T[k].slice(i + 4); return true; }; if (dung) { if (co(T.b) >= 0) return 0; if (bo('a')) { T.b += h; return 1; } T.a += h; return 0; } if (bo('b')) { T.a += h; return -1; } bo('a'); return 0; }
  const NV2 = [['thuoc', 5, 'Thuộc thêm 5 từ', 40], ['bai', 1, 'Đạt 2 sao ở một bài', 40], ['np', 1, 'Chơi 1 trận ngữ pháp', 30], ['on', 1, 'Làm xong 1 đề ôn tập', 50]], NV3 = [['tran', 2, 'Chơi 2 trận từ vựng', 20], ['thang', 1, 'Thắng 1 trận', 30]];
  // mỗi ngôn ngữ đã chọn có 1 nhiệm vụ riêng, cộng 2 nhiệm vụ chung
  const nhiemVu = () => { const n = Math.floor(Date.parse(homNay()) / 864e5), x = [...NV2, ...NV3]; return [...ngonHoc().map(l => ['th' + l, 1, 'mọi việc hôm nay của t' + NG[l].slice(1), 100]), ['dung', 20, 'Trả lời đúng 20 câu', 30], x[n % x.length]]; };
  const VT = ['dung', 'then', 'thzh', 'thja', 'thuoc', 'bai', 'np', 'on', 'tran', 'thang'];       // vị trí đánh dấu đã nhận điểm của từng nhiệm vụ
  const nvNay = () => { if (!hs.nv || hs.nv.d !== homNay()) hs.nv = { d: homNay(), xong: 0 }; return hs.nv; };
  function tang(o) { const v = nvNay(), xong = []; for (const k in o) v[k] = (v[k] || 0) + Math.max(0, o[k]); nhiemVu().forEach(([k, n, t, p]) => { const i = VT.indexOf(k); if ((v[k] || 0) >= n && !(v.xong & (1 << i))) { v.xong |= 1 << i; hs.diem += p; xong.push(t + ' (+' + p + ' điểm)'); } }); return xong; }
  const MAT = ['', '', 'Hùng HUST', '', 'Bác Sĩ Duy', '', 'Lux Slight', 'Mặc Dạ', 'Selina', 'Yeti Hydrosmind', 'Nyxaria', 'Voltra', 'Richter', 'Ariael', 'Amanzo', 'Zhalech', 'Hurri Kaine', 'Levi Hydrosmind', 'Caelor', 'Cinder Magma', 'Vexor', 'Volhaad', 'Steelwie'];
  const mat = (e, i) => { e.style.backgroundImage = 'url(/sprites/nha/mat/' + i + '.webp)'; }, avNay = () => (MAT[hs.av - 1] ? hs.av - 1 : 17);   // ô trống trong MAT: nhân vật đã bỏ, giữ chỗ để số ảnh đại diện đã lưu không lệch
  function veNguoi() {
    const n = nguoi(), i = avNay(), g = document.querySelector('#picks .pk[data-i="' + CHS.findIndex(c => c.n === MAT[i]) + '"] img'), c = cap(hs.cap[ngonHoc()[0]]) || cap((doc('vbcuoi', null) || {}).set) || (KHO && KHO[0]), u = g && g.getAttribute('src');
    mat($('#mat'), i); if (u && $('#nvimg').getAttribute('src') !== u) $('#nvimg').src = u; $('#capn').textContent = 'Cấp ' + n.c + ', ' + n.ten; $('#xpb').style.width = (n.x - n.a) / (n.b - n.a) * 100 + '%'; $('#xpt').textContent = 'Còn ' + (n.b - n.x) + ' điểm nữa lên cấp ' + (n.c + 1);
    { const x = window.__th && window.__th.hoSo ? window.__th.hoSo() : null, d = $('#sngon'); $('#stu').textContent = (x ? Math.max(x.tu, tongThuoc()) : tongThuoc()).toLocaleString('vi'); d.textContent = ''; if (x) for (const y of x.ngon) { const o = el('div'); o.append(el('dt', '', y.ten), el('dd', '', so1(y.pt) + '%')); d.append(o); } } $('#ssao').textContent = tongSao(); { const x = soTran(); $('#swin').textContent = x.w + '/' + x.t; $('#srate').textContent = x.p; }
    const v = nvNay(), N = $('#nv'); N.textContent = ''; nhiemVu().filter(x => !/^th(en|zh|ja)$/.test(x[0])).forEach(([k, m, t, p]) => { const d = Math.min(m, v[k] || 0), x = v.xong & (1 << VT.indexOf(k)), l = el('li', x ? 'xong' : ''), b = el('div', 'tien'), s = el('i'); s.style.width = (x ? 1 : d / m) * 100 + '%'; b.append(s); l.append(el('span', '', t), el('b', '', x ? 'Xong' : '+' + p + ' điểm'), b, el('small', '', (x ? m : d) + '/' + m)); N.append(l); });
  }
  const so1 = p => (p >= 100 || p === 0 ? Math.round(p) : p < 0.1 ? '0,1' : (Math.floor(p * 10) / 10).toString().replace('.', ','));
  /* Tổng kết từ đầu tới giờ, dùng ở Thống kê và trang Tiến độ */
  window.TongKet = () => { const x = window.__th.hoSo(), o = el('dl', 'so3 tongket'), de = Object.keys(hs.hoc).filter(k => /^(on|thi|de)-/.test(k)).reduce((a, k) => a + Object.keys(hs.hoc[k]).length, 0); for (const [a, b] of [['Bài mới đã học', window.__th.soBaiXong()], ['Bài tập đã làm', x.bt], ['Lần ôn tập', (hs.lon || 0) + de], ['Lần đánh trùm', hs.nboss || 0], ['Trùm đã hạ', hs.hboss || 0], ['Câu trả lời đúng', hs.dung]]) { const d = el('div'); d.append(el('dt', '', a), el('dd', '', b.toLocaleString('vi'))); o.append(d); } return o; };
  const phan = (a, b) => { const p = b ? a / b * 100 : 0; return (p > 0 && p < 10 ? p.toFixed(1).replace('.', ',') : Math.floor(p)) + '%'; };
  MAT.forEach((t, i) => { if (!t) return; const b = el('button', 'mat'); b.type = 'button'; b.dataset.i = i; b.title = t; b.setAttribute('aria-label', t); b.onclick = () => { hs.av = i + 1; luu(); veNguoi(); $('#dAv').close(); }; $('#avs').append(b); });
  $('#nvbtn').onclick = () => { [...$('#avs').children].forEach(b => { const i = +b.dataset.i; mat(b, i); b.setAttribute('aria-pressed', i === avNay()); }); $('#dAv').showModal(); };
  const ngonHoc = () => hs.ngon.filter(x => !KHO || KHO.some(k => k.k.startsWith(x)));
  $('#nm').addEventListener('change', () => { hs.ten = $('#nm').value.trim().slice(0, 14); luu(); });
  function ve() {
    veNguoi();
    const n = homNay(), co = hs.ngay.includes(n), th = (new Date(n + 'T00:00:00Z').getUTCDay() + 6) % 7, t2 = lui(n, th);
    $('#chuoi').textContent = chuoi(); $('#tuan').textContent = '';
    ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'].forEach((x, i) => { const d = lui(t2, -i), l = el('li', (hs.ngay.includes(d) ? 'co ' : '') + (i === th ? 'nay' : ''), x); l.setAttribute('aria-label', x + (hs.ngay.includes(d) ? ': đã điểm danh' : ': chưa điểm danh')); $('#tuan').append(l); });
    $('#ddanh').disabled = co; $('#ddanh').textContent = co ? 'Hôm nay đã điểm danh' : 'Điểm danh hôm nay';
    if (!co) $('#ddghi').textContent = ''; $('#tkbtn').textContent = !tk ? 'Đăng nhập' : coMK ? tk : hs.ten || tk;
    if (!$('#nm').value) $('#nm').value = hs.ten || (tk || '').slice(0, 14);
    if (tk) {
      const L = [['Chuỗi dài nhất', Math.max(hs.ky, chuoi()) + ' ngày'], ['Ngày đã học', hs.ngay.length], ['Từ trả lời đúng', hs.dung + '/' + hs.cau], ['Đấu từ vựng', 'thắng ' + hs.thang + '/' + hs.tran], ['Đối kháng', 'thắng ' + hs.dkw + '/' + hs.dkt], ['Tỉ lệ thắng chung', soTran().p]];
      $('#tks').textContent = ''; for (const [a, b] of L) { const d = el('div'); d.append(el('dt', '', a), el('dd', '', b)); $('#tks').append(d); }
    }
    $('#tkf').hidden = !!tk || quen; $('#tkq').hidden = !quen; $('#tki').hidden = !tk || quen; $('#tkdp').hidden = !tk || coDP; $('#tkdoi').hidden = !tk || !coDP || !coMK; $('#tkten').textContent = !tk ? '' : coMK ? tk : hs.ten || tk; veNgoai(); $('#tkbtn').classList.toggle('nhac', !!tk && !coDP);
    if (api.sauVe) { const f = api.sauVe; api.sauVe = null; try { f(); } catch (e) { console.error(e); } finally { api.sauVe = f; } }   // phần Tự học vẽ thêm SAU cùng: nó lỗi thì nhiệm vụ, điểm danh vẫn hiện đủ
  }
  $('#ddanh').onclick = () => diemDanh(false);

  /* ---------- đăng nhập ---------- */
  let moi = false, quen = false;
  const kieuTk = m => { moi = m; $('#tkmoi').hidden = !m; $('#tkp2').required = $('#tkd').required = m; $('#tkquen').hidden = m; $('#tkt').textContent = $('#tkgui').textContent = m ? 'Tạo tài khoản' : 'Đăng nhập'; $('#tkp').autocomplete = m ? 'new-password' : 'current-password'; $('#tkl').textContent = ''; $('#tkg').textContent = m ? 'Tên 3 đến 16 ký tự: chữ không dấu, số, gạch dưới. Hai mật khẩu đều từ 8 ký tự. Mật khẩu dự phòng dùng để lấy lại tài khoản khi quên, nên ghi ra giấy và cất riêng. Chuỗi ngày học trên máy này sẽ được chuyển vào tài khoản.' : ''; document.querySelectorAll('#tkc button').forEach(b => b.setAttribute('aria-pressed', (b.dataset.v === 'moi') === m)); };
  document.querySelectorAll('#tkc button').forEach(b => { b.onclick = () => kieuTk(b.dataset.v === 'moi'); });
  $('#tkbtn').onclick = () => { quen = false; ve(); $('#hlf').hidden = true; $('#hlb').hidden = false; $('#hlx').textContent = ''; $('#tkxf').hidden = true; $('#dTk').showModal(); moNgoai(); };
  // Băm mật khẩu ngay trên máy người chơi, mật khẩu thật không rời khỏi máy
  async function khoa(u, p) {
    const e = new TextEncoder(), k = await crypto.subtle.importKey('raw', e.encode(p.normalize('NFKC')), 'PBKDF2', false, ['deriveBits']);
    return [...new Uint8Array(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: e.encode('vocab-battle:' + u), iterations: 210000 }, k, 256))].map(x => x.toString(16).padStart(2, '0')).join('');
  }
  $('#tkf').onsubmit = async e => {
    e.preventDefault(); const u = $('#tku').value.trim().toLowerCase(), p = $('#tkp').value, l = $('#tkl'), b = $('#tkgui'); l.textContent = '';
    if (!/^[a-z0-9_]{3,16}$/.test(u)) { l.textContent = 'Tên tài khoản gồm 3 đến 16 ký tự: chữ không dấu, số hoặc gạch dưới.'; return; }
    if (moi && p.length < 8) { l.textContent = 'Mật khẩu cần ít nhất 8 ký tự.'; return; }
    if (moi && p !== $('#tkp2').value) { l.textContent = 'Hai lần nhập mật khẩu chưa giống nhau.'; return; }
    const dp = $('#tkd').value; if (moi && dp.length < 8) { l.textContent = 'Mật khẩu dự phòng cần ít nhất 8 ký tự.'; return; }
    if (moi && dp === p) { l.textContent = 'Mật khẩu dự phòng phải khác mật khẩu chính.'; return; }
    if (!(window.crypto && crypto.subtle)) { l.textContent = 'Đăng nhập chỉ dùng được khi mở web bằng địa chỉ https.'; return; }
    b.disabled = true; b.textContent = 'Đang xử lý…'; const k = await khoa(u, p), k2 = moi ? await khoa(u, dp) : '', xong = () => { clearTimeout(cho); b.disabled = false; b.textContent = moi ? 'Tạo tài khoản' : 'Đăng nhập'; };
    const cho = setTimeout(() => { xong(); l.textContent = 'Mạng chậm quá, thử lại nhé.'; }, 12000);
    S.emit(moi ? 'tk:dangky' : 'tk:vao', moi ? { u, k, k2, khach: { ...khach, ten: $('#nm').value.trim() } } : { u, k }, x => {
      xong(); if (!x || !x.ok) { l.textContent = (x && x.loi) || 'Chưa được, thử lại nhé.'; return; }
      if (moi) { khach = TRONG(); ghi('vbhs', null); } ghi('vbtk', x.tok); for (const i of ['#tkp', '#tkp2', '#tkd']) $(i).value = ''; nhan(x); $('#dTk').close(); nhapKhach();
    });
  };
  /* ---------- đăng nhập bằng Google, Facebook (máy chủ: dang-nhap.js). Nút chỉ hiện khi web đã gắn khóa ---------- */
  let cach = null, gsi = null, khNg = ''; const TEN = { g: 'Google', f: 'Facebook' }, loiNg = t => { $(tk ? '#tknl' : '#tkl').textContent = t; };
  const xongNg = x => { if (!x || !x.ok) { loiNg((x && x.loi) || 'Chưa được, thử lại nhé.'); if (cach) moNgoai(); return; } if (x.noi) { nhan(x); loiNg('Đã nối với ' + TEN[x.noi] + '. Lần sau vào bằng ' + TEN[x.noi] + ' cũng được.'); return; } if (x.moi) { khach = TRONG(); ghi('vbhs', null); } ghi('vbtk', x.tok); quen = false; nhan(x); $('#dTk').close(); nhapKhach(); };
  const guiKhach = () => (tk ? { noi: 1 } : { khach: { ...khach, ten: $('#nm').value.trim() } });
  function moNgoai() { S.emit('tk:cach', {}, x => { cach = x && x.ok ? x : null; veNgoai(); }); }
  function veNgoai() {
    const o = $('#tkng'), n = $('#tknoi'); if (!o || !n) return; const L = cach ? [cach.google && 'g', cach.fb && 'f'].filter(Boolean) : []; o.hidden = !!tk || quen || !L.length; n.hidden = !tk || !L.length; const O = tk ? n : o, kh = $('#dTk').open && !O.hidden ? [tk, cach.nonce, noiVoi.join('')].join() : ''; if (kh && kh === khNg) return; khNg = kh; o.textContent = n.textContent = ''; if (!kh) return;
    if (tk) { n.append(el('h3', '', 'Vào nhanh bằng Google, Facebook'), el('p', 'nho', L.every(x => noiVoi.includes(x)) ? 'Đã nối với ' + L.map(x => TEN[x]).join(' và ') + '.' : 'Nối vào tài khoản này để lần sau khỏi gõ mật khẩu. Tiến độ giữ nguyên.')); const e = el('p', 'loi', ''); e.id = 'tknl'; e.setAttribute('role', 'status'); n.append(e); }
    if (L.includes('g') && !(tk && noiVoi.includes('g'))) { const g = el('div', 'nutgg'); O.append(g); taiGsi().then(() => { if (!g.isConnected || !cach) return; google.accounts.id.initialize({ client_id: cach.google, nonce: cach.nonce, callback: r => S.emit('tk:gg', { the: r.credential, ...guiKhach() }, xongNg) }); google.accounts.id.renderButton(g, { theme: 'filled_black', size: 'large', text: 'continue_with', locale: 'vi', width: Math.min(360, O.clientWidth || 300) }); }, () => { g.append(el('p', 'nho', 'Chưa tải được nút Google. Kiểm tra mạng, hoặc mở web bằng Chrome, Safari.')); }); }
    if (L.includes('f') && !(tk && noiVoi.includes('f'))) { const b = nut('Tiếp tục với Facebook', false, vaoFb, 'nut nutfb'); O.append(b); } if (!tk) O.append(el('p', 'hoac', 'hoặc dùng tên tài khoản'));
  }
  const taiGsi = () => (gsi = gsi || new Promise((ok, loi) => { const s = document.createElement('script'); s.src = 'https://accounts.google.com/gsi/client'; s.async = true; s.onload = ok; s.onerror = () => { gsi = null; loi(); }; document.head.append(s); }));
  async function vaoFb() {
    try { const v = [...crypto.getRandomValues(new Uint8Array(32))].map(x => x.toString(16).padStart(2, '0')).join(''), h = [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(v)))].map(x => x.toString(16).padStart(2, '0')).join(''), r = await fetch('/dn/fb', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ h }) }), x = await r.json(); if (!x.url) throw 0; ghi('vbfb', { v, t: Date.now(), noi: tk ? 1 : 0 }); location.href = x.url; } catch (_) { loiNg('Chưa mở được Facebook, thử lại nhé.'); }
  }
  /* quay về từ Facebook: đưa mã bí mật đang giữ cho máy chủ để nhận tài khoản */
  function veTuFb() {
    const q = new URLSearchParams(location.search).get('dn'); if (!q) return; history.replaceState(null, '', location.pathname); const f = doc('vbfb', null); ghi('vbfb', null); if (q === 'huy') return; const mo9 = t => { $('#dTk').showModal(); moNgoai(); loiNg(t); }; if (q !== 'fb' || !f || Date.now() - f.t > 6e5) return mo9('Đăng nhập Facebook chưa xong, thử lại nhé.');
    const gui9 = () => S.emit('tk:fb', { v: f.v, ...(f.noi ? { noi: 1 } : { khach: { ...khach, ten: $('#nm').value.trim() } }) }, x => { if (!x || !x.ok) return mo9((x && x.loi) || 'Đăng nhập Facebook chưa xong, thử lại nhé.'); if (x.noi) { $('#dTk').showModal(); moNgoai(); } xongNg(x); });
    if (f.noi) { let n = 0; const cho = setInterval(() => { if ((tk && !tam) || ++n > 40) { clearInterval(cho); gui9(); } }, 200); } else gui9();
  }
  /* quên hoặc đổi mật khẩu: nhập mật khẩu dự phòng rồi đặt mật khẩu mới */
  const moQuen = u => { quen = true; ve(); $('#tkqt').textContent = tk ? 'Đổi mật khẩu' : 'Quên mật khẩu'; $('#tkql').textContent = ''; $('#tkqu').value = u || ''; $('#tkqu').readOnly = !!tk; (u ? $('#tkqd') : $('#tkqu')).focus(); };
  $('#tkquen').onclick = () => moQuen($('#tku').value.trim().toLowerCase()); $('#tkdoi').onclick = () => moQuen(tk); $('#tkqve').onclick = () => { quen = false; ve(); };
  $('#tkq').onsubmit = async e => {
    e.preventDefault(); const u = $('#tkqu').value.trim().toLowerCase(), d = $('#tkqd').value, p = $('#tkqp').value, l = $('#tkql'), b = $('#tkqgui'); l.textContent = ''; if (p.length < 8) { l.textContent = 'Mật khẩu mới cần ít nhất 8 ký tự.'; return; } if (p !== $('#tkqp2').value) { l.textContent = 'Hai lần nhập mật khẩu mới chưa giống nhau.'; return; } if (p === d) { l.textContent = 'Mật khẩu mới phải khác mật khẩu dự phòng.'; return; }
    b.disabled = true; const k = await khoa(u, p), k2 = await khoa(u, d), cho = setTimeout(() => { b.disabled = false; l.textContent = 'Mạng chậm quá, thử lại nhé.'; }, 12000);
    S.emit('tk:quen', { u, k, k2 }, x => { clearTimeout(cho); b.disabled = false; if (!x || !x.ok) { l.textContent = (x && x.loi) || 'Chưa được, thử lại nhé.'; return; } for (const i of ['#tkqd', '#tkqp', '#tkqp2']) $(i).value = ''; ghi('vbtk', x.tok); quen = false; nhan(x); $('#dTk').close(); nhapKhach(); });
  };
  // tài khoản cũ chưa có mật khẩu dự phòng: đặt thêm
  $('#tkdp').onsubmit = async e => { e.preventDefault(); const p = $('#tkdpp').value, d = $('#tkdpd').value, l = $('#tkdpl'); l.textContent = ''; if (d.length < 8) { l.textContent = 'Mật khẩu dự phòng cần ít nhất 8 ký tự.'; return; } if (d === p) { l.textContent = 'Mật khẩu dự phòng phải khác mật khẩu chính.'; return; } const k = await khoa(tk, p), k2 = await khoa(tk, d); S.emit('tk:duphong', { k, k2 }, x => { if (!x || !x.ok) { l.textContent = (x && x.loi) || 'Chưa lưu được, thử lại nhé.'; return; } $('#tkdpp').value = $('#tkdpd').value = ''; nhan(x); }); };
  /* Học lại từ đầu: xóa tiến độ học của những tiếng được chọn. Giữ tài khoản, trận thắng, điểm thưởng và chuỗi ngày */
  const boHoc = (o, L) => { for (const k of Object.keys(o.hoc)) if (L.includes(k.replace(/^(b[23]|np[23]?|on|thi|de|ht|tr|tc)-/, '').slice(0, 2))) delete o.hoc[k]; for (const k of Object.keys(o.tu)) if (L.includes(k.slice(0, 2))) delete o.tu[k]; };
  function veXoaHoc() {
    const F = $('#hlf'), O = $('#hlo'), l = $('#hll'); F.hidden = false; O.textContent = l.textContent = ''; $('#hlb').hidden = true; let n = 0;
    for (const x of ['en', 'zh', 'ja']) { const da = window.__th ? window.__th.demHoc(x) : 0, t = Object.keys(hs.tu).filter(k => k.startsWith(x)).reduce((a, k) => a + thuoc(k), 0); if (!da && !t && !hs.ngon.includes(x)) continue; n++; const a = el('label', 'hlc'), c = el('input'); c.type = 'checkbox'; c.value = x; a.append(c, el('span', '', NG[x]), el('small', '', da + ' mục đã tự học, ' + t + ' từ đã thuộc')); O.append(a); }
    if (!n) { l.textContent = 'Chưa có quá trình học nào để xóa.'; $('#hlg').hidden = true; } else $('#hlg').hidden = false; F.scrollIntoView({ block: 'nearest' });
  }
  $('#hlb').onclick = veXoaHoc; $('#hlh').onclick = () => { $('#hlf').hidden = true; $('#hlb').hidden = false; };
  $('#hlf').onsubmit = e => {
    e.preventDefault(); const L = [...document.querySelectorAll('#hlo input:checked')].map(x => x.value), l = $('#hll'), b = $('#hlg'); l.textContent = ''; if (!L.length) { l.textContent = 'Tích vào tiếng muốn học lại từ đầu.'; return; }
    const xong = () => { if (window.__th) window.__th.xoaHoc(L); ghi('vbcuoi', null); const m = doc('vbchon', {}); for (const x of L) delete m[x]; ghi('vbchon', m); $('#hlf').hidden = true; $('#hlb').hidden = false; $('#hlx').textContent = 'Đã xóa quá trình học ' + L.map(x => NG[x].replace('Tiếng', 'tiếng')).join(', ') + '. Bạn bắt đầu lại từ bài 1.'; ve(); };
    if (!tk) { boHoc(hs, L); luu(); return xong(); }
    b.disabled = true; const cho = setTimeout(() => { b.disabled = false; l.textContent = 'Mạng chậm quá, chưa xóa được. Thử lại nhé.'; }, 12000);
    S.emit('th:xoa', { l: L }, x => { clearTimeout(cho); b.disabled = false; if (!x || !x.ok) { l.textContent = (x && x.loi) || 'Chưa xóa được, thử lại nhé.'; return; } nhan(x); xong(); });
  };
  const nhapKhach = () => { if (window.__th) window.__th.hoiGop(); };
  $('#tkra').onclick = () => { S.emit('tk:ra', { tok: doc('vbtk', '') }, () => { }); het(); $('#dTk').close(); };
  $('#tkxoa').onclick = () => { $('#tkxf').hidden = false; $('#tkxf label').textContent = coMK ? 'Nhập mật khẩu để xóa hẳn tài khoản' : 'Gõ chữ XOA để xóa hẳn tài khoản'; $('#tkxp').type = coMK ? 'password' : 'text'; $('#tkxp').focus(); };
  $('#tkxf').onsubmit = async e => { e.preventDefault(); const g = $('#tkxp').value, y = coMK ? { k: await khoa(tk, g) } : { xn: g.trim().toUpperCase().replace('Ó', 'O') }; S.emit('tk:xoa', y, x => { $('#tkxp').value = ''; if (x && x.ok) { het(); $('#dTk').close(); } else $('#tkxl').textContent = (x && x.loi) || 'Chưa xóa được, thử lại nhé.'; }); };
  const tiep = () => { const t = doc('vbtk', ''); if (t) S.emit('tk:tiep', { tok: t }, x => { if (x && x.ok) nhan(x); else if (x && x.het) het(); }); };
  addEventListener('visibilitychange', () => { if (!document.hidden && tk && !room && !document.body.classList.contains('danglam') && S.connected) tiep(); });   // vừa học ở máy khác: mở lại trang là lấy tiến độ mới
  S.on('disconnect', () => { vao = false; clearTimeout(bay); bay = 0; }); S.on('connect', tiep); S.on('connect', () => { if ($('#dTk').open) moNgoai(); }); if (S.connected) tiep(); congDK(); kieuTk(false); setTimeout(veTuFb, 0); addEventListener('pageshow', () => { congDK(); ve(); });

  /* ---------- chọn cấp độ, bài học ---------- */
  let KHO = doc('vbkho', null); const NG = { en: 'Tiếng Anh', zh: 'Tiếng Trung', ja: 'Tiếng Nhật', '': 'Bộ riêng' };
  /* Dạng câu hỏi: [mã trong bo-de.js, tên, giải thích, nhóm] */
  const KIEU = [['read', 'Chọn nghĩa', 'Nhìn từ rồi chọn 1 trong 4 nghĩa', 't'], ['chon', 'Chọn từ', 'Nhìn nghĩa tiếng Việt rồi chọn 1 trong 4 từ', 't'], ['listen', 'Nghe, chọn nghĩa', 'Chỉ nghe, không thấy từ, rồi chọn nghĩa', 't'], ['type', 'Gõ lại từ', 'Gõ lại đúng từ rồi chọn nghĩa', 't'], ['doc', 'Gõ cách đọc', 'Nhìn chữ rồi gõ cách đọc, không cần đổi bàn phím', 't'], ['go', 'Gõ từ theo nghĩa', 'Nhìn nghĩa tiếng Việt rồi gõ từ tiếng Anh', 't'], ['noitu', 'Nối từ', 'Nối 5 từ với 5 nghĩa', 't'],
    ['dung', 'Cách dùng mẫu', 'Chọn đúng lúc nào thì dùng mẫu ngữ pháp', 'g'], ['dich', 'Hiểu câu mẫu', 'Đọc câu có mẫu ngữ pháp rồi chọn câu dịch', 'g'], ['mau', 'Điền ngữ pháp', 'Chọn phần ngữ pháp còn thiếu trong câu', 'g'],
    ['dien', 'Điền từ', 'Chọn từ điền vào chỗ trống trong câu', 'c'], ['hoan', 'Hoàn thành câu', 'Tự gõ từ còn thiếu trong câu', 'c'], ['dichv', 'Dịch câu', 'Dịch câu tiếng Việt bằng cách xếp các từ', 'c'], ['xep', 'Nghe, xếp câu', 'Nghe cả câu rồi xếp lại đúng thứ tự', 'c'], ['gtn', 'Hiểu câu giao tiếp', 'Đọc, nghe câu giao tiếp rồi chọn nghĩa', 'c'], ['gtc', 'Chọn câu để nói', 'Nhìn nghĩa rồi chọn câu giao tiếp đúng', 'c'], ['noi', 'Phát âm', 'Hai người cùng đọc to câu trên màn hình, đúng và nhanh hơn thì thắng. Cần mic', 'c']];
  const NHOMK = { t: 'Từ vựng', g: 'Ngữ pháp', c: 'Câu' }, NGUON = [['cap', 'Trộn cả cấp độ'], ['tv', 'Từ vựng'], ['np', 'Ngữ pháp'], ['gt', 'Câu giao tiếp'], ['bh', 'Theo bài Tự học']];
  /* dạng nào hỏi được với phần đang chọn (giống kieuCua trong bo-de.js) */
  const kieuCo = (loai, ng) => (!ng ? ['read', 'chon', 'listen', 'type'] : KIEU.map(x => x[0]).filter(k => !(k === 'go' && ng !== 'en') && !(['doc', 'mau'].includes(k) && ng === 'en') && ({ tv: x => !['dung', 'dich', 'mau', 'gtn', 'gtc'].includes(x), np: x => ['dung', 'dich', 'mau', 'dichv', 'xep', 'noi'].includes(x), gt: x => ['gtn', 'gtc', 'dichv', 'xep', 'noi'].includes(x) }[loai] || (() => true))(k)));
  const dangChon = c => { const A = kieuCo(c.loai, c.set ? c.set.slice(0, 2) : ''), L = c.kieu.split(',').filter(k => A.includes(k)); return { A, L, tron: !L.length }; };
  const cap = k => KHO && KHO.find(x => x.k === k), chu = () => room && room.code !== 'train' && room.me === 0, nho = (l, d) => { const m = doc('vbchon', {}); if (d) { m[l] = d; ghi('vbchon', m); } return m[l]; };
  // mục lục bài học: hiện ngay bản đã lưu lần trước, rồi lấy bản mới (qua web để được nén, lỗi thì hỏi máy chủ game)
  const coKho = x => { if (!Array.isArray(x) || !x.length) return; const moi = JSON.stringify(x) !== JSON.stringify(KHO); KHO = x; if (moi) ghi('vbkho', x); ve(); if (room && room.cfg) vePhong(room); };
  fetch('/kho/muc-luc.json' + ((window.__bv || {})['kho/muc-luc'] ? '?v=' + window.__bv['kho/muc-luc'] : '')).then(r => r.json()).then(coKho).catch(() => S.emit('kho', {}, coKho));
  const nut = (x, on, f, c) => { const b = el('button', c, x); b.type = 'button'; b.setAttribute('aria-pressed', !!on); b.onclick = f; return b; };
  /* PHÒNG CHỜ: mọi lựa chọn nằm trong một màn hình, có sẵn lựa chọn lần trước, vào là bấm Bắt đầu được ngay */
  let phong = '', veBai = '', sauPhong = null; const MB = {};             // MB: mã các từ của từng bài, tải khi mở danh sách
  const layMa = k => { if (MB[k]) return MB[k]; MB[k] = []; S.emit('kho:bai', { set: k }, x => { MB[k] = x || []; veBai = ''; vePhong(room); }); return MB[k]; };
  const saoChu = n => { const e = el('em', 'sao'); e.setAttribute('aria-label', n + ' trên 3 sao'); e.append(el('span', '', '★'.repeat(n)), '★'.repeat(3 - n)); return e; };
  const gui = x => { if (('les' in x || 'set' in x) && !('ds' in x)) x.ds = ''; room.cfg = { ...room.cfg, ...x }; guiCfg(x); }, doi = x => { gui(x); vePhong(room); };
  const motBai = c => c.loai === 'np' && c.les.length === 1;         // một bài ngữ pháp: số câu do bài quyết định
  const tenBai = c => { const C = cap(c.set), n = c.les.length; if (!C) return ''; if (c.ds) return 'từ vừa học'; if (c.loai === 'cap') return 'trộn cả cấp độ'; if (c.loai === 'np') return n ? 'ngữ pháp bài ' + (c.les[0] + 1) : 'ngữ pháp cả cấp'; if (c.loai === 'gt') return n ? 'câu giao tiếp, ' + n + ' chủ đề' : 'câu giao tiếp'; if (c.loai === 'bh') return !n ? 'mọi bài Tự học' : n > 1 ? n + ' bài Tự học' : 'bài Tự học ' + (c.les[0] + 1); return !n ? 'từ vựng cả cấp' : n > 1 ? n + ' chủ đề' : C.bai[c.les[0]][0].toLowerCase(); };
  const soHoi = c => { const C = cap(c.set), x = C && motBai(c) && C.np[c.les[0]]; return x ? x[1] / (dangChon(c).L.length === 1 ? 2 : 1) : c.n; };
  /* Mở phòng mới: lấy lại lựa chọn lần trước, chưa có thì trộn cả cấp độ đang tự học */
  function macDinh() {
    const cu = doc('vbcuoi', null), D = cu && cap(cu.set), moi = { les: [], loai: 'cap', kieu: 'tron', doc: 'both' }; if (D && cu.v !== 2) return { ...moi, set: cu.set }; if (D && !(cu.les || []).some(i => (cu.loai === 'np' && !D.np[i]) || (cu.loai === 'tv' && !D.bai[i]))) return { ...cu }; const l = ngonHoc()[0] || 'en', k = cap(hs.cap[l]) || KHO.find(x => x.k.startsWith(l)); return { ...moi, set: k.k };
  }
  /* danh sách để chọn: [[tên, ghi chú, tên đứng đầu]]. Bài Tự học và câu giao tiếp nằm trong file bài học của cấp, chưa tải xong thì trả null */
  const DB = {};
  function dsBai(c, C) {
    if (c.loai === 'tv') return C.bai.map((x, i) => [x[0], x[1] + ' từ', 'Bài ' + (i + 1)]); if (c.loai === 'np') return C.np.map((x, i) => [x[0], x[1] + ' câu', 'Bài ' + (i + 1)]);
    const D = DB[C.k]; if (!D) { if (D === undefined) { DB[C.k] = null; window.TraTu.tai(C.k).then(x => { DB[C.k] = x; veBai = ''; vePhong(room); }, () => { delete DB[C.k]; if (room && room.cfg.set === C.k) $('#baig').textContent = 'Chưa tải được danh sách. Kiểm tra mạng rồi bấm lại nhé.'; }); } return null; }
    if (c.loai === 'bh') return D.gt.flatMap(([t, L]) => L.map((x, j) => [t + (L.length > 1 ? ' (' + (j + 1) + ')' : ''), [[x[0].length / 4, ' từ'], [x[1].length / 4, ' mẫu'], [x[2].length / 4, ' câu']].filter(y => y[0]).map(y => y.join('')).join(', ')])).map((x, i) => [...x, 'Bài ' + (i + 1)]);
    const n = new Map(); for (const x of D.cau.slice(0, D.rieng || D.cau.length)) n.set(x[0], (n.get(x[0]) || 0) + 1); return [...n].map(([t, m], i) => [t, m + ' câu', String(i + 1)]);
  }
  const keo = (id, f) => { const e = $(id), o = $(id + 'o'), v = () => { o.textContent = f(+e.value); }; v(); if (!e.dataset.k) { e.dataset.k = 1; e.addEventListener('input', v); } };
  function vePhong(r) {
    if (!r || r.code === 'train' || r.state !== 'lobby' || !KHO) return; const h = r.me === 0, solo = r.players.some(p => p.bot);
    if (phong !== r.code) { phong = r.code; veBai = ''; if (h && !sauPhong) gui(macDinh()); const p = document.querySelector('#picks .sel'); if (p) setTimeout(() => { p.parentNode.scrollLeft = p.offsetLeft - p.parentNode.offsetLeft - 40; }, 60); }
    const c = r.cfg, ng = c.set ? c.set.slice(0, 2) : '', C = cap(c.set), np = c.loai === 'np', L = c.les.length ? c.les : null, K9 = dangChon(c);
    $('#lbt').textContent = r.trum ? 'Đấu trùm' : solo ? 'Chơi với máy' : 'Phòng đấu'; $('#lobby').classList.toggle('trum', !!r.trum); $('#moi').hidden = solo; $('#chonbai').hidden = $('#b3').hidden = !h; $('#tomtat').hidden = h; veMic(r, K9); $('#tongket').textContent = (r.trum && C ? C.ten + ', câu hay sai' : C ? C.ten + ', ' + tenBai(c) : c.file.replace(/\.\w+$/, '')) + ', ' + soHoi(c) + ' câu';
    $('#tomtat').textContent = 'Chủ phòng đang chọn bài và cài đặt. Bạn chọn nhân vật rồi chờ một chút nhé.'; if (!h) return;
    keo('#fn', n => n + ' câu'); keo('#fd', n => n === 1 ? 'x1, nhẹ' : 'x' + n + (n < 4 ? ', vừa' : n < 7 ? ', mạnh' : ', rất mạnh')); keo('#fs', n => n + ' giây'); keo('#fh', n => n + ' máu');
    /* cấp độ */
    const N1 = $('#ng'); N1.textContent = ''; for (const k of [...new Set([...ngonHoc(), 'en', 'zh', 'ja', ''])]) { if (k ? !KHO.some(x => x.k.startsWith(k)) : !Object.keys(r.files).length) continue; N1.append(nut(k ? NG[k].replace('Tiếng ', '') : 'Bộ riêng', ng === k, () => { if (ng === k) return; const n = nho(k); doi(k ? { set: (n && cap(n[0]) || cap(hs.cap[k]) || KHO.find(x => x.k.startsWith(k))).k, les: [], loai: 'cap' } : { set: '', les: [], loai: 'tv' }); })); }
    const P = $('#cap'); P.textContent = ''; P.hidden = !ng; for (const x of KHO.filter(x => ng && x.k.startsWith(ng))) { const b = nut(x.ten, x.k === c.set, () => { if (x.k === room.cfg.set) return; nho(ng, [x.k]); doi({ set: x.k, les: [] }); }); const t = phan(thuoc(x.k), x.bai.reduce((a, y) => a + y[1], 0)); b.append(el('small', '', thuoc(x.k) ? 'thuộc ' + t : x.ghi)); P.append(b); }
    $('#ff').hidden = !!ng; $('#ndw').hidden = !ng; $('#fnw').hidden = motBai(c); $('#docw').hidden = !ng || ng === 'en'; veKieu(c, ng, K9);
    if (!C) return;
    /* phần muốn hỏi: trộn cả cấp độ, hoặc riêng từ vựng, ngữ pháp, câu giao tiếp, bài Tự học. Mỗi phần chọn cả cấp hoặc từng bài */
    const D9 = $('#nd'), hoc = c.loai !== 'cap' && !c.ds; D9.textContent = ''; for (const [k, t] of NGUON) if (k !== 'np' || C.np.length) D9.append(nut(t, c.loai === k && !c.ds, () => { if (c.loai !== k || c.ds) doi({ loai: k, les: [] }); }));
    const M = hoc ? dsBai(c, C) : null, D = hs.hoc[KH(np, C.k)] || {}, B = $('#bai'), tong = C.bai.reduce((a, x) => a + x[1], 0), coSao = np || c.loai === 'tv'; $('#baiw').hidden = !M; $('#timb').hidden = np;
    $('#baig').textContent = c.ds ? 'Trận này chỉ hỏi ' + c.ds.length / 4 + ' từ bạn vừa học.' : !hoc ? 'Lấy ngẫu nhiên từ vựng, ngữ pháp và câu giao tiếp trong cả ' + C.ten + '.' : !M ? 'Đang tải danh sách…' : { tv: L ? 'Đang chọn ' + L.length + ' chủ đề, ' + L.reduce((a, i) => a + (C.bai[i] ? C.bai[i][1] : 0), 0) + ' từ.' : 'Lấy trong ' + tong.toLocaleString('vi') + ' từ của ' + C.ten + '. Muốn hẹp hơn thì chọn chủ đề, chọn được nhiều.', np: L ? 'Trận sẽ hỏi hết các mẫu của bài này.' : 'Lấy ngẫu nhiên mọi mẫu ngữ pháp của ' + C.ten + ', hoặc chọn một bài.', gt: L ? 'Đang chọn ' + L.length + ' chủ đề.' : 'Lấy mọi câu giao tiếp của ' + C.ten + ', hoặc chọn chủ đề.', bh: L ? 'Hỏi đúng từ, ngữ pháp, câu của ' + L.length + ' bài đã chọn.' : 'Lấy từ mọi bài trong phòng Tự học, hoặc chọn những bài bạn vừa học.' }[c.loai];
    if (M) {
      const key = C.k + c.loai + tk + JSON.stringify(D) + thuoc(C.k), MA = c.loai === 'tv' ? layMa(C.k) : [], biet = new Set(((hs.tu[C.k] || {}).b || '').match(/.{4}/g) || []);
      if (veBai !== key) {                          // chỉ dựng lại danh sách khi đổi cấp độ hoặc nội dung
        veBai = key; $('#timb').value = ''; B.textContent = ''; B.classList.toggle('np', np); { const b = nut('', false, () => doi({ les: [] }), 'cacap'); b.append(el('b', '', 'Tất cả'), el('span', '', 'Cả cấp độ ' + C.ten), el('i')); B.append(b); }
        M.forEach((x, i) => { const b = nut('', false, () => { if (np) return doi({ les: [i] }); let A = room.cfg.les.slice(); A = A.includes(i) ? A.filter(y => y !== i) : [...A, i]; doi({ les: A.sort((a, b) => a - b) }); }); const r3 = el('i'), ma = (MA[i] || '').match(/.{4}/g) || [], dt = biet.size ? ma.filter(y => biet.has(y)).length : 0; r3.append(el('small', '', dt ? dt + '/' + x[1] : x[1])); if (coSao) r3.append(saoChu(sao(D[i] || 0))); b.append(el('b', '', x[2]), el('span', '', x[0]), r3); if (dt) b.style.setProperty('--p', dt / ma.length * 100 + '%'); B.append(b); });
        const b = L && B.children[L[0] + 1]; B.scrollTop = b ? b.offsetTop - B.offsetTop - 60 : 0;
      }
      [...B.children].forEach((b, i) => b.setAttribute('aria-pressed', i ? !!L && L.includes(i - 1) : !L));
    }
    const ja = ng === 'ja', d = $('#doc'); $('#doct').textContent = ja ? 'Từ có Kanji' : 'Chữ Hán'; d.textContent = ''; d.append(nut(ja ? 'Kèm Hiragana' : 'Kèm pinyin', c.doc === 'both', () => doi({ doc: 'both' })), nut('Chỉ hiện chữ', c.doc !== 'both', () => doi({ doc: 'kanji' })));
  }
  /* dạng câu hỏi: trộn hết, hoặc bấm chọn một hay nhiều dạng */
  function veKieu(c, ng, { A, L, tron }) {
    const K = $('#kieu'); K.textContent = ''; K.append(nut('Trộn tất cả ' + A.length + ' dạng', tron, () => doi({ kieu: 'tron' }), 'ktron'));
    for (const g in NHOMK) { const X = KIEU.filter(x => x[3] === g && A.includes(x[0])); if (!X.length) continue; const o = el('div', 'knhom'); o.append(el('span', '', NHOMK[g])); for (const [k, t] of X) o.append(nut(t, L.includes(k), () => { const M = L.includes(k) ? L.filter(y => y !== k) : [...L, k]; doi({ kieu: M.length ? M.join(',') : 'tron' }); })); K.append(o); }
    const x = KIEU.find(x => x[0] === L[0]); $('#kieug').textContent = tron ? 'Mỗi câu một dạng, xoay đều. Muốn hỏi riêng thì bấm vào một hoặc nhiều dạng.' : L.length > 1 ? 'Đang chọn ' + L.length + ' dạng, mỗi câu một dạng.' : x[2] + '.';
  }
  /* câu phát âm cần cả hai máy đều nghe được giọng nói */
  function veMic(r, { L, tron, A }) {
    const c = r.cfg, co = !!c.set && A.includes('noi') && (tron || L.includes('noi')) && !r.trum, ta = r.players[r.me], kia = r.players.find((p, i) => i !== r.me && !p.bot && p.mic === 0); $('#micw').hidden = !co; if (!co) return; const doiSang = ' nên câu phát âm được đổi thành dạng khác.';
    $('#micthu').hidden = !window.BaiDau.SR; $('#micg').textContent = !window.BaiDau.SR ? 'Trình duyệt này không nhận được giọng nói' + doiSang + ' Dùng Chrome, Edge hoặc Safari thì có.' : ta && ta.mic === 0 ? 'Mic của bạn đang tắt' + doiSang + ' Bấm Thử mic để bật lại.' : kia ? 'Máy của ' + kia.name + ' không dùng được mic' + doiSang : 'Trận này có câu phát âm. Thử mic trước để vào trận khỏi mất thời gian cho phép.';
  }
  const baiTiep = (k, M) => { const D = hs.hoc[k] || {}, i = M.findIndex((_, i) => !(D[i] >= 80)); return i < 0 ? 0 : i; };   // bài đầu tiên chưa đạt 80%
  const bo = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/gi, 'd').toLowerCase();
  $('#timb').oninput = e => { const q = bo(e.target.value.trim()); [...$('#bai').children].forEach(b => { b.hidden = q && !bo(b.textContent).includes(q); b.style.display = b.hidden ? 'none' : ''; }); };
  S.on('room', vePhong);

  /* ---------- kết quả trận: ghi tiến độ, liệt kê từ cần ôn ---------- */
  let T = null;
  S.on('q', q => { if (q.i === 0 || !T) T = { d: 0, n: 0, sai: [] }; if (q.i === 0 && chu() && room.cfg.set) { const { set, les, loai, kieu, doc: d, n, dmg, secs, hp, map, ds } = room.cfg; if (!ds) ghi('vbcuoi', { v: 2, set, les, loai, kieu, doc: d, n, dmg, secs, hp, map }); } });
  S.on('res', r => { if (!T) T = { d: 0, n: 0, sai: [] }; T.n++; if (r.ok[me]) T.d++; else T.sai.push(r); if (r.mid && window.__th) { window.__th.sk({ k: 'tl', m: r.mid, s: r.mid[0] === 'g' ? 'm' : r.kieu === 'chon' ? 'c' : r.kieu === 'listen' ? 'l' : r.kieu === 'type' ? 'g' : 'n', src: 'boss', d: r.ok[me] ? 1 : 0, l: 'chon' }, room.cfg.set); if (r.ok[me]) T.ha = (T.ha || 0) + 1; } else if ((r.h || r.mm) && !r.ok[me] && window.__th && room.cfg.set) window.__th.saiDau(room.cfg.set, r, me); if (r.h && room && room.cfg.set) T.th = (T.th || 0) + ghiTu(room.cfg.set, r.h, r.ok[me]); });
  S.on('end', r => {
    const t = T || { d: 0, n: 0, sai: [] }, c = room && room.cfg; T = null; const o = $('#onlai'); o.textContent = ''; if (!c) return;
    const win = r.w >= 0 && (r.wid ? r.wid === S.id : r.w === me);
    if (t.n) {
      const c0 = nguoi().c; let st = 0;
      hs.cau += t.n; hs.dung += t.d; hs.tran++; if (win) hs.thang++; if (c.set && ['tv', 'np'].includes(c.loai) && c.les.length === 1 && t.n >= 5) { const kk = KH(c.loai === 'np', c.set), h = hs.hoc[kk] = hs.hoc[kk] || {}; st = sao(Math.round(t.d / t.n * 100)); h[c.les[0]] = Math.max(h[c.les[0]] || 0, Math.round(t.d / t.n * 100)); }
      hs.ten = nm() === 'Chiến binh' ? hs.ten : nm(); const nx = tang({ dung: t.d, tran: 1, thang: win ? 1 : 0, np: c.loai === 'np' ? 1 : 0, thuoc: t.th || 0, bai: st >= 2 ? 1 : 0 }), c1 = nguoi(); luu(); diemDanh(true);
      const kq = el('div', 'thuong'); kq.append(el('p', '', 'Đúng ' + t.d + ' trong ' + t.n + ' câu.')); if (st) kq.firstChild.append(' ', saoChu(st)); if (t.ha) kq.append(el('p', 'vang', 'Xóa được ' + t.ha + ' câu khỏi sổ lỗi, đã thêm vào sổ từ.')); if (t.th > 0) kq.append(el('p', '', 'Thuộc thêm ' + t.th + ' từ.')); for (const x of nx) kq.append(el('p', 'vang', 'Nhiệm vụ xong: ' + x)); if (c1.c > c0) kq.append(el('p', 'vang', 'Lên cấp ' + c1.c + ', ' + c1.ten + '.')); o.append(kq);
    }
    if (t.sai.length) { o.append(el('h2', '', 'Cần ôn lại')); const u = el('ul'); for (const x of t.sai) { const l = el('li'), d = el('div'), b = el('b', '', x.w); b.lang = x.lang || 'en'; if (x.f) veCau(b, x.f); d.append(b, el('span', '', x.lang === 'en' && x.r ? '/' + x.r + '/' : x.r || ''), el('i', '', x.m), el('small', '', { saigo: 'gõ sai', boqua: 'bỏ qua', chuadung: 'chưa đúng', chuago: 'chưa gõ kịp', saichon: 'chọn sai', chuachon: 'chưa kịp chọn' }[(x.kq || [])[me]] || '')); const n = el('button', 'nut', 'Nghe'); n.onclick = () => docTu(x); l.append(d); if (x.dang !== 'dung') l.append(n); u.append(l); } o.append(u); }
  });
  S.on('room', r => { if (sauPhong && r.me === 0 && r.state === 'lobby') { const x = sauPhong; sauPhong = null; phong = r.code; gui({ kieu: x.ds ? 'read,chon,listen,doc,go,dien,hoan' : 'tron', doc: 'both', ...x }); vePhong(room); } });
  const dauVoi = (x, ban) => { sauPhong = x; $(ban ? '#create' : '#solo').click(); };
  const dauTrum = (x, trum) => { sauPhong = x; S.emit('create', { name: nm(), tok: TOK, may: 1, nch: CHS.length, trum }); };
  $('#venha').onclick = () => $('#leave').click();
  /* ---------- điều hướng ---------- */
  let choNv = 0; document.addEventListener('DOMContentLoaded', () => { if (!$('#home').classList.contains('hidden')) ve(); });   // phần học chạy trước, code nhân vật tải xong sau: vẽ lại ảnh đại diện; vào Thi đấu thì đợi đủ nhân vật
  const DI = { home: () => { show('home'); ve(); }, tdau: () => { if (document.readyState !== 'loading') return show('tdau'); if (!choNv) { choNv = 1; document.addEventListener('DOMContentLoaded', () => { choNv = 0; show('tdau'); }); } } }, di = k => { try { speechSynthesis.cancel(); } catch (_) { /* máy không có giọng đọc */ } (DI[k] || DI.home)(); scrollTo(0, 0); };
  document.querySelectorAll('#dh button').forEach(b => { b.onclick = () => di(b.dataset.m); }); $('#qua').onclick = () => di('tdau'); show('home');
  /* ---------- chọn ngôn ngữ muốn học, mỗi tiếng một cấp độ ---------- */
  function chonNgon() {
    const co = new Set(ngonHoc()), cp = { ...hs.cap }, D = $('#ngds'); $('#ngl').textContent = '';
    const v = () => { D.textContent = ''; for (const l of ['ja', 'zh', 'en']) { const K = (KHO || []).filter(x => x.k.startsWith(l)); if (!K.length) continue; if (!K.some(x => x.k === cp[l])) cp[l] = K[0].k; const o = el('div', 'ngo' + (co.has(l) ? ' co' : '')), b = nut(NG[l], co.has(l), () => { co.has(l) ? co.delete(l) : co.add(l); v(); }, 'ngb'); b.append(el('small', '', co.has(l) ? 'Đang chọn, bấm để bỏ' : 'Bấm để chọn')); o.append(b); if (co.has(l)) { const c = el('div', 'ngc'); c.append(el('span', '', 'Cấp độ')); for (const x of K) c.append(nut(x.ten.replace(/^(HSK|TOEIC) /, ''), cp[l] === x.k, () => { cp[l] = x.k; v(); })); o.append(c); } D.append(o); } }; v();
    $('#ngluu').onclick = () => { if (!co.size) { $('#ngl').textContent = 'Chọn ít nhất một ngôn ngữ nhé.'; return; } hs.ngon = ['ja', 'zh', 'en'].filter(l => co.has(l)); for (const l of hs.ngon) hs.cap[l] = cp[l]; luu(); $('#dNg').close(); ve(); for (const f of doiNgon) f(); }; $('#dNg').showModal();
  }
  const doiNgon = []; $('#ngdoi').onclick = chonNgon;
  const m = $('#leave').onclick; $('#leave').onclick = e => { try { m(e); } catch (x) { console.error(x); room = null; show('home'); homeScene(); } document.body.classList.remove('danglam', 'dangthi'); scrollTo(0, 0); ve(); };
  Object.defineProperties(api, Object.getOwnPropertyDescriptors({ so1, DI, di, chonNgon, doiNgon, ngonHoc, lui, homNay, chuoi, tongSao, tongThuoc, dauVoi, dauTrum, cap, tang, sao, saoChu, phan, ghiTu, thuoc, nguoi, el, doc, ghi, nut, luu, diemDanh, ve, NG, get KHO() { return KHO; }, get hs() { return hs; }, get tk() { return tk; } })); window.__nha = api;
  try { ve(); } catch (e) { console.error(e); } setInterval(() => { if (document.body.classList.contains('onha')) ve(); }, 60000);   // vẽ SAU khi đã xuất __nha: lỡ một phần lỗi thì các nút vẫn chạy
})();
