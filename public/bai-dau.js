/* CÁC DẠNG CÂU TRONG TRẬN ĐẤU ngoài trắc nghiệm từ vựng: điền từ, hoàn thành câu, dịch câu, nghe xếp câu, nối từ, gõ cách đọc, câu giao tiếp, phát âm bằng mic.
 * Máy chủ soạn và chấm (bo-de.js). Ở đây chỉ vẽ câu hỏi và gửi bài: nộp sai thì sửa rồi nộp lại được tới khi hết giờ, đúng thì chốt luôn.
 * Dùng chung biến của index.html: cur (câu hiện tại), stage, locked, daSai, S (đường truyền). */
window.BaiDau = (function () {
  'use strict';
  const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; }, nut = (x, c, f) => { const b = el('button', c, x); b.type = 'button'; b.onclick = f; return b; };
  const O = $('#od'), bao = t => { $('#bad').textContent = t || ''; }, tieng = l => ({ ja: 'Nhật', zh: 'Trung', en: 'Anh' }[l]);
  const TUA = { doc: 'Từ này đọc thế nào?', go: 'Từ tiếng Anh nào có nghĩa này?', noitu: 'Nối từ với nghĩa', dien: 'Chọn từ điền vào chỗ trống', mau: 'Điền phần còn thiếu', hoan: 'Hoàn thành câu', dichv: 'Dịch câu này', xep: 'Nghe rồi xếp lại câu', gtn: 'Câu này nghĩa là gì?', gtc: 'Muốn nói câu này thì nói thế nào?', noi: 'Đọc to câu này' };

  /* nộp bài. sau(kết quả): vẽ lại chỗ sai để sửa */
  function nop(d, sau) {
    const q = cur; if (!q || locked || stage !== 1) return; let lan = 0, got = 0;
    const gui = () => { if (q !== cur || stage !== 1 || locked) return; const h = setTimeout(() => { if (!got && ++lan < 4) gui(); }, 1200); S.emit('thu', { i: q.i, ...d }, x => {
      if (got) return; clearTimeout(h); if (q !== cur || stage !== 1 || locked) return; if (x.retry) { if (++lan < 5) setTimeout(gui, 350); return; } got = 1;
      if (x.ok) { locked = true; bao(''); SFX.ok(); $('#typ').disabled = true; O.classList.add('xong'); if (sau) sau(x); if (!room.players.some(p => p.bot)) $('#hd').textContent = 'Đúng rồi, chờ đối thủ…'; return; }
      daSai = 1; SFX.bad(); if (q.cl === 'go') { bao(q.kieu === 'doc' ? 'Chưa đúng cách đọc. Thử lại nhé.' : 'Chưa đúng. Thử lại nhé.'); $('#typ').select(); } if (sau) sau(x);
    }); }; gui();
  }
  const boQua = () => { if (locked || stage !== 1) return; locked = true; im(); O.classList.add('xong'); S.emit('ans', { i: cur.i, t: '', k: -1, g: daSai, b: 1 }); $('#hd').textContent = 'Đã bỏ qua.'; };
  const nutBo = () => nut('Bỏ qua', 'chu', boQua);

  /* ---------- vẽ câu hỏi ---------- */
  function hien(q) {
    const c = $('#chu'), w = $('#chuw'); c.hidden = false; c.classList.remove('nghe'); c.classList.toggle('cau', !!q.cau); $('#chuh').textContent = TUA[q.kieu] || ''; w.textContent = q.w || ''; w.lang = q.lw || q.lang; if (q.f) veCau(w, q.f); $('#chur').textContent = q.phu || ''; $('#chug').textContent = q.goi || ''; $('#spk').classList.toggle('hidden', !q.s);
    if (!q.cl) return; O.textContent = ''; O.className = 'od-' + q.cl; $('#ow').classList.add('hidden');
    if (q.cl === 'go') {
      const t = $('#typ'), l = q.lang; t.classList.remove('hidden'); $('#gui').classList.remove('hidden'); t.placeholder = q.kieu === 'doc' ? (l === 'ja' ? 'Gõ romaji hoặc Hiragana' : 'Gõ pinyin') : q.kieu === 'go' || l === 'en' ? 'Gõ từ tiếng Anh' : l === 'ja' ? 'Gõ chữ, Hiragana hoặc romaji' : 'Gõ chữ Hán hoặc pinyin';
      $('#hd').textContent = q.kieu === 'doc' ? (l === 'ja' ? 'Gõ romaji hoặc Hiragana rồi nhấn Enter' : 'Gõ pinyin, không cần dấu, rồi nhấn Enter') : 'Gõ xong nhấn Enter'; O.append(nutBo()); return;
    }
    $('#hd').textContent = ''; ({ xep: xepCau, noi: noiTu, mic: noiCau })[q.cl](q);
  }
  /* xếp các mảnh thành câu. Mảnh có số thứ tự gốc để máy chủ chấm */
  function xepCau(q) {
    const chon = [], tren = el('div', 'xep tren'), duoi = el('div', 'xep'), h = el('div', 'odnut'), du = q.kieu === 'xep'; let xanh = 0;
    const sau = x => { if (x.ok) { xanh = chon.length; ve(); return; } xanh = x.d; bao(xanh ? 'Chưa đúng. Phần xanh đã đúng, sửa phần còn lại nhé.' : 'Chưa đúng, xếp lại nhé.'); ve(1); }, gui = () => nop({ x: chon }, sau), kt = nut('Kiểm tra', 'btn', gui);
    const manh = (i, f) => { const b = nut(q.manh[i][0], 'manh', () => { if (!locked && stage === 1) f(); }); b.lang = q.lang; if (q.manh[i][1]) b.dataset.doc = q.manh[i][1]; return b; };
    const ve = sai => { tren.textContent = duoi.textContent = ''; chon.forEach((i, c) => { const b = manh(i, () => { chon.splice(c, 1); xanh = Math.min(xanh, c); ve(); }); if (c < xanh) b.classList.add('ok'); else if (sai) b.classList.add('no'); tren.append(b); }); if (!chon.length) tren.append(el('span', 'nho', 'Bấm các từ bên dưới theo đúng thứ tự')); q.manh.forEach((_, i) => { if (!chon.includes(i)) duoi.append(manh(i, () => { chon.push(i); ve(); if (du && chon.length === q.manh.length) gui(); })); }); kt.disabled = !chon.length || (du && chon.length < q.manh.length); };
    ve(); h.append(kt, nutBo()); O.append(tren, duoi, h);
  }
  /* nối từ với nghĩa: bấm một từ rồi bấm nghĩa của nó. Đủ 5 cặp thì tự nộp */
  function noiTu(q) {
    const cap = q.A.map(() => -1), dung = new Set(), a = el('div', 'nt'), b = el('div', 'nt'), g = el('div', 'odnoi'); let dang = null;
    const NA = q.A.map(([w, r], i) => { const n = nut('', 'manh', () => bam(0, i)), s = el('span', '', w); s.lang = q.lang; n.append(s); if (r) n.append(el('small', '', r)); a.append(n); return n; }), NB = q.B.map((t, j) => { const n = nut(t, 'manh', () => bam(1, j)); b.append(n); return n; });
    const ve = sai => { NA.forEach((n, i) => { n.dataset.so = cap[i] >= 0 ? i + 1 : ''; n.className = 'manh' + (dung.has(i) ? ' ok' : cap[i] >= 0 ? ' noi' : '') + (dang && !dang[0] && dang[1] === i ? ' chon' : '') + (sai && sai.includes(i) ? ' no' : ''); n.disabled = dung.has(i); }); NB.forEach((n, j) => { const i = cap.indexOf(j); n.dataset.so = i >= 0 ? i + 1 : ''; n.className = 'manh' + (i >= 0 ? (dung.has(i) ? ' ok' : ' noi') : '') + (dang && dang[0] && dang[1] === j ? ' chon' : ''); n.disabled = i >= 0 && dung.has(i); }); };
    function bam(ben, i) {
      if (locked || stage !== 1) return; const co = ben ? cap.indexOf(i) : cap[i] >= 0 ? i : -1; if (co >= 0) { cap[co] = -1; dang = [ben, i]; return ve(); }       // bấm vào cặp đã nối: gỡ ra để nối lại
      if (!dang || dang[0] === ben) { dang = dang && dang[1] === i ? null : [ben, i]; return ve(); } if (ben) cap[dang[1]] = i; else cap[i] = dang[1]; dang = null; ve();
      if (!cap.includes(-1)) nop({ x: cap }, x => { if (x.ok) { cap.forEach((_, i) => dung.add(i)); return ve(); } bao('Sai ' + x.sai.length + ' cặp, nối lại nhé.'); cap.forEach((_, i) => { if (x.sai.includes(i)) cap[i] = -1; else dung.add(i); }); ve(x.sai); });
    }
    ve(); g.append(a, b); O.append(g, nutBo());
  }

  /* ---------- phát âm: hai người cùng đọc câu trên màn hình, trình duyệt nghe rồi máy chủ chấm ---------- */
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition, HONG = ['not-allowed', 'service-not-allowed', 'audio-capture', 'language-not-supported']; let mic = null;
  const im = () => { const r = mic; mic = null; if (r) try { r.abort(); } catch (_) { /* đã dừng */ } };
  /* mở mic 1 lượt. ra: { tam(chữ đang nghe), xong([các cách nghe]), loi(mã), dong() } */
  function nghe(lang, ra) {
    im(); try { speechSynthesis.cancel(); } catch (_) { /* máy không có giọng đọc */ } const r = new SR(); let co = 0, loi = ''; r.lang = { ja: 'ja-JP', zh: 'zh-CN', en: 'en-US' }[lang]; r.maxAlternatives = 5; r.interimResults = true; r.continuous = false; mic = r; const con = () => mic === r;
    r.onresult = e => { if (!con()) return; const L = [...e.results], x = L[L.length - 1]; if (x.isFinal === false) return ra.tam(L.map(y => y[0].transcript).join(' ')); co = 1; const dau = L.slice(0, -1).map(y => y[0].transcript + ' ').join(''); ra.xong([...x].map(y => dau + y.transcript)); };
    r.onerror = e => { loi = e.error; }; const hen = setTimeout(() => { try { r.stop(); } catch (_) { /* đã dừng */ } }, 14000); r.onend = () => { clearTimeout(hen); if (!con()) return; mic = null; ra.dong(); if (!co) ra.loi(loi || 'no-speech'); };
    try { r.start(); return true; } catch (_) { mic = null; clearTimeout(hen); ra.loi('start'); return false; }
  }
  const LOI = { 'no-speech': 'Máy chưa nghe thấy gì. Nói gần mic hơn rồi thử lại nhé.', network: 'Phần nhận giọng nói cần có mạng. Kiểm tra mạng rồi thử lại nhé.', 'not-allowed': 'Trình duyệt chưa cho dùng mic. Bấm biểu tượng cạnh địa chỉ web, cho phép Micro rồi thử lại.', 'service-not-allowed': 'Trình duyệt chưa cho dùng mic. Bấm biểu tượng cạnh địa chỉ web, cho phép Micro rồi thử lại.', 'audio-capture': 'Máy này không tìm thấy mic.' };
  function noiCau(q) {
    const kq = el('p', 'knnghe'), h = el('div', 'odnut'), b = nut('', 'btn mic', () => (mic ? im1() : mo(1))), doi = x => { b.classList.toggle('dang', !!x); b.textContent = x ? 'Đang nghe, đọc to lên' : daSai ? 'Nói lại' : 'Bấm để nói'; }, im1 = () => { im(); doi(0); }; kq.setAttribute('role', 'status');
    const mo = tay => { if (locked || stage !== 1 || q !== cur || !SR) return; bao(''); if (nghe(q.lang, {
      tam: t => { kq.textContent = t; kq.lang = q.lang; }, dong: () => doi(0),
      xong: A => { kq.textContent = A[0]; nop({ a: A }, x => { if (!x.o) return; kq.textContent = ''; x.tu.forEach((w, i) => { const s = el('span', x.o[i] ? 'ok' : 'no', w); s.lang = q.lang; kq.append(s, ' '); }); doi(0); if (!x.ok) bao('Đúng ' + Math.round(x.tl * 100) + '%, cần 70%. Chữ đỏ là chỗ máy chưa nghe ra' + (x.a ? ', máy nghe thành "' + x.a + '"' : '') + '.'); }); },
      loi: e => { if (q !== cur || stage !== 1 || locked) return; if (HONG.includes(e)) { if (!tay) return; tatMic('Mic không dùng được nên câu phát âm được đổi sang dạng khác.'); return; } if (tay || e === 'network') bao(LOI[e] || 'Chưa mở được mic, thử lại nhé.'); }
    })) doi(1); };
    doi(0); h.append(b, nutBo(), nut('Tôi không dùng mic được', 'chu', () => tatMic('Đã tắt câu phát âm.'))); O.append(kq, h);
    // đã cho phép mic từ trước thì mở luôn, hai người cùng bắt đầu nói
    try { navigator.permissions.query({ name: 'microphone' }).then(p => { if (p.state === 'granted') setTimeout(() => { if (!mic && !daSai) mo(0); }, 700); }, () => { }); } catch (_) { /* trình duyệt không cho hỏi quyền: bấm nút để nói */ }
  }
  function tatMic(t) { im(); nho(0); S.emit('mic', { co: 0 }); setTimeout(() => bao(t), 250); }
  const nho = v => { try { v ? sessionStorage.removeItem('vbmic') : (sessionStorage.vbmic = '0'); } catch (_) { /* máy chặn lưu */ } }, dungDuoc = () => { try { return !!SR && sessionStorage.vbmic !== '0'; } catch (_) { return !!SR; } };
  /* báo cho phòng biết máy này có mic hay không, mỗi phòng một lần */
  let daBao = ''; S.on('room', r => { if (r.state === 'lobby' && (daBao !== r.code || r.players[r.me].mic == null)) { daBao = r.code; S.emit('mic', { co: dungDuoc() ? 1 : 0 }); } });
  $('#micthu').onclick = () => {
    const b = $('#micthu'), k = $('#mickq'), l = room && room.cfg.set ? room.cfg.set.slice(0, 2) : 'en'; if (mic) { im(); b.textContent = 'Thử mic'; k.textContent = ''; return; } k.textContent = 'Nói một câu tiếng ' + tieng(l) + ' bất kỳ…'; b.textContent = 'Dừng'; const bat = () => { nho(1); S.emit('mic', { co: 1 }); };
    nghe(l, { tam: t => { k.textContent = t; }, xong: A => { k.textContent = 'Mic dùng được. Máy nghe thành: ' + A[0]; bat(); }, dong: () => { b.textContent = 'Thử mic'; }, loi: e => { k.textContent = LOI[e] || 'Chưa mở được mic, thử lại nhé.'; if (HONG.includes(e)) { nho(0); S.emit('mic', { co: 0 }); } } });
  };

  /* dọn phần trả lời khi sang câu khác hoặc có kết quả */
  const dep = () => { im(); O.textContent = ''; O.className = 'hidden'; };
  /* phần thêm vào biển đáp án */
  function dap(d, r) {
    if (r.cap) { d.classList.add('np'); d.textContent = ''; for (const [w, x, m] of r.cap) { const p = el('p', 'capnt'), b = el('b', '', w); b.lang = r.lang; p.append(b, ' ' + (x ? x + ' ' : '') + '= ' + m); d.append(p); } }
    if (r.vdc) { d.classList.add('np'); const p = el('p'), s = el('span'); s.lang = r.lang; r.lang === 'en' ? s.textContent = r.vdc[0] : veCau(s, r.vdc[0]); p.append(s); d.append(p); }
    if (r.noi) d.append(el('p', 'diemnoi', 'Bạn đọc đúng ' + Math.round(r.noi[me] * 100) + '%, ' + (room.players.some(p => p.bot) ? 'máy ' : 'đối thủ ') + Math.round(r.noi[1 - me] * 100) + '%'));
  }
  return { hien, dep, dap, nop, im, SR };
})();
