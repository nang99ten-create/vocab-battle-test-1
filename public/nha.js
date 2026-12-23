/* TRANG CHỦ + PHÒNG CHỜ: chọn cấp độ và bài học, tài khoản hoặc chơi khách, điểm danh, lưu kết quả học. */
(function () {
  'use strict';
  const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
  const doc = (k, d) => { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (_) { return d; } };
  const ghi = (k, v) => { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, JSON.stringify(v)); } catch (_) { /* máy chặn lưu: vẫn chơi được */ } };

  /* ---------- tiến độ: khách giữ trên máy, có tài khoản thì máy chủ giữ ---------- */
  const api = {};
  const TRONG = () => ({ ten: '', dung: 0, cau: 0, tran: 0, thang: 0, dkt: 0, dkw: 0, ky: 0, hoc: {}, ngay: [], tu: {}, av: 0, diem: 0, nv: {}, ngon: [], cap: {} });
  let khach = { ...TRONG(), ...doc('vbhs', {}) }, tk = null, hs = khach;                       // tk: tên tài khoản đang đăng nhập
  const homNay = () => new Date(Date.now() + 7 * 36e5).toISOString().slice(0, 10), lui = (d, n) => new Date(Date.parse(d + 'T00:00:00Z') - n * 864e5).toISOString().slice(0, 10);
  const chuoi = () => { const s = new Set(hs.ngay), n0 = homNay(); let d = s.has(n0) ? n0 : lui(n0, 1), n = 0; while (s.has(d)) { n++; d = lui(d, 1); } return n; };
  const luu = () => { if (!tk) return ghi('vbhs', khach); S.emit('tk:luu', { d: hs }, x => { if (x && x.d) nhan(x); else if (x && x.het) het(); }); };
  function nhan(x) { tk = x.u; if ('dp' in x) coDP = !!x.dp; hs = { ...TRONG(), ...x.d }; congDK(); ve(); }
  let coDP = true;                                       // tài khoản đã có mật khẩu dự phòng chưa
  /* trang Đối kháng ghi kết quả vào hàng chờ vbdk = [[thắng, online]], về đây thì cộng vào hồ sơ */
  function congDK() { const q = doc('vbdk', []); if (!Array.isArray(q) || !q.length) return; if (!tk && doc('vbtk', '')) return; ghi('vbdk', null); let w = 0; for (const x of q) if (x && x[0]) w++; hs.dkt += q.length; hs.dkw += w; tang({ tran: q.length, thang: w }); luu(); }
  const soTran = () => ({ t: hs.tran + hs.dkt, w: hs.thang + hs.dkw, p: hs.tran + hs.dkt ? Math.round((hs.thang + hs.dkw) / (hs.tran + hs.dkt) * 100) + '%' : '0%' });
  function het() { tk = null; hs = khach; ghi('vbtk', null); congDK(); ve(); }
  function diemDanh(tuDong) {
    const xong = () => { ve(); if (!tuDong) $('#ddghi').textContent = 'Đã điểm danh. Mai quay lại để giữ chuỗi nhé.'; };
    if (hs.ngay.includes(homNay())) return;
    if (tk) return S.emit('tk:diemdanh', {}, x => { if (x && x.ok) { nhan(x); xong(); } else if (x && x.het) het(); });
    khach.ngay = [...new Set([...khach.ngay, homNay()])].slice(-400); khach.ky = Math.max(khach.ky, chuoi()); ghi('vbhs', khach); xong();
  }
  /* ---------- cấp độ người chơi, sao, từ đã thuộc, nhiệm vụ ---------- */
  const sao = p => (p >= 95 ? 3 : p >= 80 ? 2 : p >= 60 ? 1 : 0), dem = s => (s ? s.length / 4 : 0);
  const KH = (np, set) => (np ? 'np2-' : 'b2-') + set;   // điểm từng bài. Bài đã xếp lại từ dễ đến khó ngày 23/12/2026 nên dùng khóa mới, điểm cũ vẫn giữ trong tổng số sao
  const tongSao = pre => Object.keys(hs.hoc).filter(k => !pre || /^(b2|np2|on)-/.test(k) && k.replace(/^(b2|np2|on)-/, '') === pre).reduce((a, k) => a + Object.values(hs.hoc[k]).reduce((b, p) => b + sao(p), 0), 0);
  const thuoc = k => dem((hs.tu[k] || {}).b), tongThuoc = () => Object.keys(hs.tu).reduce((a, k) => a + thuoc(k), 0);
  const DANH = [[50, 'Huyền thoại'], [35, 'Đại sư'], [20, 'Cao thủ'], [10, 'Chiến binh'], [5, 'Học trò'], [1, 'Tân binh']];
  function nguoi() { const x = hs.dung * 2 + (hs.thang + hs.dkw) * 15 + tongSao() * 20 + hs.diem; let c = 1; while (30 * c * (c + 1) <= x) c++; const a = 30 * c * (c - 1), b = 30 * c * (c + 1); return { x, c, a, b, ten: DANH.find(d => c >= d[0])[1] }; }
  // đúng lần 1: ghi nhớ tạm; đúng lần 2: đã thuộc; sai thì lùi 1 bậc
  function ghiTu(set, h, dung) { const T = hs.tu[set] = hs.tu[set] || { a: '', b: '' }, co = s => { for (let i = 0; i < s.length; i += 4) if (s.slice(i, i + 4) === h) return i; return -1; }, bo = k => { const i = co(T[k]); if (i < 0) return false; T[k] = T[k].slice(0, i) + T[k].slice(i + 4); return true; }; if (dung) { if (co(T.b) >= 0) return 0; if (bo('a')) { T.b += h; return 1; } T.a += h; return 0; } if (bo('b')) { T.a += h; return -1; } bo('a'); return 0; }
  const NV2 = [['thuoc', 5, 'Thuộc thêm 5 từ', 40], ['bai', 1, 'Đạt 2 sao ở một bài', 40], ['np', 1, 'Chơi 1 trận ngữ pháp', 30], ['on', 1, 'Làm xong 1 đề ôn tập', 50]], NV3 = [['tran', 2, 'Chơi 2 trận từ vựng', 20], ['thang', 1, 'Thắng 1 trận', 30]];
  // mỗi ngôn ngữ đã chọn có 1 nhiệm vụ riêng, cộng 2 nhiệm vụ chung
  const nhiemVu = () => { const n = Math.floor(Date.parse(homNay()) / 864e5), x = [...NV2, ...NV3]; return [...ngonHoc().map(l => ['th' + l, 1, 'Học xong bài t' + NG[l].slice(1), 50]), ['dung', 20, 'Trả lời đúng 20 câu', 30], x[n % x.length]]; };
  const VT = ['dung', 'then', 'thzh', 'thja', 'thuoc', 'bai', 'np', 'on', 'tran', 'thang'];       // vị trí đánh dấu đã nhận điểm của từng nhiệm vụ
  const nvNay = () => { if (!hs.nv || hs.nv.d !== homNay()) hs.nv = { d: homNay(), xong: 0 }; return hs.nv; };
  function tang(o) { const v = nvNay(), xong = []; for (const k in o) v[k] = (v[k] || 0) + Math.max(0, o[k]); nhiemVu().forEach(([k, n, t, p]) => { const i = VT.indexOf(k); if ((v[k] || 0) >= n && !(v.xong & (1 << i))) { v.xong |= 1 << i; hs.diem += p; xong.push(t + ' (+' + p + ' điểm)'); } }); return xong; }
  const MAT = ['Naruto', 'Sasuke', 'Hùng HUST', 'Luffy', 'Bác Sĩ Duy', 'Eren', 'Lux Slight', 'Mặc Dạ', 'Selina', 'Yeti Hydrosmind', 'Nyxaria', 'Voltra', 'Richter', 'Ariael', 'Amanzo', 'Zhalech', 'Hurri Kaine', 'Levi Hydrosmind', 'Caelor', 'Cinder Magma', 'Vexor', 'Volhaad', 'Steelwie'];
  const mat = (e, i) => { e.style.backgroundImage = 'url(/sprites/nha/mat/' + i + '.webp)'; }, avNay = () => (hs.av > 0 && hs.av <= MAT.length ? hs.av - 1 : 17);
  function veNguoi() {
    const n = nguoi(), i = avNay(), g = document.querySelector('#picks .pk[data-i="' + CHS.findIndex(c => c.n === MAT[i]) + '"] img'), c = cap(hs.cap[ngonHoc()[0]]) || cap((doc('vbcuoi', null) || {}).set) || (KHO && KHO[0]), u = g && g.getAttribute('src');
    mat($('#mat'), i); if (u && $('#nvimg').getAttribute('src') !== u) $('#nvimg').src = u; $('#capn').textContent = 'Cấp ' + n.c + ', ' + n.ten; $('#xpb').style.width = (n.x - n.a) / (n.b - n.a) * 100 + '%'; $('#xpt').textContent = 'Còn ' + (n.b - n.x) + ' điểm nữa lên cấp ' + (n.c + 1);
    $('#stu').textContent = tongThuoc().toLocaleString('vi'); $('#ssao').textContent = tongSao(); { const x = soTran(); $('#swin').textContent = x.w + '/' + x.t; $('#srate').textContent = x.p; } if (c) { const t = c.bai.reduce((a, b) => a + b[1], 0); $('#sptn').textContent = 'Xong ' + c.ten; $('#spt').textContent = phan(thuoc(c.k), t); }
    const v = nvNay(), N = $('#nv'); N.textContent = ''; nhiemVu().forEach(([k, m, t, p]) => { const d = Math.min(m, v[k] || 0), x = v.xong & (1 << VT.indexOf(k)), l = el('li', x ? 'xong' : ''), b = el('div', 'tien'), s = el('i'); s.style.width = (x ? 1 : d / m) * 100 + '%'; b.append(s); l.append(el('span', '', t), el('b', '', x ? 'Xong' : '+' + p + ' điểm'), b, el('small', '', (x ? m : d) + '/' + m)); N.append(l); });
  }
  const phan = (a, b) => { const p = b ? a / b * 100 : 0; return (p > 0 && p < 10 ? p.toFixed(1).replace('.', ',') : Math.floor(p)) + '%'; };
  MAT.forEach((t, i) => { const b = el('button', 'mat'); b.type = 'button'; b.title = t; b.setAttribute('aria-label', t); b.onclick = () => { hs.av = i + 1; luu(); veNguoi(); $('#dAv').close(); }; $('#avs').append(b); });
  $('#nvbtn').onclick = () => { [...$('#avs').children].forEach((b, i) => { mat(b, i); b.setAttribute('aria-pressed', i === avNay()); }); $('#dAv').showModal(); };
  const ngonHoc = () => hs.ngon.filter(x => !KHO || KHO.some(k => k.k.startsWith(x)));
  $('#nm').addEventListener('change', () => { hs.ten = $('#nm').value.trim().slice(0, 14); luu(); });
  function ve() {
    if (api.sauVe) { const f = api.sauVe; api.sauVe = null; f(); api.sauVe = f; }
    veNguoi();
    const n = homNay(), co = hs.ngay.includes(n), th = (new Date(n + 'T00:00:00Z').getUTCDay() + 6) % 7, t2 = lui(n, th);
    $('#chuoi').textContent = chuoi(); $('#tuan').textContent = '';
    ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'].forEach((x, i) => { const d = lui(t2, -i), l = el('li', (hs.ngay.includes(d) ? 'co ' : '') + (i === th ? 'nay' : ''), x); l.setAttribute('aria-label', x + (hs.ngay.includes(d) ? ': đã điểm danh' : ': chưa điểm danh')); $('#tuan').append(l); });
    $('#ddanh').disabled = co; $('#ddanh').textContent = co ? 'Hôm nay đã điểm danh' : 'Điểm danh hôm nay';
    if (!co) $('#ddghi').textContent = ''; $('#tkbtn').textContent = tk || 'Đăng nhập';
    if (!$('#nm').value) $('#nm').value = hs.ten || (tk || '').slice(0, 14);
    if (tk) {
      $('#tkten').textContent = tk; const L = [['Chuỗi dài nhất', Math.max(hs.ky, chuoi()) + ' ngày'], ['Ngày đã học', hs.ngay.length], ['Từ trả lời đúng', hs.dung + '/' + hs.cau], ['Đấu từ vựng', 'thắng ' + hs.thang + '/' + hs.tran], ['Đối kháng', 'thắng ' + hs.dkw + '/' + hs.dkt], ['Tỉ lệ thắng chung', soTran().p]];
      $('#tks').textContent = ''; for (const [a, b] of L) { const d = el('div'); d.append(el('dt', '', a), el('dd', '', b)); $('#tks').append(d); }
    }
    $('#tkf').hidden = !!tk || quen; $('#tkq').hidden = !quen; $('#tki').hidden = !tk || quen; $('#tkdp').hidden = !tk || coDP; $('#tkdoi').hidden = !tk || !coDP; $('#tkbtn').classList.toggle('nhac', !!tk && !coDP);
  }
  $('#ddanh').onclick = () => diemDanh(false);

  /* ---------- đăng nhập ---------- */
  let moi = false, quen = false;
  const kieuTk = m => { moi = m; $('#tkmoi').hidden = !m; $('#tkp2').required = $('#tkd').required = m; $('#tkquen').hidden = m; $('#tkt').textContent = $('#tkgui').textContent = m ? 'Tạo tài khoản' : 'Đăng nhập'; $('#tkp').autocomplete = m ? 'new-password' : 'current-password'; $('#tkl').textContent = ''; $('#tkg').textContent = m ? 'Tên 3 đến 16 ký tự: chữ không dấu, số, gạch dưới. Hai mật khẩu đều từ 8 ký tự. Mật khẩu dự phòng dùng để lấy lại tài khoản khi quên, nên ghi ra giấy và cất riêng. Chuỗi ngày học trên máy này sẽ được chuyển vào tài khoản.' : ''; document.querySelectorAll('#tkc button').forEach(b => b.setAttribute('aria-pressed', (b.dataset.v === 'moi') === m)); };
  document.querySelectorAll('#tkc button').forEach(b => { b.onclick = () => kieuTk(b.dataset.v === 'moi'); });
  $('#tkbtn').onclick = () => { quen = false; ve(); $('#hlf').hidden = true; $('#hlb').hidden = false; $('#hlx').textContent = ''; $('#tkxf').hidden = true; $('#dTk').showModal(); };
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
  const boHoc = (o, L) => { for (const k of Object.keys(o.hoc)) if (L.includes(k.replace(/^(b2|np2|np|on)-/, '').slice(0, 2))) delete o.hoc[k]; for (const k of Object.keys(o.tu)) if (L.includes(k.slice(0, 2))) delete o.tu[k]; };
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
  $('#tkxoa').onclick = () => { $('#tkxf').hidden = false; $('#tkxp').focus(); };
  $('#tkxf').onsubmit = async e => { e.preventDefault(); const k = await khoa(tk, $('#tkxp').value); S.emit('tk:xoa', { k }, x => { $('#tkxp').value = ''; if (x && x.ok) { het(); $('#dTk').close(); } else $('#tkxl').textContent = (x && x.loi) || 'Chưa xóa được, thử lại nhé.'; }); };
  const tiep = () => { const t = doc('vbtk', ''); if (t) S.emit('tk:tiep', { tok: t }, x => { if (x && x.ok) nhan(x); else if (x && x.het) het(); }); };
  addEventListener('visibilitychange', () => { if (!document.hidden && tk && !room && !document.body.classList.contains('danglam') && S.connected) tiep(); });   // vừa học ở máy khác: mở lại trang là lấy tiến độ mới
  S.on('connect', tiep); if (S.connected) tiep(); congDK(); kieuTk(false); addEventListener('pageshow', () => { congDK(); ve(); });

  /* ---------- chọn cấp độ, bài học ---------- */
  let KHO = doc('vbkho', null); const NG = { en: 'Tiếng Anh', zh: 'Tiếng Trung', ja: 'Tiếng Nhật', '': 'Bộ riêng' };
  const KIEU = [['type', 'Gõ từ', 'Nhìn từ, gõ lại đúng Kanji rồi chọn nghĩa. Cần bàn phím tiếng Nhật'], ['listen', 'Nghe', 'Chỉ nghe, không thấy từ, rồi chọn nghĩa'], ['read', 'Nhìn từ', 'Nhìn từ rồi chọn 1 trong 4 nghĩa']];
  const cap = k => KHO && KHO.find(x => x.k === k), chu = () => room && room.code !== 'train' && room.me === 0, nho = (l, d) => { const m = doc('vbchon', {}); if (d) { m[l] = d; ghi('vbchon', m); } return m[l]; };
  // mục lục bài học: hiện ngay bản đã lưu lần trước, rồi lấy bản mới (qua web để được nén, lỗi thì hỏi máy chủ game)
  const coKho = x => { if (!Array.isArray(x) || !x.length) return; const moi = JSON.stringify(x) !== JSON.stringify(KHO); KHO = x; if (moi) ghi('vbkho', x); ve(); if (room && room.cfg) vePhong(room); };
  fetch('/kho/muc-luc.json').then(r => r.json()).then(coKho).catch(() => S.emit('kho', {}, coKho));
  const nut = (x, on, f, c) => { const b = el('button', c, x); b.type = 'button'; b.setAttribute('aria-pressed', !!on); b.onclick = f; return b; };
  /* Chọn từng bước: mỗi lần chỉ hiện 1 câu hỏi, bước đã chọn thu lại thành 1 dòng có nút Đổi, bước sau chưa tới thì ẩn */
  const BC = [...document.querySelectorAll('#buoc .bc')]; let mo = 'ng', phong = '', veBai = '', tab = 1; const MB = {};   // MB: mã các từ của từng bài, tải khi mở danh sách
  const layMa = k => { if (MB[k]) return MB[k]; MB[k] = []; S.emit('kho:bai', { set: k }, x => { MB[k] = x || []; veBai = ''; vePhong(room); }); return MB[k]; };
  const saoChu = n => { const e = el('em', 'sao'); e.setAttribute('aria-label', n + ' trên 3 sao'); e.append(el('span', '', '★'.repeat(n)), '★'.repeat(3 - n)); return e; };
  const daySau = c => { const ng = c.set ? c.set.slice(0, 2) : ''; if (!ng) return ['ng', 'ff', 'xong']; const np = c.loai === 'np', L = ['ng', 'cap', 'nd', 'bai']; if (ng !== 'en') { if (!np) L.push('kieu'); if (np || c.kieu !== 'listen') L.push('doc'); } return [...L, 'xong']; };
  const gui = x => { if (('les' in x || 'set' in x) && !('ds' in x)) x.ds = ''; room.cfg = { ...room.cfg, ...x }; guiCfg(x); };
  const sang = (b, x) => { if (x) gui(x); const L = daySau(room.cfg); mo = L[L.indexOf(b) + 1] || 'xong'; if (mo === 'xong') tab = 2; vePhong(room); scrollTo(0, 0); };
  document.querySelectorAll('#ba button').forEach(b => { b.onclick = () => { tab = +b.dataset.t; vePhong(room); scrollTo(0, 0); }; });
  $('#toi').onclick = () => { tab = tab === 1 ? 2 : 3; vePhong(room); scrollTo(0, 0); };
  BC.forEach(b => { b.firstElementChild.onclick = () => { mo = b.dataset.b; vePhong(room); }; });
  document.querySelectorAll('#buoc .tiep').forEach(b => { b.onclick = () => sang(b.closest('.bc').dataset.b); });
  const tenBai = c => { const C = cap(c.set), np = c.loai === 'np'; if (!C) return ''; if (c.ds) return 'Từ vừa học (' + c.ds.length / 4 + ' từ)'; if (np) return 'Bài ' + (c.les[0] + 1) + ' (' + C.np[c.les[0]][1] + ' câu)'; if (!c.les.length) return 'cả cấp độ'; return c.les.length > 2 ? c.les.length + ' bài' : c.les.map(i => 'Bài ' + (i + 1) + ' ' + C.bai[i][0]).join(', '); };
  const tenDoc = c => (c.doc === 'both' ? (c.set.startsWith('ja') ? 'Kanji kèm Hiragana' : 'Chữ Hán kèm pinyin') : c.set.startsWith('ja') ? 'Chỉ Kanji' : 'Chỉ chữ Hán');
  function vePhong(r) {
    if (!r || r.code === 'train' || r.state !== 'lobby' || !KHO) return; const c = r.cfg, ng = c.set ? c.set.slice(0, 2) : '', C = cap(c.set), h = r.me === 0, solo = r.players.some(p => p.bot), np = c.loai === 'np';
    if (phong !== r.code) { phong = r.code; mo = 'ng'; tab = 1; }
    const L = h ? daySau(c) : ['xong']; if (!L.includes(mo)) mo = 'xong'; const vt = L.indexOf(h ? mo : 'xong'), xong = !h || mo === 'xong';
    $('#lbt').textContent = solo ? 'Chơi với máy' : 'Phòng chờ'; $('#moi').hidden = solo; if (!h) tab = 2; else if (!xong) tab = 1;
    $('#ba').hidden = !h; document.querySelectorAll('#ba button').forEach(b => { const t = +b.dataset.t; b.disabled = t > 1 && !xong; if (t === tab) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current'); });
    $('#buoc').hidden = tab !== 1 || !h; $('#b2').hidden = tab !== 2; $('#b3').hidden = tab !== 3; $('#batdau').hidden = !xong && solo; $('#fnw').hidden = np;
    $('#toi').hidden = !h || !xong || tab === 3; $('#toi').textContent = tab === 1 ? 'Chọn nhân vật' : 'Cài đặt'; $('#go').classList.toggle('hidden', !h || !xong || tab === 1);
    $('#tomtat').hidden = h; $('#tomtat').textContent = 'Chủ phòng chọn: ' + (C ? C.ten + ', ' + (np ? 'ngữ pháp, ' : 'từ vựng, ') + tenBai(c) : 'bộ ' + c.file.replace(/\.\w+$/, '')) + '.' + (ng && ng !== 'en' && !np ? ' Kiểu chơi: ' + KIEU.find(x => x[0] === c.kieu)[1].toLowerCase() + '.' : '');
    if (!h) return;
    const GON = { ng: ['Ngôn ngữ', NG[ng]], ff: ['Bộ từ', c.file.replace(/\.\w+$/, '')], cap: ['Cấp độ', C && C.ten], nd: ['Học', np ? 'Ngữ pháp' : 'Từ vựng'], bai: ['Nội dung', tenBai(c)], kieu: ['Kiểu chơi', KIEU.find(x => x[0] === c.kieu)[1]], doc: ['Hiện chữ', C && tenDoc(c)] };
    for (const b of BC) { const k = b.dataset.b, i = L.indexOf(k); b.hidden = i < 0 || i > vt; b.classList.toggle('dang', i === vt); if (!b.hidden && i < vt) { const g = b.firstElementChild; g.textContent = ''; g.setAttribute('aria-label', 'Đổi ' + GON[k][0].toLowerCase() + ', đang chọn ' + GON[k][1]); g.append(el('b', '', GON[k][1])); } }
    if (mo === 'ng') {
      const N = $('#ng'); N.textContent = ''; for (const k of [...new Set([...ngonHoc(), 'en', 'zh', 'ja', ''])]) { if (k ? !KHO.some(x => x.k.startsWith(k)) : !Object.keys(r.files).length) continue; const b = nut(NG[k], false, () => sang('ng', k ? { set: (nho(k) && cap(nho(k)[0]) || KHO.find(x => x.k.startsWith(k))).k, les: [0], loai: 'tv' } : { set: '', les: [], loai: 'tv' })); b.append(el('small', '', { en: 'TOEIC 1 đến 6', zh: 'HSK 1 đến 6', ja: 'JLPT N5 đến N1', '': 'Từ trong thư mục data' }[k])); N.append(b); }
      const cu = doc('vbcuoi', null), ht = $('#hoctiep'), D = cu && cap(cu.set), ok = D && (cu.les || []).every(i => (cu.loai === 'np' ? D.np : D.bai)[i]); ht.hidden = !ok; if (ok) { ht.textContent = 'Như lần trước: ' + D.ten + ', ' + (cu.loai === 'np' ? 'ngữ pháp, ' : 'từ vựng, ') + tenBai(cu); ht.onclick = () => { gui(cu); mo = 'xong'; tab = 2; vePhong(room); }; }
    }
    if (mo === 'cap') { const P = $('#cap'); P.textContent = ''; for (const x of KHO.filter(x => x.k.startsWith(ng))) { const b = nut(x.ten, false, () => { nho(ng, [x.k]); sang('cap', { set: x.k, les: [0], loai: 'tv' }); }); b.append(el('small', '', x.ghi), el('small', 'tdo', 'thuộc ' + phan(thuoc(x.k), x.bai.reduce((a, y) => a + y[1], 0)))); P.append(b); } }
    if (mo === 'nd') {
      const P = $('#nd'); P.textContent = ''; const tu = C.bai.reduce((a, x) => a + x[1], 0), nn = C.np.reduce((a, x) => a + x[2], 0);
      const a = nut('Từ vựng', false, () => sang('nd', { loai: 'tv', les: [baiTiep(KH(0, C.k), C.bai)] })); a.append(el('small', '', tu.toLocaleString('vi') + ' từ, ' + C.bai.length + ' chủ đề'), el('small', 'tdo', 'Đã thuộc ' + thuoc(C.k) + ' từ (' + phan(thuoc(C.k), tu) + ')')); P.append(a);
      if (nn) { const b = nut('Ngữ pháp', false, () => sang('nd', { loai: 'np', les: [baiTiep(KH(1, C.k), C.np)] })); const xg = Object.values(hs.hoc[KH(1, C.k)] || {}).filter(p => p >= 60).length; b.append(el('small', '', nn + ' ngữ pháp, ' + C.np.length + ' bài'), el('small', 'tdo', 'Xong ' + xg + '/' + C.np.length + ' bài')); P.append(b); }
    }
    if (mo === 'bai') {
      const M = np ? C.np : C.bai, D = hs.hoc[KH(np, C.k)] || {}, B = $('#bai'), les = c.les.length ? c.les : null, key = C.k + c.loai + tk + JSON.stringify(D) + thuoc(C.k), MA = np ? [] : layMa(C.k), TB = (hs.tu[C.k] || {}).b || '', biet = new Set(TB.match(/.{4}/g) || []);
      $('#bait').textContent = np ? 'Chọn bài ngữ pháp' : 'Chọn chủ đề'; { const tg = M.reduce((a, x) => a + x[1], 0), ss = Object.values(D).reduce((a, p) => a + sao(p), 0); $('#baig').textContent = np ? 'Bấm vào bài để chọn, trận sẽ hỏi hết các câu. Bạn có ' + ss + '/' + M.length * 3 + ' sao.' : 'Đã thuộc ' + thuoc(C.k) + '/' + tg.toLocaleString('vi') + ' từ (' + phan(thuoc(C.k), tg) + '), ' + ss + '/' + M.length * 3 + ' sao. Chọn được nhiều chủ đề cùng lúc.'; } $('#cacap').parentNode.hidden = $('#baitiep').hidden = np;
      $('#cacap').setAttribute('aria-pressed', !les); $('#cacap').onclick = () => { gui({ les: les ? [] : [0] }); vePhong(room); };
      if (veBai !== key) {                          // chỉ dựng lại danh sách khi đổi cấp độ hoặc nội dung
        veBai = key; $('#timb').value = ''; B.textContent = ''; B.classList.toggle('np', np);
        M.forEach((x, i) => { const b = nut('', false, () => { if (np) return sang('bai', { les: [i] }); let L = room.cfg.les.slice(); L = L.includes(i) ? L.filter(y => y !== i) : [...L, i]; if (!L.length) L = [i]; gui({ les: L.sort((a, b) => a - b) }); vePhong(room); }); const r3 = el('i'), dt = np || !biet.size ? 0 : ((MA[i] || '').match(/.{4}/g) || []).filter(y => biet.has(y)).length; r3.append(el('small', '', np ? x[1] + ' câu' : dt ? dt + '/' + x[1] + ' từ' : x[1] + ' từ'), saoChu(sao(D[i] || 0))); b.append(el('b', '', 'Bài ' + (i + 1)), el('span', '', x[0]), r3); if (!np && dt) b.style.setProperty('--p', dt / x[1] * 100 + '%'); B.append(b); });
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
  S.on('res', r => { if (!T) T = { d: 0, n: 0, sai: [] }; T.n++; if (r.ok[me]) T.d++; else T.sai.push(r); if (r.h && !r.ok[me] && window.__th && room.cfg.set) window.__th.saiDau(room.cfg.set, r, me); if (r.h && room && room.cfg.set) T.th = (T.th || 0) + ghiTu(room.cfg.set, r.h, r.ok[me]); });
  S.on('end', r => {
    const t = T || { d: 0, n: 0, sai: [] }, c = room && room.cfg; T = null; const o = $('#onlai'); o.textContent = ''; if (!c) return;
    const win = r.w >= 0 && (r.wid ? r.wid === S.id : r.w === me);
    if (t.n) {
      const c0 = nguoi().c; let st = 0;
      hs.cau += t.n; hs.dung += t.d; hs.tran++; if (win) hs.thang++; if (c.set && c.les.length === 1 && t.n >= 5) { const kk = KH(c.loai === 'np', c.set), h = hs.hoc[kk] = hs.hoc[kk] || {}; st = sao(Math.round(t.d / t.n * 100)); h[c.les[0]] = Math.max(h[c.les[0]] || 0, Math.round(t.d / t.n * 100)); }
      hs.ten = nm() === 'Chiến binh' ? hs.ten : nm(); const nx = tang({ dung: t.d, tran: 1, thang: win ? 1 : 0, np: c.loai === 'np' ? 1 : 0, thuoc: t.th || 0, bai: st >= 2 ? 1 : 0 }), c1 = nguoi(); luu(); diemDanh(true);
      const kq = el('div', 'thuong'); kq.append(el('p', '', 'Đúng ' + t.d + ' trong ' + t.n + (c.loai === 'np' ? ' câu.' : ' từ.'))); if (st) kq.firstChild.append(' ', saoChu(st)); if (t.th > 0) kq.append(el('p', '', 'Thuộc thêm ' + t.th + ' từ.')); for (const x of nx) kq.append(el('p', 'vang', 'Nhiệm vụ xong: ' + x)); if (c1.c > c0) kq.append(el('p', 'vang', 'Lên cấp ' + c1.c + ', ' + c1.ten + '.')); o.append(kq);
    }
    if (t.sai.length) { o.append(el('h2', '', c.loai === 'np' ? 'Câu cần ôn lại' : 'Từ cần ôn lại')); const u = el('ul'); for (const x of t.sai) { const l = el('li'), d = el('div'), b = el('b', '', x.w); b.lang = x.lang || 'en'; if (x.f) veCau(b, x.f); d.append(b, el('span', '', x.lang === 'en' && x.r ? '/' + x.r + '/' : x.r || ''), el('i', '', x.m), el('small', '', { saigo: 'gõ sai', chuago: 'chưa gõ kịp', saichon: 'chọn sai', chuachon: 'chưa kịp chọn' }[(x.kq || [])[me]] || '')); const n = el('button', 'nut', 'Nghe'); n.onclick = () => docTu(x); l.append(d); if (x.dang !== 'dung') l.append(n); u.append(l); } o.append(u); }
  });
  let sauPhong = null; S.on('room', r => { if (sauPhong && r.me === 0 && r.state === 'lobby') { const x = sauPhong; sauPhong = null; mo = 'xong'; tab = 2; phong = r.code; gui(x); vePhong(room); } });
  const dauVoi = (x, ban) => { sauPhong = x; $(ban ? '#create' : '#solo').click(); };
  $('#venha').onclick = () => $('#leave').click();
  /* ---------- điều hướng ---------- */
  const DI = { home: () => { show('home'); ve(); }, tdau: () => show('tdau') }, di = k => { try { speechSynthesis.cancel(); } catch (_) { /* máy không có giọng đọc */ } (DI[k] || DI.home)(); scrollTo(0, 0); };
  document.querySelectorAll('#dh button').forEach(b => { b.onclick = () => di(b.dataset.m); }); $('#qua').onclick = () => di('tdau'); show('home');
  /* ---------- chọn ngôn ngữ muốn học, mỗi tiếng một cấp độ ---------- */
  function chonNgon() {
    const co = new Set(ngonHoc()), cp = { ...hs.cap }, D = $('#ngds'); $('#ngl').textContent = '';
    const v = () => { D.textContent = ''; for (const l of ['ja', 'zh', 'en']) { const K = (KHO || []).filter(x => x.k.startsWith(l)); if (!K.length) continue; if (!K.some(x => x.k === cp[l])) cp[l] = K[0].k; const o = el('div', 'ngo' + (co.has(l) ? ' co' : '')), b = nut(NG[l], co.has(l), () => { co.has(l) ? co.delete(l) : co.add(l); v(); }, 'ngb'); b.append(el('small', '', co.has(l) ? 'Đang chọn, bấm để bỏ' : 'Bấm để chọn')); o.append(b); if (co.has(l)) { const c = el('div', 'ngc'); c.append(el('span', '', 'Cấp độ')); for (const x of K) c.append(nut(x.ten.replace(/^(HSK|TOEIC) /, ''), cp[l] === x.k, () => { cp[l] = x.k; v(); })); o.append(c); } D.append(o); } }; v();
    $('#ngluu').onclick = () => { if (!co.size) { $('#ngl').textContent = 'Chọn ít nhất một ngôn ngữ nhé.'; return; } hs.ngon = ['ja', 'zh', 'en'].filter(l => co.has(l)); for (const l of hs.ngon) hs.cap[l] = cp[l]; luu(); $('#dNg').close(); ve(); for (const f of doiNgon) f(); }; $('#dNg').showModal();
  }
  const doiNgon = []; $('#ngdoi').onclick = chonNgon;
  const m = $('#leave').onclick; $('#leave').onclick = e => { m(e); scrollTo(0, 0); ve(); };
  ve(); setInterval(() => { if (document.body.classList.contains('onha')) ve(); }, 60000);
  Object.defineProperties(api, Object.getOwnPropertyDescriptors({ DI, di, chonNgon, doiNgon, ngonHoc, lui, homNay, chuoi, tongSao, tongThuoc, dauVoi, cap, tang, sao, saoChu, phan, ghiTu, thuoc, nguoi, el, doc, ghi, nut, luu, diemDanh, ve, NG, get KHO() { return KHO; }, get hs() { return hs; }, get tk() { return tk; } })); window.__nha = api;
})();
